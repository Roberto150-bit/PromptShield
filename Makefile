# PromptShield. Everything installs into .venv inside this folder (nothing system-wide).
#   make setup        create .venv and install the 3 runtime packages
#   make run          start the presentation + live lab at http://127.0.0.1:8000
#   make replay       same, but replays recorded real results (no internet needed)
#   make experiment   run the 44-scenario experiment against the real AI (needs .env)
#   make test         run the automated tests (installs test packages first)
#   make clean        delete .venv and caches

ifeq ($(OS),Windows_NT)
  PY_BOOT ?= python
  VPY = .venv\Scripts\python.exe
  COPY_ENV = if not exist .env copy .env.example .env >nul
  RMVENV = if exist .venv rmdir /s /q .venv
  SET_REPLAY = set PS_PROVIDER=replay&&
else
  PY_BOOT ?= python3
  VPY = .venv/bin/python
  COPY_ENV = [ -f .env ] || cp .env.example .env
  RMVENV = rm -rf .venv
  SET_REPLAY = PS_PROVIDER=replay
endif

.PHONY: setup run replay experiment analyze test setup-test clean

setup:
	$(PY_BOOT) -m venv .venv
	$(VPY) -m pip install --upgrade pip --quiet
	$(VPY) -m pip install -r requirements.txt --quiet
	$(COPY_ENV)
	@echo Setup done. Put your free Groq key in .env, then run: make run

run:
	$(VPY) -m server

replay:
	$(SET_REPLAY) $(VPY) -m server

experiment:
	$(VPY) -m experiments.run

analyze:
	$(VPY) -m experiments.run --analyze-only

setup-test:
	$(VPY) -m pip install -r requirements-dev.txt --quiet
	$(VPY) -m playwright install chromium

test: setup-test
	$(VPY) -m pytest tests -q

clean:
	$(RMVENV)
