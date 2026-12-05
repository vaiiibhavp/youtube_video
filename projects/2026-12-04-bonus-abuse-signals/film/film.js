// Light Window explainer (vertical 1080x1920). Pure Canvas 2D. No presenter.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: badge + kicker pill (y 70-130) · two-line headline (y 170-330, line 2 accent) · browser-window card
// (x 40-1040, y 350-1270; scenes draw in a 1080-wide stage, y 230-1290, scaled into it) · stat pills (y ~1315) ·
// word-synced captions (y 1370-1510) · bottom 20% (y > 1536) only pixel mosaic.
// Per-reel content to edit: BRAND, KICKER, WIN_TITLE, HEAD, PILLS, cue times (Q), sound events (EV), scenes.
(function () {
  const W = 1080, H = 1920;
  const cv = document.getElementById("c");
  const ctx = cv.getContext("2d");
  // ---------- palette: warm paper, ink, one orange accent, blue pixel mosaic ----------
  const C = {
    stage: "#F3F0EA", s1: "#FFFFFF", s2: "#FBFAF7", s3: "#F1EEE8", s4: "#E6E2DA",
    border: "rgba(20,22,30,0.10)", hi: "rgba(255,255,255,0)", line: "rgba(20,22,30,0.22)",
    t1: "#141519", t2: "#55585F", t3: "#9A9CA2",
    acc: "#FF6A13", accGlow: "rgba(255,106,19,0.28)", accDim: "rgba(255,106,19,0.12)",
    red: "#E5484D", redGlow: "rgba(229,72,77,0.28)", redDim: "rgba(229,72,77,0.12)",
    ok: "#23A26D", blue: "#3B7BF6", ink: "#141519", unspoken: "#BDB8AF"
  };
  const F = {
    ui: (w, px) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`,
    num: (px) => `800 ${px}px "Inter Tight", Inter, Arial, sans-serif`,
    head: (px) => `800 ${px}px "Inter Tight", Inter, Arial, sans-serif`,
    mono: (w, px) => `${w} ${px}px "JetBrains Mono", ui-monospace, Menlo, monospace`
  };
  // ---------- per-reel framing content (edit for each story) ----------
  const BRAND = "Inside iGaming Tech";        // creator's channel name for the badge
  const KICKER = "BONUS ABUSE";               // pill top-right
  const WIN_TITLE = "BONUS-RISK.HTML";        // browser-window title
  const HEAD = [
    ["£10 bonus.", "£500 of play."], ["UK cap:", "10× wagering."], ["One person.", "Many accounts."],
    ["Signal 1:", "linked accounts."], ["Signals 2 + 3:", "device and card."], ["Alone, each signal", "is innocent."],
    ["Score together.", "A person decides."], ["Your deposit", "is yours."], ["Clear terms.", "No vague catches."],
    ["10× is the ceiling.", "Data, not vague terms."], ["Claiming a bonus?", "One account."],
    ["Ten pounds. Ten times.", "Read the terms."]
  ];
  const PILLS = [
    [["UKGC WORKED EXAMPLE", "dot"], ["50× wagering", "dark"]], [["IN FORCE 19 JAN 2026", "dot"], ["Mixed-product offers banned", "plain"]],
    [["Illustrative", "plain"], ["Multi-accounting", "dark"]], [["Example data", "plain"], ["Identity match", "dot"]],
    [["Example values", "plain"], ["Device", "dark"], ["Payment", "dark"]], [["Context matters", "dot"], ["≠ fraud", "plain"]],
    [["Example scores", "plain"], ["Human review", "green"]], [["CMA · 2018", "dot"], ["Amounts: example", "plain"]],
    [["CMA + UKGC · 2018", "dot"], ["Illustrative terms", "plain"]], [["Verdict", "dot"]], [["For players · 18+", "green"]],
    [["Follow for one of these every day", "dot"]]
  ];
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

  // caption chunks: <= 4 words / 22 chars, break after punctuation
  lines.forEach((L) => {
    L.chunks = []; let cur = [];
    L.words.forEach((w, k) => {
      cur.push(w);
      const chars = cur.map((x) => x.w).join(" ").length;
      if (/[.,:?!]$/.test(w.w) || cur.length >= 4 || chars >= 20 || k === L.words.length - 1) { L.chunks.push(cur); cur = []; }
    });
  });
  window.CUES = () => lines.flatMap((l) => l.chunks.map((c, k) => ({ t0: c[0].t0, t1: k < l.chunks.length - 1 ? l.chunks[k + 1][0].t0 : l.t1 + 0.6, text: c.map((w) => w.w).join(" ") })));


  // scene k covers line k
  const SCN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };

  // ---------- cue times (shared by picture and sound) ----------
  const Q = {};
  Q.bonus = wt(0, "£10", 0.05); Q.w50 = wt(0, "50x", 0.3); Q.p500 = wt(0, "£500", 0.55); Q.cash = wt(0, "cash", 0.9);
  Q.over = wt(1, "over", 0.15); Q.jan = wt(1, "January", 0.3); Q.cap = wt(1, "capped", 0.45); Q.t10 = wt(1, "10x", 0.5); Q.p100 = wt(1, "£100", 0.8);
  Q.simp = wt(2, "Simpler", 0); Q.abuse = wt(2, "bonus", 0.4); Q.one2 = wt(2, "one", 0.6); Q.many = wt(2, "many", 0.7); Q.again = wt(2, "again", 0.9);
  Q.real = wt(3, "real", 0.1); Q.linked = wt(3, "linked", 0.25); Q.name = wt(3, "name", 0.45); Q.addr = wt(3, "address", 0.55); Q.bday = wt(3, "birthday", 0.65); Q.emails = wt(3, "emails", 0.9);
  Q.dev = wt(4, "devices", 0.05); Q.five = wt(4, "Five", 0.2); Q.hour = wt(4, "hour", 0.5); Q.pat = wt(4, "pattern", 0.6); Q.card = wt(4, "card", 0.8); Q.fund = wt(4, "funding", 0.85);
  Q.catch = wt(5, "catch", 0.05); Q.inno = wt(5, "innocent", 0.4); Q.fam = wt(5, "Families", 0.55); Q.flat = wt(5, "Flatmates", 0.8);
  Q.score = wt(6, "score", 0.15); Q.tog = wt(6, "together", 0.35); Q.high = wt(6, "high", 0.55); Q.person = wt(6, "person", 0.75); Q.ban = wt(6, "ban", 0.95);
  Q.prot = wt(7, "protection", 0.1); Q.y18 = wt(7, "2018", 0.2); Q.watch = wt(7, "watchdog", 0.4); Q.withd = wt(7, "withdraw", 0.6); Q.dep = wt(7, "deposit", 0.75); Q.first7 = wt(7, "first", 0.95);
  Q.restr = wt(8, "restriction", 0.2); Q.terms = lines[8].t0 + 0.05; Q.clear = wt(8, "clear", 0.3); Q.vague = wt(8, "Vague", 0.55); Q.keep = wt(8, "keep", 0.85);
  Q.ceil = wt(9, "ceiling", 0.3); Q.cheat = wt(9, "cheats", 0.5); Q.data = wt(9, "data", 0.7);
  Q.claim = lines[10].t0; Q.check = wt(10, "Check", 0.3); Q.wnum = wt(10, "wagering", 0.5); Q.one = wt(10, "one", 0.85);
  Q.last = lines[11].t0; Q.read = wt(11, "Read", 0.7); Q.end = lines[11].t1;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 5 && k !== 9 && k !== 10 && k !== 11) ev(sceneStart(k), "whoosh"); });
  ev(Q.bonus, "pop"); ev(Q.w50, "stamp"); ev(Q.p500, "rise", { dur: 0.6 }); ev(Q.p500 + 0.6, "hit"); ev(Q.p500 + 0.7, "grains", { dur: 0.8 });
  ev(Q.over, "snap"); ev(Q.jan, "stamp"); ev(Q.cap, "drain"); ev(Q.t10, "lock"); ev(Q.p100, "chime");
  ev(Q.abuse, "alert"); ev(Q.one2, "pop"); ev(Q.many, "tick"); ev(Q.many + 0.2, "tick"); ev(Q.many + 0.4, "tick"); ev(Q.again, "stamp");
  ev(Q.real, "tick"); ev(Q.linked, "drawer"); ev(Q.name, "snap"); ev(Q.addr, "snap"); ev(Q.bday, "snap"); ev(Q.emails, "chime");
  ev(Q.dev, "pop"); [0, 1, 2, 3, 4].forEach((i) => ev(Q.five + i * 0.22, "tick")); ev(Q.pat, "alert"); ev(Q.card, "pop"); ev(Q.fund, "drawer");
  ev(lines[5].t0 - 0.5, "freeze", { dur: 0.7 }); ev(Q.catch, "hit"); ev(Q.inno, "chime"); ev(Q.fam, "pop"); ev(Q.flat, "pop");
  ev(Q.score, "tick"); ev(Q.tog, "rise", { dur: 0.6 }); ev(Q.high, "alert"); ev(Q.person, "lock"); ev(Q.ban, "stamp");
  ev(Q.prot, "pop"); ev(Q.y18, "stamp"); ev(Q.withd, "drawer"); ev(Q.dep, "chime");
  ev(Q.terms, "pop"); ev(Q.terms + 0.5, "tick"); ev(Q.terms + 1.0, "tick"); ev(Q.clear, "chime"); ev(Q.vague, "alarm", { dur: 0.6 }); ev(Q.keep, "stamp");
  ev(lines[9].t0 - 0.5, "freeze", { dur: 0.7 }); ev(lines[9].t0, "hit"); ev(Q.ceil, "lock"); ev(Q.data, "chime");
  ev(Q.claim, "whoosh"); ev(Q.wnum, "pop"); ev(Q.one, "lock");
  ev(Q.last, "whoosh"); ev(Q.read, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));


  // ---------- drawing kit ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  // pixel-mosaic clusters (blue squares, a few orange), gently twinkling
  const MOSAIC = [];
  (function () {
    const clusters = [[1020, 560, 2, 5], [40, 640, 2, 6], [1030, 980, 2, 4], [80, 1580, 6, 5], [820, 1640, 8, 6], [420, 1800, 6, 3]];
    let n = 0;
    clusters.forEach(([cx, cy, cw, ch]) => {
      for (let i = 0; i < cw; i++) for (let j = 0; j < ch; j++) {
        const r = rnd(++n * 3.7);
        if (r < 0.45) continue;
        MOSAIC.push({ x: cx + (i - cw / 2) * 30, y: cy + (j - ch / 2) * 30, a: 0.12 + 0.55 * rnd(n * 5.3), orange: rnd(n * 9.1) > 0.94, ph: rnd(n * 2.2) * 6.28 });
      }
    });
  })();
  function bg(t = 0) {
    ctx.fillStyle = C.stage; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(540, 700, 0, 540, 700, 1200);
    g.addColorStop(0, "rgba(255,255,255,0.65)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const m of MOSAIC) {
      const a = m.a * (0.75 + 0.25 * Math.sin(t * 1.3 + m.ph));
      ctx.fillStyle = m.orange ? `rgba(255,106,19,${a + 0.2})` : `rgba(59,123,246,${a})`;
      ctx.fillRect(m.x, m.y, 24, 24);
    }
  }
  function vignette() {}
  function panel(x, y, w, h, r = 28, lvl = 1, a = 1, stroke = null) {
    ctx.save(); ctx.globalAlpha *= a;
    ctx.shadowColor = "rgba(30,30,45,0.10)"; ctx.shadowBlur = 28; ctx.shadowOffsetY = 10;
    rr(x, y, w, h, r); ctx.fillStyle = [C.s1, C.s2, C.s3, C.s4][lvl - 1]; ctx.fill();
    ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.lineWidth = stroke ? 3 : 2; ctx.strokeStyle = stroke || C.border;
    ctx.stroke();
    ctx.restore();
  }
  function txt(s, x, y, font, color, align = "left", a = 1, track = 0) {
    ctx.save(); ctx.globalAlpha *= a; ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "alphabetic";
    if (track) ctx.letterSpacing = track + "px";
    ctx.fillText(s, x, y); ctx.restore();
  }
  const label = (s, x, y, color = C.t3, a = 1, align = "left") => txt(s.toUpperCase(), x, y, F.mono(500, 24), color, align, a, 3);
  function chip(s, x, y, color, fill, a = 1, align = "left", px = 24) {
    ctx.save(); ctx.globalAlpha *= a; ctx.font = F.mono(500, px); ctx.letterSpacing = "1px";
    const w = ctx.measureText(s).width + 36, h = px + 22;
    const x0 = align === "center" ? x - w / 2 : x;
    rr(x0, y - h / 2, w, h, h / 2); ctx.fillStyle = fill; ctx.fill();
    ctx.fillStyle = color; ctx.textBaseline = "middle"; ctx.fillText(s, x0 + 18, y + 1);
    ctx.restore(); return w;
  }
  function glowText(s, x, y, font, color, glow, a = 1, align = "center") {
    ctx.save(); ctx.globalAlpha *= a; ctx.font = font; ctx.textAlign = align; ctx.fillStyle = color; ctx.fillText(s, x, y); ctx.restore();
  }
  function scramble(final, k, seed) {
    let out = ""; const n = final.length;
    for (let i = 0; i < n; i++) {
      const ch = final[i];
      out += !/[0-9]/.test(ch) || k >= (i + 1) / n ? ch : "0123456789"[Math.floor(rnd(seed + i * 7 + Math.floor(k * 40)) * 10)];
    }
    return out;
  }
  const pop = (t, at, dur = 0.3) => backOut(seg(t, at, at + dur));
  function arrow(x1, y1, x2, y2, k, color = C.line, w = 4, head = true, dash = null) {
    if (k <= 0) return;
    const x = lerp(x1, x2, k), y = lerp(y1, y2, k);
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w; ctx.lineCap = "round";
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
    if (head && k > 0.85) { const a = Math.atan2(y2 - y1, x2 - x1); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 18 * Math.cos(a - 0.45), y - 18 * Math.sin(a - 0.45)); ctx.lineTo(x - 18 * Math.cos(a + 0.45), y - 18 * Math.sin(a + 0.45)); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  function dot(x, y, r, color, glow) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = color; if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 18; } ctx.fill(); ctx.restore(); }
  // ---- icons (line drawings, s = scale) ----
  function icon(kind, cx, cy, s, color, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.lineWidth = 5; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (kind === "laptop") { rr(-70, -58, 140, 92, 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-96, 44); ctx.lineTo(96, 44); ctx.lineTo(84, 58); ctx.lineTo(-84, 58); ctx.closePath(); ctx.stroke(); }
    if (kind === "wallet") { rr(-62, -44, 124, 88, 14); ctx.stroke(); rr(18, -16, 52, 32, 10); ctx.stroke(); ctx.beginPath(); ctx.arc(36, 0, 5, 0, 7); ctx.fill(); }
    if (kind === "vault") { rr(-64, -64, 128, 128, 14); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.stroke(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); ctx.lineTo(Math.cos(a) * 30, Math.sin(a) * 30); ctx.stroke(); } }
    if (kind === "box") { ctx.beginPath(); ctx.moveTo(0, -56); ctx.lineTo(52, -28); ctx.lineTo(52, 30); ctx.lineTo(0, 58); ctx.lineTo(-52, 30); ctx.lineTo(-52, -28); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-52, -28); ctx.lineTo(0, 0); ctx.lineTo(52, -28); ctx.moveTo(0, 0); ctx.lineTo(0, 58); ctx.stroke(); }
    if (kind === "user") { ctx.beginPath(); ctx.arc(0, -20, 18, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 34, 34, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
    if (kind === "key") { ctx.beginPath(); ctx.arc(-26, 0, 18, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(40, 0); ctx.moveTo(26, 0); ctx.lineTo(26, 14); ctx.moveTo(38, 0); ctx.lineTo(38, 12); ctx.stroke(); }
    if (kind === "lock") { ctx.beginPath(); ctx.arc(0, -10, 16, Math.PI, 0); ctx.stroke(); rr(-24, -10, 48, 36, 7); ctx.fill(); }
    if (kind === "unlock") { ctx.beginPath(); ctx.arc(0, -10, 16, Math.PI, Math.PI * 1.9); ctx.stroke(); rr(-24, -10, 48, 36, 7); ctx.fill(); }
    if (kind === "code") { ctx.font = F.mono(500, 64); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("{ }", 0, 4); }
    if (kind === "drawer") { rr(-70, -40, 140, 80, 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(24, 0); ctx.stroke(); }
    if (kind === "shield") { ctx.beginPath(); ctx.moveTo(0, -56); ctx.lineTo(46, -38); ctx.lineTo(42, 14); ctx.quadraticCurveTo(30, 44, 0, 58); ctx.quadraticCurveTo(-30, 44, -42, 14); ctx.lineTo(-46, -38); ctx.closePath(); ctx.stroke(); }
    if (kind === "check") { ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-6, 18); ctx.lineTo(26, -18); ctx.stroke(); }
    if (kind === "pen") { ctx.beginPath(); ctx.moveTo(-40, 40); ctx.lineTo(30, -30); ctx.lineTo(42, -18); ctx.lineTo(-28, 52); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-50, 56); ctx.quadraticCurveTo(-10, 30, 20, 56); ctx.stroke(); }
    ctx.restore();
  }
  // node: rounded card with icon + title + sub
  function node(x, y, w, h, ic, title, sub, k, opts = {}) {
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(k * 1.4); ctx.translate(x + w / 2, y + h / 2); ctx.scale(lerp(0.86, 1, k), lerp(0.86, 1, k)); ctx.translate(-(x + w / 2), -(y + h / 2));
    panel(x, y, w, h, 26, opts.lvl || 2, 1, opts.stroke || null);
    icon(ic, x + 70, y + h / 2, opts.iconScale || 0.55, opts.iconColor || C.t1);
    txt(title, x + 136, y + h / 2 - (sub ? 6 : -14), F.ui(600, opts.titlePx || 40), opts.titleColor || C.t1);
    if (sub) txt(sub, x + 136, y + h / 2 + 38, F.mono(400, 24), opts.subColor || C.t3);
    ctx.restore();
  }
  // UI expand transition: content revealed inside a rounded rect growing from a source rect
  function expand(k, from, draw) {
    const e = expOut(k);
    if (e >= 0.999) { draw(); return; }
    ctx.save(); rr(lerp(from[0], 0, e), lerp(from[1], 0, e), lerp(from[2], W, e), lerp(from[3], H, e), lerp(28, 0, e)); ctx.clip(); draw(); ctx.restore();
  }

  // ---------- frame: badge, kicker pill, headline, browser window, pills ----------
  const WIN = { x: 40, y: 350, w: 1000, h: 920, bar: 58 };
  const STAGE = { x0: 60, y0: 230, w: 960, h: 1060 };   // the scene coordinate box drawn into the window
  const WS = Math.min((WIN.w - 40) / STAGE.w, (WIN.h - WIN.bar - 16) / STAGE.h);
  function header(t) {
    // badge: pixel logo + channel name
    const lx = 60, ly = 74;
    [[0, 0, C.blue], [26, 0, C.acc], [0, 26, C.blue], [26, 26, C.blue]].forEach(([dx, dy, c], i) => { rr(lx + dx, ly + dy, 22, 22, 5); ctx.fillStyle = c; ctx.globalAlpha = i === 1 ? 1 : 0.85; ctx.fill(); ctx.globalAlpha = 1; });
    txt(BRAND, lx + 64, ly + 38, F.ui(700, 30), C.t1);
    // kicker pill
    ctx.save(); ctx.font = F.mono(500, 24); ctx.letterSpacing = "2px";
    const w = ctx.measureText(KICKER).width + 74, x = W - 60 - w, y = 72;
    ctx.shadowColor = "rgba(30,30,45,0.10)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
    rr(x, y, w, 52, 26); ctx.fillStyle = "#fff"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 2; ctx.strokeStyle = C.border; ctx.stroke();
    dot(x + 28, y + 26, 7 + Math.sin(t * 4) * 1.2, C.acc);
    ctx.fillStyle = C.t1; ctx.textBaseline = "middle"; ctx.fillText(KICKER, x + 48, y + 27);
    ctx.restore();
    // progress
    ctx.fillStyle = "rgba(20,22,30,0.07)"; ctx.fillRect(60, 150, W - 120, 4);
    ctx.fillStyle = C.acc; ctx.fillRect(60, 150, (W - 120) * clamp(t / DUR), 4);
  }
  function headline(t, k, t0) {
    const hd = HEAD[k] || ["", ""];
    const e = expOut(seg(t, t0, t0 + 0.45));
    [0, 1].forEach((i) => {
      const s = hd[i]; if (!s) return;
      let px = 84; ctx.font = F.head(px); while (ctx.measureText(s).width > W - 130 && px > 48) { px -= 2; ctx.font = F.head(px); }
      const y = 244 + i * 84 + (1 - e) * 30 * (i + 1);
      ctx.save(); ctx.globalAlpha = clamp(e * 1.4 - i * 0.2); ctx.letterSpacing = "-2px";
      txt(s, 60, y, F.head(px), i ? C.acc : C.ink);
      ctx.restore();
    });
  }
  function windowCard(t, draw) {
    const { x, y, w, h, bar } = WIN;
    ctx.save();
    ctx.shadowColor = "rgba(30,30,45,0.16)"; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
    rr(x, y, w, h, 30); ctx.fillStyle = "#fff"; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.lineWidth = 2; ctx.strokeStyle = C.border; ctx.stroke();
    ["#FF5F57", "#FEBC2E", "#28C840"].forEach((c, i) => dot(x + 36 + i * 28, y + bar / 2, 8, c));
    txt(WIN_TITLE, x + 132, y + bar / 2 + 8, F.mono(500, 22), C.t2, "left", 1, 2);
    ctx.fillStyle = C.border; ctx.fillRect(x, y + bar, w, 2);
    // content
    rr(x + 2, y + bar + 2, w - 4, h - bar - 4, 28); ctx.clip();
    ctx.fillStyle = C.s2; ctx.fillRect(x, y + bar, w, h - bar);
    for (let gx = x + 20; gx < x + w; gx += 40) { ctx.fillStyle = "rgba(20,22,30,0.035)"; ctx.fillRect(gx, y + bar, 1, h); }
    for (let gy = y + bar + 20; gy < y + h; gy += 40) { ctx.fillStyle = "rgba(20,22,30,0.035)"; ctx.fillRect(x, gy, w, 1); }
    ctx.translate(540, y + bar + 8); ctx.scale(WS, WS); ctx.translate(-540, -STAGE.y0);
    draw();
    ctx.restore();
  }
  function pills(t, k, t0) {
    const P = PILLS[k] || []; let x = 60; const y = 1318;
    P.forEach(([s, st], i) => {
      const a = backOut(seg(t, t0 + 0.25 + i * 0.08, t0 + 0.55 + i * 0.08)); if (a <= 0) return;
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.font = F.mono(500, 24);
      const pad = st === "dot" || st === "green" ? 52 : 30, w = ctx.measureText(s).width + pad + 26;
      if (x + w > W - 110) { ctx.restore(); return; }
      const fill = st === "dark" ? C.ink : "#fff", col = st === "dark" ? "#fff" : C.t1;
      ctx.shadowColor = "rgba(30,30,45,0.08)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
      rr(x, y - 26, w, 52, 14); ctx.fillStyle = fill; ctx.fill(); ctx.shadowColor = "transparent";
      if (st !== "dark") { ctx.lineWidth = 2; ctx.strokeStyle = C.border; ctx.stroke(); }
      if (pad === 52) dot(x + 26, y, 7, st === "green" ? C.ok : C.acc);
      ctx.fillStyle = col; ctx.textBaseline = "middle"; ctx.fillText(s, x + pad - 12 + (pad === 52 ? 0 : 6), y + 1);
      ctx.restore();
      x += w + 14;
    });
  }

  // ---------- captions: bold centred words, grey until spoken, one accent keyword ----------
  const CAP = { y: 1400, maxW: 900 };
  function captions(t) {
    let L = null;
    for (const l of lines) if (t >= l.t0 - 0.12 && t <= l.t1 + 0.6) L = l;
    if (!L) return;
    let ch = null;
    for (const c of L.chunks) if (t >= c[0].t0 - 0.12) ch = c;
    if (!ch) return;
    const enter = seg(t, ch[0].t0 - 0.12, ch[0].t0 + 0.06);
    const exit = ch === L.chunks[L.chunks.length - 1] ? seg(t, L.t1 + 0.35, L.t1 + 0.6) : 0;
    const a = enter * (1 - exit);
    if (a <= 0) return;
    ctx.save();
    let px = 60; ctx.font = F.head(px);
    const sp = () => ctx.measureText(" ").width;
    let rows;
    for (;;) {
      rows = [[]]; let cw = 0;
      for (const w of ch) { const ww = ctx.measureText(w.w).width; if (cw > 0 && cw + sp() + ww > CAP.maxW) { rows.push([]); cw = 0; } rows[rows.length - 1].push(w); cw += (cw ? sp() : 0) + ww; }
      if (rows.length <= 2 || px <= 40) break;
      px -= 2; ctx.font = F.head(px);
    }
    const lh = px * 1.16;
    ctx.globalAlpha = a; ctx.textBaseline = "alphabetic";
    rows.forEach((row, ri) => {
      const rw = row.reduce((s, w, i) => s + ctx.measureText(w.w).width + (i ? sp() : 0), 0);
      let cx = 540 - rw / 2;
      const y = CAP.y + px + ri * lh + (1 - backOut(enter)) * 14;
      row.forEach((w) => {
        const on = t >= w.t0, ww = ctx.measureText(w.w).width;
        const p = on ? 1 - backOut(seg(t, w.t0, w.t0 + 0.18)) : 0;
        ctx.fillStyle = on ? (w.key ? C.acc : C.ink) : C.unspoken;
        ctx.fillText(w.w, cx, y + p * 6);
        cx += ww + sp();
      });
    });
    ctx.restore();
  }
  // SOURCE tag (every factual number / claim on screen)
  const SRC = (s, x, y, a = 1, align = "left") => chip("SOURCE · " + s, x, y, C.t2, C.s3, a, align, 20);
  // extra line icons
  function icon2(kind, cx, cy, s, color, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.lineWidth = 5; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (kind === "server") { for (let i = 0; i < 3; i++) { rr(-70, -66 + i * 46, 140, 36, 8); ctx.stroke(); ctx.beginPath(); ctx.arc(-46, -48 + i * 46, 5, 0, 7); ctx.fill(); ctx.fillRect(10, -50 + i * 46, 40, 4); } }
    if (kind === "gear") { ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 40 : 54; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 16, 0, 7); ctx.stroke(); }
    if (kind === "mail") { rr(-70, -46, 140, 92, 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-66, -40); ctx.lineTo(0, 8); ctx.lineTo(66, -40); ctx.stroke(); }
    if (kind === "doc") { ctx.beginPath(); ctx.moveTo(-40, -56); ctx.lineTo(18, -56); ctx.lineTo(40, -34); ctx.lineTo(40, 56); ctx.lineTo(-40, 56); ctx.closePath(); ctx.stroke(); for (let i = 0; i < 3; i++) ctx.fillRect(-24, -20 + i * 22, 48, 5); }
    if (kind === "phone") { rr(-46, -80, 92, 160, 16); ctx.stroke(); ctx.fillRect(-12, 62, 24, 5); }
    if (kind === "hood") { ctx.beginPath(); ctx.moveTo(-50, 56); ctx.quadraticCurveTo(-56, -40, 0, -58); ctx.quadraticCurveTo(56, -40, 50, 56); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -6, 24, 30, 0, 0, 7); ctx.fill(); ctx.fillStyle = C.stage; ctx.fillRect(-14, -12, 10, 5); ctx.fillRect(4, -12, 10, 5); }
    if (kind === "x") { ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-22, -22); ctx.lineTo(22, 22); ctx.moveTo(22, -22); ctx.lineTo(-22, 22); ctx.stroke(); }
    ctx.restore();
  }
  // a dot travelling along a straight path, looping
  function packet(x1, y1, x2, y2, t, speed, color, glow, n = 3) {
    for (let i = 0; i < n; i++) { const k = ((t * speed) + i / n) % 1; dot(lerp(x1, x2, k), lerp(y1, y2, k), 9, color, glow); }
  }
  function stamp(s, x, y, color, k, rot = -0.12, px = 54) {
    if (k <= 0) return;
    const sc = lerp(1.8, 1, backOut(k));
    ctx.save(); ctx.globalAlpha *= clamp(k * 2); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.font = F.mono(500, px); ctx.letterSpacing = "4px"; const w = ctx.measureText(s).width + 50;
    rr(-w / 2, -px * 0.85, w, px * 1.7, 14); ctx.lineWidth = 6; ctx.strokeStyle = color; ctx.stroke();
    ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, 0, 4);
    ctx.restore();
  }
  const HEX = "0123456789abcdef";
  const hexRow = (seed, n) => { let s = ""; for (let i = 0; i < n; i++) s += (i && i % 4 === 0 ? " " : "") + HEX[Math.floor(rnd(seed + i * 3.1) * 16)]; return s; };

  // extra icons for this story
  function icon3(kind, cx, cy, s, color, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.lineWidth = 5; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (kind === "card") { rr(-64, -42, 128, 84, 12); ctx.stroke(); ctx.fillRect(-64, -22, 128, 12); ctx.fillRect(-44, 16, 36, 8); }
    if (kind === "bank") { ctx.beginPath(); ctx.moveTo(-60, -20); ctx.lineTo(0, -56); ctx.lineTo(60, -20); ctx.closePath(); ctx.stroke(); for (let i = 0; i < 4; i++) ctx.fillRect(-46 + i * 28, -10, 8, 48); ctx.fillRect(-62, 44, 124, 8); }
    if (kind === "route") { ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.stroke(); for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 0.9 + Math.PI / 2; ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(60, (i - 1) * 34); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(-22, 0); ctx.stroke(); }
    if (kind === "radar") { ctx.beginPath(); ctx.arc(0, 0, 54, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(38, -38); ctx.stroke(); }
    if (kind === "finger") { for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(0, 6, 14 + i * 13, 22 + i * 14, 0, Math.PI * 1.05, Math.PI * 2.0); ctx.stroke(); } }
    if (kind === "reel") { rr(-66, -50, 132, 100, 14); ctx.stroke(); ctx.fillRect(-23, -50, 4, 100); ctx.fillRect(19, -50, 4, 100); }
    if (kind === "pin") { ctx.beginPath(); ctx.arc(0, -16, 26, Math.PI * 0.85, Math.PI * 2.15); ctx.lineTo(0, 46); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -16, 9, 0, 7); ctx.fill(); }
    if (kind === "ledger") { rr(-56, -64, 112, 128, 10); ctx.stroke(); for (let i = 0; i < 4; i++) ctx.fillRect(-36, -36 + i * 24, 72, 5); }
    ctx.restore();
  }

  // ---------- story kit ----------
  const SRCX = (s, t, at) => SRC(s, 540, 1268, seg(t, at, at + 0.4), "center");
  // horizontal bar with a label and value
  function hbar(x, y, w, k, col, lab, val, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    label(lab, x, y - 18, C.t3);
    rr(x, y, w, 56, 16); ctx.fillStyle = C.s4; ctx.fill();
    if (k > 0.01) { rr(x, y, Math.max(32, w * k), 56, 16); ctx.fillStyle = col; ctx.fill(); }
    if (val) txt(val, x + Math.max(32, w * k) + 18, y + 42, F.num(40), col);
    ctx.restore();
  }
  // a small account card
  function acct(x, y, w, h, title, sub, a, o = {}) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.translate(x + w / 2, y + h / 2); ctx.scale(lerp(0.85, 1, clamp(a)), lerp(0.85, 1, clamp(a))); ctx.translate(-(x + w / 2), -(y + h / 2));
    panel(x, y, w, h, 20, o.lvl || 1, 1, o.stroke || null);
    icon("user", x + 52, y + h / 2 + 4, 0.7, o.ic || C.t2);
    txt(title, x + 100, y + h / 2 - 4, F.ui(700, 30), C.t1);
    if (sub) txt(sub, x + 100, y + h / 2 + 32, F.mono(500, 22), o.subCol || C.t3);
    ctx.restore();
  }
  // semicircle gauge
  function gauge(cx, cy, r, v, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.lineCap = "round"; ctx.lineWidth = 34;
    [[0, 0.4, C.ok], [0.4, 0.7, "#F2B33D"], [0.7, 1, C.red]].forEach(([a0, a1, c]) => { ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI + a0 * Math.PI + 0.03, Math.PI + a1 * Math.PI - 0.03); ctx.strokeStyle = c; ctx.globalAlpha = 0.85 * clamp(a); ctx.stroke(); });
    ctx.globalAlpha = clamp(a);
    const an = Math.PI + clamp(v) * Math.PI;
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(an) * (r - 40), cy + Math.sin(an) * (r - 40)); ctx.stroke();
    dot(cx, cy, 14, C.ink);
    txt(String(Math.round(v * 100)), cx, cy + 80, F.num(64), v > 0.7 ? C.red : v > 0.4 ? "#C98A12" : C.ok, "center");
    txt("risk score · example", cx, cy + 120, F.mono(500, 22), C.t3, "center");
    ctx.restore();
  }

  // ---------- scenes ----------
  const scenes = {
    // 0: hook — £10 bonus × 50 wagering = £500 of play
    0(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(0, (1 - p) * 30);
      panel(90, 260, 900, 330, 32, 1, 1, C.acc);
      label("welcome bonus", 140, 330, C.acc);
      txt("£10", 140, 470, F.num(140), C.t1);
      const wp = pop(t, Q.w50 - 0.1, 0.35);
      if (wp > 0) { txt("×", 470, 455, F.num(80), C.t3, "left", clamp(wp)); txt("50", 560, 470, F.num(140), C.acc, "left", clamp(wp)); txt("wagering", 760, 455, F.ui(600, 34), C.t2, "left", clamp(wp)); }
      txt("= play this much before you cash out", 140, 545, F.mono(500, 24), C.t3, "left", clamp(wp));
      ctx.restore();
      const cp = pop(t, Q.p500 - 0.3, 0.4);
      if (cp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(cp);
        panel(90, 630, 900, 560, 32, 1);
        const k = inOut(seg(t, Q.p500 - 0.2, Q.p500 + 0.7));
        txt("£" + Math.round(500 * k), 540, 820, F.num(170), C.acc, "center");
        label("to play through", 540, 880, C.t3, 1, "center");
        // 50 small blocks of £10, filling
        for (let i = 0; i < 50; i++) {
          const x = 140 + (i % 10) * 82, y = 930 + Math.floor(i / 10) * 44, on = k * 50 > i;
          rr(x, y, 70, 34, 8); ctx.fillStyle = on ? (i === 0 ? C.ink : C.acc) : C.s4; ctx.globalAlpha = clamp(cp) * (on ? 0.55 + 0.45 * Math.sin(t * 3 + i * 0.3) ** 2 : 1); ctx.fill();
        }
        ctx.globalAlpha = clamp(cp);
        ctx.restore();
      }
      SRCX("UK GAMBLING COMMISSION · 26 MAR 2025 · WORKED EXAMPLE", t, Q.p500);
    },
    // 1: the cap — 10x since 19 Jan 2026: £100 at most
    1(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 930, 32, 1);
      label("same £10 bonus", 540, 330, C.t3, 1, "center");
      const k = inOut(seg(t, Q.cap - 0.1, Q.t10 + 0.5));
      hbar(150, 420, 640, 1, C.t3, "before · 50×", "£500", 1);
      ctx.save(); if (k > 0) { ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(140, 448); ctx.lineTo(lerp(140, 800, seg(t, Q.over, Q.over + 0.4)), 448); ctx.stroke(); } ctx.restore();
      hbar(150, 580, 640, lerp(1, 0.2, k), C.acc, "now · max 10×", "£" + Math.round(lerp(500, 100, k)), seg(t, Q.cap - 0.3, Q.cap));
      // the ceiling line at 10x
      const cl = seg(t, Q.t10, Q.t10 + 0.4);
      if (cl > 0) {
        ctx.save(); ctx.globalAlpha *= cl; ctx.setLineDash([14, 10]); ctx.strokeStyle = C.acc; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(150 + 128, 380); ctx.lineTo(150 + 128, 680); ctx.stroke(); ctx.setLineDash([]);
        chip("10× CEILING", 150 + 128, 710, "#fff", C.acc, 1, "center", 22);
        ctx.restore();
      }
      stamp("IN FORCE 19.01.2026", 540, 860, C.acc, seg(t, Q.jan - 0.1, Q.jan + 0.25), -0.08, 42);
      const mp = pop(t, Q.p100, 0.4);
      if (mp > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(mp);
        panel(170, 980, 740, 150, 26, 2, 1, C.ok);
        txt("£10 × 10 = £100", 540, 1050, F.num(52), C.t1, "center");
        txt("the most you can be asked to play", 540, 1100, F.mono(500, 24), C.ok, "center");
        ctx.restore();
      }
      ctx.restore();
      SRCX("UKGC · WIGGIN LLP · SR CODE 5.1.1", t, Q.jan);
    },
    // 2: bonus abuse — one person, many accounts, the same offer again and again
    2(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      const gp = pop(t, Q.abuse - 0.2, 0.4);
      // before the turn to abuse: a simple, fair offer (fades out as the abuser appears)
      const sp = pop(t, S.t0 + 0.1, 0.4) * (1 - seg(t, Q.abuse - 0.5, Q.abuse - 0.2));
      if (sp > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(sp);
        panel(190, 420, 700, 480, 32, 1, 1, C.ok);
        label("simpler offer · example", 540, 490, C.ok, 1, "center");
        txt("£10 bonus", 540, 600, F.num(80), C.t1, "center");
        [["10× wagering", 0.3], ["one product", 0.6], ["clear terms", 0.9]].forEach(([s2, d], i) => {
          const q = pop(t, S.t0 + 0.4 + d, 0.3); if (q <= 0) return;
          icon("check", 330, 676 + i * 70, 0.5, C.ok, clamp(q)); txt(s2, 370, 690 + i * 70, F.ui(600, 34), C.t1, "left", clamp(q));
        });
        icon("user", 540, 1080 + Math.sin(t * 3) * 4, 1.0, C.ok);
        txt("genuine player", 540, 1170, F.mono(500, 24), C.ok, "center");
        ctx.restore();
      }
      // the one person
      ctx.save(); ctx.globalAlpha *= clamp(gp);
      panel(390, 270, 300, 260, 30, 1, 1, C.red);
      icon2("hood", 540, 380, 1.1, C.t1);
      txt("one person", 540, 500, F.ui(700, 30), C.red, "center");
      ctx.restore();
      const accs = [["acct A", "new · welcome offer"], ["acct B", "new · welcome offer"], ["acct C", "new · welcome offer"], ["acct D", "new · welcome offer"]];
      accs.forEach(([a, b], i) => {
        const x = i % 2 ? 560 : 100, y = 650 + Math.floor(i / 2) * 230, ap = pop(t, Q.many - 0.2 + i * 0.2, 0.35);
        if (ap <= 0) return;
        arrow(540, 540, x + 210, y - 10, clamp(ap * 1.2), C.line, 4, true, [10, 8]);
        acct(x, y, 420, 170, a, b, ap, { stroke: t > Q.again + i * 0.18 ? C.red : null });
        if (t > Q.again + i * 0.18) stamp("CLAIMED", x + 320, y + 50, C.red, seg(t, Q.again + i * 0.18, Q.again + i * 0.18 + 0.2), -0.1, 26);
      });
      // claim counter
      const n = t < Q.again ? 0 : Math.min(4, 1 + Math.floor((t - Q.again) / 0.18));
      if (t > Q.again) chip("same offer × " + n, 540, 1150, "#fff", C.red, 1, "center", 26);
      label("illustrative", 1000, 300, C.t3, 1, "right");
      ctx.restore();
    },
    // 3: linked accounts — same name, address, birthday; different emails
    3(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      label("example data", 540, 290, C.t3, 1, "center");
      const rows = [["jsmith.play@…", "J. Smith", "12 Elm Rd", "04 Jul 1991"], ["lucky7.js@…", "J. Smith", "12 Elm Rd", "04 Jul 1991"], ["jay.s.88@…", "J. Smith", "12 Elm Rd", "04 Jul 1991"]];
      const cols = [130, 420, 700];
      const hi = [Q.name, Q.addr, Q.bday];
      rows.forEach((r, i) => {
        const y = 320 + i * 250, rp = pop(t, S.t0 + 0.15 + i * 0.15, 0.35);
        if (rp <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(rp);
        panel(100, y, 880, 200, 24, 1);
        icon("user", 150, y + 54, 0.5, C.t2);
        txt(r[0], 190, y + 66, F.mono(500, 28), t > Q.emails ? C.blue : C.t2);
        ["name", "address", "birthday"].forEach((lab, c) => {
          const on = t > hi[c];
          label(lab, cols[c], y + 118, on ? C.acc : C.t3);
          rr(cols[c] - 10, y + 128, 260, 52, 12); ctx.fillStyle = on ? C.accDim : C.s3; ctx.fill();
          txt(r[c + 1], cols[c] + 6, y + 164, F.ui(700, 28), on ? C.acc : C.t1);
        });
        ctx.restore();
      });
      // link lines down each matching column
      hi.forEach((h, c) => {
        const k = seg(t, h, h + 0.4); if (k <= 0) return;
        ctx.save(); ctx.strokeStyle = C.acc; ctx.lineWidth = 5; ctx.setLineDash([12, 10]); ctx.lineDashOffset = -t * 30;
        ctx.beginPath(); ctx.moveTo(cols[c] + 262, 500); ctx.lineTo(cols[c] + 262, lerp(500, 1000, k)); ctx.stroke(); ctx.restore();
      });
      const ep = pop(t, Q.emails, 0.35);
      if (ep > 0) chip("3 emails · 1 identity → linked", 540, 1120, "#fff", C.ink, clamp(ep), "center", 26);
      ctx.restore();
    },
    // 4: devices and payments — five accounts on one phone in an hour; one card funding them all
    4(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(80, 260, 440, 930, 30, 1, 1, t > Q.pat ? C.red : null);
      label("device", 300, 320, C.t3, 1, "center");
      icon2("phone", 300, 430, 0.85, C.t1);
      const elapsed = clamp(seg(t, Q.five, Q.hour + 0.3));
      txt(String(Math.round(elapsed * 60)).padStart(2, "0") + " min", 300, 575, F.num(34), C.acc, "center");
      for (let i = 0; i < 5; i++) {
        const ap = pop(t, Q.five + i * 0.22, 0.3); if (ap <= 0) continue;
        const y = 600 + i * 104;
        arrow(300, 545, 300, 545, 0);
        acct(120, y, 360, 88, "signup " + (i + 1), "same device", ap, { stroke: t > Q.pat ? C.red : null });
      }
      if (t > Q.pat) chip("5 in 1 hour", 300, 1150, "#fff", C.red, pop(t, Q.pat, 0.3), "center", 24);
      // payment side
      const cp = pop(t, Q.card - 0.2, 0.4);
      ctx.save(); ctx.globalAlpha *= clamp(cp);
      panel(560, 260, 440, 930, 30, 1, 1, t > Q.fund ? C.red : null);
      label("payment", 780, 320, C.t3, 1, "center");
      icon3("card", 780, 430, 1.1, C.t1);
      txt("•••• 4821", 780, 540, F.mono(500, 28), C.t2, "center");
      for (let i = 0; i < 5; i++) {
        const y = 600 + i * 104, lk = seg(t, Q.fund + i * 0.08, Q.fund + 0.3 + i * 0.08);
        acct(600, y, 360, 88, "account " + "ABCDE"[i], "deposit", 1, { stroke: lk > 0.5 ? C.red : null });
        if (lk > 0) packet(780, 560, 780, y, t + i * 0.2, 0.6, C.acc, C.accGlow, 1);
      }
      ctx.restore();
      label("example values", 540, 1235, C.t3, 1, "center");
      ctx.restore();
    },
    // 5: the turn — every signal alone is innocent
    5(t, S) {
      const p = pop(t, S.t0 + 0.1, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      const flip = seg(t, Q.inno - 0.1, Q.inno + 0.3);
      const rows = [["same address", "a family home", Q.fam - 0.4], ["same wifi", "one household", Q.fam], ["same laptop", "flatmates", Q.flat]];
      rows.forEach(([a, b, at], i) => {
        const y = 300 + i * 300;
        panel(90, y, 900, 240, 30, 1, 1, flip > 0.5 ? C.ok : C.red);
        label("signal", 140, y + 60, C.t3);
        txt(a, 140, y + 130, F.head(52), C.t1);
        chip(flip > 0.5 ? "ON ITS OWN: INNOCENT" : "SUSPICIOUS?", 140, y + 190, "#fff", flip > 0.5 ? C.ok : C.red, 1, "left", 22);
        const bp = pop(t, at, 0.35);
        if (bp > 0) {
          arrow(560, y + 120, 640, y + 120, clamp(bp), C.ok, 5);
          ctx.save(); ctx.globalAlpha *= clamp(bp);
          icon(i === 2 ? "laptop" : "user", 720, y + 120, i === 2 ? 0.55 : 0.75, C.ok);
          if (i < 2) { icon("user", 770, y + 130, 0.55, C.ok); }
          txt(b, 940, y + 200, F.ui(700, 32), C.ok, "right");
          if (i === 1) for (let r = 0; r < 3; r++) { ctx.beginPath(); ctx.arc(880, y + 130, 22 + r * 20, -2.4, -0.74); ctx.lineWidth = 6; ctx.strokeStyle = `rgba(35,162,109,${0.4 + 0.6 * (((t * 2 - r * 0.3) % 1 + 1) % 1)})`; ctx.stroke(); }
          ctx.restore();
        }
      });
      ctx.restore();
    },
    // 6: score signals together; high scores go to a person, not an automatic ban
    6(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 930, 32, 1);
      const sig = [["linked details", 30], ["shared device", 25], ["shared card", 35]];
      let v = 0.05;
      sig.forEach(([s, n], i) => {
        const at = Q.score + i * 0.35, sp = pop(t, at, 0.3);
        if (sp > 0) chip(s + "  +" + n, 140 + i * 0, 330 + i * 72, C.t1, C.s3, clamp(sp), "left", 24);
        v += (n / 100) * inOut(seg(t, Q.tog + i * 0.25, Q.tog + 0.4 + i * 0.25));
      });
      txt("example weights", 940, 340, F.mono(500, 22), C.t3, "right");
      gauge(540, 760, 220, Math.min(0.95, v + 0.01 * Math.sin(t * 5)), pop(t, Q.score - 0.2, 0.4));
      // outcomes
      const op = pop(t, Q.person - 0.3, 0.35);
      if (op > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(op);
        panel(130, 950, 400, 180, 24, 1, 1, C.ok);
        icon("user", 200, 1040, 0.8, C.ok);
        txt("Human review", 250, 1035, F.ui(700, 32), C.t1);
        txt("ask, check, decide", 250, 1075, F.mono(500, 22), C.ok);
        ctx.restore();
      }
      const bp = pop(t, Q.ban - 0.3, 0.35);
      if (bp > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(bp);
        panel(560, 950, 390, 180, 24, 3, 1);
        txt("Automatic ban", 755, 1050, F.ui(700, 32), C.t3, "center");
        ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(600, 1040); ctx.lineTo(lerp(600, 910, seg(t, Q.ban, Q.ban + 0.3)), 1040); ctx.stroke();
        ctx.restore();
      }
      if (op > 0) arrow(540, 880, 330, 940, seg(t, Q.person, Q.person + 0.4), C.ok, 5);
      ctx.restore();
    },
    // 7: players' protection — withdraw your own deposit without wagering it (CMA, 2018)
    7(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 930, 32, 1);
      label("my balance · amounts are examples", 140, 330, C.t3);
      // deposit block
      const dk = seg(t, Q.dep - 0.3, Q.dep + 0.2);
      panel(140, 370, 800, 200, 24, 2, 1, dk > 0.5 ? C.ok : null);
      icon("wallet", 220, 470, 0.8, C.t1);
      txt("Your deposit", 300, 450, F.ui(700, 38), C.t1); txt("£20", 900, 460, F.num(64), C.t1, "right");
      txt("your money", 300, 500, F.mono(500, 24), dk > 0.5 ? C.ok : C.t3);
      panel(140, 600, 800, 200, 24, 3, 1);
      icon("lock", 220, 700, 1.0, C.t3);
      txt("Bonus", 300, 680, F.ui(700, 38), C.t2); txt("£10", 900, 690, F.num(64), C.t2, "right");
      txt("wagering applies", 300, 730, F.mono(500, 24), C.t3);
      // withdraw button
      const wk = seg(t, Q.withd - 0.2, Q.withd + 0.2), pulse = 0.5 + 0.5 * Math.sin(t * 4);
      rr(140, 850, 800, 110, 26); ctx.fillStyle = wk > 0.5 ? C.ok : C.s4; ctx.fill();
      txt("Withdraw £20", 540, 922, F.ui(700, 40), wk > 0.5 ? "#fff" : C.t3, "center");
      if (wk > 0.5) { ctx.save(); rr(140 - pulse * 8, 850 - pulse * 8, 800 + pulse * 16, 110 + pulse * 16, 30); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(35,162,109,${0.5 * (1 - pulse)})`; ctx.stroke(); ctx.restore(); }
      const fp = pop(t, Q.first7 - 0.2, 0.35);
      if (fp > 0) { ctx.save(); ctx.globalAlpha *= clamp(fp); icon("check", 330, 1040, 0.8, C.ok); txt("no wagering needed first", 380, 1054, F.ui(700, 34), C.ok); ctx.restore(); }
      stamp("SINCE 2018", 760, 1110, C.acc, seg(t, Q.y18 - 0.1, Q.y18 + 0.2), 0.08, 30);
      ctx.restore();
      SRCX("CMA · 1 FEB 2018 · RACING POST", t, Q.y18);
    },
    // 8: restrictions must be clear up front; vague terms can't keep your money
    8(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(150, 260, 780, 930, 24, 1);
      ctx.fillStyle = C.acc; ctx.fillRect(150, 260, 780, 12);
      txt("Bonus terms", 200, 350, F.head(48), C.t1);
      label("illustrative", 880, 345, C.t3, 1, "right");
      const clr = [["Wagering: 10× the bonus", 0], ["Max stake with bonus: £5", 0.5], ["One bonus per person", 1.0]];
      clr.forEach(([s, d], i) => {
        const cp = pop(t, Q.terms + d, 0.3); if (cp <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(cp);
        rr(200, 400 + i * 110, 680, 86, 16); ctx.fillStyle = "rgba(35,162,109,0.10)"; ctx.fill();
        icon("check", 250, 443 + i * 110, 0.6, C.ok); txt(s, 300, 455 + i * 110, F.ui(600, 32), C.t1);
        ctx.restore();
      });
      if (t > Q.clear + 0.8) chip("SHOWN BEFORE YOU OPT IN", 540, 760, "#fff", C.ok, pop(t, Q.clear + 0.8, 0.3), "center", 22);
      const vp = pop(t, Q.vague - 0.3, 0.35);
      if (vp > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(vp);
        rr(200, 840, 680, 150, 16); ctx.fillStyle = C.redDim; ctx.fill();
        txt("“We may void winnings", 230, 900, F.ui(500, 32), C.t2);
        txt("at our discretion.”", 230, 948, F.ui(500, 32), C.t2);
        const sk = seg(t, Q.vague, Q.vague + 0.4);
        ctx.strokeStyle = C.red; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(220, 890); ctx.lineTo(lerp(220, 860, sk), 890); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(220, 938); ctx.lineTo(lerp(220, 700, sk), 938); ctx.stroke();
        ctx.restore();
        stamp("VAGUE", 760, 960, C.red, seg(t, Q.keep - 0.2, Q.keep + 0.1), -0.12, 40);
        txt("example of a vague term", 540, 1060, F.mono(500, 22), C.t3, "center", clamp(vp));
      }
      ctx.restore();
      SRCX("CMA · UK GAMBLING COMMISSION · FEB 2018", t, Q.clear);
    },
    // 9: verdict (live) — 10x is the ceiling; data, not vague terms
    9(t, S) {
      const p = pop(t, S.t0 + 0.1, 0.45);
      if (p <= 0) return;
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 930, 34, 1, 1, C.acc);
      label("verdict", 540, 330, C.acc, 1, "center");
      // ceiling: bars bump up to a 10x line
      const ceilY = 470;
      ctx.save(); ctx.setLineDash([14, 10]); ctx.strokeStyle = C.acc; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(150, ceilY); ctx.lineTo(520, ceilY); ctx.stroke(); ctx.restore();
      chip("10× MAX", 335, ceilY - 50, "#fff", C.acc, seg(t, Q.ceil - 0.2, Q.ceil + 0.2), "center", 22);
      for (let i = 0; i < 6; i++) {
        const want = 0.6 + 0.4 * Math.abs(Math.sin(t * 1.6 + i * 1.1));
        const h = Math.min(want * 260, 680 - ceilY);
        rr(170 + i * 58, 680 - h, 40, h, 8); ctx.fillStyle = h >= 680 - ceilY - 1 ? C.acc : C.s4; ctx.fill();
      }
      // data: dots stream into a small gauge
      for (let i = 0; i < 6; i++) packet(600 + (i % 3) * 40, 420 + i * 40, 820, 600, t + i * 0.13, 0.7, [C.blue, C.acc, C.ok][i % 3], null, 1);
      ctx.beginPath(); ctx.arc(820, 600, 70, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
      txt("data", 820, 612, F.ui(700, 30), C.t1, "center");
      const c = seg(t, S.t0 + 0.3, S.t0 + 0.8);
      txt("10× is the ceiling.", 540, 850, F.num(70), C.t1, "center", c);
      txt("Catch cheats with data,", 540, 950, F.num(58), C.acc, "center", seg(t, Q.cheat - 0.2, Q.cheat + 0.2));
      txt("not vague terms.", 540, 1030, F.num(58), C.acc, "center", seg(t, Q.data, Q.data + 0.3));
      ctx.restore();
    },
    // 10: action for players — check the wagering number, stick to one account
    10(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 930, 34, 1, 1, C.ok);
      label("for players · 18+", 540, 330, C.ok, 1, "center");
      panel(200, 380, 680, 460, 30, 2);
      label("welcome offer · example", 250, 440, C.t3);
      const rows = [["Bonus", "£10"], ["Wagering", "10×"], ["Accounts", "1"]];
      rows.forEach(([a, b], i) => {
        const y = 500 + i * 110, on = (i === 1 && t > Q.wnum) || (i === 2 && t > Q.one);
        rr(240, y, 600, 86, 16); ctx.fillStyle = on ? "rgba(35,162,109,0.12)" : C.s1; ctx.fill();
        if (on) { ctx.lineWidth = 3; ctx.strokeStyle = C.ok; ctx.stroke(); }
        txt(a, 270, y + 56, F.ui(600, 32), C.t2); txt(b, 810, y + 58, F.num(44), on ? C.ok : C.t1, "right");
        if (on) icon("check", 680, y + 43, 0.5, C.ok);
      });
      // magnifier sweeping to the wagering row
      const mk = seg(t, Q.check - 0.2, Q.wnum);
      if (mk > 0) {
        const mx = lerp(300, 760, inOut(mk)) + Math.sin(t * 3) * 6, my = 640;
        ctx.save(); ctx.globalAlpha *= clamp(mk * 3); ctx.lineWidth = 8; ctx.strokeStyle = C.ink;
        ctx.beginPath(); ctx.arc(mx, my, 50, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(mx + 36, my + 36); ctx.lineTo(mx + 80, my + 80); ctx.stroke(); ctx.restore();
      }
      const q = pop(t, Q.one, 0.4);
      if (q > 0) { ctx.save(); ctx.globalAlpha *= clamp(q); txt("Check the number.", 540, 960, F.ui(700, 44), C.t1, "center"); txt("Keep to one account.", 540, 1030, F.ui(700, 44), C.ok, "center"); ctx.restore(); }
      ctx.restore();
    },
    // 11: end card — takeaway + follow line (on screen only)
    11(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.5);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 930, 36, 1, 1, C.acc);
      label("takeaway", 540, 330, C.acc, 1, "center");
      txt("£10", 400, 540, F.num(130), C.t1, "center");
      txt("×10", 680, 540, F.num(130), C.acc, "center");
      for (let i = 0; i < 10; i++) { const on = Math.floor(t * 5) % 10 >= i; rr(190 + i * 72, 590, 60, 24, 6); ctx.fillStyle = on ? C.acc : C.s4; ctx.fill(); }
      [["Ten pounds. Ten times.", C.t1], ["Read the terms.", C.acc]].forEach(([s, col], i) => txt(s, 540, 760 + i * 90, F.num(66), col, "center", seg(t, S.t0 + 0.1 + i * 0.3, S.t0 + 0.4 + i * 0.3)));
      ["10× cap", "linked accounts", "human review", "your deposit"].forEach((s, i) => {
        const on = Math.floor(t * 2) % 4 === i;
        chip(s, [120, 280, 530, 760][i], 990, on ? "#1a0c02" : C.t2, on ? C.acc : C.s3, 1, "left", 22);
      });
      txt("Follow for one of these every day", 540, 1120, F.ui(600, 34), C.t1, "center", seg(t, S.t0 + 0.6, S.t0 + 1.0));
      ctx.restore();
    }
  };
  function scrambleId(id, k) { let o = ""; for (let i = 0; i < id.length; i++) o += i < 3 || k >= (i + 1) / id.length ? id[i] : "0123456789ABCDEF"[Math.floor(rnd(i * 5 + Math.floor(k * 30)) * 16)]; return o; }

  function render(time) {
    const t = clamp(time, 0, DUR);
    ctx.save();
    bg(t);
    let k = 0;
    for (const s of SCN) if (t >= sceneStart(s)) k = s;
    const S = { t0: sceneStart(k), t1: sceneEnd(k) };
    header(t);
    headline(t, k, S.t0);
    windowCard(t, () => scenes[k](t, S));
    pills(t, k, S.t0);
    captions(t);
    const off = seg(t, DUR - 0.4, DUR);
    if (off > 0) { ctx.fillStyle = `rgba(243,240,234,${off})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }
  window.render = render;

  // ---------- preview driver ----------
  const q = new URLSearchParams(location.search);
  const hud = document.getElementById("hud");
  const fontsReady = (document.fonts && document.fonts.ready) || Promise.resolve();
  fontsReady.then(() => {
    window.READY = true;
    if (q.has("t")) { render(parseFloat(q.get("t"))); return; }
    if (q.has("still")) return;
    const start = performance.now();
    const loop = () => { const tt = ((performance.now() - start) / 1000) % DUR; render(tt); if (hud) hud.textContent = tt.toFixed(1) + " / " + DUR.toFixed(1) + "s"; requestAnimationFrame(loop); };
    loop();
  });
})();
