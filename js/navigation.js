/* ============================================================================
   NAVIGATION.JS — the journey between the eight sections
   ----------------------------------------------------------------------------
   • one scene visible at a time, each with its own entrance
   • the little dot timeline, arrows, progress bar and section label
   • keyboard (← →), swipe on touch screens, and remembered progress
   ========================================================================== */

const SceneManager = (function () {
  "use strict";

  let scenes = [];
  let current = 0;
  let busy = false;
  let dotsWrap = null;
  let labelEl = null;
  let progressEl = null;
  let prevBtn = null;
  let nextBtn = null;

  function init() {
    scenes = Array.prototype.slice.call(document.querySelectorAll(".scene"));
    if (!scenes.length) return;

    dotsWrap = document.getElementById("dots");
    labelEl = document.getElementById("journeyLabel");
    progressEl = document.getElementById("progressFill");
    prevBtn = document.getElementById("prevBtn");
    nextBtn = document.getElementById("nextBtn");

    scenes.forEach(function (scene, i) {
      scene.setAttribute("tabindex", "-1");
      scene.dataset.index = String(i);
    });

    buildDots();
    bindArrows();
    bindKeyboard();
    bindSwipe();

    current = 0;
    scenes[0].classList.add("is-active");
    updateChrome();

    /* if someone has been here before, let the cover offer a shortcut */
    updateResumeLink();

    document.body.classList.remove("is-booting");
  }

  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = "";

    scenes.forEach(function (scene, i) {
      const li = document.createElement("li");
      li.style.display = "contents";

      const btn = document.createElement("button");
      btn.className = "dot";
      btn.type = "button";
      btn.dataset.index = String(i);
      btn.setAttribute("aria-label", "go to " + (scene.dataset.name || "section " + i));
      btn.setAttribute("title", scene.dataset.name || "");
      btn.addEventListener("click", function () {
        goTo(i);
      });

      li.appendChild(btn);
      dotsWrap.appendChild(li);
    });
  }

  function bindArrows() {
    if (prevBtn) prevBtn.addEventListener("click", function () { prev(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { next(); });
  }

  function bindKeyboard() {
    document.addEventListener("keydown", function (e) {
      if (e.defaultPrevented) return;
      if (MemoryInteractions && MemoryInteractions.isLightboxOpen()) return;

      const tag = (e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || e.target.isContentEditable) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      } else if (e.key === "Home") {
        e.preventDefault();
        goTo(0);
      } else if (e.key === "End") {
        e.preventDefault();
        goTo(scenes.length - 1);
      }
    });
  }

  function bindSwipe() {
    const stage = document.getElementById("stage");
    if (!stage) return;

    let startX = 0;
    let startY = 0;
    let tracking = false;
    let startedOnScroller = false;

    stage.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) { tracking = false; return; }
      const target = e.target;
      startedOnScroller = !!(target.closest && target.closest(".filmstrip, .filters, .player-controls, input, video, .sealed-envelope, .envelope-btn, .tile-hit, .tile-hit *"));
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      tracking = !startedOnScroller;
    }, { passive: true });

    stage.addEventListener("touchend", function (e) {
      if (!tracking) return;
      tracking = false;
      const touch = e.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;
      if (Math.abs(dx) > 72 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (dx < 0) next();
        else prev();
      }
    }, { passive: true });

    stage.addEventListener("touchcancel", function () { tracking = false; }, { passive: true });
  }

  function syncBook() {
    const book = document.getElementById("book");
    if (book && current !== 0) book.classList.remove("is-open");
  }

  function updateChrome() {
    document.body.dataset.scene = String(current);

    if (progressEl) {
      const pct = (current / (scenes.length - 1)) * 100;
      progressEl.style.width = pct + "%";
    }

    if (prevBtn) prevBtn.disabled = current === 0;
    if (nextBtn) nextBtn.disabled = current === scenes.length - 1;

    if (dotsWrap) {
      const visited = MemoryStore.get("visited", []);
      dotsWrap.querySelectorAll(".dot").forEach(function (dot) {
        const i = Number(dot.dataset.index);
        dot.classList.toggle("is-active", i === current);
        dot.classList.toggle("is-seen", i !== current && visited.indexOf(i) !== -1);
        if (i === current) dot.setAttribute("aria-current", "step");
        else dot.removeAttribute("aria-current");
      });
    }

    if (labelEl) {
      const scene = scenes[current];
      const name = scene.dataset.name || "";
      labelEl.textContent = current === 0 ? "Cover" : String(current).padStart(2, "0") + " · " + name;
    }

    if (current === scenes.length - 1) {
      const end = MemoryStore.get("reachedEnd", false);
      if (!end) MemoryStore.update("reachedEnd", true);
    }
  }

  /* The cover's "jump back in" link always points at the last real section,
     even after the visitor has returned to the cover. */
  function updateResumeLink() {
    const resume = document.getElementById("resumeLink");
    if (!resume) return;
    const last = MemoryStore.get("lastScene", MemoryStore.get("scene", 0));
    if (last > 0 && last < scenes.length) {
      resume.hidden = false;
      resume.dataset.target = String(last);
    } else {
      resume.hidden = true;
    }
  }

  function rememberVisit(index) {
    const visited = MemoryStore.get("visited", []);
    if (visited.indexOf(index) === -1) {
      visited.push(index);
      MemoryStore.update("visited", visited);
    }
  }

  function goTo(index, options) {
    const opts = options || {};
    if (busy) return;
    if (index < 0 || index >= scenes.length) return;
    if (index === current && !opts.force) return;

    busy = true;

    const from = scenes[current];
    const to = scenes[index];

    from.classList.remove("is-active");
    from.classList.add("is-leaving");

    to.classList.remove("is-leaving");
    to.classList.add("is-active", "is-entering");

    const scroller = to.querySelector(".scene-scroll");
    if (scroller) scroller.scrollTop = 0;

    current = index;
    rememberVisit(index);
    MemoryStore.update("scene", index);
    if (index > 0) MemoryStore.update("lastScene", index);
    updateChrome();
    if (index === 0) updateResumeLink();

    if (MemoryInteractions && MemoryInteractions.onSectionEnter) {
      MemoryInteractions.onSectionEnter(index);
    }

    window.setTimeout(function () {
      from.classList.remove("is-leaving");
      if (document.body.contains(to)) to.classList.remove("is-entering");
      busy = false;
    }, 1150);

    window.setTimeout(function () {
      if (document.body.contains(to)) {
        to.focus({ preventScroll: true });
      }
    }, 420);

    syncBook();
  }

  function next() {
    if (current >= scenes.length - 1) return;
    goTo(current + 1);
  }

  function prev() {
    if (current <= 0) return;
    goTo(current - 1);
  }

  return {
    init: init,
    goTo: goTo,
    next: next,
    prev: prev,
    getCurrent: function () { return current; },
    count: function () { return scenes.length; }
  };
})();
