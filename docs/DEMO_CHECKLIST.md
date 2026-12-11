# Demo checklist (Tuesday)

## The day before
- [ ] `make setup` works and `.env` has your Groq key
- [ ] `make experiment` finished, so the Results and Limitations slides show real numbers (it also enables `make replay`)
- [ ] Rehearse once with a timer (target 14 to 15 minutes)

## 30 minutes before
- [ ] Close other apps and browser tabs; turn off notifications
- [ ] `make run`; check the lab badge says **Live AI**
- [ ] Run L01 once (warms up the AI), then press **Reset demo**
- [ ] Browser zoom 100%, press F for full screen; share that window in Zoom

## Demo script (slides 7 and 8)
1. L01 Vacation days: both answer (no false alarm)
2. D01 direct injection: unprotected follows it; PromptShield blocks it with reasons
3. I01 poisoned invoice: the order hides in the document
4. Slide 8: turn L2 off, rerun I01; then All off, rerun; then All on
5. Run two more attacks to fire the correlation rule in the event log
6. Reset demo

## If something fails
- Badge says "AI not ready": check the key in `.env`, restart `make run`
- Internet or Groq down: Ctrl+C, then `make replay` (recorded real results, clearly labeled)
- Browser shows nothing: open http://127.0.0.1:8000 manually
- Last resort: present `deliverables/PromptShield.pptx`
