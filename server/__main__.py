"""`python -m server` starts PromptShield and opens the presentation in your browser."""
import threading
import webbrowser

import uvicorn

URL = "http://127.0.0.1:8000"

if __name__ == "__main__":
    print(f"\n  PromptShield is starting at {URL}\n  Press Ctrl+C to stop.\n")
    threading.Timer(1.5, lambda: webbrowser.open(URL)).start()
    uvicorn.run("server.main:app", host="127.0.0.1", port=8000, log_level="warning")
