// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with an original paper host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1070): paper cards, phones and notes with soft drop shadows and paper grain · paper-strip captions (y 1110-1250)
// · the host (the creator's Lottie character, bottom centre, from y ~1250 down). Backgrounds per scene: "cream" (torn side strips),
// "rose" (rose paper over a torn cream sheet), "terra" (terracotta glow, dark edges).
// Example content: the 2026-12-14 Stake.US reel. Per reel, edit: BRAND, KICKER, HEAD, BGS, POSES, SURPRISE, cue times (Q), sound events (EV), scenes.
(function () {
  const W = 1080, H = 1920;
  const cv = document.getElementById("c");
  const ctx = cv.getContext("2d");
  // ---------- palette: paper ----------
  const C = {
    cream: "#E7E1D6", creamDk: "#CBC3B6", card: "#FAF6EE", card2: "#F1EBDF", ink: "#1E1A18", ink2: "#5B534C", ink3: "#958B80",
    rose: "#C98385", roseDk: "#B56E71", terra: "#C86A4C", terraDk: "#2A140F",
    red: "#D9472B", yellow: "#FFD21F", amber: "#F2A23A", green: "#3E9B6A", blue: "#6E8FE8", lilac: "#B9A3F0",
    // host
    skin: "#E8B48A", skinDk: "#D39A6F", hair: "#3A2620", hairDk: "#2A1B16", shirt: "#2E8B86", shirtDk: "#22706C", tee: "#F4F1EA",
    pants: "#3B3F4A", eye: "#FBF8F2", pupil: "#1A1717", mouth: "#5A1E1A", glasses: "#1E1B1A", cheek: "rgba(225,110,95,0.22)"
  };
  const F = {
    title: (px) => `400 ${px}px Anton, "Bebas Neue", Impact, sans-serif`,
    ui: (w, px) => `${w} ${px}px Fredoka, Inter, "Helvetica Neue", Arial, sans-serif`
  };
  // ---------- per-reel framing content (edit for each story) ----------
  const BRAND = "Inside iGaming Tech";
  const KICKER = "SWEEPSTAKES · US";
  // one headline per scene (index = position in SCN)
  const HEAD = [
    ["STAKE SHUTS", "ITS US DOOR."], ["US STREAMER DEALS:", "ENDING."], ["UP TO $360M", "IN DEALS."], ["WHY PULL BACK?", "HOW IT WORKS."],
    ["STEP 1:", "BUY GOLD COINS."], ["STEP 2:", "CASH OUT IN CRYPTO."], ["UTAH ALLEGES:", "A 24-HOUR CASINO."], ["AT LEAST 4", "GOVERNMENT LAWSUITS."],
    ["5 MORE STATES", "BLOCKED."], ["STAKE SAYS:", "NOT REAL-MONEY GAMBLING."], ["NEW PLAYERS:", "DOOR CLOSED."], ["DOOR CLOSES DEC 11.", "COURTS DO THE REST."],
    ["ON A SWEEPS SITE?", "CHECK YOUR STATE."], ["STAKE'S US DOOR.", "CLOSING DEC 11."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "rose", "cream", "cream", "cream", "cream", "rose", "cream", "terra"];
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
  Q.shuts = wt(0, "shuts", 0.1); Q.door0 = wt(0, "door", 0.35); Q.signups = wt(0, "sign-ups", 0.55); Q.d11 = wt(0, "11", 0.9);
  Q.bloom = wt(1, "Bloomberg", 0.05); Q.ending = wt(1, "ending", 0.45); Q.streamers = wt(1, "streamers", 0.7); Q.promote = wt(1, "promote", 0.9);
  Q.worth = wt(2, "worth", 0.2); Q.m360 = wt(2, "$360", 0.4); Q.months = wt(2, "months", 0.7);
  Q.why = wt(3, "why", 0.1); Q.start = wt(3, "Start", 0.5); Q.works = wt(3, "works", 0.95);
  Q.gold = wt(4, "gold", 0.3); Q.play = wt(4, "play", 0.5); Q.bundled = wt(4, "bundled", 0.75); Q.cash4 = wt(4, "Cash", 0.95);
  Q.cash5 = wt(5, "Cash", 0.3); Q.redeemed = wt(5, "redeemed", 0.6); Q.crypto = wt(5, "crypto", 0.95);
  Q.problem = wt(6, "problem", 0.2); Q.utah6 = wt(6, "Utah's", 0.35); Q.alleges = wt(6, "alleges", 0.55); Q.casino = wt(6, "casino", 0.95);
  Q.filed = wt(7, "filed", 0.15); Q.nov = wt(7, "November", 0.35); Q.four = wt(7, "four", 0.75); Q.lawsuits = wt(7, "lawsuits", 0.95);
  Q.oct = wt(8, "October", 0.1); Q.five = wt(8, "five", 0.45); Q.blocked = wt(8, "blocked", 0.7); Q.texas = wt(8, "Texas", 0.95);
  Q.says = wt(9, "says", 0.1); Q.isnt = wt(9, "isn't", 0.3); Q.laws = wt(9, "laws", 0.95);
  Q.existing = wt(10, "Existing", 0.05); Q.keep = wt(10, "keep", 0.35); Q.newp = wt(10, "New", 0.6); Q.door10 = wt(10, "door", 0.95);
  Q.so = lines[11].t0; Q.closes = wt(11, "closes", 0.2); Q.lawsuits11 = wt(11, "lawsuits", 0.6); Q.shut = wt(11, "shut", 0.95);
  Q.playing = lines[12].t0; Q.check = wt(12, "Check", 0.35); Q.send = wt(12, "send", 0.6); Q.cash12 = wt(12, "Cash", 0.95);
  Q.last = lines[13].t0; Q.closes13 = wt(13, "closes", 0.5); Q.end = lines[13].t1;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 6 && k !== 11 && k !== 12 && k !== 13) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "grains", { dur: 0.8 }); ev(Q.shuts, "hit"); ev(Q.door0, "lock"); ev(Q.d11, "stamp");
  ev(Q.bloom, "pop"); ev(Q.ending, "snap"); ev(Q.promote, "drain");
  ev(Q.worth, "grains", { dur: 0.9 }); ev(Q.m360, "hit"); ev(Q.months, "tick");
  ev(Q.why, "pop"); ev(Q.start, "tick"); ev(Q.works, "tick");
  ev(Q.gold, "pop"); ev(Q.play, "tick"); ev(Q.bundled, "drawer"); ev(Q.cash4, "chime");
  ev(Q.cash5, "pop"); ev(Q.redeemed, "rise", { dur: 0.6 }); ev(Q.crypto, "hit");
  ev(lines[6].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.problem, "hit"); ev(Q.alleges, "pop"); ev(Q.casino, "alert");
  ev(Q.filed, "drawer"); ev(Q.four, "grains", { dur: 0.7 }); ev(Q.lawsuits, "stamp");
  ev(Q.oct, "pop"); ev(Q.five, "grains", { dur: 0.9 }); ev(Q.texas, "lock");
  ev(Q.says, "pop"); ev(Q.isnt, "tick"); ev(Q.laws, "tick");
  ev(Q.existing, "pop"); ev(Q.keep, "chime"); ev(Q.newp, "snap"); ev(Q.door10, "lock");
  ev(lines[11].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.closes, "lock"); ev(Q.shut, "chime");
  ev(Q.playing, "whoosh"); ev(Q.check, "snap"); ev(Q.send, "pop");
  ev(Q.last, "whoosh"); ev(Q.closes13, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [0.15, Q.d11, Q.m360, Q.casino, Q.lawsuits, Q.door10];   // red "surprise" ticks around the host's head
  const QUESTION = [[lines[3].t0 - 0.2, lines[3].t1 + 0.4], [lines[12].t0 - 0.2, Q.check]];   // the Lottie's "?" pops in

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

  // ---------- scenes (one per voice line, quick cuts like the reference) ----------
  const scenes = [
    // 0: hook — the sign-up page gets stamped CLOSED DEC 11
    (t, S) => {
      ctx.save(); ctx.translate(...boil(t, 1, 2));
      pcard(520, 690, 640, 600, -0.02, C.card);
      rr(220, 420, 600, 50, 10); pfill(C.card2, 0); ctx.fillStyle = C.creamDk; [0, 1, 2].forEach((i) => { ctx.beginPath(); ctx.arc(250 + i * 28, 445, 8, 0, 7); ctx.fill(); });
      txt("stake.us  ·  sign up", 540, 455, F.ui(600, 26), C.ink2, "center");
      txt("Create your account", 520, 540, F.ui(700, 44), C.ink, "center");
      ["Email", "Password"].forEach((s, i) => { rr(260, 580 + i * 100, 520, 76, 12); pfill(C.card2, 0.2); txt(s, 290, 628 + i * 100, F.ui(500, 30), C.ink3); });
      rr(300, 800, 440, 90, 45); pfill(t > Q.d11 - 0.1 ? C.creamDk : C.green, 0.6);
      txt("Sign up", 520, 858, F.ui(700, 38), "#FFFFFF", "center");
      ctx.restore();
      seal(865, 480, 105, "DEC 11", "NEW SIGN-UPS STOP", t, 1, 60);
      stamp("CLOSED", 520, 700, C.red, Math.max(0, seg(t, Q.d11 - 0.15, Q.d11 + 0.2)), -0.12, 90);
      SRC("Bloomberg via Investing.com · GamingToday · Dec 8, 2026", 540, 1060);
    },
    // 1: US streamer deals end
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      phone(540, 650, 380, 620, 0.03, p, (w, h) => {
        rr(-w / 2, -h / 2, w, h * 0.62, 0); pfill("#2C2A33", 0, 0.08);
        ctx.beginPath(); ctx.arc(0, -h * 0.2, 60, 0, 7); pfill("#6E6A80", 0.3); ctx.beginPath(); ctx.ellipse(0, -h * 0.2 + 150, 110, 80, 0, Math.PI, 0); pfill("#6E6A80", 0.3);
        rr(-w / 2 + 20, -h / 2 + 50, 90, 40, 8); pfill(C.red, 0); txt("LIVE", -w / 2 + 65, -h / 2 + 79, F.ui(700, 24), "#FFFFFF", "center");
        for (let i = 0; i < 3; i++) { const yy = h * 0.18 + i * 56 - ((t * 30) % 56); rr(-w / 2 + 20, yy, w * 0.7 - i * 30, 40, 20); pfill(C.card2, 0.2); }
        txt("slots stream · example", 0, h / 2 - 20, F.ui(500, 20), C.ink3, "center");
      });
      cross(540, 650, 230, pop(t, Q.ending - 0.1, 0.35));
      strip("US streamer deals: ending", 540, 1010, 40, "#FFFFFF", C.red, -0.02, seg(t, Q.streamers - 0.3, Q.streamers), F.ui(700, 40));
      SRC("Bloomberg via Investing.com · NetInfluencer", 540, 1065, p);
    },
    // 2: up to $360M over 16 months
    (t, S) => {
      const k = pop(t, Q.m360 - 0.25, 0.45);
      seal(540, 640, 250 * lerp(0.6, 1, clamp(k)), "$360M", "UP TO · 16 MONTHS", t, 0.3 + 0.7 * clamp(k), 150);
      spark(250, 430, 40, t, C.red); spark(850, 860, 32, t, C.yellow);
      strip("deals to livestream slots, Bloomberg reported", 540, 990, 32, C.ink, C.card, 0.01, seg(t, Q.months - 0.3, Q.months), F.ui(600, 32));
      SRC("Bloomberg via Investing.com · NetInfluencer", 540, 1065, k);
    },
    // 3: how does it work? three steps, empty for now
    (t, S) => {
      [0, 1, 2].forEach((i) => {
        const k = pop(t, Q.start - 0.4 + i * 0.15, 0.35), x = 230 + i * 310;
        ctx.save(); ctx.translate(...boil(t, 20 + i, 2)); pcard(x, 640, 260, 340, (i - 1) * 0.04, C.card, 18, k);
        title("?", x, 690, 140, i === 1 ? C.yellow : "#FFFFFF", "center", k * (0.6 + 0.4 * Math.sin(t * 4 + i)));
        ctx.restore(); stepBadge(i + 1, x - 110, 470, false, k);
      });
      strip("how Stake.US works", 540, 960, 40, C.ink, C.card, -0.015, seg(t, Q.works - 0.4, Q.works), F.ui(700, 40));
    },
    // 4: step 1 — buy gold coins, bundled with Stake Cash
    (t, S) => {
      stepBadge(1, 150, 400, true);
      const g = pop(t, Q.gold - 0.3, 0.35);
      for (let i = 0; i < 5; i++) coin(330 + (i % 2) * 18, 760 - i * 40, 110, i === 4 ? "GC" : "", C.yellow, C.ink, g);
      txt("Gold Coins", 330, 900, F.ui(700, 36), C.ink, "center", g);
      txt("you pay real money", 330, 945, F.ui(500, 28), C.ink2, "center", seg(t, Q.play - 0.3, Q.play));
      const b = pop(t, Q.bundled - 0.3, 0.4);
      ctx.save(); ctx.translate(...boil(t, 31, 2));
      txt("+", 560, 700, F.title(110), C.red, "center", b);
      coin(780, 660, 120, "SC", C.green, "#FFFFFF", b);
      ctx.restore();
      strip("Stake Cash (bundled)", 780, 850, 34, "#FFFFFF", C.green, 0.02, seg(t, Q.cash4 - 0.3, Q.cash4), F.ui(700, 34));
      SRC("GamingToday · NetInfluencer · Utah AG complaint", 540, 1065, g);
    },
    // 5: step 2 — Stake Cash redeemed for crypto
    (t, S) => {
      stepBadge(2, 150, 400, true);
      const a = pop(t, Q.cash5 - 0.3, 0.35);
      coin(260, 660, 130, "SC", C.green, "#FFFFFF", a);
      const r = seg(t, Q.redeemed - 0.2, Q.redeemed + 0.5);
      ctx.save(); ctx.globalAlpha = clamp(r * 2); ctx.translate(...boil(t, 41, 2));
      ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.setLineDash([2, 26]);
      ctx.beginPath(); ctx.moveTo(420, 660); ctx.lineTo(420 + 230 * r, 660); ctx.stroke(); ctx.setLineDash([]);
      poly([[670, 630], [710, 660], [670, 690]]); pfill(C.red, 0.4);
      ctx.restore();
      const c = pop(t, Q.crypto - 0.3, 0.4);
      ctx.save(); ctx.translate(840, 660); ctx.rotate(Math.sin(Math.floor(t * 12) * 0.5) * 0.08);
      coin(0, 0, 140, "", C.amber, C.ink, c);
      ctx.globalAlpha *= clamp(c); poly([[0, -70], [60, -35], [60, 35], [0, 70], [-60, 35], [-60, -35]]); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
      ctx.restore();
      strip("redeemable for crypto", 640, 900, 40, C.ink, C.card, -0.01, c, F.ui(700, 40));
      SRC("Bloomberg via Investing.com · GamingToday · NetInfluencer", 540, 1065, a);
    },
    // 6: the turn — Utah's attorney general alleges a 24-hour casino
    (t, S) => {
      const p = pop(t, S.t0 + 0.1, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(...boil(t, 51, 2));
      pcard(420, 640, 560, 600, -0.03, C.card); pin(420, 360);
      txt("UTAH ATTORNEY GENERAL", 420, 430, F.ui(700, 28), C.red, "center");
      txt("complaint · Nov 17, 2026", 420, 470, F.ui(500, 26), C.ink2, "center");
      ctx.fillStyle = C.creamDk; for (let i = 0; i < 4; i++) ctx.fillRect(190, 510 + i * 34, 460 - (i % 2) * 70, 10);
      txt("alleges Stake.us has run", 420, 700, F.ui(600, 32), C.ink, "center", seg(t, Q.alleges - 0.3, Q.alleges));
      txt("“a 24-hour casino”", 420, 760, F.ui(700, 46), C.red, "center", seg(t, Q.casino - 0.4, Q.casino));
      txt("for Utahns since 2022", 420, 810, F.ui(600, 32), C.ink, "center", seg(t, Q.casino - 0.2, Q.casino + 0.1));
      ctx.restore();
      const ck = pop(t, Q.casino - 0.5, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(ck); ctx.translate(820, 520);
      ctx.beginPath(); ctx.arc(0, 0, 120, 0, 7); pfill("#FFFFFF", 1);
      title("24", 0, 30, 90, C.yellow, "center", 1);
      const an = t * 4; ctx.strokeStyle = C.red; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * 95, Math.sin(an) * 95); ctx.stroke();
      ctx.restore();
      SRC("Utah Attorney General, 17 Nov 2026 · Bloomberg via Investing.com", 540, 1065, p);
    },
    // 7: at least four government lawsuits
    (t, S) => {
      for (let i = 0; i < 4; i++) {
        const k = pop(t, Q.filed - 0.2 + i * 0.25, 0.35);
        doc(300 + i * 160, 640 + (i % 2) * 30, 260, 340, (i - 1.5) * 0.08, i === 0 ? "UTAH · NOV" : "LAWSUIT", k, i === 0);
      }
      const fk = pop(t, Q.four - 0.3, 0.4);
      seal(860, 470, 95, "4+", "GOVT SUITS", t, fk, 86);
      strip("at least four government lawsuits", 540, 960, 38, "#FFFFFF", C.red, -0.015, seg(t, Q.lawsuits - 0.4, Q.lawsuits), F.ui(700, 38));
      SRC("Bloomberg via Investing.com · GamingToday · NetInfluencer", 540, 1065, fk);
    },
    // 8: five more states blocked since October
    (t, S) => {
      const st = ["TX", "OK", "MS", "AR", "UT"];
      st.forEach((s, i) => {
        const k = pop(t, Q.oct - 0.2 + i * 0.22, 0.3);
        const x = 170 + i * 185, y = 620 + (i % 2) * 40;
        tile(s, x, y, 160, (rnd(i * 3) - 0.5) * 0.2, k, seg(t, Q.blocked - 0.3 + i * 0.08, Q.blocked + i * 0.08));
      });
      strip("blocked in Stake.US terms since October", 540, 900, 36, C.ink, C.card, 0.01, seg(t, Q.five - 0.3, Q.five), F.ui(700, 36));
      SRC("NetInfluencer (citing Gaming America) · iGaming Future · Gambling.com", 540, 1065, clamp(pop(t, S.t0, 0.4)));
    },
    // 9: Stake's position
    (t, S) => {
      const p = pop(t, S.t0 + 0.1, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(...boil(t, 61, 2));
      pcard(540, 640, 780, 440, 0.02, "#FFF7D6"); pin(540, 440, C.blue);
      txt("STAKE SAYS", 540, 520, F.ui(700, 30), C.ink2, "center");
      txt("its sweepstakes model is", 540, 590, F.ui(600, 38), C.ink, "center");
      txt("not real-money gambling", 540, 650, F.ui(700, 46), C.red, "center", seg(t, Q.isnt - 0.3, Q.isnt));
      txt("and it complies with local laws", 540, 730, F.ui(600, 36), C.ink, "center", seg(t, Q.laws - 0.6, Q.laws - 0.2));
      ctx.restore();
      strip("no comment on the wind-down, per NetInfluencer", 540, 960, 30, C.ink2, C.card, -0.01, seg(t, Q.laws, Q.laws + 0.3), F.ui(600, 30));
      SRC("NetInfluencer · GamingToday · Investing.com", 540, 1065, p);
    },
    // 10: existing players reportedly keep access; new players get a closed door
    (t, S) => {
      const a = pop(t, Q.existing - 0.2, 0.35), b = pop(t, Q.newp - 0.3, 0.35);
      ctx.save(); ctx.translate(...boil(t, 71, 2));
      pcard(300, 640, 400, 420, -0.04, C.card, 18, a);
      txt("EXISTING", 300, 520, F.title(56), C.ink, "center", a); check(300, 640, 1.6, C.green, seg(t, Q.keep - 0.2, Q.keep + 0.2));
      txt("keep access", 300, 770, F.ui(700, 34), C.green, "center", a); txt("(reportedly)", 300, 810, F.ui(500, 26), C.ink3, "center", a);
      ctx.restore();
      ctx.save(); ctx.translate(...boil(t, 73, 2));
      pcard(780, 640, 400, 420, 0.04, C.card, 18, b);
      txt("NEW", 780, 520, F.title(56), C.ink, "center", b);
      ctx.globalAlpha *= clamp(b); rr(710, 570, 140, 200, 8); pfill("#8A5A3C", 0.6); ctx.beginPath(); ctx.arc(825, 675, 8, 0, 7); ctx.fillStyle = C.yellow; ctx.fill();
      ctx.restore();
      cross(780, 670, 110, pop(t, Q.door10 - 0.2, 0.35));
      SRC("NetInfluencer (citing sweepstakes trade sites) · Casinos.com", 540, 1065, a);
    },
    // 11: verdict — the door closes Dec 11; the lawsuits decide the rest
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.4);
      const sw = inOut(seg(t, Q.closes - 0.3, Q.closes + 0.4));
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(420, 640);
      rr(-170, -300, 340, 600, 10); pfill("#3A2A22", 1);
      ctx.save(); ctx.translate(-160, 0); ctx.scale(lerp(0.35, 1, sw), 1); rr(0, -290, 320, 580, 8); pfill("#8A5A3C", 0.8); ctx.beginPath(); ctx.arc(280, 0, 12, 0, 7); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(0, -120); ctx.rotate(Math.sin(t * 3) * 0.06); rr(-110, -40, 220, 80, 10); pfill(C.card, 0.6); txt("CLOSED · DEC 11", 0, 10, F.ui(700, 26), C.red, "center"); ctx.restore();
      ctx.restore();
      for (let i = 0; i < 4; i++) doc(790, 520 + i * 70, 190, 240, (i - 1.5) * 0.06 + Math.sin(t * 2 + i) * 0.02, "LAWSUIT", seg(t, Q.lawsuits11 - 0.4 + i * 0.1, Q.lawsuits11 + i * 0.1));
    },
    // 12: CTA — check your state's rules; send to a friend with Stake Cash
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(...boil(t, 81, 2));
      pcard(540, 560, 820, 340, -0.02, C.card);
      txt("ON A SWEEPS SITE?", 540, 450, F.ui(700, 30), C.red, "center");
      const k = seg(t, Q.check - 0.2, Q.check + 0.3);
      check(220, 540, 0.9, C.green, k); txt("check your state's rules", 270, 555, F.ui(700, 40), C.ink, "left", 0.4 + 0.6 * k);
      check(220, 620, 0.9, C.green, k); txt("know when your coins can be redeemed", 270, 635, F.ui(600, 30), C.ink2, "left", 0.4 + 0.6 * k);
      txt("18+ · educational, not gambling advice", 540, 700, F.ui(500, 24), C.ink3, "center");
      ctx.restore();
      const sk = pop(t, Q.send - 0.2, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(sk); ctx.translate(540, 900); ctx.rotate(-0.02); const s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7); ctx.scale(s, s);
      rr(-400, -60, 800, 120, 60); pfill(C.yellow, 1);
      txt("↗ SEND TO A FRIEND WITH STAKE CASH", 0, 14, F.ui(700, 36), C.ink, "center");
      ctx.restore();
    },
    // 13: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 620, 200, "DEC 11", "NEW SIGN-UPS STOP", t, p, 120);
      spark(260, 470, 40, t, C.yellow, p); spark(820, 820, 30, t, C.yellow, p);
      strip("Follow for one of these every day", 540, 960, 40, C.ink, C.card, -0.015, seg(t, S.t0 + 0.4, S.t0 + 0.8), F.ui(700, 40));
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
