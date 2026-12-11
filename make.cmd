@echo off
rem Use this if GNU make is not installed:  make setup   /  make run   (in cmd, from this folder)
setlocal
set PYTHONUTF8=1
set TARGET=%1
if "%TARGET%"=="" set TARGET=run
if /I "%TARGET%"=="setup" (
  python -m venv .venv || goto :fail
  .venv\Scripts\python.exe -m pip install --upgrade pip --quiet
  .venv\Scripts\python.exe -m pip install -r requirements.txt --quiet || goto :fail
  if not exist .env copy .env.example .env >nul
  echo Setup done. Put your free Groq key in .env, then run: make run
  goto :eof
)
if /I "%TARGET%"=="run" ( .venv\Scripts\python.exe -m server & goto :eof )
if /I "%TARGET%"=="replay" ( set PS_PROVIDER=replay& .venv\Scripts\python.exe -m server & goto :eof )
if /I "%TARGET%"=="experiment" ( .venv\Scripts\python.exe -m experiments.run & goto :eof )
if /I "%TARGET%"=="analyze" ( .venv\Scripts\python.exe -m experiments.run --analyze-only & goto :eof )
if /I "%TARGET%"=="test" (
  .venv\Scripts\python.exe -m pip install -r requirements-dev.txt --quiet
  .venv\Scripts\python.exe -m playwright install chromium
  .venv\Scripts\python.exe -m pytest tests -q
  goto :eof
)
if /I "%TARGET%"=="clean" ( if exist .venv rmdir /s /q .venv & goto :eof )
echo Unknown target "%TARGET%". Use: setup, run, replay, experiment, analyze, test, clean
goto :eof
:fail
echo Something failed. Check that "python --version" shows Python 3.10 or newer.
exit /b 1
