// Night Glow explainer (vertical 1080x1920). Pure Canvas 2D. No presenter. Default style from 2026-12-06.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: badge (top-left) + 1-2-3 step dots (top-right) · kicker status pill (y 148-198) · two-line hero headline (y 210-350,
// line 1 white, line 2 amber with glow) · frameless stage: white UI cards float on the night sky (x 40-1040, y 350-1270;
// scenes draw in a 1080-wide stage, y 230-1290, scaled in) · white pastel-dot pills (y ~1318) · captions (y 1370-1510).
// Text drawn straight on the sky uses C.n1/C.n2/C.n3; text inside white cards uses C.t1/C.t2/C.t3. Sky shifts to dawn for the last 3 scenes.
// Per-reel content to edit: BRAND, KICKER, WIN_TITLE, HEAD, PILLS, cue times (Q), sound events (EV), scenes.
(function () {
  const W = 1080, H = 1920;
  const cv = document.getElementById("c");
  const ctx = cv.getContext("2d");
  // ---------- palette: warm paper, ink, one orange accent, blue pixel mosaic ----------
  const C = {
    stage: "#11143A", s1: "#FFFFFF", s2: "#F6F4FB", s3: "#ECE9F5", s4: "#DDD9EC",
    border: "rgba(21,24,56,0.10)", hi: "rgba(255,255,255,0)", line: "rgba(21,24,56,0.26)",
    t1: "#151838", t2: "#4A4F72", t3: "#8A8FAE",
    n1: "#F5F2EA", n2: "#BEC2E0", n3: "#8A90BC",            // text drawn straight on the night sky
    acc: "#F7A21B", accGlow: "rgba(255,178,62,0.45)", accDim: "rgba(247,162,27,0.16)", onAcc: "#151838",
    red: "#EF5A5A", redGlow: "rgba(239,90,90,0.30)", redDim: "rgba(239,90,90,0.13)",
    ok: "#1FB57A", blue: "#5B7CFA", ink: "#151838", unspoken: "rgba(245,242,234,0.32)",
    pastel: ["#8FB2FF", "#FF9A8B", "#7FE0B0", "#C3A6FF", "#FFD27A", "#7FD8E8"]
  };
  const F = {
    ui: (w, px) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`,
    num: (px) => `800 ${px}px "Inter Tight", Inter, Arial, sans-serif`,
    head: (px) => `800 ${px}px "Inter Tight", Inter, Arial, sans-serif`,
    mono: (w, px) => `${w} ${px}px "JetBrains Mono", ui-monospace, Menlo, monospace`
  };
  // ---------- per-reel framing content (edit for each story) ----------
  const BRAND = "Inside iGaming Tech";        // creator's channel name for the badge
  const KICKER = "PAYMENTS EXPLAINED";        // pill top-right
  const WIN_TITLE = "PAYMENTS.HTML";          // browser-window title
  // one two-line headline per scene (line 2 is the accent line); <= ~16 chars per line reads best
  const HEAD = [
    ["One casino.", "Three checkouts."], ["The law", "splits the map."], ["Germany:", "one shared limit."],
    ["One brain,", "many providers."], ["Step 1:", "market rules."], ["Step 2:", "smart routing."],
    ["Step 3:", "failover."], ["Step 4:", "reconciliation."], ["One bank line,", "many deposits."],
    ["3 countries =", "3 checkouts."], ["Option gone", "abroad?"], ["One checkout", "never fits all."]
  ];
  // stat pills under the window: [text, style] with style "dot" | "dark" | "green" | "plain"
  const PILLS = [
    [["71% iDEAL · NL 2025", "dot"], ["8% credit card", "plain"]], [["GB · APR 2020", "dot"], ["AU · JUN 2024", "dot"]],
    [["€1,000 / month · normal max", "dot"], ["LUGAS", "dark"]], [["Typical architecture", "plain"]],
    [["Rules", "dark"], ["Routing", "plain"], ["Failover", "plain"], ["Reconcile", "plain"]],
    [["Rules", "plain"], ["Routing", "dark"], ["Failover", "plain"], ["Reconcile", "plain"]],
    [["Rules", "plain"], ["Routing", "plain"], ["Failover", "dark"], ["Reconcile", "plain"]],
    [["Rules", "plain"], ["Routing", "plain"], ["Failover", "plain"], ["Reconcile", "dark"]],
    [["Amounts are examples", "plain"]], [["Verdict", "dot"]], [["For players", "green"]],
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
  Q.one = wt(0, "One", 0); Q.ctry = wt(0, "countries", 0.15); Q.chk = wt(0, "checkouts", 0.25); Q.nl = wt(0, "Netherlands", 0.35); Q.p71 = wt(0, "71%", 0.45); Q.ideal = wt(0, "iDEAL", 0.6); Q.cc0 = wt(0, "Credit", 0.75); Q.p8 = wt(0, "8%", 0.9);
  Q.law = wt(1, "law", 0.1); Q.brit = wt(1, "Britain", 0.25); Q.gbcc = wt(1, "credit", 0.3); Q.apr = wt(1, "April", 0.45); Q.aus = wt(1, "Australia", 0.6); Q.jun = wt(1, "June", 0.8); Q.cry = wt(1, "crypto", 0.9);
  Q.de = wt(2, "Germany", 0.05); Q.lim = wt(2, "deposit", 0.2); Q.k1 = wt(2, "1,000", 0.5); Q.shared = wt(2, "shared", 0.7); Q.every = wt(2, "every", 0.85);
  Q.orch = wt(3, "orchestration", 0.3); Q.brain = wt(3, "brain", 0.6); Q.many = wt(3, "many", 0.8);
  Q.rules = wt(4, "rules", 0.1); Q.reads = wt(4, "reads", 0.25); Q.hides = wt(4, "hides", 0.5); Q.fav = wt(4, "favourite", 0.85);
  Q.rout = wt(5, "routing", 0.1); Q.likely = wt(5, "likely", 0.45); Q.meth = wt(5, "method", 0.7); Q.cty = wt(5, "country", 0.8); Q.cost = wt(5, "cost", 0.9);
  Q.down = wt(6, "down", 0.15); Q.fails = wt(6, "fails", 0.3); Q.shift = wt(6, "shift", 0.5); Q.backup = wt(6, "backup", 0.65); Q.same = wt(6, "same", 0.85);
  Q.rec = wt(7, "reconciliation", 0.1); Q.three = wt(7, "three", 0.35); Q.ledger = wt(7, "ledger", 0.55); Q.report = wt(7, "report", 0.75); Q.bank = wt(7, "bank", 0.9);
  Q.line = wt(8, "line", 0.1); Q.bundle = wt(8, "bundle", 0.2); Q.fees = wt(8, "fees", 0.4); Q.refunds = wt(8, "refunds", 0.5); Q.match = wt(8, "match", 0.8); Q.inv = wt(8, "investigates", 0.95);
  Q.so = lines[9].t0; Q.chk9 = wt(9, "checkouts", 0.45); Q.law9 = wt(9, "law", 0.7); Q.pay = wt(9, "pay", 0.9);
  Q.trav = lines[10].t0; Q.van = wt(10, "vanished", 0.3); Q.check = wt(10, "Check", 0.45); Q.blame = wt(10, "blame", 0.85);
  Q.last = lines[11].t0; Q.mkt = wt(11, "market", 0.9); Q.end = lines[11].t1;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 10 && k !== 11) ev(sceneStart(k), "whoosh"); });
  ev(Q.one, "pop"); ev(Q.ctry, "pop"); ev(Q.chk, "snap"); ev(Q.nl, "whoosh"); ev(Q.p71, "grains", { dur: 0.9 }); ev(Q.p71 + 0.9, "hit"); ev(Q.cc0, "tick"); ev(Q.p8, "pop");
  ev(Q.brit, "pop"); ev(Q.gbcc, "stamp"); ev(Q.apr, "tick"); ev(Q.aus, "pop"); ev(Q.jun, "stamp"); ev(Q.cry, "alert");
  ev(Q.de, "pop"); ev(Q.lim, "drawer"); ev(Q.k1, "rise", { dur: 0.6 }); ev(Q.shared, "tick"); ev(Q.every, "stamp");
  ev(Q.orch, "hit"); ev(Q.brain, "chime"); for (let i = 0; i < 6; i++) ev(Q.many - 0.3 + i * 0.1, "tick");
  ev(Q.rules, "pop"); ev(Q.reads, "tick"); ev(Q.hides, "drawer"); ev(Q.fav, "snap");
  ev(Q.rout, "pop"); ev(Q.likely, "rise", { dur: 0.5 }); ev(Q.meth, "tick"); ev(Q.cty, "tick"); ev(Q.cost, "tick"); ev(Q.cost + 0.5, "chime");
  ev(lines[6].t0 - 0.5, "freeze", { dur: 0.7 }); ev(Q.down, "alarm", { dur: 1.2 }); ev(Q.fails, "alert"); ev(Q.shift, "snap"); ev(Q.backup, "pop"); ev(Q.same, "lock");
  ev(Q.rec, "pop"); ev(Q.three, "tick"); ev(Q.ledger, "drawer"); ev(Q.report, "drawer"); ev(Q.bank, "drawer"); ev(Q.bank + 0.6, "chime");
  for (let i = 0; i < 8; i++) ev(Q.bundle - 0.2 + i * 0.09, "tick"); ev(Q.fees, "drain"); ev(Q.match, "alert"); ev(Q.inv, "stamp");
  ev(lines[9].t0 - 0.5, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.law9, "lock");
  ev(Q.trav, "whoosh"); ev(Q.van, "drain"); ev(Q.check, "pop");
  ev(Q.last, "whoosh"); ev(Q.mkt, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));


  // ---------- drawing kit ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  // pixel-mosaic clusters (blue squares, a few orange), gently twinkling
  const MOSAIC = [];
  (function () {
    for (let n = 1; n <= 70; n++) {
      const x = rnd(n * 3.1) * W, y = rnd(n * 7.7) * H;
      if (y > 330 && y < 1290 && x > 40 && x < 1040) continue;   // keep stars off the scene stage
      MOSAIC.push({ x, y, a: 0.15 + 0.5 * rnd(n * 5.3), orange: rnd(n * 9.1) > 0.9, ph: rnd(n * 2.2) * 6.28 });
    }
  })();
  function bg(t = 0) {
    const dawn = inOut(seg(t, sceneStart(SCN[SCN.length - 3]) - 0.4, sceneStart(SCN[SCN.length - 3]) + 1.2));
    const mix = (a, b) => { const A = a.match(/\w\w/g).map((h) => parseInt(h, 16)), B = b.match(/\w\w/g).map((h) => parseInt(h, 16)); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], dawn))).join(",")})`; };
    const g0 = ctx.createLinearGradient(0, 0, 0, H);
    g0.addColorStop(0, mix("#1C2158", "#2A2466")); g0.addColorStop(0.55, mix("#121541", "#4B3A80")); g0.addColorStop(1, mix("#090B22", "#A45C86"));
    ctx.fillStyle = g0; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(540, 820, 0, 540, 820, 900);
    g.addColorStop(0, "rgba(110,120,255,0.20)"); g.addColorStop(1, "rgba(110,120,255,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const m of MOSAIC) {
      const a = (0.25 + m.a) * (0.55 + 0.45 * Math.sin(t * 1.6 + m.ph));
      ctx.fillStyle = m.orange ? `rgba(255,178,62,${a})` : `rgba(220,225,255,${a * 0.8})`;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.orange ? 3 : 2, 0, 7); ctx.fill();
    }
  }
  function vignette() {}
  function panel(x, y, w, h, r = 28, lvl = 1, a = 1, stroke = null) {
    ctx.save(); ctx.globalAlpha *= a;
    ctx.shadowColor = "rgba(5,6,25,0.45)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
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
    ctx.fillStyle = fill === C.acc ? C.onAcc : color; ctx.textBaseline = "middle"; ctx.fillText(s, x0 + 18, y + 1);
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
    const lx = 60, ly = 74;
    [[0, 0, C.blue], [26, 0, C.acc], [0, 26, C.blue], [26, 26, C.blue]].forEach(([dx, dy, c], i) => { rr(lx + dx, ly + dy, 22, 22, 5); ctx.fillStyle = c; ctx.globalAlpha = i === 1 ? 1 : 0.9; ctx.fill(); ctx.globalAlpha = 1; });
    txt(BRAND, lx + 64, ly + 38, F.ui(700, 30), C.n1);
    // chapter steps: 1 hook, 2 explain, 3 verdict
    const n = SCN.length, k = SCN.filter((s) => t >= sceneStart(s)).length - 1;
    const step = k <= 0 ? 0 : k >= n - 3 ? 2 : 1;
    for (let i = 0; i < 3; i++) {
      const cx = W - 60 - 26 - (2 - i) * 64, cy = 100, on = i <= step;
      ctx.beginPath(); ctx.arc(cx, cy, 26, 0, 7); ctx.fillStyle = on ? C.acc : "rgba(255,255,255,0.06)"; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = on ? C.acc : "rgba(255,255,255,0.28)"; ctx.stroke();
      txt(String(i + 1), cx, cy + 9, F.ui(700, 24), on ? C.onAcc : C.n2, "center");
    }
    // kicker pill (amber dot), like a status pill
    ctx.save(); ctx.font = F.mono(500, 24); ctx.letterSpacing = "2px";
    const w = ctx.measureText(KICKER).width + 74, x = 60, y = 148;
    rr(x, y, w, 50, 25); ctx.fillStyle = "rgba(255,255,255,0.07)"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.border; ctx.stroke();
    dot(x + 28, y + 25, 7 + Math.sin(t * 4) * 1.2, C.acc, C.accGlow);
    ctx.fillStyle = C.n1; ctx.textBaseline = "middle"; ctx.fillText(KICKER, x + 48, y + 26);
    ctx.restore();
  }
  function headline(t, k, t0) {
    const hd = HEAD[k] || ["", ""];
    const e = expOut(seg(t, t0, t0 + 0.45));
    [0, 1].forEach((i) => {
      const s = hd[i]; if (!s) return;
      let px = 72; ctx.font = F.head(px); while (ctx.measureText(s).width > W - 130 && px > 44) { px -= 2; ctx.font = F.head(px); }
      const y = 268 + i * 72 + (1 - e) * 30 * (i + 1);
      ctx.save(); ctx.globalAlpha = clamp(e * 1.4 - i * 0.2); ctx.letterSpacing = "-1.5px";
      if (i) { ctx.shadowColor = C.accGlow; ctx.shadowBlur = 24; }
      txt(s, 60, y, F.head(px), i ? "#FFB23E" : C.n1);
      ctx.restore();
    });
  }
  function windowCard(t, draw) {
    const { x, y, w, h, bar } = WIN;
    ctx.save();
    rr(x + 2, y + 20, w - 4, h - 22, 34); ctx.clip();
    ctx.translate(540, y + bar + 8); ctx.scale(WS, WS); ctx.translate(-540, -STAGE.y0);
    draw();
    ctx.restore();
  }
  function pills(t, k, t0) {
    const P = PILLS[k] || []; let x = 60; const y = 1318;
    P.forEach(([s, st], i) => {
      const a = backOut(seg(t, t0 + 0.25 + i * 0.08, t0 + 0.55 + i * 0.08)); if (a <= 0) return;
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.font = F.ui(700, 26);
      const amb = st === "dark", w = ctx.measureText(s).width + (amb ? 48 : 84);
      if (x + w > W - 110) { ctx.restore(); return; }
      rr(x, y - 28, w, 56, 28); ctx.fillStyle = amb ? C.acc : "rgba(255,255,255,0.92)"; ctx.fill();
      if (!amb) { ctx.beginPath(); ctx.arc(x + 30, y, 13, 0, 7); ctx.fillStyle = st === "green" ? C.ok : C.pastel[(k * 2 + i) % C.pastel.length]; ctx.fill(); }
      ctx.fillStyle = amb ? C.onAcc : "#151838"; ctx.textBaseline = "middle"; ctx.fillText(s, x + (amb ? 24 : 56), y + 1);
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
        if (w.key && on) { rr(cx - 10, y - px * 0.86 + p * 6, ww + 20, px * 1.08, 12); ctx.fillStyle = C.acc; ctx.fill(); }
        ctx.fillStyle = on ? (w.key ? C.onAcc : C.n1) : C.unspoken;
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
  function mIcon(kind, cx, cy, s, color, a = 1) {
    if (kind === "wallet") icon("wallet", cx, cy, s, color, a);
    else if (kind === "crypto") icon("box", cx, cy, s, color, a);
    else icon3(kind, cx, cy, s, color, a);
  }
  const MK = {
    NL: [["iDEAL", "bank"], ["Debit card", "card"], ["E-wallet", "wallet"]],
    GB: [["Debit card", "card"], ["Bank transfer", "bank"], ["E-wallet", "wallet"], ["Credit card", "card", 1]],
    AU: [["Debit card", "card"], ["Bank transfer", "bank"], ["Credit card", "card", 1], ["Crypto", "crypto", 1]]
  };
  const PX = [60, 390, 720];
  // a phone-shaped checkout
  function phone(x, y, w, h, mk, rows, a, o = {}) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    panel(x, y, w, h, 36, 2, 1, o.stroke || null);
    rr(x + w / 2 - 40, y + 16, 80, 10, 5); ctx.fillStyle = C.s4; ctx.fill();
    label("checkout", x + 28, y + 72, C.t3);
    txt(mk, x + w - 28, y + 76, F.ui(700, 36), C.acc, "right");
    const rh = o.rowH || 74, badK = o.badK === undefined ? 1 : o.badK;
    rows.forEach((r, i) => {
      const ry = y + 100 + i * rh, bad = r[2] && badK > 0, hl = o.hl === i;
      rr(x + 18, ry, w - 36, rh - 12, 16); ctx.fillStyle = hl ? C.accDim : C.s3; ctx.fill();
      if (hl) { ctx.lineWidth = 3; ctx.strokeStyle = C.acc; ctx.stroke(); }
      mIcon(r[1], x + 56, ry + (rh - 12) / 2, 0.32, bad ? C.red : hl ? C.acc : C.t1);
      txt(r[0], x + 92, ry + (rh - 12) / 2 + 9, F.ui(600, 25), bad ? C.t3 : C.t1);
      if (bad) {
        ctx.save(); ctx.globalAlpha *= clamp(badK); ctx.strokeStyle = C.red; ctx.lineWidth = 4; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x + 86, ry + (rh - 12) / 2 + 1); ctx.lineTo(x + 86 + (w - 140) * clamp(badK * 1.5), ry + (rh - 12) / 2 + 1); ctx.stroke(); ctx.restore();
        txt("✕", x + w - 40, ry + (rh - 12) / 2 + 10, F.ui(700, 28), C.red, "center", clamp(badK));
      }
    });
    ctx.restore();
  }
  // the three checkouts, with a live highlight scanning each phone
  function threePhones(t, y, a, o = {}) {
    ["NL", "GB", "AU"].forEach((m, i) => {
      const p = o.pops ? pop(t, o.pops[i], 0.4) : 1;
      if (p <= 0) return;
      const n = MK[m].length;
      const hl = o.live ? Math.floor((t * 1.6 + i * 1.3) % (n + 1)) : o.hl ? o.hl[i] : -1;
      ctx.save(); ctx.translate(PX[i] + 150, y + 205); ctx.scale(lerp(0.8, 1, p), lerp(0.8, 1, p)); ctx.translate(-(PX[i] + 150), -(y + 205));
      phone(PX[i], y, 300, 410, m, MK[m], a * (o.alpha ? o.alpha[i] : 1) * clamp(p * 1.3), { hl: MK[m][hl] && !MK[m][hl][2] ? hl : -1, badK: o.badK });
      ctx.restore();
    });
  }
  function plane(x, y, ang, s, color) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(-20, -8); ctx.lineTo(-30, -30); ctx.lineTo(-38, -30); ctx.lineTo(-30, -6); ctx.lineTo(-40, -4); ctx.lineTo(-46, -14); ctx.lineTo(-52, -14);
    ctx.lineTo(-48, 0); ctx.lineTo(-52, 14); ctx.lineTo(-46, 14); ctx.lineTo(-40, 4); ctx.lineTo(-30, 6); ctx.lineTo(-38, 30); ctx.lineTo(-30, 30); ctx.lineTo(-20, 8); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  const eur = (v) => "€" + v.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // ---------- scenes ----------
  const scenes = {
    // 0: one casino, three checkouts -> NL: iDEAL 71%, credit cards 8%
    0(t, S) {
      const dim = seg(t, Q.nl - 0.2, Q.nl + 0.4);
      threePhones(t, 220, 1, { pops: [Q.one + 0.1, Q.ctry - 0.05, Q.ctry + 0.25], badK: seg(t, Q.chk, Q.chk + 0.4), alpha: [1, 1 - dim * 0.6, 1 - dim * 0.6], hl: [t > Q.ideal ? 0 : -1, -1, -1] });
      label("illustrative checkouts", 540, 670, C.t3, seg(t, Q.chk, Q.chk + 0.3) * (1 - dim), "center");
      const pk = pop(t, Q.nl, 0.45);
      if (pk <= 0) return;
      ctx.save(); ctx.globalAlpha = clamp(pk); ctx.translate(0, (1 - pk) * 40);
      panel(90, 690, 900, 540, 32, 1);
      label("netherlands · share of online purchases · 2025", 540, 750, C.acc, 1, "center");
      const cx = 300, cy = 975, r = 165;
      ctx.lineWidth = 58; ctx.lineCap = "butt";
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.strokeStyle = C.s4; ctx.stroke();
      const k = expOut(seg(t, Q.p71 - 0.1, Q.p71 + 1.0)), a0 = -Math.PI / 2;
      ctx.beginPath(); ctx.arc(cx, cy, r, a0, a0 + Math.PI * 2 * 0.71 * k); ctx.strokeStyle = C.acc; ctx.shadowColor = C.accGlow; ctx.shadowBlur = 20 + 10 * Math.sin(t * 3); ctx.stroke(); ctx.shadowBlur = 0;
      const kc = expOut(seg(t, Q.cc0, Q.cc0 + 0.6));
      if (kc > 0) { ctx.beginPath(); ctx.arc(cx, cy, r, a0 + Math.PI * 2 * 0.71 + 0.02, a0 + Math.PI * 2 * (0.71 + 0.08 * kc)); ctx.strokeStyle = C.t2; ctx.stroke(); }
      txt(Math.round(71 * k) + "%", cx, cy + 26, F.num(84), C.t1, "center");
      txt("iDEAL", cx, cy + 70, F.mono(500, 24), C.acc, "center");
      const leg = [["iDEAL", "71%", C.acc, Q.p71], ["Credit card", "8%", C.t2, Q.cc0], ["All other methods", "21%", C.s4, Q.p8 + 0.3]];
      leg.forEach(([n, v, col, at], i) => {
        const p = pop(t, at, 0.35); if (p <= 0) return;
        const y = 860 + i * 105;
        ctx.save(); ctx.globalAlpha *= clamp(p);
        rr(540, y - 26, 30, 30, 8); ctx.fillStyle = col; ctx.fill();
        txt(n, 588, y - 2, F.ui(600, 32), C.t1);
        txt(v, 950, y - 2, F.num(44), i === 0 ? C.acc : C.t1, "right");
        ctx.restore();
      });
      txt("all Dutch online purchases, not just gambling", 540, 1190, F.mono(400, 21), C.t3, "center");
      ctx.restore();
      SRC("BETAALVERENIGING · NIELSENIQ", 540, 1268, seg(t, Q.p71, Q.p71 + 0.4), "center");
    },
    // 1: GB credit-card ban (14 Apr 2020); AU online wagering: credit + crypto (11 Jun 2024)
    1(t, S) {
      label("the law splits the map", 540, 250, C.t2, pop(t, S.t0 + 0.05), "center");
      const P = [
        { y: 280, h: 440, c: "great britain · gambling", d: "14 APR 2020", at: Q.brit, dat: Q.apr, ban: Q.gbcc, items: [["credit cards", Q.gbcc]], src: "UK GAMBLING COMMISSION · PINSENT MASONS" },
        { y: 760, h: 460, c: "australia · online wagering", d: "11 JUN 2024", at: Q.aus, dat: Q.jun, ban: Q.jun, items: [["credit cards", Q.aus + 0.2], ["crypto", Q.cry]], src: "IGAMING BUSINESS · FINANCE MAGNATES · ACMA" }
      ];
      P.forEach((p, i) => {
        const a = pop(t, p.at - 0.15, 0.45); if (a <= 0) return;
        ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(lerp(60, 0, a), 0);
        panel(90, p.y, 900, p.h, 30, 1, 1, t > p.ban ? C.red : null);
        label(p.c, 130, p.y + 62, C.acc);
        txt("banned from", 130, p.y + 130, F.ui(500, 30), C.t2);
        const dk = seg(t, p.dat - 0.1, p.dat + 0.7);
        txt(dk > 0 ? scramble(p.d, dk, i * 9) : "—", 130, p.y + 215, F.num(76), dk > 0 ? C.t1 : C.t3);
        p.items.forEach(([s, at], j) => {
          const q = pop(t, at, 0.3); if (q <= 0) return;
          chip(s + "  ✕", 130 + j * 250, p.y + 290, "#fff", C.red, clamp(q), "left", 24);
        });
        if (i === 1) txt("lotteries & keno exempt", 130, p.y + 370, F.mono(400, 22), C.t3);
        // the gate: a card keeps bouncing off it
        const gx = 860;
        ctx.fillStyle = C.red; ctx.shadowColor = C.redGlow; ctx.shadowBlur = 20; rr(gx, p.y + 60, 14, 240, 7); ctx.fill(); ctx.shadowBlur = 0;
        const ph = ((t - p.at) * 0.8) % 1, run = ph < 0.6 ? inOut(ph / 0.6) : 1 - 0.25 * Math.sin(((ph - 0.6) / 0.4) * Math.PI);
        icon3("card", lerp(640, gx - 60, run), p.y + 180, 0.62, ph > 0.6 ? C.red : C.t1);
        if (ph > 0.6) icon2("x", gx - 60, p.y + 80, 0.5, C.red, 1 - (ph - 0.6) / 0.4);
        ctx.restore();
        SRC(p.src, 130, p.y + p.h - 44, seg(t, p.dat, p.dat + 0.4));
      });
    },
    // 2: Germany — one monthly limit shared across every licensed site (example amounts)
    2(t, S) {
      label("germany · one player's monthly limit", 540, 250, C.acc, pop(t, S.t0 + 0.05), "center");
      const sites = [["Site A", 400, Q.lim], ["Site B", 350, Q.lim + 0.7], ["Site C", 250, Q.k1]];
      let filled = 0;
      sites.forEach(([n, v, at], i) => {
        const p = pop(t, Q.de + i * 0.15, 0.35); if (p <= 0) return;
        const x = 90 + i * 310;
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(x, 300, 280, 150, 24, 2, 1, t > at && t < at + 0.6 ? C.acc : null);
        txt(n, x + 30, 362, F.ui(600, 34), C.t1);
        txt("+€" + v + " · example", x + 30, 410, F.mono(400, 22), C.t2);
        ctx.restore();
        const k = seg(t, at - 0.3, at + 0.3);
        if (k > 0 && k < 1) dot(lerp(x + 140, 130 + (filled + v / 2) * 0.82, k), lerp(450, 760, k), 12, C.acc, C.accGlow);
        filled += v * clamp(seg(t, at, at + 0.4));
      });
      const bp = pop(t, Q.lim - 0.2, 0.4);
      if (bp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(bp);
        panel(90, 520, 900, 380, 30, 1);
        label("deposits this month · all licensed sites", 130, 580, C.t3);
        txt(eur(Math.round(filled)).replace(".00", ""), 130, 680, F.num(80), filled >= 999 ? C.acc : C.t1);
        txt("/ €1,000", 420, 680, F.num(48), C.t2);
        rr(130, 730, 820, 64, 20); ctx.fillStyle = C.s4; ctx.fill();
        let x0 = 130;
        sites.forEach(([n, v, at], i) => {
          const w = 820 * v / 1000 * clamp(seg(t, at, at + 0.4));
          if (w > 0) { ctx.save(); rr(x0, 730, Math.max(w, 1), 64, 20); ctx.fillStyle = [C.acc, "#FF9A4D", "#FFB980"][i]; ctx.fill(); ctx.restore(); txt(n.slice(-1), x0 + w / 2, 773, F.mono(500, 26), C.onAcc, "center", clamp(w / 60)); }
          x0 += w;
        });
        txt("€0", 130, 840, F.mono(400, 22), C.t3); txt("€1,000 · normal maximum", 950, 840, F.mono(400, 22), C.t2, "right");
        ctx.restore();
      }
      // LUGAS: central limit file shared by every operator
      const lp = pop(t, Q.shared - 0.1, 0.4);
      if (lp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(lp);
        panel(240, 950, 600, 130, 26, 2, 1, C.acc);
        icon3("ledger", 320, 1015, 0.5, C.acc);
        txt("LUGAS", 390, 1008, F.ui(700, 38), C.t1); txt("central limit file · every operator checks it", 390, 1048, F.mono(400, 20), C.t3);
        ctx.restore();
        { const r = (t * 0.8) % 1; ctx.save(); rr(240 - r * 20, 950 - r * 20, 600 + r * 40, 130 + r * 40, 26 + r * 10); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(255,122,26,${0.5 * (1 - r)})`; ctx.stroke(); ctx.restore(); }
      }
      const bk = pop(t, Q.every, 0.35);
      if (bk > 0) {
        ctx.save(); ctx.globalAlpha = clamp(bk);
        chip("Site D · +€50 (example)", 110, 1160, C.t1, C.s4, 1, "left", 22);
        ctx.restore();
        stamp("BLOCKED · LIMIT REACHED", 720, 1160, C.red, seg(t, Q.every + 0.1, Q.every + 0.4), -0.04, 26);
      }
      SRC("GGL (GERMAN GAMBLING AUTHORITY) · CASINOBEATS", 540, 1268, seg(t, Q.k1, Q.k1 + 0.4), "center");
    },
    // 3: one orchestration layer talks to many providers
    3(t, S) {
      ["NL", "GB", "AU"].forEach((m, i) => {
        const p = pop(t, S.t0 + 0.1 + i * 0.1, 0.35); if (p <= 0) return;
        const x = 210 + i * 330;
        ctx.save(); ctx.globalAlpha = clamp(p);
        rr(x - 110, 290, 220, 90, 45); ctx.fillStyle = C.s2; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.border; ctx.stroke();
        icon3("card", x - 50, 335, 0.3, C.t2); txt(m + " checkout", x - 20, 345, F.ui(600, 24), C.t1);
        ctx.restore();
        arrow(x, 385, lerp(x, 540, 0.6), 545, seg(t, Q.orch - 0.3, Q.orch + 0.2), C.line, 3);
      });
      const hk = pop(t, Q.orch - 0.15, 0.45);
      if (hk > 0) {
        ctx.save(); ctx.globalAlpha = clamp(hk); ctx.translate(540, 650); ctx.scale(lerp(0.7, 1, hk), lerp(0.7, 1, hk)); ctx.translate(-540, -650);
        panel(260, 550, 560, 200, 36, 3, 1, C.acc);
        icon3("route", 370, 650, 0.9, C.acc);
        txt("Orchestrator", 450, 640, F.ui(700, 42), C.t1);
        txt(t > Q.brain ? "one brain · one set of rules" : "one layer", 450, 685, F.mono(400, 22), t > Q.brain ? C.acc : C.t3);
        ctx.restore();
      }
      for (let i = 0; i < 6; i++) {
        const p = pop(t, Q.many - 0.3 + i * 0.1, 0.35); if (p <= 0) continue;
        const col = i % 3, row = Math.floor(i / 3), x = 90 + col * 310, y = 880 + row * 170;
        arrow(540, 755, x + 140, y - 6, clamp(p), "rgba(20,22,30,0.1)", 3, false);
        packet(540, 755, x + 140, y - 6, t + i * 0.37, 0.7, C.acc, C.accGlow, 1);
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(x, y, 280, 130, 24, 2);
        icon3("bank", x + 60, y + 65, 0.45, C.t1);
        txt("Provider " + "ABCDEF"[i], x + 110, y + 62, F.ui(600, 28), C.t1); txt("example", x + 110, y + 98, F.mono(400, 20), C.t3);
        ctx.restore();
      }
      SRC("PRIMER · STRIPE", 540, 1268, seg(t, Q.orch, Q.orch + 0.4), "center");
    },
    // 4: rules — read market, hide what's banned, local favourite first
    4(t, S) {
      const seq = [["GB", S.t0], ["NL", Q.fav - 0.5], ["AU", Q.fav + 1.4], ["DE", Q.fav + 2.6]];
      let cur = 0; seq.forEach(([m, at], i) => { if (t >= at) cur = i; });
      const [mk, mt] = seq[cur];
      const tabsA = pop(t, S.t0 + 0.05, 0.35);
      ["NL", "GB", "AU", "DE"].forEach((m, i) => {
        const on = m === mk, x = 140 + i * 205;
        ctx.save(); ctx.globalAlpha = clamp(tabsA);
        rr(x, 270, 180, 70, 35); ctx.fillStyle = on ? C.accDim : C.s2; ctx.fill(); ctx.lineWidth = on ? 3 : 2; ctx.strokeStyle = on ? C.acc : C.border; ctx.stroke();
        txt(m, x + 90, 316, F.ui(700, 32), on ? C.acc : C.t3, "center");
        ctx.restore();
      });
      const rd = pop(t, Q.reads, 0.35);
      if (rd > 0) { ctx.save(); ctx.globalAlpha = clamp(rd); icon3("pin", 400, 395, 0.5, C.acc); txt("player's market: " + mk, 430, 405, F.mono(500, 26), C.t1); ctx.restore(); }
      // method list for the active market (order is illustrative)
      const L = {
        GB: { rows: [["Debit card", "card"], ["Bank transfer", "bank"], ["E-wallet", "wallet"], ["Credit card", "card", 1]], fav: -1 },
        NL: { rows: [["Debit card", "card"], ["E-wallet", "wallet"], ["iDEAL", "bank"]], fav: 2 },
        AU: { rows: [["Debit card", "card"], ["Bank transfer", "bank"], ["Credit card", "card", 1], ["Crypto", "crypto", 1]], fav: -1 },
        DE: { rows: [["Debit card", "card"], ["Bank transfer", "bank"], ["E-wallet", "wallet"]], fav: -1, limit: true }
      }[mk];
      const pa = pop(t, S.t0 + 0.2, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(pa);
      panel(140, 450, 800, 560, 32, 1);
      label("methods shown · " + mk, 180, 505, C.t3);
      const k = mk === "GB" ? seg(t, Q.hides, Q.hides + 0.6) : mk === "NL" ? seg(t, Q.fav - 0.2, Q.fav + 0.4) : seg(t, mt + 0.3, mt + 0.8);
      const vis = L.rows.map((r, i) => i).filter((i) => !L.rows[i][2]);
      const order = L.fav >= 0 ? [L.fav, ...vis.filter((i) => i !== L.fav)] : vis;
      const bad = L.rows.map((r, i) => i).filter((i) => L.rows[i][2]);
      L.rows.forEach((r, i) => {
        const y0 = 540 + i * 92;
        const y1 = r[2] ? 860 + bad.indexOf(i) * 0 : 540 + order.indexOf(i) * 92;
        const e = inOut(k), y = lerp(y0, y1, e), isBad = !!r[2];
        const x = isBad ? lerp(180, 180 + bad.indexOf(i) * 370, e) : 180, w = isBad ? lerp(720, 350, e) : 720;
        ctx.save(); ctx.globalAlpha *= isBad ? lerp(1, 0.75, e) : 1;
        rr(x, y, w, 76, 18); ctx.fillStyle = isBad && e > 0.5 ? C.redDim : (i === L.fav && e > 0.5 ? C.accDim : C.s3); ctx.fill();
        if (i === L.fav && e > 0.5) { ctx.lineWidth = 3; ctx.strokeStyle = C.acc; ctx.stroke(); }
        mIcon(r[1], x + 46, y + 38, 0.34, isBad && e > 0.3 ? C.red : C.t1);
        txt(r[0], x + 88, y + 48, F.ui(600, 28), isBad && e > 0.3 ? C.t2 : C.t1);
        if (isBad && e > 0.5) txt("hidden", x + w - 24, y + 47, F.mono(500, 22), C.red, "right");
        if (i === L.fav && e > 0.6) chip("★ LOCAL FAVOURITE", 640, y + 38, C.onAcc, C.acc, clamp((e - 0.6) * 3), "left", 20);
        ctx.restore();
      });
      if (L.limit) {
        const q = pop(t, mt + 0.4, 0.35);
        if (q > 0) { ctx.save(); ctx.globalAlpha *= clamp(q); rr(180, 830, 720, 76, 18); ctx.fillStyle = C.accDim; ctx.fill(); icon("check", 226, 868, 0.7, C.acc); txt("monthly limit check before deposit", 270, 878, F.ui(600, 26), C.t1); ctx.restore(); }
      }
      if (bad.length && k > 0.5) label("banned in " + mk, 180, 845, C.red, clamp((k - 0.5) * 2));
      ctx.restore();
      // the rulebook
      const R = [["GB", "no credit cards"], ["AU", "no credit · no crypto"], ["NL", "iDEAL first"], ["DE", "limit check"]];
      R.forEach(([m, s], i) => {
        const p = pop(t, S.t0 + 0.4 + i * 0.1, 0.3); if (p <= 0) return;
        chip(m + " · " + s, 120 + (i % 2) * 440, 1080 + Math.floor(i / 2) * 76, m === mk ? C.onAcc : C.t2, m === mk ? C.acc : C.s3, clamp(p), "left", 22);
      });
      SRC("UKGC · ACMA · GGL · BETAALVERENIGING · PRIMER", 540, 1268, seg(t, Q.hides, Q.hides + 0.4), "center");
      label("method order is illustrative", 540, 1236, C.t3, clamp(pa) * 0.9, "center");
    },
    // 5: routing — each payment to the provider most likely to approve it
    5(t, S) {
      const tk = pop(t, S.t0 + 0.1, 0.4);
      if (tk > 0) { ctx.save(); ctx.globalAlpha = clamp(tk); panel(90, 520, 280, 220, 28, 2); icon3("card", 230, 590, 0.6, C.t1); txt("Deposit", 230, 670, F.ui(600, 34), C.t1, "center"); txt("€50 · example", 230, 710, F.mono(400, 20), C.t3, "center"); ctx.restore(); }
      const rk = pop(t, Q.rout - 0.1, 0.4);
      if (rk > 0) { ctx.save(); ctx.globalAlpha = clamp(rk); panel(420, 560, 170, 140, 70, 3, 1, C.acc); icon3("route", 505, 630, 0.75, C.acc); ctx.restore(); arrow(375, 630, 412, 630, rk, C.line, 4); }
      const PV = [["Provider A", 82, 300], ["Provider B", 91, 540], ["Provider C", 76, 780]];
      const best = seg(t, Q.likely + 0.4, Q.likely + 0.7) > 0;
      PV.forEach(([n, v, y], i) => {
        const p = pop(t, Q.rout + i * 0.12, 0.35); if (p <= 0) return;
        const win = best && i === 1;
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(650, y, 340, 190, 26, 2, 1, win ? C.ok : null);
        txt(n, 680, y + 54, F.ui(600, 30), C.t1);
        const b = expOut(seg(t, Q.likely - 0.2 + i * 0.1, Q.likely + 0.6 + i * 0.1));
        rr(680, y + 84, 280, 26, 13); ctx.fillStyle = C.s4; ctx.fill();
        rr(680, y + 84, Math.max(26, 280 * v / 100 * b), 26, 13); ctx.fillStyle = win ? C.ok : C.t3; ctx.fill();
        txt(b > 0 ? Math.round(v * b) + "% approval" : "", 680, y + 150, F.mono(500, 24), win ? C.ok : C.t2);
        txt("example", 960, y + 150, F.mono(400, 18), C.t3, "right");
        ctx.restore();
        arrow(592, 630, 642, y + 95, clamp(p), win ? C.ok : "rgba(20,22,30,0.1)", win ? 4 : 3, win);
      });
      if (best) packet(370, 630, 642, 635, t, 0.9, C.ok, "rgba(95,191,139,0.5)", 2);
      const fp = pop(t, Q.rout + 0.3, 0.4);
      if (fp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(fp);
        panel(90, 1020, 900, 200, 28, 1);
        label("routes by", 130, 1075, C.t3);
        [["method", Q.meth], ["country", Q.cty], ["cost", Q.cost], ["approval odds", Q.likely]].forEach(([s, at], i) => {
          const on = t > at;
          chip(s, 130 + i * 205, 1150, on ? C.onAcc : C.t3, on ? C.acc : C.s4, 1, "left", 24);
        });
        ctx.restore();
      }
      SRC("PRIMER · STRIPE", 540, 1268, seg(t, Q.meth, Q.meth + 0.4), "center");
    },
    // 6: failover — provider down, new payments shift to a backup with the same methods & rules
    6(t, S) {
      const gp = pop(t, S.t0 + 0.05, 0.4);
      if (gp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(gp);
        panel(90, 260, 900, 300, 28, 1, 1, t > Q.fails ? C.red : null);
        label("provider a · health · example", 130, 315, t > Q.fails ? C.red : C.t3);
        ctx.beginPath(); ctx.lineWidth = 5; ctx.lineJoin = "round";
        for (let x = 0; x <= 820; x += 6) {
          const tau = t - (820 - x) / 180, down = tau > Q.fails;
          const v = down ? 0.06 + 0.03 * rnd(Math.floor(tau * 20)) : 0.78 + 0.1 * Math.sin(tau * 5) + 0.06 * rnd(Math.floor(tau * 20));
          const y = 530 - v * 180; x ? ctx.lineTo(130 + x, y) : ctx.moveTo(130 + x, y);
        }
        ctx.strokeStyle = t > Q.fails ? C.red : C.ok; ctx.stroke();
        txt(t > Q.fails ? "DOWN" : "OK", 950, 318, F.mono(500, 28), t > Q.fails ? C.red : C.ok, "right");
        ctx.restore();
      }
      const rp = pop(t, S.t0 + 0.2, 0.4);
      if (rp > 0) { ctx.save(); ctx.globalAlpha = clamp(rp); panel(390, 620, 300, 130, 30, 3, 1, C.acc); icon3("route", 460, 685, 0.6, C.acc); txt("Router", 520, 696, F.ui(600, 32), C.t1); ctx.restore(); }
      const failed = t > Q.fails, shifted = t > Q.shift;
      [["Provider A", 90, failed ? "down" : "primary", failed ? C.red : null], ["Provider B", 610, shifted ? "backup · live" : "backup", shifted ? C.ok : null]].forEach(([n, x, s, col], i) => {
        const p = pop(t, S.t0 + 0.3 + i * 0.15, 0.35); if (p <= 0) return;
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(x, 840, 380, 150, 26, 2, 1, col);
        icon3("bank", x + 70, 915, 0.5, col || C.t1);
        txt(n, x + 130, 905, F.ui(600, 30), C.t1); txt(s, x + 130, 948, F.mono(400, 22), col || C.t3);
        ctx.restore();
      });
      arrow(470, 752, 280, 832, rp, failed ? C.redDim : C.line, 3, false);
      arrow(610, 752, 800, 832, rp, shifted ? C.ok : C.line, shifted ? 5 : 3, shifted);
      if (!failed) packet(470, 752, 280, 832, t, 1.1, C.acc, C.accGlow, 2);
      if (failed && !shifted) icon2("x", 375, 795, 0.7, C.red);
      if (shifted) packet(610, 752, 800, 832, t, 1.1, C.ok, "rgba(95,191,139,0.5)", 2);
      ["same methods", "same currencies", "same rules"].forEach((s, i) => {
        const p = pop(t, Q.same - 0.1 + i * 0.15, 0.3); if (p <= 0) return;
        ctx.save(); ctx.globalAlpha = clamp(p);
        rr(90 + i * 305, 1060, 285, 80, 40); ctx.fillStyle = "rgba(95,191,139,0.14)"; ctx.fill();
        icon("check", 130 + i * 305, 1100, 0.6, C.ok); txt(s, 160 + i * 305, 1110, F.ui(600, 25), C.t1);
        ctx.restore();
      });
      SRC("STRIPE · PRIMER", 540, 1268, seg(t, Q.shift, Q.shift + 0.4), "center");
    },
    // 7: reconciliation — three records must agree
    7(t, S) {
      const cols = [["Your ledger", "ledger", Q.ledger], ["Provider report", "doc", Q.report], ["Bank deposit", "bank", Q.bank]];
      const ids = [["dep_101", 20], ["dep_102", 50], ["dep_103", 10], ["dep_104", 25]];
      cols.forEach(([n, ic, at], c) => {
        const p = pop(t, Q.three - 0.1 + c * 0.12, 0.35); if (p <= 0) return;
        const x = 90 + c * 310, lit = t > at;
        ctx.save(); ctx.globalAlpha = clamp(p) * (lit ? 1 : 0.55);
        panel(x, 290, 280, 800, 28, 2, 1, lit ? C.acc : null);
        if (ic === "doc") icon2("doc", x + 140, 370, 0.6, lit ? C.acc : C.t1); else icon3(ic, x + 140, 370, 0.6, lit ? C.acc : C.t1);
        txt(n, x + 140, 470, F.ui(600, 28), C.t1, "center");
        ctx.restore();
        if (c < 2) ids.forEach(([id, v], r) => {
          const q = pop(t, at + r * 0.1, 0.3); if (q <= 0) return;
          const y = 520 + r * 110;
          ctx.save(); ctx.globalAlpha *= clamp(q);
          rr(x + 20, y, 240, 86, 14); ctx.fillStyle = C.s3; ctx.fill();
          txt(id, x + 40, y + 36, F.mono(500, 22), C.t2); txt(eur(v), x + 40, y + 72, F.mono(500, 26), C.t1);
          ctx.restore();
        });
      });
      // bank: one line for the batch
      const bq = pop(t, Q.bank + 0.1, 0.35);
      if (bq > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(bq);
        rr(730, 620, 240, 160, 14); ctx.fillStyle = C.s3; ctx.fill();
        txt("payout", 750, 660, F.mono(500, 22), C.t2); txt("batch 7", 750, 700, F.mono(500, 26), C.t1); txt("1 line", 750, 750, F.mono(400, 22), C.acc);
        ctx.restore();
      }
      // match links
      ids.forEach((d, r) => {
        const y = 563 + r * 110;
        const k1 = seg(t, Q.report + 0.2 + r * 0.1, Q.report + 0.5 + r * 0.1);
        if (k1 > 0) { arrow(352, y, 418, y, k1, C.ok, 4, false); }
        const k2 = seg(t, Q.bank + 0.2 + r * 0.08, Q.bank + 0.6 + r * 0.08);
        if (k2 > 0) arrow(662, y, 728, lerp(y, 700, k2), k2, "rgba(95,191,139,0.7)", 3, false);
      });
      const dp = pop(t, Q.rec + 0.2, 0.35);
      if (dp > 0) chip("every day · typical practice", 540, 1150, C.t1, C.s4, clamp(dp), "center", 22);
      stamp("3-WAY MATCH ✓", 540, 1010, C.ok, seg(t, Q.bank + 0.7, Q.bank + 1.0), -0.05, 34);
      label("ids and amounts are examples", 540, 1210, C.t3, clamp(dp), "center");
      SRC("JUSPAY · STRIPE · HYPERSWITCH DOCS", 540, 1268, seg(t, Q.ledger, Q.ledger + 0.4), "center");
    },
    // 8: one bank line bundles many deposits, minus fees & refunds; mismatch -> investigate
    8(t, S) {
      const n = 10;
      for (let i = 0; i < n; i++) {
        const at = Q.bundle - 0.2 + i * 0.09, k = inOut(seg(t, at, at + 0.5));
        const p = pop(t, S.t0 + 0.05 + i * 0.04, 0.3); if (p <= 0) continue;
        const x0 = 110, y0 = 300 + i * 58, x1 = 600, y1 = 560;
        ctx.save(); ctx.globalAlpha = clamp(p) * (1 - k * 0.85);
        const x = lerp(x0, x1, k), y = lerp(y0, y1, k) + Math.sin(k * Math.PI) * -40;
        rr(x, y, 300, 46, 23); ctx.fillStyle = C.s3; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.border; ctx.stroke();
        txt("deposit " + (i + 1), x + 22, y + 31, F.mono(500, 20), C.t2); txt("+" + eur([120, 80, 150, 60, 200, 90, 140, 110, 160, 130][i]), x + 280, y + 31, F.mono(500, 20), C.t1, "right");
        ctx.restore();
      }
      const bp = pop(t, S.t0 + 0.2, 0.4), bad = t > Q.match;
      if (bp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(bp);
        panel(560, 330, 430, 520, 30, 2, 1, bad ? C.red : C.acc);
        icon3("bank", 640, 410, 0.55, C.t1); label("bank statement", 700, 420, C.t3);
        rr(590, 500, 370, 150, 18); ctx.fillStyle = C.s4; ctx.fill();
        txt("payout · batch 7", 615, 550, F.mono(500, 24), C.t2);
        txt(eur(1169), 615, 620, F.num(56), bad ? C.red : C.t1);
        txt("1 line · 10 deposits", 775, 720, F.mono(400, 22), C.acc, "center");
        ctx.restore();
        if (t > Q.bundle && t < Q.bundle + 1.6) { const r = seg(t, Q.bundle + 0.4, Q.bundle + 1.6); ctx.save(); rr(590, 500, 370, 150, 18); ctx.lineWidth = 4; ctx.strokeStyle = `rgba(255,122,26,${0.8 * (1 - r)})`; ctx.stroke(); ctx.restore(); }
      }
      const ep = pop(t, Q.fees - 0.3, 0.4);
      if (ep > 0) {
        ctx.save(); ctx.globalAlpha = clamp(ep);
        panel(90, 900, 900, 330, 28, 1);
        const R = [["deposits (gross)", eur(1240), C.t1, Q.fees - 0.3], ["− fees", eur(18.6), C.t2, Q.fees], ["− refunds", eur(40), C.t2, Q.refunds], ["= expected", eur(1181.4), C.acc, Q.refunds + 0.4]];
        R.forEach(([a, b, col, at], i) => { const q = seg(t, at, at + 0.3); txt(a, 130, 960 + i * 62, F.mono(500, 28), col, "left", q); txt(b, 600, 960 + i * 62, F.mono(500, 28), col, "right", q); });
        ctx.restore();
        const mp = pop(t, Q.match, 0.35);
        if (mp > 0) { ctx.save(); ctx.globalAlpha = clamp(mp); rr(650, 950, 300, 120, 20); ctx.fillStyle = C.redDim; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.red; ctx.stroke(); txt("−€12.40", 800, 1005, F.num(44), C.red, "center"); txt("doesn't match", 800, 1048, F.mono(400, 22), C.red, "center"); ctx.restore(); }
        stamp("INVESTIGATE", 800, 1150, C.red, seg(t, Q.inv - 0.1, Q.inv + 0.2), -0.06, 30);
      }
      label("all amounts are examples", 300, 280, C.t3, clamp(bp), "center");
      SRC("JUSPAY · HYPERSWITCH DOCS", 540, 1268, seg(t, Q.bundle, Q.bundle + 0.4), "center");
    },
    // 9: verdict (live) — three countries, three checkouts, set by local law
    9(t, S) {
      threePhones(t, 220, 1, { live: true, pops: [S.t0 + 0.1, S.t0 + 0.2, S.t0 + 0.3] });
      const vp = pop(t, S.t0 + 0.15, 0.45);
      if (vp <= 0) return;
      ctx.save(); ctx.globalAlpha = clamp(vp);
      panel(90, 700, 900, 520, 34, 1, 1, C.acc);
      label("verdict", 540, 770, C.acc, 1, "center");
      const a = seg(t, Q.so + 0.3, Q.so + 0.8), b = seg(t, Q.chk9 - 0.2, Q.chk9 + 0.3);
      glowText("3 countries", 540, 880, F.num(78), C.t1, "rgba(255,255,255,0.25)", a);
      txt("=", 540, 960, F.num(60), C.acc, "center", b);
      glowText("3 checkouts", 540, 1050, F.num(78), C.acc, C.accGlow, b);
      const c = pop(t, Q.law9 - 0.2, 0.4);
      if (c > 0) chip("local law decides what you can pay with", 540, 1140 + Math.sin(t * 2) * 3, C.onAcc, C.acc, clamp(c), "center", 24);
      ctx.restore();
    },
    // 10: action for players — option vanished abroad? check that country's rules
    10(t, S) {
      threePhones(t, 220, 1, { live: true });
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 700, 900, 520, 34, 1, 1, C.acc);
      label("for players", 540, 770, C.acc, 1, "center");
      // trip: NL -> GB along a dashed arc
      const ax = 220, bx = 860, ay = 900;
      chip("home", ax, ay + 50, C.t2, C.s4, 1, "center", 22); chip("abroad", bx, ay + 50, C.t2, C.s4, 1, "center", 22);
      ctx.save(); ctx.setLineDash([10, 12]); ctx.strokeStyle = C.line; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(540, 780, bx, ay); ctx.stroke(); ctx.restore();
      const k = inOut(seg(t, S.t0 + 0.2, Q.van));
      const px = (1 - k) * (1 - k) * ax + 2 * (1 - k) * k * 540 + k * k * bx, py = (1 - k) * (1 - k) * ay + 2 * (1 - k) * k * 780 + k * k * ay;
      const ang = Math.atan2(2 * (1 - k) * (780 - ay) + 2 * k * (ay - 780), 2 * (1 - k) * (540 - ax) + 2 * k * (bx - 540));
      plane(px, py, ang, 0.9, C.acc);
      // the method that disappears abroad
      const v = seg(t, Q.van - 0.1, Q.van + 0.6);
      ctx.save(); ctx.globalAlpha *= 1 - v * 0.7;
      rr(320, 990, 440, 76, 18); ctx.fillStyle = v > 0.3 ? C.redDim : C.s3; ctx.fill();
      icon3("card", 366, 1028, 0.34, v > 0.3 ? C.red : C.t1); txt("your usual method", 408, 1038, F.ui(600, 27), C.t1);
      ctx.restore();
      if (v > 0.3) txt("gone", 740, 1038, F.mono(500, 24), C.red, "right", clamp((v - 0.3) * 3));
      const c = pop(t, Q.check, 0.4);
      if (c > 0) { ctx.save(); ctx.globalAlpha *= clamp(c); icon("check", 250, 1150, 0.7, C.ok); txt("check that country's rules first", 290, 1162, F.ui(600, 34), C.t1); ctx.restore(); }
      ctx.restore();
    },
    // 11: end card — takeaway + follow line (on screen only)
    11(t, S) {
      threePhones(t, 220, 0.35, { live: true });
      const p = pop(t, S.t0 + 0.05, 0.5);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 560, 900, 680, 36, 1, 1, C.acc);
      label("takeaway", 540, 640, C.acc, 1, "center");
      ["One checkout", "never fits", "every market."].forEach((s, i) => glowText(s, 540, 740 + i * 84, F.num(72), i === 2 ? C.acc : C.t1, i === 2 ? C.accGlow : "rgba(255,255,255,0.2)", seg(t, S.t0 + 0.1 + i * 0.25, S.t0 + 0.4 + i * 0.25)));
      ["rules", "routing", "failover", "reconcile"].forEach((s, i) => {
        const on = Math.floor(t * 2) % 4 === i;
        chip(s, 150 + i * 205, 1030, on ? C.onAcc : C.t2, on ? C.acc : C.s3, 1, "left", 22);
      });
      txt("Follow for one of these every day", 540, 1160, F.ui(600, 34), C.t1, "center", seg(t, S.t0 + 0.6, S.t0 + 1.0));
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
    if (off > 0) { ctx.fillStyle = `rgba(9,11,34,${off})`; ctx.fillRect(0, 0, W, H); }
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
