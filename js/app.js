/* ============================================================================
   APP.JS — turns content.js into the page, then starts everything up
   ----------------------------------------------------------------------------
   Load order in index.html: content → media → interactions → navigation → app.
   ========================================================================== */

(function () {
  "use strict";

  const C = window.CONTENT;

  /* ------------------------------------------------------------ helpers -- */
  function resolve(path) {
    return path.split(".").reduce(function (acc, key) {
      if (acc == null) return undefined;
      return acc[key];
    }, C);
  }

  function personalize(value) {
    if (typeof value !== "string") return value;
    const recipient = (C.meta && C.meta.recipientName) || "";
    const author = (C.meta && C.meta.yourName) || "";
    return value
      .split("[Their Name]").join(recipient)
      .split("[Your Name]").join(author);
  }

  function fillText() {
    document.querySelectorAll("[data-text]").forEach(function (node) {
      const value = resolve(node.dataset.text);
      if (typeof value === "string") {
        node.textContent = personalize(value);
      } else if (value != null) {
        node.textContent = String(value);
      }
    });

    document.querySelectorAll("[data-list]").forEach(function (node) {
      const list = resolve(node.dataset.list);
      if (!Array.isArray(list)) return;
      node.innerHTML = "";
      list.forEach(function (item) {
        const p = document.createElement("p");
        p.textContent = personalize(item);
        node.appendChild(p);
      });
    });

    document.querySelectorAll("[data-photo-path]").forEach(function (slot) {
      const src = resolve(slot.dataset.photoPath);
      if (typeof src !== "string") return;
      MemoryMedia.fillPhotoSlot(slot, src, {
        label: MemoryMedia.fileName(src),
        alt: "",
        lazy: false
      });
    });

    /* page title */
    document.title = personalize(C.meta.pageTitle) || "A little world made for you";

    /* remember the two names for the little toasts later on */
    if (C.meta && C.meta.recipientName) {
      document.documentElement.style.setProperty("--recipient-note", '"' + C.meta.recipientName.replace(/"/g, "") + '"');
    }
  }

  /* ------------------------------------------------------ floating friends -- */
  function renderFloaties() {
    const back = document.getElementById("floaties");
    const front = document.getElementById("floatiesFront");
    if ((!back && !front) || !C.floaties || !Array.isArray(C.floaties.items)) return;

    if (back) back.innerHTML = "";
    if (front) front.innerHTML = "";

    C.floaties.items.forEach(function (item, i) {
      const wrap = item.front ? front : back;
      if (!wrap) return;
      const node = document.createElement("div");
      node.className = "floaty floaty--" + (item.drift || "a");
      node.style.left = item.left + "%";
      node.style.top = item.top + "%";
      node.style.width = (item.size || 40) + "px";
      node.style.animationDuration = (item.duration || 20) + "s";
      node.style.animationDelay = (item.delay || 0) + "s";
      node.style.setProperty("--r", (item.rotate || 0) + "deg");

      const img = new Image();
      img.src = item.src;
      img.alt = "";
      img.decoding = "async";
      img.addEventListener("error", function () { node.remove(); });

      node.appendChild(img);
      wrap.appendChild(node);
    });
  }

  /* -------------------------------------------------------------- music -- */
  function initMusic() {
    const btn = document.getElementById("musicBtn");
    const label = document.getElementById("musicLabel");
    if (!btn) return;

    btn.addEventListener("click", function () {
      const on = MemoryMedia.Ambient.toggle();
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      if (label) label.textContent = on ? "music on" : "music off";
      btn.setAttribute("aria-label", on ? "turn the music off" : "turn the music on");
    });

    btn.setAttribute("aria-label", "turn the music on");
  }

  /* ------------------------------------------------------------- cover --- */
  function initCover() {
    const openBtn = document.getElementById("openBtn");
    const book = document.getElementById("book");
    const resume = document.getElementById("resumeLink");
    let opening = false;

    function openJournal() {
      if (opening) return;
      opening = true;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (book) book.classList.add("is-open");

      window.setTimeout(function () {
        SceneManager.goTo(1);
        opening = false;
      }, reduce ? 40 : 780);
    }

    if (openBtn) {
      openBtn.addEventListener("click", function () {
        openJournal();
      });
    }

    if (resume) {
      resume.addEventListener("click", function () {
        const target = Number(resume.dataset.target || 1);
        if (book) book.classList.remove("is-open");
        SceneManager.goTo(target || 1);
      });
    }

    document.addEventListener("keydown", function (e) {
      if (SceneManager.getCurrent() !== 0) return;
      if (e.key === "Enter" && document.activeElement === document.body) openJournal();
    });
  }

  /* ------------------------------------------------------------ footer --- */
  function initFooter() {
    const home = document.getElementById("brandHome");
    if (home) {
      home.addEventListener("click", function () {
        SceneManager.goTo(0);
      });
    }

    const replay = document.getElementById("replayBtn");
    if (replay) {
      replay.addEventListener("click", function () {
        const book = document.getElementById("book");
        if (book) book.classList.remove("is-open");

        /* a tiny burst of stars on the way out */
        const field = document.getElementById("sparkField");
        if (field) {
          field.style.transition = "opacity .6s ease";
          field.style.opacity = "0.2";
          window.setTimeout(function () { field.style.opacity = ""; }, 900);
        }

        MemoryInteractions.showToast("back to page one — nothing's been reset 🌷");
        SceneManager.goTo(0);
      });
    }
  }

  /* ------------------------------------------------- something you can hear */
  function initVisibility() {
    let musicWasOn = false;

    document.addEventListener("visibilitychange", function () {
      document.body.classList.toggle("is-hidden-decor", document.hidden);
      if (document.hidden) {
        musicWasOn = MemoryMedia.Ambient.enabled;
        if (musicWasOn) MemoryMedia.Ambient.stop();
      } else if (musicWasOn) {
        MemoryMedia.Ambient.start();
      }
    });
  }

  /* ---------------------------------------------------------- startup ---- */
  function boot() {
    if (!C) {
      console.error("content.js did not load — the journal has no content to show.");
      return;
    }

    fillText();
    renderFloaties();
    MemoryInteractions.renderAll();
    SceneManager.init();
    initMusic();
    initCover();
    initFooter();
    initVisibility();

    /* if the visitor lands on a deep hash, treat it as a section link */
    if (window.location.hash && /^#scene-[0-7]$/.test(window.location.hash)) {
      const index = Number(window.location.hash.replace("#scene-", ""));
      if (index > 0) SceneManager.goTo(index);
    }

    document.body.classList.remove("is-booting");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
