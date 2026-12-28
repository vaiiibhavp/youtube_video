// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look. No character or presenter: the diagrams and props carry the story.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1400): the diagrams and props · paper-strip captions (y ~1510) · y 1600-1920 stays clear for the app's own buttons.
// Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: how to evaluate a third-party iGaming integration (topic sheet row 17): six tests, five suppliers in a row, the fix.
(function () {
  const W = 1080, H = 1920;
  const cv = document.getElementById("c");
  const ctx = cv.getContext("2d");
  // ---------- palette: paper ----------
  const C = {
    cream: "#E7E1D6", creamDk: "#CBC3B6", card: "#FAF6EE", card2: "#F1EBDF", ink: "#1E1A18", ink2: "#5B534C", ink3: "#958B80",
    rose: "#C98385", roseDk: "#B56E71", terra: "#C86A4C", terraDk: "#2A140F",
    red: "#D9472B", yellow: "#FFD21F", amber: "#F2A23A", green: "#3E9B6A", blue: "#6E8FE8", lilac: "#B9A3F0", teal: "#2E8B86"
  };
  const F = {
    title: (px) => `400 ${px}px Anton, "Bebas Neue", Impact, sans-serif`,
    ui: (w, px) => `${w} ${px}px Fredoka, Inter, "Helvetica Neue", Arial, sans-serif`
  };
  // ---------- per-reel framing content ----------
  const BRAND = "Inside iGaming Tech";
  const KICKER = "SUPPLIER CHECK";
  const HEAD = [
    ["43 MINUTES OFFLINE.", "PROMISE KEPT."], ["6 TESTS", "BEFORE YOU SIGN"], ["TEST 1: UPTIME", "ASK FOR THE HISTORY"],
    ["TEST 2: THE API", "SEND ONE BET TWICE"], ["TEST 3: VISIBILITY", "BREAK IT ON PURPOSE"], ["TEST 4: YOUR DATA", "DOES IT MATCH?"],
    ["TEST 5: SECURITY", "CAN IT BE FAKED?"], ["TEST 6: SUPPORT", "CALL SATURDAY NIGHT"], ["WHAT THE DEMO", "WON'T SHOW YOU"],
    ["5 SMALL GAPS", "1 BIG HOLE"], ["THE FIX:", "PLAN FOR ONE TO DIE"], ["99.9% ISN'T", "A GUARANTEE"],
    ["PICKING A SUPPLIER?", "RUN THESE 6 TESTS"], ["43 MINUTES.", "PROMISE KEPT."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "cream", "cream", "rose", "rose", "cream", "rose", "cream", "terra"];
  // ---------- math ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const backOut = (x, s = 1.3) => { x = clamp(x); const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
  const expOut = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(x)));
  const inOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- timeline from script + real word timings ----------
  const WPS = 2.4, GAP = 0.8, LEAD = 0.6;
  const lines = window.LINES.map((raw, i) => {
    let inKey = false;
    const words = raw.split(/\s+/).map((tk) => {
      const open = tk.startsWith("*"), close = /\*[.,:?!]*$/.test(tk) && tk.includes("*", open ? 1 : 0);
      if (open) inKey = true;
      const w = { w: tk.replace(/\*/g, ""), key: inKey };
      if (close) inKey = false;
      return w;
    });
    return { i, words };
  });
  let tt0 = LEAD;
  lines.forEach((L, li) => {
    const real = window.WORDS && window.WORDS[li];
    if (real) {
      L.words.forEach((w, k) => { w.t0 = real[k].t0; w.t1 = real[k].t1; });
      L.t0 = L.words[0].t0; L.t1 = L.words[L.words.length - 1].t1;
    } else {
      L.t0 = tt0;
      const weights = L.words.map((w) => 0.55 + w.w.length * 0.075 + (/[.,:?!]$/.test(w.w) ? 0.25 : 0));
      const total = L.words.length / WPS, sum = weights.reduce((a, b) => a + b, 0);
      let c = tt0;
      L.words.forEach((w, k) => { w.t0 = c; c += (weights[k] / sum) * total; w.t1 = c - 0.04; });
      L.t1 = c; tt0 = c + GAP;
    }
    L.d = L.t1 - L.t0;
  });
  const DUR = window.VO_DUR || lines[lines.length - 1].t1 + 2.6;
  window.DUR = DUR;
  window.LINE_T = lines.map((l) => [l.t0, l.t1]);
  // time of the first word in line i matching a prefix (falls back to a fraction of the line)
  const wt = (i, word, frac = 0.5) => { const w = lines[i].words.find((x) => x.w.toLowerCase().startsWith(word.toLowerCase())); return w ? w.t0 : lines[i].t0 + lines[i].d * frac; };

  // caption chunks: <= 2 words / 16 chars, break after punctuation (the reference shows two words at a time)
  lines.forEach((L) => {
    L.chunks = []; let cur = [];
    L.words.forEach((w, k) => {
      cur.push(w);
      const chars = cur.map((x) => x.w).join(" ").length;
      if (/[.,:?!]$/.test(w.w) || cur.length >= 2 || chars >= 16 || k === L.words.length - 1) { L.chunks.push(cur); cur = []; }
    });
  });
  window.CUES = () => lines.flatMap((l) => l.chunks.map((c, k) => ({ t0: c[0].t0, t1: k < l.chunks.length - 1 ? l.chunks[k + 1][0].t0 : l.t1 + 0.6, text: c.map((w) => w.w).join(" ") })));



  // scene k covers line k
  const SCN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };

  // ---------- cue times (shared by picture and sound) ----------
  const Q = {};
  // time of the n-th word in line i that starts with `word`
  const wn = (i, word, n = 1) => { const w = lines[i].words.filter((x) => x.w.toLowerCase().startsWith(word.toLowerCase()))[n - 1]; return w ? w.t0 : lines[i].t0 + lines[i].d * 0.5; };
  Q.every0 = wn(0, "month"); Q.kept0 = wn(0, "kept");
  Q.six1 = wn(1, "Six"); Q.five1 = wn(1, "five"); Q.hours1 = wn(1, "hours");
  Q.perfect2 = wn(2, "perfect"); Q.thirty2 = wn(2, "thirty"); Q.f43 = wn(2, "43"); Q.min2 = Q.f43; Q.hist2 = wn(2, "Ask"); Q.miss2 = wn(2, "miss"); Q.credit2 = wn(2, "bill"); Q.bets2 = wn(2, "lost");
  Q.api3 = wn(3, "API"); Q.copy3 = wn(3, "test", 1); Q.send3 = wn(3, "send"); Q.twice3 = wn(3, "twice"); Q.once3 = wn(3, "once");
  { const L = lines[3].words, k = L.findIndex((x) => x.w.startsWith("copy")); if (k > 0) Q.copy3 = L[k - 1].t0; }
  Q.break4 = wn(4, "Break"); Q.can4 = wn(4, "Can"); Q.where4 = wn(4, "failed"); Q.trace4 = wn(4, "trace"); Q.sys4 = wn(4, "both");
  Q.export5 = wn(5, "Export"); Q.match5 = wn(5, "match"); Q.take5 = wn(5, "take"); Q.leave5 = wn(5, "all");
  Q.signed6 = wn(6, "signed"); Q.fake6 = wn(6, "fake"); Q.win6 = wn(6, "win"); Q.swap6 = wn(6, "swap"); Q.stolen6 = wn(6, "stolen"); Q.off6 = wn(6, "without");
  Q.sat7 = wn(7, "Saturday"); Q.time7 = wn(7, "Time"); Q.answer7 = wn(7, "answer");
  Q.show8 = wn(8, "show"); Q.say8 = wn(8, "Say"); Q.five8 = wn(8, "five"); Q.n998 = wn(8, "99.9"); Q.down8 = wn(8, "one"); Q.fails8 = wn(8, "fails");
  Q.five9 = wn(9, "five"); Q.three9 = wn(9, "three"); Q.hours9 = wn(9, "hours"); Q.month9 = wn(9, "Every");
  Q.limit10 = wn(10, "limit"); Q.backup10 = wn(10, "backup"); Q.dies10 = wn(10, "dies"); Q.hide10 = wn(10, "hide"); Q.site10 = wn(10, "whole");
  Q.isnt11 = wn(11, "isn't"); Q.f43v = wn(11, "43"); Q.plan11 = wn(11, "plan");
  Q.save12 = wn(12, "Save"); Q.which12 = wn(12, "Which"); Q.fail12 = wn(12, "fail"); Q.tell12 = wn(12, "Tell");
  Q.last = lines[13].t0; Q.promise13 = wn(13, "promise");

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && ![8, 9, 11, 13].includes(k)) ev(sceneStart(k), "whoosh"); });
  ev(0.02, "grains", { dur: 1.0 }); ev(Q.every0, "pop"); ev(Q.kept0, "stamp");
  ev(Q.six1, "grains", { dur: 0.8 }); ev(Q.five1, "pop"); ev(Q.hours1, "alert");
  ev(Q.perfect2, "chime"); ev(Q.f43, "stamp"); ev(Q.hist2, "drawer"); ev(Q.credit2, "pop"); ev(Q.bets2, "drain");
  ev(Q.api3, "tick"); ev(Q.send3, "pop"); ev(Q.twice3, "pop"); ev(Q.once3, "lock");
  ev(Q.break4, "hit"); ev(Q.where4, "tick"); ev(Q.trace4, "snap"); ev(Q.sys4, "chime");
  ev(Q.export5, "drawer"); ev(Q.match5 + 0.3, "alert"); ev(Q.take5, "pop"); ev(Q.leave5, "stamp");
  ev(Q.signed6, "lock"); ev(Q.win6, "stamp"); ev(Q.swap6, "drawer"); ev(Q.off6, "chime");
  ev(Q.sat7, "pop"); ev(Q.time7, "tick"); ev(Q.answer7, "chime");
  ev(lines[8].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[8].t0, "hit"); ev(Q.five8, "grains", { dur: 0.6 }); ev(Q.down8, "alert"); ev(Q.fails8, "stamp");
  ev(Q.five9, "stamp"); ev(Q.three9, "hit"); ev(Q.month9, "tick");
  ev(Q.limit10, "tick"); ev(Q.backup10, "snap"); ev(Q.dies10, "drain"); ev(Q.hide10, "pop"); ev(Q.site10, "chime");
  ev(lines[11].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[11].t0, "hit"); ev(Q.f43v, "snap"); ev(Q.plan11, "chime");
  ev(Q.save12, "snap"); ev(Q.which12, "pop"); ev(Q.fail12, "tick");
  ev(Q.last, "whoosh"); ev(Q.promise13, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  // ---------- paper kit ----------
  const GRAIN_C = (function () {
    const g = document.createElement("canvas"); g.width = g.height = 256;
    const x = g.getContext("2d"); const img = x.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (rnd(i * 0.37) - 0.5) * 255 * 0.9 + (rnd(Math.floor(i / 1024) * 3.3) - 0.5) * 40;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    return g;
  })();
  const GRAIN = ctx.createPattern(GRAIN_C, "repeat");
  // long paper fibres, drawn once
  const FIBRE_C = (function () {
    const g = document.createElement("canvas"); g.width = W; g.height = H; const x = g.getContext("2d");
    for (let i = 0; i < 520; i++) {
      const px = rnd(i * 1.3) * W, py = rnd(i * 2.7 + 5) * H, L = 8 + rnd(i * 3.1) * 26, an = rnd(i * 4.9) * Math.PI * 2;
      x.strokeStyle = rnd(i * 6.1) > 0.5 ? "rgba(110,90,70,0.06)" : "rgba(255,252,244,0.14)"; x.lineWidth = 1 + rnd(i * 7.3);
      x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(an + 0.2) * L * 0.5, py + Math.sin(an + 0.2) * L * 0.5, px + Math.cos(an) * L, py + Math.sin(an) * L); x.stroke();
    }
    return g;
  })();
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function poly(pts) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); }
  // fill the current path as paper: drop shadow + flat colour + grain
  function pfill(color, sh = 1, grain = 0.10) {
    ctx.save();
    if (sh) { ctx.shadowColor = "rgba(45,22,10,0.30)"; ctx.shadowBlur = 12 * sh; ctx.shadowOffsetY = 6 * sh; ctx.shadowOffsetX = 2 * sh; }
    ctx.fillStyle = color; ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.globalAlpha *= grain; ctx.globalCompositeOperation = "overlay"; ctx.fillStyle = GRAIN; ctx.fill();
    ctx.restore();
  }
  function txt(s, x, y, font, color, align = "left", a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "alphabetic"; ctx.fillText(s, x, y); ctx.restore();
  }
  // a torn edge polyline from (x0,y0) to (x1,y1) with jitter perpendicular to it
  function tornPts(x0, y0, x1, y1, n, amp, seed) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n, j = (rnd(seed + i * 1.7) - 0.5) * 2 * amp;
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
      pts.push([x0 + dx * k + (-dy / L) * j, y0 + dy * k + (dx / L) * j]);
    }
    return pts;
  }
  // a paper card: rounded, slightly rotated, shadowed
  function pcard(cx, cy, w, h, rot = 0, color = C.card, r = 18, a = 1, sh = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, r); pfill(color, sh);
    ctx.restore();
  }
  // a word on its own paper strip; returns its width
  function strip(s, cx, cy, px, color = C.ink, bg = C.card, rot = 0, a = 1, font = null) {
    ctx.save(); ctx.font = font || F.ui(600, px); const w = ctx.measureText(s).width + px * 0.5, h = px * 1.22;
    if (a > 0) {
      ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
      ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); pfill(bg, 0.6, 0.08);
      ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, 0, px * 0.06);
    }
    ctx.restore(); return w;
  }
  const measure = (s, font) => { ctx.save(); ctx.font = font; const w = ctx.measureText(s).width; ctx.restore(); return w; };
  // heavy condensed title: fill + thick black outline + drop shadow
  function title(s, x, y, px, fill = "#FFFFFF", align = "center", a = 1, maxW = 960) {
    if (a <= 0 || !s) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    let p = px; ctx.font = F.title(p); while (ctx.measureText(s).width > maxW && p > 40) { p -= 2; ctx.font = F.title(p); }
    ctx.textAlign = align; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    ctx.lineWidth = p * 0.16; ctx.strokeStyle = "#141010"; ctx.strokeText(s, x, y);
    ctx.shadowColor = "transparent"; ctx.fillStyle = fill; ctx.fillText(s, x, y);
    ctx.restore();
  }
  const pop = (t, at, dur = 0.3) => (t <= at ? 0 : backOut(seg(t, at, at + dur)));
  // a strip of translucent paper tape
  function tape(x, y, w, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.rect(-w / 2, -15, w, 30); ctx.fillStyle = "rgba(250,244,226,0.72)"; ctx.fill(); ctx.globalAlpha *= 0.08; ctx.globalCompositeOperation = "overlay"; ctx.fillStyle = GRAIN; ctx.fill(); ctx.restore(); }
  // arrival: a prop grows in from 60% and squashes as it lands (a = its pop value, which overshoots past 1)
  function arrive(a, cx, cy) {
    const o = Math.max(0, Math.min(0.2, a - 1)), s = lerp(0.6, 1, clamp(a * 1.8));
    ctx.translate(cx, cy); ctx.scale(s * (1 + o * 0.8), s * (1 - o * 0.8)); ctx.translate(-cx, -cy);
  }
  // stop-motion "boil": positions snap at 12 fps with a tiny jitter, like hand-moved paper
  const boil = (t, seed, amp = 1.5) => { const f = Math.floor(t * 12); return [(rnd(f * 3.1 + seed) - 0.5) * amp, (rnd(f * 7.7 + seed) - 0.5) * amp]; };
  // a small paper starburst (asterisk) that turns slowly
  function spark(cx, cy, r, t, color = C.red, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(Math.floor(t * 6) * 0.12);
    for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); rr(-5, -r, 10, r, 5); pfill(color, 0.4, 0.06); }
    ctx.restore();
  }
  // check mark cut from paper
  function check(cx, cy, s, color = C.red, k = 1) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s * lerp(1.6, 1, clamp(k)), s * lerp(1.6, 1, clamp(k))); ctx.globalAlpha *= clamp(k * 2);
    poly([[-30, 0], [-12, 20], [32, -26], [38, -18], [-12, 34], [-38, 8]]); pfill(color, 0.5, 0.08);
    ctx.restore();
  }
  // phone mockup made of paper
  function phone(cx, cy, w, h, rot, a, drawScreen) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, w * 0.14); pfill("#1F1C1B", 1, 0.06);
    rr(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, w * 0.11); pfill(C.card2, 0, 0.1);
    rr(-w * 0.18, -h / 2 + 22, w * 0.36, 22, 11); ctx.fillStyle = "#1F1C1B"; ctx.fill();
    ctx.save(); rr(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, w * 0.11); ctx.clip(); drawScreen(w - 24, h - 24); ctx.restore();
    ctx.restore();
  }
  // a foil card pack (paper), tear 0..1
  function pack(cx, cy, w, h, price, tear, t, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); const sh = 0.4 + 0.25 * Math.sin(Math.floor(t * 12) * 0.4);
    g.addColorStop(0, C.blue); g.addColorStop(sh, C.lilac); g.addColorStop(1, "#F09A8E");
    rr(-w / 2, -h / 2 + tear * h * 0.12, w, h - tear * h * 0.12, 12); pfill(g, 0.8);
    if (tear < 0.5) { for (let i = 0; i < 9; i++) { ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.fillRect(-w / 2 + 8 + i * (w - 16) / 9, -h / 2 + 6, (w - 16) / 18, h * 0.06); } }
    else { ctx.save(); ctx.translate(-w / 2 + 10, -h / 2 - tear * 30); ctx.rotate(-0.35 * tear); rr(0, 0, w - 20, h * 0.1, 6); pfill(C.lilac, 0.6); ctx.restore(); }
    txt("CARD PACK", 0, h / 2 - h * 0.1, F.ui(700, Math.round(w * 0.12)), "rgba(255,255,255,0.92)", "center");
    ctx.save(); ctx.translate(w / 2 - w * 0.12, -h / 2 + h * 0.22); ctx.rotate(0.14);
    rr(-w * 0.2, -w * 0.12, w * 0.4, w * 0.24, 8); pfill(C.yellow, 0.5);
    txt(price, 0, w * 0.075, F.title(Math.round(w * 0.17)), C.ink, "center");
    ctx.restore(); ctx.restore();
  }
  // a graded card in a clear case (generic, no brand)
  function slab(cx, cy, w, h, rot, a = 1, label = "GRADED") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 12); pfill("#FFFFFF", 0.9);
    rr(-w / 2 + 10, -h / 2 + 10, w - 20, h * 0.16, 6); pfill(C.red, 0, 0.08);
    txt(label, 0, -h / 2 + 10 + h * 0.11, F.ui(700, Math.round(w * 0.1)), "#FFFFFF", "center");
    rr(-w / 2 + 16, -h / 2 + h * 0.22, w - 32, h * 0.7, 8); pfill(C.blue, 0, 0.1);
    ctx.beginPath(); ctx.arc(0, h * 0.08, w * 0.2, 0, 7); pfill(C.yellow, 0.4);
    ctx.restore();
  }
  // round push-pin
  function pin(x, y, color = C.red) { ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); pfill(color, 0.6, 0.05); ctx.beginPath(); ctx.arc(x - 4, y - 4, 4, 0, 7); ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fill(); }
  // ink stamp (rough rectangle outline + text)
  function stamp(s, x, y, color, k, rot = -0.1, px = 44) {
    if (k <= 0) return;
    const sc = lerp(1.7, 1, backOut(k));
    ctx.save(); ctx.globalAlpha *= clamp(k * 2) * 0.92; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.font = F.title(px); const w = ctx.measureText(s).width + 44;
    ctx.lineWidth = 6; ctx.strokeStyle = color; ctx.strokeRect(-w / 2, -px * 0.8, w, px * 1.6);
    ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, 0, 3);
    ctx.restore();
  }
  // SOURCE strip (every factual number)
  const SRC = (s, x, y, a = 1) => strip("Source: " + s, x, y, 22, C.ink2, C.card, -0.01, a, F.ui(500, 22));

  // ---------- backgrounds ----------
  function bgMode(mode, t) {
    if (mode === "terra") {
      const g = ctx.createRadialGradient(540, 900, 60, 540, 960, 1250);
      g.addColorStop(0, "#D27A57"); g.addColorStop(0.45, "#A44E35"); g.addColorStop(1, C.terraDk);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else if (mode === "rose") {
      ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
      const pts = [[0, 0], [W, 0], ...tornPts(W, 1690, 0, 1690, 40, 14, 5)];
      poly(pts); pfill(C.rose, 1.4, 0.12);
    } else {
      ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
      poly([[0, 0], ...tornPts(70, 0, 70, H, 60, 16, 11), [0, H]]); pfill(C.creamDk, 1, 0.12);
      poly([[W, 0], ...tornPts(W - 70, 0, W - 70, H, 60, 16, 23), [W, H]]); pfill(C.creamDk, 1, 0.12);
    }
    ctx.save(); ctx.globalAlpha = 0.16; ctx.globalCompositeOperation = "overlay"; ctx.fillStyle = GRAIN; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.drawImage(FIBRE_C, 0, 0);
  }
  function bg(t, n) {
    const t0 = sceneStart(SCN[n]);
    bgMode(BGS[n], t);
    if (n > 0 && BGS[n] !== BGS[n - 1]) {   // paper wipe: the old sheet slides away for 0.35 s
      const k = inOut(seg(t, t0, t0 + 0.35));
      if (k < 1) { ctx.save(); ctx.translate(-W * k, 0); ctx.rotate(-0.04 * k); bgMode(BGS[n - 1], t); ctx.restore(); }
    }
  }

  // ---------- header + headline ----------
  function header(t) {
    ctx.save();
    const bw = strip(BRAND, 0, -999, 28, C.ink, C.card, 0, 0, F.ui(700, 28));
    const x = 60 + bw / 2 + 30;
    ctx.save(); ctx.translate(...boil(t, 1, 1)); strip(BRAND, x, 80, 28, C.ink, C.card, -0.015, 1, F.ui(700, 28)); ctx.restore();
    rr(60, 64, 30, 30, 6); pfill(C.amber, 0.5);
    const kw = measure(KICKER, F.ui(600, 24)) + 12;
    strip(KICKER, W - 60 - kw / 2 - 10, 82, 24, "#FFFFFF", C.red, 0.02, 1, F.ui(600, 24));
    ctx.restore();
  }
  function headline(t, n, t0) {
    const hd = HEAD[n] || ["", ""];
    [0, 1].forEach((li) => {
      const line = hd[li]; if (!line) return;
      const px0 = 96, y = 225 + li * 100, maxW = 980;
      let p = px0; while (measure(line, F.title(p)) > maxW && p > 40) p -= 2;
      const words = line.split(" "), sp = measure(" ", F.title(p)), ws = words.map((w) => measure(w, F.title(p)));
      let x = 540 - (ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1)) / 2;
      words.forEach((w, wi) => {
        const k = n === 0 ? 1 : backOut(seg(t, t0 + li * 0.18 + wi * 0.07, t0 + li * 0.18 + wi * 0.07 + 0.32), 1.8);
        const cx = x + ws[wi] / 2;
        ctx.save(); ctx.translate(cx, y - p * 0.35); ctx.scale(lerp(0.4, 1, Math.min(1.2, k)), lerp(0.4, 1, Math.min(1.2, k))); ctx.rotate((1 - clamp(k)) * (wi % 2 ? 0.2 : -0.2)); ctx.translate(-cx, -(y - p * 0.35));
        title(w, cx, y, p, li ? C.yellow : "#FFFFFF", "center", clamp(k * 2), 2000);
        ctx.restore();
        x += ws[wi] + sp;
      });
    });
  }


  // ---------- captions: each word on its own paper strip, popping in when spoken; one red keyword ----------
  const CAP = { y: 1510, maxW: 940 };
  function captions(t) {
    let L = null;
    for (const l of lines) if (t >= l.t0 - 0.12 && t <= l.t1 + 0.5) L = l;
    if (!L) return;
    let ch = null;
    for (const c of L.chunks) if (t >= c[0].t0 - 0.08) ch = c;
    if (!ch) return;
    const exit = ch === L.chunks[L.chunks.length - 1] ? seg(t, L.t1 + 0.3, L.t1 + 0.5) : 0;
    const px = 60, font = F.ui(600, px), gap = 12;
    const ws = ch.map((w) => measure(w.w, font) + px * 0.5);
    const rows = [[]]; let cw = 0;
    ch.forEach((w, i) => { if (cw && cw + gap + ws[i] > CAP.maxW) { rows.push([]); cw = 0; } rows[rows.length - 1].push(i); cw += (cw ? gap : 0) + ws[i]; });
    rows.forEach((row, ri) => {
      const rw = row.reduce((s, i, j) => s + ws[i] + (j ? gap : 0), 0);
      let x = 540 - rw / 2;
      row.forEach((i) => {
        const w = ch[i], k = backOut(seg(t, w.t0 - 0.06, w.t0 + 0.14));
        const seed = L.i * 31 + i * 7;
        ctx.save(); ctx.translate(x + ws[i] / 2, CAP.y + ri * 84 + (1 - k) * 18); ctx.scale(lerp(0.7, 1, clamp(k)), lerp(0.7, 1, clamp(k)));
        strip(w.w, 0, 0, px, w.key ? C.red : C.ink, C.card, (rnd(seed) - 0.5) * 0.07, clamp(k * 1.5) * (1 - exit), font);
        ctx.restore();
        x += ws[i] + gap;
      });
    });
  }

  // ---------- story props ----------
  // red seal badge (like a sticker): big text + small text
  function seal(cx, cy, r, big, small, t, a = 1, px = null) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(Math.sin(Math.floor(t * 12) * 0.7) * 0.02);
    ctx.beginPath(); for (let i = 0; i < 32; i++) { const an = (i / 32) * Math.PI * 2, rr2 = i % 2 ? r : r * 0.92; ctx.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2); } ctx.closePath(); pfill(C.red, 1);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.stroke();
    title(big, 0, small ? r * 0.18 : r * 0.25, px || r * 0.62, "#FFFFFF", "center", 1, r * 1.6);
    if (small) { rr(-r * 0.75, r * 0.32, r * 1.5, r * 0.34, 6); pfill(C.yellow, 0.4); let sp = Math.round(r * 0.2); while (sp > 14 && measure(small, F.ui(700, sp)) > r * 1.4) sp -= 1; txt(small, 0, r * 0.57, F.ui(700, sp), C.ink, "center"); }
    ctx.restore();
  }
  function stepBadge(nm, x, y, on, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); pfill(on ? C.red : C.creamDk, 0.5);
    txt(String(nm), x, y + 12, F.ui(700, 34), "#FFFFFF", "center"); ctx.restore();
  }
  function coin(cx, cy, r, label, color, ink = C.ink, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); pfill(color, 0.7);
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,0.15)"; ctx.stroke();
    txt(label, cx, cy + r * 0.25, F.ui(700, Math.round(r * 0.7)), ink, "center");
    ctx.restore();
  }
  function tile(s, cx, cy, sz, rot, a = 1, xk = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-sz / 2, -sz / 2, sz, sz, 10); pfill("#F3E7CF", 0.8);
    if (xk > 0) { ctx.strokeStyle = "rgba(217,71,43,0.55)"; ctx.lineWidth = 9; ctx.lineCap = "round"; const e = sz * 0.42 * clamp(xk);
      ctx.beginPath(); ctx.moveTo(-e, -e); ctx.lineTo(e, e); ctx.moveTo(e, -e); ctx.lineTo(-e, e); ctx.stroke(); }
    txt(s, 0, sz * 0.18, F.ui(700, Math.round(sz * 0.42)), C.ink, "center");
    ctx.restore();
  }
  function doc(cx, cy, w, h, rot, head, a = 1, hl = false) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 6); pfill(hl ? "#FFF7D6" : C.card, 0.9);
    tape(0, -h / 2, Math.min(110, w * 0.45), 0.05);
    txt(head, 0, -h / 2 + 44, F.ui(700, 26), hl ? C.red : C.ink, "center");
    ctx.fillStyle = C.creamDk; for (let i = 0; i < 5; i++) ctx.fillRect(-w / 2 + 24, -h / 2 + 76 + i * 26, w - 48 - (i % 2) * 40, 8);
    ctx.restore();
  }
  function cross(cx, cy, s, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(lerp(1.5, 1, clamp(k)), lerp(1.5, 1, clamp(k))); ctx.globalAlpha *= clamp(k * 2);
    [0.785, -0.785].forEach((r) => { ctx.save(); ctx.rotate(r); rr(-s, -14, s * 2, 28, 10); pfill(C.red, 0.6, 0.06); ctx.restore(); });
    ctx.restore();
  }



  // ---------- machine-diagram props for this story ----------
  const REQS = ["login", "deposit", "launch", "spin", "payout", "login", "deposit", "spin"];
  const chip = (s, x, y, a = 1, bg = C.card, ink = C.ink, rot = 0, px = 22) => strip(s, x, y, px, ink, bg, rot, a, F.ui(700, px));
  // a dashed arrow with a packet riding it
  function arrow(x0, y0, x1, y1, t, a = 1, color = C.ink2, packet = true, spd = 1.2) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.setLineDash([4, 16]);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
    const an = Math.atan2(y1 - y0, x1 - x0);
    ctx.translate(x1, y1); ctx.rotate(an); poly([[6, 0], [-20, -14], [-20, 14]]); pfill(color, 0.3, 0.04);
    ctx.restore();
    if (packet) {
      const ph = (t * spd) % 1;
      ctx.save(); ctx.globalAlpha *= clamp(a) * clamp(Math.sin(ph * Math.PI) * 3);
      rr(lerp(x0, x1, ph) - 14, lerp(y0, y1, ph) - 10, 28, 20, 5); pfill(C.yellow, 0.4, 0.05); ctx.restore();
    }
  }
  // a paper card with a header band
  function panel(cx, cy, w, h, head, rot = 0, a = 1, band = C.ink, bg = C.card) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 16); pfill(bg, 1);
    tape(-w / 2 + 18, -h / 2 + 10, 90, -0.7);
    if (head) { ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, 56, [16, 16, 0, 0]); pfill(band, 0, 0.06);
      txt(head, 0, -h / 2 + 36, F.ui(700, 24), band === C.ink ? C.yellow : "#FFFFFF", "center"); }
    ctx.restore();
  }
  function exampleTag(x, y, a = 1) { strip("example", x, y, 20, C.ink2, "#FFF7D6", 0.04, a, F.ui(600, 20)); }
  // a small server box; heat 0..1 tints it red
  function server(cx, cy, w, t, i, a = 1, heat = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(cx - w / 2, cy - 26, w, 52, 10); pfill(heat > 0.5 ? "#7A3A2E" : C.ink2, 0.7, 0.06);
    for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(cx - w / 2 + 24 + j * 22, cy, 7, 0, 7); ctx.fillStyle = heat > 0.5 ? ((Math.floor(t * 10) + i + j) % 2 ? C.red : C.yellow) : (Math.floor(t * 6) + i + j) % 3 ? C.green : C.yellow; ctx.fill(); }
    ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(cx, cy - 4, w / 2 - 20, 8);
    ctx.restore();
  }
  // a paper on/off switch; on = 0..1
  function toggle(cx, cy, label, on, a = 1, w = 140, lpx = 28) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(cx - w / 2, cy - 30, w, 60, 30); pfill(on > 0.5 ? C.green : C.ink3, 0.5, 0.06);
    txt(on > 0.5 ? "ON" : "OFF", on > 0.5 ? cx - w * 0.16 : cx + w * 0.16, cy + 9, F.ui(700, 24), "#FFFFFF", "center");
    ctx.beginPath(); ctx.arc(lerp(cx + w / 2 - 30, cx - w / 2 + 30, 1 - on), cy, 24, 0, 7); pfill(C.card, 0.6, 0.05);
    if (label) txt(label, cx - w / 2 - 18, cy + 10, F.ui(700, lpx), on > 0.5 ? C.ink : C.ink3, "right");
    ctx.restore();
  }
  // a traffic line chart with a match-day spike, drawn up to prog (0..1)
  function traffic(x0, y0, w, h, t, prog, color = C.red, a = 1, spikeAt = 0.55, peak = 0.8) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.fillStyle = C.creamDk; ctx.fillRect(x0, y0 + h, w, 4);
    ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineJoin = "round"; ctx.beginPath();
    const N = 48, f = Math.floor(t * 12);
    for (let i = 0; i <= N * clamp(prog); i++) {
      const u = i / N, sp = u > spikeAt ? peak * (1 - Math.exp(-(u - spikeAt) * 16)) : 0;
      const v = 0.14 + 0.04 * Math.sin(u * 23) + sp + (rnd(i * 3.3 + (u > spikeAt ? f : 0)) - 0.5) * (u > spikeAt ? 0.07 : 0.03);
      const x = x0 + u * w, y = y0 + h - v * h;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke(); ctx.restore();
  }
  // a paper clock face; hand turns
  function clock(cx, cy, r, t, a = 1, color = C.ink, spd = 4) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); pfill(C.card, 0.6);
    ctx.lineWidth = r * 0.12; ctx.strokeStyle = color; ctx.stroke();
    ctx.translate(cx, cy); ctx.rotate(Math.floor(t * 12) / 12 * spd); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * 0.7); ctx.stroke();
    ctx.restore();
  }
  // a service box: mode "on" (green dot), "off" (dim), "hot" (red, shaking)
  function svc(cx, cy, w, h, label, sub, mode, t, a = 1, seed = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a) * (mode === "off" ? 0.72 : 1); arrive(a, cx, cy);
    ctx.translate(...boil(t, 500 + seed, mode === "hot" ? 6 : 1.5));
    rr(cx - w / 2, cy - h / 2, w, h, 14); pfill(mode === "hot" ? "#FBE0D8" : mode === "off" ? C.card2 : C.card, 0.8);
    if (mode === "hot") { ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(cx - w / 2, cy - h / 2, w, h, 14); ctx.stroke(); }
    txt(label, cx, cy + (sub ? -4 : 12), F.title(Math.min(36, w * 0.2)), mode === "hot" ? C.red : C.ink, "center");
    if (sub) txt(sub, cx, cy + 30, F.ui(600, 22), C.ink2, "center");
    ctx.beginPath(); ctx.arc(cx + w / 2 - 18, cy - h / 2 + 18, 8, 0, 7); ctx.fillStyle = mode === "on" ? C.green : mode === "hot" ? C.red : C.ink3; ctx.fill();
    ctx.restore();
  }
  // a bookmark glyph
  function bookmark(cx, cy, s, color = C.red) { ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); poly([[-14, -20], [14, -20], [14, 20], [0, 9], [-14, 20]]); pfill(color, 0.3, 0.04); ctx.restore(); }
  // a looping circular arrow (spinning)
  function loopArrow(cx, cy, r, t, color = C.green, a = 1, spd = 2) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(t * spd);
    ctx.lineWidth = r * 0.22; ctx.strokeStyle = color; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(0, 0, r, 0.3, Math.PI * 1.75); ctx.stroke();
    ctx.rotate(Math.PI * 1.75); poly([[r - r * 0.32, 0], [r + r * 0.32, 0], [r, r * 0.38]]); pfill(color, 0.2, 0.04);
    ctx.restore();
  }
  // request chips flowing along a straight path; bursty = clustered arrivals
  function flow(x0, y0, x1, y1, t, n, spd, a = 1, bursty = false, seed = 0) {
    if (a <= 0) return;
    for (let i = 0; i < n; i++) {
      let ph = (t * spd + i / n) % 1;
      if (bursty) ph = (t * spd + Math.floor(i / 3) / Math.ceil(n / 3) + (i % 3) * 0.12) % 1;
      const al = clamp(Math.sin(ph * Math.PI) * 4);
      chip(REQS[(i + seed) % REQS.length], lerp(x0, x1, ph), lerp(y0, y1, ph), a * al, i % 3 === 1 ? C.yellow : C.card, C.ink, (rnd(i + seed) - 0.5) * 0.1);
    }
  }
  // a success-rate line: flat high, then a drop at dropAt (0..1) by depth; drawn up to prog
  function rateLine(x0, y0, w, h, t, prog, dropAt = 0.6, depth = 0.4, color = C.green, a = 1, base = 0.9) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.fillStyle = C.creamDk; ctx.fillRect(x0, y0 + h, w, 4);
    ctx.lineWidth = 7; ctx.lineJoin = "round"; ctx.lineCap = "round";
    const N = 40, f = Math.floor(t * 12); let px = null, py = null;
    for (let i = 0; i <= N * clamp(prog); i++) {
      const u = i / N, d = u > dropAt ? depth * (1 - Math.exp(-(u - dropAt) * 22)) : 0;
      const v = base - d + (rnd(i * 2.3 + (u > dropAt ? f : 0)) - 0.5) * 0.03;
      const x = x0 + u * w, y = y0 + h - v * h;
      if (px !== null) { ctx.strokeStyle = u > dropAt + 0.02 ? C.red : color; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke(); }
      px = x; py = y;
    }
    ctx.restore();
  }
  // a horizontal bar with a label and value
  function hbar(x, y, w, frac, label, val, color, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x, y - 22, w, 44, 10); pfill(C.card2, 0, 0.04);
    if (frac > 0) { rr(x, y - 22, Math.max(20, w * frac), 44, 10); pfill(color, 0.3, 0.05); }
    ctx.restore();
    txt(label, x - 16, y + 10, F.ui(700, 28), C.ink, "right", a);
    txt(val, x + w * frac - 14, y + 10, F.ui(700, 26), "#FFFFFF", "right", a * clamp(frac * 4));
  }
  // a pager / phone alert bubble
  function bell(cx, cy, s, t, color = C.red, a = 1, shake = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(Math.sin(t * 40) * 0.18 * shake); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-30, 18); ctx.quadraticCurveTo(-28, -34, 0, -36); ctx.quadraticCurveTo(28, -34, 30, 18); ctx.lineTo(38, 26); ctx.lineTo(-38, 26); ctx.closePath(); pfill(color, 0.5, 0.05);
    ctx.beginPath(); ctx.arc(0, 32, 9, 0, 7); pfill(color, 0.3, 0.05);
    ctx.restore();
  }
  // a gauge dial (CPU/MEMORY), value 0..1, green
  function gauge(cx, cy, r, v, label, t, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.lineWidth = r * 0.28; ctx.lineCap = "round";
    ctx.strokeStyle = C.card2; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 2 * Math.PI); ctx.stroke();
    const vv = v + 0.02 * Math.sin(Math.floor(t * 12) * 1.3);
    ctx.strokeStyle = C.green; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, Math.PI + Math.PI * vv); ctx.stroke();
    ctx.restore();
    txt(Math.round(vv * 100) + "%", cx, cy - 6, F.title(40), C.ink, "center", a);
    txt(label, cx, cy + 36, F.ui(700, 24), C.ink2, "center", a);
  }
  const xmark = (cx, cy, s, k) => cross(cx, cy, s, k);
  // ---------- props for this reel: hour dial, labelled rack, test icons, sealed envelope, key ----------
  // an hour dial with `m` minutes filled in red
  function dial(cx, cy, r, m, t, a = 1, label = "MIN OFFLINE") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 700 + r, 1.4));
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); pfill(C.ink, 1.3); ctx.beginPath(); ctx.arc(0, 0, r * 0.93, 0, 7); pfill(C.card, 0.2);
    const e = -Math.PI / 2 + (m / 60) * Math.PI * 2;
    if (m > 0.2) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.9, -Math.PI / 2, e); ctx.closePath(); pfill(C.red, 0.3, 0.12); }
    for (let i = 0; i < 60; i++) { const an = (i / 60) * Math.PI * 2 - Math.PI / 2, l = i % 5 ? 0.86 : 0.8; ctx.strokeStyle = i <= m ? "rgba(255,255,255,0.75)" : C.ink2; ctx.lineWidth = i % 5 ? 4 : 8; ctx.beginPath(); ctx.moveTo(Math.cos(an) * r * l, Math.sin(an) * r * l); ctx.lineTo(Math.cos(an) * r * 0.9, Math.sin(an) * r * 0.9); ctx.stroke(); }
    ctx.save(); ctx.rotate(Math.floor(t * 12) / 12 * 2.2); rr(-4, -r * 0.88, 8, r * 0.88, 4); pfill(C.yellow, 0.4, 0.04); ctx.restore();
    ctx.save(); ctx.rotate(e + Math.PI / 2); rr(-8, -r * 0.8, 16, r * 0.8, 8); pfill(C.ink, 0.5, 0.04); ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.52, 0, 7); pfill(C.card, 0.8);
    txt(String(Math.round(m)), 0, r * 0.14, F.title(Math.round(r * 0.6)), C.red, "center"); txt(label, 0, r * 0.32, F.title(Math.round(r * 0.135)), C.ink, "center");
    ctx.restore();
  }
  // a server rack with its own label; hot = 1 means it's down
  function rack(cx, cy, w, h, label, t, a = 1, hot = 0, body = C.ink) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 950 + cx, hot ? 5 : 1.4));
    rr(-w / 2, -h / 2, w, h, 16); pfill(hot ? "#5A2A22" : body === C.blue ? "#3E569C" : body, 1.1, 0.06);
    let p = Math.min(40, Math.round(w * 0.2)); while (p > 18 && measure(label, F.title(p)) > w - 30) p -= 1;
    txt(hot ? "OFFLINE" : label, 0, -h / 2 + 50, F.title(p), hot ? "#FFB3A3" : body === C.blue ? "#FFFFFF" : C.yellow, "center");
    ctx.translate(-cx, -cy); const n = Math.max(1, Math.floor((h - 74) / 62)); for (let i = 0; i < n; i++) server(cx, cy - h / 2 + 100 + i * 62, w - 36, t, i + Math.round(cx), 1, hot);
    ctx.restore();
  }
  // a payment message in an envelope; signed = wax seal
  function envelope(cx, cy, w, label, t, a = 1, signed = true) {
    if (a <= 0) return;
    const h = w * 0.62;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 720 + w, 2));
    rr(-w / 2, -h / 2, w, h, 8); pfill(signed ? C.card : "#E9DFD0", 0.9);
    ctx.lineWidth = 4; ctx.strokeStyle = C.creamDk; ctx.beginPath(); ctx.moveTo(-w / 2 + 4, -h / 2 + 4); ctx.lineTo(0, -h * 0.02); ctx.lineTo(w / 2 - 4, -h / 2 + 4); ctx.stroke();
    txt(label, 0, h * 0.38, F.title(Math.round(w * 0.17)), signed ? C.ink : C.red, "center");
    if (signed) { ctx.beginPath(); ctx.arc(0, -h * 0.1, w * 0.12, 0, 7); pfill(G, 0.5); check(0, -h * 0.1, w * 0.0026, "#FFFFFF", 1); }
    ctx.restore();
  }
  // a paper key
  function keyg(cx, cy, s, color, t, a = 1, rot = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(Math.min(a, 1.2), cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 740 + s, 2)); ctx.rotate(rot); ctx.scale(s, s);
    ctx.beginPath(); ctx.roundRect(-30, -13, 135, 26, 6); ctx.rect(62, 8, 16, 30); ctx.rect(86, 8, 16, 38); ctx.moveTo(-16, 0); ctx.arc(-66, 0, 50, 0, 7); ctx.moveTo(-48, 0); ctx.arc(-66, 0, 18, 0, 7, true); pfill(color, 0.9);
    ctx.beginPath(); ctx.arc(-66, 0, 18, 0, 7); ctx.fillStyle = C.card; ctx.fill();
    ctx.restore();
  }
  // small icon for each of the six tests
  function glyph(i, cx, cy, s, t, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    if (i === 0) { ctx.scale(1, 1); clock(0, 0, 42, t, 1, C.red, 4); }
    else if (i === 1) { arrow(-60, -16, 60, -16, t, 1, C.teal, true, 1.8); arrow(60, 22, -60, 22, t, 1, C.red, true, 1.8); }
    else if (i === 2) lens(-6, -6, 32, 1);
    else if (i === 3) { for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.ellipse(0, 28 - j * 26, 46, 15, 0, 0, 7); pfill(j % 2 ? C.lilac : C.blue, 0.4); } }
    else if (i === 4) keyg(4, 0, 0.62, C.yellow, t, 1, -0.2);
    else bell(0, 0, 1, t, C.red, 1, 0.6);
    ctx.restore();
  }
  const smallX = (x, y, k) => { ctx.save(); ctx.translate(x, y); ctx.scale(0.42, 0.42); cross(0, 0, 66, k); ctx.restore(); };
  // ---------- props kept from earlier reels: slot reels, round record, wallet, bet / undo slips ----------
  const SYM = [["7", C.red], ["BAR", C.ink], ["★", C.amber], ["◆", C.blue], ["♣", C.green], ["7", C.red]];
  // three slot reels in a paper frame. spin = 1 rolling, 0 stopped on `res`; ice = 0..1 frozen tint
  function reels(cx, cy, w, t, a = 1, spin = 1, res = [0, 0, 0], ice = 0) {
    if (a <= 0) return;
    const h = w * 0.52, cw = w * 0.27;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy);
    rr(-w / 2, -h / 2, w, h, 20); pfill(C.red, 1);
    for (let r = 0; r < 3; r++) {
      const x = (r - 1) * w * 0.305;
      ctx.save(); rr(x - cw / 2, -h * 0.4, cw, h * 0.8, 12); ctx.fillStyle = C.card; ctx.fill(); ctx.clip();
      const pos = spin > 0 ? (Math.floor(t * 24) / 24 * (7 + r * 1.3)) % 6 : 0, ch = h * 0.62;
      for (let j = -2; j < 3; j++) {
        const f = spin > 0 ? pos % 1 : 0, id = spin > 0 ? (((Math.floor(pos) - j + r * 2) % 6) + 6) % 6 : (((res[r] - j) % 6) + 6) % 6;
        const [s, col] = SYM[id]; txt(s, x, (j + f) * ch + cw * 0.27, F.title(Math.round(s === "BAR" ? cw * 0.46 : cw * 0.78)), col, "center");
      }
      if (ice > 0) { ctx.fillStyle = `rgba(150,190,225,${0.5 * ice})`; ctx.fillRect(x - cw / 2, -h / 2, cw, h); }
      ctx.restore();
    }
    ctx.fillStyle = "rgba(255,210,31,0.9)"; ctx.fillRect(-w / 2 + 8, -3, w - 16, 5);
    if (ice > 0) { ctx.strokeStyle = `rgba(255,255,255,${0.85 * ice})`; ctx.lineWidth = 4; [[-0.42, -0.4, -0.2, -0.1, -0.3, 0.2], [0.1, -0.42, 0.02, 0, 0.14, 0.38], [0.44, -0.2, 0.3, 0.05, 0.4, 0.4]].forEach((p) => { ctx.beginPath(); ctx.moveTo(p[0] * w, p[1] * h); ctx.lineTo(p[2] * w, p[3] * h); ctx.lineTo(p[4] * w, p[5] * h); ctx.stroke(); }); }
    ctx.restore();
  }
  // a bet or undo slip. state: "" | "ghost" (dashed, see-through)
  function slip(cx, cy, w, kind, id, t, a = 1, state = "", rot = 0) {
    if (a <= 0) return;
    const h = w * 0.56, col = kind === "UNDO" ? C.blue : C.yellow, gh = state === "ghost";
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 900 + w, gh ? 4 : 1.5)); ctx.rotate(rot);
    if (gh) ctx.globalAlpha *= 0.72;
    rr(-w / 2, -h / 2, w, h, 12); pfill(gh ? "#EDE9FA" : col, gh ? 0.4 : 1);
    if (gh) { ctx.setLineDash([14, 10]); ctx.lineWidth = 5; ctx.strokeStyle = C.ink2; rr(-w / 2, -h / 2, w, h, 12); ctx.stroke(); ctx.setLineDash([]); }
    const ink = kind === "UNDO" && !gh ? "#FFFFFF" : C.ink;
    txt(kind, 0, -h * 0.02, F.title(Math.round(w * 0.27)), ink, "center"); txt(id, 0, h * 0.33, F.ui(700, Math.round(w * 0.14)), ink, "center");
    ctx.restore();
  }
  // the player's wallet: balance card; bad tints it red
  function wallet(cx, cy, w, val, t, a = 1, bad = 0, sub = "the player's balance") {
    if (a <= 0) return;
    const h = w * 0.68;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 940, bad > 0.5 ? 5 : 1.5));
    rr(-w / 2, -h / 2, w, h, 22); pfill(C.teal, 1.1);
    rr(-w / 2 + 14, -h / 2 + h * 0.3, w - 28, h * 0.62, 14); pfill(bad > 0.5 ? "#FBE0D8" : C.card, 0.2, 0.05);
    txt("WALLET", 0, -h / 2 + h * 0.21, F.title(Math.round(w * 0.13)), "#FFFFFF", "center");
    txt(val, 0, h * 0.21, F.title(Math.round(w * 0.24)), bad > 0.5 ? C.red : C.ink, "center");
    txt(sub, 0, h * 0.355, F.ui(600, Math.max(19, Math.round(w * 0.062))), C.ink2, "center");
    ctx.restore();
  }
  // game server: tall rack box with blinking lights
  function gserver(cx, cy, w, h, t, a = 1, hot = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 950, 1.4)); 
    rr(-w / 2, -h / 2, w, h, 18); pfill(C.ink, 1.1, 0.06);
    txt("GAME SERVER", 0, -h / 2 + 52, F.title(Math.min(40, w * 0.15)), C.yellow, "center");
    ctx.translate(-cx, -cy); const n = Math.max(1, Math.floor((h - 86) / 64)); for (let i = 0; i < n; i++) server(cx, cy - h / 2 + 104 + i * 64, w - 44, t, i, 1, hot);
    ctx.restore();
  }
  // round record: ticket with rows; ks = progress of each row (0 hidden .. 1)
  function record(cx, cy, w, t, rows, ks, a = 1, rot = 0, head = "ROUND #77", band = C.ink) {
    if (a <= 0) return;
    const rh = 92, h = 76 + rows.length * rh + 14;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 960 + w, 1.2)); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 14); pfill(C.card, 1.1); tape(0, -h / 2 - 2, 120, 0.04);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, 68, [14, 14, 0, 0]); pfill(band, 0, 0.05); txt(head, 0, -h / 2 + 49, F.title(40), band === C.ink ? C.yellow : "#FFFFFF", "center");
    rows.forEach(([l, v, col], i) => {
      const y = -h / 2 + 76 + rh * (i + 0.5), k = clamp(ks[i]);
      ctx.fillStyle = C.creamDk; if (i) ctx.fillRect(-w / 2 + 24, y - rh / 2, w - 48, 3);
      txt(l, -w / 2 + 34, y + 14, F.ui(700, 36), C.ink2, "left");
      if (k > 0) { ctx.save(); ctx.translate(w / 2 - 34, y + 15); const s = lerp(1.6, 1, backOut(k)); ctx.scale(s, s); txt(v, 0, 0, F.title(44), col || C.ink, "right", k * 2); ctx.restore(); }
      else { ctx.setLineDash([8, 10]); ctx.lineWidth = 4; ctx.strokeStyle = C.creamDk; ctx.beginPath(); ctx.moveTo(w / 2 - 170, y + 10); ctx.lineTo(w / 2 - 34, y + 10); ctx.stroke(); ctx.setLineDash([]); }
    });
    ctx.restore();
  }
  // wifi signal glyph; off = 0..1 greys it and adds a cross
  function wifi(cx, cy, s, t, off = 0, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s); ctx.lineCap = "round"; ctx.lineWidth = 15;
    const lit = off > 0.5 ? 0 : 1 + Math.floor(t * 4) % 3;
    [26, 54, 82].forEach((r, i) => { ctx.beginPath(); ctx.arc(0, 40, r, Math.PI * 1.25, Math.PI * 1.75); ctx.strokeStyle = i < lit ? C.green : C.ink3; ctx.stroke(); });
    ctx.beginPath(); ctx.arc(0, 40, 11, 0, 7); ctx.fillStyle = off > 0.5 ? C.ink3 : C.green; ctx.fill();
    ctx.restore(); cross(cx, cy, 56 * s, off);
  }
  // a playing card
  function pcardFace(cx, cy, w, r, s, t, a = 1, rot = 0, back = false) {
    if (a <= 0) return;
    const h = w * 1.4, red = s === "♥" || s === "♦";
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 970 + cx, 1.3)); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 14); pfill(back ? C.blue : "#FFFFFF", 1);
    if (back) { ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,0.7)"; rr(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 8); ctx.stroke(); }
    else { txt(r, 0, 2, F.title(Math.round(w * 0.56)), red ? C.red : C.ink, "center"); txt(s, 0, h * 0.34, F.ui(700, Math.round(w * 0.4)), red ? C.red : C.ink, "center"); }
    ctx.restore();
  }
  function lens(cx, cy, r, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.save(); ctx.rotate(0.75); rr(r, -15, r * 1.2, 30, 12); pfill(C.ink2, 0.8); ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = "rgba(255,255,255,0.22)"; ctx.fill(); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  // slot phone: used in the hook, the show, the verdict
  function slotPhone(cx, cy, w, h, t, a, spin, ice, res, band, rot = 0) {
    phone(cx, cy, w, h, rot, a, (ww, hh) => {
      ctx.fillStyle = C.ink2; ctx.fillRect(-ww / 2, -hh / 2, ww, hh);
      txt("SLOT", 0, -hh * 0.3, F.title(Math.round(ww * 0.2)), C.yellow, "center");
      reels(0, -hh * 0.03, ww * 0.92, t, 1, spin, res, ice);
      ctx.save(); rr(-ww * 0.4, hh * 0.24, ww * 0.8, hh * 0.14, 20); pfill(ice > 0.5 ? C.ink3 : C.green, 0.4, 0.05); ctx.restore();
      if (ice > 0.5) loopArrow(-ww * 0.26, hh * 0.31, ww * 0.055, t, "#FFFFFF", 1, 5);
      txt(band, ice > 0.5 ? ww * 0.06 : 0, hh * 0.33, F.title(Math.round(ww * 0.11)), "#FFFFFF", "center");
    });
  }
  const mv = (k, x0, y0, x1, y1, arc = 0) => [lerp(x0, x1, inOut(k)), lerp(y0, y1, inOut(k)) - Math.sin(clamp(k) * Math.PI) * arc];
  const tk = (t, at, d = 0.3) => seg(t, at - 0.08, at - 0.08 + d);
  const G = C.green;

  // ---------- scenes (one per voice line, drawn for the full stage y 350-1400) ----------
  const TESTS = ["UPTIME", "API", "VISIBILITY", "DATA", "SECURITY", "SUPPORT"];
  const testSeal = (n, x, y, t, a, r = 74) => seal(x, y, r, String(n), "TEST", t, a, r * 0.88);
  const scenes = [
    // 0: hook — an hour dial fills to 43 red minutes; the promise card is stamped KEPT
    (t, S) => {
      const k = lerp(0.35, 1, inOut(seg(t, 0, 1.15))), pk = tk(t, Q.kept0, 0.25);
      dial(540, 690, 300, 43 * k, t, 1, "MIN OFFLINE");
      rack(140, 1010, 190, 160, "SUPPLIER", t, 1, pk > 0.5 ? 0 : 1); rack(905, 1010, 190, 160, "SUPPLIER", t, 1, pk > 0.5 ? 0 : 1);
      strip("EVERY MONTH", 540, 1030, 62, "#FFFFFF", C.red, -0.02, pop(t, Q.every0 - 0.08, 0.3), F.title(62));
      panel(540, 1220, 800, 260, "THE SUPPLIER'S PROMISE", 0.008, 1, C.ink);
      txt("99.9% UPTIME", 175, 1295, F.title(88), C.ink, "left");
      stamp("KEPT", 790, 1262, G, pk, -0.1, 84); if (pk <= 0) loopArrow(810, 1262, 42, t, C.amber, 1, 4);
      SRC("Google SRE · Microsoft (30-day month)", 540, 1385, 1);
    },
    // 1: promise — six test cards, then five good suppliers still going dark
    (t, S) => {
      TESTS.forEach((s, i) => { const x = 215 + (i % 3) * 312, y = 465 + Math.floor(i / 3) * 205, k = pop(t, Q.six1 - 0.1 + i * 0.13, 0.3);
        ctx.save(); ctx.translate(...boil(t, 30 + i, 2)); pcard(x, y, 288, 176, (rnd(i) - 0.5) * 0.05, C.card, 16, k); stepBadge(i + 1, x - 98, y - 44, true, k); txt(s, x, y + 52, F.title(50), C.ink, "center", k); glyph(i, x + 40, y - 38, 0.8, t, k); ctx.restore(); });
      const h = tk(t, Q.hours1, 0.25), n5 = Math.max(0, pop(t, Q.five1 - 0.15, 0.3));
      const pre = clamp(1 - n5); if (pre > 0) { rack(250, 1040, 330, 270, "YOUR PLATFORM", t, pre); rack(800, 1040, 330, 270, "SUPPLIER", t, pre, 0, C.blue); arrow(430, 1000, 625, 1000, t, pre, C.ink2, true, 1.8); arrow(625, 1080, 430, 1080, t + 0.4, pre, C.ink2, true, 1.8); }
      for (let i = 0; i < 5; i++) { const k = pop(t, Q.five1 - 0.1 + i * 0.09, 0.28), x = 150 + i * 190; rack(x, 960, 172, 200, "GOOD", t, k, h > 0.4 && (Math.floor(t * 5) + i) % 5 < 3 ? 1 : 0); if (i < 4) arrow(x + 88, 960, x + 104, 960, t, k, C.ink2, false); check(x + 4, 1100, 0.5, G, k * (1 - h)); }
      strip("HOURS OFFLINE", 520, 1245, 130, "#FFFFFF", C.red, -0.025, pop(t, Q.hours1 - 0.08, 0.3), F.title(130));
    },
    // 2: test one — the promise, the 30-day strip, the outage history, credit vs lost bets
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), m = tk(t, Q.min2, 0.3), hi = Math.max(0, pop(t, Q.hist2 - 0.15, 0.35)), ms = tk(t, Q.miss2, 0.3), cr = pop(t, Q.credit2 - 0.15, 0.3), lb = pop(t, Q.bets2 - 0.3, 0.3);
      panel(560, 490, 700, 240, "THEIR PROMISE", -0.01, a, C.ink); txt("99.9%", 560, 578, F.title(136), C.ink, "center", a); check(840, 520, 1.2, G, tk(t, Q.perfect2, 0.3)); testSeal(1, 150, 440, t, a);
      // thirty day cells, filling green; one carries the red sliver
      const th = Q.thirty2;
      if (t < Q.hist2 - 0.1) {
        panel(520, 960, 860, 610, "30 DAYS", 0.006, a, C.teal);
        for (let i = 0; i < 30; i++) { const x = 160 + (i % 6) * 144, y = 760 + Math.floor(i / 6) * 100, k = tk(t, th - 0.3 + i * 0.035, 0.2), bad = i === 19;
          rr(x - 60, y - 40, 120, 80, 10); pfill(k > 0.5 ? "#CFE6D6" : C.card2, 0.2, 0.05); if (bad && m > 0) { rr(x - 60, y - 40, 120, 80, 10); pfill(C.red, 0.4); }
          txt(String(i + 1), x, y + 14, F.title(40), bad && m > 0 ? "#FFFFFF" : k > 0.5 ? G : C.ink3, "center"); }
        const now = Math.floor(t * 8) % 30; ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = C.amber; rr(100 + (now % 6) * 144, 720 + Math.floor(now / 6) * 100, 120, 80, 10); ctx.stroke(); ctx.restore();
        seal(740, 1110, 165, "43 MIN", "STILL ALLOWED", t, pop(t, Q.f43 - 0.05, 0.35), 100);
        SRC("Google SRE · Microsoft", 330, 1320, m);
      } else {
        panel(400, 860, 620, 440, "OUTAGE HISTORY", -0.012, hi, C.ink);
        [["MARCH", "12 min"], ["JUNE", "61 min"], ["OCTOBER", "9 min"]].forEach(([l, v], i) => { const k = tk(t, Q.hist2 + 0.15 + i * 0.18, 0.25), y = 780 + i * 100; txt(l, 140, y, F.title(50), C.ink, "left", k); txt(v, 660, y, F.title(56), i === 1 ? C.red : C.ink2, "right", k); if (i < 2) { ctx.fillStyle = C.creamDk; ctx.fillRect(130, y + 28, 540, 3); } });
        const lx = 440 + Math.sin(t * 1.6) * 170; lens(lx, 860 + Math.cos(t * 1.3) * 60, 85, clamp(hi) * (1 - ms * 0.99)); exampleTag(800, 690, hi);
        strip("ASK FOR THIS", 830, 860, 46, "#FFFFFF", C.red, 0.06, hi, F.title(46));
        const mk = Math.max(0, pop(t, Q.miss2 - 0.1, 0.3)); strip("MISSED THE TARGET?", 520, 1130, 54, "#FFFFFF", C.ink, 0.01, mk, F.title(54));
        pcard(300, 1270, 400, 190, -0.02, "#DDEBDD", 16, cr); txt("BILL CREDIT", 300, 1265, F.title(62), G, "center", cr); check(300, 1310, 0.7, G, tk(t, Q.credit2 + 0.1, 0.3));
        pcard(740, 1270, 400, 190, 0.02, "#FBE0D8", 16, lb); txt("LOST BETS", 740, 1265, F.title(62), C.red, "center", lb); smallX(740, 1318, tk(t, Q.bets2, 0.3));
        SRC("AWS and Google Cloud service terms", 520, 1390, cr);
      }
    },
    // 3: test two — the same bet twice, the money moves once
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), ap = tk(t, Q.api3, 0.3), cp = pop(t, Q.copy3 - 0.15, 0.3), b1 = tk(t, Q.send3, 0.7), b2 = tk(t, Q.twice3 - 0.1, 0.7), on = tk(t, Q.once3, 0.3);
      rack(215, 620, 300, 420, "YOUR PLATFORM", t, a); rack(825, 620, 300, 420, cp > 0.3 ? "TEST COPY" : "SUPPLIER", t, a, 0, C.blue); testSeal(2, 520, 430, t, a);
      strip("THE API", 520, 560, 62, "#FFFFFF", C.red, -0.02, Math.max(0, pop(t, Q.api3 - 0.1, 0.3)), F.title(62));
      arrow(375, 650, 665, 650, t, a, C.ink2, b1 <= 0, 1.6); arrow(665, 740, 375, 740, t + 0.4, a, G, true, 1.6);
      if (b1 > 0 && b1 < 1) { const p = mv(b1, 215, 700, 825, 700, 80); slip(p[0], p[1], 250, "BET", "#C3", t, 1); }
      if (b2 > 0 && b2 < 1) { const p = mv(b2, 215, 700, 825, 700, 80); slip(p[0], p[1], 250, "BET", "#C3", t, 1); }
      const s1 = Math.max(0, pop(t, Q.send3 - 0.1, 0.3)), s2 = Math.max(0, pop(t, Q.twice3 - 0.1, 0.3));
      wallet(760, 1130, 390, b1 > 0.9 ? "€98" : "€100", t, Math.max(0, pop(t, S.t0 + 0.2, 0.35)));
      slip(230, 1000, 270, "BET", "#C3", t, s1, "", -0.04); slip(290, 1180, 270, "BET", "#C3", t, s2, "", 0.04);
      strip("SAME BET, TWICE", 280, 1320, 48, "#FFFFFF", C.ink, 0.01, s2, F.title(48));
      if (s1 <= 0) { panel(300, 1120, 430, 340, "THEY TALK LIKE THIS", -0.01, a, C.ink); ["take the stake", "pay the win", "refund it"].forEach((s, i) => { const o = Math.floor(t * 2.5) % 3 === i; chip(s, 300, 1060 + i * 82, a, o ? C.yellow : C.card2, C.ink, 0, 38); }); }
      seal(540, 1090, 125, "1×", "MONEY MOVED", t, pop(t, Q.once3 - 0.1, 0.35), 100); exampleTag(930, 985, a);
    },
    // 4: test three — break a call, find it, one trace ID through both systems
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), br = tk(t, Q.break4, 0.25), wh = tk(t, Q.where4, 0.3), tr = tk(t, Q.trace4, 0.3), sy = tk(t, Q.sys4, 0.3);
      const X = [205, 520, 835];
      // the two systems
      pcard(300, 600, 500, 330, 0, "#E5EFE9", 22, a); pcard(790, 600, 370, 330, 0, "#E3E8F8", 22, a);
      txt("YOUR SYSTEM", 290, 492, F.title(44), C.teal, "center", a); txt("THEIRS", 800, 492, F.title(44), "#4B68B8", "center", a);
      [["CASHIER", "asks"], ["WALLET", "checks"], ["PAYMENT", "supplier"]].forEach(([l, s], i) => svc([165, 420, 800][i], 630, i === 2 ? 270 : 215, 150, l, s, i === 2 && br > 0.3 ? "hot" : "on", t, a, 60 + i));
      arrow(276, 630, 308, 630, t, a, C.ink2, false); arrow(532, 630, 660, 630, t, a, br > 0.3 ? C.red : G, br < 0.3, 1.8); cross(596, 630, 52, br); testSeal(3, 560, 415, t, a);
      // the log
      panel(500, 1040, 820, 440, tr > 0.4 ? "TRACE #T9" : "WHAT CAN YOU SEE?", -0.008, Math.max(0, pop(t, S.t0 + 0.15, 0.35)), tr > 0.4 ? C.red : C.ink);
      const R = [["cashier", "sent", 1], ["wallet", "ok", 1], ["supplier", "TIMED OUT", 0]];
      R.forEach(([l, v, ok], i) => { const y = 950 + i * 110, k = i < 2 ? a : 1, v3 = i < 2 ? a : wh;
        if (tr > 0.3) strip("#T9", 190, y - 14, 40, C.ink, C.yellow, (i - 1) * 0.03, tk(t, Q.trace4 + i * 0.12, 0.25), F.title(40));
        txt(l, 265, y, F.ui(700, 44), C.ink, "left", k); txt(v3 > 0.3 ? v : "???", 860, y, F.title(52), v3 > 0.3 ? (ok ? G : C.red) : C.ink3, "right", k); if (i < 2) { ctx.fillStyle = C.creamDk; ctx.fillRect(120, y + 34, 760, 3); } });
      if (tr <= 0) lens(640 + Math.sin(t * 2) * 60, 1050 + 70 * Math.sin(t * 1.4), 95, tk(t, Q.can4, 0.3));
      if (tr > 0) { const ph = (t * 0.55) % 1, x = lerp(120, 900, ph); ctx.save(); ctx.lineWidth = 10; ctx.strokeStyle = C.red; ctx.globalAlpha = tr; ctx.beginPath(); ctx.moveTo(90, 740); ctx.lineTo(lerp(90, 930, tk(t, Q.trace4, 0.9)), 740); ctx.stroke(); ctx.restore(); strip("#T9", x, 740, 40, C.ink, C.yellow, 0, tr, F.title(40)); }
      strip("ONE ID · BOTH SYSTEMS", 500, 1330, 64, "#FFFFFF", C.red, -0.015, pop(t, Q.sys4 - 0.35, 0.3), F.title(64)); exampleTag(860, 1240, a);
    },
    // 5: test four — export, compare with your ledger, take it when you leave
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), ex = tk(t, Q.export5, 0.7), mt = tk(t, Q.match5, 0.3), lg = Math.max(0, pop(t, Q.export5 + 0.35, 0.35)), lv = tk(t, Q.take5, 0.4);
      const D = [["#501", "€20"], ["#502", "€5"], ["#503", "€50"], ["#504", "€10"]], L = ["€20", "€5", "€45", "€10"];
      rack(230, 500, 320, 250, "SUPPLIER", t, a, 0, C.blue); testSeal(4, 520, 440, t, a); rack(810, 500, 320, 250, "YOUR PLATFORM", t, a);
      arrow(400, 560, 640, 560, t, a, ex > 0 ? G : C.ink2, true, 1.7); if (ex > 0 && ex < 1) { const p = mv(ex, 230, 560, 810, 560, 60); doc(p[0], p[1], 150, 190, 0.05, "FILE", 1); }
      if (lv < 0.5) {
        const o = 1 - lv * 2;
        panel(290, 950, 420, 560, "THEIR EXPORT", -0.012, Math.min(a, 1.2) * o, "#4B68B8"); panel(760, 950, 420, 560, "YOUR LEDGER", 0.012, Math.max(0, pop(t, S.t0 + 0.3, 0.35)) * o, C.teal);
        const sc = Math.floor(t * 5) % 4;
        D.forEach(([n, v], i) => { const y = 800 + i * 112, k = o * clamp(a), bad = i === 2 && mt > 0.4; if (i === sc && mt <= 0) { ctx.save(); ctx.globalAlpha = 0.5 * k; ctx.fillStyle = "#FFE9A8"; ctx.fillRect(95, y - 58, 390, 82); ctx.fillRect(565, y - 58, 390, 82); ctx.restore(); }
          txt(n, 110, y, F.ui(700, 38), C.ink2, "left", k); txt(v, 470, y, F.title(56), bad ? C.red : C.ink, "right", k); txt(n, 580, y, F.ui(700, 38), C.ink2, "left", k); txt(L[i], 940, y, F.title(56), bad ? C.red : C.ink, "right", k);
          const q = tk(t, Q.match5 + i * 0.16, 0.25) * o; if (q > 0) { if (i === 2) { ctx.beginPath(); ctx.arc(525, y - 18, 44, 0, 7); ctx.globalAlpha = clamp(q); pfill(C.red, 0.7); ctx.globalAlpha = 1; txt("≠", 525, y + 4, F.ui(700, 64), "#FFFFFF", "center", q); } else check(525, y - 18, 0.75, G, q); } });
        strip("DO THEY MATCH?", 520, 1310, 72, "#FFFFFF", C.ink, -0.012, pop(t, Q.match5 - 0.2, 0.3) * o, F.title(72)); exampleTag(520, 1205, a * o);
      }
      if (lv > 0) { const k = pop(t, Q.take5 - 0.05, 0.35), b = Math.sin(Math.floor(t * 12) * 0.6) * 5;
        [["ROUNDS", 330, -0.12], ["PAYMENTS", 520, 0.02], ["PLAYERS", 710, 0.12]].forEach(([s, x, r], i) => doc(x, 890 - tk(t, Q.take5 + i * 0.12, 0.3) * 40 + b * (i - 1), 230, 330, r, s, k));
        pcard(520, 1120, 740, 330, 0, "#C99B64", 10, k); ctx.save(); ctx.globalAlpha = clamp(k); ctx.fillStyle = "rgba(90,55,20,0.25)"; ctx.fillRect(150, 1010, 740, 10); ctx.restore(); txt("YOUR DATA", 520, 1165, F.title(120), C.ink, "center", k);
        stamp("ALL OF IT?", 700, 1270, C.red, tk(t, Q.leave5, 0.3), -0.07, 70); arrow(180, 1345, 860, 1345, t, k, C.red, true, 1.2); }
    },
    // 6: test five — signed vs fake messages; swap the key and stay online
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), sg = tk(t, Q.signed6, 0.3), fk = tk(t, Q.fake6 - 0.1, 0.6), sw = tk(t, Q.swap6, 0.35), nk = tk(t, Q.swap6 + 0.25, 0.6), off = tk(t, Q.off6, 0.3);
      rack(180, 560, 230, 300, "SUPPLIER", t, a, 0, C.blue); wallet(830, 560, 270, fk > 0 ? "€150" : "€150", t, a); testSeal(5, 150, 800, t, a, 80);
      const ph = (t * 0.55) % 1; ctx.save(); arrow(305, 520, 685, 520, t, a, G, false); ctx.restore();
      envelope(lerp(350, 640, ph), 520, 190, "WIN €50", t, a * clamp(Math.sin(ph * Math.PI) * 5), true); strip("SIGNED", 495, 410, 50, "#FFFFFF", G, -0.02, Math.max(0, pop(t, Q.signed6 - 0.1, 0.3)), F.title(50));
      const fb = tk(t, Q.win6 + 0.05, 0.4); if (fk > 0) { const p = mv(fk, 330, 860, 660, 720); envelope(p[0] - fb * 90, p[1] + fb * 60, 270, "WIN €9,000", t, fk * 3, false); strip("NO SIGNATURE", 440, 905, 46, "#FFFFFF", C.ink, 0.02, tk(t, Q.fake6 + 0.2, 0.3), F.title(46)); }
      stamp("FAKE", 780, 830, C.red, fb, -0.1, 90);
      const kk = Math.max(0, pop(t, S.t0 + 0.35, 0.35));
      panel(510, 1170, 840, 390, sw > 0 ? "KEY SWAP" : "THE KEY THAT SIGNS", -0.006, kk, C.ink);
      const kx = lerp(510, 280, sw); keyg(kx, 1160, 1.25, sw > 0.4 ? C.ink3 : C.yellow, t, kk, 0.05); if (sw > 0) { txt("OLD", 280, 1285, F.title(46), C.ink3, "center", sw); cross(280, 1160, 60, tk(t, Q.stolen6, 0.3)); const p = mv(nk, 1050, 1160, 700, 1160); keyg(p[0], p[1], 1.25, C.green, t, nk * 3, -0.05); txt("NEW", 700, 1285, F.title(46), G, "center", nk); arrow(410, 1160, 555, 1160, t, nk, C.ink2, true, 1.6); }
      strip("STAYS ONLINE", 510, 1370, 58, "#FFFFFF", G, 0.01, pop(t, Q.off6 - 0.15, 0.3), F.title(58)); exampleTag(900, 715, a);
    },
    // 7: test six — Saturday night, the emergency line, a running timer
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), ng = tk(t, Q.sat7, 0.4), an = tk(t, Q.answer7 + 0.1, 0.3), tm = pop(t, Q.time7 - 0.15, 0.35);
      ctx.save(); pcard(520, 620, 860, 500, 0, "#26264A", 24, a); ctx.globalAlpha = clamp(a);
      for (let i = 0; i < 26; i++) { const tw = (Math.floor(t * 6) + i) % 5 ? 0.9 : 0.35; ctx.fillStyle = `rgba(255,240,200,${tw})`; ctx.beginPath(); ctx.arc(120 + rnd(i * 3) * 800, 395 + rnd(i * 5 + 1) * 300, 3 + rnd(i) * 4, 0, 7); ctx.fill(); }
      ctx.beginPath(); ctx.arc(800, 500, 74, 0, 7); pfill("#FFE9A8", 0.6); ctx.beginPath(); ctx.arc(768, 482, 66, 0, 7); ctx.fillStyle = "#26264A"; ctx.fill(); ctx.restore();
      testSeal(6, 160, 440, t, a); strip("SATURDAY NIGHT", 705, 690, 64, C.ink, C.yellow, -0.02, Math.max(0, pop(t, Q.sat7 - 0.1, 0.3)), F.title(64)); strip("23:40", 705, 800, 56, "#FFFFFF", C.red, 0.02, ng, F.title(56));
      phone(270, 960, 370, 760, -0.03, a, (w, h) => { ctx.fillStyle = an > 0.4 ? "#DDEBDD" : C.card; ctx.fillRect(-w / 2, -h / 2, w, h); txt("EMERGENCY", 0, -h * 0.27, F.title(60), C.red, "center"); txt("LINE", 0, -h * 0.18, F.title(60), C.red, "center");
        if (an < 0.4) for (let i = 0; i < 3; i++) { const r = ((t * 0.9 + i / 3) % 1); ctx.beginPath(); ctx.arc(0, h * 0.06, 50 + r * 95, 0, 7); ctx.lineWidth = 8; ctx.strokeStyle = `rgba(62,155,106,${1 - r})`; ctx.stroke(); }
        bell(0, h * 0.055, 1.6, t, an > 0.4 ? G : C.red, 1, an > 0.4 ? 0 : 1); txt(an > 0.4 ? "CONNECTED" : "CALLING…", 0, h * 0.34, F.title(52), an > 0.4 ? G : C.ink, "center"); });
      if (tm > 0) { panel(690, 1060, 440, 330, "TIME TO AN ENGINEER", 0.012, tm, C.ink); const s = Math.floor(clamp((Math.min(t, Q.answer7 + 0.1) - Q.time7) / (Q.answer7 + 0.1 - Q.time7)) * 754); txt(`${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`, 690, 1155, F.title(150), an > 0.4 ? G : C.red, "center", tm); exampleTag(840, 1245, tm); }
      else { clock(690, 1060, 130, t, a, C.ink, 3); }
      strip("ENGINEER ON THE LINE", 670, 1335, 46, "#FFFFFF", G, -0.015, an, F.title(46));
    },
    // 8: the turn — six ticks, but one deposit runs through five suppliers in a row
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4), fv = Q.five8, dn = tk(t, Q.down8, 0.3), fl = tk(t, Q.fails8, 0.3);
      pcard(520, 430, 860, 130, -0.006, C.card, 18, a); TESTS.forEach((s, i) => { const x = 165 + i * 142, k = tk(t, S.t0 + 0.2 + i * 0.1, 0.25); check(x, 418, 0.75, G, k); txt(s, x, 477, F.ui(700, 21), C.ink2, "center", a); });
      const N = [["HOSTING", 200, 680], ["PLATFORM", 520, 680], ["ID CHECK", 840, 680], ["FRAUD CHECK", 840, 960], ["PAYMENT", 520, 960]], dead = (i) => dn > 0.4 && i >= 3;
      const pre = 1 - tk(t, Q.say8 - 0.1, 0.15); if (pre > 0) { panel(520, 900, 760, 520, "THE DEMO", 0.01, Math.max(0, Math.min(a, 1.1)) * pre, C.ink); txt("PASSED 6 / 6", 520, 890, F.title(120), G, "center", pre * a); strip("WHAT IT DIDN'T SHOW", 520, 1040, 64, "#FFFFFF", C.red, -0.02, pop(t, Q.show8 - 0.75, 0.3) * pre, F.title(64)); spark(840, 1090, 50, t, C.yellow, pre * a); }
      const ok = tk(t, Q.say8, 0.2);
      if (ok > 0) {
        const kk = N.map((_, i) => pop(t, Q.say8 - 0.02 + i * 0.17, 0.3)), seg5 = [[315, 680, 405, 680], [635, 680, 725, 680], [840, 780, 840, 860], [725, 960, 635, 960], [405, 960, 330, 960]];
        seg5.forEach(([x0, y0, x1, y1], i) => arrow(x0, y0, x1, y1, t + i * 0.2, clamp(i < 4 ? kk[i + 1] : kk[4]), dn > 0.4 && i >= 2 ? C.red : G, !(dn > 0.4 && i >= 3), 2));
        N.forEach(([l, x, y], i) => { svc(x, y, 230, 190, l, null, i === 3 && dn > 0.3 ? "hot" : dead(i) ? "off" : "on", t, kk[i], 80 + i); strip(i === 3 && dn > 0.3 ? "DOWN" : "99.9%", x, y + 62, 38, i === 3 && dn > 0.3 ? "#FFFFFF" : C.ink, i === 3 && dn > 0.3 ? C.red : C.yellow, 0, tk(t, Q.n998 + i * 0.07, 0.25), F.title(38)); stepBadge(i + 1, x - 100, y - 82, true, kk[i]); });
        cross(840, 822, 34, 0);
        pcard(200, 960, 240, 210, 0.01, fl > 0.4 ? "#FBE0D8" : "#DDEBDD", 18, Math.max(0, pop(t, Q.say8, 0.3))); txt("DEPOSIT", 200, 945, F.title(56), C.ink, "center", ok); txt(fl > 0.4 ? "FAILED" : "€20", 200, 1025, F.title(64), fl > 0.4 ? C.red : G, "center", ok);
        if (dn > 0) strip("ONE DOWN = NO DEPOSIT", 520, 1230, 96, "#FFFFFF", C.red, -0.018, pop(t, Q.fails8 - 0.35, 0.3), F.title(96)); else strip("5 SUPPLIERS IN A ROW", 520, 1230, 84, "#FFFFFF", C.ink, -0.012, pop(t, Q.five8, 0.3), F.title(84));
        exampleTag(890, 1110, ok);
      }
    },
    // 9: five 43-minute blocks stack into about 3.5 hours
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4), hk = pop(t, Q.three9 - 0.1, 0.35), mo = pop(t, Q.month9 - 0.25, 0.3);
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = "rgba(60,20,20,0.35)"; ctx.fillRect(90, 1290, 350, 12); ctx.restore();
      for (let i = 0; i < 5; i++) { const at = i === 0 ? S.t0 : Q.five9 + (i - 1) * 0.22, k = tk(t, at + 0.05, 0.35), y0 = 1205 - i * 178, y = lerp(y0 - 260, y0, k * k); if (k <= 0) continue;
        ctx.save(); ctx.globalAlpha = clamp(k * 3); ctx.translate(...boil(t, 90 + i, 2)); rr(110 + (i % 2) * 12, y - 80, 300, 164, 14); pfill(i % 2 ? "#E8604A" : C.red, 1); txt("43 MIN", 260 + (i % 2) * 12, y + 10, F.title(84), "#FFFFFF", "center"); txt("supplier " + (i + 1), 260 + (i % 2) * 12, y + 56, F.ui(700, 30), "#FFFFFF", "center"); ctx.restore(); }
      if (hk <= 0) { clock(710, 720, 190, t, a, C.red, 7); strip("ADD THEM UP", 710, 1010, 70, "#FFFFFF", C.ink, -0.02, a, F.title(70)); }
      ctx.save(); arrive(hk, 710, 700); title("3½", 700, 810, 345, "#FFFFFF", "center", hk, 450); ctx.restore();
      strip("ABOUT", 700, 430, 62, "#FFFFFF", C.red, -0.02, hk, F.title(62)); const hh = pop(t, Q.hours9 - 0.1, 0.3); strip("HOURS DOWN", 700, 915, 92, "#FFFFFF", C.ink, -0.02, hh, F.title(92)); strip("EVERY MONTH", 700, 1045, 80, C.ink, C.yellow, 0.02, mo, F.title(80));
      if (hh > 0) clock(700, 1180, 60, t, hh, C.red, 7);
      strip("99.9% × 5 in a row ≈ 99.5%", 690, 1295, 36, C.ink, C.card, 0, hh, F.ui(700, 36)); SRC("our sum · method: AWS, Microsoft", 690, 1362, hh); exampleTag(890, 1120, a);
    },
    // 10: the fix — one live diagram: your site, its suppliers, limits, a backup, one hidden button
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), lm = tk(t, Q.limit10, 0.3), bk = Math.max(0, pop(t, Q.backup10 - 0.15, 0.35)), dz = tk(t, Q.dies10, 0.3), hd = tk(t, Q.hide10, 0.35), si = tk(t, Q.site10, 0.3);
      const pd = tk(t, Q.backup10 - 0.3, 0.3), Y = 500, X = [195, 425, 655, 880];
      svc(X[0], Y, 212, 170, "PAYMENT", "supplier", pd > 0.4 ? "hot" : "on", t, a, 101); svc(X[1], Y, 212, 170, "BACKUP", "payment", "on", t, bk, 102); svc(X[2], Y, 212, 170, "STUDIO", "games", dz > 0.4 ? "hot" : "on", t, a, 103); svc(X[3], Y, 200, 170, "SUPPORT", "live chat", "on", t, a, 104);
      const line = (x0, x1, col, live, al = 1) => arrow(x0, 920, x1, 600, t + x0 / 500, a * al, col, live, 1.4);
      line(230, X[0], pd > 0.4 ? C.red : G, pd < 0.4); line(270, X[1], G, true, bk); line(560, X[2], dz > 0.4 ? C.red : G, dz < 0.4, 1); line(840, X[3], G, true);
      cross((230 + X[0]) / 2, 745, 40, pd); cross((560 + X[2]) / 2, 750, 40, dz);
      [[X[0] + 20, 1 - pd], [X[2] - 45, 1 - dz], [X[3] - 18, 1]].forEach(([x, v], i) => { const k = pop(t, Q.limit10 - 0.1 + i * 0.12, 0.3) * v; clock(x, 770, 46, t, k, C.red, 6); }); strip("TIME LIMIT", 400, 690, 46, "#FFFFFF", C.red, -0.02, pop(t, Q.limit10 - 0.05, 0.3) * (1 - pd), F.title(46));
      panel(520, 1140, 870, 470, "YOUR SITE", 0.004, a, C.teal);
      const btn = (x, s, on, k) => { ctx.save(); ctx.globalAlpha = clamp(a) * lerp(1, 0.0, k); rr(x - 130, 965, 260, 96, 48); pfill(on, 0.8); txt(s, x, 1032, F.title(48), "#FFFFFF", "center"); ctx.restore(); };
      btn(235, "DEPOSIT", G, 0); btn(520, "STUDIO", "#4B68B8", hd); btn(805, "HELP", C.amber, 0);
      if (hd > 0) { ctx.save(); ctx.globalAlpha = hd; ctx.setLineDash([12, 10]); ctx.lineWidth = 5; ctx.strokeStyle = C.ink3; rr(390, 965, 260, 96, 48); ctx.stroke(); ctx.restore(); txt("hidden", 520, 1026, F.ui(700, 38), C.ink3, "center", hd); }
      for (let i = 0; i < 5; i++) { const x = 180 + i * 170, [s, col] = SYM[(i + Math.floor(t * 1.5)) % 5]; pcard(x, 1200, 146, 180, (rnd(i) - 0.5) * 0.04, i % 2 ? "#E3E8F8" : "#FFF1CF", 14, a); txt(s, x, 1226, F.title(s === "BAR" ? 60 : 88), col, "center", a); }
      strip("STILL RUNNING", 520, 1345, 72, "#FFFFFF", G, -0.012, pop(t, Q.site10 - 0.25, 0.3), F.title(72));
    },
    // 11: verdict — 99.9 is not a guarantee, it's 43 minutes to plan for
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4), nt = tk(t, Q.isnt11, 0.3), mk = Math.max(0, pop(t, Q.f43v - 0.15, 0.35)), pl = tk(t, Q.plan11, 0.3);
      panel(520, 500, 840, 250, "99.9% UPTIME", -0.008, a, C.ink); txt("GUARANTEE", 520, 590, F.title(130), nt > 0.5 ? C.ink3 : C.ink, "center", a); if (nt > 0) { ctx.save(); ctx.translate(520, 545); ctx.rotate(-0.04); rr(-330, -12, 660 * nt, 24, 10); pfill(C.red, 0.6); ctx.restore(); }
      dial(300, 910, 215, 43 * inOut(seg(t, S.t0, Q.f43v + 0.2)), t, a, "MINUTES");
      const P3 = ["time limits", "a backup", "hide one button"];
      panel(740, 910, 420, 420, "YOUR PLAN", 0.012, Math.max(0, pop(t, S.t0 + 0.3, 0.35)), C.teal); P3.forEach((s, i) => { const y = 835 + i * 98, k = tk(t, Q.plan11 - 0.5 + i * 0.22, 0.25); rr(560, y - 36, 48, 48, 10); pfill(C.card2, 0.4); check(586, y - 12, 0.62, G, k); txt(s, 625, y, F.ui(700, 38), C.ink, "left", a); });
      strip("PLAN FOR IT", 520, 1240, 130, "#FFFFFF", C.red, -0.02, pop(t, Q.plan11 - 0.1, 0.3), F.title(130)); spark(130, 1160, 46, t, C.yellow, a); spark(900, 1190, 36, t, C.yellow, a);
      SRC("Google SRE · Microsoft (30-day month)", 520, 1365, mk);
    },
    // 12: CTA — the six-test scorecard, save chip, comment chip
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4), sk = pop(t, Q.save12 - 0.15, 0.4), ck = pop(t, Q.which12 - 0.1, 0.4), cur = Math.floor((t - S.t0) * 2.2) % 6;
      const W6 = ["ask for the outage history", "send one bet twice", "break a call, find it", "export it, match it", "check signed messages", "call on Saturday night"];
      panel(520, 735, 870, 720, "SUPPLIER SCORECARD", -0.006, a, C.ink);
      TESTS.forEach((s, i) => { const y = 480 + i * 102, on = i === cur; if (on) { ctx.save(); ctx.globalAlpha = 0.75 * clamp(a); ctx.fillStyle = "#FFE9A8"; ctx.fillRect(105, y - 48, 830, 92); ctx.restore(); } stepBadge(i + 1, 150, y - 3, true, a); txt(s, 200, y + 15, F.title(46), C.ink, "left", a); txt(W6[i], 425, y + 12, F.ui(600, 33), C.ink2, "left", a); rr(868, y - 28, 50, 50, 10); pfill(C.card2, 0.4); if (i < (t - S.t0) * 2.2) { if (t > Q.fail12 && i === cur) smallX(893, y - 3, 1); else check(893, y - 3, 0.6, G, 1); } });
      ctx.save(); ctx.globalAlpha = clamp(sk); arrive(Math.max(sk, 0), 300, 1175); ctx.translate(300, 1175); ctx.rotate(-0.03); rr(-200, -56, 400, 112, 56); pfill(C.yellow, 1); bookmark(-130, 0, 1.4); txt("SAVE THIS", 30, 16, F.ui(700, 44), C.ink, "center"); ctx.restore();
      const s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.globalAlpha = clamp(ck); ctx.translate(520, 1315); ctx.rotate(0.012); ctx.scale(s, s); rr(-395, -54, 790, 108, 54); pfill(C.card, 1); txt("💬 WHICH TEST WOULD YOURS FAIL?", 0, 14, F.ui(700, 40), C.red, "center"); ctx.restore();
      txt("18+ · educational, not gambling advice", 735, 1183, F.ui(500, 24), C.ink2, "center", a);
    },
    // 13: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 760, 290, "43 MIN", "PROMISE KEPT", t, p, 190);
      spark(190, 500, 54, t, C.yellow, p); spark(890, 1030, 42, t, C.yellow, p); spark(210, 1040, 30, t, C.yellow, p);
      strip("Follow for one of these every day", 540, 1230, 50, C.ink, C.card, -0.015, seg(t, S.t0 + 0.25, S.t0 + 0.6), F.ui(700, 50));
    }
  ];
  const STAGE_DY = 0, MID = 875;
  const VIG = (function () { const g = ctx.createRadialGradient(540, 860, 420, 540, 900, 1250); g.addColorStop(0, "rgba(40,20,10,0)"); g.addColorStop(1, "rgba(40,20,10,0.30)"); return g; })();
  function render(time) {
    const t = clamp(time, 0, DUR);
    let n = 0;
    SCN.forEach((s, i) => { if (t >= sceneStart(s)) n = i; });
    const S = { t0: sceneStart(SCN[n]), t1: sceneEnd(SCN[n]) };
    ctx.save();
    bg(t, n);
    header(t);
    // stop-motion entrance: the stage content drops in with a small overshoot
    const cam = (k, S0) => { const z = lerp(1, 1.04, inOut(seg(t, S0.t0, S0.t1))); ctx.translate(540, MID); ctx.scale(z, z); ctx.translate(-540, -MID + STAGE_DY); };
    const slide = n > 0 && BGS[n] === BGS[n - 1] ? inOut(seg(t, S.t0, S.t0 + 0.45)) : 1;
    if (slide < 1) {
      // camera pans from the last step to the next: the old stage slides out left, the new one in from the right
      const P = { t0: sceneStart(SCN[n - 1]), t1: S.t0 };
      ctx.save(); ctx.translate(-W * slide, 0); cam(n - 1, P); scenes[n - 1](t, P); ctx.restore();
      ctx.save(); ctx.translate(W * (1 - slide), 0); cam(n, S); scenes[n](t, S); ctx.restore();
    } else {
      const e = n === 0 ? 1 : backOut(seg(t, S.t0, S.t0 + 0.35), 1.6);
      ctx.save(); ctx.translate(540, MID); ctx.scale(lerp(1.18, 1, e), lerp(1.18, 1, e)); ctx.translate(-540, -MID); ctx.globalAlpha = clamp(e * 2.5);
      cam(n, S); scenes[n](t, S);
      ctx.restore();
    }
    headline(t, n, S.t0);
    // warm grade + soft vignette (captions stay on top, untouched)
    ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = "rgba(255,196,140,0.18)"; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.fillStyle = VIG; ctx.fillRect(0, 0, W, H);
    captions(t);
    const off = seg(t, DUR - 0.35, DUR);
    if (off > 0) { ctx.fillStyle = `rgba(30,20,16,${off})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }
  window.render = render;

  // ---------- preview driver ----------
  const q = new URLSearchParams(location.search);
  const hud = document.getElementById("hud");
  const fontsReady = Promise.all(["400 100px Anton", "500 50px Fredoka", "600 50px Fredoka", "700 50px Fredoka"].map((f) => document.fonts.load(f))).catch(() => {}).then(() => document.fonts.ready);
  fontsReady.then(() => {
    window.READY = true;
    if (q.has("t")) { render(parseFloat(q.get("t"))); return; }
    if (q.has("still")) return;
    const start = performance.now();
    const loop = () => { const tt = ((performance.now() - start) / 1000) % DUR; render(tt); if (hud) hud.textContent = tt.toFixed(1) + " / " + DUR.toFixed(1) + "s"; requestAnimationFrame(loop); };
    loop();
  });
})();
