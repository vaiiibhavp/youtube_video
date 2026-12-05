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
  const KICKER = "SAFER GAMBLING";            // status pill under the badge
  const WIN_TITLE = "";
  // one two-line headline per scene (line 2 is the accent line); <= ~16 chars per line reads best
  const HEAD = [
    ["600,000 people", "locked out."], ["One scheme:", "GAMSTOP."], ["A lock needs", "a platform."],
    ["Check 1:", "self-exclusion."], ["Check 2:", "limits first."], ["Down: instant.", "Up: wait 24 h."],
    ["Hit the limit,", "cashier says no."], ["Check 3:", "harm signals."], ["Build it once,", "for every brand."],
    ["600,000 locks.", "Checked daily."], ["Before you play:", "set a limit."], ["One sign-up.", "Every site."]
  ];
  // pills under the stage: [text, style] with style "dot" | "dark" (amber, active) | "green" | "plain"
  const PILLS = [
    [["614,738 on GAMSTOP", "dot"], ["July 2026", "plain"]], [["Mandatory · 31 Mar 2020", "dot"], ["GB online", "plain"]],
    [["The turn", "dot"]],
    [["Exclusion", "dark"], ["Limits", "plain"], ["Signals", "plain"]],
    [["Exclusion", "plain"], ["Limits", "dark"], ["Signals", "plain"]],
    [["Down = now", "green"], ["Up = 24 h + confirm", "dot"]],
    [["Gross deposits only", "dot"], ["From 30 Sep 2026", "plain"]],
    [["Exclusion", "plain"], ["Limits", "plain"], ["Signals", "dark"]],
    [["Design example", "plain"]], [["Verdict", "dot"]], [["For players · 18+", "green"]],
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
  Q.over = wt(0, "Over", 0); Q.n600 = wt(0, "600,000", 0.1); Q.locked = wt(0, "locked", 0.3); Q.gamb = wt(0, "gambling", 0.5); Q.one = wt(0, "One", 0.6); Q.covers = wt(0, "covers", 0.75); Q.brit = wt(0, "British", 0.9);
  Q.scheme = wt(1, "scheme", 0.1); Q.gs = wt(1, "GAMSTOP", 0.2); Q.y2020 = wt(1, "2020", 0.35); Q.op = wt(1, "operator", 0.5); Q.lic = wt(1, "licensed", 0.65); Q.join = wt(1, "join", 0.9);
  Q.lock2 = wt(2, "lock", 0.1); Q.strong = wt(2, "strong", 0.3); Q.plat = wt(2, "platform", 0.45); Q.code = wt(2, "code", 0.8); Q.do2 = wt(2, "do?", 0.95);
  Q.c1 = wt(3, "Check", 0); Q.se = wt(3, "self-exclusion", 0.1); Q.su = wt(3, "sign-up", 0.4); Q.li = wt(3, "log-in", 0.55); Q.ev3 = wt(3, "player", 0.75); Q.h24 = wt(3, "24", 0.9);
  Q.c2 = wt(4, "Check", 0); Q.lim = wt(4, "limits", 0.1); Q.oct = wt(4, "October", 0.25); Q.prompt = wt(4, "prompt", 0.55); Q.set = wt(4, "set", 0.7); Q.first = wt(4, "first", 0.9);
  Q.lower = wt(5, "Lowering", 0); Q.imm = wt(5, "immediately", 0.3); Q.raise = wt(5, "Raising", 0.45); Q.wait = wt(5, "waits", 0.55); Q.h24b = wt(5, "24", 0.7); Q.conf = wt(5, "confirm", 0.9);
  Q.sep = wt(6, "September", 0.15); Q.dl = wt(6, "deposit", 0.3); Q.payin = wt(6, "pay", 0.55); Q.hit = wt(6, "Hit", 0.7); Q.cash = wt(6, "cashier", 0.85); Q.no = wt(6, "no.", 0.95);
  Q.c3 = wt(7, "Check", 0); Q.sig = wt(7, "signals", 0.1); Q.spend = wt(7, "spend", 0.35); Q.time = wt(7, "time", 0.45); Q.patt = wt(7, "patterns", 0.55); Q.flag = wt(7, "flag", 0.7); Q.person = wt(7, "person", 0.9);
  Q.build = wt(8, "Build", 0); Q.rec = wt(8, "record", 0.35); Q.audit = wt(8, "audit", 0.6); Q.brand = wt(8, "brand", 0.95);
  Q.so = lines[9].t0; Q.locks9 = wt(9, "locks", 0.25); Q.checks = wt(9, "checks", 0.7); Q.day = wt(9, "day", 0.95);
  Q.go = lines[10].t0; Q.setL = wt(10, "Set", 0.2); Q.limit10 = wt(10, "limit", 0.35); Q.send = wt(10, "send", 0.65); Q.friend = wt(10, "friend", 0.85);
  Q.last = lines[11].t0; Q.every11 = wt(11, "Every", 0.5); Q.lk = wt(11, "locked", 0.9); Q.end = lines[11].t1;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 10 && k !== 11 && k !== 2 && k !== 9) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 0.8 }); ev(Q.n600, "grains", { dur: 0.9 }); ev(Q.n600 + 0.9, "hit"); ev(Q.locked, "lock");
  for (let i = 0; i < 12; i++) ev(Q.one + 0.25 + i * 0.12, "tick"); ev(Q.brit, "chime");
  ev(Q.gs, "pop"); ev(Q.y2020, "stamp"); for (let i = 0; i < 6; i++) ev(Q.op + i * 0.12, "tick"); ev(Q.join, "lock");
  ev(lines[2].t0 - 0.6, "freeze", { dur: 0.7 }); ev(Q.lock2, "hit"); ev(Q.plat, "drawer"); ev(Q.code, "alert");
  ev(Q.se, "pop"); ev(Q.su, "tick"); ev(Q.li, "tick"); ev(Q.ev3, "rise", { dur: 0.5 }); ev(Q.h24, "snap"); ev(Q.h24 + 0.9, "stamp");
  ev(Q.lim, "pop"); ev(Q.oct, "stamp"); ev(Q.prompt, "drawer"); ev(Q.set, "tick"); ev(Q.first, "chime");
  ev(Q.lower, "drain"); ev(Q.imm, "snap"); ev(Q.raise, "rise", { dur: 0.6 }); ev(Q.wait, "tick"); ev(Q.h24b, "tick"); ev(Q.conf, "pop");
  ev(Q.sep, "pop"); ev(Q.dl, "tick"); ev(Q.payin, "drawer"); ev(Q.hit, "rise", { dur: 0.4 }); ev(Q.cash, "alert"); ev(Q.no, "stamp");
  ev(Q.sig, "pop"); ev(Q.spend, "tick"); ev(Q.time, "tick"); ev(Q.patt, "tick"); ev(Q.flag, "alarm", { dur: 0.8 }); ev(Q.person, "chime");
  ev(Q.build, "pop"); ev(Q.rec, "lock"); ev(Q.audit, "drawer"); for (let i = 0; i < 3; i++) ev(Q.brand - 0.3 + i * 0.15, "tick");
  ev(lines[9].t0 - 0.6, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.checks, "lock");
  ev(Q.go, "whoosh"); ev(Q.setL, "snap"); ev(Q.send, "pop");
  ev(Q.last, "whoosh"); ev(Q.lk, "chord");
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
  // hero number straight on the sky: amber with glow, white label under it
  function hero(s, x, y, px, a = 1, align = "center", color = "#FFB23E") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.font = F.num(px); ctx.textAlign = align; ctx.letterSpacing = "-2px";
    ctx.shadowColor = C.accGlow; ctx.shadowBlur = 34; ctx.fillStyle = color; ctx.fillText(s, x, y);
    ctx.restore();
  }
  const skyLabel = (s, x, y, a = 1, align = "center", px = 30) => txt(s, x, y, F.ui(600, px), C.n1, align, a);
  // padlock that closes (k 0 -> 1), drawn at scale s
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
  // small site card with a padlock (illustrative)
  function siteCard(x, y, w, h, name, lockK, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    panel(x, y, w, h, 20, 1, 1, lockK > 0.5 ? C.acc : null);
    txt(name, x + 24, y + h / 2 + 10, F.ui(700, 30), C.t1);
    padlock(x + w - 44, y + h / 2 - 4, 0.48, lockK, lockK > 0.5 ? C.acc : C.t3);
    ctx.restore();
  }
  function button(s, cx, cy, w, h, fill, color, a = 1, px = 30) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); rr(cx - w / 2, cy - h / 2, w, h, h / 2); ctx.fillStyle = fill; ctx.fill();
    txt(s, cx, cy + px * 0.36, F.ui(700, px), color, "center"); ctx.restore();
  }
  function toggle(x, y, on, a = 1) {
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x, y, 96, 52, 26); ctx.fillStyle = on > 0.5 ? C.ok : C.s4; ctx.fill();
    dot(x + 26 + 44 * inOut(on), y + 26, 20, "#fff"); ctx.restore();
  }
  function clockRing(cx, cy, r, t, k, color) {
    ctx.save(); ctx.lineWidth = 14; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.stroke();
    const a0 = -Math.PI / 2;
    ctx.beginPath(); ctx.arc(cx, cy, r, a0, a0 + Math.PI * 2 * clamp(k)); ctx.strokeStyle = color; ctx.shadowColor = C.accGlow; ctx.shadowBlur = 18; ctx.stroke();
    const ha = a0 + t * 2.2; ctx.shadowBlur = 0; ctx.lineWidth = 6; ctx.strokeStyle = C.n1;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ha) * r * 0.62, cy + Math.sin(ha) * r * 0.62); ctx.stroke();
    ctx.restore();
  }
  const NAMES = ["Site A", "Site B", "Site C", "Site D", "Site E", "Site F", "Site G", "Site H", "Site I"];
  const gbp = (v) => "£" + v;

  // ---------- scenes ----------
  const scenes = {
    // 0: hook — 614,738 on GAMSTOP; one sign-up locks every GB-licensed site
    0(t, S) {
      const k = expOut(seg(t, 0, 2.4));
      const v = Math.round(lerp(598000, 614738, k));
      hero(v.toLocaleString("en-GB"), 540, 420, 168, 1);
      skyLabel("people currently on GAMSTOP Online", 540, 490, 1, "center", 34);
      txt("UK self-exclusion register · July 2026", 540, 534, F.mono(400, 24), C.n2, "center");
      // 3x3 grid of illustrative sites; they lock one by one after "One sign-up"
      const gx = 90, gy = 600, cw = 280, ch = 112, gap = 30;
      for (let i = 0; i < 9; i++) {
        const r = Math.floor(i / 3), c = i % 3, x = gx + c * (cw + gap), y = gy + r * (ch + 26);
        const lk = seg(t, Q.one + 0.25 + i * 0.12, Q.one + 0.55 + i * 0.12);
        siteCard(x, y + Math.sin(t * 2 + i) * 3, cw, ch, NAMES[i], lk, 0.55 + 0.45 * pop(t, 0.1 + i * 0.05, 0.4));
      }
      // the sign-up chip in the middle
      const sp = pop(t, Q.one - 0.1, 0.4);
      if (sp > 0) chip("1 sign-up → every site", 540, 1040, C.onAcc, C.acc, clamp(sp), "center", 28);
      txt("sites are illustrative", 540, 1110, F.mono(400, 22), C.n3, "center", seg(t, Q.one, Q.one + 0.4));
      SRC("GAMSTOP · GAMBLINGNEWS", 540, 1180, seg(t, 0.4, 1.0), "center");
    },
    // 1: GAMSTOP — mandatory for every GB online operator since 31 March 2020
    1(t, S) {
      const hp = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(hp);
      panel(90, 260, 900, 240, 30, 1);
      padlock(190, 385, 0.9, seg(t, Q.join - 0.1, Q.join + 0.3) > 0 ? 1 : 0.7, C.acc);
      txt("GAMSTOP", 290, 360, F.num(64), C.t1);
      txt("national online self-exclusion scheme", 290, 410, F.ui(500, 28), C.t2);
      txt("one register · checked by every operator", 290, 452, F.mono(400, 22), C.t3);
      ctx.restore();
      const dk = seg(t, Q.y2020 - 0.1, Q.y2020 + 0.6);
      hero(dk > 0 ? scramble("2020", dk, 3) : "", 300, 680, 150, dk > 0 ? 1 : 0);
      skyLabel("joining became mandatory", 300, 740, clamp(dk * 2), "center", 30);
      txt("31 March 2020", 300, 782, F.mono(500, 26), C.n2, "center", clamp(dk * 2));
      // hub and spokes: operators wired to the register
      const hx = 780, hy = 660;
      const ops = 7;
      for (let i = 0; i < ops; i++) {
        const a = -Math.PI / 2 + i * (Math.PI * 2 / ops) + Math.sin(t * 0.6) * 0.06;
        const ox = hx + Math.cos(a) * 170, oy = hy + 20 + Math.sin(a) * 150;
        const q0 = pop(t, S.t0 + 0.2 + i * 0.06, 0.3); if (q0 <= 0) continue;
        const q = t < Q.op + i * 0.12 ? 0.35 * clamp(q0) : 1;
        ctx.save(); ctx.globalAlpha = q; arrow(ox, oy, hx, hy + 20, clamp(q0), "rgba(255,178,62,0.55)", 3, false);
        dot(ox, oy, 30 * clamp(q0), C.s1); txt("op", ox, oy + 8, F.mono(500, 22), C.t1, "center"); ctx.restore();
        if (t > Q.join) packet(ox, oy, hx, hy + 20, t + i * 0.3, 0.7, C.acc, C.accGlow, 1);
      }
      if (pop(t, S.t0 + 0.15, 0.3) > 0) { dot(hx, hy + 20, 46, C.acc, C.accGlow); padlock(hx, hy + 26, 0.42, 1, C.onAcc); }
      txt("every GB-licensed online operator", 780, 900, F.mono(400, 22), C.n2, "center", seg(t, Q.lic, Q.lic + 0.4));
      const jp = pop(t, Q.join - 0.1, 0.4);
      if (jp > 0) { ctx.save(); ctx.globalAlpha = clamp(jp); panel(140, 1060, 800, 110, 26, 1, 1, C.acc); txt("Licence rule: participate in GAMSTOP", 540, 1128, F.ui(700, 34), C.t1, "center"); ctx.restore(); }
      SRC("UK GAMBLING COMMISSION · CMS LAW", 540, 1230, seg(t, Q.y2020, Q.y2020 + 0.4), "center");
    },
    // 2: the turn — a lock is only as strong as the platform behind it
    2(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.5);
      const sh = t > Q.strong && t < Q.strong + 0.5 ? Math.sin(t * 60) * 4 : 0;
      padlock(540 + sh, 390, 1.6, 1, C.acc, clamp(p));
      txt("the promise", 540, 520, F.mono(500, 26), C.n2, "center", clamp(p));
      const rows = [["Sign-up", "user"], ["Log-in", "key"], ["Cashier", "wallet"], ["Games", "box"]];
      const bp = pop(t, Q.plat - 0.3, 0.45);
      if (bp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(bp); ctx.translate(0, (1 - bp) * 40);
        panel(90, 570, 900, 560, 32, 1);
        label("the platform · where it's enforced", 130, 630, C.t3);
        rows.forEach(([n, ic], i) => {
          const y = 670 + i * 108, lit = Math.floor(t * 1.4) % 4 === i;
          rr(130, y, 820, 88, 20); ctx.fillStyle = lit ? C.accDim : C.s2; ctx.fill();
          if (lit) { ctx.lineWidth = 3; ctx.strokeStyle = C.acc; ctx.stroke(); }
          icon(ic, 190, y + 44, 0.38, C.t1);
          txt(n, 250, y + 56, F.ui(700, 34), C.t1);
          const cq = seg(t, Q.code - 0.2 + i * 0.15, Q.code + 0.2 + i * 0.15);
          txt(cq > 0 ? "check ?" : "", 910, y + 56, F.mono(500, 26), C.acc, "right", cq);
        });
        ctx.restore();
      }
      // arrow from lock to platform
      txt("what does the code actually do?", 540, 1200, F.ui(600, 32), C.n1, "center", seg(t, Q.code - 0.3, Q.code + 0.2));
    },
    // 3: check 1 — GAMSTOP checks at sign-up, every log-in, and the whole base every 24 h
    3(t, S) {
      const C3 = [["at sign-up", "user", Q.su], ["every log-in", "key", Q.li], ["every player", "radar", Q.ev3]];
      C3.forEach(([s, ic, at], i) => {
        const p = pop(t, Math.min(at, S.t0 + 0.2 + i * 0.15) , 0.4); if (p <= 0) return;
        const on = t > at, x = 90 + i * 310;
        ctx.save(); ctx.globalAlpha = clamp(p) * (on ? 1 : 0.55);
        panel(x, 260, 280, 220, 26, 1, 1, on ? C.acc : null);
        if (ic === "radar") icon3(ic, x + 140, 345, 0.6, on ? C.acc : C.t1); else icon(ic, x + 140, 345, 0.6, on ? C.acc : C.t1);
        txt(s, x + 140, 440, F.ui(700, 30), C.t1, "center");
        if (on) icon("check", x + 240, 300, 0.5, C.ok);
        ctx.restore();
      });
      // 24h clock on the sky
      const ck = seg(t, Q.h24 - 0.3, Q.h24 + 0.8);
      clockRing(250, 720, 120, t, (t * 0.35) % 1, C.acc);
      hero("24h", 250, 752, 84, 1);
      skyLabel(ck > 0 ? "whole player base, daily" : "GAMSTOP checks", 250, 900, 1, "center", 28);
      // database scan
      ctx.save(); panel(430, 560, 560, 420, 26, 1);
      label("player base · example", 460, 610, C.t3);
      const ids = ["P-10482", "P-10483", "P-10484", "P-10485", "P-10486", "P-10487"];
      const scan = (t * 0.6) % 1;
      ids.forEach((id, i) => {
        const y = 640 + i * 54, hitRow = i === 3 && t > Q.h24;
        rr(460, y, 500, 44, 12); ctx.fillStyle = hitRow ? C.redDim : C.s2; ctx.fill();
        txt(id, 484, y + 31, F.mono(500, 24), hitRow ? C.red : C.t1);
        txt(hitRow ? "on GAMSTOP → blocked" : "clear", 940, y + 31, F.mono(500, 22), hitRow ? C.red : C.ok, "right");
      });
      const sy = 640 + scan * 324; rr(450, sy, 520, 6, 3); ctx.fillStyle = C.acc; ctx.shadowColor = C.accGlow; ctx.shadowBlur = 14; ctx.fill();
      ctx.restore();
      stamp("BLOCKED", 710, 1060, C.red, seg(t, Q.h24 + 0.8, Q.h24 + 1.1), -0.06, 40);
      SRC("GAMSTOP · UK GAMBLING COMMISSION", 540, 1180, seg(t, Q.su, Q.su + 0.4), "center");
    },
    // 4: check 2 — prompt to set a limit before the first deposit (since 31 Oct 2025)
    4(t, S) {
      const dk = seg(t, Q.oct - 0.1, Q.oct + 0.6);
      hero(dk > 0 ? scramble("31 OCT 2025", dk, 7) : "LIMITS", 540, 350, 104, 1);
      skyLabel(dk > 0 ? "limit prompt before your first deposit" : "check two", 540, 410, 1, "center", 30);
      const p = pop(t, S.t0 + 0.2, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(0, (1 - p) * 40);
      panel(160, 460, 760, 700, 34, 1);
      label("create account · example", 200, 520, C.t3);
      [["Email", "you@example.com"], ["Password", "••••••••••"]].forEach(([a, b], i) => {
        const y = 550 + i * 96; rr(200, y, 680, 76, 18); ctx.fillStyle = C.s2; ctx.fill();
        txt(a, 226, y + 32, F.mono(400, 20), C.t3); txt(b, 226, y + 62, F.ui(600, 26), C.t1); icon("check", 840, y + 38, 0.45, C.ok);
      });
      const pr = pop(t, S.t0 + 0.3, 0.4), lit = t > Q.prompt - 0.1 ? 1 : 0.4;
      if (pr > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(pr) * lit;
        rr(200, 760, 680, 220, 22); ctx.fillStyle = C.accDim; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.acc; ctx.stroke();
        txt("Set a deposit limit", 230, 812, F.ui(800, 34), C.t1);
        const opts = ["£50", "£100", "£250", "Custom"], sel = t > Q.set + 0.3 ? 1 : -1;
        opts.forEach((o, i) => { const x = 230 + i * 160; rr(x, 850, 140, 70, 18); ctx.fillStyle = i === sel ? C.acc : C.s1; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.border; ctx.stroke(); txt(o, x + 70, 896, F.ui(700, 28), i === sel ? C.onAcc : C.t1, "center"); });
        txt("per month · amounts are examples", 230, 958, F.mono(400, 20), C.t2);
        ctx.restore();
      }
      button("Continue to first deposit", 540, 1060, 600, 84, t > Q.first ? C.acc : C.s4, t > Q.first ? C.onAcc : C.t3, 1, 30);
      ctx.restore();
      SRC("UK GAMBLING COMMISSION · BIRD & BIRD", 540, 1220, seg(t, Q.oct, Q.oct + 0.4), "center");
    },
    // 5: lower = immediate; raise = 24 h cooling-off + confirm again
    5(t, S) {
      const L = pop(t, S.t0 + 0.1, 0.4), R = pop(t, Q.raise - 0.3, 0.4);
      if (L > 0) {
        ctx.save(); ctx.globalAlpha = clamp(L);
        panel(90, 270, 430, 600, 30, 1, 1, t > Q.imm ? C.ok : null);
        label("lower", 130, 330, C.t3);
        const k = inOut(seg(t, Q.lower, Q.imm));
        txt(gbp(Math.round(lerp(100, 50, k))), 305, 470, F.num(96), C.t1, "center");
        arrow(305, 510, 305, 610, seg(t, Q.lower, Q.lower + 0.5), C.ok, 7);
        const ip = pop(t, Q.imm, 0.35);
        if (ip > 0) { chip("applied now ✓", 305, 700, "#fff", C.ok, clamp(ip), "center", 26); }
        txt("example amounts", 305, 820, F.mono(400, 20), C.t3, "center");
        ctx.restore();
      }
      if (R > 0) {
        ctx.save(); ctx.globalAlpha = clamp(R);
        panel(560, 270, 430, 600, 30, 1, 1, C.acc);
        label("raise", 600, 330, C.t3);
        txt("£50 → £200", 775, 420, F.num(56), C.t1, "center");
        // fast-running countdown
        const el = clamp((t - Q.wait) / 4), left = 24 * 3600 * (1 - el * 0.35);
        const hh = String(Math.floor(left / 3600)).padStart(2, "0"), mm = String(Math.floor(left / 60) % 60).padStart(2, "0"), ss = String(Math.floor(left) % 60).padStart(2, "0");
        rr(600, 470, 350, 120, 22); ctx.fillStyle = C.s2; ctx.fill();
        txt(t > Q.wait ? `${hh}:${mm}:${ss}` : "24:00:00", 775, 552, F.mono(500, 56), C.acc, "center");
        txt("cooling-off, at least", 775, 630, F.mono(400, 22), C.t2, "center");
        const cp = pop(t, Q.conf - 0.1, 0.4);
        button("Confirm again", 775, 730 + Math.sin(t * 5) * 2, 330, 80, C.acc, C.onAcc, clamp(cp), 30);
        txt("example amounts", 775, 820, F.mono(400, 20), C.t3, "center");
        ctx.restore();
      }
      hero("24 h", 540, 1060, 140, seg(t, Q.h24b - 0.2, Q.h24b + 0.3));
      skyLabel("before any increase takes effect", 540, 1130, seg(t, Q.h24b, Q.h24b + 0.4), "center", 30);
      SRC("UKGC RTS 12 · CMS LAW", 540, 1210, seg(t, Q.imm, Q.imm + 0.4), "center");
    },
    // 6: gross deposit limit (from 30 Sep 2026): only money paid in counts; at the limit the cashier blocks
    6(t, S) {
      const p = pop(t, S.t0 + 0.1, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 640, 32, 1, 1, t > Q.cash ? C.red : null);
      label("cashier · deposit limit £100 / month · example", 130, 320, C.t3);
      const D = [[40, Q.dl], [35, Q.dl + 0.7], [25, Q.payin]];
      let tot = 0; D.forEach(([v, at]) => tot += v * clamp(seg(t, at, at + 0.4)));
      txt(gbp(Math.round(tot)), 130, 430, F.num(90), tot >= 99.5 ? C.red : C.t1);
      txt("/ £100 paid in", 380, 430, F.num(40), C.t2);
      rr(130, 470, 820, 60, 20); ctx.fillStyle = C.s4; ctx.fill();
      let x0 = 130;
      D.forEach(([v, at], i) => { const w = 820 * v / 100 * clamp(seg(t, at, at + 0.4)); if (w > 1) { rr(x0, 470, w, 60, 20); ctx.fillStyle = [C.acc, "#FFC163", "#FFD58F"][i]; ctx.fill(); txt("+£" + v, x0 + w / 2, 510, F.mono(500, 24), C.onAcc, "center", clamp(w / 80)); } x0 += w; });
      // a withdrawal that does NOT free up room
      const wp = pop(t, Q.payin + 0.2, 0.4);
      if (wp > 0) { ctx.save(); ctx.globalAlpha *= clamp(wp); rr(130, 570, 820, 76, 18); ctx.fillStyle = C.s2; ctx.fill(); txt("Withdrew £30", 160, 618, F.ui(600, 28), C.t1); txt("doesn't free up the limit", 920, 618, F.mono(500, 22), C.t2, "right"); ctx.restore(); }
      const bp = pop(t, Q.hit, 0.35), blocked = t > Q.cash;
      button(blocked ? "Limit reached" : "Deposit £20", 540, 760, 520, 96, blocked ? C.red : C.acc, blocked ? "#fff" : C.onAcc, clamp(bp), 34);
      if (t > Q.hit && t < Q.cash) { const k = seg(t, Q.hit, Q.cash); dot(lerp(860, 600, k), lerp(880, 780, k), 16, C.n1); }
      txt("next deposit waits for the new period", 540, 860, F.mono(400, 22), C.t2, "center", seg(t, Q.no, Q.no + 0.4));
      ctx.restore();
      stamp("NO", 880, 700, C.red, seg(t, Q.no - 0.05, Q.no + 0.2), -0.12, 56);
      const dk = seg(t, Q.sep - 0.1, Q.sep + 0.5);
      hero(dk > 0 ? scramble("30 SEP 2026", dk, 11) : "", 540, 1030, 96, dk);
      skyLabel("deposit limit = only what you pay in", 540, 1092, dk, "center", 30);
      SRC("UK GAMBLING COMMISSION · IGAMING BUSINESS", 540, 1180, seg(t, Q.sep, Q.sep + 0.4), "center");
    },
    // 7: check 3 — behaviour signals flagged for a person to act on
    7(t, S) {
      const p = pop(t, S.t0 + 0.1, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 260, 900, 560, 32, 1, 1, t > Q.flag ? C.red : null);
      label("risk dashboard · example player", 130, 320, C.t3);
      const M = [["Spend", Q.spend, 0.82], ["Time", Q.time, 0.7], ["Patterns", Q.patt, 0.9]];
      M.forEach(([n, at, lvl], i) => {
        const y = 360 + i * 140, on = seg(t, at - 0.1, at + 0.6);
        txt(n, 130, y + 52, F.ui(700, 34), C.t1);
        // sparkline
        ctx.save(); ctx.beginPath();
        for (let j = 0; j <= 30; j++) { const xx = 330 + j * 14, v = 0.25 + 0.15 * Math.sin(j * 0.8 + t * 2 + i) + (j > 18 ? (j - 18) / 12 * (lvl - 0.25) * on : 0); ctx.lineTo(xx, y + 90 - v * 80); }
        ctx.lineWidth = 5; ctx.strokeStyle = on > 0.5 ? C.red : C.blue; ctx.stroke(); ctx.restore();
        rr(790, y + 20, 160, 56, 18); ctx.fillStyle = on > 0.5 ? C.redDim : C.s2; ctx.fill();
        txt(on > 0.5 ? "rising" : "normal", 870, y + 58, F.mono(500, 24), on > 0.5 ? C.red : C.ok, "center");
      });
      ctx.restore();
      const fp = pop(t, Q.flag - 0.1, 0.4);
      if (fp > 0) {
        chip("⚑ FLAG", 300, 900, "#fff", C.red, clamp(fp), "center", 30);
        arrow(400, 900, 600, 900, seg(t, Q.flag, Q.person), C.n1, 5);
        const hp = pop(t, Q.person - 0.2, 0.4);
        if (hp > 0) { ctx.save(); ctx.globalAlpha = clamp(hp); panel(620, 840, 370, 130, 26, 1, 1, C.acc); icon("user", 680, 905, 0.55, C.t1); txt("Human review", 730, 918, F.ui(700, 32), C.t1); ctx.restore(); }
      }
      hero("Spend · time · patterns", 540, 1080, 56, seg(t, Q.patt, Q.patt + 0.4));
      skyLabel("indicators operators must monitor", 540, 1130, seg(t, Q.patt, Q.patt + 0.4), "center", 28);
      SRC("UK GAMBLING COMMISSION · CMS LAW", 540, 1200, seg(t, Q.spend, Q.spend + 0.4), "center");
    },
    // 8: build it once — one player record + one audit trail shared by every brand (design example)
    8(t, S) {
      ["Brand A", "Brand B", "Brand C"].forEach((b, i) => {
        const p = pop(t, S.t0 + 0.1 + i * 0.12, 0.4); if (p <= 0) return;
        const x = 90 + i * 310;
        ctx.save(); ctx.globalAlpha = clamp(p); panel(x, 260, 280, 110, 24, 1); txt(b, x + 140, 328, F.ui(700, 32), C.t1, "center"); ctx.restore();
        arrow(x + 140, 372, 540, 450, seg(t, Q.rec - 0.4, Q.rec), "rgba(255,178,62,0.7)", 4, true);
        if (t > Q.rec) packet(x + 140, 372, 540, 450, t + i * 0.2, 0.9, C.acc, C.accGlow, 2);
      });
      const rp = pop(t, Q.rec - 0.1, 0.4);
      if (rp > 0) { ctx.save(); ctx.globalAlpha = clamp(rp); panel(240, 455, 600, 120, 26, 1, 1, C.acc); icon("user", 310, 515, 0.55, C.t1); txt("One player record", 370, 528, F.ui(800, 36), C.t1); ctx.restore(); }
      const ap = pop(t, Q.audit - 0.1, 0.4);
      if (ap > 0) {
        ctx.save(); ctx.globalAlpha = clamp(ap);
        panel(90, 620, 900, 520, 30, 1);
        label("audit trail · example entries", 130, 680, C.t3);
        const E = [["09:14", "Brand A", "limit lowered £100 → £50"], ["09:15", "Brand B", "GAMSTOP check · clear"], ["21:02", "Brand C", "spend flag → review"], ["21:20", "Brand C", "staff contact logged"], ["00:00", "all", "daily GAMSTOP scan"], ["08:30", "Brand A", "limit raise · waiting 24 h"]];
        const off = Math.max(0, (t - Q.audit) * 0.9);
        ctx.save(); rr(120, 700, 840, 410, 16); ctx.clip();
        for (let i = 0; i < 9; i++) {
          const e = E[(i + Math.floor(off)) % E.length], y = 720 + (i - (off % 1)) * 76;
          rr(130, y, 820, 64, 14); ctx.fillStyle = i % 2 ? C.s2 : C.s3; ctx.fill();
          txt(e[0], 155, y + 42, F.mono(500, 24), C.t2); txt(e[1], 270, y + 42, F.ui(700, 24), "#B86E00"); txt(e[2], 420, y + 42, F.ui(600, 24), C.t1);
        }
        ctx.restore(); ctx.restore();
      }
      txt("shared by every brand · a design pattern, not a quoted rule", 540, 1200, F.mono(400, 22), C.n2, "center", seg(t, Q.brand - 0.3, Q.brand + 0.2));
    },
    // 9: verdict (live) — 600,000 locks hold only because every site checks them daily
    9(t, S) {
      const p = pop(t, S.t0 + 0.1, 0.5);
      clockRing(540, 520, 190, t, (t * 0.3) % 1, C.acc);
      padlock(540, 530, 1.5, 1, C.acc, clamp(p));
      hero("600,000+", 540, 900, 150, seg(t, Q.so, Q.locks9 + 0.3));
      skyLabel("locks", 540, 960, seg(t, Q.locks9 - 0.1, Q.locks9 + 0.3), "center", 36);
      const cp = pop(t, Q.checks - 0.2, 0.4);
      if (cp > 0) chip("hold only if every site checks · every day", 540, 1060 + Math.sin(t * 2) * 4, C.onAcc, C.acc, clamp(cp), "center", 28);
      txt("614,738 on GAMSTOP Online · July 2026", 540, 1150, F.mono(400, 22), C.n2, "center", clamp(p));
    },
    // 10: CTA — set a deposit limit before you play + send to a friend
    10(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(0, (1 - p) * 40);
      panel(140, 280, 800, 560, 34, 1, 1, C.acc);
      label("before you play", 540, 345, C.acc, 1, "center");
      padlock(250, 470, 0.9, seg(t, Q.limit10, Q.limit10 + 0.4), C.acc);
      txt("Deposit limit", 340, 465, F.ui(800, 44), C.t1);
      txt("your choice · per day, week or month", 340, 510, F.mono(400, 22), C.t2);
      toggle(780, 438, seg(t, Q.setL, Q.setL + 0.35));
      rr(200, 600, 680, 180, 22); ctx.fillStyle = C.s2; ctx.fill();
      [["Lower it any time", "applies now", C.ok], ["Raise it", "waits 24 h + confirm", C.acc]].forEach(([a, b, col], i) => {
        const y = 660 + i * 70; dot(240, y - 8, 10, col); txt(a, 270, y, F.ui(700, 30), C.t1); txt(b, 850, y, F.mono(500, 22), C.t2, "right");
      });
      ctx.restore();
      const sp = pop(t, Q.send - 0.1, 0.4);
      if (sp > 0) {
        const pulse = 1 + 0.04 * Math.sin(t * 6);
        ctx.save(); ctx.translate(540, 960); ctx.scale(pulse, pulse); chip("↗ SEND TO A FRIEND WHO BETS", 0, 0, C.onAcc, C.acc, clamp(sp), "center", 34); ctx.restore();
      }
      txt("18+ · need support? GamCare / National Gambling Helpline", 540, 1080, F.mono(400, 22), C.n2, "center", clamp(p));
    },
    // 11: end card — takeaway + follow line (on screen only)
    11(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.5);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 300, 900, 760, 36, 1, 1, C.acc);
      label("takeaway", 540, 380, C.acc, 1, "center");
      ["One sign-up.", "Every site", "locked."].forEach((s, i) => glowText(s, 540, 500 + i * 96, F.num(84), i === 2 ? C.acc : C.t1, null, seg(t, S.t0 + 0.1 + i * 0.25, S.t0 + 0.4 + i * 0.25)));
      for (let i = 0; i < 5; i++) padlock(260 + i * 140, 860, 0.55, seg(t, Q.every11 + i * 0.12, Q.every11 + 0.3 + i * 0.12), i === Math.floor(t * 2) % 5 ? C.acc : C.t2);
      txt("Follow for one of these every day", 540, 1000, F.ui(600, 34), C.t1, "center", seg(t, S.t0 + 0.6, S.t0 + 1.0));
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
