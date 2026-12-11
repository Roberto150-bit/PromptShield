/* PromptShield illustrations: small flat drawings made in code (SVG), so the deck needs no image files.
   Every function returns an SVG fragment drawn in a local box (about 200 x 200) and placed with at(x, y, scale).
   Colours come from the design tokens in diagrams.js (C). */

var IL = (function () {
  var SKIN = ["#F2C9A0", "#C68B59", "#8D5524"], HAIR = ["#2B1B12", "#5A3825", "#1A1A1A"];
  var ROBOT = "#E8F0FF", NAVY = "#1F2A44", HOOD = "#273244";

  function at(x, y, s, body) { return '<g transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')">' + body + '</g>'; }
  function r(x, y, w, h, fill, o) {
    o = o || {};
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o.rx || 0) + '" fill="' + fill + '"' +
      (o.stroke ? ' stroke="' + o.stroke + '" stroke-width="' + (o.sw || 3) + '"' : '') + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + '/>';
  }
  function c(x, y, rad, fill, o) {
    o = o || {};
    return '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="' + fill + '"' + (o.stroke ? ' stroke="' + o.stroke + '" stroke-width="' + (o.sw || 3) + '"' : '') + '/>';
  }
  function p(d, fill, o) {
    o = o || {};
    return '<path d="' + d + '" fill="' + (fill || "none") + '"' + (o.stroke ? ' stroke="' + o.stroke + '" stroke-width="' + (o.sw || 3) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + '/>';
  }
  function t(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.anchor || "middle") + '" style="' + (o.font || FONT) + ';font-size:' + (o.size || 22) + 'px;font-weight:' + (o.weight || 600) + '" fill="' + (o.color || C.ink) + '">' + s + '</text>';
  }

  /* People, drawn as a bust in a 200 x 200 box (head centre at 100, 70). */
  function person(kind) {
    var b = "";
    if (kind === "hacker") {
      b += p("M30,200 Q30,120 100,112 Q170,120 170,200 Z", HOOD);
      b += p("M48,92 Q48,22 100,20 Q152,22 152,92 Q152,128 100,132 Q48,128 48,92 Z", HOOD);
      b += p("M66,84 Q66,44 100,42 Q134,44 134,84 Q134,114 100,116 Q66,114 66,84 Z", "#3B2F2A");
      b += r(70, 68, 60, 16, "#0B1424", { rx: 8 }) + c(86, 76, 4, C.threatFill) + c(114, 76, 4, C.threatFill);
      b += p("M84,104 Q100,98 116,104", "none", { stroke: "#1A1A1A", sw: 3 });
      b += p("M100,132 L100,200", "none", { stroke: "#1A2233", sw: 3 });
      return b;
    }
    var hr = kind === "hr", skin = hr ? SKIN[1] : SKIN[0], hair = hr ? HAIR[0] : HAIR[1];
    var shirt = hr ? C.safe : C.accentFill;
    b += p("M28,200 Q28,128 100,122 Q172,128 172,200 Z", shirt);
    b += p("M84,122 L100,146 L116,122 Z", "#FFFFFF");
    b += r(88, 100, 24, 26, skin);
    if (hr) b += p("M52,74 Q50,22 100,20 Q150,22 148,74 L152,140 Q140,150 128,138 L128,70 L72,70 L72,138 Q60,150 48,140 Z", hair);
    b += c(100, 72, 34, skin);
    if (!hr) b += p("M64,68 Q62,32 100,32 Q140,32 136,66 Q122,48 100,50 Q80,50 64,68 Z", hair);
    else b += p("M66,64 Q70,34 100,34 Q130,34 134,64 Q116,50 100,52 Q84,50 66,64 Z", hair);
    b += c(88, 74, 3.5, C.ink) + c(112, 74, 3.5, C.ink);
    b += p("M88,88 Q100,96 112,88", "none", { stroke: C.ink, sw: 3 });
    if (hr) b += r(124, 150, 30, 38, "#FFFFFF", { rx: 3, stroke: "#E2E8F0", sw: 2 }) + r(130, 158, 18, 4, C.safe) + r(130, 166, 18, 4, C.rule) + r(130, 174, 12, 4, C.rule);
    else b += r(122, 152, 26, 18, "#FFFFFF", { rx: 3 }) + r(126, 158, 18, 4, C.accent);
    return b;
  }

  /* The AI assistant: a friendly robot in a 200 x 200 box. mood: "ok" | "bad" | "safe" */
  function robot(mood) {
    var eye = mood === "bad" ? C.threatFill : C.safeFill, b = "";
    b += p("M100,18 L100,34", "none", { stroke: C.ink2, sw: 4 }) + c(100, 14, 7, mood === "bad" ? C.threatFill : C.accentFill);
    b += r(36, 34, 128, 96, ROBOT, { rx: 26, stroke: C.accent, sw: 4 });
    b += r(54, 52, 92, 58, NAVY, { rx: 16 });
    if (mood === "bad") b += p("M68,74 L84,84 M84,74 L68,84 M116,74 L132,84 M132,74 L116,84", "none", { stroke: eye, sw: 4 });
    else b += c(78, 78, 8, eye) + c(122, 78, 8, eye);
    b += p(mood === "bad" ? "M82,100 Q100,92 118,100" : "M82,96 Q100,106 118,96", "none", { stroke: eye, sw: 4 });
    b += r(24, 70, 12, 30, C.accent, { rx: 6 }) + r(164, 70, 12, 30, C.accent, { rx: 6 });
    b += r(56, 138, 88, 52, ROBOT, { rx: 16, stroke: C.accent, sw: 4 });
    b += c(100, 164, 10, mood === "safe" ? C.safeFill : C.accentFill);
    return b;
  }

  /* Paper document 120 x 150. bad = a red hidden instruction line */
  function doc(bad, tint) {
    var b = p("M0,0 L90,0 L120,30 L120,150 L0,150 Z", tint || "#FFFFFF", { stroke: C.rule, sw: 3 }) + p("M90,0 L90,30 L120,30", "#E2E8F0", { stroke: C.rule, sw: 3 });
    for (var i = 0; i < 5; i++) b += r(16, 46 + i * 18, i === 4 ? 56 : 88, 7, i === 2 && bad ? C.threatFill : "#CBD5E1", { rx: 3 });
    if (bad) b += r(10, 76, 100, 20, "none", { stroke: C.threat, sw: 2, dash: "5 4", rx: 4 });
    return b;
  }
  function envelope(color) {
    color = color || C.accent;
    return r(0, 0, 140, 92, "#FFFFFF", { rx: 8, stroke: color, sw: 4 }) + p("M4,6 L70,52 L136,6", "none", { stroke: color, sw: 4 });
  }
  function bubble(w, h, fill, stroke, tail) {
    tail = tail || "left";
    var tx = tail === "left" ? 30 : w - 50;
    return r(0, 0, w, h, fill, { rx: 18, stroke: stroke, sw: 3 }) + p("M" + tx + "," + (h - 2) + " l14,26 l10,-26 Z", fill, { stroke: stroke, sw: 3 }) + r(tx + 2, h - 6, 22, 8, fill);
  }
  function chat() { return bubble(120, 80, "#EAF2FF", C.accent) + c(36, 40, 7, C.accent) + c(60, 40, 7, C.accent) + c(84, 40, 7, C.accent); }
  function globe(color) {
    color = color || C.accent;
    return c(60, 60, 56, "#FFFFFF", { stroke: color, sw: 4 }) + p("M4,60 L116,60 M60,4 Q20,60 60,116 Q100,60 60,4", "none", { stroke: color, sw: 3 }) + p("M14,32 Q60,44 106,32 M14,88 Q60,76 106,88", "none", { stroke: color, sw: 3 });
  }
  function gear(color) {
    color = color || C.ink2;
    var b = "";
    for (var i = 0; i < 8; i++) b += r(52, -2, 16, 24, color, { rx: 3 }).replace("/>", ' transform="rotate(' + (i * 45) + ' 60 60)"/>');
    return b + c(60, 60, 40, color) + c(60, 60, 16, "#FFFFFF");
  }
  function folder(color) {
    color = color || C.warnFill;
    return p("M0,14 L44,14 L56,0 L120,0 L120,96 L0,96 Z", color) + r(0, 22, 120, 74, "#FFD98A", { rx: 4 });
  }
  function shield(color, mark) {
    color = color || C.safe;
    var b = p("M60,0 L120,22 L120,70 Q120,128 60,150 Q0,128 0,70 L0,22 Z", color) + p("M60,14 L106,31 L106,70 Q106,116 60,134 Z", "rgba(255,255,255,.18)");
    if (mark === "check") b += p("M34,76 L54,96 L90,56", "none", { stroke: "#FFFFFF", sw: 10 });
    if (mark === "broken") b += p("M60,0 L50,40 L70,64 L48,96 L62,150", "none", { stroke: "#F6F8FB", sw: 8 });
    return b;
  }
  function lock(color) {
    color = color || C.threat;
    return p("M22,52 L22,34 Q22,4 50,4 Q78,4 78,34 L78,52", "none", { stroke: color, sw: 9 }) + r(8, 50, 84, 70, color, { rx: 10 }) + c(50, 80, 9, "#FFFFFF") + r(46, 82, 8, 20, "#FFFFFF");
  }
  function database(color) {
    color = color || C.safe;
    var b = r(0, 20, 140, 130, color) + '<ellipse cx="70" cy="150" rx="70" ry="20" fill="' + color + '"/>';
    b += '<ellipse cx="70" cy="62" rx="70" ry="20" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="4"/><ellipse cx="70" cy="104" rx="70" ry="20" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="4"/>';
    return b + '<ellipse cx="70" cy="20" rx="70" ry="20" fill="#5FE3CF"/>';
  }
  function laptop() {
    return r(14, 0, 172, 112, NAVY, { rx: 10 }) + r(26, 12, 148, 88, "#2C3E66", { rx: 4 }) + r(38, 30, 80, 8, C.safeFill, { rx: 3 }) + r(38, 48, 110, 8, "#7A8BB0", { rx: 3 }) + r(38, 66, 60, 8, "#7A8BB0", { rx: 3 }) +
      p("M0,112 L200,112 L188,128 L12,128 Z", "#94A3B8");
  }
  function salarySheet() {
    var b = r(0, 0, 130, 160, "#FFFFFF", { rx: 6, stroke: C.threat, sw: 3 }) + r(0, 0, 130, 30, C.threatFill, { rx: 6 }) + t(65, 22, "SALARIES", { size: 15, color: "#FFFFFF", weight: 700 });
    for (var i = 0; i < 4; i++) b += r(12, 46 + i * 28, 56, 8, C.rule, { rx: 3 }) + t(104, 56 + i * 28, "$$$", { size: 16, color: C.threat, weight: 700, font: MONO });
    return b;
  }
  function building() {
    var b = r(20, 30, 220, 230, "#DCE7F7") + r(0, 250, 260, 14, C.ink2) + p("M10,32 L130,0 L250,32 Z", C.accent);
    for (var row = 0; row < 4; row++) for (var col = 0; col < 4; col++) b += r(40 + col * 50, 50 + row * 46, 30, 28, row === 3 && (col === 1 || col === 2) ? "none" : "#FFFFFF", { rx: 3 });
    b += r(105, 190, 50, 60, NAVY, { rx: 4 }) + t(130, 296, "Halcyon Ridge Logistics", { size: 26, weight: 700, font: DISP });
        return b;
  }
  function truck() {
    return r(0, 10, 120, 62, "#FFFFFF", { rx: 6, stroke: C.accent, sw: 4 }) + p("M120,26 L156,26 L176,48 L176,72 L120,72 Z", C.accent) + r(132, 32, 22, 16, "#DCE7F7", { rx: 2 }) +
      c(34, 76, 13, NAVY) + c(34, 76, 5, "#FFFFFF") + c(146, 76, 13, NAVY) + c(146, 76, 5, "#FFFFFF") + t(60, 50, "HRL", { size: 22, color: C.accent, weight: 700, font: DISP });
  }
  function magnifier(color) {
    color = color || C.accent;
    return c(50, 50, 38, "rgba(68,140,255,.12)", { stroke: color, sw: 9 }) + p("M78,78 L118,118", "none", { stroke: color, sw: 14 });
  }
  function bell(color) {
    color = color || C.warn;
    return p("M20,96 Q30,86 30,56 Q30,16 60,14 Q90,16 90,56 Q90,86 100,96 Z", C.warnFill, { stroke: color, sw: 4 }) + c(60, 106, 10, color) + c(60, 10, 6, color) +
      p("M2,34 Q-6,54 4,72 M118,34 Q126,54 116,72", "none", { stroke: color, sw: 4 });
  }
  function flask() {
    return p("M40,0 L80,0 M48,0 L48,46 L8,124 Q2,138 18,138 L102,138 Q118,138 112,124 L72,46 L72,0", "#FFFFFF", { stroke: C.accent, sw: 5 }) +
      p("M24,96 L96,96 L110,126 Q112,134 102,134 L18,134 Q8,134 10,126 Z", C.accentFill) + c(46, 114, 6, "#FFFFFF") + c(70, 106, 4, "#FFFFFF");
  }
  function cycle(color) {
    color = color || C.threat;
    return p("M100,60 A44,44 0 1 1 72,18", "none", { stroke: color, sw: 8 }) + p("M60,4 L80,18 L62,32", "none", { stroke: color, sw: 8 });
  }
  function question() {
    return bubble(130, 96, "#FFF6E0", C.warn) + t(65, 68, "?", { size: 60, color: C.warn, weight: 700, font: DISP });
  }
  function layersStack() {
    var cols = [C.safe, "#14907F", "#1AA593", "#2DD4BF"], b = "";
    for (var i = 3; i >= 0; i--) b += p("M70," + (i * 26) + " L140," + (30 + i * 26) + " L70," + (60 + i * 26) + " L0," + (30 + i * 26) + " Z", cols[i], { stroke: "#FFFFFF", sw: 3 });
    return b;
  }
  function scale() {
    return p("M70,10 L70,120 M30,120 L110,120 M10,36 L130,36", "none", { stroke: C.ink2, sw: 5 }) +
      p("M10,36 L-4,78 L24,78 Z M130,36 L116,78 L144,78 Z", "none", { stroke: C.ink2, sw: 3 }) +
      p("M-8,78 Q10,96 28,78 Z", C.safeFill) + p("M112,78 Q130,96 148,78 Z", C.warnFill) + c(70, 10, 8, C.ink2);
  }
  function key(color) {
    color = color || C.safe;
    return c(30, 30, 26, "none", { stroke: color, sw: 9 }) + p("M54,40 L130,40 M110,40 L110,62 M126,40 L126,56", "none", { stroke: color, sw: 9 });
  }
  function bug(color) {
    color = color || C.threat;
    return '<ellipse cx="30" cy="34" rx="16" ry="20" fill="' + color + '"/>' + c(30, 12, 9, color) +
      p("M14,28 L2,22 M14,40 L2,44 M46,28 L58,22 M46,40 L58,44 M24,6 L18,0 M36,6 L42,0", "none", { stroke: color, sw: 3 });
  }
  function flag(color) {
    color = color || C.accent;
    return p("M6,0 L6,60", "none", { stroke: C.ink2, sw: 4 }) + p("M8,2 L48,10 L8,24 Z", color);
  }
  function funnel(color) {
    color = color || C.accent;
    return p("M0,0 L120,0 L72,56 L72,100 L48,112 L48,56 Z", "rgba(68,140,255,.15)", { stroke: color, sw: 5 });
  }
  function logbook() {
    var b = r(0, 0, 90, 110, "#FFFFFF", { rx: 6, stroke: C.accent, sw: 4 });
    for (var i = 0; i < 5; i++) b += r(14, 18 + i * 18, i === 2 ? 40 : 62, 6, i === 2 ? C.threatFill : C.rule, { rx: 3 });
    return b;
  }
  function gauge() {
    return p("M10,70 A50,50 0 0 1 110,70", "none", { stroke: C.safeFill, sw: 12 }) + p("M60,20 A50,50 0 0 1 110,70", "none", { stroke: C.threatFill, sw: 12 }) +
      p("M60,70 L92,38", "none", { stroke: C.ink, sw: 6 }) + c(60, 70, 8, C.ink);
  }
  function highlighter() {
    return r(0, 18, 120, 70, "#FFFFFF", { rx: 6, stroke: C.rule, sw: 3 }) + r(14, 34, 92, 12, "#FDE68A") + r(14, 56, 70, 8, C.rule, { rx: 3 }) + r(14, 70, 84, 8, C.rule, { rx: 3 }) +
      p("M86,0 L112,0 L112,30 L99,44 L86,30 Z", C.warnFill);
  }
  function arrow(x1, y1, x2, y2, color, dash) {
    return '<path d="M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2 + '" stroke="' + color + '" stroke-width="5" fill="none"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' marker-end="url(#arr' + (color === C.threat ? "R" : color === C.safe ? "G" : "") + ')"/>';
  }
  function blob(cx, cy, rx, ry, fill) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"/>'; }

  return { at: at, r: r, c: c, p: p, t: t, person: person, robot: robot, doc: doc, envelope: envelope, bubble: bubble, chat: chat, globe: globe, gear: gear,
    folder: folder, shield: shield, lock: lock, database: database, laptop: laptop, salarySheet: salarySheet, building: building, truck: truck,
    magnifier: magnifier, bell: bell, flask: flask, cycle: cycle, question: question, layersStack: layersStack, scale: scale, key: key, bug: bug,
    flag: flag, funnel: funnel, logbook: logbook, gauge: gauge, highlighter: highlighter, arrow: arrow, blob: blob };
})();
