---
name: comic-strip
description: >
  Turn a one-line premise into a three-panel comic strip: a text model writes
  the beats and captions, Pollinations image models draw the panels, and the
  script assembles a self-contained HTML strip you can open or print. Use when
  the user asks for a comic, a strip, a three-panel story, a cartoon about
  something, or wants a quick visual story from an idea. Requires network
  access and a Pollinations API key (or the polli CLI logged in).
license: MIT
metadata:
  author: agapovpavel387-code
  version: "1.0"
---

# Comic Strip

Make a three-panel comic from one sentence. Pollinations serves the text and
image models, so a single key covers both.

## When to use

- "make a comic about …", "three-panel strip", "cartoon of …", "turn this idea
  into a comic", "illustrate this joke".
- Any request where a short visual story beats a paragraph.

## How to run it

```bash
node scripts/make-comic.mjs "a robot barista opens a cafe on Mars"
```

- **Sign-in comes first, and it is Pollinations Pay.** With no key in the
  environment the script asks for a device code, prints a
  `https://enter.pollinations.ai/device?user_code=…` link plus the code, and
  waits for the reader to approve it in a browser. The approved token is cached
  in `~/.comic-strip/token.json` and reused until it expires, so the reader
  never pastes a key and never shares one.
- `POLLINATIONS_API_KEY=sk_...` is only for automation and CI: when it is set,
  the script skips sign-in.
- The premise is the whole argument. Keep it one sentence; the text model
  decides the three beats.
- Output goes to `out/` by default: `panel-1.png`…`panel-3.png` and
  `strip.html` (relative image paths, no build step, opens in any browser).
- `COMIC_OUT=dir`, `COMIC_TEXT_MODEL`, `COMIC_IMAGE_MODEL`, `COMIC_SEED` and
  `COMIC_CLIENT_ID` override the defaults.

## What to hand back to the user

1. Open or link `out/strip.html` — that is the deliverable.
2. Quote the title and the three captions in the reply, so the result is
   readable without opening the file.
3. If a panel fails, say which one and rerun with a new `--seed`; the other two
   panels are already on disk and are reused.

## Limits worth knowing

- Panels are square by default (`1024x1024`); change `width`/`height` in the
  script when the story needs a wide establishing shot.
- Image prompts must not ask for letters: the models render garbled text. Keep
  words in the captions.
- Paid-only image models answer with a balance notice instead of a picture —
  the script reports that text verbatim rather than saving a broken file.
