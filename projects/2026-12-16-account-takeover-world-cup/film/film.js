// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with an original paper host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1070): paper cards, phones and notes with soft drop shadows and paper grain · paper-strip captions (y 1110-1250)
// · the host (the creator's Lottie character, bottom centre, from y ~1250 down). Backgrounds per scene: "cream" (torn side strips),
// "rose" (rose paper over a torn cream sheet), "terra" (terracotta glow, dark edges).
// This reel: account takeover after the 2026 World Cup (2026-12-16). Per reel, edit: BRAND, KICKER, HEAD, BGS, POSES, SURPRISE, cue times (Q), sound events (EV), scenes.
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
  const KICKER = "ACCOUNT TAKEOVER";
  // one headline per scene (index = position in SCN)
  const HEAD = [
    ["+115%", "STOLEN-PASSWORD LOGINS."], ["CAUGHT DURING", "THE WORLD CUP."], ["THE GOAL:", "ACCOUNT TAKEOVER."], ["STEP 1:", "LEAKED PASSWORDS."],
    ["STEP 2:", "CREDENTIAL STUFFING."], ["ONE US CASE:", "~60,000 ACCOUNTS."], ["ABOUT $600,000", "FROM ~1,600."], ["THE TWIST:", "VERIFIED ACCOUNTS."],
    ["DORMANT ACCOUNTS:", "+83% ID MISMATCHES."], ["NEW DEVICE.", "BIG WITHDRAWAL."], ["$202 TO $436:", "AVERAGE BLOCKED."], ["RE-CHECK AT", "THE RISKY MOMENT."],
    ["PASSWORD OPENS THE DOOR.", "CASH-OUT MUST CLOSE IT."], ["ONE APP,", "ONE PASSWORD."], ["+115% LOGINS.", "NOT ALL OF THEM YOURS."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "cream", "rose", "cream", "cream", "cream", "cream", "rose", "cream", "terra"];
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
  Q.p115 = lines[0].words[0].t1; Q.jump = wt(0, "jump", 0.4); Q.logins0 = wt(0, "logins", 0.6); Q.euro = wt(0, "European", 0.8);
  Q.seon = lines[1].t0; Q.fraud = wt(1, "fraud", 0.3); Q.caught = wt(1, "caught", 0.5); Q.cup = wt(1, "Cup", 0.95);
  Q.goal = lines[2].t0; Q.takeover = wt(2, "takeover", 0.3); Q.login2 = wt(2, "Log", 0.55); Q.cash2 = wt(2, "cash", 0.9);
  Q.starts = lines[3].t0; Q.leaked = wt(3, "leaked", 0.4); Q.breaches = wt(3, "breaches", 0.95);
  Q.bots = lines[4].t0; Q.replay = wt(4, "replay", 0.2); Q.stuffing = wt(4, "stuffing", 0.95);
  Q.us5 = wt(5, "United", 0.2); Q.k60 = wt(5, "60,000", 0.75); Q.acc5 = wt(5, "accounts", 0.95);
  Q.pros = lines[6].t0; Q.k600 = wt(6, "$600,000", 0.5); Q.k1600 = wt(6, "1,600", 0.9);
  Q.twist = wt(7, "twist", 0.2); Q.want = wt(7, "want", 0.5); Q.verified = wt(7, "verified", 0.95);
  Q.dormant = wt(8, "dormant", 0.1); Q.months = wt(8, "months", 0.35); Q.m83 = wt(8, "83%", 0.7); Q.mism = wt(8, "mismatches", 0.95);
  Q.wake = wt(9, "wake", 0.1); Q.device = wt(9, "device", 0.4); Q.straight = wt(9, "straight", 0.6); Q.withdrawal = wt(9, "withdrawal", 0.95);
  Q.avg = lines[10].t0; Q.doubled = wt(10, "doubled", 0.4); Q.d202 = wt(10, "$202", 0.7); Q.d436 = wt(10, "$436", 0.95);
  Q.why = lines[11].t0; Q.dev11 = wt(11, "device", 0.55); Q.old = wt(11, "old", 0.7); Q.first = wt(11, "first", 0.85); Q.cashout11 = wt(11, "cash-out", 0.95);
  Q.so = lines[12].t0; Q.door = wt(12, "door", 0.4); Q.cashout12 = wt(12, "cash-out", 0.6); Q.close = wt(12, "close", 0.95);
  Q.use = lines[13].t0; Q.different = wt(13, "different", 0.2); Q.send = wt(13, "send", 0.7);
  Q.last = lines[14].t0; Q.notall = wt(14, "Not", 0.6); Q.end = lines[14].t1;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 7 && k !== 12 && k !== 13 && k !== 14) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "grains", { dur: 0.8 }); ev(0.3, "hit"); ev(Q.p115, "stamp"); ev(Q.logins0, "pop");
  ev(Q.fraud, "pop"); ev(Q.caught, "grains", { dur: 0.8 }); ev(Q.cup, "stamp");
  ev(Q.takeover, "alert"); ev(Q.login2, "tick"); ev(Q.cash2, "snap");
  ev(Q.leaked, "drawer"); ev(Q.breaches, "pop");
  ev(Q.replay, "tick"); ev(Q.replay + 0.4, "tick"); ev(Q.replay + 0.8, "tick"); ev(Q.stuffing, "stamp");
  ev(Q.us5, "pop"); ev(Q.k60 - 0.4, "grains", { dur: 1.0 }); ev(Q.k60, "hit");
  ev(Q.k600, "lock"); ev(Q.k1600, "stamp");
  ev(lines[7].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.twist, "hit"); ev(Q.verified, "alert");
  ev(Q.dormant, "drawer"); ev(Q.m83, "hit"); ev(Q.mism, "stamp");
  ev(Q.wake, "pop"); ev(Q.device, "tick"); ev(Q.withdrawal, "snap");
  ev(Q.doubled, "grains", { dur: 0.8 }); ev(Q.d202, "pop"); ev(Q.d436, "hit");
  ev(Q.dev11, "tick"); ev(Q.old, "tick"); ev(Q.cashout11, "lock");
  ev(lines[12].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.door, "drawer"); ev(Q.close, "lock");
  ev(Q.use, "whoosh"); ev(Q.different, "snap"); ev(Q.send, "pop");
  ev(Q.last, "whoosh"); ev(Q.notall, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [0.15, Q.k60, Q.k600, Q.verified, Q.m83, Q.d436];   // red "surprise" ticks around the host's head
  const QUESTION = [];   // no question lines in this script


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
  // ---------- extra props for this story ----------
  // a login card: email + password fields + button; pw = number of dots shown; state: 0 idle, 1 fail (red), 2 ok (green)
  function loginCard(cx, cy, w, rot, a = 1, opt = {}) {
    if (a <= 0) return;
    const h = w * 0.82;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 20); pfill(C.card, 1);
    txt(opt.title || "LOG IN", 0, -h / 2 + 64, F.title(Math.round(w * 0.09)), C.ink, "center");
    const fx = -w / 2 + 36, fw = w - 72;
    rr(fx, -h / 2 + 100, fw, 70, 12); pfill("#FFFFFF", 0.3, 0.04);
    txt(opt.email || "player@example.com", fx + 20, -h / 2 + 146, F.ui(600, Math.round(w * 0.05)), C.ink2);
    rr(fx, -h / 2 + 190, fw, 70, 12); pfill("#FFFFFF", 0.3, 0.04);
    txt("•".repeat(opt.pw == null ? 10 : opt.pw), fx + 20, -h / 2 + 240, F.ui(700, Math.round(w * 0.07)), C.ink);
    const bc = opt.state === 1 ? C.red : opt.state === 2 ? C.green : C.ink;
    rr(fx, h / 2 - 110, fw, 76, 38); pfill(bc, 0.6, 0.06);
    txt(opt.state === 1 ? "✗ WRONG PASSWORD" : opt.state === 2 ? "✓ LOGGED IN" : "LOG IN", 0, h / 2 - 60, F.ui(700, Math.round(w * 0.055)), "#FFFFFF", "center");
    ctx.restore();
  }
  // a paper avatar (head + shoulders); mask = 0..1 draws a red bandit mask over the eyes
  function avatar(cx, cy, r, color, mask = 0, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    ctx.beginPath(); ctx.arc(0, -r * 0.35, r * 0.48, 0, 7); pfill(color, 0.6);
    ctx.beginPath(); ctx.ellipse(0, r * 0.75, r * 0.85, r * 0.6, 0, Math.PI, 0); ctx.closePath(); pfill(color, 0.6);
    if (mask > 0) {
      ctx.save(); ctx.globalAlpha *= clamp(mask * 2); const sx = lerp(1.6, 1, clamp(mask)); ctx.scale(sx, sx);
      rr(-r * 0.55, -r * 0.5, r * 1.1, r * 0.3, r * 0.15); pfill(C.ink, 0.4, 0.05);
      ctx.fillStyle = C.card; [-1, 1].forEach((s) => { ctx.beginPath(); ctx.ellipse(s * r * 0.22, -r * 0.35, r * 0.1, r * 0.06, 0, 0, 7); ctx.fill(); });
      ctx.restore();
    }
    ctx.restore();
  }
  // a paper robot head (the bot)
  function bot(cx, cy, s, t, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    rr(-6, -150, 12, 40, 4); pfill(C.ink2, 0.3); ctx.beginPath(); ctx.arc(0, -156, 14, 0, 7); pfill(C.red, 0.4);
    rr(-110, -110, 220, 180, 30); pfill("#9AA6B2", 1);
    const blink = Math.floor(t * 12) % 9 === 0;
    [-45, 45].forEach((x) => { ctx.beginPath(); ctx.arc(x, -40, 24, 0, 7); pfill(C.card, 0.2, 0.04); if (!blink) { ctx.beginPath(); ctx.arc(x, -40, 11, 0, 7); ctx.fillStyle = C.red; ctx.fill(); } });
    rr(-60, 10, 120, 26, 8); pfill(C.ink, 0.2, 0.04);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = (Math.floor(t * 8) + i) % 2 ? C.yellow : C.card2; ctx.fillRect(-52 + i * 22, 16, 16, 14); }
    ctx.restore();
  }
  // an ID card with a VERIFIED tick
  function idCard(cx, cy, w, rot, a = 1, vk = 1, grey = 0) {
    if (a <= 0) return;
    const h = w * 0.62;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 18); pfill(grey ? "#E2DDD4" : C.card, 1);
    rr(-w / 2, -h / 2, w, h * 0.2, 18); pfill(grey ? C.ink3 : C.blue, 0, 0.08); ctx.fillRect(-w / 2, -h / 2 + h * 0.1, w, h * 0.1);
    txt("PLAYER ACCOUNT", 0, -h / 2 + h * 0.14, F.ui(700, Math.round(w * 0.05)), "#FFFFFF", "center");
    avatar(-w * 0.28, h * 0.1, w * 0.17, grey ? C.ink3 : C.amber);
    ctx.fillStyle = C.creamDk; for (let i = 0; i < 3; i++) ctx.fillRect(-w * 0.06, -h * 0.08 + i * h * 0.15, w * 0.42 - (i % 2) * 40, h * 0.06);
    if (vk > 0) { ctx.save(); ctx.translate(w * 0.17, h * 0.36); rr(-w * 0.25, -h * 0.09, w * 0.5, h * 0.18, h * 0.09); pfill(C.green, 0.4, 0.06);
      txt("✓ VERIFIED", 0, h * 0.045, F.ui(700, Math.round(w * 0.05)), "#FFFFFF", "center", vk); ctx.restore(); }
    ctx.restore();
  }
  // a leaked-data sheet with email:password rows (example values)
  function leakSheet(cx, cy, w, h, rot, head, a = 1, seed = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 6); pfill(C.card, 0.9);
    rr(-w / 2, -h / 2, w, 54, 6); pfill(C.ink, 0, 0.06);
    txt(head, 0, -h / 2 + 37, F.ui(700, 24), C.yellow, "center");
    const names = ["ana", "tom", "li", "sam", "kai", "eva", "noa", "ben"];
    for (let i = 0; i < 6; i++) {
      const n = names[(i + seed) % names.length];
      txt(n + "@…  :  " + "•".repeat(5 + ((i + seed) % 4)), -w / 2 + 18, -h / 2 + 92 + i * 34, F.ui(500, 20), C.ink2);
    }
    ctx.restore();
  }
  // a paper banknote (generic)
  function note(cx, cy, w, rot, a = 1) {
    if (a <= 0) return;
    const h = w * 0.48;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 8); pfill("#8DBF8F", 0.7);
    rr(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 6); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(30,60,35,0.35)"; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, w * 0.16, h * 0.3, 0, 0, 7); ctx.fillStyle = "rgba(30,60,35,0.18)"; ctx.fill();
    txt("$", -w / 2 + 22, -h / 2 + 36, F.ui(700, Math.round(w * 0.12)), "#24452A");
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
  // a paper football (generic black/white panels)
  function ball(cx, cy, r, rot, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); pfill("#FFFFFF", 0.8);
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.clip();
    const pent = (x, y, s) => { ctx.beginPath(); for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + i * 2 * Math.PI / 5; ctx.lineTo(x + Math.cos(an) * s, y + Math.sin(an) * s); } ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill(); };
    pent(0, 0, r * 0.3); for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + i * 2 * Math.PI / 5; pent(Math.cos(an) * r * 0.85, Math.sin(an) * r * 0.85, r * 0.26); }
    ctx.restore(); ctx.restore();
  }

  // ---------- scenes (one per voice line, quick cuts like the reference) ----------
  const SRC_SEON = "SEON World Cup report, 17 Aug 2026 · InGame · SecurityBrief";
  const SRC_DOJ = "US Attorney SDNY · Help Net Security · Security Affairs (Jun 2026)";
  const scenes = [
    // 0: hook — +115% stolen-password logins; login attempts stream in from frame 0
    (t, S) => {
      for (let i = 0; i < 9; i++) {
        const ph = (t * 0.9 + i / 9) % 1, y = 430 + i * 62;
        strip(["ana@…", "tom@…", "li@…", "sam@…", "kai@…", "eva@…", "noa@…", "ben@…", "max@…"][i] + " ••••", lerp(-60, 330, ph), y, 26, C.ink2, C.card, (rnd(i) - 0.5) * 0.1, clamp(Math.sin(ph * Math.PI) * 1.4), F.ui(600, 26));
      }
      ctx.save(); ctx.translate(...boil(t, 1, 2));
      const st = Math.floor(t * 3) % 3 === 2 ? 2 : 1;
      loginCard(560, 690, 460, 0.03, 1, { state: st });
      ctx.restore();
      seal(850, 470, 120, "+115%", "STOLEN LOGINS", t, 1, 64);
      strip("Europe · World Cup 2026", 560, 960, 32, C.ink, "#FFF7D6", -0.02, 1, F.ui(700, 32));
      SRC(SRC_SEON, 540, 1060);
    },
    // 1: SEON caught it during the World Cup — a bar chart and a bouncing ball
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35), g = expOut(seg(t, Q.caught - 0.3, Q.caught + 0.6));
      const base = 900;
      ctx.save(); ctx.translate(...boil(t, 11, 2));
      rr(250, base - 180 * p, 180, 180 * p, 10); pfill(C.creamDk, 0.8);
      txt("before", 340, base + 46, F.ui(700, 32), C.ink2, "center", p);
      txt("baseline", 340, base - 180 * p - 18, F.ui(600, 28), C.ink2, "center", p);
      rr(520, base - 387 * g, 200, 387 * g, 10); pfill(C.red, 0.9);
      txt("World Cup", 620, base + 46, F.ui(700, 32), C.ink, "center", p);
      ctx.restore();
      title("+" + Math.round(115 * g) + "%", 620, base - 387 * g - 22, 76, C.yellow, "center", g > 0.02 ? 1 : 0);
      const by = 520 - Math.abs(Math.sin(t * 3.4)) * 130;
      ball(860, by + 280, 62, t * 2.2, p);
      strip("credential stuffing, Europe", 540, 985, 30, C.ink, C.card, 0.015, pop(t, Q.cup - 0.3, 0.35), F.ui(600, 30));
      SRC("SEON (blocked attempts, 46-day window) · The Paypers · InGame", 540, 1060, p);
    },
    // 2: account takeover — the avatar gets masked; A-T-O tiles; cash out
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      ctx.save(); ctx.translate(...boil(t, 21, 2));
      pcard(330, 650, 380, 460, -0.03, C.card, 18, p);
      txt("YOUR ACCOUNT", 330, 470, F.ui(700, 30), C.ink2, "center", p);
      avatar(330, 620, 120, C.amber, seg(t, Q.takeover - 0.2, Q.takeover + 0.3), p);
      txt("balance: example", 330, 830, F.ui(600, 28), C.ink2, "center", p);
      ctx.restore();
      ["A", "T", "O"].forEach((s, i) => tile(s, 680 + i * 110, 500, 96, (rnd(i * 4) - 0.5) * 0.2, pop(t, Q.takeover - 0.3 + i * 0.12, 0.3)));
      strip("account takeover", 790, 600, 30, C.red, C.card, 0.02, pop(t, Q.takeover, 0.3), F.ui(700, 30));
      const k = seg(t, Q.cash2 - 0.4, Q.cash2 + 0.6);
      for (let i = 0; i < 4; i++) note(lerp(450, 820 + i * 20, inOut(clamp(k * 1.4 - i * 0.15))), 760 + i * 40 - Math.sin(clamp(k * 1.4 - i * 0.15) * Math.PI) * 80, 170, (rnd(i * 7) - 0.5) * 0.4, k > i * 0.1 ? 1 : 0);
      stamp("CASH OUT", 790, 930, C.red, seg(t, Q.cash2 - 0.15, Q.cash2 + 0.2), -0.08, 52);
    },
    // 3: step 1 — leaked passwords from other sites pile into one list
    (t, S) => {
      const heads = ["SHOP LEAK", "FORUM LEAK", "GAME LEAK"];
      heads.forEach((h, i) => {
        const k = pop(t, S.t0 + 0.1 + i * 0.2, 0.35), m = inOut(seg(t, Q.breaches - 0.3, Q.breaches + 0.5));
        ctx.save(); ctx.translate(...boil(t, 31 + i, 2));
        leakSheet(lerp(220 + i * 320, 300 + i * 30, m * 0.35), lerp(560 + (i % 2) * 40, 600, m * 0.35), 290, 300, (i - 1) * 0.08, h, k, i * 3);
        ctx.restore();
      });
      stepBadge(1, 110, 420, true, pop(t, S.t0, 0.3));
      const f = pop(t, Q.breaches - 0.2, 0.4);
      ctx.save(); ctx.translate(...boil(t, 35, 2));
      pcard(720, 860, 470, 150, 0.03, "#FFF7D6", 14, f);
      txt("COMBO LIST", 720, 855, F.title(54), C.ink, "center", f);
      txt("email + password pairs · example", 720, 900, F.ui(600, 24), C.ink2, "center", f);
      ctx.restore();
      SRC("how credential stuffing works: US Attorney SDNY · Help Net Security", 540, 1060, pop(t, S.t0, 0.4));
    },
    // 4: step 2 — a bot replays them against a login form
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      bot(250, 680, 1.1, t, p);
      stepBadge(2, 110, 420, true, p);
      const k = (t - S.t0) * 2.6, n = Math.floor(k), ph = k - n;
      ctx.save(); ctx.translate(...boil(t, 41, 2));
      loginCard(740, 650, 400, 0.03, p, { email: ["ana@…", "tom@…", "li@…", "sam@…", "kai@…"][n % 5], pw: 6 + (n % 5), state: t > Q.stuffing - 0.3 ? 2 : (ph > 0.6 ? 1 : 0) });
      ctx.restore();
      if (t < Q.stuffing - 0.3) { strip("try #" + (n + 1), lerp(380, 560, ph), 600, 28, C.ink, C.card, -0.03, p * clamp(Math.sin(ph * Math.PI) * 2), F.ui(700, 28)); }
      stamp("CREDENTIAL STUFFING", 540, 945, C.red, seg(t, Q.stuffing - 0.25, Q.stuffing + 0.1), -0.05, 52);
    },
    // 5: one US case — about 60,000 betting accounts
    (t, S) => {
      const g = expOut(seg(t, Q.us5 - 0.2, Q.k60 + 0.2));
      const cells = Math.floor(60 * g);
      for (let i = 0; i < 60; i++) {
        const x = 170 + (i % 10) * 62, y = 440 + Math.floor(i / 10) * 74;
        ctx.save(); ctx.globalAlpha = i < cells ? 1 : 0.25; rr(x, y, 50, 60, 8); pfill(i < cells ? C.red : C.creamDk, 0.4, 0.06);
        ctx.beginPath(); ctx.arc(x + 25, y + 22, 10, 0, 7); ctx.fillStyle = C.card; ctx.fill(); ctx.fillRect(x + 12, y + 38, 26, 12); ctx.restore();
      }
      txt("each square ≈ 1,000 accounts", 480, 905, F.ui(600, 26), C.ink2, "center", pop(t, S.t0, 0.4));
      title("~" + Math.round(60000 * g).toLocaleString("en-US"), 480, 990, 84, C.yellow, "center", g > 0.02 ? 1 : 0);
      seal(890, 520, 95, "US", "2022 CASE", t, pop(t, Q.us5 - 0.2, 0.35), 70);
      SRC(SRC_DOJ, 540, 1062, pop(t, S.t0, 0.4));
    },
    // 6: about $600,000 from roughly 1,600 accounts
    (t, S) => {
      const g = expOut(seg(t, Q.pros, Q.k600 + 0.3));
      for (let i = 0; i < Math.floor(10 * g); i++) note(300 + (i % 2) * 30 + (rnd(i) - 0.5) * 30, 880 - i * 30, 260, (rnd(i * 3) - 0.5) * 0.25, 1);
      title("$" + (Math.round(600 * g) ? Math.round(600 * g) + ",000" : "0"), 330, 520, 92, C.yellow, "center", 1);
      txt("about", 330, 420, F.ui(700, 30), C.ink2, "center");
      const c = pop(t, Q.k1600 - 0.5, 0.4);
      ctx.save(); ctx.translate(...boil(t, 61, 2));
      pcard(760, 650, 400, 420, 0.04, C.card, 18, c);
      title("~1,600", 760, 560, 80, C.red, "center", c);
      txt("accounts", 760, 610, F.ui(700, 32), C.ink, "center", c);
      txt("+ their own", 760, 690, F.ui(600, 30), C.ink2, "center", c);
      txt("payment method", 760, 732, F.ui(700, 32), C.ink, "center", c);
      txt("→ funds withdrawn", 760, 790, F.ui(600, 30), C.red, "center", c);
      ctx.restore();
      SRC(SRC_DOJ, 540, 1062, pop(t, S.t0, 0.4));
    },
    // 7: the turn — attackers target accounts that are already verified
    (t, S) => {
      const p = pop(t, S.t0 + 0.1, 0.4);
      ctx.save(); ctx.translate(...boil(t, 71, 2));
      idCard(540, 650, 560, -0.03, p, seg(t, Q.want - 0.2, Q.want + 0.2));
      ctx.restore();
      const k = seg(t, Q.want - 0.3, Q.verified);
      const an = t * 2.4, rx = 540 + Math.cos(an) * 180 * (1 - k), ry = 650 + Math.sin(an) * 110 * (1 - k);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.strokeStyle = C.red; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(rx, ry, 90, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(rx, ry, 40, 0, 7); ctx.stroke();
      [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.moveTo(rx + dx * 70, ry + dy * 70); ctx.lineTo(rx + dx * 120, ry + dy * 120); ctx.stroke(); });
      ctx.restore();
      stamp("TARGET", 540, 935, C.red, seg(t, Q.verified - 0.25, Q.verified + 0.1), -0.08, 64);
    },
    // 8: dormant verified accounts — +83% identity mismatches
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      ctx.save(); ctx.translate(...boil(t, 81, 2));
      idCard(380, 620, 460, -0.04, p, 1, 1);
      ctx.restore();
      ["z", "Z", "Z"].forEach((s, i) => txt(s, 560 + i * 34, 430 - i * 34 - ((t * 30) % 20), F.title(40 + i * 14), C.ink2, "center", p * (0.5 + 0.5 * Math.sin(t * 3 + i))));
      strip("verified months ago", 380, 860, 30, C.ink, C.card, -0.02, pop(t, Q.months - 0.3, 0.35), F.ui(700, 30));
      seal(810, 650, 125, "+83%", "ID MISMATCHES", t, pop(t, Q.m83 - 0.3, 0.35), 70);
      strip("dormant accounts · SEON network", 540, 985, 26, C.ink2, "#FFF7D6", 0.01, pop(t, Q.mism - 0.3, 0.35), F.ui(600, 26));
      SRC(SRC_SEON, 540, 1060, p);
    },
    // 9: wakes up on a new device, goes for a big withdrawal
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35), d = pop(t, Q.device - 0.3, 0.35);
      phone(330, 680, 300, 560, -0.05, p, (w, h) => {
        const ga = ctx.globalAlpha;
        rr(-w / 2 + 20, -h / 2 + 60, w - 40, 90, 14); ctx.globalAlpha = ga * clamp(d); pfill(C.red, 0, 0.06);
        txt("NEW DEVICE", 0, -h / 2 + 118, F.ui(700, 30), "#FFFFFF", "center");
        ctx.globalAlpha = ga;
        avatar(0, 10, 70, C.ink3, 1, 1);
        txt("signed in", 0, 150, F.ui(600, 26), C.ink2, "center");
      });
      const w = pop(t, Q.straight - 0.3, 0.35);
      ctx.save(); ctx.translate(...boil(t, 91, 2));
      pcard(770, 650, 380, 330, 0.05, "#FFF7D6", 16, w);
      txt("WITHDRAW", 770, 570, F.title(58), C.ink, "center", w);
      txt("ALL FUNDS", 770, 640, F.title(58), C.red, "center", w);
      txt("example", 770, 700, F.ui(600, 26), C.ink3, "center", w);
      rr(640, 730, 260, 60, 30); ctx.globalAlpha = clamp(w); pfill(C.ink, 0.4, 0.05); ctx.globalAlpha = 1;
      txt("CONFIRM", 770, 772, F.ui(700, 28), "#FFFFFF", "center", w);
      ctx.restore();
      const ar = seg(t, Q.straight - 0.2, Q.withdrawal);
      ctx.save(); ctx.globalAlpha = clamp(ar * 2); ctx.strokeStyle = C.red; ctx.lineWidth = 10; ctx.setLineDash([2, 22]); ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(480, 700); ctx.lineTo(480 + 90 * ar, 700); ctx.stroke(); ctx.restore();
      strip("on unfamiliar devices: high-value withdrawals", 540, 985, 26, C.ink2, C.card, -0.01, pop(t, Q.withdrawal - 0.3, 0.35), F.ui(600, 26));
      SRC(SRC_SEON, 540, 1060, p);
    },
    // 10: average blocked withdrawal $202 -> $436
    (t, S) => {
      const base = 900, sc = 0.95;
      const a = pop(t, Q.d202 - 0.4, 0.4), b = expOut(seg(t, Q.d202, Q.d436 + 0.2));
      ctx.save(); ctx.translate(...boil(t, 101, 2));
      rr(240, base - 202 * sc * a, 200, 202 * sc * a, 10); pfill(C.amber, 0.8);
      txt("before", 340, base + 46, F.ui(700, 32), C.ink2, "center", a);
      title("$202", 340, base - 202 * sc * a - 22, 66, "#FFFFFF", "center", a);
      rr(580, base - 436 * sc * b, 230, 436 * sc * b, 10); pfill(C.red, 0.9);
      txt("World Cup", 695, base + 46, F.ui(700, 32), C.ink, "center", a);
      ctx.restore();
      title("$" + Math.round(lerp(202, 436, b)), 695, base - 436 * sc * b - 22, 80, C.yellow, "center", b > 0.02 ? 1 : 0);
      stamp("x2+", 900, 470, C.red, seg(t, Q.doubled - 0.2, Q.doubled + 0.1), 0.1, 60);
      strip("average blocked withdrawal", 540, 990, 28, C.ink, C.card, 0.01, pop(t, S.t0, 0.4), F.ui(700, 28));
      SRC(SRC_SEON + " · The Paypers", 540, 1062, pop(t, S.t0, 0.4));
    },
    // 11: re-check at risky moments (example signals)
    (t, S) => {
      const items = [["NEW DEVICE", Q.dev11], ["OLD ACCOUNT WAKES", Q.old], ["FIRST BIG CASH-OUT", Q.first]];
      items.forEach(([s, at], i) => {
        const k = pop(t, Math.min(at, S.t1 - 0.6) - 0.25, 0.35), y = 470 + i * 160;
        ctx.save(); ctx.translate(...boil(t, 111 + i, 2));
        pcard(500, y, 640, 128, (rnd(i * 9) - 0.5) * 0.05, C.card, 14, k);
        stepBadge(i + 1, 220, y, true, k);
        txt(s, 520, y + 14, F.ui(700, 38), C.ink, "center", k);
        check(780, y, 0.75, C.green, seg(t, at + 0.1, at + 0.4));
        ctx.restore();
      });
      strip("example signals · re-check, then let them play", 540, 975, 28, C.ink2, "#FFF7D6", -0.01, pop(t, S.t0 + 0.2, 0.4), F.ui(600, 28));
    },
    // 12: verdict — a stolen password opens the door; the cash-out must close it
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.4), op = inOut(seg(t, Q.so, Q.door + 0.2));
      ctx.save(); ctx.translate(...boil(t, 121, 2));
      rr(150, 420, 330, 520, 12); pfill("#7A5A48", 1);
      ctx.save(); ctx.translate(165, 435); ctx.scale(1 - 0.75 * op, 1); rr(0, 0, 300, 490, 8); pfill("#B98A6C", 0.8);
      ctx.beginPath(); ctx.arc(260, 250, 14, 0, 7); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore();
      txt("LOGIN", 315, 980, F.ui(700, 30), C.ink2, "center", p);
      ctx.restore();
      strip("stolen password", 315, 400, 28, "#FFFFFF", C.red, -0.03, p, F.ui(700, 28));
      const cl = seg(t, Q.cashout12 - 0.2, Q.close + 0.1);
      const sw = Math.sin(t * 2.4) * 0.06;
      ctx.save(); ctx.translate(760, 430); ctx.rotate(sw); ctx.translate(-760, -430);
      pin(760, 430);
      padlock(760, 680, 1.25, 1 - clamp(cl * 1.5), C.amber, p);
      ctx.restore();
      txt("CASH-OUT", 760, 900, F.title(60), C.ink, "center", p);
      check(900, 600, 1.0, C.green, seg(t, Q.close - 0.1, Q.close + 0.3));
    },
    // 13: CTA — one password per app; send to the friend who reuses one
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(...boil(t, 131, 2));
      pcard(540, 580, 840, 380, -0.02, C.card);
      txt("YOUR BETTING ACCOUNTS", 540, 450, F.ui(700, 32), C.red, "center");
      const k = seg(t, Q.different - 0.2, Q.different + 0.3);
      check(190, 540, 0.9, C.green, k); txt("a different password", 240, 535, F.ui(700, 42), C.ink, "left", 0.4 + 0.6 * k);
      txt("on every betting app", 240, 590, F.ui(700, 42), C.ink, "left", 0.4 + 0.6 * k);
      ["app 1", "app 2", "app 3"].forEach((s, i) => strip(s + " · " + ["k7#…", "Qm2…", "x9!…"][i], 300 + i * 230, 670, 26, C.ink2, C.card2, (i - 1) * 0.03, k, F.ui(600, 26)));
      txt("18+ · educational, not gambling advice", 540, 745, F.ui(500, 24), C.ink3, "center");
      ctx.restore();
      const sk = pop(t, Q.send - 0.2, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(sk); ctx.translate(520, 905); ctx.rotate(-0.02); const s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7); ctx.scale(s, s);
      rr(-400, -60, 800, 120, 60); pfill(C.yellow, 1);
      txt("↗ SEND TO THE FRIEND WHO REUSES ONE", 0, 13, F.ui(700, 34), C.ink, "center");
      ctx.restore();
    },
    // 14: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 620, 200, "+115%", "NOT ALL YOURS", t, p, 104);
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
