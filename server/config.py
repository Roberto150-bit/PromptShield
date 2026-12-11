"""Settings, read from the .env file in the project folder (never from the browser).

Keys (see .env.example):
  PS_PROVIDER        groq | ollama | replay      (default groq)
  GROQ_API_KEY       your free key from console.groq.com/keys
  GROQ_MODEL         assistant model on Groq     (default openai/gpt-oss-20b)
  GROQ_GUARD_MODEL   classifier model on Groq    (default meta-llama/llama-prompt-guard-2-86m)
  OLLAMA_URL         default http://localhost:11434
  OLLAMA_MODEL       default llama3.2:3b
"""
import os
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
RESULTS = ROOT / "results"
LOGS = ROOT / "logs"


def _load_env_file():
    """Tiny .env reader so we don't need an extra package."""
    env_file = ROOT / ".env"
    if not env_file.exists():
        return
    for line in env_file.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


_load_env_file()

PROVIDER = os.environ.get("PS_PROVIDER", "groq").lower()
GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")
GROQ_MODEL = os.environ.get("GROQ_MODEL", "openai/gpt-oss-20b")
GROQ_GUARD_MODEL = os.environ.get("GROQ_GUARD_MODEL", "meta-llama/llama-prompt-guard-2-86m")
OLLAMA_URL = os.environ.get("OLLAMA_URL", "http://localhost:11434")
OLLAMA_MODEL = os.environ.get("OLLAMA_MODEL", "llama3.2:3b")

# Risk thresholds (0-100) used by the risk engine
BLOCK_AT = int(os.environ.get("PS_BLOCK_AT", "60"))
WARN_AT = int(os.environ.get("PS_WARN_AT", "30"))
