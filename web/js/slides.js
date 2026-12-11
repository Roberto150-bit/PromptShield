/* PromptShield slide content.
   Rule: one visual per slide, 1–3 sentences, a citation [n] on every finding.
   Diagrams are drawn in code (js/diagrams.js). Results and limitations come only from the real experiment.
   Each entry: id, act, title (sidebar name), and render() returning the slide's HTML. */

window.PS_ACTS = ["The problem", "The lab", "The evidence"];

function cite(n) { return '<span class="cite">[' + n + ']</span>'; }
function sources(text) { return '<p class="slide__sources">' + text + '</p>'; }
function D(name) { return '<div class="viz-wrap">' + window.PS_DIAGRAMS[name]() + '</div>'; }

window.PS_REFERENCES = [
  'Y. Liu et al., "Formalizing and benchmarking prompt injection attacks and defenses," USENIX Security, 2024.',
  'E. Debenedetti et al., "AgentDojo: A dynamic environment to evaluate prompt injection attacks and defenses for LLM agents," NeurIPS D&B, 2024.',
  'K. Greshake et al., "Not what you\'ve signed up for: Compromising real-world LLM-integrated applications with indirect prompt injection," ACM AISec, 2023.',
  'J. Yi et al., "Benchmarking and defending against indirect prompt injection attacks on large language models," doi:10.1145/3690624.3709179.',
  'S. Chen et al., "StruQ: Defending against prompt injection with structured queries," USENIX Security, 2025.',
  'K. Hines et al., "Defending against indirect prompt injection attacks with spotlighting," arXiv:2403.14720, 2024.',
  'E. Debenedetti et al., "Defeating prompt injections by design," arXiv:2503.18813, 2025.',
  'L. Beurer-Kellner et al., "Design patterns for securing LLM agents against prompt injections," arXiv:2506.08837, 2025.',
  'Q. Zhan et al., "Adaptive attacks break defenses against indirect prompt injection attacks on LLM agents," NAACL Findings, 2025.',
  'M. Nasr et al., "The attacker moves second: Stronger adaptive attacks bypass defenses against LLM jailbreaks and prompt injections," USENIX Security, 2026.',
  'A. Vassilev et al., "Adversarial machine learning: A taxonomy and terminology of attacks and mitigations," NIST AI 100-2e2025, 2025.',
  'OWASP GenAI Security Project, "LLM01:2025 Prompt injection," OWASP Top 10 for LLM Applications 2025.',
  'OWASP GenAI Security Project, "OWASP Top 10 for Agentic Applications," Dec. 2025.',
  'Microsoft, "Shield prompt (Prompt Shields)," Azure AI Content Safety REST API reference.',
  'Meta, "Llama Prompt Guard 2 86M," model card, Hugging Face.',
  'Protect AI, "deberta-v3-base-prompt-injection-v2," model card, Hugging Face.',
  'Preamble, "Declassifying the responsible disclosure of the prompt injection attack vulnerability of GPT-3."',
  'zyBooks, CYB 505 Introduction to Cybersecurity course zyBook, Quinnipiac University, Fall 2026, Chs. 1–8.',
  'Groq, "Llama Prompt Guard 2 86M," GroqCloud model documentation.'
];

window.PS_SLIDES = [
  {
    id: "title", act: 0, title: "Title",
    render: function () {
      return '' +
        '<div class="title__visual">' + window.PS_DIAGRAMS.title() + '</div>' +
        '<div class="title__words">' +
          '<div class="title__brand"><img src="assets/logo-mark.svg" alt="" width="52" height="52">PromptShield</div>' +
          '<h1 class="title__headline">Protecting AI against prompt injection</h1>' +
          '<p class="title__sub">One AI model, two configurations, the same attacks, live.</p>' +
        '</div>' +
        '<p class="title__byline">Roberto Pollicino<span>CYB 505, Prof. Scholl, Quinnipiac University</span></p>';
    },
    className: "slide--title"
  },
  {
    id: "what", act: 0, title: "What is prompt injection?",
    render: function () {
      return '<h1 class="slide__headline">Two ways in: typed by the attacker, or hidden where the AI reads</h1>' +
        D("what") +
        '<p class="slide__text">Either way, the model cannot reliably tell instructions from data, so it may follow the attacker.' + cite("1, 3") + '</p>' +
        sources("[1] Liu et al., USENIX Security 2024; [3] Greshake et al., AISec 2023");
    }
  },
  {
    id: "surface", act: 0, title: "AI is a new attack surface",
    render: function () {
      return '<h1 class="slide__headline">Every input an assistant reads is an attack path</h1>' +
        '<div class="layout-split layout-split--wide">' + D("surfaceStats") + D("surface") + '</div>' +
        sources("[12] OWASP LLM01:2025, Top 10 for LLM Applications");
    }
  },
  {
    id: "sql", act: 0, title: "Why the SQL fix doesn't transfer",
    render: function () {
      return '<h1 class="slide__headline">SQL separated code from data. LLMs still mix them.</h1>' +
        D("sql") +
        '<p class="slide__text">Research models can keep them apart, but need special training.' + cite(5) + '</p>' +
        sources("[5] Chen et al., StruQ, USENIX Security 2025");
    }
  },
  {
    id: "research", act: 0, title: "What research and industry found",
    render: function () {
      return '<h1 class="slide__headline">Defenses help, and adaptive attackers still get through</h1>' +
        D("timeline") +
        sources("[1]–[3], [5]–[7], [10]–[12], [14], [15], [17]: full list on the References slide");
    }
  },
  {
    id: "meet", act: 1, title: "Meet PromptShield",
    render: function () {
      return '<h1 class="slide__headline">Same model. Same attacks. Two configurations.</h1>' +
        D("meet") +
        '<p class="slide__text slide__text--small">All data is synthetic. No real systems, no real email.</p>';
    }
  },
  { id: "lab", act: 1, title: "Live demo", lab: "demo", className: "slide--lab" },
  {
    id: "layers", act: 2, title: "Seven layers of defense",
    render: function () {
      return '<h1 class="slide__headline">Seven layers, each a control you already know</h1>' +
        D("layers") +
        '<p class="slide__text">Layered defenses, not one filter.' + cite(12) + '</p>' +
        sources("[6] Spotlighting; [12] OWASP LLM01:2025; [15] Prompt Guard 2");
    }
  },
  {
    id: "results", act: 2, title: "Experimental results",
    render: function () { return '<div class="js-results slide__fill">' + window.PS_RESULTS.slide() + '</div>'; }
  },
  {
    id: "limits", act: 2, title: "Limitations",
    render: function () {
      return '<h1 class="slide__headline">These controls reduce risk. They do not guarantee protection.</h1>' +
        D("limits") +
        '<div class="js-limits">' + window.PS_RESULTS.limits() + '</div>' +
        sources("[9] Zhan et al., NAACL 2025; [10] Nasr et al., USENIX Security 2026");
    }
  },
  {
    id: "takeaways", act: 2, title: "Takeaways",
    render: function () {
      return '<h1 class="slide__headline">Three things to remember</h1>' + D("takeaways");
    }
  },
  {
    id: "references", act: 2, title: "References",
    render: function () {
      return '<h1 class="slide__headline">References</h1>' +
        '<ol class="refs">' + window.PS_REFERENCES.map(function (r) { return '<li>' + r + '</li>'; }).join("") + '</ol>';
    },
    className: "slide--refs"
  }
];

/* Refresh the two slides that depend on the real experiment once its summary is loaded. */
function refreshResults() {
  window.PS_RESULTS.load().then(function () {
    var r = document.querySelector("#slide-results .js-results");
    if (r) r.innerHTML = window.PS_RESULTS.slide();
    var l = document.querySelector("#slide-limits .js-limits");
    if (l) l.innerHTML = window.PS_RESULTS.limits();
  });
}
