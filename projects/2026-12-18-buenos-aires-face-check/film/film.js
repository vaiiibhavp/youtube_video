// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with an original paper host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1070): paper cards, phones and notes with soft drop shadows and paper grain · paper-strip captions (y 1110-1250)
// · the host (the creator's Lottie character, bottom centre, from y ~1250 down). Backgrounds per scene: "cream" (torn side strips),
// "rose" (rose paper over a torn cream sheet), "terra" (terracotta glow, dark edges).
// This reel: Buenos Aires province's online betting law (passed 10 Dec 2026): face checks, session timer, money rules, bonus ban. Per reel, edit: BRAND, KICKER, HEAD, BGS, SURPRISE, QUESTION, cue times (Q), sound events (EV), scenes.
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
  const KICKER = "BETTING LAW · ARGENTINA";
  // one headline per scene (index = position in SCN)
  const HEAD = [
    ["EVERY CASH-OUT.", "YOUR FACE."], ["BUENOS AIRES", "MADE IT LAW."], ["4 CHECKS.", "1 MISSING PIECE."], ["CHECK 1:", "LIVE FACE SCAN."],
    ["SIGN-UP. LOGIN.", "WITHDRAWAL."], ["CHECK 2:", "60-MINUTE TIMER."], ["LIVE BETTING:", "UP TO 180 MINUTES."], ["CHECK 3:", "NO CREDIT CARDS."],
    ["CHECK 4:", "NO WELCOME BONUS."], ["THE CATCH:", "NOT LIVE YET."], ["NEXT: GOVERNOR SIGNS.", "THEN THE GAZETTE."], ["THEN THE RULES:", "HOW DOES IT WORK?"],
    ["YOUR FACE = PASSWORD.", "RULEBOOK: NOT YET."], ["BET IN BUENOS AIRES?", "SEND THIS."], ["EVERY CASH-OUT.", "YOUR FACE."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "cream", "cream", "cream", "rose", "cream", "cream", "rose", "cream", "terra"];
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
  const SCN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };

  // ---------- cue times (shared by picture and sound) ----------
  const Q = {};
  Q.face0 = wt(0, "face", 0.9); Q.prov = wt(1, "province", 0.4); Q.law = wt(1, "law", 0.95);
  Q.four = lines[2].t0; Q.app = wt(2, "app", 0.5); Q.missing = wt(2, "missing", 0.95);
  Q.c1 = lines[3].t0; Q.live = wt(3, "liveness", 0.3); Q.real = wt(3, "real", 0.7); Q.photo = wt(3, "photo", 0.95);
  Q.signup = wt(4, "sign-up", 0.3); Q.login = wt(4, "login", 0.55); Q.wd = wt(4, "withdrawal", 0.95);
  Q.c2 = lines[5].t0; Q.timer = wt(5, "timer", 0.25); Q.m60 = wt(5, "60", 0.45); Q.out = wt(5, "out.", 0.97);
  Q.l6 = lines[6].t0; Q.m180 = wt(6, "180", 0.7);
  Q.c3 = lines[7].t0; Q.money = wt(7, "money", 0.2); Q.credit = wt(7, "credit", 0.45); Q.social = wt(7, "social", 0.85);
  Q.c4 = lines[8].t0; Q.bonus = wt(8, "bonuses", 0.6); Q.banned = wt(8, "banned", 0.95);
  Q.catch = wt(9, "catch", 0.3); Q.yet9 = wt(9, "yet", 0.95);
  Q.gov = wt(10, "governor", 0.1); Q.sign = wt(10, "sign", 0.3); Q.gazette = wt(10, "gazette", 0.95);
  Q.rules = wt(11, "rules", 0.2); Q.face11 = wt(11, "face", 0.6); Q.works = wt(11, "works", 0.95);
  Q.so = lines[12].t0; Q.pass = wt(12, "password", 0.4); Q.rulebook = wt(12, "rulebook", 0.6); Q.yet12 = wt(12, "yet", 0.95);
  Q.bet = lines[13].t0; Q.expect = wt(13, "Expect", 0.35); Q.send = wt(13, "Send", 0.7);
  Q.last = lines[14].t0; Q.your = wt(14, "Your", 0.6); Q.end = lines[14].t1;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 9 && k !== 12 && k !== 13 && k !== 14) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "grains", { dur: 0.8 }); ev(0.3, "hit"); ev(Q.face0, "alert");
  ev(Q.prov, "pop"); ev(Q.law, "stamp");
  ev(Q.four, "tick"); ev(Q.four + 0.35, "tick"); ev(Q.four + 0.7, "tick"); ev(Q.four + 1.05, "tick"); ev(Q.missing, "hit");
  ev(Q.live, "grains", { dur: 0.8 }); ev(Q.real, "pop"); ev(Q.photo, "snap");
  ev(Q.signup, "tick"); ev(Q.login, "tick"); ev(Q.wd, "lock");
  ev(Q.timer, "tick"); ev(Q.m60, "grains", { dur: 1.0 }); ev(Q.out, "lock");
  ev(Q.m180, "hit");
  ev(Q.money, "drawer"); ev(Q.credit, "snap"); ev(Q.social, "snap");
  ev(Q.bonus, "pop"); ev(Q.banned, "stamp");
  ev(lines[9].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.catch, "hit"); ev(Q.yet9, "alert");
  ev(Q.sign, "drawer"); ev(Q.gazette, "pop");
  ev(Q.rules, "pop"); ev(Q.works, "tick");
  ev(lines[12].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.pass, "lock"); ev(Q.rulebook, "drawer");
  ev(Q.bet, "whoosh"); ev(Q.expect, "pop"); ev(Q.send, "pop");
  ev(Q.last, "whoosh"); ev(Q.your, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [0.15, Q.law, Q.photo, Q.out, Q.yet9, Q.gazette];   // red "surprise" ticks around the host's head
  const QUESTION = [[lines[13].t0, lines[13].t0 + 1.7]];   // "Bet in Buenos Aires?"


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

  // ---------- extra props for this story ----------
  // a face-ID glyph (an icon, not a character): four corner brackets, two eye dots, a nose line, a smile arc; scan = 0..1 sweeps a line
  function faceIcon(cx, cy, s, color = C.ink, a = 1, scan = -1, lw = 9) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round";
    const r = s, c = s * 0.38;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([dx, dy]) => {
      ctx.beginPath(); ctx.moveTo(dx * r, dy * (r - c)); ctx.lineTo(dx * r, dy * r); ctx.lineTo(dx * (r - c), dy * r); ctx.stroke();
    });
    [-1, 1].forEach((dx) => { ctx.beginPath(); ctx.moveTo(dx * s * 0.32, -s * 0.3); ctx.lineTo(dx * s * 0.32, -s * 0.14); ctx.stroke(); });
    ctx.beginPath(); ctx.moveTo(0, -s * 0.22); ctx.lineTo(0, s * 0.08); ctx.lineTo(-s * 0.08, s * 0.08); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.36, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
    if (scan >= 0) {
      const y = lerp(-r * 0.9, r * 0.9, scan);
      ctx.strokeStyle = C.red; ctx.lineWidth = lw * 0.8; ctx.globalAlpha *= 0.9;
      ctx.beginPath(); ctx.moveTo(-r * 1.05, y); ctx.lineTo(r * 1.05, y); ctx.stroke();
    }
    ctx.restore();
  }
  // a padlock; open 0..1 (shackle lifts)
  function padlock(cx, cy, s, open, color = C.amber, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.save(); ctx.translate(open * 34, -open * 34); ctx.lineWidth = 22; ctx.strokeStyle = "#8A8F98"; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(0, -40, 52, Math.PI, 0); ctx.lineTo(52, open > 0.5 ? -40 : 0); ctx.moveTo(-52, -40); ctx.lineTo(-52, 0); ctx.stroke(); ctx.restore();
    rr(-80, -10, 160, 130, 18); pfill(color, 1);
    ctx.beginPath(); ctx.arc(0, 40, 16, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillRect(-6, 40, 12, 36);
    ctx.restore();
  }
  // a timer dial: mins shown as a red wedge out of full (minutes per turn)
  function dial(cx, cy, r, mins, full, a = 1, label = "") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); pfill(C.card, 1);
    const k = clamp(mins / full);
    if (k > 0) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.86, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.closePath(); pfill(C.red, 0, 0.08); }
    for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; ctx.save(); ctx.rotate(an); ctx.fillStyle = C.ink; ctx.fillRect(-3, -r * 0.97, 6, r * 0.12); ctx.restore(); }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.42, 0, 7); pfill(C.card, 0.4, 0.05);
    title(String(Math.round(mins)), 0, r * 0.1, r * 0.36, C.ink, "center", 1, r * 0.8);
    txt(label || "min", 0, r * 0.3, F.ui(700, Math.round(r * 0.11)), C.ink2, "center");
    ctx.restore();
  }
  // a bank card (generic, no brand)
  function bankCard(cx, cy, w, rot, label, color, a = 1) {
    if (a <= 0) return;
    const h = w * 0.63;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 22); pfill(color, 1);
    rr(-w / 2 + 30, -h / 2 + 60, w * 0.16, w * 0.12, 8); pfill(C.yellow, 0.3, 0.06);
    txt("•••• 0000", -w / 2 + 30, h * 0.12, F.ui(600, Math.round(w * 0.065)), "rgba(255,255,255,0.9)");
    txt(label, -w / 2 + 30, h / 2 - 30, F.ui(700, Math.round(w * 0.06)), "#FFFFFF");
    ctx.restore();
  }
  // a gift box with a ribbon and a tag
  function gift(cx, cy, s, t, a = 1, openK = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    rr(-150, -60, 300, 210, 12); pfill(C.blue, 1);
    ctx.save(); ctx.translate(0, -openK * 40); ctx.rotate(-openK * 0.2); rr(-170, -110, 340, 60, 10); pfill(C.lilac, 1); ctx.restore();
    ctx.fillStyle = C.yellow; ctx.fillRect(-20, -60, 40, 210);
    ctx.beginPath(); ctx.ellipse(-36, -126 - openK * 40, 36, 20, -0.4, 0, 7); pfill(C.yellow, 0.4);
    ctx.beginPath(); ctx.ellipse(36, -126 - openK * 40, 36, 20, 0.4, 0, 7); pfill(C.yellow, 0.4);
    ctx.restore();
  }
  // an on/off switch; on 0..1
  function toggle(cx, cy, w, on, a = 1, label = "") {
    if (a <= 0) return;
    const h = w * 0.48;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    rr(-w / 2, -h / 2, w, h, h / 2); pfill(on > 0.5 ? C.green : C.ink3, 1);
    const x = lerp(-w / 2 + h / 2, w / 2 - h / 2, on);
    ctx.beginPath(); ctx.arc(x, 0, h * 0.42, 0, 7); pfill(C.card, 0.7);
    if (label) txt(label, 0, h / 2 + 64, F.title(52), C.ink, "center");
    ctx.restore();
  }
  // a node in a flow (paper box with a label, optional face icon + check)
  function node(cx, cy, w, h, label, a, done, color = C.card) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    pcard(cx, cy, w, h, 0, color, 16, 1);
    faceIcon(cx, cy - h * 0.12, h * 0.22, done > 0 ? C.green : C.ink2, 1, -1, 7);
    txt(label, cx, cy + h * 0.38, F.ui(700, 28), C.ink, "center");
    ctx.restore();
    check(cx + w * 0.38, cy - h * 0.38, 0.6, C.green, done);
  }
  // arrow from x0 to x1 at y with a moving packet
  function arrow(x0, x1, y, t, a = 1, packet = true) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1 - 14, y); ctx.stroke();
    poly([[x1, y], [x1 - 22, y - 14], [x1 - 22, y + 14]]); ctx.fillStyle = C.ink; ctx.fill();
    if (packet) { const ph = (t * 1.2) % 1; ctx.beginPath(); ctx.arc(lerp(x0, x1 - 20, ph), y, 11, 0, 7); pfill(C.red, 0.3, 0.05); }
    ctx.restore();
  }

  // ---------- scenes (one per voice line, quick cuts like the reference) ----------
  const SRC_LAW = "Noticias Argentinas · El Comercio (10 Dec 2026)";
  const SRC_PAY = "A24 · Presente Noticias · ID Tech (10–11 Dec 2026)";
  const SRC_NEXT = "InfoPlatense · ID Tech (10–11 Dec 2026)";
  const CHECKS = [["FACE SCAN", 1], ["SESSION TIMER", 2], ["MONEY RULES", 3], ["NO BONUSES", 4]];
  const scenes = [
    // 0: hook — a withdraw screen that asks for your face; the scan line sweeps from frame 0
    (t, S) => {
      phone(340, 700, 340, 620, -0.04, 1, (w, h) => {
        txt("WITHDRAW", 0, -h / 2 + 80, F.title(48), C.ink, "center");
        txt("balance · example", 0, -h / 2 + 120, F.ui(600, 22), C.ink3, "center");
        faceIcon(0, 0, 90, C.ink, 1, (t * 0.8) % 1, 9);
        rr(-w / 2 + 24, h / 2 - 110, w - 48, 70, 35); pfill(C.red, 0.4, 0.06);
        txt("CONFIRM WITH FACE", 0, h / 2 - 64, F.ui(700, 24), "#FFFFFF", "center");
      });
      seal(800, 520, 125, "FACE", "EVERY CASH-OUT", t, 1, 72);
      strip("new law · Buenos Aires province", 760, 760, 30, C.ink, "#FFF7D6", 0.03, 1, F.ui(700, 30));
      check(760, 880, 0.9, C.green, seg(t, Q.face0 - 0.1, Q.face0 + 0.3));
      SRC(SRC_LAW, 540, 1060);
    },
    // 1: Buenos Aires province made it law — bill + stamp + vote seal
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      ctx.save(); ctx.translate(...boil(t, 11, 2));
      doc(360, 660, 400, 480, -0.04, "ONLINE BETTING LAW", p);
      txt("Buenos Aires province", 360, 820, F.ui(600, 26), C.ink2, "center", p);
      ctx.restore();
      stamp("PASSED", 360, 720, C.red, seg(t, Q.law - 0.25, Q.law + 0.1), -0.12, 70);
      seal(790, 560, 120, "45/46", "VOTED YES", t, pop(t, Q.prov - 0.3, 0.35), 64);
      strip("senators present · 10 Dec 2026", 790, 740, 26, C.ink, C.card, 0.02, pop(t, Q.prov, 0.35), F.ui(600, 26));
      strip("provincial Senate · final vote", 540, 975, 28, C.ink2, "#FFF7D6", -0.01, p, F.ui(600, 28));
      SRC(SRC_LAW, 540, 1060, p);
    },
    // 2: the promise — four checks go into every app (greyed until explained), plus one missing piece
    (t, S) => {
      CHECKS.forEach(([s, n], i) => {
        const k = pop(t, S.t0 + 0.1 + i * 0.35, 0.3), x = 320 + (i % 2) * 440, y = 470 + Math.floor(i / 2) * 175;
        ctx.save(); ctx.translate(...boil(t, 21 + i, 2));
        pcard(x, y, 400, 140, (rnd(i * 5) - 0.5) * 0.05, C.card, 14, k);
        stepBadge(n, x - 160, y, false, k);
        txt(s, x + 25, y + 13, F.ui(700, 36), C.ink2, "center", k);
        ctx.restore();
      });
      const m = pop(t, Q.missing - 0.35, 0.4);
      ctx.save(); ctx.translate(...boil(t, 29, 2)); ctx.globalAlpha = clamp(m);
      ctx.setLineDash([16, 12]); ctx.lineWidth = 6; ctx.strokeStyle = C.red; rr(290, 830, 500, 150, 18); ctx.stroke(); ctx.setLineDash([]);
      title("?", 380, 935, 100, C.red, "center", 1);
      txt("ONE MISSING PIECE", 580, 918, F.ui(700, 34), C.red, "center");
      ctx.restore();
    },
    // 3: check 1 — a live face passes, a photo fails
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      stepBadge(1, 110, 420, true, p);
      phone(330, 680, 300, 540, -0.03, p, (w, h) => {
        faceIcon(0, -20, 80, C.ink, 1, (t * 0.9) % 1, 8);
        const lk = seg(t, Q.live - 0.2, Q.live + 0.3);
        rr(-90, 120, 180, 56, 28); ctx.save(); ctx.globalAlpha *= lk; pfill(C.green, 0.3, 0.05); ctx.restore();
        txt("LIVE ✓", 0, 158, F.ui(700, 28), "#FFFFFF", "center", lk);
      });
      const ph = pop(t, Q.real - 0.3, 0.35);
      ctx.save(); ctx.translate(...boil(t, 31, 2));
      pcard(770, 620, 280, 330, 0.08, "#FFFFFF", 6, ph);
      ctx.save(); ctx.globalAlpha *= clamp(ph); rr(650, 470, 240, 230, 4); pfill(C.creamDk, 0, 0.1); ctx.restore();
      faceIcon(770, 585, 70, C.ink3, ph, -1, 7);
      txt("PHOTO", 770, 750, F.title(44), C.ink, "center", ph);
      ctx.restore();
      cross(770, 600, 130, seg(t, Q.photo - 0.25, Q.photo + 0.1));
      strip("liveness test: a real face, not a picture", 540, 990, 28, C.ink, "#FFF7D6", -0.01, pop(t, Q.live, 0.35), F.ui(600, 28));
    },
    // 4: where it runs — sign-up -> login -> withdrawal, a packet travels along the flow
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      const steps = [["SIGN-UP", Q.signup, 220], ["LOGIN", Q.login, 540], ["WITHDRAW", Q.wd, 860]];
      arrow(330, 430, 640, t, p); arrow(650, 750, 640, t + 0.4, p);
      steps.forEach(([s, at, x], i) => {
        ctx.save(); ctx.translate(...boil(t, 41 + i, 2));
        node(x, 640, 230, 230, s, pop(t, S.t0 + 0.05 + i * 0.12, 0.35), seg(t, at - 0.1, at + 0.25), i === 2 ? "#FFF7D6" : C.card);
        ctx.restore();
      });
      strip("face check at each step", 540, 860, 36, C.red, C.card, -0.015, pop(t, Q.wd - 0.2, 0.35), F.ui(700, 36));
      SRC(SRC_LAW, 540, 1060, p);
    },
    // 5: check 2 — the 60-minute session timer, then logged out
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      stepBadge(2, 110, 420, true, p);
      const g = inOut(seg(t, Q.timer, Q.m60 + 0.6));
      ctx.save(); ctx.translate(...boil(t, 51, 2));
      dial(360, 640, 220, 60 * g, 60, p, "min");
      ctx.restore();
      const o = pop(t, Q.out - 0.35, 0.35);
      ctx.save(); ctx.translate(...boil(t, 52, 2));
      pcard(790, 640, 300, 360, 0.05, C.card, 18, o);
      padlock(790, 620, 0.9, 0, C.amber, o);
      txt("LOGGED OUT", 790, 770, F.title(44), C.red, "center", o);
      ctx.restore();
      strip("minutes of continuous play", 360, 900, 28, C.ink, C.card, -0.02, p, F.ui(700, 28));
      strip("then a 1-hour lockout", 790, 880, 28, C.ink, "#FFF7D6", 0.02, pop(t, Q.out, 0.35), F.ui(700, 28));
      SRC(SRC_LAW + " · Focus Gaming News", 540, 1060, p);
    },
    // 6: live betting gets up to 180 minutes — bar comparison
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35), g = expOut(seg(t, S.t0 + 0.3, Q.m180 + 0.3));
      const x0 = 200, sc = 3.9;
      ctx.save(); ctx.translate(...boil(t, 61, 2));
      txt("most play", x0, 500, F.ui(700, 32), C.ink2, "left", p);
      rr(x0, 520, 60 * sc * p, 110, 12); pfill(C.amber, 0.8);
      title("60", x0 + 60 * sc * p + 60, 605, 72, "#FFFFFF", "center", p);
      txt("live betting", x0, 720, F.ui(700, 32), C.ink, "left", p);
      rr(x0, 740, 180 * sc * g, 110, 12); pfill(C.red, 0.9);
      ctx.restore();
      title(String(Math.round(180 * g)), x0 + 180 * sc * g - 70, 825, 80, C.yellow, "center", g > 0.05 ? 1 : 0);
      strip("minutes of continuous play, max", 540, 940, 30, C.ink, C.card, 0.01, p, F.ui(600, 30));
      SRC(SRC_LAW, 540, 1060, p);
    },
    // 7: check 3 — the money: no credit cards, no accounts linked to social benefits
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      stepBadge(3, 110, 420, true, p);
      const a = pop(t, Q.credit - 0.35, 0.35), b = pop(t, Q.social - 0.35, 0.35);
      ctx.save(); ctx.translate(...boil(t, 71, 2));
      bankCard(340, 580, 400, -0.06, "CREDIT", C.blue, a);
      bankCard(740, 720, 400, 0.05, "SOCIAL BENEFIT", C.green, b);
      ctx.restore();
      cross(400, 560, 90, seg(t, Q.credit + 0.1, Q.credit + 0.4));
      cross(800, 700, 90, seg(t, Q.social + 0.1, Q.social + 0.4));
      strip("can't be used to bet", 540, 955, 32, C.red, C.card, -0.01, pop(t, Q.social, 0.35), F.ui(700, 32));
      SRC(SRC_PAY, 540, 1060, p);
    },
    // 8: check 4 — welcome bonuses are banned
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      stepBadge(4, 110, 420, true, p);
      ctx.save(); ctx.translate(...boil(t, 81, 2));
      gift(540, 660, 1.25, t, pop(t, S.t0 + 0.1, 0.4), 0.3 + 0.2 * Math.sin(t * 3));
      ctx.restore();
      strip("WELCOME BONUS", 540, 460, 40, C.ink, "#FFF7D6", -0.03, pop(t, Q.bonus - 0.3, 0.35), F.ui(700, 40));
      stamp("BANNED", 540, 720, C.red, seg(t, Q.banned - 0.25, Q.banned + 0.1), -0.12, 90);
      SRC(SRC_LAW + " · Presente Noticias", 540, 1060, p);
    },
    // 9: the turn — the four checks exist, but the switch is still off
    (t, S) => {
      const p = pop(t, S.t0 + 0.1, 0.4);
      CHECKS.forEach(([s, n], i) => {
        const y = 440 + i * 92;
        ctx.save(); ctx.translate(...boil(t, 91 + i, 1.5));
        pcard(330, y, 420, 76, (rnd(i * 3) - 0.5) * 0.04, C.card, 12, p);
        stepBadge(n, 160, y, true, p);
        txt(s, 350, y + 12, F.ui(700, 32), C.ink, "center", p);
        ctx.restore();
      });
      const wob = Math.sin(t * 5) * 0.06 * (1 - seg(t, Q.yet9, Q.yet9 + 0.4));
      toggle(780, 600, 260, clamp(0.25 + wob), pop(t, Q.catch - 0.2, 0.35), "LIVE?");
      stamp("NOT YET", 540, 900, C.red, seg(t, Q.yet9 - 0.25, Q.yet9 + 0.1), -0.08, 80);
    },
    // 10: next steps — the governor signs, then the official gazette publishes
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      ctx.save(); ctx.translate(...boil(t, 101, 2));
      doc(320, 650, 380, 470, -0.04, "THE LAW", p);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.moveTo(190, 820); ctx.lineTo(450, 820); ctx.stroke(); ctx.restore();
      txt("governor's signature", 320, 855, F.ui(600, 24), C.ink2, "center", p);
      ctx.restore();
      // a pen hovering over the line (not signed yet)
      const px = 330 + Math.sin(t * 2.6) * 60, py = 770 + Math.cos(t * 3.1) * 10;
      ctx.save(); ctx.globalAlpha = clamp(pop(t, Q.sign - 0.3, 0.35)); ctx.translate(px, py); ctx.rotate(0.7);
      rr(-14, -110, 28, 120, 8); pfill(C.ink, 0.6); poly([[-14, 10], [14, 10], [0, 40]]); pfill(C.amber, 0.3); ctx.restore();
      stepBadge(1, 150, 430, true, p);
      const gz = pop(t, Q.gazette - 0.4, 0.4);
      ctx.save(); ctx.translate(...boil(t, 102, 2));
      doc(770, 640, 340, 420, 0.05, "OFFICIAL GAZETTE", gz, true);
      txt("Boletín Oficial", 770, 820, F.ui(600, 26), C.ink2, "center", gz);
      ctx.restore();
      stepBadge(2, 630, 450, true, gz);
      strip("then it takes effect", 540, 965, 30, C.ink, C.card, 0.01, gz, F.ui(700, 30));
      SRC(SRC_NEXT, 540, 1060, p);
    },
    // 11: then the rules must define how the face check works — a blueprint full of open questions
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      ctx.save(); ctx.translate(...boil(t, 111, 2));
      pcard(540, 650, 820, 520, -0.02, "#3E5C9A", 16, p);
      ctx.save(); ctx.globalAlpha = clamp(p) * 0.25; ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 2;
      for (let x = 160; x <= 920; x += 40) { ctx.beginPath(); ctx.moveTo(x, 400); ctx.lineTo(x, 900); ctx.stroke(); }
      for (let y = 400; y <= 900; y += 40) { ctx.beginPath(); ctx.moveTo(140, y); ctx.lineTo(940, y); ctx.stroke(); }
      ctx.restore();
      txt("FACE CHECK · HOW?", 540, 455, F.title(52), "#FFFFFF", "center", p);
      const qs = ["which checks, when?", "what if it fails?", "how is it audited?"];
      qs.forEach((s, i) => {
        const k = pop(t, Q.rules + i * 0.45, 0.35), y = 560 + i * 105;
        ctx.save(); ctx.globalAlpha = clamp(k); ctx.setLineDash([12, 10]); ctx.lineWidth = 4; ctx.strokeStyle = "#FFFFFF";
        rr(220, y - 42, 640, 80, 12); ctx.stroke(); ctx.restore();
        txt(s, 540, y + 12, F.ui(600, 34), "#FFFFFF", "center", k);
      });
      ctx.restore();
      faceIcon(860, 440, 46, C.yellow, pop(t, Q.face11 - 0.3, 0.35), (t * 0.9) % 1, 6);
      strip("example questions · the rules must answer them", 540, 975, 26, C.ink2, "#FFF7D6", -0.01, p, F.ui(600, 26));
      SRC(SRC_NEXT, 540, 1060, p);
    },
    // 12: verdict — your face becomes the password; the rulebook pages are still blank (keeps moving)
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.4);
      const kk = inOut(seg(t, Q.so, Q.pass + 0.2));
      ctx.save(); ctx.translate(...boil(t, 121, 2));
      padlock(330, 700, 1.3, 0.15 + 0.1 * Math.sin(t * 3), C.amber, p);
      faceIcon(lerp(140, 330, kk), lerp(470, 520, kk), 70, C.ink, p, (t * 0.8) % 1, 8);
      txt("PASSWORD", 330, 930, F.title(56), C.ink, "center", p);
      ctx.restore();
      const r = pop(t, Q.rulebook - 0.3, 0.35);
      ctx.save(); ctx.translate(...boil(t, 122, 2));
      pcard(770, 650, 330, 420, 0.04, C.card, 10, r);
      txt("RULEBOOK", 770, 500, F.title(48), C.ink, "center", r);
      const flip = (t * 1.4) % 1;
      ctx.save(); ctx.globalAlpha = clamp(r); ctx.translate(770, 690); ctx.scale(1 - 2 * Math.abs(flip - 0.5) * 0.9 + 0.1, 1);
      rr(-120, -130, 240, 260, 6); pfill("#FFFFFF", 0.5, 0.05); ctx.restore();
      txt("blank", 770, 700, F.ui(600, 30), C.ink3, "center", r);
      ctx.restore();
      stamp("NOT YET", 770, 900, C.red, seg(t, Q.yet12 - 0.25, Q.yet12 + 0.1), -0.06, 54);
    },
    // 13: CTA — expect a face check once it starts; send this to a friend who bets
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(...boil(t, 131, 2));
      pcard(540, 590, 840, 400, -0.02, C.card);
      txt("BET IN BUENOS AIRES?", 540, 455, F.ui(700, 34), C.red, "center");
      const k = seg(t, Q.expect - 0.2, Q.expect + 0.3);
      faceIcon(230, 580, 60, C.green, 1, (t * 0.8) % 1, 7);
      txt("expect a face check", 320, 565, F.ui(700, 44), C.ink, "left", 0.4 + 0.6 * k);
      txt("once the law starts", 320, 625, F.ui(700, 44), C.ink, "left", 0.4 + 0.6 * k);
      txt("18+ · educational, not gambling advice", 540, 745, F.ui(500, 24), C.ink3, "center");
      ctx.restore();
      const sk = pop(t, Q.send - 0.2, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(sk); ctx.translate(520, 905); ctx.rotate(-0.02); const s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7); ctx.scale(s, s);
      rr(-380, -60, 760, 120, 60); pfill(C.yellow, 1);
      txt("↗ SEND TO A FRIEND WHO BETS", 0, 13, F.ui(700, 38), C.ink, "center");
      ctx.restore();
    },
    // 14: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 620, 200, "FACE", "EVERY CASH-OUT", t, p, 120);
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
