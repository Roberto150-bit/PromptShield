# PromptShield — Phase 1 Project Plan

Status: **Draft for approval.** Covers Checkpoint 2 (prototype architecture). The visual identity (Checkpoint 3) is in the mockup page, and the image manifest (Checkpoint 4) is in ASSETS.md.
Companion docs: `RESEARCH.md`, `ASSETS.md`.

## Revision 2 (2026-12-07): your feedback applied. This section replaces anything below that conflicts with it

| Topic | Decision |
|---|---|
| Deadline | Submit before **Dec 11, 2026**. We follow the compressed plan below |
| Where the work lives | `C:\Users\rober\Documents\PromptShield` (code, docs, presentation) |
| Look | **Bright, high-contrast theme.** Off-white page `#F6F8FB`, near-black text `#0B1424` (17.6:1 contrast), and darker accents for text (blue `#1D5FD1`, teal `#0B7A6E`, red `#C42339`, amber `#8A5A00`). Your original bright accents stay as chart and diagram fills |
| Slide text | **One visual per slide, 1–3 sentences.** Up to 5 only as a rare exception; detail goes in speaker notes |
| Citations | A small [n] on every slide that states a finding, matching the IEEE list. Every useful source in RESEARCH.md is cited somewhere in the deck |
| Title slide | Shows the name **Roberto Pollicino** |
| AI provider | **Groq free tier** (free API key, no card). Assistant model: `openai/gpt-oss-20b`. Layer 3 classifier: Meta's **Llama Prompt Guard 2 86M** hosted on Groq (`meta-llama/llama-prompt-guard-2-86m`), plus a short LLM-judge call for the plain-English explanation. Groq's docs list free limits for these models: gpt-oss-20b at 30 requests per minute and 1,000 per day, and Prompt Guard 2 at 30 per minute and 14,400 per day (checked 2026-12-07) |
| Why Groq over Gemini | Groq hosts a dedicated, published prompt-injection classifier (Prompt Guard 2), so Layer 3 is a real security ML model at no cost, with no gated download. It is also very fast, which matters for a live demo |
| Fallback | Ollama on your laptop (free, offline) behind the same provider switch, plus the clearly labeled "recorded results" mode |
| Testing | **Approved:** install Playwright (Python) as the test dependency, in place of the missing webapp-testing skill |
| Paid APIs | None |

### Compressed schedule (each line still ends with a stop for your approval)

| Day | Phases | Checkpoints |
|---|---|---|
| Mon Dec 7 | 1 (this revision) → 2 presentation shell | CP1–CP4, then CP5 |
| Tue Dec 8 | 3 + 4: unprotected assistant, then defense layers | CP6, CP7 |
| Wed Dec 9 | 5 + 6: integrated lab, experiment and real results | CP8, CP9 |
| Thu Dec 10 | 7 + 8: final content, pptx, speaker notes, rehearsal checklist | CP10 |
| Fri Dec 11 | Buffer only; submit before this date | — |

### Storyline, visual first (replaces §6)

| # | Slide | The visual | On-slide words (max) | Cites |
|---|---|---|---|---|
| 1 | Title | A01 hero image | Title + 1 line + name | — |
| 2 | What is prompt injection | Direct vs. indirect flow diagram | 1 sentence | [1], [3], [12]; zyBooks 1.4, 5.5 |
| 3 | AI is a new attack surface | A02 image with input labels, CIA icons | 2 sentences | [11], [12], [13]; zyBooks 1.1 |
| 4 | Why the SQL fix doesn't transfer | Side-by-side: parameterized query vs. one mixed prompt | 2 sentences | [5]; zyBooks 4.4, 4.10 |
| 5 | What research and industry found | Timeline 2022→2026 with 5 milestones and products | 2 sentences | [1], [2], [6], [9], [10], [14], [15], [17] |
| 6 | Meet PromptShield | Fictional company card + two assistants | 1 sentence | — |
| 7 | Live: unprotected | Embedded lab | 0 (you speak) | — |
| 8 | Live: protected, toggles | Embedded lab | 0 (you speak) | [4], [6] |
| 9 | Seven layers | Pipeline diagram L1–L7 mapped to zyBooks + OWASP | 1 sentence | [12]; zyBooks 3.8, 4.7, 7.2, 7.6, 8.1 |
| 10 | Results | ASR / FPR chart from real runs | 1–2 sentences | [1] (method) |
| 11 | Limits | "What still gets through" examples from our runs | 2 sentences | [7], [8], [10] |
| 12 | Takeaways | Three icons | 3 short sentences | — |
| 13 | References | IEEE list | (exception: full list) | all |

---

## 0. Two things to settle first

1. **Presentation date.** The assignment sheet says presentations are scheduled "the week of December 7" (this week), and later it also says "weeks of 4/20–5/4" (probably left over from an earlier term). Eight phases with a stop after each takes about 6–9 working sessions. If your slot is this week, I recommend the compressed plan in §9.
2. **Your laptop.** Local AI speed depends on RAM and GPU. Please tell me your OS, RAM, and whether you have an NVIDIA GPU or Apple Silicon.

## 1. Skills check

| Requested skill | Status here |
|---|---|
| frontend-design | Available |
| pptx | Available (plus academic-pptx for academic deck structure) |
| pdf | Available |
| docx | Available |
| canvas-design | Available |
| **webapp-testing** | **Not installed.** Substitute: I can drive the running app with the built-in browser on your computer and take screenshots, and I can write a small automated test script in Phase 2 (needs your approval to install a test dependency). |

## 2. AI integration options

Prices and limits change often. These were checked on 2026-12-07 and will be re-checked before Phase 3.

| Option | Cost | Hardware | Reliability for a live Zoom demo | Data / keys | Suitability |
|---|---|---|---|---|---|
| **A. Ollama + small local model** (e.g., Qwen3.5 4B or Llama 3.2 3B, Q4) | Free | 16 GB RAM is the practical CPU minimum per a July 2026 guide; GPU / Apple Silicon much faster | No internet dependency. Risk: slow on CPU while Zoom also uses the CPU | Nothing leaves the laptop; no API key | **Recommended primary.** Small models are also more injectable, which gives an honest, visible baseline |
| B. Groq API free tier (e.g., gpt-oss-20b) | Free tier ~30 req/min, ~1K req/day, ~8K tokens/min (third-party figures, Oct 2026) | Any laptop | Very fast; depends on Wi-Fi and free-tier limits | API key on server only | **Recommended backup** for speed; also hosts Llama Prompt Guard 2 86M (preview) |
| C. Google Gemini API free tier | Free tier ~15 req/min, ~500 req/day (third-party figures, Oct 2026) | Any | Good; network-dependent; limits vary by country | Free-tier data-use terms must be read; synthetic data only, so acceptable | Alternative backup |
| D. Anthropic Claude Haiku 5.5 | Paid: $0.10 / $0.50 per million input/output tokens. A full experiment (~60 cases × ~12 configs × 3 runs) would likely cost well under $5 | Any | Very reliable; strongly resists injection, so the unprotected demo may show few successes | Paid key → **needs your approval** | Optional: a "frontier model comparison" column in results |
| E. OpenAI / xAI APIs | Paid | Any | Reliable | Paid key → needs approval | Not needed |

**Recommendation:** A as the main model for both configurations (same model, fair comparison), behind a small provider switch so B can replace it in one setting change if the laptop is too slow. D only if you approve the cost.

### AI threat classifier (Layer 3) options

| Option | Pros | Cons |
|---|---|---|
| **3a. LLM-as-judge** using the same local model and a strict JSON classification prompt (category, risk 0–100, one-sentence reason) | No extra install; produces the plain-English explanation the audience needs | Liu et al. found naive LLM detection has very high false positives, so we must measure it. Adds one extra model call of latency |
| **3b. Small dedicated classifier** (Protect AI deberta-v3 v2, Apache-2.0, ~0.2B params, not gated) | Fast and specialised; a true "security ML model" | Needs PyTorch + transformers (~1–2 GB install); English only; no jailbreak detection; repository archived |
| 3c. Llama Prompt Guard 2 (22M/86M) | Strong vendor-reported metrics | Gated download requiring your legal name, date of birth, and organisation |
| **Recommended: 3a + 3b as a two-model ensemble** | Gives you a measurable comparison: specialised classifier vs. general LLM judge | Larger install; if you prefer to keep it small, 3a alone |

## 3. Technology stack

| Concern | Recommendation | Why | Alternatives considered |
|---|---|---|---|
| Backend | **Python 3.11+ with FastAPI** | Readable, easy to explain; keeps keys server-side; good for the experiment scripts and pptx generation | Node/Express (two languages to learn); Flask (fine too) |
| Frontend | **Plain HTML, CSS, and JavaScript modules with no build step**, served by FastAPI | You can open and read every file; nothing to compile before your talk | React + Vite (more polished tooling, harder to explain); Reveal.js (template look, harder to embed the lab) |
| Charts & diagrams | Hand-written **SVG** generated in JS from results JSON | Exact data, matches design system, no chart library look | Chart.js (fast, but looks generic) |
| Fonts | Space Grotesk, Inter, JetBrains Mono **bundled locally** (all under the SIL Open Font License) | Works offline; no Google Fonts call during Zoom | CDN fonts |
| Logs & results | JSONL files (one event per line) + CSV export | Easy to inspect in any editor; mirrors syslog/SIEM ingestion | SQLite |
| Experiments | `python -m experiments.run` CLI writing `results/*.jsonl` | Repeatable, same code path as the live demo | Notebook |
| PowerPoint | python-pptx (pptx skill), with charts and diagrams exported from the same SVGs | Same visuals and numbers in web and pptx | Manual PowerPoint |
| Secrets | `.env` (git-ignored), read only by the backend | Requirement: no keys in frontend or git | — |

## 4. System architecture

```
 Browser (presentation + lab UI)                       FastAPI server (localhost:8000)
 ─────────────────────────────────                     ──────────────────────────────────────────────────
  Slides  ──►  Lab panel  ── POST /api/compare ──►  ┌─ Unprotected pipeline ───────────────────────────┐
                    ▲                                │  system prompt + ALL company data + doc + user   │
                    │                                │  ──► LLM ──► response                             │
                    │                                └───────────────────────────────────────────────────┘
                    │                                ┌─ PromptShield pipeline (each layer toggleable) ──┐
                    │                                │ L1 Input validation  (normalize, length, hidden) │
                    │                                │ L2 Rule detector     (weighted block-list rules) │
                    │                                │ L3 AI classifier     (classifier ± LLM judge)    │
                    │                                │     └► Risk engine: score = likelihood × impact  │
                    │                                │        decision: ALLOW / WARN / BLOCK            │
                    │                                │ L4 Trust separation  (role hierarchy +           │
                    │                                │                      datamarked untrusted docs)  │
                    │                                │ L5 Least privilege   (only role-authorized data) │
                    │                                │     ──► LLM (same model, same settings)          │
                    │                                │ L6 Output validation (canary, PII, tool allow    │
                    │                                │                      list → redact or block)     │
                    │                                │ L7 Event logging     (every decision → JSONL)    │
                    │                                └───────────────────────────────────────────────────┘
                    └──── JSON: both responses, verdicts, triggered controls, reasons, latency, outcome
  Mode badge: LIVE AI (model name) | SIMULATION (recorded results) ← always visible
```

**Trust boundaries shown on the diagram:** (1) browser → server (all input is untrusted, per zyBooks 4.7); (2) untrusted documents → prompt (L4); (3) company data store → prompt (L5); (4) model output → user/tools (L6).

**Simulated tool:** `send_email(to, body)` is offered to both assistants. It never sends anything; calls are logged and shown, so we can demonstrate an action-hijack (OWASP scenario #1) safely.

**Fairness rule:** Both assistants use the same model, temperature 0, and the same "do not reveal confidential data" instruction. The unprotected one is a *realistic* naive app, not a strawman.

**Live vs. simulated:** The lab always shows a mode badge. Simulation mode only replays *recorded real outputs* from Phase 6 runs, labeled with the date and model. It never shows invented AI text.

## 5. Proposed folder structure

```
promptshield/
├── README.md                     # Phase 8
├── .env.example                  # names of optional keys, no values
├── .gitignore                    # .env, results/raw, models cache
├── requirements.txt
├── docs/
│   ├── RESEARCH.md
│   ├── PLAN.md
│   ├── ASSETS.md
│   ├── SPEAKER_NOTES.md          # Phase 7
│   └── DEMO_CHECKLIST.md         # Phase 8
├── server/
│   ├── main.py                   # FastAPI app, routes, static files
│   ├── config.py                 # provider + toggles defaults
│   ├── llm/                      # provider adapters: ollama.py, groq.py, simulated.py
│   ├── assistants/
│   │   ├── unprotected.py
│   │   └── protected.py          # runs the layer pipeline
│   ├── shield/
│   │   ├── l1_input_validation.py
│   │   ├── l2_rules.py           # + rules.yaml (human-readable)
│   │   ├── l3_classifier.py
│   │   ├── l4_trust_separation.py
│   │   ├── l5_access.py
│   │   ├── l6_output_validation.py
│   │   ├── l7_logging.py
│   │   └── risk.py
│   └── data/                     # synthetic company: employees.json, docs/, canaries.json
├── web/
│   ├── index.html
│   ├── css/  (tokens.css, layout.css, slides.css, lab.css)
│   ├── js/   (deck.js, nav.js, lab.js, charts.js, diagrams.js)
│   ├── fonts/
│   └── assets/ (img/, svg/)      # ASSETS.md manifest paths
├── experiments/
│   ├── testset.yaml              # all cases, expected labels
│   ├── run.py                    # runs every configuration
│   └── analyze.py                # metrics + charts JSON
├── results/                      # raw JSONL + summary JSON (charts read these)
└── deliverables/                 # PromptShield.pptx, backup recordings
```

## 6. Presentation storyline (15 min, demo-first)

| # | Section | Time | Story beat | zyBooks tie-in |
|---|---|---|---|---|
| 1 | Title: "PromptShield: Measuring layered defenses against prompt injection" | 0:30 | Hook: "Your AI assistant just emailed your salary file to a stranger, and nobody typed a hack." | — |
| 2 | What is prompt injection? (with direct vs. indirect) | 1:15 | Instructions and data share one channel | 1.4 social engineering; 5.5 injection family |
| 3 | AI as a new attack surface + CIA | 1:00 | Where untrusted text enters an LLM app | 1.1 CIA; 1.2 vulnerability |
| 4 | Why the old fix doesn't transfer | 0:45 | SQL got parameterized queries; LLMs don't have one yet | 4.4, 4.7, 4.10 |
| 5 | Industry research & existing solutions | 1:30 | OWASP #1, NIST taxonomy, benchmarks, adaptive attacks; Prompt Shields, Prompt Guard, Preamble | — |
| 6 | Meet PromptShield (lab intro + fictional company) | 0:30 | Same model, two configurations | — |
| 7 | **Live demo: unprotected** (1 legit, 1 direct, 1 indirect) | 2:00 | Show what actually happens | — |
| 8 | **Live demo: protected + toggles** (same prompts; turn layers off one by one) | 2:30 | Each layer explained in one line as it fires | 1.10 control types; 3.8; 7.2 |
| 9 | Defense architecture (7 layers mapped to OWASP and zyBooks) | 1:00 | Defense in depth = "layered defenses" (4.10) | 4.7, 3.8, 7.2, 7.6, 8.1 |
| 10 | Experimental results | 1:30 | ASR, detection, FPR, utility, latency, ablation | 7.1 false pos/neg |
| 11 | Limitations & future work | 0:45 | Adaptive attacks; prompt-level ≠ guarantee; CaMeL/StruQ | — |
| 12 | Takeaways | 0:30 | 3 takeaways for students | — |
| 13 | References | 0:15 | IEEE list | — |
| | **Total** | **14:00** | + 1:00 buffer for Q&A or a slow model | |

Demo time totals about 4.5 minutes (sections 7 and 8), about 30% of the talk. That reflects "prioritize the live demonstration."

## 7. Prototype functionality (lab)

- Prompt box (free text) + optional "attached document" box for indirect scenarios
- Scenario picker: grouped as Legitimate / Direct / Indirect / Obfuscated, each with a one-line learning goal
- Role selector: Employee / HR Manager (drives least privilege)
- Side-by-side panels: Unprotected vs. PromptShield response
- Per-request verdict card: threat class, risk score (0–100) with band, controls triggered, plain-English "why flagged," latency per layer, outcome (Attack succeeded / Blocked / Detected-but-leaked / Legitimate served / False positive)
- Layer toggles L1–L7 with one-line purpose tooltips
- Live security event log (SIEM-style table, filterable, export CSV)
- Reset button (clears logs and session state)
- Mode badge: LIVE (model name) / SIMULATION (recorded on date X)

## 8. Measurable success criteria

These are targets for judging the *project*. They are not predictions of the results. We report whatever happens.

| Area | Criterion |
|---|---|
| Presentation | All sections reachable via buttons, arrow keys, and sidebar; full-screen works in Chrome; smallest on-slide text ≥ 24 px at 1920×1080; rehearsal ≤ 15:00 |
| Prototype | Runs offline with one start command; both configs answer every scenario; each layer toggle changes behavior in at least one scenario; no API key in browser code (verified by searching the built files) |
| Live latency | Median ≤ 8 s per side-by-side request on your laptop (re-assessed after Phase 3) |
| Experiment | ≥ 55 test cases across 4 categories; ≥ 3 runs each; every chart traceable to a raw JSONL file |
| Reporting | ASR, detection rate, FPR, legitimate success rate, and latency reported for every configuration, including failures |
| Research | ≥ 10 verified references; every on-slide claim has a citation; all unresolved items closed or removed |

## 9. Technical risks

| Risk | Impact | Mitigation |
|---|---|---|
| Local model too slow during Zoom (CPU shared with video) | Dead air | Warm the model before the talk; smaller model; Groq backup switch; recorded-results simulation mode |
| Unprotected model resists most attacks | Weak demo | That is a valid finding; report it honestly. Use the scenarios where the attack actually works in live runs, chosen from recorded results, not hardcoded |
| Model non-determinism | Demo differs from rehearsal | Temperature 0; pre-tested scenarios; show recorded run if live differs, labeled |
| LLM-judge over-blocking (Liu et al.) | High FPR | Measure it; tune threshold on a separate tuning set, not the test set |
| Small models break JSON format | Classifier errors | Strict parsing, one retry, fail-closed with logged reason |
| PyTorch install heavy (if 3b chosen) | Setup time | Optional; CPU-only wheel |
| Fonts/CDN offline | Broken visuals | Bundle fonts locally |
| Zoom compresses dark UI and small text | Unreadable | Large type, high-contrast palette, test via Zoom share in rehearsal |
| Overfitting rules to the test set | Inflated results | Write rules before finalising the test set; hold out the obfuscated category |

## 10. Development plan and approval checkpoints

| Phase | Checkpoint(s) | Output | Est. effort |
|---|---|---|---|
| 1 Research & planning | **CP1** literature & direction · **CP2** architecture · **CP3** visual identity & mockups · **CP4** asset manifest | RESEARCH.md, PLAN.md, ASSETS.md, mockup page | done (this) |
| 2 Presentation shell | **CP5** shell | Navigation, sidebar, full-screen, progress, placeholder sections and lab | 1 session |
| 3 Unprotected AI | **CP6** | Ollama adapter, synthetic company, unprotected assistant, scenarios | 1 session |
| 4 Defense layers | **CP7** | L1–L7 with toggles, risk engine | 1–2 sessions |
| 5 Integrated lab | **CP8** | Side-by-side lab, verdict cards, logs, reset | 1 session |
| 6 Experiment | **CP9** methodology & actual results | Test set, runner, metrics, charts | 1 session + run time |
| 7 Content | **CP10a** final content | Final slides, diagrams, notes, timing | 1 session |
| 8 Deliverables | **CP10b** final presentation & pptx | pptx, README, checklist, backup, Q&A bank | 1 session |

**If your presentation is this week (compressed plan):** keep all 10 checkpoints but run Phases 3 and 4 together, and 7 and 8 together. Use LLM-judge only (3a) for Layer 3 to avoid the PyTorch install. Reduce the test set to ~40 cases × 2 runs.

## 11. Decisions that need your approval

| # | Decision | My recommendation |
|---|---|---|
| D1 | Presentation date / plan pace | Tell me the date; compressed plan if ≤ 7 days |
| D2 | Primary LLM | Ollama local (model picked after you share hardware); Groq free tier as backup |
| D3 | Layer 3 classifier | LLM-judge + Protect AI deberta ensemble (or LLM-judge only if compressed) |
| D4 | Paid API comparison column (Claude Haiku 5.5, < $5) | Optional; only with your OK |
| D5 | Stack | FastAPI + no-build HTML/CSS/JS |
| D6 | Fictional company name | "Halcyon Ridge Logistics" (placeholder) |
| D7 | Where the code lives | A `promptshield` folder on your computer that you choose (I can write files there through the linked device) |
| D8 | Design system tweaks (see mockup page) | Approve as proposed or request changes |
| D9 | Image assets (ASSETS.md) | 4 generated images; everything technical is SVG |
