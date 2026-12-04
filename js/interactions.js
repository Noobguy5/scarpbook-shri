/* ============================================================================
   INTERACTIONS.JS — everything you can touch
   ----------------------------------------------------------------------------
   • builds the photo wall, the film strip, the flip cards and the envelopes
     from CONTENT (js/content.js)
   • the full-screen photo lightbox (arrows, keyboard, swipe)
   • the letter that types itself, with a skip button
   • tiny joys: wiggling stickers, blooming flowers, little toasts
   ========================================================================== */

/* ------------------------------------------------------------- storage ---- */
const MemoryStore = (function () {
  "use strict";
  const KEY = "little-world-journal-v1";
  let cache = null;

  function read() {
    if (cache) return cache;
    try {
      cache = JSON.parse(window.localStorage.getItem(KEY)) || {};
    } catch (err) {
      cache = {};
    }
    return cache;
  }

  function save(patch) {
    const data = Object.assign({}, read(), patch);
    cache = data;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(data));
    } catch (err) {
      /* private mode / file:// with storage blocked — the site still works */
    }
    return data;
  }

  function get(key, fallback) {
    const value = read()[key];
    return value === undefined ? fallback : value;
  }

  function update(key, value) {
    const patch = {};
    patch[key] = value;
    return save(patch);
  }

  return { read: read, save: save, get: get, update: update, KEY: KEY };
})();

/* -------------------------------------------------------- interactions ---- */
const MemoryInteractions = (function () {
  "use strict";

  const el = MemoryMedia.el;
  const fillPhotoSlot = MemoryMedia.fillPhotoSlot;
  const escapeXml = MemoryMedia.escapeXml;
  const photoIsMissing = MemoryMedia.photoIsMissing;

  const C = window.CONTENT;
  const ui = C.ui || {};

  const photoIcons = {
    flower: "assets/stickers/flower.svg",
    star: "assets/stickers/star.svg",
    sun: "assets/stickers/sun.svg",
    cloud: "assets/stickers/cloud.svg",
    smiley: "assets/stickers/smiley.svg",
    sparkle: "assets/illustrations/sparkle.svg"
  };

  let currentFilter = "all";
  let scrapbookPhotos = C.photos.slice();
  let toastTimer = null;

  /* ---------------------------------------------------------- lightbox ---- */
  const lightbox = {
    root: null,
    list: [],
    index: 0,
    lastFocus: null,
    open: false,

    init: function () {
      this.root = document.getElementById("lightbox");
      if (!this.root) return;

      const self = this;
      document.getElementById("lbClose").addEventListener("click", function () { self.close(); });
      document.getElementById("lbBackdrop").addEventListener("click", function () { self.close(); });
      document.getElementById("lbPrev").addEventListener("click", function () { self.step(-1); });
      document.getElementById("lbNext").addEventListener("click", function () { self.step(1); });

      document.addEventListener("keydown", function (e) {
        if (!self.open) return;
        if (e.key === "Escape") { e.preventDefault(); self.close(); }
        if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); self.step(1); }
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); self.step(-1); }
      });

      /* touch / pointer swipe */
      let startX = 0;
      let startY = 0;
      let tracking = false;
      const figure = document.getElementById("lbFigure");

      figure.addEventListener("pointerdown", function (e) {
        tracking = true;
        startX = e.clientX;
        startY = e.clientY;
      });

      figure.addEventListener("pointerup", function (e) {
        if (!tracking) return;
        tracking = false;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
          self.step(dx < 0 ? 1 : -1);
        }
      });

      figure.addEventListener("pointercancel", function () { tracking = false; });
    },

    setList: function (list, index) {
      this.list = list.slice();
      this.index = Math.max(0, Math.min(index || 0, this.list.length - 1));
      this.render();
      this.show();
    },

    render: function () {
      const item = this.list[this.index];
      if (!item) return;

      const img = document.getElementById("lbImage");
      const ph = document.getElementById("lbPlaceholder");
      const caption = document.getElementById("lbCaption");
      const date = document.getElementById("lbDate");
      const counter = document.getElementById("lbCounter");

      img.classList.remove("is-placeholder");
      ph.hidden = true;
      ph.innerHTML = "";

      img.onerror = function () {
        img.classList.add("is-placeholder");
        img.removeAttribute("src");
        ph.hidden = false;
        MemoryMedia.showMissing(ph, MemoryMedia.fileName(item.src) || "photo", "");
      };

      img.alt = item.caption || "a photo";
      img.src = item.src || "";

      caption.textContent = item.caption || "";
      date.textContent = item.date || "";
      date.hidden = !item.date;

      counter.textContent = (this.index + 1) + " / " + this.list.length;
      document.getElementById("lbPrev").disabled = this.list.length < 2;
      document.getElementById("lbNext").disabled = this.list.length < 2;
    },

    step: function (dir) {
      if (this.list.length < 2) return;
      this.index = (this.index + dir + this.list.length) % this.list.length;
      const figure = document.getElementById("lbFigure");
      figure.style.animation = "none";
      /* force reflow so the little entrance replays */
      void figure.offsetWidth;
      figure.style.animation = "";
      this.render();
    },

    show: function () {
      this.open = true;
      this.lastFocus = document.activeElement;
      this.root.hidden = false;
      document.body.classList.add("is-locked");
      document.getElementById("lbClose").focus({ preventScroll: true });
    },

    close: function () {
      this.open = false;
      this.root.hidden = true;
      document.body.classList.remove("is-locked");
      if (this.lastFocus && typeof this.lastFocus.focus === "function") {
        this.lastFocus.focus({ preventScroll: true });
      }
    }
  };

  /* ------------------------------------------------------------- toast ---- */
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 3200);
  }

  /* ------------------------------------------------------------- intro ---- */
  function renderIntro() {
    const wrap = document.getElementById("introPhotos");
    if (!wrap) return;
    wrap.innerHTML = "";

    const photos = C.intro.photos || [];
    photos.forEach(function (photo, i) {
      const fig = el("figure", "polaroid polaroid--clickable");
      const slot = el("div", "photo-slot");
      fillPhotoSlot(slot, photo.src, { alt: photo.caption || "", label: MemoryMedia.fileName(photo.src), lazy: false });
      fig.appendChild(slot);

      const cap = el("figcaption");
      cap.textContent = photo.caption || "";
      fig.appendChild(cap);

      const hit = el("button", "tile-hit");
      hit.type = "button";
      hit.setAttribute("aria-label", "open photo: " + (photo.caption || "photo"));
      hit.addEventListener("click", function () {
        lightbox.setList(photos, i);
      });
      fig.appendChild(hit);

      if (i === 0) {
        const tape = el("span", "tape");
        tape.style.top = "-10px";
        tape.style.left = "18px";
        tape.style.transform = "rotate(-6deg)";
        fig.appendChild(tape);
      }

      wrap.appendChild(fig);
    });

    const notes = document.getElementById("introNotes");
    if (notes && C.intro.notes) {
      notes.innerHTML = "";
      C.intro.notes.forEach(function (note) {
        const li = el("li");
        li.textContent = note;
        notes.appendChild(li);
      });
    }
  }

  /* -------------------------------------------------------- scrapbook ----- */
  function renderScrapbook() {
    const grid = document.getElementById("scrapbook");
    const filters = document.getElementById("photoFilters");
    if (!grid || !filters) return;

    const labels = {
      all: ui.filterAll || "everything",
      favourite: ui.filterFavourite || "favourite moments",
      random: ui.filterRandom || "random ones",
      funny: ui.filterFunny || "the funny ones"
    };

    const categories = ["all", "favourite", "random", "funny"];
    filters.innerHTML = "";

    categories.forEach(function (cat) {
      const count = cat === "all"
        ? C.photos.length
        : C.photos.filter(function (p) { return p.category === cat; }).length;
      if (count === 0) return;

      const btn = el("button", "filter");
      btn.type = "button";
      btn.dataset.filter = cat;
      btn.setAttribute("aria-pressed", cat === currentFilter ? "true" : "false");
      btn.innerHTML = escapeXml(labels[cat]) + ' <span class="filter-count">' + count + "</span>";
      btn.addEventListener("click", function () {
        if (currentFilter === cat) return;
        currentFilter = cat;
        filters.querySelectorAll(".filter").forEach(function (b) {
          b.setAttribute("aria-pressed", b.dataset.filter === cat ? "true" : "false");
        });
        paintGrid();
      });
      filters.appendChild(btn);
    });

    paintGrid();

    function paintGrid() {
      grid.innerHTML = "";

      const visible = C.photos.filter(function (p) {
        return currentFilter === "all" || p.category === currentFilter;
      });
      scrapbookPhotos = visible;

      visible.forEach(function (photo, i) {
        grid.appendChild(buildTile(photo, i));
      });

      /* re-run the entrance by toggling the animation restart */
      grid.querySelectorAll(".tile").forEach(function (tile, i) {
        tile.style.setProperty("--i", i);
      });

      const count = document.getElementById("photoCount");
      if (count) {
        count.textContent = visible.length === 1
          ? "1 photo in this pile · tap it to look closer"
          : visible.length + " photos in this pile · tap one to look closer";
      }
    }
  }

  function buildTile(photo, index) {
    const size = photo.size || "normal";
    const frame = photo.frame || "polaroid";
    const rotation = typeof photo.rotate === "number" ? photo.rotate : 0;

    const fig = el("figure", "tile tile--" + size + " frame--" + frame);
    fig.style.setProperty("--rot", rotation + "deg");
    fig.style.setProperty("--i", index);
    fig.dataset.index = String(index);

    const frameEl = el("span", "tile-frame");
    const slot = el("div", "photo-slot");
    fillPhotoSlot(slot, photo.src, { alt: photo.caption || "", label: MemoryMedia.fileName(photo.src) });
    frameEl.appendChild(slot);

    if (frame === "taped") {
      const t1 = el("span", "tape tape--a");
      const t2 = el("span", "tape tape--b");
      frameEl.appendChild(t1);
      frameEl.appendChild(t2);
    }
    if (frame === "pinned") {
      frameEl.appendChild(el("span", "pin"));
    }
    if (frame === "polaroid") {
      const tape = el("span", "tape");
      tape.style.top = "-11px";
      tape.style.left = "50%";
      tape.style.marginLeft = "-38px";
      tape.style.transform = "rotate(-2deg)";
      frameEl.appendChild(tape);
    }

    fig.appendChild(frameEl);

    const caption = el("figcaption", "tile-caption");
    caption.innerHTML =
      '<span class="cap-text">' + escapeXml(photo.caption || "") + "</span>" +
      (photo.date ? '<span class="cap-date">' + escapeXml(photo.date) + "</span>" : "");
    fig.appendChild(caption);

    const hit = el("button", "tile-hit");
    hit.type = "button";
    hit.setAttribute("aria-label", "open photo: " + (photo.caption || "photo"));
    hit.addEventListener("click", function () {
      lightbox.setList(scrapbookPhotos, index);
    });
    fig.appendChild(hit);

    return fig;
  }

  /* ----------------------------------------------------------- motion ----- */
  function renderMotion() {
    const featured = document.getElementById("featuredVideo");
    const strip = document.getElementById("filmstrip");
    if (!featured || !strip) return;

    const videos = C.videos || [];
    let current = 0;

    strip.innerHTML = "";

    function select(index) {
      current = index;
      featured.innerHTML = "";
      MemoryMedia.pauseAllVideos();
      featured.appendChild(MemoryMedia.createVideoPanel(videos[index]));
      strip.querySelectorAll(".strip-item").forEach(function (btn, i) {
        btn.classList.toggle("is-current", i === index);
        btn.setAttribute("aria-pressed", i === index ? "true" : "false");
      });
    }

    videos.forEach(function (video, i) {
      const btn = el("button", "strip-item");
      btn.type = "button";
      btn.setAttribute("aria-pressed", "false");
      btn.style.setProperty("--i", i);

      const thumb = el("span", "strip-thumb");
      if (video.poster) {
        const img = new Image();
        img.alt = "";
        img.loading = "lazy";
        img.onerror = function () {
          img.remove();
          thumb.classList.add("is-empty");
        };
        img.src = video.poster;
        thumb.appendChild(img);
      } else {
        thumb.classList.add("is-empty");
      }

      const play = el("span", "strip-play");
      play.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6l11-6.8z"/></svg>';
      thumb.appendChild(play);

      const text = el("span", "strip-text");
      text.innerHTML =
        '<span class="strip-title">' + escapeXml(video.title || "a video") + "</span>" +
        '<span class="strip-caption">' + escapeXml(video.caption || "") + "</span>";

      btn.appendChild(thumb);
      btn.appendChild(text);
      btn.addEventListener("click", function () {
        if (current === i) {
          featured.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
        select(i);
        featured.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });

      strip.appendChild(btn);
    });

    if (videos.length) select(0);

    document.addEventListener("memory:videoplay", function (e) {
      document.querySelectorAll("video").forEach(function (other) {
        if (other !== e.detail && !other.paused) other.pause();
      });
    });
  }

  /* ------------------------------------------------------ appreciation ---- */
  function renderAppreciate() {
    const grid = document.getElementById("appreciateGrid");
    if (!grid) return;

    const cards = (C.appreciate && C.appreciate.cards) || [];
    const flipped = MemoryStore.get("flipped", []);

    grid.innerHTML = "";

    cards.forEach(function (card, i) {
      const wrapper = el("div", "flip-card");
      wrapper.dataset.tone = card.tone || "blush";
      wrapper.style.setProperty("--i", i);
      if (flipped.indexOf(i) !== -1) wrapper.classList.add("is-flipped");

      const inner = el("div", "flip-inner");

      const front = el("button", "face face--front");
      front.type = "button";
      front.setAttribute("aria-expanded", flipped.indexOf(i) !== -1 ? "true" : "false");
      front.setAttribute("aria-label", "open the note: " + (card.front || "a note"));
      front.innerHTML =
        '<img class="card-icon" src="' + (photoIcons[card.icon] || photoIcons.star) + '" alt="" aria-hidden="true">' +
        '<span class="card-front-text">' +
          '<span class="card-tag">' + escapeXml(card.tag || "") + "</span>" +
          '<span class="card-front-title">' + escapeXml(card.front || "") + "</span>" +
        "</span>" +
        '<span class="card-hint">' + escapeXml(ui.flipHint || "tap to open") + "</span>";

      const back = el("div", "face face--back");
      back.innerHTML =
        '<span class="card-back-mark" aria-hidden="true">✦</span>' +
        '<p class="card-back-text">' + escapeXml(card.message || "") + "</p>";

      front.addEventListener("click", function () {
        wrapper.classList.toggle("is-flipped");
        const isFlipped = wrapper.classList.contains("is-flipped");
        front.setAttribute("aria-expanded", isFlipped ? "true" : "false");

        const list = MemoryStore.get("flipped", []);
        const at = list.indexOf(i);
        if (isFlipped && at === -1) list.push(i);
        if (!isFlipped && at !== -1) list.splice(at, 1);
        MemoryStore.update("flipped", list);

        if (isFlipped) {
          const opened = document.querySelectorAll(".flip-card.is-flipped").length;
          if (opened === cards.length) updateAppreciateFoot();
        } else {
          updateAppreciateFoot();
        }
      });

      inner.appendChild(front);
      inner.appendChild(back);
      wrapper.appendChild(inner);
      grid.appendChild(wrapper);
    });

    updateAppreciateFoot();

    function updateAppreciateFoot() {
      const foot = document.getElementById("appreciateFoot");
      if (!foot) return;
      const opened = grid.querySelectorAll(".flip-card.is-flipped").length;
      foot.hidden = opened < cards.length;
    }
  }

  /* --------------------------------------------------------- remember ----- */
  function renderRemember() {
    const row = document.getElementById("envelopeRow");
    const extrasWrap = document.getElementById("deskExtras");
    if (!row) return;

    const envelopes = (C.remember && C.remember.envelopes) || [];
    const opened = MemoryStore.get("opened", []);

    row.innerHTML = "";

    envelopes.forEach(function (env, i) {
      const item = el("article", "envelope");
      item.style.setProperty("--i", i);
      if (opened.indexOf(i) !== -1) item.classList.add("is-open");

      const btn = el("button", "envelope-btn");
      btn.type = "button";
      btn.setAttribute("aria-expanded", opened.indexOf(i) !== -1 ? "true" : "false");
      btn.setAttribute("aria-label", "open envelope: " + (env.label || "a note"));

      const body = el("span", "env-body");
      body.style.setProperty("--rot", ((i % 2 === 0 ? -1 : 1) * (0.8 + i * 0.4)) + "deg");

      const flap = el("span", "env-flap");
      const stamp = el("span", "env-stamp");
      stamp.textContent = env.stamp || "☁️";
      const label = el("span", "env-label");
      label.textContent = env.label || "";
      const tap = el("span", "env-tap");
      tap.textContent = (opened.indexOf(i) !== -1 ? "close" : (ui.openEnvelope || "open")) + " ↓";

      body.appendChild(flap);
      body.appendChild(stamp);
      body.appendChild(label);
      body.appendChild(tap);
      btn.appendChild(body);
      item.appendChild(btn);

      const note = el("div", "env-note");
      const inner = el("div", "env-note-inner");
      const p = el("p", "env-note-text");
      p.textContent = env.note || "";
      inner.appendChild(p);

      if (env.photo) {
        const fig = el("figure", "env-note-photo");
        const slot = el("div", "photo-slot");
        fillPhotoSlot(slot, env.photo, { alt: env.photoCaption || "", label: MemoryMedia.fileName(env.photo), lazy: false });
        fig.appendChild(slot);
        const cap = el("figcaption");
        cap.textContent = env.photoCaption || "";
        fig.appendChild(cap);
        inner.appendChild(fig);
      }

      note.appendChild(inner);
      item.appendChild(note);

      btn.addEventListener("click", function () {
        const willOpen = !item.classList.contains("is-open");
        item.classList.toggle("is-open", willOpen);
        btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
        tap.textContent = (willOpen ? "close" : (ui.openEnvelope || "open")) + " ↓";

        const list = MemoryStore.get("opened", []);
        const at = list.indexOf(i);
        if (willOpen && at === -1) list.push(i);
        if (!willOpen && at !== -1) list.splice(at, 1);
        MemoryStore.update("opened", list);
      });

      row.appendChild(item);
    });

    if (extrasWrap) {
      extrasWrap.innerHTML = "";
      const extras = (C.remember && C.remember.extras) || [];
      const extrasOpen = MemoryStore.get("extras", []);

      extras.forEach(function (extra, i) {
        const btn = el("button", "extra");
        btn.type = "button";
        btn.style.setProperty("--i", i);
        btn.setAttribute("aria-expanded", "false");
        btn.innerHTML =
          '<img src="' + (photoIcons[extra.icon] || photoIcons.flower) + '" alt="" aria-hidden="true">' +
          '<span class="extra-hint">poke me ✿</span>' +
          '<span class="extra-text">' + escapeXml(extra.text || "") + "</span>";

        btn.addEventListener("click", function () {
          btn.classList.toggle("is-open");
          btn.classList.add("is-wiggling");
          window.setTimeout(function () { btn.classList.remove("is-wiggling"); }, 650);

          const list = MemoryStore.get("extras", []);
          const at = list.indexOf(i);
          const isOpen = btn.classList.contains("is-open");
          btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
          if (isOpen && at === -1) list.push(i);
          if (!isOpen && at !== -1) list.splice(at, 1);
          MemoryStore.update("extras", list);
        });

        if (extrasOpen.indexOf(i) !== -1) {
          btn.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
        }

        extrasWrap.appendChild(btn);
      });
    }
  }

  /* ----------------------------------------------------------- letter ----- */
  const letter = {
    typing: false,
    done: false,
    timer: null,
    index: 0,
    charIndex: 0,
    paragraphs: [],
    container: null,
    current: null,

    init: function () {
      this.container = document.getElementById("letterBody");
      this.sealed = document.getElementById("sealedEnvelope");
      this.openWrap = document.getElementById("letterOpen");
      this.skipBtn = document.getElementById("skipTyping");
      this.replayBtn = document.getElementById("replayTyping");
      this.sign = document.getElementById("letterSign");
      if (!this.sealed || !this.openWrap) return;

      const self = this;

      this.sealed.addEventListener("click", function () {
        self.sealed.classList.add("is-opening");
        window.setTimeout(function () {
          self.reveal(true);
        }, 520);
      });

      this.skipBtn.addEventListener("click", function () {
        self.finishAll();
      });

      this.replayBtn.addEventListener("click", function () {
        self.restart();
      });
    },

    reveal: function (animate) {
      this.sealed.hidden = true;
      this.openWrap.hidden = false;
      MemoryStore.update("letterOpen", true);

      const alreadyRead = MemoryStore.get("letterDone", false);
      if (!animate || alreadyRead) {
        this.finishAll();
      } else {
        this.start();
      }
      window.setTimeout(function () {
        const sheet = document.querySelector(".letter-sheet");
        if (sheet) sheet.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 120);
    },

    /* if returning to the section, show what's already there */
    syncOnEnter: function () {
      if (!this.sealed) return;
      if (MemoryStore.get("letterOpen", false)) {
        this.sealed.hidden = true;
        this.openWrap.hidden = false;
        if (MemoryStore.get("letterDone", false)) {
          this.finishAll(true);
        } else {
          this.start();
        }
      } else {
        this.sealed.hidden = false;
        this.openWrap.hidden = true;
        this.sealed.classList.remove("is-opening");
      }
    },

    start: function () {
      this.stop();
      this.typing = true;
      this.done = false;
      this.paragraphs = (C.letter.paragraphs || []).slice();
      this.index = 0;
      this.charIndex = 0;
      this.container.innerHTML = "";
      this.sign.classList.remove("is-visible");
      this.skipBtn.hidden = false;
      this.replayBtn.hidden = true;

      this.current = document.createElement("p");
      this.container.appendChild(this.current);
      this.caret = el("span", "caret");
      this.current.appendChild(this.caret);

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        this.finishAll();
        return;
      }

      this.tick();
    },

    tick: function () {
      if (!this.typing) return;
      const self = this;
      const text = this.paragraphs[this.index] || "";

      if (this.charIndex < text.length) {
        this.caret.remove();
        this.current.textContent = text.slice(0, this.charIndex + 1);
        this.current.appendChild(this.caret);
        this.charIndex += 1;
        const ch = text[this.charIndex - 1];
        const pause = /[.!?]/.test(ch) ? 260 : (/[,—]/.test(ch) ? 120 : 15);
        this.timer = window.setTimeout(function () { self.tick(); }, pause);
        return;
      }

      this.index += 1;
      this.charIndex = 0;

      if (this.index < this.paragraphs.length) {
        this.current.classList.remove("is-current");
        this.current = document.createElement("p");
        const caret = el("span", "caret");
        this.current.appendChild(caret);
        this.caret = caret;
        this.container.appendChild(this.current);
        this.timer = window.setTimeout(function () { self.tick(); }, 260);
      } else {
        this.typing = false;
        if (this.caret) this.caret.remove();
        this.finishAll();
      }
    },

    finishAll: function (silent) {
      this.stop();
      this.typing = false;
      this.done = true;
      this.container.innerHTML = "";
      (C.letter.paragraphs || []).forEach(function (text) {
        const p = document.createElement("p");
        p.textContent = text;
        this.container.appendChild(p);
      }, this);
      this.sign.classList.add("is-visible");
      this.skipBtn.hidden = true;
      this.replayBtn.hidden = false;
      MemoryStore.update("letterDone", true);
      if (!silent) MemoryStore.update("letterOpen", true);
    },

    restart: function () {
      MemoryStore.update("letterDone", false);
      this.start();
    },

    stop: function () {
      this.typing = false;
      if (this.timer) {
        window.clearTimeout(this.timer);
        this.timer = null;
      }
    },

    stopTyping: function () {
      /* leaving the section mid-type: keep what was written so far, then
         quietly complete it so nothing is left half-finished next time */
      if (this.typing) this.finishAll(true);
    }
  };

  /* ---------------------------------------------------------- finale ------ */
  function renderFinale() {
    const field = document.getElementById("sparkField");
    if (!field) return;
    field.innerHTML = "";

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    for (let i = 0; i < 12; i++) {
      const spark = el("span", "spark");
      spark.style.left = (8 + Math.random() * 84) + "%";
      spark.style.top = (30 + Math.random() * 60) + "%";
      spark.style.animation = "sparkOut " + (5 + Math.random() * 4).toFixed(1) + "s ease-in-out " + (Math.random() * 5).toFixed(1) + "s infinite";
      spark.style.opacity = "0";
      field.appendChild(spark);
    }
  }

  /* ------------------------------------------------------ tiny joys ------ */
  const stickerLines = [
    "boop. 🌸",
    "you found a secret sticker. nothing happens. enjoy ✨",
    "that tickled a bit 😄",
    "sticker says hi 👋",
    "okay you can stop poking me now 😂",
    "this flower blooms for applause 🌷"
  ];

  function initTinyJoys() {
    document.addEventListener("click", function (e) {
      const target = e.target.closest(
        ".deco, .note-sticker, .note-doodle, .cover-floral, .cover-sticker, .arch-sticker, .arch-flower, .finale-deco, .appreciate-foot img, .scene-sticker, .sticker-row img"
      );
      if (!target) return;
      target.classList.remove("is-wiggling");
      void target.offsetWidth;
      target.classList.add("is-wiggling");
      window.setTimeout(function () { target.classList.remove("is-wiggling"); }, 700);

      if (Math.random() < 0.55) {
        showToast(stickerLines[Math.floor(Math.random() * stickerLines.length)]);
      }
    });
  }

  /* ----------------------------------------------------------- public ----- */
  function renderAll() {
    lightbox.init();
    renderIntro();
    renderScrapbook();
    renderMotion();
    renderAppreciate();
    renderRemember();
    letter.init();
    renderFinale();
    initTinyJoys();
  }

  return {
    renderAll: renderAll,
    lightbox: lightbox,
    showToast: showToast,
    letter: letter,
    isLightboxOpen: function () { return lightbox.open; },
    onSectionEnter: function (index) {
      if (index === 6) letter.syncOnEnter();
      if (index !== 6) letter.stopTyping();
      if (index !== 3) MemoryMedia.pauseAllVideos();
    }
  };
})();
