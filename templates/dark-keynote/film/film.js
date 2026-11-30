// Binance Hack — Dark Tech Keynote (vertical 1080x1920). Pure Canvas 2D.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py).
// Layout: top strip (y 90-150) · stage diagrams (y 180-1290) · presenter tile + caption toast (y 1318-1650).
(function () {
  const W = 1080, H = 1920;
  const cv = document.getElementById("c");
  const ctx = cv.getContext("2d");

  // ---------- palette: cool neutral ladder, one accent, a problem red ----------
  const C = {
    stage: "#07080B", s1: "#101217", s2: "#151821", s3: "#1B1F2B", s4: "#232838",
    border: "rgba(255,255,255,0.09)", hi: "rgba(255,255,255,0.07)", line: "rgba(255,255,255,0.16)",
    t1: "#F2F4F8", t2: "#9AA1AF", t3: "#5D6472",
    acc: "#FF7A1A", accGlow: "rgba(255,122,26,0.45)", accDim: "rgba(255,122,26,0.14)",
    red: "#FF4E5B", redGlow: "rgba(255,78,91,0.45)", redDim: "rgba(255,78,91,0.14)",
    ok: "#5FBF8B"
  };
  const F = {
    ui: (w, px) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`,
    num: (px) => `600 ${px}px "Inter Tight", Inter, Arial, sans-serif`,
    mono: (w, px) => `${w} ${px}px "JetBrains Mono", ui-monospace, Menlo, monospace`
  };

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
  const DUR = window.VO_DUR || lines[lines.length - 1].t1 + 1.5;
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

  // scene k covers line k (scene 0 covers lines 0+1)
  const SCN = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };

  // ---------- cue times (shared by picture and sound) ----------
  const Q = {};
  Q.numLock = [0.25, 1.35];
  Q.bars = wt(0, "Gone", 0.5);
  Q.ring = wt(0, "twenty", 0.8);
  Q.laptop = lines[1].t0 - 0.05;
  Q.badge = wt(1, "one", 0.7);
  Q.drain0 = wt(2, "coins", 0.3); Q.drain1 = lines[2].t1 + 0.2;
  Q.chains = wt(2, "ten", 0.75);
  Q.hot = lines[3].t0 + 0.1; Q.drawer = wt(3, "cash", 0.85); Q.users = wt(3, "pays", 0.45);
  Q.hacked = wt(4, "hacked", 0.25); Q.service = wt(4, "internal", 0.6); Q.reqs = wt(4, "sent", 0.8); Q.stamp = wt(4, "nobody", 0.92);
  Q.eip = wt(5, "EIP", 0.2); Q.code = Q.eip + 0.9; Q.sigs = wt(5, "fifty", 0.45); Q.snap = wt(5, "approvals", 0.55) + 0.25; Q.sweep = wt(5, "sweeper", 0.75); Q.out = wt(5, "emptied", 0.85);
  Q.req = lines[6].t0 + 0.15; Q.gate = wt(6, "real", 0.25); Q.valid = wt(6, "signatures", 0.4); Q.notEth = wt(6, "not", 0.6); Q.weak = wt(6, "signing", 0.9);
  Q.name = wt(7, "TraderTraitor", 0.25); Q.dprk = wt(7, "North", 0.45); Q.bybit = wt(7, "one-point", 0.8); Q.tl = wt(7, "also", 0.6);
  Q.frozen = wt(8, "froze", 0.25); Q.half = wt(8, "half", 0.45); Q.loose = wt(8, "Nobody", 0.75);
  Q.cover = wt(9, "covered", 0.2); Q.n98 = wt(9, "ninety", 0.7);
  Q.obey = wt(10, "exactly", 0.3); Q.broke = wt(10, "broke", 0.6); Q.door = lines[10].t1 + 0.5;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k) ev(sceneStart(k), "whoosh"); });
  ev(Q.numLock[0], "grains", { dur: Q.numLock[1] - Q.numLock[0] }); ev(Q.numLock[1], "hit");
  ev(Q.bars, "tick"); ev(Q.bars + 0.25, "tick"); ev(Q.laptop, "pop"); ev(Q.badge, "alert");
  ev(Q.drain0, "alarm", { dur: Q.drain1 - Q.drain0 });
  for (let i = 0; i < 10; i++) ev(Q.chains + i * 0.09, "tick");
  ev(Q.hot, "pop"); ev(Q.users, "tick"); ev(Q.drawer, "drawer");
  ev(Q.hacked, "alert"); ev(Q.service, "pop"); for (let i = 0; i < 3; i++) ev(Q.reqs + i * 0.14, "tick"); for (let i = 0; i < 3; i++) ev(Q.stamp + i * 0.16, "stamp");
  ev(Q.eip, "pop"); ev(Q.code, "snap"); ev(Q.sigs, "grains", { dur: Q.snap - Q.sigs }); ev(Q.snap, "snap"); ev(Q.sweep, "alert"); ev(Q.out, "drain");
  ev(lines[6].t0 - 0.3, "freeze", { dur: 0.7 }); ev(Q.gate, "tick"); ev(Q.valid, "chime"); ev(Q.notEth, "tick"); ev(Q.weak, "hit");
  ev(Q.name, "grains", { dur: 0.6 }); ev(Q.dprk, "tick"); ev(Q.tl, "tick"); ev(Q.bybit, "tick");
  for (let i = 0; i < 6; i++) ev(Q.frozen + i * 0.1, "lock"); ev(Q.loose, "tick");
  ev(Q.cover, "rise", { dur: Q.n98 - Q.cover }); ev(Q.n98, "grains", { dur: 0.7 }); ev(Q.n98 + 0.7, "hit");
  ev(Q.obey, "tick"); ev(Q.broke, "alert"); ev(Q.door, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  // ---------- presenter cutout ----------
  let presenter = null;
  const img = new Image();
  img.onload = () => {
    const oc = document.createElement("canvas");
    oc.width = img.width; oc.height = img.height;
    const o = oc.getContext("2d");
    o.drawImage(img, 0, 0);
    const d = o.getImageData(0, 0, oc.width, oc.height), p = d.data, w = oc.width, h = oc.height;
    const seen = new Uint8Array(w * h), stack = [];
    const isBg = (i) => p[i * 4] > 226 && p[i * 4 + 1] > 226 && p[i * 4 + 2] > 226;
    for (let x = 0; x < w; x++) stack.push(x);
    for (let y = 0; y < h; y++) { stack.push(y * w); stack.push(y * w + w - 1); }
    while (stack.length) {
      const i = stack.pop();
      if (seen[i] || !isBg(i)) continue;
      seen[i] = 1;
      const x = i % w, y = (i / w) | 0;
      if (x > 0) stack.push(i - 1); if (x < w - 1) stack.push(i + 1);
      if (y > 0) stack.push(i - w); if (y < h - 1) stack.push(i + w);
    }
    for (let i = 0; i < w * h; i++) if (seen[i]) p[i * 4 + 3] = 0;
    o.putImageData(d, 0, 0);
    presenter = oc;
  };
  img.src = window.PRESENTER_SRC;

  // ---------- drawing kit ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function bg() {
    ctx.fillStyle = C.stage; ctx.fillRect(0, 0, W, H);
    let g = ctx.createRadialGradient(540, 520, 0, 540, 520, 1150);
    g.addColorStop(0, "rgba(120,140,200,0.13)"); g.addColorStop(1, "rgba(120,140,200,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    g = ctx.createRadialGradient(880, 1250, 0, 880, 1250, 700);
    g.addColorStop(0, "rgba(90,120,255,0.06)"); g.addColorStop(1, "rgba(90,120,255,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let x = 0, k = 0; x <= W; x += 48, k++) { ctx.fillStyle = k % 4 ? "rgba(255,255,255,0.026)" : "rgba(255,255,255,0.05)"; ctx.fillRect(x, 0, 1, H); }
    for (let y = 0, k = 0; y <= H; y += 48, k++) { ctx.fillStyle = k % 4 ? "rgba(255,255,255,0.026)" : "rgba(255,255,255,0.05)"; ctx.fillRect(0, y, W, 1); }
  }
  function vignette() {
    const g = ctx.createRadialGradient(540, 860, 420, 540, 960, 1300);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function panel(x, y, w, h, r = 28, lvl = 1, a = 1, stroke = null) {
    ctx.save(); ctx.globalAlpha *= a;
    ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    rr(x, y, w, h, r); ctx.fillStyle = [C.s1, C.s2, C.s3, C.s4][lvl - 1]; ctx.fill();
    ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.lineWidth = stroke ? 3 : 2; ctx.strokeStyle = stroke || C.border;
    if (stroke) { ctx.shadowColor = stroke === C.acc ? C.accGlow : C.redGlow; ctx.shadowBlur = 26; }
    ctx.stroke(); ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.moveTo(x + r, y + 1.5); ctx.lineTo(x + w - r, y + 1.5); ctx.strokeStyle = C.hi; ctx.lineWidth = 2; ctx.stroke();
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
    ctx.save(); ctx.globalAlpha *= a; ctx.font = font; ctx.textAlign = align;
    ctx.shadowColor = glow; ctx.shadowBlur = 60; ctx.fillStyle = color; ctx.fillText(s, x, y);
    ctx.shadowBlur = 0; ctx.fillText(s, x, y); ctx.restore();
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

  // ---------- presenter tile (~19% of screen height) with lip-sync ----------
  const PT = { x: 48, y: 1318, w: 300, h: 330 };
  const CROP = { x: 130, y: 110, w: 600 }; // source crop (842x1264 coords): head + shoulders
  function mouthAt(t) {
    const M = window.MOUTH;
    if (!M) { for (const l of lines) for (const w of l.words) if (t >= w.t0 && t <= w.t1) return 0.35 + 0.45 * Math.abs(Math.sin((t - w.t0) * 19)); return 0; }
    const f = t * (window.MOUTH_FPS || 30), i = Math.floor(f), k = f - i;
    const a = M[Math.min(M.length - 1, Math.max(0, i))] || 0, b = M[Math.min(M.length - 1, i + 1)] || 0;
    return a + (b - a) * k;
  }
  function drawMouth(o) {
    o = clamp((o - 0.12) / 0.88);
    const Lx = 366 + o * 4, Ly = 467, Rx = 476 - o * 4, Ry = 459, topC = 461 - o * 3, apex = 479 + o * 17, botC = 2 * apex - (Ly + Ry) / 2;
    const shape = () => { ctx.beginPath(); ctx.moveTo(Lx, Ly); ctx.quadraticCurveTo(421, topC, Rx, Ry); ctx.quadraticCurveTo(423, botC, Lx, Ly); ctx.closePath(); };
    ctx.save(); ctx.filter = "blur(1.5px)"; ctx.beginPath(); ctx.ellipse(421, 471, 61, 16, -0.07, 0, Math.PI * 2); ctx.fillStyle = "#E0A880"; ctx.fill(); ctx.restore();
    shape(); ctx.fillStyle = "#3A1517"; ctx.fill();
    ctx.save(); shape(); ctx.clip();
    ctx.fillStyle = "#F3EFEA"; ctx.beginPath(); ctx.moveTo(Lx, Ly); ctx.quadraticCurveTo(421, topC, Rx, Ry); ctx.lineTo(Rx, Ry + 9); ctx.quadraticCurveTo(421, topC + 10, Lx, Ly + 9); ctx.closePath(); ctx.fill();
    if (o > 0.35) { ctx.fillStyle = "#B8545A"; ctx.beginPath(); ctx.ellipse(423, apex + 2, 30, 9 + o * 4, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#1B1110";
    ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(Lx - 4, Ly + 1); ctx.quadraticCurveTo(421, topC - 1, Rx + 4, Ry - 1); ctx.stroke();
    ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(Rx, Ry); ctx.quadraticCurveTo(423, botC, Lx, Ly); ctx.stroke();
    ctx.strokeStyle = "rgba(150,80,60,0.35)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(402, apex + 9); ctx.quadraticCurveTo(422, apex + 13, 442, apex + 8); ctx.stroke();
  }
  function drawPresenter(t) {
    if (!presenter) return;
    const open = mouthAt(t);
    const e = backOut(seg(t, 0.1, 0.5));
    const { x, w, h } = PT, y = PT.y + (1 - e) * 60;
    ctx.save(); ctx.globalAlpha = clamp(e * 1.3);
    // tile
    ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    rr(x, y, w, h, 30); ctx.fillStyle = C.s2; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rr(x, y, w, h, 30); ctx.clip();
    const g = ctx.createRadialGradient(x + w / 2, y + h * 0.42, 10, x + w / 2, y + h * 0.5, w * 0.75);
    g.addColorStop(0, "rgba(255,122,26,0.20)"); g.addColorStop(0.55, "rgba(90,120,255,0.08)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    const s = w / CROP.w, bob = Math.sin(t * 1.7) * 3 - open * 4;
    ctx.translate(x - CROP.x * s, y - CROP.y * s + 8 + bob);
    ctx.translate(421 * s, 700 * s); ctx.rotate((Math.sin(t * 1.3) * 0.5 + open * 0.6) * Math.PI / 180); ctx.translate(-421 * s, -700 * s);
    ctx.scale(s, s);
    ctx.drawImage(presenter, 0, 0, 842, 1264);
    if (open > 0.12) drawMouth(open);
    ctx.restore();
    rr(x, y, w, h, 30); ctx.lineWidth = 2; ctx.strokeStyle = open > 0.15 ? `rgba(255,122,26,${0.25 + open * 0.35})` : C.border; ctx.stroke();
    ctx.restore();
  }

  // ---------- captions: toast beside the presenter, kit-style word reveal ----------
  const CAP = { x: 376, y: 1330, w: 564 };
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
    let px = 50; ctx.font = F.ui(600, px);
    const maxW = CAP.w - 104, space = () => ctx.measureText(" ").width;
    // wrap into up to 2 lines, shrink font if a single word is too long
    let rows;
    for (;;) {
      rows = [[]]; let cw = 0;
      for (const w of ch) { const ww = ctx.measureText(w.w).width; if (cw > 0 && cw + space() + ww > maxW) { rows.push([]); cw = 0; } rows[rows.length - 1].push(w); cw += (cw ? space() : 0) + ww; }
      const widest = Math.max(...rows.map((r) => r.reduce((s, w, i) => s + ctx.measureText(w.w).width + (i ? space() : 0), 0)));
      if ((rows.length <= 2 && widest <= maxW) || px <= 34) break;
      px -= 2; ctx.font = F.ui(600, px);
    }
    const lh = px * 1.22, ph = 44 + rows.length * lh, x = CAP.x, y = CAP.y + (1 - backOut(enter)) * 12;
    ctx.globalAlpha = a;
    ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
    rr(x, y, CAP.w, ph, 30); ctx.fillStyle = "rgba(20,23,31,0.92)"; ctx.fill();
    ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.lineWidth = 2; ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.stroke();
    // little tail pointing at the presenter
    ctx.beginPath(); ctx.moveTo(x + 2, y + 34); ctx.lineTo(x - 16, y + 46); ctx.lineTo(x + 2, y + 58); ctx.closePath(); ctx.fillStyle = "rgba(20,23,31,0.92)"; ctx.fill();
    const speaking = ch.some((w) => t >= w.t0 && t <= w.t1);
    dot(x + 38, y + 22 + lh / 2, 9 + (speaking ? Math.sin(t * 18) * 2 : 0), C.acc, speaking ? C.accGlow : null);
    ctx.textBaseline = "middle";
    rows.forEach((row, ri) => {
      let cx = x + 66;
      row.forEach((w) => {
        const on = t >= w.t0;
        ctx.fillStyle = on ? (w.key ? C.acc : C.t1) : C.t3;
        const p = on ? 1 - backOut(seg(t, w.t0, w.t0 + 0.18)) : 0;
        ctx.fillText(w.w, cx, y + 22 + lh * (ri + 0.5) + 2 + p * 6);
        cx += ctx.measureText(w.w).width + space();
      });
    });
    ctx.restore();
  }

  // ---------- top strip ----------
  const TITLES = ["The heist", "", "The drain", "Hot wallets", "The way in", "The trick", "The weak spot", "Who did it", "The freeze", "The refill", "The lesson"];
  function strip(t, k) {
    label("Binance hack · explained", 72, 112, C.t3);
    label(TITLES[k] || "", W - 72, 112, C.t2, 1, "right");
    ctx.fillStyle = "rgba(255,255,255,0.06)"; ctx.fillRect(72, 136, W - 144, 2);
    ctx.fillStyle = C.t2; ctx.fillRect(72, 136, (W - 144) * clamp(t / DUR), 2);
  }

  // ---------- scenes ----------
  const CHAINS = ["ETH", "BTC", "BNB", "SOL", "TRX", "ARB", "BASE", "OP", "POL", "AVAX"];
  const scenes = {
    // 0: $6.3B · biggest ever (vs Bybit) · 20 min — then dive into one laptop
    0(t) {
      const col = seg(t, Q.laptop - 0.15, Q.laptop + 0.35), ec = expOut(col);
      ctx.save(); ctx.globalAlpha = 1 - ec; ctx.translate(540, 0); ctx.scale(lerp(1, 0.6, ec), lerp(1, 0.6, ec)); ctx.translate(-540, 0);
      const k = seg(t, Q.numLock[0], Q.numLock[1]);
      glowText(scramble("$6.3B", k, 3), 540, 470, F.num(270), C.acc, C.accGlow, backOut(seg(t, 0.1, 0.4)));
      label("stolen from binance", 540, 548, C.t2, seg(t, 0.9, 1.3), "center");
      // comparison bars: biggest crypto theft on record
      const b = seg(t, Q.bars, Q.bars + 0.9);
      if (b > 0) {
        label("biggest crypto thefts", 112, 700, C.t3, b);
        const bw = W - 224;
        txt("Binance · 2026", 112, 770, F.ui(600, 34), C.t1, "left", b);
        rr(112, 790, bw * inOut(b), 40, 10); ctx.fillStyle = C.acc; ctx.fill();
        txt("$6.3B", 112 + bw * inOut(b) - 16, 820, F.mono(500, 26), "#1a0c02", "right", b > 0.6 ? 1 : 0);
        const b2 = seg(t, Q.bars + 0.35, Q.bars + 1.1);
        txt("Bybit · 2025", 112, 900, F.ui(600, 34), C.t2, "left", b2);
        rr(112, 920, bw * (1.5 / 6.3) * inOut(b2), 40, 10); ctx.fillStyle = C.t3; ctx.fill();
        txt("$1.5B", 112 + bw * (1.5 / 6.3) * inOut(b2) + 16, 950, F.mono(500, 26), C.t2, "left", b2);
      }
      // 20-minute ring
      const r = seg(t, Q.ring, Q.ring + 1.2);
      if (r > 0) {
        const cx = 540, cy = 1130, R = 82;
        ctx.save(); ctx.globalAlpha = clamp(r * 3);
        ctx.lineWidth = 12; ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
        ctx.strokeStyle = C.red; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * inOut(r)); ctx.stroke();
        txt("20", cx, cy + 14, F.num(64), C.t1, "center"); label("minutes", cx, cy + 50, C.t3, 1, "center");
        ctx.restore();
      }
      ctx.restore();
      // line 1: one laptop, the first door
      if (col > 0) {
        const p = pop(t, Q.laptop, 0.35);
        ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(540, 720); ctx.scale(p, p);
        panel(-260, -230, 520, 420, 36, 2);
        icon("laptop", 0, -40, 1.6, C.t1);
        icon("key", 0, -52, 0.9, C.acc, seg(t, Q.badge, Q.badge + 0.3));
        txt("one engineer's laptop", 0, 140, F.ui(600, 34), C.t2, "center");
        const bp = pop(t, Q.badge, 0.3);
        if (bp > 0) { ctx.save(); ctx.translate(170, -230); ctx.scale(bp, bp); chip("COMPROMISED", 0, 0, "#fff", C.red, 0.6 + 0.4 * Math.abs(Math.sin(t * 5)), "center", 22); ctx.restore(); }
        ctx.restore();
      }
    },
    // 2: the drain — hot wallet hub, 10 chain lanes, coins streaming to attacker, T+ clock
    2(t, S) {
      expand(seg(t, S.t0, S.t0 + 0.35), [280, 490, 520, 420], () => {
        const k = seg(t, Q.drain0, Q.drain1);
        chip("OCT 29 · 4:00 PM NEW YORK", 72, 210, C.t2, C.s3, pop(t, S.t0 + 0.2), "left", 22);
        const mins = lerp(0, 20, inOut(k));
        txt("T+ " + String(Math.floor(mins)).padStart(2, "0") + ":" + String(Math.floor((mins % 1) * 60)).padStart(2, "0"), W - 72, 226, F.mono(500, 46), C.red, "right", clamp(k * 20));
        // hub
        const hx = 540, hy = 430, R = 120, bal = 1 - inOut(k) * 0.9;
        ctx.save();
        ctx.beginPath(); ctx.arc(hx, hy, R, 0, 7); ctx.fillStyle = C.s3; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.border; ctx.stroke();
        ctx.lineWidth = 14; ctx.strokeStyle = "rgba(255,255,255,0.07)"; ctx.beginPath(); ctx.arc(hx, hy, R + 22, 0, 7); ctx.stroke();
        ctx.strokeStyle = bal > 0.4 ? C.t2 : C.red; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(hx, hy, R + 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * bal); ctx.stroke();
        ctx.restore();
        icon("wallet", hx, hy - 22, 0.8, C.t1);
        txt("HOT WALLETS", hx, hy + 50, F.mono(500, 22), C.t2, "center", 1, 2);
        txt(Math.round(bal * 100) + "%", hx + R + 60, hy - R + 6, F.mono(500, 28), bal > 0.4 ? C.t2 : C.red, "left");
        // chain lanes
        const shown = Math.min(10, Math.floor(seg(t, Q.chains - 0.05, Q.chains + 0.95) * 10 + 0.001) + (k > 0.05 ? 2 : 0));
        const lanes = CHAINS.map((c, i) => ({ c, x: 112 + (i % 5) * 214, y: i < 5 ? 760 : 850 }));
        const ax = 540, ay = 1150;
        lanes.forEach((ln, i) => {
          if (i >= shown) return;
          const cx = ln.x + 76;
          ctx.strokeStyle = "rgba(255,255,255,0.10)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx, hy + R); ctx.quadraticCurveTo(cx, (hy + R + ln.y) / 2, cx, ln.y - 24); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(cx, ln.y + 24); ctx.quadraticCurveTo(cx, ay - 60, ax, ay - 56); ctx.stroke();
          chip(ln.c, cx, ln.y, C.t1, C.s4, 1, "center", 24);
        });
        // coin particles (accumulating)
        const nP = Math.floor(Math.pow(k, 0.7) * 260);
        for (let j = 0; j < nP; j++) {
          const ln = lanes[j % Math.max(1, shown)] || lanes[0];
          const born = Q.drain0 + (j / 260) * (Q.drain1 - Q.drain0) * 0.9;
          const life = 1.1, p = (t - born) / life;
          if (p < 0 || p > 1) continue;
          const cx = ln.x + 76;
          let px, py;
          if (p < 0.5) { const q = p / 0.5; px = lerp(lerp(hx, cx, q), lerp(cx, cx, q), q); py = lerp(lerp(hy + R, (hy + R + ln.y) / 2, q), lerp((hy + R + ln.y) / 2, ln.y, q), q); }
          else { const q = (p - 0.5) / 0.5; px = lerp(lerp(cx, cx, q), lerp(cx, ax, q), q); py = lerp(lerp(ln.y, ay - 60, q), lerp(ay - 60, ay - 56, q), q); }
          dot(px, py, 5, C.red);
        }
        // attacker node
        const ap = pop(t, Q.drain0 + 0.3);
        if (ap > 0) {
          ctx.save(); ctx.globalAlpha = clamp(ap); ctx.translate(ax, ay); ctx.scale(ap, ap);
          rr(-190, -52, 380, 104, 52); ctx.fillStyle = C.redDim; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.red; ctx.shadowColor = C.redGlow; ctx.shadowBlur = 24; ctx.stroke(); ctx.shadowBlur = 0;
          txt("ATTACKER WALLETS", 0, 10, F.mono(500, 26), C.red, "center", 1, 2);
          ctx.restore();
        }
        label(shown >= 10 ? "≈ 10 blockchains at once" : "", 540, 960, C.t2, seg(t, Q.chains + 0.9, Q.chains + 1.2), "center");
      });
    },
    // 3: where an exchange keeps money — vault vs hot wallet vs users, bank analogy
    3(t, S) {
      expand(seg(t, S.t0, S.t0 + 0.35), [350, 378, 380, 104], () => {
        node(72, 210, 430, 230, "vault", "Cold storage", "offline · most funds", pop(t, Q.hot), { lvl: 1, titleColor: C.t2, iconColor: C.t2, titlePx: 36 });
        node(578, 210, 430, 230, "wallet", "Hot wallet", "always online", pop(t, Q.hot + 0.35), { lvl: 3, stroke: C.acc, titlePx: 38 });
        arrow(502, 325, 572, 325, seg(t, Q.hot + 0.6, Q.hot + 1.0), C.t3, 4);
        // withdrawals to users
        const u = seg(t, Q.users, Q.users + 0.8);
        for (let i = 0; i < 3; i++) {
          const ux = 640 + i * 150, uy = 640;
          arrow(793, 445, ux, uy - 60, clamp(u * 1.5 - i * 0.2), C.acc, 3, true);
          icon("user", ux, uy, 0.9, C.t2, clamp(u * 1.5 - i * 0.2));
        }
        label("pays your withdrawals", 793, 740, C.t2, u, "center");
        // analogy
        const d = seg(t, Q.drawer - 0.6, Q.drawer);
        if (d > 0) {
          panel(72, 830, W - 144, 330, 30, 1, clamp(d * 1.5));
          label("think of a bank", 112, 896, C.t3, d);
          icon("vault", 230, 1040, 0.9, C.t3, d); txt("vault", 230, 1135, F.mono(400, 24), C.t3, "center", d);
          const op = inOut(seg(t, Q.drawer, Q.drawer + 0.5));
          ctx.save(); ctx.globalAlpha = d; ctx.translate(lerp(0, 40, op), 0); icon("drawer", 740, 1040, 1.3, C.acc); ctx.restore();
          txt("teller's cash drawer", 760, 1135, F.mono(500, 24), C.acc, "center", d);
          txt("+", 480, 1060, F.ui(400, 60), C.t3, "center", d);
        }
      });
    },
    // 4: the way in — laptop → stolen access → internal service → withdrawals nobody approved
    4(t, S) {
      expand(seg(t, S.t0, S.t0 + 0.35), [72, 830, W - 144, 330], () => {
        const L = lines[4];
        node(190, 200, 700, 170, "laptop", "Engineer's laptop", "DevOps · runs the servers", pop(t, L.t0 + 0.1), { stroke: t > Q.hacked ? C.red : null });
        const hb = pop(t, Q.hacked, 0.3);
        if (hb > 0) { ctx.save(); ctx.translate(820, 200); ctx.scale(hb, hb); chip("HACKED", 0, 0, "#fff", C.red, 1, "center", 22); ctx.restore(); }
        // stolen access travels down
        const a1 = seg(t, Q.hacked + 0.3, Q.service);
        arrow(540, 380, 540, 500, a1, C.red, 4, true, [10, 10]);
        if (a1 > 0 && a1 < 1) icon("key", 540, lerp(390, 490, a1), 0.6, C.red);
        label("stolen access", 580, 450, C.red, a1);
        node(190, 510, 700, 170, "box", "Internal service", "a sealed-off program", pop(t, Q.service), {});
        // withdrawal requests
        for (let i = 0; i < 3; i++) {
          const at = Q.reqs + i * 0.14, p = pop(t, at);
          const x = 92 + i * 312, y = 800;
          arrow(540, 690, x + 140, y - 10, seg(t, at - 0.2, at), C.line, 3);
          if (p <= 0) continue;
          ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(x + 140, y + 100); ctx.scale(lerp(0.8, 1, p), lerp(0.8, 1, p)); ctx.translate(-(x + 140), -(y + 100));
          panel(x, y, 280, 200, 24, 1);
          txt("withdraw()", x + 26, y + 64, F.mono(500, 30), C.t1);
          txt("approved by: —", x + 26, y + 112, F.mono(400, 22), C.t3);
          const st = seg(t, Q.stamp + i * 0.16, Q.stamp + i * 0.16 + 0.12);
          if (st > 0) { ctx.save(); ctx.translate(x + 140, y + 158); ctx.rotate(-0.07); ctx.scale(lerp(1.7, 1, st), lerp(1.7, 1, st)); ctx.globalAlpha *= st; rr(-118, -26, 236, 50, 8); ctx.strokeStyle = C.red; ctx.lineWidth = 3; ctx.stroke(); txt("NOT APPROVED", 0, 9, F.mono(500, 23), C.red, "center", 1, 2); ctx.restore(); }
          ctx.restore();
        }
        label("sent straight to the hot wallets", 540, 1080, C.t2, seg(t, Q.stamp + 0.4, Q.stamp + 0.8), "center");
      });
    },
    // 5: EIP-7702 — wallet borrows code; 50 pre-signed approvals; wallet becomes a sweeper
    5(t, S) {
      expand(seg(t, S.t0, S.t0 + 0.35), [92, 800, 280, 200], () => {
        const e = pop(t, Q.eip);
        chip("EIP-7702 · ETHEREUM FEATURE", 540, 214, "#111", C.t1, clamp(e), "center", 22);
        // explainer: wallet + borrowed code
        const sweep = seg(t, Q.sweep, Q.sweep + 0.3);
        const wx = 300, wy = 400;
        panel(wx - 190, wy - 120, 380, 240, 30, 3, clamp(e), sweep > 0.5 ? C.red : null);
        icon("wallet", wx, wy - 20, 1.1, sweep > 0.5 ? C.red : C.t1, clamp(e));
        txt(sweep > 0.5 ? "SWEEPER" : "Normal wallet", wx, wy + 90, F.ui(700, 36), sweep > 0.5 ? C.red : C.t1, "center", clamp(e));
        const c = seg(t, Q.code, Q.code + 0.5);
        if (c > 0) {
          const cx = lerp(820, 470, backOut(c)), cy = lerp(420, wy - 90, backOut(c));
          ctx.save(); rr(cx - 78, cy - 50, 156, 100, 20); ctx.fillStyle = C.s4; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.acc; ctx.stroke(); ctx.restore();
          icon("code", cx, cy, 0.8, C.acc);
          label("+ borrowed code", 820, 560, C.t2, seg(t, Q.code - 0.2, Q.code + 0.3), "center");
          txt("runs a program", 820, 600, F.mono(400, 22), C.t3, "center", seg(t, Q.code, Q.code + 0.4));
        }
        // 50 signed approvals
        const ap = seg(t, Q.sigs, Q.snap);
        for (let i = 0; i < 50; i++) {
          if (ap * 50 <= i) continue;
          const gx = 112 + (i % 10) * 88, gy = 700 + Math.floor(i / 10) * 74;
          const sx = rnd(i) * 860 + 110, sy = rnd(i + 50) * 360 + 680;
          const s = backOut(seg(t, Q.snap, Q.snap + 0.3));
          let x = lerp(sx, gx, s), y = lerp(sy, gy, s);
          const q = inOut(seg(t, Q.sweep + 0.2 + i * 0.01, Q.sweep + 0.8 + i * 0.01));
          if (q >= 1) continue;
          x = lerp(x, wx - 30, q); y = lerp(y, wy, q);
          rr(x, y, 76, 60, 10); ctx.fillStyle = C.s3; ctx.fill(); ctx.strokeStyle = C.border; ctx.lineWidth = 2; ctx.stroke();
          icon("pen", x + 38, y + 30, 0.32, C.t2);
        }
        label("50 approvals · signed in advance", 540, 1100, C.t2, seg(t, Q.snap + 0.2, Q.snap + 0.5) * (1 - seg(t, Q.sweep, Q.sweep + 0.3)), "center");
        // drain out to attackers
        const o = seg(t, Q.out, Q.out + 1.2);
        if (o > 0) {
          for (let i = 0; i < 3; i++) {
            const ex = 260 + i * 280, ey = 1080;
            ctx.save(); ctx.strokeStyle = "rgba(255,78,91,0.7)"; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -t * 60;
            ctx.beginPath(); ctx.moveTo(wx, wy + 120); ctx.quadraticCurveTo(lerp(wx, ex, 0.3), 900, lerp(wx, ex, clamp(o * 1.3 - i * 0.12)), lerp(wy + 120, ey, clamp(o * 1.3 - i * 0.12))); ctx.stroke(); ctx.restore();
            if (o * 1.3 - i * 0.12 > 0.95) chip("attacker", ex, ey + 40, C.red, C.redDim, 1, "center", 22);
          }
        }
      });
    },
    // 6: the weak spot — Ethereum checked the signature, it was valid; the signer was the problem
    6(t, S) {
      expand(seg(t, S.t0, S.t0 + 0.3), [110, 280, 380, 240], () => {
        // request card
        const r = pop(t, Q.req);
        node(140, 200, 800, 170, "pen", "An approval", "signed with BINANCE's key", r, { stroke: t > Q.weak ? C.acc : null });
        arrow(540, 380, 540, 470, seg(t, Q.gate - 0.3, Q.gate), C.line, 4);
        // Ethereum gate
        const g = pop(t, Q.gate);
        node(140, 480, 800, 170, "shield", "Ethereum checks it", "is the signature valid?", g, { lvl: 2, iconColor: C.t2 });
        const v = pop(t, Q.valid, 0.3);
        if (v > 0) { ctx.save(); ctx.translate(860, 565); ctx.scale(v, v); dot(0, 0, 36, C.ok); icon("check", 0, 2, 0.9, "#0b1a12"); ctx.restore(); }
        arrow(540, 660, 540, 750, seg(t, Q.valid + 0.2, Q.valid + 0.5), C.line, 4);
        node(140, 760, 800, 150, "check", "Executed", "money moves", pop(t, Q.valid + 0.4), { lvl: 1, iconColor: C.ok, titlePx: 36 });
        // verdict
        const n1 = seg(t, Q.notEth, Q.notEth + 0.4);
        label("ethereum: worked as designed", 540, 975, C.t3, n1, "center");
        const wk = pop(t, Q.weak, 0.35);
        if (wk > 0) {
          ctx.save(); ctx.globalAlpha = clamp(wk); ctx.translate(540, 1110); ctx.scale(wk, wk);
          rr(-420, -70, 840, 140, 30); ctx.fillStyle = C.accDim; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.acc; ctx.shadowColor = C.accGlow; ctx.shadowBlur = 30; ctx.stroke(); ctx.shadowBlur = 0;
          label("the weak spot", 0, -18, C.acc, 1, "center");
          txt("Binance's own signing system", 0, 34, F.ui(700, 42), C.t1, "center");
          ctx.restore();
        }
      });
    },
    // 7: who did it — dossier + same group's track record
    7(t, S) {
      expand(seg(t, S.t0, S.t0 + 0.3), [120, 1040, 840, 140], () => {
        panel(72, 190, W - 144, 560, 32, 2);
        label("attribution", 112, 256, C.t3);
        const nm = seg(t, Q.name, Q.name + 0.6);
        txt("TraderTraitor".slice(0, Math.ceil(nm * 13)), 112, 360, F.ui(700, 84), C.t1);
        const rows = [["group", "North Korea, state-linked", Q.dprk], ["traced by", "TRM Labs · Chainalysis", Q.dprk + 0.6], ["confirmed", "FBI", Q.tl]];
        rows.forEach(([k, v, at], i) => {
          const p = pop(t, at - 0.15);
          ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate((1 - p) * -30, 0);
          ctx.fillStyle = C.border; ctx.fillRect(112, 420 + i * 108, W - 224, 2);
          txt(k, 112, 482 + i * 108, F.mono(400, 26), C.t3);
          txt(v, W - 112, 484 + i * 108, F.ui(600, 36), C.t1, "right");
          ctx.restore();
        });
        // track record timeline (bars to scale)
        const tl = seg(t, Q.tl, Q.tl + 0.6);
        if (tl > 0) {
          label("same group, two heists", 112, 830, C.t3, tl);
          ctx.fillStyle = `rgba(255,255,255,${0.15 * tl})`; ctx.fillRect(112, 1060, (W - 224) * inOut(tl), 3);
          const items = [["2025", "Bybit", 1.5, Q.bybit - 0.2, C.t2], ["2026", "Binance", 6.3, Q.bybit + 0.4, C.acc]];
          items.forEach(([yr, nmx, v, at, col], i) => {
            const p = seg(t, at, at + 0.7), x = 200 + i * 440, hgt = 170 * (v / 6.3) * inOut(p);
            if (p <= 0) return;
            rr(x - 60, 1060 - hgt, 120, hgt, 10); ctx.fillStyle = col; ctx.fill();
            txt("$" + v + "B", x, 1040 - hgt, F.mono(500, 30), col, "center", p);
            txt(nmx, x, 1110, F.ui(600, 34), C.t1, "center", p);
            txt(yr, x, 1150, F.mono(400, 24), C.t3, "center", p);
          });
        }
      });
    },
    // 8: the freeze — donut: ~half frozen (stablecoins), ~half can't be frozen (BTC, ETH)
    8(t, S) {
      expand(seg(t, S.t0, S.t0 + 0.3), [72, 190, W - 144, 560], () => {
        const cx = 540, cy = 560, R = 250;
        const f = inOut(seg(t, Q.frozen, Q.half + 0.3)), l = inOut(seg(t, Q.loose - 0.4, Q.loose + 0.3));
        ctx.save(); ctx.lineWidth = 90;
        ctx.strokeStyle = "rgba(255,255,255,0.05)"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
        ctx.strokeStyle = C.acc; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * f); ctx.stroke();
        ctx.strokeStyle = C.t3; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI / 2, Math.PI / 2 + Math.PI * l); ctx.stroke();
        ctx.restore();
        if (f > 0.2) { txt("≈ ½", cx, cy + 10, F.num(120), C.acc, "center", seg(t, Q.half - 0.2, Q.half + 0.2)); label("frozen", cx, cy + 70, C.t2, seg(t, Q.half, Q.half + 0.3), "center"); }
        // frozen side
        const fp = seg(t, Q.frozen, Q.frozen + 0.5);
        icon("lock", cx + R + 10, cy - 150, 1.1, C.acc, fp);
        panel(560, 900, 448, 260, 28, 2, fp, C.acc);
        label("frozen", 596, 958, C.acc, fp);
        txt("Stablecoins", 596, 1020, F.ui(700, 40), C.t1, "left", fp);
        txt("USDT · USDC", 596, 1066, F.mono(400, 24), C.t2, "left", fp);
        txt("by Tether & Circle", 596, 1112, F.mono(400, 24), C.t3, "left", fp);
        // loose side
        const lp = seg(t, Q.loose - 0.4, Q.loose + 0.2);
        icon("unlock", cx - R - 10, cy + 150, 1.1, C.t2, lp);
        panel(72, 900, 448, 260, 28, 1, lp);
        label("can't be frozen", 108, 958, C.t2, lp);
        txt("Bitcoin · Ether", 108, 1020, F.ui(700, 40), C.t1, "left", lp);
        txt("no company controls them", 108, 1066, F.mono(400, 22), C.t3, "left", lp);
      });
    },
    // 9: the refill — 98%
    9(t, S) {
      expand(seg(t, S.t0, S.t0 + 0.3), [560, 900, 448, 260], () => {
        const c = pop(t, Q.cover);
        node(140, 210, 800, 170, "shield", "Binance paid it back", "from its own funds", c, { lvl: 2 });
        const k = seg(t, Q.n98, Q.n98 + 0.7);
        glowText(scramble("98%", k, 11), 540, 720, F.num(280), C.acc, C.accGlow, seg(t, Q.n98 - 0.3, Q.n98));
        const bw = W - 224, f = inOut(seg(t, Q.cover + 0.3, Q.n98 + 0.6)) * 0.98;
        rr(112, 800, bw, 30, 15); ctx.fillStyle = "rgba(255,255,255,0.06)"; ctx.fill();
        rr(112, 800, bw * f, 30, 15); ctx.fillStyle = C.acc; ctx.fill();
        label("refilled by nov 4", 540, 900, C.t2, seg(t, Q.n98 + 0.4, Q.n98 + 0.8), "center");
      });
    },
    // 10: the lesson — chains obeyed; the system telling them what to do broke; back to the first door
    10(t, S) {
      expand(seg(t, S.t0, S.t0 + 0.3), [112, 800, W - 224, 30], () => {
        const end = seg(t, Q.door - 0.6, Q.door), ee = inOut(end);
        ctx.save(); ctx.globalAlpha = 1 - ee;
        // system box
        const broke = t > Q.broke;
        node(190, 220, 700, 170, "key", "Binance's signing system", broke ? "broken" : "sends the orders", pop(t, S.t0 + 0.2), { stroke: broke ? C.red : null, subColor: broke ? C.red : C.t3 });
        if (broke) { ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(700, 230); ctx.lineTo(670, 290); ctx.lineTo(705, 320); ctx.lineTo(672, 382); ctx.stroke(); ctx.restore(); }
        // chains obey
        const o = seg(t, Q.obey - 0.3, Q.obey + 0.9);
        for (let i = 0; i < 5; i++) {
          const x = 128 + i * 172, y = 640, p = clamp(o * 1.6 - i * 0.15);
          arrow(540, 400, x + 68, y - 70, p, C.line, 3);
          if (p <= 0) continue;
          rr(x, y - 60, 136, 136, 22); ctx.fillStyle = C.s2; ctx.fill(); ctx.strokeStyle = C.border; ctx.lineWidth = 2; ctx.stroke();
          txt(CHAINS[i], x + 68, y - 4, F.mono(500, 24), C.t2, "center");
          if (p > 0.6) icon("check", x + 68, y + 38, 0.6, C.ok);
        }
        label("the blockchains did what they were told", 540, 800, C.t2, o, "center");
        ctx.restore();
        // final: one lit laptop — the first door
        const d = pop(t, Q.door - 0.4, 0.4);
        if (d > 0) {
          ctx.save(); ctx.globalAlpha = clamp(d); ctx.translate(540, 700); ctx.scale(d, d);
          rr(-150, -150, 300, 300, 40); ctx.fillStyle = C.s2; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.acc; ctx.shadowColor = C.accGlow; ctx.shadowBlur = 40; ctx.stroke(); ctx.shadowBlur = 0;
          icon("laptop", 0, 0, 1.25, C.acc);
          ctx.restore();
          label("the first door", 540, 940, C.t2, seg(t, Q.door, Q.door + 0.5), "center");
        }
      });
    }
  };

  function render(time) {
    const t = clamp(time, 0, DUR);
    ctx.save();
    bg();
    let k = 0;
    for (const s of SCN) if (t >= sceneStart(s)) k = s;
    scenes[k](t, { t0: sceneStart(k), t1: sceneEnd(k) });
    strip(t, k === 0 && t >= lines[1].t0 ? 1 : k);
    drawPresenter(t);
    captions(t);
    vignette();
    const off = seg(t, DUR - 0.5, DUR);
    if (off > 0) { ctx.fillStyle = `rgba(0,0,0,${off})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }
  window.render = render;

  // ---------- preview driver ----------
  const q = new URLSearchParams(location.search);
  const hud = document.getElementById("hud");
  const fontsReady = (document.fonts && document.fonts.ready) || Promise.resolve();
  Promise.all([fontsReady, new Promise((r) => { const chk = () => (presenter ? r() : setTimeout(chk, 30)); chk(); })]).then(() => {
    window.READY = true;
    if (q.has("t")) { render(parseFloat(q.get("t"))); return; }
    if (q.has("still")) return;
    const start = performance.now();
    const loop = () => { const tt = ((performance.now() - start) / 1000) % DUR; render(tt); if (hud) hud.textContent = tt.toFixed(1) + " / " + DUR.toFixed(1) + "s"; requestAnimationFrame(loop); };
    loop();
  });
})();
