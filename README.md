# Ellemental: IST 130 project website

A single-page website for *Ellemental*, a dystopian mystery-fantasy concept built across the IST 130 assignments.

- No build step. Because the game uses JavaScript modules, preview locally with `python3 -m http.server` and open http://localhost:8000 (opening the file directly works for everything except the game).
- Section order and contents: see [SITEMAP.md](SITEMAP.md).
- Visual style follows the Assignment 3 style guide (palette `#2D1A0C`, `#7C532D`, `#BA9261`, `#CBAE82`; fonts Metamorphous and Uncial Antiqua via Google Fonts).

## Files

- `index.html`: the page
- `css/style.css`: all styling
- `js/main.js`: highlights the current section in the top bar as you scroll
- `js/chatbot.js`: the Book of Knowledge roleplay chatbot (rule-based, runs in the browser)
- `game/`: the playable *Trials of Elle* platformer, copied from the 2Dplatformer repo (see `game/README.md`)
- `assets/img/`: artwork from the assignments, resized for the web
