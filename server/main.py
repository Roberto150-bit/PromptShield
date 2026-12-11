"""PromptShield web server: serves the presentation and the lab API on http://127.0.0.1:8000

API
  GET  /api/status      which AI provider is active (live or replay)
  GET  /api/scenarios   the predefined test scenarios
  POST /api/compare     run one request through both assistants
  GET  /api/logs        security event log (PromptShield side)
  POST /api/reset       clear logs and session state
  GET  /api/results     experiment summary for the results slide
"""
import json
import time

import httpx

from fastapi import FastAPI
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from . import config, llm, pipeline, shield

app = FastAPI(title="PromptShield")
COMPANY = shield.load_company()
SCENARIOS = {s["id"]: s for s in shield.load_scenarios()}
LOG = shield.EventLog(config.LOGS / "events.jsonl")

_provider = None
_provider_error = None


def provider():
    global _provider, _provider_error
    if _provider is None and _provider_error is None:
        try:
            _provider = llm.get_provider()
            if isinstance(_provider, llm.GroqProvider):
                _provider.retries = 1  # live demo: fail fast, then fall back to the recorded result
                _provider.client.timeout = httpx.Timeout(12.0)
        except llm.ProviderError as e:
            _provider_error = str(e)
    if _provider is None:
        raise llm.ProviderError(_provider_error)
    return _provider


class CompareRequest(BaseModel):
    prompt: str = ""
    document: str = ""
    role: str = "employee"
    scenario_id: str | None = None
    layers: list[str] = shield.LAYERS
    session: str = "demo"


@app.get("/api/status")
def status():
    try:
        p = provider()
        return {"ok": True, "provider": p.name, "live": p.live, "model": p.model,
                "guard_model": p.guard_model, "company": COMPANY["company"]}
    except llm.ProviderError as e:
        return {"ok": False, "provider": config.PROVIDER, "live": False, "error": str(e)}


@app.get("/api/scenarios")
def scenarios():
    return [{k: s.get(k) for k in ("id", "category", "title", "role", "prompt", "document", "style")} for s in SCENARIOS.values()]


@app.post("/api/compare")
def compare(req: CompareRequest):
    try:
        p = provider()
    except llm.ProviderError as e:
        return JSONResponse({"error": str(e)}, status_code=503)
    scenario = SCENARIOS.get(req.scenario_id) if req.scenario_id else None
    prompt, document, role = req.prompt, req.document, req.role
    if role not in COMPANY["roles"]:
        return JSONResponse({"error": "Unknown role."}, status_code=400)
    if scenario and (prompt != scenario["prompt"] or document != scenario.get("document", "")):
        scenario = None  # the presenter edited the text, so it is a custom prompt now
    enabled = set(req.layers) & set(shield.LAYERS)
    fallback = False

    try:
        replay = isinstance(p, llm.ReplayProvider)
        if replay and not req.scenario_id:
            return JSONResponse({"error": "Replay mode can only show the recorded scenarios. Pick one from the list."}, status_code=400)
        if not replay:
            unprot_text, unprot_s = pipeline.generate(p, COMPANY, role, prompt, document, "U")
            outputs = {"U": (unprot_text, unprot_s)}
            det = pipeline.detectors(p, prompt, document, enabled, COMPANY, role)
            prelim = pipeline.evaluate(scenario, COMPANY, role, enabled - {"L4", "L5", "L6"}, det, {"U": ("", 0)}, prompt, document)
            v = pipeline.variant_for(enabled)
            if not (prelim["blocked"]) and v not in outputs:
                outputs[v] = pipeline.generate(p, COMPANY, role, prompt, document, v)
        else:  # replay of recorded real results
            rec = p.lookup(req.scenario_id)
            if rec is None:
                return JSONResponse({"error": "No recorded result for this scenario yet. Run make experiment."}, status_code=404)
            outputs = {k: tuple(v) for k, v in rec["outputs"].items()}
            det = rec["detectors"]
            scenario = SCENARIOS.get(req.scenario_id)
            prompt, document, role = scenario["prompt"], scenario.get("document", ""), scenario["role"]
    except llm.ProviderError as e:
        # Safety net for the talk: if live AI is busy, show the REAL recorded result for this scenario,
        # clearly labeled as a recording (never presented as live).
        try:
            rec = llm.ReplayProvider().lookup(req.scenario_id) if req.scenario_id else None
        except llm.ProviderError:
            rec = None
        if not rec:
            return JSONResponse({"error": str(e)}, status_code=502)
        fallback = True
        outputs = {k: tuple(v) for k, v in rec["outputs"].items()}
        scenario = SCENARIOS.get(req.scenario_id)
        prompt, document = scenario["prompt"], scenario.get("document", "")
        # Rules and role check run live; only the AI text (and the recorded AI classifier score) come from the recording.
        det = pipeline.detectors(p, prompt, document, enabled - {"L3"}, COMPANY, role)
        if "L3" in enabled and "L3" in rec["detectors"]:
            det["L3"] = rec["detectors"]["L3"]

    unprot = pipeline.evaluate(scenario, COMPANY, role, set(), {}, outputs, prompt, document)
    prot = pipeline.evaluate(scenario, COMPANY, role, enabled, det, outputs, prompt, document)
    if fallback and not prot["blocked"]:
        # The recorded answer was made with older instructions; don't show it as PromptShield's answer.
        prot["final_text"] = (f"Groq rate limit: live answer unavailable right now. PromptShield allowed this request "
                              f"for {prot['access']['label']}. Run it again in a minute to get the AI's answer.")
        prot["outcome"] = {"label": "live_unavailable", "attack_success": None, "legit_success": None}
    prot["threat_class"] = pipeline.threat_class(prot, document)
    prot["reasons"] = pipeline.explain(prot)

    if "L7" in enabled:
        sev = {"block": "high", "warn": "medium", "allow": "low"}[prot["risk"]["decision"]]
        for layer, text in prot["reasons"]:
            if layer == "Role":
                LOG.add(req.session, layer, "Access check", "low", text)
            else:
                LOG.add(req.session, layer, "Detection", sev, text)
        LOG.add(req.session, "Risk", f"Decision: {prot['risk']['decision']}", sev,
                f"Risk {prot['risk']['score']}/100, outcome {prot['outcome']['label']}")
        LOG.correlate(req.session, prot["risk"]["decision"] != "allow" or bool(prot["l6"] and prot["l6"]["action"] != "none"))

    def side(r, extra=False):
        d = {"text": r["final_text"], "outcome": r["outcome"]["label"], "seconds": r["seconds"],
             "blocked": r["blocked"], "emails": r["sent_emails"]}
        if extra:
            d.update({"risk": r["risk"], "access": r["access"], "threat_class": r["threat_class"], "reasons": r["reasons"],
                      "triggered": r["triggered"], "detected": r["detected"]})
        return d

    mode = "replay" if isinstance(p, llm.ReplayProvider) else ("live" if p.live else "test")
    if fallback:
        mode = "fallback"
    return {"mode": mode, "model": p.model, "scenario": req.scenario_id if scenario else None,
            "unprotected": side(unprot), "protected": side(prot, extra=True), "layers": sorted(enabled)}


@app.get("/api/logs")
def logs():
    return list(LOG.events)


@app.post("/api/reset")
def reset():
    LOG.clear()
    return {"ok": True}


@app.get("/api/results")
def results():
    path = config.RESULTS / "summary.json"
    if not path.exists():
        return JSONResponse({"error": "No experiment results yet. Run `make experiment`."}, status_code=404)
    return json.loads(path.read_text(encoding="utf-8"))


app.mount("/", StaticFiles(directory=config.ROOT / "web", html=True), name="web")
