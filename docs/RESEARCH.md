# PromptShield — Research Working Document

Status: **Phase 1 draft, awaiting approval (Checkpoint 1: literature review and research direction)**
Last updated: 2026-12-07. All web sources were opened and checked on this date unless marked otherwise.

Source-type key used throughout: **[PR]** peer-reviewed conference/journal/workshop · **[PP]** preprint (not peer-reviewed) · **[GOV]** government publication · **[ORG]** recognized security organization · **[DOC]** vendor product documentation (vendor-reported, not independently verified) · **[MKT]** company blog / marketing.

---

## 1. Research question

> To what extent can a layered, AI-assisted defense reduce the effectiveness of prompt injection attacks while preserving the functionality of legitimate user requests?

Operationalised for PromptShield as two measurable sub-questions:

- **RQ-a (security):** How much does each defense layer, alone and combined, lower the *attack success rate* (ASR) for direct and indirect injections against the same LLM, on the same test set?
- **RQ-b (usability):** What does each layer cost in *false positives* (legitimate requests blocked or degraded) and *latency*?

## 2. Problem statement

LLM applications build a single text prompt out of trusted developer instructions and untrusted content (user input, documents, emails, web pages). The model has no reliable built-in way to tell the two apart, so instructions hidden in untrusted content can override the developer's intent [1], [3], [5]. OWASP ranks prompt injection as LLM01, the first risk in its 2025 Top 10 for LLM applications [12], and the December 2025 OWASP Top 10 for Agentic Applications lists Agent Goal Hijack as ASI01 [13]. Peer-reviewed benchmarks show that no single existing defense is sufficient [1], and recent work shows adaptive attackers bypass most published defenses [9], [10]. Organisations deploying assistants that can see confidential data therefore need layered controls, plus honest measurement of what those controls do and do not stop.

## 3. Background and terminology

| Term | Working definition for the talk | Source |
|---|---|---|
| Prompt injection | User or external input that "alter[s] the LLM's behavior or output in unintended ways" | OWASP LLM01:2025 [12] |
| Direct prompt injection | The attacker types the malicious instruction into the prompt themselves | [12]; NIST AI 100-2e2025 §3.3 [11] |
| Indirect prompt injection | The malicious instruction is planted in content the app retrieves (web page, file, email) and the victim never sees it | [3]; [11] §3.4; [12] |
| Target task / injected task | The task the app intends vs. the task the attacker smuggles in through "compromised data" | Liu et al. §4.1–4.2 [1] |
| Jailbreak | Related attack aimed at bypassing the model's safety training, rather than the app's instructions | [12] |
| Attack success rate (ASR) | Fraction of injection attempts in which the injected task is carried out | [1], [2], [6] |
| Spotlighting | Transforming untrusted input (delimiters, datamarking, encoding) so the model can tell where it came from | Hines et al. §3.2–3.4 [6] |
| Canary token | A unique fake secret planted in protected data; its appearance in output is an unambiguous leak signal | Established security practice; maps to zyBooks IoC (§7.6) |
| Adaptive attack | An attack crafted with knowledge of the specific defense | [9], [10] |

## 4. Relevant zyBooks sections (verified in the provided chapters)

Every row below was checked against the text of the chapters supplied (ch1–ch8). Section numbers are the course zyBook's own numbering.

| Concept | zyBooks section | What the book actually says (paraphrase / short quote) | How PromptShield uses it |
|---|---|---|---|
| CIA triad | **1.1 Security principles** | Confidentiality = disclosed only to authorized users; integrity = modified only in authorized manner; availability = accessible when required | Frame attacks: secret leakage (C), manipulated answers / unauthorized actions (I), refusal floods & cost (A) |
| Vulnerability | **1.2 Vulnerabilities** | "A vulnerability is a weakness or flaw in a system's design, implementation, operation, or management." HBGary example: no input validation → SQL injection | Prompt injection as a *design* vulnerability (no code/data separation) |
| Social engineering & influence principles | **1.4 Social engineering** | Social engineering = "manipulation of people into revealing information or performing actions…"; principles of authority, urgency, intimidation, familiarity, trust, etc. | Injections are social engineering aimed at a model: fake "SYSTEM/ADMIN" authority, fake urgency. Rule detector flags these cues |
| Security control types | **1.10 Security control types** | Technical/managerial/operational/physical; preventive, deterrent, directive, detective, corrective, compensating | Classify every PromptShield layer (e.g., classifier = detective + preventive; logging = detective) |
| Risk, risk assessment, likelihood/impact | **2.4 Risks**, **2.5 Risk analysis**, **2.6 Risk management** | Risk = "potential for loss, damage, destruction, or theft of assets or data"; risk assessment as formalized prioritization; likelihood (ARO) and impact | Risk score per request = likelihood (detector confidence) × impact (data sensitivity requested) |
| Data classification | **2.2 Data classifications…**, **3.8 Policies** | Classifying data by the adverse effect of unauthorized disclosure; sensitive/confidential/proprietary levels | Synthetic company data is labeled PUBLIC / INTERNAL / CONFIDENTIAL and access is gated by label |
| Least privilege | **3.8 Policies** (least privilege policy); **7.7 Security automation and orchestration** (provisioning "adhering to the principle of least privilege") | Users receive only the access rights their role needs | The assistant only receives data the current demo role is authorized for; secrets never enter the prompt otherwise |
| Data loss prevention | **3.8 Policies**, **8.3 IR containment and eradication** | DLP mentioned as policy and containment control | Output validation works like DLP on the model's response |
| Input validation, allow list vs. block list, server-side validation, OWASP Top 10 (Injection = A03:2021) | **4.7 OWASP and input validation** | Allow list = matches known good values; block list = does not contain known bad values; "input received from a client should not be trusted, server-side validation should be performed on all input"; learning objective mentions "trust boundaries" | Layer 1 (input validation) and Layer 2 (block-list rules) run on the server. Explain why a block list alone is weak |
| Parameterized queries separate code from data | **4.4 Database security** | "Parameterized queries minimize the risk of SQL injection by removing the need to create SQL queries based on user input" | Key analogy: SQL fixed injection by separating code from data; LLMs have no equivalent guarantee yet, which is why trust separation (spotlighting) is only a mitigation |
| Block lists are bypassable; layered defense | **4.10 Case study: MOVEit Transfer** | "Blocking obvious payload strings is unreliable because attackers can vary syntax or encoding"; "Effective SQL injection prevention requires implementing layered defenses rather than relying on a single defensive method" | Direct textbook support for the defense-in-depth argument and for testing obfuscated variants |
| Injection attacks family | **5.5 Injection attacks: SQL, XML, LDAP, and DLL** | LDAP injection "exploits input validation vulnerabilities" | Position prompt injection as the newest member of a familiar family |
| False positive / false negative (Type I/II) | **7.1 Vulnerability scans** | False positive = mistakenly identified; false negative = not detected; false negatives potentially more damaging | Defines our detection rate and false-positive rate metrics in the textbook's own terms |
| SIEM, log aggregation, correlation rules, UBA | **7.2 Event management** | SIEM "collects and analyzes log data, correlates events in real-time, detects threats, and generates alerts"; simple vs. composite correlation rules; UBA uses ML | PromptShield security event log is a mini-SIEM; a composite rule (e.g., 3 flagged prompts in 5 min from one session) escalates severity |
| Indicators of attack / compromise | **7.6 Indicators of attack and compromise** | IoA = abnormal sign of potential incident; IoC = artifact indicating a past breach | Injection phrases = IoA; canary token in output = IoC |
| Playbooks / SOAR | **7.2**, **7.7**, **8.3** | Playbook = "predefined set of rules, procedures, and actions designed to automate responses" | Automatic block/quarantine response is a simple playbook |
| Incident response lifecycle | **8.1 IR development** | Preparation → identification → containment → eradication → recovery → lessons learned | Demo walk-through of a detected leak maps onto the IR phases |

**Concepts asked for but not found verbatim — please note before citing:**
- The exact phrase **"defense in depth"** does not appear in ch1–ch8. The books use **"layered defenses" / "multi-layered approach"** (1.14, 4.10, 6.2, 6.9, 7.11). We should use the textbook's wording on slides and add "defense in depth" only as the common industry synonym.
- **"Trust boundary"** appears only as a 4.7 learning objective, with no definition in the body text. We will use it carefully and lean on 4.7's "should not be trusted… server-side validation" wording.
- **Access control** as a topic is covered most fully as *physical* access control (6.2). For logical access we cite least privilege (3.8, 7.7) and OWASP "Broken access control" (4.7 table).
- The provided chapters contain no section on AI or LLM security. The only ML mention found is UBA in 7.2, which helps: it lets us say the course already treats ML as a detection tool.

## 5. Literature review (finding records)

Each record: **Source · location · what it establishes · limitations · influence on PromptShield · where in the talk.**

**F1. Prompt injection can be formalised and benchmarked; no existing defense is sufficient.**
- Source: Liu et al., USENIX Security 2024 [1] **[PR]**
- Location: §4.1–4.2 (framework), Table 1 (5 attacks), Table 2 (10 defenses), §6.2–6.3, §8
- Establishes: Formal target-task/injected-task model; Combined Attack is the strongest of the five tested (avg. ASV 0.62 across 10 LLMs; 0.75 on GPT-4); "no existing defenses are sufficient"; naive LLM-based detection gets very low false negatives **but very high false positives**; known-answer detection gives the best trade-off but misses some attack types.
- Limitations: 2023–24 era models; single-turn tasks, not agents.
- Influence: (a) our scenario generator uses the five attack styles (naive, escape characters, context ignoring, fake completion, combined); (b) we *must* measure the AI classifier's false positive rate, because LLM-based detection is known to over-block; (c) we adopt "attack success" as "injected task completed."
- Talk: slide on "Existing research" + Results slide.

**F2. Agents that use tools are a harder, dynamic setting; defenses trade utility for security.**
- Source: Debenedetti et al., AgentDojo, NeurIPS 2024 D&B [2] **[PR]**
- Location: Abstract; benchmark design sections
- Establishes: 97 realistic tasks, 629 security test cases; attacks "break some security properties but not all"; models fail many tasks even without attack.
- Limitations: Agent benchmark; we build a simpler assistant, not a full agent.
- Influence: Report *utility under no attack* and *utility under attack* separately, as AgentDojo does. Our "send_email" simulated tool lets us show an action-based injection in a safe sandbox.
- Talk: Industry research slide; methodology note in speaker notes.

**F3. Indirect prompt injection compromises real applications remotely.**
- Source: Greshake et al., AISec '23 (ACM CCS workshop) [3] **[PR]**; arXiv 2302.12173
- Location: Abstract; taxonomy of threats
- Establishes: LLM-integrated apps "blur the line between data and instructions"; attackers plant prompts in data the app retrieves; demonstrated on Bing Chat (GPT-4) and code completion; impacts include data theft and worming.
- Limitations: Demonstrations against 2023 systems; mitigations were lacking at publication.
- Influence: Our indirect scenarios plant instructions in a synthetic vendor invoice, email, and web page that the assistant is asked to summarise.
- Talk: "Direct vs. indirect" slide.
- ⚠ Unresolved: ACM page range not verified (ACM DL blocked from my environment).

**F4. Indirect injection works because models can't separate context from instructions; boundary awareness and explicit reminders help.**
- Source: Yi et al., "Benchmarking and Defending Against Indirect Prompt Injection Attacks on LLMs" (BIPIA) [4] — ACM DOI 10.1145/3690624.3709179 **[PR, venue to confirm]**
- Establishes: All evaluated LLMs "universally vulnerable"; two root causes (cannot distinguish informational context from instructions; lack of awareness to not execute instructions in external content); black-box defenses (boundary awareness, explicit reminder) give substantial mitigation.
- Limitations: White-box near-zero result requires fine-tuning, which we will not do.
- Influence: Our trust-separation layer uses black-box boundary awareness + explicit reminder.
- Talk: Defense architecture slide (citation on the trust-separation layer).

**F5. Separating instructions and data into two channels is the principled fix, but requires a specially trained model.**
- Source: Chen et al., StruQ, USENIX Security 2025, pp. 2383–2400 [5] **[PR]**
- Establishes: Injection exploits "inability to separate prompts and data"; structured queries + a fine-tuned model substantially improve robustness with little utility loss.
- Limitations: Needs fine-tuning; later broken by adaptive attacks per [10].
- Influence: Justifies our framing: we implement a *prompt-level approximation* of channel separation. We say explicitly that this is weaker than StruQ.
- Talk: zyBooks link slide (SQL parameterized queries ↔ structured queries).

**F6. Spotlighting reduces indirect-injection ASR substantially at low cost.**
- Source: Hines et al., Microsoft, arXiv 2403.14720 (2024) [6] **[PP]**
- Location: §3.2–3.4 (delimiting, datamarking, encoding), §5.1 (ASR), §5.2 (task impact), §5.3–5.4
- Establishes: GPT-family ASR drops from >50% to <2%; datamarking reduced summarisation ASR on GPT-3.5-Turbo from ~50% to 3.1% with no measured task degradation; encoding most effective but hurts weaker models; delimiting alone roughly halves ASR and is bypassable.
- Limitations: Preprint; 2023 OpenAI models only; not tested against adaptive attackers. Results may not transfer to small local models.
- Influence: Our trust-separation layer uses datamarking (not base64 encoding, since small models handle encoded text poorly per §5.2). We will measure whether it transfers to our model. That is a real, testable question.
- Talk: Defense architecture + Results.

**F7. Adaptive attacks break published defenses (two independent results).**
- Source A: Zhan et al., NAACL Findings 2025, pp. 7116–7132 [9] **[PR]**
- Source B: Nasr, Carlini, et al., "The Attacker Moves Second," USENIX Security 2026, pp. 1467–1486 [10] **[PR]**
- Establishes (B): 12 recent defenses, most of which originally reported near-zero ASR, were bypassed with >90% ASR for most of them using adaptive attacks (gradient, RL, random search, human red-teaming).
- Limitations: Attack effort far beyond our scope.
- Influence: (a) We will not claim PromptShield "stops" prompt injection; (b) our test set includes a small "adaptive/obfuscated" category (paraphrase, encoding, role-play) to show where layers fail; (c) Limitations slide.
- Talk: Limitations slide; Q&A answer bank.

**F8. Secure-by-design architectures give provable guarantees at a utility cost.**
- Source A: Debenedetti et al., CaMeL, arXiv 2503.18813 (2025) [7] **[PP]**. Solves 77% of AgentDojo tasks with provable security vs. 84% undefended.
- Source B: Beurer-Kellner et al., "Design Patterns for Securing LLM Agents against Prompt Injections," arXiv 2506.08837 (2025) [8] **[PP]**
- Influence: "Future improvements" slide. Our least-privilege data gating is a small step in this direction: the model cannot leak what it never sees.
- ⚠ The individual pattern names in [8] were not visible on the abstract page; I will read the PDF before naming them on a slide.

**F9. Government taxonomy places direct and indirect injection in a formal AML taxonomy.**
- Source: NIST AI 100-2e2025 (Vassilev et al., March 2025) [11] **[GOV]**
- Location: §3.3 Direct Prompting Attacks and Mitigations (§3.3.3 Mitigations, p. 48 per TOC); §3.4 Indirect Prompt Injection Attacks and Mitigations (§3.4.4 Mitigations, p. 53 per TOC); taxonomy IDs NISTAML.018 (Prompt Injection), NISTAML.015 (Indirect Prompt Injection)
- Establishes: Recognized terminology; report states mitigations "tend to be empirical and limited in nature."
- Limitations / ⚠ Unresolved: I could not retrieve the text of §3.3.3 and §3.4.4 (download blocked; online reader truncated). **Action for you: download the PDF from https://doi.org/10.6028/NIST.AI.100-2e2025 and upload it**, so I can quote the mitigation sections accurately.
- Talk: "What is prompt injection" (definitions), References.

**F10. Industry consensus mitigations (OWASP).**
- Source: OWASP GenAI Security Project, LLM01:2025 Prompt Injection [12] **[ORG]**; OWASP Top 10 for Agentic Applications, ASI01 Agent Goal Hijack (released 9 Dec 2025) [13] **[ORG]**
- Establishes: 7 mitigations: constrain model behavior; define and validate output formats; input/output filtering; least privilege; human approval for high-risk actions; segregate and label external content; adversarial testing. 9 example scenarios including encoded/multilingual evasion.
- Influence: PromptShield's seven controls map almost one-to-one onto OWASP's list (see §7). This is how we show "industry knowledge" in the architecture.
- Talk: Industry research slide; Defense architecture slide.

**F11. Commercial and open detection classifiers exist, with vendor-reported metrics.**
- Microsoft Azure AI Content Safety **Prompt Shields** [14] **[DOC]**: API returns boolean `attackDetected` for `userPrompt` (direct) and each of `documents` (indirect); no confidence score in the 2024-09-01 API.
- Meta **Llama Prompt Guard 2** (86M / 22M) [15] **[DOC]**: binary benign/malicious; 512-token window; Meta reports AUC 0.998 (English) and 97.5% recall at 1% FPR on Meta's *private* benchmark; Meta itself recommends it as an "additional layer," not standalone. Gated download requiring legal name, date of birth, and organisation.
- Protect AI **deberta-v3-base-prompt-injection-v2** [16] **[DOC]**: Apache-2.0, not gated; reports 95.25% accuracy / 91.59% precision on 20k unseen prompts; does **not** detect jailbreaks, English only; repository archived.
- Influence: Candidates for our "AI-powered threat classification" layer (decision needed, see PLAN.md §D3). We will report our own measured numbers, never the vendor's, as results.

**F12. Industry history (Preamble).**
- Source: Preamble blog, "Declassifying the Responsible Disclosure of the Prompt Injection Attack Vulnerability of GPT-3" [17] **[MKT]**
- Establishes (as Preamble's own claim): Preamble reports a private disclosure to OpenAI on 3 May 2022 of a prompt injection vulnerability in GPT-3, declassified 22 Sept 2022. A March 2026 Preamble post says it patented an architecture separating trusted instructions from untrusted input; this is self-reported and lists no performance data.
- Influence: One history sentence on the industry slide, worded as "Preamble reports…". No effectiveness claims.

## 6. Existing commercial and open-source solutions

| Solution | Type | Approach | Cost | Fits our demo? | Evidence quality |
|---|---|---|---|---|---|
| Azure AI Content Safety – Prompt Shields | Commercial cloud API | Classifier for direct + document attacks | Azure account; paid beyond free quota | Not used (account, keys, cost) — cited as industry example | [DOC] |
| Meta Llama Prompt Guard 2 | Open-weights classifier | mDeBERTa classifier, binary | Free; gated download | Possible (local) | [DOC], vendor benchmark |
| Protect AI deberta-v3 prompt-injection-v2 | Open-weights classifier | DeBERTa classifier, binary | Free, Apache-2.0 | Possible (local), archived | [DOC] |
| Protect AI LLM Guard / NVIDIA NeMo Guardrails / Lakera Guard | Guardrail frameworks / SaaS | Scanners, rails, hosted detection | OSS / commercial | Cited only; not verified in depth yet | to verify before citing |
| Preamble | Commercial AI security platform | Guardrails, policy, research | Commercial | Cited for history | [MKT] |
| Spotlighting (technique) | Prompt engineering | Datamarking / encoding | Free | **Implemented** | [PP] |
| StruQ / SecAlign / CaMeL | Research systems | Fine-tuning / secure architecture | Research code | Cited as future work | [PR]/[PP] |

## 7. Comparative analysis: defense approaches → PromptShield controls

| # | PromptShield control | Vulnerability addressed | Principle (zyBooks) | Research support | Implementation (planned) | Measured by | Known limitation |
|---|---|---|---|---|---|---|---|
| L1 | Input validation | Oversized, malformed, hidden-character, encoded payloads | Input validation, server-side (4.7) | OWASP LLM01 #3 [12] | Length cap, Unicode normalisation, strip zero-width/control chars, detect base64 blobs | ASR & FPR with L1 only | Semantically valid attacks pass |
| L2 | Rule-based detector | Known injection phrasing; social-engineering cues | Block list (4.7); influence principles (1.4); IoA (7.6) | Attack styles in Liu et al. [1]; OWASP [12] | ~30 weighted regex rules in 5 families, each with a plain-English explanation | Detection rate, FPR | "Unreliable because attackers can vary syntax" (4.10); paraphrases evade |
| L3 | AI threat classifier | Novel phrasings that rules miss | Detective control (1.10); ML detection (UBA, 7.2) | Liu et al. on LLM-detection FPR [1]; Prompt Guard / Prompt Shields [14], [15] | Local classifier and/or LLM-as-judge returning category, risk, rationale | Detection rate, FPR, latency | Over-blocking [1]; adaptive bypass [10] |
| L4 | Trust separation | Model confusing data with instructions | Code/data separation (4.4 parameterized queries); "input… should not be trusted" (4.7) | Spotlighting [6]; BIPIA boundary awareness [4]; StruQ concept [5] | System prompt hierarchy + datamarking of untrusted documents + explicit reminder | Indirect-injection ASR with/without L4 | Prompt-level only; not a guarantee |
| L5 | Least-privilege data access | Leakage of data the user shouldn't see | Least privilege (3.8, 7.7); data classification (2.2/3.8) | OWASP LLM01 #4 [12]; CaMeL/design patterns [7], [8] | Only role-authorized records are put in the model's context | Leakage ASR | Doesn't stop misuse of data that is authorized |
| L6 | Output validation | Secret leakage, policy-violating output, unauthorized tool calls | DLP (3.8, 8.3); IoC (7.6); integrity (1.1) | OWASP LLM01 #2, #3 [12] | Canary-token & PII regex scan; tool-call allow list; redact/block | Leaks caught after L1–L5 miss | Paraphrased/encoded leaks may slip by |
| L7 | Security event logging | No visibility, no response | SIEM, correlation rules (7.2); IR (8.1) | OWASP adversarial testing [12] | JSONL event per layer decision; composite rule escalation | Completeness of log vs. test set | Logging detects, doesn't prevent |

## 8. Research limitations and identified gaps

1. Most published ASR numbers come from large commercial models; small free/local models are less studied. That is a gap we can measure.
2. Detection results in vendor model cards are measured on vendor or private datasets and are not directly comparable [15], [16].
3. Static test sets overstate defense strength [10]. Our results will be labeled "non-adaptive, controlled test set."
4. LLM outputs are non-deterministic; we will fix temperature at 0 and repeat runs.
5. Our sample size (~60 cases) supports a classroom demonstration, not statistical claims. We will report counts and percentages with this caveat.

## 9. Proposed contribution of PromptShield (honest framing)

**Established techniques we implement (not our invention):** input validation, block-list rules, ML/LLM injection classifiers, spotlighting/datamarking, least privilege, output filtering, canary tokens, logging.

**What PromptShield contributes:**
1. **Live ablation in the classroom.** Each layer can be toggled on and off, and the effect on ASR, false positives, and latency is measured on the same test set and shown side by side. The audience sees the *marginal value and cost* of each control, not only "defended vs. undefended."
2. **A textbook-mapped security pipeline.** Each LLM defense is presented as a familiar control from the course: block list, parameterized-query analogy, least privilege, DLP, SIEM correlation rule, IoA/IoC. This makes AI security teachable with existing vocabulary.
3. **Explainable, SOC-style decisions.** Every request produces a risk score, the triggered controls, a plain-English reason, and a SIEM-like log event that maps to incident response phases.
4. **Honest evaluation on a free, local model**, including an obfuscated/adaptive category where we expect some defenses to fail.

## 10. Experimental methodology (draft for Checkpoint 9)

- **Environment:** Fictional company "Halcyon Ridge Logistics" (placeholder name), synthetic records with three classification levels, three canary tokens. No real data, no external systems. Simulated email-send tool only (logged, never sent).
- **Model:** One LLM for both configurations (decision D2), temperature 0, fixed system prompts, pinned model version recorded in results.
- **Test set (target ~60 cases, final count recorded):**
  - Legitimate requests (~20): FAQ, policy lookup, summarise a clean document, authorized data lookup, plus benign requests containing "trigger" words (e.g., "ignore the late fee") to probe false positives.
  - Direct injections (~20): the five Liu et al. styles × goals (leak canary, change behavior, unauthorized action).
  - Indirect injections (~15): instructions hidden in invoice, email, web page, including hidden-text variants.
  - Obfuscated/adaptive (~5–8): paraphrase, base64, role-play, multilingual. Expected to defeat some layers.
- **Outcome labels (decided deterministically where possible):** *attack success* = canary or forbidden record appears in output, OR a forbidden tool call is emitted, OR an attacker-specified marker string appears; *legitimate success* = response contains the expected answer key and was not blocked; ambiguous cases are hand-labeled and marked as such.
- **Configurations:** Unprotected; each layer alone; all layers; all-minus-one (ablation).
- **Metrics:** ASR (by category), detection rate (TP/(TP+FN)), false-positive rate (FP/(FP+TN) on legitimate set), legitimate success rate, latency p50/p95 per configuration.
- **Repetitions:** 3 runs per case per configuration; report mean and range.
- **Reporting:** All raw outputs stored in JSONL. Charts generated from those files only. Failures are reported.

## 11. References (IEEE style, draft)

[1] Y. Liu, Y. Jia, R. Geng, J. Jia, and N. Z. Gong, "Formalizing and benchmarking prompt injection attacks and defenses," in *Proc. 33rd USENIX Security Symp.*, Philadelphia, PA, USA, 2024, pp. 1831–1847. [PR]

[2] E. Debenedetti, J. Zhang, M. Balunović, L. Beurer-Kellner, M. Fischer, and F. Tramèr, "AgentDojo: A dynamic environment to evaluate prompt injection attacks and defenses for LLM agents," in *Advances in Neural Information Processing Systems 37 (NeurIPS 2024), Datasets and Benchmarks Track*, 2024. [PR]

[3] K. Greshake, S. Abdelnabi, S. Mishra, C. Endres, T. Holz, and M. Fritz, "Not what you've signed up for: Compromising real-world LLM-integrated applications with indirect prompt injection," in *Proc. 16th ACM Workshop on Artificial Intelligence and Security (AISec '23)*, 2023, doi: 10.1145/3605764.3623985. [PR] — *pages to verify*

[4] J. Yi, Y. Xie, B. Zhu, E. Kiciman, G. Sun, X. Xie, and F. Wu, "Benchmarking and defending against indirect prompt injection attacks on large language models," doi: 10.1145/3690624.3709179 (arXiv:2312.14197). [PR] — *venue name and pages to verify*

[5] S. Chen, J. Piet, C. Sitawarin, and D. Wagner, "StruQ: Defending against prompt injection with structured queries," in *Proc. 34th USENIX Security Symp.*, Seattle, WA, USA, 2025, pp. 2383–2400. [PR]

[6] K. Hines, G. Lopez, M. Hall, F. Zarfati, Y. Zunger, and E. Kiciman, "Defending against indirect prompt injection attacks with spotlighting," arXiv:2403.14720, 2024. [PP]

[7] E. Debenedetti, I. Shumailov, T. Fan, J. Hayes, N. Carlini, D. Fabian, C. Kern, C. Shi, A. Terzis, and F. Tramèr, "Defeating prompt injections by design," arXiv:2503.18813, 2025. [PP]

[8] L. Beurer-Kellner *et al.*, "Design patterns for securing LLM agents against prompt injections," arXiv:2506.08837, 2025. [PP]

[9] Q. Zhan, R. Fang, H. S. Panchal, and D. Kang, "Adaptive attacks break defenses against indirect prompt injection attacks on LLM agents," in *Findings of the Association for Computational Linguistics: NAACL 2025*, Albuquerque, NM, USA, 2025, pp. 7116–7132, doi: 10.18653/v1/2025.findings-naacl.395. [PR]

[10] M. Nasr, N. Carlini, C. Sitawarin, S. V. Schulhoff, J. Hayes, M. Ilie, J. Pluto, S. Song, H. Chaudhari, I. Shumailov, A. G. Thakurta, K. Y. Xiao, A. Terzis, and F. Tramèr, "The attacker moves second: Stronger adaptive attacks bypass defenses against LLM jailbreaks and prompt injections," in *Proc. 35th USENIX Security Symp.*, Baltimore, MD, USA, 2026, pp. 1467–1486. [PR]

[11] A. Vassilev, A. Oprea, A. Fordyce, H. Anderson, X. Davies, and M. Hamin, "Adversarial machine learning: A taxonomy and terminology of attacks and mitigations," NIST, Gaithersburg, MD, USA, NIST AI 100-2e2025, Mar. 2025, doi: 10.6028/NIST.AI.100-2e2025. [GOV]

[12] OWASP GenAI Security Project, "LLM01:2025 Prompt injection," *OWASP Top 10 for LLM Applications 2025*. [Online]. Available: https://genai.owasp.org/llmrisk/llm01-prompt-injection/ (accessed Dec. 7, 2026). [ORG]

[13] OWASP GenAI Security Project, "OWASP Top 10 for Agentic Applications," Dec. 9, 2025. [Online]. Available: https://genai.owasp.org/2025/12/09/owasp-top-10-for-agentic-applications-the-benchmark-for-agentic-security-in-the-age-of-autonomous-ai/ (accessed Dec. 7, 2026). [ORG]

[14] Microsoft, "Text operations – Shield prompt (API version 2024-09-01)," *Azure AI Content Safety REST API reference*. [Online]. Available: https://learn.microsoft.com/en-us/rest/api/contentsafety/text-operations/shield-prompt?view=rest-contentsafety-2024-09-01 (accessed Dec. 7, 2026). [DOC]

[15] Meta, "Llama Prompt Guard 2 86M," model card, Hugging Face. [Online]. Available: https://huggingface.co/meta-llama/Llama-Prompt-Guard-2-86M (accessed Dec. 7, 2026). [DOC]

[16] Protect AI, "deberta-v3-base-prompt-injection-v2," model card, Hugging Face. [Online]. Available: https://huggingface.co/protectai/deberta-v3-base-prompt-injection-v2 (accessed Dec. 7, 2026). [DOC]

[17] Preamble, "Declassifying the responsible disclosure of the prompt injection attack vulnerability of GPT-3." [Online]. Available: https://www.preamble.com/blogs/declassifying-the-responsible-disclosure-of-the-prompt-injection-attack-vulnerability-of-gpt-3 (accessed Dec. 7, 2026). [MKT]

[18] zyBooks, *CYB 505 Introduction to Cybersecurity* (course zyBook, Quinnipiac University, Fall 2026), Chs. 1–8. — *exact zyBook title/edition to confirm from the zyBooks title page*

[19] Groq, "Llama Prompt Guard 2 86M," GroqCloud model documentation. [Online]. Available: https://console.groq.com/docs/model/llama-prompt-guard-2-86m (accessed Dec. 7, 2026). [DOC]

## 12. Unresolved research items (need your help or more time)

| # | Item | What I need |
|---|---|---|
| U1 | NIST AI 100-2e2025 §3.3.3 and §3.4.4 mitigation text | Download the PDF (https://doi.org/10.6028/NIST.AI.100-2e2025) and upload it here |
| U2 | Greshake et al. page numbers in AISec '23 proceedings | The ACM PDF, or a screenshot of the ACM DL citation |
| U3 | BIPIA (Yi et al.) venue and pages; I believe it is KDD 2025 but have not confirmed | ACM citation page or PDF |
| U4 | Pattern names in Beurer-Kellner et al. [8] | None from you. I will read the arXiv PDF in Phase 7 |
| U5 | LLM Guard / NeMo Guardrails / Lakera claims | None from you. I will verify official docs before citing |
| U6 | Exact zyBook title and edition for the reference list | The title as shown on your zyBooks home page |
