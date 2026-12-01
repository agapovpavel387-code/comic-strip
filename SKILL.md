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
POLLINATIONS_API_KEY=sk_... node scripts/make-comic.mjs "a robot barista opens a cafe on Mars"
```

- The premise is the whole argument. Keep it one sentence; the text model
  decides the three beats.
- Output goes to `out/` by default: `panel-1.png`…`panel-3.png` and
  `strip.html` (relative image paths, no build step, opens in any browser).
- `COMIC_OUT=dir`, `COMIC_TEXT_MODEL`, `COMIC_IMAGE_MODEL` override the
  defaults.
- Get a key at <https://enter.pollinations.ai/keys>, or run `polli auth login`
  and use the key the CLI stores.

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
