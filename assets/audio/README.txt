PUT A SONG HERE (OPTIONAL)
==========================

Background music is off by default and never autoplays.

By default the site plays a soft generated melody (Web Audio) — no file is
needed for that, and it works offline.

If you'd rather use your own song:

  1. Copy it here, e.g. ambient.mp3
  2. Open js/content.js → the "music" block
  3. Set:  file: "assets/audio/ambient.mp3"

Keep it loop-friendly and fairly quiet; volume is configurable in the same
block. If the file can't be loaded, the generated melody is used instead.
