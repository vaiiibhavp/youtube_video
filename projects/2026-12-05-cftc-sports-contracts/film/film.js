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
  const KICKER = "PREDICTION MARKETS";        // pill top-right
  const WIN_TITLE = "EVENT-CONTRACTS.HTML";   // browser-window title
  const HEAD = [
    ["5 kinds of sports bet.", "Likely no."], ["4 Dec 2026:", "a final rule."], ["Congress flagged", "five activities."],
    ["Sports count", "as gaming."], ["Most sports bets?", "Unlikely blocked."], ["The likely-no", "list."],
    ["Why?", "Harm. Rigging. Minors."], ["Kalshi: “game changer”.", "California: lawsuit."], ["Casino group objects.", "Clock: 60 days."],
    ["Five bets: likely no.", "The rest: in court."], ["Using a prediction app?", "Read the settlement."],
    ["Five kinds of bet.", "One likely no."]
  ];
  const PILLS = [
    [["CFTC FINAL RULE", "dot"], ["Sports contracts", "dark"]], [["4 DEC 2026", "dot"], ["Prices: example", "plain"]],
    [["Commodity Exchange Act", "dot"], ["Enumerated activities", "plain"]], [["Public-interest test", "dot"], ["Case by case", "dark"]],
    [["Not a safe harbour", "dot"], ["Surveillance", "green"]], [["Likely contrary", "dot"], ["Public interest", "plain"]],
    [["Rule text", "dot"], ["Integrity", "dark"]], [["2 DEC 2026", "dot"], ["States vs CFTC", "dark"]],
    [["Federal Register", "dot"], ["Not yet in force", "plain"]], [["Verdict", "dot"]], [["For players · 18+", "green"]],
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
  Q.five = wt(0, "Five", 0.02); Q.likely = wt(0, "likely", 0.45); Q.list = wt(0, "list", 0.55); Q.inj = wt(0, "injury", 0.9);
  Q.dec = wt(1, "December", 0.1); Q.appr = wt(1, "approved", 0.35); Q.ev = wt(1, "event", 0.55); Q.yes = wt(1, "yes-or-no", 0.7); Q.kal = wt(1, "Kalshi", 0.95);
  Q.cong = wt(2, "Congress", 0.05); Q.act = wt(2, "activities", 0.3); Q.a1 = wt(2, "terrorism", 0.45); Q.a2 = wt(2, "assassination", 0.55); Q.a3 = wt(2, "war", 0.65); Q.a4 = wt(2, "gaming", 0.75); Q.a5 = wt(2, "anything", 0.85);
  Q.counts = wt(3, "counts", 0.1); Q.gam = wt(3, "gaming", 0.3); Q.rev = wt(3, "reviewed", 0.55); Q.blk = wt(3, "blocked", 0.7); Q.pub = wt(3, "public", 0.9);
  Q.most = wt(4, "most", 0.05); Q.fin = wt(4, "Final", 0.2); Q.wins = wt(4, "wins", 0.3); Q.stats = wt(4, "stats", 0.4); Q.unl = wt(4, "unlikely", 0.5); Q.pol = wt(4, "polices", 0.85);
  Q.r1 = wt(5, "injuries", 0.3); Q.r2 = wt(5, "referee", 0.45); Q.r3 = wt(5, "single", 0.6); Q.r4 = wt(5, "fights", 0.8); Q.r5 = wt(5, "youth", 0.9);
  Q.why = wt(6, "Why", 0.02); Q.harm = wt(6, "harm", 0.3); Q.rig = wt(6, "rig", 0.6); Q.min = wt(6, "minors", 0.95);
  Q.law = wt(7, "lawyer", 0.1); Q.gc = wt(7, "game", 0.35); Q.fight = wt(7, "fight", 0.5); Q.cal = wt(7, "California", 0.7); Q.sued = wt(7, "sued", 0.75);
  Q.casino = wt(8, "casino", 0.1); Q.obj = wt(8, "objected", 0.35); Q.eff = wt(8, "effect", 0.6); Q.d60 = wt(8, "60", 0.75); Q.publ = wt(8, "published", 0.95);
  Q.v = lines[9].t0; Q.vno = wt(9, "no", 0.45); Q.court = wt(9, "court", 0.95);
  Q.app = lines[10].t0; Q.read = wt(10, "Read", 0.3); Q.settle = wt(10, "settles", 0.6); Q.state = wt(10, "state's", 0.9);
  Q.last = lines[11].t0; Q.one = wt(11, "One", 0.6); Q.end = lines[11].t1;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 4 && k !== 9 && k !== 10 && k !== 11) ev(sceneStart(k), "whoosh"); });
  [0, 1, 2, 3, 4].forEach((i) => ev(Q.five + 0.15 + i * 0.22, "tick")); ev(Q.likely, "stamp"); ev(Q.inj, "alert");
  ev(Q.dec, "stamp"); ev(Q.appr, "lock"); ev(Q.ev, "pop"); ev(Q.yes, "snap"); ev(Q.kal, "chime");
  ev(Q.cong, "pop"); ev(Q.a1, "snap"); ev(Q.a2, "snap"); ev(Q.a3, "snap"); ev(Q.a4, "hit"); ev(Q.a5, "snap");
  ev(Q.counts, "pop"); ev(Q.gam, "drawer"); ev(Q.rev, "tick"); ev(Q.blk, "stamp"); ev(Q.pub, "chime");
  ev(lines[4].t0 - 0.5, "freeze", { dur: 0.7 }); ev(Q.most, "hit"); ev(Q.fin, "pop"); ev(Q.wins, "pop"); ev(Q.stats, "pop"); ev(Q.unl, "chime"); ev(Q.pol, "lock");
  ev(Q.r1, "stamp"); ev(Q.r2, "stamp"); ev(Q.r3, "stamp"); ev(Q.r4, "stamp"); ev(Q.r5, "stamp");
  ev(Q.why, "tick"); ev(Q.harm, "alert"); ev(Q.rig, "alert"); ev(Q.min, "alert");
  ev(Q.law, "pop"); ev(Q.gc, "rise", { dur: 0.6 }); ev(Q.gc + 0.6, "hit"); ev(Q.cal, "pop"); ev(Q.sued, "stamp");
  ev(Q.casino, "pop"); ev(Q.obj, "alarm", { dur: 0.5 }); ev(Q.eff, "tick"); ev(Q.d60, "drain"); ev(Q.publ, "chime");
  ev(lines[9].t0 - 0.5, "freeze", { dur: 0.7 }); ev(Q.v, "hit"); ev(Q.vno, "lock"); ev(Q.court, "chime");
  ev(Q.app, "whoosh"); ev(Q.settle, "pop"); ev(Q.state, "lock");
  ev(Q.last, "whoosh"); ev(Q.one, "chord");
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
  const RED5 = [["Player injuries", "injury"], ["Referee calls", "whistle"], ["Single moments in a game", "moment"], ["Fights", "fight"], ["Youth sports", "youth"]];
  // small story icons
  function icon4(kind, cx, cy, s, color, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.lineWidth = 5; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (kind === "injury") { ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.moveTo(0, -34); ctx.lineTo(0, 34); ctx.stroke(); }
    if (kind === "whistle") { ctx.beginPath(); ctx.arc(-6, 10, 26, 0, 7); ctx.stroke(); rr(-6, -16, 52, 22, 6); ctx.stroke(); ctx.beginPath(); ctx.arc(-6, 10, 8, 0, 7); ctx.fill(); }
    if (kind === "moment") { ctx.beginPath(); ctx.arc(0, 4, 34, 0, 7); ctx.stroke(); ctx.fillRect(-8, -44, 16, 10); ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(0, -18); ctx.moveTo(0, 4); ctx.lineTo(16, 14); ctx.stroke(); }
    if (kind === "fight") { ctx.beginPath(); ctx.moveTo(-6, -40); ctx.lineTo(-24, 0); ctx.lineTo(4, 0); ctx.lineTo(-12, 40); ctx.lineTo(28, -8); ctx.lineTo(0, -8); ctx.lineTo(14, -40); ctx.closePath(); ctx.stroke(); }
    if (kind === "youth") { ctx.beginPath(); ctx.arc(0, -16, 14, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 30, 26, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 0, 0, 0); }
    if (kind === "ball") { ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.quadraticCurveTo(0, -24, 40, 0); ctx.moveTo(-40, 0); ctx.quadraticCurveTo(0, 24, 40, 0); ctx.moveTo(0, -40); ctx.lineTo(0, 40); ctx.stroke(); }
    if (kind === "gavel") { ctx.save(); ctx.rotate(-0.6); rr(-40, -22, 80, 36, 8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, 66); ctx.stroke(); ctx.restore(); ctx.fillRect(-50, 50, 70, 10); }
    if (kind === "bomb") { ctx.beginPath(); ctx.arc(-4, 8, 32, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(18, -16); ctx.quadraticCurveTo(30, -40, 44, -36); ctx.stroke(); }
    if (kind === "target") { ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill(); }
    if (kind === "flag") { ctx.beginPath(); ctx.moveTo(-30, 44); ctx.lineTo(-30, -44); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-30, -40); ctx.lineTo(34, -26); ctx.lineTo(-30, -6); ctx.closePath(); ctx.stroke(); }
    if (kind === "dice") { rr(-38, -38, 76, 76, 14); ctx.stroke(); [[-16, -16], [16, 16], [0, 0], [16, -16], [-16, 16]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); }); }
    if (kind === "cal") { rr(-44, -36, 88, 80, 10); ctx.stroke(); ctx.fillRect(-44, -36, 88, 18); ctx.fillRect(-24, -48, 6, 18); ctx.fillRect(18, -48, 6, 18); }
    ctx.restore();
  }
  function row(x, y, w, h, s, a, o = {}) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate((1 - clamp(a)) * 40, 0);
    rr(x, y, w, h, 18); ctx.fillStyle = o.fill || C.s1; ctx.fill(); ctx.lineWidth = o.stroke ? 3 : 2; ctx.strokeStyle = o.stroke || C.border; ctx.stroke();
    if (o.ic) icon4(o.ic, x + 56, y + h / 2, 0.62, o.icCol || C.t1);
    txt(s, x + (o.ic ? 110 : 36), y + h / 2 + 12, F.ui(600, o.px || 34), o.col || C.t1);
    ctx.restore();
  }
  // YES/NO ticket (example)
  function ticket(x, y, w, q, yes, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    panel(x, y, w, 300, 26, 1);
    label("event contract · example", x + 36, y + 56, C.t3);
    txt(q, x + 36, y + 120, F.ui(700, 44), C.t1);
    const yw = (w - 92) * yes;
    rr(x + 36, y + 160, yw, 90, 16); ctx.fillStyle = "rgba(35,162,109,0.16)"; ctx.fill();
    rr(x + 56 + yw, y + 160, w - 92 - yw, 90, 16); ctx.fillStyle = C.redDim; ctx.fill();
    txt("YES " + Math.round(yes * 100) + "¢", x + 60, y + 218, F.num(40), C.ok);
    txt("NO " + (100 - Math.round(yes * 100)) + "¢", x + w - 60, y + 218, F.num(40), C.red, "right");
    ctx.restore();
  }

  // ---------- scenes ----------
  const scenes = {
    // 0: hook — five kinds of sports bet on a "likely no" list; injury highlighted
    0(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 930, 32, 1, 1, C.red);
      label("sports event contracts", 140, 330, C.red);
      txt("LIKELY NO", 140, 430, F.num(96), C.t1, "left", clamp(seg(t, Q.likely - 0.3, Q.likely)));
      const n = Math.min(5, Math.floor(seg(t, Q.five, Q.five + 1.2) * 5.99));
      txt(String(n || 0), 880, 430, F.num(110), C.red, "right");
      RED5.forEach(([s, ic], i) => {
        const a = pop(t, Q.five + 0.15 + i * 0.22, 0.3);
        const hl = i === 0 && t > Q.inj - 0.2;
        const pulse = hl ? 0.5 + 0.5 * Math.sin(t * 6) : 0;
        row(140, 480 + i * 124, 800, 104, s, a, { ic, icCol: C.red, stroke: hl ? C.red : null, fill: hl ? `rgba(229,72,77,${0.08 + pulse * 0.08})` : C.s1 });
        if (a > 0.5) icon2("x", 890, 532 + i * 124, 0.7, C.red, clamp(a));
      });
      ctx.restore();
      SRCX("CFTC FINAL RULE · 4 DEC 2026", t, Q.list);
    },
    // 1: what an event contract is; the rule was approved on 4 Dec
    1(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      // calendar + stamp
      panel(90, 260, 900, 330, 30, 1);
      icon4("cal", 200, 410, 1.3, C.t1);
      txt("4 DEC", 300, 400, F.num(88), C.t1, "left", clamp(seg(t, Q.dec - 0.2, Q.dec + 0.2)));
      txt("2026 · US CFTC", 304, 458, F.mono(500, 28), C.t3, "left", clamp(seg(t, Q.dec, Q.dec + 0.3)));
      stamp("FINAL RULE", 780, 420, C.acc, seg(t, Q.appr - 0.1, Q.appr + 0.25), -0.1, 40);
      ctx.restore();
      const tp = pop(t, Q.ev - 0.3, 0.4);
      const yes = 0.62 + 0.05 * Math.sin(t * 1.7);
      ticket(90, 640, 900, "Team A wins tonight?", yes, tp);
      if (tp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(seg(t, Q.yes, Q.yes + 0.4));
        txt("pays out if it happens", 540, 1030, F.ui(600, 34), C.t2, "center");
        txt("traded on prediction markets, e.g. Kalshi", 540, 1090, F.mono(500, 26), C.t3, "center");
        ctx.restore();
      }
      SRCX("CFTC RELEASE 9334-26 · REUTERS · CNBC", t, Q.appr);
    },
    // 2: five enumerated activities; gaming lit
    2(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 930, 32, 1);
      label("commodity exchange act · flagged by congress", 540, 330, C.t3, 1, "center");
      const items = [["Terrorism", "bomb", Q.a1], ["Assassination", "target", Q.a2], ["War", "flag", Q.a3], ["Gaming", "dice", Q.a4], ["Anything unlawful", "gavel", Q.a5]];
      items.forEach(([s, ic, at], i) => {
        const a = pop(t, Math.min(at - 0.2, S.t0 + 0.25 + i * 0.12), 0.3);
        const g = i === 3, said = t > at - 0.1;
        const col = i % 2, r = Math.floor(i / 2);
        const x = i === 4 ? 290 : 140 + col * 410, y = 380 + r * 250, w = i === 4 ? 500 : 390;
        if (a <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(a) * (said ? 1 : 0.35);
        const lit = g && t > Q.a4;
        rr(x, y, w, 210, 24); ctx.fillStyle = lit ? C.accDim : C.s2; ctx.fill(); ctx.lineWidth = lit ? 4 : 2; ctx.strokeStyle = lit ? C.acc : C.border; ctx.stroke();
        icon4(ic, x + w / 2, y + 80 + (lit ? Math.sin(t * 5) * 4 : 0), 0.9, lit ? C.acc : C.t1);
        txt(s, x + w / 2, y + 175, F.ui(700, 34), lit ? C.acc : C.t1, "center");
        ctx.restore();
      });
      if (t > Q.a4 + 0.3) chip("SPORTS LIVE HERE", 685, 640, "#fff", C.acc, pop(t, Q.a4 + 0.3, 0.3), "center", 22);
      ctx.restore();
      SRCX("CFTC RELEASE 9334-26 · DECRYPT", t, Q.act);
    },
    // 3: sports -> gaming -> public-interest review -> may be blocked
    3(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 930, 32, 1);
      // sports ball -> gaming bucket
      node(130, 320, 360, 150, "none", "Sports", "contract", 1, { lvl: 2 });
      icon4("ball", 200, 395, 0.8, C.t1);
      arrow(500, 395, 590, 395, seg(t, Q.counts, Q.gam), C.acc, 5);
      node(600, 320, 350, 150, "none", "Gaming", "enumerated", pop(t, Q.gam - 0.2, 0.3), { lvl: 2, stroke: C.acc, titleColor: C.acc });
      if (t > Q.gam - 0.2) icon4("dice", 670, 395, 0.6, C.acc, clamp(pop(t, Q.gam - 0.2, 0.3)));
      // review gate
      const gp = pop(t, Math.min(Q.rev - 0.3, Q.gam + 0.4), 0.35);
      if (gp > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(gp);
        arrow(775, 480, 540, 560, seg(t, Math.min(Q.rev - 0.2, Q.gam + 0.4), Math.min(Q.rev + 0.2, Q.gam + 0.8)), C.line, 4);
        rr(240, 570, 600, 170, 26); ctx.fillStyle = C.s2; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke();
        txt("Public-interest review", 540, 645, F.ui(700, 40), C.t1, "center");
        txt("case by case", 540, 700, F.mono(500, 26), C.t3, "center");
        // scanning line
        const sx = 260 + ((t * 300) % 560);
        ctx.fillStyle = C.accGlow; ctx.fillRect(sx, 580, 8, 150);
        ctx.restore();
      }
      // outcomes
      const bp = pop(t, Q.blk - 0.2, 0.35);
      if (bp > 0) {
        arrow(420, 750, 300, 860, clamp(bp), C.ok, 4); arrow(660, 750, 780, 860, clamp(bp), C.red, 4);
        ctx.save(); ctx.globalAlpha *= clamp(bp);
        rr(130, 870, 360, 140, 22); ctx.fillStyle = "rgba(35,162,109,0.12)"; ctx.fill();
        txt("Can be listed", 310, 955, F.ui(700, 36), C.ok, "center");
        rr(590, 870, 360, 140, 22); ctx.fillStyle = C.redDim; ctx.fill();
        txt("Can't be listed", 770, 955, F.ui(700, 36), C.red, "center");
        ctx.restore();
        txt("if contrary to the public interest", 770, 1070, F.mono(500, 24), C.t2, "center", seg(t, Q.pub - 0.3, Q.pub));
      }
      ctx.restore();
      SRCX("CFTC RULE TEXT · REUTERS", t, Q.rev);
    },
    // 4: the turn — most sports contracts unlikely to be blocked
    4(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 930, 32, 1, 1, C.ok);
      label("unlikely to be found contrary · not a safe harbour", 540, 330, C.ok, 1, "center");
      [["Final scores", Q.fin], ["Win or lose", Q.wins], ["Season stats", Q.stats]].forEach(([s, at], i) => {
        const a = pop(t, Math.min(at - 0.2, S.t0 + 0.4 + i * 0.25), 0.3), ck = pop(t, at - 0.1, 0.3);
        row(140, 390 + i * 130, 800, 108, s, a, { fill: "rgba(35,162,109,0.08)", stroke: t > Q.unl ? C.ok : null });
        if (ck > 0.3) icon("check", 880, 444 + i * 130, 0.8, C.ok, clamp(ck));
      });
      // condition: platform polices manipulation (radar sweep)
      const cp = pop(t, Q.pol - 0.6, 0.4);
      if (cp > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(cp);
        rr(140, 800, 800, 300, 24); ctx.fillStyle = C.s2; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.border; ctx.stroke();
        label("if the platform", 190, 860, C.t3);
        ["runs surveillance", "enforces trading bans", "works with the sport"].forEach((s, i) => txt("✓ " + s, 190, 920 + i * 56, F.ui(600, 32), C.t1));
        const cx = 820, cy = 950;
        ctx.beginPath(); ctx.arc(cx, cy, 90, 0, 7); ctx.fillStyle = "rgba(35,162,109,0.08)"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ok; ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, 50, 0, 7); ctx.stroke();
        const an = t * 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(an) * 90, cy + Math.sin(an) * 90); ctx.lineWidth = 5; ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      SRCX("CFTC RULE TEXT · DECRYPT", t, Q.unl);
    },
    // 5: the likely-no list, stamped one by one
    5(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 930, 32, 1, 1, C.red);
      label("likely contrary to the public interest", 540, 330, C.red, 1, "center");
      const at = [Q.r1, Q.r2, Q.r3, Q.r4, Q.r5];
      RED5.forEach(([s, ic], i) => {
        const a = pop(t, at[i] - 0.35, 0.3);
        row(140, 380 + i * 150, 800, 120, s, a, { ic, icCol: C.red, fill: C.s1 });
        stamp("NO", 860, 440 + i * 150, C.red, seg(t, at[i] - 0.05, at[i] + 0.2), -0.14, 34);
      });
      ctx.restore();
      SRCX("CFTC RULE TEXT · DECRYPT · REUTERS", t, Q.r1);
    },
    // 6: why — harm, rigging, minors
    6(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 930, 32, 1);
      label("the reasons in the rule", 540, 330, C.t3, 1, "center");
      const R = [["Money on an injury", "could reward harm", "injury", Q.harm], ["One-off moments", "are easier to rig", "whistle", Q.rig], ["Youth sports", "involve minors", "youth", Q.min]];
      R.forEach(([a1, a2, ic, at], i) => {
        const a = pop(t, at - 0.5, 0.35); if (a <= 0) return;
        const y = 380 + i * 260, lit = t > at;
        ctx.save(); ctx.globalAlpha *= clamp(a);
        rr(140, y, 800, 220, 26); ctx.fillStyle = lit ? C.redDim : C.s2; ctx.fill(); ctx.lineWidth = lit ? 3 : 2; ctx.strokeStyle = lit ? C.red : C.border; ctx.stroke();
        ctx.beginPath(); ctx.arc(250, y + 110, 70 + (lit ? Math.sin(t * 4 + i) * 4 : 0), 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.strokeStyle = C.red; ctx.lineWidth = 3; ctx.stroke();
        icon4(ic, 250, y + 110, 0.9, C.red);
        txt(a1, 360, y + 100, F.ui(700, 40), C.t1);
        txt(a2, 360, y + 155, F.ui(600, 36), lit ? C.red : C.t2);
        ctx.restore();
      });
      ctx.restore();
      SRCX("CFTC RULE TEXT · DECRYPT", t, Q.harm);
    },
    // 7: Kalshi vs the states; California sued 2 Dec
    7(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 930, 32, 1);
      // speech card
      const sp = pop(t, Q.law - 0.2, 0.35);
      if (sp > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(sp);
        rr(140, 320, 800, 250, 26); ctx.fillStyle = C.accDim; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.acc; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(220, 570); ctx.lineTo(200, 620); ctx.lineTo(270, 570); ctx.fillStyle = C.acc; ctx.fill();
        label("kalshi general counsel", 180, 380, C.acc);
        const gk = backOut(seg(t, Q.law, Q.gc + 0.2));
        ctx.save(); ctx.translate(540, 480); ctx.scale(lerp(0.7, 1, clamp(gk)), lerp(0.7, 1, clamp(gk)));
        txt("“game changer”", 0, 20, F.num(80), C.t1, "center", clamp(gk * 2)); ctx.restore();
        txt("for its fight with states", 540, 545, F.mono(500, 26), C.t2, "center", clamp(seg(t, Q.fight - 0.2, Q.fight + 0.2)));
        ctx.restore();
      }
      // tug of war: CFTC/Kalshi vs states
      const tp = pop(t, Math.min(Q.fight - 0.3, S.t0 + 0.5), 0.4);
      if (tp > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(tp);
        const sh = Math.sin(t * 2.2) * 26;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(240, 780); ctx.lineTo(840, 780); ctx.stroke();
        rr(530 + sh, 755, 20, 50, 6); ctx.fillStyle = C.acc; ctx.fill();
        node(130, 700, 260, 160, "user", "Kalshi", null, 1, { lvl: 2, iconScale: 0.5, titlePx: 34 });
        node(690, 700, 260, 160, "user", "States", null, 1, { lvl: 2, iconScale: 0.5, titlePx: 34 });
        ctx.restore();
      }
      const cp = pop(t, Q.cal - 0.2, 0.35);
      if (cp > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(cp);
        rr(140, 920, 800, 190, 24); ctx.fillStyle = C.s2; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.border; ctx.stroke();
        icon4("gavel", 240, 1005, 0.9, C.t1);
        txt("California sued Kalshi", 340, 1000, F.ui(700, 38), C.t1);
        txt("Wed 2 Dec 2026", 340, 1055, F.mono(500, 26), C.t3);
        ctx.restore();
        stamp("SUED", 830, 1050, C.red, seg(t, Q.sued - 0.1, Q.sued + 0.2), -0.12, 34);
      }
      ctx.restore();
      SRCX("CNBC · REUTERS · THE BLOCK", t, Q.gc);
    },
    // 8: casino trade group objected; 60-day clock after publication
    8(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 930, 32, 1);
      const op = pop(t, Q.casino - 0.2, 0.35);
      if (op > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(op);
        rr(140, 320, 800, 220, 26); ctx.fillStyle = C.s2; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.border; ctx.stroke();
        icon4("dice", 240, 430, 1.0, C.t1);
        txt("American Gaming", 340, 410, F.ui(700, 38), C.t1);
        txt("Association", 340, 460, F.ui(700, 38), C.t1);
        txt("casino industry trade group", 340, 505, F.mono(500, 24), C.t3);
        ctx.restore();
        stamp("OBJECTS", 820, 360, C.red, seg(t, Q.obj - 0.1, Q.obj + 0.2), 0.1, 30);
      }
      // timeline: published -> 60 days -> in force
      const lp = pop(t, Math.min(Q.eff - 0.4, S.t0 + 0.5), 0.4);
      if (lp > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(lp);
        const x0 = 180, x1 = 900, y = 800;
        ctx.strokeStyle = C.s4; ctx.lineWidth = 14; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
        const k = seg(t, Q.d60 - 0.2, Q.publ + 1.2);
        ctx.strokeStyle = C.acc; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(lerp(x0, x1, k), y); ctx.stroke();
        dot(x0, y, 18, C.ink); dot(x1, y, 18, k >= 1 ? C.ok : C.s4);
        txt("Published in the", x0 - 40, y + 70, F.ui(600, 28), C.t2); txt("Federal Register", x0 - 40, y + 106, F.ui(600, 28), C.t2);
        txt("In force", x1 + 40, y + 70, F.ui(700, 30), C.t1, "right");
        txt(String(Math.round(60 * k)), 520, y - 50, F.num(120), C.acc, "right");
        txt("days", 540, y - 54, F.ui(700, 40), C.t2, "left");
        for (let i = 0; i < 12; i++) { const x = lerp(x0, x1, i / 11); ctx.fillStyle = C.line; ctx.fillRect(x - 1, y + 14, 2, 14); }
        txt("not in force yet", 540, 1060, F.mono(500, 26), C.t3, "center");
        ctx.restore();
      }
      ctx.restore();
      SRCX("CFTC RELEASE 9334-26 · CNBC · REUTERS", t, Q.eff);
    },
    // 9: verdict (live) — scales between CFTC and states
    9(t, S) {
      const p = pop(t, S.t0 + 0.1, 0.45);
      if (p <= 0) return;
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 930, 34, 1, 1, C.acc);
      label("verdict", 540, 330, C.acc, 1, "center");
      // five red pips
      for (let i = 0; i < 5; i++) { const on = pop(t, S.t0 + 0.3 + i * 0.15, 0.3); if (on > 0) { dot(330 + i * 95, 410, 26, C.red); icon2("x", 330 + i * 95, 410, 0.45, "#fff", clamp(on)); } }
      // scales
      const tilt = Math.sin(t * 1.4) * 0.12;
      const cx = 540, cy = 560;
      ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, 200); ctx.stroke(); ctx.fillStyle = C.ink; ctx.fillRect(-70, 196, 140, 12);
      ctx.rotate(tilt); ctx.beginPath(); ctx.moveTo(-260, 0); ctx.lineTo(260, 0); ctx.stroke(); ctx.restore();
      [[-1, "CFTC"], [1, "States"]].forEach(([s, l]) => {
        const px = cx + s * 260 * Math.cos(tilt), py = cy + s * 260 * Math.sin(tilt);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 70, py + 90); ctx.moveTo(px, py); ctx.lineTo(px + 70, py + 90); ctx.stroke();
        rr(px - 100, py + 90, 200, 70, 18); ctx.fillStyle = s < 0 ? C.accDim : "rgba(59,123,246,0.14)"; ctx.fill();
        txt(l, px, py + 138, F.ui(700, 34), C.t1, "center");
      });
      dot(cx, cy, 14, C.ink);
      txt("Five sports bets: likely no.", 540, 900, F.num(60), C.t1, "center", seg(t, S.t0 + 0.3, S.t0 + 0.8));
      txt("Who regulates the rest", 540, 1000, F.num(54), C.acc, "center", seg(t, Q.vno, Q.vno + 0.4));
      txt("is still in court.", 540, 1070, F.num(54), C.acc, "center", seg(t, Q.vno + 0.3, Q.vno + 0.7));
      ctx.restore();
    },
    // 10: action — read what the contract settles on; check your state's rules
    10(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 930, 34, 1, 1, C.ok);
      label("for players · 18+", 540, 330, C.ok, 1, "center");
      panel(170, 380, 740, 440, 28, 2);
      label("contract rules · example", 210, 440, C.t3);
      const R = [["Question", "Team A wins?"], ["Settles on", "Official final score"], ["Your state", "Check it's allowed"]];
      R.forEach(([a, b], i) => {
        const y = 480 + i * 106, on = (i === 1 && t > Q.settle) || (i === 2 && t > Q.state);
        rr(200, y, 680, 88, 16); ctx.fillStyle = on ? "rgba(35,162,109,0.12)" : C.s1; ctx.fill();
        if (on) { ctx.lineWidth = 3; ctx.strokeStyle = C.ok; ctx.stroke(); }
        txt(a, 230, y + 56, F.mono(500, 26), C.t3); txt(b, 850, y + 58, F.ui(700, 34), on ? C.ok : C.t1, "right");
      });
      const mk = seg(t, Q.read - 0.2, Q.settle);
      if (mk > 0) {
        const mx = lerp(320, 760, inOut(mk)) + Math.sin(t * 3) * 6, my = 630;
        ctx.save(); ctx.globalAlpha *= clamp(mk * 3) * (1 - seg(t, Q.settle + 0.5, Q.settle + 0.9)); ctx.lineWidth = 8; ctx.strokeStyle = C.ink;
        ctx.beginPath(); ctx.arc(mx, my, 50, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(mx + 36, my + 36); ctx.lineTo(mx + 80, my + 80); ctx.stroke(); ctx.restore();
      }
      const q = pop(t, Q.state - 0.3, 0.4);
      if (q > 0) { ctx.save(); ctx.globalAlpha *= clamp(q); txt("Read what it settles on.", 540, 950, F.ui(700, 44), C.t1, "center"); txt("Check your state's rules.", 540, 1020, F.ui(700, 44), C.ok, "center"); ctx.restore(); }
      ctx.restore();
    },
    // 11: end card — takeaway + follow line (on screen only)
    11(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.5);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 930, 36, 1, 1, C.acc);
      label("takeaway", 540, 330, C.acc, 1, "center");
      for (let i = 0; i < 5; i++) {
        const on = Math.floor(t * 4) % 5 === i;
        rr(160 + i * 156, 400, 136, 136, 24); ctx.fillStyle = on ? C.red : C.redDim; ctx.fill();
        icon4(RED5[i][1], 228 + i * 156, 468, 0.8, on ? "#fff" : C.red);
      }
      [["Five kinds of bet.", C.t1], ["One likely no.", C.acc]].forEach(([s, col], i) => txt(s, 540, 700 + i * 90, F.num(70), col, "center", seg(t, S.t0 + 0.1 + i * 0.3, S.t0 + 0.4 + i * 0.3)));
      ["scores: likely ok", "injuries: likely no", "courts decide"].forEach((s, i) => {
        const on = Math.floor(t * 2) % 3 === i;
        chip(s, 540, 880 + i * 72, on ? "#1a0c02" : C.t2, on ? C.acc : C.s3, 1, "center", 26);
      });
      txt("Follow for one of these every day", 540, 1130, F.ui(600, 34), C.t1, "center", seg(t, S.t0 + 0.6, S.t0 + 1.0));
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
