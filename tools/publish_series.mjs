// Publish a whole long-form series to ONE YouTube channel, in order: video, thumbnail, English subtitles, playlist.
//   node tools/publish_series.mjs --channel=UC... [--prefix=igaming-fraud] [--publish] [--private] [--only=2,3]
// Dry run by default. --channel is required: the tool stops if the key belongs to any other channel.
// Safe to run again: finished steps are kept in longform/<name>/PUBLISHED-youtube-series.json and skipped.
// Needs env YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN with scopes youtube.upload, youtube and youtube.force-ssl (subtitles).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, ["--no-warnings", ...process.argv.slice(1)], { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1" } });
  process.exit(r.status ?? 1);
}
const arg = (k, d = "") => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; }, has = (k) => process.argv.includes("--" + k);
const die = (m) => { console.error("publish_series: " + m); process.exit(1); };
const CHANNEL = arg("channel"), PUBLISH = has("publish"), PRIV = has("private") ? "private" : "public", ONLY = arg("only").split(",").filter(Boolean).map(Number);
if (!/^UC[\w-]{22}$/.test(CHANNEL)) die("--channel=UC... is required (the channel's ID)");
// --playlist=NAME uses longform/channel/playlist-NAME.json (default: playlist.json, the Fraud Files)
const PLN = arg("playlist") ? "-" + arg("playlist") : "";
const root = path.resolve("longform"), PL = JSON.parse(fs.readFileSync(path.join(root, "channel", `playlist${PLN}.json`), "utf8")), plRec = path.join(root, "channel", `PUBLISHED-playlist${PLN}.json`);
const eps = fs.readdirSync(root).filter((d) => d.includes(arg("prefix", "igaming-fraud"))).sort().map((name, i) => {
  const dir = path.join(root, name), sec = (fs.readFileSync(path.join(dir, "POSTS.md"), "utf8").match(/## YouTube\s*\n([\s\S]*?)(\n## |$)/) || [])[1] || "";
  const md = fs.readFileSync(path.join(dir, "POSTS.md"), "utf8"), tags = ((md.match(/\*\*Tags:\*\*\s*(.+)/) || [])[1] || "").split(",").map((x) => x.trim()).filter(Boolean);
  return { n: i + 1, name, dir, tags, title: ((sec.match(/\*\*Title:\*\*\s*(.+)/) || [])[1] || "").trim(), desc: ((sec.match(/\*\*Description:\*\*\s*\n([\s\S]*)/) || [])[1] || "").trim(), video: path.join(dir, name + ".mp4"), thumb: path.join(dir, "thumbnail.png"), srt: path.join(dir, name + ".en.srt"), rec: path.join(dir, "PUBLISHED-youtube-series.json") };
});
for (const e of eps) { const old = path.join(e.dir, "PUBLISHED-youtube.json"); if (!fs.existsSync(e.rec) && fs.existsSync(old)) { const o = JSON.parse(fs.readFileSync(old, "utf8")); if (o.video_id) e.live = { episode: e.n, video_id: o.video_id, url: "https://www.youtube.com/watch?v=" + o.video_id, privacyStatus: o.privacyStatus, uploaded: o.uploaded, thumbnail: true }; } }
const load = (f) => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {}, save = (f, o) => fs.writeFileSync(f, JSON.stringify(o, null, 2) + "\n");
const OLD_EP1 = "https://www.youtube.com/watch?v=hWYM1fS9om8";
const describe = (e, pl) => { const ep1 = load(eps[0].rec).url || (eps[0].live && eps[0].live.url); let d = e.desc.split("\n").filter((l) => !(e.n === 1 && l.includes(OLD_EP1))).join("\n"); if (e.n > 1) d = d.replace(OLD_EP1, ep1 || "(episode 1 link)"); return d.replace(/\n(#[^\n]*)$/, `\nWatch the whole series: ${pl ? "https://www.youtube.com/playlist?list=" + pl : "(playlist link)"}\n\n$1`); };
for (const e of eps) {
  for (const f of [e.video, e.thumb, e.srt]) if (!fs.existsSync(f)) die(`missing ${f}`);
  const d = describe(e, "x".repeat(34));
  if (!e.title || e.title.length > 100) die(`${e.name}: bad title`); if (!e.desc || Buffer.byteLength(d) > 4900 || /[<>]/.test(e.title + d)) die(`${e.name}: bad description`); if (/CHAPTERS/.test(d)) die(`${e.name}: chapters missing`);
  if (fs.statSync(e.thumb).size > 2e6) die(`${e.name}: thumbnail over 2 MB`); if (e.tags.join(",").length > 480) die(`${e.name}: tags too long`);
  console.log(`${String(e.n).padStart(2)}. ${e.title}  [${(fs.statSync(e.video).size / 1e6).toFixed(0)} MB · ${e.tags.length} tags${load(e.rec).url || e.live ? " · already up: " + (load(e.rec).url || e.live.url) : ""}]`);
}
if (has("files-only")) { console.log("files OK (no key used)"); process.exit(0); }
const { YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN } = process.env;
if (!YT_CLIENT_ID || !YT_CLIENT_SECRET || !YT_REFRESH_TOKEN) die("set YT_CLIENT_ID, YT_CLIENT_SECRET and YT_REFRESH_TOKEN");
let tok, exp = 0; const auth = async () => { if (Date.now() > exp) { const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({ client_id: YT_CLIENT_ID, client_secret: YT_CLIENT_SECRET, refresh_token: YT_REFRESH_TOKEN, grant_type: "refresh_token" }) }), j = await r.json().catch(() => ({})); if (!j.access_token) die(`key refused: ${j.error || r.status}`); tok = j; exp = Date.now() + 45 * 6e4; } return { Authorization: "Bearer " + tok.access_token }; };
const api = async (m, u, body, type = "application/json; charset=UTF-8") => { const r = await fetch(u, { method: m, headers: { ...(await auth()), ...(body ? { "Content-Type": type } : {}) }, body: body && type.startsWith("application/json") ? JSON.stringify(body) : body }), t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch {} if (!r.ok) { const e = new Error(`${r.status} ${(j.error && j.error.message) || t.slice(0, 200)}`); e.reason = j.error && j.error.errors && j.error.errors[0] && j.error.errors[0].reason; throw e; } return j; };
const Y = "https://www.googleapis.com/youtube/v3", U = "https://www.googleapis.com/upload/youtube/v3";
const me = ((await api("GET", `${Y}/channels?part=snippet&mine=true`)).items || [])[0]; if (!me) die("this key has no YouTube channel");
console.log(`\nkey belongs to: ${me.snippet.title} (${me.id})`); if (me.id !== CHANNEL) die(`wrong channel: expected ${CHANNEL}. Nothing was uploaded.`);
const canCC = /youtube\.force-ssl/.test(tok.scope); if (!canCC) console.log("note: this key can't upload subtitles (needs the youtube.force-ssl scope)");
if (!PUBLISH) { console.log("dry run OK. Add --publish to upload."); process.exit(0); }
let pl = load(plRec); if (pl.channel && pl.channel !== CHANNEL) die("playlist record is for another channel");
if (!pl.id) { const j = await api("POST", `${Y}/playlists?part=snippet,status`, { snippet: { title: PL.title, description: PL.description, defaultLanguage: "en" }, status: { privacyStatus: PRIV } }); pl = { id: j.id, channel: CHANNEL, url: "https://www.youtube.com/playlist?list=" + j.id }; save(plRec, pl); console.log("playlist:", pl.url); }
let problems = 0;
for (const e of eps) {
  if (ONLY.length && !ONLY.includes(e.n)) continue; const r = fs.existsSync(e.rec) ? load(e.rec) : (e.live ? { ...e.live, channel: CHANNEL } : {}); if (r.channel && r.channel !== CHANNEL) die(`${e.name}: already uploaded to ${r.channel}`);
  try {
    if (r.video_id) { const own = ((await api("GET", `${Y}/videos?part=snippet,status&id=${r.video_id}`)).items || [])[0]; if (!own || own.snippet.channelId !== CHANNEL) throw new Error(`recorded video ${r.video_id} is not on this channel`); }
    if (!r.video_id) {
      const size = fs.statSync(e.video).size, s = await fetch(`${U}/videos?uploadType=resumable&part=snippet,status`, { method: "POST", headers: { ...(await auth()), "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Length": String(size), "X-Upload-Content-Type": "video/mp4" }, body: JSON.stringify({ snippet: { title: e.title, description: describe(e, pl.id), tags: e.tags, categoryId: "27", defaultLanguage: "en", defaultAudioLanguage: "en" }, status: { privacyStatus: PRIV, selfDeclaredMadeForKids: false, embeddable: true } }) });
      const loc = s.headers.get("location"); if (!s.ok || !loc) { const t = await s.text(); const er = new Error(`upload refused: ${s.status} ${t.slice(0, 300)}`); er.stop = true; throw er; }
      const u = await fetch(loc, { method: "PUT", headers: { ...(await auth()), "Content-Type": "video/mp4", "Content-Length": String(size) }, body: fs.readFileSync(e.video) }), v = await u.json().catch(() => ({})); if (!u.ok || !v.id) { const er = new Error(`upload failed: ${u.status} ${JSON.stringify(v.error || v).slice(0, 300)}`); er.stop = true; throw er; }
      Object.assign(r, { episode: e.n, channel: CHANNEL, video_id: v.id, url: "https://www.youtube.com/watch?v=" + v.id, privacyStatus: v.status && v.status.privacyStatus, uploaded: new Date().toISOString() }); save(e.rec, r); console.log(`${e.n}. uploaded ${r.url} (${r.privacyStatus})`);
    }
    const step = async (k, f) => { if (r[k] === true) return; try { await f(); r[k] = true; } catch (er) { r[k] = er.message; problems++; console.log(`${e.n}. ${k} FAILED: ${er.message}`); } save(e.rec, r); };
    await step("thumbnail", () => api("POST", `${U}/thumbnails/set?videoId=${r.video_id}&uploadType=media`, fs.readFileSync(e.thumb), "image/png"));
    if (canCC) await step("subtitles", () => { const b = "srt" + Date.now(); return api("POST", `${U}/captions?uploadType=multipart&part=snippet`, Buffer.concat([Buffer.from(`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ snippet: { videoId: r.video_id, language: "en", name: "English", isDraft: false } })}\r\n--${b}\r\nContent-Type: application/octet-stream\r\n\r\n`), fs.readFileSync(e.srt), Buffer.from(`\r\n--${b}--`)]), `multipart/related; boundary=${b}`); });
    // appended in episode order (a position past the end is refused); a brand-new playlist can answer 409 for a few seconds
    await step("playlist", async () => { const items = (await api("GET", `${Y}/playlistItems?part=snippet&maxResults=50&playlistId=${pl.id}`)).items || []; if (items.some((i) => i.snippet.resourceId.videoId === r.video_id)) return; for (let k = 0; ; k++) { try { return await api("POST", `${Y}/playlistItems?part=snippet`, { snippet: { playlistId: pl.id, resourceId: { kind: "youtube#video", videoId: r.video_id } } }); } catch (er) { if (k >= 4 || !/^(409|5\d\d)/.test(er.message)) throw er; await new Promise((ok) => setTimeout(ok, 5000 * (k + 1))); } } });
    console.log(`${e.n}. done: thumbnail ${r.thumbnail === true ? "ok" : "no"}, subtitles ${r.subtitles === true ? "ok" : "no"}, playlist ${r.playlist === true ? "ok" : "no"}`);
  } catch (er) { console.log(`${e.n}. STOPPED: ${er.message}`); if (/quota|uploadLimit/i.test(er.message)) console.log("YouTube's daily limit was reached. Run the same command again tomorrow; finished episodes are skipped."); process.exit(2); }
}
console.log(problems ? `finished with ${problems} problem(s); run again to retry those steps` : "all done"); process.exit(problems ? 3 : 0);
