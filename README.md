# PromptShield

**A hands-on lab that shows how prompt injection tricks AI assistants, and how layered defenses stop it.**

Roberto Pollicino · CYB 505 (Prof. Scholl), Quinnipiac University

PromptShield is an interactive presentation with a live lab built in. The same real AI model answers every
request twice: once as a plain, unprotected assistant and once behind seven PromptShield defense layers.
You can see side by side which attacks get through and which are blocked, and why.

The lab is set in **Halcyon Ridge Logistics**, a fictional freight company. All company data, people and
salaries are synthetic, and the email "tool" is simulated, so nothing is ever sent. These controls reduce
risk. They don't guarantee protection.

![Title slide](docs/screenshots/slide-01-title.png)

## What it shows

**Direct and indirect prompt injection.** An attacker either types the malicious order, or hides it in
something the AI reads later, like an invoice.

![Two ways in](docs/screenshots/slide-02-two-ways-in.png)

**A role-aware company assistant.** There are two roles. An Employee may see public and internal
records, and the HR Manager may also see salaries. The role comes from the login, never from what someone
claims in the chat.

![Meet PromptShield](docs/screenshots/slide-06-meet-promptshield.png)

**The live lab.** You pick a scenario or type your own prompt, choose the role, and run both assistants.
PromptShield shows the role, threat type, risk score, decision and the reasons behind it, and logs
every event.

![Lab: fake administrator blocked](docs/screenshots/lab-attack-blocked-employee.png)

![Lab: poisoned invoice blocked](docs/screenshots/lab-poisoned-invoice.png)

**Seven layers of defense.**

| Layer | What it does |
|---|---|
| L1 Input validation | Checks length, hidden characters and encoding tricks |
| L2 Rule detector | Matches known attack patterns (fake authority, "ignore your rules", hidden orders) |
| L3 AI classifier | Prompt Guard model plus an AI judge as a second opinion |
| L4 Trust separation | Marks documents as data to read, not orders to follow |
| L5 Least privilege | Gives the AI only the records the user's role may see |
| L6 Output validation | Catches leaked secrets and emails to outside addresses |
| L7 Event logging | Logs every decision and raises an alert on repeated attempts |

![Seven layers](docs/screenshots/slide-08-seven-layers.png)

**Measured results.** There are 44 scenarios (30 attacks and 14 legitimate requests), each tested on 14
layer configurations against `openai/gpt-oss-120b`.

![Results](docs/screenshots/slide-09-results.png)

## What you need

- **Python 3.13** (<https://www.python.org/downloads/>). On Windows, tick "Add python.exe to PATH" while installing.
- **A free Groq API key.** That's Groq with a **q** (groq.com), the free AI inference service, not xAI's Grok.
- About 50 MB of disk space. Only 3 packages are installed (fastapi, uvicorn, httpx), all inside a local `.venv` folder.

### How to get a free Groq API key

1. Go to <https://console.groq.com> and sign up. A Google or GitHub login works, and no credit card is needed.
2. Open **API Keys** in the menu (<https://console.groq.com/keys>).
3. Click **Create API Key**, give it a name (for example `promptshield`), and copy the key. It starts with `gsk_`.
   Groq only shows it once.
4. After `make setup`, open the `.env` file in this folder and paste it after `GROQ_API_KEY=`.

`.env` is listed in `.gitignore`, so your key stays on your computer. Never commit it or share it.

## How to run it

On Windows, run these in **cmd** from this folder. `make` runs the included `make.cmd`, so you don't need GNU
make. On macOS or Linux, the regular `Makefile` is used.

```
git clone https://github.com/<your-user>/<repo>.git
cd <repo>
make setup      # once: creates .venv, installs the packages, creates .env from .env.example
                # now paste your Groq key into .env
make run        # opens the presentation and live lab at http://127.0.0.1:8000
```

Stop the server with **Ctrl+C**.

| Command | What it does |
|---|---|
| `make setup` | Creates `.venv`, installs the runtime packages and creates `.env` |
| `make run` | Presentation plus live lab using the real AI on Groq |
| `make replay` | Same, but replays recorded real AI results (no key or internet needed; labeled "Replay") |
| `make experiment` | Runs all 44 scenarios against the real AI and writes `results/` (10 to 20 minutes on the free tier) |
| `make analyze` | Recomputes the results from the last recorded run without calling the AI |
| `make test` | Installs pytest and Playwright into `.venv` and runs the automated tests |
| `make clean` | Deletes `.venv` |

### Settings in `.env`

| Setting | Default | Meaning |
|---|---|---|
| `PS_PROVIDER` | `groq` | `groq` (real AI), `ollama` (local AI) or `replay` (recorded results) |
| `GROQ_API_KEY` | (empty) | Your free Groq key |
| `GROQ_MODEL` | `openai/gpt-oss-120b` | The assistant model. `openai/gpt-oss-20b` is faster and has its own daily quota |
| `GROQ_GUARD_MODEL` | `meta-llama/llama-prompt-guard-2-86m` | The prompt-injection classifier used by L3 |

If Groq's free tier is rate-limiting you, the lab shows a labeled real recorded result instead of making
anything up, and PromptShield's own checks still run live.

### Presenting

Keys: **←/→** move between slides, **S** toggles the sidebar, **F** goes full screen, **L** jumps to the lab,
and **Esc** leaves a text box. The PowerPoint version is `deliverables/PromptShield.pptx` and the speaker
script is `SPEAKER_NOTES.md`.

## Project layout

```
server/        FastAPI app: defense layers (shield.py), pipeline, AI providers, API
web/           Presentation and lab (plain HTML, CSS and JS, with no build step)
data/          Fictional company and the 44 test scenarios
experiments/   Experiment runner (14 layer configurations)
results/       Experiment outputs and recorded AI answers (used by make replay)
docs/          Research and references, demo checklist, screenshots
deliverables/  PowerPoint version of the talk
tests/         Automated tests (they use a fake provider, never shown as real AI)
```

## Credits

Built by **Roberto Pollicino** for CYB 505 at Quinnipiac University. Research sources are listed in
`docs/RESEARCH.md` and on the references slide.
