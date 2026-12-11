// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with an original paper host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1070): paper cards, phones and notes with soft drop shadows and paper grain · paper-strip captions (y 1110-1250)
// · the host (the creator's Lottie character, bottom centre, from y ~1250 down). Backgrounds per scene: "cream" (torn side strips),
// "rose" (rose paper over a torn cream sheet), "terra" (terracotta glow, dark edges).
// This reel: 5 things RIPS platforms are missing (2026-12-17, the creator's own post). Per reel, edit: BRAND, KICKER, HEAD, BGS, POSES, SURPRISE, cue times (Q), sound events (EV), scenes.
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
  const KICKER = "RIPS PLATFORMS";
  // one headline per scene (index = position in SCN)
  const HEAD = [
    ["MORE FEATURES", "WON'T WIN."], ["5 THINGS RIPS", "PLATFORMS MISS."], ["EVERYONE SHIPS", "THE SAME STACK."], ["BUT IS IT WHAT", "PLAYERS WANT?"],
    ["1. REAL SOCIAL", "COMPETITION."], ["2. PERSONALIZED", "REWARDS."], ["3. CREATOR-LED", "GAMING."], ["4. MEANINGFUL", "PROGRESSION."],
    ["5. BETTER SOCIAL", "DISCOVERY."], ["THE PATTERN:", "REASONS TO COME BACK."], ["NOT MORE FEATURES.", "MORE REASONS TO RETURN."],
    ["BUILDING ONE?", "SAVE THIS LIST."], ["REASONS TO RETURN.", "NOT MORE FEATURES."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "cream", "cream", "cream", "rose", "rose", "cream", "terra"];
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
  const SCN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };

  // ---------- cue times (shared by picture and sound) ----------
  const Q = {};
  Q.win = wt(0, "win", 0.9);
  Q.five = wt(1, "five", 0.3); Q.missing = wt(1, "missing", 0.95);
  Q.lead = wt(2, "leaderboards", 0.3); Q.tour = wt(2, "tournaments", 0.5); Q.rew = wt(2, "rewards", 0.7); Q.coins = wt(2, "coins", 0.95);
  Q.want = wt(3, "want", 0.95); Q.players3 = wt(3, "players", 0.6);
  const sub = (i) => lines[i].words.findIndex((w) => /[.]$/.test(w.w) && w.key);   // end of the item title
  const itemT = (i) => { const k = sub(i); return k >= 0 && lines[i].words[k + 1] ? lines[i].words[k + 1].t0 : lines[i].t0 + lines[i].d * 0.4; };
  Q.item = [4, 5, 6, 7, 8].map((i) => ({ t0: lines[i].t0, key: itemT(i) - 0.5, rest: itemT(i), t1: lines[i].t1 }));
  Q.challenge = wt(4, "Challenge", 0.4); Q.private = wt(4, "private", 0.6); Q.comm4 = wt(4, "communities", 0.9);
  Q.how = wt(5, "how", 0.5); Q.daily = wt(5, "daily", 0.8);
  Q.tools = wt(6, "tools", 0.5); Q.audience = wt(6, "audience", 0.9);
  Q.toward = wt(7, "toward", 0.6); Q.coins7 = wt(7, "coins", 0.95);
  Q.games8 = wt(8, "Games", 0.4); Q.enjoy = wt(8, "enjoy", 0.95);
  Q.pattern = wt(9, "pattern", 0.2); Q.back = wt(9, "back", 0.95);
  Q.so = lines[10].t0; Q.feat10 = wt(10, "features", 0.4); Q.reasons10 = wt(10, "reasons", 0.8); Q.ret = wt(10, "return", 0.95);
  Q.build = lines[11].t0; Q.save = wt(11, "Save", 0.4); Q.tell = wt(11, "tell", 0.6);
  Q.last = lines[12].t0; Q.notmore = wt(12, "Not", 0.6); Q.end = lines[12].t1;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 9 && k !== 10 && k !== 11 && k !== 12) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "grains", { dur: 0.8 }); ev(0.3, "hit"); ev(Q.win, "stamp");
  ev(Q.five, "pop"); ev(Q.missing, "alert");
  ev(Q.lead, "tick"); ev(Q.tour, "tick"); ev(Q.rew, "tick"); ev(Q.coins, "snap");
  ev(Q.players3, "pop"); ev(Q.want, "chime");
  Q.item.forEach((it) => { ev(it.key, "stamp"); ev(it.rest + 0.3, "pop"); });
  ev(Q.challenge, "tick"); ev(Q.daily, "snap"); ev(Q.audience, "grains", { dur: 0.8 }); ev(Q.coins7, "snap"); ev(Q.enjoy, "chime");
  ev(lines[9].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.pattern, "hit"); ev(Q.back, "chime");
  ev(lines[10].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.feat10, "drawer"); ev(Q.ret, "lock");
  ev(Q.build, "whoosh"); ev(Q.save, "snap"); ev(Q.tell, "pop");
  ev(Q.last, "whoosh"); ev(Q.notmore, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [0.15, Q.win, Q.missing, Q.back];   // red "surprise" ticks around the host's head
  const QUESTION = [[lines[3].t0 - 0.2, lines[3].t1 + 0.3], [lines[11].t0 - 0.2, wt(11, "Save", 0.4)]];   // the Lottie's "?" on question lines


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
  // ---------- extra props for this story (no characters: only the Lottie host is a character) ----------
  // a small feature card: icon glyph + label
  function feat(cx, cy, w, label, glyph, rot, a = 1, color = C.card, ink = C.ink) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -48, w, 96, 16); pfill(color, 0.8);
    ctx.beginPath(); ctx.arc(-w / 2 + 50, 0, 30, 0, 7); pfill(C.yellow, 0.3, 0.05);
    txt(glyph, -w / 2 + 50, 13, F.ui(700, 34), C.ink, "center");
    txt(label, -w / 2 + 96, 13, F.ui(700, 34), ink, "left");
    ctx.restore();
  }
  // an initials disc (stands for a friend or player: letters, never a drawn face)
  function initials(cx, cy, r, s, color, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); pfill(color, 0.5, 0.06);
    txt(s, cx, cy + r * 0.36, F.ui(700, Math.round(r * 0.95)), "#FFFFFF", "center"); ctx.restore();
  }
  // a gold coin
  function gcoin(cx, cy, r, a = 1) { coin(cx, cy, r, "¢", C.amber, "#7A4A12", a); }
  // a circular "come back" loop arrow, k = 0..1 drawn
  function loopArrow(cx, cy, r, k, color = C.red, lw = 18) {
    if (k <= 0) return;
    const a0 = -Math.PI / 2, a1 = a0 + Math.PI * 1.75 * clamp(k);
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.stroke();
    const hx = cx + Math.cos(a1) * r, hy = cy + Math.sin(a1) * r;
    ctx.translate(hx, hy); ctx.rotate(a1 + Math.PI / 2);
    poly([[-26, -14], [26, -14], [0, 22]]); ctx.rotate(0); pfill(color, 0.3, 0.05);
    ctx.restore();
  }
  // a numbered item frame shared by the five list scenes: big number tile + title strip
  function itemHead(n, t, it) {
    const k = pop(t, it.t0 - 0.1, 0.35);
    tile(String(n), 150, 430, 120, -0.06, k);
    stamp("MISSING", 880, 420, C.red, seg(t, it.key - 0.1, it.key + 0.25), 0.1, 40);
  }
  // progress dots for the list: 5 dots, n filled
  function listDots(n, t, a = 1) {
    for (let i = 0; i < 5; i++) stepBadge(i + 1, 330 + i * 105, 1010, i < n, a);
  }

  // ---------- scenes (one per voice line) ----------
  const OPN = (a) => strip("opinion · Inside iGaming Tech", 540, 1080, 22, C.ink2, C.card, -0.01, a, F.ui(500, 22));
  const FEATS = [["LEADERBOARDS", "#"], ["TOURNAMENTS", "★"], ["REWARDS", "♦"], ["VIRTUAL COINS", "¢"], ["CHAT", "…"], ["MISSIONS", "✓"]];
  const scenes = [
    // 0: hook — the feature stack piles up from frame 0, then a red cross
    (t, S) => {
      FEATS.forEach(([s, g], i) => {
        const d = seg(t, i * 0.13, i * 0.13 + 0.3), y = lerp(440, 920 - i * 88, backOut(d));
        ctx.save(); ctx.translate(...boil(t, 3 + i, 2));
        feat(540 + (rnd(i * 5) - 0.5) * 120, y, 480, s, g, (rnd(i * 3) - 0.5) * 0.12, d > 0 ? 1 : 0);
        ctx.restore();
      });
      cross(540, 640, 300, seg(t, Q.win - 0.3, Q.win + 0.05));
      stamp("≠ WIN", 860, 880, C.red, seg(t, Q.win - 0.15, Q.win + 0.2), 0.12, 60);
    },
    // 1: promise — five numbered slots, all empty, with "?" tiles
    (t, S) => {
      for (let i = 0; i < 5; i++) {
        const k = pop(t, Q.five - 0.2 + i * 0.12, 0.35), y = 440 + i * 112;
        ctx.save(); ctx.translate(...boil(t, 11 + i, 2));
        pcard(560, y, 660, 92, (rnd(i * 7) - 0.5) * 0.04, C.card, 14, k);
        stepBadge(i + 1, 270, y, false, k);
        ctx.fillStyle = C.creamDk; if (k > 0) { ctx.globalAlpha = clamp(k); ctx.fillRect(330, y - 6, 300 - i * 30, 14); ctx.globalAlpha = 1; }
        tile("?", 820, y, 70, (rnd(i) - 0.5) * 0.2, k);
        ctx.restore();
      }
      seal(890, 1000, 70, "5", "MISSING", t, pop(t, Q.missing - 0.3, 0.35), 64);
    },
    // 2: everyone ships the same stack — three identical app phones, ticks per feature
    (t, S) => {
      const items = [["LEADERBOARD", Q.lead], ["TOURNAMENTS", Q.tour], ["REWARDS", Q.rew], ["COINS", Q.coins]];
      [210, 540, 870].forEach((x, pi) => {
        phone(x, 680, 270, 520, (pi - 1) * 0.05, pop(t, S.t0 + 0.05 + pi * 0.1, 0.35), (w, h) => {
          txt("RIPS APP " + "ABC"[pi], 0, -h / 2 + 90, F.ui(700, 24), C.ink2, "center");
          items.forEach(([s, at], i) => {
            const k = seg(t, at - 0.2, at + 0.1), y = -h / 2 + 140 + i * 82;
            rr(-w / 2 + 16, y, w - 32, 64, 10); pfill("#FFFFFF", 0.2, 0.04);
            txt(s, -w / 2 + 30, y + 41, F.ui(700, 20), C.ink, "left");
            if (k > 0) txt("✓", w / 2 - 34, y + 44, F.ui(700, 30), C.green, "center", k);
          });
        });
      });
      strip("same features, every app", 540, 1000, 34, C.ink, "#FFF7D6", -0.02, pop(t, Q.coins - 0.2, 0.35), F.ui(700, 34));
    },
    // 3: but is it what players want? — the checklist vs a big pulsing question mark
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      ctx.save(); ctx.translate(...boil(t, 31, 2));
      pcard(330, 660, 420, 480, -0.04, C.card, 18, p);
      txt("FEATURE LIST", 330, 480, F.ui(700, 30), C.ink2, "center", p);
      ["leaderboard", "tournaments", "rewards", "coins"].forEach((s, i) => { txt("✓ " + s, 190, 560 + i * 70, F.ui(600, 34), C.ink, "left", p); });
      ctx.restore();
      ctx.save(); ctx.translate(...boil(t, 33, 2));
      pcard(790, 660, 360, 480, 0.04, "#FFF7D6", 18, pop(t, Q.players3 - 0.3, 0.35));
      txt("WHAT PLAYERS", 790, 500, F.ui(700, 30), C.ink2, "center", pop(t, Q.players3 - 0.3, 0.35));
      txt("WANT", 790, 545, F.ui(700, 30), C.ink2, "center", pop(t, Q.players3 - 0.3, 0.35));
      ctx.restore();
      title("?", 790, 800, 230 + 12 * Math.sin(t * 5), C.red, "center", seg(t, Q.want - 0.4, Q.want));
      OPN(p);
    },
    // 4: #1 real social competition — challenge a friend, private league
    (t, S) => {
      const it = Q.item[0]; itemHead(1, t, it);
      const c = pop(t, Q.challenge - 0.3, 0.35);
      ctx.save(); ctx.translate(...boil(t, 41, 2));
      pcard(330, 680, 400, 330, -0.03, C.card, 18, c);
      txt("CHALLENGE", 330, 575, F.ui(700, 30), C.red, "center", c);
      initials(230, 670, 50, "YOU", C.blue, c); txt("vs", 330, 685, F.title(54), C.ink, "center", c); initials(430, 670, 50, "SAM", C.green, c);
      rr(200, 750, 260, 64, 32); ctx.globalAlpha = clamp(c); pfill(C.red, 0.4, 0.05); ctx.globalAlpha = 1;
      txt("SEND CHALLENGE", 330, 792, F.ui(700, 24), "#FFFFFF", "center", c);
      ctx.restore();
      const l = pop(t, Q.private - 0.3, 0.35);
      ctx.save(); ctx.translate(...boil(t, 43, 2));
      pcard(780, 680, 380, 400, 0.04, "#FFF7D6", 18, l);
      txt("PRIVATE LEAGUE", 780, 530, F.ui(700, 28), C.ink, "center", l);
      [["1", "SAM", "4 wins"], ["2", "YOU", "3 wins"], ["3", "ANA", "3 wins"], ["4", "LI", "1 win"]].forEach(([r, n, s], i) => {
        const y = 590 + i * 66; txt(r, 625, y + 12, F.ui(700, 28), C.red, "center", l); txt(n, 665, y + 12, F.ui(700, 28), C.ink, "left", l); txt(s, 930, y + 12, F.ui(600, 24), C.ink2, "right", l);
      });
      txt("example", 780, 860, F.ui(500, 22), C.ink3, "center", l);
      ctx.restore();
      strip("+ communities around games", 540, 950, 30, C.ink, C.card, 0.015, pop(t, Q.comm4 - 0.3, 0.35), F.ui(700, 30));
      listDots(1, t, 1);
    },
    // 5: #2 personalized rewards — the generic bonus crossed out vs a reward built from play
    (t, S) => {
      const it = Q.item[1]; itemHead(2, t, it);
      const g = pop(t, it.key - 0.2, 0.35);
      ctx.save(); ctx.translate(...boil(t, 51, 2));
      pcard(300, 690, 380, 330, -0.04, C.card2, 18, g);
      txt("DAILY BONUS", 300, 600, F.ui(700, 30), C.ink2, "center", g);
      txt("same for", 300, 660, F.ui(600, 30), C.ink2, "center", g); txt("everyone", 300, 700, F.ui(700, 34), C.ink, "center", g);
      gcoin(300, 785, 40, g);
      ctx.restore();
      cross(300, 690, 150, seg(t, Q.daily - 0.2, Q.daily + 0.1));
      const r = pop(t, Q.how - 0.4, 0.35);
      ctx.save(); ctx.translate(...boil(t, 53, 2));
      pcard(780, 690, 400, 400, 0.04, "#FFF7D6", 18, r);
      txt("YOUR REWARD", 780, 540, F.ui(700, 30), C.red, "center", r);
      txt("built from how you play", 780, 580, F.ui(600, 24), C.ink2, "center", r);
      [0.5, 0.8, 0.35, 0.95, 0.7].forEach((v, i) => { const hh = 160 * v * expOut(seg(t, Q.how - 0.2 + i * 0.08, Q.how + 0.4 + i * 0.08)); rr(650 + i * 52, 800 - hh, 36, hh, 6); ctx.globalAlpha = clamp(r); pfill(i === 3 ? C.red : C.amber, 0.3, 0.05); ctx.globalAlpha = 1; });
      txt("example", 780, 850, F.ui(500, 22), C.ink3, "center", r);
      ctx.restore();
      listDots(2, t, 1);
    },
    // 6: #3 creator-led gaming — a creator's live competition pulls its audience into the platform
    (t, S) => {
      const it = Q.item[2]; itemHead(3, t, it);
      const c = pop(t, it.key - 0.2, 0.35);
      ctx.save(); ctx.translate(...boil(t, 61, 2));
      pcard(320, 680, 400, 380, -0.03, C.card, 18, c);
      rr(150, 520, 110, 46, 10); ctx.globalAlpha = clamp(c); pfill(C.red, 0.3, 0.05); ctx.globalAlpha = 1;
      txt("● LIVE", 205, 552, F.ui(700, 24), "#FFFFFF", "center", c);
      txt("@creator", 320, 630, F.ui(700, 40), C.ink, "center", c);
      txt("hosts: Friday", 320, 690, F.ui(600, 30), C.ink2, "center", c);
      txt("rip-off cup", 320, 732, F.ui(700, 32), C.ink, "center", c);
      txt("example", 320, 800, F.ui(500, 22), C.ink3, "center", c);
      ctx.restore();
      const k = seg(t, Q.tools - 0.2, Q.audience + 0.6);
      for (let i = 0; i < 9; i++) {
        const ph = ((t * 0.8 + i / 9) % 1), x = lerp(520, 760, ph), y = 680 + Math.sin(ph * Math.PI * 2 + i) * 60;
        initials(x, y, 18, "", [C.blue, C.green, C.amber, C.lilac][i % 4], k * Math.sin(ph * Math.PI));
      }
      const pl = pop(t, Q.audience - 0.4, 0.35);
      ctx.save(); ctx.translate(...boil(t, 63, 2));
      pcard(850, 680, 220, 300, 0.05, "#FFF7D6", 18, pl);
      txt("YOUR", 850, 650, F.title(44), C.ink, "center", pl); txt("PLATFORM", 850, 705, F.title(40), C.red, "center", pl);
      ctx.restore();
      strip("tools to host, build, bring the audience", 540, 950, 28, C.ink, C.card, -0.01, pop(t, Q.tools - 0.3, 0.35), F.ui(700, 28));
      listDots(3, t, 1);
    },
    // 7: #4 meaningful progression — a level path vs a pile of coins
    (t, S) => {
      const it = Q.item[3]; itemHead(4, t, it);
      const pts = [[170, 880], [330, 780], [480, 840], [630, 700], [800, 620], [900, 500]];
      const k = seg(t, it.key - 0.2, Q.toward + 0.6);
      ctx.save(); ctx.strokeStyle = C.ink2; ctx.lineWidth = 10; ctx.setLineDash([4, 20]); ctx.lineCap = "round";
      ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore();
      pts.forEach(([x, y], i) => {
        const on = k * 6 > i, a = pop(t, it.t0 + i * 0.1, 0.3);
        ctx.save(); ctx.globalAlpha = clamp(a); ctx.beginPath(); ctx.arc(x, y, 42, 0, 7); pfill(on ? C.red : C.creamDk, 0.6); ctx.restore();
        txt(i === 5 ? "★" : "Lv" + (i + 1), x, y + 12, F.ui(700, i === 5 ? 44 : 28), "#FFFFFF", "center", a);
      });
      const cp = pop(t, Q.coins7 - 0.4, 0.35);
      for (let i = 0; i < 6; i++) gcoin(260 + (i % 3) * 40, 600 - Math.floor(i / 3) * 30, 32, cp * 0.8);
      strip("just coins?", 300, 520, 30, C.ink2, C.card, -0.03, cp, F.ui(700, 30));
      strip("something to work toward", 680, 960, 30, C.ink, "#FFF7D6", 0.015, pop(t, Q.toward - 0.3, 0.35), F.ui(700, 30));
      listDots(4, t, 1);
    },
    // 8: #5 better social discovery — a "for you" feed of games, challenges, friends, communities
    (t, S) => {
      const it = Q.item[4]; itemHead(5, t, it);
      const p = pop(t, it.t0, 0.35);
      phone(330, 700, 330, 560, -0.04, p, (w, h) => {
        txt("FOR YOU", 0, -h / 2 + 92, F.ui(700, 30), C.red, "center");
        const sc = ((t - S.t0) * 40) % 90;
        [["GAME", "pack battles"], ["CHALLENGE", "beat 3 friends"], ["FRIEND", "SAM is playing"], ["COMMUNITY", "vintage rips"], ["GAME", "mystery box"]].forEach(([a, b], i) => {
          const y = -h / 2 + 130 + i * 90 - sc;
          rr(-w / 2 + 18, y, w - 36, 76, 12); pfill("#FFFFFF", 0.2, 0.04);
          txt(a, -w / 2 + 34, y + 32, F.ui(700, 18), C.red, "left"); txt(b, -w / 2 + 34, y + 60, F.ui(600, 22), C.ink, "left");
        });
      });
      const m = pop(t, Q.enjoy - 0.5, 0.35);
      ctx.save(); ctx.translate(...boil(t, 81, 2));
      pcard(780, 650, 360, 300, 0.04, "#FFF7D6", 18, m);
      txt("MATCHED TO", 780, 610, F.ui(700, 30), C.ink2, "center", m);
      txt("WHAT YOU", 780, 670, F.title(54), C.ink, "center", m); txt("ENJOY", 780, 730, F.title(54), C.red, "center", m);
      ctx.restore();
      strip("example feed", 780, 850, 24, C.ink3, C.card, 0.01, p, F.ui(500, 24));
      listDots(5, t, 1);
    },
    // 9: the turn — the five items each curve back into a loop
    (t, S) => {
      const p = pop(t, S.t0 + 0.1, 0.4);
      const names = ["SOCIAL", "REWARDS", "CREATORS", "PROGRESS", "DISCOVERY"];
      names.forEach((s, i) => {
        const an = -Math.PI / 2 + i * (Math.PI * 2 / 5) + t * 0.25, x = 540 + Math.cos(an) * 270, y = 680 + Math.sin(an) * 250;
        strip(s, x, y, 30, C.ink, C.card, (rnd(i) - 0.5) * 0.08, pop(t, S.t0 + 0.1 + i * 0.1, 0.3), F.ui(700, 30));
      });
      loopArrow(540, 680, 150, seg(t, Q.pattern, Q.back), C.red, 20);
      title("COME", 540, 670, 64, "#FFFFFF", "center", seg(t, Q.back - 0.4, Q.back));
      title("BACK", 540, 730, 64, C.yellow, "center", seg(t, Q.back - 0.3, Q.back + 0.1));
    },
    // 10: verdict — a balance: "more features" light, "reasons to return" heavy; keeps swaying
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.4);
      const tip = inOut(seg(t, Q.feat10, Q.ret)) * 0.22 + Math.sin(t * 2.2) * 0.03;
      ctx.save(); ctx.globalAlpha = clamp(p);
      poly([[540, 560], [500, 900], [580, 900]]); pfill("#7A5A48", 0.8);
      ctx.translate(540, 560); ctx.rotate(tip);
      rr(-380, -10, 760, 20, 8); pfill("#7A5A48", 0.8);
      [-1, 1].forEach((s) => {
        ctx.save(); ctx.translate(s * 340, 0); ctx.rotate(-tip);
        ctx.strokeStyle = C.ink2; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-80, 150); ctx.moveTo(0, 0); ctx.lineTo(80, 150); ctx.stroke();
        poly([[-110, 150], [110, 150], [80, 190], [-80, 190]]); pfill(C.card2, 0.6);
        if (s < 0) { feat(0, 110, 200, "MORE", "+", 0, 1); txt("features", 0, 228, F.ui(700, 28), C.ink2, "center"); }
        else { loopArrow(0, 95, 48, 1, C.red, 12); txt("reasons to", 0, 228, F.ui(700, 28), C.ink, "center"); txt("return", 0, 262, F.ui(700, 30), C.red, "center"); }
        ctx.restore();
      });
      ctx.restore();
      check(960, 700, 1.0, C.green, seg(t, Q.ret - 0.1, Q.ret + 0.3));
    },
    // 11: CTA — save the list; the engagement chip asks for one feature
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(...boil(t, 111, 2));
      pcard(540, 610, 820, 460, -0.02, C.card);
      txt("5 THINGS RIPS PLATFORMS MISS", 540, 440, F.ui(700, 30), C.red, "center");
      const k = seg(t, Q.save - 0.2, Q.save + 0.6);
      ["Real social competition", "Personalized rewards", "Creator-led gaming", "Meaningful progression", "Better social discovery"].forEach((s, i) => {
        stepBadge(i + 1, 220, 500 + i * 62, k * 5 > i, 1); txt(s, 270, 512 + i * 62, F.ui(700, 34), C.ink, "left");
      });
      ctx.restore();
      stamp("🔖 SAVE THIS", 830, 480, C.red, seg(t, Q.save - 0.15, Q.save + 0.2), 0.1, 40);
      const sk = pop(t, Q.tell - 0.2, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(sk); ctx.translate(520, 930); ctx.rotate(-0.02); const s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7); ctx.scale(s, s);
      rr(-410, -60, 820, 120, 60); pfill(C.yellow, 1);
      txt("💬 ONE FEATURE YOU WISH YOU HAD?", 0, 13, F.ui(700, 36), C.ink, "center");
      ctx.restore();
    },
    // 12: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p); loopArrow(540, 620, 230, 1, "rgba(255,210,31,0.85)", 16); ctx.restore();
      seal(540, 620, 170, "RETURN", "NOT MORE FEATURES", t, p, 64);
      spark(260, 450, 40, t, C.yellow, p); spark(830, 840, 30, t, C.yellow, p);
      strip("Follow for one of these every day", 540, 980, 40, C.ink, C.card, -0.015, seg(t, S.t0 + 0.4, S.t0 + 0.8), F.ui(700, 40));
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
