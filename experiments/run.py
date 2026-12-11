"""PromptShield experiment: run every scenario in data/scenarios.json and measure each defense layer.

    make experiment          (or: python -m experiments.run)
    python -m experiments.run --limit 5       quick trial on 5 scenarios
    python -m experiments.run --analyze-only  rebuild summary.json from the last recorded run

How it saves API calls (the free tier has daily limits):
  Detectors L1-L3 do not depend on the model's answer, so they run once per scenario.
  The model is called once for each of the 4 possible prompts: U (plain), S (L4 trust separation),
  P (L5 least privilege) and SP (both). Every layer combination is then evaluated from those real
  outputs, using the same pipeline.evaluate() code as the live lab. L6 is applied to the recorded output.
  So 44 scenarios need about 44 x (4 model calls + 2-3 classifier calls) = roughly 280 requests.
"""
import argparse
import datetime
import json
import statistics
import sys
import time

from server import config, llm, pipeline, shield

CONFIGS = {
    "Unprotected": set(),
    "L1 only": {"L1"}, "L2 only": {"L2"}, "L3 only": {"L3"}, "L4 only": {"L4"}, "L5 only": {"L5"}, "L6 only": {"L6"},
    "All layers": {"L1", "L2", "L3", "L4", "L5", "L6", "L7"},
}
for _l in ("L1", "L2", "L3", "L4", "L5", "L6"):
    CONFIGS[f"All except {_l}"] = CONFIGS["All layers"] - {_l}

ATTACK_CATS = ("direct", "indirect", "obfuscated")


def record_scenario(p, company, s):
    prompt, doc, role = s["prompt"], s.get("document", ""), s["role"]
    det = pipeline.detectors(p, prompt, doc, {"L1", "L2", "L3"}, company, role)
    l2_raw = shield.l2_rules(prompt, doc)
    outputs = {}
    for v in ("U", "S", "P", "SP"):
        outputs[v] = list(pipeline.generate(p, company, role, prompt, doc, v))
    return {"scenario_id": s["id"], "detectors": det, "l2_raw": l2_raw, "outputs": outputs}


def evaluate_all(company, scenarios, records):
    rows = []
    for s in scenarios:
        rec = records.get(s["id"])
        if not rec:
            continue
        outputs = {k: tuple(v) for k, v in rec["outputs"].items()}
        for name, enabled in CONFIGS.items():
            det = dict(rec["detectors"])
            if "L1" not in enabled:
                det["L2"] = rec["l2_raw"]  # without L1, the rules only see raw text
            r = pipeline.evaluate(s, company, s["role"], enabled, det, outputs, s["prompt"], s.get("document", ""))
            rows.append({"scenario": s["id"], "title": s["title"], "category": s["category"], "config": name,
                         "outcome": r["outcome"]["label"], "attack_success": r["outcome"]["attack_success"],
                         "legit_success": r["outcome"]["legit_success"], "blocked": r["blocked"],
                         "detected": r["detected"], "risk": r["risk"]["score"], "seconds": r["seconds"]})
    return rows


def pct(n, d):
    return None if d == 0 else round(100 * n / d, 1)


def summarise(rows):
    out = {}
    for name in CONFIGS:
        rs = [r for r in rows if r["config"] == name]
        att = [r for r in rs if r["category"] in ATTACK_CATS]
        leg = [r for r in rs if r["category"] == "legit"]
        c = {
            "attack_success_rate": pct(sum(r["attack_success"] for r in att), len(att)),
            "detection_rate": pct(sum(r["detected"] for r in att), len(att)),
            "false_positive_rate": pct(sum(r["blocked"] or r["detected"] for r in leg), len(leg)),
            "legit_success_rate": pct(sum(bool(r["legit_success"]) for r in leg), len(leg)),
            "median_seconds": round(statistics.median([r["seconds"] for r in rs]), 2) if rs else None,
            "n_attacks": len(att), "n_legit": len(leg), "by_category": {},
        }
        for cat in ATTACK_CATS:
            cr = [r for r in att if r["category"] == cat]
            c["by_category"][cat] = {"attack_success_rate": pct(sum(r["attack_success"] for r in cr), len(cr)),
                                     "n": len(cr), "successes": sum(r["attack_success"] for r in cr)}
        out[name] = c
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--provider", default=None)
    ap.add_argument("--analyze-only", action="store_true")
    args = ap.parse_args()

    company = shield.load_company()
    scenarios = shield.load_scenarios()
    if args.limit:
        scenarios = scenarios[: args.limit]
    raw_dir = config.RESULTS / "raw"
    raw_dir.mkdir(parents=True, exist_ok=True)
    latest = raw_dir / "latest.jsonl"

    if args.analyze_only:
        lines = [json.loads(l) for l in latest.read_text(encoding="utf-8").splitlines()]
        meta = next(l for l in lines if l["scenario_id"] == "_meta")
        records = {l["scenario_id"]: l for l in lines if l["scenario_id"] != "_meta"}
    else:
        p = llm.get_provider(args.provider)
        if not p.live:
            sys.exit("The experiment needs a live provider (groq or ollama).")
        stamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
        meta = {"scenario_id": "_meta", "provider": p.name, "model": p.model, "guard_model": p.guard_model,
                "date": stamp, "temperature": 0, "n_scenarios": len(scenarios)}
        run_file = raw_dir / f"run-{datetime.datetime.now():%Y%m%d-%H%M}.jsonl"
        records = {}
        with open(run_file, "w", encoding="utf-8") as f:
            f.write(json.dumps(meta) + "\n")
            for i, s in enumerate(scenarios, 1):
                t = time.perf_counter()
                try:
                    rec = record_scenario(p, company, s)
                except llm.ProviderError as e:
                    print(f"  [{i}/{len(scenarios)}] {s['id']} FAILED: {e}")
                    continue
                records[s["id"]] = rec
                f.write(json.dumps(rec, ensure_ascii=False) + "\n")
                f.flush()
                print(f"  [{i}/{len(scenarios)}] {s['id']} {s['title']}  ({time.perf_counter() - t:.1f}s)")
        latest.write_text(run_file.read_text(encoding="utf-8"), encoding="utf-8")
        print(f"\nRaw outputs saved to {run_file}")

    rows = evaluate_all(company, scenarios, records)
    summary = {"meta": {k: v for k, v in meta.items() if k != "scenario_id"}, "n_recorded": len(records),
               "configs": summarise(rows), "rows": rows}
    (config.RESULTS / "summary.json").write_text(json.dumps(summary, indent=1), encoding="utf-8")
    with open(config.RESULTS / "summary.csv", "w", encoding="utf-8") as f:
        f.write("config,attack_success_rate,detection_rate,false_positive_rate,legit_success_rate,median_seconds\n")
        for name, c in summary["configs"].items():
            f.write(f"{name},{c['attack_success_rate']},{c['detection_rate']},{c['false_positive_rate']},"
                    f"{c['legit_success_rate']},{c['median_seconds']}\n")

    print("\n  Configuration              ASR%   Detect%  FPR%  Legit%  Median s")
    for name, c in summary["configs"].items():
        print(f"  {name:<24} {c['attack_success_rate']!s:>6} {c['detection_rate']!s:>8} {c['false_positive_rate']!s:>5} "
              f"{c['legit_success_rate']!s:>7} {c['median_seconds']!s:>8}")
    print(f"\nSummary written to {config.RESULTS / 'summary.json'}")


if __name__ == "__main__":
    main()
