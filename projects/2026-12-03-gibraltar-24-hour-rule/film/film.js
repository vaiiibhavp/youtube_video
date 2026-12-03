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
  const KICKER = "SAFER GAMBLING";            // pill top-right
  const WIN_TITLE = "SAFER-GAMBLING-CODE.HTML"; // browser-window title
  const HEAD = [
    ["Raise your limit?", "Wait 24 hours."], ["Gibraltar's first", "safer gambling code."], ["Step 1:", "limits at signup."],
    ["Down: prompt.", "Up: 24 hours."], ["Breaks", "get rules too."], ["Clean money", "≠ safe play."],
    ["VIP status:", "never automatic."], ["Tool fails?", "Tell the regulator."], ["For platform teams:", "product work."],
    ["Fast to slow down.", "Slow to speed up."], ["Playing there?", "Set a limit."], ["Lower it now.", "Raise it tomorrow."]
  ];
  const PILLS = [
    [["GIBRALTAR CODE §6.1.8", "dot"], ["Amounts: example", "plain"]], [["PUBLISHED 2 DEC 2026", "dot"], ["Remote B2C", "dark"]],
    [["§6.1.3", "dot"], ["§6.1.7", "dot"]], [["Lower", "green"], ["Raise / remove", "dark"]],
    [["Time-out 24h–6wk", "dot"], ["Exclusion 6mo+", "dark"]], [["§5.1.5", "dot"], ["AML ≠ harm check", "plain"]],
    [["§7.4–7.5", "dot"], ["Audit trail", "plain"]], [["§6.1.9", "dot"], ["Cause + fix", "plain"]],
    [["Illustrative", "plain"]], [["Verdict", "dot"]], [["For players · 18+", "green"]],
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
  Q.want = wt(0, "Want", 0); Q.higher = wt(0, "higher", 0.1); Q.gib0 = wt(0, "Gibraltar", 0.4); Q.now = wt(0, "now", 0.7); Q.h24 = wt(0, "24", 0.85);
  Q.rule = wt(1, "rule", 0.1); Q.first = wt(1, "first", 0.3); Q.code = wt(1, "code,", 0.5); Q.pub = wt(1, "published", 0.55); Q.dec = wt(1, "December", 0.65); Q.eff = wt(1, "effect", 0.85);
  Q.sign = wt(2, "signup", 0.15); Q.off = wt(2, "offered", 0.35); Q.dlim = wt(2, "deposit", 0.45); Q.firstd = wt(2, "first", 0.6); Q.def = wt(2, "default", 0.85); Q.unl = wt(2, "unlimited", 0.95);
  Q.move = wt(3, "move", 0.1); Q.lower = wt(3, "Lower", 0.35); Q.prompt = wt(3, "promptly", 0.5); Q.raise = wt(3, "Raise", 0.65); Q.clock = wt(3, "clock", 0.9);
  Q.breaks = wt(4, "Breaks", 0); Q.to = wt(4, "Time-outs", 0.3); Q.day = wt(4, "day", 0.4); Q.wk = wt(4, "weeks,", 0.55); Q.se = wt(4, "self-exclusion", 0.7); Q.mo = wt(4, "months", 0.9);
  Q.turn = wt(5, "turn", 0.05); Q.aml = wt(5, "money-laundering", 0.25); Q.safe = wt(5, "safe", 0.45); Q.rich = wt(5, "Rich", 0.55); Q.clean = wt(5, "clean", 0.7); Q.harm = wt(5, "harm", 0.95);
  Q.vip = wt(6, "VIP", 0.1); Q.auto = wt(6, "automatic", 0.3); Q.lead = wt(6, "lead", 0.55); Q.appr = wt(6, "approve", 0.7); Q.audit = wt(6, "audit", 0.9);
  Q.tool = wt(7, "tool", 0.15); Q.fails = wt(7, "fails,", 0.25); Q.past = wt(7, "past", 0.5); Q.must = wt(7, "must", 0.8); Q.reg = wt(7, "regulator", 0.95);
  Q.plat = wt(8, "platform", 0.1); Q.prod = wt(8, "product", 0.35); Q.defs = wt(8, "defaults", 0.55); Q.tim = wt(8, "timers", 0.7); Q.apps = wt(8, "approvals", 0.82); Q.alerts = wt(8, "alerts", 0.95);
  Q.so = lines[9].t0; Q.wait9 = wt(9, "wait", 0.3); Q.fast = wt(9, "fast", 0.6); Q.slow = wt(9, "slow", 0.85);
  Q.play = lines[10].t0; Q.set = wt(10, "Set", 0.5); Q.lowq = wt(10, "Lowering", 0.8);
  Q.last = lines[11].t0; Q.raise11 = wt(11, "Raise", 0.5); Q.tom = wt(11, "tomorrow", 0.9); Q.end = lines[11].t1;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 5 && k !== 9 && k !== 10 && k !== 11) ev(sceneStart(k), "whoosh"); });
  ev(Q.want, "pop"); ev(Q.higher, "rise", { dur: 0.5 }); ev(Q.gib0, "tick"); ev(Q.now, "lock"); ev(Q.h24, "hit"); ev(Q.h24 + 0.3, "grains", { dur: 0.8 });
  ev(Q.first, "pop"); ev(Q.code, "drawer"); ev(Q.dec, "stamp"); ev(Q.eff, "snap");
  ev(Q.sign, "pop"); ev(Q.off, "tick"); ev(Q.dlim, "drawer"); ev(Q.def, "alert"); ev(Q.unl, "stamp");
  ev(Q.move, "tick"); ev(Q.lower, "drain"); ev(Q.prompt, "chime"); ev(Q.raise, "rise", { dur: 0.5 }); ev(Q.clock, "lock");
  ev(Q.to, "pop"); ev(Q.day, "tick"); ev(Q.wk, "tick"); ev(Q.se, "drawer"); ev(Q.mo, "stamp");
  ev(lines[5].t0 - 0.5, "freeze", { dur: 0.7 }); ev(Q.turn, "hit"); ev(Q.aml, "chime"); ev(Q.safe, "alert"); ev(Q.clean, "tick"); ev(Q.harm, "alarm", { dur: 0.8 });
  ev(Q.vip, "pop"); ev(Q.auto, "stamp"); ev(Q.lead, "drawer"); ev(Q.appr, "lock"); ev(Q.audit, "tick");
  ev(Q.tool, "tick"); ev(Q.fails, "alert"); ev(Q.past, "alarm", { dur: 1.0 }); ev(Q.reg, "snap");
  ev(Q.prod, "pop"); ev(Q.defs, "tick"); ev(Q.tim, "tick"); ev(Q.apps, "tick"); ev(Q.alerts, "chime");
  ev(lines[9].t0 - 0.5, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.slow, "lock");
  ev(Q.play, "whoosh"); ev(Q.set, "pop"); ev(Q.lowq, "drain");
  ev(Q.last, "whoosh"); ev(Q.tom, "chord");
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
  // clock ring: a 24-hour countdown that ticks in real seconds from `at`
  function hms(sec) { sec = Math.max(0, Math.floor(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = sec % 60; return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":"); }
  function clock(t, cx, cy, r, at, a = 1, o = {}) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.lineWidth = o.lw || 30; ctx.lineCap = "round"; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.strokeStyle = C.s4; ctx.stroke();
    const fill = expOut(seg(t, at, at + 0.9)), el = Math.max(0, t - at - 0.9);
    const a0 = -Math.PI / 2, frac = fill * (1 - el / 86400);
    ctx.beginPath(); ctx.arc(cx, cy, r, a0, a0 + Math.PI * 2 * frac); ctx.strokeStyle = o.color || C.acc; ctx.shadowColor = C.accGlow; ctx.shadowBlur = 16 + 8 * Math.sin(t * 3); ctx.stroke(); ctx.shadowBlur = 0; ctx.shadowColor = "transparent";
    // sweeping second hand
    const sa = a0 + (t * Math.PI * 2) / 2.5;
    ctx.lineWidth = 4; ctx.strokeStyle = C.t3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(sa) * (r - 40), cy + Math.sin(sa) * (r - 40)); ctx.stroke();
    dot(cx, cy, 7, C.t2);
    const shown = fill < 1 ? Math.round(24 * fill) + ":00:00" : hms(86400 - el);
    txt(shown, cx, cy + (o.px || 64) * 0.36 + (o.dy || 0), F.num(o.px || 64), C.t1, "center");
    if (o.sub) txt(o.sub, cx, cy + (o.px || 64) * 0.36 + 46 + (o.dy || 0), F.mono(500, 24), o.subColor || C.acc, "center");
    ctx.restore();
  }
  function toggle(x, y, on, a = 1, col = C.ok) {
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x, y, 110, 60, 30); ctx.fillStyle = on > 0.5 ? col : C.s4; ctx.fill();
    dot(lerp(x + 30, x + 80, inOut(on)), y + 30, 23, "#fff");
    ctx.restore();
  }
  function field(x, y, w, lab, val, a = 1, o = {}) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    label(lab, x, y, o.labCol || C.t3);
    rr(x, y + 16, w, 76, 16); ctx.fillStyle = o.fill || C.s3; ctx.fill();
    if (o.stroke) { ctx.lineWidth = 3; ctx.strokeStyle = o.stroke; ctx.stroke(); }
    txt(val, x + 24, y + 66, o.mono ? F.mono(500, 28) : F.ui(600, 30), o.col || C.t1);
    ctx.restore();
  }
  const SRCX = (s, t, at) => SRC(s, 540, 1268, seg(t, at, at + 0.4), "center");

  // ---------- scenes ----------
  const scenes = {
    // 0: hook — ask for a higher limit, the clock starts: 24 hours
    0(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(0, (1 - p) * 30);
      panel(90, 260, 900, 380, 32, 1);
      label("my account · deposit limit", 130, 320, C.t3);
      const k = inOut(seg(t, Q.higher, Q.higher + 0.9)), v = Math.round(lerp(100, 500, k) / 10) * 10;
      txt("€" + v, 130, 420, F.num(84), k > 0 ? C.acc : C.t1);
      txt("/ day · example", 420, 418, F.mono(500, 26), C.t3);
      rr(130, 470, 820, 20, 10); ctx.fillStyle = C.s4; ctx.fill();
      rr(130, 470, 820 * (0.18 + 0.62 * k), 20, 10); ctx.fillStyle = C.acc; ctx.fill();
      dot(130 + 820 * (0.18 + 0.62 * k), 480, 22, "#fff"); ctx.lineWidth = 4; ctx.strokeStyle = C.acc; ctx.beginPath(); ctx.arc(130 + 820 * (0.18 + 0.62 * k), 480, 22, 0, 7); ctx.stroke();
      const bp = pop(t, Q.gib0, 0.35);
      if (bp > 0) { const pending = t > Q.now; chip(pending ? "REQUEST SENT · PENDING" : "REQUEST INCREASE", 130, 580, pending ? "#1a0c02" : "#fff", pending ? C.accDim : C.ink, clamp(bp), "left", 24); if (pending) icon("lock", 900, 575, 0.8, C.acc); }
      ctx.restore();
      const cp = pop(t, Q.h24 - 0.2, 0.45);
      if (cp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(cp);
        panel(90, 690, 900, 520, 32, 1, 1, C.acc);
        label("increase takes effect after", 540, 750, C.acc, 1, "center");
        ctx.restore();
        clock(t, 540, 975, 170, Q.h24 - 0.1, cp, { px: 62, sub: "hours left", dy: -10 });
      }
      SRCX("GIBRALTAR GAMBLING COMMISSIONER · CODE §6.1.8", t, Q.h24);
    },
    // 1: the code — first safer gambling code under the 2025 Act, published 2 Dec, in effect on publication
    1(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(0, (1 - p) * 40);
      panel(170, 260, 740, 760, 24, 1);
      ctx.fillStyle = C.acc; ctx.fillRect(170, 260, 740, 12);
      label("gibraltar gambling commissioner", 540, 340, C.t3, 1, "center");
      txt("Code of Practice", 540, 420, F.head(56), C.t1, "center");
      txt("Safer Gambling", 540, 490, F.head(56), C.acc, "center");
      txt("Remote B2C Gambling Operators", 540, 550, F.ui(500, 30), C.t2, "center");
      for (let i = 0; i < 6; i++) { const w = 560 - (i % 3) * 90, q = seg(t, S.t0 + 0.3 + i * 0.12, S.t0 + 0.6 + i * 0.12); rr(260, 610 + i * 44, w * q, 14, 7); ctx.fillStyle = C.s4; ctx.fill(); }
      txt("v.1.0.2026", 540, 920, F.mono(500, 26), C.t3, "center");
      ctx.restore();
      const fp = pop(t, Q.first, 0.35);
      if (fp > 0) chip("FIRST UNDER THE GAMBLING ACT 2025", 540, 980, "#fff", C.ink, clamp(fp), "center", 24);
      stamp("PUBLISHED 02.12.2026", 640, 760, C.acc, seg(t, Q.dec - 0.1, Q.dec + 0.25), -0.12, 40);
      const ep = pop(t, Q.eff - 0.4, 0.35);
      if (ep > 0) {
        ctx.save(); ctx.globalAlpha = clamp(ep);
        panel(170, 1060, 740, 140, 28, 2, 1, t > Q.eff ? C.ok : null);
        txt("In effect", 220, 1145, F.ui(700, 40), C.t1);
        txt(t > Q.eff ? "on publication" : "…", 420, 1145, F.mono(500, 26), t > Q.eff ? C.ok : C.t3);
        ctx.restore();
        toggle(760, 1100, seg(t, Q.eff, Q.eff + 0.3), ep);
      }
      SRCX("CODE §1.3 · §1.9 · IGB · NEXT.IO · IGAMING TODAY", t, Q.dec);
    },
    // 2: signup — deposit limit offered by the first deposit; "no limit" not the default
    2(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(150, 260, 780, 940, 40, 1);
      rr(500, 282, 80, 10, 5); ctx.fillStyle = C.s4; ctx.fill();
      txt("Create account", 200, 370, F.head(46), C.t1);
      label("illustrative signup", 880, 368, C.t3, 1, "right");
      field(200, 420, 680, "email", "player@example.com", seg(t, Q.sign, Q.sign + 0.3), { mono: true });
      const dp = seg(t, Q.dlim - 0.3, Q.dlim + 0.1);
      field(200, 560, 680, "deposit limit", t < Q.unl ? "No limit ▾" : "Choose a limit ▾", dp, { stroke: t > Q.def && t < Q.unl + 0.2 ? C.red : C.acc, col: t < Q.unl ? (t > Q.def ? C.red : C.t1) : C.acc });
      // dropdown options
      const op = seg(t, Q.dlim + 0.1, Q.dlim + 0.4);
      if (op > 0) {
        const opts = [["No limit", "allowed · not the default"], ["€50 / day", "example"], ["€200 / week", "example"], ["€500 / month", "example"]];
        opts.forEach(([a, b], i) => {
          const y = 690 + i * 92, sel = i === 0 && t < Q.unl, hl = i > 0 && t > Q.unl && Math.floor((t - Q.unl) * 1.5) % 3 === i - 1;
          ctx.save(); ctx.globalAlpha *= op;
          rr(200, y, 680, 80, 14); ctx.fillStyle = sel ? (t > Q.def ? C.redDim : C.accDim) : hl ? C.accDim : C.s2; ctx.fill();
          ctx.lineWidth = 2; ctx.strokeStyle = C.border; ctx.stroke();
          txt(a, 230, y + 52, F.ui(600, 30), C.t1);
          txt(i === 0 ? (t > Q.unl + 0.6 ? b : "") : b, 850, y + 50, F.mono(500, 24), i === 0 ? (t > Q.unl ? C.t2 : C.red) : C.t3, "right");
          ctx.restore();
        });
        if (t > Q.def && t < Q.unl + 0.6) stamp("NOT AS DEFAULT", 640, 731, C.red, seg(t, Q.unl - 0.15, Q.unl + 0.15), -0.08, 30);
      }
      // register -> first deposit track
      const tp = pop(t, Q.firstd - 0.2, 0.35);
      if (tp > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(tp);
        const x0 = 230, x1 = 850, y = 1095;
        ctx.strokeStyle = C.line; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
        dot(x0, y, 12, C.acc); dot(x1, y, 12, C.acc);
        txt("Register", x0, y + 52, F.ui(600, 26), C.t1, "center"); txt("First deposit", x1 - 20, y + 52, F.ui(600, 26), C.t1, "center");
        const m = ((t - Q.firstd) * 0.5) % 1; dot(lerp(x0, x1, m), y, 9, C.ok);
        txt("limit offered by here", x1, y - 26, F.mono(500, 24), C.acc, "right");
        ctx.restore();
      }
      ctx.restore();
      SRCX("CODE §6.1.3 · §6.1.7 · IGB", t, Q.dlim);
    },
    // 3: two lanes — lower: prompt; raise/remove: 24 hours
    3(t, S) {
      const lp = pop(t, S.t0 + 0.1, 0.4);
      if (lp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(lp);
        panel(90, 260, 900, 420, 30, 1, 1, t > Q.prompt ? C.ok : null);
        label("lower a limit", 130, 320, C.ok);
        const k = expOut(seg(t, Q.lower, Q.lower + 0.5));
        txt("€" + Math.round(lerp(500, 100, k)), 130, 430, F.num(80), C.t1);
        txt("/ day · example", 400, 428, F.mono(500, 24), C.t3);
        rr(130, 470, 820, 26, 13); ctx.fillStyle = C.s4; ctx.fill();
        rr(130, 470, 820 * lerp(0.8, 0.16, k), 26, 13); ctx.fillStyle = C.ok; ctx.fill();
        if (t > Q.prompt) { icon("check", 160, 590, 0.9, C.ok); txt("applies promptly", 205, 602, F.ui(700, 40), C.t1); }
        ctx.restore();
      }
      const rp = pop(t, Q.raise - 0.2, 0.4);
      if (rp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(rp);
        panel(90, 720, 900, 480, 30, 1, 1, C.acc);
        label("raise or remove a limit", 130, 780, C.acc);
        txt("€100 → €500", 130, 880, F.num(60), C.t1);
        txt("example", 130, 930, F.mono(500, 24), C.t3);
        chip("PENDING", 130, 1010, "#1a0c02", C.accDim, 1, "left", 26);
        txt("waits a full 24 hours", 130, 1110, F.ui(600, 32), C.t2);
        ctx.restore();
        clock(t, 790, 960, 150, Q.clock - 0.2, rp, { px: 44, lw: 24 });
      }
      SRCX("CODE §6.1.6–6.1.8 · IGB · IGAMING TODAY", t, Q.prompt);
    },
    // 4: breaks — time-out 24h to 6 weeks; self-exclusion 6 months+; automated requests immediate
    4(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 620, 32, 1);
      label("access controls · length", 130, 320, C.t3);
      const x0 = 130, x1 = 950, y = 470;
      // positions (not to scale): 24h, 6wk, 6mo, open-ended
      const P = { d: x0 + 20, w6: x0 + 360, m6: x0 + 520 };
      ctx.strokeStyle = C.s4; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
      const tk = expOut(seg(t, Q.day, Q.wk + 0.3));
      if (tk > 0) { rr(P.d, y - 34, (P.w6 - P.d) * tk, 68, 18); ctx.fillStyle = C.acc; ctx.fill(); txt("TIME-OUT", P.d + 20, y + 10, F.mono(500, 26), "#fff", "left", clamp(tk * 3)); }
      const sk = expOut(seg(t, Q.se, Q.mo + 0.4));
      if (sk > 0) { rr(P.m6, y - 34, (x1 - P.m6) * sk, 68, 18); ctx.fillStyle = C.ink; ctx.fill(); txt("SELF-EXCLUSION", P.m6 + 20, y + 10, F.mono(500, 26), "#fff", "left", clamp(sk * 3)); arrow(x1 - 30, y, x1 + 10, y, sk, "#fff", 5); }
      [["24 h", P.d, Q.day], ["6 weeks", P.w6, Q.wk], ["6 months", P.m6, Q.mo], ["or more", x1 - 70, Q.mo + 0.3]].forEach(([s, x, at]) => {
        const q = pop(t, at, 0.3); if (q <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(q); ctx.fillStyle = C.t2; ctx.fillRect(x - 1, y + 40, 3, 26); txt(s, x, y + 104, F.mono(500, 26), C.t1, "center"); ctx.restore();
      });
      [["Time-out", "24 hours up to 6 weeks", C.acc, Q.wk], ["Self-exclusion", "6 months or more", C.ink, Q.mo]].forEach(([a, b, col, at], i) => { const q = pop(t, at + 0.2, 0.35); if (q <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(q); rr(130, 630 + i * 90, 20, 20, 5); ctx.fillStyle = col; ctx.fill(); txt(a, 170, 650 + i * 90, F.ui(700, 32), C.t1); txt(b, 950, 650 + i * 90, F.mono(500, 26), C.t2, "right"); ctx.restore(); });
      label("bar not to scale", 130, 840, C.t3);
      // live cursor scanning the time-out range
      if (tk >= 1) { const m = (Math.sin(t * 1.6) + 1) / 2; dot(lerp(P.d + 20, P.w6 - 20, m), y - 52, 10, C.acc, C.accGlow); }
      ctx.restore();
      const ap = pop(t, Q.mo + 0.3, 0.4);
      if (ap > 0) {
        ctx.save(); ctx.globalAlpha = clamp(ap);
        panel(90, 930, 900, 250, 30, 2, 1, C.ok);
        txt("Asked through an automated tool?", 130, 1010, F.ui(600, 32), C.t1);
        txt("Takes effect immediately.", 130, 1080, F.head(48), C.ok);
        toggle(850, 990, seg(t, Q.mo + 0.6, Q.mo + 0.9), 1);
        ctx.restore();
      }
      SRCX("CODE §6.3.1–6.3.2 · IGB · IGAMING TODAY", t, Q.wk);
    },
    // 5: the turn — AML check and harm check are different gates
    5(t, S) {
      const gates = [
        { x: 90, title: "Money-laundering check", q: "Is the money clean?", ans: "✓ PASS", col: C.ok, at: Q.aml },
        { x: 550, title: "Safer gambling check", q: "Is the play harmful?", ans: "? CHECK", col: C.acc, at: Q.safe }
      ];
      gates.forEach((g, i) => {
        const p = pop(t, i ? g.at - 0.3 : S.t0 + 0.1, 0.4); if (p <= 0) return;
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(g.x, 270, 440, 420, 30, 1, 1, t > g.at ? g.col : null);
        label(i ? "check 2" : "check 1", g.x + 40, 330, C.t3);
        txt(g.title.split(" ")[0], g.x + 40, 400, F.ui(700, 34), C.t1);
        txt(g.title.split(" ").slice(1).join(" "), g.x + 40, 445, F.ui(700, 34), C.t1);
        txt(g.q, g.x + 40, 520, F.ui(500, 28), C.t2);
        if (t > g.at) chip(g.ans, g.x + 40, 610, "#fff", g.col, clamp(seg(t, g.at, g.at + 0.3)), "left", 28);
        ctx.restore();
      });
      // player walking through
      const pk = pop(t, Q.rich - 0.2, 0.4);
      if (pk > 0) {
        ctx.save(); ctx.globalAlpha = clamp(pk);
        panel(90, 740, 900, 440, 30, 2);
        icon("user", 200, 870, 1.1, C.t1);
        txt("High-value player", 300, 840, F.ui(700, 36), C.t1);
        txt("own funds · example", 300, 885, F.mono(500, 24), C.t3);
        const sigs = [["long sessions", Q.clean], ["late nights", Q.clean + 0.4], ["frequent deposits", Q.harm - 0.2]];
        sigs.forEach(([s, at], i) => chip(s, 130 + i * 280 - (i === 2 ? 10 : 0), 990, C.t1, C.accDim, clamp(pop(t, at, 0.3)), "left", 22));
        label("example warning signs listed in the code", 130, 1065, C.t3, clamp(pop(t, Q.clean, 0.3)));
        if (t > Q.harm) { const r = (t * 0.9) % 1; ctx.save(); rr(90 - r * 14, 740 - r * 14, 900 + r * 28, 440 + r * 28, 30); ctx.lineWidth = 4; ctx.strokeStyle = `rgba(255,106,19,${0.7 * (1 - r)})`; ctx.stroke(); ctx.restore(); txt("still at risk of harm", 130, 1140, F.ui(700, 34), C.acc); }
        ctx.restore();
      }
      SRCX("CODE §5.1.5 · IGB", t, Q.safe);
    },
    // 6: VIP — never automatic; profiled, audit trail, approved by the head of safer gambling
    6(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 280, 30, 1);
      label("player #4821 · example", 130, 320, C.t3);
      txt("VIP status", 130, 410, F.ui(700, 44), C.t1);
      txt("auto-assign", 130, 480, F.mono(500, 26), C.t2);
      toggle(390, 446, t > Q.auto ? 0 : 1, 1, C.acc);
      ctx.restore();
      stamp("NOT AUTOMATIC", 760, 420, C.red, seg(t, Q.auto - 0.1, Q.auto + 0.2), -0.08, 36);
      const steps = [["Profile the player", "user", Q.auto + 0.3], ["Senior sign-off", "pen", Q.lead], ["Audit trail", "doc", Q.audit]];
      steps.forEach(([s, ic, at], i) => {
        const q = pop(t, at, 0.4); if (q <= 0) return;
        const y = 600 + i * 190;
        ctx.save(); ctx.globalAlpha = clamp(q);
        panel(90, y, 900, 160, 26, 2, 1, t > at + 0.4 ? C.ok : null);
        if (ic === "doc") icon2("doc", 170, y + 80, 0.6, C.t1); else icon(ic, 170, y + 80, ic === "pen" ? 0.6 : 0.8, C.t1);
        txt(s, 250, y + 92, F.ui(700, 38), C.t1);
        if (i === 2) { for (let r = 0; r < 3; r++) { const lk = seg(t, at + 0.2 + r * 0.3, at + 0.5 + r * 0.3); txt(["10:02 profiled", "10:14 reviewed", "10:31 approved"][r], 610, y + 50 + r * 38, F.mono(500, 24), C.t2, "left", lk); } }
        if (i === 1 && t > Q.appr) stamp("APPROVED", 790, y + 80, C.ok, seg(t, Q.appr, Q.appr + 0.3), -0.06, 30);
        if (t > at + 0.4) icon("check", 940, y + 80, 0.6, C.ok);
        ctx.restore();
        if (i) arrow(540, y - 30, 540, y - 2, clamp(q), C.line, 3);
      });
      SRCX("CODE §7.4–7.5 · IGB · NEXT.IO", t, Q.auto);
    },
    // 7: tool failure — play goes past the limit; operator must notify the Commissioner
    7(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 470, 30, 1, 1, t > Q.past ? C.red : null);
      label("today's deposits vs limit · example", 130, 320, C.t3);
      const lim = 0.62, k = t < Q.fails ? lerp(0.1, 0.55, seg(t, S.t0, Q.fails)) : lerp(0.55, 0.92, seg(t, Q.fails, Q.past + 0.8));
      const over = k > lim;
      rr(130, 420, 820, 90, 20); ctx.fillStyle = C.s4; ctx.fill();
      rr(130, 420, 820 * Math.min(k, lim), 90, 20); ctx.fillStyle = C.acc; ctx.fill();
      if (over) { rr(130 + 820 * lim, 420, 820 * (k - lim), 90, 20); ctx.fillStyle = C.red; ctx.fill(); }
      const lx = 130 + 820 * lim, flick = t > Q.fails && Math.floor(t * 8) % 2;
      ctx.fillStyle = flick ? "rgba(20,22,30,0.25)" : C.ink; ctx.fillRect(lx - 3, 395, 6, 140);
      txt("limit €100", lx, 380, F.mono(500, 24), C.t1, "center");
      txt("€" + Math.round(k / lim * 100), 130, 620, F.num(72), over ? C.red : C.t1);
      if (t > Q.fails) chip("LIMIT TOOL ERROR", 560, 600, "#fff", C.red, clamp(seg(t, Q.fails, Q.fails + 0.3)), "left", 26);
      ctx.restore();
      const mp = pop(t, Q.must - 0.3, 0.4);
      if (mp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(mp);
        panel(90, 780, 900, 400, 30, 1, 1, C.acc);
        icon2("mail", 200, 880, 0.75, C.acc);
        txt("To: Gambling Commissioner", 290, 870, F.ui(700, 34), C.t1);
        txt("required report", 290, 912, F.mono(500, 24), C.t3);
        ["what happened", "its cause", "the fix"].forEach((s, i) => { const q = seg(t, Q.reg + i * 0.25, Q.reg + 0.3 + i * 0.25); if (q <= 0) return; icon("check", 160 + i * 280, 1080, 0.55, C.ok, q); txt(s, 190 + i * 280, 1090, F.ui(600, 28), C.t1, "left", q); });
        ctx.restore();
        if (t > Q.reg) { const m = ((t - Q.reg) * 0.6) % 1; ctx.save(); ctx.globalAlpha = 1 - m; icon2("mail", lerp(200, 980, m), lerp(880, 800, m), 0.3, C.acc); ctx.restore(); }
      }
      SRCX("CODE §6.1.9 · IGB", t, Q.fails);
    },
    // 8: for platform teams — defaults, timers, approvals, alerts (illustrative config)
    8(t, S) {
      const T = [["Defaults", "gear", "limit.default != none", Q.defs], ["Timers", "lock", "raise.delay = 24h", Q.tim], ["Approvals", "pen", "vip.needs = head_sg", Q.apps], ["Alerts", "mail", "limit_breach → notify", Q.alerts]];
      T.forEach(([n, ic, code, at], i) => {
        const p = pop(t, S.t0 + 0.1 + i * 0.1, 0.35); if (p <= 0) return;
        const x = 90 + (i % 2) * 460, y = 270 + Math.floor(i / 2) * 420, on = t > at;
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(x, y, 440, 390, 28, on ? 1 : 2, 1, on ? C.acc : null);
        if (ic === "gear" || ic === "mail") icon2(ic, x + 90, y + 100, 0.7, on ? C.acc : C.t1); else icon(ic, x + 90, y + 100, ic === "pen" ? 0.65 : 1.1, on ? C.acc : C.t1);
        txt(n, x + 40, y + 230, F.head(48), C.t1);
        rr(x + 30, y + 270, 380, 80, 14); ctx.fillStyle = C.ink; ctx.fill();
        const shown = code.slice(0, Math.floor(code.length * seg(t, at - 0.2, at + 0.4)));
        txt(shown + (on && Math.floor(t * 2) % 2 ? "▌" : ""), x + 50, y + 320, F.mono(500, 24), "#F3F0EA");
        ctx.restore();
      });
      label("illustrative config · not text from the code", 540, 1150, C.t3, pop(t, S.t0 + 0.4, 0.3), "center");
    },
    // 9: verdict (live) — fast to slow down, slow to speed up
    9(t, S) {
      const p = pop(t, S.t0 + 0.1, 0.45);
      if (p <= 0) return;
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 940, 34, 1, 1, C.acc);
      label("verdict", 540, 330, C.acc, 1, "center");
      // left: slow down — instant
      const a = seg(t, Q.fast - 0.2, Q.fast + 0.3);
      ctx.save(); ctx.globalAlpha *= a;
      txt("Slow down", 300, 430, F.head(50), C.t1, "center");
      const m = (t * 1.2) % 1;
      rr(150, 480, 300, 40, 20); ctx.fillStyle = C.s4; ctx.fill(); rr(150, 480, 300 * (1 - expOut(m)), 40, 20); ctx.fillStyle = C.ok; ctx.fill();
      txt("prompt", 300, 590, F.mono(500, 30), C.ok, "center");
      ctx.restore();
      // right: speed up — 24 hours
      const b = seg(t, Q.slow - 0.2, Q.slow + 0.3);
      txt("Speed up", 780, 430, F.head(50), C.t1, "center", b);
      clock(t, 780, 590, 100, S.t0, b, { px: 30, lw: 18 });
      ctx.fillStyle = C.border; ctx.fillRect(540, 380, 2, 300);
      // the 24-hour headline
      const c = seg(t, S.t0 + 0.3, S.t0 + 0.8);
      txt("The 24-hour wait", 540, 820, F.num(72), C.t1, "center", c);
      txt("is the point.", 540, 910, F.num(72), C.acc, "center", c);
      const d = pop(t, Q.slow, 0.4);
      if (d > 0) chip("easy to step back · harder to rush", 540, 1060 + Math.sin(t * 2) * 3, "#1a0c02", C.acc, clamp(d), "center", 26);
      ctx.restore();
    },
    // 10: action for players — set a limit at signup; lowering is quick
    10(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 940, 34, 1, 1, C.ok);
      label("for players · 18+", 540, 330, C.ok, 1, "center");
      panel(270, 380, 540, 520, 40, 2);
      rr(500, 400, 80, 10, 5); ctx.fillStyle = C.s4; ctx.fill();
      txt("Sign up", 320, 480, F.head(40), C.t1);
      const sk = seg(t, Q.set - 0.2, Q.set + 0.3);
      field(320, 530, 440, "deposit limit", sk > 0.5 ? "€50 / week" : "Choose ▾", 1, { stroke: sk > 0.5 ? C.ok : C.acc, col: sk > 0.5 ? C.ok : C.t1 });
      txt("example amount", 320, 680, F.mono(500, 24), C.t3);
      const pulse = 0.5 + 0.5 * Math.sin(t * 4);
      rr(320, 740, 440, 90, 20); ctx.fillStyle = sk > 0.5 ? C.ok : C.s4; ctx.fill();
      txt("Save limit", 540, 798, F.ui(700, 32), sk > 0.5 ? "#fff" : C.t3, "center");
      if (sk > 0.5) { ctx.save(); rr(320 - pulse * 8, 740 - pulse * 8, 440 + pulse * 16, 90 + pulse * 16, 24); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(35,162,109,${0.5 * (1 - pulse)})`; ctx.stroke(); ctx.restore(); }
      const q = pop(t, Q.lowq, 0.4);
      if (q > 0) { ctx.save(); ctx.globalAlpha *= clamp(q); icon("check", 200, 1010, 0.8, C.ok); txt("Lowering it later is quick.", 250, 1024, F.ui(700, 40), C.t1); txt("Raising it takes 24 hours.", 250, 1090, F.ui(500, 32), C.t2); ctx.restore(); }
      ctx.restore();
    },
    // 11: end card — takeaway + follow line (on screen only)
    11(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.5);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 940, 36, 1, 1, C.acc);
      label("takeaway", 540, 330, C.acc, 1, "center");
      clock(t, 540, 520, 120, S.t0 - 3, 1, { px: 36, lw: 20 });
      [["Lower it now.", C.t1], ["Raise it tomorrow.", C.acc]].forEach(([s, col], i) => txt(s, 540, 780 + i * 90, F.num(70), col, "center", seg(t, S.t0 + 0.1 + i * 0.3, S.t0 + 0.4 + i * 0.3)));
      ["limits", "time-outs", "VIP sign-off", "alerts"].forEach((s, i) => {
        const on = Math.floor(t * 2) % 4 === i;
        chip(s, [130, 300, 510, 760][i], 990, on ? "#1a0c02" : C.t2, on ? C.acc : C.s3, 1, "left", 22);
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
