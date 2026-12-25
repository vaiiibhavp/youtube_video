// Paper Cut, landscape (1920x1080) long-form explainer. Pure Canvas 2D, same look as the paper-cut reels:
// cream torn paper, Anton titles (white + yellow, black outline), two-word paper-strip captions with one red keyword,
// red seals, step badges, paper cards with drop shadows and grain, 12 fps boil, and the creator's Lottie host (bottom right).
// Contract: window.render(t), window.DUR, window.READY, window.EV, window.SCENES (k = music mood), window.CHAPTERS.
// Layout: badge + section strip y 30-90 · headline y 110-250 (x 110, left aligned) · stage x 90-1420, y 290-890
// · SOURCE strip y ~915 · captions y ~990 (centred on x 755) · host right column (x 1440-1900), feet at the bottom.
// This video: iGaming Fraud Files, episode 2: can a deepfake pass a casino ID check?. Values on screen marked "example" are illustrative.
// v2 motion/paper from the reels: 2.5D-lit host (host3d.js), arrivals, camera push-in and slides, word-by-word headlines, tape, fibres, vignette.
(function () {
  const W = 1920, H = 1080, CX = 755;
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
  const SECTIONS = ["INTRO", "WHY + THE 3 CHECKS", "THE DOCUMENT", "THE FACE", "AROUND THE CAMERA", "REAL CASES", "WHAT CATCHES IT", "THE ANSWER", "NEXT"];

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

  // ---------- the scenes (each starts at a line id) ----------
  // scene: { at, sec, bg, mood, head: [white, yellow], clue?, draw(t, S), sfx() -> [[t, type, dur?]] }
  const SC = [];
  const scene = (o) => SC.push(o);
  const cu = (id, w, lead = 0.18) => wt(id, w) - lead;             // cue: a word's start minus a small lead
  const P = (t, id, w, d = 0.3) => Math.max(0, pop(t, cu(id, w), d));
  const on = (t, id, w) => t >= cu(id, w, 0.05);
  const jit = (t, seed, amp, fn) => { ctx.save(); ctx.translate(...boil(t, seed, amp)); fn(); ctx.restore(); };
  const EX = (x, y, a = 1) => strip("example", x, y, 22, C.ink2, C.note, 0.03, a, F.ui(600, 22));
  const lab = (s, x, y, px = 28, col = C.ink, a = 1, al = "center") => txt(s, x, y, F.ui(700, px), col, al, a);
  const big = (s, x, y, px, col = C.yellow, a = 1, mw = 1200) => title(s, x, y, px, col, "center", a, mw);
  const block = (s, x, y, px, bg = C.red, a = 1, rot = -0.015, col = "#FFFFFF") => { if (a > 0) { ctx.save(); arrive(a, x, y); strip(s, x, y, px, col, bg, rot, a, F.title(px)); ctx.restore(); } };
  // case names
  const FR = ["FAKE IDENTITIES", "BONUS ABUSE", "STOLEN CARDS", "CHARGEBACK FRAUD", "ACCOUNT TAKEOVER", "COLLUSION", "BOTS", "MATCH-FIXING", "MONEY LAUNDERING", "AFFILIATE FRAUD"];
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
  // the ten icons (about 100 px at s = 1)
  function ic(i, cx, cy, s, t, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.scale(s, s); const c = FCOL[i];
    if (i === 0) { idc(-8, -6, 88, -0.12, 1, "", C.card, 4); idc(8, 8, 88, 0.08, 1, "", C.card, 9); txt("?", -16, 26, F.title(34), C.red, "center"); }
    if (i === 1) { coupon(-8, -8, 92, -0.14, 1); coupon(8, 10, 92, 0.08, 1); }
    if (i === 2) { payCard(0, 0, 100, -0.1, t, 1, C.blue); cross(26, 18, 22, 1); }
    if (i === 3) { ctx.save(); ctx.lineWidth = 15; ctx.strokeStyle = C.teal; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(0, 6, 36, -0.4, Math.PI * 1.35); ctx.stroke(); ctx.restore(); poly([[-34, -52], [-34, -10], [4, -34]]); pfill(C.teal, 0.4); txt("€", 0, 22, F.title(44), C.ink, "center"); }
    if (i === 4) keyG(-8, 0, 0.62, C.yellow, -0.6 + 0.08 * Math.sin(t * 4));
    if (i === 5) { [["♠", -30, C.ink], ["♥", 4, C.red], ["♦", 36, C.red]].forEach(([q, x, k], j) => { ctx.save(); ctx.translate(x, 0); ctx.rotate((j - 1) * 0.22); rr(-24, -36, 48, 72, 7); pfill(C.card, 0.6); txt(q, 0, 16, F.ui(700, 44), k, "center"); ctx.restore(); }); }
    if (i === 6) { rr(-46, -32, 92, 64, 10); pfill("#8D98A3", 0.8); [-1, 1].forEach((q) => { ctx.beginPath(); ctx.arc(q * 28, -14, 6, 0, 7); ctx.fillStyle = (Math.floor(t * 6) + q) % 3 ? C.green : C.yellow; ctx.fill(); }); txt("BOT", 0, 20, F.title(36), "#FFFFFF", "center"); }
    if (i === 7) { ctx.beginPath(); ctx.arc(0, 0, 44, 0, 7); pfill("#FFFFFF", 0.8); poly([0, 1, 2, 3, 4].map((k) => [Math.cos(k * 1.2566 - 1.57 + t * 0.6) * 18, Math.sin(k * 1.2566 - 1.57 + t * 0.6) * 18])); ctx.fillStyle = C.ink; ctx.fill(); for (let k = 0; k < 5; k++) { const q = k * 1.2566 - 1.57 + t * 0.6; ctx.beginPath(); ctx.arc(Math.cos(q) * 42, Math.sin(q) * 42, 9, 0, 7); ctx.save(); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore(); } }
    if (i === 8) { rr(-44, -48, 88, 96, 10); pfill("#F4F1EA", 0.9); ctx.beginPath(); ctx.arc(0, 8, 30, 0, 7); pfill(C.blue, 0.2); ctx.save(); ctx.translate(0, 8); ctx.rotate(t * 3); rr(-16, -9, 32, 18, 3); pfill("#7FB77E", 0.2); ctx.restore(); ctx.fillStyle = C.ink3; ctx.fillRect(-34, -40, 40, 8); }
    if (i === 9) { ctx.beginPath(); ctx.arc(0, 0, 44, 0.35, Math.PI * 2 - 0.35); ctx.lineTo(20, 0); ctx.closePath(); pfill("#D9A866", 0.8); [[-18, -14], [6, -26], [-6, 14], [-28, 10], [12, 26]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fillStyle = "#5A3A20"; ctx.fill(); }); }
    ctx.restore();
  }
  // a manila case file with its tab, icon and name
  function file(i, cx, cy, w, t, a = 1, opt = {}) {
    if (a <= 0) return; const h = w * 0.74, col = opt.off ? C.creamDk : "#E9CF9B";
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 330 + i, opt.hot ? 4 : 1.2)); ctx.rotate((rnd(i * 5 + 1) - 0.5) * 0.05);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2 - h * 0.12, w * 0.42, h * 0.3, w * 0.04); pfill(opt.hot ? C.red : "#D9B877", 0.7);
    rr(-w / 2, -h / 2, w, h, w * 0.04); pfill(col, 0.9); if (opt.hot) { ctx.lineWidth = w * 0.022; ctx.strokeStyle = C.red; ctx.stroke(); }
    txt("No. " + (i + 1), -w * 0.44, -h / 2 - h * 0.02, F.ui(700, Math.round(w * 0.085)), opt.hot ? "#FFFFFF" : C.ink, "left");
    ic(i, 0, -h * 0.1, w / (i === 3 || i === 7 || i === 8 ? 225 : 190), t, opt.off ? 0.5 : 1);
    let px = Math.round(w * 0.115); while (px > 9 && measure(FR[i], F.title(px)) > w * 0.88) px--; txt(FR[i], 0, h * 0.4, F.title(px), C.ink, "center");
    ctx.restore();
  }
  const WALL = (i) => [235 + (i % 5) * 262, 470 + Math.floor(i / 5) * 260];
  const wall = (t, at, opt = () => ({}), a = 1) => FR.forEach((_, i) => { const [x, y] = WALL(i); file(i, x, y, 225, t, a * Math.max(0, pop(t, at + i * 0.07, 0.3)), opt(i)); });
  // red string between two points, k = 0..1
  function string(x0, y0, x1, y1, k, color = C.red, lw = 7) {
    if (k <= 0) return; k = clamp(k); ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.shadowColor = "rgba(45,22,10,0.3)"; ctx.shadowBlur = 6; ctx.shadowOffsetY = 4;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, k), lerp(y0, y1, k)); ctx.stroke(); ctx.restore(); pin(x0, y0); if (k >= 1) pin(x1, y1);
  }
  // panel with header band
  function panel(cx, cy, w, h, head, t, a = 1, band = C.ink, bg = C.card, seed = 5) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, seed + cx, 1.2));
    rr(-w / 2, -h / 2, w, h, 16); pfill(bg, 1); tape(-w / 2 + 16, -h / 2 + 8, 90, -0.7);
    if (head) { ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, 58, [16, 16, 0, 0]); pfill(band, 0, 0.06); txt(head, 0, -h / 2 + 39, F.ui(700, 27), band === C.ink ? C.yellow : "#FFFFFF", "center"); }
    ctx.restore();
  }
  function box(cx, cy, w, h, label, sub, t, a = 1, hot = 0, col = C.card) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(...boil(t, 500 + cx + cy, hot ? 5 : 1.3));
    rr(cx - w / 2, cy - h / 2, w, h, 14); pfill(hot ? "#FBE0D8" : col, 0.8); if (hot) { ctx.lineWidth = 5; ctx.strokeStyle = C.red; ctx.stroke(); }
    let px = 40; while (px > 18 && measure(label, F.title(px)) > w - 30) px--; txt(label, cx, cy + (sub ? -2 : px * 0.36), F.title(px), hot ? C.red : C.ink, "center"); if (sub) txt(sub, cx, cy + 34, F.ui(600, 24), C.ink2, "center"); ctx.restore();
  }
  // counter that rolls up to a value
  const roll = (t, at, d, v) => Math.round(v * inOut(seg(t, at, at + d)));
  const money = (n) => n.toLocaleString("en-US");
  // a slip moving on a line, k = 0..1
  function slip(s, x0, y0, x1, y1, k, bg = C.yellow, ink = C.ink, px = 30) { if (k <= 0 || k >= 1) return; const e = inOut(k); strip(s, lerp(x0, x1, e), lerp(y0, y1, e) - 14 * Math.sin(k * Math.PI), px, ink, bg, -0.03, clamp(Math.sin(k * Math.PI) * 5), F.ui(700, px)); }
  const loopK = (t, S, sp, off = 0) => ((t - S.t0) * sp + off + 10) % 1;
  // ---- scene helpers ----
  function opener(n, at, head, extra) {
    scene({ at, sec: n + 1, bg: "cream", mood: 1, head, sfx: () => [[t0(at) + 0.12, "stamp"]],
      draw: (t, S) => {
        FR.forEach((_, i) => { const x = 155 + i * 133, cur = i === n; if (i < 9) { ctx.fillStyle = i < n ? C.red : C.creamDk; ctx.fillRect(x + 24, 316, 85, 8); } stepBadge(i + 1, x, 320, i <= n, 1, cur ? 34 : 24); if (i < n) check(x + 18, 298, 0.32, C.green, 1); });
        file(n, 470, 640, 530, t, Math.max(0.001, pop(t, S.t0 + 0.02, 0.35)), { hot: true });
        ctx.save(); ctx.translate(1080, 610); ctx.rotate(0.015); extra(t, S); ctx.restore();
      } });
  }
  const OP = (o) => scene(Object.assign({ bg: "cream", mood: 2 + (SC.length % 4), sfx: () => [] }, o));
  function door(cx, cy, w, h, t, a = 1) {
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); rr(cx - w / 2, cy - h / 2, w, h, 20); pfill(C.ink, 1.2); rr(cx - w / 2 + 34, cy - h / 2 + 120, w - 68, h - 120, 10); pfill("#4A2A1C", 0.2);
    const f = Math.floor(t * 6); for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(cx - w / 2 + 18 + i * (w - 36) / 11, cy - h / 2 + 16, 7, 0, 7); ctx.fillStyle = (i + f) % 2 ? C.yellow : "#8A7A4A"; ctx.fill(); }
    title("CASINO", cx, cy - h / 2 + 95, 66, C.yellow, "center", 1, w - 50); ctx.restore();
  }
  // ---- props for this episode ----
  // a face-check frame: grey placeholder circle inside brackets, a scan line; m = mask 0..1 (lilac disc over the grey), ox = mask offset
  function face(cx, cy, s, t, a = 1, m = 0, ok = 0, ox = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.beginPath(); ctx.arc(0, -14, 62, 0, 7); ctx.fillStyle = C.ink3; ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 104, 92, 44, 0, Math.PI, 2 * Math.PI); ctx.fill();
    if (m > 0) { ctx.save(); ctx.globalAlpha *= clamp(m); ctx.translate(ox, 0); ctx.beginPath(); ctx.arc(0, -14, 66, 0, 7); pfill(C.lilac, 0.6); ctx.setLineDash([9, 8]); ctx.lineWidth = 4; ctx.strokeStyle = "#6B55B5"; ctx.stroke(); ctx.restore(); }
    ctx.strokeStyle = ok > 0 ? C.green : ok < 0 ? C.red : C.ink; ctx.lineWidth = 8; ctx.lineCap = "round"; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.moveTo(dx * 118, dy * 78); ctx.lineTo(dx * 118, dy * 112); ctx.lineTo(dx * 84, dy * 112); ctx.stroke(); });
    if (!ok) { ctx.fillStyle = "rgba(217,71,43,0.6)"; ctx.fillRect(-116, -108 + ((t * 0.8) % 1) * 214, 232, 6); }
    ctx.restore();
  }
  function passport(cx, cy, w, rot, a = 1, chip = 0, t = 0) {
    if (a <= 0) return; const h = w * 0.7;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot); rr(-w / 2, -h / 2, w, h, w * 0.04); pfill("#7A2F3A", 1);
    title("PASSPORT", 0, -h * 0.16, w * 0.15, "#F3D68A", "center", 1, w * (chip > 0 ? 0.52 : 0.8)); ctx.beginPath(); ctx.arc(-w * 0.27, h * 0.18, w * 0.11, 0, 7); ctx.fillStyle = "#C9A99A"; ctx.fill(); ctx.fillStyle = "#F3D68A"; for (let i = 0; i < 3; i++) ctx.fillRect(-w * 0.08, h * 0.05 + i * h * 0.12, w * (0.42 - i * 0.07), h * 0.045);
    if (chip > 0) { const g = 1 + 0.06 * Math.sin(t * 6); ctx.save(); ctx.translate(w * 0.36, -h * 0.34); ctx.scale(chip * g, chip * g); rr(-w * 0.07, -w * 0.05, w * 0.14, w * 0.1, 6); pfill("#E8C46A", 0.8); ctx.strokeStyle = "#8A6A20"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w * 0.07, 0); ctx.lineTo(w * 0.07, 0); ctx.moveTo(0, -w * 0.05); ctx.lineTo(0, w * 0.05); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }
  function lensCam(cx, cy, s, a = 1, dead = 0) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.scale(s, s); rr(-90, -56, 180, 116, 18); pfill(C.ink, 1); rr(-40, -78, 80, 30, 8); pfill(C.ink, 0.4); ctx.beginPath(); ctx.arc(0, 2, 42, 0, 7); pfill(dead ? C.ink3 : C.blue, 0.4); ctx.beginPath(); ctx.arc(-12, -10, 11, 0, 7); ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.fill(); ctx.beginPath(); ctx.arc(66, -34, 7, 0, 7); ctx.fillStyle = dead ? C.ink3 : C.red; ctx.fill(); ctx.restore(); }
  function building(cx, cy, s, col, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.scale(s, s); poly([[-54, -14], [0, -46], [54, -14]]); pfill(col, 0.6); [-38, -13, 13, 38].forEach((x) => { rr(x - 7, -10, 14, 40, 2); pfill(col, 0.3); }); rr(-54, 32, 108, 13, 3); pfill(col, 0.5); ctx.restore(); }
  function callWin(cx, cy, w, h, t, a, head, col = C.ink) { panel(cx, cy, w, h, head, t, a, col); if (a > 0) { ctx.beginPath(); ctx.arc(cx - w / 2 + 40, cy - h / 2 + 30, 9, 0, 7); ctx.fillStyle = Math.floor(t * 2) % 2 ? C.red : "#7A2A1C"; ctx.fill(); } }
  // three-check strip, used at the top of each part; cur = lit, broken = crossed
  const CK = [["1. DOCUMENT", C.amber], ["2. FACE MATCH", C.lilac], ["3. LIVE PERSON", C.blue]];
  function ckRow(t, y, cur, br = [], a = 1) { CK.forEach(([s, c], i) => { const x = 330 + i * 425, on2 = i === cur; jit(t, 20 + i, on2 ? 2 : 0.8, () => { pcard(x, y, 390, 84, 0, on2 ? c : C.card, 14, a); lab(s, x, y + 13, 36, on2 ? C.ink : C.ink3); }); if (br.includes(i)) cross(x + 180, y - 34, 24, 1); }); }

  // ================= COLD OPEN =================
  OP({ at: "i1", sec: 0, mood: 6, head: ["A VIDEO CALL.", "SOMEONE ELSE'S FACE."], sfx: () => [[wt("i1", "someone"), "alert"]],
    draw: (t, S) => { callWin(560, 600, 860, 560, t, 1, "ID CHECK · LIVE"); const m = seg(t, cu("i1", "wearing"), cu("i1", "someone")); face(560, 610, 1.75, t, 1, 1, 0, 3 * Math.sin(t * 7)); idc(1230, 480, 320, 0.05 + 0.02 * Math.sin(t * 3), 1, "", C.card, 4); arrow(1060, 540, 760, 590, t, 1, true, C.red); lab("the face on the ID", 1230, 620, 30); if (m > 0) block("NOT HIS FACE", 1220, 740, 60, C.red, pop(t, cu("i1", "someone")), -0.04); SRC("Policía Nacional (Spain), Aug 2026 · reconstruction"); } });
  OP({ at: "i2", sec: 0, mood: 7, head: ["THEN THE SOFTWARE", "LAGS."], sfx: () => [[wt("i2", "lags"), "alert"], [wt("i2", "disappears"), "stamp"]],
    draw: (t, S) => { const l = on(t, "i2", "lags"), g = cu("i2", "disappears"), off = t > g && t < t0("i2") + 60; const hide = off ? 1 - seg(t, g, g + 0.12) : 1; callWin(560, 600, 860, 560, t, 1, l ? "ID CHECK · LAGGING..." : "ID CHECK · LIVE", l ? C.red : C.ink); const j = l && !off ? 40 * (rnd(Math.floor(t * 14)) - 0.5) : 3 * Math.sin(t * 7); face(560, 610, 1.75, l && !off ? S.t0 : t, 1, hide, off ? -1 : 0, j); if (l && !off) for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(185,163,240,0.5)`; ctx.fillRect(330 + rnd(i + Math.floor(t * 10)) * 200, 430 + i * 60, 260, 12); }
      if (off) { block("REAL FACE", 560, 830, 60, C.red, pop(t, g + 0.1)); } clock(1230, 520, 130, t, 1, off ? C.red : C.ink, l ? 1.2 : 6); if (on(t, "i2", "one")) block("1 SECOND", 1230, 740, 80, C.yellow, P(t, "i2", "one"), -0.03, C.ink); else lab("the mask is a computer picture", 1230, 720, 30); SRC("Policía Nacional (Spain) · Help Net Security, Aug 2026"); } });
  OP({ at: "i3", sec: 0, mood: 7, head: ["38 ATTEMPTS.", "MORE THAN 30 IDENTITIES."], sfx: () => [[wt("i3", "38"), "hit"], [wt("i3", "30"), "hit"], [wt("i4", "verdict"), "stamp"]],
    draw: (t, S) => { const a = cu("i3", "38"), b = cu("i3", "30"); for (let i = 0; i < 38; i++) { const x = 150 + (i % 13) * 101, y = 370 + Math.floor(i / 13) * 92, k = seg(t, a - 0.4 + i * 0.025, a - 0.2 + i * 0.025); idc(x, y, 88, (rnd(i) - 0.5) * 0.12, Math.max(0.001, pop(t, S.t0 + 0.02 + i * 0.012)), "", k > 0.5 ? "#FBE0D8" : C.card, i + 1); }
      jit(t, 31, 2, () => { pcard(430, 755, 560, 200, -0.012, C.red, 18, 1); big(t < a - 0.4 ? "?" : String(Math.max(1, roll(t, a - 0.4, 0.9, 38))), 430, 800, 140, "#FFFFFF"); lab("attempts", 430, 838, 28, "#FFFFFF"); }); const k = P(t, "i3", "30"); if (k) jit(t, 32, 2, () => { pcard(1080, 755, 560, 200, 0.012, C.ink, 18, k); big("30+", 1080, 800, 140, C.yellow, k); lab("real people's identities", 1080, 838, 28, "#FFFFFF", k); });
      if (on(t, "i4", "suspect")) block("SUSPECT, NO VERDICT YET", 755, 560, 74, C.ink2, P(t, "i4", "suspect"), -0.03); SRC("Policía Nacional (Spain) · Help Net Security, Aug 2026"); } });
  OP({ at: "i5", sec: 0, mood: 1, head: ["CAN A DEEPFAKE PASS", "A CASINO ID CHECK?"], sfx: () => [[wt("i5", "pass"), "pop"], [wt("i5", "sometimes"), "hit"], [wt("i6", "three"), "snap"], [wt("i6", "catches"), "chime"]],
    draw: (t, S) => { const s = P(t, "i5", "sometimes"), n = t0("i6") - 0.2; if (t < n) { door(1160, 600, 420, 560, t); face(430, 600, 1.7, t, pop(t, S.t0 + 0.02), 1, 0, 3 * Math.sin(t * 6)); arrow(680, 600, 930, 600, t, 1, true, C.red, 9); big("?", 800, 540, 130, C.yellow); if (s) block("SOMETIMES", 755, 830, 110, C.red, s, -0.03); return; }
      ["3 CHECKS TO BEAT", "WHERE THEY BREAK", "WHAT CATCHES THEM ANYWAY"].forEach((q, i) => { const k = pop(t, [cu("i6", "three"), cu("i6", "where"), cu("i6", "what")][i]); const y = 420 + i * 175; if (k > 0) { jit(t, 35 + i, 1.4, () => pcard(755, y, 1200, 150, (i - 1) * 0.008, C.card, 18, k)); stepBadge(i + 1, 220, y, true, k, 42); big(q, 800, y + 28, 78, ["#FFFFFF", "#F0795F", "#7FD3A2"][i], k, 980); } }); } });

  OP({ at: "w1", sec: 1, mood: 4, head: ["WHY FAKE A FACE", "FOR A CASINO?"], sfx: () => [[wt("w2", "bonus"), "pop"], [wt("w2", "money"), "pop"], [wt("w2", "victim"), "stamp"]],
    draw: (t, S) => { const vk = P(t, "w2", "trail"); idc(330, 600, 440, -0.03 + 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "NOT HIM", C.card, 4); lab(vk ? "the victim gets the blame" : "an account in someone else's name", 330, 800, 30, vk ? C.red : C.ink); if (vk) block("VICTIM", 330, 420, 70, C.red, vk, -0.05);
      [["CLAIM BONUSES AGAIN", "bonus", C.yellow], ["MOVE STOLEN MONEY", "stolen", C.green], ["HIDE THE REAL PERSON", "wrong,", C.lilac]].forEach(([q, w, c], i) => { const k = P(t, "w2", w), y = 420 + i * 175; jit(t, 141 + i, 1.4, () => pcard(1010, y, 720, 145, 0, k ? c : C.card, 16, pop(t, S.t0 + 0.12 + i * 0.1))); lab(k ? q : "?", 1070, y + 15, 44, k ? C.ink : C.ink3); if (i === 0) coupon(730, y, 110, -0.08, k); if (i === 1 && k) coin(730, y, 44, k); if (i === 2 && k) face(730, y + 4, 0.44, t, k, 1); }); } });

  // ================= 1 THE THREE CHECKS =================
  OP({ at: "a1", sec: 1, mood: 2, head: ["OPENING AN ACCOUNT:", "3 QUESTIONS."], sfx: () => [[wt("a1", "three"), "hit"]],
    draw: (t, S) => { phone(330, 600, 320, 560, -0.02, pop(t, S.t0 + 0.02), (w, h) => { txt("NEW ACCOUNT", 0, -h / 2 + 100, F.title(44), C.ink, "center"); ["Name", "Birthday", "Address"].forEach((q, i) => { rr(-w / 2 + 26, -h / 2 + 140 + i * 92, w - 52, 68, 10); pfill("#FFFFFF", 0.3, 0.05); txt(q, -w / 2 + 44, -h / 2 + 184 + i * 92, F.ui(700, 28), C.ink2, "left"); }); rr(-w / 2 + 26, h / 2 - 120, w - 52, 76, 38); pfill(C.green, 0.5); txt("VERIFY ME", 0, h / 2 - 68, F.title(38), "#FFFFFF", "center"); });
      CK.forEach(([s, c], i) => { const k = pop(t, S.t0 + 0.35 + i * 0.28), y = 410 + i * 185; if (k > 0) { jit(t, 41 + i, 1.4, () => pcard(1010, y, 720, 155, 0, c, 16, k)); big("?", 730, y + 40, 110, "#FFFFFF", k); lab(["Is the document real?", "Is it the same person?", "Is a live human there?"][i], 1060, y + 14, 42, C.ink, k); } }); } });
  OP({ at: "a2", sec: 1, mood: 3, head: ["CHECK 1:", "IS THE DOCUMENT REAL?"], sfx: () => [[wt("a2", "passport"), "pop"], [wt("a2", "software"), "tick"], [wt("a2", "editing"), "alert"]],
    draw: (t, S) => { ckRow(t, 350, 0); passport(480, 640, 600, -0.02, pop(t, S.t0 + 0.05)); const k = P(t, "a2", "software"); if (k) { ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = C.green; ctx.fillRect(180, 440 + ((t * 0.7) % 1) * 400, 600, 8); ctx.restore(); lens(480 + 180 * Math.cos(t * 1.4), 640 + 90 * Math.sin(t * 1.9), 78, 0.7, k); }
      [["Text matches", "looks"], ["Right layout", "signs"], ["No signs of editing", "editing"]].forEach(([s, w], i) => { const q = P(t, "a2", w), y = 500 + i * 130; jit(t, 45 + i, 1.2, () => pcard(1130, y, 520, 108, 0, C.card, 14, pop(t, S.t0 + 0.15 + i * 0.1))); lab(s, 905, y + 13, 36, C.ink, pop(t, S.t0 + 0.15 + i * 0.1), "left"); check(1345, y, 0.8, C.green, q); }); EX(480, 880); } });
  OP({ at: "a3", sec: 1, mood: 4, head: ["CHECK 2:", "IS IT THE SAME PERSON?"], sfx: () => [[wt("a3", "selfie"), "pop"], [wt("a3", "compares"), "tick"], [wt("a3", "document"), "chime"]],
    draw: (t, S) => { ckRow(t, 350, 1); idc(330, 640, 440, -0.03, pop(t, S.t0 + 0.05), "", C.card, 3); lab("the document photo", 330, 830, 30); const k = P(t, "a3", "selfie"); phone(1190, 640, 260, 440, 0.03, k || pop(t, S.t0 + 0.1), (w, h) => { ctx.beginPath(); ctx.arc(0, -10, 74, 0, 7); ctx.fillStyle = C.ink3; ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 150, 110, 60, 0, Math.PI, 6.28); ctx.fill(); txt("SELFIE", 0, -h / 2 + 84, F.title(40), C.ink, "center"); }); const c = seg(t, cu("a3", "compares"), cu("a3", "document") + 0.2); if (c > 0) { for (let i = 0; i < 5; i++) { ctx.save(); ctx.strokeStyle = C.green; ctx.lineWidth = 5; ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.moveTo(230 + 30 * Math.cos(i * 1.26), 665 + 30 * Math.sin(i * 1.26)); const ex = 1190 + 50 * Math.cos(i * 1.26), ey = 625 + 50 * Math.sin(i * 1.26); ctx.lineTo(lerp(230, ex, c), lerp(665, ey, c)); ctx.stroke(); ctx.restore(); } } if (c >= 1) block("MATCH ✓", 755, 520, 66, C.green, pop(t, cu("a3", "document") + 0.2)); EX(755, 800); } });
  OP({ at: "a4", sec: 1, mood: 5, head: ["CHECK 3:", "IS A LIVE HUMAN THERE?"], sfx: () => [[wt("a4", "liveness"), "stamp"], [wt("a4", "turn"), "pop"], [wt("a4", "blink"), "pop"], [wt("a4", "closer"), "pop"]],
    draw: (t, S) => { ckRow(t, 350, 2); const tn = on(t, "a4", "Turn"), bl = on(t, "a4", "Blink"), cl = on(t, "a4", "Move"); face(420 + (tn && !bl ? 40 * Math.sin(t * 5) : 0), 650, cl ? 1.75 : 1.4, t, pop(t, S.t0 + 0.05), 0, cl ? 1 : 0); [["TURN YOUR HEAD", "Turn"], ["BLINK", "Blink"], ["MOVE CLOSER", "Move"]].forEach(([s, w], i) => { const q = P(t, "a4", w), y = 480 + i * 135; jit(t, 51 + i, 1.2, () => pcard(1080, y, 600, 112, 0, q ? C.note : C.card, 14, pop(t, S.t0 + 0.12 + i * 0.1))); lab(q ? s : "?", 1040, y + 14, 42, q ? C.ink : C.ink3); check(1330, y, 0.85, C.green, q); }); if (on(t, "a4", "liveness")) block("LIVENESS CHECK", 1080, 860, 56, C.blue, P(t, "a4", "liveness"), 0); } });
  OP({ at: "a5", sec: 1, mood: 6, head: ["3 SIMPLE QUESTIONS.", "3 WAYS TO CHEAT."], sfx: () => [[wt("a5", "criminals"), "alert"], [wt("a5", "every"), "stamp"]],
    draw: (t, S) => { CK.forEach(([s, c], i) => { const x = 300 + i * 455, k = seg(t, cu("a5", "answer") + i * 0.2, cu("a5", "answer") + 0.25 + i * 0.2); panel(x, 600, 400, 460, s, t, pop(t, S.t0 + 0.02 + i * 0.07), k > 0 ? C.red : C.ink, k > 0 ? "#FBE0D8" : C.card); if (i === 0) passport(x, 610, 280, 0.02 * Math.sin(t * 3), 1); if (i === 1) idc(x, 610, 290, 0.02 * Math.sin(t * 3 + 1), 1, "", C.card, 6); if (i === 2) face(x, 620, 1.05, t, 1); cross(x, 610, 92, k); }); } });

  // ================= 2 THE DOCUMENT =================
  OP({ at: "b1", sec: 2, mood: 2, head: ["BREAKING CHECK 1:", "THE DOCUMENT."], sfx: () => [[wt("b1", "printer"), "drawer"], [wt("b1", "skill"), "pop"]],
    draw: (t, S) => { const p = P(t, "b1", "printer"), k = (t * 0.35) % 1; jit(t, 61, p ? 4 : 1, () => { rr(180, 520, 560, 240, 24); pfill("#8D98A3", 1.2); rr(230, 470, 460, 70, 12); pfill(C.ink2, 0.5); rr(240, 700, 440, 24, 8); pfill(C.ink, 0.2); ctx.beginPath(); ctx.arc(690, 570, 11, 0, 7); ctx.fillStyle = Math.floor(t * 5) % 2 ? C.green : C.yellow; ctx.fill(); }); ctx.save(); ctx.beginPath(); ctx.rect(200, 712, 520, 260); ctx.clip(); idc(460, 640 + 190 * k, 330, 0, 1, "", C.card, 8); ctx.restore(); lab("the old way", 460, 430, 38); if (p) block("PRINTER", 1090, 470, 80, C.ink2, p); const q = P(t, "b1", "skill"); if (q) block("+ REAL SKILL", 1090, 620, 80, C.amber, q, 0.02); else [0, 1, 2].forEach((i) => spark(960 + i * 130, 740, 30, t + i, C.red)); } });
  OP({ at: "b2", sec: 2, mood: 3, head: ["THEN AI MADE IT", "CHEAP."], sfx: () => [[wt("b2", "OnlyFake"), "alert"], [wt("b2", "AI"), "grains", 1], [wt("b2", "around"), "hit"]],
    draw: (t, S) => { jit(t, 71, 1.3, () => { pcard(560, 600, 860, 540, 0, C.card, 18, pop(t, S.t0 + 0.02)); rr(130, 330, 860, 66, 16); pfill(C.ink, 0, 0.06); [C.red, C.yellow, C.green].forEach((q, i) => { ctx.beginPath(); ctx.arc(170 + i * 36, 363, 11, 0, 7); ctx.fillStyle = q; ctx.fill(); }); lab(on(t, "b2", "OnlyFake") ? "ONLYFAKE" : "A WEBSITE", 560, 375, 30, C.yellow); }); const st = cu("b2", "sold"); for (let i = 0; i < 9; i++) idc(270 + (i % 3) * 290, 480 + Math.floor(i / 3) * 145, 210, 0, t > st ? pop(t, st + i * 0.09) : (i < 3 ? pop(t, S.t0 + 0.1 + i * 0.1) : 0), "", C.card, i + 2 + (t > st ? Math.floor(t * 2) : 0)); const k = P(t, "b2", "around"); if (k) seal(1220, 580, 170, "$15", "PER FAKE ID", t, k, 130); else block("MADE WITH AI", 1220, 580, 54, C.red, P(t, "b2", "AI") || 0); EX(200, 895); SRC("US Department of Justice · 404 Media", 1); } });
  OP({ at: "b3", sec: 2, mood: 4, head: ["REPORTERS TRIED IT.", "IT PASSED."], sfx: () => [[wt("b3", "used"), "pop"], [wt("b3", "pass"), "stamp"]],
    draw: (t, S) => { const k = seg(t, cu("b3", "used"), cu("b3", "pass")), ok = P(t, "b3", "pass"); box(1160, 600, 480, 400, "", "", t, pop(t, S.t0 + 0.04)); lab("CRYPTO EXCHANGE", 1160, 460, 40); lab("ID check", 1160, 510, 30, C.ink2); arrow(620, 600, 890, 600, t, 1, true, ok ? C.green : C.ink3, 9); passport(lerp(350, 1140, inOut(k)), lerp(600, 640, k), lerp(430, 300, k), -0.03, pop(t, S.t0 + 0.02)); if (k < 0.3) lab("AI-made passport photo", 350, 800, 30, C.ink); if (ok) block("PASSED", 1160, 770, 90, C.red, ok, -0.05); block("2024 TEST", 340, 380, 50, C.ink2, pop(t, S.t0 + 0.15)); SRC("404 Media · Cointelegraph (Feb 2024)"); } });
  OP({ at: "b4", sec: 2, mood: 5, head: ["THE OPERATOR", "PLEADED GUILTY."], sfx: () => [[wt("b4", "guilty"), "stamp"], [wt("b4", "10,000"), "hit"]],
    draw: (t, S) => { const g = P(t, "b4", "guilty"), n = cu("b4", "10,000"); doc(380, 600, 460, 500, -0.02, "NEW YORK COURT", pop(t, S.t0 + 0.02)); if (g) block("GUILTY PLEA", 380, 690, 80, C.red, g, -0.08); for (let i = 0; i < 24; i++) idc(780 + (i % 6) * 118, 380 + Math.floor(i / 6) * 84, 102, 0, pop(t, S.t0 + 0.1 + i * 0.03), "", t > n ? "#FBE0D8" : C.card, i + 1); jit(t, 81, 2, () => { pcard(1080, 790, 640, 170, 0.01, C.ink, 18, 1); big(t < n - 0.4 ? "?" : money(Math.max(1, roll(t, n - 0.4, 0.9, 10000))), 1080, 822, 118, C.yellow); lab("fake documents (about)", 1080, 862, 26, "#FFFFFF"); }); SRC("US Attorney, Southern District of New York (Feb 2026)"); } });
  OP({ at: "b5", sec: 2, mood: 6, clue: 1, head: ["A CHECK THAT ONLY", "SEES A PICTURE."], sfx: () => [[wt("b5", "picture"), "pop"], [wt("b5", "made"), "stamp"]],
    draw: (t, S) => { lensCam(330, 600, 2.1, pop(t, S.t0 + 0.02)); lab("the check", 330, 790, 34); arrow(560, 600, 740, 600, t, 1); jit(t, 85, 1.6, () => { pcard(1050, 600, 580, 440, 0.02, "#FFFFFF", 6, pop(t, S.t0 + 0.08)); }); passport(1050, 580, 440, 0.02, 1); const m = P(t, "b5", "made"); if (m) block("JUST A PICTURE", 1050, 800, 70, C.red, m, -0.03); } });

  // ================= 3 THE FACE =================
  OP({ at: "c1", sec: 3, mood: 2, head: ["BREAKING CHECK 2 + 3:", "THE FACE."], sfx: () => [[wt("c1", "printed"), "pop"], [wt("c1", "spot"), "stamp"]],
    draw: (t, S) => { const sp = P(t, "c1", "spot"); ctx.save(); ctx.translate(430 + 14 * Math.sin(t * 2.2), 610); ctx.rotate(0.04 * Math.sin(t * 1.7)); pcard(0, 0, 400, 480, 0, "#FFFFFF", 4, pop(t, S.t0 + 0.02)); ctx.beginPath(); ctx.arc(0, -40, 100, 0, 7); ctx.fillStyle = C.ink3; ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 170, 150, 80, 0, Math.PI, 6.28); ctx.fill(); ctx.restore(); lab("a printed photo", 430, 900, 32); arrow(690, 600, 890, 600, t, 1, true, sp ? C.red : C.ink3); lensCam(1130, 600, 2.1, pop(t, S.t0 + 0.08)); if (sp) { cross(430, 600, 130, sp); block("SPOTTED", 1130, 800, 74, C.green, sp); } else if (on(t, "c1", "old")) block("THE OLD WAY", 1130, 800, 64, C.ink2, P(t, "c1", "old")); } });
  OP({ at: "c2", sec: 3, mood: 7, head: ["A SWAPPED FACE", "MOVES WITH HIM."], sfx: () => [[wt("c2", "paints"), "whoosh"], [wt("c2", "blink"), "pop"], [wt("c2", "turn"), "pop"]],
    draw: (t, S) => { const m = seg(t, cu("c2", "software"), cu("c2", "top")), sw = 34 * Math.sin(t * 2.4); panel(390, 600, 560, 500, "THE CRIMINAL", t, pop(t, S.t0 + 0.02)); face(390 + sw, 620, 1.4, t, 1, 0); panel(1120, 600, 560, 500, "WHAT THE CHECK SEES", t, pop(t, S.t0 + 0.08), m > 0.5 ? C.red : C.ink); face(1120 + sw, 620, 1.4, t, 1, m, 0, (1 - m) * 160); arrow(685, 600, 825, 600, t, 1); if (on(t, "c2", "blink")) block("BLINKS ✓", 930, 890, 48, C.green, P(t, "c2", "blink"), 0); if (on(t, "c2", "turn,")) block("TURNS ✓", 1260, 890, 48, C.green, P(t, "c2", "turn,"), 0); } });
  OP({ at: "c3", sec: 3, mood: 3, head: ["CAN YOU SPOT IT?", "PROBABLY NOT."], sfx: () => [[wt("c3", "2,000"), "hit"], [wt("c4", "one"), "stamp"], [wt("c4", "sells"), "pop"]],
    draw: (t, S) => { const n = cu("c3", "2,000"), o = cu("c4", "one"), k = P(t, "c4", "thousand"), H = Math.floor(rnd(3) * 200); for (let i = 0; i < 200; i++) { const x = 130 + (i % 25) * 52, y = 340 + Math.floor(i / 25) * 44, me = i === 87; ctx.save(); ctx.globalAlpha *= clamp(pop(t, S.t0 + (i % 25) * 0.012)); ctx.beginPath(); ctx.arc(x, y, me && t > o ? 21 : 15, 0, 7); pfill(me && t > o ? C.green : t > o ? C.creamDk : C.lilac, 0.3); ctx.restore(); } jit(t, 91, 2, () => { pcard(k ? 420 : 755, 780, k ? 560 : 760, 170, -0.01, C.ink, 18, 1); big(t < n - 0.3 ? "?" : money(Math.max(1, roll(t, n - 0.3, 0.8, 2000))), k ? 420 : 755, 818, 120, C.yellow); lab("people tested", k ? 420 : 755, 852, 26, "#FFFFFF"); }); if (k) jit(t, 92, 2, () => { pcard(1080, 780, 640, 170, 0.01, C.green, 18, k); big("1 IN 1,000", 1080, 818, 116, "#FFFFFF", k); lab("got every answer right", 1080, 852, 26, "#FFFFFF", k); }); if (on(t, "c4", "sells")) block("iPROOV SELLS THESE CHECKS", 755, 645, 46, C.amber, P(t, "c4", "sells"), -0.015, C.ink); SRC("iProov, Feb 2025 · 0.1% of 2,000 people in the UK and US"); } });

  OP({ at: "c5", sec: 3, mood: 8, head: ["SOFTWARE LOOKS FOR", "WHAT WE MISS."], sfx: () => [[wt("c5", "edges"), "pop"], [wt("c5", "light"), "pop"], [wt("c5", "smooth"), "chime"]],
    draw: (t, S) => { face(440, 600, 2.0, t, pop(t, S.t0 + 0.02), 1, 0); [["ODD EDGES", "edges", 330, 470], ["STRANGE LIGHT", "light", 540, 480], ["TOO SMOOTH", "smooth", 440, 620]].forEach(([q, w, lx, ly], i) => { const k = P(t, "c5", w), y = 430 + i * 165; jit(t, 151 + i, 1.2, () => pcard(1110, y, 520, 130, 0, k ? C.note : C.card, 14, pop(t, S.t0 + 0.12 + i * 0.08))); lab(k ? q : "?", 1110, y + 16, 46, k ? C.ink : C.ink3); if (k) { string(lx, ly, 855, y, k, C.red, 6); } }); if (!on(t, "c5", "edges")) lens(440 + 120 * Math.cos(t * 1.8), 580 + 80 * Math.sin(t * 2.3), 80, 0.7); } });

  // ================= 4 AROUND THE CAMERA =================
  OP({ at: "d1", sec: 4, mood: 6, head: ["THE SNEAKIEST ATTACK", "SKIPS THE CAMERA."], sfx: () => [[wt("d1", "around"), "whoosh"]],
    draw: (t, S) => { const k = seg(t, cu("d1", "around"), cu("d1", "around") + 1); lensCam(755, 560, 2.2, pop(t, S.t0 + 0.02)); face(270, 560, 1.15, t, pop(t, S.t0 + 0.06), 1); box(1230, 560, 280, 240, "ID CHECK", "", t, pop(t, S.t0 + 0.1)); arrow(430, 560, 545, 560, t, 1, false, C.ink3); arrow(965, 560, 1080, 560, t, 1, false, C.ink3); if (k > 0) { ctx.save(); ctx.lineWidth = 12; ctx.strokeStyle = C.red; ctx.lineCap = "round"; ctx.beginPath(); for (let i = 0; i <= 40 * k; i++) { const u = i / 40, x = lerp(270, 1230, u), y = 700 + 170 * Math.sin(u * Math.PI); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore(); if (k >= 1) block("AROUND IT", 755, 850, 70, C.red, pop(t, cu("d1", "around") + 1)); } } });
  OP({ at: "d2", sec: 4, mood: 7, head: ["AN INJECTION ATTACK:", "A FAKE CAMERA FEED."], sfx: () => [[wt("d2", "injection"), "stamp"], [wt("d2", "swaps"), "snap"], [wt("d3", "nobody"), "alert"]],
    draw: (t, S) => { const s = P(t, "d2", "swaps"), nb = P(t, "d3", "nobody"); lensCam(270, 470, 1.35, pop(t, S.t0 + 0.02), !!s); lab(s ? "real camera: unplugged" : "real camera", 270, 600, 28); box(270, 760, 320, 150, "FAKE FEED", "made on a computer", t, s || 0.0, 1); phone(1130, 590, 330, 560, 0.02, pop(t, S.t0 + 0.08), (w, h) => { ctx.save(); ctx.translate(0, 0); face(0, 10, 0.95, t, 1, s ? 1 : 0); ctx.restore(); txt("LIVE CHECK", 0, -h / 2 + 90, F.title(42), C.ink, "center"); txt(nb ? "looks fine" : "checking...", 0, h / 2 - 60, F.ui(700, 32), nb ? C.green : C.ink2, "center"); }); arrow(400, 480, 940, 560, t, 1, !s, s ? C.creamDk : C.green, 9); if (s) { cross(670, 520, 40, s); arrow(440, 750, 940, 640, t, s, true, C.red, 10); } if (nb) block("NOBODY IS THERE", 690, 860, 66, C.red, nb); } });
  OP({ at: "d4", sec: 4, mood: 6, clue: 1, head: ["THE TEST WATCHES", "THE WRONG PLACE."], sfx: () => [[wt("d4", "miss"), "alert"], [wt("d4", "lens"), "pop"]],
    draw: (t, S) => { lensCam(480, 560, 2.0, pop(t, S.t0 + 0.02)); poly([[380, 560], [130, 400], [130, 720]]); ctx.save(); ctx.globalAlpha = 0.28 + 0.08 * Math.sin(t * 4); ctx.fillStyle = C.green; ctx.fill(); ctx.restore(); lab("the test looks here", 270, 800, 32, C.green); lens(200, 560, 64, 0.7); box(1190, 560, 330, 250, "THE APP", "", t, pop(t, S.t0 + 0.08)); arrow(700, 560, 1010, 560, t, 1, false, C.ink3); const m = P(t, "d4", "miss") || 0; box(860, 800, 380, 120, "FAKE FEED", "", t, m, 1); if (m) { arrow(900, 730, 940, 590, t, m, false, C.red, 10); block("MISSED", 1200, 800, 64, C.red, m); } SRC("LexisNexis Risk Solutions · ISO/IEC 30107 and CEN/TS 18099 scope"); } });

  OP({ at: "d5", sec: 4, mood: 9, head: ["TWO KINDS OF TEST.", "ASK FOR BOTH."], sfx: () => [[wt("d5", "front"), "lock"], [wt("d5", "around"), "lock"], [wt("d5", "both"), "chime"]],
    draw: (t, S) => { [["IN FRONT OF THE CAMERA", "front", 390], ["AROUND THE CAMERA", "around", 1120]].forEach(([q, w, x], i) => { const k = P(t, "d5", w); panel(x, 580, 600, 460, "TEST " + (i + 1), t, pop(t, S.t0 + 0.02 + i * 0.06), k ? C.green : C.ink); lensCam(x + (i ? 70 : 90), 570, 1.15, 1); if (i === 0) { ctx.save(); ctx.translate(x - 160, 570); ctx.rotate(0.05 * Math.sin(t * 2)); rr(-58, -76, 116, 152, 5); pfill("#FFFFFF", 0.8); ctx.beginPath(); ctx.arc(0, -14, 34, 0, 7); ctx.fillStyle = C.lilac; ctx.fill(); ctx.restore(); } else { ctx.save(); ctx.lineWidth = 9; ctx.strokeStyle = C.red; ctx.lineCap = "round"; ctx.setLineDash([16, 14]); ctx.lineDashOffset = -t * 50; ctx.beginPath(); ctx.moveTo(x - 240, 560); ctx.quadraticCurveTo(x - 60, 800, x + 240, 700); ctx.stroke(); ctx.restore(); } lab(q, x, 780, 34, C.ink); if (k) check(x + 235, 440, 1.2, C.green, k); }); const b = P(t, "d5", "both"); if (b) block("ASK FOR BOTH", 755, 870, 74, C.green, b, -0.02); } });

  // ================= 5 REAL LIFE =================
  OP({ at: "e1", sec: 5, bg: "rose", mood: 6, head: ["DOES IT WORK", "IN REAL LIFE?"], sfx: () => [[t0("e1"), "hit"]],
    draw: (t, S) => { big("?", 755, 800, 470, C.yellow, pop(t, S.t0 + 0.1)); [0, 1, 2, 3].forEach((i) => idc(270 + (i % 2) * 970, 470 + Math.floor(i / 2) * 260, 270, (i % 2 ? 1 : -1) * 0.08 + 0.02 * Math.sin(t * 4 + i), pop(t, S.t0 + 0.1 + i * 0.07), "", C.card, i + 3)); } });
  OP({ at: "e2", sec: 5, bg: "rose", mood: 7, head: ["HONG KONG, 2025:", "44 APPLICATIONS."], sfx: () => [[wt("e2", "lost"), "pop"], [wt("e2", "AI"), "pop"], [wt("e2", "44"), "hit"], [wt("e3", "approved"), "stamp"]],
    draw: (t, S) => { const l = P(t, "e2", "lost"), ai = on(t, "e2", "AI"), n = cu("e2", "44"), ok = cu("e3", "30"); if (t < n - 0.3) { idc(390, 600, 520, -0.03 + 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), l ? "LOST CARD" : "", C.card, 5); if (ai) { ctx.save(); ctx.beginPath(); ctx.arc(247, 645, 74, 0, 7); pfill(C.lilac, 0.6); ctx.restore(); block("PHOTO CHANGED WITH AI", 400, 830, 50, C.red, P(t, "e2", "AI")); } arrow(700, 600, 900, 600, t, 1); building(1140, 600, 3.6, C.ink2, pop(t, S.t0 + 0.08)); lab("online bank accounts", 1140, 810, 32, "#FFFFFF"); if (on(t, "e2", "eight")) block("8 ARRESTED", 1160, 370, 58, C.ink, P(t, "e2", "eight")); }
      else { for (let i = 0; i < 44; i++) { const x = 160 + (i % 11) * 119, y = 370 + Math.floor(i / 11) * 92, k = pop(t, n - 0.3 + i * 0.02), g = i < 30 && t > ok + i * 0.02; ctx.save(); ctx.globalAlpha *= clamp(k); rr(x - 50, y - 36, 100, 72, 9); pfill(g ? C.red : t > ok ? C.creamDk : C.card, 0.5); ctx.restore(); if (g) check(x, y, 0.62, "#FFFFFF", 1); } const a = P(t, "e3", "30"); jit(t, 101, 2, () => { pcard(a ? 430 : 755, 790, 540, 165, -0.01, C.ink, 18, 1); big("44", a ? 430 : 755, 832, 130, C.yellow); lab("applications", a ? 430 : 755, 860, 25, "#FFFFFF"); }); if (a) jit(t, 102, 2, () => { pcard(1080, 790, 540, 165, 0.01, C.red, 18, a); big("30", 1080, 832, 130, "#FFFFFF", a); lab("approved", 1080, 860, 25, "#FFFFFF", a); }); } SRC("South China Morning Post · AI Incident Database (Apr 2025)"); } });
  OP({ at: "e4", sec: 5, bg: "rose", mood: 6, head: ["THOSE WERE BANKS.", "GAMBLING SEES IT TOO."], sfx: () => [[wt("e4", "Britain's"), "pop"], [wt("e4", "more"), "alert"], [wt("e4", "gambling", 0.9), "stamp"]],
    draw: (t, S) => { const b = P(t, "e4", "Britain's"); building(330, 560, 3.2, C.ink2, pop(t, S.t0 + 0.02)); lab("BANKS", 330, 760, 44, "#FFFFFF"); if (b) { doc(1060, 590, 600, 500, 0.012, "UK GAMBLING COMMISSION", b, true); lab("More attempts,", 1060, 640, 40, C.ink, P(t, "e4", "more")); lab("and more sophisticated ones:", 1060, 690, 34, C.ink, P(t, "e4", "better")); lab("false documents, deepfake", 1060, 750, 32, C.red, P(t, "e4", "better")); lab("videos, swapped faces", 1060, 792, 32, C.red, P(t, "e4", "better")); arrow(540, 570, 735, 570, t, b, true, C.red, 10); } else door(1100, 590, 380, 500, t); SRC("UK Gambling Commission, 2026 risk assessment", b); } });

  // ================= 6 WHAT CATCHES IT =================
  OP({ at: "f1", sec: 6, mood: 8, head: ["HOW TO CATCH", "A PERFECT FACE."], sfx: () => [[wt("f1", "stop"), "chime"]],
    draw: (t, S) => { const s = seg(t, cu("f1", "stop"), cu("f1", "stop") + 0.7); face(lerp(755, 755, s), 600, lerp(2, 1.1, s), t, pop(t, S.t0 + 0.02), 1); ["CHIP", "CAMERA", "DEVICE", "SURPRISE", "LATER"].forEach((q, i) => { const an = -1.57 + i * 1.2566, x = 755 + 520 * Math.cos(an), y = 600 + 225 * Math.sin(an), k = pop(t, cu("f1", "stop") + 0.2 + i * 0.12); if (k > 0) { string(755 + 150 * Math.cos(an), 600 + 130 * Math.sin(an), x, y, 1, C.green, 6); block(q, x, y, 56, C.green, k, 0); } }); } });
  OP({ at: "f2", sec: 6, mood: 9, clue: 0, head: ["1. READ THE CHIP,", "NOT THE PICTURE."], sfx: () => [[wt("f2", "chip"), "snap"], [wt("f2", "signed"), "lock"], [wt("f2", "harder"), "chime"]],
    draw: (t, S) => { const c = P(t, "f2", "chip"), g = P(t, "f2", "signed"); passport(400, 600, 560, -0.03, pop(t, S.t0 + 0.02), c, t); phone(980, 600, 260, 460, 0.04, pop(t, S.t0 + 0.08), (w, h) => { txt("HOLD TO", 0, -60, F.title(44), C.ink, "center"); txt("PASSPORT", 0, 0, F.title(44), C.ink, "center"); if (g) check(0, 90, 1.6, C.green, g); }); if (c) for (let j = 0; j < 3; j++) { ctx.save(); ctx.globalAlpha = Math.floor(t * 5) % 3 >= j ? 0.9 : 0.25; ctx.lineWidth = 9; ctx.strokeStyle = C.green; ctx.beginPath(); ctx.arc(680, 480, 40 + j * 34, -0.7, 0.7); ctx.stroke(); ctx.restore(); } if (g) seal(1290, 480, 105, "SIGNED", "BY THE STATE", t, g, 54); if (on(t, "f2", "harder")) block("FAR HARDER TO FAKE", 755, 860, 62, C.green, P(t, "f2", "harder")); SRC("ICAO e-passport verification guidance", g ? 1 : 0); } });
  OP({ at: "f3", sec: 6, mood: 8, head: ["2. CHECK", "THE CAMERA."], sfx: () => [[wt("f3", "real"), "pop"], [wt("f3", "software"), "alert"]],
    draw: (t, S) => { const r = P(t, "f3", "real"), s = P(t, "f3", "software"); panel(400, 590, 560, 480, "REAL PHONE", t, pop(t, S.t0 + 0.02), r ? C.green : C.ink); phone(400, 620, 170, 300, 0.03 * Math.sin(t * 3), 1, (w, h) => { ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.fillStyle = C.blue; ctx.fill(); }); check(560, 430, 1.3, C.green, r); panel(1110, 590, 560, 480, "SOFTWARE", t, pop(t, S.t0 + 0.07), s ? C.red : C.ink, s ? "#FBE0D8" : C.card); jit(t, 111, s ? 4 : 1, () => { rr(940, 500, 340, 210, 12); pfill(C.ink, 0.8); rr(956, 516, 308, 178, 6); pfill("#2E3440", 0); lab("virtual camera", 1110, 615, 34, C.yellow); rr(1060, 712, 100, 34, 4); pfill(C.ink2, 0.4); }); cross(1290, 430, 44, s); } });
  OP({ at: "f4", sec: 6, mood: 9, head: ["3. CHECK", "THE DEVICE."], sfx: () => [[wt("f4", "same"), "snap"], [wt("f4", "five"), "alert"]],
    draw: (t, S) => { const f = cu("f4", "five"); phone(380, 600, 270, 480, -0.02, pop(t, S.t0 + 0.02), (w, h) => { txt("DEVICE", 0, -20, F.title(48), C.ink, "center"); txt("#7F2A", 0, 50, F.title(60), C.red, "center"); }); for (let i = 0; i < 5; i++) { const x = 850 + (i % 2) * 330 + (i === 4 ? 165 : 0), y = 420 + Math.floor(i / 2) * 175, k = pop(t, f - 0.5 + i * 0.12); idc(x, y, 230, 0, i ? k : Math.max(k, pop(t, S.t0 + 0.1)), "", k ? "#FBE0D8" : C.card, i + 2); if (k > 0) string(515, 600, x - 90, y, k, C.red, 6); } if (t > f + 0.3) block("5 ACCOUNTS, 1 PHONE", 1030, 885, 56, C.red, pop(t, f + 0.3)); EX(380, 880); } });
  OP({ at: "f5", sec: 6, mood: 10, head: ["4. ASK FOR", "A SURPRISE."], sfx: () => [[wt("f5", "random"), "pop"], [wt("f5", "flash"), "chime"], [wt("f5", "react"), "stamp"]],
    draw: (t, S) => { const fl = on(t, "f5", "flash"), cs = [C.red, C.green, C.blue, C.yellow], c = cs[Math.floor(t * 2.6) % 4], r = P(t, "f5", "react"); [[400, "LIVE PERSON", 0], [1110, "RECORDED VIDEO", 1]].forEach(([x, s, v]) => { panel(x, 580, 580, 460, s, t, pop(t, S.t0 + 0.02 + v * 0.05), v && r ? C.red : C.ink); if (fl && !v) { ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, 580, 170, 0, 7); ctx.fill(); ctx.restore(); } face(x + (v ? 0 : 30 * Math.sin(t * 3)), 600, 1.25, v ? 0 : t, 1, v, r ? (v ? -1 : 1) : 0); if (fl && !v) { ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 30 * Math.sin(t * 3), 582, 78, 0, 7); ctx.fill(); ctx.restore(); } }); if (fl) for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(665 + i * 60, 860, 22, 0, 7); pfill(cs[i] === c ? c : C.creamDk, 0.4); } if (r) block("CAN'T REACT", 1110, 860, 64, C.red, r); } });
  OP({ at: "f6", sec: 6, mood: 11, head: ["5. KEEP CHECKING", "AFTER DAY ONE."], sfx: () => [[wt("f6", "device"), "pop"], [wt("f6", "card"), "pop"], [wt("f6", "withdrawal"), "alert"], [wt("f6", "again"), "chime"]],
    draw: (t, S) => { ctx.fillStyle = C.creamDk; ctx.fillRect(220, 560, 1080, 12); [["DAY 1", null, 0], ["NEW DEVICE", "device", 1], ["NEW CARD", "card", 2], ["BIG WITHDRAWAL", "withdrawal", 3]].forEach(([s, w, i]) => { const x = 265 + i * 330, k = w ? P(t, "f6", w) : 1; ctx.save(); ctx.beginPath(); ctx.arc(x, 566, 24, 0, 7); pfill(k ? (i ? C.red : C.green) : C.ink3, 0.6); ctx.restore(); if (k) { box(x, 440, 296, 120, s, "", t, k, i > 0); if (!i) check(x + 130, 390, 0.8, C.green, 1); } }); const a = P(t, "f6", "Ask"); if (a) { panel(755, 755, 700, 210, "ONE MORE CHECK, PLEASE", t, a, C.green); [0, 1, 2].forEach((i) => face(560 + i * 195, 785, 0.55, t + i * 0.3, a, 0, 1)); } else lab("the check at sign-up is only the start", 755, 760, 36, C.ink2); } });

  OP({ at: "f7", sec: 6, mood: 5, head: ["REAL PEOPLE", "FAIL TOO."], sfx: () => [[wt("f7", "light"), "pop"], [wt("f7", "photo"), "pop"], [wt("f7", "camera"), "pop"]],
    draw: (t, S) => { [["BAD LIGHT", "Bad", 300], ["OLD PHOTO", "old", 755], ["CRACKED CAMERA", "cracked", 1210]].forEach(([q, w, x], i) => { const k = P(t, "f7", w); panel(x, 590, 410, 460, k ? q : "?", t, pop(t, S.t0 + 0.02 + i * 0.07), k ? C.amber : C.ink3); if (i === 0) { face(x, 610, 0.95, t, 1, 0, k ? -1 : 0); if (k) { ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = C.ink; ctx.fillRect(x - 150, 450, 300, 330); ctx.restore(); } } if (i === 1) idc(x, 610, 290, 0.03, 1, k ? "1998" : "", k ? "#E9D9B0" : C.card, 5); if (i === 2) { lensCam(x, 620, 1.35, 1); if (k) { ctx.save(); ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 50, 570); ctx.lineTo(x - 8, 620); ctx.lineTo(x + 14, 600); ctx.lineTo(x + 52, 674); ctx.moveTo(x - 8, 620); ctx.lineTo(x - 30, 676); ctx.stroke(); ctx.restore(); } } }); EX(200, 860); } });
  OP({ at: "f8", sec: 6, mood: 11, head: ["DON'T JUST SAY NO.", "OFFER ANOTHER WAY."], sfx: () => [[wt("f8", "no"), "stamp"], [wt("f8", "second"), "pop"], [wt("f8", "chip"), "pop"], [wt("f8", "human"), "chime"]],
    draw: (t, S) => { const n = P(t, "f8", "no"); idc(300, 600, 380, -0.02, pop(t, S.t0 + 0.02), "HONEST", C.card, 8); if (n) { const o = P(t, "f8", "offers"); if (o) block("NOT YET...", 300, 780, 72, C.green, o, -0.03); else block("NO", 300, 780, 90, C.red, n, -0.06); } [["A SECOND TRY", "second", C.blue], ["THE PASSPORT CHIP", "chip", C.amber], ["A HUMAN REVIEWER", "human", C.green]].forEach(([q, w, c], i) => { const k = P(t, "f8", w), y = 420 + i * 175; if (k) { arrow(510, 600, 690, y, t, k, true, C.green, 7); jit(t, 161 + i, 1.4, () => pcard(1040, y, 660, 140, 0, c, 16, k)); lab(q, 1040, y + 16, 46, C.ink, k); check(1330, y - 40, 0.8, "#FFFFFF", k); } else jit(t, 161 + i, 1, () => pcard(1040, y, 660, 140, 0, C.card, 16, pop(t, S.t0 + 0.1 + i * 0.07))); }); } });

  // ================= 7 VERDICT =================
  OP({ at: "g1", sec: 7, bg: "rose", mood: 12, head: ["CAN IT PASS?", "ONE CHECK: YES."], sfx: () => [[t0("g1"), "hit"], [wt("g1", "yes"), "stamp"], [wt("g2", "five"), "snap"], [wt("g2", "different"), "chime"]],
    draw: (t, S) => { const n = t0("g2") - 0.2; if (t < n) { const y = P(t, "g1", "yes"), k = y ? inOut(seg(t, cu("g1", "yes"), cu("g1", "yes") + 0.7)) : 0; ctx.save(); rr(735, 340, 60, 480, 10); pfill(C.ink, 1); ctx.restore(); lab("1 CHECK", 765, 860, 36, "#FFFFFF"); face(lerp(380, 1130, k), 580, 1.4, t, pop(t, S.t0 + 0.05), 1); if (y) block("YES, IT CAN", 1130, 800, 74, C.red, y); return; }
      ["CHIP", "CAMERA", "DEVICE", "SURPRISE", "LATER"].forEach((s, i) => { const x = 560 + i * 190, k = pop(t, n + 0.05 + i * 0.1); ctx.save(); ctx.globalAlpha *= clamp(k); rr(x - 26, 350, 52, 400, 10); pfill(C.green, 1); ctx.restore(); lab(s, x, 790, 27, "#FFFFFF", k); if (i) string(x - 164, 420, x - 26, 420, seg(t, cu("g2", "share"), cu("g2", "share") + 0.4), C.yellow, 7); }); face(255 + 20 * Math.sin(t * 6), 560, 1.15, t, 1, 1, on(t, "g2", "different") ? -1 : 0); if (on(t, "g2", "different")) block("A VERY DIFFERENT FIGHT", 755, 865, 58, C.green, P(t, "g2", "different")); } });
  OP({ at: "g3", sec: 7, mood: 8, head: ["PLAYERS: GUARD", "YOUR ID PHOTOS."], sfx: () => [[wt("g3", "Never"), "stamp"], [wt("g4", "lost"), "alert"], [wt("g4", "same"), "chime"]],
    draw: (t, S) => { const nv = P(t, "g3", "Never"), l = P(t, "g4", "If"); panel(400, 600, 580, 480, "PASSPORT + SELFIE", t, pop(t, S.t0 + 0.02), nv ? C.red : C.ink); passport(330, 600, 300, -0.05, 1); phone(550, 640, 130, 230, 0.06, 1, (w, h) => { ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fillStyle = C.ink3; ctx.fill(); }); if (nv) { cross(400, 610, 120, nv); } panel(1110, 600, 580, 480, l ? "LOST YOUR ID?" : "LOCK IT DOWN", t, pop(t, S.t0 + 0.08), l ? C.red : C.green); if (l) { idc(1110, 560, 300, 0.05, l, "LOST", "#FBE0D8", 7); if (on(t, "g4", "same")) block("REPORT IT TODAY", 1110, 760, 58, C.green, P(t, "g4", "same")); } else lock(1110, 610, 3, C.green, 1); if (on(t, "g3", "trust")) block("NOT TO SITES YOU DON'T TRUST", 400, 880, 42, C.red, P(t, "g3", "trust"), 0); } });

  // ================= 8 NEXT =================
  OP({ at: "z1", sec: 8, mood: 13, head: ["EPISODE 3:", "THE WELCOME BONUS."], sfx: () => [[wt("z1", "bonus"), "pop"], [wt("z1", "fifty"), "grains", 1]],
    draw: (t, S) => { file(1, 400, 610, 520, t, pop(t, S.t0 + 0.02), { hot: true }); block("EPISODE 3", 400, 365, 60, C.red, pop(t, S.t0 + 0.2), -0.04); const f = seg(t, cu("z1", "becomes"), cu("z1", "becomes") + 1.2); if (f <= 0) coupon(1080, 600, 480, 0.03 * Math.sin(t * 3), pop(t, S.t0 + 0.1)); for (let i = 0; i < 50; i++) { const k = clamp(f * 50 - i); if (k > 0) idc(790 + (i % 10) * 66, 410 + Math.floor(i / 10) * 92, 62, 0, k, "", C.card, i); } } });
  OP({ at: "z2", sec: 8, mood: 13, head: ["WOULD YOU SPOT", "A DEEPFAKE?"], sfx: () => [[wt("z2", "yes"), "pop"], [wt("z2", "no"), "pop"], [wt("z2", "subscribe"), "chime"]],
    draw: (t, S) => { [[420, "A", 0], [1090, "B", 1]].forEach(([x, s, m]) => { panel(x, 560, 500, 440, "FACE " + s, t, pop(t, S.t0 + 0.02 + m * 0.06)); face(x + 14 * Math.sin(t * 2 + m), 580, 1.25, t, 1, m * (0.5 + 0.5 * Math.sin(t * 3))); }); const y = P(t, "z2", "yes"), u = P(t, "z2", "subscribe"); if (y) block("COMMENT: YES OR NO", 440, 850, 60, C.red, y); if (u) block("SUBSCRIBE", 1110, 850, 72, C.green, u, 0.02); lab("18+ · educational, not gambling advice", 755, 925, 25, C.ink2); } });
  OP({ at: "z3", sec: 8, bg: "terra", mood: 14, head: ["ONE SECOND.", "ONE SLIP."], sfx: () => [[wt("z3", "slip"), "stamp"], [wt("z3", "takes"), "chord"]],
    draw: (t, S) => { const s = on(t, "z3", "slip"); clock(400, 560, 170, t, pop(t, S.t0 + 0.02), C.ink, 1.2); face(1030, 560, 1.6, t, pop(t, S.t0 + 0.06), s ? 1 - seg(t, cu("z3", "slip"), cu("z3", "slip") + 0.3) : 1, s ? -1 : 0, s ? 200 * seg(t, cu("z3", "slip"), cu("z3", "slip") + 0.3) : 0); jit(t, 121, 1.5, () => { pcard(755, 815, 1000, 120, -0.008, C.card, 18, pop(t, S.t0 + 0.3)); big("NEXT: THE BONUS THAT COSTS A FORTUNE", 755, 838, 62, C.yellow, pop(t, S.t0 + 0.3), 940); }); lab("18+ · educational, not gambling advice · drawn scenes are reconstructions or examples", 755, 910, 24, "#FFF1E6"); } });

  // ---------- timeline of scenes ----------
  const sceneStart = (n) => (n === 0 ? 0 : t0(SC[n].at) - 0.3);
  const sceneEnd = (n) => (n < SC.length - 1 ? sceneStart(n + 1) : DUR);
  window.SCENES = SC.map((s, n) => ({ k: s.mood, t0: +sceneStart(n).toFixed(3), t1: +sceneEnd(n).toFixed(3) }));
  window.CHAPTERS = SECTIONS.map((name, i) => { const n = SC.findIndex((s) => s.sec === i); return { name, t: n < 0 ? null : +sceneStart(n).toFixed(1) }; });

  // ---------- sound events ----------
  const EV = [];
  const ev = (t, type, dur) => { if (isFinite(t)) EV.push(dur ? { t: +t.toFixed(3), type, dur } : { t: +t.toFixed(3), type }); };
  SC.forEach((s, n) => { if (n) ev(sceneStart(n), SC[n - 1].sec !== s.sec ? "freeze" : "whoosh", SC[n - 1].sec !== s.sec ? 0.6 : undefined); if (n && SC[n - 1].sec !== s.sec) ev(sceneStart(n) + 0.6, "hit"); (s.sfx ? s.sfx() : []).forEach(([tt, ty, d]) => ev(tt, ty, d)); });
  ev(0.05, "grains", 0.8);
  window.EV = EV.sort((a, b) => a.t - b.t);

  const SURPRISE = [wt("i2", "disappears"), wt("i5", "sometimes"), wt("b3", "pass"), wt("c4", "thousand"), wt("d3", "nobody"), wt("e3", "approved"), wt("g1", "yes")];
  const QUESTION = [["i5", wt("i5", "Can"), wt("i5", "check") + 0.3], ["b5", t0("b5"), wt("b5", "work") + 0.3], ["e1", t0("e1"), t1("e1")], ["f1", t0("f1"), wt("f1", "face") + 0.3], ["z2", t0("z2"), wt("z2", "deepfake") + 0.4]].map((x) => [x[1] - 0.1, x[2] + 0.2]);

  // ---------- header, headline, captions ----------
  function header(t, sec) {
    ctx.save();
    ctx.save(); ctx.translate(...boil(t, 1, 1)); const bw = strip(BRAND, 0, -999, 26, C.ink, C.card, 0, 0, F.ui(700, 26)); strip(BRAND, 110 + bw / 2 + 30, 60, 26, C.ink, C.card, -0.015, 1, F.ui(700, 26), F.ui(700, 26)); ctx.restore();
    rr(110, 45, 28, 28, 6); pfill(C.amber, 0.5);
    const k = SECTIONS[sec], kw = measure(k, F.ui(600, 22)) + 11;
    strip(k, 1400 - kw / 2, 62, 22, "#FFFFFF", C.red, 0.02, 1, F.ui(600, 22));
    for (let i = 0; i < SECTIONS.length; i++) { ctx.beginPath(); ctx.arc(1460 + i * 31, 62, 9, 0, 7); pfill(i <= sec ? C.red : C.creamDk, 0.3, 0.05); }
    ctx.restore();
  }
  function headline(t, n, ts) {
    const hd = SC[n].head || ["", ""];
    [0, 1].forEach((li) => {
      const line = hd[li]; if (!line) return; let p = 84; while (measure(line, F.title(p)) > 1290 && p > 40) p -= 2;
      const y = 160 + li * 88, words = line.split(" "), sp = measure(" ", F.title(p)); let x = 110;
      words.forEach((w, wi) => {
        const ww = measure(w, F.title(p)), at = ts + li * 0.18 + wi * 0.07, k = n === 0 ? 1 : backOut(seg(t, at, at + 0.32), 1.8), cx = x + ww / 2;
        ctx.save(); ctx.translate(cx, y - p * 0.35); const z = lerp(0.4, 1, Math.min(1.2, k)); ctx.scale(z, z); ctx.rotate((1 - clamp(k)) * (wi % 2 ? 0.2 : -0.2)); ctx.translate(-cx, -(y - p * 0.35));
        title(w, cx, y, p, li ? C.yellow : "#FFFFFF", "center", clamp(k * 2), 2000); ctx.restore(); x += ww + sp;
      });
    });
    if (SC[n].clue) { const k = pop(t, ts + 0.15, 0.35); if (k > 0) { const x = 1290, y = 205; ctx.save(); arrive(k, x, y); strip("WEAK SPOT", x + 6, y, 50, C.ink, C.yellow, 0.03, k, F.title(50)); lens(x - 156, y - 6, 30, 0.7, k); ctx.restore(); } }
  }
  const CAP = { y: 995, maxW: 1240 };
  function captions(t) {
    let L = null;
    for (const l of lines) if (t >= l.t0 - 0.12 && t <= l.t1 + 0.5) L = l;
    if (!L) return;
    let ch = null;
    for (const c of L.chunks) if (t >= c[0].t0 - 0.08) ch = c;
    if (!ch) return;
    const exit = ch === L.chunks[L.chunks.length - 1] ? seg(t, L.t1 + 0.3, L.t1 + 0.5) : 0;
    const px = 54, font = F.ui(600, px), gap = 12;
    const ws = ch.map((w) => measure(w.w, font) + px * 0.5);
    const rw = ws.reduce((s, w, j) => s + w + (j ? gap : 0), 0);
    let x = CX - rw / 2;
    ch.forEach((w, i) => {
      const k = backOut(seg(t, w.t0 - 0.06, w.t0 + 0.14)), seed = L.i * 31 + i * 7;
      ctx.save(); ctx.translate(x + ws[i] / 2, CAP.y + (1 - k) * 16); ctx.scale(lerp(0.7, 1, clamp(k)), lerp(0.7, 1, clamp(k)));
      strip(w.w, 0, 0, px, w.key ? C.red : C.ink, C.card, (rnd(seed) - 0.5) * 0.07, clamp(k * 1.5) * (1 - exit), font);
      ctx.restore();
      x += ws[i] + gap;
    });
  }

  // ---------- the host: the creator's Lottie character (bottom right), lit and moved by host3d.js ----------
  const HOST = LottieMini(window.HOST_LOTTIE), HS = 2.3, HEADC = [194, 105], FOOT = [194, 246];
  const H3 = Host3D(HOST, HS, GRAIN_C);
  function mouthAt(t) {
    const M = window.MOUTH; if (!M) { const o = lines.some((l) => t >= l.t0 && t <= l.t1); return o ? 0.35 + 0.3 * Math.sin(t * 22) : 0; }
    const f = t * (window.MOUTH_FPS || 30), i = Math.floor(f), k = f - i; return lerp(M[i] || 0, M[i + 1] || 0, k);
  }
  function host(t, n, S) {
    let f = 100 + ((t * 60) % 480), showQ = false, qk = 0;
    for (const [a, b] of QUESTION) if (t >= a && t <= b) { f = Math.min(99, (t - a) * 60); showQ = true; qk = seg(t, a, a + 0.3) * (1 - seg(t, b - 0.2, b)); }
    let sp = 0; for (const s of SURPRISE) sp = Math.max(sp, seg(t, s, s + 0.12) * (1 - seg(t, s + 0.9, s + 1.2)));
    const look = n ? seg(t, S.t0, S.t0 + 0.25) * (1 - seg(t, S.t0 + 1.2, S.t0 + 1.6)) : 0;   // glances left, to the stage
    const b = (t + 0.7) % 3.4, blink = b < 0.16 ? Math.sin((b / 0.16) * Math.PI) : 0, talk = mouthAt(t);
    const vt = t - t0("g1"), nod = vt > 0 && vt < 1.3 ? 3.2 * Math.sin(vt * Math.PI * 3) * (1 - vt / 1.3) : 0, lean = seg(t, t0("e1") - 0.2, t0("e1") + 0.3) * (1 - seg(t, t1("e1"), t1("e1") + 0.5));
    const img = H3.draw(f, { talk, phase: t * 9.5, blink, brow: 4.5 * sp + 2 * qk, breathe: 0.009 * Math.sin(t * 2.1), showQ, roll: 0.02 * Math.sin(t * 0.9) - 0.05 * qk - 0.035 * look, yaw: -1.2 + 2 * Math.sin(t * 0.55) - 3.4 * look + 0.8 * talk * Math.sin(t * 3.1), nod, eyeX: -2.4 * look + 0.5 * Math.sin(t * 0.7), eyeY: -1 * look });
    const [bx, by] = boil(t, 9, 2), pulse = (1 + 0.03 * sp) * (1 + 0.04 * lean);
    ctx.save(); ctx.translate(1665 + bx, 1100 + Math.sin(t * 2.1) * 4 + by - 12 * lean); ctx.scale(pulse, pulse);
    ctx.shadowColor = "rgba(45,22,10,0.34)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 14; ctx.shadowOffsetX = 9; ctx.drawImage(img, -FOOT[0] * HS, -FOOT[1] * HS); ctx.shadowColor = "transparent";
    if (sp > 0) { const cx = (HEADC[0] - FOOT[0]) * HS, cy = (HEADC[1] - FOOT[1]) * HS; for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.36 + (i > 3 ? 0.3 : -0.3), r0 = 180 + 8 * Math.sin(Math.floor(t * 12) + i), r1 = r0 + 36 * sp; ctx.save(); ctx.translate(cx + Math.cos(a) * (r0 + r1) / 2, cy + Math.sin(a) * (r0 + r1) / 2); ctx.rotate(a); rr(-(r1 - r0) / 2, -5, r1 - r0, 10, 4); pfill(C.red, 0.3, 0.05); ctx.restore(); } }
    ctx.restore();
  }

  const VIG = (function () { const g = ctx.createRadialGradient(900, 540, 560, 900, 540, 1250); g.addColorStop(0, "rgba(40,20,10,0)"); g.addColorStop(1, "rgba(40,20,10,0.26)"); return g; })();
  function render(time) {
    const t = clamp(time, 0, DUR);
    let n = 0;
    SC.forEach((s, i) => { if (t >= sceneStart(i)) n = i; });
    const S = { t0: sceneStart(n), t1: sceneEnd(n) };
    ctx.save();
    bgMode(SC[n].bg);
    if (n > 0 && SC[n].bg !== SC[n - 1].bg) {
      const k = inOut(seg(t, S.t0, S.t0 + 0.35));
      if (k < 1) { ctx.save(); ctx.translate(-W * k, 0); ctx.rotate(-0.03 * k); bgMode(SC[n - 1].bg); ctx.restore(); }
    }
    header(t, SC[n].sec);
    const cam = (S0) => { const z = lerp(1, 1.03, inOut(seg(t, S0.t0, S0.t1))); ctx.translate(CX, 600); ctx.scale(z, z); ctx.translate(-CX, -600); };
    const sl = n > 0 && SC[n].bg === SC[n - 1].bg ? inOut(seg(t, S.t0, S.t0 + 0.45)) : 1;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1470, H); if (sl < 1) ctx.clip();   // the slide stays clear of the host
    if (sl < 1) {
      const S1 = { t0: sceneStart(n - 1), t1: S.t0 };
      ctx.save(); ctx.translate(-1470 * sl, 0); cam(S1); SC[n - 1].draw(t, S1); ctx.restore();
      ctx.save(); ctx.translate(1470 * (1 - sl), 0); cam(S); SC[n].draw(t, S); ctx.restore();
    } else {
      const e = n === 0 || SC[n].bg === SC[n - 1].bg ? 1 : backOut(seg(t, S.t0, S.t0 + 0.35), 1.6);
      ctx.translate(CX, 600); ctx.scale(lerp(1.15, 1, e), lerp(1.15, 1, e)); ctx.translate(-CX, -600); ctx.globalAlpha = clamp(e * 2.5); cam(S); SC[n].draw(t, S);
    }
    ctx.restore();
    headline(t, n, S.t0);
    host(t, n, S);
    ctx.fillStyle = VIG; ctx.fillRect(0, 0, W, H);
    captions(t);
    const off = seg(t, DUR - 0.35, DUR);
    if (off > 0) { ctx.fillStyle = `rgba(30,20,16,${off})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }
  window.render = render;

  const q = new URLSearchParams(location.search);
  const hud = document.getElementById("hud");
  const fontsReady = Promise.all(["400 100px Anton", "500 50px Fredoka", "600 50px Fredoka", "700 50px Fredoka"].map((f) => document.fonts.load(f))).catch(() => {}).then(() => document.fonts.ready);
  fontsReady.then(() => {
    window.READY = true;
    if (q.has("t")) { render(parseFloat(q.get("t"))); return; }
    if (q.has("still")) return;
    const start = performance.now();
    const loop = () => { const tt = ((performance.now() - start) / 1000) % DUR; render(tt); if (hud) hud.textContent = tt.toFixed(1) + " / " + DUR.toFixed(1) + "s"; requestAnimationFrame(loop); };
    loop();
  });
})();
