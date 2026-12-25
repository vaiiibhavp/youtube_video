// Paper Cut, landscape (1920x1080) long-form explainer. Pure Canvas 2D, same look as the paper-cut reels:
// cream torn paper, Anton titles (white + yellow, black outline), two-word paper-strip captions with one red keyword,
// red seals, step badges, paper cards with drop shadows and grain, 12 fps boil, and the creator's Lottie host (bottom right).
// Contract: window.render(t), window.DUR, window.READY, window.EV, window.SCENES (k = music mood), window.CHAPTERS.
// Layout: badge + section strip y 30-90 · headline y 110-250 (x 110, left aligned) · stage x 90-1420, y 290-890
// · SOURCE strip y ~915 · captions y ~990 (centred on x 755) · host right column (x 1440-1900), feet at the bottom.
// This video: iGaming Fraud Files, episode 6: account takeover. Values on screen marked "example" are illustrative.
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
  const SECTIONS = ["INTRO", "A KEY LEAKS", "EVERY DOOR", "STEP BY STEP", "THE BUSINESS", "WHAT THE SITE SEES", "BEING FAIR", "YOUR SIDE", "THE ANSWER", "NEXT"];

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
  function building(cx, cy, s, col, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.scale(s, s); poly([[-54, -14], [0, -46], [54, -14]]); pfill(col, 0.6); [-38, -13, 13, 38].forEach((x) => { rr(x - 7, -10, 14, 40, 2); pfill(col, 0.3); }); rr(-54, 32, 108, 13, 3); pfill(col, 0.5); ctx.restore(); }
  // ---- props for this episode ----
  // key prop: a cut-paper key, `a` alpha, `col` colour
  function key2(cx, cy, s, rot, col = C.amber, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s); ctx.beginPath(); ctx.arc(-70, 0, 46, 0, 7); ctx.arc(-70, 0, 20, 0, 7, true); pfill(col, 0.8); rr(-28, -13, 150, 26, 5); pfill(col, 0.7); rr(74, 8, 18, 34, 3); pfill(col, 0.5); rr(102, 8, 18, 26, 3); pfill(col, 0.5); ctx.restore(); }
  function door2(cx, cy, w, h, a = 1, open = 0, col = C.blue) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); rr(cx - w / 2, cy - h / 2, w, h, 6); pfill(C.ink, 0.7); const o = clamp(open), dw = (w - 14) * (1 - 0.72 * o); if (o > 0) { rr(cx - w / 2 + 7, cy - h / 2 + 7, w - 14, h - 14, 3); ctx.fillStyle = "#F7D774"; ctx.fill(); } rr(cx - w / 2 + 7, cy - h / 2 + 7, dw, h - 14, 3); pfill(o > 0 ? C.green : col, 0.3, 0.08); if (o < 0.5) { ctx.beginPath(); ctx.arc(cx + w / 2 - 26, cy + 8, Math.max(5, w * 0.05), 0, 7); ctx.fillStyle = C.yellow; ctx.fill(); } ctx.restore(); }
  function acct(cx, cy, w, h, t, a, bal, o = {}) { panel(cx, cy, w, h, "MY BETTING ACCOUNT", t, a, o.hot ? C.red : C.blue); if (a <= 0) return; lab("Balance", cx, cy - h * 0.18, h * 0.085, C.ink3, a); big(bal, cx, cy + h * 0.1, h * 0.27, o.hot ? "#FF9A85" : C.yellow, a, w * 0.85); if (o.sub) lab(o.sub, cx, cy + h * 0.34, h * 0.085, o.hot ? C.red : C.ink2, a); }
  const ST = ["LOOK", "ADD PAYOUT", "TEST $5", "EMPTY IT", "LOCK OUT"];
  function row5(t, cur, a = 1) { ST.forEach((s, i) => { const x = 195 + i * 280, on2 = i === cur, d = i < cur; jit(t, 20 + i, on2 ? 2 : 0.7, () => { pcard(x, 336, 262, 74, 0, on2 ? C.red : d ? "#FBE0D8" : C.card, 12, a); }); lab(s, x + 14, 349, 31, on2 ? "#FFFFFF" : d ? C.ink : C.ink3); stepBadge(i + 1, x - 122, 308, on2 || d, a, 22); }); }

  // ================= COLD OPEN =================
  OP({ at: "i1", sec: 0, mood: 2, head: ["+ 5 DOLLARS.", "NOT FROM YOU."], sfx: () => [[t0("i1"), "chime"], [wt("i1", "didn't"), "alert"]],
    draw: (t, S) => { acct(520, 590, 760, 500, t, 1, t < S.t0 + 0.7 ? "$840" : "$845", { sub: "example" }); const y = inOut(seg(t, S.t0, S.t0 + 0.7)); jit(t, 5, 2, () => { pcard(1150, lerp(440, 540, y), 380, 200, 0.03, C.green, 16, 1); big("+ $5", 1150, lerp(440, 540, y) + 48, 150, "#FFFFFF", 1); }); arrow(950, 590, 905, 590, t, 1, true, C.green, 9); if (on(t, "i1", "didn't")) block("WHO SENT IT?", 1150, 770, 78, C.red, P(t, "i1", "didn't"), -0.03); } });
  OP({ at: "i2", sec: 0, mood: 7, head: ["PASSWORD CHANGED.", "BALANCE: ZERO."], sfx: () => [[wt("i2", "changes"), "lock"], [wt("i2", "gone"), "drain"]],
    draw: (t, S) => { const p = P(t, "i2", "changes"), g = seg(t, cu("i2", "whole"), cu("i2", "gone") + 0.2); acct(1010, 600, 720, 500, t, 1, "$" + money(Math.round(845 * (1 - g))), { hot: g > 0.05, sub: "example" }); panel(350, 600, 480, 400, "SIGN IN", t, pop(t, S.t0 + 0.01), p ? C.red : C.ink); pcard(350, 540, 400, 80, 0, "#FFFFFF", 8, 1); lab("•".repeat(1 + Math.floor((t - S.t0) * 7) % 10), 350, 556, 48); pcard(350, 670, 400, 90, 0, p ? "#FBE0D8" : C.creamDk, 8, 1); lab(p ? "Wrong password" : "Signing in…", 350, 684, 38, p ? C.red : C.ink2); if (g > 0) for (let i = 0; i < 6; i++) { const k = (t * 0.9 + i / 6) % 1; coin(1010 + (i - 2.5) * 90, lerp(760, 900, k), 28, clamp(Math.sin(k * Math.PI) * 4)); } } });
  OP({ at: "i3", sec: 0, mood: 7, head: ["NOVEMBER 2022:", "60,000 ACCOUNTS."], sfx: () => [[wt("i3", "60,000"), "hit"], [wt("i3", "1,600"), "hit"], [wt("i3", "600,000"), "drain"]],
    draw: (t, S) => { const a = cu("i3", "60,000"), b = P(t, "i3", "1,600"), c = P(t, "i3", "600,000"); for (let i = 0; i < 40; i++) { const x = 160 + (i % 10) * 132, y = 350 + Math.floor(i / 10) * 72; idc(x, y, 100, 0, pop(t, S.t0 + 0.02 + i * 0.012), "", t > a + i * 0.02 ? "#FBE0D8" : C.card, i + 1); } [[a, 1, "60,000", 60000, "", "broken into", C.ink, C.yellow], [cu("i3", "1,600"), b, "", 1600, "", "emptied", C.red, "#FFFFFF"], [cu("i3", "600,000"), c, "", 600000, "$", "taken", C.ink, C.yellow]].forEach(([w, k, _, n, pre, l, bg, fg], i) => { const x = 300 + i * 455; if (k) jit(t, 40 + i, 2, () => { pcard(x, 760, 430, 230, 0.01 * (i - 1), bg, 18, k); big(t < w - 0.1 ? "?" : pre + money(Math.max(1, roll(t, w - 0.1, 0.8, n))), x, 790, 112, fg, k, 390); lab(l, x, 845, 34, "#FFFFFF", k); }); else pcard(x, 760, 430, 230, 0, C.card, 18, pop(t, S.t0 + 0.1)); }); SRC("US Department of Justice, via Help Net Security and CyberScoop (Jun 2026) · rounded figures"); } });
  OP({ at: "i4", sec: 0, mood: 1, head: ["NO SIGN OF A LEAK", "AT THE COMPANY."], sfx: () => [[wt("i4", "sign"), "pop"], [wt("i4", "how"), "alert"], [wt("i4", "setting"), "chime"]],
    draw: (t, S) => { const h = P(t, "i4", "how"), s = P(t, "i4", "setting"); door(420, 600, 440, 560, t, pop(t, S.t0 + 0.01)); lock(420, 640, 2.4, C.green, 1); lab("not broken", 420, 850, 34, "#FFFFFF"); if (!h) lens(1020 + 70 * Math.sin(t * 2), 590, 170, 0.7, pop(t, S.t0 + 0.06)); else if (!s) big("HOW?", 1020, 660, 280, C.yellow, h, 640); if (s) { panel(1050, 590, 560, 340, "ONE SETTING", t, s, C.green); rr(930, 550, 240, 120, 60); pfill(C.green, 0.6); ctx.beginPath(); ctx.arc(1110, 610, 48, 0, 7); ctx.fillStyle = "#FFFFFF"; ctx.fill(); lab("on", 990, 626, 46, "#FFFFFF"); } SRC("Company statements (Nov 2022), via ESPN and Malwarebytes", h ? 0 : 1); } });

  // ================= 1 A KEY LEAKS =================
  OP({ at: "a1", sec: 1, mood: 6, head: ["IT STARTS", "SOMEWHERE ELSE."], sfx: () => [[wt("a1", "shop."), "pop"], [wt("a1", "game."), "pop"], [wt("a1", "forum"), "pop"], [wt("a1", "hacked"), "alert"]],
    draw: (t, S) => { const h = P(t, "a1", "hacked"), l = P(t, "a1", "list"); [["OLD SHOP", "shop."], ["OLD GAME", "game."], ["OLD FORUM", "forum."]].forEach(([s, w], i) => { const y = 400 + i * 175, k = P(t, "a1", w); panel(350, y, 500, 150, s, t, pop(t, S.t0 + 0.02 + i * 0.05), h && i === 2 ? C.red : k ? C.blue : C.ink3); lab(h && i === 2 ? "HACKED" : "your account", 350, y + 45, 36, h && i === 2 ? C.red : C.ink2); }); if (l) { arrow(620, 740, 760, 660, t, l, true, C.red, 9); panel(1080, 600, 600, 480, "LEAKED LIST", t, l, C.red); ["anna@…  ••••••", "sam@…   ••••••", "you@…   ••••••", "alex@…  ••••••"].forEach((s, i) => { const y = 500 + i * 85; pcard(1080, y, 500, 68, 0, i === 2 ? "#FBE0D8" : "#FFFFFF", 6, pop(t, cu("a1", "list") + i * 0.08)); lab(s, 860, y + 11, 34, i === 2 ? C.red : C.ink2, l, "left"); }); } else { key2(1080, 600, 1.9, -0.3 + 0.05 * Math.sin(t * 3), C.amber, pop(t, S.t0 + 0.08)); } EX(1080, 875); } });
  OP({ at: "a2", sec: 1, mood: 4, head: ["SAME PASSWORD.", "WHERE ELSE?"], sfx: () => [[wt("a2", "same"), "pop"], [wt("a2", "anywhere"), "snap"]],
    draw: (t, S) => { const s = P(t, "a2", "same"); panel(755, 420, 440, 150, "OLD SHOP", t, pop(t, S.t0 + 0.02), C.red); lab("sunny123", 755, 470, 42, C.red); [["EMAIL", 250], ["BANK", 586], ["BETTING", 922], ["PHOTOS", 1258]].forEach(([n, x], i) => { panel(x, 740, 300, 200, n, t, pop(t, S.t0 + 0.05 + i * 0.05), s ? C.amber : C.ink3); lab(s ? "sunny123" : "••••••", x, 790, 38, s ? C.red : C.ink3); if (s) string(755, 500, x, 635, pop(t, cu("a2", "same") + i * 0.1), C.red, 8); }); EX(755, 890); } });
  OP({ at: "a3", sec: 1, mood: 7, head: ["ALREADY LEAKED.", "STILL IN USE."], sfx: () => [[wt("a3", "41"), "hit"]],
    draw: (t, S) => { const n = cu("a3", "41"), k = seg(t, n, n + 0.9); for (let i = 0; i < 100; i++) { const x = 160 + (i % 20) * 62, y = 350 + Math.floor(i / 20) * 66, h = i < 41 * k; ctx.save(); ctx.globalAlpha *= pop(t, S.t0 + 0.01 + i * 0.004); rr(x - 24, y - 24, 48, 48, 9); pfill(h ? C.red : C.green, 0.4); ctx.restore(); } jit(t, 51, 2, () => { pcard(755, 780, 1020, 210, -0.008, C.ink, 18, 1); big(t < n ? "?" : Math.max(1, roll(t, n, 0.9, 41)) + "%", 440, 845, 190, C.yellow, 1, 420); lab("of successful logins", 850, 770, 40, "#FFFFFF"); lab("used a leaked password", 850, 830, 40, "#FFFFFF"); }); SRC("Cloudflare (Mar 2025), sites it protects, Sep to Nov 2024"); } });
  OP({ at: "a4", sec: 1, mood: 5, head: ["ONE KEY.", "MANY DOORS."], sfx: () => [[wt("a4", "key"), "pop"], [wt("a4", "ten"), "grains", 1]],
    draw: (t, S) => { const n = cu("a4", "open"); key2(300, 600, 2.1, 0.03 * Math.sin(t * 4), C.amber, pop(t, S.t0 + 0.01)); for (let i = 0; i < 10; i++) { const x = 680 + (i % 5) * 160, y = 460 + Math.floor(i / 5) * 280; door2(x, y, 125, 235, pop(t, S.t0 + 0.04 + i * 0.03), i === 0 ? pop(t, cu("a4", "one")) : seg(t, n + i * 0.06, n + 0.3 + i * 0.06), [C.blue, C.lilac, C.teal, C.rose, C.amber][i % 5]); } } });
  OP({ at: "a5", sec: 1, mood: 4, head: ["YOU MAY NOT KNOW", "FOR A LONG TIME."], sfx: () => [[wt("a5", "long"), "tick"], [wt("a5", "know"), "pop"]],
    draw: (t, S) => { const k = P(t, "a5", "shop"); panel(480, 600, 640, 480, "YOUR INBOX", t, pop(t, S.t0 + 0.02), C.blue); ["Weekend sale", "Your receipt", "Holiday photos"].forEach((s, i) => { pcard(480, 490 + i * 105, 560, 86, 0, "#FFFFFF", 8, pop(t, S.t0 + 0.05 + i * 0.05)); lab(s, 230, 503 + i * 105, 36, C.ink2, 1, "left"); }); lab("no warning", 480, 815, 34, C.red); clock(1130, 520, 170, t, pop(t, S.t0 + 0.08), C.ink, 3); if (k) block("THE SHOP DOESN'T KNOW", 1130, 790, 56, C.red, k); EX(480, 880); } });

  // ================= 2 EVERY DOOR =================
  OP({ at: "b1", sec: 2, mood: 6, head: ["TRY EVERY KEY,", "ON EVERY DOOR."], sfx: () => [[wt("b1", "every"), "pop"], [wt("b1", "software"), "grains", 1]],
    draw: (t, S) => { const f = on(t, "b1", "software"), v = f ? 6 : 1.4, q = Math.floor((t - S.t0) * v); panel(400, 600, 560, 500, "LEAKED LIST", t, pop(t, S.t0 + 0.02), C.red); for (let i = 0; i < 5; i++) { const c = i === q % 5; pcard(400, 475 + i * 82, 480, 66, 0, c ? C.yellow : "#FFFFFF", 6, 1); lab(["anna@…", "sam@…", "you@…", "alex@…", "mia@…"][i] + "   ••••••", 190, 487 + i * 82, 33, C.ink2, 1, "left"); } const k = ((t - S.t0) * v) % 1; key2(lerp(720, 930, k), 600, 0.95, 0, C.amber, 1); door2(1180, 600, 330, 500, pop(t, S.t0 + 0.05), 0, C.blue); if (k > 0.6) cross(1180, 600, 80, 1); if (f) block(money(12 * Math.floor((t - cu("b1", "software")) * 260)) + " TRIED", 1180, 880, 56, C.red, 1); EX(400, 885); } });
  OP({ at: "b2", sec: 2, mood: 6, head: ["ITS NAME:", "CREDENTIAL STUFFING."], sfx: () => [[wt("b2", "stuffing"), "stamp"], [wt("b2", "fast"), "grains", 1]],
    draw: (t, S) => { for (let i = 0; i < 16; i++) { const k = ((t - S.t0) * (on(t, "b2", "fast") ? 1.6 : 0.5) + i / 16) % 1; key2(lerp(120, 1390, k), 420 + (i % 4) * 95, 0.62, 0.12 * Math.sin(i), [C.amber, C.red, C.blue, C.green][i % 4], clamp(Math.sin(k * Math.PI) * 4)); } const c = P(t, "b2", "clever"); if (P(t, "b2", "stuffing")) block("CREDENTIAL STUFFING", 755, 820, 100, C.red, P(t, "b2", "stuffing"), -0.01); if (c) lab("(credential = your login and password)", 755, 905, 30, C.ink2, c); } });
  OP({ at: "b3", sec: 2, mood: 7, head: ["NOT PEOPLE.", "SOFTWARE."], sfx: () => [[wt("b3", "95"), "hit"]],
    draw: (t, S) => { const n = cu("b3", "95"), g = inOut(seg(t, n, n + 0.9)); panel(755, 520, 1240, 400, "LOGIN ATTEMPTS WITH LEAKED PASSWORDS", t, pop(t, S.t0 + 0.02)); rr(180, 520, 1150, 110, 10); pfill(C.creamDk, 0.2); if (g > 0) { rr(180, 520, 1150 * 0.95 * g, 110, 10); pfill(C.red, 0.5); } lab("software", 190, 490, 40, C.red, 1, "left"); lab("people", 1330, 490, 40, C.ink2, 1, "right"); jit(t, 61, 2, () => { pcard(755, 790, 620, 180, -0.01, C.ink, 18, 1); big(t < n ? "?" : Math.max(1, roll(t, n, 0.9, 95)) + "%", 755, 850, 170, C.yellow, 1, 540); }); SRC("Cloudflare (Mar 2025), sites it protects, Sep to Nov 2024"); } });
  OP({ at: "b4", sec: 2, mood: 6, head: ["MOST KEYS FAIL.", "SOME DON'T."], sfx: () => [[wt("b4", "fail"), "drain"], [wt("b4", "open"), "chime"]],
    draw: (t, S) => { const f = cu("b4", "fail"), o = cu("b4", "thousands"); for (let i = 0; i < 36; i++) { const x = 170 + (i % 12) * 107, y = 420 + Math.floor(i / 12) * 175, win = [7, 17, 28].includes(i); door2(x, y, 84, 148, pop(t, S.t0 + 0.01 + i * 0.012), win ? seg(t, o, o + 0.4) : 0, C.ink3); if (!win && t > f + i * 0.012) cross(x, y, 24, 1); } if (t > o) block("THOUSANDS OF OPEN DOORS", 755, 875, 66, C.red, pop(t, o + 0.2)); EX(150, 330); } });
  OP({ at: "b5", sec: 2, mood: 6, head: ["2022.", "AND AGAIN IN 2025."], sfx: () => [[wt("b5", "2022"), "pop"], [wt("b5", "2025"), "hit"]],
    draw: (t, S) => { const k = P(t, "b5", "September") || P(t, "b5", "2025"); ctx.fillStyle = C.ink2; ctx.fillRect(170, 700, 1170, 12); [[330, "NOV 2022", pop(t, S.t0 + 0.02)], [1150, "SEP 2025", k]].forEach(([x, s, a], i) => { if (a) { panel(x, 520, 440, 270, s, t, a, C.red); big(i ? "AGAIN" : "1ST WAVE", x, 590, 100, C.yellow, a, 390); ctx.beginPath(); ctx.arc(x, 706, 26, 0, 7); pfill(C.red, 0.6); } }); const u = seg(t, S.t0, cu("b5", "2025")); key2(lerp(330, 1150, u), 800, 0.9, 0.05 * Math.sin(t * 6), C.amber, 1); SRC("Company warning (Sep 2025), via SecurityWeek and Security Affairs"); } });

  // ================= 3 STEP BY STEP =================
  OP({ at: "c1", sec: 3, bg: "rose", mood: 3, head: ["THEY'RE INSIDE.", "NOW WHAT?"], sfx: () => [[t0("c1"), "hit"], [wt("c1", "next"), "alert"]],
    draw: (t, S) => { door2(430, 590, 420, 560, 1, seg(t, S.t0, S.t0 + 0.5), C.blue); acct(1060, 590, 620, 460, t, pop(t, S.t0 + 0.06), "$845", { sub: "example" }); key2(720, 760, 0.9, 0.05 * Math.sin(t * 4), C.amber, 1); } });
  OP({ at: "c2", sec: 3, bg: "rose", mood: 6, head: ["STEP 1.", "ANY MONEY HERE?"], sfx: () => [[wt("c2", "balance"), "tick"], [wt("c2", "money"), "chime"]],
    draw: (t, S) => { row5(t, 0); const m = P(t, "c2", "balance"); [["$0", 300], ["$2", 755], ["$845", 1210]].forEach(([s, x], i) => { const hot = i === 2 && m; panel(x, 620, 390, 340, "ACCOUNT", t, pop(t, S.t0 + 0.02 + i * 0.06), hot ? C.red : C.ink3, hot ? "#FBE0D8" : C.card); big(s, x, 690, 130, i === 2 ? C.yellow : "#FFFFFF", 1, 340); }); lens(m ? 1210 : lerp(300, 1210, clamp((t - S.t0) / Math.max(0.5, cu("c2", "balance") - S.t0))), 640, 150, 0.7, 1); EX(300, 830); } });
  OP({ at: "c3", sec: 3, bg: "rose", mood: 7, head: ["STEP 2.", "ADD A WAY OUT."], sfx: () => [[wt("c3", "add"), "pop"], [wt("c3", "belongs"), "stamp"]],
    draw: (t, S) => { row5(t, 1); const a = P(t, "c3", "add"), b = P(t, "c3", "belongs"); panel(755, 650, 1000, 440, "WHERE SHOULD WE PAY YOU?", t, pop(t, S.t0 + 0.02)); pcard(755, 580, 860, 110, 0, "#FFFFFF", 10, 1); lab("Your bank ••12", 370, 596, 42, C.ink2, 1, "left"); pcard(755, 730, 860, 110, 0, a ? "#FBE0D8" : C.creamDk, 10, 1); lab(a ? "New: bank ••88" : "+ add", 370, 746, 42, a ? C.red : C.ink3, 1, "left"); if (b) block("THE THIEF'S", 1010, 730, 60, C.red, b); EX(755, 890); } });
  OP({ at: "c4", sec: 3, bg: "rose", mood: 7, head: ["STEP 3.", "THE $5 TEST."], sfx: () => [[wt("c4", "five"), "chime"], [wt("c4", "works"), "pop"], [wt("c4", "instructions"), "snap"]],
    draw: (t, S) => { row5(t, 2); const w = P(t, "c4", "works"), n = P(t, "c4", "Prosecutors"); jit(t, 71, 2, () => { pcard(400, 620, 520, 330, -0.02, C.green, 18, pop(t, S.t0 + 0.02)); big("+ $5", 400, 680, 210, "#FFFFFF", 1, 460); }); if (w) check(600, 770, 1.8, C.green, w); if (n) { doc(1060, 640, 520, 460, 0.02, "INSTRUCTIONS", n); ["1. Add a payment method", "2. Deposit $5", "3. Take the rest"].forEach((q, i) => { const k = pop(t, cu("c4", "instructions") + i * 0.18); pcard(1060, 600 + i * 92, 470, 76, 0, "#FFFFFF", 8, k); lab(q, 850, 612 + i * 92, 32, C.ink, k, "left"); }); SRC("US prosecutors, via BleepingComputer · instructions paraphrased"); } else arrow(720, 620, 900, 620, t, 1, true, C.green, 10); } });
  OP({ at: "c5", sec: 3, bg: "rose", mood: 7, head: ["STEP 4.", "TAKE EVERYTHING."], sfx: () => [[wt("c5", "everything"), "drain"]],
    draw: (t, S) => { row5(t, 3); const g = seg(t, cu("c5", "take"), cu("c5", "left") + 0.3); acct(450, 640, 620, 430, t, pop(t, S.t0 + 0.02), "$" + Math.round(845 * (1 - g)), { hot: g > 0.1, sub: "example" }); panel(1130, 640, 500, 430, "BANK ••88", t, pop(t, S.t0 + 0.07), C.red); big("$" + Math.round(845 * g), 1130, 710, 150, C.yellow, 1, 420); for (let i = 0; i < 5; i++) { const k = (t * 1.1 + i / 5) % 1; coin(lerp(770, 890, k), 600 + (i % 3) * 50, 30, clamp(Math.sin(k * Math.PI) * 4)); } } });
  OP({ at: "c6", sec: 3, bg: "rose", mood: 7, head: ["STEP 5.", "LOCK THE OWNER OUT."], sfx: () => [[wt("c6", "two-step"), "pop"], [wt("c6", "own"), "alert"], [wt("c6", "locked"), "lock"]],
    draw: (t, S) => { row5(t, 4); const p = P(t, "c6", "own"), l = P(t, "c6", "locked"); panel(400, 640, 520, 400, "TWO-STEP LOGIN", t, pop(t, S.t0 + 0.02), C.green); const o = P(t, "c6", "turned"); rr(290, 580, 220, 110, 55); pfill(o ? C.green : C.ink3, 0.6); ctx.beginPath(); ctx.arc(o ? 455 : 345, 635, 44, 0, 7); ctx.fillStyle = "#FFFFFF"; ctx.fill(); lab(o ? "on" : "off", 400, 760, 44, C.ink); phone(860, 650, 220, 390, 0.02 * Math.sin(t * 6), pop(t, S.t0 + 0.07), (w, h) => { txt("CODE", 0, -40, F.title(44), C.ink, "center"); txt("551 902", 0, 30, F.title(56), C.red, "center"); }); if (p) block("THIEF'S PHONE", 860, 870, 54, C.red, p); if (l) { idc(1210, 620, 300, 0.03, l, "OWNER", C.note, 5); cross(1210, 620, 90, l); lab("locked out", 1210, 770, 38, C.ink, l); } else arrow(670, 640, 740, 640, t, 1, true, C.red, 9); SRC("Player reports, via Malwarebytes and Yahoo Finance (Nov 2022)"); } });
  OP({ at: "c7", sec: 3, bg: "rose", mood: 4, head: ["WHAT YOU SEE:", "ONE SMALL EMAIL."], sfx: () => [[wt("c7", "email"), "chime"], [wt("c7", "late"), "alert"]],
    draw: (t, S) => { const e = P(t, "c7", "email"), l = P(t, "c7", "late"); panel(560, 600, 860, 520, "YOUR INBOX", t, pop(t, S.t0 + 0.02), C.blue); [["Weekend sale", 0], ["Deposit received: $5", 1], ["Holiday photos", 0], ["Your receipt", 0]].forEach(([s, h], i) => { const y = 440 + i * 105, hot = h && e; jit(t, 81 + i, hot ? 3 : 0.7, () => pcard(560, y, 760, 88, 0, hot ? "#FBE0D8" : "#FFFFFF", 8, pop(t, S.t0 + 0.04 + i * 0.04))); lab(s, 210, y + 13, 38, hot ? C.red : C.ink2, 1, "left"); }); clock(1200, 540, 150, t, pop(t, S.t0 + 0.08), l ? C.red : C.ink, 6); if (l) block("TOO LATE?", 1200, 780, 80, C.red, l); EX(560, 885); } });

  // ================= 4 THE BUSINESS =================
  OP({ at: "d1", sec: 4, mood: 6, head: ["60,000 ACCOUNTS?", "SELL THEM."], sfx: () => [[wt("d1", "sell"), "chime"]],
    draw: (t, S) => { const s = P(t, "d1", "sell"); for (let i = 0; i < 28; i++) { const x = 180 + (i % 7) * 192, y = 400 + Math.floor(i / 7) * 115; idc(x, y, 160, 0.01 * Math.sin(t * 3 + i), pop(t, S.t0 + 0.01 + i * 0.015), "", C.card, i + 1); if (s) block("SOLD", x + 20, y + 14, 32, C.red, pop(t, cu("d1", "sell") + i * 0.025), -0.1); } SRC("US Department of Justice, via CyberScoop (Jun 2026)"); } });
  OP({ at: "d5", sec: 4, mood: 5, head: ["NO MONEY INSIDE?", "STILL WORTH SOMETHING."], sfx: () => [[wt("d5", "name"), "tick"], [wt("d5", "address"), "tick"], [wt("d5", "phone"), "tick"], [wt("d5", "card"), "tick"]],
    draw: (t, S) => { acct(380, 600, 540, 400, t, pop(t, S.t0 + 0.02), "$0", { sub: "example" }); [["Name", "name,"], ["Address", "address,"], ["Phone number", "phone"], ["Part of the card number", "card"]].forEach(([s, w], i) => { const k = P(t, "d5", w), y = 420 + i * 120; jit(t, 91 + i, 1.2, () => pcard(1050, y, 640, 102, 0, k ? "#FBE0D8" : C.card, 12, pop(t, S.t0 + 0.05 + i * 0.05))); lab(k ? s : "• • •", 770, y + 14, 40, k ? C.ink : C.ink3, 1, "left"); }); SRC("Company notice to players, via SecurityWeek and Security Affairs"); } });
  OP({ at: "d2", sec: 4, mood: 6, head: ["A SHOP FOR", "STOLEN LOGINS."], sfx: () => [[wt("d2", "shops"), "pop"], [wt("d2", "stolen"), "alert"], [wt("d2", "dog"), "chime"]],
    draw: (t, S) => { const l = P(t, "d2", "stolen"), d = P(t, "d2", "dog"); panel(755, 600, 1200, 520, l ? "LOGIN SHOP" : "SHOP", t, pop(t, S.t0 + 0.02), l ? C.red : C.blue); for (let i = 0; i < 8; i++) { const x = 260 + (i % 4) * 330, y = 500 + Math.floor(i / 4) * 220; pcard(x, y, 290, 190, 0, "#FFFFFF", 10, pop(t, S.t0 + 0.04 + i * 0.03)); if (l) { idc(x, y - 20, 180, 0, pop(t, cu("d2", "stolen") + i * 0.04), "", "#FBE0D8", i + 2); lab("$" + [4, 9, 2, 15, 7, 3, 12, 5][i], x, y + 76, 38, C.red, l); } else { rr(x - 70, y - 10, 140, 42, 18); pfill([C.blue, C.green, C.amber, C.rose][i % 4], 0.4); rr(x - 70, y - 46, 60, 50, 12); pfill([C.blue, C.green, C.amber, C.rose][i % 4], 0.3); } } if (d) block("NAMED AFTER A CARTOON DOG", 755, 860, 56, C.ink, d); SRC("CyberScoop (Jun 2026) · prices are examples"); } });
  OP({ at: "d3", sec: 4, mood: 7, head: ["THREE PEOPLE.", "THREE SENTENCES."], sfx: () => [[wt("d3", "prison"), "stamp"], [wt("d3", "everyone"), "snap"], [wt("d3", "fraud"), "hit"]],
    draw: (t, S) => { const p = P(t, "d3", "prison"), q = P(t, "d3", "message"); [["18", "JAN 2024"], ["30", "APR 2026"], ["18", "JUN 2026"]].forEach(([n, d], i) => { const x = 300 + i * 455, a = pop(t, S.t0 + 0.02 + i * 0.07); panel(x, 500, 400, 330, d, t, a, p ? C.red : C.ink); for (let j = 0; j < 5; j++) { rr(x - 150 + j * 70, 415, 14, 230, 5); pfill(C.creamDk, 0.3); } big(n, x, 560, 150, C.yellow, a); lab("months", x, 620, 34, C.ink, a); }); if (q) jit(t, 101, 1.5, () => { pcard(755, 790, 1150, 150, -0.006, C.note, 16, q); lab("“everyone knows their committing fraud”", 755, 805, 46, C.red, q); lab("message, as written", 755, 848, 26, C.ink2, q); }); SRC("CyberScoop and Help Net Security (25 Jun 2026)"); } });
  OP({ at: "d4", sec: 4, mood: 9, head: ["THE COMPANY", "PAID PLAYERS BACK."], sfx: () => [[wt("d4", "back"), "chime"]],
    draw: (t, S) => { const b = seg(t, S.t0 + 0.2, cu("d4", "back") + 0.2); building(330, 590, 3.4, C.blue, 1); acct(1060, 590, 620, 440, t, pop(t, S.t0 + 0.03), "$" + Math.round(845 * b), { sub: "example" }); for (let i = 0; i < 5; i++) { const k = (t * 0.8 + i / 5) % 1; coin(lerp(530, 740, k), 590 - 70 * Math.sin(k * 3.1), 34, clamp(Math.sin(k * Math.PI) * 4)); } if (P(t, "d4", "back")) block("PAID BACK", 1060, 850, 70, C.green, P(t, "d4", "back")); SRC("Company statement, via Bitdefender and ESPN"); } });

  // ================= 5 WHAT THE SITE SEES =================
  OP({ at: "e1", sec: 5, mood: 8, head: ["WHAT CAN", "THE SITE SEE?"], sfx: () => [[wt("e1", "row"), "snap"]],
    draw: (t, S) => { const r = inOut(seg(t, cu("e1", "steps"), cu("e1", "row") + 0.2)); for (let i = 0; i < 5; i++) { const x = lerp(300 + rnd(i + 3) * 900, 215 + i * 270, r), y = lerp(420 + rnd(i + 9) * 380, 600, r); jit(t, 111 + i, 1.4, () => pcard(x, y, 230, 230, lerp((rnd(i) - 0.5) * 0.7, 0, r), C.card, 16, pop(t, S.t0 + 0.01 + i * 0.05))); big("?", x, y + 50, 140, C.yellow, 1); } ctx.fillStyle = C.red; ctx.fillRect(110, 750, 1290 * r, 10); } });
  OP({ at: "e2", sec: 5, mood: 9, head: ["FIVE CHANGES.", "ONE EVENING."], sfx: () => ["phone.", "city", "method", "tiny", "full"].map((w) => [wt("e2", w), "tick"]),
    draw: (t, S) => { [["NEW PHONE", "phone."], ["NEW CITY", "city."], ["NEW PAYOUT", "method."], ["TINY DEPOSIT", "tiny"], ["FULL PAYOUT", "full"]].forEach(([s, w], i) => { const x = 215 + i * 270, k = P(t, "e2", w); panel(x, 590, 250, 400, k ? s : "?", t, pop(t, S.t0 + 0.01 + i * 0.03), k ? [C.blue, C.teal, C.amber, C.lilac, C.red][i] : C.ink3); if (!k) return; if (i === 0) phone(x, 610, 120, 220, 0, k, () => {}); if (i === 1) { [0, 1, 2, 3].forEach((j) => { rr(x - 90 + j * 46, 680 - [90, 150, 110, 170][j], 40, [90, 150, 110, 170][j], 3); pfill([C.blue, C.ink2, C.teal, C.ink3][j], 0.4); }); } if (i === 2) block("••88", x, 610, 70, C.red, k); if (i === 3) big("$5", x, 650, 120, C.yellow, k); if (i === 4) { coin(x, 600, 72, k); arrow(x, 690, x, 760, t, k, true, C.red, 9); } }); const n = ["phone.", "city.", "method.", "tiny", "full"].filter((w) => on(t, "e2", w)).length; ctx.fillStyle = C.creamDk; ctx.fillRect(110, 836, 1290, 22); ctx.fillStyle = n > 3 ? C.red : C.amber; ctx.fillRect(110, 836, 258 * n, 22); EX(755, 890); } });
  OP({ at: "e3", sec: 5, mood: 8, head: ["ONE IS NORMAL.", "FIVE IS NOT."], sfx: () => [[wt("e3", "normal"), "pop"], [wt("e3", "five"), "hit"], [wt("e3", "person"), "alert"]],
    draw: (t, S) => { const f = P(t, "e3", "five"); panel(410, 590, 580, 440, "ONE CHANGE", t, pop(t, S.t0 + 0.02), C.green); phone(410, 620, 150, 270, 0.02 * Math.sin(t * 3), 1, () => {}); check(560, 710, 1.7, C.green, P(t, "e3", "normal.")); panel(1100, 590, 580, 440, f ? "FIVE, IN ONE EVENING" : "?", t, pop(t, S.t0 + 0.08), f ? C.red : C.ink3); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 1.257, k = f ? pop(t, cu("e3", "five") + i * 0.07) : 0; if (k) { ctx.beginPath(); ctx.arc(1100 + Math.cos(a) * 125, 620 + Math.sin(a) * 110, 48, 0, 7); pfill([C.blue, C.teal, C.amber, C.lilac, C.red][i], 0.6); } } if (on(t, "e3", "probably")) block("SAME PERSON? PROBABLY NOT", 755, 865, 58, C.red, P(t, "e3", "probably")); } });
  OP({ at: "e4", sec: 5, mood: 10, head: ["FIX 1.", "NEW PAYOUT? WAIT."], sfx: () => [[wt("e4", "wait"), "lock"], [wt("e4", "owner"), "chime"]],
    draw: (t, S) => { const w = P(t, "e4", "wait"), o = P(t, "e4", "owner"); panel(400, 590, 560, 430, "NEW: BANK ••88", t, pop(t, S.t0 + 0.02), w ? C.amber : C.red); clock(400, 610, 120, t, 1, w ? C.amber : C.ink3, w ? 2 : 6); if (w) block("ON HOLD", 400, 780, 62, C.amber, w); arrow(700, 590, 830, 590, t, 1, true, C.green, 10); phone(1070, 600, 330, 540, o ? 0.02 * Math.sin(t * 14) : 0, pop(t, S.t0 + 0.08), (pw, ph) => { txt(o ? "Was this you?" : "…", 0, -120, F.ui(700, 38), C.ink, "center"); txt("New bank ••88", 0, -60, F.ui(600, 30), C.ink2, "center"); rr(-130, 0, 260, 82, 16); pfill(o ? C.green : C.ink3, 0.4); txt("YES", 0, 58, F.title(48), "#FFFFFF", "center"); rr(-130, 104, 260, 82, 16); pfill(o ? C.red : C.ink3, 0.4); txt("NO", 0, 162, F.title(48), "#FFFFFF", "center"); }); if (o) lab("the owner's old phone", 1070, 905, 30, C.ink2, o); EX(400, 850); } });
  OP({ at: "e5", sec: 5, mood: 10, head: ["FIX 2.", "REFUSE LEAKED PASSWORDS."], sfx: () => [[wt("e5", "Refuse"), "stamp"], [wt("e5", "lists"), "snap"]],
    draw: (t, S) => { const r = P(t, "e5", "Refuse"), l = P(t, "e5", "institute"); panel(420, 590, 600, 420, "CHOOSE A PASSWORD", t, pop(t, S.t0 + 0.02)); pcard(420, 540, 500, 92, 0, "#FFFFFF", 8, 1); lab("sunny123", 420, 557, 48, C.ink); pcard(420, 690, 500, 110, 0, r ? "#FBE0D8" : C.creamDk, 10, 1); lab(r ? "Already leaked. Try again." : "Checking…", 420, 704, 36, r ? C.red : C.ink2); doc(1090, 590, 520, 480, 0.02, "LEAKED PASSWORDS", pop(t, S.t0 + 0.08)); for (let i = 0; i < 5; i++) { const hot = i === 2 && r; pcard(1090, 480 + i * 76, 440, 62, 0, hot ? "#FBE0D8" : "#FFFFFF", 6, 1); lab(["football1", "qwerty99", "sunny123", "letmein", "dragon7"][i], 1090, 491 + i * 76, 32, hot ? C.red : C.ink2); } if (l) SRC("NIST SP 800-63B, digital identity guidelines (Aug 2025)", l); else EX(420, 850); } });
  OP({ at: "e6", sec: 5, mood: 9, head: ["FIX 3.", "WATCH THE FRONT DOOR."], sfx: () => [[wt("e6", "Watch"), "pop"], [wt("e6", "Thousands"), "alert"]],
    draw: (t, S) => { const n = cu("e6", "Thousands"), k = seg(t, n, n + 0.8); panel(755, 590, 1240, 470, "FAILED LOGINS PER HOUR", t, pop(t, S.t0 + 0.02), k > 0.2 ? C.red : C.ink); for (let i = 0; i < 14; i++) { const h0 = 18 + 14 * rnd(i + Math.floor(t * 2)), h = i > 9 ? lerp(h0, 150 + (i - 9) * 42, k) : h0; rr(190 + i * 82, 795 - h, 58, h, 5); pfill(i > 9 && k > 0 ? C.red : C.blue, 0.3, 0.06); } if (k > 0.4) block("NOT FORGETFUL PLAYERS", 560, 520, 62, C.red, pop(t, n + 0.4)); EX(755, 880); } });
  OP({ at: "e7", sec: 5, mood: 8, head: ["QUIET EVERY DAY.", "AWAKE ON CHANGE."], sfx: () => [[wt("e7", "wake"), "alert"]],
    draw: (t, S) => { const w = P(t, "e7", "wake"); ctx.fillStyle = C.creamDk; ctx.fillRect(130, 640, 1240, 14); for (let i = 0; i < 7; i++) { const x = 190 + i * 188, hot = i === 5 && w; ctx.beginPath(); ctx.arc(x, 647, hot ? 58 + 4 * Math.sin(t * 9) : 40, 0, 7); pfill(hot ? C.red : C.green, 0.6); if (hot) lab("!", x, 668, 64, "#FFFFFF"); else check(x, 647, 0.7, "#FFFFFF", pop(t, S.t0 + 0.02 + i * 0.05)); lab(["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"][i], x, 750, 36, C.ink2); } if (w) block("SOMETHING CHANGED", 1130, 480, 62, C.red, w); else lab("no extra checks", 600, 500, 44, C.green); } });

  // ================= 6 BEING FAIR =================
  OP({ at: "f1", sec: 6, mood: 5, head: ["REAL PLAYERS", "GO ON HOLIDAY."], sfx: () => [[wt("f1", "holiday"), "pop"], [wt("f1", "phone"), "pop"], [wt("f1", "play"), "chime"]],
    draw: (t, S) => { const h = P(t, "f1", "holiday"), p = P(t, "f1", "phone"); idc(380, 590, 480, -0.02 + 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "REAL", "#DDEBDD", 4); if (h) { rr(780, 480, 240, 230, 18); pfill(C.teal, 0.9); rr(850, 440, 100, 44, 10); ctx.lineWidth = 12; ctx.strokeStyle = C.ink2; ctx.stroke(); rr(815, 480, 16, 230, 2); pfill(C.ink2, 0); rr(970, 480, 16, 230, 2); pfill(C.ink2, 0); lab("holiday", 900, 780, 36, C.ink, h); } if (p) { phone(1230, 590, 200, 340, 0.03 * Math.sin(t * 4), p, () => { txt("NEW", 0, 16, F.title(54), C.green, "center"); }); lab("new phone", 1230, 810, 36, C.ink, p); } } });
  OP({ at: "f2", sec: 6, mood: 9, head: ["LET THEM IN.", "GUARD THE EXIT."], sfx: () => [[wt("f2", "in"), "pop"], [wt("f2", "exit"), "lock"], [wt("f2", "ask"), "chime"]],
    draw: (t, S) => { const g = P(t, "f2", "guard"), a = P(t, "f2", "ask"); door2(270, 590, 260, 440, pop(t, S.t0 + 0.02), seg(t, S.t0 + 0.2, S.t0 + 0.6), C.blue); lab("way in", 270, 870, 38); panel(750, 590, 480, 400, "PLAY", t, pop(t, S.t0 + 0.05), C.green); idc(750, 620, 290, 0.02 * Math.sin(t * 3), 1, "", C.card, 4); door2(1240, 590, 260, 440, pop(t, S.t0 + 0.08), 0, C.red); lab("way out", 1240, 870, 38); if (g) lock(1240, 610, 2.2, C.green, g); if (a) block("ASK HERE", 1240, 400, 62, C.green, a); arrow(420, 590, 490, 590, t, 1, true, C.green, 9); arrow(1010, 590, 1085, 590, t, 1, true, g ? C.ink3 : C.green, 9); } });
  OP({ at: "f3", sec: 6, mood: 10, head: ["SMALL DELAY.", "OR END OF PLAN."], sfx: () => [[wt("f3", "delay"), "tick"], [wt("f3", "end"), "stamp"]],
    draw: (t, S) => { const e = P(t, "f3", "end"); panel(410, 590, 580, 430, "REAL PLAYER", t, pop(t, S.t0 + 0.02), C.green); clock(410, 600, 105, t, 1, C.green, 4); lab("a short wait", 410, 770, 42); panel(1100, 590, 580, 430, "THIEF", t, pop(t, S.t0 + 0.07), C.red); key2(1110, 600, 1.5, 0.05 * Math.sin(t * 3), e ? "#A9A298" : C.amber, 1); if (e) { cross(1100, 600, 100, e); lab("plan over", 1100, 770, 42, C.red, e); } } });

  // ================= 7 YOUR SIDE =================
  OP({ at: "g1", sec: 7, mood: 8, head: ["YOUR SIDE:", "TEN MINUTES."], sfx: () => [[wt("g1", "ten"), "hit"]],
    draw: (t, S) => { ["DIFFERENT PASSWORDS", "TWO-STEP LOGIN", "DON'T WAIT"].forEach((s, i) => { const y = 430 + i * 160; jit(t, 141 + i, 1.4, () => pcard(620, y, 900, 136, (i - 1) * 0.006, C.card, 16, pop(t, S.t0 + 0.02 + i * 0.1))); stepBadge(i + 1, 250, y, true, pop(t, S.t0 + 0.05 + i * 0.1), 44); big(s, 670, y + 32, 84, i % 2 ? "#FFFFFF" : C.yellow, pop(t, S.t0 + 0.04 + i * 0.1), 680); }); clock(1260, 590, 135, t, pop(t, S.t0 + 0.1), C.green, 5); } });
  OP({ at: "g2", sec: 7, mood: 9, head: ["1. A DIFFERENT KEY", "FOR EVERY DOOR."], sfx: () => [[wt("g2", "every"), "pop"], [wt("g2", "manager"), "chime"]],
    draw: (t, S) => { const m = P(t, "g2", "manager"); for (let i = 0; i < 4; i++) { const x = 250 + i * 336, c = [C.blue, C.red, C.green, C.amber][i]; door2(x, 500, 170, 290, pop(t, S.t0 + 0.01 + i * 0.05), 0, c); key2(x + 10, 710 + 6 * Math.sin(t * 3 + i), 0.85, 0, c, pop(t, S.t0 + 0.06 + i * 0.05)); } if (m) block("PASSWORD MANAGER HOLDS THEM ALL", 755, 850, 60, C.green, m); } });
  OP({ at: "g3", sec: 7, mood: 10, head: ["2. TWO-STEP LOGIN.", "YOURS FIRST."], sfx: () => [[wt("g3", "two-step"), "chime"], [wt("g3", "significantly"), "hit"]],
    draw: (t, S) => { const s = P(t, "g3", "significantly"); panel(430, 580, 600, 420, "TWO-STEP LOGIN", t, pop(t, S.t0 + 0.02), C.green); const o = P(t, "g3", "Turn") || 0; rr(300, 520, 260, 130, 65); pfill(o ? C.green : C.ink3, 0.6); ctx.beginPath(); ctx.arc(o ? 495 : 365, 585, 52, 0, 7); ctx.fillStyle = "#FFFFFF"; ctx.fill(); lab("on your phone", 430, 730, 42); phone(1060, 580, 280, 460, 0.02 * Math.sin(t * 5), pop(t, S.t0 + 0.07), () => { txt("YOUR CODE", 0, -50, F.title(42), C.ink, "center"); txt("204 881", 0, 40, F.title(72), C.green, "center"); }); if (s) block("SIGNIFICANTLY LESS LIKELY TO GET HACKED", 755, 860, 54, C.green, s); SRC("CISA, “More than a Password”", s ? 1 : 0); } });
  OP({ at: "g5", sec: 7, mood: 8, head: ["HAS YOURS", "ALREADY LEAKED?"], sfx: () => [[wt("g5", "leaked"), "pop"], [wt("g5", "list"), "alert"], [wt("g5", "today"), "stamp"]],
    draw: (t, S) => { const l = P(t, "g5", "list,"), d = P(t, "g5", "today"); panel(560, 580, 860, 440, "LEAK CHECK", t, pop(t, S.t0 + 0.02)); pcard(560, 520, 720, 100, 0, "#FFFFFF", 10, 1); lab("you@example.com", 240, 536, 44, C.ink2, 1, "left"); pcard(560, 690, 720, 130, 0, l ? "#FBE0D8" : C.creamDk, 10, 1); lab(l ? "Found in 2 leaks" : "Searching" + ".".repeat(1 + Math.floor(t * 3) % 3), 560, 707, 48, l ? C.red : C.ink2); lens(1180 + (l ? 0 : 50 * Math.sin(t * 3)), 540, 130, 0.7, pop(t, S.t0 + 0.06)); if (d) block("CHANGE IT TODAY", 1130, 830, 72, C.red, d); EX(560, 840); } });
  OP({ at: "g4", sec: 7, mood: 9, head: ["3. SOMETHING ODD?", "DON'T WAIT."], sfx: () => [[wt("g4", "small"), "pop"], [wt("g4", "payment"), "pop"], [wt("g4", "Change"), "lock"], [wt("g4", "contact"), "chime"]],
    draw: (t, S) => { const a = P(t, "g4", "small"), b = P(t, "g4", "payment"), c = P(t, "g4", "Change"), d = P(t, "g4", "contact"); [["+ $5 deposit", a, 470], ["New: bank ••88", b, 640]].forEach(([s, k, y], i) => { jit(t, 161 + i, k ? 2.4 : 0.8, () => pcard(400, y, 560, 130, 0, k ? "#FBE0D8" : C.card, 14, pop(t, S.t0 + 0.02 + i * 0.06))); lab(k ? s : "• • •", 400, y + 16, 46, k ? C.red : C.ink3); }); arrow(700, 560, 810, 560, t, 1, true, C.green, 10); [["CHANGE PASSWORD", c, 470], ["CONTACT THE SITE", d, 640]].forEach(([s, k, y], i) => { if (k) block(s, 1110, y, 68, C.green, k, 0); else pcard(1110, y, 540, 120, 0, C.card, 14, pop(t, S.t0 + 0.08 + i * 0.05)); }); clock(755, 800, 70, t, 1, C.red, 9); EX(400, 760); } });

  // ================= 8 VERDICT =================
  OP({ at: "h1", sec: 8, bg: "rose", mood: 12, head: ["THE LOCK WAS FINE.", "THE KEY WASN'T."], sfx: () => [[wt("h1", "lock"), "lock"], [wt("h1", "key"), "hit"], [wt("h1", "around"), "chime"]],
    draw: (t, S) => { const l = P(t, "h1", "lock"), k = P(t, "h1", "key"); door(400, 590, 420, 540, t, pop(t, S.t0 + 0.01)); lock(400, 640, 2.8, C.green, 1); if (l) check(560, 780, 1.8, C.green, l); key2(1050, 580, k ? 2.8 : 1.6, -0.25 + 0.05 * Math.sin(t * 3), C.amber, pop(t, S.t0 + 0.07)); if (k) block("LEAKED SOMEWHERE ELSE", 1040, 800, 66, C.red, k, -0.02); } });

  // ================= 9 NEXT =================
  OP({ at: "z1", sec: 9, mood: 13, head: ["EPISODE 7:", "THE POKER TABLE."], sfx: () => [[wt("z1", "six"), "pop"], [wt("z1", "Three"), "alert"]],
    draw: (t, S) => { const th = P(t, "z1", "Three"), s6 = P(t, "z1", "six"); ctx.save(); ctx.beginPath(); ctx.ellipse(755, 600, 470, 205, 0, 0, 7); pfill("#2F6B4A", 1.2); ctx.beginPath(); ctx.ellipse(755, 600, 430, 172, 0, 0, 7); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.stroke(); ctx.restore(); const P6 = [[380, 440], [755, 385], [1130, 440], [1130, 765], [755, 815], [380, 765]]; if (th) { string(380, 440, 1130, 440, th, C.red, 8); string(1130, 440, 755, 815, th, C.red, 8); string(755, 815, 380, 440, th, C.red, 8); } P6.forEach(([x, y], i) => { const team = [0, 2, 4].includes(i) && th; pcard(x, y, 190, 84, 0, team ? C.red : C.card, 14, pop(t, S.t0 + 0.02 + i * 0.05)); lab("SEAT " + (i + 1), x, y + 13, 36, team ? "#FFFFFF" : C.ink); }); [0, 1, 2, 3, 4].forEach((i) => { pcard(595 + i * 80, 600, 66, 94, 0, "#FFFFFF", 7, pop(t, S.t0 + 0.1 + i * 0.05)); lab(["A", "K", "7", "7", "2"][i], 595 + i * 80, 616, 46, i % 2 ? C.red : C.ink); }); } });
  OP({ at: "z2", sec: 9, mood: 13, head: ["HOW MANY SITES", "SHARE YOUR PASSWORD?"], sfx: () => [[wt("z2", "number"), "pop"], [wt("z2", "Not"), "stamp"], [wt("z2", "subscribe"), "chime"]],
    draw: (t, S) => { ["1", "3", "10+"].forEach((s, i) => { panel(300 + i * 455, 530 + 10 * Math.sin(t * 3 + i), 380, 280, "SITES", t, pop(t, S.t0 + 0.02 + i * 0.09), [C.green, C.amber, C.red][i]); big(s, 300 + i * 455, 625 + 10 * Math.sin(t * 3 + i), 160, C.yellow, 1, 340); }); const k = P(t, "z2", "number"), n = P(t, "z2", "Not"), u = P(t, "z2", "subscribe"); if (k) block(n ? "THE NUMBER, NOT THE PASSWORD" : "NUMBER IN THE COMMENTS", 520, 800, 50, C.red, k); if (u) block("SUBSCRIBE", 1200, 800, 70, C.green, u, 0.02); lab("18+ · educational, not gambling advice", 755, 900, 26, C.ink2); } });
  OP({ at: "z3", sec: 9, bg: "terra", mood: 14, head: ["+ 5 DOLLARS.", "CHECK YOUR ACCOUNT."], sfx: () => [[wt("z3", "Five"), "chime"], [wt("z3", "account") + 0.35, "chord"]],
    draw: (t, S) => { jit(t, 171, 2, () => { pcard(755, 540, 640, 330, -0.02 + 0.01 * Math.sin(t * 3), C.green, 20, pop(t, S.t0 + 0.01)); big("+ $5", 755, 610, 240, "#FFFFFF", 1, 560); }); jit(t, 172, 1.5, () => { pcard(755, 815, 900, 120, -0.008, C.card, 18, pop(t, S.t0 + 0.3)); big("NEXT: THE POKER TABLE", 755, 842, 76, C.yellow, pop(t, S.t0 + 0.3), 840); }); lab("18+ · educational, not gambling advice · balances, passwords and names on screen are examples", 755, 910, 24, "#FFF1E6"); } });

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

  const SURPRISE = [wt("i2", "gone"), wt("i3", "60,000"), wt("a3", "41"), wt("b3", "95"), wt("c6", "own"), wt("e2", "full"), wt("h1", "key")];
  const QUESTION = [["i4", wt("i4", "how") - 0.3, wt("i4", "in?") + 0.4], ["a2", wt("a2", "But"), t1("a2")], ["c1", t0("c1"), t1("c1")], ["d1", t0("d1"), wt("d1", "accounts") + 0.4], ["e1", t0("e1"), wt("e1", "see") + 0.4], ["h1", t0("h1"), wt("h1", "in?") + 0.4], ["z2", t0("z2"), wt("z2", "password") + 0.4]].map((x) => [x[1] - 0.1, x[2] + 0.2]);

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
    const vt = t - t0("h1"), nod = vt > 0 && vt < 1.3 ? 3.2 * Math.sin(vt * Math.PI * 3) * (1 - vt / 1.3) : 0, lean = seg(t, t0("c1") - 0.2, t0("c1") + 0.3) * (1 - seg(t, t1("c1"), t1("c1") + 0.5));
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
