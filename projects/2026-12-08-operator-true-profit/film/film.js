// Night Glow explainer (vertical 1080x1920). Pure Canvas 2D. No presenter. Default style from 2026-12-06. Story: why operators struggle to see real profit (2026-12-08).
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
  const KICKER = "OPERATOR ECONOMICS";        // status pill under the badge
  const WIN_TITLE = "";
  // one two-line headline per scene (line 2 is the accent line); <= ~16 chars per line reads best
  const HEAD = [
    ["What players lose", "isn't profit."], ["Tax: 21% → 40%", "since April 2026."], ["Tax is easy.", "The rest isn't."],
    ["Start with GGR:", "stakes − winnings."], ["Every £100,", "then deductions."], ["Every cost,", "another system."],
    ["Even NGR", "isn't one number."], ["Same player,", "two answers."], ["40% is visible.", "Profit isn't."],
    ["Ask for profit", "per player."], ["Players lose.", "Casinos keep a fraction."]
  ];
  // pills under the stage: [text, style] with style "dot" | "dark" (amber, active) | "green" | "plain"
  const PILLS = [
    [["GB remote gaming duty", "dot"], ["40% from Apr 2026", "dark"]],
    [["21% → 40%", "dark"], ["Flutter estimate", "plain"]],
    [["The turn", "dot"]],
    [["GGR", "dark"], ["Stakes − winnings", "plain"]],
    [["Example: £100 GGR", "dot"]],
    [["4 sources", "dot"], ["4 formats", "plain"]],
    [["Contract A", "plain"], ["Contract B", "plain"]],
    [["Example player", "dot"]],
    [["Verdict", "dot"]],
    [["18+", "green"], ["For iGaming teams", "dot"]],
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
  const SCN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };

  // ---------- cue times (shared by picture and sound) ----------
  const Q = {};
  Q.think = wt(0, "think", 0.1); Q.lose = wt(0, "lose", 0.35); Q.brit = wt(0, "Britain", 0.5); Q.p40 = wt(0, "40%", 0.65); Q.tax0 = wt(0, "tax", 0.85);
  Q.rgd = wt(1, "Remote", 0); Q.p21 = wt(1, "21%", 0.2); Q.p40b = wt(1, "40%", 0.3); Q.apr = wt(1, "April", 0.4); Q.flu = wt(1, "Flutter", 0.5); Q.m320 = wt(1, "$320", 0.6); Q.mit = wt(1, "mitigation", 0.9);
  Q.easy = wt(2, "easy", 0.3); Q.hard = wt(2, "hard", 0.6); Q.after = wt(2, "after", 0.9);
  Q.ggr = wt(3, "gross", 0.1); Q.stakes = wt(3, "stakes", 0.4); Q.minus = wt(3, "minus", 0.5); Q.win = wt(3, "winnings", 0.6); Q.head = wt(3, "headline", 0.85);
  Q.ded = wt(4, "deductions", 0.1); Q.bon = wt(4, "Bonuses", 0.2); Q.prov = wt(4, "providers", 0.4); Q.pay = wt(4, "Payment", 0.75); Q.aff = wt(4, "Affiliates", 0.9);
  Q.sys = wt(5, "system", 0.4); Q.inv = wt(5, "invoice", 0.7); Q.fmt = wt(5, "format", 0.8); Q.timing = wt(5, "timing", 0.95);
  Q.net = wt(6, "net", 0.1); Q.one = wt(6, "one", 0.3); Q.contract = wt(6, "contract", 0.6); Q.ngr = wt(6, "NGR", 0.8); Q.diff = wt(6, "differently", 0.95);
  Q.player = wt(7, "player", 0.2); Q.prof = wt(7, "profitable", 0.4); Q.lose7 = wt(7, "lose", 0.75); Q.another = wt(7, "another", 0.95);
  Q.so = lines[8].t0; Q.sees = wt(8, "sees", 0.4); Q.real = wt(8, "Real", 0.55); Q.left = wt(8, "left", 0.85); Q.inv8 = wt(8, "invoice", 0.95);
  Q.go = lines[9].t0; Q.ask = wt(9, "Ask", 0.15); Q.ppp = wt(9, "per", 0.3); Q.cost = wt(9, "cost", 0.5); Q.send = wt(9, "Send", 0.6); Q.coll = wt(9, "colleague", 0.8);
  Q.last = lines[10].t0; Q.keep = wt(10, "keep", 0.6); Q.frac = wt(10, "fraction", 0.85); Q.end = lines[10].t1;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 2 && k !== 8 && k !== 9 && k !== 10) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 0.8 }); for (let i = 0; i < 8; i++) ev(0.3 + i * 0.28, "tick"); ev(Q.p40, "hit"); ev(Q.p40 + 0.15, "drain"); ev(Q.tax0, "stamp");
  ev(Q.p21, "pop"); ev(Q.p40b, "rise", { dur: 0.5 }); ev(Q.apr, "stamp"); ev(Q.m320, "grains", { dur: 0.9 }); ev(Q.m320 + 0.9, "hit");
  ev(lines[2].t0 - 0.6, "freeze", { dur: 0.7 }); ev(Q.easy, "pop"); ev(Q.hard, "alert"); for (let i = 0; i < 4; i++) ev(Q.after + i * 0.15, "tick");
  ev(Q.stakes, "pop"); ev(Q.win, "drain"); ev(Q.head, "chime");
  ev(Q.ded, "drawer"); ev(Q.bon, "drain"); ev(Q.prov, "drain"); ev(Q.pay, "drain"); ev(Q.aff, "drain"); ev(Q.aff + 0.8, "hit");
  ev(Q.sys, "pop"); ev(Q.inv, "tick"); ev(Q.fmt, "tick"); ev(Q.timing, "alarm", { dur: 0.6 });
  ev(Q.net, "pop"); ev(Q.contract, "drawer"); ev(Q.ngr, "snap"); ev(Q.diff, "stamp");
  ev(Q.player, "pop"); ev(Q.prof, "chime"); ev(Q.lose7, "alert");
  ev(lines[8].t0 - 0.6, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.real, "rise", { dur: 0.6 }); ev(Q.left, "lock");
  ev(Q.go, "whoosh"); for (let i = 0; i < 5; i++) ev(Q.ask + 0.3 + i * 0.3, "tick"); ev(Q.cost, "snap"); ev(Q.send, "pop");
  ev(Q.last, "whoosh"); ev(Q.frac, "chord");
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
  function hero(s, x, y, px, a = 1, align = "center", color = "#FFB23E") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.font = F.num(px); ctx.textAlign = align; ctx.letterSpacing = "-2px";
    ctx.shadowColor = C.accGlow; ctx.shadowBlur = 34; ctx.fillStyle = color; ctx.fillText(s, x, y);
    ctx.restore();
  }
  const skyLabel = (s, x, y, a = 1, align = "center", px = 30) => txt(s, x, y, F.ui(600, px), C.n1, align, a);
  function button(s, cx, cy, w, h, fill, color, a = 1, px = 30) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); rr(cx - w / 2, cy - h / 2, w, h, h / 2); ctx.fillStyle = fill; ctx.fill();
    txt(s, cx, cy + px * 0.36, F.ui(700, px), color, "center"); ctx.restore();
  }
  const gbp = (v) => (v < 0 ? "−£" : "£") + Math.abs(Math.round(v)).toLocaleString("en-GB");
  // example cost stack on £100 of GGR (illustrative values, labelled "example" on screen)
  const WF = [["GGR", 100], ["Tax", -40], ["Bonus", -10], ["Games", -12], ["Pay", -3], ["Affil.", -15], ["Left", 20]];
  const WCOL = ["#F7A21B", C.red, "#FF8A65", "#C3A6FF", "#7FD8E8", "#8FB2FF", C.ok];
  // waterfall inside a white card: ks[i] = reveal 0..1 for column i; showLeft = text for the last value
  function waterfall(x0, base, scale, cw, gap, ks, leftTxt) {
    let level = 0;
    WF.forEach(([n, v], i) => {
      const k = clamp(ks[i] || 0), x = x0 + i * (cw + gap);
      let top, bot;
      if (i === 0) { top = v; bot = 0; level = v; }
      else if (i === WF.length - 1) { top = level; bot = 0; }
      else { top = level; bot = level + v; level = bot; }
      txt(n, x + cw / 2, base + 40, F.ui(700, 24), C.t1, "center", 0.4 + 0.6 * k);
      if (k <= 0) return;
      const yT = base - top * scale, yB = base - bot * scale, h = (yB - yT);
      const hk = i === 0 || i === WF.length - 1 ? h * expOut(k) : h * expOut(k);
      const y = i === 0 || i === WF.length - 1 ? yB - hk : yT;
      rr(x, y, cw, Math.max(4, hk), 10); ctx.fillStyle = WCOL[i]; ctx.fill();
      if (i > 0 && i < WF.length - 1) { ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - gap, yT); ctx.lineTo(x, yT); ctx.stroke(); ctx.restore(); }
      const lbl = i === WF.length - 1 ? (leftTxt || gbp(v)) : (i === 0 ? gbp(v) : gbp(v));
      txt(lbl, x + cw / 2, (i === 0 || i === WF.length - 1 ? yT : yT) - 14, F.ui(800, 26), i > 0 && i < WF.length - 1 ? C.red : C.t1, "center", clamp(k * 2));
    });
  }
  // a document / invoice chip with a format tag
  function docCard(x, y, w, h, title, fmt, k, col) {
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(k); ctx.translate(0, (1 - clamp(k)) * 20);
    panel(x, y, w, h, 22, 1);
    icon2("doc", x + 56, y + h / 2, 0.55, C.t1);
    txt(title, x + 104, y + h / 2 - 6, F.ui(800, 30), C.t1);
    rr(x + 104, y + h / 2 + 12, ctx.measureText ? 120 : 120, 34, 10); ctx.fillStyle = col; ctx.fill();
    txt(fmt, x + 164, y + h / 2 + 37, F.mono(500, 22), C.onAcc, "center");
    ctx.restore();
  }

  // ---------- scenes ----------
  const scenes = {
    // 0: hook — what players lose isn't profit; in Britain 40% goes to tax first
    0(t, S) {
      hero("£100", 540, 400, 150, 1);
      txt("what players lose · example", 540, 456, F.mono(500, 26), C.n2, "center");
      panel(90, 500, 900, 220, 30, 1);
      label("stakes − winnings", 130, 552, C.t3);
      // coins dropping into the bar (motion from frame 0)
      for (let i = 0; i < 6; i++) { const ph = (t * 0.9 + i / 6) % 1; dot(180 + i * 140, lerp(470, 600, ph), 12, C.acc, C.accGlow); }
      const sp = inOut(seg(t, Q.p40 - 0.1, Q.p40 + 0.6));
      const bx = 130, bw = 820, cut = bx + bw * 0.6;
      rr(bx, 590, bw * 0.6, 96, 18); ctx.fillStyle = C.acc; ctx.fill();
      txt("operator", bx + 24, 650, F.ui(800, 32), C.onAcc, "left", sp);
      // the 40% slice falls away to TAX
      const dy = sp * 250, dx = sp * 0;
      rr(cut + 8 * sp + dx, 590 + dy, bw * 0.4 - 8 * sp, 96, 18); ctx.fillStyle = sp > 0.5 ? C.red : C.acc; ctx.fill();
      if (sp > 0.5) txt("TAX", cut + 8 + bw * 0.2, 650 + dy, F.ui(800, 34), "#fff", "center", seg(sp, 0.5, 1));
      if (sp > 0) { ctx.save(); ctx.globalAlpha = clamp(sp * 2); ctx.setLineDash([8, 8]); ctx.strokeStyle = C.n2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cut + bw * 0.2, 700); ctx.lineTo(cut + bw * 0.2, 820 + dy * 0); ctx.stroke(); ctx.restore(); }
      hero("40%", 300, 930, 170, seg(t, Q.p40 - 0.1, Q.p40 + 0.3));
      skyLabel("to tax, first", 300, 1000, seg(t, Q.tax0 - 0.2, Q.tax0 + 0.2), "center", 32);
      txt("GB remote gaming duty", 300, 1044, F.mono(400, 22), C.n2, "center", seg(t, Q.tax0, Q.tax0 + 0.3));
      SRC("GOV.UK · CMS LAW · KPMG", 540, 1170, seg(t, Q.brit, Q.brit + 0.5), "center");
    },
    // 1: duty 21% -> 40% from 1 April 2026; Flutter's estimated 2026 hit
    1(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 262, 900, 470, 30, 1);
      label("remote gaming duty", 130, 318, C.t3);
      const base = 660, sc = 6;
      [["Until March 2026", 21, Q.p21], ["From 1 April 2026", 40, Q.p40b]].forEach(([n, v, at], i) => {
        const k = expOut(seg(t, at - 0.15, at + 0.5)), x = 230 + i * 360, h = v * sc * k;
        rr(x, base - h, 220, Math.max(4, h), 16); ctx.fillStyle = i ? C.acc : C.s4; ctx.fill();
        txt(Math.round(v * k) + "%", x + 110, base - h - 18, F.num(64), C.t1, "center", clamp(k * 3));
        txt(n, x + 110, base + 44, F.ui(700, 26), C.t2, "center");
      });
      ctx.restore();
      chip("APRIL 2026", 850, 312, C.onAcc, C.acc, seg(t, Q.apr - 0.1, Q.apr + 0.2), "center", 26);
      const fk = seg(t, Q.m320 - 0.15, Q.m320 + 0.9);
      hero(fk > 0 ? "$" + scramble(String(Math.round(lerp(0, 320, expOut(fk)))).padStart(3, "0"), fk, 4) + "m" : "", 540, 930, 150, clamp(fk * 3));
      skyLabel("Flutter's estimated 2026 hit, before mitigation", 540, 995, seg(t, Q.flu, Q.flu + 0.4), "center", 30);
      txt("adjusted EBITDA · company estimate, Nov 2025", 540, 1040, F.mono(400, 22), C.n2, "center", seg(t, Q.mit, Q.mit + 0.4));
      SRC("GOV.UK · KPMG · FLUTTER · RTÉ", 540, 1170, seg(t, Q.p21, Q.p21 + 0.4), "center");
    },
    // 2: the turn — tax is the easy part; everything after it is hard
    2(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(0, (1 - p) * 30);
      panel(110, 262, 720, 760, 32, 1);
      label("operator P&L · example", 150, 322, C.t3);
      const rows = [["Gaming revenue", "£100", 0], ["Tax", "−£40", 1], ["Bonuses", "?", 2], ["Game providers", "?", 2], ["Payment fees", "?", 2], ["Affiliates", "?", 2]];
      rows.forEach(([a, b, kind], i) => {
        const y = 350 + i * 92, show = kind < 2 ? 1 : seg(t, Q.hard - 0.1 + (i - 2) * 0.18, Q.hard + 0.2 + (i - 2) * 0.18);
        if (show <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(show);
        rr(150, y, 640, 76, 16); ctx.fillStyle = kind === 2 ? C.accDim : C.s2; ctx.fill();
        txt(a, 180, y + 49, F.ui(700, 32), C.t1);
        const shimmer = kind === 2 ? 0.55 + 0.45 * Math.sin(t * 6 + i) : 1;
        txt(b, 760, y + 50, F.num(36), kind === 1 ? C.red : kind === 2 ? "#B86E00" : C.t1, "right", shimmer);
        if (kind === 1 && t > Q.easy) icon("check", 590, y + 38, 0.42, C.ok);
        ctx.restore();
      });
      rr(150, 916, 640, 84, 18); ctx.fillStyle = C.s3; ctx.fill();
      txt("Real profit", 180, 970, F.ui(800, 34), C.t1);
      txt(Math.floor(t * 3) % 2 ? "£ ? ? ?" : "£ ? ?  ?", 760, 972, F.num(40), "#B86E00", "right");
      ctx.restore();
      hero("?", 1000, 640, 240, seg(t, Q.hard - 0.1, Q.hard + 0.3) * (0.8 + 0.2 * Math.sin(t * 4)), "right");
      txt("example values", 540, 1100, F.mono(400, 22), C.n3, "center", clamp(p));
    },
    // 3: GGR = stakes - winnings, the headline number
    3(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 262, 900, 560, 30, 1, 1, t > Q.head ? C.acc : null);
      label("one month · example", 130, 318, C.t3);
      const sk = expOut(seg(t, Q.stakes - 0.1, Q.stakes + 0.7)), wk = expOut(seg(t, Q.win - 0.1, Q.win + 0.7));
      txt("Stakes", 130, 420, F.ui(700, 40), C.t1); txt(gbp(1000 * sk), 950, 424, F.num(64), C.t1, "right");
      txt("− Winnings paid", 130, 530, F.ui(700, 40), C.t1, "left", clamp(wk * 3 + 0.3)); txt(gbp(-900 * wk), 950, 534, F.num(64), C.red, "right", clamp(wk * 3));
      ctx.fillStyle = C.t1; ctx.fillRect(130, 580, 820, 5);
      const gk = seg(t, Q.win + 0.3, Q.win + 0.8);
      txt("= GGR", 130, 690, F.ui(800, 48), C.t1, "left", gk); txt(gbp(100), 950, 700, F.num(96), "#B86E00", "right", gk);
      txt("gross gaming revenue · the base for gaming tax", 130, 780, F.mono(400, 22), C.t2, "left", gk);
      ctx.restore();
      const hk = pop(t, Q.head - 0.15, 0.4);
      if (hk > 0) chip("the headline number", 540, 900 + Math.sin(t * 3) * 3, C.onAcc, C.acc, clamp(hk), "center", 32);
      hero("£100", 540, 1080, 130, gk);
      SRC("HMRC · GAMBLING COMMISSION", 540, 1180, seg(t, Q.stakes, Q.stakes + 0.4), "center");
    },
    // 4: the deductions — waterfall from £100 GGR to what's left (example values)
    4(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 262, 900, 800, 30, 1);
      label("every £100 of GGR · example values", 130, 318, C.t3);
      const ks = [1, seg(t, S.t0 + 0.2, S.t0 + 0.7), seg(t, Q.bon - 0.1, Q.bon + 0.4), seg(t, Q.prov - 0.1, Q.prov + 0.4), seg(t, Q.pay - 0.1, Q.pay + 0.4), seg(t, Q.aff - 0.1, Q.aff + 0.4), seg(t, Q.aff + 0.5, Q.aff + 1.1)];
      waterfall(130, 960, 5.6, 100, 21, ks);
      ctx.restore();
      const lk = seg(t, Q.aff + 0.6, Q.aff + 1.0);
      hero("£20 left", 540, 1150, 96, lk);
      SRC("TRACK360 · BLASK · SCALEO (COST TYPES)", 540, 1225, seg(t, Q.bon, Q.bon + 0.4), "center");
    },
    // 5: every cost sits in a different system, invoice, format and timing
    5(t, S) {
      const D = [["Bonus engine", "export", "#FF9A8B"], ["Game providers", "PDF", "#C3A6FF"], ["Payments", "CSV", "#7FD8E8"], ["Affiliates", "report", "#8FB2FF"]];
      D.forEach(([n, f, col], i) => {
        const x = 90 + (i % 2) * 460, y = 262 + Math.floor(i / 2) * 160, bob = Math.sin(t * 2 + i) * 4;
        docCard(x, y + bob, 440, 140, n, f, pop(t, S.t0 + 0.1 + i * 0.12, 0.4) * (t > Q.inv || i < 2 ? 1 : 0.9), col);
        if (t > Q.sys) packet(x + 220, y + 145, 540, 640, t + i * 0.25, 0.8, col, null, 2);
      });
      const sp = pop(t, Q.sys - 0.2, 0.4);
      if (sp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(sp);
        panel(150, 640, 780, 430, 28, 1, 1, t > Q.timing ? C.red : null);
        label("finance spreadsheet · example", 190, 696, C.t3);
        txt("ours", 700, 740, F.mono(500, 22), C.t3, "right"); txt("theirs", 880, 740, F.mono(500, 22), C.t3, "right");
        [["Bonus cost", "£10", "£10"], ["Provider fees", "£12", "£13.40"], ["Payment fees", "£3", "£3.20"], ["Affiliate fees", "£15", "pending"]].forEach(([a, b, c], i) => {
          const y = 760 + i * 70, bad = b !== c && t > Q.fmt + i * 0.15;
          rr(190, y, 700, 58, 12); ctx.fillStyle = bad ? C.redDim : C.s2; ctx.fill();
          txt(a, 210, y + 39, F.ui(700, 26), C.t1); txt(b, 700, y + 39, F.mono(500, 24), C.t1, "right"); txt(c, 880, y + 39, F.mono(500, 24), bad ? C.red : C.t1, "right");
        });
        ctx.restore();
      }
      stamp("DON'T MATCH", 540, 1128, C.red, seg(t, Q.timing - 0.05, Q.timing + 0.25), -0.05, 44);
      SRC("COGCONNECTED · SCALEO", 540, 1238, seg(t, Q.inv, Q.inv + 0.4), "center");
    },
    // 6: NGR has no single definition — two contracts, two numbers (example)
    6(t, S) {
      const C2 = [["Contract A", "NGR = GGR − bonuses", "£90", Q.contract], ["Contract B", "NGR = GGR − bonuses − tax − fees", "£35", Q.ngr]];
      C2.forEach(([n, f, v, at], i) => {
        const p = pop(t, Math.min(at - 0.3, S.t0 + 0.2 + i * 0.2), 0.4); if (p <= 0) return;
        const x = 90 + i * 460, on = t > at;
        ctx.save(); ctx.globalAlpha = clamp(p) * (on ? 1 : 0.9); ctx.translate(0, Math.sin(t * 2.2 + i * 1.7) * 6);
        panel(x, 262, 440, 420, 28, 1, 1, on ? C.acc : null);
        if (!on) { const sy = 300 + ((t * 0.8 + i * 0.5) % 1) * 340; rr(x + 20, sy, 400, 6, 3); ctx.fillStyle = C.acc; ctx.fill(); }
        icon2("doc", x + 220, 360, 0.8, C.t1);
        txt(n, x + 220, 470, F.ui(800, 38), C.t1, "center");
        const words = f.split(" − ");
        words.forEach((w, j) => txt((j ? "− " : "") + w, x + 220, 530 + j * 38, F.mono(500, 28), C.t2, "center"));
        ctx.restore();
        hero(on ? v : "£ ?", x + 220, 850, 140, on ? seg(t, at, at + 0.4) : 0.35 + 0.25 * Math.sin(t * 5 + i));
        txt("“NGR”", x + 220, 910, F.mono(500, 26), C.n2, "center", seg(t, at, at + 0.4));
      });
      chip("same £100 GGR · example", 540, 1010, C.onAcc, C.acc, seg(t, Q.diff - 0.2, Q.diff + 0.2), "center", 28);
      SRC("TRACK360 · BLASK · WEBOPEDIA", 540, 1170, seg(t, Q.net, Q.net + 0.4), "center");
    },
    // 7: same player, two reports, two answers (example)
    7(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(290, 262, 500, 140, 26, 1); icon("user", 360, 332, 0.6, C.t1);
      txt("Player #4821", 420, 330, F.ui(800, 36), C.t1); txt("example", 420, 370, F.mono(400, 22), C.t3);
      ctx.restore();
      const L = pop(t, Q.prof - 0.4, 0.4), R = pop(t, Q.lose7 - 0.3, 0.4);
      arrow(450, 410, 300, 480, clamp(L), C.n2, 4); arrow(630, 410, 780, 480, clamp(R), C.n2, 4);
      if (L > 0) {
        ctx.save(); ctx.globalAlpha = clamp(L); panel(90, 490, 420, 420, 28, 1, 1, C.ok);
        label("revenue report", 300, 548, C.t3, 1, "center");
        txt("GGR", 300, 640, F.ui(700, 34), C.t2, "center"); txt("+£50", 300, 750, F.num(110), C.ok, "center");
        txt("profitable ✓", 300, 840, F.ui(800, 32), C.ok, "center"); ctx.restore();
      }
      if (R > 0) {
        ctx.save(); ctx.globalAlpha = clamp(R); panel(570, 490, 420, 420, 28, 1, 1, C.red);
        label("after every cost", 780, 548, C.t3, 1, "center");
        txt("bonus + fees + tax", 780, 640, F.ui(700, 30), C.t2, "center"); txt("−£12", 780, 750, F.num(110), C.red, "center");
        txt("losing money", 780, 840, F.ui(800, 32), C.red, "center"); ctx.restore();
      }
      hero("two answers", 540, 1060, 100, seg(t, Q.another - 0.2, Q.another + 0.3));
      txt("values are examples", 540, 1130, F.mono(400, 22), C.n3, "center", clamp(p));
    },
    // 8: verdict (live) — 40% is the visible number; real profit is what's left
    8(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 262, 900, 560, 30, 1);
      label("every £100 of GGR · example", 130, 316, C.t3);
      const ks = [1, 1, 1, 1, 1, 1, 0.6 + 0.4 * Math.abs(Math.sin(t * 2.4))];
      waterfall(130, 740, 3.6, 100, 21, ks, t > Q.left ? "£20" : "?");
      // glow on the 'left' column
      const lx = 130 + 6 * 121;
      if (t > Q.real) { ctx.save(); ctx.strokeStyle = C.acc; ctx.lineWidth = 5; ctx.shadowColor = C.accGlow; ctx.shadowBlur = 20 + 10 * Math.sin(t * 5); rr(lx - 10, 740 - 20 * 3.6 - 50, 120, 20 * 3.6 + 60, 16); ctx.stroke(); ctx.restore(); }
      ctx.restore();
      hero("40%", 300, 990, 130, seg(t, Q.so, Q.so + 0.4));
      skyLabel("what everyone sees", 300, 1050, seg(t, Q.sees - 0.3, Q.sees + 0.2), "center", 30);
      hero("profit?", 780, 990, 130, seg(t, Q.real - 0.1, Q.real + 0.3), "center", "#7FE0B0");
      skyLabel("what's left after every invoice", 780, 1050, seg(t, Q.left - 0.3, Q.left + 0.2), "center", 28);
    },
    // 9: CTA — ask finance for profit per player after every cost; send to a colleague
    9(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(0, (1 - p) * 40);
      panel(140, 262, 800, 600, 34, 1, 1, C.acc);
      label("ask finance for", 540, 326, C.acc, 1, "center");
      txt("Profit per player", 540, 400, F.ui(800, 52), C.t1, "center");
      txt("after every cost", 540, 446, F.mono(500, 26), C.t2, "center");
      ["Gaming tax", "Bonuses", "Game provider fees", "Payment fees", "Affiliate commission"].forEach((s, i) => {
        const y = 490 + i * 70, on = t > Q.ask + 0.3 + i * 0.3;
        rr(200, y, 680, 58, 14); ctx.fillStyle = on ? "rgba(31,181,122,0.12)" : C.s2; ctx.fill();
        txt(s, 230, y + 39, F.ui(700, 28), C.t1);
        if (on) icon("check", 840, y + 29, 0.4, C.ok);
      });
      ctx.restore();
      const sp = pop(t, Q.send - 0.15, 0.4);
      if (sp > 0) {
        const pulse = 1 + 0.04 * Math.sin(t * 6);
        ctx.save(); ctx.translate(540, 960); ctx.scale(pulse, pulse); chip("↗ SEND TO THE COLLEAGUE WHO QUOTES GGR", 0, 0, C.onAcc, C.acc, clamp(sp), "center", 28); ctx.restore();
      }
      txt("18+ · educational, not gambling advice", 540, 1080, F.mono(400, 22), C.n2, "center", clamp(p));
    },
    // 10: end card — players lose; casinos keep a fraction
    10(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.5);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 290, 900, 780, 36, 1, 1, C.acc);
      label("takeaway", 540, 366, C.acc, 1, "center");
      ["Players lose.", "Casinos keep", "a fraction."].forEach((s, i) => glowText(s, 540, 480 + i * 90, F.num(76), i === 2 ? C.acc : C.t1, null, seg(t, S.t0 + 0.1 + i * 0.25, S.t0 + 0.4 + i * 0.25)));
      const k = inOut(seg(t, Q.keep, Q.frac + 0.4));
      rr(190, 760, 700, 70, 18); ctx.fillStyle = C.s3; ctx.fill();
      rr(190, 760, 700 * lerp(1, 0.2, k), 70, 18); ctx.fillStyle = C.acc; ctx.fill();
      txt(gbp(lerp(100, 20, k)), 190 + 700 * lerp(1, 0.2, k) - 16, 806, F.ui(800, 30), C.onAcc, "right");
      txt("example: £100 GGR → £20 left", 540, 870, F.mono(400, 22), C.t3, "center");
      txt("Follow for one of these every day", 540, 990, F.ui(600, 34), C.t1, "center", seg(t, S.t0 + 0.6, S.t0 + 1.0));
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
