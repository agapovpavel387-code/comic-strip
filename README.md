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
POLLINATIONS_API_KEY=sk_... node scripts/make-comic.mjs "a robot barista opens a cafe on Mars"
```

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
| `POLLINATIONS_API_KEY` | — (required) | Your key from [enter.pollinations.ai/keys](https://enter.pollinations.ai/keys) |
| `COMIC_OUT` | `out` | Output directory |
| `COMIC_TEXT_MODEL` | `openai/gpt-5.4-nano` | Model that writes the beats |
| `COMIC_IMAGE_MODEL` | `flux` | Model that draws the panels |
| `COMIC_SEED` | time-based | Rerun a strip with new art |

Every generation is billed to your own Pollen — the skill holds no key of its
own. `polli auth login` stores a key the CLI can reuse.

## License

MIT

Quest: [pollinations/pollinations#20020](https://github.com/pollinations/pollinations/issues/20020)
