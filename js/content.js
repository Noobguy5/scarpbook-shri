/* ============================================================================
   CONTENT.JS  —  THE ONLY FILE YOU NEED TO EDIT
   ----------------------------------------------------------------------------
   Everything personal lives here: names, captions, dates, photo paths, video
   paths, appreciation notes, the letter, the final message.

   HOW TO EDIT
   • Text goes inside "double quotes". Keep the commas at the end of each line.
   • Emojis are welcome. Just paste them in.
   • Photo paths point to the assets/photos folder.
   • Video paths point to the assets/videos folder.
   • Anything in [square brackets] is a placeholder — replace it with the real
     thing (or delete the brackets and leave it blank if you don't need it).

   After saving, just refresh the page. No build step, nothing to install.
   ========================================================================== */

const CONTENT = {

  /* ------------------------------------------------------------------ META */
  meta: {
    // Used in the page <title>, the browser tab basically.
    pageTitle: "A Little World Made for You",
    // Change these two and every Piyush / Shriti placeholder in the
    // site fills itself in. Nice trick: type the names once, done.
    recipientName: "Shriti",
    yourName: "Piyu"
  },

  /* --------------------------------------------------------------- 00 COVER */
  cover: {
    kicker: "handmade, slightly chaotic, 100% for you",
    titleLine1: "A Little World",
    titleScript: "made for you",
    lede: "Okayyy, so I made a little something for you! 👀 It's not a big fancy thing — just a tiny corner of the internet with photos, random clips and a few notes I wanted to keep somewhere.",
    cta: "Open the Journal ✨",
    foot: "no password, no catch. just click around 🫶",
    // The big photo on the cover. Replace the file, keep the same name, done.
    photo: "assets/photos/photo1.jpg",
    photoCaption: "your favourite pic goes here 🙂",
    // Small line shown only for people who've visited before.
    resume: "or jump back to where you stopped →"
  },

  /* --------------------------------------------------------------- 01 INTRO */
  intro: {
    eyebrow: "01 · a little intro",
    heading: "wait, what even is this place? 👀",
    paragraphs: [
      "Okay, quick explanation: this is basically a scrapbook. A digital one, because paper didn't feel big enough. 📚",
      "I put together photos, a couple of videos and a bunch of little notes. Some of it is funny, some of it is just random stuff I didn't want to forget.",
      "You can click almost everything. If it looks like it might do something — it probably does. Try it. That's kind of the whole point hehe.",
      "No rush, no order. Wander around, come back later, whatever feels right. 🌷"
    ],
    signoff: "— assembled with too much free time and too many stickers",
    photos: [
      { src: "assets/photos/photo2.jpg", caption: "still one of my favourites 😄" },
      { src: "assets/photos/photo3.jpg", caption: "the blurry one nobody deleted" }
    ],
    notes: [
      "P.S. nothing here autoplays. I'm not a monster. 🎧",
      "P.P.S. your name is in a few places. find them all 😌"
    ]
  },

  /* ------------------------------------------------------- 02 THE COLLECTION */
  collection: {
    eyebrow: "02 · the photo pile",
    heading: "remember these? 📸",
    sub: "Every photo here is a real one (or will be, once you swap the files 😄). Click any of them to see it bigger. Use the little filters to sort the chaos."
  },

  /* -------------------------------------------------- 03 MOMENTS IN MOTION */
  motion: {
    eyebrow: "03 · moving pictures",
    heading: "moments in motion 🎥",
    sub: "A few clips that deserved more than a photo. Pick one from the film strip — the big screen up top will switch to it."
  },

  /* ------------------------------------------------------- 02 THE COLLECTION (data below) */
  // frame: "polaroid" | "taped" | "pinned" | "film"
  // size:  "wide" | "tall" | "big" | "small" | "normal"
  // category: "favourite" | "random" | "funny"
  photos: [
    {
      src: "assets/photos/photo1.jpg",
      caption: "okay this one goes first, obviously ✨",
      date: "[ month, year ]",
      category: "favourite",
      frame: "polaroid",
      size: "big",
      rotate: -2.5
    },
    {
      src: "assets/photos/photo2.jpg",
      caption: "we took 30 of these and kept this one 🙃",
      date: "[ month, year ]",
      category: "funny",
      frame: "taped",
      size: "tall",
      rotate: 1.8
    },
    {
      src: "assets/photos/photo3.jpg",
      caption: "zero context, all good vibes",
      date: "[ month, year ]",
      category: "random",
      frame: "pinned",
      size: "normal",
      rotate: -3.4
    },
    {
      src: "assets/photos/photo4.jpg",
      caption: "you, mid-sentence. classic. 😭",
      date: "[ month, year ]",
      category: "funny",
      frame: "polaroid",
      size: "normal",
      rotate: 2.6
    },
    {
      src: "assets/photos/photo5.jpg",
      caption: "honestly the light here did all the work",
      date: "[ month, year ]",
      category: "favourite",
      frame: "film",
      size: "wide",
      rotate: -1.2
    },
    {
      src: "assets/photos/photo6.jpg",
      caption: "we ate, then ordered more. correct decision.",
      date: "[ month, year ]",
      category: "random",
      frame: "taped",
      size: "normal",
      rotate: 3.1
    },
    {
      src: "assets/photos/photo7.jpg",
      caption: "this is the one I show people when I talk about you 🫶",
      date: "[ month, year ]",
      category: "favourite",
      frame: "polaroid",
      size: "tall",
      rotate: -2
    },
    {
      src: "assets/photos/photo8.jpg",
      caption: "no idea what was happening here lol",
      date: "[ month, year ]",
      category: "funny",
      frame: "pinned",
      size: "normal",
      rotate: 1.4
    },
    {
      src: "assets/photos/photo9.jpg",
      caption: "and this one's just… nice. 🙂",
      date: "[ month, year ]",
      category: "random",
      frame: "polaroid",
      size: "wide",
      rotate: -3
    }
  ],

  // Put the real files in assets/videos/ and keep the names below.
  // poster = the thumbnail image. Leave it empty ("") and a nice placeholder is
  // drawn instead, so nothing ever looks broken.
  videos: [
    {
      src: "assets/videos/video1.mp4",
      poster: "assets/videos/video1.jpg",
      title: "the main event 🎬",
      caption: "PLEASE watch this one again. It's too good 😭",
      date: "[ month, year ]",
      featured: true
    },
    {
      src: "assets/videos/video2.mp4",
      poster: "assets/videos/video2.jpg",
      title: "chaos, briefly",
      caption: "I forgot this existed until I found it again 😂",
      date: "[ month, year ]",
      featured: false
    },
    {
      src: "assets/videos/video3.mp4",
      poster: "assets/videos/video3.jpg",
      title: "a very normal day",
      caption: "nothing happens. it's perfect.",
      date: "[ month, year ]",
      featured: false
    }
  ],

  /* ------------------------------------------------------ 04 APPRECIATION */
  // icon: "flower" | "star" | "sun" | "cloud" | "smiley" | "sparkle"
  // tone: "blue" | "lavender" | "blush" | "cream"
  appreciate: {
    eyebrow: "04 · things I actually mean",
    heading: "things I appreciate about you 🌷",
    sub: "tap a card. they all have something hiding inside. no peeking shortcuts 😌",
    cards: [
      {
        front: "your laugh",
        tag: "warning: contagious",
        message: "You laugh at your own jokes before you even finish them. Honestly? Great energy. Please never change. 😄",
        icon: "smiley",
        tone: "blush"
      },
      {
        front: "you just show up",
        tag: "the good kind of reliable",
        message: "You're the friend who says \"okay, where\" instead of \"what happened\". That's a whole personality trait, and it means more than you think. 🫶",
        icon: "sun",
        tone: "cream"
      },
      {
        front: "the random facts",
        tag: "ask me anything",
        message: "Somehow you know something about everything. Weirdly useful. Slightly scary. Never stop. 😂",
        icon: "star",
        tone: "lavender"
      },
      {
        front: "your honesty",
        tag: "brutal but useful",
        message: "You tell me when an idea is bad. Then you help me do it anyway. That's a very specific skill and I respect it a lot. 🙃",
        icon: "sparkle",
        tone: "blue"
      },
      {
        front: "the playlists",
        tag: "curated by you",
        message: "Half the songs I like exist because you sent them at 1am with zero explanation. Best kind of recommendation. 🎧",
        icon: "cloud",
        tone: "blue"
      },
      {
        front: "you remember small stuff",
        tag: "details person",
        message: "You remember the tiny things people mention once. It makes people feel seen. You probably don't even notice you do it. 🌷",
        icon: "flower",
        tone: "blush"
      },
      {
        front: "easy to be around",
        tag: "rare, actually",
        message: "No performing, no pretending. Just easy. That's rarer than people give it credit for. 🌙",
        icon: "cloud",
        tone: "lavender"
      },
      {
        front: "you send memes at 2am",
        tag: "unhinged, appreciated",
        message: "I wake up to seven of them and every single one makes my morning better. Don't stop. Seriously. 😭",
        icon: "star",
        tone: "cream"
      }
    ]
  },

  /* ------------------------------------------------- 05 LITTLE THINGS I REMEMBER */
  // Notes hidden inside envelopes. Keep them short — they print small.
  remember: {
    eyebrow: "05 · the small stuff",
    heading: "little things I still think about 🤭",
    sub: "open the envelopes. some of them have more than one thing inside.",
    envelopes: [
      {
        label: "open when you need a laugh",
        stamp: "🫶",
        note: "You're the reason I still say [the phrase]. It's been ages and I physically cannot stop. 😭",
        photo: "assets/photos/photo10.jpg",
        photoCaption: "evidence."
      },
      {
        label: "this one is very silly",
        stamp: "😂",
        note: "Remember [the ridiculous thing]? I think about it at least once a week. Completely unprompted.",
        photo: "",
        photoCaption: ""
      },
      {
        label: "a small confession",
        stamp: "🤫",
        note: "I kept [the thing you gave me]. It's just sitting there and it makes me smile every time I see it.",
        photo: "",
        photoCaption: ""
      },
      {
        label: "do you remember this?",
        stamp: "💭",
        note: "Okay if you don't remember [this specific moment] I'm going to be a little offended. Think hard. 😂",
        photo: "assets/photos/photo11.jpg",
        photoCaption: "you definitely remember now."
      }
    ],
    // Little extra surprises hidden around the section.
    extras: [
      { icon: "flower", text: "this flower blooms when you poke it. that's it. that's the feature. 🌸" },
      { icon: "sparkle", text: "tiny secret: you're one of the good ones. okay bye ✨" },
      { icon: "cloud", text: "fun fact: this cloud does absolutely nothing. click it again, see. ☁️" }
    ]
  },

  /* ------------------------------------------------------------- 06 LETTER */
  letter: {
    eyebrow: "06 · an actual letter",
    heading: "a message for you 💌",
    envelopeLabel: "click to open",
    to: "hey [Their Name],",
    paragraphs: [
      "Okay, a letter. With the paper and everything. Very serious. Let's do it. 📝",
      "I'm not great at saying this kind of thing out loud, so here it is in text, where I can edit it until it sounds right: I'm really glad you're in my life. Not in a dramatic way. Just quietly glad. You make normal days better, and that's honestly a big deal.",
      "Thanks for the memes, the late replies, the honest opinions, and for sticking around even when I disappear for a week and come back with forty voice notes. 🫶",
      "Anyway. That's it. That's the letter. Go drink some water and text me back. 😄"
    ],
    signoff: "— Piyu",
    dateLine: "written on a random evening, in one sitting",
    photo: "assets/photos/photo12.jpg",
    photoCaption: "us, apparently unable to take a normal photo 📸",
    skip: "skip the typing →",
    replay: "read it again ↺"
  },

  /* -------------------------------------------------------------- 07 FINALE */
  finale: {
    eyebrow: "07 · the end (kind of)",
    heading: "and that's the end of this little adventure ✨",
    message: "Thanks for clicking through my very handmade, slightly over-decorated corner of the internet. I hope it made you smile at least once. 🫶",
    ps: "Also: you can come back whenever. Everything you've opened stays open. 🙂",
    signature: "Piyu",
    photo: "assets/photos/photo13.jpg",
    photoCaption: "one more, because I couldn't not include it",
    replay: "revisit the journal 🔁",
    replayHint: "nothing gets reset. promise."
  },

  /* --------------------------------------------------- FLOATING STICKERS */
  // Cute things drifting behind everything. Add or remove as many as you like:
  //   src      – a file in assets/stickers/emoji/ (or any of your own)
  //   size     – width in pixels
  //   left/top – position in % of the screen
  //   duration – seconds for one slow drift loop
  //   delay    – negative values start mid-animation (looks more natural)
  //   rotate   – its base tilt in degrees
  //   drift    – "a" | "b" | "c" (three different float paths)
  floaties: {
    items: [
      /* kept lean on purpose: 8 behind + 4 in front. Every extra sticker is
         another animated layer on low-end machines — add more only if you
         really want them. */
      { src: "assets/stickers/emoji/teddy-bear.svg",      size: 56, left: 3,  top: 70, duration: 19, delay: 0,   rotate: -8, drift: "a" },
      { src: "assets/stickers/emoji/cat-face.svg",        size: 46, left: 91, top: 16, duration: 22, delay: -3,  rotate: 8,  drift: "b" },
      { src: "assets/stickers/emoji/sparkling-heart.svg", size: 42, left: 88, top: 74, duration: 20, delay: -9,  rotate: 6,  drift: "a" },
      { src: "assets/stickers/emoji/cherry-blossom.svg",  size: 38, left: 77, top: 7,  duration: 21, delay: -12, rotate: 10, drift: "b" },
      { src: "assets/stickers/emoji/tulip.svg",           size: 34, left: 45, top: 5,  duration: 18, delay: -5,  rotate: -6, drift: "c" },
      { src: "assets/stickers/emoji/balloon.svg",         size: 44, left: 95, top: 46, duration: 26, delay: -7,  rotate: 6,  drift: "c" },
      { src: "assets/stickers/emoji/panda.svg",           size: 40, left: 55, top: 87, duration: 25, delay: -16, rotate: -6, drift: "c" },
      { src: "assets/stickers/emoji/two-hearts.svg",      size: 36, left: 14, top: 90, duration: 24, delay: -2,  rotate: -10, drift: "c" },

      /* these drift in FRONT of the pages (small, near the edges, so they
         never sit on top of the writing). Add front: true to any of the above. */
      { src: "assets/stickers/emoji/teddy-bear.svg",      size: 44, left: 3,  top: 52, duration: 23, delay: -4,  rotate: -8, drift: "c", front: true },
      { src: "assets/stickers/emoji/cat-face.svg",        size: 38, left: 91, top: 40, duration: 19, delay: -9,  rotate: 7,  drift: "a", front: true },
      { src: "assets/stickers/emoji/sparkling-heart.svg", size: 30, left: 88, top: 66, duration: 17, delay: -2,  rotate: 6,  drift: "b", front: true },
      { src: "assets/stickers/emoji/sparkles.svg",        size: 24, left: 66, top: 8,  duration: 15, delay: -3,  rotate: 0,  drift: "a", front: true }
    ]
  },

  /* --------------------------------------------------------------- MUSIC */
  // Background music is ON PURPOSE off by default (no autoplay, ever).
  // Option A: leave file:"" and a soft generated melody plays — no audio file
  //           needed, works offline, never loops awkwardly.
  // Option B: drop a song in assets/audio/ and write its path, e.g.
  //           file: "assets/audio/your-song.mp3"
  music: {
    file: "",
    label: "music",
    volume: 0.22
  },

  /* --------------------------------------------------------------- LABELS */
  // Little bits of interface text you might want to reword.
  ui: {
    next: "next",
    back: "back",
    previous: "previous section",
    filterAll: "everything",
    filterFavourite: "favourite moments",
    filterRandom: "random ones",
    filterFunny: "the funny ones",
    close: "close",
    lightboxPrev: "previous photo",
    lightboxNext: "next photo",
    videoUnavailable: "Drop the video file in assets/videos/ and it'll play right here.",
    photoUnavailable: "Add a photo here",
    openEnvelope: "open",
    flipHint: "tap to open",
    seenAll: "you've seen everything 🌟"
  }
};

/* make the content available to the other scripts */
if (typeof window !== "undefined") {
  window.CONTENT = CONTENT;
}
