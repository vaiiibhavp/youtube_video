// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with the creator's Lottie host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1080): one machine diagram that builds up across the reel · paper-strip captions (y ~1215)
// · the host (the creator's Lottie character, bottom centre, from y ~1380 down). Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: Austria's online gambling reform (lower house vote 9 Dec 2026). News day, Europe (Austria). Illustrative values are labelled "example".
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
  const KICKER = "AUSTRIA · ONLINE CASINOS";
  const HEAD = [
    ["AUSTRIA OPENS", "BY CLOSING FIRST."], ["3 DATES · 2 RULES", "+ ONE 9-MONTH GAP."], ["ONE ONLINE LICENCE.", "ONE COMPANY."],
    ["9 DECEMBER:", "VOTE TO END THE MONOPOLY."], ["DATE 1: 31 DEC 2026", "UNLICENSED SITES STOP."], ["DATE 2: 1 JAN 2027", "LICENCES. NO CAP."],
    ["DATE 3: 1 OCT 2027", "FIRST LICENCES GO LIVE."], ["RULE 1:", "ONE CENTRAL REGISTER."], ["RULE 2: ONE DEPOSIT", "LIMIT ACROSS SITES."],
    ["THE CATCH:", "A NINE-MONTH GAP."], ["INDUSTRY WARNS:", "PLAYERS MAY GO OFFSHORE."], ["OPENS BY CLOSING.", "WILL PLAYERS WAIT?"],
    ["PLAYING IN AUSTRIA?", "CHECK THE LICENCE."], ["AN OPENING THAT", "STARTS WITH SHUTDOWNS."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "cream", "cream", "cream", "rose", "rose", "rose", "cream", "terra"];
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
  Q.opens = wt(0, "opens", 0.3); Q.closing = wt(0, "closing", 0.6); Q.first = wt(0, "first", 0.9);
  Q.dates = wt(1, "three", 0.4); Q.rules = wt(1, "two", 0.6); Q.gap = wt(1, "gap", 0.95);
  Q.one = wt(2, "one", 0.1); Q.only = wt(2, "only", 0.4); Q.lottery = wt(2, "lottery", 0.7); Q.w2d = wt(2, "win2day", 0.95);
  Q.dec = wt(3, "December", 0.1); Q.lower = wt(3, "lower", 0.4); Q.voted = wt(3, "voted", 0.7); Q.mono = wt(3, "monopoly", 0.95);
  Q.d1 = wt(4, "Date", 0.05); Q.stop = wt(4, "stop", 0.45); Q.keep = wt(4, "Keep", 0.6); Q.eighteen = wt(4, "eighteen", 0.8);
  Q.d2 = wt(5, "Date", 0.05); Q.granted = wt(5, "granted", 0.5); Q.cap = wt(5, "cap", 0.85);
  Q.d3 = wt(6, "Date", 0.05); Q.live = wt(6, "live", 0.9);
  Q.players = wt(7, "players", 0.1); Q.reg = wt(7, "register", 0.35); Q.blockme = wt(7, "Block", 0.5); Q.casinos = wt(7, "casinos", 0.75); Q.sites7 = wt(7, "sites", 0.95);
  Q.limit = wt(8, "limit", 0.15); Q.every = wt(8, "every", 0.35); Q.per = wt(8, "per", 0.5); Q.regs = wt(8, "Regulators", 0.65); Q.payments = wt(8, "payments", 0.95);
  Q.catch = wt(9, "catch", 0.2); Q.nine = wt(9, "nine", 0.5); Q.only9 = wt(9, "only", 0.7); Q.legal = wt(9, "legal", 0.9);
  Q.warn = wt(10, "warn", 0.3); Q.push = wt(10, "push", 0.6); Q.offshore = wt(10, "offshore", 0.85);
  Q.so = lines[11].t0; Q.test = wt(11, "test", 0.5); Q.wait = wt(11, "wait", 0.85);
  Q.check = wt(12, "Check", 0.2); Q.would = wt(12, "Would", 0.6); Q.below = wt(12, "below", 0.95);
  Q.last = lines[13].t0; Q.shut = wt(13, "shutdowns", 0.8);

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 9 && k !== 11 && k !== 13) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "grains", { dur: 0.6 }); ev(0.2, "pop"); ev(Q.closing, "snap"); ev(Q.first, "stamp");
  ev(Q.dates, "tick"); ev(Q.dates + 0.2, "tick"); ev(Q.dates + 0.4, "tick"); ev(Q.rules, "pop"); ev(Q.rules + 0.25, "pop"); ev(Q.gap, "alert");
  ev(Q.only, "pop"); ev(Q.w2d, "lock");
  ev(Q.dec, "drawer"); ev(Q.voted, "tick"); ev(Q.mono, "stamp");
  ev(Q.d1, "pop"); ev(Q.stop - 0.2, "snap"); ev(Q.stop, "snap"); ev(Q.eighteen, "hit");
  ev(Q.d2, "pop"); ev(Q.granted, "grains", { dur: 0.8 }); ev(Q.cap, "stamp");
  ev(Q.d3, "pop"); ev(Q.live, "chime");
  ev(Q.reg, "pop"); ev(Q.blockme, "lock"); ev(Q.casinos, "tick"); ev(Q.casinos + 0.4, "tick"); ev(Q.sites7, "tick");
  ev(Q.limit, "pop"); ev(Q.every, "rise", { dur: 0.9 }); ev(Q.per, "snap"); ev(Q.regs, "lock");
  ev(lines[9].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.catch, "hit"); ev(Q.nine, "grains", { dur: 1.0 }); ev(Q.only9, "alert");
  ev(sceneStart(10), "whoosh"); ev(Q.push, "rise", { dur: 0.8 }); ev(Q.offshore, "alarm");
  ev(lines[11].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.test, "tick"); ev(Q.wait, "chime");
  ev(Q.check, "snap"); ev(Q.would, "pop");
  ev(Q.last, "whoosh"); ev(Q.shut, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [Q.closing, Q.cap, Q.only9];   // red "surprise" ticks around the host's head
  const QUESTION = [[lines[7].t0 - 0.1, Q.players + 0.5], [Q.test - 0.1, lines[11].t1 + 0.2], [lines[12].t0 - 0.1, Q.check - 0.2], [Q.would - 0.1, lines[12].t1 + 0.2]];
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
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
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
  const pop = (t, at, dur = 0.3) => backOut(seg(t, at, at + dur));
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
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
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
      const g = ctx.createRadialGradient(540, 760, 60, 540, 860, 1200);
      g.addColorStop(0, "#D27A57"); g.addColorStop(0.45, "#A44E35"); g.addColorStop(1, C.terraDk);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else if (mode === "rose") {
      ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
      const pts = [[0, 0], [W, 0], ...tornPts(W, 1330, 0, 1330, 40, 14, 5)];
      poly(pts); pfill(C.rose, 1.4, 0.12);
    } else {
      ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
      poly([[0, 0], ...tornPts(70, 0, 70, H, 60, 16, 11), [0, H]]); pfill(C.creamDk, 1, 0.12);
      poly([[W, 0], ...tornPts(W - 70, 0, W - 70, H, 60, 16, 23), [W, H]]); pfill(C.creamDk, 1, 0.12);
    }
    ctx.save(); ctx.globalAlpha = 0.16; ctx.globalCompositeOperation = "overlay"; ctx.fillStyle = GRAIN; ctx.fillRect(0, 0, W, H); ctx.restore();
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
    const e = n === 0 ? 1 : backOut(seg(t, t0, t0 + 0.4));
    [0, 1].forEach((i) => {
      const k = n === 0 ? 1 : clamp(e * 1.3 - i * 0.25);
      ctx.save(); ctx.translate(540, 0); ctx.scale(lerp(0.85, 1, k), lerp(0.85, 1, k)); ctx.translate(-540, 0);
      title(hd[i], 540, 225 + i * 100, 96, i ? C.yellow : "#FFFFFF", "center", k, 980);
      ctx.restore();
    });
  }

  // ---------- captions: each word on its own paper strip, popping in when spoken; one red keyword ----------
  const CAP = { y: 1215, maxW: 940 };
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

  // ---------- the host: the creator's Lottie character, played by lottie-mini ----------
  // Frames 0-100 play the "?" pop (question lines); otherwise frames 100-580 loop (brows, eyes, idle).
  // On top: lip-sync from window.MOUTH, blinks, breathing bob, paper grain + drop shadow, surprise ticks.
  const HOST = LottieMini(window.HOST_LOTTIE);
  const HS = 2.75, HSKIN = "#E4AE7C";
  const HC = document.createElement("canvas"); HC.width = Math.ceil(HOST.w * HS); HC.height = Math.ceil(HOST.h * HS);
  const hx = HC.getContext("2d"), HGRAIN = hx.createPattern(GRAIN_C, "repeat");
  const EYES = [[174, 117], [212, 117]], MOUTHP = [194, 149], HEADC = [194, 105], FOOT = [194, 246];
  function mouthAt(t) {
    const M = window.MOUTH; if (!M) { const on = lines.some((l) => t >= l.t0 && t <= l.t1); return on ? 0.35 + 0.3 * Math.sin(t * 22) : 0; }
    const f = t * (window.MOUTH_FPS || 30), i = Math.floor(f), k = f - i;
    return lerp(M[i] || 0, M[i + 1] || 0, k);
  }
  function host(t) {
    let f = 100 + ((t * 60) % 480), showQ = false;
    for (const [a, b] of QUESTION) if (t >= a && t <= b) { f = Math.min(99, (t - a) * 60); showQ = true; }
    hx.setTransform(1, 0, 0, 1, 0, 0); hx.clearRect(0, 0, HC.width, HC.height);
    hx.save(); hx.scale(HS, HS);
    HOST.draw(hx, f, { hide: showQ ? [] : ["?"], font: "700 40px Fredoka" });
    const talk = mouthAt(t);
    if (talk > 0.12) { hx.fillStyle = "#5A1E1A"; hx.beginPath(); hx.ellipse(MOUTHP[0], MOUTHP[1], 6, 1.2 + 6 * talk, 0, 0, 7); hx.fill(); }
    if ((t + 0.7) % 3.4 < 0.12) EYES.forEach(([x, y]) => { hx.fillStyle = HSKIN; hx.beginPath(); hx.ellipse(x, y, 8, 8, 0, 0, 7); hx.fill(); hx.fillStyle = "#3F2716"; hx.fillRect(x - 7, y, 14, 1.6); });
    hx.globalCompositeOperation = "source-atop"; hx.globalAlpha = 0.12; hx.fillStyle = HGRAIN; hx.fillRect(0, 0, HOST.w, HOST.h);
    hx.restore(); hx.globalCompositeOperation = "source-over"; hx.globalAlpha = 1;
    const [bx, by] = boil(t, 9, 2);
    const ox = 540 + bx, oy = 1940 + Math.sin(t * 2.1) * 5 + by;
    let sp = 0; for (const s of SURPRISE) sp = Math.max(sp, seg(t, s, s + 0.12) * (1 - seg(t, s + 0.9, s + 1.2)));
    const pulse = 1 + 0.03 * sp;
    ctx.save(); ctx.translate(ox, oy); ctx.scale(pulse, pulse);
    ctx.shadowColor = "rgba(45,22,10,0.35)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; ctx.shadowOffsetX = 3;
    ctx.drawImage(HC, -FOOT[0] * HS, -FOOT[1] * HS);
    ctx.shadowColor = "transparent";
    if (sp > 0) {
      const cx = (HEADC[0] - FOOT[0]) * HS, cy = (HEADC[1] - FOOT[1]) * HS;
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + (i - 3.5) * 0.36 + (i > 3 ? 0.3 : -0.3), r0 = 215 + 8 * Math.sin(Math.floor(t * 12) + i), r1 = r0 + 42 * sp;
        ctx.save(); ctx.translate(cx + Math.cos(a) * (r0 + r1) / 2, cy + Math.sin(a) * (r0 + r1) / 2); ctx.rotate(a);
        rr(-(r1 - r0) / 2, -5, r1 - r0, 10, 4); pfill(C.red, 0.3, 0.05); ctx.restore();
      }
    }
    ctx.restore();
  }

  // ---------- story props ----------
  // red seal badge (like a sticker): big text + small text
  function seal(cx, cy, r, big, small, t, a = 1, px = null) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(Math.sin(Math.floor(t * 12) * 0.7) * 0.02);
    ctx.beginPath(); for (let i = 0; i < 32; i++) { const an = (i / 32) * Math.PI * 2, rr2 = i % 2 ? r : r * 0.92; ctx.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2); } ctx.closePath(); pfill(C.red, 1);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.stroke();
    title(big, 0, small ? r * 0.18 : r * 0.25, px || r * 0.62, "#FFFFFF", "center", 1, r * 1.6);
    if (small) { rr(-r * 0.75, r * 0.32, r * 1.5, r * 0.34, 6); pfill(C.yellow, 0.4); txt(small, 0, r * 0.57, F.ui(700, Math.round(r * 0.2)), C.ink, "center"); }
    ctx.restore();
  }
  function stepBadge(nm, x, y, on, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); pfill(on ? C.red : C.creamDk, 0.5);
    txt(String(nm), x, y + 12, F.ui(700, 34), "#FFFFFF", "center"); ctx.restore();
  }
  function coin(cx, cy, r, label, color, ink = C.ink, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); pfill(color, 0.7);
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,0.15)"; ctx.stroke();
    txt(label, cx, cy + r * 0.25, F.ui(700, Math.round(r * 0.7)), ink, "center");
    ctx.restore();
  }
  function tile(s, cx, cy, sz, rot, a = 1, xk = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-sz / 2, -sz / 2, sz, sz, 10); pfill("#F3E7CF", 0.8);
    if (xk > 0) { ctx.strokeStyle = "rgba(217,71,43,0.55)"; ctx.lineWidth = 9; ctx.lineCap = "round"; const e = sz * 0.42 * clamp(xk);
      ctx.beginPath(); ctx.moveTo(-e, -e); ctx.lineTo(e, e); ctx.moveTo(e, -e); ctx.lineTo(-e, e); ctx.stroke(); }
    txt(s, 0, sz * 0.18, F.ui(700, Math.round(sz * 0.42)), C.ink, "center");
    ctx.restore();
  }
  function doc(cx, cy, w, h, rot, head, a = 1, hl = false) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 6); pfill(hl ? "#FFF7D6" : C.card, 0.9);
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
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 16); pfill(bg, 1);
    if (head) { ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, 56, [16, 16, 0, 0]); pfill(band, 0, 0.06);
      txt(head, 0, -h / 2 + 36, F.ui(700, 24), band === C.ink ? C.yellow : "#FFFFFF", "center"); }
    ctx.restore();
  }
  function exampleTag(x, y, a = 1) { strip("example", x, y, 20, C.ink2, "#FFF7D6", 0.04, a, F.ui(600, 20)); }
  // ---------- story props: Austria's online market reform ----------
  // the three-date timeline (not to scale: 31 Dec and 1 Jan sit close, the gap to 1 Oct is long)
  const TL_X = [200, 345, 870], TL_D = ["31 DEC 2026", "1 JAN 2027", "1 OCT 2027"], TL_S = ["unlicensed stop", "licences granted", "first go live"];
  function timeline(y, t, lit, a = 1, show = [1, 1, 1], labels = true) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(140, y - 9, 800, 18, 9); pfill(C.ink, 0.6, 0.06);
    ctx.restore();
    TL_X.forEach((x, i) => {
      const k = clamp(show[i]) * a; if (k <= 0) return;
      const on = lit.includes(i);
      stepBadge(i + 1, x, y, on, k);
      if (labels) {
        strip(TL_D[i], x + (i === 0 ? -14 : i === 1 ? 30 : 0), y + (i === 1 ? 62 : -60), 26, on ? "#FFFFFF" : C.ink, on ? C.red : C.card, (rnd(i) - 0.5) * 0.06, k, F.ui(700, 26));
        txt(TL_S[i], x + (i === 0 ? -14 : i === 1 ? 30 : 0), y + (i === 1 ? 108 : -98), F.ui(600, 22), C.ink2, "center", k * (on ? 1 : 0.7));
      }
    });
  }
  // a bracket over the gap between 1 Jan and 1 Oct with a label
  function gapBracket(y, t, k, label = "≈ 9 MONTHS") {
    if (k <= 0) return;
    const x0 = TL_X[1] + 30, x1 = lerp(x0, TL_X[2] - 30, clamp(k));
    ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.setLineDash([14, 12]);
    ctx.beginPath(); ctx.moveTo(x0, y + 20); ctx.lineTo(x0, y); ctx.lineTo(x1, y); ctx.lineTo(x1, y + 20); ctx.stroke(); ctx.restore();
    strip(label, (x0 + x1) / 2, y - 34, 30, "#FFFFFF", C.red, -0.02, seg(k, 0.6, 1), F.ui(700, 30));
  }
  // a website card (generic, no brand): name + status pill; status: "on" | "off" | "live" | "soon"
  function siteCard(cx, cy, w, h, name, status, a = 1, rot = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 14); pfill(status === "off" || status === "soon" ? C.card2 : C.card, 0.8);
    ctx.fillStyle = C.creamDk; rr(-w / 2, -h / 2, w, 30, [14, 14, 0, 0]); ctx.fill();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-w / 2 + 20 + i * 18, -h / 2 + 15, 5, 0, 7); ctx.fillStyle = C.ink3; ctx.fill(); }
    txt(name, 0, -h / 2 + 76, F.ui(700, 28), status === "off" ? C.ink3 : C.ink, "center");
    const col = { on: C.amber, off: C.ink3, live: C.green, soon: C.creamDk }[status] || C.ink3;
    const lab = { on: "OPEN", off: "OFF", live: "LIVE", soon: "NOT YET" }[status] || status;
    rr(-w / 2 + 20, h / 2 - 54, w - 40, 38, 19); pfill(col, 0.3, 0.05);
    txt(lab, 0, h / 2 - 26, F.ui(700, 24), status === "soon" ? C.ink2 : "#FFFFFF", "center");
    ctx.restore();
  }
  // an official licence certificate (paper): header + seal + ribbon
  function licence(cx, cy, w, h, rot, head, sub, a = 1, hl = false) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 8); pfill(hl ? "#FFF7D6" : C.card, 0.9);
    ctx.lineWidth = 4; ctx.strokeStyle = hl ? C.red : C.creamDk; rr(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 6); ctx.stroke();
    // Austrian flag stripe (red-white-red), a national symbol, not a brand
    ctx.fillStyle = C.red; ctx.fillRect(-w / 2 + 22, -h / 2 + 22, 56, 12); ctx.fillStyle = "#FFFFFF"; ctx.fillRect(-w / 2 + 22, -h / 2 + 34, 56, 12); ctx.fillStyle = C.red; ctx.fillRect(-w / 2 + 22, -h / 2 + 46, 56, 12);
    txt(head, 0, -h / 2 + (h > 200 ? 100 : 86), F.title(Math.round(Math.min(w * 0.13, 40))), C.ink, "center");
    if (sub) txt(sub, 0, -h / 2 + (h > 200 ? 140 : 118), F.ui(600, Math.round(Math.min(w * 0.075, 24))), C.ink2, "center");
    ctx.beginPath(); ctx.arc(w / 2 - 50, h / 2 - 50, 28, 0, 7); pfill(C.red, 0.4, 0.05);
    ctx.beginPath(); ctx.arc(w / 2 - 50, h / 2 - 50, 19, 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.stroke();
    ctx.restore();
  }
  // a padlock (paper); open 0..1 lifts the shackle; broken shows a crack
  function padlock(cx, cy, s, color, open = 0, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.save(); ctx.translate(open * 18, -open * 26); ctx.rotate(-open * 0.5);
    ctx.lineWidth = 16; ctx.strokeStyle = C.ink2; ctx.beginPath(); ctx.arc(0, -40, 34, Math.PI, 0); ctx.lineTo(34, -10); ctx.moveTo(-34, -40); ctx.lineTo(-34, -10); ctx.stroke();
    ctx.restore();
    rr(-56, -14, 112, 92, 14); pfill(color, 0.8);
    ctx.beginPath(); ctx.arc(0, 22, 11, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillRect(-4, 24, 8, 26);
    ctx.restore();
  }
  // the hanging shop-style sign that flips OPEN -> CLOSED (k 0..1)
  function sign(cx, cy, t, flip, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(Math.sin(t * 2.4) * 0.04 * (1 + flip * 2) );
    ctx.strokeStyle = C.ink2; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-150, -150); ctx.lineTo(0, -230); ctx.lineTo(150, -150); ctx.stroke();
    pin(0, -232, C.red);
    const sx = Math.abs(Math.cos(flip * Math.PI)), back = flip > 0.5;
    ctx.scale(Math.max(sx, 0.02), 1);
    rr(-250, -150, 500, 230, 26); pfill(back ? C.red : C.green, 1);
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,0.55)"; rr(-232, -132, 464, 194, 18); ctx.stroke();
    title(back ? "CLOSED" : "OPEN", 0, -10 + 40, 120, "#FFFFFF", "center", 1, 440);
    ctx.restore();
  }
  function chip(s, cx, cy, w, bg, ink, a = 1, rot = 0, px = 32, glyph = null) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -46, w, 92, 46); pfill(bg, 1);
    let x0 = 0;
    if (glyph === "bubble") { x0 = 28; ctx.save(); ctx.translate(-w / 2 + 56, -2); rr(-24, -18, 48, 34, 10); pfill(C.red, 0.3, 0.04); poly([[-12, 14], [-18, 28], [2, 16]]); pfill(C.red, 0, 0.04); ctx.restore(); }
    if (glyph === "check") { x0 = 28; check(-w / 2 + 56, 0, 0.5, C.green, 1); }
    txt(s, x0, px * 0.38, F.ui(700, px), ink, "center");
    ctx.restore();
  }
  const SRC_LAW = "Austrian Parliament (PK 1210, 9 Dec 2026) · iGB";

  // ---------- scenes (one per voice line) ----------
  const scenes = [
    // 0: hook — the OPEN sign flips to CLOSED on "closing"; FIRST stamp; the timeline already ticking below
    (t, S) => {
      const flip = inOut(seg(t, Q.closing - 0.25, Q.closing + 0.2));
      sign(540, 640, t, flip, 1);
      stamp("FIRST", 820, 470, C.red, seg(t, Q.first - 0.15, Q.first + 0.15), 0.14, 60);
      timeline(960, t, [0], 1, [1, pop(t, 0.5, 0.3), pop(t, 0.8, 0.3)], false);
      const ph = (t * 0.5) % 1;
      ctx.save(); ctx.beginPath(); ctx.arc(lerp(200, 870, ph), 960, 13, 0, 7); pfill(C.yellow, 0.4, 0.05); ctx.restore();
      strip("then OPEN", 870, 900, 28, "#FFFFFF", C.green, 0.03, pop(t, Q.first, 0.3), F.ui(700, 28));
      strip("CLOSE", 200, 900, 28, "#FFFFFF", C.red, -0.03, pop(t, Q.closing, 0.3), F.ui(700, 28));
    },
    // 1: promise — three date pins, two rule cards (greyed), and the gap bracket with a "?"
    (t, S) => {
      timeline(540, t, [], 1, [0, 1, 2].map((i) => pop(t, Q.dates - 0.1 + i * 0.2, 0.3)));
      gapBracket(430, t, seg(t, Q.gap - 0.5, Q.gap + 0.1));
      [["RULE 1", "?"], ["RULE 2", "?"]].forEach(([h, s], i) => {
        const k = pop(t, Q.rules - 0.1 + i * 0.25, 0.3), x = 330 + i * 420;
        ctx.save(); ctx.translate(...boil(t, 50 + i, 1.5));
        panel(x, 840, 340, 220, h, (i ? 0.03 : -0.03), k * 0.85, C.ink);
        title(s, x, 920, 110, C.creamDk, "center", k);
        ctx.restore();
      });
      spark(540, 830, 30, t, C.red, pop(t, Q.gap, 0.3));
    },
    // 2: context — one licence, one company; every other site has no Austrian licence
    (t, S) => {
      const a = pop(t, Q.one - 0.2, 0.35);
      ctx.save(); ctx.translate(...boil(t, 60, 1.5)); licence(330, 640, 400, 300, -0.03, "ONLINE LICENCE", "Austria · 1 holder", a, true); ctx.restore();
      const w = pop(t, Q.lottery - 0.3, 0.35);
      phone(330, 940, 210, 230, 0.04, w, (sw, sh) => {
        ctx.fillStyle = C.card; ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
        txt("win2day", 0, 10, F.title(40), C.red, "center"); txt("state lottery site", 0, 50, F.ui(600, 18), C.ink2, "center");
      });
      seal(470, 500, 66, "ONLY", "", t, pop(t, Q.only - 0.15, 0.3), 40);
      ["site A", "site B", "site C"].forEach((s, i) => {
        const k = pop(t, S.t0 + 0.4 + i * 0.15, 0.3);
        siteCard(780, 520 + i * 170, 290, 150, s, "off", k * 0.9, (rnd(i) - 0.5) * 0.06);
      });
      txt("no Austrian licence", 780, 1030, F.ui(700, 26), C.ink2, "center", pop(t, S.t0 + 0.8, 0.3));
      exampleTag(900, 445, pop(t, S.t0 + 0.6, 0.3));
      SRC("iGB · ORF", 330, 1060, pop(t, Q.w2d - 0.2, 0.3));
    },
    // 3: 9 Dec vote — calendar page, YES/NO party chips, the monopoly padlock springs open
    (t, S) => {
      const a = pop(t, Q.dec - 0.2, 0.35);
      ctx.save(); ctx.translate(...boil(t, 70, 1.5)); ctx.globalAlpha = clamp(a);
      rr(150, 420, 260, 280, 18); pfill(C.card, 1); ctx.beginPath(); ctx.roundRect(150, 420, 260, 70, [18, 18, 0, 0]); pfill(C.red, 0, 0.06);
      txt("DEC 2026", 280, 468, F.ui(700, 30), "#FFFFFF", "center"); title("9", 280, 650, 160, C.ink, "center");
      ctx.restore();
      const v = pop(t, Q.lower - 0.2, 0.35);
      panel(660, 520, 470, 200, "LOWER HOUSE (NATIONALRAT)", 0.02, v, C.ink);
      const yk = pop(t, Q.voted - 0.2, 0.3);
      chip("YES: ÖVP · SPÖ · NEOS", 660, 520, 420, C.green, "#FFFFFF", yk, -0.02, 26);
      chip("NO: FPÖ · GREENS", 660, 590, 320, C.ink2, "#FFFFFF", pop(t, Q.voted, 0.3), 0.02, 24);
      const open = backOut(seg(t, Q.mono - 0.3, Q.mono + 0.2));
      padlock(330, 900, 1.1, C.amber, open, pop(t, Q.voted - 0.3, 0.3));
      strip("MONOPOLY", 330, 1010, 32, "#FFFFFF", C.red, -0.02, pop(t, Q.voted - 0.3, 0.3), F.ui(700, 32));
      stamp("PASSED", 690, 830, C.red, seg(t, Q.mono - 0.15, Q.mono + 0.15), -0.1, 64);
      strip("next: the upper house (Bundesrat)", 690, 940, 24, C.ink2, "#FFF7D6", 0.02, pop(t, Q.mono + 0.4, 0.3), F.ui(600, 24));
      SRC(SRC_LAW, 540, 1060, pop(t, Q.voted, 0.3));
    },
    // 4: date 1 — unlicensed sites switch OFF; keep going = 18-month wait
    (t, S) => {
      timeline(440, t, [0], 1, [1, 1, 1], false);
      strip("31 DEC 2026", 200, 380, 28, "#FFFFFF", C.red, -0.02, 1, F.ui(700, 28));
      ["site A", "site B", "site C"].forEach((s, i) => {
        const off = t > Q.stop - 0.3 + i * 0.15;
        siteCard(230, 580 + i * 160, 280, 140, s, off ? "off" : "on", pop(t, S.t0 + 0.2 + i * 0.12, 0.3), (rnd(i + 4) - 0.5) * 0.05);
      });
      txt("unlicensed (example)", 230, 1065, F.ui(600, 22), C.ink2, "center", pop(t, S.t0 + 0.5, 0.3));
      const k = pop(t, Q.keep - 0.2, 0.35);
      panel(700, 760, 440, 400, "KEEP GOING?", 0.02, k, C.red);
      title("18", 700, 900, 220, C.red, "center", pop(t, Q.eighteen - 0.25, 0.35));
      txt("months' wait for a licence", 700, 950, F.ui(700, 28), C.ink, "center", pop(t, Q.eighteen, 0.3));
      SRC("Parliament · iGB · DLA Piper", 700, 1030, pop(t, Q.eighteen, 0.3));
    },
    // 5: date 2 — licences can be granted from 1 Jan 2027; a stack of certificates keeps growing; NO CAP seal
    (t, S) => {
      timeline(440, t, [0, 1], 1, [1, 1, 1], false);
      strip("1 JAN 2027", 345, 380, 28, "#FFFFFF", C.red, 0.02, 1, F.ui(700, 28));
      const n = Math.floor(1 + 6 * seg(t, Q.granted - 0.4, Q.cap + 0.8));
      for (let i = 0; i < 7; i++) {
        const k = i < n ? pop(t, Q.granted - 0.4 + i * 0.25, 0.3) : 0;
        ctx.save(); ctx.translate(...boil(t, 90 + i, 1.2));
        licence(300 + (i % 2) * 30, 900 - i * 52, 340, 150, (rnd(i * 2) - 0.5) * 0.12, "LICENCE", "operator " + String.fromCharCode(65 + i), k);
        ctx.restore();
      }
      exampleTag(300, 1045, pop(t, Q.granted, 0.3));
      seal(770, 680, 150, "NO CAP", "on licence numbers", t, pop(t, Q.cap - 0.2, 0.35), 74);
      strip("min. capital €3 million", 770, 900, 28, C.ink, C.card, 0.02, pop(t, Q.cap + 0.4, 0.3), F.ui(700, 28));
      SRC("iGB · DLA Piper", 770, 960, pop(t, Q.cap + 0.4, 0.3));
    },
    // 6: date 3 — 1 Oct 2027: the new licensed sites switch to LIVE
    (t, S) => {
      timeline(440, t, [0, 1, 2], 1, [1, 1, 1], false);
      strip("1 OCT 2027", 870, 380, 28, "#FFFFFF", C.red, 0.02, 1, F.ui(700, 28));
      for (let i = 0; i < 6; i++) {
        const x = 230 + (i % 3) * 310, y = 620 + Math.floor(i / 3) * 210, live = t > Q.live - 0.5 + i * 0.1;
        siteCard(x, y, 270, 170, "licensed " + String.fromCharCode(65 + i), live ? "live" : "soon", pop(t, S.t0 + 0.15 + i * 0.08, 0.3), (rnd(i + 9) - 0.5) * 0.05);
        if (live) check(x + 100, y - 70, 0.5, C.green, seg(t, Q.live - 0.5 + i * 0.1, Q.live - 0.2 + i * 0.1));
      }
      exampleTag(230, 1010, pop(t, S.t0 + 0.4, 0.3));
      SRC(SRC_LAW, 640, 1010, pop(t, S.t0 + 0.4, 0.3));
    },
    // 7: rule 1 — one central block register feeding casinos, slot halls and online sites
    (t, S) => {
      const a = pop(t, Q.reg - 0.3, 0.35);
      chip("BLOCK ME", 260, 450, 300, C.red, "#FFFFFF", pop(t, Q.blockme - 0.4, 0.3), -0.03, 34);
      arrow(410, 470, 450, 540, t, pop(t, Q.blockme - 0.2, 0.3), C.red, true, 1.6);
      ctx.save(); ctx.translate(...boil(t, 100, 1.5)); panel(540, 600, 420, 150, "CENTRAL REGISTER", 0, a, C.ink); ctx.restore();
      txt("one list · every provider", 540, 650, F.ui(700, 28), C.ink, "center", a);
      const D = [["CASINOS", 230], ["SLOT HALLS", 540], ["ONLINE SITES", 850]];
      D.forEach(([s, x], i) => {
        const k = pop(t, S.t0 + 0.6 + i * 0.12, 0.3), lk = t > Q.casinos - 0.3 + i * 0.4 ? 1 : 0;
        arrow(540, 680, x, 800, t + i * 0.3, k, C.ink3, true, 1.1);
        ctx.save(); ctx.translate(...boil(t, 110 + i, 1.5)); rr(x - 135, 810, 270, 160, 16); pfill(C.card, 0.8 * k); ctx.restore();
        txt(s, x, 860, F.title(36), C.ink, "center", k);
        padlock(x, 925, 0.42, lk ? C.red : C.creamDk, lk ? 0 : 0.6, k);
      });
      strip("lotto not included", 540, 1015, 24, C.ink2, "#FFF7D6", -0.02, pop(t, Q.sites7, 0.3), F.ui(600, 24));
      SRC("Parliament · ORF · iGB", 540, 1062, pop(t, Q.sites7, 0.3));
    },
    // 8: rule 2 — one limit gauge filled by deposits from three sites; "one per site" is crossed out; block chip
    (t, S) => {
      const a = pop(t, Q.limit - 0.3, 0.35);
      panel(400, 680, 560, 470, "YOUR DEPOSIT LIMIT", -0.01, a, C.ink);
      const fills = [0.28, 0.25, 0.3], gk = seg(t, Q.every - 0.4, Q.every + 1.2);
      let acc = 0;
      ctx.save(); ctx.globalAlpha = clamp(a); rr(170, 520, 460, 70, 35); pfill(C.creamDk, 0, 0.06); ctx.restore();
      ["site A", "site B", "site C"].forEach((s, i) => {
        const k = clamp(gk * 3 - i), wv = 460 * fills[i] * k;
        ctx.save(); ctx.globalAlpha = clamp(a); ctx.save(); rr(170, 520, 460, 70, 35); ctx.clip();
        ctx.fillStyle = [C.blue, C.amber, C.teal][i]; ctx.fillRect(170 + acc, 520, wv, 70); ctx.restore(); ctx.restore();
        coin(220 + i * 180, 700 + (1 - clamp(k * 2)) * -40, 46, "€", [C.blue, C.amber, C.teal][i], "#FFFFFF", a * (k < 1 ? 1 : 0.6));
        txt(s, 220 + i * 180, 780, F.ui(700, 24), C.ink2, "center", a);
        acc += 460 * fills[i] * k;
      });
      txt("one limit, counted across every site", 400, 850, F.ui(700, 28), C.ink, "center", pop(t, Q.every, 0.3));
      exampleTag(560, 900, a);
      const pk = pop(t, Q.per - 0.4, 0.3);
      panel(810, 520, 260, 170, "OLD WAY", 0.04, pk, C.ink2);
      txt("one limit", 810, 560, F.ui(700, 28), C.ink, "center", pk); txt("per site", 810, 596, F.ui(700, 28), C.ink, "center", pk);
      cross(810, 540, 110, seg(t, Q.per - 0.1, Q.per + 0.2));
      const bk = pop(t, Q.regs - 0.2, 0.35);
      panel(810, 820, 260, 230, "ILLEGAL SITES", -0.03, bk, C.red);
      txt("site: blocked", 810, 870, F.ui(700, 26), C.ink, "center", bk);
      txt("payments: blocked", 810, 912, F.ui(700, 26), C.ink, "center", seg(t, Q.payments - 0.3, Q.payments));
      padlock(810, 990 - 20, 0.32, C.red, 0, bk);
      SRC("Parliament · heute.at · DLA Piper", 400, 1062, pop(t, Q.every, 0.3));
    },
    // 9: the turn — the gap: months tick 1..9 between 1 Jan and 1 Oct; only one licence lit
    (t, S) => {
      timeline(470, t, [0, 1, 2], 1, [1, 1, 1], true);
      const gk = seg(t, Q.nine - 0.4, Q.nine + 1.4), m = Math.floor(clamp(gk) * 9);
      if (gk > 0) {
        const x0 = TL_X[1] + 30, x1 = lerp(x0, TL_X[2] - 30, clamp(gk));
        ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.setLineDash([14, 12]);
        ctx.beginPath(); ctx.moveTo(x0, 620); ctx.lineTo(x0, 640); ctx.lineTo(x1, 640); ctx.lineTo(x1, 620); ctx.stroke(); ctx.restore();
        strip("≈ 9 MONTHS", 640, 606, 30, "#FFFFFF", C.red, -0.02, seg(gk, 0.6, 1), F.ui(700, 30));
      }
      for (let i = 0; i < 9; i++) { const x = lerp(395, 820, i / 8); ctx.save(); ctx.globalAlpha = i < m ? 1 : 0.25; ctx.beginPath(); ctx.arc(x, 690, 12, 0, 7); pfill(i < m ? C.red : C.ink3, 0.3, 0.05); ctx.restore(); }
      const ok = pop(t, Q.only9 - 0.3, 0.35);
      ctx.save(); ctx.translate(...boil(t, 120, 1.5)); licence(320, 890, 360, 230, -0.03, "win2day", "legal online", ok, true); ctx.restore();
      ["site A", "site B"].forEach((s, i) => siteCard(700 + i * 170, 890, 160, 200, s, i ? "soon" : "off", pop(t, Q.only9 + i * 0.12, 0.3), (i ? 0.04 : -0.04)));
      strip("ONLY ONE", 320, 760, 32, "#FFFFFF", C.red, -0.04, pop(t, Q.only9, 0.3), F.ui(700, 32));
      SRC("ORF · vienna.at (APA)", 540, 1055, pop(t, Q.legal, 0.3));
    },
    // 10: warning — player traffic leaks across the border to an offshore site; it's a warning, not a fact
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.setLineDash([22, 14]); ctx.lineWidth = 8; ctx.strokeStyle = C.ink2;
      ctx.beginPath(); ctx.moveTo(560, 420); ctx.lineTo(540, 1040); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      strip("AUSTRIA", 300, 440, 30, "#FFFFFF", C.red, -0.03, a, F.ui(700, 30));
      strip("OFFSHORE", 790, 440, 30, "#FFFFFF", C.ink, 0.03, a, F.ui(700, 30));
      phone(290, 730, 230, 400, -0.04, a, (sw, sh) => {
        ctx.fillStyle = C.card; ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
        txt("PLAYER", 0, -60, F.ui(700, 28), C.ink2, "center"); txt("account", 0, -24, F.ui(600, 22), C.ink3, "center");
        ctx.beginPath(); ctx.arc(0, 50, 40, 0, 7); ctx.fillStyle = C.creamDk; ctx.fill();
      });
      const pk = seg(t, Q.push - 0.3, Q.push + 0.5);
      for (let i = 0; i < 3; i++) arrow(420, 640 + i * 90, 660, 640 + i * 90, t + i * 0.33, pk, C.red, true, 1.3);
      siteCard(810, 730, 260, 300, "offshore site", "on", pop(t, Q.offshore - 0.3, 0.35), 0.04);
      strip("no Austrian licence", 810, 920, 24, C.ink, "#FFF7D6", -0.02, pop(t, Q.offshore, 0.3), F.ui(600, 24));
      strip("a warning, not a forecast", 540, 1000, 26, C.ink2, C.card, 0.01, pop(t, Q.warn, 0.3), F.ui(700, 26));
      SRC("iGB (ÖVWG) · ORF (VWG)", 540, 1058, pop(t, Q.warn, 0.3));
    },
    // 11: verdict — the sign swings CLOSED, the clock runs across the gap; does the player wait?
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.translate(310, 330); ctx.scale(0.62, 0.62); ctx.translate(-310, -330); sign(310, 700, t, 1, a); ctx.restore();
      timeline(860, t, [0, 1, 2], a, [1, 1, 1], false);
      const ph = (t * 0.35) % 1;
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.beginPath(); ctx.arc(lerp(TL_X[1], TL_X[2], ph), 860, 16, 0, 7); pfill(C.yellow, 0.4, 0.05); ctx.restore();
      gapBracket(780, t, a, "9 MONTHS");
      // a clock with a sweeping hand
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(800, 510);
      ctx.beginPath(); ctx.arc(0, 0, 120, 0, 7); pfill(C.card, 1);
      ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 104, 0, 7); ctx.stroke();
      for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * Math.PI / 6); ctx.fillStyle = C.ink2; ctx.fillRect(-3, -96, 6, 16); ctx.restore(); }
      ctx.save(); ctx.rotate(Math.floor(t * 12) * 0.2); ctx.fillStyle = C.red; ctx.fillRect(-4, -84, 8, 88); ctx.restore();
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
      title("WAIT?", 800, 715, 70, C.yellow, "center", pop(t, Q.wait - 0.3, 0.3));
      strip("1 JAN → 1 OCT 2027", 540, 980, 28, C.ink, C.card, -0.01, a, F.ui(700, 28));
    },
    // 12: CTA — check the licence card + comment chip
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4);
      panel(540, 610, 820, 380, "BEFORE NEW YEAR", -0.015, a, C.ink);
      const items = ["Open your site's licence page", "Look for an Austrian licence", "No licence? It must stop by 31 Dec"];
      items.forEach((s, i) => {
        const y = 520 + i * 90, k = seg(t, Q.check - 0.2 + i * 0.4, Q.check + 0.2 + i * 0.4);
        stepBadge(i + 1, 200, y - 10, k > 0.5, a);
        txt(s, 250, y, F.ui(700, 32), C.ink, "left", a);
      });
      chip("CHECK THE LICENCE", 330, 870, 440, C.yellow, C.ink, pop(t, Q.check - 0.2, 0.4), -0.03, 32, "check");
      const s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.translate(540, 990); ctx.scale(s, s); chip("WOULD YOU WAIT 9 MONTHS?", 0, 0, 780, C.card, C.red, pop(t, Q.would - 0.2, 0.4), 0.015, 34, "bubble"); ctx.restore();
      txt("18+ · educational, not gambling advice", 770, 880, F.ui(500, 22), C.ink3, "center", a);
    },
    // 13: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 620, 200, "SHUT, THEN OPEN", "31 DEC → 1 OCT", t, p, 54);
      spark(250, 450, 40, t, C.yellow, p); spark(830, 810, 30, t, C.yellow, p);
      timeline(900, t, [0, 1, 2], p * 0.9, [1, 1, 1], false);
      const ph = (t * 0.5) % 1;
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.beginPath(); ctx.arc(lerp(200, 870, ph), 900, 13, 0, 7); pfill(C.yellow, 0.4, 0.05); ctx.restore();
      strip("Follow for one of these every day", 540, 1010, 40, C.ink, C.card, -0.015, seg(t, S.t0 + 0.4, S.t0 + 0.8), F.ui(700, 40));
    }
  ];
  function render(time) {
    const t = clamp(time, 0, DUR);
    let n = 0;
    SCN.forEach((s, i) => { if (t >= sceneStart(s)) n = i; });
    const S = { t0: sceneStart(SCN[n]), t1: sceneEnd(SCN[n]) };
    ctx.save();
    bg(t, n);
    header(t);
    // stop-motion entrance: the stage content drops in with a small overshoot
    const e = n === 0 ? 1 : backOut(seg(t, S.t0, S.t0 + 0.3), 1.6);
    ctx.save(); ctx.translate(540, 700); ctx.scale(lerp(0.9, 1, e), lerp(0.9, 1, e)); ctx.translate(-540, -700 - (1 - clamp(e)) * 40); ctx.globalAlpha = clamp(e * 2);
    scenes[n](t, S);
    ctx.restore();
    headline(t, n, S.t0);
    host(t);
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
