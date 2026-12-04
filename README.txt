════════════════════════════════════════════════════════════════════════
  A LITTLE WORLD MADE FOR YOU
  a handmade digital scrapbook — photos, clips, notes, tiny surprises
════════════════════════════════════════════════════════════════════════

WHAT THIS IS
  One page, eight sections, no build tools and no internet needed. Plain
  HTML + CSS + JavaScript. Everything personal lives in one file (js/content.js),
  and the photos/videos live in two folders.

  No personal photos or videos are included — on purpose. Every missing file
  shows a soft illustrated placeholder that tells you exactly which filename
  it expects, so the site never looks broken while you're filling it in.


────────────────────────────────────────────────────────────────────────
1. OPEN IT
────────────────────────────────────────────────────────────────────────
  Easiest: double-click index.html.

  Some browsers (Chrome in particular) restrict saved progress when a page is
  opened straight from a file. The journal still works — it just won't remember
  which cards you opened next time. If you want the memory to stick, serve the
  folder locally or put it online:

      python -m http.server 8000
      → open http://localhost:8000

  Or upload it anywhere that serves static files (see section 6).


────────────────────────────────────────────────────────────────────────
2. THE FILES
────────────────────────────────────────────────────────────────────────
  index.html               the page itself (structure only)
  README.txt               this file

  css/styles.css           colours, type, layout
  css/animations.css       entrances, wiggles, blooms, reduced-motion rules
  css/responsive.css       phone → tablet → desktop rearrangements

  js/content.js            ★ ALL YOUR TEXT, PHOTOS, VIDEOS AND NOTES ★
  js/media.js              photos + video player + the little background melody
  js/interactions.js       lightbox, flip cards, envelopes, the typing letter
  js/navigation.js         sections, dots, progress, keyboard, swipe
  js/app.js                wires the content into the page and starts it up

  assets/photos/           your photographs
  assets/videos/           your clips + thumbnails
  assets/illustrations/    hand-drawn SVG flowers, butterfly, bow, reel, sparkle
  assets/stickers/         star, sun, cloud, smiley, flower
  assets/stickers/emoji/   teddy bears, cats, hearts, flowers, ribbons (OpenMoji)
  assets/fonts/            Playfair Display, Nunito, Caveat (bundled locally)
  assets/audio/            optional: drop a song here


────────────────────────────────────────────────────────────────────────
3. ADD YOUR PHOTOS
────────────────────────────────────────────────────────────────────────
  Put your files in assets/photos/ and keep these names, or use any names and
  change the "src" values in js/content.js. Nothing else needs editing.

      cover      photo1
      intro      photo2, photo3
      collection photo1 … photo9   (photo1 is reused as the hero of the grid)
      envelopes  photo10, photo11
      letter     photo12
      finale     photo13

  Tips:
    • Landscape works best for the wide tiles, portrait for the "tall" ones.
    • Around 1600px on the long edge, JPG at ~80% quality, under ~400 KB each,
      keeps it quick on phones.
    • Replace a file but keep the name and you're done. No code changes.
    • If a photo is missing, a placeholder shows its expected filename.
    • Prefer .png/.webp? Just change the extension in js/content.js.

  YouTube-style ratios: the video thumbnails look best at 16:9.


────────────────────────────────────────────────────────────────────────
4. ADD YOUR VIDEOS
────────────────────────────────────────────────────────────────────────
  assets/videos/video1.mp4   ← the featured one (large player)
  assets/videos/video2.mp4
  assets/videos/video3.mp4

  Thumbnails (optional, but they look much nicer):
  assets/videos/video1.jpg
  assets/videos/video2.jpg
  assets/videos/video3.jpg

  • MP4 with H.264 video + AAC audio plays everywhere.
  • Keep clips short (10–60 seconds) and under ~15 MB where you can.
  • Nothing autoplays. The player has play/pause, a seek bar, mute and
    fullscreen.
  • Tap a frame in the film strip and the big player switches to that clip.
  • Add more clips by adding more objects to the videos list in content.js.


────────────────────────────────────────────────────────────────────────
5. EDIT THE TEXT
────────────────────────────────────────────────────────────────────────
  Open js/content.js in any plain text editor (Notepad, VS Code…). It is
  organised in labelled blocks. Every visible piece of writing comes from
  there: headings, captions, dates, card messages, envelope notes, the letter.

  START HERE
    meta.recipientName  → their name
    meta.yourName       → your name
  Anywhere the text says [Their Name] or [Your Name], those two values are
  filled in automatically.

  THINGS STILL IN [SQUARE BRACKETS] are placeholders for real details only you
  know — inside jokes, dates, specific moments. Replace them. Don't leave a
  stack of them in the finished gift.

  PHOTOS in the collection are plain objects:

      {
        src: "assets/photos/photo4.jpg",
        caption: "we took 30 of these and kept this one 🙃",
        date: "[ month, year ]",
        category: "funny",        // favourite | random | funny
        frame: "polaroid",        // polaroid | taped | pinned | film
        size: "big",              // big | wide | tall | normal
        rotate: -2.5              // just a number, degrees
      },

  APPRECIATION CARDS
      front:   the short title on the closed card
      tag:     the tiny line above it
      message: what's written on the back
      icon:    flower | star | sun | cloud | smiley | sparkle
      tone:    blue | lavender | blush | cream

  ENVELOPES — label, stamp (emoji), note, optional photo + caption.

  THE LETTER — letter.paragraphs is typed out automatically, with a skip
  button. Keep paragraphs short; the paper looks best that way.

  MUSIC — off by default, always. Leave music.file as "" and a soft melody is
  generated in the browser (no file needed, works offline). Or drop a song in
  assets/audio/ and set:  file: "assets/audio/your-song.mp3"

  DRIFTING STICKERS + BACKGROUND
  content.js → floaties.items controls every floating teddy, cat, heart and
  flower: src, size, left/top (%), duration, delay, rotate and drift path.
    • add "front: true" to one and it drifts in FRONT of the pages (keep those
      small and near the screen edges so they never cover the writing)
    • delete lines to calm the effect down, add lines to fill it up more
    • the background colours live in css/styles.css near the top (body::before
      holds the colour wash, body::after the faint dots)
    • 12 stickers ship by default on purpose — each moving sticker is a little
      more work for old laptops. Keep sizes small if you add more.
  The teddies, cats, hearts and flowers in assets/stickers/emoji/ come from
  OpenMoji (CC BY-SA 4.0) and are bundled locally. Swap any of them for your
  own SVG or PNG and update the path in content.js.


────────────────────────────────────────────────────────────────────────
6. PUT IT ONLINE
────────────────────────────────────────────────────────────────────────
  GITHUB PAGES
    1. Create a repository (public works on the free plan).
    2. Upload the whole folder — index.html must be at the top level.
    3. Settings → Pages → Build and deployment → Source: "Deploy from a branch".
    4. Branch: main, folder: / (root). Save.
    5. Wait a minute, then visit https://YOUR-NAME.github.io/REPO-NAME/

  NETLIFY
    • Drag this folder onto https://app.netlify.com/drop — done.
    • Or connect the repo: build command empty, publish directory "/".
    • Every path in the site is relative, so it also works in a subfolder or on
      any other static host (Vercel, Cloudflare Pages, Neocities…).

  No server, database or API is needed. It also works offline once the folder
  is downloaded.


────────────────────────────────────────────────────────────────────────
7. HOW IT WORKS (so you can tweak things safely)
────────────────────────────────────────────────────────────────────────
  • Sections are <section class="scene"> in index.html. Only one is active;
    the dot timeline, arrows, ← → keys and swipes move between them.
  • Each section has its own entrance (data-transition + css/animations.css):
    page turn, settle, scatter, film reel, card flip, envelope drop, letter
    unfold, bloom.
  • Photos open in a lightbox with arrows, keyboard and touch swipe.
  • Flip cards and opened envelopes are remembered in localStorage.
  • Reduced motion is respected: entrances become instant, drifting elements
    stop, and the letter appears all at once.
  • Decorative animation pauses when the tab is in the background.


────────────────────────────────────────────────────────────────────────
8. IF SOMETHING LOOKS OFF
────────────────────────────────────────────────────────────────────────
  A photo shows a dotted placeholder
      The file is missing or the name doesn't match content.js. Add it to
      assets/photos/ with the same name.

  A video says "drop the file here"
      Same idea — check assets/videos/video1.mp4 (and that it's an .mp4).

  Text spills out of a card
      Shorten the caption in content.js. Very long messages can overflow the
      smaller cards on tiny phones.

  Progress won't save
      Browsers block storage for file:// pages. Host it, or run the local
      server shown in section 1.

  Fonts look generic
      assets/fonts/ must sit next to the CSS; don't rename or move it.


────────────────────────────────────────────────────────────────────────
CREDITS
────────────────────────────────────────────────────────────────────────
  Typefaces: Playfair Display, Nunito and Caveat — all SIL Open Font License,
  bundled in assets/fonts/ so the site works offline.

  Every illustration in assets/illustrations and assets/stickers (flowers,
  butterfly, bow, film reel, stars, clouds, smileys) is an original SVG drawn
  for this project.

  The cute emoji stickers in assets/stickers/emoji come from OpenMoji
  (https://openmoji.org), licensed CC BY-SA 4.0. They are bundled locally so
  the site works offline; see that folder's README for the full list.

  Made to be given away. 💌
════════════════════════════════════════════════════════════════════════
