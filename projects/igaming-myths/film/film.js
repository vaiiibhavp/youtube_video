// iGaming Myths vs Reality: 1920x1080 long-form, paper-cut look, NO characters (the creator's request). Pure Canvas 2D.
// Built from the iGaming Fraud Files kit (paper, strips, seals, camera) without its host; the scene library is below the kit.
// One engine for all 8 episodes: film/index.html?ep=N loads eps/NN/script.js (text + visuals) and eps/NN/words.js (voice timing).
// Contract: window.render(t), DUR, READY, EV, SCENES, CHAPTERS, CUES.
(function () {
  const W = 1920, H = 1080, CX = 960;
  const cv = document.getElementById("c");
  const ctx = cv.getContext("2d");
  const C = {
    cream: "#E7E1D6", creamDk: "#CBC3B6", card: "#FAF6EE", card2: "#F1EBDF", ink: "#1E1A18", ink2: "#5B534C", ink3: "#958B80",
    rose: "#C98385", terra: "#C86A4C", terraDk: "#2A140F", night: "#2B2622", nightDk: "#1C1815",
    red: "#D9472B", yellow: "#FFD21F", amber: "#F2A23A", green: "#3E9B6A", blue: "#6E8FE8", lilac: "#B9A3F0", teal: "#3E8C88", note: "#FFF7D6"
  };
  const F = {
    title: (px) => `400 ${px}px Anton, "Bebas Neue", Impact, sans-serif`,
    ui: (w, px) => `${w} ${px}px Fredoka, Inter, "Helvetica Neue", Arial, sans-serif`,
    mono: (px) => `600 ${px}px "Courier New", ui-monospace, monospace`
  };
  const BRAND = "Inside iGaming Tech";
  const EP = window.EP, SECTIONS = EP.sections;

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
      tt0 += (window.PAUSE_BEFORE || {})[li] || 0;
      L.t0 = tt0;
      const weights = L.words.map((w) => 0.55 + w.w.length * 0.075 + (/[.,:?!]$/.test(w.w) ? 0.25 : 0));
      const total = L.words.length / WPS, sum = weights.reduce((a, b) => a + b, 0);
      let c = tt0;
      L.words.forEach((w, k) => { w.t0 = c; c += (weights[k] / sum) * total; w.t1 = c - 0.04; });
      L.t1 = c; tt0 = c + GAP;
    }
    L.d = L.t1 - L.t0;
  });
  const DUR = window.VO_DUR || lines[lines.length - 1].t1 + 2.0;
  window.DUR = DUR;
  window.LINE_T = lines.map((l) => [l.t0, l.t1]);
  const IDX = {}; (window.IDS || []).forEach((id, i) => (IDX[id] = i));
  const LN = (id) => lines[IDX[id]];
  // time of the first word in line `id` starting with `word` (falls back to a fraction of the line)
  const wt = (id, word, frac = 0.5) => { const L = LN(id); const w = word && L.words.find((x) => x.w.toLowerCase().replace(/^[^a-z0-9£]+/, "").startsWith(word.toLowerCase())); if (word && !w) console.error("CUE MISSING", id, word); return w ? w.t0 : L.t0 + L.d * frac; };
  const t0 = (id) => LN(id).t0, t1 = (id) => LN(id).t1;

  // caption chunks: <= 2 words / 16 chars, break after punctuation
  lines.forEach((L) => {
    L.chunks = []; let cur = [];
    L.words.forEach((w, k) => {
      cur.push(w);
      const chars = cur.map((x) => x.w).join(" ").length;
      if (/[.,:?!]$/.test(w.w) || cur.length >= 2 || chars >= 16 || k === L.words.length - 1) { L.chunks.push(cur); cur = []; }
    });
  });
  window.CUES = () => lines.flatMap((l) => l.chunks.map((c, k) => ({ t0: c[0].t0, t1: k < l.chunks.length - 1 ? l.chunks[k + 1][0].t0 : l.t1 + 0.6, text: c.map((w) => w.w).join(" ") })));

  // ---------- paper kit ----------
  const GRAIN_C = (function () {
    const g = document.createElement("canvas"); g.width = g.height = 256;
    const x = g.getContext("2d"); const img = x.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (rnd(i * 0.37) - 0.5) * 255 * 0.9 + (rnd(Math.floor(i / 1024) * 3.3) - 0.5) * 40;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    return g;
  })();
  const GRAIN = ctx.createPattern(GRAIN_C, "repeat");
  const FIBRE_C = (function () {
    const g = document.createElement("canvas"); g.width = W; g.height = H; const x = g.getContext("2d");
    for (let i = 0; i < 520; i++) { const px = rnd(i * 1.3) * W, py = rnd(i * 2.7 + 5) * H, L = 8 + rnd(i * 3.1) * 26, an = rnd(i * 4.9) * 6.28; x.strokeStyle = rnd(i * 6.1) > 0.5 ? "rgba(110,90,70,0.06)" : "rgba(255,252,244,0.14)"; x.lineWidth = 1 + rnd(i * 7.3); x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(an + 0.2) * L * 0.5, py + Math.sin(an + 0.2) * L * 0.5, px + Math.cos(an) * L, py + Math.sin(an) * L); x.stroke(); }
    return g;
  })();
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function poly(pts) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); }
  function pfill(color, sh = 1, grain = 0.10) {
    ctx.save();
    if (sh) { ctx.shadowColor = "rgba(45,22,10,0.30)"; ctx.shadowBlur = 12 * sh; ctx.shadowOffsetY = 6 * sh; ctx.shadowOffsetX = 2 * sh; }
    ctx.fillStyle = color; ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.globalAlpha *= grain; ctx.globalCompositeOperation = "overlay"; ctx.fillStyle = GRAIN; ctx.fill();
    ctx.restore();
  }
  function txt(s, x, y, font, color, align = "left", a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "alphabetic"; ctx.fillText(s, x, y); ctx.restore();
  }
  function tornPts(x0, y0, x1, y1, n, amp, seed) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n, j = (rnd(seed + i * 1.7) - 0.5) * 2 * amp;
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
      pts.push([x0 + dx * k + (-dy / L) * j, y0 + dy * k + (dx / L) * j]);
    }
    return pts;
  }
  function pcard(cx, cy, w, h, rot = 0, color = C.card, r = 18, a = 1, sh = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, r); pfill(color, sh);
    ctx.restore();
  }
  function strip(s, cx, cy, px, color = C.ink, bg = C.card, rot = 0, a = 1, font = null) {
    ctx.save(); ctx.font = font || F.ui(600, px); const w = ctx.measureText(s).width + px * 0.5, h = px * 1.22;
    if (a > 0) {
      ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
      ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); pfill(bg, 0.6, 0.08);
      ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, 0, px * 0.06);
    }
    ctx.restore(); return w;
  }
  const measure = (s, font) => { ctx.save(); ctx.font = font; const w = ctx.measureText(s).width; ctx.restore(); return w; };
  function title(s, x, y, px, fill = "#FFFFFF", align = "center", a = 1, maxW = 1200) {
    if (a <= 0 || !s) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    let p = px; ctx.font = F.title(p); while (ctx.measureText(s).width > maxW && p > 30) { p -= 2; ctx.font = F.title(p); }
    ctx.textAlign = align; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    ctx.lineWidth = p * 0.16; ctx.strokeStyle = "#141010"; ctx.strokeText(s, x, y);
    ctx.shadowColor = "transparent"; ctx.fillStyle = fill; ctx.fillText(s, x, y);
    ctx.restore();
  }
  const pop = (t, at, dur = 0.3) => (t <= at ? 0 : backOut(seg(t, at, at + dur)));
  // arrival: a prop grows in from 60% and squashes as it lands (a = its pop value, which overshoots past 1)
  function arrive(a, cx, cy) { const o = Math.max(0, Math.min(0.2, a - 1)), s = lerp(0.6, 1, clamp(a * 1.8)); ctx.translate(cx, cy); ctx.scale(s * (1 + o * 0.8), s * (1 - o * 0.8)); ctx.translate(-cx, -cy); }
  function tape(x, y, w, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.rect(-w / 2, -14, w, 28); ctx.fillStyle = "rgba(250,244,226,0.72)"; ctx.fill(); ctx.restore(); }
  function coin(cx, cy, r, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); pfill(C.yellow, 0.7); ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,0.15)"; ctx.stroke(); txt("€", cx, cy + r * 0.26, F.ui(700, Math.round(r * 0.75)), C.ink, "center"); ctx.restore(); }
  function hbar(x, y, w, frac, label, color) { rr(x, y - 28, w, 56, 10); pfill(C.card2, 0, 0.04); rr(x, y - 28, Math.max(20, w * frac), 56, 10); pfill(color, 0.3, 0.05); txt(label, x + 16, y + 12, F.ui(700, 30), C.ink, "left"); }
  const boil = (t, seed, amp = 1.5) => { const f = Math.floor(t * 12); return [(rnd(f * 3.1 + seed) - 0.5) * amp, (rnd(f * 7.7 + seed) - 0.5) * amp]; };
  function spark(cx, cy, r, t, color = C.red, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(Math.floor(t * 6) * 0.12);
    for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); rr(-5, -r, 10, r, 5); pfill(color, 0.4, 0.06); }
    ctx.restore();
  }
  function check(cx, cy, s, color = C.green, k = 1) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s * lerp(1.6, 1, clamp(k)), s * lerp(1.6, 1, clamp(k))); ctx.globalAlpha *= clamp(k * 2);
    poly([[-30, 0], [-12, 20], [32, -26], [38, -18], [-12, 34], [-38, 8]]); pfill(color, 0.5, 0.08);
    ctx.restore();
  }
  function cross(cx, cy, s, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(lerp(1.5, 1, clamp(k)), lerp(1.5, 1, clamp(k))); ctx.globalAlpha *= clamp(k * 2);
    [0.785, -0.785].forEach((r) => { ctx.save(); ctx.rotate(r); { const th = Math.min(26, s * 0.42); rr(-s, -th / 2, s * 2, th, th * 0.4); }; pfill(C.red, 0.6, 0.06); ctx.restore(); });
    ctx.restore();
  }
  function phone(cx, cy, w, h, rot, a, drawScreen, dark = false) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, w * 0.14); pfill("#1F1C1B", 1, 0.06);
    rr(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, w * 0.11); pfill(dark ? "#2E3440" : C.card2, 0, 0.1);
    rr(-w * 0.18, -h / 2 + 22, w * 0.36, 20, 10); ctx.fillStyle = "#1F1C1B"; ctx.fill();
    ctx.save(); rr(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, w * 0.11); ctx.clip(); drawScreen(w - 24, h - 24); ctx.restore();
    ctx.restore();
  }
  function pin(x, y, color = C.red) { ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); pfill(color, 0.6, 0.05); ctx.beginPath(); ctx.arc(x - 4, y - 4, 4, 0, 7); ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fill(); }
  function stamp(s, x, y, color, k, rot = -0.1, px = 44) {
    if (k <= 0) return;
    const sc = lerp(1.7, 1, backOut(k));
    ctx.save(); ctx.globalAlpha *= clamp(k * 2) * 0.92; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.font = F.title(px); const w = ctx.measureText(s).width + 44;
    ctx.lineWidth = 6; ctx.strokeStyle = color; ctx.strokeRect(-w / 2, -px * 0.8, w, px * 1.6);
    ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, 0, 3);
    ctx.restore();
  }
  const SRC = (s, a = 1) => strip("Source: " + s, CX, 915, 22, C.ink2, C.card, -0.006, a, F.ui(500, 22));
  function seal(cx, cy, r, big, small, t, a = 1, px = null) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(Math.sin(Math.floor(t * 12) * 0.7) * 0.02);
    ctx.beginPath(); for (let i = 0; i < 32; i++) { const an = (i / 32) * Math.PI * 2, rr2 = i % 2 ? r : r * 0.92; ctx.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2); } ctx.closePath(); pfill(C.red, 1);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.stroke();
    title(big, 0, small ? r * 0.18 : r * 0.25, px || r * 0.62, "#FFFFFF", "center", 1, r * 1.6);
    if (small) { rr(-r * 0.8, r * 0.32, r * 1.6, r * 0.34, 6); pfill(C.yellow, 0.4); txt(small, 0, r * 0.56, F.ui(700, Math.round(r * 0.18)), C.ink, "center"); }
    ctx.restore();
  }
  function stepBadge(nm, x, y, on, a = 1, r = 30) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); pfill(on ? C.red : C.creamDk, 0.5);
    txt(String(nm), x, y + r * 0.4, F.ui(700, Math.round(r * 1.13)), "#FFFFFF", "center"); ctx.restore();
  }
  function doc(cx, cy, w, h, rot, head, a = 1, hl = false) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 6); pfill(hl ? C.note : C.card, 0.9);
    txt(head, 0, -h / 2 + 44, F.ui(700, 26), hl ? C.red : C.ink, "center");
    ctx.fillStyle = C.creamDk; for (let i = 0; i < 5; i++) ctx.fillRect(-w / 2 + 24, -h / 2 + 76 + i * 26, w - 48 - (i % 2) * 40, 8);
    ctx.restore();
  }
  // a semicircle risk gauge, value 0..1, green -> amber -> red; label under it
  function gauge(cx, cy, r, v, a = 1, label = "RISK SCORE", flip = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    ctx.beginPath(); ctx.arc(0, 0, r + 26, Math.PI, 0); ctx.lineTo(r + 26, 30 + r * 0.22); ctx.lineTo(-r - 26, 30 + r * 0.22); ctx.closePath(); pfill(C.card, 1);
    const cols = [C.green, C.amber, C.red];
    cols.forEach((c, i) => { ctx.beginPath(); ctx.arc(0, 0, r, Math.PI + i * Math.PI / 3, Math.PI + (i + 1) * Math.PI / 3); ctx.lineWidth = r * 0.22; ctx.strokeStyle = c; ctx.stroke(); });
    const an = Math.PI + clamp(v) * Math.PI;
    ctx.save(); ctx.rotate(an); rr(-6, -7, r * 0.8, 14, 7); pfill(C.ink, 0.5, 0.05); ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); pfill(C.ink, 0.4);
    title(v.toFixed(2), 0, -r * 0.3, r * 0.34, v > 0.66 ? C.red : v > 0.33 ? C.amber : C.green, "center", 1, r);
    const lab = flip > 0.5 ? "VALUE SCORE" : label;
    txt(lab, 0, 18 + r * 0.17, F.ui(700, Math.round(r * 0.11)), C.ink2, "center");
    ctx.restore();
  }
  // a small paper server box
  function server(cx, cy, w, h, label, t, a = 1, color = "#9AA6B2") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    rr(-w / 2, -h / 2, w, h, 14); pfill(color, 1);
    for (let i = 0; i < 3; i++) { rr(-w / 2 + 16, -h / 2 + 16 + i * (h - 70) / 3, w - 32, (h - 70) / 3 - 8, 6); pfill("#7D8894", 0, 0.05);
      ctx.beginPath(); ctx.arc(w / 2 - 34, -h / 2 + 16 + i * (h - 70) / 3 + ((h - 70) / 3 - 8) / 2, 6, 0, 7); ctx.fillStyle = (Math.floor(t * 6) + i) % 3 ? C.green : C.yellow; ctx.fill(); }
    txt(label, 0, h / 2 - 18, F.ui(700, 26), "#FFFFFF", "center");
    ctx.restore();
  }
  // an arrow with an optional moving packet
  function arrow(x0, y0, x1, y1, t, a = 1, packet = true, color = C.ink, lw = 7) {
    if (a <= 0) return;
    const L = Math.hypot(x1 - x0, y1 - y0), an = Math.atan2(y1 - y0, x1 - x0);
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x0, y0); ctx.rotate(an);
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L - 16, 0); ctx.stroke();
    poly([[L, 0], [L - 24, -15], [L - 24, 15]]); ctx.fillStyle = color; ctx.fill();
    if (packet) { const ph = (t * 1.1) % 1; ctx.beginPath(); ctx.arc(lerp(0, L - 24, ph), 0, 10, 0, 7); pfill(C.red, 0.3, 0.05); }
    ctx.restore();
  }
  function dashed(x0, y0, x1, y1, color = C.ink2, lw = 4, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.setLineDash([12, 10]); ctx.lineWidth = lw; ctx.strokeStyle = color; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore();
  }
  // a UI card with a grey profile placeholder (allowed: a generic circle, not a figure)
  function profileCard(cx, cy, w, h, name, sub, a = 1, color = C.card) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    pcard(cx, cy, w, h, 0, color, 16, 1);
    ctx.beginPath(); ctx.arc(cx - w / 2 + 52, cy, 30, 0, 7); pfill("#B8B1A6", 0.2, 0.05);
    txt(name, cx - w / 2 + 98, cy - 4, F.ui(700, 28), C.ink, "left");
    if (sub) txt(sub, cx - w / 2 + 98, cy + 28, F.ui(500, 20), C.ink2, "left");
    ctx.restore();
  }
  function coinNug(cx, cy, r, label, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.beginPath(); for (let i = 0; i < 9; i++) { const an = i / 9 * Math.PI * 2, q = r * (0.8 + 0.25 * rnd(cx * 0.1 + i)); ctx.lineTo(cx + Math.cos(an) * q, cy + Math.sin(an) * q); } ctx.closePath(); pfill(C.amber, 0.5, 0.1);
    if (label) txt(label, cx, cy + 7, F.ui(700, 18), C.ink, "center");
    ctx.restore();
  }
  function tree(cx, cy, s, a = 1, grow = 1, color = C.green) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = "round";
    const node = (x, y, d) => {
      ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); pfill(d < 2 ? C.card : color, 0.3, 0.05); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
      if (d < 2 && grow > (d + 1) / 3) { const dx = 70 / (d + 1); [[-dx, 70], [dx, 70]].forEach(([ax, ay]) => { ctx.beginPath(); ctx.moveTo(x, y + 14); ctx.lineTo(x + ax, y + ay - 14); ctx.stroke(); node(x + ax, y + ay, d + 1); }); }
    };
    node(0, -70, 0);
    ctx.restore();
  }

  // ---------- backgrounds ----------
  const BGC = {};
  function bgMode(mode) {
    if (!BGC[mode]) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; bgDraw(mode); const g = document.createElement("canvas"); g.width = W; g.height = H; const x = g.getContext("2d"); x.drawImage(cv, 0, 0); x.drawImage(FIBRE_C, 0, 0); BGC[mode] = g; ctx.restore(); }
    ctx.drawImage(BGC[mode], 0, 0);
  }
  function bgDraw(mode) {
    if (mode === "terra") {
      const g = ctx.createRadialGradient(760, 520, 60, 760, 540, 1300);
      g.addColorStop(0, "#D27A57"); g.addColorStop(0.45, "#A44E35"); g.addColorStop(1, C.terraDk);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else if (mode === "night") {
      ctx.fillStyle = C.night; ctx.fillRect(0, 0, W, H);
      poly([[0, 0], ...tornPts(60, 0, 60, H, 40, 14, 11), [0, H]]); pfill(C.nightDk, 1, 0.12);
      poly([[W, 0], ...tornPts(W - 60, 0, W - 60, H, 40, 14, 23), [W, H]]); pfill(C.nightDk, 1, 0.12);
    } else if (mode === "rose") {
      ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
      poly([[0, 0], [W, 0], ...tornPts(W, 940, 0, 940, 50, 14, 5)]); pfill(C.rose, 1.4, 0.12);
    } else {
      ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
      poly([[0, 0], ...tornPts(60, 0, 60, H, 40, 14, 11), [0, H]]); pfill(C.creamDk, 1, 0.12);
      poly([[W, 0], ...tornPts(W - 60, 0, W - 60, H, 40, 14, 23), [W, H]]); pfill(C.creamDk, 1, 0.12);
    }
    ctx.save(); ctx.globalAlpha = 0.16; ctx.globalCompositeOperation = "overlay"; ctx.fillStyle = GRAIN; ctx.fillRect(0, 0, W, H); ctx.restore();
  }

  // a paper clock face; hand turns
  function clock(cx, cy, r, t, a = 1, color = C.ink, spd = 4) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); pfill(C.card, 0.6);
    ctx.lineWidth = r * 0.12; ctx.strokeStyle = color; ctx.stroke();
    ctx.translate(cx, cy); ctx.rotate(Math.floor(t * 12) / 12 * spd); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r * 0.7); ctx.stroke();
    ctx.restore();
  }
  // a paper on/off switch; on = 0..1
  function toggle(cx, cy, label, on, a = 1, w = 140, lpx = 28) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(cx - w / 2, cy - 30, w, 60, 30); pfill(on > 0.5 ? C.green : C.ink3, 0.5, 0.06);
    txt(on > 0.5 ? "ON" : "OFF", on > 0.5 ? cx - w * 0.16 : cx + w * 0.16, cy + 9, F.ui(700, 24), "#FFFFFF", "center");
    ctx.beginPath(); ctx.arc(lerp(cx + w / 2 - 30, cx - w / 2 + 30, 1 - on), cy, 24, 0, 7); pfill(C.card, 0.6, 0.05);
    if (label) txt(label, cx - w / 2 - 18, cy + 10, F.ui(700, lpx), on > 0.5 ? C.ink : C.ink3, "right");
    ctx.restore();
  }
  // a paper card with a header band
  function panelCard(cx, cy, w, h, head, a = 1, band = C.ink) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    rr(-w / 2, -h / 2, w, h, 16); pfill(C.card, 1);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, 60, [16, 16, 0, 0]); pfill(band, 0, 0.06);
    txt(head, 0, -h / 2 + 40, F.ui(700, 28), band === C.ink ? C.yellow : "#FFFFFF", "center");
    ctx.restore();
  }

  const FCOL = [C.lilac, C.amber, C.blue, C.teal, C.yellow, C.green, "#9AA6B2", "#7FB77E", "#E59B8F", "#C99A5B"];
  function keyG(cx, cy, s, color = C.yellow, rot = 0, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
    ctx.beginPath(); ctx.arc(-62, 0, 40, 0, Math.PI * 2); ctx.moveTo(-46, 0); ctx.arc(-62, 0, 16, 0, Math.PI * 2, true);
    ctx.moveTo(-26, -11); ctx.lineTo(98, -11); ctx.lineTo(98, 40); ctx.lineTo(76, 40); ctx.lineTo(76, 11); ctx.lineTo(58, 11); ctx.lineTo(58, 32); ctx.lineTo(38, 32); ctx.lineTo(38, 11); ctx.lineTo(-26, 11); ctx.closePath();
    pfill(color, 0.8, 0.12); ctx.restore();
  }
  function lock(cx, cy, s, color = C.green, a = 1, open = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.save(); ctx.translate(20, -12); ctx.rotate(0.6 * open); ctx.translate(-20, 12); ctx.lineWidth = 10; ctx.strokeStyle = C.ink2; ctx.beginPath(); ctx.arc(0, -12, 20, Math.PI, 2 * Math.PI); ctx.stroke(); ctx.restore();
    rr(-32, -12, 64, 50, 9); pfill(color, 0.6, 0.06); ctx.beginPath(); ctx.arc(0, 10, 7, 0, 7); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.restore();
  }
  function lens(cx, cy, r, rot = 0.7, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.save(); ctx.rotate(rot); rr(r - 2, -13, r * 1.05, 26, 12); pfill(C.ink, 1); ctx.restore();
    ctx.shadowColor = "rgba(45,22,10,0.35)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 6; ctx.lineWidth = Math.max(9, r * 0.17); ctx.strokeStyle = C.red; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.shadowColor = "transparent"; ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fill(); ctx.restore();
  }
  function payCard(cx, cy, w, rot, t, a = 1, color = C.blue, label = "", state = 0) {   // state 1 ok, -1 declined
    if (a <= 0) return; const h = w * 0.63;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, w * 0.06); pfill(color, 0.9); rr(-w * 0.41, -h * 0.2, w * 0.16, h * 0.22, 5); pfill("#E8C46A", 0.2, 0.05);
    ctx.fillStyle = "rgba(255,255,255,0.6)"; for (let i = 0; i < 4; i++) ctx.fillRect(-w * 0.41 + i * w * 0.2, h * 0.16, w * 0.15, h * 0.07);
    if (label) txt(label, w * 0.42, -h * 0.26, F.title(Math.round(w * 0.13)), "#FFFFFF", "right");
    ctx.restore(); if (state > 0) check(cx + w * 0.42, cy - h * 0.4, w / 330, C.green, 1); if (state < 0) cross(cx + w * 0.42, cy - h * 0.4, w * 0.13, 1);
  }
  function coupon(cx, cy, w, rot, a = 1, top = "WELCOME", bot = "BONUS") {
    if (a <= 0) return; const h = w * 0.55;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, w * 0.03); pfill(C.yellow, 1); ctx.setLineDash([w * 0.03, w * 0.025]); ctx.strokeStyle = C.ink2; ctx.lineWidth = Math.max(2, w * 0.01); ctx.strokeRect(-w * 0.46, -h * 0.41, w * 0.92, h * 0.82); ctx.setLineDash([]);
    if (w > 70) { txt(top, 0, -h * 0.03, F.title(Math.round(w * 0.17)), C.ink, "center"); txt(bot, 0, h * 0.3, F.title(Math.round(w * 0.17)), C.red, "center"); } else txt("%", 0, h * 0.26, F.title(Math.round(w * 0.5)), C.red, "center");
    ctx.restore();
  }
  // an identity card with a grey photo placeholder and text bars (never a figure)
  function idc(cx, cy, w, rot, a = 1, name = "", tint = C.card, seed = 1) {
    if (a <= 0) return; const h = w * 0.62;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, w * 0.05); pfill(tint, 0.8); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h * 0.2, [w * 0.05, w * 0.05, 0, 0]); pfill(FCOL[Math.floor(rnd(seed) * 10)], 0, 0.06);
    ctx.beginPath(); ctx.arc(-w * 0.28, h * 0.13, w * 0.13, 0, 7); ctx.fillStyle = "#B8B1A6"; ctx.fill();
    if (name) txt(name, -w * 0.08, h * 0.08, F.ui(700, Math.round(w * 0.1)), C.ink, "left"); else { ctx.fillStyle = C.ink3; ctx.fillRect(-w * 0.08, 0, w * (0.3 + 0.15 * rnd(seed + 3)), h * 0.09); }
    ctx.fillStyle = C.creamDk; ctx.fillRect(-w * 0.08, h * 0.18, w * 0.45, h * 0.07); ctx.fillRect(-w * 0.08, h * 0.31, w * 0.32, h * 0.07); ctx.restore();
  }
  // panel with header band
  function panel(cx, cy, w, h, head, t, a = 1, band = C.ink, bg = C.card, seed = 5) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, seed + cx, 1.2));
    rr(-w / 2, -h / 2, w, h, 16); pfill(bg, 1); tape(-w / 2 + 16, -h / 2 + 8, 90, -0.7);
    if (head) { ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, 58, [16, 16, 0, 0]); pfill(band, 0, 0.06); txt(head, 0, -h / 2 + 39, F.ui(700, 27), band === C.ink ? C.yellow : "#FFFFFF", "center"); }
    ctx.restore();
  }
  // ================= iGaming Myths vs Reality: scene library (no characters, full-width 16:9 stage x 110-1810, y 300-890) =================
  // Every voice line has one scene: [section, text, "HEAD 1|HEAD 2", [visual, options], {src, bg, m, pause}].
  // In options, q / xq / bq are cue words from that line (an element appears when the word is spoken).
  const SC = EP.lines.map((l, i) => ({ i, id: "L" + i, sec: l[0], head: (l[2] || "").split("|"), v: l[3][0], o: l[3][1] || {}, x: l[4] || {}, bg: (l[4] || {}).bg || "cream" }));
  SC.forEach(({ o }) => { const inherit = (A, get, set) => { let q = null; (A || []).forEach((x) => { const own = get(x); if (own) q = own; else if (q) set(x, q); }); }; if (Array.isArray(o.items)) inherit(o.items.filter((x) => x && typeof x === "object"), (x) => x.q, (x, q) => (x.q = q)); ["a", "b"].forEach((k) => o[k] && Array.isArray(o[k].l) && inherit(o[k].l, (x) => x[1], (x, q) => (x[1] = q))); });
  const sceneStart = (n) => (n === 0 ? 0 : lines[n].t0 - 0.3), sceneEnd = (n) => (n < SC.length - 1 ? sceneStart(n + 1) : DUR);
  const cue = (n, w, lead = 0.16) => { const [q, k] = String(w).split("#"), all = lines[n].words.filter((x) => x.w.toLowerCase().replace(/^[^a-z0-9£€$]+/, "").startsWith(q.toLowerCase())), hit = all[(+k || 1) - 1]; if (!hit) { console.error("CUE MISSING", EP.n, n, w, "|", EP.lines[n][1].slice(0, 60)); return lines[n].t0 + lines[n].d * 0.5; } return hit.t0 - lead; };
  const jit = (t, seed, amp, fn) => { ctx.save(); ctx.translate(...boil(t, seed, amp)); fn(); ctx.restore(); };
  const fitPx = (s, px, mw, f = F.title) => { while (px > 16 && measure(s, f(px)) > mw) px -= 2; return px; };
  const T = (s, x, y, px, col = C.ink, mw = 2000, al = "center", a = 1) => txt(s, x, y, F.title(fitPx(s, px, mw)), col, al, a);
  const U = (s, x, y, px, col = C.ink2, mw = 2000, al = "center", a = 1, w = 600) => txt(s, x, y, F.ui(w, fitPx(s, px, mw, (p) => F.ui(w, p))), col, al, a);
  function wrap(s, mw, font) { const out = []; let cur = ""; s.split(" ").forEach((w) => { const n = cur ? cur + " " + w : w; if (measure(n, font) > mw && cur) { out.push(cur); cur = w; } else cur = n; }); out.push(cur); return out; }
  function para(s, x, y, px, mw, col = C.ink2, al = "center", a = 1) { const f = F.ui(600, px), L = wrap(s, mw, f); L.forEach((l, i) => txt(l, x, y + i * px * 1.18, f, col, al, a)); return L.length; }
  const block = (s, x, y, px, bg = C.red, a = 1, rot = -0.015, col = "#FFFFFF", mw = 1600) => { if (a > 0) { px = fitPx(s, px, mw); ctx.save(); arrive(a, x, y); strip(s, x, y, px, col, bg, rot, a, F.title(px)); ctx.restore(); } };
  const EX = (x, y, a = 1) => strip("example", x, y, 22, C.ink2, C.note, 0.03, a, F.ui(600, 22));
  const PAL = [C.blue, C.teal, C.amber, C.lilac, C.green, "#E59B8F", "#C99A5B", "#7FB77E"];
  const DARK = (c) => c === C.ink || c === C.red || c === C.teal || c === C.green || c === "#4B68B8";
  const money = (n) => n.toLocaleString("en-US");
  const loopArrow = (cx, cy, r, t, col = C.amber, spd = 4) => { ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * spd); ctx.lineWidth = r * 0.24; ctx.strokeStyle = col; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(0, 0, r, 0.3, Math.PI * 1.75); ctx.stroke(); ctx.rotate(Math.PI * 1.75); poly([[r - r * 0.34, 0], [r + r * 0.34, 0], [r, r * 0.42]]); pfill(col, 0.2, 0.04); ctx.restore(); };

  // ---------- icons, about 130 px wide at s = 1; each one moves a little ----------
  const SY = [["7", C.red], ["★", C.amber], ["◆", C.blue], ["♣", C.green], ["♥", C.red], ["♠", C.ink]];
  const IC = {
    slot: (t) => { rr(-64, -44, 128, 88, 14); pfill(C.red, 0.8); [-1, 0, 1].forEach((r) => { rr(r * 39 - 17, -32, 34, 64, 6); ctx.fillStyle = "#FFF"; ctx.fill(); const s = SY[(Math.floor(t * 3 + r * 1.7) % 6 + 6) % 6]; txt(s[0], r * 39, 15, F.title(38), s[1], "center"); }); },
    cards: (t) => { [["♠", C.ink], ["♥", C.red], ["♦", C.red]].forEach(([q, k], j) => { ctx.save(); ctx.rotate((j - 1) * (0.24 + 0.03 * Math.sin(t * 3))); ctx.translate((j - 1) * 30, 0); rr(-27, -42, 54, 84, 8); pfill("#FFF", 0.7); txt(q, 0, 17, F.ui(700, 46), k, "center"); ctx.restore(); }); },
    wheel: (t) => { ctx.save(); ctx.rotate(t * 1.2); for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 60, i * Math.PI / 6, (i + 1) * Math.PI / 6); ctx.closePath(); ctx.fillStyle = i % 2 ? C.ink : C.red; ctx.fill(); } ctx.restore(); ctx.beginPath(); ctx.arc(0, 0, 60, 0, 7); ctx.lineWidth = 8; ctx.strokeStyle = C.amber; ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 24, 0, 7); pfill(C.amber, 0.3); ctx.beginPath(); ctx.arc(Math.cos(-t * 2) * 45, Math.sin(-t * 2) * 45, 7, 0, 7); ctx.fillStyle = "#FFF"; ctx.fill(); },
    coin: (t) => { [0, 1, 2].forEach((i) => { const y = 32 - i * 24 + 3 * Math.sin(t * 4 + i); ctx.beginPath(); ctx.ellipse(0, y + 9, 52, 20, 0, 0, 7); pfill("#C99A12", 0.5); ctx.beginPath(); ctx.ellipse(0, y, 52, 20, 0, 0, 7); pfill(C.yellow, 0.2); }); txt("€", 0, -8 + 3 * Math.sin(t * 4 + 2), F.ui(700, 28), C.ink, "center"); },
    bill: (t) => { [0, 1].forEach((i) => { ctx.save(); ctx.rotate(-0.1 + i * 0.16 + 0.02 * Math.sin(t * 3)); rr(-62, -34, 124, 68, 6); pfill(i ? "#8CC7A2" : "#6FB08A", 0.6); ctx.restore(); }); txt("€", 0, 17, F.title(46), "#FFF", "center"); },
    coupon: (t) => { ctx.rotate(0.03 * Math.sin(t * 3)); coupon(0, 0, 138, -0.08, 1); },
    lock: (t) => lock(0, 6, 1.5, C.green, 1), unlock: (t) => lock(0, 6, 1.5, C.red, 1, 1),
    key: (t) => keyG(-12, 0, 0.75, C.yellow, -0.35 + 0.08 * Math.sin(t * 3)),
    server: (t) => { rr(-48, -60, 96, 120, 10); pfill(C.ink, 0.8); for (let i = 0; i < 3; i++) { rr(-38, -50 + i * 36, 76, 28, 5); pfill("#4A443E", 0, 0.05); for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(-26 + j * 14, -36 + i * 36, 4.5, 0, 7); ctx.fillStyle = (Math.floor(t * 6) + i + j) % 3 ? C.green : C.yellow; ctx.fill(); } } },
    doc: (t) => { [1, 0].forEach((i) => { ctx.save(); ctx.translate(i * 12, -i * 8); rr(-44, -58, 88, 116, 6); pfill(i ? C.creamDk : "#FFF", 0.7); ctx.restore(); }); ctx.fillStyle = C.ink3; for (let i = 0; i < 5; i++) ctx.fillRect(-32, -42 + i * 18, 64 * (i < (t * 2) % 6 ? 1 : 0.4) * (i % 2 ? 0.8 : 1), 7); ctx.beginPath(); ctx.arc(24, 42, 15, 0, 7); pfill(C.red, 0.4); },
    clock: (t) => clock(0, 0, 58, t, 1, C.ink, 4),
    bell: (t) => { ctx.rotate(Math.sin(t * 14) * 0.12); ctx.beginPath(); ctx.moveTo(-44, 26); ctx.quadraticCurveTo(-42, -52, 0, -54); ctx.quadraticCurveTo(42, -52, 44, 26); ctx.lineTo(54, 36); ctx.lineTo(-54, 36); ctx.closePath(); pfill(C.red, 0.7); ctx.beginPath(); ctx.arc(0, 46, 12, 0, 7); pfill(C.red, 0.3); },
    lens: (t) => lens(-10 + 6 * Math.sin(t * 2), -10 + 4 * Math.cos(t * 2), 40, 0.8, 1),
    chart: (t) => { rr(-64, -54, 128, 108, 10); pfill("#FFF", 0.7); [0.35, 0.5, 0.65, 0.9].forEach((h, i) => { const q = h * (0.9 + 0.1 * Math.sin(t * 3 + i)); ctx.fillStyle = PAL[i]; ctx.fillRect(-50 + i * 27, 42 - q * 84, 19, q * 84); }); },
    down: (t) => { rr(-64, -54, 128, 108, 10); pfill("#FFF", 0.7); ctx.lineWidth = 9; ctx.strokeStyle = C.red; ctx.lineJoin = ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-48, -34); ctx.lineTo(-16, -8); ctx.lineTo(6, -18); ctx.lineTo(40, 30 + 3 * Math.sin(t * 5)); ctx.stroke(); },
    up: (t) => { rr(-64, -54, 128, 108, 10); pfill("#FFF", 0.7); ctx.lineWidth = 9; ctx.strokeStyle = C.green; ctx.lineJoin = ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-48, 34); ctx.lineTo(-16, 8); ctx.lineTo(6, 16); ctx.lineTo(42, -32 + 3 * Math.sin(t * 5)); ctx.stroke(); },
    head: (t) => { ctx.lineWidth = 15; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 4, 46, Math.PI, 0); ctx.stroke(); [-1, 1].forEach((s) => { rr(s * 46 - 15, -2, 30, 48, 10); pfill(C.blue, 0.5); }); ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(8, 36, 34, 0.2, 1.4); ctx.stroke(); ctx.beginPath(); ctx.arc(8, 68, 8, 0, 7); ctx.fillStyle = Math.floor(t * 4) % 2 ? C.red : C.ink; ctx.fill(); },
    card: (t) => payCard(0, 0, 136, -0.07 + 0.02 * Math.sin(t * 3), t, 1, C.blue),
    plug: (t) => { const d = 7 + 7 * Math.sin(t * 3); rr(-66 - d, -24, 52, 48, 10); pfill(C.ink, 0.6); ctx.fillStyle = C.ink2; ctx.fillRect(-14 - d, -15, 18, 8); ctx.fillRect(-14 - d, 7, 18, 8); rr(14 + d, -28, 52, 56, 10); pfill(C.amber, 0.6); },
    globe: (t) => { ctx.beginPath(); ctx.arc(0, 0, 58, 0, 7); pfill(C.blue, 0.7); ctx.save(); ctx.clip(); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,0.75)"; for (let i = 0; i < 4; i++) { const w = Math.cos((t * 0.6 + i * Math.PI / 4) % Math.PI) * 58; ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(w), 58, 0, 0, 7); ctx.stroke(); } [-28, 0, 28].forEach((y) => { ctx.beginPath(); ctx.moveTo(-60, y); ctx.lineTo(60, y); ctx.stroke(); }); ctx.restore(); },
    ball: (t) => { ctx.beginPath(); ctx.arc(0, 0, 54, 0, 7); pfill("#FFF", 0.8); ctx.save(); ctx.clip(); ctx.rotate(t * 0.9); const p5 = (x, y, r, o) => { poly([0, 1, 2, 3, 4].map((k) => [x + Math.cos(k * 1.2566 + o) * r, y + Math.sin(k * 1.2566 + o) * r])); ctx.fillStyle = C.ink; ctx.fill(); }; p5(0, 0, 20, -1.57); for (let k = 0; k < 5; k++) p5(Math.cos(k * 1.2566 - 1.57) * 50, Math.sin(k * 1.2566 - 1.57) * 50, 17, 1.57); ctx.restore(); },
    trophy: (t) => { ctx.lineWidth = 9; ctx.strokeStyle = C.amber; [-1, 1].forEach((s) => { ctx.beginPath(); ctx.arc(s * 40, -28, 19, 0, 7); ctx.stroke(); }); poly([[-40, -56], [40, -56], [30, 0], [10, 18], [-10, 18], [-30, 0]]); pfill(C.yellow, 0.7); rr(-7, 16, 14, 22, 2); pfill(C.amber, 0.2); rr(-32, 36, 64, 20, 5); pfill(C.ink, 0.5); txt("★", 0, -14 + Math.sin(t * 4) * 2, F.ui(700, 36), C.red, "center"); },
    bag: (t) => { ctx.rotate(0.03 * Math.sin(t * 3)); ctx.beginPath(); ctx.moveTo(-18, -38); ctx.bezierCurveTo(-76, 0, -70, 58, 0, 58); ctx.bezierCurveTo(70, 58, 76, 0, 18, -38); ctx.closePath(); pfill("#C99A5B", 0.8); poly([[-26, -58], [26, -58], [18, -38], [-18, -38]]); pfill("#A97C42", 0.4); txt("€", 0, 34, F.title(56), C.ink, "center"); },
    gear: (t) => { [[-18, -12, 40, 1], [34, 30, 26, -1.5]].forEach(([x, y, r, d]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(t * d); ctx.beginPath(); for (let i = 0; i < 32; i++) { const q = i % 4 < 2 ? r : r * 0.78; ctx.lineTo(Math.cos(i / 32 * 6.283) * q, Math.sin(i / 32 * 6.283) * q); } ctx.closePath(); pfill(d > 0 ? C.ink2 : C.amber, 0.6); ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, 7); ctx.fillStyle = C.card; ctx.fill(); ctx.restore(); }); },
    eye: (t) => { const b = (t % 3) < 0.15 ? 0.15 : 1; ctx.beginPath(); ctx.ellipse(0, 0, 64, 38 * b, 0, 0, 7); pfill("#FFF", 0.8); ctx.save(); ctx.clip(); ctx.beginPath(); ctx.arc(10 * Math.sin(t * 1.5), 0, 24, 0, 7); ctx.fillStyle = C.teal; ctx.fill(); ctx.beginPath(); ctx.arc(10 * Math.sin(t * 1.5), 0, 11, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore(); },
    bolt: (t) => { const s = 1 + 0.05 * Math.sin(t * 8); ctx.scale(s, s); poly([[12, -62], [-38, 10], [-4, 10], [-14, 62], [40, -14], [4, -14]]); pfill(C.yellow, 0.8); },
    chat: (t) => { rr(-64, -50, 92, 56, 16); pfill(C.blue, 0.6); rr(-26, -4, 92, 56, 16); pfill("#FFF", 0.7); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-2 + i * 22, 24 - 4 * Math.max(0, Math.sin(t * 6 - i)), 6, 0, 7); ctx.fillStyle = C.ink3; ctx.fill(); } },
    shield: (t) => { ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(50, -42); ctx.quadraticCurveTo(52, 30, 0, 62); ctx.quadraticCurveTo(-52, 30, -50, -42); ctx.closePath(); pfill(C.green, 0.8); check(0, 2, 0.85 + 0.03 * Math.sin(t * 4), "#FFF", 1); },
    door: (t) => { rr(-42, -62, 84, 124, 6); pfill("#6B4127", 0.8); rr(-32, -52, 64, 46, 4); pfill("#7D5033", 0); rr(-32, 4, 64, 48, 4); pfill("#7D5033", 0); ctx.beginPath(); ctx.arc(28, 0, 6, 0, 7); ctx.fillStyle = C.yellow; ctx.fill(); },
    tag: (t) => { ctx.rotate(-0.1 + 0.06 * Math.sin(t * 3)); poly([[-62, 0], [-34, -36], [62, -36], [62, 36], [-34, 36]]); pfill(C.amber, 0.7); ctx.beginPath(); ctx.arc(-36, 0, 8, 0, 7); ctx.fillStyle = C.card; ctx.fill(); txt("%", 16, 20, F.title(54), C.ink, "center"); },
    box: (t) => { rr(-56, -32, 112, 88, 6); pfill("#C99A5B", 0.8); poly([[-56, -32], [-66, -58], [-4, -50], [0, -32]]); pfill("#D9B07A", 0.4); poly([[56, -32], [66, -58], [4, -50], [0, -32]]); pfill("#D9B07A", 0.4); rr(-12, -32, 24, 88, 0); ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fill(); },
    brain: (t) => { rr(-46, -46, 92, 92, 14); pfill(C.ink, 0.8); txt("AI", 0, 19, F.title(54), C.yellow, "center"); for (let i = 0; i < 4; i++) { const on = Math.floor(t * 5 + i) % 2; ctx.fillStyle = on ? C.green : C.ink3; [[-34 + i * 22, -62, 8, 14], [-34 + i * 22, 48, 8, 14], [-62, -34 + i * 22, 14, 8], [48, -34 + i * 22, 14, 8]].forEach((q) => ctx.fillRect(...q)); } },
    wrench: (t) => { ctx.rotate(0.7 + 0.14 * Math.sin(t * 4)); rr(-13, -28, 26, 92, 10); pfill(C.ink2, 0.7); ctx.beginPath(); ctx.arc(0, -40, 31, -0.95, Math.PI + 0.95); ctx.lineTo(-10, -44); ctx.lineTo(10, -44); ctx.closePath(); pfill(C.ink2, 0.4); },
    flag: (t) => { rr(-48, -62, 10, 124, 4); pfill(C.ink, 0.5); const w = (x) => 6 * Math.sin(t * 5 + x * 0.08); ctx.beginPath(); ctx.moveTo(-38, -56); for (let x = 0; x <= 92; x += 8) ctx.lineTo(-38 + x, -56 + w(x)); for (let x = 92; x >= 0; x -= 8) ctx.lineTo(-38 + x, 6 + w(x)); ctx.closePath(); pfill(C.red, 0.6); },
    magnet: (t) => { ctx.rotate(0.05 * Math.sin(t * 4)); ctx.lineWidth = 30; ctx.strokeStyle = C.red; ctx.beginPath(); ctx.arc(0, -4, 36, 0, Math.PI, false); ctx.stroke(); [-1, 1].forEach((s) => { rr(s * 36 - 15, -52, 30, 50, 2); pfill(C.red, 0.2); rr(s * 36 - 15, -58, 30, 22, 2); pfill("#FFF", 0.2); }); },
    phone: (t) => phone(0, 0, 76, 130, 0.05, 1, (w, h) => { ctx.fillStyle = C.teal; ctx.fillRect(-w, -h, w * 2, h * 2); for (let i = 0; i < 6; i++) { rr(-24 + (i % 2) * 26, -32 + Math.floor(i / 2) * 28, 22, 22, 4); ctx.fillStyle = PAL[(i + Math.floor(t * 2)) % 8]; ctx.fill(); } }),
    db: (t) => { [2, 1, 0].forEach((i) => { const y = -30 + i * 32; ctx.beginPath(); ctx.ellipse(0, y + 14, 54, 18, 0, 0, 7); ctx.rect(-54, y, 108, 14); pfill(["#5C7FD8", C.lilac, C.blue][i], 0.3); ctx.beginPath(); ctx.ellipse(0, y, 54, 18, 0, 0, 7); pfill(["#8FAAF0", "#CDBDF6", "#8FAAF0"][i], 0.1); }); ctx.beginPath(); ctx.arc(36, -14 + 32 * (Math.floor(t * 3) % 3), 5, 0, 7); ctx.fillStyle = C.yellow; ctx.fill(); },
    cal: (t) => { rr(-56, -52, 112, 108, 10); pfill("#FFF", 0.7); ctx.beginPath(); ctx.roundRect(-56, -52, 112, 30, [10, 10, 0, 0]); pfill(C.red, 0); for (let i = 0; i < 12; i++) { ctx.fillStyle = i < (t * 4) % 14 ? C.green : C.creamDk; ctx.fillRect(-44 + (i % 4) * 24, -12 + Math.floor(i / 4) * 22, 16, 14); } },
    heart: (t) => { const s = 1 + 0.07 * Math.max(0, Math.sin(t * 5)); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 50); ctx.bezierCurveTo(-90, -14, -44, -70, 0, -26); ctx.bezierCurveTo(44, -70, 90, -14, 0, 50); pfill(C.red, 0.8); },
    horn: (t) => { ctx.rotate(-0.15 + 0.05 * Math.sin(t * 8)); poly([[-40, -18], [34, -50], [34, 50], [-40, 18]]); pfill(C.amber, 0.7); rr(-62, -18, 26, 36, 6); pfill(C.ink, 0.4); rr(-32, 18, 18, 36, 5); pfill(C.ink2, 0.3); ctx.lineWidth = 7; ctx.strokeStyle = C.red; [0, 1].forEach((i) => { if (Math.floor(t * 4) % 3 > i - 1) { ctx.beginPath(); ctx.arc(34, 0, 26 + i * 17, -0.6, 0.6); ctx.stroke(); } }); },
    acct: (t) => idc(0, 0, 138, -0.04 + 0.02 * Math.sin(t * 3), 1, "", C.card, 4),
    dial: (t) => { ctx.translate(0, 24); [C.green, C.amber, C.red].forEach((c, i) => { ctx.beginPath(); ctx.arc(0, 0, 50, Math.PI + i * Math.PI / 3, Math.PI + (i + 1) * Math.PI / 3); ctx.lineWidth = 22; ctx.strokeStyle = c; ctx.stroke(); }); ctx.save(); ctx.rotate(Math.PI * 1.55 + 0.35 * Math.sin(t * 2)); rr(0, -5, 52, 10, 5); pfill(C.ink, 0.3); ctx.restore(); ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); },
    house: (t) => { rr(-46, -16, 92, 72, 4); pfill(C.card, 0.7); poly([[-62, -12], [0, -62], [62, -12]]); pfill(C.red, 0.6); rr(-14, 12, 28, 44, 3); pfill("#6B4127", 0.2); ctx.fillStyle = Math.floor(t * 2) % 3 ? C.yellow : C.creamDk; ctx.fillRect(22, 0, 16, 16); ctx.fillRect(-38, 0, 16, 16); },
    wallet: (t) => { rr(-60, -40, 120, 88, 14); pfill(C.teal, 0.8); rr(-50, -56 + 3 * Math.sin(t * 3), 92, 40, 5); pfill("#8CC7A2", 0.3); rr(-60, -28, 120, 76, 14); pfill("#35797A", 0.3); rr(26, -6, 40, 30, 10); pfill(C.yellow, 0.4); },
    pipe: (t) => { ctx.lineWidth = 34; ctx.strokeStyle = C.ink2; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-62, -28); ctx.lineTo(0, -28); ctx.lineTo(0, 32); ctx.lineTo(62, 32); ctx.stroke(); for (let i = 0; i < 4; i++) { const k = (t * 0.6 + i / 4) % 1, d = k * 184, [x, y] = d < 62 ? [-62 + d, -28] : d < 122 ? [0, -28 + d - 62] : [d - 122, 32]; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fillStyle = C.yellow; ctx.fill(); } },
    x: (t) => cross(0, 0, 52 + 2 * Math.sin(t * 5), 1), ok: (t) => check(0, 0, 1.6 + 0.05 * Math.sin(t * 5), C.green, 1),
    q: (t) => { ctx.rotate(0.08 * Math.sin(t * 3)); title("?", 0, 56, 150, C.yellow, "center", 1, 200); }
  };
  function icon(n, x, y, s, t, a = 1) { if (a <= 0) return; if (!IC[n]) { console.error("ICON MISSING", n); return; } ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); arrive(a, x, y); ctx.translate(x, y + 3 * Math.sin(t * 2 + x)); ctx.scale(s, s); IC[n](t); ctx.restore(); }

  const slot = (x, y, w, h, t, S, k) => { const a = clamp((t - S.t0 - 0.15) * 3) * (k > 0 ? 0 : 1); if (a <= 0) return; ctx.save(); ctx.globalAlpha *= 0.55 * a; ctx.setLineDash([18, 13]); ctx.lineDashOffset = -Math.floor(t * 12) * 2; ctx.lineWidth = 5; ctx.strokeStyle = S && SC[S.n].bg === "rose" ? "#FFF1E6" : C.ink3; rr(x - w / 2, y - h / 2, w, h, 18); ctx.stroke(); ctx.restore(); };
  function dicon(n, x, y, s, t, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a) * 0.62; ctx.beginPath(); ctx.arc(x, y + 3 * Math.sin(t * 2 + x), 88 * s * clamp(a), 0, 7); ctx.fillStyle = C.card; ctx.fill(); ctx.restore(); icon(n, x, y, s, t, a); }
  // ---------- visuals ----------
  const V = {};
  // appear time of item i: on its cue word, or staggered at the scene start
  const at = (S, q, i) => (q ? Math.max(S.t0 + 0.05, cue(S.n, q)) : S.t0 + 0.05 + i * 0.13);
  const after = (t, S, q, d = 0.3) => (q ? Math.max(0, pop(t, cue(S.n, q), d)) : 0);
  // big panels side by side: items [{l, s, i, q, c, x: 1|-1, xq}]
  V.cards = (t, S, o) => {
    const n = o.items.length, gap = 46, w = Math.min(n === 1 ? 1100 : n === 2 ? 800 : 560, (1700 - gap * (n - 1)) / n), h = o.b ? 440 : 540, cy = o.b ? 535 : 590, x0 = 960 - (n * w + (n - 1) * gap) / 2 + w / 2;
    o.items.forEach((it, i) => {
      const x = x0 + i * (w + gap), k = pop(t, i === 0 && !o.wait ? S.t0 + 0.04 : at(S, it.q, i), 0.34), col = it.c || PAL[(S.n + i * 2) % 8]; if (k <= 0) { slot(x, cy, w - 10, h - 10, t, S, 0); return; }
      const lit = it.q && t > cue(S.n, it.q) && t < cue(S.n, it.q) + 1.3 ? 1 : 0;
      jit(t, 40 + i, lit ? 3 : 1.3, () => {
        ctx.save(); ctx.globalAlpha *= clamp(k); arrive(k, x, cy); ctx.translate(x, cy); ctx.rotate((rnd(S.n * 3 + i) - 0.5) * 0.022);
        rr(-w / 2, -h / 2, w, h, 20); pfill(C.card, 1.2); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h * 0.56, [20, 20, 0, 0]); pfill(col, 0, 0.12); tape(0, -h / 2, 130, 0.03 * (i % 2 ? 1 : -1));
        dicon(it.i, 0, -h * 0.215, Math.min(1.45, w / 290) * (o.b ? 0.8 : 1), t);
        const ly = it.s ? h * 0.215 : h * 0.3; T(it.l, 0, ly, 68, C.ink, w - 50); if (it.s) para(it.s, 0, ly + 50, n > 3 ? 29 : 34, w - 56, C.ink2);
        ctx.restore();
        const xk = it.x ? (it.xq ? after(t, S, it.xq) : seg(t, at(S, it.q, i) + 0.3, at(S, it.q, i) + 0.55)) : 0; if (it.x && xk > 0) { ctx.save(); ctx.globalAlpha *= clamp(xk); ctx.beginPath(); ctx.arc(x + w / 2 - 46, cy - h / 2 + 46, 54, 0, 7); pfill(C.card, 0.8); ctx.restore(); } if (it.x > 0) check(x + w / 2 - 46, cy - h / 2 + 46, 0.95, C.green, xk); else if (it.x < 0) cross(x + w / 2 - 46, cy - h / 2 + 46, 34, xk);
      });
    });
    if (o.b) block(o.b, 960, 838, 74, o.bc || C.ink, o.bq ? after(t, S, o.bq) : pop(t, S.t0 + 0.4), -0.008, o.bc ? "#FFFFFF" : C.yellow);
  };
  // a process: boxes with arrows and moving packets; items [{l, s, i, q}], bad = index of the broken step on badq
  V.flow = (t, S, o) => {
    const n = o.items.length, gap = n > 5 ? 34 : 64, w = (1700 - gap * (n - 1)) / n, h = o.b ? 400 : 480, cy = o.b ? 525 : 590, bq = o.badq ? after(t, S, o.badq) : 0;
    o.items.forEach((it, i) => {
      const x = 110 + w / 2 + i * (w + gap), k = pop(t, S.t0 + 0.05 + i * 0.1, 0.3), lit = it.q ? clamp((t - cue(S.n, it.q)) * 6) : k, hot = bq > 0 && i === o.bad; if (k <= 0) return;
      if (i) { const ax = x - w / 2 - gap + 3, ok = it.q ? lit > 0 : true; arrow(ax, cy, x - w / 2 - 3, cy, t + i * 0.3, clamp(k), ok && !(bq > 0 && i >= o.bad), hot ? C.red : ok ? C.ink : C.ink3, 7); }
      jit(t, 60 + i, hot ? 6 : 1.3, () => {
        pcard(x, cy, w, h, 0, hot ? "#FBD6CC" : lit > 0 ? C.card : C.card2, 18, k); ctx.save(); ctx.globalAlpha *= clamp(k) * (lit > 0 ? 1 : 0.42);
        ctx.beginPath(); ctx.roundRect(x - w / 2, cy - h / 2, w, h * 0.56, [18, 18, 0, 0]); pfill(hot ? C.red : lit > 0 ? PAL[(S.n + i) % 8] : C.creamDk, 0, 0.1);
        dicon(it.i, x, cy - h * 0.215, Math.min(o.b ? 1.1 : 1.32, w / 205), t + (lit > 0 ? 0 : 0)); T(it.l, x, cy + h * (it.s ? 0.22 : 0.31), 58, hot ? C.red : C.ink, w - 26); if (it.s) para(it.s, x, cy + h * 0.33, n > 5 ? 23 : 27, w - 26);
        ctx.restore(); stepBadge(i + 1, x - w / 2 + 14, cy - h / 2 + 8, lit > 0, k, 28);
        if (hot) cross(x, cy - h * 0.2, 62, bq);
      });
    });
    if (o.b) block(o.b, 960, 828, 82, o.bc || C.red, o.bq ? after(t, S, o.bq) : pop(t, S.t0 + 0.5), -0.008);
    if (o.ex) EX(1740, 890);
  };
  // one or two giant numbers: [{v, pre, suf, dec, l, i, q, c}]
  V.nums = (t, S, o) => {
    const n = o.items.length, w = n === 1 ? 1400 : n === 2 ? 810 : 540, gap = n === 2 ? 60 : 40, x0 = 960 - (n * w + (n - 1) * gap) / 2 + w / 2;
    o.items.forEach((it, i) => {
      const x = x0 + i * (w + gap), st = at(S, it.q, i), early = i === 0 ? S.t0 + 0.04 : Math.min(st, S.t0 + 0.3), k = pop(t, early, 0.34), g = seg(t, st, st + 0.8), val = it.v * inOut(g), s = it.d || (t < st) ? it.d || "?" : (it.pre || "") + (it.dec ? val.toFixed(it.dec) : money(Math.round(val))) + (it.suf || ""), bgc = it.c || (i % 2 ? C.red : C.ink);
      jit(t, 70 + i, 1.4, () => {
        pcard(x, 590, w, 540, (i % 2 ? 1 : -1) * 0.006, bgc, 24, k); if (k <= 0) return;
        ctx.save(); rr(x - w / 2, 320, w, 540, 24); ctx.clip(); for (let j = 0; j < (n === 1 ? 14 : 8); j++) { const ph = (t * 0.28 + rnd(j + i * 9)) % 1; ctx.save(); ctx.globalAlpha = 0.16; ctx.translate(x - w / 2 + w * rnd(j * 3.3 + i), lerp(290, 900, ph)); ctx.rotate(t + j); ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore(); } ctx.restore();
        const ix = it.i && n === 1; if (it.i) dicon(it.i, ix ? x - w / 2 + 230 : x, ix ? 590 : 430, ix ? 1.9 : 1.0, t, k);
        const cx = ix ? x + 170 : x, mw = ix ? w - 480 : w - 70; title(s, cx, it.i && n > 1 ? 690 : 650, n === 1 ? 250 : 190, bgc === C.red || bgc === C.teal || bgc === C.green ? "#FFFFFF" : C.yellow, "center", clamp(k), mw); if (it.l) para(it.l, cx, it.i && n > 1 ? 760 : 745, n === 1 ? 46 : 38, mw, "#FFF6E8");
      });
    });
    if (o.ex) EX(960 + (n * w + (n - 1) * gap) / 2 - 60, 880);
  };
  // vertical bars: items [{l, v, d, q, c}]; max scales the height
  V.bars = (t, S, o) => {
    panelC(960, 590, 1700, 570, t, S); const n = o.items.length, mx = o.max || Math.max(...o.items.map((x) => x.v)), sl = 1560 / n, bw = Math.min(230, sl * 0.6);
    ctx.fillStyle = C.creamDk; ctx.fillRect(170, 790, 1580, 6);
    o.items.forEach((it, i) => { const x = 180 + sl * (i + 0.5), st = at(S, it.q, i), g = backOut(seg(t, st, st + 0.6), 0.9), h = Math.max(8, it.v / mx * 380 * g); U(it.l, x, 838, 36, C.ink, sl - 20, "center", clamp((t - S.t0) * 4), 700); if (t <= st) { ctx.save(); ctx.lineDashOffset = -Math.floor(t * 12) * 2; ctx.setLineDash([12, 10]); ctx.lineWidth = 4; ctx.strokeStyle = C.creamDk; const hh = Math.max(14, it.v / mx * 380); rr(x - bw / 2, 790 - hh, bw, hh, 8); ctx.stroke(); ctx.restore(); return; }
      jit(t, 80 + i, 1.6, () => { ctx.beginPath(); ctx.roundRect(x - bw / 2, 790 - h, bw, h, [12, 12, 0, 0]); pfill(it.c || PAL[(i * 2 + S.n) % 8], 0.8, 0.14); title(it.d || String(it.v), x, 790 - h - 16, 84, "#FFFFFF", "center", clamp(g * 2), sl - 10); }); });
    if (o.ex) EX(1730, 335);
  };
  function panelC(cx, cy, w, h, t, S, head, band) { panel(cx, cy, w, h, head || "", t, pop(t, S.t0 + 0.03, 0.32), band || C.ink); }
  // two sides: a/b {h, i, c, l: [[text, cue], ...], q}
  V.vs = (t, S, o) => {
    [["a", 525, -1], ["b", 1395, 1]].forEach(([key, x, sd]) => { const it = o[key], k = pop(t, key === "a" ? S.t0 + 0.04 : Math.min(at(S, it.q, 1), S.t0 + 99), 0.34), col = it.c || (sd < 0 ? C.red : C.green); if (k <= 0) { slot(x, 590, 790, 550, t, S, 0); return; }
      jit(t, 90 + sd, 1.3, () => { pcard(x, 590, 800, 560, sd * 0.005, C.card, 20, k); ctx.save(); ctx.globalAlpha *= clamp(k); ctx.beginPath(); ctx.roundRect(x - 400, 310, 800, 120, [20, 20, 0, 0]); pfill(col, 0, 0.1); T(it.h, x, 400, 78, DARK(col) ? "#FFFFFF" : C.ink, 740); ctx.restore();
        const L = it.l || [], solo = L.length === 1; icon(it.i, L.length > 1 ? x - 270 : x, solo ? 575 : 640, solo ? 1.85 : L.length ? 1.55 : 2.4, t, k); L.forEach(([s, q], i) => { if (solo) { const k1 = Math.max(0, pop(t, at(S, q, i + 2), 0.3)); if (k1 > 0) { ctx.save(); arrive(k1, x, 775); rr(x - 350, 715, 700, 120, 14); pfill(C.card2, 0.5); ctx.restore(); T(s, x, 800, 70, C.ink, 650, "center", clamp(k1)); } return; } const y = 530 + i * 112 + (3 - L.length) * 50, kk = Math.max(0, pop(t, at(S, q, i + 2), 0.3)); if (kk > 0) { ctx.save(); arrive(kk, x + 110, y); rr(x - 130, y - 44, 490, 88, 12); pfill(C.card2, 0.5); ctx.restore(); U(s, x - 106, y + 14, 42, C.ink, 445, "left", clamp(kk), 700); } }); }); });
    const vk = pop(t, at(S, o.b.q, 1) + 0.15, 0.3); if (!o.novs && vk > 0) seal(960, 590, 78, o.mid || "VS", "", t, vk, 70);
    if (o.ex) EX(1740, 880);
  };
  // many tiles; the first `hot` light up on q. kind: "game" | "acct" | "dot"; side {n, l, q}
  V.grid = (t, S, o) => {
    const n = o.n || 200, gw = o.side ? 1130 : 1640, cols = o.kind === "acct" ? Math.max(4, Math.round(Math.sqrt(n * gw * 0.7 / 510))) : o.cols || 20, rows = Math.ceil(n / cols), sx = gw / cols, sy = Math.min(sx * (o.kind === "acct" ? 0.72 : 1), 510 / rows), hk = o.q ? seg(t, cue(S.n, o.q), cue(S.n, o.q) + 0.5) : 1, hot = Math.round((o.hot || 0) * hk), x0 = o.side ? 130 : 140, y0 = 590 - rows * sy / 2;
    panelC(x0 + gw / 2 + 5, 590, gw + 50, 570, t, S);
    for (let i = 0; i < n; i++) { const c = i % cols, r = Math.floor(i / cols), k = seg(t, S.t0 + 0.05 + (c + r) * 0.012, S.t0 + 0.25 + (c + r) * 0.012); if (k <= 0) continue; const id = o.scatter ? Math.floor(rnd(i * 1.37) * 1e4) : i, isH = o.scatter ? hk > 0 && (n / o.hot > 8 ? i % Math.floor(n / o.hot) === 3 : rnd(i * 7.7) < o.hot / n) : i < hot, x = x0 + 5 + sx * (c + 0.5), y = y0 + sy * (r + 0.5), w = sx * 0.82, h = sy * 0.82, dim = hk > 0 && o.q && !isH;
      ctx.save(); ctx.globalAlpha *= k * (dim ? 0.38 : 1); const z = isH ? 1.05 + 0.04 * Math.sin(t * 6 + i) : 1; ctx.translate(x, y); ctx.scale(z * k, z * k); rr(-w / 2, -h / 2, w, h, Math.min(10, w * 0.15)); ctx.fillStyle = isH ? (o.hc || C.yellow) : o.kind === "acct" ? "#FFFFFF" : PAL[(i * 7 + Math.floor(t * 2 + i * 0.37) % 3) % 8]; if (sx > 45) { ctx.shadowColor = "rgba(45,22,10,0.25)"; ctx.shadowBlur = 5; ctx.shadowOffsetY = 3; } ctx.fill(); ctx.shadowColor = "transparent";
      if (o.kind === "acct") { ctx.beginPath(); ctx.arc(-w * 0.26, 0, h * 0.24, 0, 7); ctx.fillStyle = isH ? C.ink : C.ink3; ctx.fill(); ctx.fillRect(-w * 0.04, -h * 0.16, w * 0.4, h * 0.13); ctx.fillRect(-w * 0.04, h * 0.08, w * 0.28, h * 0.13); } else if (w > 26 && o.kind !== "dot") { const s = SY[id % 6]; txt(s[0], 0, h * 0.27, F.title(Math.round(h * 0.68)), isH ? C.red : "rgba(255,255,255,0.9)", "center"); } ctx.restore(); }
    if (o.side) { const k = Math.max(0, pop(t, at(S, o.side.q || o.q, 2), 0.35)); pcard(1555, 590, 510, 570, 0.008, C.ink, 22, k); if (k > 0) { title(o.side.n, 1555, 610, 190, C.yellow, "center", clamp(k), 450); para(o.side.l, 1555, 690, 42, 430, "#FFF6E8"); } else icon(o.side.i || "lens", 1555, 590, 2, t); }
    if (o.ex) EX(200, 885);
  };
  // line chart, one or two curves: a/b {l, p: [0..1 ...], c, q}
  V.lines = (t, S, o) => {
    panelC(960, 590, 1700, 570, t, S); ctx.fillStyle = C.creamDk; ctx.fillRect(190, 800, 1540, 6); ctx.fillRect(190, 350, 6, 450); for (let i = 1; i < 4; i++) { ctx.fillStyle = "rgba(203,195,182,0.45)"; ctx.fillRect(196, 800 - i * 112, 1530, 3); }
    U(o.x || "time", 960, 848, 32, C.ink2);
    ["a", "b"].forEach((key, j) => { const it = o[key]; if (!it) return; const st = at(S, it.q, j), g = Math.max(0.07 * inOut(seg(t, S.t0 + 0.2 + j * 0.2, S.t0 + 0.9 + j * 0.2)), inOut(seg(t, st, st + (o.d || 1.7)))); if (g <= 0) return; const p = it.p, N = 80, f = (u) => { const q = u * (p.length - 1), i = Math.min(p.length - 2, Math.floor(q)), k = q - i, e = k * k * (3 - 2 * k); return lerp(p[i], p[i + 1], e); };
      ctx.save(); ctx.lineWidth = 15; ctx.lineJoin = ctx.lineCap = "round"; ctx.strokeStyle = it.c || (j ? C.red : C.green); ctx.shadowColor = "rgba(45,22,10,0.3)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 5; ctx.beginPath(); let ex = 0, ey = 0; for (let i = 0; i <= N * g; i++) { const u = i / N; ex = 200 + u * 1240; ey = 790 - f(u) * 410 + 2 * Math.sin(u * 30 + Math.floor(t * 12)); i ? ctx.lineTo(ex, ey) : ctx.moveTo(ex, ey); } ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.arc(ex, ey, 17 + 3 * Math.sin(t * 7), 0, 7); pfill(it.c || (j ? C.red : C.green), 0.5); const lw = measure(it.l, F.title(46)) + 30; block(it.l, Math.min(1780 - lw / 2, ex + 50 + lw / 2), ey, 46, it.c || (j ? C.red : C.green), g, 0, "#FFFFFF"); });
    if (o.ex) EX(1735, 850);
  };
  // money waterfall: start {l, v}, items [{l, v, q}], end {l, q}; values in €
  V.fall = (t, S, o) => {
    panelC(960, 590, 1700, 570, t, S); const n = o.items.length + 2, sl = 1580 / n, bw = sl * 0.68, H = 390, y0 = 800; let cur = o.start.v; const mx = o.start.v; ctx.fillStyle = C.creamDk; ctx.fillRect(170, y0, 1580, 6);
    const bar = (i, top, hh, col, l, d, k) => { if (k <= 0) return; const x = 170 + sl * (i + 0.5), yt = y0 - top / mx * H, h = Math.max(6, hh / mx * H) * clamp(k); jit(t, 100 + i, 1.5, () => { rr(x - bw / 2, yt, bw, h, 8); pfill(col, 0.8, 0.14); title(d, x, yt - 12, 62, col === C.red ? "#FFB7A6" : "#FFFFFF", "center", clamp(k * 2), sl - 6); }); U(l, x, 848, 32, C.ink, sl - 10, "center", clamp(k), 700); };
    bar(0, cur, cur, C.blue, o.start.l, (o.cur ?? "€") + o.start.v, pop(t, S.t0 + 0.1)); o.items.forEach((it, i) => { const k = Math.max(0, pop(t, at(S, it.q, i + 1))); bar(i + 1, cur, it.v, C.red, it.l, "−" + (o.cur ?? "€") + it.v, k); cur -= it.v; }); const ek = Math.max(0, pop(t, at(S, o.end.q, n))); bar(n - 1, cur, Math.max(cur, 0), C.green, o.end.l, (o.cur ?? "€") + cur, ek); if (ek > 0) spark(170 + sl * (n - 0.5), y0 - cur / mx * H - 105, 34, t, C.yellow, ek); EX(1730, 335);
  };
  // checklist on the left, a big icon on the right
  V.list = (t, S, o) => {
    const n = o.items.length, g = Math.min(132, 540 / n); jit(t, 120, 1.2, () => { const k = pop(t, S.t0 + 0.04, 0.34); pcard(1500, 590, 580, 560, 0.01, o.c || PAL[(S.n * 3) % 8], 24, k); dicon(o.i, 1500, o.cap ? 545 : 590, 2.1, t, k); if (o.cap) T(o.cap, 1500, 820, 62, C.ink, 520, "center", clamp(k)); });
    o.items.forEach((it, i) => { const y = 590 + (i - (n - 1) / 2) * g, st = at(S, it.q, i), k = Math.max(0, pop(t, st, 0.3)), pre = clamp((t - S.t0) * 4) * (k > 0 ? 0 : 1); if (pre > 0 && !o.hide) { ctx.save(); ctx.globalAlpha = 0.5 * pre; ctx.setLineDash([14, 10]); ctx.lineWidth = 4; ctx.strokeStyle = C.ink3; rr(115, y - g * 0.42, 1040, g * 0.84, 14); ctx.stroke(); ctx.restore(); }
      if (k > 0) jit(t, 130 + i, t < st + 1 ? 3 : 1.2, () => { pcard(635, y, 1040, g * 0.86, (i % 2 ? 1 : -1) * 0.003, t < st + 1.2 ? "#FFE9A8" : C.card, 14, k); if (o.nr) stepBadge(i + 1, 180, y, true, k, 32); else if (it.x < 0) cross(180, y, 30, k); else check(180, y, 0.9, C.green, k); U(it.l, 240, y + 18, Math.min(54, g * 0.44), C.ink, 890, "left", clamp(k), 700); }); });
  };
  // the myth on a card, then a stamp on q
  V.myth = (t, S, o) => {
    const k = pop(t, S.t0 + 0.04, 0.36), s = o.q ? seg(t, cue(S.n, o.q), cue(S.n, o.q) + 0.25) : 0; jit(t, 140, s > 0 && s < 1 ? 8 : 1.6, () => { pcard(760, 590, 1240, 540, -0.012, s > 0 && !o.real ? "#F3D9D0" : C.card, 22, k); ctx.save(); ctx.globalAlpha *= clamp(k); tape(760, 322, 170, -0.02); block(o.tag || "THE MYTH", 330, 385, 54, o.real ? C.green : C.ink, k, -0.03, o.real ? "#FFF" : C.yellow); const L = o.l, p = Math.min(...L.map((x) => fitPx(x, L.length > 2 ? 108 : 140, 1120))); L.forEach((x, i) => T(x, 760, (L.length > 2 ? 618 : 590) + (i - (L.length - 1) / 2) * p * 1.16 + p * 0.42, p, C.ink)); ctx.restore(); });
    jit(t, 141, 1.4, () => { pcard(1610, 590, 380, 540, 0.014, o.c || PAL[S.n % 8], 22, k); dicon(o.i, 1610, 510, 1.75, t, k); }); if (s > 0) { if (!o.real) { const w = 1000 * inOut(seg(t, cue(S.n, o.q) + 0.1, cue(S.n, o.q) + 0.5)); ctx.save(); ctx.translate(260, 612); ctx.rotate(-0.035); rr(0, -11, Math.max(12, w), 22, 9); ctx.globalAlpha *= 0.9; pfill(C.red, 0.7, 0.1); ctx.restore(); } const z = lerp(1.7, 1, backOut(s)), p = fitPx(o.st || "MYTH", 130, 330); ctx.save(); ctx.globalAlpha *= clamp(s * 2); ctx.translate(1590, 760); ctx.rotate(-0.1); ctx.scale(z, z); const w = measure(o.st || "MYTH", F.title(p)) + 60; rr(-w / 2, -p * 0.72, w, p * 1.44, 10); pfill(o.stc || C.red, 1.2); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,0.7)"; rr(-w / 2 + 12, -p * 0.72 + 12, w - 24, p * 1.44 - 24, 6); ctx.stroke(); T(o.st || "MYTH", 0, p * 0.37, p, "#FFFFFF"); ctx.restore(); }
  };
  // a big statement: l = [line 1, line 2]; line 2 lands on q
  V.say = (t, S, o) => {
    const k = pop(t, S.t0 + 0.04, 0.36), k2 = o.q ? after(t, S, o.q, 0.35) : pop(t, S.t0 + 0.5, 0.35), p = fitPx(o.l[0], 170, 1130), p2 = o.l[1] ? fitPx(o.l[1], 190, 1040) : 0;
    jit(t, 150, 1.6, () => { pcard(350, 590, 480, 540, -0.012, o.c || PAL[(S.n * 5) % 8], 24, k); dicon(o.i, 350, 590, 2.1, t, k); }); title(o.l[0], 1230, o.l[1] ? 540 : 640, p, "#FFFFFF", "center", k, 1080); if (o.l[1]) { if (k2 > 0) { ctx.save(); arrive(k2, 1230, 730); ctx.translate(1230, 725); ctx.rotate(-0.014); const w = measure(o.l[1], F.title(p2)) + 70; ctx.beginPath(); ctx.rect(-w / 2, -p2 * 0.62, w, p2 * 1.24); pfill(o.g ? C.green : C.red, 1); ctx.restore(); title(o.l[1], 1230, 725 + p2 * 0.36, p2, C.yellow, "center", k2, 1150); } else for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(1170 + i * 60, 725 - 10 * Math.max(0, Math.sin(t * 6 - i)), 14, 0, 7); pfill(C.ink3, 0.3); } }
  };
  // a centre with spokes: c {l, i}, items [{l, i, q}], bad [index], badq
  V.hub = (t, S, o) => {
    const n = o.items.length, bk = o.badq ? after(t, S, o.badq) : 0, rows = Math.ceil(n / 2), ch = Math.min(178, 570 / rows - 18), pos = (i) => { const right = i % 2, r = Math.floor(i / 2), m = right ? Math.floor(n / 2) : rows, bend = Math.abs(r - (m - 1) / 2) * 60; return [right ? 1600 - bend : 320 + bend, 595 + (r - (m - 1) / 2) * (ch + 18)]; };
    o.items.forEach((it, i) => { const [x, y] = pos(i), k = Math.max(0, pop(t, at(S, it.q, i), 0.3)), bad = bk > 0 && (o.bad || []).includes(i); if (k > 0) { ctx.save(); ctx.globalAlpha *= clamp(k); ctx.setLineDash(bad ? [10, 22] : []); ctx.lineWidth = 9; ctx.strokeStyle = bad ? C.red : C.ink2; ctx.beginPath(); ctx.moveTo(960, 595); ctx.lineTo(lerp(960, x, clamp(k)), lerp(595, y, clamp(k))); ctx.stroke(); ctx.restore(); if (!bad) { const ph = (t * 0.7 + i * 0.23) % 1; ctx.beginPath(); ctx.arc(lerp(x, 960, ph), lerp(y, 595, ph), 11, 0, 7); pfill(C.yellow, 0.4); } } });
    o.items.forEach((it, i) => { const [x, y] = pos(i), k = Math.max(0, pop(t, at(S, it.q, i), 0.3)), bad = bk > 0 && (o.bad || []).includes(i); if (k > 0) jit(t, 160 + i, bad ? 6 : 1.4, () => { pcard(x, y, 410, ch, (rnd(i) - 0.5) * 0.03, bad ? "#FBD0C4" : C.card, 16, k); icon(it.i, x - 125, y, Math.min(0.85, ch / 165), t, k); const p = fitPx(it.l, 50, 230); T(it.l, x + 62, y + p * 0.36, p, bad ? C.red : C.ink, 230); if (bad) cross(x + 185, y - ch / 2 + 18, 30, bk); }); });
    jit(t, 159, bk > 0 && o.fall ? 7 : 1.5, () => { const k = pop(t, S.t0 + 0.03, 0.35); pcard(960, 595, 420, 250, 0, bk > 0 && o.fall ? "#5A2A22" : C.ink, 24, k); icon(o.c.i, 960, 560, 1.15, t, k); T(o.c.l, 960, 695, 54, C.yellow, 390, "center", clamp(k)); });
    if (o.ex) EX(1740, 885);
  };
  // the game lobby in a browser; side cards [{l, q, c}] on the right
  V.lobby = (t, S, o) => {
    const k = pop(t, S.t0 + 0.03, 0.34), X = 130, W0 = o.items ? 1140 : 1660, sp = o.speed || 60; jit(t, 170, 1.2, () => { ctx.save(); ctx.globalAlpha *= clamp(k); arrive(k, X + W0 / 2, 590); rr(X, 310, W0, 560, 18); pfill(C.card, 1.3); ctx.beginPath(); ctx.roundRect(X, 310, W0, 62, [18, 18, 0, 0]); pfill(C.ink, 0, 0.05); [C.red, C.amber, C.green].forEach((c, i) => { ctx.beginPath(); ctx.arc(X + 34 + i * 30, 341, 9, 0, 7); ctx.fillStyle = c; ctx.fill(); }); rr(X + 150, 323, W0 - 200, 36, 18); ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fill(); txt(o.bar || "casino lobby", X + 175, 349, F.ui(600, 24), "#EDE5D8", "left");
      ctx.save(); ctx.beginPath(); ctx.rect(X + 4, 374, W0 - 8, 490); ctx.clip(); const cols = o.items ? 7 : 10, sx = (W0 - 40) / cols, sy = sx * 0.94, off = ((t - S.t0) * sp) % (sy * 6); for (let r = 0; r < 12; r++) for (let c = 0; c < cols; c++) { const x = X + 20 + sx * (c + 0.5), y = 384 + sy * (r + 0.5) - off; if (y < 300 || y > 940) continue; const id = (r % 6) * cols + c; rr(x - sx * 0.44, y - sy * 0.44, sx * 0.88, sy * 0.88, 12); ctx.fillStyle = PAL[(id * 5 + (id >> 3)) % 8]; ctx.fill(); const s = SY[(id * 3 + 1) % 6]; txt(s[0], x, y + sy * 0.14, F.title(Math.round(sy * 0.42)), "#FFFFFF", "center"); ctx.fillStyle = "rgba(255,255,255,0.65)"; ctx.fillRect(x - sx * 0.3, y + sy * 0.26, sx * (0.35 + 0.25 * rnd(id)), 8); } ctx.restore(); ctx.restore(); });
    (o.items || []).forEach((it, i) => { const n = o.items.length, g = 560 / n, y = 310 + g * (i + 0.5), kk = Math.max(0, pop(t, at(S, it.q, i + 2), 0.32)); if (kk > 0) jit(t, 175 + i, 1.5, () => { pcard(1555, y, 490, g - 24, (i % 2 ? 1 : -1) * 0.008, it.c || C.ink, 18, kk); const light = it.c === C.yellow || it.c === C.card; if (it.i) icon(it.i, 1400, y, Math.min(1.1, g / 180), t, kk); T(it.l, it.i ? 1630 : 1555, y + 26, 74, light ? C.ink : C.yellow, it.i ? 300 : 440); }); else slot(1555, y, 480, g - 30, t, S, 0); });
    if (o.ex) EX(210, 888);
  };
  // leaky bucket: pour label on top, holes [{l, q}]
  V.bucket = (t, S, o) => {
    const k = pop(t, S.t0 + 0.04, 0.35), HX = [[-190, 120], [190, 60], [-165, 10], [165, 170]]; for (let i = 0; i < 9; i++) { const ph = (t * 0.95 + i / 9) % 1; coin(960 + (rnd(i * 2.1) - 0.5) * 190, lerp(300, 540, ph * ph), 30, clamp(ph * 6) * clamp(k)); }
    o.items.forEach((it, i) => { const [hx, hy] = HX[i], st = at(S, it.q, i + 1); if (t > st) for (let j = 0; j < 5; j++) { const ph = (t * 0.9 + j / 5) % 1, sd = Math.sign(hx); coin(960 + hx + sd * (30 + ph * 210), 640 + hy + ph * ph * 190, 22, clamp((1 - ph) * 3) * clamp((t - st) * 5)); } });
    jit(t, 180, 1.4, () => { ctx.save(); ctx.globalAlpha *= clamp(k); arrive(k, 960, 660); ctx.lineWidth = 12; ctx.strokeStyle = C.ink2; ctx.beginPath(); ctx.arc(960, 500, 225, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); poly([[715, 490], [1205, 490], [1150, 870], [770, 870]]); pfill("#8FA3B8", 1.3, 0.14); ctx.beginPath(); ctx.ellipse(960, 490, 245, 34, 0, 0, 7); pfill("#5F7386", 0.3); const lv = 0.5 + 0.06 * Math.sin(t * 2); ctx.beginPath(); ctx.ellipse(960, 496, 222, 24, 0, 0, 7); ctx.fillStyle = C.yellow; ctx.globalAlpha *= lv + 0.4; ctx.fill(); ctx.restore(); T(o.l || "PLAYERS", 960, 700, 84, "#FFFFFF", 360, "center", clamp(k)); });
    o.items.forEach((it, i) => { const [hx, hy] = HX[i], st = at(S, it.q, i + 1), kk = Math.max(0, pop(t, st, 0.3)); if (kk <= 0) return; ctx.beginPath(); ctx.ellipse(960 + hx, 640 + hy, 20, 25, 0, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); const sd = Math.sign(hx), x = 960 + sd * 600, y = 410 + (i > 1 ? 230 : 0) + (sd > 0 ? 60 : 0); pcard(x, y, 480, 170, sd * 0.014, C.card, 16, kk); icon(it.i || "x", x - 170, y, 0.85, t, kk); let px = fitPx(it.l, 54, 300); T(it.l, x + 55, y + px * 0.36, px, C.red, 300); });
    block(o.top || "BONUS", 960, 345, 56, C.green, k, 0.01);
    if (!o.items.length) [[360, "coupon", "A FAST TAP", 0.5, C.lilac], [1560, "acct", "PLAYERS POUR IN", 0.9, C.amber]].forEach(([x, ic, l, d, c]) => jit(t, 185 + x, 1.5, () => { const q = Math.max(0, pop(t, S.t0 + d, 0.34)); pcard(x, 590, 470, 480, x < 960 ? -0.012 : 0.012, c, 22, q); dicon(ic, x, 540, 1.7, t, q); T(l, x, 780, 62, C.ink, 420, "center", clamp(q)); }));
  };
  // gantt timeline: items [{l, a, b, q, c}] in units; unit labels
  V.time = (t, S, o) => {
    panelC(960, 590, 1700, 570, t, S); const mx = o.max, n = o.items.length, X0 = 560, WW = 1170, g = 450 / n; for (let i = 0; i <= mx; i += o.step || 1) { const x = X0 + i / mx * WW; ctx.fillStyle = "rgba(203,195,182,0.55)"; ctx.fillRect(x - 1, 370, 3, 450); U(String(i), x, 856, 28, C.ink2); } U(o.unit || "months", 300, 856, 32, C.ink2);
    o.items.forEach((it, i) => { const y = 380 + g * (i + 0.5), st = at(S, it.q, i), gk = inOut(seg(t, st, st + 0.6)); U(it.l, 530, y + 14, 42, gk > 0 ? C.ink : C.ink3, 390, "right", clamp((t - S.t0) * 4), 700); if (gk > 0) jit(t, 190 + i, 1.4, () => { rr(X0 + it.a / mx * WW, y - g * 0.3, Math.max(20, (it.b - it.a) / mx * WW * gk), g * 0.6, 12); pfill(it.c || PAL[(i * 2 + 1) % 8], 0.8, 0.12); }); });
    const px = X0 + ((t - S.t0) * 0.12 % 1) * WW; ctx.fillStyle = C.red; ctx.fillRect(px, 362, 4, 462); EX(1730, 335);
  };
  // iceberg: what people see vs what is underneath
  V.ice = (t, S, o) => {
    const k = pop(t, S.t0 + 0.04, 0.4); ctx.save(); ctx.globalAlpha *= clamp(k); rr(110, 300, 1700, 590, 22); ctx.save(); ctx.clip(); ctx.fillStyle = "#DCE8EC"; ctx.fillRect(110, 300, 1700, 590); ctx.save(); ctx.translate(960, 560); ctx.rotate(0.008 * Math.sin(t * 1.5)); ctx.translate(-960, -560 + 4 * Math.sin(t * 1.5)); poly([[820, 470], [890, 360], [960, 325], [1040, 375], [1110, 470]]); pfill("#FFFFFF", 1); ctx.restore();
    ctx.beginPath(); ctx.moveTo(110, 890); ctx.lineTo(110, 470); for (let x = 110; x <= 1810; x += 20) ctx.lineTo(x, 470 + 7 * Math.sin(x * 0.02 + t * 2.4)); ctx.lineTo(1810, 890); ctx.closePath(); ctx.fillStyle = "#4F86A6"; ctx.fill(); poly([[820, 478], [1110, 478], [1500, 560], [1560, 700], [1320, 850], [960, 885], [620, 860], [370, 720], [430, 570]]); ctx.fillStyle = "#A9CFE0"; ctx.fill(); ctx.restore(); ctx.restore(); block(o.top, 960, 428, 50, C.red, k, 0, "#FFFFFF", 260);
    const P0 = [[620, 580], [960, 560], [1300, 580], [560, 690], [900, 675], [1270, 690], [700, 795], [1090, 790]]; o.items.forEach((it, i) => { const [x, y] = P0[i], kk = Math.max(0, pop(t, at(S, it.q, i + 1), 0.3)); if (kk > 0) jit(t, 200 + i, 1.6, () => { ctx.save(); arrive(kk, x, y); strip(it.l, x, y, 50, C.ink, C.card, (rnd(i) - 0.5) * 0.04, kk, F.title(50)); ctx.restore(); }); });
  };
  // balance scale: a, b {l, i, q}; tilt < 0 = left goes down on tq
  V.scale = (t, S, o) => {
    const k = pop(t, S.t0 + 0.04, 0.35), tk = o.tq ? inOut(seg(t, cue(S.n, o.tq), cue(S.n, o.tq) + 0.9)) : 1, an = (o.tilt || 0) * 0.16 * tk + 0.012 * Math.sin(t * 2.2); panelC(960, 590, 1700, 570, t, S); ctx.save(); ctx.globalAlpha *= clamp(k); poly([[930, 430], [990, 430], [1020, 830], [900, 830]]); pfill(C.ink2, 0.8); rr(780, 820, 360, 36, 12); pfill(C.ink, 0.7); ctx.save(); ctx.translate(960, 425); ctx.rotate(an); rr(-540, -13, 1080, 26, 13); pfill(C.ink, 0.8); ctx.restore(); ctx.beginPath(); ctx.arc(960, 425, 30, 0, 7); pfill(C.amber, 0.5);
    [["a", -1], ["b", 1]].forEach(([key, sd]) => { const it = o[key], x = 960 + sd * 520 * Math.cos(an), y = 425 + sd * 520 * Math.sin(an), kk = key === "a" ? k : Math.max(0, pop(t, at(S, it.q, 1), 0.32)); ctx.lineWidth = 6; ctx.strokeStyle = C.ink2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 130, y + 220); ctx.moveTo(x, y); ctx.lineTo(x + 130, y + 220); ctx.stroke(); rr(x - 170, y + 215, 340, 26, 13); pfill(sd < 0 ? C.blue : C.red, 0.7); if (kk > 0) { icon(it.i, x, y + 132, 1.15, t, kk); block(it.l, x, y + 290, 50, sd < 0 ? "#4B68B8" : C.red, kk, 0, "#FFFFFF", 460); } }); ctx.restore();
  };
  // live odds board; freeze on q
  V.odds = (t, S, o) => {
    const fz = o.q && t > cue(S.n, o.q); panel(o.items ? 690 : 960, 590, o.items ? 1120 : 1600, 560, o.h || "LIVE ODDS", t, pop(t, S.t0 + 0.03), C.ink); const X = o.items ? 690 : 960, W0 = o.items ? 1120 : 1600, tt = fz ? cue(S.n, o.q) : t; ["TEAM A  v  TEAM B", "TEAM C  v  TEAM D", "TEAM E  v  TEAM F", "TEAM G  v  TEAM H"].forEach((m, r) => { const y = 430 + r * 112; rr(X - W0 / 2 + 30, y - 46, W0 - 60, 96, 12); pfill(C.card2, 0.3); txt(m, X - W0 / 2 + 60, y + 15, F.ui(700, 36), C.ink, "left"); for (let c = 0; c < 3; c++) { const f = Math.floor(tt * 2.2 + r * 1.3 + c * 0.7), v = (1.4 + rnd(r * 7 + c * 3) * 3 + (rnd(f + r * 5 + c) - 0.5) * 0.24).toFixed(2), up = rnd(f + r * 5 + c) > 0.5, x = X + W0 / 2 - 400 + c * 138, hot = !fz && (tt * 2.2 + r * 1.3 + c * 0.7) % 1 < 0.35; rr(x - 60, y - 36, 120, 76, 10); pfill(fz ? C.ink3 : hot ? (up ? "#BFE3CB" : "#FBC9BB") : "#FFFFFF", 0.4); txt(fz && o.frz !== 0 ? "—" : v, x, y + 17, F.title(46), fz ? "#FFF" : C.ink, "center"); } }); if (fz) stamp(o.st || "SUSPENDED", X, 610, C.red, seg(t, cue(S.n, o.q), cue(S.n, o.q) + 0.25), -0.08, 120);
    (o.items || []).forEach((it, i) => { const n = o.items.length, g = 560 / n, y = 310 + g * (i + 0.5), kk = Math.max(0, pop(t, at(S, it.q, i + 1), 0.32)); if (kk > 0) jit(t, 210 + i, 1.5, () => { pcard(1555, y, 500, g - 22, (i % 2 ? 1 : -1) * 0.008, C.card, 18, kk); icon(it.i, 1385, y, Math.min(1.15, g / 170), t, kk); const p = fitPx(it.l, 56, 290); T(it.l, 1640, y + p * 0.36, p, C.ink, 290); }); }); EX(230, 888);
  };
  // chat: m [{s, me, q}]
  V.chat = (t, S, o) => {
    panel(960, 590, 1500, 570, o.h || "SUPPORT CHAT", t, pop(t, S.t0 + 0.03), o.band || BLU2); const n = o.m.length, g = 470 / n; let last = S.t0; o.m.forEach((m, i) => { const st = at(S, m.q, i * 3), k = Math.max(0, pop(t, st, 0.3)), y = 385 + g * (i + 0.5), p = Math.min(50, g * 0.38), w = Math.min(1080, measure(m.s, F.ui(700, p)) + 90), x = m.me ? 1670 - w / 2 : 250 + w / 2; if (k > 0) { last = i + 1; jit(t, 220 + i, 1.3, () => { ctx.save(); ctx.globalAlpha *= clamp(k); arrive(k, x, y); rr(x - w / 2, y - g * 0.38, w, g * 0.76, 30); pfill(m.bad ? "#FBD0C4" : m.me ? "#CFE6D6" : "#DDE5FA", 0.6); ctx.restore(); U(m.s, x, y + p * 0.34, p, C.ink, 1000, "center", clamp(k), 700); }); } else if (i === (typeof last === "number" && last >= 1 && last < 50 ? last : 0) && i <= (o.m.filter((mm, j) => t > at(S, mm.q, j * 3)).length)) for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc((m.me ? 1560 : 290) + j * 36, y - 8 * Math.max(0, Math.sin(t * 7 - j)), 10, 0, 7); ctx.fillStyle = C.ink3; ctx.fill(); } }); EX(300, 888);
  };
  const BLU2 = "#4B68B8";
  // chain: items [label], bad index breaks on q
  V.chain = (t, S, o) => {
    const n = o.items.length, sl = 1680 / n, b = o.q ? seg(t, cue(S.n, o.q), cue(S.n, o.q) + 0.5) : 0; o.items.forEach((s, i) => { const k = pop(t, S.t0 + 0.04 + i * 0.1, 0.3), past = b > 0 && i >= o.bad, x = 120 + sl * (i + 0.5), y = 560 + 16 * Math.sin(t * 2 + i * 0.7) + (past ? (i - o.bad + 1) * 22 * b + 40 * b : 0), hot = b > 0 && i === o.bad; if (k <= 0) return; if (i) { ctx.save(); ctx.globalAlpha *= clamp(k); if (hot) { spark(x - sl / 2, y - 20, 46, t, C.red, 1); } else { ctx.beginPath(); ctx.ellipse(x - sl / 2, y, sl * 0.2, 28, 0, 0, 7); ctx.lineWidth = 15; ctx.strokeStyle = C.ink2; ctx.stroke(); } ctx.restore(); } ctx.save(); ctx.translate(x, y); ctx.rotate(hot ? 0.13 * b : 0.02 * Math.sin(t * 1.7 + i)); const w = sl * 0.74; pcard(0, 0, w, 250, 0, hot ? "#FBD0C4" : past ? C.creamDk : C.card, 40, k); if (s.i) icon(s.i, 0, -34, Math.min(1.15, w / 175), t, k); T(s.l, 0, 92, 48, hot ? C.red : C.ink, w - 24); ctx.restore(); });
    if (o.b) block(o.b, 960, 838, 84, o.bc || C.red, o.bq ? after(t, S, o.bq) : b > 0 ? pop(t, cue(S.n, o.q) + 0.3) : 0, -0.01);
  };
  // moving from an old platform to a new one; bad on badq
  V.move = (t, S, o) => {
    const bad = o.badq ? after(t, S, o.badq) : 0, k = pop(t, S.t0 + 0.04, 0.34); const rack = (x, l, col, hot) => jit(t, 230 + x, hot ? 6 : 1.3, () => { pcard(x, 575, 440, 520, 0, hot ? "#5A2A22" : col, 22, k); T(l, x, 392, 64, hot ? "#FFB3A3" : C.yellow, 400, "center", clamp(k)); for (let i = 0; i < 5; i++) { rr(x - 185, 425 + i * 74, 370, 58, 10); ctx.save(); ctx.globalAlpha *= clamp(k); pfill("rgba(255,255,255,0.13)", 0, 0.05); ctx.restore(); for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(x - 155 + j * 28, 454 + i * 74, 8, 0, 7); ctx.fillStyle = hot ? ((Math.floor(t * 9) + i + j) % 2 ? C.red : "#7A3A2E") : (Math.floor(t * 6) + i + j) % 3 ? C.green : C.yellow; ctx.fill(); } } });
    rack(340, o.a || "OLD", C.ink, 0); rack(1580, o.z || "NEW", BLU2, bad > 0); const IT = o.items; for (let i = 0; i < 6; i++) { const ph = (t * 0.26 + i / 6) % 1, s = IT[i % IT.length]; if (bad > 0 && ph > 0.8) continue; ctx.save(); ctx.globalAlpha = clamp(Math.sin(ph * Math.PI) * 4); strip(s, lerp(600, 1320, ph), 470 + (i % 3) * 95, 40, C.ink, i % 2 ? C.yellow : C.card, (rnd(i) - 0.5) * 0.08, 1, F.title(40)); ctx.restore(); } arrow(590, 745, 1335, 745, t, k, false, bad > 0 ? C.red : C.ink2, 9); if (o.b) block(o.b, 960, 838, 78, o.bc || C.red, o.bq ? after(t, S, o.bq) : bad, -0.01, "#FFFFFF", 860); if (bad > 0) cross(1580, 590, 90, bad);
  };
  // share curve: a small share of customers, most of the money; pts [[share, value, label, q]]
  V.share = (t, S, o) => {
    o.items.forEach((it, i) => { const y = 440 + i * 290 / Math.max(1, o.items.length - 1) + (o.items.length === 1 ? 150 : 0), st = at(S, it.q, i), g = inOut(seg(t, st, st + 0.8)), k = pop(t, i === 0 ? S.t0 + 0.04 : Math.max(S.t0 + 0.15, 0)); panel(960, y, 1700, 250, "", t, k, C.ink, C.card, 9 + i); U(it.l, 150, y - 62, 42, C.ink, 1300, "left", clamp(k), 700); rr(150, y - 30, 1330, 110, 16); ctx.save(); ctx.globalAlpha *= clamp(k); pfill(C.card2, 0.2); ctx.restore(); if (g > 0) { rr(150, y - 30, Math.max(30, 1330 * it.v / 100 * g), 110, 16); pfill(it.c || (i ? C.red : C.blue), 0.7, 0.14); for (let j = 0; j < 3; j++) { const ph = (t * 0.5 + j / 3) % 1; ctx.save(); ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.arc(150 + 1330 * it.v / 100 * g * ph, y + 25, 16, 0, 7); ctx.fillStyle = "#FFF"; ctx.fill(); ctx.restore(); } } title(g > 0 ? (it.d || Math.round(it.v * g) + "%") : "?", 1640, y + 64, 130, C.yellow, "center", clamp(k), 290); });
    if (o.ex) EX(1740, 890);
  };
  // funnel: items [{l, v, q}]
  V.funnel = (t, S, o) => {
    const n = o.items.length, g = 560 / n, mx = o.items[0].v; for (let i = 0; i < 16; i++) { const ph = (t * 0.3 + rnd(i)) % 1; ctx.beginPath(); ctx.arc(700 + (rnd(i * 3.1) - 0.5) * lerp(900, 60, ph), lerp(300, 890, ph), 10, 0, 7); ctx.fillStyle = "rgba(242,162,58,0.5)"; ctx.fill(); } o.items.forEach((it, i) => { const y = 310 + g * (i + 0.5), st = at(S, it.q, i), k = Math.max(0, pop(t, i === 0 ? S.t0 + 0.04 : st, 0.32)), w = Math.max(190, 1080 * Math.pow(it.v / mx, 0.5)), w2 = i < n - 1 ? Math.max(190, 1080 * Math.pow(o.items[i + 1].v / mx, 0.5)) : w * 0.86; if (k <= 0) return; jit(t, 240 + i, 1.3, () => { ctx.save(); ctx.globalAlpha *= clamp(k); arrive(k, 700, y); poly([[700 - w / 2, y - g * 0.44], [700 + w / 2, y - g * 0.44], [700 + lerp(w, w2, 0.85) / 2, y + g * 0.44], [700 - lerp(w, w2, 0.85) / 2, y + g * 0.44]]); pfill(it.c || PAL[(i * 2 + S.n) % 8], 1, 0.14); ctx.restore(); title(money(it.v), 700, y + Math.min(40, g * 0.24), Math.min(100, g * 0.62), "#FFFFFF", "center", clamp(k), w - 30); pcard(1520, y, 560, g * 0.74, 0, C.card, 14, k); U(it.l, 1520, y + 15, 42, C.ink, 520, "center", clamp(k), 700); dashed(700 + w / 2 + 10, y, 1235, y, C.ink3, 4, clamp(k)); }); }); EX(230, 888);
  };
  // rows of a simple calculation: [[label, value, q, style]] style: "" | "minus" | "total"
  V.calc = (t, S, o) => {
    const n = o.rows.length, g = Math.min(118, 480 / n); panel(o.i ? 760 : 960, 590, o.i ? 1240 : 1400, 570, o.h || "", t, pop(t, S.t0 + 0.03), o.band || C.ink); const X0 = (o.i ? 760 : 960) - (o.i ? 570 : 640), X1 = (o.i ? 760 : 960) + (o.i ? 570 : 640); o.rows.forEach(([l, v, q, st], i) => { const y = 385 + g * (i + 0.5), s0 = at(S, q, i), k = Math.max(0, pop(t, i === 0 ? S.t0 + 0.1 : s0, 0.3)), tot = st === "total"; if (k <= 0) return; if (tot) { rr(X0, y - g * 0.44, X1 - X0, g * 0.88, 12); pfill(C.ink, 0.6); } else if (t < s0 + 1 && q) { rr(X0, y - g * 0.44, X1 - X0, g * 0.88, 12); ctx.fillStyle = "#FFE9A8"; ctx.fill(); } else { ctx.fillStyle = C.creamDk; ctx.fillRect(X0, y + g * 0.46, X1 - X0, 3); } U(l, X0 + 26, y + 16, 46, tot ? "#FFFFFF" : C.ink, X1 - X0 - 390, "left", clamp(k), 700); T(v, X1 - 26, y + 24, tot ? 78 : 66, tot ? C.yellow : st === "minus" ? C.red : C.ink, 350, "right", clamp(k)); });
    if (o.i) jit(t, 250, 1.4, () => { const k = pop(t, S.t0 + 0.12); pcard(1610, 590, 380, 560, 0.012, PAL[(S.n * 3 + 1) % 8], 22, k); dicon(o.i, 1610, 590, 1.8, t, k); }); if (!o.noex) EX(o.i ? 1320 : 1600, 885);
  };
  // needle gauge from v0 to v1 on q
  V.gauge = (t, S, o) => { const g = o.q ? inOut(seg(t, cue(S.n, o.q), cue(S.n, o.q) + 0.9)) : 1, v = lerp(o.v0, o.v1, g) + 0.012 * Math.sin(t * 5), k = pop(t, S.t0 + 0.04, 0.35), n = (o.items || []).length, X = n ? 580 : 960; ctx.save(); ctx.globalAlpha *= clamp(k); arrive(k, X, 640); ctx.translate(X, 760); rr(-460, -450, 920, 570, 26); pfill(C.card, 1.2); [C.green, C.amber, C.red].forEach((c, i) => { ctx.beginPath(); ctx.arc(0, 0, 320, Math.PI + i * Math.PI / 3 + 0.012, Math.PI + (i + 1) * Math.PI / 3 - 0.012); ctx.lineWidth = 92; ctx.strokeStyle = (o.rev ? [C.red, C.amber, C.green] : [C.green, C.amber, C.red])[i]; ctx.stroke(); }); ctx.save(); ctx.rotate(Math.PI + clamp(v) * Math.PI); rr(-20, -13, 320, 26, 13); pfill(C.ink, 0.8); ctx.restore(); ctx.beginPath(); ctx.arc(0, 0, 42, 0, 7); pfill(C.ink, 0.5); T(o.l, 0, 96, 60, C.ink, 860); ctx.restore(); (o.items || []).forEach((it, i) => { const y = 590 + (i - (n - 1) / 2) * (540 / n), kk = Math.max(0, pop(t, at(S, it.q, i + 1), 0.32)); if (kk > 0) jit(t, 260 + i, 1.5, () => { pcard(1450, y, 700, 540 / n - 26, (i % 2 ? 1 : -1) * 0.006, C.card, 18, kk); icon(it.i, 1200, y, Math.min(1.15, 540 / n / 165), t, kk); const p = fitPx(it.l, 64, 460); T(it.l, 1530, y + p * 0.36, p, C.ink, 460); }); else slot(1450, y, 690, 540 / n - 32, t, S, 0); }); };
  // title card: the episode number and the myth
  V.open = (t, S, o) => { const k = pop(t, S.t0 + 0.03, 0.4); jit(t, 270, 1.6, () => { pcard(1180, 590, 1230, 540, 0.006, C.ink, 26, k); title("iGAMING MYTHS", 1180, 470, 130, "#FFFFFF", "center", clamp(k), 1100); title("vs REALITY", 1180, 630, 150, C.yellow, "center", Math.max(0, pop(t, S.t0 + 0.3)), 1100); block("EPISODE " + EP.n + " OF 8", 1180, 765, 66, C.red, Math.max(0, pop(t, S.t0 + 0.55)), -0.012); }); seal(330, 590, 225, String(EP.n), "MYTH", t, Math.max(0, pop(t, S.t0 + 0.15, 0.4)), 250); spark(570, 380, 38, t, C.yellow, k); };
  // closing question: items = answer chips
  V.ask = (t, S, o) => { const k = pop(t, S.t0 + 0.04, 0.36); jit(t, 280, 1.5, () => { ctx.save(); ctx.globalAlpha *= clamp(k); arrive(k, 960, 480); rr(210, 325, 1500, 290, 44); pfill("#DDE5FA", 1.2); poly([[330, 605], [300, 680], [450, 605]]); pfill("#DDE5FA", 0.2); ctx.restore(); const p = fitPx(o.l, 112, 1380); T(o.l, 960, 470 + p * 0.38, p, C.ink); }); const n = o.items.length, w = 1500 / n; o.items.forEach((s, i) => { const x = 210 + w * (i + 0.5), kk = Math.max(0, pop(t, at(S, o.q, 2) + i * 0.14, 0.32)), on = Math.floor(t * 1.6) % n === i; if (kk <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(kk); arrive(kk, x, 770); const z = on ? 1.04 : 1; ctx.translate(x, 770 + 4 * Math.sin(t * 3 + i)); ctx.scale(z, z); rr(-w / 2 + 16, -62, w - 32, 124, 62); pfill(on ? C.yellow : C.card, 1); T(s, 0, 22, 58, C.ink, w - 90); ctx.restore(); }); };
  // end card
  V.end = (t, S, o) => { const k = pop(t, S.t0 + 0.04, 0.45); seal(480, 600, 250, o.b, o.s, t, k, 190); jit(t, 290, 1.4, () => { pcard(1260, 500, 960, 290, 0.006, C.card, 24, Math.max(0, pop(t, S.t0 + 0.2, 0.36))); const kk = clamp((t - S.t0 - 0.25) * 4); U(EP.next ? "NEXT MYTH" : "THE WHOLE SERIES", 1260, 435, 40, C.red, 800, "center", kk, 700); const L = wrap(EP.next || "8 myths. 8 realities.", 860, F.title(76)); L.forEach((l, i) => T(l, 1260, (L.length > 1 ? 515 : 555) + i * 86, 76, C.ink, 880, "center", kk)); }); block("SUBSCRIBE FOR THE SERIES", 1260, 745, 74, C.red, Math.max(0, pop(t, S.t0 + 0.6)), -0.012, "#FFFFFF", 940); spark(790, 400, 44, t, C.yellow, k); spark(200, 850, 34, t, C.yellow, k); txt("18+ · educational, not gambling or legal advice · numbers marked “example” are illustrative", 960, 920, F.ui(500, 24), "#FFF1E6", "center"); };

  // ---------- scene list, chapters, sound events ----------
  const MOOD = [1, 2, 3, 4, 5, 9, 10, 11, 12], moodOf = (s, n) => s.x.m !== undefined ? s.x.m : n === SC.length - 1 ? 14 : s.bg === "rose" ? 7 : MOOD[Math.min(8, s.sec)];
  window.SCENES = SC.map((s, n) => ({ k: moodOf(s, n), t0: +sceneStart(n).toFixed(3), t1: +sceneEnd(n).toFixed(3) }));
  window.CHAPTERS = SECTIONS.map((name, i) => { const n = SC.findIndex((s) => s.sec === i); return { name: EP.chapters[i], t: n < 0 ? null : +sceneStart(n).toFixed(1) }; });
  const EV = [], ev = (t, type, dur) => EV.push(dur ? { t: +t.toFixed(3), type, dur } : { t: +t.toFixed(3), type });
  const cues = (o, out = []) => { if (Array.isArray(o)) o.forEach((x) => cues(x, out)); else if (o && typeof o === "object") Object.entries(o).forEach(([k, v]) => { if (/^(q|xq|bq|tq|badq)$/.test(k) && v) out.push([k, v]); else if (k !== "l" || Array.isArray(v)) cues(v, out); }); return out; };
  SC.forEach((s, n) => { const turn = n && SC[n - 1].sec !== s.sec; if (n) ev(sceneStart(n), turn ? "freeze" : "whoosh", turn ? 0.5 : undefined); if (turn) ev(sceneStart(n) + 0.5, "hit"); cues(s.o).slice(0, 5).forEach(([k, w], i) => ev(cue(n, w) + 0.1, k === "badq" ? "alert" : k === "bq" || k === "xq" ? "stamp" : s.v === "myth" ? "stamp" : ["pop", "tick", "snap"][i % 3])); });
  ev(0.05, "grains", 0.8); ev(sceneStart(SC.length - 1) + 1.2, "chord"); window.EV = EV.sort((a, b) => a.t - b.t);

  // ---------- header, headline, captions ----------
  function header(t, sec) {
    jit(t, 1, 1, () => { const bw = strip(BRAND, 0, -999, 26, C.ink, C.card, 0, 0, F.ui(700, 26)); strip(BRAND, 110 + bw / 2 + 30, 60, 26, C.ink, C.card, -0.015, 1, F.ui(700, 26)); }); rr(110, 45, 28, 28, 6); pfill(C.amber, 0.5);
    for (let i = 0; i < SECTIONS.length; i++) { ctx.beginPath(); ctx.arc(1800 - (SECTIONS.length - 1 - i) * 31, 62, 9, 0, 7); pfill(i <= sec ? C.red : C.creamDk, 0.3, 0.05); }
    const k = SECTIONS[sec], kw = measure(k, F.ui(600, 22)) + 11; strip(k, 1800 - SECTIONS.length * 31 - 10 - kw / 2, 62, 22, "#FFFFFF", C.red, 0.01, 1, F.ui(600, 22));
  }
  function headline(t, n, ts) {
    const hd = SC[n].head, one = `${hd[0]} ${hd[1] || ""}`; let p = 104; while (measure(one, F.title(p)) > 1680 && p > 58) p -= 2; let x = 960 - measure(one, F.title(p)) / 2; const y = 205, sp = measure(" ", F.title(p)); let wi = 0;
    hd.forEach((line, li) => line.split(" ").forEach((w) => { if (!w) return; const ww = measure(w, F.title(p)), a0 = ts + 0.05 + wi * 0.07, k = n === 0 ? 1 : backOut(seg(t, a0, a0 + 0.32), 1.8), cx = x + ww / 2; ctx.save(); ctx.translate(cx, y - p * 0.35); const z = lerp(0.4, 1, Math.min(1.2, k)); ctx.scale(z, z); ctx.rotate((1 - clamp(k)) * (wi % 2 ? 0.2 : -0.2)); ctx.translate(-cx, -(y - p * 0.35)); title(w, cx, y, p, li ? C.yellow : "#FFFFFF", "center", clamp(k * 2), 2000); ctx.restore(); x += ww + sp; wi++; }));
  }
  function captions(t) {
    let L = null; for (const l of lines) if (t >= l.t0 - 0.12 && t <= l.t1 + 0.5) L = l; if (!L) return; let ch = null; for (const c of L.chunks) if (t >= c[0].t0 - 0.08) ch = c; if (!ch) return;
    const exit = ch === L.chunks[L.chunks.length - 1] ? seg(t, L.t1 + 0.3, L.t1 + 0.5) : 0, px = 54, font = F.ui(600, px), gap = 12, ws = ch.map((w) => measure(w.w, font) + px * 0.5); let x = CX - ws.reduce((s, w, j) => s + w + (j ? gap : 0), 0) / 2;
    ch.forEach((w, i) => { const k = backOut(seg(t, w.t0 - 0.06, w.t0 + 0.14)), seed = L.i * 31 + i * 7; ctx.save(); ctx.translate(x + ws[i] / 2, 1005 + (1 - k) * 16); ctx.scale(lerp(0.7, 1, clamp(k)), lerp(0.7, 1, clamp(k))); strip(w.w, 0, 0, px, w.key ? C.red : C.ink, C.card, (rnd(seed) - 0.5) * 0.07, clamp(k * 1.5) * (1 - exit), font); ctx.restore(); x += ws[i] + gap; });
  }
  const VIG = (function () { const g = ctx.createRadialGradient(960, 540, 600, 960, 540, 1250); g.addColorStop(0, "rgba(40,20,10,0)"); g.addColorStop(1, "rgba(40,20,10,0.26)"); return g; })();
  function drawScene(n, t) { const S = { n, t0: sceneStart(n), t1: sceneEnd(n) }, s = SC[n]; if (!V[s.v]) { console.error("VISUAL MISSING", s.v); return; } V[s.v](t, S, s.o); if (s.x.src) strip("Source: " + s.x.src, 960, 925, 23, C.ink2, C.card, -0.003, pop(t, S.t0 + 0.3), F.ui(500, 23)); }
  function render(time) {
    const t = clamp(time, 0, DUR); let n = 0; SC.forEach((s, i) => { if (t >= sceneStart(i)) n = i; }); const S = { t0: sceneStart(n), t1: sceneEnd(n) };
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.save(); bgMode(SC[n].bg);
    if (n > 0 && SC[n].bg !== SC[n - 1].bg) { const k = inOut(seg(t, S.t0, S.t0 + 0.35)); if (k < 1) { ctx.save(); ctx.translate(-W * k, 0); ctx.rotate(-0.03 * k); bgMode(SC[n - 1].bg); ctx.restore(); } }
    header(t, SC[n].sec);
    const cam = (a, b) => { const z = lerp(1, 1.022, inOut(seg(t, a, b))); ctx.translate(CX, 600); ctx.scale(z, z); ctx.translate(-CX, -600); }, same = n > 0 && SC[n].bg === SC[n - 1].bg, sl = same ? inOut(seg(t, S.t0, S.t0 + 0.45)) : 1;
    ctx.save();
    if (sl < 1) { ctx.save(); ctx.translate(-W * sl, 0); cam(sceneStart(n - 1), S.t0); drawScene(n - 1, t); ctx.restore(); ctx.save(); ctx.translate(W * (1 - sl), 0); cam(S.t0, S.t1); drawScene(n, t); ctx.restore(); }
    else { const e = n === 0 || same ? 1 : backOut(seg(t, S.t0, S.t0 + 0.35), 1.6); ctx.translate(CX, 600); ctx.scale(lerp(1.15, 1, e), lerp(1.15, 1, e)); ctx.translate(-CX, -600); ctx.globalAlpha = clamp(e * 2.5); cam(S.t0, S.t1); drawScene(n, t); }
    ctx.restore(); headline(t, n, S.t0); ctx.fillStyle = VIG; ctx.fillRect(0, 0, W, H); captions(t);
    const off = seg(t, DUR - 0.35, DUR); if (off > 0) { ctx.fillStyle = `rgba(30,20,16,${off})`; ctx.fillRect(0, 0, W, H); } ctx.restore();
  }
  window.render = render;
  // YouTube thumbnail (drawn at 1920x1080, saved at 1280x720): EP.thumb = {l: [3 lines], i: icon, c: card colour, st: stamp}
  window.renderThumb = () => {
    const H0 = EP.thumb, t = 1.3; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H); const g = ctx.createRadialGradient(1480, 560, 60, 1480, 560, 900); g.addColorStop(0, "#F3B44A"); g.addColorStop(1, "rgba(231,225,214,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); poly([[0, 0], ...tornPts(46, 0, 46, H, 40, 16, 11), [0, H]]); pfill(C.creamDk, 1, 0.12);
    ctx.save(); ctx.translate(1500, 560); ctx.rotate(0.035); rr(-330, -400, 660, 800, 40); pfill(H0.c || C.teal, 2, 0.16); tape(0, -400, 200, -0.03); dicon(H0.i, 0, -40, 3.1, t); ctx.restore(); ctx.save(); ctx.translate(1500, 860); ctx.rotate(-0.07); rr(-300, -105, 600, 210, 16); pfill(C.red, 1.8); ctx.lineWidth = 8; ctx.strokeStyle = "rgba(255,255,255,0.8)"; rr(-280, -85, 560, 170, 10); ctx.stroke(); T(H0.st || "MYTH " + EP.n, 0, 62, 165, "#FFFFFF", 510); ctx.restore();
    let y = 60; const P0 = H0.l.map((s) => fitPx(s, 330, 1010)), k = Math.min(1, 900 / P0.reduce((a, b) => a + b * 1.06, 0)); y = 540 - P0.reduce((a, b) => a + b * 1.06 * k, 0) / 2; H0.l.forEach((s, i) => { const p = Math.floor(P0[i] * k), last = i === H0.l.length - 1, w = measure(s, F.title(p)); y += p * 1.06; if (last) { ctx.save(); ctx.translate(90 + w / 2, y - p * 0.48); ctx.rotate(-0.014); rr(-w / 2 - 34, -p * 0.58, w + 68, p * 1.16, 8); pfill(C.red, 1.6); ctx.restore(); } title(s, 90, y - p * 0.12, p, last ? C.yellow : "#FFFFFF", "left", 1, 1100); });
    strip("iGAMING MYTHS vs REALITY", 360, 1035, 44, C.ink, C.card, -0.01, 1, F.ui(700, 44));
  };
  const q = new URLSearchParams(location.search);
  Promise.all(["400 100px Anton", "500 50px Fredoka", "600 50px Fredoka", "700 50px Fredoka"].map((f) => document.fonts.load(f))).catch(() => {}).then(() => document.fonts.ready).then(() => { window.READY = true; if (q.has("t")) return render(parseFloat(q.get("t"))); if (q.has("still")) return; const s = performance.now(), loop = () => { render(((performance.now() - s) / 1000) % DUR); requestAnimationFrame(loop); }; loop(); });
})();
