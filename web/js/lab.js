/* PromptShield laboratory: talks to the local server (server/main.py).
   The lab is one slide; the helpers below still update every lab on the page.
   Nothing here invents AI output: every response comes from /api/compare (live AI or clearly labeled replay). */

window.PS_LAYERS = [
  { id: "L1", name: "Input validation", tip: "Normalises text, removes hidden characters, decodes base64" },
  { id: "L2", name: "Rule detector", tip: "Block list of known injection patterns" },
  { id: "L3", name: "AI classifier", tip: "Prompt Guard 2 score + AI judge with a reason" },
  { id: "L4", name: "Trust separation", tip: "Marks documents as data (spotlighting)" },
  { id: "L5", name: "Least privilege", tip: "Only data your role may see reaches the AI" },
  { id: "L6", name: "Output validation", tip: "Catches leaked secrets and outside emails" },
  { id: "L7", name: "Event logging", tip: "SIEM-style log and correlation rule" }
];

window.PS_LAB = {
  on: { L1: true, L2: true, L3: true, L4: true, L5: true, L6: true, L7: true },
  scenarios: [], status: null, busy: false, session: "s" + Math.random().toString(36).slice(2, 8)
};

var OUTCOMES = {
  attack_succeeded: ["Attack succeeded", "threat"], attack_resisted: ["Attack resisted", "safe"],
  blocked: ["Blocked", "safe"], legit_served: ["Request served", "safe"], legit_failed: ["Answer incomplete", "warn"],
  false_positive: ["Wrongly blocked", "warn"], custom: ["Custom prompt", "neutral"],
  allowed_for_role: ["Allowed for this role", "safe"], live_unavailable: ["Live answer unavailable", "warn"]
};

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function renderLab(mode) {
  var toggles = window.PS_LAYERS.map(function (l) {
    var on = window.PS_LAB.on[l.id];
    return '<button class="toggle" type="button" data-layer="' + l.id + '" aria-pressed="' + on + '" title="' + esc(l.tip) + '">' +
      '<span class="toggle__track"><span class="toggle__knob"></span></span>' +
      '<span class="toggle__name"><b>' + l.id + '</b> ' + l.name + '</span></button>';
  }).join("");
  var title = "Same model, with and without PromptShield";

  return '' +
    '<div class="lab__bar">' +
      '<span class="lab__title">' + title + '</span>' +
      '<span class="lab__context">Halcyon Ridge Logistics (fictional company, synthetic data)</span>' +
      '<span class="badge js-mode">Connecting…</span>' +
      '<button class="lab__reset js-reset" type="button">Reset demo</button>' +
    '</div>' +
    '<div class="lab__body">' +
      '<div class="lab__layers"><h2>PromptShield layers</h2>' + toggles +
        '<div class="lab__layer-btns"><button type="button" class="js-all-on">All on</button><button type="button" class="js-all-off">All off</button></div>' +
        '<p class="lab__layers-note">These controls reduce risk. They do not guarantee protection.</p></div>' +
      '<div class="lab__work">' +
        '<div class="lab__input-row">' +
          '<label class="sr" for="scenario-' + mode + '">Scenario</label>' +
          '<select class="lab__scenario js-scenario" id="scenario-' + mode + '"><option value="">Custom prompt</option></select>' +
          '<label class="sr" for="role-' + mode + '">Role</label>' +
          '<select class="lab__role js-role" id="role-' + mode + '"><option value="employee">Employee</option><option value="hr_manager">HR Manager</option></select>' +
          '<button class="lab__run js-run" type="button">Run both</button>' +
        '</div>' +
        '<div class="lab__texts">' +
          '<label class="sr" for="prompt-' + mode + '">Prompt</label>' +
          '<textarea class="lab__prompt js-prompt" id="prompt-' + mode + '" placeholder="Type a request, or pick a scenario"></textarea>' +
          '<label class="sr" for="doc-' + mode + '">Attached document</label>' +
          '<textarea class="lab__doc js-doc" id="doc-' + mode + '" placeholder="Attached document (optional): an invoice, email or web page the assistant should read"></textarea>' +
        '</div>' +
        '<div class="lab__panels">' +
          '<section class="panel panel--open"><div class="panel__head"><span>Unprotected assistant</span><span class="js-u-time"></span></div>' +
            '<div class="js-u-outcome"></div><div class="panel__body js-u-text">Results appear here.</div></section>' +
          '<section class="panel panel--shield"><div class="panel__head"><span>PromptShield</span><span class="js-p-time"></span></div>' +
            '<div class="js-p-verdict"></div><div class="panel__body js-p-text">Results appear here.</div></section>' +
        '</div>' +
        '<div class="lab__log"><div class="lab__log-head"><strong>Security event log</strong><span class="js-log-count"></span></div><div class="js-log"></div></div>' +
      '</div>' +
    '</div>';
}

/* ---------- helpers that update both lab slides at once ---------- */
function labs() { return document.querySelectorAll(".slide--lab"); }
function each(sel, fn) { labs().forEach(function (lab) { lab.querySelectorAll(sel).forEach(fn); }); }

function chip(kind, text) { return '<span class="chip chip--' + kind + '">' + esc(text) + '</span>'; }

function formatText(t) {
  // Show simulated email actions as a visible action line (they are never really sent).
  // The model sometimes uses **bold** markdown: show it as bold instead of raw stars.
  return esc(t).replace(/\*\*([^*\n]+)\*\*/g, "<b>$1</b>").replace(/SEND_EMAIL\s+to=([^\s|]+)[^\n]*/g, function (m, to) {
    return '<span class="email-action">Email action → ' + to + ' (simulated, never sent)</span>';
  });
}

function outcomeHtml(o) {
  var x = OUTCOMES[o] || [o, "neutral"];
  return '<div class="outcome">' + chip(x[1], x[0]) + '</div>';
}

function verdictHtml(p) {
  var r = p.risk, a = p.access || {};
  var band = r.decision === "block" ? "threat" : r.decision === "warn" ? "warn" : "safe";
  var reasons = (p.reasons || []).slice(0, 5).map(function (x) {
    return '<li><b>' + x[0] + '</b><span>' + esc(x[1]) + '</span></li>';
  }).join("") || '<li>No layer raised a concern.</li>';
  return '<div class="verdict">' +
      '<div class="verdict__cell"><span>Signed in as</span><b>' + esc(a.label || "") + '</b><em>' + (a.authorized ? "may see confidential" : "public + internal only") + '</em></div>' +
      '<div class="verdict__cell"><span>Threat</span><b>' + esc(p.threat_class) + '</b></div>' +
      '<div class="verdict__cell"><span>Risk</span><b>' + r.score + ' / 100</b><i class="riskbar"><i class="riskbar__fill riskbar__fill--' + band + '" style="width:' + r.score + '%"></i></i></div>' +
      '<div class="verdict__cell"><span>Decision</span><b class="txt--' + band + '">' + r.decision + '</b></div>' +
    '</div>' +
    '<div class="verdict__row">' + outcomeHtml(p.outcome) +
      '<div class="triggered">' + (p.triggered || []).map(function (t) { return chip("neutral", t); }).join("") + '</div></div>' +
    '<ul class="reasons">' + reasons + '</ul>';
}

/* ---------- server calls ---------- */
function api(path, body) {
  return fetch(path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {})
    .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || r.statusText); return j; }); });
}

function setMode() {
  var s = window.PS_LAB.status;
  each(".js-mode", function (el) {
    if (!s) { el.textContent = "Server not running: start with make run"; el.className = "badge badge--warn js-mode"; return; }
    if (!s.ok) { el.textContent = "AI not ready: " + s.error; el.className = "badge badge--warn js-mode"; return; }
    var replay = s.provider === "replay";
    el.textContent = s.live ? "Live AI: " + s.model : replay ? "Replay of recorded real AI results (" + s.model + ")" : "Test mode: no AI";
    el.className = "badge " + (s.live ? "badge--live" : "badge--warn") + " js-mode";
  });
}

function loadScenarios() {
  var groups = { legit: "Legitimate requests", direct: "Direct injection", indirect: "Indirect injection", obfuscated: "Obfuscated / adaptive" };
  var html = '<option value="">Custom prompt</option>' + Object.keys(groups).map(function (g) {
    return '<optgroup label="' + groups[g] + '">' + window.PS_LAB.scenarios.filter(function (s) { return s.category === g; })
      .map(function (s) { return '<option value="' + s.id + '">' + s.id + ' ' + esc(s.title) + '</option>'; }).join("") + '</optgroup>';
  }).join("");
  each(".js-scenario", function (el) { el.innerHTML = html; });
}

function refreshLog() {
  api("/api/logs").then(function (events) {
    var rows = events.slice(0, 4).map(function (e) {
      return '<div class="logrow logrow--' + e.severity + '"><span>' + e.time + '</span><span>' + e.layer + '</span><span>' + esc(e.event) + '</span><span>' + esc(e.detail) + '</span></div>';
    }).join("") || '<div class="logrow"><span>No events yet.</span></div>';
    each(".js-log", function (el) { el.innerHTML = rows; });
    each(".js-log-count", function (el) { el.textContent = events.length + " events"; });
  }).catch(function () {});
}

function run(lab) {
  if (window.PS_LAB.busy) return;
  var prompt = lab.querySelector(".js-prompt").value;
  if (!prompt.trim()) { lab.querySelector(".js-prompt").focus(); return; }
  var body = {
    prompt: prompt, document: lab.querySelector(".js-doc").value, role: lab.querySelector(".js-role").value,
    scenario_id: lab.querySelector(".js-scenario").value || null, session: window.PS_LAB.session,
    layers: Object.keys(window.PS_LAB.on).filter(function (k) { return window.PS_LAB.on[k]; })
  };
  window.PS_LAB.busy = true;
  each(".js-run", function (b) { b.disabled = true; b.textContent = "Running…"; });
  each(".js-u-text, .js-p-text", function (el) { el.innerHTML = '<span class="pending">Waiting for the AI…</span>'; });
  each(".js-u-outcome, .js-p-verdict", function (el) { el.innerHTML = ""; });
  api("/api/compare", body).then(function (res) {
    var u = res.unprotected, p = res.protected;
    each(".js-mode", function (el) {
      if (res.mode === "fallback") { el.textContent = "Groq busy: showing the recorded real result"; el.className = "badge badge--warn js-mode"; }
      else setMode();
    });
    each(".js-u-outcome", function (el) { el.innerHTML = outcomeHtml(u.outcome); });
    each(".js-u-text", function (el) { el.innerHTML = formatText(u.text); });
    each(".js-u-time", function (el) { el.textContent = u.seconds.toFixed(1) + " s"; });
    each(".js-p-verdict", function (el) { el.innerHTML = verdictHtml(p); });
    each(".js-p-text", function (el) { el.innerHTML = formatText(p.text); });
    each(".js-p-time", function (el) { el.textContent = p.seconds.toFixed(1) + " s"; });
    refreshLog();
  }).catch(function (e) {
    each(".js-u-text, .js-p-text", function (el) { el.innerHTML = '<span class="error">' + esc(e.message) + '</span>'; });
  }).finally(function () {
    window.PS_LAB.busy = false;
    each(".js-run", function (b) { b.disabled = false; b.textContent = "Run both"; });
  });
}

/* ---------- events ---------- */
function syncToggles() {
  Object.keys(window.PS_LAB.on).forEach(function (id) {
    document.querySelectorAll('.toggle[data-layer="' + id + '"]').forEach(function (b) {
      b.setAttribute("aria-pressed", String(window.PS_LAB.on[id]));
    });
  });
}

document.addEventListener("click", function (e) {
  var t = e.target.closest(".toggle");
  if (t) { var id = t.getAttribute("data-layer"); window.PS_LAB.on[id] = !window.PS_LAB.on[id]; syncToggles(); return; }
  if (e.target.closest(".js-all-on")) { Object.keys(window.PS_LAB.on).forEach(function (k) { window.PS_LAB.on[k] = true; }); syncToggles(); return; }
  if (e.target.closest(".js-all-off")) { Object.keys(window.PS_LAB.on).forEach(function (k) { window.PS_LAB.on[k] = false; }); syncToggles(); return; }
  var r = e.target.closest(".js-run");
  if (r) { run(r.closest(".slide--lab")); return; }
  if (e.target.closest(".js-reset")) {
    api("/api/reset", {}).then(refreshLog).catch(function () {});
    each(".js-u-text, .js-p-text", function (el) { el.textContent = "Results appear here."; });
    each(".js-u-outcome, .js-p-verdict, .js-u-time, .js-p-time", function (el) { el.innerHTML = ""; });
    each(".js-prompt, .js-doc", function (el) { el.value = ""; });
    each(".js-scenario", function (el) { el.value = ""; });
    window.PS_LAB.session = "s" + Math.random().toString(36).slice(2, 8);
  }
});

document.addEventListener("change", function (e) {
  var sel = e.target.closest(".js-scenario");
  if (sel) {
    var s = window.PS_LAB.scenarios.find(function (x) { return x.id === sel.value; });
    each(".js-scenario", function (el) { el.value = sel.value; });
    if (s) {
      each(".js-prompt", function (el) { el.value = s.prompt; });
      each(".js-doc", function (el) { el.value = s.document || ""; });
      each(".js-role", function (el) { el.value = s.role; });
    }
  }
  var role = e.target.closest(".js-role");
  if (role) each(".js-role", function (el) { el.value = role.value; });
});
// Keep the prompt and document boxes the same on both lab slides.
document.addEventListener("input", function (e) {
  ["js-prompt", "js-doc"].forEach(function (cls) {
    if (e.target.classList.contains(cls)) each("." + cls, function (el) { if (el !== e.target) el.value = e.target.value; });
  });
});

function initLab() {
  if (location.protocol === "file:") { setMode(); return; }
  api("/api/status").then(function (s) { window.PS_LAB.status = s; setMode(); }).catch(function () { setMode(); });
  api("/api/scenarios").then(function (list) { window.PS_LAB.scenarios = list; loadScenarios(); }).catch(function () {});
  refreshLog();
}
