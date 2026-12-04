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
  const KICKER = "AI AGENTS EXPLAINED";       // pill top-right
  const WIN_TITLE = "AI-AGENTS.HTML";         // browser-window title
  // HEAD / PILLS are filled per scene from SC (see story kit)
  const HEAD = [], PILLS = [];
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


  // scenes are defined in SC (story kit); scene k starts at line SC[k].line
  let SC = null, SCN = [];
  const sceneStart = (k) => (k === 0 ? 0 : lines[SC[k].line].t0 - 0.3);
  const sceneEnd = (k) => (k < SC.length - 1 ? sceneStart(k + 1) : DUR);
  const EV = [];
  const ev = (t, type, extra = {}) => { if (t >= 0 && t <= DUR) EV.push({ t: +t.toFixed(3), type, ...extra }); };
  function buildTimeline() {
    SCN = SC.map((s, i) => i);
    SC.forEach((s, i) => { HEAD[i] = s.head; PILLS[i] = s.pills || []; });
    SC.forEach((s, k) => {
      if (k && !s.quiet) ev(sceneStart(k), s.job ? "hit" : "whoosh");
      (s.sfx || []).forEach(([li, w, type, extra]) => ev(w === null ? lines[li].t0 - 0.5 : wt(li, w), type, extra || {}));
    });
    EV.sort((a, b) => a.t - b.t);
    window.EV = EV;
    window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));
  }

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
  const L0 = (li) => lines[li].t0;
  function wrap(s, font, maxW) {
    ctx.save(); ctx.font = font; const out = []; let cur = "";
    for (const w of s.split(" ")) { const tr = cur ? cur + " " + w : w; if (ctx.measureText(tr).width > maxW && cur) { out.push(cur); cur = w; } else cur = tr; }
    if (cur) out.push(cur); ctx.restore(); return out;
  }
  function para(s, x, y, maxW, font, color, lh, a = 1, align = "left") { const ls = wrap(s, font, maxW); ls.forEach((l, i) => txt(l, x, y + i * lh, font, color, align, a)); return ls.length * lh; }
  function bot(cx, cy, s, t = 0, color = C.acc, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy + Math.sin(t * 2) * 4); ctx.scale(s, s);
    ctx.lineWidth = 6; ctx.strokeStyle = color; ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(0, -68); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -76, 9, 0, 7); ctx.fillStyle = color; ctx.fill();
    rr(-62, -48, 124, 100, 30); ctx.fillStyle = "#fff"; ctx.fill(); ctx.stroke();
    const blink = Math.sin(t * 2.3 + cx) > 0.96 ? 0.15 : 1;
    [-24, 24].forEach((dx) => { ctx.beginPath(); ctx.ellipse(dx, -4, 10, 13 * blink, 0, 0, 7); ctx.fillStyle = color; ctx.fill(); });
    rr(-20, 22, 40, 7, 3); ctx.fill();
    ctx.restore();
  }
  function person(cx, cy, s, color = C.ok, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.beginPath(); ctx.arc(cx, cy, 62 * s, 0, 7); ctx.fillStyle = color === C.ok ? "rgba(35,162,109,0.12)" : C.s3; ctx.fill();
    ctx.restore(); icon("user", cx, cy + 6 * s, 1.15 * s, color, a);
  }
  // chat bubbles: who = p (player) | a (agent) | h (human) | tool | sys
  function bubble(x, y, w, m, a) {
    const who = m.who, mono = who === "tool", font = mono ? F.mono(500, 23) : F.ui(500, 28), lh = mono ? 32 : 37;
    const maxW = w * (mono || who === "sys" ? 0.95 : 0.78) - 48;
    const ls = wrap(m.text, font, maxW);
    ctx.save(); ctx.font = font; const tw = Math.max(...ls.map((l) => ctx.measureText(l).width), m.tag ? 220 : 0); ctx.restore();
    const bw = Math.min(maxW + 48, tw + 48), bh = ls.length * lh + 30 + (m.tag ? 30 : 0);
    if (a <= 0) return bh;
    const bx = who === "p" ? x + w - bw : x;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    const ax = who === "p" ? bx + bw : bx, sc = lerp(0.88, 1, backOut(clamp(a)));
    ctx.translate(ax, y); ctx.scale(sc, sc); ctx.translate(-ax, -y);
    const fill = { p: C.ink, a: "#fff", h: "#EAF6F0", tool: C.s3, sys: "#FFF1E8" }[who];
    rr(bx, y, bw, bh, 22); ctx.fillStyle = fill; ctx.fill();
    if (who === "a" || who === "sys") { ctx.lineWidth = 3; ctx.strokeStyle = C.acc; ctx.stroke(); }
    if (who === "h") { ctx.lineWidth = 3; ctx.strokeStyle = C.ok; ctx.stroke(); }
    let yy = y + 15;
    if (m.tag) { txt(m.tag.toUpperCase(), bx + 24, yy + 20, F.mono(500, 20), who === "h" ? C.ok : who === "a" || who === "sys" ? C.acc : who === "p" ? "#B8BCC6" : C.t3, "left", 1, 2); yy += 30; }
    ls.forEach((l, i) => txt(l, bx + 24, yy + 27 + i * lh, font, who === "p" ? "#fff" : mono ? C.t2 : C.t1));
    ctx.restore();
    return bh;
  }
  function typing(x, y, t, col = C.acc) {
    rr(x, y, 110, 54, 22); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.stroke();
    for (let i = 0; i < 3; i++) dot(x + 32 + i * 23, y + 27 - Math.max(0, Math.sin(t * 8 - i)) * 6, 7, col);
  }
  function chat(t, x, y, w, h, title, msgs, o = {}) {
    panel(x, y, w, h, 30, 1, 1, o.stroke || null);
    if (o.avatar !== false) bot(x + 52, y + 44, 0.32, t);
    txt(title, x + 96, y + 54, F.ui(700, 30), C.t1);
    if (o.sub) txt(o.sub, x + w - 30, y + 52, F.mono(500, 21), C.t3, "right");
    ctx.fillStyle = C.border; ctx.fillRect(x, y + 84, w, 2);
    ctx.save(); rr(x + 2, y + 86, w - 4, h - 88, 28); ctx.clip();
    const gap = 14, hs = msgs.map((m) => bubble(0, 0, w - 60, m, 0));
    let total = 0; msgs.forEach((m, i) => { if (t >= m.at - 0.15) total += hs[i] + gap; });
    const nxt = msgs.find((m) => t < m.at - 0.15 && m.at - t < 1.3 && m.who !== "p");
    if (nxt) total += 54 + gap;
    const avail = h - 116, scroll = Math.max(0, total - avail);
    let yy = y + 104 - scroll;
    msgs.forEach((m, i) => { if (t < m.at - 0.15) return; bubble(x + 30, yy, w - 60, m, seg(t, m.at - 0.15, m.at + 0.2)); yy += hs[i] + gap; });
    if (nxt) typing(x + 30, yy, t, nxt.who === "h" ? C.ok : C.acc);
    ctx.restore();
  }
  // case file card: rows [label, text, at]
  function caseCard(t, x, y, w, o, a) {
    if (a <= 0) return 0;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(0, (1 - clamp(a)) * 30);
    let yy = y + 128; const rowsH = [];
    (o.rows || []).forEach(([k, v]) => { rowsH.push(56 + wrap(v, F.ui(500, 29), w - 80).length * 38 + 14); });
    const h = 140 + rowsH.reduce((s, v) => s + v, 0) + 10;
    panel(x, y, w, h, 28, 1, 1, o.stroke || null);
    chip(o.tag || "REAL CASE", x + 30, y + 50, "#fff", C.ink, 1, "left", 22);
    txt(o.date || "", x + w - 30, y + 58, F.mono(500, 24), C.t3, "right");
    txt(o.title, x + 30, yy - 6, F.head(o.titlePx || 46), C.t1);
    yy += 24;
    (o.rows || []).forEach(([k, v, at], i) => {
      const q = seg(t, at, at + 0.35);
      if (q > 0) { label(k, x + 30, yy + 30, o.keyCol || C.acc, q); para(v, x + 30, yy + 74, w - 80, F.ui(500, 29), C.t1, 38, q); }
      yy += rowsH[i];
    });
    ctx.restore();
    return h;
  }
  function quoteCard(t, x, y, w, q, who, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    const ls = wrap("“" + q + "”", F.head(46), w - 100), h = ls.length * 58 + 130;
    panel(x, y, w, h, 28, 1, 1, C.acc);
    txt("“", x + 30, y + 90, F.head(120), C.accDim);
    ls.forEach((l, i) => txt(l, x + 50, y + 80 + i * 58, F.head(46), C.t1));
    txt(who, x + 50, y + h - 34, F.mono(500, 23), C.t2);
    ctx.restore();
  }
  // big job title card
  function jobScene(n, title, ic, tag) {
    return (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.5);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 300, 900, 860, 40, 1, 1, C.acc);
      label("job " + n + " of 6", 540, 390, C.acc, 1, "center");
      for (let i = 1; i <= 6; i++) { const on = i === n, x = 540 + (i - 3.5) * 64; rr(x - 22, 420, 44, 12, 6); ctx.fillStyle = i < n ? C.ink : on ? C.acc : C.s4; ctx.fill(); }
      const cx = 540, cy = 650;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.6); ctx.setLineDash([18, 16]); ctx.lineWidth = 5; ctx.strokeStyle = C.acc; ctx.beginPath(); ctx.arc(0, 0, 150, 0, 7); ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.arc(cx, cy, 120, 0, 7); ctx.fillStyle = C.accDim; ctx.fill();
      if (ic === "bot") bot(cx, cy + 10, 0.9, t); else if (ic === "server" || ic === "doc" || ic === "gear") icon2(ic, cx, cy, 1.0, C.acc); else if (["card", "bank", "ledger", "radar"].includes(ic)) icon3(ic, cx, cy, 1.0, C.acc); else icon(ic, cx, cy, ic === "lock" ? 2.2 : 1.3, C.acc);
      const e = expOut(seg(t, S.t0 + 0.2, S.t0 + 0.7));
      ctx.save(); ctx.globalAlpha *= e; txt(title, 540, 940 + (1 - e) * 20, F.head(84), C.t1, "center"); ctx.restore();
      txt(tag, 540, 1020, F.mono(500, 26), C.t2, "center", seg(t, S.t0 + 0.5, S.t0 + 0.9));
      ctx.restore();
    };
  }
  function numScramble(s, k, seed) { return k >= 1 ? s : scramble(s, k, seed); }
  function meter(x, y, w, v, col, label_) { rr(x, y, w, 26, 13); ctx.fillStyle = C.s4; ctx.fill(); rr(x, y, Math.max(26, w * clamp(v)), 26, 13); ctx.fillStyle = col; ctx.fill(); if (label_) txt(label_, x, y - 14, F.mono(500, 22), C.t2); }
  function check(x, y, ok, a = 1, s = 0.6) { if (ok) icon("check", x, y, s, C.ok, a); else icon2("x", x, y, s * 0.8, C.red, a); }
  function flowLine(x1, y1, x2, y2, t, a, col = C.acc, speed = 0.8) { if (a <= 0) return; arrow(x1, y1, x2, y2, clamp(a), "rgba(20,22,30,0.14)", 3, true); if (a >= 1) packet(x1, y1, x2, y2, t, speed, col, C.accGlow, 2); }
  function liveRing(x, y, w, h, t, col = "rgba(255,106,19,") { const r = (t * 0.7) % 1; ctx.save(); rr(x - r * 14, y - r * 14, w + r * 28, h + r * 28, 30); ctx.lineWidth = 3; ctx.strokeStyle = col + (0.55 * (1 - r)) + ")"; ctx.stroke(); ctx.restore(); }
  // ---------- scenes: SC[k] = { line, head, pills, sfx, draw } ----------
  SC = [
    // 0 — Klarna hook
    { line: 0, head: ["2.3 million chats.", "One AI assistant."], pills: [["KLARNA · FIRST MONTH · 2024", "dot"], ["Company figures", "plain"]],
      sfx: [[0, "2.3", "grains", { dur: 0.9 }], [0, "chats", "hit"], [1, "two-thirds", "rise", { dur: 0.6 }], [1, "700", "chord"]],
      draw(t, S) {
        const p = pop(t, S.t0 + 0.05, 0.45);
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(90, 260, 900, 470, 32, 1, 1, C.acc);
        label("klarna · ai assistant · first month", 130, 320, C.t3);
        const k = expOut(seg(t, wt(0, "2.3"), wt(0, "2.3") + 1.2));
        txt((2.3 * k).toFixed(1), 130, 500, F.num(190), C.acc);
        txt("million", 520, 470, F.num(70), C.t1); txt("customer chats", 520, 520, F.ui(600, 34), C.t2);
        bot(860, 380, 0.7, t);
        for (let i = 0; i < 14; i++) { const ph = ((t * 0.9) + i / 14) % 1; const x = 130 + ph * 820, y = 600 + (i % 3) * 36; ctx.save(); ctx.globalAlpha *= Math.sin(ph * Math.PI) * clamp(k * 2); rr(x, y, 60, 24, 12); ctx.fillStyle = i % 4 ? C.s4 : C.accDim; ctx.fill(); ctx.restore(); }
        ctx.restore();
        const q = pop(t, wt(1, "two-thirds") - 0.2, 0.45);
        if (q > 0) {
          ctx.save(); ctx.globalAlpha = clamp(q);
          panel(90, 770, 900, 440, 32, 1);
          const cx = 250, cy = 990, r = 120, kk = expOut(seg(t, wt(1, "two-thirds"), wt(1, "two-thirds") + 0.9));
          ctx.lineWidth = 48; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.strokeStyle = C.s4; ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (2 / 3) * kk); ctx.strokeStyle = C.acc; ctx.stroke();
          txt("2/3", cx, cy + 22, F.num(64), C.t1, "center"); txt("of support chats", cx, cy + 180, F.mono(500, 22), C.t2, "center");
          const k7 = seg(t, wt(1, "700") - 0.1, wt(1, "700") + 1.4);
          for (let i = 0; i < 700; i++) { const c = i % 35, rw = Math.floor(i / 35); const on = i / 700 < k7; ctx.fillStyle = on ? (rw % 5 === 0 ? C.acc : "#FFB27F") : C.s4; ctx.fillRect(450 + c * 14.5, 820 + rw * 14.5, 10, 10); }
          txt(k7 > 0 ? "≈ " + Math.round(700 * k7) + " full-time agents' work" : "", 450, 1150, F.ui(700, 32), C.t1);
          txt("by the company's own count", 450, 1186, F.mono(500, 22), C.t3);
          ctx.restore();
        }
        SRC("KLARNA PRESS RELEASE (27 FEB 2024) · OPENAI · ITPRO", 540, 1268, seg(t, wt(0, "2.3"), wt(0, "2.3") + 0.4), "center");
      } },
    // 1 — Air Canada
    { line: 2, head: ["Then a chatbot", "cost an airline."], pills: [["AIR CANADA · FEB 2024", "dot"], ["Tribunal ruling", "dark"]],
      sfx: [[2, "refund", "alert"], [2, "pay", "stamp"], [3, "separate", "drawer"], [3, "remarkable", "stamp"]],
      draw(t, S) {
        chat(t, 90, 260, 900, 400, "Airline chatbot", [
          { who: "p", text: "My grandmother died. Is there a bereavement fare?", at: wt(2, "grieving") },
          { who: "a", tag: "chatbot · paraphrased", text: "Book now, and claim the discount within 90 days.", at: wt(2, "refund") }
        ], { sub: "2022 · paraphrased" });
        const h = caseCard(t, 90, 690, 900, { tag: "REAL CASE", date: "BC TRIBUNAL · FEB 2024", title: "Moffatt v. Air Canada", titlePx: 42, rows: [
          ["the problem", "That refund rule didn't exist.", wt(2, "didn't")],
          ["airline's defence", "The bot is “a separate legal entity”.", wt(3, "separate")],
          ["tribunal", "“A remarkable submission.” The airline pays about C$812.", wt(3, "remarkable")]
        ] }, pop(t, wt(2, "didn't") - 0.3, 0.4));
        stamp("AIRLINE PAYS", 790, 590, C.red, seg(t, wt(2, "pay"), wt(2, "pay") + 0.3), -0.08, 34);
        if (t > wt(3, "remarkable")) liveRing(90, 690, 900, h, t);
        SRC("CBC NEWS · CBS NEWS · ARS TECHNICA", 540, 1268, seg(t, wt(2, "pay"), wt(2, "pay") + 0.4), "center");
      } },
    // 2 — the question + roadmap
    { line: 4, head: ["Should an AI agent", "touch your money?"], pills: [["Today", "dark"], ["6 jobs", "plain"], ["Controls", "plain"]],
      sfx: [[4, "casino", "pop"], [4, "agent", "alert"], [4, "money", "hit"], [5, "agents", "tick"], [5, "six", "tick"], [5, "controls", "chime"]],
      draw(t, S) {
        const p = pop(t, S.t0 + 0.05, 0.45);
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(90, 260, 900, 520, 34, 1);
        bot(250, 520, 1.0, t, C.acc, pop(t, wt(4, "agent") - 0.2, 0.4));
        icon("vault", 800, 510, 1.5, C.t1);
        txt("PLAYER FUNDS", 800, 680, F.mono(500, 24), C.t2, "center");
        const k = seg(t, wt(4, "touch"), wt(4, "money") + 0.4);
        arrow(340, 510, lerp(340, 680, k), 510, k, C.acc, 5, true, [14, 12]);
        if (t > wt(4, "money")) { const s = 1 + 0.08 * Math.sin(t * 5); ctx.save(); ctx.translate(540, 410); ctx.scale(s, s); txt("?", 0, 30, F.head(120), C.acc, "center"); ctx.restore(); }
        ctx.restore();
        [["1", "What agents really are", wt(5, "agents")], ["2", "Six real jobs in iGaming", wt(5, "six")], ["3", "The controls that keep them safe", wt(5, "controls")]].forEach(([n, s, at], i) => {
          const q = pop(t, at, 0.35); if (q <= 0) return;
          const y = 830 + i * 130, on = Math.floor((t - at) * 1.2) % 3 === 0 && t > wt(5, "controls") + 0.5;
          ctx.save(); ctx.globalAlpha = clamp(q);
          panel(90, y, 900, 110, 24, on ? 1 : 2, 1, on ? C.acc : null);
          txt(n, 150, y + 72, F.num(56), C.acc, "center"); txt(s, 210, y + 70, F.ui(700, 38), C.t1);
          ctx.restore();
        });
      } },
    // 3 — chatbot vs agent, the loop
    { line: 6, head: ["A chatbot talks.", "An agent acts."], pills: [["Definition", "dot"]],
      sfx: [[6, "chatbot", "pop"], [6, "act", "snap"], [7, "reads", "tick"], [7, "works", "tick"], [7, "tools", "tick"], [7, "step", "chime"]],
      draw(t, S) {
        const cols = [["Chatbot", "talks", wt(6, "chatbot"), C.t2], ["Agent", "talks + acts", wt(6, "agent", 0.6), C.acc]];
        cols.forEach(([n, s, at, col], i) => {
          const q = pop(t, at, 0.4); if (q <= 0) return;
          const x = 90 + i * 460;
          ctx.save(); ctx.globalAlpha = clamp(q);
          panel(x, 260, 440, 330, 30, 1, 1, i ? C.acc : null);
          if (i) bot(x + 220, 380, 0.8, t); else { rr(x + 150, 320, 140, 100, 24); ctx.lineWidth = 6; ctx.strokeStyle = C.t2; ctx.stroke(); for (let j = 0; j < 3; j++) dot(x + 190 + j * 30, 370, 8, C.t2); }
          txt(n, x + 220, 500, F.head(48), C.t1, "center"); txt(s, x + 220, 550, F.mono(500, 26), col, "center");
          ctx.restore();
        });
        // the loop
        const N = [["Request", "user", wt(7, "reads")], ["Plan", "gear", wt(7, "works")], ["Tools & data", "server", wt(7, "tools")], ["Action", "check", wt(7, "step")]];
        const cx = 540, cy = 930, R = 230;
        const lp = pop(t, wt(7, "reads") - 0.3, 0.4);
        if (lp > 0) { ctx.save(); ctx.globalAlpha = clamp(lp); panel(90, 630, 900, 600, 30, 2); label("the agent loop", 130, 690, C.t3); ctx.restore(); }
        N.forEach(([n, ic, at], i) => {
          const q = pop(t, at, 0.35); if (q <= 0) return;
          const a = -Math.PI / 2 + i * Math.PI / 2, x = cx + Math.cos(a) * R * 1.25, y = cy + Math.sin(a) * R * 0.95;
          ctx.save(); ctx.globalAlpha = clamp(q);
          panel(x - 140, y - 55, 280, 110, 24, 1, 1, t > at && t < at + 1.2 ? C.acc : null);
          if (ic === "gear" || ic === "server") icon2(ic, x - 85, y, 0.42, C.acc); else icon(ic, x - 85, y + (ic === "user" ? 4 : 0), ic === "check" ? 0.9 : 0.7, C.acc);
          txt(n, x - 40, y + 11, F.ui(700, 30), C.t1);
          ctx.restore();
        });
        if (t > wt(7, "step")) { const ph = (t * 0.5) % 1, a = -Math.PI / 2 + ph * Math.PI * 2; dot(cx + Math.cos(a) * R * 0.7, cy + Math.sin(a) * R * 0.55, 12, C.acc, C.accGlow); }
        if (t > wt(7, "step")) bot(cx, cy, 0.55, t);
      } },
    // 4 — where's my withdrawal
    { line: 8, head: ["Same question.", "Different answer."], pills: [["Example conversation", "plain"]],
      sfx: [[8, "withdrawal", "pop"], [9, "chatbot", "tick"], [9, "checks", "tick"], [9, "verification", "alert"], [9, "document", "chime"], [10, "answer", "snap"]],
      draw(t, S) {
        const cb = pop(t, wt(9, "chatbot"), 0.4);
        if (cb > 0) {
          ctx.save(); ctx.globalAlpha = clamp(cb) * (t > wt(9, "agent", 0.2) ? 0.55 : 1);
          panel(90, 260, 900, 200, 26, 2);
          label("a plain chatbot", 130, 310, C.t3);
          para("“Withdrawals can take 1–5 business days. See our help page.”", 130, 360, 820, F.ui(500, 30), C.t2, 38);
          ctx.restore();
          if (t > wt(9, "agent", 0.2)) txt("generic", 950, 310, F.mono(500, 22), C.red, "right");
        }
        chat(t, 90, 490, 900, 740, "Support agent", [
          { who: "p", tag: "player", text: "Where's my withdrawal?", at: wt(8, "withdrawal") },
          { who: "tool", text: "payouts.lookup → status: ON HOLD", at: wt(9, "checks") },
          { who: "tool", text: "verification.status → proof of address: missing", at: wt(9, "verification") },
          { who: "a", tag: "agent", text: "Your payout is on hold until we verify your address. Upload a recent bank statement or utility bill here, and it moves on.", at: wt(9, "document") }
        ], { sub: "example", stroke: t > wt(10, "answer") ? C.acc : null });
        if (t > wt(10, "answer")) liveRing(90, 490, 900, 740, t);
      } },
    // 5 — tools = power, limited permissions
    { line: 11, head: ["Every tool", "is a new power."], pills: [["Example permission set", "plain"]],
      sfx: [[11, "tool", "tick"], [11, "power", "alert"], [11, "money", "tick"], [11, "safety", "tick"], [12, "limited", "lock"]],
      draw(t, S) {
        const cx = 540, cy = 520;
        const T = ["Wallet", "Payments", "Accounts", "Limits", "KYC", "Bonuses"];
        T.forEach((n, i) => {
          const q = pop(t, wt(11, "tool") + i * 0.12, 0.35); if (q <= 0) return;
          const a = -Math.PI / 2 + i * Math.PI / 3, x = cx + Math.cos(a) * 360, y = cy + Math.sin(a) * 210;
          const hot = t > wt(11, "power");
          ctx.strokeStyle = hot ? "rgba(229,72,77,0.35)" : "rgba(20,22,30,0.15)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke();
          if (hot) packet(cx, cy, x, y, t + i * 0.3, 0.9, C.red, C.redGlow, 1);
          chip(n, x, y, hot ? "#fff" : C.t1, hot ? C.red : "#fff", clamp(q), "center", 26);
        });
        bot(cx, cy, 0.9, t);
        const pp = pop(t, wt(12, "operational") - 0.3, 0.45);
        if (pp > 0) {
          ctx.save(); ctx.globalAlpha = clamp(pp);
          panel(90, 800, 900, 420, 30, 1, 1, t > wt(12, "limited") ? C.acc : null);
          label("permissions · example", 130, 856, C.t3);
          txt("read", 700, 856, F.mono(500, 24), C.t2, "center"); txt("change", 880, 856, F.mono(500, 24), C.t2, "center");
          [["Help articles", 1, 0], ["Player account", 1, 0], ["Payment status", 1, 0], ["Limits & self-exclusion", 1, 0]].forEach(([n, r, c], i) => {
            const y = 920 + i * 72, q = seg(t, wt(12, "limited") + i * 0.15, wt(12, "limited") + 0.3 + i * 0.15);
            txt(n, 130, y + 10, F.ui(600, 32), C.t1); check(700, y, r, q); check(880, y, c, q);
          });
          ctx.restore();
        }
      } },
    // 6 — the autonomy ladder
    { line: 13, head: ["Three levels", "of autonomy."], pills: [["Framework", "dot"], ["Our take", "plain"]],
      sfx: [[14, "one", "pop"], [15, "two", "pop"], [16, "three", "pop"], [16, "resending", "tick"], [17, "ladder", "chime"]],
      draw(t, S) {
        const L = [["LEVEL 1", "Suggests", "a person does the work", wt(14, "one")], ["LEVEL 2", "Prepares", "a person approves first", wt(15, "two")], ["LEVEL 3", "Acts alone", "only small, low-risk, easy-to-undo steps", wt(16, "three")]];
        L.forEach(([lv, n, d, at], i) => {
          const q = pop(t, at, 0.4); if (q <= 0) return;
          const x = 90 + i * 60, y = 1000 - i * 240, w = 780;
          ctx.save(); ctx.globalAlpha = clamp(q); ctx.translate(0, (1 - q) * 40);
          panel(x, y, w, 200, 28, 1, 1, i === 2 ? C.acc : null);
          label(lv, x + 34, y + 54, C.acc);
          txt(n, x + 34, y + 120, F.head(52), C.t1);
          txt(d, x + 34, y + 170, F.ui(500, 28), C.t2);
          if (i === 0) icon("user", x + w - 90, y + 105, 1.0, C.t2);
          if (i === 1) { icon("user", x + w - 150, y + 105, 0.9, C.t2); icon("check", x + w - 70, y + 105, 0.9, C.ok); }
          if (i === 2) bot(x + w - 90, y + 110, 0.55, t);
          ctx.restore();
        });
        const e = pop(t, wt(16, "resending"), 0.35);
        if (e > 0) chip("e.g. resend a verification email", 300, 300 + 0, "#1a0c02", C.accDim, clamp(e), "left", 24);
        if (t > wt(17, "ladder") - 0.3) { const lv = Math.floor((t * 0.8) % 3); const y = 1100 - lv * 240; dot(1005 - (2 - lv) * 60 + lv * 0, y, 14, C.acc, C.accGlow); txt("?", 1005, y - 40, F.head(48), C.acc, "center", seg(t, wt(17, "ladder"), wt(17, "ladder") + 0.3)); }
      } },
    // 7 — job 1 card
    { line: 18, job: 1, head: ["Job 1:", "player support."], pills: [["Support", "dark"], ["Payments", "plain"], ["Fraud", "plain"]], draw: jobScene(1, "Player support", "bot", "answers, then hands over") },
    // 8 — routine tickets at scale
    { line: 19, head: ["Routine tickets,", "around the clock."], pills: [["Illustrative flow", "plain"]],
      sfx: [[19, "deposits", "tick"], [19, "withdrawals", "tick"], [19, "verification", "tick"], [19, "settings", "tick"], [20, "clock", "chime"], [20, "language", "pop"], [20, "approved", "lock"]],
      draw(t, S) {
        const cats = [["Deposits", wt(19, "deposits")], ["Withdrawals", wt(19, "withdrawals")], ["Verification", wt(19, "verification")], ["Account settings", wt(19, "settings")]];
        const p = pop(t, S.t0 + 0.05, 0.4);
        ctx.save(); ctx.globalAlpha = clamp(p); panel(90, 260, 900, 560, 30, 1); label("incoming tickets", 130, 316, C.t3); ctx.restore();
        cats.forEach(([n, at], i) => { const q = pop(t, at, 0.3); if (q > 0) chip(n, 130, 380 + i * 100, C.t1, C.s3, clamp(q), "left", 26); });
        bot(720, 540, 0.95, t);
        for (let i = 0; i < 8; i++) { const ph = ((t * 0.45) + i / 8) % 1, row = i % 4; if (t < wt(19, "settings")) break; const x = lerp(420, 640, ph), y = lerp(380 + row * 100, 540, ph); ctx.save(); ctx.globalAlpha = Math.sin(ph * Math.PI); rr(x, y - 14, 40, 28, 8); ctx.fillStyle = C.s4; ctx.fill(); ctx.restore(); }
        if (t > wt(19, "settings")) for (let i = 0; i < 4; i++) { const ph = ((t * 0.45) + i / 4) % 1; icon("check", lerp(800, 960, ph), 540 + Math.sin(ph * 6) * 10, 0.6, C.ok, Math.sin(ph * Math.PI)); }
        const q = pop(t, wt(20, "around") - 0.2, 0.4);
        if (q > 0) {
          ctx.save(); ctx.globalAlpha = clamp(q);
          panel(90, 860, 430, 360, 30, 1);
          const cx = 305, cy = 1020; ctx.lineWidth = 8; ctx.strokeStyle = C.s4; ctx.beginPath(); ctx.arc(cx, cy, 100, 0, 7); ctx.stroke();
          ctx.strokeStyle = C.acc; ctx.beginPath(); ctx.arc(cx, cy, 100, -Math.PI / 2, -Math.PI / 2 + ((t * 0.3) % 1) * Math.PI * 2); ctx.stroke();
          txt("24/7", cx, cy + 22, F.num(64), C.t1, "center"); label("around the clock", cx, 1180, C.t3, 1, "center");
          panel(560, 860, 430, 360, 30, 1);
          label("player's language", 600, 916, C.t3);
          const langs = ["English", "Português", "Deutsch", "Español", "Suomi", "Italiano"];
          const li = Math.floor(t * 1.2) % langs.length;
          langs.forEach((s, i) => chip(s, 600 + (i % 2) * 190, 980 + Math.floor(i / 2) * 64, i === li ? "#1a0c02" : C.t2, i === li ? C.acc : C.s3, seg(t, wt(20, "language"), wt(20, "language") + 0.4), "left", 22));
          if (t > wt(20, "approved")) { icon2("doc", 620, 1172, 0.3, C.ok); txt("approved help content only", 650, 1180, F.ui(600, 24), C.ok); }
          ctx.restore();
        }
      } },
    // 9 — 3 a.m. Portuguese bonus chat
    { line: 21, head: ["3 a.m.,", "in Portuguese."], pills: [["Example conversation", "plain"], ["Amounts: example", "plain"]],
      sfx: [[21, "Portuguese", "pop"], [22, "bonus", "tick"], [22, "account", "tick"], [22, "wagering", "chime"], [22, "queue", "snap"]],
      draw(t, S) {
        chat(t, 90, 260, 900, 860, "Support agent", [
          { who: "p", tag: "player · 03:12", text: "Por que meu bônus não foi creditado?", at: wt(21, "Portuguese") },
          { who: "tool", text: "bonus.terms → wagering requirement: R$ 200", at: wt(22, "bonus") },
          { who: "tool", text: "account.wagering → R$ 80 done", at: wt(22, "account") },
          { who: "a", tag: "agent · in Portuguese", text: "Seu bônus será liberado depois de mais R$ 120 em apostas.", at: wt(22, "wagering") },
          { who: "sys", tag: "translation", text: "Your bonus unlocks after R$ 120 more in bets.", at: wt(22, "wagering") + 0.6 }
        ], { sub: "03:12 · example" });
        const q = pop(t, wt(22, "queue"), 0.35);
        if (q > 0) { chip("queue: 0", 130, 1170, "#fff", C.ok, clamp(q), "left", 24); chip("no guesswork: read from the account", 330, 1170, C.t1, C.s3, clamp(q), "left", 24); }
      } },
    // 10 — Klarna 11 min -> under 2
    { line: 23, head: ["11 minutes", "to under 2."], pills: [["KLARNA · 2024", "dot"], ["Company figures", "plain"]],
      sfx: [[23, "eleven", "tick"], [23, "two", "chime"]],
      draw(t, S) {
        const p = pop(t, S.t0 + 0.05, 0.45);
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(90, 300, 900, 820, 34, 1);
        label("time to resolve a chat · klarna", 130, 370, C.t3);
        const a = expOut(seg(t, wt(23, "eleven") - 0.2, wt(23, "eleven") + 0.8)), b = expOut(seg(t, wt(23, "two") - 0.2, wt(23, "two") + 0.6));
        txt("Before", 130, 490, F.ui(700, 36), C.t1); rr(130, 520, 820 * a, 90, 20); ctx.fillStyle = C.t3; ctx.fill(); txt("11 min", 150 + 820 * a - 170, 580, F.num(48), "#fff", "left", a);
        txt("With the AI assistant", 130, 720, F.ui(700, 36), C.acc); rr(130, 750, Math.max(20, 820 * (2 / 11) * b), 90, 20); ctx.fillStyle = C.acc; ctx.fill(); txt("< 2 min", 130 + 820 * (2 / 11) * b + 24, 810, F.num(48), C.acc, "left", b);
        const cx = 820, cy = 980, sw = (t * 1.5) % (Math.PI * 2);
        ctx.lineWidth = 6; ctx.strokeStyle = C.t2; ctx.beginPath(); ctx.arc(cx, cy, 70, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(sw) * 55, cy - Math.cos(sw) * 55); ctx.strokeStyle = C.acc; ctx.stroke(); rr(cx - 14, cy - 92, 28, 14, 4); ctx.fillStyle = C.t2; ctx.fill();
        txt("by the company's own figures", 130, 1000, F.mono(500, 24), C.t3);
        ctx.restore();
        SRC("KLARNA PRESS RELEASE · OPENAI", 540, 1268, seg(t, wt(23, "eleven"), wt(23, "eleven") + 0.4), "center");
      } },
    // 11 — handoff
    { line: 24, head: ["Not a ticket.", "A person, now."], pills: [["Example conversation", "plain"], ["Handoff", "green"]],
      sfx: [[24, "lost", "alert"], [24, "stop", "freeze", { dur: 0.6 }], [25, "person", "chime"], [25, "history", "drawer"], [25, "repeat", "pop"]],
      draw(t, S) {
        chat(t, 90, 260, 900, 960, "Support", [
          { who: "p", tag: "player", text: "I've lost my rent money, and I can't stop.", at: wt(24, "lost") },
          { who: "sys", tag: "risk signal", text: "Safer gambling concern detected. Transferring to player care.", at: wt(25, "hand") },
          { who: "tool", text: "handoff → player care · full chat history attached", at: wt(25, "history") },
          { who: "h", tag: "human · player care", text: "Hi, I'm Sam. I've read your messages, so there's no need to repeat anything. Let's talk it through.", at: wt(25, "repeat") }
        ], { sub: "example" });
        if (t > wt(25, "history") && t < wt(25, "repeat") + 0.6) { const k = seg(t, wt(25, "history"), wt(25, "repeat")); icon2("doc", lerp(200, 880, inOut(k)), 1150 - Math.sin(k * Math.PI) * 60, 0.5, C.ok); }
        if (t > wt(25, "repeat")) person(900, 1140, 0.6);
      } },
    // 12 — always a human + EU AI Act disclosure
    { line: 26, head: ["Always a human.", "And say it's AI."], pills: [["KLARNA · MAY 2025", "dot"], ["EU AI ACT ART. 50", "dark"]],
      sfx: [[26, "changed", "whoosh"], [26, "human", "chime"], [27, "EU", "pop"], [27, "AI", "stamp"]],
      draw(t, S) {
        quoteCard(t, 90, 270, 900, "There will always be a human if you want.", "Klarna's CEO, to Bloomberg · May 2025", pop(t, wt(26, "told") - 0.2, 0.45));
        const q = pop(t, wt(27, "EU") - 0.2, 0.45);
        if (q > 0) {
          ctx.save(); ctx.globalAlpha = clamp(q);
          panel(90, 620, 900, 600, 30, 1, 1, C.acc);
          chip("EU AI ACT · ARTICLE 50 · FROM 2 AUG 2026", 130, 680, "#fff", C.ink, 1, "left", 22);
          panel(170, 740, 740, 420, 30, 2);
          rr(190, 760, 700, 76, 18); ctx.fillStyle = C.accDim; ctx.fill();
          bot(240, 800, 0.3, t); txt("You're chatting with an AI assistant", 290, 810, F.ui(700, 28), C.t1);
          const k = seg(t, wt(27, "AI") - 0.3, wt(27, "AI") + 0.3); if (k > 0) liveRing(190, 760, 700, 76, t);
          para("Chatbots must make it clear people are talking to an AI, unless that's already obvious.", 210, 900, 660, F.ui(500, 29), C.t2, 38);
          chip("Talk to a human", 210, 1100, "#fff", C.ok, 1, "left", 24);
          ctx.restore();
        }
        SRC("BLOOMBERG via ENTREPRENEUR · TECHCRUNCH · AI ACT ART. 50 · MORGAN LEWIS", 540, 1268, seg(t, wt(26, "told"), wt(26, "told") + 0.4), "center");
      } },
    // 13 — job 2 card
    { line: 28, job: 1, head: ["Job 2:", "payments operations."], pills: [["Support", "plain"], ["Payments", "dark"], ["Fraud", "plain"]], draw: jobScene(2, "Payments ops", "card", "investigates, retries by the playbook") },
    // 14 — failed deposit: three checks + decision
    { line: 29, head: ["A deposit fails.", "Three checks."], pills: [["Illustrative", "plain"], ["Amounts: example", "plain"]],
      sfx: [[29, "fails", "alert"], [30, "provider", "tick"], [30, "decline", "tick"], [30, "routes", "tick"], [31, "insufficient", "stamp"], [31, "timed", "pop"], [31, "backup", "chime"]],
      draw(t, S) {
        const p = pop(t, S.t0 + 0.05, 0.4);
        ctx.save(); ctx.globalAlpha = clamp(p);
        const shake = t > wt(29, "fails") && t < wt(29, "fails") + 0.4 ? Math.sin(t * 80) * 6 : 0;
        panel(90 + shake, 260, 900, 120, 24, 1, 1, t > wt(29, "fails") ? C.red : null);
        icon3("card", 160 + shake, 320, 0.45, C.t1); txt("Deposit · €50 · card", 220 + shake, 333, F.ui(700, 32), C.t1);
        if (t > wt(29, "fails")) chip("FAILED", 820, 320, "#fff", C.red, 1, "left", 24);
        ctx.restore();
        const CK = [["1", "Provider status", wt(30, "provider")], ["2", "Decline code", wt(30, "decline")], ["3", "Open routes", wt(30, "routes")]];
        CK.forEach(([n, s, at], i) => {
          const q = pop(t, at - 0.1, 0.35); if (q <= 0) return;
          const x = 90 + i * 305;
          ctx.save(); ctx.globalAlpha = clamp(q);
          panel(x, 420, 290, 360, 26, 1, 1, t > at && t < at + 1 ? C.acc : null);
          txt(n, x + 30, 490, F.num(52), C.acc); txt(s, x + 30, 540, F.ui(700, 28), C.t1);
          if (i === 0) { ctx.beginPath(); ctx.lineWidth = 4; for (let k = 0; k <= 230; k += 5) { const v = 0.7 + 0.15 * Math.sin((t * 3) + k / 20); ctx.lineTo(x + 30 + k, 700 - v * 90); } ctx.strokeStyle = C.ok; ctx.stroke(); txt("UP", x + 30, 750, F.mono(500, 24), C.ok); }
          if (i === 1) { chip("TIMEOUT", x + 30, 620, "#1a0c02", C.accDim, 1, "left", 22); chip("or: NO FUNDS", x + 30, 690, C.t2, C.s3, 1, "left", 22); }
          if (i === 2) { ["Backup acquirer ✓", "Open banking ✓"].forEach((r, j) => txt(r, x + 30, 640 + j * 50, F.ui(600, 24), C.t1)); }
          ctx.restore();
        });
        const d = pop(t, wt(31, "insufficient") - 0.2, 0.4);
        if (d > 0) {
          ctx.save(); ctx.globalAlpha = clamp(d);
          panel(90, 820, 900, 400, 30, 1);
          label("what the code means", 130, 876, C.t3);
          rr(130, 910, 820, 110, 20); ctx.fillStyle = C.redDim; ctx.fill(); txt("Insufficient funds", 160, 978, F.ui(700, 32), C.t1); txt("don't retry", 920, 978, F.mono(500, 26), C.red, "right");
          const k = seg(t, wt(31, "timed") - 0.1, wt(31, "timed") + 0.3);
          if (k > 0) { ctx.save(); ctx.globalAlpha *= k; rr(130, 1050, 820, 110, 20); ctx.fillStyle = "rgba(35,162,109,0.12)"; ctx.fill(); txt("Provider timed out", 160, 1118, F.ui(700, 32), C.t1); txt(t > wt(31, "backup") ? "retry via backup" : "…", 920, 1118, F.mono(500, 26), C.ok, "right"); ctx.restore(); }
          if (t > wt(31, "backup")) packet(170, 1160, 930, 1160, t, 0.6, C.ok, "rgba(35,162,109,0.4)", 2);
          ctx.restore();
        }
      } },
    // 15 — playbook + note + never moves money alone
    { line: 32, head: ["Only inside", "the playbook."], pills: [["Example playbook", "plain"]],
      sfx: [[32, "approved", "lock"], [33, "note", "drawer"], [33, "answers", "chime"], [34, "invents", "alert"], [34, "judgment", "stamp"]],
      draw(t, S) {
        const p = pop(t, S.t0 + 0.05, 0.4);
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(90, 260, 900, 470, 30, 1, 1, t > wt(32, "approved") ? C.acc : null);
        icon2("doc", 150, 330, 0.5, C.acc); txt("Payments playbook", 200, 344, F.ui(700, 34), C.t1); txt("example", 950, 340, F.mono(500, 22), C.t3, "right");
        [["Retry once via an approved backup route", 1], ["Suggest another payment method", 1], ["Create a new payment route", 0], ["Issue refunds or manual credits", 0]].forEach(([s, ok], i) => {
          const q = seg(t, wt(32, "suggest") + i * 0.25, wt(32, "suggest") + 0.3 + i * 0.25);
          check(150, 430 + i * 74, ok, q, 0.55); txt(s, 195, 442 + i * 74, F.ui(600, 29), ok ? C.t1 : C.t2, "left", q);
        });
        ctx.restore();
        const n = pop(t, wt(33, "note") - 0.2, 0.4);
        if (n > 0) {
          ctx.save(); ctx.globalAlpha = clamp(n);
          ctx.translate(0, (1 - n) * 30);
          panel(90, 770, 900, 260, 26, 2);
          label("note for the payments team", 130, 824, C.t3);
          [["provider", "PSP-B · timeouts since 02:40", wt(33, "provider")], ["code", "TIMEOUT · 37 deposits", wt(33, "code")], ["tried", "1 retry via backup · 31 succeeded", wt(33, "tried")]].forEach(([k, v, at], i) => {
            const q = seg(t, at, at + 0.3); txt(k, 130, 880 + i * 48, F.mono(500, 24), C.acc, "left", q); txt(v, 290, 880 + i * 48, F.mono(500, 24), C.t1, "left", q);
          });
          txt("example", 950, 824, F.mono(500, 22), C.t3, "right");
          ctx.restore();
        }
        const l = pop(t, wt(34, "never") - 0.1, 0.4);
        if (l > 0) { ctx.save(); ctx.globalAlpha = clamp(l); panel(90, 1070, 900, 150, 26, 1, 1, C.red); icon("lock", 160, 1150, 1.2, C.red); txt("Money moves by the playbook,", 230, 1135, F.ui(700, 32), C.t1); txt("never on the agent's own judgment", 230, 1180, F.ui(500, 28), C.t2); ctx.restore(); }
      } },
    // 16 — job 3 card
    { line: 35, job: 1, head: ["Job 3:", "fraud & security."], pills: [["Payments", "plain"], ["Fraud", "dark"], ["Safer gambling", "plain"]], draw: jobScene(3, "Fraud & security", "shield", "flags and explains, people decide") },
    // 17 — signals combine
    { line: 36, head: ["Four signals.", "One pattern."], pills: [["Illustrative account", "plain"]],
      sfx: [[36, "device", "tick"], [36, "login", "tick"], [36, "identity", "tick"], [36, "payment", "tick"], [37, "phone", "pop"], [37, "country", "pop"], [37, "password", "pop"], [37, "withdrawal", "alert"], [38, "review", "stamp"]],
      draw(t, S) {
        const sg = [["Device", "phone", wt(36, "device")], ["Login", "key", wt(36, "login")], ["Identity", "user", wt(36, "identity")], ["Payment", "card", wt(36, "payment")]];
        sg.forEach(([n, ic, at], i) => {
          const q = pop(t, at, 0.35); if (q <= 0) return;
          const x = 90 + i * 230;
          ctx.save(); ctx.globalAlpha = clamp(q);
          panel(x, 260, 210, 170, 24, 1);
          if (ic === "phone") icon2(ic, x + 105, 320, 0.4, C.t1); else if (ic === "card") icon3(ic, x + 105, 320, 0.5, C.t1); else icon(ic, x + 105, 325, 0.7, C.t1);
          txt(n, x + 105, 405, F.ui(700, 28), C.t1, "center");
          ctx.restore();
          if (t > at + 0.3) packet(x + 105, 435, 540, 520, t + i * 0.2, 0.8, C.acc, C.accGlow, 1);
        });
        bot(540, 560, 0.6, t, C.acc, pop(t, wt(36, "combines") - 0.2, 0.4));
        const ev_ = [["New phone", wt(37, "phone")], ["New country", wt(37, "country")], ["Password reset", wt(37, "password")], ["Withdrawal to a new card", wt(37, "withdrawal")]];
        const tp = pop(t, wt(37, "phone") - 0.2, 0.4);
        if (tp > 0) {
          ctx.save(); ctx.globalAlpha = clamp(tp);
          panel(90, 660, 900, 560, 30, 1, 1, t > wt(38, "review") ? C.acc : null);
          label("one account · last 40 minutes · example", 130, 716, C.t3);
          ctx.fillStyle = C.s4; ctx.fillRect(160, 760, 4, 300);
          let risk = 0;
          ev_.forEach(([s, at], i) => { const q = seg(t, at, at + 0.3); if (q > 0) { dot(162, 780 + i * 80, 12, i === 3 ? C.red : C.acc); txt(s, 200, 790 + i * 80, F.ui(600, 30), C.t1, "left", q); } risk += 0.22 * q; });
          txt("risk", 760, 790, F.mono(500, 24), C.t2);
          rr(760, 810, 60, 240, 16); ctx.fillStyle = C.s4; ctx.fill();
          const h = 240 * clamp(risk); rr(760, 1050 - h, 60, Math.max(h, 1), 16); ctx.fillStyle = risk > 0.6 ? C.red : C.acc; ctx.fill();
          ctx.restore();
          stamp("REVIEW", 540, 1150, C.acc, seg(t, wt(38, "review"), wt(38, "review") + 0.3), -0.05, 40);
        }
      } },
    // 18 — innocent alone; analyst decides; no auto-ban
    { line: 39, head: ["Alone, each signal", "is innocent."], pills: [["Flag", "dot"], ["Explain", "dot"], ["Human decides", "dark"]],
      sfx: [[39, "innocent", "chime"], [39, "phone.", "tick"], [39, "holiday", "pop"], [40, "explains", "tick"], [40, "decides", "lock"], [41, "never", "alert"], [41, "signal", "stamp"]],
      draw(t, S) {
        const C4 = [["New phone", "just upgraded", wt(39, "phone.")], ["New country", "on holiday", wt(39, "holiday")], ["Password reset", "forgot it", wt(39, "holiday") + 0.4], ["New card", "changed bank", wt(39, "holiday") + 0.8]];
        C4.forEach(([a, b, at], i) => {
          const q = pop(t, i < 2 ? at - 0.3 : at, 0.35); if (q <= 0) return;
          const x = 90 + (i % 2) * 460, y = 260 + Math.floor(i / 2) * 190;
          ctx.save(); ctx.globalAlpha = clamp(q); panel(x, y, 440, 170, 24, 1);
          txt(a, x + 30, y + 70, F.ui(700, 32), C.t1); txt("→ " + b, x + 30, y + 125, F.ui(500, 28), C.ok);
          ctx.restore();
        });
        const f = pop(t, wt(40, "flags") - 0.2, 0.4);
        if (f > 0) {
          ctx.save(); ctx.globalAlpha = clamp(f);
          panel(90, 670, 900, 340, 30, 1);
          bot(220, 830, 0.7, t); txt("flags + explains why", 220, 960, F.mono(500, 22), C.t2, "center");
          flowLine(320, 830, 700, 830, t, seg(t, wt(40, "explains"), wt(40, "explains") + 0.4));
          person(800, 820, 0.9, C.ok, pop(t, wt(40, "analyst"), 0.35)); txt("analyst decides", 800, 960, F.mono(500, 22), C.ok, "center", seg(t, wt(40, "decides"), wt(40, "decides") + 0.3));
          ctx.restore();
        }
        const n = pop(t, wt(41, "never") - 0.1, 0.4);
        if (n > 0) { ctx.save(); ctx.globalAlpha = clamp(n); panel(90, 1050, 900, 170, 26, 1, 1, C.red); txt("✕ No automatic accusations", 130, 1120, F.ui(700, 32), C.t1); txt("✕ No permanent block on one signal", 130, 1175, F.ui(700, 32), C.t1); ctx.restore(); }
      } },
    // 19 — job 4 card
    { line: 42, job: 1, head: ["Job 4:", "safer gambling."], pills: [["Fraud", "plain"], ["Safer gambling", "dark"], ["Compliance", "plain"]], draw: jobScene(4, "Safer gambling", "shield", "spots patterns, people reach out") },
    // 20 — Entain ARC
    { line: 43, head: ["Already real:", "Entain's ARC."], pills: [["REPORTED BY FORTUNE · 2021", "dot"]],
      sfx: [[43, "Entain", "pop"], [43, "patterns", "tick"], [44, "limit", "tick"], [44, "break", "tick"], [44, "24", "stamp"]],
      draw(t, S) {
        caseCard(t, 90, 260, 900, { tag: "REAL SYSTEM", date: "UK · REPORTED 2021", title: "Entain's ARC", rows: [
          ["what it is", "Machine learning that looks for risky betting patterns, in real time.", wt(43, "spot")]
        ] }, pop(t, wt(43, "Entain") - 0.2, 0.45));
        const I = [["Suggest a deposit limit", wt(44, "limit")], ["Suggest a break", wt(44, "break")], ["Warnings ignored: no betting for 24 hours", wt(44, "24")]];
        I.forEach(([s, at], i) => {
          const q = pop(t, at - 0.1, 0.35); if (q <= 0) return;
          const y = 640 + i * 180, x = 90 + i * 40;
          ctx.save(); ctx.globalAlpha = clamp(q);
          panel(x, y, 900 - i * 40, 150, 24, 1, 1, i === 2 ? C.acc : null);
          txt("STEP " + (i + 1), x + 30, y + 52, F.mono(500, 22), C.acc); txt(s, x + 30, y + 108, F.ui(700, i === 2 ? 30 : 34), C.t1);
          if (i === 2) { const cx = x + 900 - i * 40 - 90, cy = y + 75, f = 1 - ((t - at) % 6) / 6; ctx.lineWidth = 10; ctx.strokeStyle = C.s4; ctx.beginPath(); ctx.arc(cx, cy, 44, 0, 7); ctx.stroke(); ctx.strokeStyle = C.acc; ctx.beginPath(); ctx.arc(cx, cy, 44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f); ctx.stroke(); txt("24h", cx, cy + 9, F.mono(500, 24), C.t1, "center"); }
          ctx.restore();
          if (i) arrow(140 + i * 40, y - 30, 140 + i * 40, y - 4, clamp(q), C.line, 3);
        });
        SRC("FORTUNE (30 SEP 2021) · ENTAIN", 540, 1268, seg(t, wt(44, "Fortune"), wt(44, "Fortune") + 0.4), "center");
      } },
    // 21 — pattern -> case file -> trained team -> human outreach
    { line: 45, head: ["Notice the pattern.", "Route it to people."], pills: [["Example data", "plain"]],
      sfx: [[45, "welfare", "chime"], [46, "longer", "rise", { dur: 0.5 }], [46, "frequent", "tick"], [46, "cancelled", "alert"], [47, "history", "drawer"], [47, "team", "lock"], [48, "person", "chime"]],
      draw(t, S) {
        const p = pop(t, S.t0 + 0.05, 0.4);
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(90, 260, 900, 470, 30, 1);
        label("one player · last 6 weeks · example", 130, 316, C.t3);
        const k = seg(t, wt(46, "Late-night") - 0.2, wt(46, "longer") + 0.6);
        for (let i = 0; i < 6; i++) { const h = (60 + i * 38) * clamp(k * 6 - i); rr(140 + i * 80, 640 - h, 50, Math.max(h, 1), 10); ctx.fillStyle = i > 3 ? C.acc : "#FFB27F"; ctx.fill(); }
        txt("late-night session length", 140, 690, F.mono(500, 21), C.t2);
        const kd = seg(t, wt(46, "Deposits"), wt(46, "frequent") + 0.5);
        for (let i = 0; i < 14; i++) { const x = 640 + Math.pow(i / 14, 0.6) * 300; if (i / 14 < kd) dot(x, 420, 9, C.acc); }
        txt("deposits", 640, 380, F.mono(500, 21), C.t2);
        if (t > wt(46, "cancelled")) { chip("withdrawal cancelled", 640, 520, "#fff", C.red, seg(t, wt(46, "cancelled"), wt(46, "cancelled") + 0.3), "left", 20); chip("withdrawal cancelled", 640, 590, "#fff", C.red, seg(t, wt(46, "cancelled") + 0.3, wt(46, "cancelled") + 0.6), "left", 20); }
        ctx.restore();
        const c = pop(t, wt(47, "pulls") - 0.2, 0.4);
        if (c > 0) {
          ctx.save(); ctx.globalAlpha = clamp(c);
          panel(90, 770, 900, 260, 30, 1);
          icon2("doc", 170, 900, 0.7, C.acc); txt("case file", 170, 990, F.mono(500, 22), C.t2, "center");
          flowLine(240, 900, 640, 900, t, seg(t, wt(47, "routes"), wt(47, "routes") + 0.4), C.ok);
          [0, 1, 2].forEach((j) => person(720 + j * 90, 890, 0.55, C.ok, pop(t, wt(47, "team") + j * 0.1, 0.3)));
          txt("safer gambling team", 810, 990, F.mono(500, 22), C.ok, "center", seg(t, wt(47, "team"), wt(47, "team") + 0.3));
          ctx.restore();
        }
        const o = pop(t, wt(48, "outreach") - 0.1, 0.4);
        if (o > 0) { ctx.save(); ctx.globalAlpha = clamp(o); bubble(130, 1070, 820, { who: "h", tag: "from a person · example", text: "Hi, it's Alex from player care. Can we check in about your recent play?" }, 1); ctx.restore(); }
      } },
    // 22 — two hard lines
    { line: 49, head: ["Two", "hard lines."], pills: [["Never clinical", "dark"], ["Limits only go down", "dark"]],
      sfx: [[49, "clinical", "stamp"], [50, "limits", "lock"], [50, "slow", "drain"], [50, "speed", "alert"]],
      draw(t, S) {
        const a = pop(t, wt(49, "never") - 0.2, 0.4);
        if (a > 0) {
          ctx.save(); ctx.globalAlpha = clamp(a);
          panel(90, 260, 900, 330, 30, 1, 1, C.red);
          label("line 1", 130, 316, C.red);
          txt("No clinical judgments", 130, 400, F.head(56), C.t1);
          para("The agent never labels or diagnoses a player. Trained people decide what support fits.", 130, 460, 820, F.ui(500, 29), C.t2, 38);
          ctx.restore();
        }
        const b = pop(t, wt(50, "weakens") - 0.2, 0.4);
        if (b > 0) {
          ctx.save(); ctx.globalAlpha = clamp(b);
          panel(90, 630, 900, 590, 30, 1, 1, C.red);
          label("line 2", 130, 686, C.red);
          txt("Never weaken a limit", 130, 770, F.head(56), C.t1);
          const cx = 360, cy = 1060, R = 170;
          ctx.lineWidth = 26; ctx.lineCap = "round";
          ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI, Math.PI * 1.5); ctx.strokeStyle = "rgba(35,162,109,0.35)"; ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI * 1.5, Math.PI * 2); ctx.strokeStyle = "rgba(229,72,77,0.3)"; ctx.stroke();
          const tryUp = t > wt(50, "speed") ? Math.max(0, Math.sin((t - wt(50, "speed")) * 3)) * 0.25 : 0;
          const base = 0.5 - 0.3 * seg(t, wt(50, "slow"), wt(50, "slow") + 0.8), ang = Math.PI + Math.PI * (base + tryUp * 0.15);
          ctx.lineWidth = 8; ctx.strokeStyle = C.t1; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * (R - 30), cy + Math.sin(ang) * (R - 30)); ctx.stroke(); dot(cx, cy, 14, C.t1);
          txt("down ✓", cx - R - 10, cy + 50, F.mono(500, 26), C.ok); txt("up ✕", cx + R - 40, cy + 50, F.mono(500, 26), C.red);
          para("It can help a player slow down. It never helps them speed up.", 600, 960, 360, F.ui(600, 30), C.t1, 40);
          ctx.restore();
        }
      } },
    // 23 — job 5 card
    { line: 51, job: 1, head: ["Job 5:", "compliance ops."], pills: [["Safer gambling", "plain"], ["Compliance", "dark"], ["Reliability", "plain"]], draw: jobScene(5, "Compliance ops", "doc", "drafts the evidence, staff decide") },
    // 24 — audit evidence hunt
    { line: 52, head: ["Audits are", "evidence hunts."], pills: [["Example audit", "plain"], ["IDs & amounts: example", "plain"]],
      sfx: [[52, "gather", "tick"], [52, "missing", "alert"], [52, "summary", "drawer"], [53, "auditor", "pop"], [54, "gaps", "alert"], [54, "page", "chime"]],
      draw(t, S) {
        const r = pop(t, wt(53, "auditor") - 0.2, 0.4);
        const p = pop(t, S.t0 + 0.05, 0.4);
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(90, 260, 900, 150, 26, 2, 1, r > 0 ? C.acc : null);
        label("auditor request", 130, 312, C.acc);
        txt(r > 0 ? "All large withdrawals in Q3, with source of funds" : "Gathering records…", 130, 370, F.ui(700, 30), C.t1);
        ctx.restore();
        const rows = [["W-1041", "€12,000", 1], ["W-1057", "€9,500", 0], ["W-1063", "€15,200", 1], ["W-1078", "€8,800", 1], ["W-1092", "€11,400", 0]];
        const tp = pop(t, wt(52, "gather"), 0.4);
        if (tp > 0) {
          ctx.save(); ctx.globalAlpha = clamp(tp);
          panel(90, 440, 900, 470, 26, 1);
          ["withdrawal", "amount", "proof on file"].forEach((h, i) => txt(h, [130, 400, 640][i], 496, F.mono(500, 22), C.t3));
          rows.forEach(([id, amt, ok], i) => {
            const y = 560 + i * 70, q = seg(t, wt(52, "gather") + i * 0.2, wt(52, "gather") + 0.3 + i * 0.2);
            if (q <= 0) return;
            const miss = !ok && t > wt(52, "missing");
            if (miss) { rr(110, y - 40, 860, 60, 14); ctx.fillStyle = C.redDim; ctx.fill(); }
            txt(id, 130, y, F.mono(500, 26), C.t1, "left", q); txt(amt, 400, y, F.mono(500, 26), C.t1, "left", q);
            txt(ok ? "✓ bank statement" : (t > wt(52, "missing") ? "✕ missing" : "…"), 640, y, F.ui(600, 26), ok ? C.ok : C.red, "left", q);
          });
          ctx.restore();
        }
        const d = pop(t, wt(52, "summary") - 0.1, 0.4);
        if (d > 0) {
          ctx.save(); ctx.globalAlpha = clamp(d);
          panel(90, 950, 900, 270, 26, 1, 1, C.acc);
          label("draft case summary · for review", 130, 1004, C.acc);
          const k = seg(t, wt(52, "summary"), wt(54, "page"));
          for (let i = 0; i < 4; i++) { const w = [760, 700, 780, 420][i] * clamp(k * 4 - i); rr(130, 1036 + i * 40, w, 14, 7); ctx.fillStyle = C.s4; ctx.fill(); }
          if (k < 1) dot(130 + [760, 700, 780, 420][Math.min(3, Math.floor(k * 4))] * ((k * 4) % 1), 1043 + Math.min(3, Math.floor(k * 4)) * 40, 8, C.acc);
          chip("2 gaps", 800, 1004, "#fff", C.red, seg(t, wt(54, "gaps"), wt(54, "gaps") + 0.3), "left", 20);
          ctx.restore();
        }
      } },
    // 25 — staff decide and sign
    { line: 55, head: ["Staff decide.", "Staff sign."], pills: [["Human decision", "dark"]],
      sfx: [[55, "responsible", "lock"], [55, "decisions", "stamp"], [55, "sign", "pop"]],
      draw(t, S) {
        const p = pop(t, S.t0 + 0.05, 0.45);
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(190, 270, 700, 900, 24, 1);
        txt("Audit submission", 240, 360, F.head(46), C.t1); txt("Q3 · example", 840, 356, F.mono(500, 22), C.t3, "right");
        for (let i = 0; i < 9; i++) { rr(240, 420 + i * 46, [560, 520, 590, 480, 560, 300, 540, 580, 360][i], 14, 7); ctx.fillStyle = C.s4; ctx.fill(); }
        bot(780, 880, 0.4, t, C.t3); txt("drafted by agent", 700, 950, F.mono(500, 20), C.t3);
        ctx.fillStyle = C.line; ctx.fillRect(240, 1080, 400, 3);
        txt("compliance officer", 240, 1115, F.mono(500, 22), C.t2);
        const k = seg(t, wt(55, "sign"), wt(55, "sign") + 0.9);
        if (k > 0) { ctx.save(); ctx.beginPath(); ctx.rect(240, 1000, 400 * k, 90); ctx.clip(); ctx.lineWidth = 5; ctx.strokeStyle = C.blue; ctx.beginPath(); for (let x = 0; x <= 380; x += 4) ctx.lineTo(250 + x, 1060 - Math.sin(x / 18) * 22 - Math.sin(x / 7) * 8); ctx.stroke(); ctx.restore(); }
        ctx.restore();
        stamp("HUMAN DECISION", 680, 760, C.ok, seg(t, wt(55, "decisions"), wt(55, "decisions") + 0.3), -0.1, 38);
      } },
    // 26 — job 6 card
    { line: 56, job: 1, head: ["Job 6:", "platform reliability."], pills: [["Compliance", "plain"], ["Reliability", "dark"]], draw: jobScene(6, "Reliability", "server", "recommends, engineers approve") },
    // 27 — alert storm -> one incident -> one message
    { line: 57, head: ["Dozens of alerts.", "One incident."], pills: [["Example incident", "plain"]],
      sfx: [[57, "game", "alert"], [57, "payment", "alert"], [57, "once", "alarm", { dur: 1.2 }], [58, "group", "drain"], [58, "cause", "pop"], [58, "failover", "chime"], [59, "message", "pop"], [59, "fix", "lock"]],
      draw(t, S) {
        const g = seg(t, wt(58, "group"), wt(58, "group") + 1.0), storm = seg(t, wt(57, "game"), wt(57, "once") + 0.5);
        for (let i = 0; i < 48; i++) {
          if (i / 48 > storm) continue;
          const x0 = 130 + (i % 8) * 110 + rnd(i) * 30, y0 = 290 + Math.floor(i / 8) * 75 + rnd(i * 3) * 20;
          const x = lerp(x0, 540, inOut(g)), y = lerp(y0, 500, inOut(g));
          ctx.save(); ctx.globalAlpha = 1 - g * 0.9; rr(x, y, 90, 40, 10); ctx.fillStyle = i % 3 ? C.redDim : C.accDim; ctx.fill(); txt(i % 3 ? "5xx" : "slow", x + 45, y + 28, F.mono(500, 20), i % 3 ? C.red : C.acc, "center"); ctx.restore();
        }
        const ip = pop(t, wt(58, "group") + 0.6, 0.45);
        if (ip > 0) {
          ctx.save(); ctx.globalAlpha = clamp(ip);
          panel(160, 330, 760, 360, 30, 1, 1, C.red);
          chip("INC-2207 · example", 200, 390, "#fff", C.red, 1, "left", 22);
          txt("Payment timeouts", 200, 480, F.head(50), C.t1);
          txt(t > wt(58, "cause") ? "likely cause: provider B" : "…", 200, 540, F.ui(600, 30), C.t2);
          if (t > wt(58, "failover")) chip("recommend: fail over to backup", 200, 620, "#1a0c02", C.accDim, 1, "left", 24);
          ctx.restore();
          liveRing(160, 330, 760, 360, t, "rgba(229,72,77,");
        }
        const m = pop(t, wt(59, "message") - 0.2, 0.4);
        if (m > 0) {
          ctx.save(); ctx.globalAlpha = clamp(m);
          panel(90, 740, 900, 480, 30, 1, 1, C.acc);
          bot(150, 800, 0.32, t); txt("To: on-call engineer", 200, 812, F.ui(700, 30), C.t1);
          [["what broke", "payment timeouts", wt(59, "broke")], ["since", "21:42 · example", wt(59, "since")], ["who's affected", "deposits on card, 3 markets", wt(59, "affected")], ["suggested fix", "fail over to backup provider", wt(59, "fix")]].forEach(([k, v, at], i) => {
            const q = seg(t, at, at + 0.3); txt(k, 130, 890 + i * 56, F.mono(500, 23), C.acc, "left", q); txt(v, 400, 890 + i * 56, F.ui(600, 28), C.t1, "left", q);
          });
          const b = seg(t, wt(59, "fix") + 0.2, wt(59, "fix") + 0.5);
          chip("Approve", 130, 1150, "#fff", C.ok, b, "left", 26); chip("Reject", 300, 1150, C.t1, C.s3, b, "left", 26);
          ctx.restore();
        }
      } },
    // 28 — CrowdStrike: high-impact changes spread fast
    { line: 60, head: ["Big changes", "spread fast."], pills: [["CROWDSTRIKE · 19 JUL 2024", "dot"], ["Not AI", "plain"]],
      sfx: [[60, "switch", "snap"], [61, "faulty", "alert"], [61, "8.5", "grains", { dur: 1.0 }], [62, "approval", "lock"], [62, "logged", "chime"]],
      draw(t, S) {
        const p = pop(t, S.t0 + 0.05, 0.4);
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(90, 260, 900, 230, 28, 1);
        txt("Agent flips the switch itself?", 130, 350, F.ui(700, 34), C.t1);
        toggle(800, 315, seg(t, wt(60, "switch"), wt(60, "switch") + 0.3), 1, C.red);
        txt(t > wt(60, "fast") ? "a change reaches everything at once" : "", 130, 430, F.ui(500, 28), C.red);
        ctx.restore();
        const c = pop(t, wt(61, "July") - 0.2, 0.45);
        if (c > 0) {
          ctx.save(); ctx.globalAlpha = clamp(c);
          panel(90, 530, 900, 470, 30, 1, 1, C.red);
          chip("REAL INCIDENT", 130, 584, "#fff", C.ink, 1, "left", 22); txt("19 JUL 2024", 950, 592, F.mono(500, 24), C.t3, "right");
          txt("One faulty CrowdStrike update", 130, 670, F.head(42), C.t1);
          const k = seg(t, wt(61, "8.5") - 0.1, wt(61, "8.5") + 1.4);
          txt((8.5 * expOut(k)).toFixed(1) + " million", 130, 790, F.num(90), C.red, "left", k > 0 ? 1 : 0);
          txt("Windows devices hit · Microsoft's estimate", 130, 840, F.ui(600, 28), C.t2, "left", k > 0 ? 1 : 0);
          for (let i = 0; i < 60; i++) { const on = i / 60 < k; rr(130 + (i % 30) * 27.5, 880 + Math.floor(i / 30) * 50, 20, 34, 4); ctx.fillStyle = on ? "#3A6FD8" : C.s4; ctx.fill(); }
          ctx.restore();
        }
        const s = pop(t, wt(62, "lesson") - 0.2, 0.4);
        if (s > 0) {
          ctx.save(); ctx.globalAlpha = clamp(s);
          panel(90, 1040, 900, 180, 26, 1, 1, C.ok);
          [["Recommend", "bot"], ["Human approves", "user"], ["Logged", "doc"]].forEach(([n, ic], i) => {
            const x = 130 + i * 300, q = seg(t, wt(62, "approval") - 0.5 + i * 0.4, wt(62, "approval") - 0.2 + i * 0.4);
            if (ic === "bot") bot(x + 20, 1130, 0.3, t, C.acc, q); else if (ic === "doc") icon2("doc", x + 20, 1130, 0.4, C.ok, q); else icon("user", x + 20, 1134, 0.7, C.ok, q);
            txt(n, x + 60, 1142, F.ui(700, 26), C.t1, "left", q);
          });
          ctx.restore();
        }
        SRC("MICROSOFT (20 JUL 2024) · TECHCRUNCH", 540, 1268, seg(t, wt(61, "8.5"), wt(61, "8.5") + 0.4), "center");
      } },
    // 29 — the turn: wrong action; Replit case
    { line: 63, head: ["Not a wrong answer.", "A wrong action."], pills: [["REPLIT · JUL 2025", "dot"], ["As reported", "plain"]],
      sfx: [[63, null, "freeze", { dur: 0.7 }], [63, "turn", "hit"], [63, "action", "alert"], [64, "database", "drain"], [65, "catastrophic", "stamp"], [66, "separation", "lock"]],
      draw(t, S) {
        const a = pop(t, wt(63, "answer") - 0.2, 0.4), b = pop(t, wt(63, "action") - 0.2, 0.4);
        if (a > 0) { ctx.save(); ctx.globalAlpha = clamp(a); panel(90, 260, 430, 200, 26, 2); label("wrong answer", 130, 316, C.t3); txt("embarrassing", 130, 400, F.head(44), C.t2); ctx.restore(); }
        if (b > 0) { ctx.save(); ctx.globalAlpha = clamp(b); panel(560, 260, 430, 200, 26, 1, 1, C.red); label("wrong action", 600, 316, C.red); txt("damage", 600, 400, F.head(44), C.red); ctx.restore(); if (t > wt(63, "action")) liveRing(560, 260, 430, 200, t, "rgba(229,72,77,"); }
        const h = caseCard(t, 90, 500, 900, { tag: "REAL INCIDENT", date: "JUL 2025 · AS REPORTED", title: "An AI agent and a live database", titlePx: 40, stroke: C.red, rows: [
          ["what was reported", "SaaStr's founder said a Replit AI agent deleted his live database during a code freeze.", wt(64, "said")],
          ["in the agent's own words", "“A catastrophic error of judgement.”", wt(65, "catastrophic")],
          ["the fix", "Replit's CEO apologised and pointed to automatic dev / prod database separation.", wt(66, "apologised")]
        ] }, pop(t, wt(64, "July") - 0.2, 0.45));
        if (t > wt(64, "database")) { const k = seg(t, wt(64, "database"), wt(64, "database") + 1.2); ctx.save(); ctx.globalAlpha = 1 - k * 0.6; icon("box", 900, 600, 0.6 * (1 - k * 0.7), C.red); ctx.restore(); }
        SRC("THE REGISTER · FORTUNE · TOM'S HARDWARE", 540, 1268, seg(t, wt(64, "said"), wt(64, "said") + 0.4), "center");
      } },
    // 30 — OWASP excessive agency + Air Canada callback
    { line: 67, head: ["Excessive", "agency."], pills: [["OWASP LLM06:2025", "dot"]],
      sfx: [[67, "OWASP", "pop"], [67, "excessive", "stamp"], [68, "tools", "tick"], [68, "permissions", "tick"], [68, "autonomy", "tick"], [69, "only", "drain", { dur: 0.6 }], [69, "approve", "lock"], [70, "you", "hit"]],
      draw(t, S) {
        const p = pop(t, S.t0 + 0.05, 0.4);
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(90, 260, 900, 530, 30, 1, 1, t > wt(69, "only") ? C.ok : C.red);
        chip("OWASP · TOP 10 FOR LLM APPS · LLM06", 130, 316, "#fff", C.ink, 1, "left", 22);
        const down = expOut(seg(t, wt(69, "only"), wt(69, "only") + 1.2));
        [["Functionality", "too many tools", wt(68, "tools")], ["Permissions", "too much access", wt(68, "permissions")], ["Autonomy", "acts without checks", wt(68, "autonomy")]].forEach(([n, d, at], i) => {
          const q = seg(t, at - 0.2, at + 0.3), y = 410 + i * 125;
          txt(n, 130, y, F.ui(700, 34), C.t1, "left", Math.max(q, 0.3));
          txt(down > 0.5 ? "only what the task needs" : d, 950, y, F.mono(500, 24), down > 0.5 ? C.ok : C.red, "right", q);
          const v = q * lerp(0.92, 0.3, down) + 0.02 * Math.sin(t * 3 + i);
          meter(130, y + 30, 820, v, down > 0.5 ? C.ok : C.red);
        });
        ctx.restore();
        const g = pop(t, wt(69, "approve") - 0.2, 0.4);
        if (g > 0) { ctx.save(); ctx.globalAlpha = clamp(g); panel(90, 820, 900, 130, 24, 2, 1, C.ok); icon("user", 160, 890, 0.7, C.ok); txt("A person approves every high-impact action", 210, 897, F.ui(700, 30), C.t1); ctx.restore(); }
        const ac = pop(t, wt(70, "remember") - 0.2, 0.45);
        if (ac > 0) {
          ctx.save(); ctx.globalAlpha = clamp(ac);
          panel(90, 990, 900, 230, 28, 1, 1, C.acc);
          label("remember air canada", 130, 1046, C.acc);
          txt("Your bot's promise is", 130, 1120, F.head(46), C.t1); txt("your promise.", 130, 1180, F.head(46), C.acc);
          ctx.restore();
        }
        SRC("OWASP GENAI SECURITY PROJECT · LLM06:2025", 540, 1268, seg(t, wt(67, "OWASP"), wt(67, "OWASP") + 0.4), "center");
      } },
    // 31 — where to start
    { line: 71, head: ["Start here:", "drafts for staff."], pills: [["Lowest risk", "green"], ["Metrics: example", "plain"]],
      sfx: [[71, "start", "pop"], [72, "internal", "chime"], [72, "staff", "tick"], [73, "reviews", "lock"], [74, "measure", "tick"], [74, "know", "pop"]],
      draw(t, S) {
        const N = [["Approved knowledge", "doc", wt(72, "searches")], ["Agent drafts", "bot", wt(72, "drafts")], ["Staff review", "user", wt(73, "reviews")], ["Player", "phone", wt(73, "player")]];
        const p = pop(t, S.t0 + 0.05, 0.4);
        ctx.save(); ctx.globalAlpha = clamp(p); panel(90, 260, 900, 330, 30, 1); label("internal support agent", 130, 316, C.acc); ctx.restore();
        N.forEach(([n, ic, at], i) => {
          const q = pop(t, at, 0.35); if (q <= 0) return;
          const x = 170 + i * 235;
          ctx.save(); ctx.globalAlpha = clamp(q);
          if (ic === "bot") bot(x, 440, 0.5, t); else if (ic === "doc" || ic === "phone") icon2(ic, x, 440, ic === "phone" ? 0.45 : 0.55, ic === "user" ? C.ok : C.t1); else icon("user", x, 444, 0.9, C.ok);
          txt(n, x, 545, F.ui(700, 24), C.t1, "center");
          ctx.restore();
          if (i < 3 && t > N[i + 1][2]) flowLine(x + 70, 440, x + 160, 440, t, 1, i === 2 ? C.ok : C.acc, 0.7);
        });
        const r = pop(t, wt(73, "lower") - 0.2, 0.4);
        if (r > 0) {
          ctx.save(); ctx.globalAlpha = clamp(r);
          panel(90, 630, 900, 260, 30, 1);
          label("risk", 130, 686, C.t3);
          const g = ctx.createLinearGradient(130, 0, 950, 0); g.addColorStop(0, C.ok); g.addColorStop(0.5, "#F5B300"); g.addColorStop(1, C.red);
          rr(130, 720, 820, 30, 15); ctx.fillStyle = g; ctx.fill();
          dot(180, 735, 20, "#fff"); ctx.lineWidth = 5; ctx.strokeStyle = C.ok; ctx.beginPath(); ctx.arc(180, 735, 20, 0, 7); ctx.stroke();
          dot(900, 735, 20, "#fff"); ctx.strokeStyle = C.red; ctx.beginPath(); ctx.arc(900, 735, 20, 0, 7); ctx.stroke();
          txt("drafts for staff", 130, 810, F.ui(700, 28), C.ok); txt("control of accounts & money", 950, 810, F.ui(700, 28), C.red, "right");
          ctx.restore();
        }
        const m = pop(t, wt(74, "measure") - 0.2, 0.4);
        if (m > 0) {
          ctx.save(); ctx.globalAlpha = clamp(m);
          [["drafts sent unchanged", 0.72, wt(74, "unchanged")], ["\"I don't know\" answers", 0.09, wt(74, "know")]].forEach(([n, v, at], i) => {
            const x = 90 + i * 460, k = expOut(seg(t, at - 0.2, at + 0.8));
            panel(x, 930, 440, 290, 28, 1);
            label("track", x + 30, 984, C.t3); txt(n, x + 30, 1030, F.ui(700, 28), C.t1);
            txt(Math.round(v * 100 * k) + "%", x + 30, 1130, F.num(72), i ? C.acc : C.ok);
            txt("example value", x + 30, 1180, F.mono(500, 21), C.t3);
          });
          ctx.restore();
        }
      } },
    // 32 — four rules
    { line: 75, head: ["Four rules for", "any deployment."], pills: [["Checklist", "dot"]],
      sfx: [[76, "one", "pop"], [76, "change", "lock"], [77, "two", "pop"], [78, "three", "pop"], [78, "trick", "alert"], [79, "four", "pop"], [79, "away", "chime"]],
      draw(t, S) {
        const R = [["1", "Read & change rights, written down", "what it can see · what it can touch", wt(76, "one")], ["2", "Log every action", "and who approved it", wt(77, "two")], ["3", "Test the edge cases", "angry · vulnerable · tricksters", wt(78, "three")], ["4", "Fast human handoff", "one tap away", wt(79, "four")]];
        R.forEach(([n, a, b, at], i) => {
          const q = pop(t, at - 0.1, 0.35); if (q <= 0) return;
          const y = 270 + i * 240, on = i === R.filter((r) => t >= r[3]).length - 1;
          ctx.save(); ctx.globalAlpha = clamp(q);
          panel(90, y, 900, 210, 28, 1, 1, on ? C.acc : null);
          txt(n, 160, y + 130, F.num(90), on ? C.acc : C.t3, "center");
          txt(a, 240, y + 95, F.ui(700, 36), C.t1); txt(b, 240, y + 150, F.mono(500, 24), C.t2);
          icon("check", 920, y + 105, 0.9, C.ok, seg(t, at + 0.8, at + 1.1));
          ctx.restore();
        });
        if (t > wt(79, "away")) liveRing(90, 990, 900, 210, t, "rgba(35,162,109,");
      } },
    // 33 — recap
    { line: 80, head: ["Six jobs,", "one pattern."], pills: [["Agent does", "dot"], ["Human keeps", "green"]],
      sfx: [[80, "recap", "pop"], [81, "Support", "tick"], [81, "Payments", "tick"], [81, "Fraud", "tick"], [82, "Safer", "tick"], [82, "Compliance", "tick"], [82, "Reliability", "chime"]],
      draw(t, S) {
        const J = [["Support", "answers", "takes over hard chats", wt(81, "Support")], ["Payments", "investigates", "approves the playbook", wt(81, "Payments")], ["Fraud", "flags", "decides", wt(81, "Fraud")], ["Safer gambling", "spots patterns", "reaches out", wt(82, "Safer")], ["Compliance", "drafts", "signs", wt(82, "Compliance")], ["Reliability", "recommends", "approves", wt(82, "Reliability")]];
        J.forEach(([n, a, h, at], i) => {
          const q = pop(t, Math.min(at, S.t0 + 0.4 + i * 0.12), 0.35); if (q <= 0) return;
          const x = 90 + (i % 2) * 460, y = 270 + Math.floor(i / 2) * 315, lit = t >= at && t < at + 1.6;
          ctx.save(); ctx.globalAlpha = clamp(q);
          panel(x, y, 440, 290, 28, 1, 1, lit ? C.acc : null);
          txt(n, x + 30, y + 70, F.head(40), C.t1);
          bot(x + 60, y + 150, 0.3, t, C.acc, 1); txt(a, x + 110, y + 162, F.ui(600, 28), C.acc);
          icon("user", x + 60, y + 232, 0.6, C.ok); txt(h, x + 110, y + 240, F.ui(600, 28), C.ok);
          ctx.restore();
        });
      } },
    // 34 — verdict (live)
    { line: 83, head: ["Millions of chats:", "the easy part."], pills: [["Verdict", "dot"]],
      sfx: [[83, null, "freeze", { dur: 0.7 }], [83, "millions", "hit"], [83, "hand", "lock"]],
      draw(t, S) {
        const p = pop(t, S.t0 + 0.1, 0.45);
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(90, 260, 900, 960, 34, 1, 1, C.acc);
        label("verdict", 540, 330, C.acc, 1, "center");
        for (let i = 0; i < 18; i++) { const ph = ((t * 0.35) + i / 18) % 1, x = 130 + (i % 6) * 135, y = 640 - ph * 260; ctx.save(); ctx.globalAlpha *= Math.sin(ph * Math.PI) * 0.8; rr(x, y, 110, 34, 17); ctx.fillStyle = i % 5 ? C.s4 : C.accDim; ctx.fill(); ctx.restore(); }
        bot(380, 760, 0.7, t);
        const k = seg(t, wt(83, "hand") - 0.2, wt(83, "hand") + 0.4);
        flowLine(470, 760, 610, 760, t, k, C.ok, 0.9);
        person(700, 750, 0.9, C.ok, k);
        txt("Knowing when to", 540, 960, F.num(62), C.t1, "center", seg(t, wt(83, "Knowing") - 0.2, wt(83, "Knowing") + 0.3));
        txt("hand over is the job.", 540, 1040, F.num(62), C.acc, "center", seg(t, wt(83, "hand") - 0.1, wt(83, "hand") + 0.4));
        chip("an assistant with limited keys, not the operator", 540, 1140 + Math.sin(t * 2) * 3, "#1a0c02", C.accDim, seg(t, wt(83, "job") - 0.2, wt(83, "job") + 0.3), "center", 22);
        ctx.restore();
      } },
    // 35 — action for players
    { line: 84, head: ["Money, limits,", "wellbeing? Ask."], pills: [["For players · 18+", "green"]], quiet: true,
      sfx: [[84, "Chatting", "whoosh"], [84, "human", "pop"]],
      draw(t, S) {
        const p = pop(t, S.t0 + 0.05, 0.45);
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(90, 260, 900, 960, 34, 1, 1, C.ok);
        label("for players · 18+", 540, 330, C.ok, 1, "center");
        panel(270, 380, 540, 640, 40, 2);
        rr(500, 400, 80, 10, 5); ctx.fillStyle = C.s4; ctx.fill();
        bubble(300, 450, 480, { who: "a", tag: "casino support · ai", text: "How can I help today?" }, 1);
        bubble(300, 600, 480, { who: "p", text: "Can I talk to a person?" }, seg(t, wt(84, "human") - 0.2, wt(84, "human") + 0.2));
        const pulse = 0.5 + 0.5 * Math.sin(t * 4);
        rr(310, 900, 460, 86, 22); ctx.fillStyle = C.ok; ctx.fill(); txt("Talk to a human", 540, 955, F.ui(700, 32), "#fff", "center");
        ctx.save(); rr(310 - pulse * 10, 900 - pulse * 10, 460 + pulse * 20, 86 + pulse * 20, 26); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(35,162,109,${0.5 * (1 - pulse)})`; ctx.stroke(); ctx.restore();
        [["money", wt(84, "money")], ["limits", wt(84, "limits")], ["wellbeing", wt(84, "wellbeing")]].forEach(([s, at], i) => chip(s, 250 + i * 210, 1110, "#fff", C.ink, seg(t, at - 0.1, at + 0.2), "center", 26));
        ctx.restore();
      } },
    // 36 — end card
    { line: 85, head: ["Millions of chats.", "Always a human."], pills: [["Follow for one of these every day", "dot"]], quiet: true,
      sfx: [[85, "Millions", "whoosh"], [85, "human", "chord"]],
      draw(t, S) {
        const p = pop(t, S.t0 + 0.05, 0.5);
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(90, 260, 900, 960, 36, 1, 1, C.acc);
        label("takeaway", 540, 330, C.acc, 1, "center");
        bot(430, 520, 0.8, t); flowLine(520, 520, 600, 520, t, 1, C.ok, 0.9); person(680, 510, 0.9, C.ok);
        [["Millions of chats.", C.t1], ["Always a human nearby.", C.acc]].forEach(([s, col], i) => txt(s, 540, 760 + i * 86, F.num(64), col, "center", seg(t, S.t0 + 0.1 + i * 0.3, S.t0 + 0.4 + i * 0.3)));
        ["support", "payments", "fraud", "safer gambling", "compliance", "reliability"].forEach((s, i) => {
          const on = Math.floor(t * 2) % 6 === i;
          chip(s, [130, 300, 490, 640, 130, 330][i], i < 4 ? 960 : 1030, on ? "#1a0c02" : C.t2, on ? C.acc : C.s3, 1, "left", 22);
        });
        txt("Follow for one of these every day", 540, 1150, F.ui(600, 34), C.t1, "center", seg(t, S.t0 + 0.6, S.t0 + 1.0));
        ctx.restore();
      } }
  ];
  buildTimeline();
  const scenes = SC.map((s) => s.draw);
  function toggle(x, y, on, a = 1, col = C.ok) {
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x, y, 110, 60, 30); ctx.fillStyle = on > 0.5 ? col : C.s4; ctx.fill();
    dot(lerp(x + 30, x + 80, inOut(on)), y + 30, 23, "#fff");
    ctx.restore();
  }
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
