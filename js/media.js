/* ============================================================================
   MEDIA.JS — photos, videos and the little background melody
   ----------------------------------------------------------------------------
   • fillPhotoSlot() never leaves a broken image: if a file is missing it draws
     a soft illustrated placeholder that tells you which filename to add.
   • createVideoPanel() builds a real player with play/pause, seek, mute and
     fullscreen. Nothing autoplays.
   • Ambient() makes gentle music without an audio file (Web Audio). If you set
     a real file in CONTENT.music.file, that plays instead.
   ========================================================================== */

const MemoryMedia = (function () {
  "use strict";

  const ui = (window.CONTENT && CONTENT.ui) || {};

  /* ------------------------------------------------------------- helpers -- */
  function el(tag, className, html) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (html != null) node.innerHTML = html;
    return node;
  }

  function fileName(path) {
    if (!path) return "";
    const parts = String(path).split("/");
    return parts[parts.length - 1];
  }

  const PHOTO_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="2.6" y="5.4" width="18.8" height="13.2" rx="2.6"/><circle cx="12" cy="12" r="3.4"/>' +
    '<path d="M17.6 8.7h.01"/></svg>';

  const FILM_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="2.6" y="4.4" width="18.8" height="15.2" rx="2.4"/><path d="M7 4.4v15.2M17 4.4v15.2M2.6 9.4h4.4M2.6 14.6h4.4M17 9.4h4.4M17 14.6h4.4"/></svg>';

  let missingId = 0;

  /* ------------------------------------------------ placeholder drawings -- */
  function photoPlaceholder(label) {
    const text = label || "your photo";
    const id = "p" + (++missingId);
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="photo placeholder">' +
        '<defs>' +
          '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="#e7f0f9"/><stop offset=".55" stop-color="#efe9f8"/><stop offset="1" stop-color="#fbe8ee"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<rect width="400" height="300" fill="url(#' + id + ')"/>' +
        '<text x="200" y="112" text-anchor="middle" font-family="Georgia,serif" font-size="13" fill="#a99fb2">a photo goes here ☁</text>' +
        '<g fill="none" stroke="#b7aac0" stroke-width="2.4" stroke-linejoin="round">' +
          '<rect x="146" y="132" width="108" height="76" rx="9" stroke-dasharray="7 6"/>' +
          '<circle cx="200" cy="168" r="17"/>' +
          '<path d="M186 132l7-11h14l7 11"/>' +
        '</g>' +
        '<text x="200" y="240" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#8f8499">' + escapeXml(text) + '</text>' +
      '</svg>';
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------------------------------------------------------- photo slots -- */
  /**
   * Fill a .photo-slot element with an image, or a graceful placeholder.
   * @param {HTMLElement} slot
   * @param {string} src
   * @param {{label?:string, alt?:string, lazy?:boolean, onOpen?:Function}} opts
   */
  function fillPhotoSlot(slot, src, opts) {
    if (!slot) return;
    const options = opts || {};
    const label = options.label || fileName(src) || "your photo";

    slot.innerHTML = "";
    slot.classList.remove("is-missing");
    slot.removeAttribute("data-missing");

    if (!src) {
      showMissing(slot, "add a photo here", "");
      return;
    }

    const img = new Image();
    img.alt = options.alt || "";
    img.decoding = "async";
    if (options.lazy !== false) img.loading = "lazy";
    img.src = src;

    img.addEventListener("error", function () {
      showMissing(slot, label, fileName(src));
    });

    img.addEventListener("load", function () {
      slot.classList.remove("is-loading");
    });

    slot.classList.add("is-loading");
    slot.appendChild(img);
  }

  function showMissing(slot, label, file) {
    slot.classList.add("is-missing");
    slot.dataset.missing = "1";
    /* the failed <img> would otherwise sit behind the placeholder */
    slot.querySelectorAll("img").forEach(function (img) { img.remove(); });
    const missing = el("div", "photo-missing");
    missing.innerHTML =
      PHOTO_ICON +
      "<span>" + escapeXml(label) + "</span>" +
      "<small>" + (file ? "drop it in assets/photos" : "replace the file") + "</small>";
    slot.appendChild(missing);
  }

  function photoIsMissing(slot) {
    return !slot || slot.dataset.missing === "1";
  }

  /* --------------------------------------------------------- video player -- */
  const ICONS = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6l11-6.8z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="7" y="5" width="3.6" height="14" rx="1.2"/><rect x="13.4" y="5" width="3.6" height="14" rx="1.2"/></svg>',
    volume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.4L12 5.6v12.8L7.4 14.5H4z"/><path d="M16 9a4.2 4.2 0 010 6"/><path d="M18.6 6.4a8 8 0 010 11.2"/></svg>',
    muted: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.4L12 5.6v12.8L7.4 14.5H4z"/><path d="M16.4 9.6l4.4 4.8M20.8 9.6l-4.4 4.8"/></svg>',
    full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4.6h4.4M20 9V4.6h-4.4M4 15v4.4h4.4M20 15v4.4h-4.4"/></svg>',
    exitFull: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>'
  };

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  /**
   * Build the featured video panel.
   * @param {object} item  a video object from CONTENT.videos
   * @returns {HTMLElement}
   */
  function createVideoPanel(item) {
    const frame = el("div", "film-frame");
    const title = item.title || "a video";
    const posterSrc = item.poster || "";

    frame.innerHTML =
      '<div class="player">' +
        '<div class="player-screen">' +
          '<video class="player-video" playsinline preload="metadata" aria-label="' + escapeXml(title) + '"></video>' +
          '<button class="player-poster" type="button" aria-label="Play video: ' + escapeXml(title) + '">' +
            '<span class="poster-content">' +
              '<span class="play-ring">' + ICONS.play + '</span>' +
              '<span class="poster-label">press play 🎬</span>' +
            '</span>' +
          '</button>' +
          '<div class="player-error" hidden>' +
            FILM_ICON +
            '<p>' + escapeXml(ui.videoUnavailable || "Drop the video file in assets/videos/ and it will play here.") + '</p>' +
            '<p><code>' + escapeXml(fileName(item.src) || "video.mp4") + '</code></p>' +
          '</div>' +
          '<div class="player-controls">' +
            '<button class="ctrl" type="button" data-act="play" aria-label="play">' + ICONS.play + '</button>' +
            '<span class="player-time" data-time>0:00 / 0:00</span>' +
            '<input class="seek" type="range" min="0" max="1000" value="0" step="1" aria-label="seek video">' +
            '<button class="ctrl" type="button" data-act="mute" aria-label="mute">' + ICONS.volume + '</button>' +
            '<button class="ctrl" type="button" data-act="full" aria-label="fullscreen">' + ICONS.full + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="player-meta">' +
        '<p class="meta-title">' + escapeXml(title) + '</p>' +
        '<p class="meta-caption">' + escapeXml(item.caption || "") + '</p>' +
        (item.date ? '<span class="meta-date">' + escapeXml(item.date) + '</span>' : "") +
      '</div>';

    const video = frame.querySelector("video");
    const posterBtn = frame.querySelector(".player-poster");
    const errorBox = frame.querySelector(".player-error");
    const controls = frame.querySelector(".player-controls");
    const playBtn = frame.querySelector('[data-act="play"]');
    const muteBtn = frame.querySelector('[data-act="mute"]');
    const fullBtn = frame.querySelector('[data-act="full"]');
    const seek = frame.querySelector(".seek");
    const timeLabel = frame.querySelector("[data-time]");
    const screen = frame.querySelector(".player-screen");
    const player = frame.querySelector(".player");

    video.src = item.src || "";
    video.loop = true;

    /* poster art: use the real thumbnail when it loads, otherwise draw one */
    if (posterSrc) {
      const probe = new Image();
      probe.alt = "";
      probe.onload = function () {
        const img = new Image();
        img.src = posterSrc;
        img.alt = "";
        posterBtn.insertBefore(img, posterBtn.firstChild);
        video.poster = posterSrc;
      };
      probe.onerror = function () { drawPosterArt(); };
      probe.src = posterSrc;
    } else {
      drawPosterArt();
    }

    function drawPosterArt() {
      const art = el("div", "poster-art");
      art.innerHTML =
        '<img src="assets/illustrations/film-reel.svg" alt="" aria-hidden="true">' +
        "<span>" + escapeXml(fileName(item.src) || "your video") + "</span>";
      posterBtn.insertBefore(art, posterBtn.firstChild);
    }

    function showError() {
      posterBtn.classList.add("is-hidden");
      errorBox.hidden = false;
      player.classList.remove("is-playing");
      playBtn.innerHTML = ICONS.play;
      playBtn.setAttribute("aria-label", "play");
    }

    /* A missing file shouldn't make the first impression ugly: keep the
       illustrated poster, and explain what to do when someone presses play. */
    let hasError = false;
    video.addEventListener("error", function () { hasError = true; });
    if (!item.src) hasError = true;

    function togglePlay() {
      if (hasError || errorBox.hidden === false) {
        showError();
        return;
      }
      if (video.paused) {
        const playing = video.play();
        if (playing && typeof playing.catch === "function") {
          playing.catch(function () { showError(); });
        }
      } else {
        video.pause();
      }
    }

    posterBtn.addEventListener("click", function () {
      posterBtn.classList.add("is-hidden");
      togglePlay();
    });

    playBtn.addEventListener("click", togglePlay);

    video.addEventListener("play", function () {
      player.classList.add("is-playing");
      posterBtn.classList.add("is-hidden");
      playBtn.innerHTML = ICONS.pause;
      playBtn.setAttribute("aria-label", "pause");
      document.dispatchEvent(new CustomEvent("memory:videoplay", { detail: video }));
    });

    video.addEventListener("pause", function () {
      player.classList.remove("is-playing");
      playBtn.innerHTML = ICONS.play;
      playBtn.setAttribute("aria-label", "play");
    });

    video.addEventListener("loadedmetadata", function () {
      updateTime();
    });

    video.addEventListener("timeupdate", updateTime);

    function updateTime() {
      const dur = video.duration;
      const cur = video.currentTime;
      const pct = dur ? (cur / dur) * 100 : 0;
      seek.style.setProperty("--p", pct + "%");
      seek.value = String(Math.round(pct * 10));
      timeLabel.textContent = formatTime(cur) + " / " + formatTime(dur);
      if (typeof seek.setAttribute === "function") {
        seek.setAttribute("aria-valuetext", formatTime(cur) + " of " + formatTime(dur));
      }
    }

    seek.addEventListener("input", function () {
      if (!video.duration) return;
      video.currentTime = (Number(seek.value) / 1000) * video.duration;
    });

    muteBtn.addEventListener("click", function () {
      video.muted = !video.muted;
      muteBtn.innerHTML = video.muted ? ICONS.muted : ICONS.volume;
      muteBtn.setAttribute("aria-label", video.muted ? "unmute" : "mute");
    });

    fullBtn.addEventListener("click", function () {
      const fsElement = document.fullscreenElement || document.webkitFullscreenElement;
      if (fsElement) {
        if (document.exitFullscreen) document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        return;
      }
      if (screen.requestFullscreen) {
        screen.requestFullscreen().catch(function () {});
      } else if (screen.webkitRequestFullscreen) {
        screen.webkitRequestFullscreen();
      } else if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    });

    document.addEventListener("fullscreenchange", function () {
      const isFull = document.fullscreenElement === screen;
      fullBtn.innerHTML = isFull ? ICONS.exitFull : ICONS.full;
      fullBtn.setAttribute("aria-label", isFull ? "exit fullscreen" : "fullscreen");
    });

    /* keep the controls visible while paused or focused */
    controls.addEventListener("click", function (e) { e.stopPropagation(); });

    return frame;
  }

  /** Stop every video that is currently playing (used when leaving a section). */
  function pauseAllVideos() {
    document.querySelectorAll("video").forEach(function (v) {
      if (!v.paused) v.pause();
    });
  }

  /* ------------------------------------------------------ ambient melody -- */
  const Ambient = {
    enabled: false,
    ctx: null,
    master: null,
    timer: null,
    step: 0,
    audioEl: null,
    fileBroken: false,

    init: function () {
      this.volume = (CONTENT.music && CONTENT.music.volume) || 0.2;
      this.file = (CONTENT.music && CONTENT.music.file) || "";
    },

    _ensureContext: function () {
      if (this.ctx) return this.ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);
      return this.ctx;
    },

    _playFile: function () {
      if (!this.file || this.fileBroken) return false;
      if (!this.audioEl) {
        this.audioEl = new Audio();
        this.audioEl.loop = true;
        this.audioEl.volume = this.volume;
        this.audioEl.src = this.file;
      }
      const promise = this.audioEl.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(function () {});
      }
      return true;
    },

    _scheduleNotes: function () {
      const ctx = this.ctx;
      if (!ctx) return;
      const now = ctx.currentTime;
      const beat = 0.72;
      /* C major pentatonic, spread over three octaves — soft and loop-friendly */
      const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
      const pattern = [0, 2, 4, 3, 6, 4, 2, 5, 7, 5, 3, 1];
      const note = scale[pattern[this.step % pattern.length]];

      this._pluck(note, now + 0.06);
      if (this.step % 6 === 0) this._pad(note / 4, now + 0.06);
      if (this.step % 4 === 2) this._pluck(note * 2, now + 0.22, 0.35);

      this.step += 1;
      this._timer_target = beat;
    },

    _pluck: function (freq, when, quiet) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = "triangle";
      osc.frequency.value = freq;
      filter.type = "lowpass";
      filter.frequency.value = 2100;
      filter.Q.value = 0.4;

      const peak = (quiet || 0.16) * 0.5;
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(peak, when + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + 3.1);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      osc.start(when);
      osc.stop(when + 3.2);
    },

    _pad: function (freq, when) {
      const ctx = this.ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(0.05, when + 1.4);
      gain.gain.linearRampToValueAtTime(0.0001, when + 5.2);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(when);
      osc.stop(when + 5.4);
    },

    _startLoop: function () {
      const self = this;
      this.step = 0;
      this._scheduleNotes();
      this.timer = window.setInterval(function () {
        self._scheduleNotes();
      }, 720);
      if (this.master) {
        const t = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(t);
        this.master.gain.setValueAtTime(0.0001, t);
        this.master.gain.linearRampToValueAtTime(this.volume, t + 1.6);
      }
    },

    start: function () {
      if (this.enabled) return;
      this.enabled = true;

      if (this._playFile()) return;

      const ctx = this._ensureContext();
      if (!ctx) {
        this.enabled = false;
        return;
      }
      if (ctx.state === "suspended") ctx.resume();
      this._startLoop();
    },

    stop: function () {
      this.enabled = false;
      if (this.audioEl && !this.audioEl.paused) this.audioEl.pause();
      if (this.timer) {
        window.clearInterval(this.timer);
        this.timer = null;
      }
      if (this.ctx && this.master) {
        const t = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(t);
        this.master.gain.setValueAtTime(this.master.gain.value, t);
        this.master.gain.linearRampToValueAtTime(0.0001, t + 0.4);
      }
    },

    toggle: function () {
      if (this.enabled) {
        this.stop();
      } else {
        this.start();
      }
      return this.enabled;
    }
  };

  Ambient.init();
  if (Ambient.file) {
    /* probe the file quietly so a broken path silently falls back to notes */
    const probe = new Audio();
    probe.addEventListener("error", function () { Ambient.fileBroken = true; });
    probe.src = Ambient.file;
  }

  /* pause everything when the tab goes away */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      pauseAllVideos();
    }
  });

  return {
    el: el,
    fileName: fileName,
    escapeXml: escapeXml,
    photoPlaceholder: photoPlaceholder,
    fillPhotoSlot: fillPhotoSlot,
    photoIsMissing: photoIsMissing,
    showMissing: showMissing,
    createVideoPanel: createVideoPanel,
    pauseAllVideos: pauseAllVideos,
    Ambient: Ambient,
    icons: ICONS
  };
})();
