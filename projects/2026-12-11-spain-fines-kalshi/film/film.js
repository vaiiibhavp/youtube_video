// Night Glow explainer (vertical 1080x1920). Pure Canvas 2D. No presenter. Default style from 2026-12-06. Story: Spain fines Kalshi €5m and bans it for four years (DGOJ, 4 Dec 2026).
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: badge (top-left) + 1-2-3 step dots (top-right) · kicker status pill (y 148-198) · two-line hero headline (y 210-350,
// line 1 white, line 2 amber with glow) · frameless stage: white UI cards float on the night sky (x 40-1040, y 350-1270;
// scenes draw in a 1080-wide stage, y 230-1290, scaled in) · white pastel-dot pills (y ~1318) · captions (y 1370-1510).
// Text drawn straight on the sky uses C.n1/C.n2/C.n3; text inside white cards uses C.t1/C.t2/C.t3. Sky shifts to dawn for the last 3 scenes.
// Per-reel content to edit: BRAND, KICKER, HEAD, PILLS, cue times (Q), sound events (EV), scenes.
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
  const KICKER = "PREDICTION MARKETS";        // status pill under the badge
  const WIN_TITLE = "";
  // one two-line headline per scene (line 2 is the accent line)
  const HEAD = [
    ["€5 million.", "Four-year ban."], ["17 sanctions.", "€47.3 million."], ["Prediction market:", "yes or no."],
    ["Trading", "or gambling?"], ["March → April.", "No response."], ["Spain's answer:", "no licence."],
    ["10 unlicensed cases:", "€45.75 million."], ["Licensed brands", "fined too."], ["Stop now.", "No licence for 4 years."],
    ["It can appeal.", "Polymarket? Not listed."], ["In Spain,", "it's a bet."], ["Betting on an app?", "Check the licence."],
    ["€5 million.", "Was it a bet?"]
  ];
  // pills under the stage: [text, style] with style "dot" | "dark" (amber, active) | "green" | "plain"
  const PILLS = [
    [["DGOJ · 4 Dec 2026", "dot"], ["Kalshi Inc.", "plain"]], [["17 final sanctions", "dot"], ["€47,312,000", "plain"]],
    [["Prices are examples", "plain"]], [["Spain's question", "dark"]],
    [["20 Mar", "plain"], ["8 Apr", "plain"], ["No reply", "dark"]], [["No Spanish licence", "dot"]],
    [["10 cases", "dark"], ["9 × €5m", "plain"], ["1 × €750k", "plain"]], [["7 cases", "dot"], ["€1,562,000", "plain"]],
    [["Stop immediately", "dot"], ["4 years", "dark"]], [["1 month", "plain"], ["2 months", "plain"], ["Appeal", "dark"]],
    [["Verdict", "dot"]], [["18+ · not gambling advice", "green"]],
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
  const SCN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };

  // ---------- cue times (shared by picture and sound) ----------
  const Q = {};
  Q.five = wt(0, "€5", 0.05); Q.ban = wt(0, "ban", 0.35); Q.spain0 = wt(0, "Spain", 0.55); Q.hit = wt(0, "hit", 0.7); Q.both = wt(0, "both", 0.95);
  Q.dec = wt(1, "December", 0.1); Q.reg = wt(1, "regulator", 0.35); Q.pub = wt(1, "published", 0.5); Q.n17 = wt(1, "17", 0.6); Q.sanc = wt(1, "sanctions", 0.7); Q.m47 = wt(1, "€47", 0.9);
  Q.pm = wt(2, "prediction", 0.15); Q.buy = wt(2, "buy", 0.4); Q.yn = wt(2, "yes-or-no", 0.5); Q.contr = wt(2, "contracts", 0.6); Q.events = wt(2, "events,", 0.75); Q.wins = wt(2, "wins", 0.9);
  Q.asked = wt(3, "asked", 0.2); Q.q = wt(3, "question", 0.45); Q.gamb3 = wt(3, "gambling", 0.9);
  Q.insp = wt(4, "Inspectors", 0.05); Q.march = wt(4, "March", 0.3); Q.opened = wt(4, "opened", 0.5); Q.april = wt(4, "April", 0.6); Q.filed = wt(4, "filed", 0.8); Q.resp = wt(4, "response", 0.95);
  Q.ans = wt(5, "answer", 0.15); Q.yes = wt(5, "yes", 0.35); Q.gamb5 = wt(5, "Gambling", 0.55); Q.lic5 = wt(5, "licence", 0.95);
  Q.ten = wt(6, "Ten", 0.05); Q.cases = wt(6, "cases", 0.3); Q.unl = wt(6, "unlicensed", 0.45); Q.alone = wt(6, "alone", 0.65); Q.m4575 = wt(6, "€45.75", 0.85);
  Q.licB = wt(7, "Licensed", 0.05); Q.too = wt(7, "too,", 0.25); Q.m156 = wt(7, "€1.56", 0.45); Q.adv = wt(7, "advertising", 0.7); Q.pp = wt(7, "player-protection", 0.85);
  Q.stop = wt(8, "stop", 0.15); Q.imm = wt(8, "immediately", 0.35); Q.cant = wt(8, "can't", 0.55); Q.lic8 = wt(8, "licence", 0.75); Q.years = wt(8, "years", 0.95);
  Q.appeal = wt(9, "appeal", 0.25); Q.rival = wt(9, "rival", 0.45); Q.poly = wt(9, "Polymarket", 0.6); Q.final9 = wt(9, "final", 0.85); Q.list = wt(9, "list", 0.95);
  Q.so = lines[10].t0; Q.pc = wt(10, "prediction", 0.2); Q.counts = wt(10, "counts", 0.35); Q.bet10 = wt(10, "bet", 0.45); Q.nol = wt(10, "No", 0.55); Q.cost = wt(10, "cost", 0.7); Q.m5b = wt(10, "€5", 0.85);
  Q.betting = lines[11].t0; Q.check = wt(11, "Check", 0.2); Q.live = wt(11, "live,", 0.45); Q.send = wt(11, "send", 0.6); Q.trades = wt(11, "trades", 0.9);
  Q.last = lines[12].t0; Q.wasit = wt(12, "Was", 0.5); Q.bet12 = wt(12, "bet", 0.9); Q.end = lines[12].t1;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 5 && k !== 10 && k !== 11 && k !== 12) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "grains", { dur: 1.0 }); ev(Q.five, "hit"); ev(Q.ban, "stamp"); ev(Q.hit, "lock"); ev(Q.both, "tick");
  ev(Q.reg, "pop"); ev(Q.pub, "drawer"); ev(Q.n17, "grains", { dur: 0.9 }); ev(Q.m47, "hit");
  ev(Q.pm, "pop"); ev(Q.yn, "tick"); ev(Q.contr, "snap"); ev(Q.wins, "chime");
  ev(Q.asked, "pop"); ev(Q.q, "tick"); ev(Q.gamb3, "rise", { dur: 0.6 });
  ev(Q.march, "pop"); ev(Q.april, "drawer"); ev(Q.filed, "tick"); ev(Q.resp, "drain");
  ev(lines[5].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.yes, "hit"); ev(Q.gamb5, "stamp"); ev(Q.lic5, "alert");
  ev(Q.ten, "pop"); ev(Q.cases, "grains", { dur: 0.8 }); ev(Q.alone, "rise", { dur: 0.6 }); ev(Q.m4575, "hit");
  ev(Q.licB, "pop"); ev(Q.m156, "tick"); ev(Q.adv, "snap"); ev(Q.pp, "snap");
  ev(Q.stop, "alarm", { dur: 0.6 }); ev(Q.imm, "lock"); ev(Q.lic8, "drawer"); ev(Q.years, "stamp");
  ev(Q.appeal, "pop"); ev(Q.poly, "tick"); ev(Q.list, "drain");
  ev(lines[10].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.bet10, "lock"); ev(Q.m5b, "chime");
  ev(Q.betting, "whoosh"); ev(Q.check, "snap"); ev(Q.send, "pop");
  ev(Q.last, "whoosh"); ev(Q.bet12, "chord");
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
    const e = k === 0 ? 1 : expOut(seg(t, t0, t0 + 0.45));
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
  const mmss = (s) => { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
  // stopwatch ring: frac 0..1 around, big centre text
  function stopwatch(cx, cy, r, frac, big, small, a = 1, col = C.acc) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.lineWidth = 22; ctx.strokeStyle = "rgba(255,255,255,0.10)"; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(frac)); ctx.strokeStyle = col; ctx.lineCap = "round";
    ctx.shadowColor = C.accGlow; ctx.shadowBlur = 24; ctx.stroke(); ctx.shadowBlur = 0;
    for (let i = 0; i < 60; i += 5) { const an = i / 60 * Math.PI * 2; ctx.fillStyle = "rgba(220,225,255,0.5)"; ctx.beginPath(); ctx.arc(cx + Math.cos(an) * (r - 34), cy + Math.sin(an) * (r - 34), 4, 0, 7); ctx.fill(); }
    rr(cx - 26, cy - r - 52, 52, 28, 8); ctx.fillStyle = col; ctx.fill();
    glowText(big, cx, cy + r * 0.16, F.num(Math.round(r * 0.5)), col, C.accGlow, 1);
    if (small) txt(small, cx, cy + r * 0.16 + 56, F.mono(500, 26), C.n2, "center", 1, 2);
    ctx.restore();
  }
  // switch toggle inside a card
  function toggle(x, y, on, a = 1, bad = false) {
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x, y - 22, 84, 44, 22); ctx.fillStyle = on ? C.ok : bad ? C.red : C.s4; ctx.fill();
    dot(lerp(x + 22, x + 62, clamp(on)), y, 17, "#FFFFFF");
    ctx.restore();
  }
  // bell icon
  function bell(cx, cy, s, color, a = 1, off = false) {
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.lineWidth = 6; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-40, 30); ctx.quadraticCurveTo(-34, 22, -34, -6); ctx.quadraticCurveTo(-34, -44, 0, -46); ctx.quadraticCurveTo(34, -44, 34, -6); ctx.quadraticCurveTo(34, 22, 40, 30); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 40, 9, 0, 7); ctx.fill();
    if (off) { ctx.beginPath(); ctx.moveTo(-50, -50); ctx.lineTo(50, 50); ctx.stroke(); }
    ctx.restore();
  }
  // event row in a log card
  function evRow(x, y, w, name, ts, col, a = 1, tag = null, tagCol = C.red) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x, y, w, 64, 14); ctx.fillStyle = tag ? (tagCol === C.red ? C.redDim : C.accDim) : C.s2; ctx.fill();
    dot(x + 30, y + 32, 10, col);
    txt(name, x + 56, y + 42, F.mono(500, 26), C.t1);
    txt(ts, x + w - 24, y + 42, F.mono(400, 24), C.t2, "right");
    if (tag) chip(tag, x + 270, y + 32, "#FFFFFF", tagCol, 1, "left", 20);
    ctx.restore();
  }
  const EVN = [["deposit", C.pastel[0]], ["bet_placed", C.pastel[4]], ["bet_settled", C.pastel[2]], ["loss", C.pastel[1]], ["login", C.pastel[3]]];


  // ---------- story kit ----------
  const euro = (n) => "€" + Math.round(n).toLocaleString("en-US");
  // big amber CTA-style button
  function bigChip(s, cx, cy, t, a = 1, px = 32) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    const sc = 1 + 0.03 * Math.sin(t * 5);
    ctx.translate(cx, cy); ctx.scale(sc, sc);
    ctx.font = F.ui(800, px); const w = ctx.measureText(s).width + 70;
    rr(-w / 2, -50, w, 100, 50); ctx.fillStyle = C.acc; ctx.shadowColor = C.accGlow; ctx.shadowBlur = 30; ctx.fill(); ctx.shadowBlur = 0;
    txt(s, 0, 12, F.ui(800, px), C.onAcc, "center");
    ctx.restore();
  }
  // card row: key on the left, value on the right
  function kv(x, y, w, k, v, col, a, hl = null) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x, y, w, 88, 18); ctx.fillStyle = hl || C.s2; ctx.fill();
    txt(k, x + 30, y + 56, F.ui(600, 32), C.t2);
    txt(v, x + w - 30, y + 57, F.ui(800, 36), col, "right");
    ctx.restore();
  }
  // a balance scale, tilt in radians
  function scale(cx, cy, tilt, a = 1) {
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.strokeStyle = C.n1; ctx.fillStyle = C.n1; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx, cy - 10); ctx.lineTo(cx, cy + 330); ctx.stroke();
    rr(cx - 110, cy + 320, 220, 24, 12); ctx.fill();
    dot(cx, cy - 14, 16, C.acc, C.accGlow);
    const L = 330, dx = Math.cos(tilt) * L, dy = Math.sin(tilt) * L;
    ctx.beginPath(); ctx.moveTo(cx - dx, cy - dy); ctx.lineTo(cx + dx, cy + dy); ctx.stroke();
    ctx.restore();
    return [[cx - dx, cy - dy], [cx + dx, cy + dy]];
  }

  // ---------- scenes ----------
  const scenes = {
    // 0: hook — sanction card for Kalshi, €5m counter, four year blocks locking
    0(t, S) {
      panel(110, 270, 860, 420, 30, 1, 1);
      label("final sanction · spain", 150, 330, C.t3);
      kv(150, 360, 780, "Company", "Kalshi Inc.", C.t1, 1);
      const fk = pop(t, Q.five - 0.15, 0.35);
      kv(150, 465, 780, "Fine", "€5,000,000", C.red, 1, fk > 0.5 ? C.redDim : C.s2);
      kv(150, 570, 780, "Ban", "4 years", C.red, pop(t, Q.ban - 0.25, 0.35), C.redDim);
      // scan line
      const sy = 360 + ((t * 0.6) % 1) * 300;
      ctx.fillStyle = "rgba(91,124,250,0.10)"; ctx.fillRect(150, sy, 780, 6);
      // hero number
      const hp = 0.8 + 0.2 * clamp(pop(t, Q.five - 0.1, 0.5));
      ctx.save(); ctx.globalAlpha = hp;
      glowText("€5m", 330, 900, F.num(190), C.acc, C.accGlow, 1);
      txt("fine for", 580, 840, F.ui(700, 36), C.n1);
      txt("unlicensed gambling", 580, 888, F.ui(500, 30), C.n2);
      ctx.restore();
      // four year blocks lock in
      for (let i = 0; i < 4; i++) {
        const q = pop(t, Q.ban - 0.1 + i * 0.12, 0.35);
        const x = 150 + i * 200;
        ctx.save(); ctx.globalAlpha = 0.6 + 0.4 * clamp(q);
        rr(x, 990, 180, 140, 22); ctx.fillStyle = "rgba(255,255,255,0.95)"; ctx.fill();
        txt("YEAR " + (i + 1), x + 90, 1040, F.mono(500, 24), C.t2, "center", 1, 2);
        icon("lock", x + 90, 1090, 0.9, q > 0.5 ? C.red : C.t3);
        ctx.restore();
      }
      stamp("BANNED", 820, 322, C.red, seg(t, Q.hit - 0.1, Q.hit + 0.3), -0.12, 40);
      SRC("DGOJ (SPAIN) · IGAMING BUSINESS · 4 DEC 2026", 540, 1210, 1, "center");
    },
    // 1: 17 final sanctions, total counts up to €47,312,000
    1(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(110, 270, 860, 520, 30, 1, 1);
      label("published 4 dec 2026 · final sanctions", 150, 330, C.t3);
      for (let i = 0; i < 17; i++) {
        const col = i % 6, row = Math.floor(i / 6);
        const q = pop(t, Q.n17 - 0.4 + i * 0.05, 0.3);
        if (q <= 0) continue;
        const x = 150 + col * 130, y = 370 + row * 115;
        ctx.save(); ctx.globalAlpha *= clamp(q);
        rr(x, y, 100, 100, 18); ctx.fillStyle = i < 10 ? C.redDim : "rgba(91,124,250,0.14)"; ctx.fill();
        icon2("doc", x + 50, y + 50, 0.5, i < 10 ? C.red : C.blue);
        ctx.restore();
      }
      const lg = pop(t, Q.sanc, 0.4);
      dot(170, 750, 10, C.red); txt("10 unlicensed", 190, 760, F.ui(600, 28), C.t2, "left", clamp(lg));
      dot(500, 750, 10, C.blue); txt("7 licensed operators", 520, 760, F.ui(600, 28), C.t2, "left", clamp(lg));
      ctx.restore();
      const k = inOut(seg(t, Q.n17, Q.m47 + 0.3));
      const mp = 0.3 + 0.7 * clamp(pop(t, Q.n17 - 0.2, 0.4));
      glowText(euro(47312000 * k), 540, 980, F.num(118), C.acc, C.accGlow, mp);
      txt("in total, 17 cases", 540, 1050, F.ui(700, 36), C.n1, "center", mp);
      SRC("DGOJ · CASINOBEATS · DEC 2026", 540, 1210, clamp(p), "center");
    },
    // 2: what a prediction market is: a yes/no contract on an event (example)
    2(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(110, 270, 860, 700, 30, 1, 1);
      label("prediction market · example", 150, 330, C.t3);
      txt("Who wins the game?", 150, 420, F.ui(800, 48), C.t1);
      txt("Team A vs Team B · example", 150, 470, F.ui(500, 28), C.t3);
      const yes = 62 + Math.round(4 * Math.sin(t * 1.7)), sel = pop(t, Q.buy, 0.35);
      [["YES", yes, C.ok], ["NO", 100 - yes, C.red]].forEach(([s, v, col], i) => {
        const x = 150 + i * 400, on = i === 0 && sel > 0.5;
        rr(x, 520, 380, 160, 26); ctx.fillStyle = on ? col : C.s2; ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke();
        txt(s, x + 40, 618, F.num(60), on ? "#FFFFFF" : col);
        txt(v + "¢", x + 340, 622, F.num(64), on ? "#FFFFFF" : C.t1, "right");
      });
      // price line
      ctx.beginPath();
      for (let j = 0; j <= 60; j++) { const xx = 150 + j * 13, yy = 820 - 50 * Math.sin(j * 0.25 + t * 1.2) * 0.5 - j * 0.6 + 12 * rnd(j); j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
      ctx.strokeStyle = C.ok; ctx.lineWidth = 4; ctx.stroke();
      txt("pays €1 if YES wins · example", 150, 935, F.ui(600, 30), C.t2, "left", clamp(pop(t, Q.contr, 0.4)));
      ctx.restore();
      const cp = pop(t, Q.contr - 0.1, 0.4);
      if (cp > 0) chip("a yes-or-no contract", 540, 1060 + Math.sin(t * 2) * 3, C.onAcc, C.acc, clamp(cp), "center", 28);
      txt("on a real-world event", 540, 1150, F.ui(600, 32), C.n1, "center", clamp(pop(t, Q.events, 0.4)));
    },
    // 3: Spain's question — trading or gambling? scale wobbling
    3(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      const tilt = 0.18 * Math.sin(t * 2.2);
      const [l, r] = scale(540, 560, tilt, clamp(p));
      [[l, "trading", "chart"], [r, "gambling", "dice"]].forEach(([pt, s, ic], i) => {
        const x = pt[0], y = pt[1];
        ctx.save(); ctx.globalAlpha = clamp(p);
        ctx.strokeStyle = C.n2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 90, y + 120); ctx.moveTo(x, y); ctx.lineTo(x + 90, y + 120); ctx.stroke();
        panel(x - 140, y + 120, 280, 210, 26, 1, 1, i === 1 && t > Q.gamb3 - 0.1 ? C.acc : null);
        if (ic === "chart") {
          ctx.beginPath(); [[-70, 30], [-30, 0], [0, 14], [40, -30], [70, -40]].forEach(([dx, dy], j) => (j ? ctx.lineTo(x + dx, y + 200 + dy) : ctx.moveTo(x + dx, y + 200 + dy)));
          ctx.strokeStyle = C.ok; ctx.lineWidth = 6; ctx.stroke();
        } else {
          rr(x - 40, y + 160, 80, 80, 14); ctx.lineWidth = 6; ctx.strokeStyle = C.t1; ctx.stroke();
          [[-18, -18], [18, 18], [0, 0], [18, -18], [-18, 18]].forEach(([dx, dy]) => dot(x + dx, y + 200 + dy, 6, C.t1));
        }
        txt(s, x, y + 300, F.ui(800, 36), C.t1, "center");
        ctx.restore();
      });
      const qp = pop(t, Q.q - 0.1, 0.4);
      glowText("?", 540, 470 + Math.sin(t * 3) * 6, F.num(150), C.acc, C.accGlow, clamp(qp));
      txt("one question from Spain", 540, 1180, F.ui(700, 34), C.n1, "center", clamp(pop(t, Q.asked, 0.4)));
    },
    // 4: the case timeline — evidence 20 Mar, opened 8 Apr, no response in 15 working days
    4(t, S) {
      const steps = [["20 MAR 2026", "Inspectors gather evidence", Q.march - 0.5, "doc"], ["8 APR 2026", "Case opened", Q.april - 0.4, "pen"], ["15 WORKING DAYS", "No response from Kalshi", Q.filed - 0.2, "mail"]];
      ctx.save(); ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(150, 330); ctx.lineTo(150, 1080); ctx.stroke(); ctx.restore();
      const prog = clamp(seg(t, S.t0, Q.resp + 0.3));
      ctx.save(); ctx.strokeStyle = C.acc; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(150, 330); ctx.lineTo(150, 330 + 750 * prog); ctx.stroke(); ctx.restore();
      dot(150, 330 + 750 * prog, 16, C.acc, C.accGlow);
      steps.forEach(([d, s, at, ic], i) => {
        const q = 0.3 + 0.7 * clamp(pop(t, at, 0.4));
        const y = 300 + i * 260;
        ctx.save(); ctx.globalAlpha = q;
        panel(210, y, 780, 210, 28, 1, 1, i === 2 && t > Q.resp - 0.2 ? C.red : null);
        (ic === "pen" ? icon : icon2)(ic, 300, y + 105, ic === "pen" ? 0.5 : 0.6, i === 2 ? C.red : C.t1);
        label(d, 380, y + 80, i === 2 ? C.red : C.t3);
        txt(s, 380, y + 140, F.ui(800, 38), C.t1);
        ctx.restore();
        dot(150, y + 105, 12, q > 0.9 ? C.acc : C.n3);
      });
      const ip = pop(t, Q.resp - 0.2, 0.4);
      if (ip > 0) { stamp("NO REPLY", 850, 1010, C.red, clamp(ip), -0.1, 28); }
      SRC("CASINOBEATS · SECTOR DEL JUEGO", 540, 1180, 1, "center");
    },
    // 5: the turn — Spain's answer: unlicensed gambling
    5(t, S) {
      const yp = pop(t, Q.yes - 0.15, 0.45);
      glowText("YES", 540, 470, F.num(200), C.acc, C.accGlow, 0.3 + 0.7 * clamp(yp));
      txt("it's gambling, says Spain", 540, 540, F.ui(700, 34), C.n1, "center", clamp(yp));
      const p = pop(t, S.t0 + 0.2, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(110, 620, 860, 440, 30, 1, 1);
      label("licence check · spain", 150, 680, C.t3);
      const off = seg(t, Q.lic5 - 0.4, Q.lic5);
      rr(150, 710, 780, 120, 20); ctx.fillStyle = C.s2; ctx.fill();
      txt("Spanish licence", 190, 786, F.ui(800, 40), C.t1);
      ctx.save(); ctx.translate(810, 770); ctx.scale(1.3, 1.3); toggle(-42, 0, 0, 1, off > 0.5); ctx.restore();
      txt(off > 0.5 ? "none held" : "checking…", 540, 900, F.ui(700, 38), off > 0.5 ? C.red : C.t3, "center");
      ctx.restore();
      stamp("UNLICENSED GAMBLING", 540, 990, C.red, seg(t, Q.gamb5 - 0.1, Q.gamb5 + 0.3), -0.06, 36);
      SRC("DGOJ · IGAMING BUSINESS", 540, 1180, clamp(p), "center");
    },
    // 6: 10 unlicensed cases = €45.75m: nine €5m blocks + one €750k
    6(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(110, 270, 860, 560, 30, 1, 1);
      label("10 unlicensed cases", 150, 330, C.t3);
      for (let i = 0; i < 10; i++) {
        const q = pop(t, Q.ten + i * 0.12, 0.3); if (q <= 0) continue;
        const col = i % 5, row = Math.floor(i / 5), x = 150 + col * 158, y = 370 + row * 200;
        const big = i < 9, hl = i === 4 && t > Q.cases;
        ctx.save(); ctx.globalAlpha *= clamp(q);
        rr(x, y, 140, 180, 20); ctx.fillStyle = big ? (hl ? C.acc : C.redDim) : C.s3; ctx.fill();
        txt(big ? "€5m" : "€750k", x + 70, y + 100, F.num(big ? 44 : 36), hl ? C.onAcc : C.t1, "center");
        txt(hl ? "Kalshi" : "case " + (i + 1), x + 70, y + 150, F.mono(500, 22), hl ? C.onAcc : C.t3, "center");
        ctx.restore();
      }
      ctx.restore();
      const k = inOut(seg(t, Q.alone - 0.3, Q.m4575 + 0.3));
      const mp = 0.3 + 0.7 * clamp(pop(t, Q.alone - 0.4, 0.4));
      glowText("€" + (45.75 * k).toFixed(2) + "m", 540, 1010, F.num(150), C.acc, C.accGlow, mp);
      txt("of the €47.3m total", 540, 1080, F.ui(700, 34), C.n1, "center", mp);
      SRC("DGOJ · SECTOR DEL JUEGO", 540, 1180, clamp(p), "center");
    },
    // 7: licensed brands fined too: €1.56m for advertising + player protection
    7(t, S) {
      // bar comparison
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(110, 270, 860, 330, 30, 1, 1);
      label("where the €47.3m came from", 150, 330, C.t3);
      txt("unlicensed", 150, 400, F.ui(700, 30), C.t1); txt("€45.75m", 930, 400, F.ui(800, 30), C.t1, "right");
      rr(150, 420, 780, 44, 14); ctx.fillStyle = C.red; ctx.fill();
      const gk = expOut(seg(t, Q.m156 - 0.3, Q.m156 + 0.4));
      txt("licensed brands", 150, 520, F.ui(700, 30), C.t1); txt("€1.56m", 930, 520, F.ui(800, 30), C.t1, "right", 0.3 + 0.7 * gk);
      rr(150, 540, Math.max(12, 780 * (1.562 / 45.75) * gk), 44, 12); ctx.fillStyle = C.blue; ctx.fill();
      ctx.restore();
      glowText("€1.56m", 540, 760, F.num(130), C.acc, C.accGlow, 0.3 + 0.7 * gk);
      txt("7 cases against licensed operators", 540, 820, F.ui(600, 32), C.n1, "center", 0.3 + 0.7 * gk);
      const items = [["Advertising & promotions", Q.adv - 0.2], ["Player protection", Q.pp - 0.2], ["Banned players let in", Q.pp + 0.2]];
      items.forEach(([s, at], i) => {
        const q = pop(t, at, 0.35); if (q <= 0) return;
        const x = 110 + i * 290;
        ctx.save(); ctx.globalAlpha *= clamp(q);
        panel(x, 900, 270, 200, 24, 1, 1);
        icon2("x", x + 135, 960, 0.8, C.red);
        const words = s.split(" "), half = Math.ceil(words.length / 2);
        txt(words.slice(0, half).join(" "), x + 135, 1030, F.ui(700, 26), C.t1, "center");
        txt(words.slice(half).join(" "), x + 135, 1066, F.ui(700, 26), C.t1, "center");
        ctx.restore();
      });
      SRC("DGOJ · GAMING.NET · CASINOBEATS", 540, 1180, clamp(p), "center");
    },
    // 8: orders — stop immediately; no Spanish licence for four years
    8(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(110, 270, 860, 300, 30, 1, 1, t > Q.imm ? C.red : null);
      label("order 1 · kalshi in spain", 150, 330, C.t3);
      const off = seg(t, Q.stop, Q.imm);
      txt("Service in Spain", 150, 420, F.ui(800, 42), C.t1);
      txt(off > 0.5 ? "stop immediately" : "running", 150, 480, F.ui(600, 32), off > 0.5 ? C.red : C.ok);
      ctx.save(); ctx.translate(840, 440); ctx.scale(1.5, 1.5); toggle(-42, 0, 1 - off, 1, off > 0.5); ctx.restore();
      ctx.restore();
      // four year ring
      const lp = pop(t, Q.cant - 0.2, 0.45);
      ctx.save(); ctx.globalAlpha = 0.3 + 0.7 * clamp(lp);
      const cx = 540, cy = 870, r = 200, fill = expOut(seg(t, Q.lic8 - 0.2, Q.years + 0.3));
      for (let i = 0; i < 4; i++) {
        const a0 = -Math.PI / 2 + i * Math.PI / 2 + 0.06, a1 = a0 + Math.PI / 2 - 0.12;
        ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.lineWidth = 30; ctx.lineCap = "round";
        ctx.strokeStyle = fill * 4 > i + 0.5 ? C.acc : "rgba(255,255,255,0.14)"; ctx.stroke();
      }
      glowText("4", cx, cy + 40, F.num(160), C.acc, C.accGlow, 1);
      txt("YEARS", cx, cy + 96, F.mono(500, 28), C.n1, "center", 1, 4);
      ctx.restore();
      txt("no Spanish licence", 540, 1140, F.ui(700, 34), C.n1, "center", clamp(lp));
      SRC("SECTOR DEL JUEGO · CASINOBEATS", 540, 1210, clamp(p), "center");
    },
    // 9: it can still appeal; Polymarket isn't on this final list
    9(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      const routes = [["1 month", "reconsideration"], ["2 months", "to the courts"]];
      routes.forEach(([a, b], i) => {
        const q = pop(t, Q.appeal - 0.3 + i * 0.2, 0.4); if (q <= 0) return;
        ctx.save(); ctx.globalAlpha = clamp(q);
        panel(110 + i * 440, 270, 420, 260, 28, 1, 1);
        label("appeal route " + (i + 1), 140 + i * 440, 330, C.t3);
        txt(a, 140 + i * 440, 420, F.num(64), C.t1);
        txt(b, 140 + i * 440, 480, F.ui(600, 26), C.t2);
        ctx.restore();
      });
      // final list with a search
      const lp = pop(t, Q.rival - 0.3, 0.4);
      ctx.save(); ctx.globalAlpha = 0.3 + 0.7 * clamp(lp);
      panel(110, 590, 860, 540, 30, 1, 1);
      label("final list · unlicensed cases", 150, 650, C.t3);
      rr(150, 680, 780, 76, 38); ctx.fillStyle = C.s2; ctx.fill();
      const typed = "Polymarket".slice(0, Math.floor(10 * seg(t, Q.rival, Q.poly + 0.3)));
      txt("⌕  " + typed + (Math.floor(t * 3) % 2 ? "|" : ""), 180, 730, F.ui(600, 32), C.t1);
      const rows = ["Kalshi Inc.", "case 2", "case 3", "case 4"];
      rows.forEach((s, i) => {
        const y = 790 + i * 70;
        const dim = t > Q.poly;
        txt(s, 180, y + 40, F.ui(600, 30), dim ? C.t3 : C.t1);
        ctx.fillStyle = C.s3; ctx.fillRect(150, y + 60, 780, 2);
      });
      ctx.restore();
      const np = pop(t, Q.list - 0.4, 0.4);
      if (np > 0) stamp("NOT LISTED", 700, 900, C.red, clamp(np), -0.1, 34);
      SRC("CASINOBEATS · SECTOR DEL JUEGO", 540, 1210, clamp(p), "center");
    },
    // 10: verdict (live) — a prediction contract counts as a bet; no licence cost Kalshi €5m
    10(t, S) {
      const vp = pop(t, S.t0 + 0.1, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(vp);
      panel(80, 270, 920, 980, 34, 1, 1, C.acc);
      label("verdict · in spain", 540, 340, C.acc, 1, "center");
      // contract card flipping into a bet slip
      const flip = seg(t, Q.counts - 0.2, Q.bet10 + 0.1);
      const sx = Math.abs(Math.cos(flip * Math.PI)) || 0.02, back = flip > 0.5;
      ctx.save(); ctx.translate(540, 530); ctx.scale(Math.max(0.04, sx), 1);
      rr(-300, -130, 600, 260, 26); ctx.fillStyle = back ? C.accDim : C.s2; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = back ? C.acc : C.line; ctx.stroke();
      txt(back ? "BET" : "YES / NO", 0, 20, F.num(back ? 110 : 80), C.t1, "center");
      txt(back ? "needs a Spanish licence" : "prediction contract", 0, 88, F.ui(600, 28), C.t2, "center");
      ctx.restore();
      // live wobble price under it
      ctx.beginPath(); for (let j = 0; j <= 50; j++) { const xx = 240 + j * 12, yy = 720 + Math.sin(t * 3 + j * 0.4) * 14; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
      ctx.strokeStyle = C.pastel[0]; ctx.lineWidth = 4; ctx.stroke();
      const a = seg(t, Q.nol - 0.2, Q.nol + 0.3), b = seg(t, Q.m5b - 0.3, Q.m5b + 0.2);
      txt("No licence cost Kalshi", 540, 880, F.num(56), C.t1, "center", a);
      ctx.save(); ctx.globalAlpha *= b; ctx.translate(540, 1030); const s = 1 + 0.02 * Math.sin(t * 4); ctx.scale(s, s);
      glowText("€5 million", 0, 0, F.num(130), C.acc, C.accGlow, 1); ctx.restore();
      txt("+ a four-year ban", 540, 1120, F.ui(600, 32), C.t2, "center", b);
      ctx.restore();
    },
    // 11: CTA — check it's licensed where you live; send to a friend who trades predictions
    11(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(80, 270, 920, 600, 34, 1, 1, C.acc);
      label("before you bet on an app", 540, 340, C.acc, 1, "center");
      const on = inOut(seg(t, Q.check - 0.1, Q.check + 0.5));
      rr(130, 390, 820, 130, 22); ctx.fillStyle = C.s2; ctx.fill();
      txt("Licensed where you live?", 170, 450, F.ui(800, 38), C.t1);
      txt(on > 0.5 ? "check the regulator's register" : "not checked yet", 170, 494, F.ui(500, 28), on > 0.5 ? C.ok : C.t3);
      ctx.save(); ctx.translate(860, 455); ctx.scale(1.3, 1.3); toggle(-42, 0, on, 1); ctx.restore();
      const sk = seg(t, Q.live - 0.4, Q.live + 0.1);
      icon("check", 180, 620, 0.8, C.ok, sk); txt("look for the licence on the site", 230, 634, F.ui(700, 34), C.t1, "left", sk);
      icon("check", 180, 720, 0.8, C.ok, sk); txt("unlicensed apps aren't supervised there", 230, 734, F.ui(600, 30), C.t2, "left", sk);
      txt("18+ · educational, not gambling advice", 540, 830, F.mono(400, 22), C.t3, "center");
      ctx.restore();
      bigChip("↗ SEND TO A FRIEND WHO TRADES PREDICTIONS", 540, 1010, t, pop(t, Q.send - 0.15, 0.45), 30);
      const sp = pop(t, Q.trades - 0.3, 0.4);
      if (sp > 0) txt("bet or trade? the law decides", 540, 1170, F.ui(700, 34), C.n1, "center", clamp(sp));
    },
    // 12: end card — takeaway + follow line (on screen only)
    12(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.5);
      ctx.save(); ctx.globalAlpha = clamp(p) * 0.95;
      const tilt = 0.15 * Math.sin(t * 2);
      glowText("€5m", 540, 520 + Math.sin(t * 2) * 6, F.num(200), C.acc, C.accGlow, 1);
      ctx.restore();
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(80, 700, 920, 550, 36, 1, 1, C.acc);
      label("takeaway", 540, 770, C.acc, 1, "center");
      ["€5 million.", "Was it a bet?"].forEach((s, i) => glowText(s, 540, 870 + i * 90, F.num(72), i ? C.acc : C.t1, null, seg(t, S.t0 + 0.1 + i * 0.3, S.t0 + 0.4 + i * 0.3)));
      ["contract", "licence", "ban"].forEach((s, i) => { const on = Math.floor(t * 2) % 3 === i; chip(s, 540 + (i - 1) * 230, 1060, on ? C.onAcc : C.t2, on ? C.acc : C.s3, 1, "center", 24); });
      txt("Follow for one of these every day", 540, 1170, F.ui(600, 34), C.t1, "center", seg(t, S.t0 + 0.6, S.t0 + 1.0));
      ctx.restore();
      void tilt;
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
