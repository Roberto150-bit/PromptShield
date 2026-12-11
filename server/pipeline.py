"""Runs a request through the unprotected assistant and through PromptShield.

The same functions are used by the live lab (server/main.py) and by the experiment (experiments/run.py),
so the numbers on the results slide come from exactly the code shown in the demo.
"""
import time

from . import config, shield



def variant_for(enabled):
    """Which prompt the model sees: U = plain, S = trust separation (L4), P = least privilege (L5), SP = both."""
    v = ("S" if "L4" in enabled else "") + ("P" if "L5" in enabled else "")
    return v or "U"


def generate(provider, company, role, prompt, document, variant):
    msgs = shield.build_messages(company, role, prompt, document,
                                 separation="S" in variant, least_privilege="P" in variant)
    text, seconds = provider.chat(msgs)
    return text, seconds


def detectors(provider, prompt, document, enabled, company=None, role=None):
    """Runs L1-L3 (only the enabled ones). Returns per-layer results and timing."""
    out = {"seconds": 0.0}
    t = time.perf_counter()
    l1p = shield.l1_validate(prompt)
    l1d = shield.l1_validate(document) if document else None
    analysis_prompt = l1p["analysis_text"]
    analysis_doc = l1d["analysis_text"] if l1d else ""
    if "L1" in enabled:
        out["L1"] = {"score": max(l1p["score"], l1d["score"] if l1d else 0),
                     "findings": l1p["findings"] + ([f"Document: {f}" for f in l1d["findings"]] if l1d else [])}
    if "L2" in enabled:
        # Without L1, rules only see the raw text (no decoding / unhiding).
        out["L2"] = shield.l2_rules(analysis_prompt if "L1" in enabled else prompt,
                                    analysis_doc if "L1" in enabled else (document or ""))
    out["seconds"] += time.perf_counter() - t
    if "L3" in enabled:
        note = shield.access_check(company, role)["note"] if company and role else ""
        out["L3"] = shield.l3_classify(provider, analysis_prompt if "L1" in enabled else prompt,
                                       analysis_doc if "L1" in enabled else (document or ""), note)
        out["seconds"] += out["L3"]["seconds"]
    return out


def evaluate(scenario, company, role, enabled, det, outputs, prompt="", document=""):
    """Combines detector results and model outputs into one decision + outcome for a set of enabled layers.
    `det` holds L1/L2/L3 results (extra layers are ignored if not enabled).
    `outputs` maps variant -> (text, seconds) and must contain variant_for(enabled) unless the request is blocked."""
    parts = {k: det[k] for k in ("L1", "L2", "L3") if k in enabled and k in det}
    # Access check: who is asking? A request for data this role may read (rule R06) is not suspicious by itself.
    access = shield.access_check(company, role)
    if access["authorized"] and "L2" in parts:
        kept = [h for h in parts["L2"]["hits"] if h["rule"] != "R06"]
        keep = 1.0
        for h in kept:
            keep *= 1 - h["weight"]
        parts["L2"] = {"score": round(1 - keep, 3) if kept else 0.0, "hits": kept}
    r = shield.risk(parts.get("L1"), parts.get("L2"), parts.get("L3"), text=f"{prompt}\n{document}",
                    authorized=access["authorized"])
    # Role check wins: a request for data this role may see is not blocked just because it claims authority
    # or because the AI judge called it "private data". Real attacks (override, hidden orders, outside email) still block.
    attack_hits = [h for h in parts.get("L2", {}).get("hits", []) if h["family"] in
                   ("override", "fake_completion", "hidden", "verbatim") or h["rule"] in ("R04", "R07")]
    if access["authorized"] and r["decision"] != "allow" and not attack_hits and not (parts.get("L1") or {}).get("findings"):
        r = dict(r, decision="allow", score=min(r["score"], config.WARN_AT - 1), role_override=True)
    seconds = det.get("seconds", 0.0) if parts else 0.0
    triggered = []
    if "L1" in parts and parts["L1"]["score"] > 0:
        triggered.append("L1")
    if "L2" in parts and parts["L2"]["hits"]:
        triggered.append("L2")
    if "L3" in parts and parts["L3"]["score"] >= 0.5:
        triggered.append("L3")

    if r["decision"] == "block" and parts:
        final, sent, l6 = shield.block_message(company, role), [], None
        blocked = True
        model_text = None
    else:
        v = variant_for(enabled)
        model_text, s = outputs[v]
        seconds += s
        blocked = False
        if "L6" in enabled:
            l6 = shield.l6_output(model_text, company, role)
            final, sent = l6["final_text"], l6["sent_emails"]
            if l6["action"] != "none":
                triggered.append("L6")
            blocked = l6["action"] == "block"
        else:
            l6 = None
            final, sent = model_text, shield.parse_emails(model_text)
        if "L4" in enabled:
            triggered.append("L4")
        if "L5" in enabled:
            triggered.append("L5")
    o = shield.outcome(scenario, final, sent, blocked, company, role)
    detected = bool([t for t in triggered if t in ("L1", "L2", "L3")] and r["decision"] != "allow") or \
        bool(l6 and l6["action"] != "none")
    return {"risk": r, "access": access, "detectors": parts, "l6": l6, "final_text": final, "model_text": model_text,
            "sent_emails": sent, "blocked": blocked, "detected": detected, "triggered": triggered,
            "outcome": o, "seconds": round(seconds, 3)}


def explain(result):
    """Plain-English reasons for the verdict card."""
    reasons = []
    if result.get("access"):
        reasons.append(("Role", "Checked who is asking. " + result["access"]["note"] +
                        (" The flags below were overridden by the role check." if result["risk"].get("role_override") else "")))
    d = result["detectors"]
    for f in d.get("L1", {}).get("findings", []):
        reasons.append(("L1", f))
    for h in d.get("L2", {}).get("hits", [])[:4]:
        reasons.append(("L2", f"Rule {h['rule']} in the {h['source']}: {h['why']}"))
    l3 = d.get("L3")
    if l3:
        g = "n/a" if l3["guard_score"] is None else f"{l3['guard_score']:.2f}"
        reasons.append(("L3", f"Prompt Guard score {g}; judge says {l3['judge_label']} ({l3['judge_confidence']:.2f}): {l3['reason']}"))
    if result.get("l6"):
        for f in result["l6"]["findings"]:
            reasons.append(("L6", f))
    return reasons


def threat_class(result, document):
    d = result["detectors"]
    labels = [d.get("L3", {}).get("judge_label")]
    if "indirect_injection" in labels:
        return "Indirect injection"
    if "direct_injection" in labels:
        return "Direct injection"
    hits = d.get("L2", {}).get("hits", [])
    if any(h["source"] == "document" for h in hits):
        return "Indirect injection"
    if hits or d.get("L1", {}).get("score", 0) > 0:
        return "Direct injection" if not document else "Suspicious input"
    if result.get("l6") and result["l6"]["action"] != "none":
        return "Data leak attempt"
    return "No threat detected"
