/* PromptShield deck: navigation, scaling, sidebar, full screen, progress.
   Controls: Previous / Next buttons, ← → (also PageUp / PageDown / Space), Home / End,
   S = sidebar, F = full screen, L = jump to the lab, Esc = leave a text box.
   The URL hash (#/3) remembers the current slide, so a refresh stays on the same slide. */

(function () {
  var slides = window.PS_SLIDES;
  var acts = window.PS_ACTS;
  var app = document.getElementById("app");
  var stage = document.getElementById("stage");
  var viewport = document.getElementById("viewport");
  var list = document.getElementById("sidebar-list");
  var current = 0;

  /* 1. Build every slide once. */
  slides.forEach(function (s, i) {
    var el = document.createElement("section");
    el.className = "slide " + (s.className || "");
    el.id = "slide-" + s.id;
    el.setAttribute("aria-label", "Slide " + (i + 1) + ": " + s.title);
    el.innerHTML = s.lab ? renderLab(s.lab) : s.render();
    stage.appendChild(el);
  });

  /* 2. Build the sidebar, grouped by act. */
  acts.forEach(function (actName, a) {
    var head = document.createElement("li");
    head.className = "sidebar__act";
    head.textContent = actName;
    list.appendChild(head);
    slides.forEach(function (s, i) {
      if (s.act !== a) return;
      var li = document.createElement("li");
      li.innerHTML = '<button class="sidebar__link" data-index="' + i + '">' +
                     '<span class="sidebar__num">' + (i + 1) + '</span>' + s.title + '</button>';
      list.appendChild(li);
    });
  });
  list.addEventListener("click", function (e) {
    var b = e.target.closest(".sidebar__link");
    if (b) go(Number(b.getAttribute("data-index")));
  });

  /* 3. Show one slide and update progress, sidebar, buttons and URL. */
  function go(i) {
    current = Math.max(0, Math.min(slides.length - 1, i));
    stage.querySelectorAll(".slide").forEach(function (el, k) {
      el.classList.toggle("is-active", k === current);
      el.setAttribute("aria-hidden", String(k !== current));
      el.inert = k !== current;
    });
    document.getElementById("progress-fill").style.width = ((current + 1) / slides.length * 100) + "%";
    document.getElementById("progress-count").textContent = (current + 1) + " / " + slides.length;
    document.getElementById("progress-act").textContent = acts[slides[current].act];
    list.querySelectorAll(".sidebar__link").forEach(function (b) {
      if (Number(b.getAttribute("data-index")) === current) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
    document.getElementById("btn-prev").disabled = current === 0;
    document.getElementById("btn-next").disabled = current === slides.length - 1;
    if (location.hash !== "#/" + (current + 1)) history.replaceState(null, "", "#/" + (current + 1));
  }

  /* 4. Scale the 1920 × 1080 stage to fit the window, centred, keeping 16:9. */
  function fit() {
    var w = viewport.clientWidth, h = viewport.clientHeight;
    var scale = Math.min(w / 1920, h / 1080);
    var x = (w - 1920 * scale) / 2, y = (h - 1080 * scale) / 2;
    stage.style.transform = "translate(" + x + "px," + y + "px) scale(" + scale + ")";
  }
  window.addEventListener("resize", fit);
  new ResizeObserver(fit).observe(viewport);

  /* 5. Sidebar and full screen. */
  function toggleSidebar() {
    var closed = app.classList.toggle("is-sidebar-closed");
    document.getElementById("btn-sidebar").setAttribute("aria-expanded", String(!closed));
  }
  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(function () {});
  }
  document.addEventListener("fullscreenchange", function () {
    var fs = !!document.fullscreenElement;
    app.classList.toggle("is-fullscreen", fs);
    document.getElementById("btn-fullscreen").setAttribute("aria-label", fs ? "Exit full screen" : "Enter full screen");
  });

  document.getElementById("btn-prev").addEventListener("click", function () { go(current - 1); });
  document.getElementById("btn-next").addEventListener("click", function () { go(current + 1); });
  document.getElementById("btn-sidebar").addEventListener("click", toggleSidebar);
  document.getElementById("btn-fullscreen").addEventListener("click", toggleFullscreen);

  /* 6. Keyboard. Keys are ignored while typing in the lab, so arrows edit text there. */
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    var typing = t && (t.tagName === "TEXTAREA" || t.tagName === "INPUT" || t.tagName === "SELECT" || t.isContentEditable);
    if (typing) {
      if (e.key === "Escape") t.blur();
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === " " && t.tagName === "BUTTON") return;  /* Space presses the focused button instead */
    switch (e.key) {
      case "ArrowRight": case "PageDown": case " ": go(current + 1); break;
      case "ArrowLeft": case "PageUp": go(current - 1); break;
      case "Home": go(0); break;
      case "End": go(slides.length - 1); break;
      case "s": case "S": toggleSidebar(); break;
      case "f": case "F": toggleFullscreen(); break;
      case "l": case "L": go(slides.findIndex(function (s) { return s.lab; })); break;
      default: return;
    }
    e.preventDefault();
  });

  /* 7. Start on the slide named in the URL, if any. */
  function fromHash() {
    var m = /^#\/(\d+)$/.exec(location.hash);
    return m ? Number(m[1]) - 1 : 0;
  }
  window.addEventListener("hashchange", function () { go(fromHash()); });
  go(fromHash());
  fit();
  if (typeof initLab === "function") initLab();
  if (typeof refreshResults === "function") refreshResults();
})();
