// Paper Cut, landscape (1920x1080) long-form explainer. Pure Canvas 2D, same look as the paper-cut reels:
// cream torn paper, Anton titles (white + yellow, black outline), two-word paper-strip captions with one red keyword,
// red seals, step badges, paper cards with drop shadows and grain, 12 fps boil, and the creator's Lottie host (bottom right).
// Contract: window.render(t), window.DUR, window.READY, window.EV, window.SCENES (k = music mood), window.CHAPTERS.
// Layout: badge + section strip y 30-90 · headline y 110-250 (x 110, left aligned) · stage x 90-1420, y 290-890
// · SOURCE strip y ~915 · captions y ~990 (centred on x 755) · host right column (x 1440-1900), feet at the bottom.
// This video: iGaming Fraud Files, episode 4: stolen cards. Values on screen marked "example" are illustrative.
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
  const SECTIONS = ["INTRO", "THE LEAK", "THE TEST", "WHY A CASINO", "A REAL CASE", "5 PLACES", "BEING FAIR", "WHAT YOU CAN DO", "THE ANSWER", "NEXT"];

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
  function shop(cx, cy, w, t, a = 1, bad = 0) { panel(cx, cy, w, w * 0.8, "ONLINE SHOP", t, a, bad ? C.red : C.blue); if (a <= 0) return; ["Card number", "Expiry", "Name"].forEach((l, i) => { const y = cy - w * 0.17 + i * w * 0.17; pcard(cx, y, w * 0.84, w * 0.125, 0, "#FFFFFF", 6, a); lab(l, cx - w * 0.38, y + w * 0.025, w * 0.052, C.ink3, a, "left"); }); rr(cx - w * 0.2, cy + w * 0.265, w * 0.4, w * 0.095, 10); pfill(C.green, 0.4); lab("PAY", cx, cy + w * 0.333, w * 0.06, "#FFFFFF", a); }
  function digits(cx, cy, px, t, a = 1, col = C.ink) { lab("4929 •••• •••• " + (1000 + Math.floor(t * 12) * 37 % 8999), cx, cy, px, col, a); }
  function building(cx, cy, s, col, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.scale(s, s); poly([[-54, -14], [0, -46], [54, -14]]); pfill(col, 0.6); [-38, -13, 13, 38].forEach((x) => { rr(x - 7, -10, 14, 40, 2); pfill(col, 0.3); }); rr(-54, 32, 108, 13, 3); pfill(col, 0.5); ctx.restore(); }
  const five4 = ["SPEED", "NAME", "BANK CHECK", "PLAY", "WAY OUT"];
  function steps(t, cur, a = 1) { five4.forEach((s, i) => { const x = 195 + i * 280, on2 = i === cur, d = i < cur; jit(t, 20 + i, on2 ? 2 : 0.7, () => { pcard(x, 336, 262, 74, 0, on2 ? C.yellow : d ? "#DDEBDD" : C.card, 12, a); }); lab(s, x + 14, 349, 31, on2 || d ? C.ink : C.ink3); stepBadge(i + 1, x - 122, 308, on2 || d, a, 22); }); }
  const cards = (n) => [C.blue, C.red, C.green, C.amber, C.lilac, C.teal][n % 6];

  // ================= COLD OPEN =================
  OP({ at: "i1", sec: 0, mood: 2, head: ["LEAKED DETAILS.", "9 MINUTES."], sfx: () => [[t0("i1"), "hit"], [wt("i1", "thieves"), "alert"]],
    draw: (t, S) => { const k = clamp((t - S.t0) / 2.4); jit(t, 11, 1.4, () => { pcard(1090, 580, 560, 420, 0.01, C.ink, 18, 1); big(Math.max(1, Math.ceil(9 * k)) + ":00", 1090, 660, 240, C.yellow, 1, 500); lab("minutes", 1090, 740, 38, "#FFFFFF"); }); payCard(430, 560, 560, -0.05 + 0.015 * Math.sin(t * 3), t, 1, C.blue, "LEAKED"); clock(690, 780, 92, t, 1, C.red, 9); if (on(t, "i1", "thieves")) block("THIEVES ARE IN", 400, 800, 74, C.red, P(t, "i1", "thieves"), -0.03); SRC("US Federal Trade Commission research (May 2017) · CNBC"); } });
  OP({ at: "i2", sec: 0, mood: 5, head: ["100 PEOPLE", "WHO DON'T EXIST."], sfx: () => [[wt("i2", "invented"), "pop"], [wt("i2", "posted"), "snap"], [wt("i2", "Twice"), "hit"]],
    draw: (t, S) => { const pu = P(t, "i2", "posted"), n = seg(t, S.t0, cu("i2", "invented") + 1) * 100; for (let i = 0; i < 100; i++) { const x = 130 + (i % 20) * 65, y = 350 + Math.floor(i / 20) * 70; if (n > i) idc(x, y, 58, 0, clamp(n - i), "", i % 3 ? C.card : C.note, i + 1); } panel(430, 790, 560, 170, "MADE-UP PEOPLE", t, pop(t, S.t0 + 0.1), C.green); big(String(Math.max(1, Math.floor(n))), 430, 852, 100, C.yellow, 1); if (pu) { arrow(730, 790, 860, 790, t, pu, true, C.red, 9); panel(1110, 790, 460, 170, "POSTED ONLINE", t, pu, C.red); lab(on(t, "i2", "Twice") ? "TWICE" : "for thieves to find", 1110, 836, on(t, "i2", "Twice") ? 56 : 32, C.red, pu); } SRC("US Federal Trade Commission research (May 2017)"); } });
  OP({ at: "i3", sec: 0, mood: 7, head: ["THE SECOND TIME,", "THEY WERE FASTER."], sfx: () => [[wt("i3", "hour"), "pop"], [wt("i3", "nine"), "hit"], [wt("i3", "1,200"), "stamp"]],
    draw: (t, S) => { const h = P(t, "i3", "hour"), n = P(t, "i3", "nine"), w = P(t, "i3", "1,200"); lab("FIRST TIME", 150, 390, 40, C.ink, 1, "left"); lab("SECOND TIME", 150, 575, 40, C.ink, 1, "left"); [[455, h, 1180, C.amber, "90 MINUTES", "hour"], [640, n, 118, C.red, "9 MINUTES", "nine"]].forEach(([y, k, w2, c, s, wd]) => { rr(150, y - 40, 1200, 82, 10); pfill(C.creamDk, 0.2); if (k) { const g = w2 * inOut(seg(t, cu("i3", wd), cu("i3", wd) + 0.7)); rr(150, y - 40, Math.max(20, g), 82, 10); pfill(c, 0.6); big(s, w2 > 500 ? 700 : 520, y + 28, 74, "#FFFFFF", k); } }); clock(1330, 640, 60, t, 1, C.red, 7); if (w) jit(t, 13, 2, () => { pcard(755, 800, 900, 160, -0.008, C.ink, 18, w); big(money(Math.max(1, roll(t, cu("i3", "1,200"), 0.6, 1200))) + "+ ATTEMPTS", 755, 848, 116, C.yellow, w, 820); }); SRC("US Federal Trade Commission research · CNBC (2017)"); } });
  OP({ at: "i4", sec: 0, mood: 1, head: ["FOLLOW ONE", "STOLEN NUMBER."], sfx: () => [[wt("i4", "leak"), "pop"], [wt("i4", "test"), "pop"], [wt("i4", "cashier"), "chime"], [wt("i4", "caught"), "stamp"]],
    draw: (t, S) => { const w = ["leak", "test", "cashier"]; ["THE LEAK", "THE TEST", "THE CASINO"].forEach((s, i) => { const x = 300 + i * 455, k = P(t, "i4", w[i]); panel(x, 560, 390, 400, s, t, pop(t, S.t0 + 0.03 + i * 0.07), k ? [C.blue, C.amber, C.red][i] : C.ink3); if (i === 0) lens(x, 580, 90, 0.7, 1); if (i === 1) { big("$1", x, 640, 170, C.yellow, 1); } if (i === 2) door(x, 590, 200, 270, t, 1); if (i < 2) arrow(x + 205, 560, x + 250, 560, t, 1); }); const u = seg(t, S.t0 + 0.2, cu("i4", "cashier") + 0.3); payCard(lerp(180, 1210, inOut(u)), 735 + 8 * Math.sin(t * 5), 190, -0.05, t, 1, C.blue, ""); if (on(t, "i4", "caught")) block("5 PLACES IT GETS CAUGHT", 755, 855, 70, C.green, P(t, "i4", "caught")); } });

  // ================= 1 THE LEAK =================
  OP({ at: "a1", sec: 1, mood: 3, head: ["HOW DOES A CARD", "GET STOLEN?"], sfx: () => [[wt("a1", "card"), "pop"]],
    draw: (t, S) => { payCard(560, 590, 760, -0.04 + 0.02 * Math.sin(t * 2.4), t, pop(t, S.t0 + 0.01), C.blue, "YOURS"); lens(1130 + 60 * Math.sin(t * 2.6), 600, 150, 0.7, pop(t, S.t0 + 0.1)); } });
  OP({ at: "a2", sec: 1, mood: 6, head: ["A NORMAL SHOP.", "A HIDDEN COPY."], sfx: () => [[wt("a2", "hide"), "alert"], [wt("a2", "type"), "tick"], [wt("a2", "copy"), "snap"]],
    draw: (t, S) => { const h = P(t, "a2", "hide"), ty = cu("a2", "type"), c = P(t, "a2", "copy"); shop(420, 590, 620, t, pop(t, S.t0 + 0.02), h > 0); if (t > ty) { const s = "4929 1234 5678 9010".slice(0, Math.floor((t - ty) * 16)); pcard(420, 485, 521, 78, 0, "#FFFFFF", 6, 1); lab(s, 420, 499, 38, C.ink, 1); } if (h) jit(t, 21, 2, () => { pcard(1090, 440, 520, 190, 0.02, C.ink, 14, h); lab("<hidden code>", 1090, 425, 42, "#FF8A70", h); lab("copy(card)", 1090, 485, 42, C.yellow, h); }); if (c) { arrow(750, 640, 880, 700, t, c, true, C.red, 9); panel(1110, 730, 440, 230, "THE THIEF'S COPY", t, c, C.red); lab("4929 •••• •••• 9010", 1110, 765, 34, C.red, c); } EX(420, 875); } });
  OP({ at: "a3", sec: 1, mood: 7, head: ["10,500 INFECTIONS.", "ONE YEAR."], sfx: () => [[wt("a3", "10,500"), "hit"], [wt("a3", "23"), "hit"]],
    draw: (t, S) => { const n = cu("a3", "10,500"), m = P(t, "a3", "23"); for (let i = 0; i < 24; i++) { const x = 170 + (i % 8) * 167, y = 365 + Math.floor(i / 8) * 105, bad = t > n + i * 0.04; jit(t, 30 + i, bad ? 2 : 0.8, () => { pcard(x, y, 146, 88, 0, bad ? "#FBE0D8" : C.card, 8, pop(t, S.t0 + 0.02 + i * 0.012)); rr(x - 73, y - 44, 146, 20, 5); pfill(bad ? C.red : C.blue, 0); rr(x - 50, y - 6, 100, 12, 4); pfill(C.creamDk, 0); rr(x - 50, y + 14, 60, 12, 4); pfill(C.creamDk, 0); }); } jit(t, 55, 2, () => { pcard(m ? 420 : 755, 775, m ? 600 : 800, 190, -0.01, C.ink, 18, 1); big(t < n ? "?" : money(Math.max(1, roll(t, n, 0.8, 10500))) + "+", m ? 420 : 755, 818, 126, C.yellow, 1, 540); lab("infections on shop websites", m ? 420 : 755, 854, 27, "#FFFFFF"); }); if (m) jit(t, 56, 2, () => { pcard(1090, 775, 640, 190, 0.01, C.red, 18, m); big(Math.max(1, roll(t, cu("a3", "23"), 0.6, 23)) + " MILLION+", 1090, 818, 112, "#FFFFFF", m, 580); lab("payments likely exposed", 1090, 854, 27, "#FFFFFF", m); }); SRC("Recorded Future, Annual Payment Fraud Intelligence Report 2025"); } });
  OP({ at: "a4", sec: 1, mood: 7, head: ["YOUR NUMBER", "IS FOR SALE."], sfx: () => [[wt("a4", "sale"), "chime"], [wt("a4", "142"), "hit"]],
    draw: (t, S) => { const n = cu("a4", "142"); panel(755, 520, 1240, 420, "FOR SALE", t, pop(t, S.t0 + 0.02), C.red); ctx.save(); ctx.beginPath(); ctx.rect(140, 365, 1230, 355); ctx.clip(); for (let i = 0; i < 24; i++) { const c = i % 6, r = Math.floor(i / 6), y = 340 + ((r * 135 + (t - S.t0) * 60) % 540); payCard(245 + c * 204, y, 178, 0, t, 1, cards(i * 5 + r), ""); } ctx.restore(); jit(t, 61, 2, () => { pcard(755, 800, 960, 170, -0.008, C.ink, 18, 1); big(t < n ? "?" : Math.max(1, roll(t, n, 0.9, 142)) + " MILLION+", 755, 846, 138, C.yellow, 1, 880); lab("card records", 755, 876, 24, "#FFFFFF"); }); SRC("Recorded Future (2025), stolen card records posted for sale · Mastercard"); } });

  // ================= 2 THE TEST =================
  OP({ at: "b1", sec: 2, mood: 3, head: ["MANY OF THEM ARE", "ALREADY DEAD."], sfx: () => [[wt("b1", "problem"), "pop"], [wt("b1", "dead"), "drain"]],
    draw: (t, S) => { const d = cu("b1", "dead"); for (let i = 0; i < 12; i++) { const x = 230 + (i % 4) * 350, y = 420 + Math.floor(i / 4) * 175, k = i % 4 !== 1 && t > d - 0.4 + i * 0.05; payCard(x, y, 235, 0.015 * Math.sin(t * 3 + i), t, pop(t, S.t0 + 0.02 + i * 0.03), k ? "#A9A298" : cards(i), ""); if (k) cross(x, y, 48, 1); } EX(150, 900); } });
  OP({ at: "b2", sec: 2, mood: 5, head: ["WHICH ONES", "STILL WORK?"], sfx: () => [[wt("b2", "blocked"), "stamp"], [wt("b2", "expired"), "stamp"], [wt("b2", "work"), "chime"]],
    draw: (t, S) => { [["BLOCKED", "blocked", C.red], ["EXPIRED", "expired", C.ink2], ["WORKS", "work", C.green]].forEach(([s, w, c], i) => { const x = 300 + i * 455, k = P(t, "b2", w); panel(x, 590, 400, 430, k ? s : "?", t, pop(t, S.t0 + 0.02 + i * 0.06), k ? c : C.ink3); payCard(x, 580, 310, 0.02 * Math.sin(t * 3 + i), t, 1, k && i < 2 ? "#A9A298" : cards(i * 2), ""); if (k) i < 2 ? cross(x, 740, 60, k) : check(x, 740, 1.6, C.green, k); }); } });
  OP({ at: "b3", sec: 2, mood: 6, head: ["CARD TESTING:", "PAY A TINY AMOUNT."], sfx: () => [[wt("b3", "testing"), "pop"], [wt("b3", "tiny"), "tick"], [wt("b3", "through"), "chime"], [wt("b3", "under"), "hit"]],
    draw: (t, S) => { const u = P(t, "b3", "under"), th = P(t, "b3", "through"); const q = (t - S.t0) * 0.9, i0 = Math.floor(q), f = q - i0; payCard(lerp(200, 560, inOut(clamp(f * 1.6))), 530, 300, -0.03, t, 1, cards(i0), ""); panel(970, 530, 560, 400, "TEST PAYMENT", t, pop(t, S.t0 + 0.05), C.ink); big("$1.00", 970, 560, 150, C.yellow, 1); if (th || f > 0.55) { const ok = th ? 1 : i0 % 3 === 2; block(ok ? "GOES THROUGH" : "DECLINED", 970, 660, 60, ok ? C.green : C.red, 1); } if (u) jit(t, 71, 2, () => { pcard(755, 820, 1000, 140, -0.008, C.ink, 18, u); big("MOST UNDER $10", 755, 862, 112, C.yellow, u, 900); }); if (u) SRC("US Federal Trade Commission research, via CNBC (Jun 2017)", u); else EX(970, 760); } });
  OP({ at: "b4", sec: 2, mood: 4, head: ["WOULD YOU", "NOTICE $1?"], sfx: () => [[wt("b4", "small"), "pop"], [wt("b4", "one"), "alert"]],
    draw: (t, S) => { const o = P(t, "b4", "one"); panel(560, 600, 840, 540, "YOUR STATEMENT", t, pop(t, S.t0 + 0.02), C.blue); [["Groceries", "$84.20"], ["Fuel", "$52.10"], ["Online service", "$1.00"], ["Phone bill", "$39.00"]].forEach(([a, b], i) => { const y = 430 + i * 105, hot = i === 2 && o; jit(t, 81 + i, hot ? 3 : 0.7, () => pcard(560, y, 740, 88, 0, hot ? "#FBE0D8" : "#FFFFFF", 8, pop(t, S.t0 + 0.05 + i * 0.05))); lab(a, 220, y + 13, 38, hot ? C.red : C.ink, 1, "left"); lab(b, 900, y + 13, 38, hot ? C.red : C.ink, 1, "right"); }); lens(1180 + (o ? 0 : 70 * Math.sin(t * 2)), 560, 130, 0.7, pop(t, S.t0 + 0.12)); if (o) block("THE TEST", 1180, 760, 80, C.red, o, -0.04); EX(560, 895); } });
  OP({ at: "b5", sec: 2, mood: 7, head: ["ONE NUMBER", "AFTER ANOTHER."], sfx: () => [[wt("b5", "Software"), "grains", 1], [wt("b5", "billion"), "hit"]],
    draw: (t, S) => { const b = P(t, "b5", "billion"), sp = on(t, "b5", "Software") ? 9 : 2; ctx.fillStyle = C.ink2; ctx.fillRect(100, 600, 1300, 26); for (let i = 0; i < 7; i++) { const u = (((t - S.t0) * sp * 0.05 + i / 7) % 1), id = Math.floor((t - S.t0) * sp * 0.05 + i / 7) * 7 + i; const x = lerp(130, 1370, u), done = u > 0.5; payCard(x, 520, 165, 0, t, clamp(Math.sin(u * Math.PI) * 5), cards(id * 5 + 1), ""); if (done) (id * 7) % 5 === 1 ? check(x, 660, 0.9, C.green, 1) : cross(x, 660, 30, 1); } panel(755, 400, 260, 130, "TESTER", t, 1, C.red); if (b) jit(t, 91, 2, () => { pcard(755, 800, 1060, 170, -0.008, C.red, 18, b); big("$1 BILLION+ A YEAR", 755, 850, 124, "#FFFFFF", b, 980); }); SRC("Visa, “What is enumeration” (2026), global fraud losses", b ? 1 : 0); } });
  OP({ at: "b6", sec: 2, mood: 6, head: ["TESTING IS", "A SERVICE NOW."], sfx: () => [[wt("b6", "business"), "chime"], [wt("b6", "27"), "hit"]],
    draw: (t, S) => { const n = cu("b6", "27"); phone(400, 600, 350, 560, -0.02, pop(t, S.t0 + 0.02), (w, h) => { ctx.fillStyle = C.blue; ctx.fillRect(-w / 2, -h / 2, w, 100); txt("CARD CHECK", 0, -h / 2 + 82, F.title(40), "#FFFFFF", "center"); for (let i = 0; i < 5; i++) { const k = ((t - S.t0) * 1.6 + i) , ok = Math.floor(k - i) % 4 === i % 4; rr(-w / 2 + 24, -150 + i * 78, w - 48, 62, 12); pfill(ok ? "#DDEBDD" : "#FBE0D8", 0.2, 0.05); txt(ok ? "works" : "dead", -w / 2 + 48, -108 + i * 78, F.ui(700, 30), ok ? C.green : C.red, "left"); } }); jit(t, 95, 2, () => { pcard(1050, 580, 700, 330, 0.01, C.ink, 18, pop(t, S.t0 + 0.08)); big(t < n ? "?" : Math.max(1, roll(t, n, 0.8, 27)) + " MILLION+", 1050, 610, 132, C.yellow, 1, 630); lab("cards checked in 2025", 1050, 685, 34, "#FFFFFF"); }); EX(660, 850); SRC("Recorded Future, Annual Payment Fraud Intelligence Report 2025"); } });

  // ================= 3 WHY A CASINO =================
  OP({ at: "c1", sec: 3, mood: 3, head: ["WHY TAKE IT TO", "A BETTING SITE?"], sfx: () => [[wt("c1", "works"), "chime"], [wt("c1", "betting"), "pop"]],
    draw: (t, S) => { const b = inOut(seg(t, cu("c1", "why"), cu("c1", "betting") + 0.4)); door(1130, 590, 420, 560, t, pop(t, S.t0 + 0.05)); payCard(lerp(400, 800, b), 580, lerp(520, 340, b), -0.04 + 0.015 * Math.sin(t * 3), t, pop(t, S.t0 + 0.01), C.blue, ""); check(lerp(600, 930, b), 460, 1.6, C.green, 1); } });
  OP({ at: "c2", sec: 3, mood: 4, head: ["A NUMBER", "ISN'T CASH."], sfx: () => [[wt("c2", "television"), "pop"], [wt("c2", "ship"), "pop"], [wt("c2", "sell"), "pop"]],
    draw: (t, S) => { [["BUY A TV", "television"], ["SHIP IT", "ship"], ["SELL IT", "sell"]].forEach(([s, w], i) => { const x = 300 + i * 455, k = P(t, "c2", w), a = pop(t, S.t0 + 0.02 + i * 0.07); panel(x, 580, 390, 420, k || !i ? s : "?", t, a, k ? C.amber : C.ink3); if (i && !k) return; if (i === 0) { rr(x - 140, 480, 280, 175, 10); pfill(C.ink, 0.8); rr(x - 126, 494, 252, 147, 5); pfill(Math.floor(t * 3) % 2 ? C.blue : C.teal, 0); rr(x - 50, 655, 100, 24, 4); pfill(C.ink2, 0.3); } if (i === 1) { rr(x - 110, 500, 220, 190, 6); pfill("#C99B62", 0.9); rr(x - 18, 500, 36, 190, 2); pfill("#E8D3A6", 0); } if (i === 2) { coin(x - 60, 590, 52, 1); coin(x + 60, 590, 52, 1); lab("much later", x, 710, 34); } if (i < 2) arrow(x + 200, 580, x + 250, 580, t, 1); }); if (on(t, "c2", "sell")) block("SLOW, AND RISKY", 755, 860, 66, C.red, P(t, "c2", "sell")); } });
  OP({ at: "c3", sec: 3, mood: 6, head: ["A BETTING ACCOUNT", "HAS TWO DOORS."], sfx: () => [[wt("c3", "two"), "hit"], [wt("c3", "in"), "pop"], [wt("c3", "out"), "chime"]],
    draw: (t, S) => { const i1 = P(t, "c3", "goes"), o = P(t, "c3", "comes"); panel(755, 590, 460, 500, "BETTING ACCOUNT", t, pop(t, S.t0 + 0.02)); big("€", 755, 680, 220, C.yellow, 1); [[525, i1, "IN", C.green], [985, o, "OUT", C.red]].forEach(([x, k, s, c]) => { rr(x - 50, 500, 100, 200, 8); pfill(k ? c : C.ink3, 0.8); lab(s, x, 612, 42, "#FFFFFF"); }); payCard(270, 590, 300, -0.03, t, i1 || pop(t, S.t0 + 0.12), C.blue, ""); if (o) { building(1260, 590, 2.1, C.blue, o); } if (i1) for (let i = 0; i < 3; i++) { const k = (t * 0.8 + i / 3) % 1; coin(lerp(400, 700, k), 740, 28, clamp(Math.sin(k * Math.PI) * 4)); } if (o) for (let i = 0; i < 3; i++) { const k = (t * 0.8 + i / 3) % 1; coin(lerp(820, 1160, k), 780, 28, clamp(Math.sin(k * Math.PI) * 4)); } } });
  OP({ at: "c4", sec: 3, mood: 7, head: ["TWO PEOPLE.", "ONE ACCOUNT."], sfx: () => [[wt("c4", "different"), "alert"], [wt("c4", "cash"), "chime"]],
    draw: (t, S) => { const d = P(t, "c4", "different"), c = P(t, "c4", "cash"); idc(320, 540, 380, -0.02 + 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "VICTIM", d ? "#DDEBDD" : C.card, 3); idc(1190, 540, 380, 0.02 + 0.01 * Math.sin(t * 3 + 1), pop(t, S.t0 + 0.08), d ? "THIEF" : "?", d ? "#FBE0D8" : C.card, 7); panel(755, 540, 300, 300, "ACCOUNT", t, pop(t, S.t0 + 0.05)); big("€", 755, 625, 160, C.yellow, 1); arrow(520, 540, 595, 540, t, 1, true, C.green, 9); arrow(915, 540, 990, 540, t, 1, true, C.red, 9); lab("card in", 320, 700, 34); lab("money out", 1190, 700, 34); for (let i = 0; i < 4; i++) { const k = (t * 0.5 + i / 4) % 1; coin(lerp(380, 1130, k), 790 - 30 * Math.sin(k * 3.1), 32, clamp(Math.sin(k * Math.PI) * 4)); } if (c) block("NUMBER → CASH", 755, 850, 84, C.red, c); } });

  // ================= 4 A REAL CASE =================
  OP({ at: "d1", sec: 4, bg: "rose", mood: 6, head: ["CONNECTICUT,", "SUMMER 2024."], sfx: () => [[t0("d1"), "hit"], [wt("d1", "Connecticut"), "stamp"]],
    draw: (t, S) => { panel(755, 580, 900, 500, "CASE FILE", t, pop(t, S.t0 + 0.02), C.red); big("CONNECTICUT", 755, 560, 150, C.yellow, 1, 800); if (on(t, "d1", "summer")) lab("August and September 2024", 755, 650, 46, C.ink, P(t, "d1", "summer")); block("REAL CASE", 1130, 780, 70, C.red, pop(t, S.t0 + 0.4), -0.06); SRC("Connecticut Dept of Consumer Protection (14 Nov 2025) · Casino.org"); } });
  OP({ at: "d2", sec: 4, bg: "rose", mood: 6, head: ["“EASY MONEY.”", "JUST AN ACCOUNT."], sfx: () => [[wt("d2", "easy"), "chime"], [wt("d2", "betting"), "pop"], [wt("d2", "card,"), "alert"], [wt("d2", "deposit"), "hit"]],
    draw: (t, S) => { const a = P(t, "d2", "betting"), c = P(t, "d2", "card,"), l = P(t, "d2", "large"); phone(330, 590, 330, 560, -0.02, pop(t, S.t0 + 0.02), (w, h) => { ctx.fillStyle = C.lilac; ctx.fillRect(-w / 2, -h / 2, w, 100); txt("NEW MESSAGE", 0, -h / 2 + 82, F.title(38), C.ink, "center"); rr(-w / 2 + 22, -150, w - 44, 170, 20); pfill("#FFFFFF", 0.4, 0.05); txt("Easy money!", -w / 2 + 44, -90, F.ui(700, 34), C.ink, "left"); txt("Got a betting", -w / 2 + 44, -40, F.ui(600, 27), C.ink2, "left"); txt("account?", -w / 2 + 44, -6, F.ui(600, 27), C.ink2, "left"); }); if (a) idc(730, 520, 330, 0.02, a, "THEIRS", C.note, 5); if (c) payCard(1180, 520, 360, -0.05 + 0.02 * Math.sin(t * 3), t, c, C.red, "NOT THEIRS"); if (c) arrow(990, 520, 910, 520, t, c, true, C.red, 9); if (l) block("LARGE DEPOSIT", 950, 760, 90, C.red, l); SRC("Connecticut Dept of Consumer Protection (14 Nov 2025) · drawn example"); } });
  OP({ at: "d3", sec: 4, bg: "rose", mood: 7, head: ["IN. PLAY A LITTLE.", "OUT."], sfx: () => [[wt("d3", "linked"), "alert"], [wt("d3", "played"), "tick"], [wt("d3", "out"), "chime"], [wt("d3", "passed"), "snap"]],
    draw: (t, S) => { [["STOLEN CARD IN", "linked"], ["A LITTLE PLAY", "played"], ["MONEY OUT", "out."], ["PASSED ON", "passed"]].forEach(([s, w], i) => { const k = P(t, "d3", w), x = 245 + i * 342; panel(x, 560, 310, 360, k ? s : "?", t, pop(t, S.t0 + 0.02 + i * 0.05), k ? [C.red, C.blue, C.amber, C.lilac][i] : C.ink3); if (k) { if (i === 0) payCard(x, 580, 230, -0.04, t, k, C.red, ""); if (i === 1) { block("$1", x - 50, 560, 60, C.green, k); block("$1", x + 55, 630, 60, C.green, k); } if (i === 2) { coin(x, 580, 74, k); } if (i === 3) { phone(x, 580, 130, 220, 0, k, () => { txt("SENT", 0, 14, F.title(40), C.green, "center"); }); } } if (i < 3) arrow(x + 156, 560, x + 186, 560, t, 1); }); const u = seg(t, S.t0, S.t1 - 0.4); ctx.fillStyle = C.creamDk; ctx.fillRect(150, 800, 1210, 14); coin(lerp(150, 1360, u), 806, 40, 1); SRC("Connecticut Dept of Consumer Protection (14 Nov 2025) · drawn example"); } });
  OP({ at: "d4", sec: 4, bg: "rose", mood: 7, head: ["SIX WEEKS.", "$190,000."], sfx: () => [[wt("d4", "190"), "hit"], [wt("d4", "20"), "stamp"]],
    draw: (t, S) => { const n = cu("d4", "more"), c = P(t, "d4", "20"); jit(t, 101, 2, () => { pcard(755, 460, 1140, 260, -0.008, C.ink, 18, pop(t, S.t0 + 0.01)); big(t < n ? "$ ?" : "$" + money(Math.max(1, roll(t, n, 1.2, 190000))) + "+", 755, 525, 200, C.yellow, 1, 1040); }); for (let i = 0; i < 20; i++) { const x = 160 + (i % 10) * 132, y = 680 + Math.floor(i / 10) * 100; idc(x, y, 118, 0, pop(t, S.t0 + 0.05 + i * 0.02), "", c ? "#FBE0D8" : C.card, i + 1); } if (c) block("20 CHARGED", 755, 735, 110, C.red, c, -0.03); SRC("Casino.org (26 Feb 2026) · News-Times court reporting"); } });
  OP({ at: "d5", sec: 4, bg: "rose", mood: 6, head: ["THEY LENT", "THEIR NAME."], sfx: () => [[wt("d5", "lent"), "pop"], [wt("d5", "easy"), "chime"], [wt("d5", "arrest"), "stamp"]],
    draw: (t, S) => { const e = P(t, "d5", "easy"), a = P(t, "d5", "arrest"); idc(400, 590, 520, -0.02 + 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "ME", C.note, 5); if (e) { panel(1100, 470, 520, 230, "THE PROMISE", t, e, C.green); big("EASY MONEY", 1100, 540, 92, C.yellow, e, 470); } if (a) { panel(1100, 750, 520, 230, "THE RESULT", t, a, C.red); big("ARREST", 1100, 825, 120, "#FFFFFF", a, 470); } else if (!e) lens(1100 + 40 * Math.sin(t * 2), 590, 130, 0.7, pop(t, S.t0 + 0.1)); SRC("Connecticut Dept of Consumer Protection · Casino.org (charges, not convictions)"); } });

  // ================= 5 FIVE PLACES =================
  OP({ at: "e1", sec: 5, mood: 8, head: ["FIVE PLACES", "IT GETS CAUGHT."], sfx: () => [[wt("e1", "five"), "hit"]],
    draw: (t, S) => { five4.forEach((s, i) => { const y = 370 + i * 112, k = pop(t, S.t0 + 0.05 + i * 0.13); if (k > 0) { jit(t, 121 + i, 1.2, () => pcard(755, y, 900, 98, (i % 2 ? 1 : -1) * 0.006, C.card, 14, k)); stepBadge(i + 1, 350, y, true, k, 34); big(["TOO MANY CARDS", "WRONG NAME", "THE BANK'S CHECK", "STRANGE PLAY", "THE WAY OUT"][i], 790, y + 26, 66, i % 2 ? "#FFFFFF" : C.yellow, k); } }); } });
  OP({ at: "e2", sec: 5, mood: 9, head: ["1. SPEED.", "10 CARDS, MINUTES."], sfx: () => [[wt("e2", "normal"), "pop"], [wt("e2", "ten"), "grains", 1], [wt("e2", "limit"), "lock"]],
    draw: (t, S) => { steps(t, 0); const l = P(t, "e2", "limit"), te = cu("e2", "ten"); panel(330, 640, 420, 420, "NORMAL PLAYER", t, pop(t, S.t0 + 0.03), C.green); payCard(290, 620, 240, -0.04, t, 1, C.blue, ""); payCard(370, 730, 240, 0.03, t, P(t, "e2", "two"), C.green, ""); panel(980, 640, 780, 420, "THIEF", t, pop(t, S.t0 + 0.08), C.red); for (let i = 0; i < 10; i++) { const k = t > te ? pop(t, te + i * 0.09) : i ? 0 : pop(t, S.t0 + 0.1), x = 680 + (i % 5) * 150, y = 575 + Math.floor(i / 5) * 140; payCard(x, y, 130, 0, t, k, l && i > 2 ? "#A9A298" : cards(i), ""); if (l && i > 2) cross(x, y, 28, l); } if (l) block("LIMIT: 3 TRIES", 980, 860, 66, C.green, l); EX(330, 885); } });
  OP({ at: "e3", sec: 5, mood: 8, head: ["2. THE NAME.", "DOES IT MATCH?"], sfx: () => [[wt("e3", "card"), "pop"], [wt("e3", "account"), "pop"], [wt("e3", "stop"), "stamp"]],
    draw: (t, S) => { steps(t, 1); const s = P(t, "e3", "stop"); payCard(390, 620, 500, -0.02 + 0.01 * Math.sin(t * 3), t, pop(t, S.t0 + 0.02), C.blue, "M. GREEN"); idc(1120, 620, 480, 0.02, pop(t, S.t0 + 0.08), "J. BROWN", s ? "#FBE0D8" : C.card, 5); big(s ? "≠" : "=?", 755, 670, 150, s ? C.red : C.yellow, 1); if (s) block("STOP, AND ASK", 755, 850, 78, C.red, s); EX(390, 860); } });
  OP({ at: "e4", sec: 5, mood: 9, head: ["3. THE BANK", "ASKS YOU."], sfx: () => [[wt("e4", "message"), "chime"], [wt("e4", "thief"), "pop"], [wt("e4", "not"), "lock"]],
    draw: (t, S) => { steps(t, 2); const th = P(t, "e4", "thief"), n = P(t, "e4", "not"); phone(440, 660, 300, 440, 0.01 * Math.sin(t * 5), pop(t, S.t0 + 0.02), (w, h) => { txt("YOUR BANK", 0, -120, F.title(42), C.ink, "center"); txt("Is this you?", 0, -60, F.ui(700, 34), C.ink2, "center"); rr(-120, -20, 240, 72, 16); pfill(C.green, 0.4); txt("YES", 0, 32, F.title(42), "#FFFFFF", "center"); rr(-120, 70, 240, 72, 16); pfill(C.red, 0.4); txt("NO", 0, 122, F.title(42), "#FFFFFF", "center"); }); if (th) { panel(1070, 640, 560, 380, "WHAT THE THIEF HAS", t, th, C.red); lab("Card number", 850, 590, 42, C.ink, th, "left"); check(1290, 578, 0.9, C.red, th); lab("Your phone", 850, 700, 42, C.ink, th, "left"); if (n) cross(1290, 690, 34, n); } else { lock(1070, 640, 2.4, C.green, pop(t, S.t0 + 0.1)); } if (n) block("USUALLY STOPPED", 1070, 860, 62, C.green, n); EX(440, 905); } });
  OP({ at: "e8", sec: 5, mood: 7, head: ["NEVER READ OUT", "THE CODE."], sfx: () => [[wt("e8", "call"), "alert"], [wt("e8", "code"), "pop"], [wt("e8", "never"), "stamp"]],
    draw: (t, S) => { steps(t, 2); const c = P(t, "e8", "code"), n = P(t, "e8", "never"); phone(410, 660, 300, 440, 0.03 * Math.sin(t * 22) * (t < S.t0 + 1.5 ? 1 : 0.2), pop(t, S.t0 + 0.02), (w, h) => { ctx.fillStyle = C.red; ctx.fillRect(-w / 2, -h / 2, w, 96); txt("INCOMING CALL", 0, -h / 2 + 76, F.title(34), "#FFFFFF", "center"); txt("“Your bank”", 0, -50, F.ui(700, 38), C.ink, "center"); ctx.beginPath(); ctx.arc(-65, 110, 44, 0, 7); pfill(C.red, 0.4); ctx.beginPath(); ctx.arc(65, 110, 44, 0, 7); pfill(C.green, 0.4); }); panel(1050, 600, 600, 300, "YOUR CODE", t, pop(t, S.t0 + 0.08), n ? C.red : C.ink); big(n ? "KEEP IT" : c ? "739 104" : "••• •••", 1050, 680, 140, C.yellow, 1, 540); if (n) block("YOUR BANK WON'T ASK", 1050, 820, 72, C.red, n); EX(410, 905); } });
  OP({ at: "e5", sec: 5, mood: 10, head: ["WITHOUT THAT CHECK:", "17× THE FRAUD."], sfx: () => [[wt("e5", "European"), "pop"], [wt("e5", "17"), "hit"]],
    draw: (t, S) => { steps(t, 2); const n = cu("e5", "17"), g = inOut(seg(t, n, n + 0.9)); panel(755, 640, 1200, 430, "CARD FRAUD RATE, BY WHERE THE MONEY GOES", t, pop(t, S.t0 + 0.02)); lab("Inside the region", 190, 545, 36, C.ink, 1, "left"); rr(190, 565, 62, 66, 6); pfill(C.green, 0.4); big("1×", 320, 622, 62, "#7FD3A2", 1); lab("Outside", 190, 695, 36, C.ink, 1, "left"); rr(190, 715, Math.max(24, 1054 * g), 80, 6); pfill(C.red, 0.4); if (g > 0.3) big(Math.max(1, Math.round(17 * g)) + "×", 1130, 790, 92, "#FFFFFF", 1); SRC("ECB and European Banking Authority (15 Dec 2025), European Economic Area, 2022 to 2024"); } });
  OP({ at: "e6", sec: 5, mood: 9, head: ["4. BIG DEPOSIT.", "TINY BETS. EXIT."], sfx: () => [[wt("e6", "big"), "hit"], [wt("e6", "tiny"), "tick"], [wt("e6", "exit"), "alert"]],
    draw: (t, S) => { steps(t, 3); const b = P(t, "e6", "big"), ti = P(t, "e6", "tiny"), e = P(t, "e6", "exit"); ctx.fillStyle = C.ink3; ctx.fillRect(140, 794, 1230, 10); rr(230, 794 - 320 * (b || 0.12), 230, 320 * (b || 0.12), 8); pfill(C.blue, 0.6); lab("DEPOSIT", 345, 845, 36); if (b) big("€2,000", 345, 560, 72, C.yellow, b); [0, 1].forEach((i) => { rr(640 + i * 110, 794 - 22 * (ti || 0.3), 80, 22 * (ti || 0.3), 4); pfill(C.amber, 0.4); }); lab("BETS", 735, 845, 36); if (ti) big("€1 + €1", 735, 740, 60, C.yellow, ti); if (e) { rr(1010, 480, 230, 314, 8); pfill(C.red, 0.6); big("€1,998", 1125, 560, 72, "#FFFFFF", e); arrow(1250, 640, 1370, 640, t, e, true, C.red, 12); } lab("WITHDRAW", 1125, 845, 36); if (!e) coin(lerp(345, 1125, ((t - S.t0) * 0.35) % 1), 450, 34, 1); EX(735, 890); } });
  OP({ at: "e7", sec: 5, mood: 11, head: ["5. PAY IT BACK", "WHERE IT CAME FROM."], sfx: () => [[wt("e7", "same"), "snap"], [wt("e7", "recommends"), "stamp"], [wt("e7", "door"), "lock"]],
    draw: (t, S) => { steps(t, 4); const s = P(t, "e7", "same"), d = P(t, "e7", "second"); payCard(330, 610, 380, -0.03, t, pop(t, S.t0 + 0.02), C.blue, "SAME CARD"); panel(810, 610, 340, 340, "CASINO", t, pop(t, S.t0 + 0.06)); big("€", 810, 700, 170, C.yellow, 1); arrow(540, 560, 625, 560, t, 1, true, C.green, 10); if (s) arrow(625, 680, 540, 680, t, s, true, C.green, 10); panel(1230, 610, 260, 340, "OTHER ACCOUNT", t, pop(t, S.t0 + 0.1), C.ink3); building(1230, 640, 1.6, C.ink3, 1); if (d) { cross(1230, 610, 90, d); block("NO SECOND DOOR", 755, 850, 74, C.green, d); } else arrow(990, 610, 1095, 610, t, 1, true, C.ink3, 8); SRC("UK Gambling Commission, casino (remote) risk guidance", on(t, "e7", "Britain's") ? 1 : 0); } });

  // ================= 6 BEING FAIR =================
  OP({ at: "f1", sec: 6, mood: 5, head: ["HONEST PEOPLE", "LOOK STRANGE TOO."], sfx: () => [[wt("f1", "phone"), "pop"], [wt("f1", "abroad"), "pop"], [wt("f1", "sharing"), "pop"], [wt("f1", "strange"), "alert"]],
    draw: (t, S) => { [["NEW PHONE", "phone."], ["TRIP ABROAD", "abroad."], ["SHARED CARD", "sharing"]].forEach(([s, w], i) => { const x = 300 + i * 455, k = P(t, "f1", w); panel(x, 580, 400, 430, k ? s : "?", t, pop(t, S.t0 + 0.02 + i * 0.06), k ? C.amber : C.ink3); if (i === 0) phone(x, 610, 150, 260, 0.03 * Math.sin(t * 4), 1, () => { txt("NEW", 0, 14, F.title(48), C.green, "center"); }); if (i === 1) { rr(x - 105, 530, 210, 180, 16); pfill(C.teal, 0.9); rr(x - 40, 496, 80, 36, 8); ctx.lineWidth = 10; ctx.strokeStyle = C.ink2; ctx.stroke(); rr(x - 70, 530, 14, 180, 2); pfill(C.ink2, 0); rr(x + 56, 530, 14, 180, 2); pfill(C.ink2, 0); } if (i === 2) { payCard(x, 540, 220, 0, t, 1, C.blue, ""); idc(x - 85, 710, 150, -0.04, 1, "", C.card, 3); idc(x + 85, 710, 150, 0.04, 1, "", C.card, 4); } }); if (on(t, "f1", "Honest")) block("ALL HONEST", 755, 860, 76, C.green, P(t, "f1", "Honest")); } });
  OP({ at: "f2", sec: 6, mood: 9, head: ["DON'T CHECK", "EVERYONE THE SAME."], sfx: () => [[wt("f2", "through"), "chime"], [wt("f2", "ask"), "lock"]],
    draw: (t, S) => { const a = P(t, "f2", "small"), th = P(t, "f2", "through"), b = P(t, "f2", "new"), k = P(t, "f2", "ask"); [[410, ["Small deposit", "Known phone"], a, th, "LET IT THROUGH", C.green], [1100, ["New account", "Third card", "Big amount"], b, k, "NOW ASK", C.red]].forEach(([x, L, p, q, s, c], j) => { panel(x, 570, 600, 430, j ? "HIGHER RISK" : "LOW RISK", t, pop(t, S.t0 + 0.02 + j * 0.07), p ? c : C.ink3); L.forEach((l, i) => { const y = 480 + i * 105; pcard(x, y, 500, 86, 0, p ? (j ? "#FBE0D8" : "#DDEBDD") : "#FFFFFF", 10, 1); if (p) lab(l, x, y + 13, 38, C.ink, p); }); if (q) block(s, x, 845, 74, c, q); }); } });
  OP({ at: "f3", sec: 6, mood: 7, head: ["SOMEONE OPENS", "THEIR BANKING APP."], sfx: () => [[wt("f3", "see"), "alert"], [wt("f3", "reverse"), "snap"], [wt("f3", "lose"), "drain"]],
    draw: (t, S) => { const s = P(t, "f3", "see"), r = P(t, "f3", "reverse"), l = P(t, "f3", "lose"); phone(390, 590, 400, 580, -0.01, pop(t, S.t0 + 0.02), (w, h) => { ctx.fillStyle = C.blue; ctx.fillRect(-w / 2, -h / 2, w, 100); txt("MY BANK", 0, -h / 2 + 82, F.title(42), "#FFFFFF", "center"); [["Coffee", "€3"], ["CASINO", "€500"], ["Bus", "€2"]].forEach(([a, b], i) => { const hot = i === 1 && s; rr(-w / 2 + 24, -150 + i * 115, w - 48, 94, 12); pfill(hot ? "#FBE0D8" : "#FFFFFF", 0.3, 0.05); txt(i === 1 && !s ? "•••" : a, -w / 2 + 46, -92 + i * 115, F.ui(700, 32), hot ? C.red : C.ink, "left"); txt(i === 1 && !s ? "" : b, w / 2 - 46, -92 + i * 115, F.ui(700, 32), hot ? C.red : C.ink, "right"); }); }); if (r) { box(1070, 460, 560, 170, "PAYMENT REVERSED", "", t, r, 0, "#DDEBDD"); arrow(840, 460, 690, 510, t, r, true, C.green, 9); } if (l) box(1070, 710, 560, 170, "CASINO: −€500", "", t, l, 1); if (!r) lens(1050 + 60 * Math.sin(t * 2), 590, 140, 0.7, pop(t, S.t0 + 0.1)); EX(390, 905); } });

  // ================= 7 WHAT YOU CAN DO =================
  OP({ at: "g1", sec: 7, mood: 8, head: ["THREE THINGS.", "FIVE MINUTES."], sfx: () => [[wt("g1", "Three"), "hit"], [wt("g1", "five"), "pop"]],
    draw: (t, S) => { ["TURN ON ALERTS", "BLOCK IT FAST", "SAY NO"].forEach((s, i) => { const y = 430 + i * 160; jit(t, 141 + i, 1.4, () => pcard(620, y, 860, 136, (i - 1) * 0.006, C.card, 16, pop(t, S.t0 + 0.02 + i * 0.12))); stepBadge(i + 1, 270, y, true, pop(t, S.t0 + 0.05 + i * 0.12), 44); big(s, 670, y + 32, 90, i % 2 ? "#FFFFFF" : C.yellow, pop(t, S.t0 + 0.04 + i * 0.12), 640); }); clock(1240, 590, 140, t, pop(t, S.t0 + 0.1), C.green, 5); } });
  OP({ at: "g2", sec: 7, mood: 9, head: ["ALERTS ON.", "BLOCK IT FAST."], sfx: () => [[wt("g2", "alerts"), "chime"], [wt("g2", "small"), "pop"], [wt("g2", "block"), "lock"]],
    draw: (t, S) => { const a = P(t, "g2", "alerts"), s = P(t, "g2", "small"), b = P(t, "g2", "block"); phone(390, 590, 390, 570, -0.01, pop(t, S.t0 + 0.02), (w, h) => { txt("Payment alerts", 0, -190, F.ui(700, 36), C.ink, "center"); rr(-70, -160, 140, 70, 35); pfill(a ? C.green : C.ink3, 0.4); ctx.beginPath(); ctx.arc(a ? 34 : -34, -125, 28, 0, 7); ctx.fillStyle = "#FFFFFF"; ctx.fill(); if (s) { rr(-w / 2 + 24, -50 + 4 * Math.sin(t * 8), w - 48, 110, 16); pfill("#FBE0D8", 0.5, 0.05); txt("New payment: €1", 0, 14, F.ui(700, 32), C.red, "center"); } if (b) { rr(-w / 2 + 34, 110, w - 68, 96, 18); pfill(C.red, 0.5); txt("BLOCK CARD", 0, 176, F.title(50), "#FFFFFF", "center"); } }); payCard(1070, 560, 500, -0.04 + 0.015 * Math.sin(t * 3), t, pop(t, S.t0 + 0.08), b ? "#A9A298" : C.blue, "YOURS"); if (b) { lock(1070, 560, 2.2, C.green, b); block("CALL YOUR BANK", 1070, 800, 74, C.green, b); } EX(390, 905); } });
  OP({ at: "g3", sec: 7, mood: 7, head: ["“CAN I USE", "YOUR ACCOUNT?”"], sfx: () => [[wt("g3", "hands"), "pop"], [wt("g3", "walk"), "stamp"]],
    draw: (t, S) => { const w = P(t, "g3", "walk"); idc(1090, 570, 480, 0.02, pop(t, S.t0 + 0.03), "YOU", C.note, 5); payCard(420 + 30 * Math.sin(t * 2.5) - (w ? 90 : 0), 570, 480, -0.05, t, pop(t, S.t0 + 0.01), w ? "#A9A298" : C.red, "NOT YOURS"); if (w) { cross(400, 570, 130, w); block("WALK AWAY", 755, 830, 120, C.red, w, -0.02); } else arrow(700, 570, 820, 570, t, 1, true, C.red, 10); } });

  // ================= 8 VERDICT =================
  OP({ at: "h1", sec: 8, bg: "rose", mood: 12, head: ["WORTH NOTHING", "WITHOUT A WAY OUT."], sfx: () => [[wt("h1", "nine"), "hit"], [wt("h1", "worth"), "pop"], [wt("h1", "out"), "lock"]],
    draw: (t, S) => { const o = P(t, "h1", "lets"), w = P(t, "h1", "worth"); jit(t, 151, 1.5, () => { pcard(330, 590, 420, 380, -0.01, C.ink, 18, pop(t, S.t0 + 0.01)); big("9:00", 330, 640, 170, C.yellow, 1, 370); lab("minutes to start", 330, 710, 32, "#FFFFFF"); }); payCard(780, 590, 340, -0.04 + 0.02 * Math.sin(t * 3), t, pop(t, S.t0 + 0.06), w ? "#A9A298" : C.blue, w ? "WORTH €0" : ""); arrow(560, 590, 600, 590, t, 1); door(1200, 590, 300, 440, t, pop(t, S.t0 + 0.1)); arrow(965, 590, 1035, 590, t, 1, true, o ? C.red : C.ink, 9); if (o) { lock(1200, 640, 2.6, C.green, o); block("KEEP THE EXIT LOCKED", 755, 850, 78, C.green, o); } } });

  // ================= 9 NEXT =================
  OP({ at: "z1", sec: 9, mood: 13, head: ["EPISODE 5:", "“IT WASN'T ME.”"], sfx: () => [[wt("z1", "chargebacks"), "pop"], [wt("z1", "true"), "alert"]],
    draw: (t, S) => { const r1 = P(t, "z1", "card"), r2 = P(t, "z1", "player"), n = P(t, "z1", "true"); file(3, 400, 610, 520, t, pop(t, S.t0 + 0.02), { hot: true }); block("EPISODE 5", 262, 358, 88, C.red, pop(t, S.t0 + 0.2), -0.04); [["REAL CARD", r1, C.green], ["REAL PLAYER", r2, C.green], ["REAL STORY?", n, C.red]].forEach(([s, k, c], i) => { const y = 440 + i * 155; jit(t, 161 + i, 1.2, () => pcard(1060, y, 560, 130, 0, k ? (i < 2 ? "#DDEBDD" : "#FBE0D8") : C.card, 14, pop(t, S.t0 + 0.06 + i * 0.06))); lab(k ? s : "?", 830, y + 17, 48, k ? C.ink : C.ink3, 1, "left"); if (k) i < 2 ? check(1280, y, 1.1, c, k) : cross(1280, y, 38, k); }); } });
  OP({ at: "z2", sec: 9, mood: 13, head: ["A PAYMENT YOU", "DIDN'T MAKE?"], sfx: () => [[wt("z2", "comments"), "pop"], [wt("z2", "subscribe"), "chime"]],
    draw: (t, S) => { ["€1", "€9.99", "€250"].forEach((s, i) => { panel(300 + i * 455, 530 + 10 * Math.sin(t * 3 + i), 380, 260, "UNKNOWN PAYMENT", t, pop(t, S.t0 + 0.02 + i * 0.09), C.red); big(s, 300 + i * 455, 610 + 10 * Math.sin(t * 3 + i), 120, C.yellow, pop(t, S.t0 + 0.05 + i * 0.09), 340); }); lab("(examples)", 755, 712, 28, C.ink2); const k = P(t, "z2", "Tell"), u = P(t, "z2", "subscribe"); if (k) block("TELL ME IN THE COMMENTS", 480, 800, 56, C.red, k); if (u) block("SUBSCRIBE", 1160, 800, 72, C.green, u, 0.02); lab("18+ · educational, not gambling advice", 755, 900, 26, C.ink2); } });
  OP({ at: "z3", sec: 9, bg: "terra", mood: 14, head: ["9 MINUTES.", "THE CLOCK STARTS."], sfx: () => [[wt("z3", "clock"), "hit"], [wt("z3", "starts") + 0.3, "chord"]],
    draw: (t, S) => { payCard(480, 540, 520, -0.04 + 0.01 * Math.sin(t * 3), t, pop(t, S.t0 + 0.01), C.blue, "LEAKED"); clock(1080, 540, 200, t, pop(t, S.t0 + 0.06), C.red, on(t, "z3", "clock") ? 12 : 3); jit(t, 171, 1.5, () => { pcard(755, 815, 900, 120, -0.008, C.card, 18, pop(t, S.t0 + 0.3)); big("NEXT: CHARGEBACKS", 755, 842, 76, C.yellow, pop(t, S.t0 + 0.3), 840); }); lab("18+ · educational, not gambling advice · names and amounts on screen are examples unless sourced", 755, 910, 24, "#FFF1E6"); } });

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

  const SURPRISE = [wt("i3", "1,200"), wt("a4", "142"), wt("b5", "billion"), wt("c4", "cash"), wt("d4", "190"), wt("e5", "17"), wt("g3", "walk")];
  const QUESTION = [["i4", t0("i4"), wt("i4", "that") + 0.4], ["a1", t0("a1"), t1("a1")], ["b4", t0("b4"), wt("b4", "small") + 0.4], ["c1", wt("c1", "why"), t1("c1")], ["e1", t0("e1"), wt("e1", "caught") + 0.4], ["z2", t0("z2"), wt("z2", "make") + 0.4]].map((x) => [x[1] - 0.1, x[2] + 0.2]);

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
    const vt = t - t0("h1"), nod = vt > 0 && vt < 1.3 ? 3.2 * Math.sin(vt * Math.PI * 3) * (1 - vt / 1.3) : 0, lean = seg(t, t0("d1") - 0.2, t0("d1") + 0.3) * (1 - seg(t, t1("d1"), t1("d1") + 0.5));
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
