// Provably Fair ≠ correct RTP — lemo-opuscar "Caption News", vertical 1080x1920. Pure Canvas 2D.
// Contract: window.render(t), DUR, READY, EV (sound events), SCENES.
// Vertical layout (STYLE §2): bug + source tag in the top safe area · graphics band y 200-1110 ·
// caption card (2 stacked lines) y 1150-1420 · presenter bust bottom-left (≤ 20% of height).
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
  const DUR = window.VO_DUR || lines[lines.length - 1].t1 + 1.5;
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
    { id: "hook", from: 0 }, { id: "reviews", from: 2 }, { id: "towers", from: 4 }, { id: "refund", from: 6 },
    { id: "crash", from: 7 }, { id: "caveat", from: 8 }, { id: "seeds", from: 9 }, { id: "payout", from: 11 },
    { id: "audit", from: 12 }, { id: "ai", from: 13 }, { id: "verdict", from: 14 }, { id: "credits", at: lines[14].t1 + 0.9 }
  ];
  SCN.forEach((s, n) => { s.t0 = n === 0 ? 0 : (s.at !== undefined ? s.at : lines[s.from].t0 - 0.2); });
  SCN.forEach((s, n) => { s.t1 = n < SCN.length - 1 ? SCN[n + 1].t0 : DUR; });
  window.SCENES = SCN.map((s) => ({ k: s.id, t0: +s.t0.toFixed(3), t1: +s.t1.toFixed(3) }));

  // ---------- cue times ----------
  const Q = {
    hook: 0.13, neq: 0.55, split: wt(1, "matters", 0.6),
    rev: lines[2].t0, src: wt(2, "provablyfair", 0.4), towers: wt(3, "towers", 0.3), crash: wt(3, "crash", 0.8),
    edge5: wt(4, "5%", 0.7), climb: wt(5, "climbed", 0.5), higher: wt(5, "substantially", 0.85),
    refund: wt(6, "$1.74", 0.6),
    crashCurve: lines[7].t0 + 0.2, rtp: wt(7, "99%", 0.7), hiMult: wt(7, "particularly", 0.9),
    named: wt(8, "specific", 0.1), every: wt(8, "every", 0.85),
    turn: lines[9].t0 - 0.45, ss: wt(9, "server", 0.6), ps: wt(9, "player", 0.7), rc: wt(9, "round", 0.85), hash: lines[9].t1 + 0.1, verified: wt(10, "verifies", 0.2), changed: wt(10, "changed", 0.7),
    next: wt(11, "next", 0.2), code: wt(11, "payout", 0.35), dist: wt(11, "distribution", 0.75), notc: wt(11, "matches", 0.9),
    sep: wt(12, "separate", 0.2), g1: wt(12, "formula", 0.4), g2: wt(12, "table", 0.6), g3: wt(12, "edge", 0.75), g4: wt(12, "long-run", 0.9),
    ai: wt(13, "ai", 0.1), tune: wt(13, "tune", 0.55), more: wt(13, "even", 0.9),
    v1: wt(14, "verify", 0.05), v2: wt(14, "independently", 0.4), two: wt(14, "two", 0.85)
  };

  // ---------- sound events ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  lines.forEach((L) => L.chunks.forEach((c) => ev(c[0].t0 - 0.04, "slam")));
  SCN.forEach((s, n) => { if (n) ev(s.t0, s.id === "seeds" ? "flash" : "whoosh"); });
  ev(Q.hook, "hit"); ev(Q.neq, "stamp"); ev(Q.split, "pop");
  ev(Q.src, "pop"); ev(Q.towers, "pop"); ev(Q.crash, "pop");
  ev(Q.edge5, "tick"); ev(Q.climb, "rise", { dur: Q.higher - Q.climb + 0.4 }); ev(Q.higher, "stamp");
  ev(Q.refund - 0.05, "counter", { dur: 0.45 }); ev(Q.refund + 0.45, "brass");
  ev(Q.rtp, "pop"); ev(Q.hiMult, "stamp");
  ev(Q.every, "stamp");
  ev(Q.turn, "silence", { dur: 0.75 }); ev(Q.ss, "pop"); ev(Q.ps, "pop"); ev(Q.rc, "pop"); ev(Q.hash, "tick"); ev(Q.verified, "chime");
  ev(Q.code, "pop"); ev(Q.notc, "stamp");
  [Q.g1, Q.g2, Q.g3, Q.g4].forEach((g) => ev(g, "pop"));
  ev(Q.ai, "grains", { dur: Q.more - Q.ai }); ev(Q.more, "stamp");
  ev(lines[14].t0 - 0.9, "silence", { dur: 0.75 }); ev(Q.v1, "chime"); ev(Q.v2, "chime"); ev(Q.two, "verdict");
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
  // generic game icons
  function towerIcon(cx, by, s, climb = 0, rows = 8) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < 3; c++) {
        const x = cx + (c - 1.5) * 46 * s, y = by - (r + 1) * 30 * s;
        ctx.fillStyle = r < climb ? "rgba(255,194,26,0.85)" : "rgba(255,255,255,0.10)";
        rr(x + 3, y + 3, 40 * s, 24 * s, 4); ctx.fill();
      }
    }
  }
  function crashIcon(x, y, w, h, k = 1) {
    ctx.save(); ctx.strokeStyle = C.honey; ctx.lineWidth = 6; ctx.beginPath();
    for (let i = 0; i <= 40 * k; i++) { const u = i / 40; const px = x + u * w, py = y + h - (Math.pow(1.09, u * 40) - 1) / (Math.pow(1.09, 40) - 1) * h; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke(); ctx.restore();
  }
  function slotTile(x, y, s, i) {
    if (slots) { ctx.save(); rr(x, y, s, s, s * 0.18); ctx.clip(); ctx.drawImage(slots, x, y, s, s); ctx.restore(); return; }
    rr(x, y, s, s, s * 0.18); ctx.fillStyle = "#14102a"; ctx.fill();
    for (let r = 0; r < 3; r++) { ctx.fillStyle = ["#ffcf3a", "#ff5a4e", "#8a6bff"][(i + r) % 3]; txt("7", x + s * (0.2 + r * 0.3), y + s * 0.66, F.cap(s * 0.42, 900), ctx.fillStyle, "center"); }
  }

  // ---------- bug, captions, presenter ----------
  function bug() {
    ctx.save();
    ctx.font = F.cap(28, 900); const s1 = "PROVABLY FAIR", s2 = "EXPLAINED";
    const w1 = ctx.measureText(s1).width + 32; ctx.font = F.mono(700, 22); const w2 = ctx.measureText(s2).width + 28;
    ctx.fillStyle = C.honey; ctx.fillRect(56, 70, w1, 52); txt(s1, 72, 107, F.cap(28, 900), C.ink);
    ctx.fillStyle = C.ink; ctx.fillRect(56 + w1, 70, w2, 52); txt(s2, 70 + w1, 104, F.mono(700, 22), C.honey, "left", 1, 2);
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
  function attribution(t, a) {
    if (a <= 0) return;
    label("reported findings: provablyfair.org", W - 56, 1640, C.grey, a, "right", 20);
    label("check original audit + operator statements", W - 56, 1672, C.dim, a, "right", 18);
  }

  // ---------- scenes ----------
  const BAND = { x: 48, y: 206, w: 984, h: 900 };
  const S = {
    hook(t, sc) {
      // frame-4 hook: two claims, a ≠ slams between them
      const k1 = backOut(seg(t, Q.hook, Q.hook + 0.13)), split = eio(seg(t, Q.split - 0.1, Q.split + 0.3));
      ctx.save(); ctx.globalAlpha = 1 - split;
      ctx.save(); ctx.translate(540, 420); ctx.scale(lerp(1.3, 1, k1), lerp(1.3, 1, k1)); ctx.globalAlpha *= clamp(k1 * 3);
      ctx.fillStyle = C.sheet2; ctx.fillRect(-440, -110, 880, 200); ctx.strokeStyle = C.border; ctx.lineWidth = 2; ctx.strokeRect(-440, -110, 880, 200);
      txt("PROVABLY FAIR", -400, 20, F.cap(84, 900), C.ivory); check(380, -10, 1.3, C.honey);
      ctx.restore();
      const kn = backOut(seg(t, Q.neq, Q.neq + 0.13));
      if (kn > 0) { // hand-drawn "≠" on a honey block
        ctx.save(); ctx.translate(540, 650); ctx.scale(lerp(1.8, 1, kn), lerp(1.8, 1, kn)); ctx.globalAlpha *= clamp(kn * 3);
        ctx.fillStyle = C.honey; ctx.fillRect(-80, -80, 160, 160);
        ctx.fillStyle = C.ink; ctx.fillRect(-52, -30, 104, 16); ctx.fillRect(-52, 14, 104, 16);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 16; ctx.lineCap = "butt"; ctx.beginPath(); ctx.moveTo(26, -62); ctx.lineTo(-26, 62); ctx.stroke();
        ctx.restore();
      }
      const k2 = backOut(seg(t, Q.neq + 0.25, Q.neq + 0.4));
      ctx.save(); ctx.translate(540, 880); ctx.scale(lerp(1.3, 1, k2), lerp(1.3, 1, k2)); ctx.globalAlpha *= clamp(k2 * 3);
      ctx.fillStyle = C.sheet2; ctx.fillRect(-440, -110, 880, 200); ctx.strokeStyle = C.border; ctx.lineWidth = 2; ctx.strokeRect(-440, -110, 880, 200);
      txt("CORRECT RTP", -400, 20, F.cap(92, 900), C.ivory); txt("?", 360, 24, F.cap(110, 900), C.red, "center");
      ctx.restore();
      ctx.restore();
      // split screen: the two checks
      if (split > 0) {
        const dy = 206 + 900 * (1 - eo(seg(t, Q.split - 0.1, Q.split + 0.15)));
        ctx.fillStyle = C.honey; ctx.fillRect(538, 206, 4, 900 - (dy - 206));
        const a = eo(seg(t, Q.split + 0.05, Q.split + 0.35));
        ctx.save(); ctx.globalAlpha = a;
        ctx.fillStyle = C.sheet2; ctx.fillRect(48, 260, 470, 780); ctx.fillRect(562, 260, 470, 780);
        label("check 1", 80, 320, C.honey); txt("The random", 80, 420, F.cap(60, 900), C.ivory); txt("result", 80, 486, F.cap(60, 900), C.ivory);
        label("check 2", 594, 320, C.honey); txt("The payout", 594, 420, F.cap(60, 900), C.ivory); txt("math", 594, 486, F.cap(60, 900), C.ivory);
        // dice-ish result + payout table glyphs
        rr(150, 620, 260, 260, 30); ctx.fillStyle = C.sheet3; ctx.fill(); num("2.41×", 280, 790, 84, C.ivory, "center");
        for (let r = 0; r < 5; r++) { ctx.fillStyle = r === 2 ? C.honey : "rgba(255,255,255,0.12)"; ctx.fillRect(630, 620 + r * 54, 330, 34); }
        label("example", 280, 930, C.dim, 1, "center", 20);
        ctx.restore();
      }
    },
    reviews(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h);
      // "2025" rolls in, the reviewer is stamped, two empty game slots wait for their names
      const yk = eo(seg(t, sc.t0 + 0.1, sc.t0 + 0.55));
      num(String(Math.round(lerp(2000, 2025, yk))), 120, 400, 128, yk >= 1 ? C.honey : C.ivory);
      label("independent reviews", 120, 450, C.grey, yk);
      const r = seg(t, Q.src - 0.05, Q.src + 0.1);
      if (r > 0) block("PROVABLYFAIR.ORG", 560, 360, F.cap(44, 900), r, C.honey, C.ink, r);
      label("raised questions about the payout math", 560, 420, C.ivory, seg(t, Q.src + 0.6, Q.src + 1.0), "left", 18);
      const two = wt(2, "two", 0.9);
      [0, 1].forEach((i) => {
        const k = eo(seg(t, two - 0.1 + i * 0.1, two + 0.2 + i * 0.1)); if (k <= 0) return;
        ctx.save(); ctx.globalAlpha = k * 0.7; ctx.setLineDash([12, 10]); ctx.strokeStyle = C.grey; ctx.lineWidth = 2; ctx.strokeRect(120 + i * 440, 500, 400, 540); ctx.restore();
        label("game " + (i + 1), 140 + i * 440, 540, C.dim, k, "left", 20);
      });
      panelRise(120, 500, 400, 540, t, Q.towers - 0.35, t >= Q.towers, "Towers", "500 Casino", 1, (x, y, w) => towerIcon(x + w / 2 + 34, y + 360, 1.0, 5));
      panelRise(560, 500, 400, 540, t, Q.crash - 0.35, t >= Q.crash, "Crash", "Gamdom", 2, (x, y, w) => crashIcon(x + 40, y + 110, w - 80, 240, 1));
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("ProvablyFair.org · 2025", t, Q.src);
    },
    towers(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h);
      txt("TOWERS", 120, 320, F.cap(64, 900), C.ivory); label("house edge as you climb", 120, 364, C.grey);
      const climb = eio(seg(t, Q.climb - 0.4, Q.higher + 0.2));
      towerIcon(250, 990, 1.35, Math.round(climb * 8));
      // chart (right)
      const cx0 = 470, cy0 = 960, cw = 500, ch = 520;
      ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(cx0, cy0, cw, 2); ctx.fillRect(cx0, cy0 - ch, 2, ch);
      label("row 1", cx0, cy0 + 40, C.grey, 1, "left", 20); label("row 8", cx0 + cw, cy0 + 40, C.grey, 1, "right", 20);
      label("edge", cx0 - 14, cy0 - ch - 16, C.grey, 1, "left", 20);
      const y5 = cy0 - ch * 0.18, a5 = seg(t, Q.edge5 - 0.2, Q.edge5 + 0.3);
      ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = C.ivory; ctx.lineWidth = 4; ctx.globalAlpha = a5; ctx.beginPath(); ctx.moveTo(cx0, y5); ctx.lineTo(cx0 + cw * eo(a5), y5); ctx.stroke(); ctx.restore();
      if (a5 > 0) block("ADVERTISED: FIXED 5%", cx0 + 10, y5 - 26, F.mono(700, 22), a5, C.ivory, C.ink, a5);
      if (climb > 0) {
        ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath();
        for (let i = 0; i <= 60 * climb; i++) { const u = i / 60; const px = cx0 + u * cw, py = y5 - Math.pow(u, 1.8) * ch * 0.74; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.stroke(); ctx.restore();
        const u = climb, px = cx0 + u * cw, py = y5 - Math.pow(u, 1.8) * ch * 0.74;
        ctx.beginPath(); ctx.arc(px, py, 12, 0, 7); ctx.fillStyle = C.red; ctx.fill();
        const ring = seg(t, Q.higher, Q.higher + 0.7); if (ring > 0 && ring < 1) { ctx.beginPath(); ctx.arc(px, py, 12 + 50 * ring, 0, 7); ctx.strokeStyle = `rgba(255,74,61,${1 - ring})`; ctx.lineWidth = 4; ctx.stroke(); }
      }
      if (t > Q.higher) block("REPORTED: RISES ROW BY ROW", 470, 300 + 120, F.mono(700, 22), seg(t, Q.higher, Q.higher + 0.2), C.red, C.ivory, seg(t, Q.higher, Q.higher + 0.15));
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("ProvablyFair.org · Towers review", t, sc.t0 + 0.1);
    },
    refund(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h);
      label("the report said", 120, 330, C.grey);
      txt("500 Casino refunded", 120, 430, F.cap(64, 900), C.ivory);
      const k = eo(seg(t, Q.refund - 0.05, Q.refund + 0.4)), v = (1.74 * k).toFixed(2);
      const kk = backOut(seg(t, Q.refund - 0.05, Q.refund + 0.1));
      ctx.save(); ctx.translate(120, 700); ctx.scale(lerp(1.25, 1, kk), lerp(1.25, 1, kk));
      const label$ = "$" + v + "M", px = 170;
      ctx.font = F.cap(px, 900); const cell = ctx.measureText("0").width;
      const w = [...label$].reduce((s, ch) => s + (/[0-9]/.test(ch) ? cell : ctx.measureText(ch).width), 0) + 48;
      ctx.fillStyle = k >= 1 ? C.honey : C.sheet3; ctx.fillRect(-10, -160, w, 205);
      num(label$, 14, 14, px, k >= 1 ? C.ink : C.ivory);
      ctx.restore();
      txt("to affected players", 120, 860, F.cap(54, 800), C.ivory, "left", seg(t, Q.refund + 0.4, Q.refund + 0.7));
      label("approximately · per the review", 120, 920, C.grey, seg(t, Q.refund + 0.5, Q.refund + 0.8));
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("ProvablyFair.org · Towers review", t, sc.t0 + 0.1);
    },
    crash(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h);
      txt("CRASH", 120, 320, F.cap(64, 900), C.ivory); label("multiplier over time", 120, 364, C.grey);
      const x0 = 130, y0 = 980, w = 840, h = 520;
      ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(x0, y0, w, 2); ctx.fillRect(x0, y0 - h, 2, h);
      label("1×", x0 - 8, y0 + 4, C.grey, 1, "right", 20); label("higher ×", x0 + 10, y0 - h - 14, C.grey, 1, "left", 20);
      const hi = seg(t, Q.hiMult - 0.3, Q.hiMult + 0.3);
      if (hi > 0) { ctx.fillStyle = `rgba(255,74,61,${0.14 * hi})`; ctx.fillRect(x0 + w * 0.62, y0 - h, w * 0.38, h); txt("?", x0 + w * 0.81, y0 - h * 0.55, F.cap(160, 900), C.red, "center", hi); label("questioned here", x0 + w * 0.81, y0 - 30, C.red, hi, "center", 20); }
      const k = eio(seg(t, Q.crashCurve, Q.rtp));
      crashIcon(x0, y0 - h + 20, w, h - 20, Math.max(0.02, k));
      const r = seg(t, Q.rtp - 0.1, Q.rtp + 0.15);
      if (r > 0) block("ADVERTISED 99% RTP", 150, 470, F.cap(52, 900), r, C.honey, C.ink, r);
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("ProvablyFair.org · Crash review", t, sc.t0 + 0.1);
    },
    caveat(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h);
      label("what these findings are", 120, 330, C.grey);
      panelRise(120, 380, 840, 300, t, Q.named - 0.2, true, "2 named games", "specific findings · reported by the auditor", 0, (x, y) => { towerIcon(x + 700, y + 210, 0.6, 3, 6); });
      panelRise(120, 720, 840, 300, t, Q.every - 0.6, false, "Every provably fair game", "not a general claim", 0, (x, y) => { for (let i = 0; i < 6; i++) slotTile(x + 470 + (i % 3) * 112, y + 26 + Math.floor(i / 3) * 112, 96, i); });
      if (t > Q.every) { ctx.fillStyle = C.red; ctx.fillRect(140, 720 + 236 - 22, 700 * eo(seg(t, Q.every, Q.every + 0.25)), 6); }
      stamp("NOT A GENERAL CLAIM", 640, 990, t, Q.every + 0.1, C.red, -0.06, 30);
      ctx.restore(); streaks(t, sc.t0);
    },
    seeds(t, sc) {
      // the turn: white flash, then the verification diagram
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      label("what provably fair checks", 96, 290, C.honey);
      const chips = [["SERVER SEED", Q.ss], ["PLAYER SEED", Q.ps], ["ROUND COUNTER", Q.rc]];
      chips.forEach(([s, at], i) => {
        const k = backOut(seg(t, at - 0.1, at + 0.15)); if (k <= 0) return;
        ctx.save(); ctx.globalAlpha = clamp(k * 2); ctx.translate(96 + i * 300, 330); ctx.scale(lerp(0.8, 1, k), lerp(0.8, 1, k));
        ctx.fillStyle = C.sheet3; ctx.fillRect(0, 0, 280, 120); ctx.strokeStyle = C.border; ctx.lineWidth = 2; ctx.strokeRect(0, 0, 280, 120);
        txt(s, 20, 52, F.mono(700, 22), C.ivory); txt(["a3f9…e71c", "my-seed-42", "#1,203"][i], 20, 94, F.mono(400, 22), C.grey);
        ctx.restore();
        const fl = eio(seg(t, Q.hash - 0.4, Q.hash)); if (fl > 0) { ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(96 + i * 300 + 138, 450, 4, 130 * fl); }
      });
      const hk = eo(seg(t, Q.hash, Q.hash + 0.25));
      if (hk > 0) { ctx.save(); ctx.globalAlpha = hk; ctx.fillStyle = C.sheet2; ctx.fillRect(96, 590, 880, 120); ctx.strokeStyle = C.border; ctx.strokeRect(96, 590, 880, 120); txt("HASH  →  RESULT", 136, 666, F.mono(700, 34), C.ivory); num("2.41×", 940, 676, 72, C.honey, "right"); ctx.restore(); }
      label("example values", 96, 750, C.dim, hk, "left", 20);
      const v = eo(seg(t, Q.verified, Q.verified + 0.25));
      if (v > 0) {
        ctx.save(); ctx.globalAlpha = v; ctx.translate(0, (1 - v) * 30);
        ctx.fillStyle = C.honeyDim; ctx.fillRect(96, 800, 880, 230); ctx.strokeStyle = C.honey; ctx.lineWidth = 4; ctx.strokeRect(96, 800, 880, 230);
        check(176, 900, 2, C.honey); txt("Verified:", 250, 890, F.cap(52, 900), C.honey); txt("not changed after the bet", 250, 960, F.cap(48, 800), C.ivory);
        ctx.restore();
      }
      sourceTag("how provably fair works", t, sc.t0 + 0.4);
      const fl = seg(t, sc.t0, sc.t0 + 0.08); if (fl < 1) { ctx.fillStyle = `rgba(255,255,255,${0.9 * (1 - fl)})`; ctx.fillRect(0, 0, W, H); }
    },
    payout(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      label("the next step", 96, 290, C.grey);
      const boxes = [["RESULT", "2.41×", 96, 0], ["PAYOUT CODE", "?", 400, Q.code], ["PAYOUT", "?", 704, Q.code + 0.5]];
      boxes.forEach(([a, b, x, at], i) => {
        const k = backOut(seg(t, (at || sc.t0) - 0.1, (at || sc.t0) + 0.15)); if (k <= 0) return;
        ctx.save(); ctx.globalAlpha = clamp(k * 2);
        ctx.fillStyle = C.sheet3; ctx.fillRect(x, 340, 280, 220); ctx.strokeStyle = i === 0 ? C.honey : C.red; ctx.lineWidth = 3; ctx.strokeRect(x, 340, 280, 220);
        txt(a, x + 24, 390, F.mono(700, 22), C.grey); num(b, x + 140, 510, 92, i === 0 ? C.ivory : C.red, "center");
        ctx.restore();
        if (i) { ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(x - 24, 448, 24 * clamp(k), 4); }
      });
      // brackets: covered vs not covered
      const b1 = eo(seg(t, Q.next - 0.2, Q.next + 0.3));
      if (b1 > 0) { ctx.fillStyle = C.honey; ctx.fillRect(96, 590, 280 * b1, 6); check(130, 640, 0.9, C.honey, b1); label("checked", 160, 650, C.honey, b1, "left", 20); }
      const b2 = eo(seg(t, Q.code + 0.6, Q.code + 1.0));
      if (b2 > 0) { ctx.save(); ctx.setLineDash([14, 10]); ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(400, 593); ctx.lineTo(400 + 584 * b2, 593); ctx.stroke(); ctx.restore(); cross(434, 640, 0.8, C.red, b2); label("not necessarily", 464, 650, C.red, b2, "left", 20); }
      // payout distribution vs advertised RTP
      const d = seg(t, Q.dist - 0.3, Q.dist + 0.6);
      if (d > 0) {
        label("full payout distribution", 96, 740, C.grey, d);
        for (let i = 0; i < 14; i++) { const hh = (Math.exp(-i / 3.2) * 200 + 14) * eio(clamp(d * 1.6 - i * 0.05)); ctx.fillStyle = "rgba(247,245,239,0.55)"; ctx.fillRect(96 + i * 44, 1030 - hh, 34, hh); }
        const m = seg(t, Q.notc - 0.2, Q.notc + 0.2);
        if (m > 0) { ctx.fillStyle = C.honey; ctx.fillRect(740, 790, 4, 240 * m); block("ADVERTISED RTP", 760, 830, F.mono(700, 22), m, C.honey, C.ink, m); txt("matches?", 760, 920, F.cap(52, 900), C.red, "left", m); }
      }
      ctx.restore(); streaks(t, sc.t0);
    },
    audit(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h);
      block("SEPARATE AUDIT", 120, 330, F.cap(64, 900), seg(t, Q.sep - 0.1, Q.sep + 0.1), C.honey, C.ink, seg(t, Q.sep - 0.1, Q.sep + 0.05));
      const items = [["Formula", "the math behind payouts", Q.g1], ["Payout table", "what each result pays", Q.g2], ["Edge cases", "limits, rounding, max win", Q.g3], ["Long-run returns", "expected RTP over millions", Q.g4]];
      items.forEach(([a, b, at], i) => panelRise(120 + (i % 2) * 432, 410 + Math.floor(i / 2) * 320, 408, 296, t, sc.t0 + 0.15 + i * 0.1, t >= at, a, b, i + 1, null));
      ctx.restore(); streaks(t, sc.t0);
    },
    ai(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      label("ai tools: generate games, tune settings", 96, 290, C.grey);
      const n = Math.floor(Math.pow(seg(t, Q.ai, Q.more), 0.7) * 30);
      for (let i = 0; i < n; i++) {
        const x = 96 + (i % 6) * 148, y = 330 + Math.floor(i / 6) * 128;
        const k = backOut(seg(t, Q.ai + (i / 30) * (Q.more - Q.ai) * 0.9, Q.ai + (i / 30) * (Q.more - Q.ai) * 0.9 + 0.2));
        ctx.save(); ctx.translate(x + 60, y + 54); ctx.scale(k, k); slotTile(-56, -56, 112, i); ctx.restore();
      }
      // settings sliders being tuned
      const tk = seg(t, Q.tune - 0.2, Q.more + 0.5);
      if (tk > 0) {
        ctx.save(); ctx.globalAlpha = clamp(tk * 3);
        ctx.fillStyle = "rgba(14,14,12,0.92)"; ctx.fillRect(560, 880, 420, 200); ctx.strokeStyle = C.border; ctx.strokeRect(560, 880, 420, 200);
        ["payout curve", "house edge", "max multiplier"].forEach((s, i) => {
          const y = 924 + i * 54; label(s, 584, y, C.grey, 1, "left", 18);
          ctx.fillStyle = "rgba(255,255,255,0.15)"; ctx.fillRect(780, y - 8, 170, 4);
          const p = 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7)); ctx.beginPath(); ctx.arc(780 + 170 * p, y - 6, 10, 0, 7); ctx.fillStyle = C.honey; ctx.fill();
        });
        ctx.restore();
      }
      ctx.restore(); streaks(t, sc.t0);
    },
    verdict(t, sc) {
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      const cards = [["1", "Verify the", "random result", Q.v1], ["2", "Independently audit", "the payout logic", Q.v2]];
      cards.forEach(([n, a, b, at], i) => {
        const k = backOut(seg(t, at - 0.1, at + 0.13)); if (k <= 0) return;
        const y = 300 + i * 300;
        ctx.save(); ctx.globalAlpha = clamp(k * 3); ctx.translate(96, y); ctx.scale(lerp(1.15, 1, k), lerp(1.15, 1, k));
        ctx.fillStyle = C.sheet2; ctx.fillRect(0, 0, 888, 250); ctx.strokeStyle = C.honey; ctx.lineWidth = 4; ctx.strokeRect(0, 0, 888, 250);
        ctx.fillStyle = C.honey; ctx.fillRect(0, 0, 90, 250); txt(n, 45, 160, F.cap(96, 900), C.ink, "center");
        txt(a, 130, 110, F.cap(56, 800), C.ivory); txt(b, 130, 186, F.cap(64, 900), C.honey); check(820, 125, 1.4, C.honey);
        ctx.restore();
      });
      const k = backOut(seg(t, Q.two - 0.05, Q.two + 0.1));
      if (k > 0) { ctx.save(); ctx.translate(540, 1000); ctx.scale(lerp(1.3, 1, k), lerp(1.3, 1, k)); block("TWO DIFFERENT CHECKS", 0, 30, F.cap(66, 900), clamp(k * 3), C.honey, C.ink, 1, "center", 26, 14); ctx.restore(); }
    },
    credits(t, sc) {
      const k = eo(seg(t, sc.t0, sc.t0 + 0.25));
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, k);
      ctx.save(); ctx.globalAlpha = k;
      label("on-screen attribution", 120, 340, C.honey);
      txt("Reported findings:", 120, 450, F.cap(60, 900), C.ivory);
      txt("ProvablyFair.org.", 120, 530, F.cap(60, 900), C.honey);
      ["Check original audit and", "operator statements", "before publication."].forEach((s, i) => txt(s, 120, 650 + i * 64, F.cap(46, 700), C.ivory));
      label("specific findings · not a claim about every game", 120, 900, C.grey, 1, "left", 20);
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
    attribution(t, cur.id === "credits" ? 0 : seg(t, Q.rev, Q.rev + 0.4) * (t < lines[9].t0 - 0.5 ? 1 : 0));
    drawPresenter(t);
    if (cur.id !== "credits") captions(t);
    const off = seg(t, DUR - 0.4, DUR); if (off > 0) { ctx.fillStyle = `rgba(0,0,0,${off})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }
  window.render = render;

  const q = new URLSearchParams(location.search), hud = document.getElementById("hud");
  Promise.all([(document.fonts && document.fonts.ready) || Promise.resolve(), new Promise((r) => { const c = () => (presenter && (slots || !window.SLOTS_SRC) ? r() : setTimeout(c, 30)); c(); })]).then(() => {
    window.READY = true;
    if (q.has("t")) { render(parseFloat(q.get("t"))); return; }
    if (q.has("still")) return;
    const st = performance.now();
    const loop = () => { const tt = ((performance.now() - st) / 1000) % DUR; render(tt); if (hud) hud.textContent = tt.toFixed(1) + " / " + DUR.toFixed(1); requestAnimationFrame(loop); };
    loop();
  });
})();
