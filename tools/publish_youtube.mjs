// Publish a finished reel to YouTube as a Short (YouTube Data API v3, resumable upload).
//   node tools/publish_youtube.mjs reels/<name>                 # dry run: checks files + credentials, prints title/description
//   node tools/publish_youtube.mjs reels/<name> --publish       # uploads as public
//   ... --publish --private                                     # uploads as private (draft for review)
//   ... --publish --at=2026-12-06T18:00:00Z                     # uploads private, YouTube makes it public at that time
// Needs env: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN (OAuth, scope youtube.upload). Never commit them.
// Title + description: the "## YouTube Shorts" section of reels/<name>/POSTS.md ("**Title:**" line, "**Description:**" block).
// On success writes reels/<name>/PUBLISHED-youtube.json (video id + URL). Refuses to upload the same reel twice.
// Note: until the Google Cloud project passes YouTube's API audit, YouTube locks API uploads to private.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, ["--no-warnings", ...process.argv.slice(1)], { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1" } });
  process.exit(r.status ?? 1);
}

const [dirArg, ...flags] = process.argv.slice(2);
const PUBLISH = flags.includes("--publish");
const PRIVATE = flags.includes("--private");
const AT = (flags.find((f) => f.startsWith("--at=")) || "").slice(5);
const die = (m) => { console.error("publish_youtube: " + m); process.exit(1); };
if (!dirArg) die("usage: node tools/publish_youtube.mjs reels/<name> [--publish] [--private | --at=ISO]");
if (AT && isNaN(Date.parse(AT))) die(`bad --at time: ${AT}`);

const dir = path.resolve(dirArg), name = path.basename(dir);
const video = path.join(dir, `${name}.mp4`), cover = path.join(dir, "cover.png"), posts = path.join(dir, "POSTS.md"), done = path.join(dir, "PUBLISHED-youtube.json");
if (!fs.existsSync(video)) die(`missing ${video}`);
if (!fs.existsSync(posts)) die(`missing ${posts}`);
if (fs.existsSync(done)) die(`already uploaded (${done}); delete it to upload again`);

const md = fs.readFileSync(posts, "utf8");
// Shorts use "## YouTube Shorts"; long-form folders (longform/<name>/) use "## YouTube".
const sec = (md.match(/## YouTube Shorts\s*\n([\s\S]*?)(\n## |$)/) || md.match(/## YouTube\s*\n([\s\S]*?)(\n## |$)/) || [])[1];
if (!sec) die("no '## YouTube Shorts' (or '## YouTube') section in POSTS.md");
const title = ((sec.match(/\*\*Title:\*\*\s*(.+)/) || [])[1] || "").replace(/`/g, "").trim();
let desc = ((sec.match(/\*\*Description:\*\*\s*\n([\s\S]*)/) || [])[1] || "").trim();
desc = desc.replace(/^```\w*\n?|\n?```$/g, "").trim();
if (!title) die("no **Title:** line in the YouTube Shorts section");
if (!desc) die("no **Description:** block in the YouTube Shorts section");
if (title.length > 100) die(`title is ${title.length} chars (max 100)`);
if (/[<>]/.test(title + desc)) die("title/description must not contain < or >");
if (Buffer.byteLength(desc) > 5000) die("description over 5000 bytes");

const { YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN } = process.env;
if (!YT_CLIENT_ID || !YT_CLIENT_SECRET || !YT_REFRESH_TOKEN) die("YT_CLIENT_ID, YT_CLIENT_SECRET and YT_REFRESH_TOKEN must be set (cloud environment secrets)");

const tr = await fetch("https://oauth2.googleapis.com/token", {
  method: "POST",
  body: new URLSearchParams({ client_id: YT_CLIENT_ID, client_secret: YT_CLIENT_SECRET, refresh_token: YT_REFRESH_TOKEN, grant_type: "refresh_token" })
});
const tj = await tr.json().catch(() => ({}));
if (!tj.access_token) die(`token refresh failed: ${tr.status} ${tj.error || ""} ${tj.error_description || ""} (invalid_grant = refresh token expired or revoked; re-authorise and update YT_REFRESH_TOKEN)`);
if (!String(tj.scope || "").includes("youtube.upload") && !String(tj.scope || "").includes("auth/youtube ")) die(`token lacks the youtube.upload scope (has: ${tj.scope})`);
const auth = { Authorization: `Bearer ${tj.access_token}` };

const size = fs.statSync(video).size;
const privacyStatus = AT || PRIVATE ? "private" : "public";
console.log(`credentials OK (scope: ${tj.scope})`);
console.log(`video: ${path.relative(process.cwd(), video)} (${(size / 1e6).toFixed(1)} MB) · privacy: ${privacyStatus}${AT ? " · publishAt " + new Date(AT).toISOString() : ""}`);
console.log(`title (${title.length}): ${title}\ndescription:\n---\n${desc}\n---`);
if (!PUBLISH) { console.log("dry run OK. Add --publish to upload."); process.exit(0); }

const meta = {
  snippet: { title, description: desc, categoryId: "27", defaultLanguage: "en", defaultAudioLanguage: "en" },
  status: { privacyStatus, selfDeclaredMadeForKids: false, embeddable: true, ...(AT ? { publishAt: new Date(AT).toISOString() } : {}) }
};
// 1) start a resumable session
const s = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", {
  method: "POST",
  headers: { ...auth, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Length": String(size), "X-Upload-Content-Type": "video/mp4" },
  body: JSON.stringify(meta)
});
const loc = s.headers.get("location");
if (!s.ok || !loc) die(`upload session -> ${s.status} ${await s.text()}`);
// 2) send the bytes
const u = await fetch(loc, { method: "PUT", headers: { ...auth, "Content-Type": "video/mp4", "Content-Length": String(size) }, body: fs.readFileSync(video) });
const v = await u.json().catch(() => ({}));
if (!u.ok || !v.id) die(`upload -> ${u.status} ${JSON.stringify(v.error || v)}`);
const url = `https://www.youtube.com/shorts/${v.id}`;
console.log("uploaded:", url, "·", v.status && v.status.privacyStatus);
// 3) custom thumbnail (optional; needs a phone-verified channel; Shorts feed may still show a video frame)
let thumb = "skipped";
if (fs.existsSync(cover)) {
  const t = await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${v.id}&uploadType=media`, { method: "POST", headers: { ...auth, "Content-Type": "image/png" }, body: fs.readFileSync(cover) });
  thumb = t.ok ? "set" : `failed (${t.status})`;
  console.log("thumbnail:", thumb);
}
fs.writeFileSync(done, JSON.stringify({ video_id: v.id, url, privacyStatus: v.status && v.status.privacyStatus, publishAt: AT || null, thumbnail: thumb, uploaded: new Date().toISOString() }, null, 2) + "\n");
