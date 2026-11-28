// Inside an iGaming deposit — Dark Tech Keynote (vertical 1080x1920). Pure Canvas 2D.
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
  const SCN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };

  // ---------- cue times (shared by picture and sound) ----------
  const Q = {};
  Q.tap = wt(0, "deposit", 0.1); Q.behind = wt(0, "Behind", 0.25); Q.five = wt(0, "five", 0.6); Q.bal = wt(0, "balance", 0.9);
  Q.cash = wt(1, "cashier", 0.15); Q.who = wt(1, "who", 0.3); Q.where = wt(1, "where", 0.4); Q.brit = wt(1, "Britain", 0.55); Q.ver = wt(1, "verified", 0.8);
  Q.filt = wt(2, "filters", 0.1); Q.mkt = wt(2, "market", 0.3); Q.apr = wt(2, "April", 0.45); Q.cc = wt(2, "credit", 0.65); Q.ew = wt(2, "e-wallet", 0.9);
  Q.orch = wt(3, "orchestration", 0.2); Q.routes = wt(3, "routes", 0.35); Q.best = wt(3, "best", 0.5); Q.fails = wt(3, "fails", 0.75); Q.retry = wt(3, "retries", 0.85);
  Q.fraud = wt(4, "fraud", 0.15); Q.dev = wt(4, "Device", 0.25); Q.loc = wt(4, "location", 0.32); Q.pat = wt(4, "pattern", 0.42); Q.block = wt(4, "blocked", 0.65); Q.human = wt(4, "human", 0.85);
  Q.sca = wt(5, "strong", 0.2); Q.two = wt(5, "Two", 0.4); Q.know = wt(5, "know", 0.55); Q.have = wt(5, "have", 0.75); Q.are = wt(5, "are", 0.95);
  Q.appr = lines[6].t0; Q.wal = wt(6, "wallet", 0.2); Q.ledger = wt(6, "ledger", 0.4); Q.uid = wt(6, "unique", 0.55); Q.retry2 = wt(6, "retry", 0.75); Q.twice = wt(6, "twice", 0.95);
  Q.game = wt(7, "game", 0.1); Q.seam = wt(7, "seamless", 0.25); Q.never = wt(7, "never", 0.45); Q.asks = wt(7, "asks", 0.6); Q.debit = wt(7, "debit", 0.75); Q.credit = wt(7, "credit", 0.92);
  Q.round = wt(8, "round", 0.1); Q.half = wt(8, "halfway", 0.3); Q.roll = wt(8, "rollback", 0.5); Q.same = wt(8, "same", 0.8);
  Q.so = lines[9].t0; Q.btn = wt(9, "button", 0.3); Q.chain = wt(9, "chain", 0.5); Q.truth = wt(9, "source", 0.85);
  Q.end = lines[9].t1 + 0.4;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k) ev(sceneStart(k), "whoosh"); });
  ev(Q.tap, "snap"); ev(Q.tap + 0.1, "hit"); for (let i = 0; i < 5; i++) ev(Q.five - 0.3 + i * 0.16, "pop"); ev(Q.bal, "tick");
  ev(Q.cash, "pop"); ev(Q.who, "tick"); ev(Q.where, "tick"); ev(Q.brit, "pop"); ev(Q.ver, "stamp");
  ev(Q.filt, "pop"); for (let i = 0; i < 5; i++) ev(Q.filt + 0.2 + i * 0.12, "tick"); ev(Q.apr, "tick"); ev(Q.cc, "stamp"); ev(Q.ew, "alert");
  ev(Q.orch, "pop"); ev(Q.routes, "rise", { dur: 0.5 }); ev(Q.fails, "alert"); ev(Q.retry, "snap"); ev(Q.retry + 0.7, "chime");
  ev(Q.fraud, "pop"); ev(Q.dev, "tick"); ev(Q.loc, "tick"); ev(Q.pat, "tick"); ev(Q.block, "stamp"); ev(Q.human, "pop");
  ev(Q.sca, "lock"); ev(Q.two, "hit"); ev(Q.know, "tick"); ev(Q.have, "tick"); ev(Q.are, "chime");
  ev(lines[6].t0 - 0.5, "freeze", { dur: 0.7 }); ev(Q.wal, "pop"); ev(Q.ledger, "tick"); ev(Q.uid, "tick"); ev(Q.retry2, "snap"); ev(Q.twice, "stamp");
  ev(Q.game, "pop"); ev(Q.seam, "tick"); ev(Q.debit, "drain"); ev(Q.credit, "chime");
  ev(Q.half, "alert"); ev(Q.roll, "rise", { dur: 0.6 }); ev(Q.same, "lock");
  ev(lines[9].t0 - 0.5, "freeze", { dur: 0.7 }); for (let i = 0; i < 5; i++) ev(Q.chain - 0.2 + i * 0.14, "tick"); ev(Q.truth, "hit"); ev(Q.end, "chord");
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
  const TITLES = ["The tap", "1 · Cashier", "1 · Market rules", "2 · Orchestration", "3 · Fraud checks", "3 · Authentication", "4 · Wallet", "5 · Game", "5 · Rollback", "The chain"];
  function strip(t, k) {
    label("inside a deposit · explained", 72, 112, C.t3);
    label(TITLES[k] || "", W - 72, 112, C.t2, 1, "right");
    ctx.fillStyle = "rgba(255,255,255,0.06)"; ctx.fillRect(72, 136, W - 144, 2);
    ctx.fillStyle = C.t2; ctx.fillRect(72, 136, (W - 144) * clamp(t / DUR), 2);
  }
  // SOURCE tag (every factual number / claim on screen)
  const SRC = (s, x, y, a = 1, align = "left") => chip("SOURCE · " + s, x, y, C.t2, "rgba(255,255,255,0.06)", a, align, 20);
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
  // persistent five-stop rail at the top of the stage
  const STOPS = [["CASHIER", "card"], ["ROUTE", "route"], ["FRAUD", "radar"], ["WALLET", "ledger"], ["GAME", "reel"]];
  function rail(t, active, a = 1) {
    if (a <= 0) return;
    const x0 = 72, w = 170, gap = 21, y = 196;
    STOPS.forEach(([s, ic], i) => {
      const x = x0 + i * (w + gap), on = active.includes(i), done = active.length && i < Math.min(...active);
      ctx.save(); ctx.globalAlpha *= a;
      rr(x, y - 34, w, 68, 34); ctx.fillStyle = on ? C.accDim : C.s2; ctx.fill();
      ctx.lineWidth = on ? 3 : 2; ctx.strokeStyle = on ? C.acc : C.border; if (on) { ctx.shadowColor = C.accGlow; ctx.shadowBlur = 16; } ctx.stroke(); ctx.shadowBlur = 0;
      txt(String(i + 1), x + 30, y + 10, F.mono(500, 26), on ? C.acc : done ? C.ok : C.t3, "center");
      txt(s, x + 50, y + 9, F.mono(500, 21), on ? C.t1 : done ? C.t2 : C.t3, "left", 1, 1);
      if (i < 4) { ctx.fillStyle = C.line; ctx.fillRect(x + w + 2, y - 1, gap - 4, 2); }
      ctx.restore();
    });
  }
  const money = (v) => "£" + v.toFixed(2);

  // ---------- scenes ----------
  const scenes = {
    // 0: tap deposit -> five stops before the balance moves
    0(t) {
      const ph = pop(t, 0.15, 0.45);
      if (ph > 0) {
        ctx.save(); ctx.globalAlpha = clamp(ph);
        panel(300, 210, 480, 560, 48, 2);
        label("example app", 540, 270, C.t3, 1, "center");
        txt("Balance", 540, 350, F.ui(500, 32), C.t2, "center");
        const moved = seg(t, Q.bal + 0.2, Q.bal + 0.9);
        txt(money(lerp(5, 25, moved)), 540, 440, F.num(84), moved > 0 ? C.ok : C.t1, "center");
        txt("pending…", 540, 490, F.mono(400, 24), C.t3, "center", t > Q.tap && moved < 1 ? 0.5 + 0.5 * Math.sin(t * 6) : 0);
        const pr = seg(t, Q.tap - 0.12, Q.tap + 0.1) * (1 - seg(t, Q.tap + 0.15, Q.tap + 0.35));
        const bs = 1 - pr * 0.08;
        ctx.save(); ctx.translate(540, 640); ctx.scale(bs, bs);
        rr(-170, -56, 340, 112, 56); ctx.fillStyle = C.acc; ctx.shadowColor = C.accGlow; ctx.shadowBlur = 30 + pr * 30; ctx.fill(); ctx.shadowBlur = 0;
        txt("DEPOSIT £20", 0, 14, F.ui(700, 40), "#1a0c02", "center");
        ctx.restore();
        txt("amounts are examples", 540, 740, F.mono(400, 20), C.t3, "center");
        // tap ripple
        if (t > Q.tap && t < Q.tap + 0.8) { const r = seg(t, Q.tap, Q.tap + 0.8); ctx.beginPath(); ctx.arc(600, 650, 20 + r * 90, 0, 7); ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - r)})`; ctx.lineWidth = 4; ctx.stroke(); }
        ctx.restore();
      }
      // five stops
      const names = ["Cashier", "Orchestration", "Fraud checks", "Wallet", "Game"];
      const icons = ["card", "route", "radar", "ledger", "reel"];
      names.forEach((n, i) => {
        const p = pop(t, Q.five - 0.3 + i * 0.16, 0.35); if (p <= 0) return;
        const x = 100 + i * 180, y = 1030;
        ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(x + 70, y); ctx.scale(lerp(0.7, 1, p), lerp(0.7, 1, p));
        const lit = t > Q.behind && ((t - Q.five) * 2.2) % 5 >= i && ((t - Q.five) * 2.2) % 5 < i + 1 && t > Q.five + 0.6;
        rr(-70, -70, 140, 140, 30); ctx.fillStyle = lit ? C.accDim : C.s2; ctx.fill(); ctx.lineWidth = lit ? 3 : 2; ctx.strokeStyle = lit ? C.acc : C.border; ctx.stroke();
        icon3(icons[i], 0, -6, 0.6, lit ? C.acc : C.t1);
        txt(String(i + 1), 0, 108, F.mono(500, 28), C.acc, "center");
        ctx.restore();
        txt(n, x + 70, y + 150, F.ui(600, 24), C.t2, "center", clamp(p));
        if (i < 4) arrow(x + 145, y, x + 175, y, clamp(p), C.line, 3);
      });
      const f = pop(t, Q.five, 0.4);
      if (f > 0) { glowText("5", 540, 920, F.num(120), C.acc, C.accGlow, clamp(f)); label("stops · typical flow", 540, 1240, C.t2, clamp(f), "center"); }
      arrow(540, 780, 540, 800, seg(t, Q.behind, Q.behind + 0.3), C.line, 4);
    },
    // 1: cashier knows who and where; GB: verify age + identity before gambling
    1(t, S) {
      rail(t, [0], pop(t, S.t0, 0.3));
      const pa = pop(t, S.t0 + 0.1, 0.4);
      if (pa > 0) {
        ctx.save(); ctx.globalAlpha = clamp(pa);
        panel(90, 290, 900, 560, 34, 1);
        icon3("card", 180, 370, 0.7, C.acc); txt("Cashier", 250, 385, F.ui(700, 46), C.t1);
        label("player · example", 250, 425, C.t3);
        ctx.restore();
      }
      const rows = [["Who", "user", "Account #A-1042 (example)", Q.who], ["Where", "pin", "Location: GB", Q.where]];
      rows.forEach(([k, ic, v, at], i) => {
        const p = pop(t, at, 0.35); if (p <= 0) return;
        const y = 480 + i * 150;
        ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(lerp(30, 0, p), 0);
        rr(130, y, 820, 120, 22); ctx.fillStyle = C.s3; ctx.fill();
        if (ic === "pin") icon3("pin", 200, y + 64, 0.8, C.t1); else icon("user", 200, y + 64, 0.8, C.t1);
        txt(k, 260, y + 55, F.ui(600, 36), C.t1); txt(v, 260, y + 95, F.mono(400, 24), C.t2);
        ctx.restore();
      });
      // GB rule card
      const g = pop(t, Q.brit, 0.4);
      if (g > 0) {
        ctx.save(); ctx.globalAlpha = clamp(g);
        panel(90, 890, 900, 330, 30, 2, 1, t > Q.ver ? C.ok : null);
        label("great britain · since 7 may 2019", 130, 950, C.acc);
        txt("Verify before anyone can gamble:", 130, 1010, F.ui(600, 34), C.t1);
        ["Age", "Name", "Address", "Date of birth"].forEach((s, i) => {
          const on = t > Q.ver - 0.4 + i * 0.12;
          const x = 130 + i * 210;
          rr(x, 1050, 196, 64, 32); ctx.fillStyle = on ? "rgba(95,191,139,0.14)" : C.s4; ctx.fill();
          if (on) icon("check", x + 34, 1082, 0.6, C.ok);
          txt(s, x + (on ? 60 : 98), 1092, F.ui(600, 24), on ? C.t1 : C.t3, on ? "left" : "center");
        });
        ctx.restore();
      }
      stamp("VERIFIED", 760, 400, C.ok, seg(t, Q.ver, Q.ver + 0.3), -0.1, 40);
      SRC("UK GAMBLING COMMISSION · CMS LAW", 540, 1268, seg(t, Q.brit, Q.brit + 0.4), "center");
    },
    // 2: methods filtered by market; GB credit-card ban (14 Apr 2020), incl. e-wallets
    2(t, S) {
      rail(t, [0]);
      label("payment methods · market: GB", 540, 300, C.t2, pop(t, S.t0 + 0.05), "center");
      const tiles = [["Debit card", "card"], ["Bank transfer", "bank"], ["E-wallet", "wallet"], ["Credit card", "card"]];
      tiles.forEach(([s, ic], i) => {
        const p = pop(t, Q.filt + 0.2 + i * 0.12, 0.35); if (p <= 0) return;
        const x = i % 2 ? 560 : 100, y = 340 + Math.floor(i / 2) * 230;
        const banned = (i === 3 && t > Q.cc) || (i === 2 && t > Q.ew);
        ctx.save(); ctx.globalAlpha = clamp(p) * (i === 3 && t > Q.cc ? 0.75 : 1);
        panel(x, y, 420, 200, 28, 2, 1, banned ? C.red : null);
        if (i === 2) icon("wallet", x + 90, y + 92, 0.75, banned ? C.red : C.t1); else icon3(ic, x + 90, y + 92, 0.75, i === 3 && banned ? C.red : C.t1);
        txt(s, x + 170, y + 104, F.ui(600, 34), C.t1);
        if (i === 2) txt(banned ? "credit top-ups ✕" : "allowed", x + 170, y + 146, F.mono(400, 21), banned ? C.red : C.ok);
        else if (i < 2) txt("allowed", x + 170, y + 146, F.mono(400, 21), C.ok, "left", seg(t, Q.mkt, Q.mkt + 0.3));
        ctx.restore();
        if (i === 3 && t > Q.cc) { const k = seg(t, Q.cc, Q.cc + 0.25); ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 30, y + 30); ctx.lineTo(x + 30 + 360 * k, y + 30 + 140 * k); ctx.stroke(); ctx.restore(); }
      });
      // e-wallet funded by a credit card: blocked arrow
      if (t > Q.ew - 0.3) {
        const k = seg(t, Q.ew - 0.3, Q.ew + 0.2);
        arrow(600, 720, 500, 720, k, C.red, 5, true, [12, 10]);
        if (k >= 1) icon2("x", 540, 650, 0.7, C.red);
      }
      stamp("BANNED · 14 APR 2020", 540, 860, C.red, seg(t, Q.cc, Q.cc + 0.3), -0.05, 40);
      // the number behind the ban
      const n = pop(t, Q.apr, 0.4);
      if (n > 0) {
        ctx.save(); ctx.globalAlpha = clamp(n);
        panel(100, 960, 880, 240, 28, 1);
        const v = Math.round(800000 * expOut(seg(t, Q.apr, Q.apr + 1.2)));
        txt(v.toLocaleString("en-GB"), 140, 1075, F.num(96), C.acc);
        txt("UK consumers used a UK credit card", 140, 1130, F.ui(500, 28), C.t2);
        txt("to gamble in 2018 (UK Finance estimate)", 140, 1168, F.ui(500, 28), C.t2);
        ctx.restore();
      }
      SRC("UK GAMBLING COMMISSION · PINSENT MASONS", 540, 1268, seg(t, Q.apr, Q.apr + 0.4), "center");
    },
    // 3: orchestration routes to a provider, fails over to another
    3(t, S) {
      rail(t, [1], 1);
      const hx = 300, hy = 720;
      node(90, 300, 420, 150, "wallet", "Deposit", "£20 · example", pop(t, S.t0 + 0.1), { titlePx: 36, iconScale: 0.5 });
      const hk = pop(t, Q.orch - 0.1, 0.4);
      if (hk > 0) {
        ctx.save(); ctx.globalAlpha = clamp(hk);
        panel(hx - 210, hy - 120, 420, 240, 34, 2, 1, C.acc);
        icon3("route", hx - 110, hy - 10, 0.9, C.acc);
        txt("Orchestrator", hx - 40, hy - 10, F.ui(600, 34), C.t1);
        txt("routing rules", hx - 40, hy + 30, F.mono(400, 22), C.t3);
        ctx.restore();
      }
      arrow(hx, 460, hx, 590, seg(t, Q.orch, Q.orch + 0.4), C.line, 4);
      // providers (examples)
      const PV = [["Provider A", 460], ["Provider B", 720], ["Provider C", 980]];
      const failed = t > Q.fails, rerouted = t > Q.retry;
      PV.forEach(([s, y], i) => {
        const p = pop(t, Q.routes - 0.2 + i * 0.12, 0.35); if (p <= 0) return;
        const bad = i === 0 && failed, good = i === 1 && rerouted;
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(620, y - 80, 350, 160, 26, 2, 1, bad ? C.red : good ? C.ok : null);
        icon3("bank", 690, y, 0.6, bad ? C.red : good ? C.ok : C.t1);
        txt(s, 750, y - 4, F.ui(600, 30), C.t1); txt(bad ? "declined / down" : good ? "approved" : "example", 750, y + 36, F.mono(400, 21), bad ? C.red : good ? C.ok : C.t3);
        ctx.restore();
        arrow(hx + 210, hy, 610, y, clamp(p), "rgba(255,255,255,0.08)", 3, false);
      });
      // packet: best route -> A, fails, retried -> B
      const go = seg(t, Q.best - 0.1, Q.best + 0.5);
      if (go > 0 && !failed) { dot(lerp(hx + 210, 610, go), lerp(hy, 460, go), 12, C.acc, C.accGlow); }
      if (failed && !rerouted) icon2("x", 600, 400, 0.9, C.red);
      if (failed) label("fails →", 795, 590, C.red, 1, "center");
      const rr2 = seg(t, Q.retry, Q.retry + 0.6);
      if (rr2 > 0) { arrow(hx + 210, hy, 610, 720, rr2, C.ok, 5); if (rr2 < 1) dot(lerp(hx + 210, 610, rr2), hy, 12, C.ok, "rgba(95,191,139,0.5)"); }
      const lab = pop(t, Q.routes, 0.4);
      if (lab > 0) {
        ctx.save(); ctx.globalAlpha = clamp(lab);
        panel(90, 900, 420, 270, 26, 1);
        label("routes by", 120, 950, C.t3);
        ["method", "country", "cost", "approval odds"].forEach((s, i) => chip(s, 120 + (i % 2) * 180, 1000 + Math.floor(i / 2) * 70, C.t1, C.s4, seg(t, Q.routes + i * 0.15, Q.routes + i * 0.15 + 0.3), "left", 22));
        ctx.restore();
      }
      stamp("RETRIED", 795, 1110, C.ok, seg(t, Q.retry + 0.4, Q.retry + 0.7), -0.08, 36);
      SRC("PRIMER · IGAMING BUSINESS", 540, 1268, seg(t, Q.routes, Q.routes + 0.4), "center");
    },
    // 4: fraud checks -> approve / review / block
    4(t, S) {
      rail(t, [2]);
      const sig = [["Device", "phone", Q.dev, 22], ["Location", "pin", Q.loc, 25], ["Payment pattern", "card", Q.pat, 31]];
      const pa = pop(t, S.t0 + 0.1, 0.4);
      panel(90, 290, 900, 470, 30, 1, clamp(pa));
      label("risk signals · example values", 130, 350, C.t3, pa);
      let score = 0;
      sig.forEach(([s, ic, at, v], i) => {
        const p = pop(t, at, 0.3); if (p <= 0) return;
        const y = 390 + i * 120;
        score += v * seg(t, at, at + 0.5);
        ctx.save(); ctx.globalAlpha = clamp(p);
        rr(130, y, 820, 100, 20); ctx.fillStyle = C.s3; ctx.fill();
        if (ic === "phone") icon2("phone", 190, y + 50, 0.42, C.t1); else icon3(ic, 190, y + 50, 0.5, C.t1);
        txt(s, 250, y + 62, F.ui(600, 32), C.t1);
        txt("+" + v, 910, y + 62, F.mono(500, 30), C.acc, "right");
        ctx.restore();
      });
      // gauge
      const g = pop(t, Q.dev, 0.4);
      if (g > 0) {
        const cx = 540, cy = 1060, r = 150;
        ctx.save(); ctx.globalAlpha = clamp(g);
        const segs = [[C.ok, 0, 0.45], ["#E8C547", 0.45, 0.72], [C.red, 0.72, 1]];
        segs.forEach(([c, a, b]) => { ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI + a * Math.PI, Math.PI + b * Math.PI); ctx.strokeStyle = c; ctx.lineWidth = 22; ctx.stroke(); });
        const k = clamp(score / 100), ang = Math.PI + k * Math.PI + Math.sin(t * 9) * 0.01;
        ctx.strokeStyle = C.t1; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * (r - 30), cy + Math.sin(ang) * (r - 30)); ctx.stroke();
        dot(cx, cy, 12, C.t1);
        txt(String(Math.round(score)), cx, cy + 60, F.num(48), C.t1, "center");
        txt("APPROVE", cx - 270, cy + 10, F.mono(500, 24), t > Q.block ? C.t3 : C.ok, "center");
        txt("REVIEW", cx, cy - r - 36, F.mono(500, 24), t > Q.human ? "#E8C547" : C.t3, "center");
        txt("BLOCK", cx + 270, cy + 10, F.mono(500, 24), t > Q.block ? C.red : C.t3, "center");
        ctx.restore();
      }
      stamp("BLOCKED", 790, 1170, C.red, seg(t, Q.block, Q.block + 0.3) * (1 - seg(t, Q.human - 0.2, Q.human)), -0.08, 34);
      const h = pop(t, Q.human, 0.35);
      if (h > 0) { ctx.save(); ctx.globalAlpha = clamp(h); rr(140, 1140, 300, 70, 35); ctx.fillStyle = "rgba(232,197,71,0.16)"; ctx.fill(); icon("user", 180, 1178, 0.6, "#E8C547"); txt("human review", 215, 1186, F.ui(600, 26), C.t1); ctx.restore(); }
      label("illustrative scoring", 540, 1268, C.t3, seg(t, Q.dev, Q.dev + 0.4), "center");
    },
    // 5: strong customer authentication — 2 of 3 factors
    5(t, S) {
      rail(t, [2]);
      const hd = pop(t, Q.sca - 0.2, 0.4);
      if (hd > 0) { icon("lock", 540, 330, 1.2, C.acc, clamp(hd)); txt("Strong customer authentication", 540, 440, F.ui(600, 40), C.t1, "center", clamp(hd)); }
      const tw = pop(t, Q.two, 0.4);
      if (tw > 0) { glowText("2 of 3", 540, 590, F.num(120), C.acc, C.accGlow, clamp(tw)); }
      const F3 = [["KNOW", "PIN · password", Q.know, "pin"], ["HAVE", "phone · card", Q.have, "phone"], ["ARE", "fingerprint · face", Q.are, "finger"]];
      F3.forEach(([s, sub, at, ic], i) => {
        const p = pop(t, at - 0.1, 0.35); if (p <= 0) return;
        const x = 90 + i * 310, y = 680;
        const used = i < 2 ? t > at + 0.3 : false;
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(x, y, 280, 400, 30, 2, 1, used || (i === 2 && t > at + 0.3) ? C.acc : null);
        if (ic === "pin") { txt("••••", x + 140, y + 150, F.mono(500, 60), C.t1, "center"); }
        else if (ic === "phone") icon2("phone", x + 140, y + 130, 0.75, C.t1);
        else { ctx.save(); const sc = 1 + 0.04 * Math.sin(t * 5); icon3("finger", x + 140, y + 130, 1.2 * sc, C.t1); ctx.restore(); }
        txt(s, x + 140, y + 270, F.mono(500, 40), C.acc, "center", 1, 4);
        txt(sub, x + 140, y + 330, F.mono(400, 22), C.t2, "center");
        ctx.restore();
      });
      label("any two independent factors · applies in the eu and uk", 540, 1150, C.t3, seg(t, Q.are, Q.are + 0.4), "center");
      SRC("EUROPEAN BANKING AUTHORITY · ECB", 540, 1268, seg(t, Q.two, Q.two + 0.4), "center");
    },
    // 6: wallet ledger, unique ID, duplicate retry ignored
    6(t, S) {
      expand(seg(t, S.t0, S.t0 + 0.35), [440, 300, 200, 200], () => {
        rail(t, [3]);
        const pa = pop(t, Q.wal - 0.2, 0.4);
        if (pa > 0) {
          ctx.save(); ctx.globalAlpha = clamp(pa);
          panel(90, 290, 900, 640, 32, 1, 1, C.acc);
          icon3("ledger", 170, 370, 0.55, C.acc); txt("Wallet ledger", 230, 385, F.ui(700, 42), C.t1);
          label("id · amount · status    (examples)", 130, 460, C.t3);
          ctx.restore();
        }
        const rows = [["tx_8C21", "+£10.00", "credited", 0], ["tx_91F4", "−£2.00", "bet", 0]];
        rows.forEach(([id, amt, st], i) => {
          const p = pop(t, Q.wal + i * 0.15, 0.3); if (p <= 0) return;
          const y = 490 + i * 100;
          ctx.save(); ctx.globalAlpha = clamp(p);
          rr(130, y, 820, 80, 16); ctx.fillStyle = "rgba(255,255,255,0.04)"; ctx.fill();
          txt(id, 160, y + 52, F.mono(500, 28), C.t2); txt(amt, 600, y + 52, F.mono(500, 28), C.t1, "right"); txt(st, 910, y + 52, F.mono(400, 24), C.t3, "right");
          ctx.restore();
        });
        // the new deposit row
        const nr = pop(t, Q.ledger, 0.35);
        if (nr > 0) {
          const y = 690;
          ctx.save(); ctx.globalAlpha = clamp(nr);
          rr(130, y, 820, 80, 16); ctx.fillStyle = C.accDim; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.acc; ctx.stroke();
          const idk = seg(t, Q.uid, Q.uid + 0.5);
          txt(scrambleId("tx_7F3A", idk), 160, y + 52, F.mono(500, 28), idk >= 1 ? C.acc : C.t2);
          txt("+£20.00", 600, y + 52, F.mono(500, 28), C.ok, "right"); txt("credited", 910, y + 52, F.mono(400, 24), C.ok, "right");
          ctx.restore();
        }
        // duplicate retry
        const dp = seg(t, Q.retry2 - 0.2, Q.retry2 + 0.5);
        if (dp > 0) {
          const y = 800, x = lerp(1000, 130, expOut(dp));
          const rej = t > Q.twice - 0.2;
          ctx.save(); ctx.globalAlpha = rej ? 1 - seg(t, Q.twice + 0.6, Q.twice + 1.2) * 0.6 : 1;
          rr(x, y, 820, 80, 16); ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.strokeStyle = rej ? C.red : C.t2; ctx.stroke(); ctx.setLineDash([]);
          txt("tx_7F3A", x + 30, y + 52, F.mono(500, 28), C.t2); txt("+£20.00", x + 470, y + 52, F.mono(500, 28), C.t3, "right"); txt(rej ? "duplicate · ignored" : "retry…", x + 780, y + 52, F.mono(400, 24), rej ? C.red : C.t2, "right");
          ctx.restore();
        }
        const bal = pop(t, Q.ledger + 0.3, 0.4);
        if (bal > 0) {
          ctx.save(); ctx.globalAlpha = clamp(bal);
          panel(90, 970, 900, 200, 28, 2);
          label("balance", 130, 1030, C.t3);
          txt("£28.00", 130, 1120, F.num(80), C.t1);
          txt("not £48.00", 900, 1110, F.mono(500, 30), C.red, "right", seg(t, Q.twice, Q.twice + 0.3));
          ctx.restore();
        }
        stamp("CREDITED ONCE", 700, 1060, C.ok, seg(t, Q.twice + 0.1, Q.twice + 0.4), -0.06, 30);
        SRC("SPORTRADAR · PROVIDER WALLET API DOCS", 540, 1268, seg(t, Q.uid, Q.uid + 0.4), "center");
      });
    },
    // 7: seamless wallet — studio asks operator to debit bet / credit win
    7(t, S) {
      rail(t, [4]);
      const st = pop(t, Q.game - 0.1, 0.4), op = pop(t, Q.seam - 0.1, 0.4);
      if (st > 0) {
        ctx.save(); ctx.globalAlpha = clamp(st);
        panel(90, 300, 400, 520, 32, 2);
        label("game studio", 290, 360, C.t2, 1, "center");
        // reels
        for (let i = 0; i < 3; i++) {
          const x = 140 + i * 105; rr(x, 400, 90, 160, 14); ctx.fillStyle = C.s4; ctx.fill();
          ctx.save(); rr(x, 400, 90, 160, 14); ctx.clip();
          const spin = t > Q.debit && t < Q.credit - 0.2 + i * 0.15, off = spin ? (t * 900 + i * 50) % 60 : 0;
          for (let j = -1; j < 4; j++) { const sy = 420 + j * 60 + off; txt(["7", "◆", "★", "●"][(j + i + 8) % 4], x + 45, sy + 26, F.ui(700, 40), j === 1 && !spin ? C.acc : C.t2, "center"); }
          ctx.restore();
        }
        txt("player balance held:", 290, 640, F.mono(400, 22), C.t3, "center");
        txt("none", 290, 700, F.num(54), t > Q.never ? C.ok : C.t2, "center");
        ctx.restore();
      }
      if (op > 0) {
        ctx.save(); ctx.globalAlpha = clamp(op);
        panel(590, 300, 400, 520, 32, 2, 1, C.acc);
        label("operator wallet", 790, 360, C.acc, 1, "center");
        icon3("ledger", 790, 470, 0.8, C.t1);
        const b = 28 - 1 * seg(t, Q.debit, Q.debit + 0.3) + 2.5 * seg(t, Q.credit, Q.credit + 0.3);
        txt(money(b), 790, 650, F.num(64), C.t1, "center");
        txt("source of truth", 790, 720, F.mono(400, 22), C.t3, "center");
        ctx.restore();
      }
      // calls
      const d = seg(t, Q.debit - 0.2, Q.debit + 0.3);
      if (d > 0) { arrow(500, 900, 960, 900, d, C.red, 5); chip("DEBIT £1.00 · bet", 730, 960, "#fff", C.red, clamp(d * 2), "center", 22); }
      const c = seg(t, Q.credit - 0.2, Q.credit + 0.3);
      if (c > 0) { arrow(500, 1060, 960, 1060, c, C.ok, 5); chip("CREDIT £2.50 · win", 730, 1120, "#06140c", C.ok, clamp(c * 2), "center", 22); }
      const ask = pop(t, Q.asks - 0.1, 0.3);
      if (ask > 0) { txt("studio → operator, every round", 540, 1200, F.mono(400, 24), C.t2, "center", clamp(ask)); }
      txt("amounts are examples", 540, 270, F.mono(400, 20), C.t3, "center", clamp(st));
      SRC("SPORTRADAR · PROVIDER WALLET API DOCS", 540, 1268, seg(t, Q.debit, Q.debit + 0.4), "center");
    },
    // 8: rollback with the same transaction ID
    8(t, S) {
      expand(seg(t, S.t0, S.t0 + 0.35), [90, 300, 900, 520], () => {
        rail(t, [4]);
        label("one round · example", 540, 310, C.t2, pop(t, S.t0 + 0.1), "center");
        const steps = [["DEBIT", "−£1.00", "tx_C4E2", S.t0 + 0.3, C.red], ["ROUND FAILS", "connection lost", "", Q.half, C.red], ["ROLLBACK", "+£1.00", "tx_C4E2", Q.roll, C.ok]];
        steps.forEach(([s, v, id, at, col], i) => {
          const p = pop(t, at, 0.35); if (p <= 0) return;
          const y = 370 + i * 230;
          ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(lerp(40, 0, p), 0);
          panel(130, y, 820, 190, 28, 2, 1, i === 1 ? C.red : i === 2 ? C.ok : null);
          txt(s, 180, y + 80, F.mono(500, 38), col, "left", 1, 3);
          txt(v, 900, y + 80, F.mono(500, 38), i === 1 ? C.t2 : C.t1, "right");
          if (id) { const hl = t > Q.same; chip("id " + id, 180, y + 140, hl ? "#1a0c02" : C.t2, hl ? C.acc : C.s4, 1, "left", 22); }
          if (i === 1) { for (let k = 0; k < 3; k++) dot(560 + k * 40, y + 130, 8, C.red, null); icon2("x", 700, y + 130, 0.6, C.red); }
          ctx.restore();
          if (i < 2) arrow(540, y + 196, 540, y + 224, seg(t, at + 0.2, at + 0.5), C.line, 4);
        });
        label("same transaction id", 540, 1080, C.acc, seg(t, Q.same, Q.same + 0.3), "center");
        const net = pop(t, Q.roll + 0.5, 0.4);
        if (net > 0) txt("net effect: £0.00", 540, 1170, F.num(44), C.ok, "center", clamp(net));
        SRC("SPORTRADAR API DOCS · ROLLBACK", 540, 1268, seg(t, Q.roll, Q.roll + 0.4), "center");
      });
    },
    // 9: verdict — a chain, with the wallet as the one source of truth
    9(t, S) {
      rail(t, [0, 1, 2, 3, 4].filter((i) => t > Q.chain - 0.2 + i * 0.14));
      const names = ["Cashier", "Orchestration", "Fraud checks", "Wallet", "Game"], icons = ["card", "route", "radar", "ledger", "reel"];
      names.forEach((n, i) => {
        const p = pop(t, S.t0 + 0.15 + i * 0.1, 0.35); if (p <= 0) return;
        const y = 330 + i * 165, x = 170, isW = i === 3, glow = isW && t > Q.truth;
        const lit = t > Q.chain - 0.2 + i * 0.14;
        ctx.save(); ctx.globalAlpha = clamp(p);
        // chain link
        ctx.lineWidth = 8; ctx.strokeStyle = lit ? (glow ? C.acc : "rgba(255,255,255,0.35)") : C.line;
        if (glow) { ctx.shadowColor = C.accGlow; ctx.shadowBlur = 30; }
        rr(x, y, 540, 130, 65); ctx.stroke(); ctx.shadowBlur = 0;
        rr(x + 4, y + 4, 532, 122, 61); ctx.fillStyle = glow ? C.accDim : C.s2; ctx.fill();
        icon3(icons[i], x + 90, y + 65, 0.5, glow ? C.acc : C.t1);
        txt(n, x + 160, y + 78, F.ui(600, 38), C.t1);
        ctx.restore();
        if (i < 4) { ctx.save(); ctx.globalAlpha = clamp(p); ctx.lineWidth = 8; ctx.strokeStyle = lit ? "rgba(255,255,255,0.35)" : C.line; rr(410, y + 110, 60, 76, 30); ctx.stroke(); ctx.restore(); }
      });
      const tr = pop(t, Q.truth, 0.4);
      if (tr > 0) { ctx.save(); ctx.globalAlpha = clamp(tr); chip("SOURCE OF TRUTH", 734, 890, "#1a0c02", C.acc, 1, "left", 22); ctx.restore(); }
      const b = pop(t, Q.btn, 0.35);
      if (b > 0) { ctx.save(); ctx.globalAlpha = clamp(b) * (1 - seg(t, Q.chain, Q.chain + 0.4) * 0.6); rr(290, 1150, 300, 84, 42); ctx.fillStyle = C.acc; ctx.fill(); txt("DEPOSIT", 440, 1205, F.ui(700, 34), "#1a0c02", "center"); ctx.restore(); }
      label("typical architecture · details vary by operator", 540, 1268, C.t3, seg(t, Q.chain, Q.chain + 0.4), "center");
    }
  };
  function scrambleId(id, k) { let o = ""; for (let i = 0; i < id.length; i++) o += i < 3 || k >= (i + 1) / id.length ? id[i] : "0123456789ABCDEF"[Math.floor(rnd(i * 5 + Math.floor(k * 30)) * 16)]; return o; }

  function render(time) {
    const t = clamp(time, 0, DUR);
    ctx.save();
    bg();
    let k = 0;
    for (const s of SCN) if (t >= sceneStart(s)) k = s;
    scenes[k](t, { t0: sceneStart(k), t1: sceneEnd(k) });
    strip(t, k);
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
