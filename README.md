# comic-strip

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

An [Agent Skill](https://agentskills.io) that turns one sentence into a
three-panel comic strip. A Pollinations text model writes the beats and
captions, Pollinations image models draw the panels, and the script assembles a
self-contained HTML strip you can open, share or print.

```
comic-strip/
├── SKILL.md                  # the skill: name, description, how to run it
└── scripts/make-comic.mjs    # premise -> story -> panels -> strip.html
```

## Use it

```bash
node scripts/make-comic.mjs "a robot barista opens a cafe on Mars"
```

The first run asks you to sign in: it prints a
`https://enter.pollinations.ai/device?user_code=…` link, you approve it in the
browser, and the strip is then billed to **your own Pollen**. The approved token
is cached in `~/.comic-strip/token.json` and reused until it expires, so no key
is pasted or shared. `POLLINATIONS_API_KEY=sk_...` is only for automation and CI.

```
title: Robot Barista Opens a Cafe on Mars
panel 1: A sleek robot barista unfolds from a cargo pod on red sand.
panel 2: Inside, it whips foam while mining drones bring ingredients.
panel 3: Customers sip while Mars sunsets glow outside the window.
strip: out/strip.html
```

The example above is the run committed in [`examples/`](examples/) — real
output, not a mock.

Agents that support Agent Skills load `SKILL.md` and call the script when the
user asks for a comic, a strip or a cartoon. No dependencies, Node 18+.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `POLLINATIONS_API_KEY` | — (optional) | Skips sign-in; for automation and CI only |
| `COMIC_CLIENT_ID` | — | Publishable app key that attributes the sign-in |
| `COMIC_OUT` | `out` | Output directory |
| `COMIC_TEXT_MODEL` | `openai/gpt-5.4-nano` | Model that writes the beats |
| `COMIC_IMAGE_MODEL` | `flux` | Model that draws the panels |
| `COMIC_SEED` | time-based | Rerun a strip with new art |

Every generation is billed to the signed-in reader's own Pollen — the skill
holds no key of its own.

## License

MIT

Quest: [pollinations/pollinations#20020](https://github.com/pollinations/pollinations/issues/20020)
