// FCC clears 1M "Starmind" data-center satellites — lemo-opuscar "Caption News", vertical 1080x1920. Pure Canvas 2D.
// Contract: window.render(t), DUR, READY, EV (sound events), SCENES.
// Layout: bug + source tag top · graphics band y 206-1106 · captions y 1190-1420 · presenter bust bottom-left (20% of height).
(function () {
  const W = 1080, H = 1920;
  const ctx = document.getElementById("c").getContext("2d");

  // ---------- palette (STYLE §4-5) ----------
  const C = {
    ground: "#0B0B0A", ledger: "#151512", sheet2: "#1C1C18", sheet3: "#24241F",
    ivory: "#F7F5EF", ink: "#0E0E0C", honey: "#FFC21A", honeyDim: "rgba(255,194,26,0.16)",
    red: "#FF4A3D", redDim: "rgba(255,74,61,0.16)", grey: "#8D8B83", dim: "#5E5C55",
    rule: "rgba(255,255,255,0.045)", border: "rgba(255,255,255,0.10)", upcoming: "#6E6C64"
  };
  const F = {
    cap: (px, w = 800) => `${w} ${px}px "Inter Tight", Inter, Arial, sans-serif`,
    ui: (w, px) => `${w} ${px}px Inter, Arial, sans-serif`,
    mono: (w, px) => `${w} ${px}px "JetBrains Mono", ui-monospace, Menlo, monospace`
  };

  // ---------- math ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const backOut = (x, s = 1.6) => { x = clamp(x); const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
  const eo = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const eio = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- timeline ----------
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
  let est = 0.5;
  lines.forEach((L, li) => {
    const real = window.WORDS && window.WORDS[li];
    if (real) { L.words.forEach((w, k) => { w.t0 = real[k].t0; w.t1 = real[k].t1; }); }
    else { est += (window.PAUSE_BEFORE || {})[li] || 0; L.words.forEach((w) => { w.t0 = est; est += 0.36; w.t1 = est - 0.03; }); est += 0.5; }
    L.t0 = L.words[0].t0; L.t1 = L.words[L.words.length - 1].t1; L.d = L.t1 - L.t0;
  });
  const DUR = window.VO_DUR || lines[lines.length - 1].t1 + 5;
  window.DUR = DUR;
  window.LINE_T = lines.map((l) => [l.t0, l.t1]);
  const wt = (i, word, frac = 0.5) => { const w = lines[i].words.find((x) => x.w.toLowerCase().replace(/[^a-z0-9$%.]/g, "").startsWith(word.toLowerCase())); return w ? w.t0 : lines[i].t0 + lines[i].d * frac; };

  // caption chunks: <= 4 words / 24 chars, break after punctuation; captions = groups of chunks shown together (<= 2 lines)
  lines.forEach((L) => {
    L.chunks = []; let cur = [];
    L.words.forEach((w, k) => {
      cur.push(w);
      const chars = cur.map((x) => x.w).join(" ").length;
      if (/[.,:?!]$/.test(w.w) || cur.length >= 4 || chars >= 20 || k === L.words.length - 1) { L.chunks.push(cur); cur = []; }
    });
  });
  window.CUES = () => lines.flatMap((l) => l.chunks.map((c, k) => ({ t0: c[0].t0, t1: k < l.chunks.length - 1 ? l.chunks[k + 1][0].t0 : l.t1 + 0.6, text: c.map((w) => w.w).join(" ") })));


  // ---------- scenes: which lines each covers ----------
  const SCN = [
    { id: "hook", from: 0 }, { id: "compute", from: 1 }, { id: "first", from: 2 }, { id: "scale", from: 3 },
    { id: "shells", from: 5 }, { id: "clock", from: 6 }, { id: "disposal", from: 9 }, { id: "petitions", from: 10 },
    { id: "launch", from: 12 }, { id: "verdict", from: 13 }, { id: "credits", at: lines[13].t1 + 0.9 }
  ];
  SCN.forEach((s, n) => { s.t0 = n === 0 ? 0 : (s.at !== undefined ? s.at : lines[s.from].t0 - 0.2); });
  SCN.forEach((s, n) => { s.t1 = n < SCN.length - 1 ? SCN[n + 1].t0 : DUR; });
  window.SCENES = SCN.map((s) => ({ k: s.id, t0: +s.t0.toFixed(3), t1: +s.t1.toFixed(3) }));

  // ---------- cue times ----------
  const Q = {
    million: wt(0, "million", 0.1), fcc: wt(0, "fcc", 0.5), spacex: wt(0, "spacex", 0.6), orbit: wt(0, "orbit", 0.9),
    net: wt(1, "internet", 0.15), dc: wt(1, "data", 0.45), comp: wt(1, "computers", 0.6), ai: wt(1, "ai", 0.95),
    date: wt(2, "november", 0.3), first: wt(2, "first", 0.6), hist: wt(2, "history", 0.95),
    sl: wt(3, "11000", 0.7), ninety: wt(4, "ninety", 0.5), bigger: wt(4, "bigger", 0.9),
    stack: wt(5, "stacks", 0.1), lo: wt(5, "500", 0.3), hi: wt(5, "1002", 0.45), sun: wt(5, "sun", 0.7), laser: wt(5, "laser", 0.95),
    turn: lines[6].t0 - 0.45, clock: wt(6, "clock", 0.9),
    m1: wt(7, "2033", 0.15), m2: wt(7, "2035", 0.4), m3: wt(7, "2038", 0.65), m4: wt(7, "2040", 0.95), void: wt(8, "void", 0.9),
    park: wt(9, "park", 0.15), six: wt(9, "600", 0.3), disp: wt(9, "disposal", 0.45), burn: wt(9, "burning", 0.6), hold: wt(9, "hold", 0.95),
    p1: wt(10, "amazon", 0.05), p2: wt(10, "viasat", 0.15), p3: wt(10, "american", 0.3), block: wt(10, "block", 0.85), denied: wt(11, "denied", 0.8),
    y27: wt(12, "2027", 0.6), ship: wt(12, "starship", 0.9),
    real: wt(13, "real", 0.2), arent: wt(13, "arent", 0.5), watch: wt(13, "watch", 0.75), last: wt(13, "2033", 0.95)
  };

  // ---------- sound events ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  lines.forEach((L) => L.chunks.forEach((c) => ev(c[0].t0 - 0.04, "slam")));
  SCN.forEach((s, n) => { if (n) ev(s.t0, s.id === "clock" ? "flash" : "whoosh"); });
  ev(Q.million - 0.05, "counter", { dur: 0.9 }); ev(Q.million + 0.85, "brass"); ev(Q.fcc, "pop"); ev(Q.spacex, "pop");
  ev(Q.net, "stamp"); ev(Q.dc, "rise", { dur: 0.6 }); ev(Q.ai, "chime");
  ev(Q.date, "tick"); ev(Q.first, "stamp");
  ev(Q.sl, "pop"); ev(Q.ninety - 0.1, "grains", { dur: Q.bigger - Q.ninety + 0.4 }); ev(Q.bigger + 0.1, "brass");
  ev(Q.lo, "pop"); ev(Q.hi, "pop"); ev(Q.sun, "chime"); ev(Q.laser, "tick");
  ev(Q.turn, "silence", { dur: 0.75 }); ev(Q.clock, "hit");
  [Q.m1, Q.m2, Q.m3, Q.m4].forEach((m) => ev(m, "tick")); ev(Q.void, "stamp");
  ev(Q.six, "pop"); ev(Q.disp, "rise", { dur: 0.6 }); ev(Q.hold, "stamp");
  [Q.p1, Q.p2, Q.p3].forEach((p) => ev(p, "pop")); [0, 1, 2].forEach((i) => ev(Q.denied - 0.25 + i * 0.16, "stamp"));
  ev(Q.y27 - 0.4, "counter", { dur: 0.45 }); ev(Q.ship, "rise", { dur: 0.8 });
  ev(lines[13].t0 - 0.9, "silence", { dur: 0.75 }); ev(Q.real, "chime"); ev(Q.arent, "stamp"); ev(Q.last, "verdict");
  window.EV = EV.sort((a, b) => a.t - b.t);
  // ---------- images ----------
  let presenter = null, slots = null;
  const SHIRT = [36, 64, 107]; // navy tee
  const img = new Image();
  img.onload = () => {
    const oc = document.createElement("canvas"); oc.width = img.width; oc.height = img.height;
    const o = oc.getContext("2d"); o.drawImage(img, 0, 0);
    const d = o.getImageData(0, 0, oc.width, oc.height), p = d.data, w = oc.width, h = oc.height;
    const seen = new Uint8Array(w * h), stack = [];
    const isBg = (i) => p[i * 4] > 226 && p[i * 4 + 1] > 226 && p[i * 4 + 2] > 226;
    for (let x = 0; x < w; x++) stack.push(x);
    for (let y = 0; y < h; y++) { stack.push(y * w); stack.push(y * w + w - 1); }
    while (stack.length) {
      const i = stack.pop(); if (seen[i] || !isBg(i)) continue; seen[i] = 1;
      const x = i % w, y = (i / w) | 0;
      if (x > 0) stack.push(i - 1); if (x < w - 1) stack.push(i + 1); if (y > 0) stack.push(i - w); if (y < h - 1) stack.push(i + w);
    }
    const sy = h / 1264; // source scale
    for (let i = 0; i < w * h; i++) {
      if (seen[i]) { p[i * 4 + 3] = 0; continue; }
      const y = (i / w) | 0;
      if (y < 575 * sy) continue;
      const r = p[i * 4], g = p[i * 4 + 1], b = p[i * 4 + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (mx > 120 && mx - mn < 46 && b >= r - 6) { // white / lavender-grey shirt pixels (skin is warm and saturated)
        const L = (r + g + b) / 765; const k = Math.pow(L, 1.6);
        p[i * 4] = SHIRT[0] * (0.35 + k); p[i * 4 + 1] = SHIRT[1] * (0.35 + k); p[i * 4 + 2] = SHIRT[2] * (0.35 + k);
      }
    }
    o.putImageData(d, 0, 0); presenter = oc;
  };
  img.src = window.PRESENTER_SRC;
  if (window.SLOTS_SRC) { const s = new Image(); s.onload = () => (slots = s); s.src = window.SLOTS_SRC; }

  // ---------- kit ----------
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  function txt(s, x, y, font, color, align = "left", a = 1, track = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "alphabetic";
    if (track) ctx.letterSpacing = track + "px"; ctx.fillText(s, x, y); ctx.restore();
  }
  const label = (s, x, y, color = C.grey, a = 1, align = "left", px = 24) => txt(s.toUpperCase(), x, y, F.mono(500, px), color, align, a, 2);
  function block(s, x, y, font, a = 1, fill = C.honey, color = C.ink, wipe = 1, align = "left", padX = 16, padY = 10) {
    if (a <= 0) return 0;
    ctx.save(); ctx.globalAlpha *= a; ctx.font = font;
    const m = ctx.measureText(s), w = m.width + padX * 2, asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
    const x0 = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
    ctx.fillStyle = fill; ctx.fillRect(x0, y - asc - padY, w * eo(wipe), asc + desc + padY * 2);
    ctx.fillStyle = color; ctx.textAlign = "left"; ctx.fillText(s, x0 + padX, y);
    ctx.restore(); return w;
  }
  function ledger(x, y, w, h, a = 1, margin = true) {
    ctx.save(); ctx.globalAlpha *= a;
    ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    ctx.fillStyle = C.ledger; ctx.fillRect(x, y, w, h); ctx.shadowColor = "transparent";
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    for (let yy = y + 54; yy < y + h; yy += 54) { ctx.fillStyle = C.rule; ctx.fillRect(x, yy, w, 2); }
    if (margin) { ctx.fillStyle = "rgba(255,74,61,0.5)"; ctx.fillRect(x + 58, y, 2, h); ctx.fillRect(x + 66, y, 2, h); }
    ctx.restore(); ctx.restore();
  }
  const slideIn = (t, at) => (1 - eo(seg(t, at, at + 0.18))) * W; // card slides from the right in 0.18 s
  function streaks(t, at) {
    const k = seg(t, at, at + 0.22); if (k <= 0 || k >= 1) return;
    ctx.save(); ctx.globalAlpha = 1 - k;
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 3 ? "rgba(255,255,255,0.10)" : "rgba(255,194,26,0.35)"; ctx.fillRect(lerp(W, 0, k) + rnd(i) * 300, 240 + rnd(i + 3) * 820, 200 + rnd(i + 7) * 300, 3); }
    ctx.restore();
  }
  function sourceTag(text, t, at, a = 1) {
    const k = eo(seg(t, at, at + 0.2)); if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate((1 - k) * -40, 0);
    ctx.font = F.mono(700, 22); const w1 = ctx.measureText("SOURCE").width + 28;
    ctx.fillStyle = C.ivory; ctx.fillRect(56, 136, w1, 40); ctx.fillStyle = C.ink; ctx.fillText("SOURCE", 70, 164);
    ctx.font = F.mono(500, 22); const w2 = ctx.measureText(text).width + 28;
    ctx.fillStyle = "rgba(14,14,12,0.92)"; ctx.fillRect(56 + w1, 136, w2, 40); ctx.fillStyle = C.ivory; ctx.fillText(text, 70 + w1, 164);
    ctx.restore();
  }
  function num(s, x, y, px, color, align = "left") { // fixed-width digit cells so counters never jitter
    ctx.save(); ctx.font = F.cap(px, 900); ctx.fillStyle = color; ctx.textBaseline = "alphabetic";
    const cell = ctx.measureText("0").width;
    const widths = [...s].map((ch) => (/[0-9]/.test(ch) ? cell : ctx.measureText(ch).width));
    const total = widths.reduce((a, b) => a + b, 0);
    let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
    [...s].forEach((ch, i) => { ctx.textAlign = "center"; ctx.fillText(ch, cx + widths[i] / 2, y); cx += widths[i]; });
    ctx.restore(); return total;
  }
  function check(x, y, s, color, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = 7 * s; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(x - 20 * s, y); ctx.lineTo(x - 5 * s, y + 15 * s); ctx.lineTo(x + 22 * s, y - 16 * s); ctx.stroke(); ctx.restore(); }
  function cross(x, y, s, color, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = 7 * s; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x - 16 * s, y - 16 * s); ctx.lineTo(x + 16 * s, y + 16 * s); ctx.moveTo(x + 16 * s, y - 16 * s); ctx.lineTo(x - 16 * s, y + 16 * s); ctx.stroke(); ctx.restore(); }
  function stamp(s, x, y, t, at, color = C.red, rot = -0.08, px = 34) {
    const k = seg(t, at, at + 0.14); if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const sc = lerp(1.8, 1, eo(k)); ctx.scale(sc, sc); ctx.globalAlpha = k;
    ctx.font = F.cap(px, 900); const w = ctx.measureText(s).width + 36;
    ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, -px * 0.85, w, px * 1.5);
    ctx.fillStyle = color; ctx.textAlign = "center"; ctx.fillText(s, 0, px * 0.38); ctx.restore();
  }
  function panelRise(x, y, w, h, t, at, lit, title, sub, n, draw) {
    const k = eo(seg(t, at, at + 0.3)); if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 60);
    ctx.fillStyle = C.sheet2; ctx.fillRect(x, y, w, h);
    ctx.lineWidth = lit ? 4 : 2; ctx.strokeStyle = lit ? C.honey : C.border; ctx.strokeRect(x, y, w, h);
    if (n) { ctx.fillStyle = lit ? C.honey : C.dim; ctx.fillRect(x, y, 56, 56); txt(String(n), x + 28, y + 40, F.cap(34, 900), lit ? C.ink : C.ivory, "center"); }
    if (draw) draw(x, y, w, h);
    txt(title, x + 28, y + h - 64, F.cap(44, 800), lit ? C.honey : C.ivory);
    if (sub) txt(sub, x + 28, y + h - 26, F.mono(400, 22), C.grey);
    ctx.restore();
  }
  const CAP = { x: 64, y: 1190, maxW: 952 };
  function captions(t) {
    let L = null;
    for (const l of lines) if (t >= l.t0 - 0.15 && t <= l.t1 + 0.7) L = l;
    if (!L) return;
    // a caption = up to 2 consecutive chunks stacked on two lines; the pair changes together
    let ci = -1;
    L.chunks.forEach((c, k) => { if (t >= c[0].t0 - 0.12) ci = k; });
    if (ci < 0) return;
    const first = ci - (ci % 2), pair = L.chunks.slice(first, first + 2);
    const lastPair = first + 2 >= L.chunks.length;
    const exit = lastPair ? seg(t, L.t1 + 0.45, L.t1 + 0.7) : 0;
    if (exit >= 1) return;
    ctx.save(); ctx.globalAlpha = 1 - exit;
    pair.forEach((ch, row) => {
      const at = ch[0].t0 - 0.12;
      if (t < at) return;
      const k = seg(t, at, at + 0.13), sc = lerp(1.3, 1, backOut(k));
      let px = 82; ctx.font = F.cap(px, 900);
      const space = () => ctx.measureText(" ").width;
      const width = () => ch.reduce((s, w, i) => s + ctx.measureText(w.w).width + (i ? space() : 0), 0);
      while (width() > CAP.maxW && px > 48) { px -= 2; ctx.font = F.cap(px, 900); }
      const y = CAP.y + 40 + row * 112;
      ctx.save(); ctx.globalAlpha *= clamp(k * 6); ctx.translate(CAP.x, y); ctx.scale(sc, sc);
      ctx.shadowColor = "rgba(0,0,0,0.7)"; ctx.shadowBlur = 20;
      let cx = 0;
      ch.forEach((w) => {
        const ww = ctx.measureText(w.w).width, on = t >= w.t0;
        if (w.key) { // yellow block wipes in behind the keyword when it is spoken
          const wk = seg(t, w.t0 - 0.06, w.t0 + 0.08);
          if (wk > 0) { ctx.shadowBlur = 0; ctx.fillStyle = C.honey; ctx.fillRect(cx - 10, -px * 0.82, (ww + 20) * eo(wk), px * 1.04); ctx.shadowBlur = 20; }
          ctx.fillStyle = wk > 0.5 ? C.ink : C.upcoming; if (wk > 0.5) ctx.shadowBlur = 0;
        } else ctx.fillStyle = on ? C.ivory : C.upcoming;
        ctx.fillText(w.w, cx, 0); ctx.shadowBlur = 20;
        cx += ww + space();
      });
      ctx.restore();
    });
    ctx.restore();
  }
  function mouthAt(t) {
    const M = window.MOUTH; if (!M) return 0;
    const f = t * (window.MOUTH_FPS || 30), i = Math.floor(f), k = f - i;
    const a = M[Math.min(M.length - 1, Math.max(0, i))] || 0, b = M[Math.min(M.length - 1, i + 1)] || 0;
    return a + (b - a) * k;
  }
  function drawMouth(o) { // source coords of the 848x1264 image
    o = clamp((o - 0.12) / 0.88);
    const Lx = 369 + o * 4, Ly = 465, Rx = 479 - o * 4, Ry = 458, topC = 460 - o * 3, apex = 480 + o * 17, botC = 2 * apex - (Ly + Ry) / 2;
    const shape = () => { ctx.beginPath(); ctx.moveTo(Lx, Ly); ctx.quadraticCurveTo(424, topC, Rx, Ry); ctx.quadraticCurveTo(426, botC, Lx, Ly); ctx.closePath(); };
    ctx.save(); ctx.filter = "blur(1.5px)"; ctx.beginPath(); ctx.ellipse(424, 470, 61, 16, -0.07, 0, Math.PI * 2); ctx.fillStyle = "#E0A880"; ctx.fill(); ctx.restore();
    shape(); ctx.fillStyle = "#3A1517"; ctx.fill();
    ctx.save(); shape(); ctx.clip();
    ctx.fillStyle = "#F3EFEA"; ctx.beginPath(); ctx.moveTo(Lx, Ly); ctx.quadraticCurveTo(424, topC, Rx, Ry); ctx.lineTo(Rx, Ry + 9); ctx.quadraticCurveTo(424, topC + 10, Lx, Ly + 9); ctx.closePath(); ctx.fill();
    if (o > 0.35) { ctx.fillStyle = "#B8545A"; ctx.beginPath(); ctx.ellipse(426, apex + 2, 30, 9 + o * 4, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    ctx.lineCap = "round"; ctx.strokeStyle = "#1B1110";
    ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(Lx - 4, Ly + 1); ctx.quadraticCurveTo(424, topC - 1, Rx + 4, Ry - 1); ctx.stroke();
    ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(Rx, Ry); ctx.quadraticCurveTo(426, botC, Lx, Ly); ctx.stroke();
  }
  // bust anchored to the bottom edge; visible height 384 px = 20% of the frame
  const BUST = { x: -10, h: 384, srcTop: 120, scale: 0.6 };
  function drawPresenter(t) {
    if (!presenter) return;
    const open = mouthAt(t), e = backOut(seg(t, 0.05, 0.45), 1.3);
    const s = BUST.scale, top = H - BUST.h + (1 - e) * 120;
    // warm light behind him
    const g = ctx.createRadialGradient(250, H - 160, 20, 250, H - 120, 420);
    g.addColorStop(0, "rgba(255,194,26,0.16)"); g.addColorStop(1, "rgba(255,194,26,0)");
    ctx.fillStyle = g; ctx.fillRect(0, H - 520, 700, 520);
    ctx.save(); ctx.beginPath(); ctx.rect(0, H - BUST.h - 20, W, BUST.h + 20); ctx.clip();
    const bob = Math.sin(t * 1.7) * 3 - open * 4;
    ctx.translate(BUST.x, top - BUST.srcTop * s + bob);
    ctx.translate(424 * s, 700 * s); ctx.rotate((Math.sin(t * 1.3) * 0.5 + open * 0.6) * Math.PI / 180); ctx.translate(-424 * s, -700 * s);
    ctx.scale(s, s);
    ctx.drawImage(presenter, 0, 0, 848, 1264);
    if (open > 0.12) drawMouth(open);
    ctx.restore();
  }
  function grade() {
    let g = ctx.createLinearGradient(0, 1080, 0, 1500); // caption gradient
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.6)");
    ctx.fillStyle = g; ctx.fillRect(0, 1080, W, 420);
    g = ctx.createLinearGradient(0, 0, 0, 220); g.addColorStop(0, "rgba(0,0,0,0.55)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 220);
  }

  // ---------- space kit (all drawn in code, generic shapes — no logos) ----------
  const NAVY = "#13263F", NAVY2 = "#1C3A5E", SKY = "#7FB2E5";
  function sat(x, y, s, color = C.ivory, a = 1) { // tiny generic satellite: body + two panels
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color;
    ctx.fillRect(x - 3 * s, y - 3 * s, 6 * s, 6 * s);
    ctx.globalAlpha *= 0.75; ctx.fillRect(x - 12 * s, y - 2 * s, 7 * s, 4 * s); ctx.fillRect(x + 5 * s, y - 2 * s, 7 * s, 4 * s);
    ctx.restore();
  }
  function computeSat(cx, cy, s, wings, t, aiK) { // the "orbital compute module": a server rack with solar wings
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    const ww = 300 * eo(wings);
    [-1, 1].forEach((d) => {
      if (ww <= 2) return;
      ctx.fillStyle = "#1B2F4D"; ctx.strokeStyle = SKY; ctx.lineWidth = 3;
      const x0 = d < 0 ? -120 - ww : 120;
      ctx.fillRect(x0, -70, ww, 140); ctx.strokeRect(x0, -70, ww, 140);
      ctx.strokeStyle = "rgba(127,178,229,0.35)"; ctx.lineWidth = 2;
      for (let gx = x0 + 50; gx < x0 + ww; gx += 50) { ctx.beginPath(); ctx.moveTo(gx, -70); ctx.lineTo(gx, 70); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + ww, 0); ctx.stroke();
      ctx.fillStyle = C.grey; ctx.fillRect(d < 0 ? -120 : 100, -8, 20, 16);
    });
    ctx.fillStyle = C.sheet3; ctx.fillRect(-100, -150, 200, 300); ctx.strokeStyle = C.ivory; ctx.lineWidth = 4; ctx.strokeRect(-100, -150, 200, 300);
    for (let r = 0; r < 6; r++) {
      ctx.fillStyle = C.sheet2; ctx.fillRect(-84, -134 + r * 46, 168, 36);
      for (let l = 0; l < 4; l++) { const on = Math.sin(t * 9 + r * 1.7 + l * 2.3) > 0.2; ctx.fillStyle = on ? C.honey : "rgba(255,255,255,0.15)"; ctx.fillRect(-70 + l * 18, -120 + r * 46, 10, 8); }
      ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(10, -118 + r * 46, 60, 4);
    }
    if (aiK > 0) { block("AI", 0, 20, F.cap(70, 900), aiK, C.honey, C.ink, aiK, "center", 22, 12); }
    ctx.restore();
  }
  function earth(cx, cy, r, a = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.1, cx, cy, r);
    g.addColorStop(0, NAVY2); g.addColorStop(1, NAVY);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = "rgba(127,178,229,0.6)"; ctx.stroke();
    ctx.lineWidth = 14; ctx.strokeStyle = "rgba(127,178,229,0.12)"; ctx.beginPath(); ctx.arc(cx, cy, r + 9, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  function rocket(x, y, s, flame) { // generic tall two-stage rocket silhouette
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (flame > 0) {
      for (let i = 0; i < 3; i++) { const fl = 80 + 60 * flame + Math.sin(i * 2 + flame * 40) * 14; ctx.fillStyle = i === 0 ? "rgba(255,74,61,0.8)" : i === 1 ? "rgba(255,194,26,0.85)" : "rgba(247,245,239,0.9)"; ctx.beginPath(); ctx.moveTo(-34 + i * 10, 0); ctx.lineTo(0, fl * (1 - i * 0.28)); ctx.lineTo(34 - i * 10, 0); ctx.fill(); }
    }
    ctx.fillStyle = "#C9CCD1"; ctx.fillRect(-40, -560, 80, 560);
    ctx.beginPath(); ctx.moveTo(-40, -560); ctx.quadraticCurveTo(-40, -660, 0, -680); ctx.quadraticCurveTo(40, -660, 40, -560); ctx.fill();
    ctx.fillStyle = "#9FA3AA"; ctx.fillRect(-40, -300, 80, 6); ctx.fillRect(-58, -40, 18, 40); ctx.fillRect(40, -40, 18, 40);
    ctx.fillStyle = "#8D9096"; ctx.fillRect(-52, -600, 12, 50); ctx.fillRect(40, -600, 12, 50);
    ctx.restore();
  }

  // ---------- bug ----------
  function bug() {
    ctx.save();
    ctx.font = F.cap(28, 900); const s1 = "SPACE × AI", s2 = "EXPLAINED";
    const w1 = ctx.measureText(s1).width + 32; ctx.font = F.mono(700, 22); const w2 = ctx.measureText(s2).width + 28;
    ctx.fillStyle = C.honey; ctx.fillRect(56, 70, w1, 52); txt(s1, 72, 107, F.cap(28, 900), C.ink);
    ctx.fillStyle = C.ink; ctx.fillRect(56 + w1, 70, w2, 52); txt(s2, 70 + w1, 104, F.mono(700, 22), C.honey, "left", 1, 2);
    ctx.restore();
  }

  // ---------- scenes ----------
  const BAND = { x: 48, y: 206, w: 984, h: 900 };
  const S = {
    hook(t, sc) {
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      ctx.save(); ctx.beginPath(); ctx.rect(BAND.x, BAND.y, BAND.w, BAND.h); ctx.clip();
      earth(540, 1560, 640);
      // satellites fill the sky around the Earth as the counter runs
      const k = eio(seg(t, Q.million - 0.1, Q.million + 0.9));
      const n = Math.floor(1400 * k);
      for (let i = 0; i < n; i++) {
        const ang = Math.PI * (1.08 + 0.84 * rnd(i)) + t * 0.02 * (rnd(i + 9) - 0.5), rad = 680 + 330 * rnd(i + 5);
        const x = 540 + Math.cos(ang) * rad, y = 1560 + Math.sin(ang) * rad;
        ctx.fillStyle = i % 9 ? "rgba(247,245,239,0.55)" : "rgba(255,194,26,0.9)"; ctx.fillRect(x, y, 3, 3);
      }
      ctx.restore();
      const v = Math.round(1000000 * k), s = v.toLocaleString("en-US");
      const kk = backOut(seg(t, Q.million - 0.1, Q.million + 0.05));
      if (kk > 0) {
        ctx.save(); ctx.translate(540, 470); ctx.scale(lerp(1.3, 1, kk), lerp(1.3, 1, kk)); ctx.globalAlpha = clamp(kk * 3);
        ctx.font = F.cap(150, 900); const cell = ctx.measureText("0").width; const w = [...s].reduce((a, ch) => a + (/[0-9]/.test(ch) ? cell : ctx.measureText(ch).width), 0) + 50;
        ctx.fillStyle = k >= 1 ? C.honey : C.sheet3; ctx.fillRect(-w / 2, -140, w, 180);
        num(s, 0, 8, 150, k >= 1 ? C.ink : C.ivory, "center");
        ctx.restore();
        label("satellites · up to", 540, 560, C.grey, clamp(kk * 3), "center");
      }
      // FCC -> SpaceX permission arrow
      const a1 = eo(seg(t, Q.fcc - 0.1, Q.fcc + 0.2)), a2 = eo(seg(t, Q.spacex - 0.1, Q.spacex + 0.2));
      if (a1 > 0) block("FCC", 300, 690, F.cap(56, 900), a1, C.ivory, C.ink, a1, "center");
      if (a2 > 0) {
        ctx.fillStyle = C.honey; ctx.fillRect(390, 668, 250 * a2, 8); ctx.beginPath(); ctx.moveTo(390 + 250 * a2 + 18, 672); ctx.lineTo(390 + 250 * a2 - 4, 654); ctx.lineTo(390 + 250 * a2 - 4, 690); ctx.fill();
        label("approved", 515, 640, C.honey, a2, "center", 20);
        block("SPACEX", 790, 690, F.cap(56, 900), a2, C.ivory, C.ink, a2, "center");
      }
      sourceTag("FCC order DA 26-1273 · Nov 25, 2026", t, Q.million);
    },
    compute(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      // "not for internet": signal arcs, crossed out
      const nk = eo(seg(t, sc.t0 + 0.1, sc.t0 + 0.4));
      ctx.save(); ctx.globalAlpha = nk * (1 - 0.7 * seg(t, Q.dc - 0.2, Q.dc + 0.2));
      ctx.strokeStyle = C.ivory; ctx.lineWidth = 8; ctx.lineCap = "round";
      for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(230, 440, i * 38, -Math.PI * 0.8, -Math.PI * 0.2); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(230, 440, 9, 0, 7); ctx.fillStyle = C.ivory; ctx.fill();
      label("internet", 230, 510, C.grey, 1, "center");
      ctx.restore();
      if (t > Q.net) cross(230, 380, 2.6, C.red, eo(seg(t, Q.net, Q.net + 0.15)));
      // the compute module unfolds
      const w = seg(t, Q.dc - 0.2, Q.dc + 0.5), ap = eo(seg(t, Q.dc - 0.3, Q.dc));
      if (ap > 0) {
        ctx.save(); ctx.globalAlpha = ap; computeSat(600, 720 + Math.sin(t * 1.4) * 8, 0.95, w, t, seg(t, Q.ai - 0.05, Q.ai + 0.1)); ctx.restore();
        block("DATA CENTER", 600, 330, F.cap(60, 900), ap, C.honey, C.ink, ap, "center");
        label("FCC: “orbital compute modules”", 540, 1020, C.ivory, seg(t, Q.comp - 0.1, Q.comp + 0.3), "center", 22);
        label("solar wings · server racks · illustration", 540, 1060, C.dim, seg(t, Q.comp, Q.comp + 0.4), "center", 18);
      }
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("FCC news release · Nov 25, 2026", t, sc.t0 + 0.1);
    },
    first(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h);
      // calendar card
      const ck = backOut(seg(t, sc.t0 + 0.25, sc.t0 + 0.5));
      if (ck > 0) {
        ctx.save(); ctx.translate(320, 500); ctx.scale(lerp(1.2, 1, ck), lerp(1.2, 1, ck)); ctx.globalAlpha = clamp(ck * 3);
        ctx.fillStyle = C.ivory; ctx.fillRect(-170, -170, 340, 330); ctx.fillStyle = C.red; ctx.fillRect(-170, -170, 340, 80);
        txt("NOV", 0, -112, F.cap(48, 900), C.ivory, "center", 1, 4);
        num("25", 0, 70, 170, C.ink, "center"); txt("2026", 0, 130, F.mono(700, 30), C.ink, "center");
        ctx.restore();
      }
      txt("FCC", 560, 420, F.cap(70, 900), C.ivory, "left", eo(seg(t, sc.t0 + 0.2, sc.t0 + 0.5)));
      txt("Space Bureau", 560, 480, F.cap(44, 700), C.grey, "left", eo(seg(t, sc.t0 + 0.3, sc.t0 + 0.6)));
      label("granted in part · with conditions", 560, 530, C.honey, eo(seg(t, Q.date, Q.date + 0.4)), "left", 20);
      // quote card
      const qk = eo(seg(t, Q.first - 0.2, Q.first + 0.2));
      if (qk > 0) {
        ctx.save(); ctx.globalAlpha = qk; ctx.translate(0, (1 - qk) * 40);
        ctx.fillStyle = C.sheet2; ctx.fillRect(120, 740, 840, 300); ctx.fillStyle = C.honey; ctx.fillRect(120, 740, 10, 300);
        txt("“", 150, 850, F.cap(120, 900), C.honey);
        ["the first authorization in U.S.", "history for a constellation of", "data centers in space”"].forEach((s, i) => txt(s, 220, 820 + i * 62, F.cap(46, 800), C.ivory));
        label("FCC news release, Nov 25, 2026", 220, 1010, C.grey, 1, "left", 20);
        ctx.restore();
      }
      stamp("FIRST IN U.S. HISTORY", 750, 650, t, Q.first, C.red, -0.06, 36);
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("FCC news release · Nov 25, 2026", t, sc.t0 + 0.1);
    },
    scale(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      // each square = ~11,000 satellites
      const sq = 64, gap = 10, x0 = 170, y0 = 430;
      const a0 = backOut(seg(t, sc.t0 + 0.4, sc.t0 + 0.65)), a1 = eo(seg(t, Q.sl - 0.15, Q.sl + 0.1));
      label("starlink today", 96, 300, C.grey, clamp(a0 * 3));
      txt(a1 > 0 ? "≈ 11,000" : "?", 96, 370, F.cap(50, 900), C.ivory, "left", clamp(a0 * 3));
      if (t < Q.sl + 0.3) { const pu = 0.5 + 0.5 * Math.sin(t * 6); ctx.strokeStyle = `rgba(255,194,26,${0.3 + 0.5 * pu})`; ctx.lineWidth = 4; ctx.strokeRect(x0 - 12, y0 - 12, sq + 24, 66); }
      const fill = eio(seg(t, Q.ninety - 0.1, Q.bigger + 0.1)), cnt = 1 + Math.floor(90 * fill);
      for (let i = 0; i < 91; i++) {
        const col = i % 10, row = Math.floor(i / 10), x = x0 + col * (sq + gap), y = y0 + row * 52;
        if (i === 0) {
          if (a0 <= 0) continue;
          ctx.save(); ctx.translate(x + sq / 2, y + 21); ctx.scale(a0, a0); ctx.fillStyle = C.ivory; ctx.fillRect(-sq / 2, -21, sq, 42); ctx.restore();
        } else if (i < cnt) {
          ctx.fillStyle = C.honey; ctx.fillRect(x, y, sq, 42);
        } else if (t > sc.t0 + 0.5) { ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth = 2; ctx.strokeRect(x, y, sq, 42); }
      }
      if (t > Q.ninety - 0.1) {
        txt("STARMIND: 1,000,000", 984, 370, F.cap(50, 900), C.honey, "right", eo(seg(t, Q.ninety - 0.1, Q.ninety + 0.2)));
        label("authorized maximum", 984, 300, C.grey, eo(seg(t, Q.ninety - 0.1, Q.ninety + 0.2)), "right");
      }
      const bk = backOut(seg(t, Q.bigger, Q.bigger + 0.15));
      if (bk > 0) { ctx.save(); ctx.translate(540, 1020); ctx.scale(lerp(1.3, 1, bk), lerp(1.3, 1, bk)); block("≈ 90× STARLINK", 0, 20, F.cap(64, 900), clamp(bk * 3), C.honey, C.ink, 1, "center", 24, 12); ctx.restore(); }
      label("1 square ≈ 11,000 satellites · 1,000,000 ÷ 11,000 ≈ 91", 540, 1090, C.dim, seg(t, Q.ninety, Q.ninety + 0.4), "center", 18);
      ctx.restore(); streaks(t, sc.t0);
      sourceTag(t < lines[4].t0 - 0.1 ? "Space.com · Gizmodo · Nov 2026" : "FCC order + Space.com · Gizmodo", t, Q.sl - 0.1);
    },
    shells(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      ctx.save(); ctx.beginPath(); ctx.rect(BAND.x, BAND.y, BAND.w, BAND.h); ctx.clip();
      const ex = 540, ey = 2050, R = 1000; // exaggerated altitude scale: 500 km -> 0, 1,002 km -> ~620 px above surface
      earth(ex, ey, R);
      const alt = (km) => R + 120 + (km - 500) * 1.1;
      const shells = [[550, 585], [686, 744], [946, 1002]];
      const sk = eo(seg(t, Q.stack - 0.2, Q.stack + 0.6));
      shells.forEach(([a, b], i) => {
        const k = clamp(sk * 3 - i);
        if (k <= 0) return;
        ctx.beginPath(); ctx.arc(ex, ey, (alt(a) + alt(b)) / 2, Math.PI * 1.12, Math.PI * (1.12 + 0.76 * k)); ctx.lineWidth = (alt(b) - alt(a)) + 10; ctx.strokeStyle = "rgba(255,194,26,0.10)"; ctx.stroke();
        for (let j = 0; j < 46 * k; j++) { const ang = Math.PI * (1.12 + 0.76 * (j / 46)) + t * 0.01 * (i + 1); const rad = alt(a) + (alt(b) - alt(a)) * rnd(j + i * 50); sat(ex + Math.cos(ang) * rad, ey + Math.sin(ang) * rad, 0.9, C.ivory, 0.85); }
      });
      // laser links between neighbours
      const lk = seg(t, Q.laser - 0.3, Q.laser + 0.3);
      if (lk > 0) {
        ctx.save(); ctx.globalAlpha = lk; ctx.strokeStyle = "rgba(255,74,61,0.85)"; ctx.lineWidth = 2;
        for (let j = 0; j < 30; j++) {
          const i = j % 3, [a, b] = shells[i];
          const p = (jj, ii) => { const ang = Math.PI * (1.12 + 0.76 * (jj / 46)) + t * 0.01 * (ii + 1); const rad = alt(shells[ii][0]) + (alt(shells[ii][1]) - alt(shells[ii][0])) * rnd(jj + ii * 50); return [ex + Math.cos(ang) * rad, ey + Math.sin(ang) * rad]; };
          const jj = 3 + Math.floor(j / 3) * 4, A = p(jj, i), B = p(jj + 1, i), Cc = p(jj + 2, i);
          ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(Cc[0], Cc[1]); ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
      // altitude labels on the left
      const la = (km, at, s) => { const k = eo(seg(t, at - 0.15, at + 0.15)); if (k <= 0) return; const y = ey - alt(km); ctx.fillStyle = C.honey; ctx.fillRect(96, y - 2, 60 * k, 4); block(s, 170, y + 12, F.mono(700, 26), k, C.honey, C.ink, k); };
      la(500, Q.lo, "500 KM"); la(1002, Q.hi, "1,002 KM");
      // the sun
      const su = eo(seg(t, Q.sun - 0.2, Q.sun + 0.2));
      if (su > 0) {
        ctx.save(); ctx.globalAlpha = su; ctx.translate(850, 360);
        ctx.beginPath(); ctx.arc(0, 0, 56, 0, 7); ctx.fillStyle = C.honey; ctx.fill();
        ctx.strokeStyle = C.honey; ctx.lineWidth = 6; ctx.lineCap = "round";
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t * 0.4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 74, Math.sin(a) * 74); ctx.lineTo(Math.cos(a) * 100, Math.sin(a) * 100); ctx.stroke(); }
        ctx.restore(); label("solar powered", 850, 500, C.honey, su, "center", 20);
      }
      if (lk > 0) label("optical (laser) links", 540, 300, "#FF8A80", lk, "center", 22);
      label("altitude not to scale · 6 nominal shells", 96, 1080, C.dim, sk, "left", 18);
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("FCC order DA 26-1273", t, sc.t0 + 0.1);
    },
    clock(t, sc) {
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      const ck = backOut(seg(t, Q.clock - 0.1, Q.clock + 0.1));
      // a ticking stopwatch
      ctx.save(); ctx.translate(200, 390); ctx.scale(lerp(0.6, 1, clamp(ck)), lerp(0.6, 1, clamp(ck))); ctx.globalAlpha = clamp(ck * 3);
      ctx.beginPath(); ctx.arc(0, 0, 110, 0, 7); ctx.fillStyle = C.sheet3; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.honey; ctx.stroke();
      ctx.fillStyle = C.honey; ctx.fillRect(-20, -150, 40, 30);
      const hand = (t - sc.t0) * 2.2; ctx.strokeStyle = C.ivory; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(hand) * 80, -Math.cos(hand) * 80); ctx.stroke();
      ctx.restore();
      if (ck > 0) { txt("THE DEADLINES", 360, 380, F.cap(64, 900), C.ivory, "left", clamp(ck * 3)); label("or the authorization is void", 360, 430, C.grey, clamp(ck * 3)); }
      const rows = [["2033", "1 satellite", 0.0006, Q.m1], ["2035", "10% · 100,000", 0.1, Q.m2], ["2038", "50% · 500,000", 0.5, Q.m3], ["2040", "100% · 1,000,000", 1, Q.m4]];
      rows.forEach(([y, s, f, at], i) => {
        const k = eo(seg(t, at - 0.2, at + 0.15)); if (k <= 0) return;
        const yy = 560 + i * 130;
        ctx.save(); ctx.globalAlpha = k; ctx.translate((1 - k) * 60, 0);
        txt(y, 96, yy + 52, F.cap(64, 900), C.honey);
        ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fillRect(290, yy, 680, 70);
        const fk = eio(seg(t, at, at + 0.5)); ctx.fillStyle = i === 3 ? C.honey : C.ivory; ctx.fillRect(290, yy, Math.max(6, 680 * f * fk), 70);
        txt(s, f > 0.4 ? 310 : 290 + Math.max(6, 680 * f * fk) + 18, yy + 48, F.cap(36, 800), f > 0.4 && fk > 0.6 ? C.ink : C.ivory);
        label("by nov 25", 290, yy + 100, C.dim, 1, "left", 18);
        ctx.restore();
      });
      stamp("MISS IT → VOID", 700, 1080 - 10, t, Q.void, C.red, -0.05, 44);
      sourceTag("FCC order DA 26-1273 · condition 10", t, sc.t0 + 0.3);
      const fl = seg(t, sc.t0, sc.t0 + 0.08); if (fl < 1) { ctx.fillStyle = `rgba(255,255,255,${0.9 * (1 - fl)})`; ctx.fillRect(0, 0, W, H); }
    },
    disposal(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      label("end of life", 96, 290, C.grey);
      // atmosphere band at the bottom, 600 km line in the middle
      const g = ctx.createLinearGradient(0, 900, 0, 1100); g.addColorStop(0, "rgba(127,178,229,0)"); g.addColorStop(1, "rgba(127,178,229,0.35)");
      ctx.fillStyle = g; ctx.fillRect(BAND.x, 900, BAND.w, 206); label("atmosphere", 96, 1080, SKY, 1, "left", 20);
      const y6 = 640, lk = eo(seg(t, Q.six - 0.2, Q.six + 0.3));
      if (lk > 0) { ctx.save(); ctx.setLineDash([18, 12]); ctx.strokeStyle = C.honey; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(96, y6); ctx.lineTo(96 + 860 * lk, y6); ctx.stroke(); ctx.restore(); block("600 KM", 96, y6 - 20, F.mono(700, 26), lk, C.honey, C.ink, lk); }
      // below 600 km: burn up on re-entry (the approved path)
      const bx = 330, by = 780, bu = seg(t, Q.burn - 0.3, Q.burn + 1.4);
      sat(bx, lerp(by, 1010, eio(bu)), 3.2, C.ivory, 1 - seg(bu, 0.7, 1));
      if (bu > 0.4) { for (let i = 0; i < 6; i++) { const yy = 1000 - i * 16 + Math.sin(t * 20 + i) * 3; ctx.fillStyle = i % 2 ? "rgba(255,194,26,0.7)" : "rgba(255,74,61,0.7)"; ctx.fillRect(bx - 14 + rnd(i) * 10, yy, 8, 12); } }
      txt("Below 600 km", 200, 720, F.cap(40, 800), C.ivory); label("burn up on re-entry ✓ plan approved", 200, 760, C.honey, seg(t, sc.t0 + 0.3, sc.t0 + 0.7), "left", 18);
      // above 600 km: SpaceX asked to park them in disposal orbits
      const pk = eo(seg(t, Q.park - 0.1, Q.park + 0.3));
      sat(760, 470, 3.2, C.ivory, pk);
      const dk = eio(seg(t, Q.disp - 0.1, Q.disp + 0.6));
      if (dk > 0) {
        ctx.save(); ctx.strokeStyle = C.ivory; ctx.lineWidth = 4; ctx.setLineDash([10, 10]);
        ctx.beginPath(); ctx.moveTo(760, 440); ctx.quadraticCurveTo(820, 330, 760 - 40 * dk, 300 - 20 * dk); ctx.stroke(); ctx.restore();
        txt("disposal orbit?", 760, 280, F.cap(36, 800), C.ivory, "center", dk);
      }
      txt("Above 600 km", 560, 560, F.cap(40, 800), C.ivory, "left", pk); label("spacex's requested waiver", 560, 600, C.grey, pk, "left", 18);
      stamp("DEFERRED", 300, 440, t, Q.hold, C.red, -0.08, 52);
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("FCC order DA 26-1273 · condition 4", t, sc.t0 + 0.1);
    },
    petitions(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h);
      label("petitions to deny", 120, 300, C.grey);
      const P = [["Amazon", "Kuiper Systems (Amazon Leo)", Q.p1], ["Viasat", "satellite operator", Q.p2], ["American Astronomical", "Society · astronomers", Q.p3]];
      P.forEach(([a, b, at], i) => {
        const y = 340 + i * 220;
        panelRise(120, y, 840, 196, t, at - 0.2, t >= at && t < Q.denied - 0.3, a, b, i + 1, null);
        stamp("DENIED", 800, y + 100, t, Q.denied - 0.25 + i * 0.16, C.red, -0.1, 46);
      });
      label("fcc also declined a further environmental (NEPA) review", 120, 1030, C.grey, seg(t, Q.denied + 0.4, Q.denied + 0.8), "left", 18);
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("FCC order DA 26-1273 · ¶20", t, sc.t0 + 0.1);
    },
    launch(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      ctx.save(); ctx.beginPath(); ctx.rect(BAND.x, BAND.y, BAND.w, BAND.h); ctx.clip();
      const up = eio(seg(t, Q.ship - 0.6, sc.t1 + 0.6));
      rocket(760, 1180 - up * 420, 0.95, seg(t, Q.ship - 0.8, Q.ship - 0.4) + up);
      ctx.restore();
      label("spacex has said", 96, 320, C.grey);
      const yk = eo(seg(t, Q.y27 - 0.45, Q.y27));
      num(String(Math.round(lerp(2026, 2027, yk))), 96, 500, 170, yk >= 1 ? C.honey : C.ivory);
      txt("first launches", 96, 590, F.cap(52, 800), C.ivory, "left", yk);
      txt("on Starship", 96, 660, F.cap(52, 800), C.ivory, "left", eo(seg(t, Q.ship - 0.2, Q.ship + 0.2)));
      label("company target — not an fcc deadline", 96, 740, C.honey, seg(t, Q.y27 + 0.3, Q.y27 + 0.7), "left", 18);
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("Space.com · Engadget · Nov 2026", t, sc.t0 + 0.1);
    },
    verdict(t, sc) {
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      const cards = [["Permission", "real — with conditions", Q.real, true], ["Starmind satellites", "none in orbit yet", Q.arent, false]];
      cards.forEach(([a, b, at, ok], i) => {
        const k = backOut(seg(t, at - 0.1, at + 0.13)); if (k <= 0) return;
        const y = 290 + i * 280;
        ctx.save(); ctx.globalAlpha = clamp(k * 3); ctx.translate(96, y); ctx.scale(lerp(1.15, 1, k), lerp(1.15, 1, k));
        ctx.fillStyle = C.sheet2; ctx.fillRect(0, 0, 888, 240); ctx.strokeStyle = ok ? C.honey : C.red; ctx.lineWidth = 4; ctx.strokeRect(0, 0, 888, 240);
        ctx.fillStyle = ok ? C.honey : C.red; ctx.fillRect(0, 0, 90, 240);
        if (ok) check(45, 120, 1.3, C.ink); else cross(45, 120, 1.1, C.ivory);
        txt(a, 130, 100, F.cap(56, 800), C.ivory); txt(b, 130, 176, F.cap(54, 900), ok ? C.honey : "#FF8A80");
        ctx.restore();
      });
      const wk = eo(seg(t, Q.watch - 0.2, Q.watch + 0.2));
      label("first deadline to watch", 540, 920, C.grey, wk, "center");
      const k = backOut(seg(t, Q.last - 0.05, Q.last + 0.1));
      if (k > 0) { ctx.save(); ctx.translate(540, 1030); ctx.scale(lerp(1.3, 1, k), lerp(1.3, 1, k)); block("NOV 25, 2033", 0, 20, F.cap(78, 900), clamp(k * 3), C.honey, C.ink, 1, "center", 26, 14); ctx.restore(); }
    },
    credits(t, sc) {
      const k = eo(seg(t, sc.t0, sc.t0 + 0.25));
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, k);
      ctx.save(); ctx.globalAlpha = k;
      label("sources", 120, 340, C.honey);
      txt("FCC order DA 26-1273", 120, 440, F.cap(56, 900), C.ivory);
      txt("+ FCC news release", 120, 510, F.cap(56, 900), C.ivory);
      txt("Nov 25, 2026", 120, 580, F.cap(56, 900), C.honey);
      ["Reporting: Space.com, Engadget,", "Gizmodo, CNN"].forEach((s, i) => txt(s, 120, 690 + i * 60, F.cap(44, 700), C.ivory));
      label("illustrations not to scale · no real imagery", 120, 900, C.grey, 1, "left", 20);
      ctx.restore();
    }
  };

  function render(time) {
    const t = clamp(time, 0, DUR);
    ctx.save();
    ctx.fillStyle = C.ground; ctx.fillRect(0, 0, W, H);
    let cur = SCN[0];
    for (const s of SCN) if (t >= s.t0) cur = s;
    S[cur.id](t, cur);
    grade();
    bug();
    drawPresenter(t);
    if (cur.id !== "credits") captions(t);
    const off = seg(t, DUR - 0.4, DUR); if (off > 0) { ctx.fillStyle = `rgba(0,0,0,${off})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }
  window.render = render;

  const q = new URLSearchParams(location.search), hud = document.getElementById("hud");
  Promise.all([(document.fonts && document.fonts.ready) || Promise.resolve(), new Promise((r) => { const c = () => (presenter ? r() : setTimeout(c, 30)); c(); })]).then(() => {
    window.READY = true;
    if (q.has("t")) { render(parseFloat(q.get("t"))); return; }
    if (q.has("still")) return;
    const st = performance.now();
    const loop = () => { const tt = ((performance.now() - st) / 1000) % DUR; render(tt); if (hud) hud.textContent = tt.toFixed(1) + " / " + DUR.toFixed(1); requestAnimationFrame(loop); };
    loop();
  });
})();
