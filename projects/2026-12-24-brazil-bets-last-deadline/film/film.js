// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with the creator's Lottie host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1080): one machine diagram that builds up across the reel · paper-strip captions (y ~1215)
// · the host (the creator's Lottie character, bottom centre, from y ~1380 down). Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: Brazil's betting ban wind-down, from the 25 Sep ban to the operators' 15 Dec deadline (2026-12-24). Illustrative balances are labelled "example".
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
  const KICKER = "BRAZIL BETTING BAN";
  const HEAD = [
    ["BRAZIL BANNED BETTING.", "10 DAYS TO GET OUT."], ["5 STEPS. 1 MONEY TRAIL.", "1 DEADLINE, NOW CLOSED."], ["STEP 1 · 25 SEP:", "BAN + NO NEW MONEY IN."],
    ["STEP 2 · 5 OCT:", "WITHDRAW BY 23:59."], ["STEP 3 · 6 OCT:", "EVERY SITE GOES DARK."], ["STEP 4:", "BANKS PAY IT BACK."],
    ["STEP 5:", "LEFTOVERS GO TO CAIXA."], ["15 DEC:", "THE OPERATORS' LAST DAY."], ["MISS IT?", "PENALTY CASES RESTART."],
    ["87,692 SITES BLOCKED", "+ 183 APPS."], ["THE BAN ISN'T FINAL:", "VOTE BY EARLY MARCH."], ["10 DAYS TO GET OUT.", "THE BAN'S FUTURE? OPEN."],
    ["HAD A BALANCE THERE?", "CHECK YOUR BANK."], ["10 DAYS.", "THEN THE MONEY LEFT."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "cream", "rose", "rose", "cream", "cream", "rose", "cream", "terra"];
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
  Q.banned = wt(0, "banned", 0.2); Q.betting0 = wt(0, "betting", 0.3); Q.days = wt(0, "days", 0.7); Q.leave = wt(0, "leave", 0.95);
  Q.five = wt(1, "five", 0.3); Q.money1 = wt(1, "money", 0.6); Q.deadline = wt(1, "deadline", 0.85); Q.closed = wt(1, "closed", 0.95);
  Q.sep = wt(2, "September", 0.2); Q.bans = wt(2, "bans", 0.45); Q.nomoney = wt(2, "new", 0.85); Q.money2 = wt(2, "money", 0.9);
  Q.until = wt(3, "until", 0.3); Q.oct5 = wt(3, "October", 0.7); Q.withdraw = wt(3, "withdraw", 0.95);
  Q.oct6 = wt(4, "October", 0.3); Q.every = wt(4, "Every", 0.5); Q.dark = wt(4, "dark", 0.95);
  Q.report = wt(5, "report", 0.2); Q.taxpayer = wt(5, "taxpayer", 0.4); Q.banks = wt(5, "Banks", 0.6); Q.back = wt(5, "back", 0.65); Q.pref = wt(5, "preferably", 0.75);
  Q.cant = wt(6, "can't", 0.4); Q.caixa = wt(6, "Caixa", 0.7); Q.state = wt(6, "state", 0.9);
  Q.but = lines[7].t0; Q.dec15 = wt(7, "December", 0.35); Q.pay = wt(7, "pay", 0.65); Q.file = wt(7, "file", 0.85); Q.data = wt(7, "data", 0.95);
  Q.miss = wt(8, "Miss", 0.1); Q.restart = wt(8, "restart", 0.45); Q.owners = wt(8, "Owners", 0.6); Q.liable = wt(8, "liable", 0.95);
  Q.sites = wt(9, "87", 0.3); Q.apps = wt(9, "183", 0.5); Q.blocked = wt(9, "blocked", 0.6); Q.between = wt(9, "between", 0.7);
  Q.final = wt(10, "final", 0.25); Q.vote = wt(10, "vote", 0.55); Q.march = wt(10, "March", 0.8); Q.lapses = wt(10, "lapses", 0.95);
  Q.ten11 = lines[11].t0; Q.whether = wt(11, "Whether", 0.5); Q.open = wt(11, "open", 0.95);
  Q.had = lines[12].t0; Q.check = wt(12, "Check", 0.3); Q.should = wt(12, "Should", 0.6); Q.below = wt(12, "below", 0.95);
  Q.last = lines[13].t0; Q.leave13 = wt(13, "leave", 0.95);

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 7 && k !== 11 && k !== 13) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 1.0 }); ev(0.2, "pop"); ev(Q.banned, "stamp"); ev(Q.days, "tick"); ev(Q.days + 0.5, "tick"); ev(Q.leave, "drain");
  for (let i = 0; i < 5; i++) ev(Q.five - 0.1 + i * 0.2, "tick"); ev(Q.money1, "pop"); ev(Q.closed, "stamp");
  ev(Q.sep, "pop"); ev(Q.bans, "stamp"); ev(Q.money2, "lock");
  ev(Q.until, "tick"); ev(Q.oct5, "alert"); ev(Q.withdraw, "drain");
  ev(Q.oct6, "pop"); ev(Q.every, "snap"); ev(Q.dark, "hit");
  ev(Q.report, "drawer"); ev(Q.taxpayer, "tick"); ev(Q.banks, "pop"); ev(Q.back, "chime");
  ev(Q.cant, "snap"); ev(Q.caixa, "lock"); ev(Q.state, "chime");
  ev(lines[7].t0 - 0.9, "freeze", { dur: 0.9 }); ev(Q.but, "hit"); ev(Q.dec15, "stamp"); ev(Q.pay, "tick"); ev(Q.file, "tick"); ev(Q.data, "chime");
  ev(Q.miss, "pop"); ev(Q.restart, "alert"); ev(Q.owners, "drawer"); ev(Q.liable, "stamp");
  ev(Q.sites, "rise", { dur: 1.4 }); ev(Q.apps, "pop"); ev(Q.blocked, "alarm", { dur: 0.6 }); ev(Q.between, "tick");
  ev(Q.final, "pop"); ev(Q.vote, "tick"); ev(Q.march, "grains", { dur: 0.8 }); ev(Q.lapses, "alert");
  ev(lines[11].t0 - 0.9, "freeze", { dur: 0.9 }); ev(Q.ten11, "hit"); ev(Q.whether, "tick"); ev(Q.open, "chime");
  ev(Q.check, "snap"); ev(Q.should, "pop");
  ev(Q.last, "whoosh"); ev(Q.leave13, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [Q.banned, Q.dark, Q.blocked, Q.lapses];   // red "surprise" ticks around the host's head
  const QUESTION = [[lines[12].t0 - 0.1, Q.check - 0.15], [Q.should - 0.1, lines[12].t1 + 0.2]];   // "Had a balance…?" / "Should Congress…?"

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



  // ---------- machine-diagram props for this story ----------
  const REQS = ["bet", "deposit", "spin", "login", "cash-out", "bet", "lobby", "spin"];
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
  // the four defences as boxes; lit = current one (earlier ones done, later ones greyed)
  const SLOT_X = [225, 435, 645, 855], SLOTS = [["PLAN", "capacity"], ["QUEUE", "line up"], ["DEGRADE", "extras off"], ["WALL OFF", "the money"]];
  function slots(t, y, lit, a = 1, show = [1, 1, 1, 1], q = false) {
    if (a <= 0) return;
    SLOTS.forEach(([h, s], i) => {
      const k = clamp(show[i]) * a; if (k <= 0) return;
      const on = i === lit, done = i < lit;
      ctx.save(); ctx.globalAlpha *= k * (on || done ? 1 : 0.55);
      ctx.save(); ctx.translate(...boil(t, 300 + i, on ? 2 : 1));
      rr(SLOT_X[i] - 92, y - 52, 184, 104, 14); pfill(on ? "#FFF7D6" : C.card, on ? 1 : 0.6);
      if (on) { ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(SLOT_X[i] - 92, y - 52, 184, 104, 14); ctx.stroke(); }
      txt(q ? "?" : h, SLOT_X[i] + 10, y - 2, F.title(q ? 44 : 34), on ? C.red : C.ink, "center");
      txt(s, SLOT_X[i] + 10, y + 32, F.ui(600, 24), C.ink2, "center");
      ctx.restore();
      ctx.restore();
      stepBadge(i + 1, SLOT_X[i] - 88, y - 48, on || done, k);
    });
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
    ctx.save(); ctx.globalAlpha *= clamp(a) * (mode === "off" ? 0.5 : 1);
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
  // ---------- story props: the shutdown as one money-flow machine ----------
  // the five shutdown steps as a row of paper boxes; lit = current (earlier ones done, later ones greyed)
  const STEP_X = [180, 360, 540, 720, 900], STEPS = [["25 SEP", "ban"], ["5 OCT", "withdraw"], ["6 OCT", "offline"], ["BANKS", "pay back"], ["CAIXA", "leftovers"]];
  function steps(t, y, lit, a = 1, show = [1, 1, 1, 1, 1], q = false) {
    if (a <= 0) return;
    STEPS.forEach(([h, s], i) => {
      const k = clamp(show[i]) * a; if (k <= 0) return;
      const on = i === lit, done = i < lit;
      ctx.save(); ctx.globalAlpha *= k * (on || done || q ? 1 : 0.5);
      ctx.save(); ctx.translate(...boil(t, 300 + i, on ? 2 : 1));
      rr(STEP_X[i] - 80, y - 46, 160, 92, 14); pfill(on ? "#FFF7D6" : C.card, on ? 1 : 0.6);
      if (on) { ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(STEP_X[i] - 80, y - 46, 160, 92, 14); ctx.stroke(); }
      txt(q ? "?" : h, STEP_X[i] + 8, y + 2, F.title(q ? 44 : 32), on ? C.red : C.ink, "center");
      if (!q) txt(s, STEP_X[i] + 8, y + 32, F.ui(600, 22), C.ink2, "center");
      ctx.restore(); ctx.restore();
      stepBadge(i + 1, STEP_X[i] - 76, y - 44, on || done, k);
      if (i < 4 && !q) { ctx.save(); ctx.globalAlpha *= k * 0.7; poly([[STEP_X[i] + 84, y - 10], [STEP_X[i] + 98, y], [STEP_X[i] + 84, y + 10]]); pfill(C.ink2, 0, 0.04); ctx.restore(); }
    });
  }
  // a tear-off calendar page
  function calPage(cx, cy, day, mon, rot = 0, a = 1, hl = false, w = 170) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    const h = w * 1.05;
    rr(-w / 2, -h / 2, w, h, 14); pfill(C.card, 1);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h * 0.3, [14, 14, 0, 0]); pfill(hl ? C.red : C.ink, 0, 0.06);
    txt(mon, 0, -h / 2 + h * 0.22, F.title(Math.round(w * 0.2)), hl ? "#FFFFFF" : C.yellow, "center");
    txt(day, 0, h * 0.34, F.title(Math.round(w * 0.5)), hl ? C.red : C.ink, "center");
    pin(-w * 0.28, -h / 2 + 4, C.ink3); pin(w * 0.28, -h / 2 + 4, C.ink3);
    ctx.restore();
  }
  // a betting wallet card (the player's balance inside the betting site)
  function wallet(cx, cy, amt, t, a = 1, frozen = 0, w = 300) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 77, 1.5));
    rr(-w / 2, -95, w, 190, 18); pfill(C.ink, 1, 0.08);
    txt("BETTING WALLET", 0, -48, F.ui(700, 24), C.yellow, "center");
    txt(amt, 0, 22, F.title(64), "#FFFFFF", "center");
    txt("player balance", 0, 66, F.ui(600, 22), "rgba(255,255,255,0.7)", "center");
    if (frozen > 0) { ctx.globalAlpha *= clamp(frozen); ctx.strokeStyle = "#9FD3F2"; ctx.lineWidth = 6; rr(-w / 2 - 6, -101, w + 12, 202, 22); ctx.stroke(); }
    ctx.restore();
  }
  // coins travelling along a line (money flow)
  function coins(x0, y0, x1, y1, t, n, spd, a = 1, color = C.yellow, label = "R$", arc = 60) {
    if (a <= 0) return;
    for (let i = 0; i < n; i++) {
      const ph = (t * spd + i / n) % 1, al = clamp(Math.sin(ph * Math.PI) * 4);
      coin(lerp(x0, x1, ph), lerp(y0, y1, ph) - Math.sin(ph * Math.PI) * arc, 26, label, color, C.ink, a * al);
    }
  }
  // a site card that can go dark (k 0..1)
  function siteCard(cx, cy, w, h, label, dark, t, seed, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 600 + seed, 1.2)); ctx.rotate((rnd(seed) - 0.5) * 0.08);
    rr(-w / 2, -h / 2, w, h, 14); pfill(C.card, 0.9);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, 34, [14, 14, 0, 0]); pfill(C.creamDk, 0, 0.05);
    [0, 1, 2].forEach((j) => { ctx.beginPath(); ctx.arc(-w / 2 + 20 + j * 20, -h / 2 + 17, 6, 0, 7); ctx.fillStyle = [C.red, C.amber, C.green][j]; ctx.fill(); });
    txt(label, 0, -h / 2 + 76, F.ui(700, 26), C.ink, "center");
    for (let j = 0; j < 3; j++) { rr(-w / 2 + 20 + j * (w - 40) / 3, -h / 2 + 96, (w - 60) / 3, 40, 8); pfill([C.green, C.blue, C.amber][j], 0.3, 0.05); }
    if (dark > 0) { ctx.globalAlpha *= clamp(dark); rr(-w / 2, -h / 2, w, h, 14); ctx.fillStyle = "#1E1A18"; ctx.fill();
      txt("OFFLINE", 0, 12, F.title(34), C.red, "center"); }
    ctx.restore();
  }
  // a speech bubble glyph
  function bubble(cx, cy, s, color = C.red) { ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); rr(-20, -16, 40, 28, 8); pfill(color, 0.3, 0.04); poly([[-8, 10], [-14, 22], [2, 11]]); pfill(color, 0, 0.04); ctx.restore(); }
  // a pause / play glyph on a paper circle
  function pausePlay(cx, cy, r, playK, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); pfill(playK > 0.5 ? C.red : C.ink2, 0.6);
    if (playK > 0.5) { poly([[cx - r * 0.3, cy - r * 0.42], [cx + r * 0.45, cy], [cx - r * 0.3, cy + r * 0.42]]); pfill("#FFFFFF", 0, 0.04); }
    else { rr(cx - r * 0.35, cy - r * 0.4, r * 0.24, r * 0.8, 4); pfill("#FFFFFF", 0, 0.04); rr(cx + r * 0.11, cy - r * 0.4, r * 0.24, r * 0.8, 4); pfill("#FFFFFF", 0, 0.04); }
    ctx.restore();
  }
  // a 10-day countdown flip card
  function countdown(cx, cy, n, t, a = 1, w = 230) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 88, 1.5));
    rr(-w / 2, -w * 0.62, w, w * 1.1, 18); pfill(C.red, 1);
    ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.fillRect(-w / 2, -w * 0.07, w, 5);
    title(String(n), 0, w * 0.2, Math.round(w * 0.62), "#FFFFFF", "center", 1, w * 0.9);
    txt(n === 1 ? "DAY LEFT" : "DAYS LEFT", 0, w * 0.4, F.ui(700, Math.round(w * 0.12)), "#FFFFFF", "center");
    ctx.restore();
  }
  const SRC_FAZ = "Fazenda (gov.br) · iGaming Times";
  const SRC_DOU = "Portaria SPA/MF 3.005 (DOU) · BNLData · Focus GN";

  // ---------- scenes (one per voice line) ----------
  const scenes = [
    // 0: hook — BANNED stamp on the player app; the wallet's 10-day countdown runs; coins leave for the bank
    (t, S) => {
      phone(300, 690, 330, 600, -0.04, 1, (w, h) => {
        ctx.fillStyle = C.card2; ctx.fillRect(-w / 2, -h / 2, w, h);
        txt("PLAYER APP", 0, -h / 2 + 80, F.ui(700, 26), C.ink2, "center");
        rr(-w / 2 + 20, -h / 2 + 110, w - 40, 150, 16); pfill(C.ink, 0.4);
        txt("balance", 0, -h / 2 + 150, F.ui(600, 22), "rgba(255,255,255,0.7)", "center");
        txt("R$ 250", 0, -h / 2 + 222, F.title(60), "#FFFFFF", "center");
        ["BET", "SPIN", "DEPOSIT"].forEach((s, i) => { rr(-w / 2 + 20, -h / 2 + 290 + i * 70, w - 40, 54, 12); pfill(C.card, 0.3); txt(s, 0, -h / 2 + 327 + i * 70, F.ui(700, 24), C.ink3, "center"); });
      });
      exampleTag(300, 1010, 1);
      stamp("BANNED", 300, 640, C.red, seg(t, Q.banned - 0.15, Q.banned + 0.15), -0.16, 70);
      const n = Math.max(1, 10 - Math.floor(Math.max(0, t - Q.days) * 3));
      countdown(760, 560, n, t, 1, 240);
      coins(470, 760, 820, 900, t, 4, 0.7, seg(t, 0, 0.4), C.yellow, "R$", 50);
      svc(820, 930, 230, 120, "BANK", "your account", "on", t, 1, 2);
    },
    // 1: promise — five step boxes (greyed "?"), the money trail, and a deadline card that gets CLOSED
    (t, S) => {
      steps(t, 440, -1, 1, [0, 1, 2, 3, 4].map((i) => pop(t, Q.five - 0.1 + i * 0.2, 0.3)), true);
      const m = pop(t, Q.money1 - 0.3, 0.35);
      panel(330, 760, 470, 300, "THE MONEY TRAIL", -0.02, m);
      ctx.save(); ctx.globalAlpha = clamp(m); txt("wallet", 170, 760, F.ui(700, 28), C.ink, "center"); txt("bank", 330, 760, F.ui(700, 28), C.ink, "center"); txt("?", 480, 772, F.title(60), C.red, "center"); ctx.restore();
      coins(170, 830, 470, 830, t, 3, 0.6, m, C.yellow, "R$", 30);
      const d = pop(t, Q.deadline - 0.3, 0.35);
      calPage(770, 750, "15", "DEC", 0.05, d, true, 220);
      stamp("CLOSED", 770, 905, C.ink, seg(t, Q.closed - 0.1, Q.closed + 0.2), -0.12, 50);
    },
    // 2: step 1 — 25 Sep: the provisional measure bans fixed-odds betting; deposits are blocked
    (t, S) => {
      steps(t, 430, 0, 1);
      calPage(220, 700, "25", "SEP", -0.06, pop(t, Q.sep - 0.3, 0.3));
      const dk = pop(t, Q.bans - 0.3, 0.35);
      doc(510, 720, 260, 320, 0.03, "MP 1.394/2026", dk, true);
      stamp("BANNED", 510, 790, C.red, seg(t, Q.bans - 0.05, Q.bans + 0.25), -0.12, 44);
      ctx.save(); ctx.globalAlpha = clamp(dk); txt("bans fixed-odds bets", 510, 912, F.ui(700, 26), C.ink, "center"); txt("nationwide", 510, 944, F.ui(600, 22), C.ink2, "center"); ctx.restore();
      const mk = pop(t, Q.nomoney - 0.4, 0.35);
      wallet(820, 760, "R$ ···", t, mk, seg(t, Q.money2, Q.money2 + 0.3), 240);
      chip("deposit", 820, 600, mk, C.card, C.ink, 0.03, 26);
      arrow(820, 625, 820, 650, t, mk, C.ink2, false);
      cross(820, 620, 46, seg(t, Q.money2 - 0.1, Q.money2 + 0.2));
      chip("NO NEW MONEY IN", 820, 885, seg(t, Q.money2, Q.money2 + 0.3), C.red, "#FFFFFF", -0.02, 26);
      SRC(SRC_FAZ, 540, 1040, 1);
    },
    // 3: step 2 — players withdraw until 23:59 on 5 Oct; coins drain from the wallet to the bank
    (t, S) => {
      steps(t, 430, 1, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      calPage(220, 680, "5", "OCT", -0.05, pop(t, Q.oct5 - 0.4, 0.3));
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(...boil(t, 41, 1.5)); rr(130, 830, 180, 80, 16); pfill(C.ink, 0.8);
      const blink = Math.floor(t * 2) % 2 ? ":" : " ";
      txt("23" + blink + "59", 220, 890, F.title(56), C.red, "center"); ctx.restore();
      const left = 1 - seg(t, Q.withdraw - 1.5, Q.withdraw + 0.8);
      wallet(520, 680, "R$ " + Math.round(250 * left), t, a, 0, 260);
      coins(660, 720, 840, 880, t, 3, 0.8, a * seg(t, Q.until, Q.until + 0.4), C.yellow, "R$", 70);
      svc(840, 930, 220, 120, "BANK", "player's account", "on", t, a, 3);
      chip("withdraw", 700, 640, pop(t, Q.withdraw - 0.3, 0.3), C.yellow, C.ink, -0.04, 28);
      exampleTag(520, 800, a);
      SRC(SRC_FAZ + " · DOU", 540, 1040, 1);
    },
    // 4: step 3 — 6 Oct: every licensed site and app goes dark, one after another
    (t, S) => {
      steps(t, 430, 2, 1);
      calPage(180, 650, "6", "OCT", -0.05, pop(t, Q.oct6 - 0.4, 0.3), false, 150);
      const names = ["site A", "site B", "app C", "site D", "app E", "site F"];
      names.forEach((s, i) => {
        const x = 420 + (i % 3) * 210, y = 610 + Math.floor(i / 3) * 210;
        siteCard(x, y, 180, 170, s, seg(t, Q.every + i * 0.22, Q.every + i * 0.22 + 0.2), t, i, pop(t, S.t0 + 0.15 + i * 0.07, 0.3));
      });
      exampleTag(830, 960, 1);
      stamp("DARK", 180, 860, C.red, seg(t, Q.dark - 0.1, Q.dark + 0.2), -0.1, 60);
      SRC("Fazenda (gov.br) · iGaming Times · BNLData", 540, 1040, 1);
    },
    // 5: step 4 — operators report leftover balances by taxpayer number (CPF); banks pay it back
    (t, S) => {
      steps(t, 430, 3, 1);
      const a = pop(t, Q.report - 0.4, 0.35);
      panel(290, 760, 400, 400, "BALANCE REPORT", -0.02, a);
      const rows = [["CPF ***.481-**", "R$ 40"], ["CPF ***.092-**", "R$ 7"], ["CPF ***.315-**", "R$ 120"], ["CPF ***.770-**", "R$ 3"]];
      rows.forEach(([c, v], i) => {
        const k = seg(t, Q.taxpayer - 0.4 + i * 0.25, Q.taxpayer - 0.1 + i * 0.25);
        txt(c, 110, 650 + i * 64, F.ui(600, 24), C.ink, "left", k * a); txt(v, 470, 650 + i * 64, F.ui(700, 26), C.red, "right", k * a);
      });
      exampleTag(290, 945, a);
      const b = pop(t, Q.banks - 0.3, 0.35);
      arrow(500, 740, 610, 740, t, b, C.ink2, true, 1.5);
      svc(720, 640, 200, 110, "BANKS", null, "on", t, b, 4);
      coins(720, 700, 820, 880, t, 3, 0.8, b * seg(t, Q.back - 0.2, Q.back + 0.2), C.yellow, "R$", 20);
      const p = pop(t, Q.pref - 0.3, 0.35);
      panel(800, 900, 270, 120, null, 0.02, p);
      txt("the account", 800, 892, F.ui(700, 26), C.ink, "center", p); txt("it came from", 800, 926, F.ui(700, 26), C.ink, "center", p);
      check(925, 850, 0.6, C.green, seg(t, Q.pref, Q.pref + 0.3));
      SRC("Portaria SPA/MF 3.005 (DOU) · Fazenda · iGaming Times", 540, 1040, 1);
    },
    // 6: step 5 — what the banks can't return bounces to Caixa, the state bank
    (t, S) => {
      steps(t, 430, 4, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      svc(270, 680, 240, 130, "BANK", "refund", "on", t, a, 5);
      const bnc = seg(t, Q.cant - 0.3, Q.cant + 0.5);
      // a refund coin bouncing off the bank's "can't return" wall
      if (bnc > 0) {
        const ph = (t * 0.9) % 1;
        coin(lerp(430, 520, Math.min(ph * 2, 1)) - (ph > 0.5 ? (ph - 0.5) * 120 : 0), 690 - Math.sin(ph * Math.PI) * 60, 28, "R$", C.yellow, C.ink, bnc);
      }
      ctx.save(); ctx.globalAlpha = clamp(bnc); rr(540, 600, 22, 170, 6); pfill(C.red, 0.5); ctx.restore();
      chip("can't return", 550, 580, bnc, C.red, "#FFFFFF", -0.03, 26);
      const ck = pop(t, Q.caixa - 0.35, 0.35);
      arrow(420, 790, 650, 900, t, ck, C.green, true, 1.4);
      svc(800, 900, 280, 140, "CAIXA", "state bank", "on", t, ck, 6);
      coins(420, 800, 700, 900, t, 3, 0.7, ck, C.yellow, "R$", 40);
      ctx.save(); ctx.globalAlpha = clamp(ck); ctx.translate(...boil(t, 61, 2)); ctx.beginPath(); ctx.arc(800, 760, 46, 0, 7); pfill(C.green, 0.6); txt("✓", 800, 778, F.ui(700, 50), "#FFFFFF", "center"); ctx.restore();
      SRC(SRC_FAZ, 540, 1040, 1);
    },
    // 7: turn — 15 Dec: the operators' last day to pay what they owe and file final data
    (t, S) => {
      calPage(230, 700, "15", "DEC", -0.05, pop(t, Q.dec15 - 0.4, 0.35), true, 240);
      stamp("LAST DAY", 230, 900, C.red, seg(t, Q.dec15, Q.dec15 + 0.3), -0.1, 46);
      const a = pop(t, S.t0 + 0.2, 0.35);
      panel(700, 700, 460, 470, "OPERATOR TO-DO", 0.02, a);
      const items = [["pay what's owed", Q.pay], ["file final data", Q.file], ["keep a legal rep", Q.data + 0.2]];
      items.forEach(([s, at], i) => {
        const y = 580 + i * 100, k = seg(t, at - 0.3, at);
        ctx.save(); ctx.globalAlpha = clamp(a); rr(510, y - 30, 44, 44, 8); pfill(C.card2, 0.3); ctx.restore();
        check(532, y - 8, 0.55, C.green, k);
        txt(s, 575, y + 2, F.ui(700, 30), C.ink, "left", a);
      });
      chip("final data → SIGAP", 700, 880, seg(t, Q.data - 0.2, Q.data + 0.2), C.ink, C.yellow, -0.02, 26);
      SRC(SRC_DOU, 540, 1040, 1);
    },
    // 8: miss it — the paused penalty case restarts; owners and directors can be held liable
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(...boil(t, 81, 1.5));
      poly([[110, 560], [250, 560], [275, 590], [510, 590], [510, 900], [110, 900]]); pfill(C.amber, 1); ctx.restore();
      txt("PENALTY CASE", 310, 680, F.title(44), C.ink, "center", a);
      txt("paused during the wind-down", 310, 720, F.ui(600, 22), C.ink2, "center", a);
      pausePlay(310, 810, 54, seg(t, Q.restart - 0.1, Q.restart), a);
      chip(t >= Q.restart ? "RESTARTED" : "PAUSED", 310, 940, a, t >= Q.restart ? C.red : C.ink2, "#FFFFFF", -0.03, 28);
      const o = pop(t, Q.owners - 0.3, 0.35);
      panel(760, 720, 360, 340, "WHO ANSWERS", 0.02, o);
      [["owners", 640], ["directors", 720]].forEach(([s, y], i) => { tile(s[0].toUpperCase(), 640, y, 60, -0.05 + i * 0.08, o); txt(s, 690, y + 10, F.ui(700, 32), C.ink, "left", o); });
      stamp("LIABLE", 760, 805, C.red, seg(t, Q.liable - 0.1, Q.liable + 0.2), -0.1, 54);
      txt("“to the extent of their culpability”", 760, 872, F.ui(600, 20), C.ink2, "center", o);
      SRC(SRC_DOU, 540, 1040, 1);
    },
    // 9: blocking — a counter runs to 87,692 sites while a grid of site tiles gets crossed out; 183 apps
    (t, S) => {
      const c = seg(t, Q.sites - 0.2, Q.sites + 1.6);
      const v = Math.round(87692 * expOut(c));
      ctx.save(); ctx.translate(...boil(t, 91, 1.5)); panel(540, 560, 780, 230, "SITES BLOCKED · 25 SEP – 7 DEC", -0.01, 1); ctx.restore();
      title(v.toLocaleString("en-US"), 540, 660, 150, C.red, "center", 1, 700);
      for (let i = 0; i < 18; i++) {
        const x = 150 + (i % 9) * 90, y = 760 + Math.floor(i / 9) * 90, k = seg(t, Q.sites + i * 0.12, Q.sites + i * 0.12 + 0.15);
        ctx.save(); ctx.translate(x, y); ctx.rotate((rnd(i) - 0.5) * 0.1); rr(-36, -30, 72, 60, 8); pfill(C.card, 0.5); txt("www", 0, 8, F.ui(700, 18), C.ink3, "center"); ctx.restore();
        cross(x, y, 17, k);
      }
      seal(860, 950, 90, "183", "APPS", t, pop(t, Q.apps - 0.3, 0.35), 64);
      SRC("MJSP via gov.br/Secom · A Crítica", 420, 1040, 1);
    },
    // 10: the ban isn't final — a provisional measure; vote by early March or it lapses (a fork)
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      doc(220, 700, 240, 300, -0.04, "MP 1.394", a, true);
      chip("provisional", 220, 880, a, C.ink, C.yellow, 0.03, 26);
      const h = pop(t, Q.vote - 0.3, 0.35);
      ctx.save(); ctx.globalAlpha = clamp(h); ctx.translate(500, 700); ctx.rotate(Math.sin(t * 2) * 0.1);
      poly([[-40, -70], [40, -70], [0, 0]]); pfill(C.amber, 0.5); poly([[-40, 70], [40, 70], [0, 0]]); pfill(C.amber, 0.5);
      const sand = (t * 0.25) % 1; ctx.fillStyle = C.ink2; ctx.fillRect(-3, 0, 6, 60 * sand); ctx.restore();
      txt("vote by", 500, 820, F.ui(700, 28), C.ink, "center", h); txt("EARLY MARCH", 500, 860, F.title(40), C.red, "center", h);
      const f = pop(t, Q.march - 0.2, 0.35);
      arrow(570, 640, 680, 580, t, f, C.green, false); arrow(570, 760, 680, 840, t, f, C.red, false);
      panel(830, 570, 260, 130, null, 0.02, f); txt("voted", 830, 560, F.ui(700, 26), C.ink2, "center", f); txt("BAN STAYS", 830, 600, F.title(36), C.green, "center", f);
      panel(830, 850, 260, 130, null, -0.02, f); txt("not voted", 830, 840, F.ui(700, 26), C.ink2, "center", f); txt("BAN LAPSES", 830, 880, F.title(36), C.red, "center", f);
      stamp("?", 830, 720, C.red, seg(t, Q.lapses - 0.1, Q.lapses + 0.2), 0.1, 60);
      SRC("Agência Brasil · TV Sim Brasil · Focus GN", 540, 1040, 1);
    },
    // 11: verdict — the 10-day countdown again, beside the open question
    (t, S) => {
      const n = 1 + (Math.floor((t - S.t0) * 2.5) % 10);
      countdown(290, 700, 11 - n, t, 1, 260);
      const o = pop(t, Q.whether - 0.3, 0.35);
      ctx.save(); ctx.globalAlpha = clamp(o); ctx.translate(...boil(t, 111, 2)); rr(510, 560, 420, 300, 22); pfill(C.card, 1); ctx.restore();
      txt("THE BAN", 720, 650, F.title(56), C.ink, "center", o);
      txt("STAYS?", 720, 720, F.title(56), C.ink, "center", o);
      const sw = Math.sin(t * 3) * 0.25;
      ctx.save(); ctx.globalAlpha = clamp(o); ctx.translate(720, 800); ctx.rotate(sw); ctx.fillStyle = C.ink; ctx.fillRect(-90, -4, 180, 8); coin(-90, -20, 22, "?", C.yellow); coin(90, -20, 22, "?", C.yellow); ctx.restore();
      stamp("OPEN", 720, 930, C.red, seg(t, Q.open - 0.1, Q.open + 0.2), -0.08, 54);
    },
    // 12: CTA — check the account you deposited from; the engagement ask as a chip
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      panel(540, 640, 800, 330, "IF YOU HAD A BALANCE", -0.01, a);
      const ck = seg(t, Q.check - 0.2, Q.check + 0.3);
      ctx.save(); ctx.globalAlpha = clamp(a); rr(180, 560, 44, 44, 8); pfill(C.card2, 0.3); ctx.restore();
      check(202, 582, 0.55, C.green, ck);
      txt("check the bank account", 250, 595, F.ui(700, 34), C.ink, "left", a);
      txt("you deposited from", 250, 640, F.ui(700, 34), C.ink, "left", a);
      [["refund from betting site", "+ R$ 40"], ["(example)", ""]].forEach(([s, v], i) => { txt(s, 250, 700 + i * 34, F.ui(600, i ? 20 : 26), C.ink2, "left", a * ck); txt(v, 880, 700, F.ui(700, 28), C.green, "right", a * ck * (i ? 0 : 1)); });
      const wk = pop(t, Q.should - 0.2, 0.4), s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.globalAlpha = clamp(wk); ctx.translate(520, 900); ctx.rotate(0.015); ctx.scale(s, s); rr(-420, -46, 840, 92, 46); pfill(C.card, 1);
      bubble(-370, 0, 1.2); txt("SHOULD CONGRESS KEEP THE BAN?", 30, 12, F.ui(700, 32), C.red, "center"); ctx.restore();
      txt("18+ · educational, not gambling advice", 520, 1010, F.ui(500, 22), C.ink3, "center", a);
    },
    // 13: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 620, 200, "10 DAYS", "MONEY OUT", t, p, 76);
      spark(250, 460, 40, t, C.yellow, p); spark(830, 800, 30, t, C.yellow, p);
      coins(300, 860, 780, 860, t, 4, 0.6, p, C.yellow, "R$", 40);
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
