// Publish a carousel (reels/<name>/carousel/slide-NN.jpg + CAROUSEL.md) to the creator's own Instagram account.
//   node tools/publish_instagram_carousel.mjs reels/<name>/carousel            # dry run: checks slides, URLs, token, caption
//   node tools/publish_instagram_carousel.mjs reels/<name>/carousel --publish  # creates the carousel and publishes it
// Needs env: IG_USER_ID, IG_ACCESS_TOKEN (same secrets as tools/publish_instagram.mjs). Never commit the token.
// Instagram fetches each slide by public URL (JPEG only). This repo is public, so slides are served from
// raw.githubusercontent.com on main; they must be committed and pushed before publishing (override: IG_CAROUSEL_BASE).
// Caption: the text under "## Instagram caption" in CAROUSEL.md (up to the next "## " heading).
// On success writes <dir>/PUBLISHED-instagram.json (media id + permalink) and refuses to post the same carousel twice.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, ["--no-warnings", ...process.argv.slice(1)], { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1" } });
  process.exit(r.status ?? 1);
}

const API = "v21.0";
const FB_TOKEN = String(process.env.IG_ACCESS_TOKEN || "").startsWith("EAA");
const GRAPH = FB_TOKEN ? `https://graph.facebook.com/${API}` : `https://graph.instagram.com/${API}`;
const [dirArg, ...flags] = process.argv.slice(2);
const PUBLISH = flags.includes("--publish");
const die = (m) => { console.error("publish_instagram_carousel: " + m); process.exit(1); };
if (!dirArg) die("usage: node tools/publish_instagram_carousel.mjs reels/<name>/carousel [--publish]");

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const dir = path.resolve(dirArg), rel = path.relative(ROOT, dir).split(path.sep).join("/");
const md = path.join(dir, "CAROUSEL.md"), done = path.join(dir, "PUBLISHED-instagram.json");
if (!fs.existsSync(md)) die(`missing ${md}`);
if (fs.existsSync(done)) die(`already published (${done}); delete it to post again`);
const slides = fs.readdirSync(dir).filter((f) => /^slide-\d+\.jpg$/.test(f)).sort();
if (slides.length < 2 || slides.length > 10) die(`need 2-10 slide-NN.jpg files, found ${slides.length}`);

const m = fs.readFileSync(md, "utf8").match(/## Instagram caption\s*\n([\s\S]*?)\n## /);
if (!m) die("no '## Instagram caption' section in CAROUSEL.md");
const caption = m[1].trim();
if (caption.length > 2200) die(`caption is ${caption.length} chars (Instagram max 2200)`);
if ((caption.match(/#\w/g) || []).length > 30) die("more than 30 hashtags");

const BASE = process.env.IG_CAROUSEL_BASE || `https://raw.githubusercontent.com/vaiiibhavp/youtube_video/main/${rel}`;
const urls = slides.map((f) => `${BASE}/${f}`);
for (const u of urls) {
  const r = await fetch(u, { method: "HEAD" });
  if (!r.ok) die(`slide not reachable (${r.status}): ${u} (commit and push to main first)`);
}
console.log(`slides (${urls.length}):\n  ${urls.join("\n  ")}`);
console.log(`caption (${caption.length} chars):\n---\n${caption}\n---`);

const { IG_USER_ID, IG_ACCESS_TOKEN } = process.env;
if (!IG_USER_ID || !IG_ACCESS_TOKEN) die("IG_USER_ID and IG_ACCESS_TOKEN must be set");
async function api(method, url, params = {}) {
  const u = new URL(url);
  const body = new URLSearchParams({ ...params, access_token: IG_ACCESS_TOKEN });
  const res = method === "GET" ? await fetch(u + (u.search ? "&" : "?") + body) : await fetch(u, { method, body });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || j.error) die(`${method} ${u.pathname} -> ${res.status} ${JSON.stringify(j.error || j).replace(IG_ACCESS_TOKEN, "***")}`);
  return j;
}
const me = await api("GET", `${GRAPH}/${IG_USER_ID}`, { fields: "id,username" });
console.log(`account: @${me.username} (${me.id})`);
if (String(me.id) !== String(IG_USER_ID)) die(`IG_USER_ID ${IG_USER_ID} resolved to ${me.id}`);
if (process.env.IG_EXPECT_USERNAME && me.username !== process.env.IG_EXPECT_USERNAME) die(`account is @${me.username}, expected @${process.env.IG_EXPECT_USERNAME}`);
if (!PUBLISH) { console.log("dry run OK (add --publish to post)"); process.exit(0); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitReady(id) {
  for (let i = 0; i < 40; i++) {
    const s = await api("GET", `${GRAPH}/${id}`, { fields: "status_code" });
    if (s.status_code === "FINISHED") return;
    if (s.status_code === "ERROR" || s.status_code === "EXPIRED") die(`container ${id} status ${s.status_code}`);
    await sleep(3000);
  }
  die(`container ${id} not ready in time`);
}
const children = [];
for (const u of urls) {
  const c = await api("POST", `${GRAPH}/${IG_USER_ID}/media`, { image_url: u, is_carousel_item: "true" });
  await waitReady(c.id); children.push(c.id); console.log(`slide container ${c.id}`);
}
const parent = await api("POST", `${GRAPH}/${IG_USER_ID}/media`, { media_type: "CAROUSEL", children: children.join(","), caption });
await waitReady(parent.id);
const pub = await api("POST", `${GRAPH}/${IG_USER_ID}/media_publish`, { creation_id: parent.id });
const info = await api("GET", `${GRAPH}/${pub.id}`, { fields: "permalink,timestamp" });
fs.writeFileSync(done, JSON.stringify({ media_id: pub.id, permalink: info.permalink, timestamp: info.timestamp, slides: urls.length }, null, 2) + "\n");
console.log(`published: ${info.permalink}`);
