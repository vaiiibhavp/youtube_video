// Night Glow explainer (vertical 1080x1920). Pure Canvas 2D. No presenter. Default style from 2026-12-06. Story: what "real time" means in iGaming analytics (2026-12-10).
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
  const KICKER = "REAL-TIME DATA";            // status pill under the badge
  const WIN_TITLE = "";
  // one two-line headline per scene (line 2 is the accent line)
  const HEAD = [
    ["16 minutes.", "No alert."], ["Never flagged", "as at risk."], ["Real time", "means what?"],
    ["Every tap", "is an event."], ["Latency:", "bet → decision."], ["Fast data", "isn't enough."],
    ["4,800 bets.", "Then 7,000."], ["Reviews were", "manual."], ["Needs real time:", "while you play."],
    ["Can wait:", "the daily batch."], ["Bad data,", "wrong alert."], ["16 minutes", "is one session."],
    ["Gamble online?", "Set a limit first."], ["16 minutes.", "Did anyone notice?"]
  ];
  // pills under the stage: [text, style] with style "dot" | "dark" (amber, active) | "green" | "plain"
  const PILLS = [
    [["UKGC · Oct 2025", "dot"], ["£2,500 loss limit", "plain"]], [["£10m fine", "dot"], ["Platinum Gaming", "plain"]],
    [["Seconds", "dark"], ["Next day", "plain"]], [["Event", "dark"], ["Pipeline", "plain"], ["Score", "plain"]],
    [["Timings are examples", "plain"]], [["Alert ≠ action", "dot"]],
    [["UKGC · Aug 2026", "dot"], ["£609,104", "plain"]], [["Manual reviews", "dot"], ["Not automated", "plain"]],
    [["Loss limits", "dark"], ["Harm signs", "plain"], ["Fraud", "plain"]], [["Finance", "plain"], ["Marketing", "plain"], ["Daily", "dark"]],
    [["Duplicates", "dot"], ["Late events", "plain"]], [["Verdict", "dot"]], [["18+ · not gambling advice", "green"]],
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
  const SCN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };

  // ---------- cue times (shared by picture and sound) ----------
  const Q = {};
  Q.min = wt(0, "minutes", 0.1); Q.fast = wt(0, "fast", 0.3); Q.newp = wt(0, "new", 0.45); Q.past = wt(0, "past", 0.6); Q.lim0 = wt(0, "£2", 0.75); Q.limit0 = wt(0, "limit", 0.9);
  Q.gc = wt(1, "Gambling", 0.1); Q.oper = wt(1, "operator", 0.2); Q.runs = wt(1, "runs", 0.3); Q.never = wt(1, "never", 0.45); Q.risk = wt(1, "risk", 0.55); Q.failing = wt(1, "failing", 0.7); Q.mil = wt(1, "£10", 0.85);
  Q.rt = wt(2, "real-time", 0.2); Q.prob = wt(2, "problem", 0.35); Q.mean = wt(2, "mean", 0.9);
  Q.tap = wt(3, "tap", 0.1); Q.dep = wt(3, "deposit", 0.3); Q.bet = wt(3, "bet,", 0.38); Q.loss = wt(3, "loss", 0.45); Q.flow = wt(3, "flow", 0.6); Q.pipe = wt(3, "pipeline", 0.8); Q.scores = wt(3, "scores", 0.9);
  Q.lat = wt(4, "Latency", 0.05); Q.gap = wt(4, "gap", 0.2); Q.dec = wt(4, "decision", 0.5); Q.sec = wt(4, "Seconds", 0.6); Q.day = wt(4, "day", 0.85);
  Q.fd = wt(5, "fast", 0.1); Q.enough = wt(5, "enough", 0.35); Q.some = wt(5, "Someone", 0.55); Q.act = wt(5, "act", 0.8);
  Q.aug = wt(6, "August", 0.05); Q.qb = wt(6, "QuinnBet", 0.12); Q.pay = wt(6, "pay", 0.25); Q.cust = wt(6, "customer", 0.45); Q.b48 = wt(6, "4,800", 0.6); Q.d1 = wt(6, "day,", 0.7); Q.b70 = wt(6, "7,000", 0.85); Q.next = wt(6, "next", 0.95);
  Q.nof = wt(7, "flagged", 0.1); Q.reg = wt(7, "regulator", 0.3); Q.rev = wt(7, "reviews", 0.5); Q.susp = wt(7, "suspensions", 0.65); Q.man = wt(7, "manual", 0.8); Q.auto = wt(7, "automated", 0.95);
  Q.which = wt(8, "which", 0.05); Q.ll = wt(8, "Loss", 0.4); Q.harm = wt(8, "harm", 0.55); Q.fraud = wt(8, "fraud", 0.7); Q.still = wt(8, "still", 0.85); Q.play = wt(8, "playing", 0.95);
  Q.fin = wt(9, "Finance", 0.05); Q.mkt = wt(9, "marketing", 0.3); Q.wait = wt(9, "wait", 0.6); Q.daily = wt(9, "daily", 0.85);
  Q.data = wt(10, "data", 0.1); Q.right = wt(10, "right", 0.3); Q.dup = wt(10, "duplicated", 0.5); Q.late = wt(10, "late", 0.65); Q.wrong = wt(10, "wrong", 0.85); Q.alert = wt(10, "alert", 0.95);
  Q.so = lines[11].t0; Q.enough11 = wt(11, "enough", 0.3); Q.rt11 = wt(11, "Real", 0.45); Q.acts = wt(11, "acts", 0.7); Q.sess = wt(11, "session", 0.9);
  Q.gam = lines[12].t0; Q.dl = wt(12, "deposit", 0.25); Q.start = wt(12, "start", 0.45); Q.send = wt(12, "send", 0.6); Q.apps = wt(12, "apps", 0.95);
  Q.last = lines[13].t0; Q.notice = wt(13, "notice", 0.9); Q.end = lines[13].t1;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 5 && k !== 11 && k !== 12 && k !== 13) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "grains", { dur: 1.0 }); ev(Q.min, "hit"); ev(Q.newp, "pop"); ev(Q.past, "rise", { dur: 0.6 }); ev(Q.lim0, "alert"); ev(Q.limit0, "tick");
  ev(Q.gc, "pop"); ev(Q.oper, "tick"); ev(Q.runs, "tick"); ev(Q.never, "drawer"); ev(Q.risk, "stamp"); ev(Q.mil, "hit");
  ev(Q.rt, "pop"); ev(Q.prob, "tick"); ev(Q.mean, "chime");
  ev(Q.tap, "pop"); ev(Q.dep, "tick"); ev(Q.bet, "tick"); ev(Q.loss, "tick"); ev(Q.flow, "whoosh"); ev(Q.pipe, "snap"); ev(Q.scores, "rise", { dur: 0.5 });
  ev(Q.lat, "pop"); ev(Q.gap, "rise", { dur: 0.6 }); ev(Q.dec, "snap"); ev(Q.sec, "tick"); ev(Q.day, "drain");
  ev(lines[5].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.fd, "alarm", { dur: 1.0 }); ev(Q.some, "pop"); ev(Q.act, "hit");
  ev(Q.qb, "pop"); ev(Q.pay, "stamp"); ev(Q.cust, "tick"); ev(Q.b48, "grains", { dur: 0.8 }); ev(Q.b70, "grains", { dur: 0.8 }); ev(Q.next, "hit");
  ev(Q.nof, "alert"); ev(Q.rev, "drawer"); ev(Q.susp, "drawer"); ev(Q.man, "stamp"); ev(Q.auto, "lock");
  ev(Q.which, "pop"); ev(Q.ll, "snap"); ev(Q.harm, "snap"); ev(Q.fraud, "snap"); ev(Q.play, "chime");
  ev(Q.fin, "drawer"); ev(Q.mkt, "drawer"); ev(Q.wait, "tick"); ev(Q.daily, "lock");
  ev(Q.dup, "alert"); ev(Q.late, "tick"); ev(Q.wrong, "alarm", { dur: 0.8 });
  ev(lines[11].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.acts, "lock"); ev(Q.sess, "chime");
  ev(Q.gam, "whoosh"); ev(Q.dl, "snap"); ev(Q.send, "pop");
  ev(Q.last, "whoosh"); ev(Q.notice, "chord");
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

  // ---------- scenes ----------
  const scenes = {
    // 0: hook — stopwatch races to 16:00 while losses pass a £2,500 loss limit; no alert
    0(t, S) {
      const run = clamp(t / Math.max(1.4, Q.min + 0.4));
      const secs = 16 * 60 * expOut(run);
      stopwatch(540, 560, 230, secs / 3600 * 3.75, mmss(secs), "MIN SINCE SIGN-UP", 1);
      // loss bar card
      panel(110, 860, 860, 300, 30, 1, 1);
      label("losses since sign-up", 150, 916, C.t3);
      txt("bar is illustrative", 930, 916, F.mono(400, 22), C.t3, "right");
      const bx = 150, bw = 780, by = 960, mx = bx + bw * 0.72;
      rr(bx, by, bw, 56, 16); ctx.fillStyle = C.s3; ctx.fill();
      const f = 0.12 + 0.6 * inOut(seg(t, 0.2, Q.past)) + 0.2 * expOut(seg(t, Q.past, Q.limit0 + 0.4)) + 0.02 * Math.sin(t * 3);
      const over = f > 0.72;
      rr(bx, by, bw * clamp(f, 0.05, 0.98), 56, 16); ctx.fillStyle = over ? C.red : C.acc; ctx.fill();
      ctx.save(); ctx.setLineDash([8, 8]); ctx.strokeStyle = C.t1; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(mx, by - 18); ctx.lineTo(mx, by + 74); ctx.stroke(); ctx.restore();
      const lp = pop(t, Q.lim0 - 0.2, 0.35);
      txt("£2,500 loss limit", mx, by + 116, F.ui(700, 30), C.t1, "center", clamp(lp));
      // alert: none
      const np = pop(t, Q.limit0, 0.4);
      bell(220, 1100, 0.55, C.t3, clamp(np) * 0.9, true);
      if (np > 0) chip("NO ALERT", 270, 1104, "#FFFFFF", C.red, clamp(np), "left", 24);
      SRC("UK GAMBLING COMMISSION · OCT 2025", 540, 1250, 1, "center");
    },
    // 1: the regulator's finding: never flagged as at risk; part of a £10m fine
    1(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(110, 270, 860, 620, 30, 1, 1);
      label("regulator's finding · case file", 150, 330, C.t3);
      const rows = [
        ["Operator", "runs unibet.co.uk", Q.oper, C.t1],
        ["Account age", "16 minutes", S.t0 + 0.3, C.t1],
        ["£2,500 loss limit", "exceeded", S.t0 + 0.5, C.red],
        ["Flagged as at risk?", "NO", Q.never, C.red]
      ];
      rows.forEach(([k, v, at, col], i) => {
        const q = pop(t, at, 0.35); if (q <= 0) return;
        const y = 380 + i * 112;
        ctx.save(); ctx.globalAlpha *= clamp(q);
        rr(150, y, 780, 92, 18); ctx.fillStyle = i === 3 ? C.redDim : C.s2; ctx.fill();
        txt(k, 180, y + 58, F.ui(600, 32), C.t2);
        txt(v, 900, y + 58, F.ui(800, 34), col, "right");
        ctx.restore();
      });
      // scan line
      const sy = 380 + ((t * 0.5) % 1) * 448;
      ctx.fillStyle = "rgba(91,124,250,0.10)"; ctx.fillRect(150, sy, 780, 6);
      stamp("NOT FLAGGED", 540, 850, C.red, seg(t, Q.risk - 0.1, Q.risk + 0.25), -0.08, 34);
      ctx.restore();
      const mp = 0.25 + 0.75 * clamp(pop(t, Q.mil - 0.2, 0.5));
      ctx.save(); ctx.globalAlpha = clamp(p) * mp;
      glowText("£10m", 330, 1100, F.num(160), C.acc, C.accGlow, 1);
      txt("total fine", 560, 1046, F.ui(700, 36), C.n1, "left", 1);
      txt("AML + safer gambling failings", 560, 1092, F.ui(500, 28), C.n2, "left", 1);
      ctx.restore();
      SRC("UK GAMBLING COMMISSION · ITV NEWS · OCT 2025", 540, 1250, clamp(p), "center");
    },
    // 2: what does real time mean? seconds vs next day
    2(t, S) {
      const qp = pop(t, S.t0 + 0.1, 0.45);
      glowText("real time = ?", 540, 400, F.num(110), C.acc, C.accGlow, clamp(qp));
      const cards = [["while you play", "seconds", S.t0 + 0.3, 130], ["next morning", "a day later", Q.mean - 0.4, 570]];
      cards.forEach(([top, big, at, x], i) => {
        const q = i ? 0.3 + 0.7 * clamp(pop(t, at, 0.4)) : pop(t, at, 0.4); if (q <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(q);
        panel(x, 520, 380, 560, 30, 1, 1, i === 0 ? C.acc : null);
        label(top, x + 190, 580, C.t3, 1, "center");
        if (i === 0) {
          // fast clock: hand spinning
          const cx = x + 190, cy = 760, an = t * 6;
          ctx.beginPath(); ctx.arc(cx, cy, 100, 0, 7); ctx.lineWidth = 8; ctx.strokeStyle = C.t1; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(an) * 80, cy + Math.sin(an) * 80); ctx.lineWidth = 8; ctx.strokeStyle = C.acc; ctx.lineCap = "round"; ctx.stroke();
          dot(cx, cy, 10, C.t1);
        } else {
          // calendar page flipping
          const cx = x + 190, cy = 760, fl = (t * 0.6) % 1;
          rr(cx - 100, cy - 100, 200, 200, 20); ctx.fillStyle = C.s3; ctx.fill();
          rr(cx - 100, cy - 100, 200, 56, 20); ctx.fillStyle = C.red; ctx.fill(); ctx.fillRect(cx - 100, cy - 64, 200, 20);
          txt(fl < 0.5 ? "TODAY" : "TOMORROW", cx, cy - 60, F.mono(500, 20), "#FFFFFF", "center");
          txt(fl < 0.5 ? "1" : "2", cx, cy + 66, F.num(96), C.t1, "center");
        }
        txt(big, x + 190, 980, F.num(56), i === 0 ? C.t1 : C.t2, "center");
        txt("example", x + 190, 1036, F.mono(400, 22), C.t3, "center");
        ctx.restore();
      });
      const rp = pop(t, Q.rt - 0.1, 0.4);
      if (rp > 0) chip("a real-time problem", 540, 1180 + Math.sin(t * 2) * 3, C.onAcc, C.acc, clamp(rp), "center", 26);
    },
    // 3: every tap is an event -> pipeline -> score
    3(t, S) {
      const hp = pop(t, S.t0 + 0.05, 0.4);
      glowText("1 tap = 1 event", 540, 360, F.num(84), C.acc, C.accGlow, clamp(hp));
      const ev3 = [["deposit", C.pastel[0], Q.dep], ["bet", C.pastel[4], Q.bet], ["loss", C.pastel[1], Q.loss]];
      ev3.forEach(([s, col, at], i) => {
        const q = pop(t, at - 0.15, 0.35); if (q <= 0) return;
        const y = 470 + i * 130;
        ctx.save(); ctx.globalAlpha *= clamp(q);
        panel(80, y, 250, 100, 24, 1, 1);
        dot(124, y + 50, 14, col); txt(s, 154, y + 62, F.ui(700, 34), C.t1);
        ctx.restore();
      });
      // pipe
      const pp = expOut(seg(t, Q.flow - 0.2, Q.pipe));
      if (pp > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(pp * 1.5);
        rr(380, 580, 320 * pp, 90, 45); ctx.fillStyle = "rgba(255,255,255,0.10)"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.stroke();
        txt("PIPELINE", 540, 560, F.mono(500, 24), C.n2, "center", 1, 3);
        ctx.restore();
        ev3.forEach(([s, col], i) => { const y0 = 520 + i * 130; packet(330, y0, 420, 625, t + i * 0.2, 0.9, col, null, 2); });
        packet(420, 625, 700, 625, t, 1.2, C.acc, C.accGlow, 4);
      }
      // score node
      const sp = pop(t, Q.pipe + 0.1, 0.4);
      if (sp > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(sp);
        panel(730, 500, 270, 250, 28, 1, 1, C.acc);
        label("risk score", 865, 556, C.t3, 1, "center");
        const v = Math.round(40 + 30 * (0.5 + 0.5 * Math.sin(t * 2.3)) + 20 * seg(t, Q.scores, Q.scores + 1.5));
        txt(String(v), 865, 680, F.num(100), C.t1, "center");
        txt("example", 865, 726, F.mono(400, 20), C.t3, "center");
        ctx.restore();
      }
      // event log, scrolling
      const lp = pop(t, S.t0 + 0.4, 0.4);
      if (lp > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(lp);
        panel(80, 870, 920, 380, 28, 1, 1);
        label("event log · example", 120, 924, C.t3);
        ctx.save(); rr(100, 944, 880, 290, 12); ctx.clip();
        const off = (t * 70) % 76, base = Math.floor(t * 70 / 76);
        for (let r = 0; r < 5; r++) {
          const n = base + r, e = EVN[n % EVN.length];
          const sec = 7 + ((n * 3) % 50), ms = Math.floor(rnd(n) * 999);
          evRow(110, 950 + r * 76 - off, 860, e[0], "14:02:" + String(sec).padStart(2, "0") + "." + String(ms).padStart(3, "0"), e[1], 1);
        }
        ctx.restore(); ctx.restore();
      }
    },
    // 4: latency = gap between the bet and the decision; seconds vs a day (example timings)
    4(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(80, 290, 920, 330, 30, 1, 1);
      label("latency", 540, 350, C.acc, 1, "center");
      const x1 = 180, x2 = 900, y = 470;
      dot(x1, y, 16, C.t1); txt("bet", x1, y + 70, F.ui(700, 32), C.t1, "center");
      const dk = seg(t, Q.dec - 0.3, Q.dec + 0.1);
      dot(x2, y, 16, dk > 0.5 ? C.acc : C.s4); txt("decision", x2, y + 70, F.ui(700, 32), C.t1, "center", 0.4 + 0.6 * dk);
      const gk = inOut(seg(t, Q.gap - 0.1, Q.dec));
      ctx.save(); ctx.setLineDash([10, 10]); ctx.strokeStyle = C.line; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x1 + 20, y); ctx.lineTo(x2 - 20, y); ctx.stroke(); ctx.restore();
      if (gk > 0) { ctx.strokeStyle = C.acc; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x1 + 20, y); ctx.lineTo(lerp(x1 + 20, x2 - 20, gk), y); ctx.stroke(); }
      const mv = ((t - S.t0) * 0.7) % 1; dot(lerp(x1, x2, mv), y, 10, C.acc, C.accGlow);
      txt("← the gap →", 540, y - 30, F.mono(500, 26), C.t2, "center", clamp(gk * 2));
      ctx.restore();
      // two rows: seconds vs a day
      const rows = [["real-time check", "seconds", Q.sec, 0.06, C.acc], ["daily report", "~1 day", Q.day, 0.95, C.t3]];
      rows.forEach(([nm, v, at, frac, col], i) => {
        const q = pop(t, at - 0.2, 0.4);
        const y0 = 700 + i * 250;
        ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * clamp(q);
        panel(80, y0, 920, 200, 28, 1, 1, q > 0.5 && i === 0 ? C.acc : null);
        txt(nm, 120, y0 + 64, F.ui(700, 34), C.t1);
        rr(120, y0 + 100, 760, 50, 14); ctx.fillStyle = C.s3; ctx.fill();
        const fk = frac * expOut(seg(t, at, at + (i ? 1.4 : 0.3)));
        rr(120, y0 + 100, Math.max(24, 760 * fk), 50, 14); ctx.fillStyle = col; ctx.fill();
        txt(v, 960, y0 + 64, F.num(44), i ? C.t2 : C.acc, "right", clamp(q));
        ctx.restore();
      });
      label("timings are examples", 540, 1240, C.n3, 1, "center");
    },
    // 5: turn — fast data isn't enough; someone has to act
    5(t, S) {
      const ap = pop(t, S.t0 + 0.4, 0.45);
      if (ap > 0) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 6);
        ctx.save(); ctx.globalAlpha = clamp(ap);
        ctx.shadowColor = C.redGlow; ctx.shadowBlur = 30 + 20 * pulse;
        panel(140, 300, 800, 240, 30, 1, 1, C.red);
        ctx.restore();
        ctx.save(); ctx.globalAlpha = clamp(ap);
        bell(240, 420, 0.75, C.red, 1);
        txt("ALERT", 330, 400, F.mono(500, 28), C.red, "left", 1, 3);
        txt("player may be at risk", 330, 456, F.ui(700, 40), C.t1);
        txt("example", 900, 510, F.mono(400, 20), C.t3, "right");
        ctx.restore();
      }
      // arrow down to "someone"
      const ak = seg(t, Q.enough, Q.some);
      arrow(540, 660, 540, 760, ak, "rgba(255,255,255,0.6)", 6);
      const sp = pop(t, Q.some - 0.1, 0.4);
      if (sp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(sp);
        ctx.beginPath(); ctx.arc(540, 900, 120, 0, 7); ctx.fillStyle = "rgba(255,255,255,0.95)"; ctx.fill();
        ctx.save(); ctx.setLineDash([14, 12]); ctx.lineDashOffset = -t * 30; ctx.beginPath(); ctx.arc(540, 900, 146, 0, 7); ctx.strokeStyle = C.acc; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
        icon("user", 540, 900, 1.5, C.t1);
        ctx.restore();
      }
      const cp = pop(t, Q.act - 0.1, 0.4);
      if (cp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(cp);
        const s = 1 + 0.04 * Math.sin(t * 5);
        ctx.translate(540, 1140); ctx.scale(s, s);
        rr(-220, -50, 440, 100, 50); ctx.fillStyle = C.acc; ctx.shadowColor = C.accGlow; ctx.shadowBlur = 30; ctx.fill();
        ctx.shadowBlur = 0; txt("ACT ON IT", 0, 16, F.num(48), C.onAcc, "center");
        ctx.restore();
      }
      if (ap > 0) txt("data ≠ action", 540, 620, F.ui(700, 34), C.n2, "center", clamp(seg(t, Q.enough - 0.2, Q.enough + 0.3)));
    },
    // 6: QuinnBet — about 4,800 bets in one day, 7,000 the next, not flagged; £609,104
    6(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(80, 270, 920, 170, 28, 1, 1);
      label("UKGC settlement · Aug 2026", 120, 326, C.t3);
      txt("QuinnBet", 120, 398, F.ui(800, 44), C.t1);
      const pk = seg(t, Q.pay - 0.1, Q.pay + 0.8);
      txt(scramble("£609,104", pk, 11), 960, 398, F.num(54), pk > 0 ? C.t1 : C.t3, "right", 0.3 + 0.7 * clamp(pk * 2));
      ctx.restore();
      const cp = pop(t, Q.cust - 0.1, 0.4);
      label("one customer · bets per day", 540, 520, C.n2, 0.5 + 0.5 * clamp(cp), "center");
      const bars = [["day 1", 4800, Q.b48], ["day 2", 7000, Q.b70]];
      bars.forEach(([d, v, at], i) => {
        const x = 230 + i * 380, base = 1170, hmax = 520;
        const k = expOut(seg(t, at - 0.1, at + 0.9));
        ctx.save(); ctx.globalAlpha *= 0.6 + 0.4 * clamp(cp);
        rr(x - 110, base - hmax, 220, hmax, 22); ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fill();
        if (k < 1) {
          // bets streaming in, waiting to be counted
          for (let j = 0; j < 7; j++) { const ph = (t * 0.45 + j / 7 + i * 0.3) % 1; dot(x - 70 + rnd(j + i * 9) * 140, base - 20 - ph * (hmax - 40), 8, i ? C.acc : "#FFD27A", null); }
          if (k <= 0) txt("? bets", x, base - hmax / 2, F.num(52), C.n2, "center", 0.8);
        }
        if (k > 0) {
          const h = hmax * v / 7000 * k;
          ctx.shadowColor = C.accGlow; ctx.shadowBlur = 26;
          rr(x - 110, base - h, 220, h, 22); ctx.fillStyle = i ? C.acc : "#FFD27A"; ctx.fill(); ctx.shadowBlur = 0;
          glowText((i ? "" : "~") + Math.round(v * k).toLocaleString("en-GB"), x, base - h - 30, F.num(72), C.acc, C.accGlow, 1);
        }
        txt(d, x, base + 56, F.ui(700, 32), C.n1, "center");
        ctx.restore();
      });
      const np = pop(t, Q.next + 0.1, 0.4);
      if (np > 0) chip("NOT FLAGGED", 540, 1250 - 2 + Math.sin(t * 3) * 2, "#FFFFFF", C.red, clamp(np), "center", 24);
      else SRC("UK GAMBLING COMMISSION · iGB · AUG 2026", 540, 1250, clamp(p), "center");
    },
    // 7: the regulator found reviews and suspensions were manual, not automated
    7(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(80, 270, 920, 640, 30, 1, 1);
      label("risk controls · what the regulator found", 120, 330, C.t3);
      const rows = [["High bet count flagged", Q.nof, "no"], ["Reviews", Q.rev, "manual"], ["Account suspension", Q.susp, "manual"], ["Automated", Q.auto, "off"]];
      rows.forEach(([nm, at, v], i) => {
        const y = 400 + i * 104, q = seg(t, at - 0.2, at + 0.3);
        rr(120, y - 44, 840, 88, 18); ctx.fillStyle = q > 0.5 ? C.redDim : C.s2; ctx.fill();
        txt(nm, 150, y + 12, F.ui(600, 32), C.t1);
        if (v === "manual") { txt(q > 0.5 ? "manual" : "…", 920, y + 12, F.ui(800, 32), q > 0.5 ? C.red : C.t3, "right"); }
        else { toggle(830, y, 1 - inOut(q), 1, q > 0.5); }
      });
      stamp("NOT AUTOMATED", 540, 850, C.red, seg(t, Q.auto - 0.05, Q.auto + 0.3), -0.05, 34);
      ctx.restore();
      // review queue piling up
      const qp = pop(t, Q.reg - 0.2, 0.4);
      if (qp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(qp);
        txt("review queue", 120, 975, F.ui(700, 32), C.n1);
        const n = Math.min(9, 2 + Math.floor((t - Q.reg) * 2.2));
        for (let i = 0; i < n; i++) {
          const x = 120 + i * 96, y = 1000 + Math.sin(t * 2 + i) * 4;
          rr(x, y, 80, 110, 12); ctx.fillStyle = "rgba(255,255,255,0.92)"; ctx.fill();
          ctx.fillStyle = C.s4; ctx.fillRect(x + 14, y + 24, 52, 6); ctx.fillRect(x + 14, y + 44, 40, 6); ctx.fillRect(x + 14, y + 64, 48, 6);
          dot(x + 40, y + 92, 7, C.red);
        }
        txt("waiting for a person · example", 120, 1160, F.mono(400, 24), C.n2);
        ctx.restore();
      }
      SRC("UK GAMBLING COMMISSION · AUG 2026", 540, 1250, clamp(p), "center");
    },
    // 8: real time needed: loss limits, harm signs, fraud checks — while the player is playing
    8(t, S) {
      const lp = pop(t, S.t0 + 0.05, 0.4);
      if (lp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(lp);
        panel(80, 270, 920, 150, 28, 1, 1, C.acc);
        dot(140, 345, 14 + Math.sin(t * 6) * 3, C.red, C.redGlow);
        txt("LIVE SESSION", 176, 356, F.mono(500, 30), C.t1, "left", 1, 3);
        txt(mmss((t - S.t0) * 60 + 240), 960, 362, F.num(56), C.t1, "right");
        ctx.restore();
      }
      const rows = [["Loss limits", "block the next bet", Q.ll], ["Harm signs", "prompt or pause", Q.harm], ["Fraud checks", "hold the payment", Q.fraud]];
      rows.forEach(([nm, sub, at], i) => {
        const q = pop(t, at - 0.15, 0.4);
        const y = 480 + i * 230;
        ctx.save(); ctx.globalAlpha *= 0.6 + 0.4 * clamp(q);
        panel(80, y, 920, 200, 28, 1, 1, q > 0.5 ? C.acc : null);
        txt(nm, 130, y + 86, F.ui(800, 44), C.t1);
        txt(sub + " · example", 130, y + 142, F.ui(500, 28), C.t2);
        if (q > 0.3) chip("⚡ NOW", 830, y + 100, C.onAcc, C.acc, clamp(q), "left", 26);
        // sparkline
        ctx.beginPath(); for (let j = 0; j <= 30; j++) { const xx = 540 + j * 8, yy = y + 100 + Math.sin(t * 4 + j * 0.6 + i) * 22 * rnd(j + i * 40); j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
        ctx.strokeStyle = C.pastel[i]; ctx.lineWidth = 4; ctx.stroke();
        ctx.restore();
      });
    },
    // 9: can wait: finance reports and marketing -> daily batch
    9(t, S) {
      const items = [["Finance reports", "doc", Q.fin], ["Marketing", "mail", Q.mkt]];
      items.forEach(([nm, ic, at], i) => {
        const q = pop(t, at - 0.1, 0.4);
        const into = inOut(seg(t, Q.wait - 0.2 + i * 0.25, Q.wait + 0.5 + i * 0.25));
        const x = lerp(80 + i * 470, 290 + i * 120, into * 0), y = lerp(300, 300, into);
        ctx.save(); ctx.globalAlpha *= clamp(q) * (1 - 0.55 * into);
        panel(80 + i * 470, 300, 450, 220, 28, 1, 1);
        icon2(ic, 160 + i * 470, 410, 0.6, C.t1);
        txt(nm, 230 + i * 470, 424, F.ui(700, 36), C.t1);
        ctx.restore();
        if (into > 0 && into < 1) dot(lerp(305 + i * 470, 540, into), lerp(520, 760, into), 12, C.acc, C.accGlow);
      });
      // batch box with clock
      const bp = pop(t, S.t0 + 0.3, 0.45);
      if (bp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(bp);
        panel(190, 640, 700, 470, 32, 1, 1, seg(t, Q.daily - 0.2, Q.daily) > 0.5 ? C.acc : null);
        label("daily batch", 540, 700, C.t3, 1, "center");
        const cx = 400, cy = 880, an = t * 0.9;
        ctx.beginPath(); ctx.arc(cx, cy, 110, 0, 7); ctx.lineWidth = 8; ctx.strokeStyle = C.t1; ctx.stroke();
        ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(an) * 85, cy + Math.sin(an) * 85); ctx.strokeStyle = C.acc; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(an / 12) * 55, cy + Math.sin(an / 12) * 55); ctx.strokeStyle = C.t1; ctx.stroke();
        txt("runs once", 560, 860, F.ui(700, 38), C.t1);
        txt("a day", 560, 910, F.ui(700, 38), C.t1);
        txt("e.g. 06:00", 560, 960, F.mono(400, 26), C.t3);
        ctx.restore();
      }
      const wp = pop(t, Q.wait, 0.4);
      if (wp > 0) chip("CAN WAIT", 540, 1190 + Math.sin(t * 2) * 3, C.onAcc, C.acc, clamp(wp), "center", 28);
    },
    // 10: data quality — a duplicated or late event fires the wrong alert
    10(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(80, 270, 920, 600, 30, 1, 1);
      label("incoming events · example", 120, 330, C.t3);
      const R = [["bet_placed", "14:02:07.312", C.pastel[4]], ["bet_settled", "14:02:09.040", C.pastel[2]], ["bet_settled", "14:02:09.040", C.pastel[2], "DUPLICATE", Q.dup], ["deposit", "14:01:58.775", C.pastel[0], "LATE", Q.late], ["bet_placed", "14:02:11.506", C.pastel[4]]];
      R.forEach(([nm, ts, col, tag, at], i) => {
        const q = pop(t, S.t0 + 0.15 + i * 0.18, 0.3);
        const on = tag && t >= at - 0.1;
        const shake = on ? Math.sin(t * 40) * 3 * (1 - seg(t, at, at + 0.4)) : 0;
        evRow(120 + shake, 360 + i * 96, 840, nm, ts, col, q, on ? tag : null, tag === "LATE" ? C.acc : C.red);
      });
      ctx.restore();
      // wrong alert
      const wp = pop(t, Q.wrong - 0.1, 0.4);
      ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * clamp(wp);
      panel(200, 940, 680, 230, 30, 1, 1, wp > 0.5 ? C.red : null);
      bell(310, 1055, 0.7, wp > 0.5 ? C.red : C.t3, 1);
      ctx.save(); ctx.translate(310, 1055); ctx.rotate(Math.sin(t * 18) * 0.2 * clamp(wp)); ctx.restore();
      txt(wp > 0.5 ? "wrong alert" : "alert", 400, 1046, F.ui(800, 44), wp > 0.5 ? C.red : C.t2);
      txt("bets counted twice · example", 400, 1096, F.ui(500, 26), C.t2, "left", clamp(wp));
      ctx.restore();
    },
    // 11: verdict (live) — 16 minutes is one session; act before it ends
    11(t, S) {
      const vp = pop(t, S.t0 + 0.1, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(vp);
      panel(80, 270, 920, 980, 34, 1, 1, C.acc);
      label("verdict", 540, 340, C.acc, 1, "center");
      // session bar, looping 0 -> 16:00
      const loop = ((t - S.t0) / 3.2) % 1, secs = 16 * 60 * loop;
      txt("one session", 140, 430, F.ui(700, 34), C.t1);
      txt(mmss(secs), 940, 434, F.num(54), C.t1, "right");
      rr(140, 470, 800, 60, 18); ctx.fillStyle = C.s3; ctx.fill();
      rr(140, 470, Math.max(30, 800 * loop), 60, 18); ctx.fillStyle = C.acc; ctx.fill();
      const ak = seg(t, Q.acts - 0.2, Q.acts + 0.3);
      // the "act" point: early in the session
      const ax = 140 + 800 * 0.3;
      ctx.save(); ctx.setLineDash([8, 8]); ctx.strokeStyle = C.ok; ctx.lineWidth = 4; ctx.globalAlpha *= clamp(ak * 2); ctx.beginPath(); ctx.moveTo(ax, 450); ctx.lineTo(ax, 560); ctx.stroke(); ctx.restore();
      txt("act here", ax, 600, F.mono(500, 26), C.ok, "center", clamp(ak * 2));
      txt("example", 940, 600, F.mono(400, 22), C.t3, "right");
      const a = seg(t, Q.so + 0.2, Q.so + 0.7), b = seg(t, Q.rt11 - 0.2, Q.rt11 + 0.3), c = seg(t, Q.acts - 0.2, Q.acts + 0.3);
      txt("16 minutes was enough.", 540, 760, F.num(66), C.t1, "center", a);
      txt("Real time means", 540, 900, F.num(60), C.t1, "center", b);
      glowText("acting before", 540, 990, F.num(76), C.acc, C.accGlow, b);
      glowText("the session ends.", 540, 1080, F.num(76), C.acc, C.accGlow, c);
      ctx.restore();
    },
    // 12: CTA — set a deposit limit before you start; send to a friend who builds betting apps
    12(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(80, 270, 920, 600, 34, 1, 1, C.acc);
      label("for players · account settings", 540, 340, C.acc, 1, "center");
      const on = inOut(seg(t, Q.dl - 0.1, Q.dl + 0.4));
      rr(130, 390, 820, 130, 22); ctx.fillStyle = C.s2; ctx.fill();
      txt("Deposit limit", 170, 450, F.ui(800, 40), C.t1);
      txt(on > 0.5 ? "on · you pick the amount" : "off", 170, 494, F.ui(500, 28), on > 0.5 ? C.ok : C.t3);
      ctx.save(); ctx.translate(820, 455); ctx.scale(1.4, 1.4); toggle(-42, 0, on, 1); ctx.restore();
      const sk = seg(t, Q.start - 0.2, Q.start + 0.3);
      icon("check", 180, 620, 0.8, C.ok, sk); txt("set it before you start", 230, 634, F.ui(700, 38), C.t1, "left", sk);
      icon("check", 180, 720, 0.8, C.ok, sk); txt("not in the middle of a session", 230, 734, F.ui(600, 34), C.t2, "left", sk);
      txt("18+ · educational, not gambling advice", 540, 830, F.mono(400, 22), C.t3, "center");
      ctx.restore();
      const cp = pop(t, Q.send - 0.15, 0.45);
      if (cp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(cp);
        const s = 1 + 0.03 * Math.sin(t * 5);
        ctx.translate(540, 1010); ctx.scale(s, s);
        ctx.font = F.ui(800, 32); const w = ctx.measureText("↗ SEND TO A FRIEND WHO BUILDS BETTING APPS").width + 70;
        rr(-w / 2, -50, w, 100, 50); ctx.fillStyle = C.acc; ctx.shadowColor = C.accGlow; ctx.shadowBlur = 30; ctx.fill(); ctx.shadowBlur = 0;
        txt("↗ SEND TO A FRIEND WHO BUILDS BETTING APPS", 0, 12, F.ui(800, 32), C.onAcc, "center");
        ctx.restore();
      }
      const sp = pop(t, Q.apps - 0.3, 0.4);
      if (sp > 0) txt("the first 16 minutes matter", 540, 1170, F.ui(700, 34), C.n1, "center", clamp(sp));
    },
    // 13: end card — takeaway + follow line (on screen only)
    13(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.5);
      stopwatch(540, 470, 150, ((t - S.t0) / 4) % 1, "16:00", null, clamp(p) * 0.9);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(80, 700, 920, 550, 36, 1, 1, C.acc);
      label("takeaway", 540, 770, C.acc, 1, "center");
      ["16 minutes.", "Did anyone notice?"].forEach((s, i) => glowText(s, 540, 870 + i * 90, F.num(72), i ? C.acc : C.t1, i ? C.accGlow : "rgba(255,255,255,0.2)", seg(t, S.t0 + 0.1 + i * 0.3, S.t0 + 0.4 + i * 0.3)));
      ["event", "latency", "action"].forEach((s, i) => { const on = Math.floor(t * 2) % 3 === i; chip(s, 540 + (i - 1) * 230, 1060, on ? C.onAcc : C.t2, on ? C.acc : C.s3, 1, "center", 24); });
      txt("Follow for one of these every day", 540, 1170, F.ui(600, 34), C.t1, "center", seg(t, S.t0 + 0.6, S.t0 + 1.0));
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
