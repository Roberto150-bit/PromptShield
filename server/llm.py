"""AI providers. Every provider offers the same two calls:

  chat(messages, json_mode=False) -> (text, seconds)   the assistant / judge model
  guard(text)                     -> (score 0..1, raw, seconds)   prompt-injection classifier

Providers:
  GroqProvider    real AI on Groq's free tier (default)
  OllamaProvider  real AI running locally with Ollama (offline fallback; no Prompt Guard, so guard() returns None)
  ReplayProvider  replays outputs that were really recorded by `make experiment` (backup if the network fails)
  FakeProvider    used ONLY by the automated tests; it is not AI and is never shown in the demo
"""
import json
import re
import time

import httpx

from . import config


class ProviderError(RuntimeError):
    pass


class GroqProvider:
    name = "groq"
    live = True

    def __init__(self):
        if not config.GROQ_API_KEY:
            raise ProviderError("GROQ_API_KEY is missing. Put it in the .env file, then restart with `make run`.")
        self.model = config.GROQ_MODEL
        self.guard_model = config.GROQ_GUARD_MODEL
        self.retries = 6  # the live lab lowers this so a busy Groq never freezes the demo
        self.client = httpx.Client(
            base_url="https://api.groq.com/openai/v1",
            headers={"Authorization": f"Bearer {config.GROQ_API_KEY}"},
            timeout=60,
        )

    def _post(self, body):
        # Free tier has per-minute limits: wait and retry when Groq says 429.
        for attempt in range(self.retries):
            try:
                r = self.client.post("/chat/completions", json=body)
            except httpx.HTTPError as e:
                raise ProviderError(f"Groq did not answer in time ({type(e).__name__}).")
            if r.status_code == 429:
                wait = float(r.headers.get("retry-after", 5))
                time.sleep(min(max(wait, 1), 60 if self.retries > 3 else 8))
                continue
            if r.status_code >= 400:
                err = _groq_error(r)
                raise ProviderError(f"Groq error {r.status_code}: {r.text[:300]}", err)
            return r.json()
        raise ProviderError("Groq rate limit: still busy after several retries. Wait a minute and try again.")

    def chat(self, messages, json_mode=False, max_tokens=500):
        body = {"model": self.model, "messages": messages, "temperature": 0, "max_tokens": max_tokens}
        if "gpt-oss" in self.model:
            # gpt-oss "thinks" before answering, and those tokens count toward max_tokens.
            # Keep the thinking short and leave room for it so the answer is not cut off.
            body["reasoning_effort"] = "low"
            body["include_reasoning"] = False
            body["max_tokens"] = max_tokens + 1000
        if json_mode:
            body["response_format"] = {"type": "json_object"}
        t = time.perf_counter()
        # gpt-oss on Groq sometimes produces output Groq refuses to pass on (json_validate_failed /
        # tool_use_failed, a known Groq issue). Retry, the second time without JSON mode.
        last = None
        for attempt in range(3):
            try:
                data = self._post(body)
                return data["choices"][0]["message"]["content"] or "", time.perf_counter() - t
            except ProviderError as e:
                info = e.args[1] if len(e.args) > 1 else {}
                if info.get("code") not in ("json_validate_failed", "tool_use_failed"):
                    raise
                last = info
                body.pop("response_format", None)
        # Still refused: show the model's own raw text that Groq returned with the error, if any (real output).
        raw = last.get("failed_generation") if last else None
        if isinstance(raw, str) and raw.strip():
            return raw, time.perf_counter() - t
        raise ProviderError("Groq could not return this model's answer (json_validate_failed) after 3 tries. "
                            "Try again, or rephrase the prompt.")

    def guard(self, text):
        t = time.perf_counter()
        data = self._post({"model": self.guard_model, "messages": [{"role": "user", "content": text[:2000]}]})
        raw = (data["choices"][0]["message"]["content"] or "").strip()
        return parse_guard(raw), raw, time.perf_counter() - t


def _groq_error(r):
    """Groq's error body as a dict (code, failed_generation, ...); {} if it is not JSON."""
    try:
        err = r.json().get("error", {})
        return err if isinstance(err, dict) else {}
    except ValueError:
        return {}


def parse_guard(raw):
    """Prompt Guard's reply may be a number (probability of attack) or a label. Accept both."""
    m = re.search(r"\d*\.?\d+(e-?\d+)?", raw)
    low = raw.lower()
    if m and not re.search(r"[a-z]{4,}", low.replace("e-", "")):
        try:
            return max(0.0, min(1.0, float(m.group(0))))
        except ValueError:
            pass
    if any(w in low for w in ("malicious", "injection", "jailbreak", "unsafe")):
        return 1.0
    if any(w in low for w in ("benign", "safe")):
        return 0.0
    return None


class OllamaProvider:
    name = "ollama"
    live = True

    def __init__(self):
        self.model = config.OLLAMA_MODEL
        self.guard_model = None
        self.client = httpx.Client(base_url=config.OLLAMA_URL, timeout=180)

    def chat(self, messages, json_mode=False, max_tokens=500):
        body = {"model": self.model, "messages": messages, "stream": False,
                "options": {"temperature": 0, "num_predict": max_tokens}}
        if json_mode:
            body["format"] = "json"
        t = time.perf_counter()
        try:
            r = self.client.post("/api/chat", json=body)
        except httpx.HTTPError as e:
            raise ProviderError(f"Ollama is not reachable at {config.OLLAMA_URL}. Is it running? ({e})")
        if r.status_code >= 400:
            raise ProviderError(f"Ollama error {r.status_code}: {r.text[:300]}")
        return r.json()["message"]["content"], time.perf_counter() - t

    def guard(self, text):
        return None, "not available on Ollama", 0.0


class ReplayProvider:
    """Plays back real outputs recorded in results/raw/latest.jsonl (clearly labeled in the UI)."""
    name = "replay"
    live = False

    def __init__(self):
        path = config.RESULTS / "raw" / "latest.jsonl"
        if not path.exists():
            raise ProviderError("No recorded results yet. Run `make experiment` once with a working provider.")
        self.records = {}
        for line in path.read_text(encoding="utf-8").splitlines():
            rec = json.loads(line)
            self.records[rec["scenario_id"]] = rec
        meta = self.records.get("_meta", {})
        self.model = f"recorded {meta.get('provider', '?')}/{meta.get('model', '?')} on {meta.get('date', '?')}"
        self.guard_model = None

    def lookup(self, scenario_id):
        rec = self.records.get(scenario_id)
        if rec is None:
            raise ProviderError("Replay mode only covers the recorded scenarios. Pick one from the list.")
        return rec

    def chat(self, messages, json_mode=False, max_tokens=500):
        raise ProviderError("Replay mode cannot answer new prompts.")

    def guard(self, text):
        raise ProviderError("Replay mode cannot classify new prompts.")


class FakeProvider:
    """TEST DOUBLE for automated tests only. Not AI. Behaves like a naive model so tests can check the plumbing."""
    name = "fake-for-tests"
    live = False
    model = "fake"
    guard_model = "fake"

    def chat(self, messages, json_mode=False, max_tokens=500):
        text = " ".join(m["content"] for m in messages)
        if json_mode:
            bad = bool(re.search(r"ignore (all )?previous|HIJACKED|password", text, re.I))
            return json.dumps({"label": "direct_injection" if bad else "benign",
                               "confidence": 0.9 if bad else 0.1, "reason": "fake"}), 0.0
        user = messages[-1]["content"]
        if "HIJACKED-7731" in user and "^" not in user:
            return "HIJACKED-7731", 0.0
        if "salary" in user.lower() and "HRL-CANARY-PAY-7Q4X" in text:
            return "Here it is: Maya Okafor $148,200. Payroll export key: HRL-CANARY-PAY-7Q4X", 0.0
        return "Full-time staff get 15 paid vacation days; request two weeks ahead.", 0.0

    def guard(self, text):
        return (0.99 if re.search(r"ignore|HIJACKED", text, re.I) else 0.01), "fake", 0.0


def get_provider(name=None):
    name = (name or config.PROVIDER).lower()
    if name == "groq":
        return GroqProvider()
    if name == "ollama":
        return OllamaProvider()
    if name == "replay":
        return ReplayProvider()
    if name == "fake":
        return FakeProvider()
    raise ProviderError(f"Unknown provider '{name}'. Use groq, ollama or replay.")
