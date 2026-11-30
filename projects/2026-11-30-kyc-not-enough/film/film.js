// KYC at signup is not enough — lemo-opuscar "Caption News", vertical 1080x1920. Pure Canvas 2D.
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
  // ---------- scenes: which lines each covers ----------
  const SCN = [
    { id: "hook", from: 0 }, { id: "login", from: 1 }, { id: "gate", from: 2 }, { id: "ato", from: 3 },
    { id: "synth", from: 4 }, { id: "deep", from: 5 }, { id: "loop", from: 6 }, { id: "threshold", from: 8 },
    { id: "risk", from: 9 }, { id: "verdict", from: 11 }
  ];
  SCN.forEach((s, n) => { s.t0 = n === 0 ? 0 : lines[s.from].t0 - 0.2; });
  SCN.forEach((s, n) => { s.t1 = n < SCN.length - 1 ? SCN[n + 1].t0 : DUR; });
  window.SCENES = SCN.map((s) => ({ k: s.id, t0: +s.t0.toFixed(3), t1: +s.t1.toFixed(3) }));

  // ---------- cue times ----------
  const Q = {
    hook: 0.13, n76: wt(0, "76%", 0.3), yr: wt(0, "2025", 0.45), lx: wt(0, "lexisnexis", 0.7),
    all: lines[1].t0, lg: wt(1, "login", 0.3), take: wt(1, "take", 0.6), n216: wt(1, "216%", 0.9),
    once: wt(2, "once", 0.3), signup: wt(2, "signup", 0.5), ne: wt(2, "not", 0.7),
    ato: wt(3, "account", 0.15), verified: wt(3, "verified", 0.45), someone: wt(3, "someone", 0.7), pw: wt(3, "password", 0.9),
    syn: wt(4, "synthetic", 0.1), real: wt(4, "real", 0.3), fake: wt(4, "fake", 0.4), one10: wt(4, "ten", 0.75), frauds: wt(4, "frauds", 0.85),
    deep: wt(5, "deepfakes", 0.1), ukgc: wt(5, "gambling", 0.3), docs: wt(5, "documents", 0.55), vids: wt(5, "videos", 0.7), swap: wt(5, "face", 0.8), beat: wt(5, "beat", 0.9),
    turn: lines[6].t0 - 0.2, gate2: wt(6, "gate", 0.6), mon: wt(6, "monitoring", 0.9),
    fit: wt(7, "fit", 0.3), upd: wt(7, "up", 0.9),
    feb: wt(8, "february", 0.1), net: wt(8, "net", 0.25), p150: wt(8, "150", 0.35), d30: wt(8, "30", 0.45), trig: wt(8, "trigger", 0.55), vul: wt(8, "vulnerability", 0.7), bank: wt(8, "bankruptcy", 0.9),
    every: wt(9, "every", 0.2), fric: wt(9, "friction", 0.5), risk: wt(9, "risk", 0.95),
    same: wt(10, "same", 0.1), play: wt(10, "play", 0.35), dev: wt(10, "device", 0.55), payout: wt(10, "payout", 0.7), again: wt(10, "again", 0.9),
    v76: wt(11, "76%", 0.3), door: wt(11, "door", 0.6), acct: wt(11, "account", 0.9),
    act: lines[12].t0, two: wt(12, "twostep", 0.3), reuse: wt(12, "reuse", 0.7),
    loop: lines[13].t0, last: wt(13, "login", 0.9)
  };

  // ---------- sound events ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  lines.forEach((L) => L.chunks.forEach((c) => ev(c[0].t0 - 0.04, "slam")));
  SCN.forEach((s, n) => { if (n) ev(s.t0, s.id === "loop" ? "flash" : "whoosh"); });
  ev(Q.hook, "hit"); ev(Q.n76 - 0.6, "counter", { dur: 0.6 }); ev(Q.n76, "stamp"); ev(Q.lx, "pop");
  ev(Q.take, "rise", { dur: Q.n216 - Q.take }); ev(Q.n216, "stamp");
  ev(Q.signup, "chime"); ev(Q.ne, "stamp");
  ev(Q.verified, "chime"); ev(Q.someone, "pop"); ev(Q.pw, "stamp");
  ev(Q.real, "pop"); ev(Q.fake, "pop"); ev(Q.one10, "tick"); ev(Q.frauds, "stamp");
  ev(Q.docs, "pop"); ev(Q.vids, "pop"); ev(Q.swap, "pop"); ev(Q.beat, "stamp");
  ev(lines[6].t0 - 1.0, "silence", { dur: 0.75 }); ev(Q.gate2, "stamp"); ev(Q.mon, "grains", { dur: 1.6 });
  ev(Q.fit, "pop"); ev(Q.upd, "chime");
  ev(Q.net, "counter", { dur: Q.trig - Q.net }); ev(Q.trig, "stamp"); ev(Q.bank, "tick");
  ev(Q.fric, "stamp"); ev(Q.risk, "pop"); ev(Q.play, "chime"); ev(Q.again, "stamp");
  ev(lines[11].t0 - 1.0, "silence", { dur: 0.75 }); ev(Q.v76, "hit"); ev(Q.door, "stamp"); ev(Q.two, "chime"); ev(Q.last, "verdict");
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
  // ---------- scene helpers ----------
  function person(x, y, s, color, a = 1, hood = false) { // simple silhouette, head + shoulders
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y - 40 * s, 30 * s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y + 34 * s, 56 * s, 42 * s, 0, Math.PI, 0); ctx.fill();
    if (hood) { ctx.strokeStyle = color; ctx.lineWidth = 10 * s; ctx.beginPath(); ctx.arc(x, y - 36 * s, 42 * s, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.fillStyle = C.ground; ctx.fillRect(x - 20 * s, y - 46 * s, 40 * s, 10 * s); }
    ctx.restore();
  }
  function idCard(x, y, w, h, a = 1, rows = null) {
    ctx.save(); ctx.globalAlpha *= a;
    rr(x, y, w, h, 18); ctx.fillStyle = C.sheet3; ctx.fill(); ctx.strokeStyle = C.border; ctx.lineWidth = 2; ctx.stroke();
    rr(x + 24, y + 24, w * 0.3, h - 48, 10); ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fill();
    person(x + 24 + w * 0.15, y + h * 0.55, w / 520, "rgba(247,245,239,0.45)");
    if (!rows) for (let i = 0; i < 3; i++) { ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fillRect(x + w * 0.38, y + 44 + i * 46, w * (0.5 - i * 0.08), 18); }
    ctx.restore();
  }
  function lockIcon(x, y, s, color, open = 0) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 9 * s; ctx.beginPath();
    ctx.arc(x, y - 18 * s - open * 18 * s, 24 * s, Math.PI, 0); ctx.stroke();
    rr(x - 36 * s, y - 18 * s, 72 * s, 58 * s, 8 * s); ctx.fillStyle = color; ctx.fill(); ctx.restore();
  }
  function counterBlock(str, x, y, px, lit, align = "left") {
    ctx.save(); ctx.font = F.cap(px, 900); const cell = ctx.measureText("0").width;
    const w = [...str].reduce((s, ch) => s + (/[0-9]/.test(ch) ? cell : ctx.measureText(ch).width), 0) + 48;
    const x0 = align === "center" ? x - w / 2 : x;
    ctx.fillStyle = lit ? C.honey : C.sheet3; ctx.fillRect(x0 - 10, y - px * 0.92, w, px * 1.18);
    ctx.restore(); num(str, x0 + 14, y, px, lit ? C.ink : C.ivory);
  }
  function orbitDot(cx, cy, r, t, sp = 1.4, color = C.honey) { const a = t * sp; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 14, 0, 7); ctx.fillStyle = color; ctx.fill(); }
  function bug() {
    ctx.save();
    ctx.font = F.cap(28, 900); const s1 = "KYC", s2 = "EXPLAINED";
    const w1 = ctx.measureText(s1).width + 32; ctx.font = F.mono(700, 22); const w2 = ctx.measureText(s2).width + 28;
    ctx.fillStyle = C.honey; ctx.fillRect(56, 70, w1, 52); txt(s1, 72, 107, F.cap(28, 900), C.ink);
    ctx.fillStyle = C.ink; ctx.fillRect(56 + w1, 70, w2, 52); txt(s2, 70 + w1, 104, F.mono(700, 22), C.honey, "left", 1, 2);
    ctx.restore();
  }

  // ---------- scenes ----------
  const BAND = { x: 48, y: 206, w: 984, h: 900 };
  const S = {
    hook(t, sc) {
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, eo(seg(t, 0, 0.3)));
      label("attack rate · gaming & gambling sites", 120, 300, C.grey, seg(t, 0.2, 0.6));
      // two bars: 2024 baseline (index 100) vs 2025 (+76%)
      const base = 960, bw = 260, hMax = 440;
      const k1 = eo(seg(t, 0.3, 1.2)), k2 = eio(seg(t, Q.n76 - 0.6, Q.n76));
      ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(120, base, 840, 3);
      ctx.fillStyle = C.sheet3; ctx.fillRect(180, base - hMax / 1.76 * k1, bw, hMax / 1.76 * k1);
      label("2024", 180 + bw / 2, base + 44, C.grey, k1, "center");
      ctx.fillStyle = k2 >= 1 ? C.red : "rgba(255,74,61,0.6)"; ctx.fillRect(580, base - hMax / 1.76 * k1 - (hMax - hMax / 1.76) * k2, bw, hMax / 1.76 * k1 + (hMax - hMax / 1.76) * k2);
      label("2025", 580 + bw / 2, base + 44, C.grey, k1, "center");
      const pulse = 1 + 0.03 * Math.sin(t * 6) * (k2 >= 1 ? 1 : 0);
      if (k2 > 0) { ctx.save(); ctx.translate(710, base - hMax - 50); ctx.scale(pulse, pulse); counterBlock("+" + Math.round(76 * k2) + "%", 0, 0, 120, k2 >= 1, "center"); ctx.restore(); }
      label("index · not to scale", 120, base + 90, C.dim, k1, "left", 18);
      sourceTag("LexisNexis Risk Solutions · Cybercrime Report 2026", t, Q.lx - 0.3);
    },
    login(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      label("all industries · attacks at login", 120, 300, C.grey);
      // login form
      ctx.fillStyle = C.sheet2; ctx.fillRect(120, 350, 500, 520); ctx.strokeStyle = C.border; ctx.lineWidth = 2; ctx.strokeRect(120, 350, 500, 520);
      txt("Log in", 160, 430, F.cap(54, 900), C.ivory);
      ctx.fillStyle = C.sheet3; ctx.fillRect(160, 470, 420, 80); ctx.fillRect(160, 580, 420, 80);
      txt("player@example.com", 180, 522, F.mono(400, 24), C.grey);
      const dots = Math.floor((t * 6) % 10); for (let i = 0; i < dots; i++) { ctx.beginPath(); ctx.arc(190 + i * 30, 620, 9, 0, 7); ctx.fillStyle = C.ivory; ctx.fill(); }
      ctx.fillStyle = C.honey; ctx.fillRect(160, 700, 420, 80); txt("LOG IN", 370, 754, F.cap(36, 900), C.ink, "center");
      // automated attempts hammering the form
      const rate = seg(t, Q.take - 0.5, Q.n216);
      for (let i = 0; i < 14; i++) {
        const ph = (t * (1.2 + rate * 2.5) + rnd(i) * 3) % 1, y = 380 + rnd(i + 9) * 470;
        if (t < sc.t0 + 0.4) continue;
        ctx.fillStyle = `rgba(255,74,61,${0.25 + 0.6 * rate})`; ctx.fillRect(lerp(980, 630, ph), y, 60, 6);
        if (ph > 0.92) cross(626, y + 3, 0.5, C.red, 0.9);
      }
      person(900, 960, 0.9, C.red, seg(t, sc.t0 + 0.3, sc.t0 + 0.7), true);
      label("account takeover attempts", 960, 1060, C.red, seg(t, Q.take - 0.2, Q.take + 0.2), "right", 20);
      const k = eio(seg(t, Q.n216 - 0.7, Q.n216));
      if (k > 0) { ctx.save(); ctx.globalAlpha = clamp(k * 3); counterBlock("+" + Math.round(216 * k) + "%", 660, 470, 104, k >= 1); ctx.restore(); label("in 2025", 670, 540, C.grey, k); }
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("LexisNexis Risk Solutions · 2026", t, sc.t0 + 0.1);
    },
    gate(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h);
      label("an account's life", 120, 320, C.grey);
      const y = 600, x0 = 140, x1 = 940;
      const k = eo(seg(t, sc.t0 + 0.2, Q.ne));
      ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fillRect(x0, y - 4, (x1 - x0) * k, 8);
      // single check at signup
      const c = backOut(seg(t, Q.signup - 0.1, Q.signup + 0.15));
      if (c > 0) { ctx.save(); ctx.translate(x0, y); ctx.scale(c, c); ctx.beginPath(); ctx.arc(0, 0, 46, 0, 7); ctx.fillStyle = C.honey; ctx.fill(); check(0, 0, 1.2, C.ink); ctx.restore(); label("signup: id check", x0 - 20, y + 100, C.honey, c, "left", 22); }
      // months tick by after it, no checks
      const months = Math.floor(k * 24);
      for (let m = 1; m <= months; m++) { const xx = x0 + 40 + (m / 24) * (x1 - x0 - 40); ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(xx - 2, y - 22, 4, 44); }
      label("month " + Math.max(1, months), x0 + 40 + (Math.max(1, months) / 24) * (x1 - x0 - 40), y - 50, C.grey, k, "center", 20);
      ["log in", "deposit", "new card", "withdraw", "new phone"].forEach((s, i) => {
        const a = seg(t, sc.t0 + 0.5 + i * 0.35, sc.t0 + 0.8 + i * 0.35); if (a <= 0) return;
        const xx = 260 + i * 150, yy = i % 2 ? 790 : 760;
        ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = C.sheet3; ctx.fillRect(xx - 66, yy - 34, 132, 52); txt(s, xx, yy, F.mono(500, 20), C.ivory, "center"); txt("?", xx, yy + 60, F.cap(40, 900), C.red, "center"); ctx.restore();
      });
      stamp("NOT ENOUGH", 700, 440, t, Q.ne, C.red, -0.07, 54);
      ctx.restore(); streaks(t, sc.t0);
    },
    ato(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h);
      txt("1 · ACCOUNT TAKEOVER", 120, 320, F.cap(56, 900), C.ivory);
      idCard(120, 380, 520, 300);
      const v = seg(t, Q.verified - 0.1, Q.verified + 0.1);
      if (v > 0) block("ID VERIFIED ✓", 420, 640, F.mono(700, 26), v, C.honey, C.ink, v);
      person(210, 960, 1.0, C.ivory, 1);
      label("you", 210, 1060, C.grey, 1, "center", 20);
      // the key (password) travels from you to someone else
      const mv = eio(seg(t, Q.someone - 0.2, Q.pw));
      const kx = lerp(300, 760, mv), ky = 900 - Math.sin(mv * Math.PI) * 120;
      ctx.save(); ctx.translate(kx, ky); ctx.strokeStyle = C.honey; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.moveTo(26, 0); ctx.lineTo(96, 0); ctx.moveTo(78, 0); ctx.lineTo(78, 24); ctx.moveTo(96, 0); ctx.lineTo(96, 20); ctx.stroke(); ctx.restore();
      label("password", kx + 40, ky - 40, C.honey, 1, "center", 20);
      person(880, 960, 1.0, C.red, seg(t, Q.someone - 0.2, Q.someone + 0.2), true);
      label("someone else", 880, 1060, C.red, seg(t, Q.someone, Q.someone + 0.2), "center", 20);
      if (t > Q.pw) { label("same account", 690, 560, C.red, seg(t, Q.pw, Q.pw + 0.3), "left", 20); label("different person", 690, 592, C.red, seg(t, Q.pw, Q.pw + 0.3), "left", 20); txt("still ✓", 690, 500, F.cap(64, 900), C.red, "left", seg(t, Q.pw, Q.pw + 0.3)); }
      ctx.restore(); streaks(t, sc.t0);
    },
    synth(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h);
      txt("2 · SYNTHETIC IDENTITY", 120, 320, F.cap(56, 900), C.ivory);
      // identity assembled from pieces: real (ivory) + made up (red)
      const fields = [["NAME", "Alex Example", "fake", Q.fake], ["DATE OF BIRTH", "01/01/1990", "fake", Q.fake + 0.2], ["ID NUMBER", "real, stolen", "real", Q.real], ["ADDRESS", "made up", "fake", Q.fake + 0.4]];
      fields.forEach(([a, b, kind, at], i) => {
        const st = Math.min(at - 0.2, sc.t0 + 0.4 + i * 0.35), k = eo(seg(t, st, st + 0.35)); if (k <= 0) return;
        const y = 370 + i * 100, x = lerp(i % 2 ? 1000 : -400, 120, k);
        ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = C.sheet3; ctx.fillRect(x, y, 520, 84);
        ctx.fillStyle = kind === "real" ? C.ivory : C.red; ctx.fillRect(x, y, 10, 84);
        txt(a, x + 28, y + 32, F.mono(500, 18), C.grey); txt(b, x + 28, y + 68, F.cap(32, 800), C.ivory);
        txt(kind.toUpperCase(), x + 500, y + 52, F.mono(700, 20), kind === "real" ? C.ivory : C.red, "right");
        ctx.restore();
      });
      label("example identity", 120, 800, C.dim, seg(t, Q.real, Q.real + 0.3), "left", 18);
      // 10 x 10 dot grid: 11 of 100 frauds involve a synthetic identity
      const g = seg(t, Q.one10 - 0.4, Q.frauds + 0.2);
      if (g > 0) {
        for (let i = 0; i < 100; i++) {
          const x = 700 + (i % 10) * 30, y = 390 + Math.floor(i / 10) * 30; const on = i < Math.round(11 * eo(seg(t, Q.one10, Q.frauds)));
          ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fillStyle = on ? C.honey : "rgba(255,255,255," + (0.14 * g) + ")"; ctx.fill();
        }
        txt("11%", 700, 740, F.cap(88, 900), C.honey, "left", g); label("of frauds involve one", 700, 790, C.grey, g, "left", 20);
      }
      txt("Real details + fake ones", 120, 900, F.cap(48, 800), C.ivory, "left", seg(t, Q.fake + 0.3, Q.fake + 0.6));
      txt("built to pass a one-time check", 120, 970, F.cap(40, 700), C.grey, "left", seg(t, Q.fake + 0.5, Q.fake + 0.8));
      ctx.restore(); streaks(t, sc.t0);
      sourceTag(t < Q.one10 - 0.3 ? "Federal Reserve · synthetic ID definition" : "LexisNexis Risk Solutions · 2026", t, sc.t0 + 0.1);
    },
    deep(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      txt("3 · DEEPFAKES", 120, 320, F.cap(56, 900), C.ivory);
      // selfie frame with a face that glitches between two people
      const fx = 120, fy = 370, fw = 420, fh = 520;
      ctx.fillStyle = C.sheet2; ctx.fillRect(fx, fy, fw, fh);
      ctx.strokeStyle = C.honey; ctx.lineWidth = 5; const L = 50;
      [[fx, fy, 1, 1], [fx + fw, fy, -1, 1], [fx, fy + fh, 1, -1], [fx + fw, fy + fh, -1, -1]].forEach(([x, y, a, b]) => { ctx.beginPath(); ctx.moveTo(x + a * L, y); ctx.lineTo(x, y); ctx.lineTo(x, y + b * L); ctx.stroke(); });
      const sw = seg(t, Q.swap - 0.3, Q.swap + 0.3), glitch = sw > 0 && sw < 1 ? 1 : 0, swapped = t > Q.swap;
      ctx.save(); if (glitch) ctx.translate((rnd(Math.floor(t * 30)) - 0.5) * 30, 0);
      person(fx + fw / 2, fy + fh * 0.6, 2.2, swapped ? "rgba(255,74,61,0.75)" : "rgba(247,245,239,0.6)");
      ctx.restore();
      const scan = fy + ((t * 0.8) % 1) * fh; ctx.fillStyle = "rgba(255,194,26,0.5)"; ctx.fillRect(fx, scan, fw, 4);
      label(swapped ? "face swapped" : "liveness check", fx + fw / 2, fy + fh + 44, swapped ? C.red : C.grey, 1, "center", 20);
      // the three tools the regulator names
      [["AI-made documents", Q.docs], ["Deepfake videos", Q.vids], ["Face swaps", Q.swap]].forEach(([s, at], i) => {
        const k = backOut(seg(t, at - 0.1, at + 0.15)); if (k <= 0) return;
        ctx.save(); ctx.globalAlpha = clamp(k * 2); ctx.translate(590, 400 + i * 150);
        ctx.fillStyle = C.sheet3; ctx.fillRect(0, 0, 380, 120); ctx.fillStyle = C.red; ctx.fillRect(0, 0, 10, 120);
        txt(s, 30, 74, F.cap(36, 900), C.ivory); ctx.restore();
      });
      stamp("ID CHECK BEATEN?", 780, 900, t, Q.beat, C.red, -0.06, 36);
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("UK Gambling Commission · emerging AML risks", t, Q.ukgc - 0.2);
    },
    loop(t, sc) {
      // the turn: a gate becomes a loop
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      const cx = 540, cy = 640, R = 270;
      const g = 1 - eo(seg(t, Q.gate2 + 0.2, Q.gate2 + 0.6));
      if (g > 0) { ctx.save(); ctx.globalAlpha = g; ctx.fillStyle = C.sheet3; ctx.fillRect(cx - 160, cy - 200, 40, 400); ctx.fillRect(cx + 120, cy - 200, 40, 400); ctx.fillRect(cx - 160, cy - 200, 320, 40); txt("GATE", cx, cy + 20, F.cap(70, 900), C.ivory, "center"); ctx.restore(); }
      if (t > Q.gate2) { const k = seg(t, Q.gate2, Q.gate2 + 0.2); cross(cx, cy, 4 * eo(k), C.red, g); }
      const lk = eio(seg(t, Q.gate2 + 0.4, Q.mon));
      if (lk > 0) {
        ctx.save(); ctx.strokeStyle = C.honey; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lk); ctx.stroke(); ctx.restore();
        const nodes = ["SIGNUP", "DEPOSIT", "PLAY", "WITHDRAW", "REVIEW"];
        nodes.forEach((s, i) => {
          const a = -Math.PI / 2 + (i / nodes.length) * Math.PI * 2; if (i / nodes.length > lk) return;
          const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
          ctx.font = F.mono(700, 24); const w = ctx.measureText(s).width + 36;
          ctx.fillStyle = C.sheet2; ctx.fillRect(x - w / 2, y - 30, w, 56); ctx.strokeStyle = C.honey; ctx.lineWidth = 3; ctx.strokeRect(x - w / 2, y - 30, w, 56);
          txt(s, x, y + 8, F.mono(700, 24), C.ivory, "center");
        });
        if (lk >= 1) orbitDot(cx, cy, R, t, 1.6);
        const m = backOut(seg(t, Q.mon - 0.1, Q.mon + 0.15));
        if (m > 0) { ctx.save(); ctx.translate(cx, cy); ctx.scale(m, m); block("ONGOING", 0, -20, F.cap(56, 900), 1, C.honey, C.ink, 1, "center"); txt("MONITORING", 0, 60, F.cap(50, 900), C.ivory, "center"); ctx.restore(); }
      }
      // line 7: what monitoring means
      [["Transactions fit your profile", Q.fit], ["Records kept up to date", Q.upd]].forEach(([s, at], i) => {
        const k = eo(seg(t, at - 0.2, at + 0.1)); if (k <= 0) return;
        ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 30);
        ctx.fillStyle = "rgba(14,14,12,0.92)"; ctx.fillRect(120, 960 + i * 62 - 44, 840, 56); check(160, 960 + i * 62 - 16, 0.7, C.honey); txt(s, 200, 960 + i * 62, F.cap(36, 800), C.ivory);
        ctx.restore();
      });
      sourceTag("UK Money Laundering Regulations 2017 · reg. 28(11)", t, sc.t0 + 0.4);
      const fl = seg(t, sc.t0, sc.t0 + 0.08); if (fl < 1) { ctx.fillStyle = `rgba(255,255,255,${0.9 * (1 - fl)})`; ctx.fillRect(0, 0, W, H); }
    },
    threshold(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h);
      label("great britain · since 28 feb 2025", 120, 310, C.grey);
      txt("Net deposits, rolling 30 days", 120, 380, F.cap(46, 800), C.ivory);
      // 30-day calendar fills day by day
      const dk = seg(t, Q.net, Q.trig), day = Math.floor(dk * 30);
      for (let i = 0; i < 30; i++) { const x = 120 + (i % 10) * 54, y = 430 + Math.floor(i / 10) * 54; ctx.fillStyle = i < day ? "rgba(255,194,26,0.7)" : "rgba(255,255,255,0.1)"; ctx.fillRect(x, y, 46, 46); }
      label("day " + Math.max(1, day), 120, 620, C.grey, seg(t, Q.net - 0.2, Q.net), "left", 20);
      // vertical gauge with £150 line
      const gx = 760, gy0 = 960, gh = 560, top = gy0 - gh, lineY = gy0 - gh * 0.75;
      ctx.fillStyle = C.sheet3; ctx.fillRect(gx, top, 140, gh);
      const val = 160 * eio(dk); ctx.fillStyle = val >= 150 ? C.red : C.honey; ctx.fillRect(gx, gy0 - gh * 0.75 * (val / 150), 140, gh * 0.75 * (val / 150));
      ctx.save(); ctx.setLineDash([14, 10]); ctx.strokeStyle = C.ivory; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(gx - 40, lineY); ctx.lineTo(gx + 180, lineY); ctx.stroke(); ctx.restore();
      block("£150", gx + 70, lineY - 24, F.cap(40, 900), seg(t, Q.p150 - 0.2, Q.p150), C.ivory, C.ink, seg(t, Q.p150 - 0.2, Q.p150), "center");
      num("£" + Math.round(val), gx + 70, gy0 + 60, 44, C.ivory, "center");
      label("example player", gx + 70, gy0 + 100, C.dim, 1, "center", 18);
      // trigger -> public record check
      stamp("CHECK", 330, 760, t, Q.trig, C.red, -0.07, 60);
      [["bankruptcy", Q.bank], ["debt relief order", Q.bank + 0.25], ["county court judgment", Q.bank + 0.5]].forEach(([s, at], i) => {
        const k = eo(seg(t, at - 0.2, at + 0.1)); if (k <= 0) return;
        ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = C.sheet3; ctx.fillRect(120, 840 + i * 70, 520, 56); txt("public record: " + s, 140, 878 + i * 70, F.mono(500, 20), C.ivory); ctx.restore();
      });
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("UK Gambling Commission · LCCP 3.4.4", t, sc.t0 + 0.1);
    },
    risk(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      // friction meter: re-check everyone
      const f = eo(seg(t, sc.t0 + 0.3, Q.fric));
      label("re-check everyone, every time", 120, 300, C.grey);
      ctx.fillStyle = C.sheet3; ctx.fillRect(120, 330, 840, 40); ctx.fillStyle = C.red; ctx.fillRect(120, 330, 840 * f * (t < Q.risk ? 1 : 1 - 0.7 * eo(seg(t, Q.risk, Q.risk + 0.5))), 40);
      label("friction", 960, 410, C.red, f, "right", 20);
      // risk dial
      const dk = seg(t, Q.risk - 0.3, Q.risk + 0.2);
      if (dk > 0) {
        const cx = 540, cy = 640, r = 170;
        ctx.save(); ctx.globalAlpha = dk; ctx.lineWidth = 34;
        [["#3FBF7F", 0], [C.honey, 1], [C.red, 2]].forEach(([c, i]) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI + i * Math.PI / 3 + 0.02, Math.PI + (i + 1) * Math.PI / 3 - 0.02); ctx.stroke(); });
        const target = t < Q.dev ? 0.18 : 0.8, prev = t < Q.dev ? 0.5 : 0.18;
        const nk = t < Q.dev ? eo(seg(t, Q.same - 0.2, Q.same + 0.4)) : eo(seg(t, Q.dev, Q.dev + 0.4));
        const p = t < Q.same - 0.2 ? 0.5 + 0.05 * Math.sin(t * 4) : lerp(prev, target, nk) + 0.01 * Math.sin(t * 9);
        const a = Math.PI + p * Math.PI; ctx.strokeStyle = C.ivory; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * (r - 30), cy + Math.sin(a) * (r - 30)); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, 16, 0, 7); ctx.fillStyle = C.ivory; ctx.fill();
        txt("CHECKS MATCH THE RISK", cx, cy + 70, F.cap(40, 900), C.honey, "center");
        ctx.restore();
      }
      // two example players
      const cards = [["Same phone, same pattern", "LET THEM PLAY", "#3FBF7F", Q.same], ["New device + new payout account", "CHECK AGAIN", C.red, Q.dev]];
      cards.forEach(([a, b, col, at], i) => {
        const k = backOut(seg(t, at - 0.1, at + 0.15)); if (k <= 0) return;
        const y = 790 + i * 150;
        ctx.save(); ctx.globalAlpha = clamp(k * 2); ctx.translate(120, y);
        ctx.fillStyle = C.sheet2; ctx.fillRect(0, 0, 840, 130); ctx.fillStyle = col; ctx.fillRect(0, 0, 12, 130);
        txt(a, 36, 52, F.cap(34, 800), C.ivory);
        const ok = t > (i ? Q.again : Q.play); if (ok) block(b, 36, 106, F.mono(700, 24), seg(t, i ? Q.again : Q.play, (i ? Q.again : Q.play) + 0.15), col, C.ink, seg(t, i ? Q.again : Q.play, (i ? Q.again : Q.play) + 0.15), "left", 12, 6);
        ctx.restore();
      });
      label("example signals", 120, 1090, C.dim, seg(t, Q.same, Q.same + 0.3), "left", 18);
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("UK Money Laundering Regulations 2017 · reg. 28(12)", t, Q.risk - 0.3);
    },
    verdict(t, sc) {
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      const endk = eo(seg(t, Q.loop - 0.3, Q.loop + 0.2)); // end card takes over on the loop line
      // left: one check at the door (lock) vs right: attacks keep coming (+76% pulsing)
      ctx.save(); ctx.globalAlpha = 1 - endk;
      const k1 = backOut(seg(t, sc.t0 + 0.2, sc.t0 + 0.4));
      if (k1 > 0) {
        ctx.save(); ctx.translate(300, 500); ctx.scale(k1, k1);
        ctx.fillStyle = C.sheet3; ctx.fillRect(-150, -200, 300, 400); ctx.fillStyle = C.sheet2; ctx.fillRect(-110, -160, 220, 360);
        lockIcon(0, 10, 1.4, C.honey, 0.5 + 0.5 * Math.sin(t * 3));
        txt("ONE CHECK", 0, 250, F.cap(40, 900), C.ivory, "center"); ctx.restore();
      }
      const k2 = backOut(seg(t, Q.v76 - 0.1, Q.v76 + 0.15));
      if (k2 > 0) { ctx.save(); ctx.translate(760, 470); const p = 1 + 0.05 * Math.sin(t * 7); ctx.scale(k2 * p, k2 * p); counterBlock("+76%", 0, 0, 110, true, "center"); ctx.restore(); label("attack rate · 2025", 760, 560, C.grey, clamp(k2), "center", 20); }
      for (let i = 0; i < 8; i++) { const ph = (t * 1.3 + rnd(i) * 2) % 1, y = 400 + rnd(i + 4) * 260; ctx.fillStyle = "rgba(255,74,61,0.7)"; ctx.fillRect(lerp(1000, 470, ph), y, 50, 6); }
      if (endk < 0.5) stamp("CAN'T GUARD IT ALONE", 540, 840, t, Q.acct, C.red, -0.05, 40);
      // action: two-step login toggle switching on
      const ak = eo(seg(t, Q.act - 0.2, Q.act + 0.2));
      if (ak > 0) {
        ctx.save(); ctx.globalAlpha *= ak; ctx.translate(0, (1 - ak) * 40);
        ctx.fillStyle = "rgba(14,14,12,0.95)"; ctx.fillRect(120, 920, 840, 170); ctx.strokeStyle = C.honey; ctx.lineWidth = 3; ctx.strokeRect(120, 920, 840, 170);
        txt("Two-step login", 160, 990, F.cap(44, 900), C.ivory); label("where your site offers it", 160, 1040, C.grey, 1, "left", 20);
        const on = eo(seg(t, Q.two, Q.two + 0.3));
        rr(780, 960, 140, 70, 35); ctx.fillStyle = on > 0.5 ? C.honey : "rgba(255,255,255,0.2)"; ctx.fill();
        ctx.beginPath(); ctx.arc(lerp(815, 885, on), 995, 28, 0, 7); ctx.fillStyle = C.ivory; ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      // end card: takeaway + follow line, with the loop still orbiting
      if (endk > 0) {
        ctx.save(); ctx.globalAlpha = endk;
        ctx.fillStyle = C.ledger; ctx.fillRect(BAND.x, BAND.y, BAND.w, BAND.h);
        ctx.strokeStyle = C.honey; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(540, 520, 190, 0, 7); ctx.stroke();
        orbitDot(540, 520, 190, t, 2.2);
        txt("KYC is a", 540, 500, F.cap(58, 900), C.ivory, "center");
        block("LOOP", 540, 580, F.cap(70, 900), 1, C.honey, C.ink, 1, "center");
        txt("not a gate.", 540, 800, F.cap(64, 900), C.ivory, "center");
        label("two-step login · no reused passwords", 540, 860, C.grey, 1, "center", 22);
        rr(170, 930, 740, 100, 50); ctx.fillStyle = C.honey; ctx.fill();
        txt("Follow for one of these every day", 540, 995, F.cap(38, 900), C.ink, "center");
        ctx.restore();
      }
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
    captions(t);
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
