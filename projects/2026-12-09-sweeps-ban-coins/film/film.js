// Night Glow explainer (vertical 1080x1920). Pure Canvas 2D. No presenter. Default style from 2026-12-06. Story: sweeps bans and your coins' real deadline (2026-12-09).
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
  const KICKER = "SWEEPSTAKES CASINOS";       // status pill under the badge
  const WIN_TITLE = "";
  // one two-line headline per scene (line 2 is the accent line); <= ~16 chars per line reads best
  const HEAD = [
    ["A ban isn't your", "real deadline."], ["Oklahoma:", "banned Nov 1."], ["After the cutoff,", "coins frozen."],
    ["Every site,", "its own rules."], ["Same ban,", "three cutoffs."], ["Exits come", "in three steps."],
    ["California:", "cutoff Dec 31."], ["To cash out,", "verify ID first."], ["It can take days.", "Minimums apply."],
    ["Miss it, and", "it can be gone."], ["The law sets a date.", "Your site's counts."], ["Verify your", "ID now."],
    ["The ban isn't", "your deadline."]
  ];
  // pills under the stage: [text, style] with style "dot" | "dark" (amber, active) | "green" | "plain"
  const PILLS = [
    [["Oklahoma · Nov 1 ban", "dot"], ["Cutoffs came earlier", "dark"]],
    [["SB 1589", "dot"], ["In force Nov 1, 2026", "plain"]],
    [["After the cutoff", "dark"]],
    [["The turn", "dot"]],
    [["Baba Oct 20", "plain"], ["Modo Nov 1", "plain"], ["Stake.us later", "green"]],
    [["Sales", "dark"], ["Play", "plain"], ["Redemptions", "plain"]],
    [["AB 831", "dot"], ["Gold Coins only after", "plain"]],
    [["Verify early", "green"]],
    [["Can take days", "dot"], ["Min often 50–100 SC", "plain"]],
    [["Example balance", "dot"]],
    [["Verdict", "dot"]],
    [["18+", "green"], ["For sweeps players", "dot"]],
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
  Q.ban0 = wt(0, "ban", 0.15); Q.real = wt(0, "real", 0.3); Q.dl0 = wt(0, "deadline", 0.45); Q.sooner = wt(0, "sooner", 0.9);
  Q.ok = wt(1, "Oklahoma", 0); Q.nov1 = wt(1, "November", 0.35); Q.baba = wt(1, "Baba", 0.5); Q.req = wt(1, "requests", 0.75); Q.oct20 = wt(1, "20", 0.95);
  Q.after = wt(2, "After", 0); Q.coins = wt(2, "coins", 0.2); Q.played = wt(2, "played", 0.7); Q.redeemed = wt(2, "redeemed", 0.9);
  Q.every = wt(3, "every", 0.2); Q.own = wt(3, "own", 0.7); Q.rules = wt(3, "rules", 0.9);
  Q.modo = wt(4, "Modo", 0); Q.until = wt(4, "until", 0.3); Q.stake = wt(4, "Stake", 0.5); Q.afterw = wt(4, "afterwards", 0.9);
  Q.steps = wt(5, "steps", 0.3); Q.sales = wt(5, "sales", 0.45); Q.play5 = wt(5, "play", 0.7); Q.redemp = wt(5, "redemptions", 0.9);
  Q.cal = wt(6, "California", 0); Q.jan = wt(6, "January", 0.4); Q.modo6 = wt(6, "Modo", 0.7); Q.dec31 = wt(6, "December", 0.85); Q.cut6 = wt(6, "cutoff", 0.95);
  Q.cash = wt(7, "cash", 0.4); Q.verify = wt(7, "verify", 0.8); Q.id = wt(7, "ID", 0.9);
  Q.days = wt(8, "days", 0.25); Q.min = wt(8, "minimum", 0.55); Q.n50 = wt(8, "50", 0.75); Q.c100 = wt(8, "coins", 0.95);
  Q.miss = wt(9, "Miss", 0); Q.under = wt(9, "under", 0.4); Q.bal = wt(9, "balance", 0.7); Q.forf = wt(9, "forfeited", 0.9);
  Q.so = lines[10].t0; Q.law = wt(10, "law", 0.2); Q.site = wt(10, "site", 0.6); Q.counts = wt(10, "counts", 0.95);
  Q.go = lines[11].t0; Q.debate = wt(11, "debating", 0.3); Q.ver11 = wt(11, "Verify", 0.45); Q.now = wt(11, "now", 0.55); Q.send = wt(11, "send", 0.7); Q.friend = wt(11, "friend", 0.85);
  Q.last = lines[12].t0; Q.dl12 = wt(12, "deadline", 0.8); Q.end = lines[12].t1;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 3 && k !== 10 && k !== 11 && k !== 12) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 0.8 }); for (let i = 0; i < 6; i++) ev(0.4 + i * 0.5, "tick"); ev(Q.dl0, "hit"); ev(Q.sooner, "drain");
  ev(Q.nov1, "stamp"); ev(Q.baba, "pop"); ev(Q.oct20, "alert");
  ev(Q.coins, "pop"); ev(Q.played, "lock"); ev(Q.redeemed, "lock"); ev(Q.redeemed + 0.3, "stamp");
  ev(lines[3].t0 - 0.6, "freeze", { dur: 0.7 }); ev(Q.every, "hit"); for (let i = 0; i < 6; i++) ev(Q.every + 0.2 + i * 0.12, "tick");
  ev(Q.modo, "pop"); ev(Q.until, "tick"); ev(Q.stake, "pop"); ev(Q.afterw, "chime");
  ev(Q.sales, "snap"); ev(Q.play5, "snap"); ev(Q.redemp, "lock");
  ev(Q.jan, "stamp"); ev(Q.modo6, "pop"); ev(Q.dec31, "tick"); ev(Q.cut6, "hit");
  ev(Q.cash, "pop"); ev(Q.verify, "drawer"); ev(Q.id, "tick");
  ev(Q.days, "rise", { dur: 0.6 }); ev(Q.min, "pop"); ev(Q.c100, "alert");
  ev(Q.miss, "tick"); ev(Q.under, "tick"); ev(Q.bal, "drain"); ev(Q.forf, "stamp");
  ev(lines[10].t0 - 0.6, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.site, "chime");
  ev(Q.go, "whoosh"); ev(Q.ver11, "snap"); ev(Q.now, "tick"); ev(Q.send, "pop");
  ev(Q.last, "whoosh"); ev(Q.dl12, "chord");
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
  function padlock(cx, cy, s, k, color, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.lineWidth = 9; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineCap = "round";
    const lift = (1 - expOut(k)) * 22;
    ctx.beginPath(); ctx.arc(0, -22 - lift, 26, Math.PI, 0); ctx.lineTo(26, -22 - lift + (k > 0.6 ? 22 : 6)); ctx.moveTo(-26, -22 - lift); ctx.lineTo(-26, -2); ctx.stroke();
    rr(-40, -8, 80, 62, 12); ctx.fill();
    ctx.fillStyle = C.s1; ctx.beginPath(); ctx.arc(0, 16, 8, 0, 7); ctx.fill(); ctx.fillRect(-3, 18, 6, 18);
    ctx.restore();
  }
  function clockRing(cx, cy, r, t, k, color) {
    ctx.save(); ctx.lineWidth = 14; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.stroke();
    const a0 = -Math.PI / 2;
    ctx.beginPath(); ctx.arc(cx, cy, r, a0, a0 + Math.PI * 2 * clamp(k)); ctx.strokeStyle = color; ctx.shadowColor = C.accGlow; ctx.shadowBlur = 18; ctx.stroke();
    ctx.restore();
  }
  function toggle(x, y, on, a = 1) {
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x, y, 96, 52, 26); ctx.fillStyle = on > 0.5 ? C.ok : C.s4; ctx.fill();
    dot(x + 26 + 44 * inOut(on), y + 26, 20, "#fff"); ctx.restore();
  }
  // a gold "SC" coin
  function coin(cx, cy, r, a = 1, col = "#FFB23E") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    dot(cx, cy, r, col, C.accGlow); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(21,24,56,0.35)"; ctx.beginPath(); ctx.arc(cx, cy, r * 0.72, 0, 7); ctx.stroke();
    txt("SC", cx, cy + r * 0.3, F.ui(800, r * 0.8), C.onAcc, "center"); ctx.restore();
  }
  // Oct 1 -> Nov 15 timeline on the sky
  const TL = { x0: 150, x1: 930, days: 45 };
  const dx = (day) => lerp(TL.x0, TL.x1, day / TL.days);   // day 0 = Oct 1
  function timeline(y, a = 1) {
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(TL.x0, y); ctx.lineTo(TL.x1, y); ctx.stroke();
    [["OCT 1", 0], ["OCT 15", 14], ["NOV 1", 31], ["NOV 15", 45]].forEach(([s, d]) => { dot(dx(d), y, 9, C.n1); txt(s, dx(d), y + 50, F.mono(500, 24), C.n2, "center"); });
    ctx.restore();
  }
  function flag(x, y, h, s, fill, color, a = 1, w = 170) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.strokeStyle = fill; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke();
    rr(x - w / 2, y - h - 66, w, 62, 14); ctx.fillStyle = fill; ctx.fill();
    txt(s, x, y - h - 25, F.ui(800, 26), color, "center"); ctx.restore();
  }
  // wallet card: example Sweeps Coins balance
  function wallet(x, y, w, h, bal, frost, a = 1, title = "your account · example") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    panel(x, y, w, h, 28, 1);
    label(title, x + 40, y + 56, C.t3);
    coin(x + 80, y + 140, 40);
    txt(Math.round(bal).toLocaleString("en-US"), x + 140, y + 160, F.num(72), C.t1);
    txt("Sweeps Coins", x + 140, y + 200, F.mono(500, 24), C.t2);
    if (frost > 0) { rr(x, y, w, h, 28); ctx.fillStyle = `rgba(143,178,255,${0.28 * frost})`; ctx.fill(); }
    ctx.restore();
  }
  // simplified Oklahoma outline (illustrative), normalised points
  const OK = [[0, 0], [0.96, 0], [0.97, 0.12], [1, 0.9], [0.86, 0.86], [0.72, 0.9], [0.57, 0.84], [0.44, 0.8], [0.3, 0.64], [0.3, 0.2], [0, 0.2]];
  function okShape(x, y, w, h, fill, stroke) {
    ctx.save(); ctx.beginPath(); OK.forEach(([u, v], i) => (i ? ctx.lineTo(x + u * w, y + v * h) : ctx.moveTo(x + u * w, y + v * h))); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = stroke; ctx.shadowColor = C.accGlow; ctx.shadowBlur = 20; ctx.stroke(); ctx.restore();
  }

  // ---------- scenes ----------
  const scenes = {
    // 0: hook — the ban date isn't your deadline; one site's cutoff came 12 days earlier
    0(t, S) {
      const tick = Math.max(0, 1250 - Math.floor(t * 3) * 0);
      wallet(240, 262, 600, 300, tick, 0, 1);
      // countdown chip on the wallet
      const sec = Math.max(0, 59 - Math.floor(t * 6) % 60);
      chip("redeem by ? · 00:" + String(sec).padStart(2, "0"), 540, 515, "#fff", C.red, 1, "center", 24);
      timeline(840, 1);
      flag(dx(31), 830, 110, "BAN · NOV 1", C.s1, C.t1, 1);
      const mv = inOut(seg(t, Q.sooner - 0.6, Q.sooner + 0.4));
      const ax = lerp(dx(31), dx(19), mv);
      flag(ax, 830, 160 + 0 * mv, mv > 0.5 ? "CUTOFF · OCT 20" : "CUTOFF · ?", C.acc, C.onAcc, seg(t, Q.dl0 - 0.2, Q.dl0 + 0.2), 230);
      if (mv > 0.1) arrow(dx(31) - 10, 935, ax + 10, 935, mv, C.acc, 5);
      if (t < Q.sooner) hero("your deadline: ?", 540, 1050, 92, 0.75 + 0.25 * Math.sin(t * 5)); else hero("12 days sooner", 540, 1050, 92, 1);
      txt("one Oklahoma site's cutoff, 2026", 540, 1100, F.mono(400, 22), C.n2, "center", seg(t, Q.sooner, Q.sooner + 0.3));
      SRC("SWEEPSY · LCB · DEADSPIN", 540, 1185, seg(t, 0.3, 0.9), "center");
    },
    // 1: Oklahoma ban in force 1 Nov; Baba's last redemption requests 20 Oct
    1(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      const red = seg(t, Q.nov1 - 0.1, Q.nov1 + 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      okShape(150, 300, 780, 300, red > 0.5 ? "rgba(239,90,90,0.30)" : "rgba(255,255,255,0.08)", red > 0.5 ? C.red : C.acc);
      txt("OKLAHOMA", 640, 470, F.mono(500, 34), C.n1, "center", 1, 6);
      txt("outline is illustrative", 540, 660, F.mono(400, 20), C.n3, "center");
      ctx.restore();
      padlock(640, 540, 0.7, seg(t, Q.nov1, Q.nov1 + 0.4), C.red, red);
      hero("NOV 1", 300, 770, 110, red);
      skyLabel("ban in force · SB 1589", 300, 820, red, "center", 26);
      const bp = pop(t, Q.baba - 0.2, 0.4);
      if (bp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(bp); panel(560, 700, 430, 300, 28, 1, 1, t > Q.oct20 ? C.red : null);
        label("baba casino", 600, 756, C.t3);
        txt("last redemption", 600, 810, F.ui(700, 30), C.t1); txt("requests", 600, 850, F.ui(700, 30), C.t1);
        txt(t > Q.oct20 ? "OCT 20" : "OCT ??", 600, 950, F.num(80), C.red);
        ctx.restore();
      }
      SRC("GAMBLING.COM · LCB · SWEEPSY", 540, 1170, seg(t, Q.nov1, Q.nov1 + 0.4), "center");
    },
    // 2: after the cutoff, coins left can't be played or redeemed
    2(t, S) {
      const fr = seg(t, Q.after, Q.played + 0.3);
      wallet(140, 262, 800, 260, 1250, fr, pop(t, S.t0 + 0.05, 0.4), "oklahoma account · example");
      // frost sparkles
      for (let i = 0; i < 14; i++) { const x = 160 + rnd(i * 3.3) * 760, y = 280 + rnd(i * 7.1) * 220; dot(x, y + Math.sin(t * 2 + i) * 4, 3 + 2 * rnd(i), `rgba(255,255,255,${0.7 * fr})`); }
      const pl = t > Q.played, rd = t > Q.redeemed;
      button(pl ? "Play" : "Play", 330, 640, 360, 100, pl ? C.s4 : C.acc, pl ? C.t3 : C.onAcc, pop(t, S.t0 + 0.2, 0.4), 36);
      button("Redeem", 750, 640, 360, 100, rd ? C.s4 : C.ok, rd ? C.t3 : "#fff", pop(t, S.t0 + 0.3, 0.4), 36);
      if (pl) padlock(470, 640, 0.55, seg(t, Q.played, Q.played + 0.3), C.t2);
      if (rd) padlock(890, 640, 0.55, seg(t, Q.redeemed, Q.redeemed + 0.3), C.t2);
      stamp("NOT REDEEMABLE", 540, 860, C.red, seg(t, Q.redeemed + 0.1, Q.redeemed + 0.4), -0.06, 50);
      txt("after one site's cutoff (Baba Casino's terms)", 540, 1010, F.mono(400, 22), C.n2, "center", seg(t, Q.coins, Q.coins + 0.4));
      SRC("SWEEPSY (BABA T&C) · LCB", 540, 1170, seg(t, Q.coins, Q.coins + 0.4), "center");
    },
    // 3: the turn — every site sets its own rules
    3(t, S) {
      ["Site A", "Site B", "Site C"].forEach((s, i) => {
        const p = pop(t, S.t0 + 0.1 + i * 0.12, 0.4); if (p <= 0) return;
        const x = 90 + i * 310, y = 300 + Math.sin(t * 2.5 + i) * 8;
        ctx.save(); ctx.globalAlpha = clamp(p); panel(x, y, 280, 380, 26, 1, 1, i === 1 ? C.acc : null);
        txt(s, x + 140, y + 70, F.ui(800, 36), C.t1, "center");
        label("cutoff", x + 140, y + 140, C.t3, 1, "center");
        const k = (t * 1.7 + i * 0.37) % 1, M = ["OCT", "NOV", "DEC"][Math.floor(rnd(i + Math.floor(t * 1.7)) * 3)];
        txt(M + " " + String(1 + Math.floor(rnd(i * 9 + Math.floor(t * 1.7)) * 30)), x + 140, y + 230, F.num(56), C.t1, "center", 0.5 + 0.5 * (1 - k));
        txt("rules: ?", x + 140, y + 320, F.mono(500, 26), C.t2, "center");
        ctx.restore();
      });
      hero("its own rules", 540, 880, 104, seg(t, Q.own - 0.2, Q.own + 0.2));
      txt("sites are illustrative", 540, 950, F.mono(400, 22), C.n3, "center", seg(t, S.t0, S.t0 + 0.4));
    },
    // 4: same ban, three cutoffs — Baba Oct 20, Modo Nov 1, Stake.us said redemptions continue afterwards
    4(t, S) {
      timeline(560, pop(t, S.t0 + 0.05, 0.4));
      flag(dx(31), 550, 220, "BAN", C.s1, C.t1, 1, 110);
      flag(dx(19), 550, 110, "Baba · OCT 20", C.red, "#fff", 1, 196);
      flag(dx(31), 550, 110, "Modo · NOV 1", C.acc, C.onAcc, seg(t, Q.modo - 0.1, Q.modo + 0.3), 196);
      const sk = seg(t, Q.stake - 0.1, Q.stake + 0.3);
      if (sk > 0) { arrow(dx(33), 650, dx(33) + 160 * expOut(sk), 650, 1, C.ok, 6); txt("Stake.us: still redeem", dx(31) + 20, 710, F.ui(800, 28), "#7FE0B0", "left", sk); txt("(company said)", dx(31) + 20, 748, F.mono(400, 22), C.n2, "left", sk); }
      const rows = [["Baba Casino", "requests until Oct 20", C.red, Q.modo - 1.2], ["Modo", "play or redeem by Nov 1", C.acc, Q.until], ["Stake.us", "said: redeem after Nov 1", C.ok, Q.afterw]];
      rows.forEach(([n, r, col, at], i) => {
        const p = pop(t, Math.min(at, S.t0 + 0.3 + i * 2), 0.4); if (p <= 0) return;
        const y = 800 + i * 100;
        ctx.save(); ctx.globalAlpha = clamp(p); panel(90, y, 900, 84, 20, 1);
        dot(130, y + 42, 14, col); txt(n, 160, y + 53, F.ui(800, 30), C.t1); txt(r, 950, y + 52, F.mono(500, 24), C.t2, "right"); ctx.restore();
      });
      SRC("LCB · SWEEPSY · DEADSPIN", 540, 1225, seg(t, Q.modo, Q.modo + 0.4), "center");
    },
    // 5: exits usually come in three steps
    5(t, S) {
      const St = [["1", "Coin sales stop", Q.sales], ["2", "Play stops", Q.play5], ["3", "Redemptions close", Q.redemp]];
      St.forEach(([n, s, at], i) => {
        const y = 270 + i * 190, on = t > at - 0.1, p = pop(t, S.t0 + 0.1 + i * 0.1, 0.4);
        if (p <= 0) return;
        ctx.save(); ctx.globalAlpha = clamp(p) * (on ? 1 : 0.55);
        panel(220, y, 770, 160, 28, 1, 1, on ? C.acc : null);
        txt(s, 280, y + 98, F.ui(800, 44), C.t1);
        if (on) icon(i === 2 ? "lock" : "check", 920, y + 80, 0.6, i === 2 ? C.red : C.ok);
        ctx.restore();
        hero(n, 140, y + 120, 130, clamp(p) * (on ? 1 : 0.4));
        if (i < 2) arrow(140, y + 140, 140, y + 200, on ? 1 : 0, C.acc, 5);
      });
      const ep = pop(t, Q.redemp - 0.1, 0.4);
      if (ep > 0) chip("e.g. Modo, California: sales stop Dec 1 → redeem by Dec 31", 540, 900 + Math.sin(t * 3) * 3, C.onAcc, C.acc, clamp(ep), "center", 22);
      SRC("GAMBLINGSITESUSA · CASINO.COM", 540, 1170, seg(t, Q.steps, Q.steps + 0.4), "center");
    },
    // 6: California — ban 1 Jan 2026; Modo and WOW Vegas cutoff 31 Dec 2025; then Gold Coins only
    6(t, S) {
      const fl = seg(t, Q.jan - 0.2, Q.jan + 0.4);
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 262, 380, 360, 28, 1, 1, fl > 0.5 ? C.red : null);
      rr(90, 262, 380, 80, 28); ctx.fillStyle = C.red; ctx.fill(); ctx.fillRect(90, 312, 380, 30);
      txt(fl > 0.5 ? "JAN 2026" : "DEC 2025", 280, 316, F.mono(500, 28), "#fff", "center");
      txt(fl > 0.5 ? "1" : "31", 280, 520, F.num(170), C.t1, "center");
      txt(fl > 0.5 ? "ban in force · AB 831" : "last day", 280, 590, F.mono(500, 22), C.t2, "center");
      ctx.restore();
      const rows = [["Modo", "redeem through Dec 31, 2025", Q.modo6], ["WOW Vegas", "redeem until Dec 31, 2025", Q.dec31]];
      rows.forEach(([n, r, at], i) => {
        const q = pop(t, Math.min(at - 0.2, S.t0 + 0.4 + i * 0.3), 0.4); if (q <= 0) return;
        const y = 262 + i * 180;
        ctx.save(); ctx.globalAlpha = clamp(q); panel(500, y, 490, 160, 24, 1, 1, t > at ? C.acc : null);
        txt(n, 540, y + 64, F.ui(800, 34), C.t1); txt(r, 540, y + 112, F.mono(500, 22), C.t2); ctx.restore();
      });
      hero("DEC 31", 540, 820, 140, seg(t, Q.dec31, Q.dec31 + 0.4));
      skyLabel("the cutoff that mattered", 540, 880, seg(t, Q.cut6 - 0.2, Q.cut6 + 0.2), "center", 30);
      chip("after: Gold Coins only (no prizes)", 540, 970, C.t1, "rgba(255,255,255,0.92)", seg(t, Q.cut6, Q.cut6 + 0.4), "center", 24);
      SRC("CASINO.COM · SWEEPSY · FKKS", 540, 1170, seg(t, Q.jan, Q.jan + 0.4), "center");
    },
    // 7: to cash out, most sites need ID verification first
    7(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(0, (1 - p) * 30);
      panel(250, 262, 580, 780, 46, 1);
      rr(470, 284, 140, 14, 7); ctx.fillStyle = C.s4; ctx.fill();
      txt("Redeem prize", 540, 370, F.ui(800, 40), C.t1, "center");
      label("verify your identity · example", 540, 420, C.t3, 1, "center");
      const S3 = [["Photo ID", "id"], ["Selfie match", "user"], ["Proof of address", "doc"]];
      S3.forEach(([s, ic], i) => {
        const y = 460 + i * 120, done = t > Q.verify + 0.3 + i * 0.5;
        rr(290, y, 500, 96, 20); ctx.fillStyle = done ? "rgba(31,181,122,0.12)" : C.s2; ctx.fill();
        if (ic === "doc") icon2("doc", 340, y + 48, 0.45, C.t1); else if (ic === "user") icon("user", 340, y + 48, 0.45, C.t1); else icon3("card", 340, y + 48, 0.42, C.t1);
        txt(s, 390, y + 58, F.ui(700, 30), C.t1);
        if (done) icon("check", 740, y + 48, 0.45, C.ok); else { ctx.save(); ctx.translate(740, y + 48); ctx.rotate(t * 5); ctx.strokeStyle = C.t3; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 16, 0, 4.5); ctx.stroke(); ctx.restore(); }
      });
      button(t > Q.id + 1.2 ? "Pending review…" : "Submit", 540, 900, 440, 90, t > Q.id + 1.2 ? C.s4 : C.acc, t > Q.id + 1.2 ? C.t2 : C.onAcc, 1, 32);
      ctx.restore();
      hero("ID first", 540, 1150, 96, seg(t, Q.id - 0.1, Q.id + 0.3));
      SRC("CASINO.ORG · THELINES", 540, 1228, seg(t, Q.verify, Q.verify + 0.4), "center");
    },
    // 8: verification can take days; minimums often 50–100 SC
    8(t, S) {
      clockRing(280, 500, 150, t, (t * 0.5) % 1, C.acc);
      hero("days", 280, 530, 90, seg(t, Q.days - 0.2, Q.days + 0.2));
      skyLabel("verification can take", 280, 700, pop(t, S.t0 + 0.05, 0.4), "center", 28);
      const mp = pop(t, S.t0 + 0.2, 0.4);
      if (mp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(mp) * (t > Q.min - 0.2 ? 1 : 0.6 + 0.1 * Math.sin(t * 4));
        panel(560, 262, 430, 720, 28, 1, 1, t > Q.c100 ? C.red : null);
        label("redeemable SC · example", 775, 316, C.t3, 1, "center");
        const top = 360, bot = 900, sc = (bot - top) / 150;
        rr(700, top, 150, bot - top, 20); ctx.fillStyle = C.s3; ctx.fill();
        const fill = 80 * expOut(seg(t, Q.min - 0.2, Q.min + 0.8));
        rr(700, bot - fill * sc, 150, fill * sc, 20); ctx.fillStyle = t > Q.c100 ? C.red : C.acc; ctx.fill();
        const ly = bot - 100 * sc;
        ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = C.t1; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(600, ly); ctx.lineTo(950, ly); ctx.stroke(); ctx.restore();
        txt("min 100", 610, ly - 14, F.mono(500, 22), C.t1);
        txt(Math.round(fill) + " SC", 775, bot - fill * sc - 16, F.ui(800, 30), C.t1, "center");
        txt(t > Q.c100 ? "below minimum" : "", 775, 950, F.ui(800, 28), C.red, "center");
        ctx.restore();
      }
      hero("50–100 SC", 280, 900, 84, seg(t, Q.n50 - 0.1, Q.n50 + 0.3));
      skyLabel("common cash minimums", 280, 950, seg(t, Q.n50, Q.n50 + 0.3), "center", 26);
      SRC("LCB · DEADSPIN · NEXT.IO · WIN.GG", 540, 1170, seg(t, Q.days, Q.days + 0.4), "center");
    },
    // 9: miss the cutoff or sit under the minimum and the balance can be forfeited (example)
    9(t, S) {
      const k = inOut(seg(t, Q.bal - 0.2, Q.forf + 0.2));
      wallet(140, 262, 800, 260, lerp(1250, 0, k), 0, pop(t, S.t0 + 0.05, 0.4));
      // clock to the cutoff
      const cp = pop(t, S.t0 + 0.2, 0.4);
      if (cp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(cp); panel(240, 580, 600, 200, 28, 1, 1, k > 0.5 ? C.red : null);
        label("cutoff", 540, 632, C.t3, 1, "center");
        const mins = Math.max(0, 59 - Math.floor(seg(t, S.t0, Q.forf) * 59));
        txt(k > 0.95 ? "00:00" : "23:" + String(mins).padStart(2, "0"), 540, 740, F.mono(500, 84), k > 0.5 ? C.red : C.t1, "center");
        ctx.restore();
      }
      stamp("FORFEITED", 540, 940, C.red, seg(t, Q.forf - 0.05, Q.forf + 0.25), -0.06, 60);
      txt("example balance · rules vary by site", 540, 1080, F.mono(400, 22), C.n2, "center", clamp(cp));
      SRC("PLAYUSA · GAMBLINGSITESUSA", 540, 1170, seg(t, Q.miss, Q.miss + 0.4), "center");
    },
    // 10: verdict (live) — the law sets one date; your site sets the one that counts
    10(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 300, 400, 420, 28, 1);
      label("the law", 290, 360, C.t3, 1, "center");
      txt("NOV 1", 290, 520, F.num(96), C.t2, "center"); txt("ban date", 290, 590, F.mono(500, 24), C.t3, "center");
      ctx.restore();
      const sp = pop(t, Q.site - 0.3, 0.45);
      clockRing(790, 510, 230, t, (t * 0.4) % 1, C.acc);
      if (sp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(sp); panel(590, 300, 400, 420, 28, 1, 1, C.acc);
        label("your site", 790, 360, C.acc, 1, "center");
        txt("OCT 20", 790, 520, F.num(96), C.t1, "center"); txt("example cutoff", 790, 590, F.mono(500, 24), C.t2, "center");
        ctx.restore();
      }
      hero("the one that counts", 540, 900, 84, seg(t, Q.counts - 0.4, Q.counts));
      txt("Baba Casino vs Oklahoma, 2026", 540, 960, F.mono(400, 22), C.n2, "center", clamp(sp));
    },
    // 11: CTA — verify your ID now; send to a friend with coins sitting there
    11(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(0, (1 - p) * 40);
      panel(140, 262, 800, 560, 34, 1, 1, C.acc);
      label("if your state is debating a ban", 540, 326, C.acc, 1, "center");
      [["Verify your ID now", Q.ver11], ["Find your site's cutoff", Q.now + 0.4], ["Know the minimum", Q.now + 0.8]].forEach(([s, at], i) => {
        const y = 380 + i * 130, on = t > at;
        rr(190, y, 700, 104, 22); ctx.fillStyle = on ? "rgba(31,181,122,0.12)" : C.s2; ctx.fill();
        txt(s, 230, y + 64, F.ui(800, 36), C.t1);
        toggle(770, y + 26, seg(t, at, at + 0.3));
      });
      ctx.restore();
      const sp = pop(t, Q.send - 0.15, 0.4);
      if (sp > 0) {
        const pulse = 1 + 0.04 * Math.sin(t * 6);
        ctx.save(); ctx.translate(540, 940); ctx.scale(pulse, pulse); chip("↗ SEND TO THE FRIEND WITH COINS SITTING THERE", 0, 0, C.onAcc, C.acc, clamp(sp), "center", 26); ctx.restore();
      }
      txt("18+ · educational, not gambling advice", 540, 1060, F.mono(400, 22), C.n2, "center", clamp(p));
    },
    // 12: end card — the ban isn't your deadline
    12(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.5);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 290, 900, 780, 36, 1, 1, C.acc);
      label("takeaway", 540, 366, C.acc, 1, "center");
      ["The ban isn't", "your", "deadline."].forEach((s, i) => glowText(s, 540, 480 + i * 90, F.num(80), i === 2 ? C.acc : C.t1, null, seg(t, S.t0 + 0.1 + i * 0.2, S.t0 + 0.4 + i * 0.2)));
      for (let i = 0; i < 5; i++) coin(300 + i * 120, 800 + Math.sin(t * 4 + i) * 8, 34, 1);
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
