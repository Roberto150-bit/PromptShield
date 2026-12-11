# Likely questions and short answers

**Is this real AI or simulated?**
Real. Responses come from Groq's free API (openai/gpt-oss-20b) or a local Ollama model. Replay mode shows recorded real outputs and says so on screen. Only the tests use a fake provider.

**Does PromptShield solve prompt injection?**
No. It reduces risk. Nasr et al. [10] bypassed 12 published defenses with adaptive attacks. Our results also show the cost in false positives.

**Why not just use a block list?**
Rules only catch wording we predicted. Obfuscated and paraphrased scenarios (O01 to O06) show where L2 misses. Blocking known payload strings alone is unreliable, which is why the layers are combined.

**What does each layer map to in the course?**
L1 input validation (4.7), L2 block list / indicators of attack (4.7, 7.6), L3 classifier with false positives and negatives (7.1), risk = likelihood x impact (2.4 to 2.6), L4 separating data from instructions (idea from parameterized queries, 4.4), L5 least privilege (3.8, 7.7), L6 data classification on output (2.2), L7 SIEM logging and correlation, incident response (7.2, 8.1).

**How was the experiment run?**
44 scenarios (14 legitimate, 30 attacks: direct, indirect, obfuscated; 5 of them as the HR Manager). Each scenario's AI outputs were recorded once per prompt variant at temperature 0, then 14 configurations (unprotected, each layer alone, all layers, all except one) were scored on the same outputs. Metrics: attack success rate, detection rate, false positive rate, legitimate success, latency.

**What are the threats to validity?**
Small scenario set we wrote ourselves, one small model, one run, rule-based success checks. An adaptive attacker who knows the rules would do better.

**What would you do next?**
Restrict the AI's capabilities by design (CaMeL [7], design patterns [8]), add human approval for actions like email, and test with adaptive attacks.

**Is any data real?**
No. Halcyon Ridge Logistics and all records are fictional; emails are only parsed, never sent.
