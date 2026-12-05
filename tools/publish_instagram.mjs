// Publish a finished reel to Instagram as a Reel (Instagram API with Instagram Login).
//   node tools/publish_instagram.mjs reels/<name>            # dry run: checks files + token, prints the caption
//   node tools/publish_instagram.mjs reels/<name> --publish  # uploads and publishes
// Needs env: IG_USER_ID, IG_ACCESS_TOKEN (long-lived, 60 days). Never commit the token.
// The repo is private, so the video is sent with the API's resumable upload (no public URL needed).
// Caption: the "**Caption**" block of reels/<name>/POSTS.md (Instagram section).
// On success writes reels/<name>/PUBLISHED-instagram.json with the media id + permalink.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

// Node's fetch ignores HTTPS_PROXY unless NODE_USE_ENV_PROXY=1 (Node >= 22.21): re-run with it.
if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, ["--no-warnings", ...process.argv.slice(1)], { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1" } });
  process.exit(r.status ?? 1);
}

const API = "v21.0";
// Instagram-login tokens ("IG…") use graph.instagram.com; Facebook-login tokens ("EAA…") use graph.facebook.com.
const FB_TOKEN = String(process.env.IG_ACCESS_TOKEN || "").startsWith("EAA");
const GRAPH = FB_TOKEN ? `https://graph.facebook.com/${API}` : `https://graph.instagram.com/${API}`;
const RUPLOAD = `https://rupload.facebook.com/ig-api-upload/${API}`;
const [dirArg, ...flags] = process.argv.slice(2);
const PUBLISH = flags.includes("--publish");
const die = (m) => { console.error("publish_instagram: " + m); process.exit(1); };
if (!dirArg) die("usage: node tools/publish_instagram.mjs reels/<name> [--publish]");

const dir = path.resolve(dirArg), name = path.basename(dir);
const video = path.join(dir, `${name}.mp4`), posts = path.join(dir, "POSTS.md"), done = path.join(dir, "PUBLISHED-instagram.json");
if (!fs.existsSync(video)) die(`missing ${video}`);
if (!fs.existsSync(posts)) die(`missing ${posts}`);
if (fs.existsSync(done)) die(`already published (${done}); delete it to post again`);

// caption = lines after "**Caption**" up to the next "**...**" heading
const md = fs.readFileSync(posts, "utf8");
const m = md.match(/\*\*Caption\*\*\s*\n([\s\S]*?)\n\*\*[^*\n]+\*\*/);
if (!m) die("no **Caption** block found in POSTS.md");
const caption = m[1].trim();
if (caption.length > 2200) die(`caption is ${caption.length} chars (Instagram max 2200)`);
if ((caption.match(/#\w/g) || []).length > 30) die("more than 30 hashtags");

const { IG_USER_ID, IG_ACCESS_TOKEN } = process.env;
if (!IG_USER_ID || !IG_ACCESS_TOKEN) die("IG_USER_ID and IG_ACCESS_TOKEN must be set (cloud environment secrets)");

async function api(method, url, params = {}) {
  const u = new URL(url);
  const body = new URLSearchParams({ ...params, access_token: IG_ACCESS_TOKEN });
  const res = method === "GET" ? await fetch(u + (u.search ? "&" : "?") + body) : await fetch(u, { method, body });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || j.error) die(`${method} ${u.pathname} -> ${res.status} ${JSON.stringify(j.error || j).replace(IG_ACCESS_TOKEN, "***")}`);
  return j;
}

const size = fs.statSync(video).size;
const me = await api("GET", `${GRAPH}/${IG_USER_ID}`, { fields: "id,username" });
console.log(`account: @${me.username} (${me.id}) via ${FB_TOKEN ? "Facebook" : "Instagram"} login token`);
if (String(me.id) !== String(IG_USER_ID)) die(`IG_USER_ID ${IG_USER_ID} resolved to ${me.id}`);
if (process.env.IG_EXPECT_USERNAME && me.username !== process.env.IG_EXPECT_USERNAME) die(`account is @${me.username}, expected @${process.env.IG_EXPECT_USERNAME}`);
console.log(`video: ${path.relative(process.cwd(), video)} (${(size / 1e6).toFixed(1)} MB)`);
console.log(`caption (${caption.length} chars):\n---\n${caption}\n---`);
if (!PUBLISH) { console.log("dry run OK. Add --publish to post."); process.exit(0); }

// Public-link mode: IG_MEDIA_BASE (e.g. https://raw.githubusercontent.com/vaiiibhavp/Video/main/reels) holds
// <name>/<name>.mp4 and <name>/cover.png; Instagram fetches them by URL (also sets the Reel cover).
// Otherwise the bytes go up with the resumable upload.
const BASE = (process.env.IG_MEDIA_BASE || "").replace(/\/+$/, "");
let c;
if (BASE) {
  const vurl = `${BASE}/${name}/${name}.mp4`, curl = `${BASE}/${name}/cover.png`;
  let ok = false;
  for (let i = 0; i < 12 && !ok; i++) {   // wait for the public copy (CDN can lag a push)
    const h = await fetch(vurl, { method: "HEAD" }).catch(() => null);
    ok = !!h && h.ok && Number(h.headers.get("content-length")) === size;
    if (!ok) await new Promise((r) => setTimeout(r, 10000));
  }
  if (!ok) die(`public copy not found or size differs: ${vurl}`);
  const hc = await fetch(curl, { method: "HEAD" }).catch(() => null);
  const params = { media_type: "REELS", video_url: vurl, caption, share_to_feed: "true" };
  if (hc && hc.ok) params.cover_url = curl;
  c = await api("POST", `${GRAPH}/${IG_USER_ID}/media`, params);
  console.log("container:", c.id, "(public link" + (params.cover_url ? " + cover" : "") + ")");
} else {
  c = await api("POST", `${GRAPH}/${IG_USER_ID}/media`, { media_type: "REELS", upload_type: "resumable", caption, share_to_feed: "true" });
  console.log("container:", c.id);
  const up = await fetch(c.uri || `${RUPLOAD}/${c.id}`, {   // use the upload URI Instagram returns (its API version may differ)
    method: "POST",
    headers: { Authorization: `OAuth ${IG_ACCESS_TOKEN}`, offset: "0", file_size: String(size), "Content-Type": "application/octet-stream" },
    body: fs.readFileSync(video)
  });
  const uj = await up.json().catch(() => ({}));
  if (!up.ok || uj.success === false || uj.error) die(`upload -> ${up.status} ${JSON.stringify(uj)}${FB_TOKEN && /ProcessingFailed/.test(JSON.stringify(uj)) ? " (Instagram refused the upload for this Facebook-login token; set IG_MEDIA_BASE to a public media repo, or use an Instagram-login \"IG\" token)" : ""}`);
  console.log("uploaded");
}
// 3) wait for processing
let status = "";
for (let i = 0; i < 60; i++) {
  const s = await api("GET", `${GRAPH}/${c.id}`, { fields: "status_code,status" });
  status = s.status_code;
  if (status === "FINISHED") break;
  if (status === "ERROR" || status === "EXPIRED") die(`processing ${status}: ${s.status || ""}`);
  await new Promise((r) => setTimeout(r, 10000));
}
if (status !== "FINISHED") die(`still ${status} after 10 minutes; container ${c.id} can be published later`);
// 4) publish
const p = await api("POST", `${GRAPH}/${IG_USER_ID}/media_publish`, { creation_id: c.id });
const info = await api("GET", `${GRAPH}/${p.id}`, { fields: "permalink,timestamp" });
fs.writeFileSync(done, JSON.stringify({ media_id: p.id, permalink: info.permalink, timestamp: info.timestamp }, null, 2) + "\n");
console.log("published:", info.permalink);
