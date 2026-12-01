#!/usr/bin/env node
// Turn a one-line premise into a three-panel comic strip.
// Usage: node scripts/make-comic.mjs "premise"
// Signs in through Pollinations Pay (device flow) unless POLLINATIONS_API_KEY is set.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

const API = "https://gen.pollinations.ai";
const ENTER = "https://enter.pollinations.ai";
const TEXT_MODEL = process.env.COMIC_TEXT_MODEL || "openai/gpt-5.4-nano";
const IMAGE_MODEL = process.env.COMIC_IMAGE_MODEL || "flux";
const OUT = process.env.COMIC_OUT || "out";
const seed = Number(process.env.COMIC_SEED || Date.now() % 100000);
const TOKEN_FILE = join(homedir(), ".comic-strip", "token.json");

function cachedToken() {
    try {
        const saved = JSON.parse(readFileSync(TOKEN_FILE, "utf8"));
        if (
            saved.access_token &&
            (!saved.expires_at || Date.now() < saved.expires_at - 60_000)
        ) {
            return saved.access_token;
        }
    } catch {
        /* no usable cache yet */
    }
    return null;
}

/** Pollinations Pay for a headless skill: approve once in the browser, spend your own Pollen. */
async function deviceSignIn() {
    const body = process.env.COMIC_CLIENT_ID
        ? { client_id: process.env.COMIC_CLIENT_ID }
        : {};
    const codeResponse = await fetch(`${ENTER}/api/device/code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
    if (!codeResponse.ok) {
        throw new Error(
            `sign-in failed: HTTP ${codeResponse.status} ${await codeResponse.text()}`,
        );
    }
    const code = await codeResponse.json();
    console.log(
        "Sign in to Pollinations to pay from your own Pollen:\n" +
            `  ${code.verification_uri_complete || code.verification_uri}\n` +
            `  code: ${code.user_code}\nWaiting for approval…`,
    );
    const deadline = Date.now() + (code.expires_in || 900) * 1000;
    while (Date.now() < deadline) {
        await new Promise((resolve) =>
            setTimeout(resolve, (code.interval || 5) * 1000),
        );
        const tokenResponse = await fetch(`${ENTER}/api/device/token`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ device_code: code.device_code }),
        });
        const token = await tokenResponse.json().catch(() => ({}));
        if (token.access_token) {
            mkdirSync(dirname(TOKEN_FILE), { recursive: true });
            writeFileSync(
                TOKEN_FILE,
                JSON.stringify({
                    access_token: token.access_token,
                    expires_at: Date.now() + (token.expires_in || 604800) * 1000,
                }),
            );
            return token.access_token;
        }
        if (token.error && token.error !== "authorization_pending") {
            throw new Error(`sign-in failed: ${token.error}`);
        }
    }
    throw new Error("sign-in timed out; run the script again");
}

// polli-authenticated or env key first, so CI and automation stay non-interactive.
const key =
    process.env.POLLINATIONS_API_KEY || cachedToken() || (await deviceSignIn());
const premise =
    process.argv.slice(2).join(" ").trim() ||
    "a robot barista opens a cafe on Mars";

const auth = { Authorization: `Bearer ${key}` };

async function writeStory() {
    const response = await fetch(`${API}/v1/chat/completions`, {
        method: "POST",
        headers: { ...auth, "Content-Type": "application/json" },
        body: JSON.stringify({
            model: TEXT_MODEL,
            messages: [
                {
                    role: "system",
                    content:
                        "You write three-panel comics. Answer with JSON only.",
                },
                {
                    role: "user",
                    content: `Write a three-panel comic about: ${premise}\n` +
                        'Return {"title":"...","panels":[{"caption":"one short line","art":"panel description without any words or letters"}]} with exactly three panels.',
                },
            ],
            response_format: { type: "json_object" },
            max_tokens: 700,
        }),
    });
    if (!response.ok) {
        throw new Error(`story request failed: HTTP ${response.status} ${await response.text()}`);
    }
    const data = await response.json();
    const text = data.choices?.[0]?.message?.content ?? "";
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start < 0 || end <= start) throw new Error("story was not JSON");
    const parsed = JSON.parse(text.slice(start, end + 1));
    const panels = (parsed.panels || []).slice(0, 3);
    if (panels.length !== 3) throw new Error("the model did not return three panels");
    return { title: parsed.title || premise, panels };
}

async function drawPanel(panel, index) {
    const url = new URL(`${API}/image/${encodeURIComponent(panel.art)}`);
    url.searchParams.set("model", IMAGE_MODEL);
    url.searchParams.set("width", "1024");
    url.searchParams.set("height", "1024");
    url.searchParams.set("seed", String(seed + index));
    url.searchParams.set("nologo", "true");
    const response = await fetch(url, { headers: auth });
    const type = response.headers.get("content-type") || "";
    if (!response.ok || !type.startsWith("image/")) {
        const detail = await response.text();
        throw new Error(`panel ${index + 1} failed: ${detail.slice(0, 200)}`);
    }
    const file = join(OUT, `panel-${index + 1}.png`);
    writeFileSync(file, Buffer.from(await response.arrayBuffer()));
    return file;
}

function renderStrip(story) {
    const cells = story.panels
        .map(
            (panel, index) => `      <figure>
        <img src="panel-${index + 1}.png" alt="${panel.caption.replace(/"/g, "&quot;")}">
        <figcaption>${panel.caption}</figcaption>
      </figure>`,
        )
        .join("\n");
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${story.title}</title>
<style>
  body { margin: 0; padding: 32px; background: #f4f1ea; color: #14161a; font: 16px/1.5 system-ui, sans-serif; }
  h1 { margin: 0 0 6px; font-size: 26px; }
  .byline { color: #6b7280; font-size: 14px; margin-bottom: 24px; }
  .strip { display: flex; gap: 18px; flex-wrap: wrap; }
  figure { margin: 0; flex: 1 1 300px; background: #fff; border: 3px solid #14161a; border-radius: 10px; overflow: hidden; box-shadow: 6px 6px 0 #14161a; }
  img { display: block; width: 100%; }
  figcaption { padding: 10px 14px; border-top: 3px solid #14161a; font-weight: 600; }
</style>
</head>
<body>
  <h1>${story.title}</h1>
  <div class="byline">premise: ${premise}</div>
  <div class="strip">
${cells}
  </div>
</body>
</html>
`;
}

mkdirSync(OUT, { recursive: true });
const story = await writeStory();
console.log(`title: ${story.title}`);
for (const [index, panel] of story.panels.entries()) {
    console.log(`panel ${index + 1}: ${panel.caption}`);
    await drawPanel(panel, index);
}
const strip = join(OUT, "strip.html");
writeFileSync(strip, renderStrip(story));
console.log(`strip: ${strip}`);
