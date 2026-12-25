// Paper Cut, landscape (1920x1080) long-form explainer. Pure Canvas 2D, same look as the paper-cut reels:
// cream torn paper, Anton titles (white + yellow, black outline), two-word paper-strip captions with one red keyword,
// red seals, step badges, paper cards with drop shadows and grain, 12 fps boil, and the creator's Lottie host (bottom right).
// Contract: window.render(t), window.DUR, window.READY, window.EV, window.SCENES (k = music mood), window.CHAPTERS.
// Layout: badge + section strip y 30-90 · headline y 110-250 (x 110, left aligned) · stage x 90-1420, y 290-890
// · SOURCE strip y ~915 · captions y ~990 (centred on x 755) · host right column (x 1440-1900), feet at the bottom.
// This video: iGaming Fraud Files, episode 8: poker bots. Values on screen marked "example" are illustrative.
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
  const SECTIONS = ["INTRO", "THE MACHINE", "THE FARM", "HIDING", "HOW IT'S CAUGHT", "THE STRANGE PART", "PAYING IT BACK", "YOUR SIDE", "THE ANSWER", "NEXT"];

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
  // a poker robot is drawn as a small server box with a screen (an object, never a figure)
  function mach(cx, cy, s, t, a = 1, o = {}) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.scale(s, s); rr(-110, -95, 220, 190, 16); pfill(o.dead ? "#8B857C" : "#4A5560", 1); rr(-92, -76, 184, 104, 8); pfill(C.ink, 0.2, 0.05); if (o.dead) { ctx.font = F.title(50); ctx.fillStyle = C.red; ctx.textAlign = "center"; ctx.fillText("OFF", 0, -6); } else { ctx.strokeStyle = o.col || C.green; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= 22; i++) { const x = -80 + i * 7.3, y = -24 + Math.sin(i * 0.9 + t * 7) * 16; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); } for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-76 + i * 26, 60, 7, 0, 7); ctx.fillStyle = o.dead ? "#5F5A53" : (Math.floor(t * 6) + i) % 3 ? C.green : C.yellow; ctx.fill(); } rr(62, 52, 34, 16, 5); ctx.fillStyle = "#2B3238"; ctx.fill(); ctx.restore(); if (o.label) lab(o.label, cx, cy + 135 * s, 32 * Math.max(0.8, s), C.ink, a); }
  function pc(cx, cy, w, v, red, a = 1, rot = 0) { if (a <= 0) return; ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); pcard(0, 0, w, w * 1.42, 0, v ? "#FFFFFF" : "#3C5FA8", w * 0.1, a); if (v) { ctx.font = F.title(w * 0.78); ctx.textAlign = "center"; ctx.fillStyle = red ? C.red : C.ink; ctx.globalAlpha *= clamp(a); ctx.fillText(v, 0, w * 0.3); } else { ctx.globalAlpha *= clamp(a); ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 3; rr(-w * 0.36, -w * 0.57, w * 0.72, w * 1.14, w * 0.06); ctx.stroke(); } ctx.restore(); }
  function table(cx, cy, rx, ry, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); pfill("#2F6B4A", 1.2); ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.92, ry * 0.86, 0, 0, 7); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.stroke(); ctx.restore(); }
  const SG8 = ["HOURS", "RHYTHM", "CHOICES", "COMPUTER", "JUST ASK"];
  function row8(t, cur, a = 1) { SG8.forEach((s, i) => { const x = 195 + i * 280, on2 = i === cur, d = i < cur; jit(t, 20 + i, on2 ? 2 : 0.7, () => { pcard(x, 336, 262, 74, 0, on2 ? C.yellow : d ? "#DDEBDD" : C.card, 12, a); }); lab(s, x + 14, 349, 31, on2 || d ? C.ink : C.ink3); stepBadge(i + 1, x - 122, 308, on2 || d, a, 22); }); }

  // ================= COLD OPEN =================
  OP({ at: "i1", sec: 0, mood: 2, head: ["NEVER TIRED.", "NEVER SLEEPS."], sfx: () => [[wt("i1", "tired"), "tick"], [wt("i1", "angry"), "tick"], [wt("i1", "sleeps"), "hit"]],
    draw: (t, S) => { table(640, 610, 500, 210, 1); [0, 1, 2, 3, 4].forEach((i) => pc(460 + i * 90, 610 + 5 * Math.sin(t * 4 + i), 74, ["A", "K", "9", "9", "4"][i], i % 2, 1)); pcard(640, 392, 340, 96, 0, C.red, 16, 1); lab("SEAT 4", 640, 408, 46, "#FFFFFF"); pcard(640, 838, 340, 96, 0, C.card, 16, 1); lab("YOU", 640, 854, 46); [["Tired?", "tired."], ["Angry?", "angry."], ["Asleep?", "sleeps."]].forEach(([s, w], i) => { const k = P(t, "i1", w), y = 430 + i * 130; pcard(1280, y, 260, 108, 0, k ? "#FBE0D8" : C.card, 14, 1); lab(s, 1240, y + 14, 40); if (k) cross(1365, y, 26, k); }); } });
  OP({ at: "i2", sec: 0, mood: 7, head: ["IT ISN'T", "A PERSON."], sfx: () => [[wt("i2", "robot"), "stamp"], [wt("i2", "money"), "chime"]],
    draw: (t, S) => { const r = P(t, "i2", "robot"); if (!r) idc(480, 590, 540, 0.02 * Math.sin(t * 3), 1, "SEAT 4", C.card, 5); else { mach(480, 580, 2, t, r, { col: C.red }); block("SEAT 4", 480, 840, 72, C.red, r); } for (let i = 0; i < 6; i++) { const k = (t * 0.5 + i / 6) % 1; coin(lerp(1330, 760, k), 600 + 130 * Math.sin(i * 2.1), 40, clamp(Math.sin(k * Math.PI) * 4)); } pcard(1240, 600, 300, 130, 0, C.note, 16, pop(t, S.t0 + 0.02)); lab("YOUR CHIPS", 1240, 616, 42); } });
  OP({ at: "i3", sec: 0, mood: 7, head: ["ONE SITE, 2023:", "161 ACCOUNTS."], sfx: () => [[wt("i3", "161"), "hit"], [wt("i3", "360"), "hit"], [wt("i3", "4,000"), "pop"]],
    draw: (t, S) => { const n = cu("i3", "161"), m = P(t, "i3", "360"), p = P(t, "i3", "4,000"); jit(t, 31, 2, () => { pcard(410, 580, 540, 420, -0.01, C.ink, 18, 1); big(t < n ? "?" : String(Math.max(1, roll(t, n, 0.7, 161))), 410, 640, 230, C.yellow, 1, 480); lab("accounts acted on", 410, 730, 36, "#FFFFFF"); }); jit(t, 32, 2, () => { pcard(1080, 480, 620, 220, 0.008, m ? C.green : C.card, 18, pop(t, S.t0 + 0.05)); if (m) { big("$" + money(Math.max(1, roll(t, cu("i3", "360"), 0.8, 362893))), 1080, 515, 124, "#FFFFFF", m, 570); lab("paid back", 1080, 562, 32, "#FFFFFF", m); } }); jit(t, 33, 2, () => { pcard(1080, 730, 620, 200, -0.008, p ? C.note : C.card, 18, pop(t, S.t0 + 0.1)); if (p) { big(money(Math.max(1, roll(t, cu("i3", "4,000"), 0.6, 4068))), 1080, 760, 112, C.yellow, p, 560); lab("players", 1080, 806, 32, C.ink, p); } }); SRC("888poker's own figures, via PokerNews and Pokerfuse (Jan 2024) · robots and real-time assistance"); } });
  OP({ at: "i4", sec: 0, mood: 1, head: ["BUILT TO", "LOOK HUMAN."], sfx: () => [[wt("i4", "good"), "pop"], [wt("i4", "runs"), "pop"], [wt("i4", "catch"), "chime"]],
    draw: (t, S) => { [["HOW GOOD?", "good", C.amber], ["WHO RUNS THEM?", "runs", C.lilac], ["HOW CAUGHT?", "catch", C.green]].forEach(([s, w, c], i) => { const x = 300 + i * 455, k = P(t, "i4", w); panel(x, 590, 400, 440, k ? s : "?", t, pop(t, S.t0 + 0.02 + i * 0.06), k ? c : C.ink3); if (i === 0) [0, 1].forEach((j) => pc(x - 48 + j * 96, 620, 88, ["A", "A"][j], j, 1, (j - 0.5) * 0.2)); if (i === 1) mach(x, 620, 1.1, t, 1); if (i === 2) lens(x, 600, 100, 0.7, 1); }); if (on(t, "i4", "human")) { block("HUMAN?", 755, 860, 84, C.red, P(t, "i4", "human")); } } });

  // ================= 1 THE MACHINE =================
  OP({ at: "a1", sec: 1, mood: 3, head: ["CAN A MACHINE BEAT", "GOOD PLAYERS?"], sfx: () => [[wt("a1", "beat"), "pop"]],
    draw: (t, S) => { mach(390, 580, 1.9, t, pop(t, S.t0 + 0.01)); big("VS", 755, 640, 170, C.yellow, pop(t, S.t0 + 0.06)); idc(1120, 580, 480, 0.02 * Math.sin(t * 3), pop(t, S.t0 + 0.04), "PRO", C.note, 5); } });
  OP({ at: "a2", sec: 1, mood: 6, head: ["PLURIBUS, 2019:", "10,000 HANDS."], sfx: () => [[wt("a2", "Yes"), "stamp"], [wt("a2", "10,000"), "grains", 1], [wt("a2", "won"), "chime"]],
    draw: (t, S) => { table(560, 600, 420, 180, pop(t, S.t0 + 0.01)); [[290, 440], [560, 395], [830, 440], [830, 760], [290, 760]].forEach(([x, y], i) => { pcard(x, y, 180, 78, 0, C.card, 12, pop(t, S.t0 + 0.03 + i * 0.04)); lab("PRO", x, y + 13, 38); }); const w = P(t, "a2", "won"); mach(560, 780, 0.75, t, 1, { col: w ? C.yellow : C.green }); const n = cu("a2", "10,000"); jit(t, 41, 2, () => { pcard(1190, 580, 420, 300, 0.01, C.ink, 18, pop(t, S.t0 + 0.05)); big(t < n ? "?" : money(Math.max(1, roll(t, n, 0.9, 10000))), 1190, 610, 124, C.yellow, 1, 380); lab("hands", 1190, 680, 36, "#FFFFFF"); }); if (w) block("THE MACHINE WON", 1150, 810, 66, C.red, w); SRC("Facebook AI and Carnegie Mellon University (Jul 2019), published in Science"); } });
  OP({ at: "a3", sec: 1, mood: 7, head: ["8 DAYS.", "UNDER $150."], sfx: () => [[wt("a3", "eight"), "pop"], [wt("a3", "150"), "hit"]],
    draw: (t, S) => { const e = cu("a3", "eight"), n = P(t, "a3", "150"); for (let i = 0; i < 8; i++) { const k = t > e + i * 0.07; pcard(200 + (i % 4) * 160, 480 + Math.floor(i / 4) * 200, 140, 170, 0, k ? C.yellow : C.card, 10, pop(t, S.t0 + 0.02 + i * 0.03)); big(String(i + 1), 200 + (i % 4) * 160, 520 + Math.floor(i / 4) * 200, 88, k ? "#FFFFFF" : C.creamDk, 1); } lab("days of training", 440, 840, 36); jit(t, 51, 2, () => { pcard(1120, 580, 520, 340, 0.01, n ? C.red : C.ink, 18, pop(t, S.t0 + 0.08)); big(n ? "< $150" : "$ ?", 1120, 630, 170, "#FFFFFF", 1, 460); lab("computer time", 1120, 700, 36, "#FFFFFF"); }); SRC("Facebook AI (Jul 2019): “less than $150” of cloud computing"); } });
  OP({ at: "a4", sec: 1, mood: 4, head: ["RESEARCH.", "NOT CHEATING."], sfx: () => [[wt("a4", "cheated"), "pop"], [wt("a4", "done"), "stamp"]],
    draw: (t, S) => { doc(440, 590, 520, 500, -0.02, "RESEARCH PAPER", pop(t, S.t0 + 0.01)); check(600, 760, 2, C.green, P(t, "a4", "Nobody")); mach(1080, 560, 1.7, t, pop(t, S.t0 + 0.06)); if (on(t, "a4", "proved")) block("IT CAN BE DONE", 1080, 820, 80, C.red, P(t, "a4", "proved")); } });

  // ================= 2 THE FARM =================
  OP({ at: "b1", sec: 2, mood: 6, head: ["THEN IT BECAME", "A BUSINESS."], sfx: () => [[wt("b1", "business"), "chime"]],
    draw: (t, S) => { for (let i = 0; i < 12; i++) mach(210 + (i % 6) * 220, 460 + Math.floor(i / 6) * 260, 0.8, t + i, pop(t, S.t0 + 0.01 + i * 0.05)); if (P(t, "b1", "business")) block("OPEN FOR BUSINESS", 755, 855, 72, C.red, P(t, "b1", "business")); } });
  OP({ at: "b2", sec: 2, mood: 5, head: ["SIBERIA.", "A FEW STUDENTS."], sfx: () => [[wt("b2", "Siberia"), "hit"], [wt("b2", "students"), "pop"], [wt("b2", "math"), "tick"]],
    draw: (t, S) => { panel(420, 580, 620, 460, "SIBERIA", t, pop(t, S.t0 + 0.02), C.blue); for (let i = 0; i < 26; i++) { const k = (t * 0.16 + rnd(i)) % 1; ctx.beginPath(); ctx.arc(140 + rnd(i + 40) * 560 + 10 * Math.sin(t * 2 + i), 410 + k * 380, 5 + 4 * rnd(i + 9), 0, 7); ctx.fillStyle = "#A9C4EE"; ctx.fill(); } mach(420, 650, 1.2, t, 1); const s = P(t, "b2", "students"), g = P(t, "b2", "games"), m = P(t, "b2", "math"); if (s) panel(1090, 580, 580, 460, "THE STUDENTS LIKED", t, s, C.amber); if (g) { [0, 1, 2].forEach((j) => pc(900 + j * 72, 560, 62, ["Q", "J", "10"][j], j % 2, g, (j - 1) * 0.12)); lab("games", 975, 680, 40, C.ink, g); } if (m) { big("√x", 1220, 600, 120, C.yellow, m); lab("math", 1220, 680, 40, C.ink, m); } if (!s) lens(1090, 590, 130, 0.7, 1); SRC("Bloomberg Businessweek (Sep 2024), via Card Player and PokerNews"); } });
  OP({ at: "b3", sec: 2, mood: 6, head: ["OFFICES. HIRING.", "PARTNERS."], sfx: () => [[wt("b3", "hiring"), "pop"], [wt("b3", "Partners"), "snap"], [wt("b3", "brain"), "chime"], [wt("b3", "franchise"), "stamp"]],
    draw: (t, S) => { const p = P(t, "b3", "Partners"), b = P(t, "b3", "brain"), f = P(t, "b3", "franchise"); panel(755, 430, 420, 190, "THE COMPANY", t, pop(t, S.t0 + 0.01), C.ink); lab(b ? "supplies the brain" : on(t, "b3", "hiring") ? "hiring now" : "• • •", 755, 485, 38, b ? C.red : C.ink2); for (let i = 0; i < 4; i++) { const x = 240 + i * 343; panel(x, 730, 300, 230, "PARTNER " + (i + 1), t, pop(t, S.t0 + 0.05 + i * 0.05), p ? C.amber : C.ink3); mach(x, 755, 0.62, t + i, 1, { col: b ? C.red : C.green }); if (p) string(755, 525, x, 612, pop(t, cu("b3", "Partners") + i * 0.08), C.red, 7); if (b) { const k = (t * 0.8 + i * 0.2) % 1; ctx.beginPath(); ctx.arc(lerp(755, x, k), lerp(525, 612, k), 13, 0, 7); ctx.fillStyle = C.yellow; ctx.fill(); } } if (f) block("LIKE A FRANCHISE", 755, 875, 58, C.red, f); else SRC("Bloomberg Businessweek (Sep 2024), via Card Player and PokerNews"); } });
  OP({ at: "b4", sec: 2, mood: 6, head: ["REAL PEOPLE", "OPEN THE ACCOUNTS."], sfx: () => [[wt("b4", "hundreds"), "grains", 1], [wt("b4", "human"), "alert"]],
    draw: (t, S) => { const n = cu("b4", "hundreds"), h = P(t, "b4", "human"); for (let i = 0; i < 24; i++) idc(190 + (i % 6) * 142, 430 + Math.floor(i / 6) * 125, 122, 0, i < 4 ? pop(t, S.t0 + 0.02 + i * 0.04) : pop(t, n + (i - 4) * 0.03), "", C.card, i + 1); arrow(1010, 620, 1100, 620, t, 1, true, C.red, 10); mach(1260, 600, 1.3, t, pop(t, S.t0 + 0.06), { col: C.red }); if (h) block("ON PAPER: HUMAN", 755, 880, 62, C.red, h); else SRC("Bloomberg, via Card Player: “hundreds of real people”"); } });
  OP({ at: "b5", sec: 2, mood: 7, head: ["LEAKED EMAILS:", "THE INCOME."], sfx: () => [[wt("b5", "emails"), "pop"], [wt("b5", "ten"), "hit"]],
    draw: (t, S) => { const n = P(t, "b5", "ten"); panel(380, 590, 520, 470, "LEAKED EMAILS", t, pop(t, S.t0 + 0.02), C.red); for (let i = 0; i < 4; i++) { pcard(380, 470 + i * 95, 440, 76, 0, "#FFFFFF", 8, pop(t, S.t0 + 0.04 + i * 0.05)); rr(190, 460 + i * 95, 200 + 90 * rnd(i), 16, 5); ctx.fillStyle = C.creamDk; ctx.fill(); } jit(t, 61, 2, () => { pcard(1060, 580, 640, 330, 0.01, C.ink, 18, pop(t, S.t0 + 0.07)); big(n ? "$10 MILLION" : "$ ?", 1060, 610, 130, C.yellow, 1, 590); lab("about, per year", 1060, 690, 38, "#FFFFFF"); }); SRC("Bloomberg Businessweek (Sep 2024), via Card Player"); } });
  OP({ at: "b6", sec: 2, mood: 5, head: ["A FEW DOLLARS", "AT A TIME."], sfx: () => [[wt("b6", "few"), "tick"], [wt("b6", "never"), "drain"]],
    draw: (t, S) => { for (let i = 0; i < 6; i++) { const x = 200 + (i % 3) * 210, y = 480 + Math.floor(i / 3) * 250; idc(x, y, 180, 0.01 * Math.sin(t * 3 + i), pop(t, S.t0 + 0.02 + i * 0.03), "", C.card, i + 3); block("−$" + [3, 5, 2, 4, 6, 3][i], x + 30, y + 72, 44, C.red, pop(t, S.t0 + 0.25 + i * 0.12), 0); const k = (t * 0.45 + i / 6) % 1; coin(lerp(x + 60, 1130, k), lerp(y, 600, k), 24, clamp(Math.sin(k * Math.PI) * 4)); } mach(1190, 590, 1.6, t, pop(t, S.t0 + 0.06), { col: C.red }); if (on(t, "b6", "never")) block("NOBODY NOTICED?", 1140, 850, 64, C.ink, P(t, "b6", "never")); EX(170, 860); } });

  // ================= 3 HIDING =================
  OP({ at: "c1", sec: 3, mood: 3, head: ["WINNING TOO MUCH", "GETS NOTICED."], sfx: () => [[wt("c1", "noticed"), "alert"], [wt("c1", "hide"), "snap"]],
    draw: (t, S) => { const h = P(t, "c1", "hide"), g = seg(t, S.t0, cu("c1", "noticed")); panel(560, 590, 860, 470, "WINNINGS", t, pop(t, S.t0 + 0.01), h ? C.green : C.red); ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.strokeStyle = h ? C.green : C.red; ctx.beginPath(); for (let i = 0; i <= 40 * g; i++) { const x = 180 + i * 19, y = h ? 740 - i * 2.2 - 22 * Math.sin(i * 0.8) : 760 - i * i * 0.2; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); mach(1210, 560, 1.4, t, 1, { col: h ? C.green : C.red }); if (h) block("LOOK NORMAL", 1200, 800, 70, C.green, h); else if (on(t, "c1", "noticed")) block("NOTICED", 1200, 800, 80, C.red, P(t, "c1", "noticed")); EX(560, 870); } });
  OP({ at: "c2", sec: 3, mood: 6, head: ["MOUSE. TIMING.", "SMALL TALK."], sfx: () => [[wt("c2", "mouse"), "pop"], [wt("c2", "waited"), "tick"], [wt("c2", "chat"), "chime"]],
    draw: (t, S) => { [["MOUSE", "mouse", C.blue], ["TIMING", "waited", C.amber], ["CHAT", "chat", C.lilac]].forEach(([s, w, c], i) => { const x = 300 + i * 455, k = P(t, "c2", w); panel(x, 590, 410, 460, k ? s : "?", t, pop(t, S.t0 + 0.02 + i * 0.06), k ? c : C.ink3); if (!k) return; if (i === 0) { ctx.setLineDash([10, 12]); ctx.lineWidth = 6; ctx.strokeStyle = C.ink3; ctx.beginPath(); for (let j = 0; j <= 30; j++) { const u = j / 30, px = x - 140 + 280 * u, py = 610 + 90 * Math.sin(u * 7) * (1 - u * 0.4); j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); ctx.setLineDash([]); const u = (t * 0.45) % 1, px = x - 140 + 280 * u, py = 610 + 90 * Math.sin(u * 7) * (1 - u * 0.4); poly([[px, py], [px, py + 52], [px + 14, py + 40], [px + 36, py + 40]]); pfill(C.ink, 0.5); } if (i === 1) [2.1, 6.8, 3.4, 9.2].forEach((v, j) => { rr(x - 160, 470 + j * 80, 300 * v / 10, 50, 6); pfill(C.amber, 0.3); lab(v + " s", x - 145, 506 + j * 80, 32, C.ink, k, "left"); }); if (i === 2) ["nice hand :)", "haha thanks", "one more?"].forEach((s2, j) => { const kk = pop(t, cu("c2", "chat") + j * 0.2); pcard(x + (j % 2 ? 30 : -30), 500 + j * 110, 300, 84, 0, j % 2 ? "#DDEBDD" : "#FFFFFF", 20, kk); lab(s2, x + (j % 2 ? 30 : -30), 512 + j * 110, 34, C.ink, kk); }); }); SRC("Bloomberg, via Card Player (Sep 2024) · drawn examples"); } });
  OP({ at: "c3", sec: 3, mood: 7, head: ["WIN JUST ENOUGH.", "STAY INVISIBLE."], sfx: () => [[wt("c3", "little"), "tick"], [wt("c3", "reports"), "stamp"]],
    draw: (t, S) => { const r = P(t, "c3", "nobody"), e = P(t, "c3", "little"); panel(755, 560, 1200, 380, "HOW MUCH IT WINS", t, pop(t, S.t0 + 0.02)); [["TOO LITTLE", C.ink3], ["JUST ENOUGH", C.green], ["TOO MUCH", C.red]].forEach(([s, c], i) => { rr(190 + i * 378, 560, 370, 100, 8); pfill(c, 0.4); lab(s, 375 + i * 378, 624, 42, "#FFFFFF"); }); const px = e ? 755 + 60 * Math.sin(t * 2) : 755 + 440 * Math.sin((t - S.t0) * 2.2); poly([[px, 550], [px - 34, 480], [px + 34, 480]]); pfill(C.ink, 0.6); if (r) block("ZERO REPORTS", 755, 830, 90, C.red, r); EX(755, 720); } });
  OP({ at: "c4", sec: 3, mood: 5, head: ["NOT A GENIUS.", "JUST PATIENT."], sfx: () => [[wt("c4", "little"), "tick"], [wt("c4", "patient"), "pop"]],
    draw: (t, S) => { const n = Math.min(14, Math.floor((t - S.t0) * 3.4) + 1); panel(560, 590, 860, 480, "YOUR BALANCE, NIGHT BY NIGHT", t, pop(t, S.t0 + 0.01), C.red); for (let i = 0; i < n; i++) { const h = 300 - i * 17; rr(180 + i * 55, 800 - h, 42, h, 4); pfill(i === n - 1 ? C.red : C.blue, 0.3, 0.05); } mach(1220, 570, 1.4, t, pop(t, S.t0 + 0.05), { col: C.red }); clock(1220, 800, 62, t, 1, C.ink, 5); EX(560, 880); } });

  // ================= 4 HOW IT'S CAUGHT =================
  OP({ at: "d1", sec: 4, mood: 8, head: ["WHAT'S HARD", "TO FAKE?"], sfx: () => [[wt("d1", "catch"), "pop"], [wt("d1", "fake"), "hit"]],
    draw: (t, S) => { SG8.forEach((s, i) => { const y = 370 + i * 112, k = pop(t, S.t0 + 0.05 + i * 0.13); if (k > 0) { jit(t, 121 + i, 1.2, () => pcard(755, y, 900, 98, (i % 2 ? 1 : -1) * 0.006, C.card, 14, k)); stepBadge(i + 1, 350, y, true, k, 34); big(["THE HOURS", "THE RHYTHM", "THE CHOICES", "THE COMPUTER", "JUST ASK"][i], 790, y + 26, 66, i % 2 ? "#FFFFFF" : C.yellow, k); } }); } });
  const dots = (x, y, w, f, col, t, a) => { for (let i = 0; i < 7; i++) { const [s, e] = f(i); rr(x + s * w, y + i * 46, Math.max(8, (e - s) * w * clamp(a)), 30, 5); pfill(col, 0.2, 0.04); } };
  OP({ at: "d2", sec: 4, mood: 9, head: ["1. THE HOURS.", "NO BAD NIGHTS."], sfx: () => [[wt("d2", "eat"), "tick"], [wt("d2", "sleep"), "tick"], [wt("d2", "same"), "alert"], [wt("d2", "out"), "hit"]],
    draw: (t, S) => { row8(t, 0); const m = P(t, "d2", "account"); [["PERSON", 405, C.green], ["SEAT 4", 1105, C.red]].forEach(([s, x, c], j) => { panel(x, 640, 640, 440, s, t, pop(t, S.t0 + 0.02 + j * 0.06), j && !m ? C.ink3 : c); ["M", "T", "W", "T", "F", "S", "S"].forEach((d, i) => lab(d, x - 285, 520 + i * 46, 27, C.ink3)); }); dots(145, 497, 540, (i) => [[0.62, 0.8], [0.7, 0.75], [0.1, 0.22], [0.66, 0.95], [0.5, 0.58], [0.3, 0.72], [0.45, 0.5]][i], C.green, t, seg(t, S.t0 + 0.1, S.t0 + 0.9)); if (m) dots(845, 497, 540, () => [0.2, 0.87], C.red, t, seg(t, cu("d2", "account"), cu("d2", "account") + 0.8)); EX(755, 890); } });
  OP({ at: "d3", sec: 4, mood: 9, head: ["2. THE RHYTHM.", "HARD = SLOW?"], sfx: () => [[wt("d3", "fast"), "tick"], [wt("d3", "slowly"), "pop"], [wt("d3", "same"), "alert"]],
    draw: (t, S) => { row8(t, 1); const f = P(t, "d3", "fast"), sl = P(t, "d3", "slowly"), m = P(t, "d3", "machine"); [["PERSON", 405, C.green, [0.18, 0.86], [f, sl]], ["MACHINE", 1105, C.red, [0.5, 0.5], [m, m]]].forEach(([s, x, c, v, k], j) => { panel(x, 640, 640, 420, s, t, pop(t, S.t0 + 0.02 + j * 0.06), j && !m ? C.ink3 : c); ["Easy hand", "Hard hand"].forEach((l, i) => { const y = 560 + i * 140; lab(l, x - 280, y, 34, C.ink2, 1, "left"); rr(x - 280, y + 16, 560, 52, 8); pfill(C.creamDk, 0.1); if (k[i]) { rr(x - 280, y + 16, 560 * v[i] * clamp(k[i]), 52, 8); pfill(c, 0.4); lab((v[i] * 10).toFixed(1) + " s", x + 270, y, 34, C.ink, k[i], "right"); } }); }); EX(755, 890); } });
  OP({ at: "d4", sec: 4, mood: 9, head: ["3. THE CHOICES.", "ONE SHARED BRAIN."], sfx: () => [[wt("d4", "lucky"), "pop"], [wt("d4", "same"), "alert"], [wt("d4", "brain"), "snap"]],
    draw: (t, S) => { row8(t, 2); const s = P(t, "d4", "same"), b = P(t, "d4", "brain"); const M = ["RAISE", "FOLD", "CALL", "RAISE", "FOLD"]; [["ACCOUNT A", 330], ["ACCOUNT B", 1180]].forEach(([n, x], j) => { panel(x, 645, 420, 440, n, t, pop(t, S.t0 + 0.02 + j * 0.05), s ? C.red : C.ink3); M.forEach((m, i) => { const k = pop(t, S.t0 + 0.2 + i * 0.22); pcard(x, 520 + i * 68, 340, 58, 0, s ? "#FBE0D8" : "#FFFFFF", 6, k); lab(m, x, 532 + i * 68, 34, C.ink, k); }); }); if (s) M.forEach((m, i) => string(505, 520 + i * 68, 1005, 520 + i * 68, pop(t, cu("d4", "same") + i * 0.08), C.red, 6)); if (b) mach(755, 650, 1.15, t, b, { col: C.red }); else if (!s) big("?", 755, 710, 190, C.yellow, 1); EX(755, 885); } });
  OP({ at: "d5", sec: 4, mood: 9, head: ["4. THE COMPUTER.", "TEN TWINS."], sfx: () => [[wt("d5", "Ten"), "grains", 1], [wt("d5", "machine."), "tick"], [wt("d5", "address"), "tick"], [wt("d5", "month"), "stamp"]],
    draw: (t, S) => { row8(t, 3); for (let i = 0; i < 10; i++) idc(200 + (i % 5) * 165, 520 + Math.floor(i / 5) * 140, 148, 0, pop(t, S.t0 + 0.02 + i * 0.05), "", on(t, "d5", "month") ? "#FBE0D8" : C.card, i + 1); [["Same machine", "machine."], ["Same address", "address."], ["Same month", "month."]].forEach(([s, w], i) => { const k = P(t, "d5", w), y = 500 + i * 130; pcard(1200, y, 400, 110, 0, k ? "#FBE0D8" : C.card, 12, pop(t, S.t0 + 0.06 + i * 0.05)); lab(k ? s : "• • •", 1200, y + 14, 42, k ? C.red : C.ink3); }); if (on(t, "d5", "month")) block("TEN NAMES, ONE ROOM", 540, 820, 62, C.red, P(t, "d5", "month")); EX(1200, 860); } });
  OP({ at: "d6", sec: 4, mood: 10, head: ["5. JUST ASK.", "MID-GAME."], sfx: () => [[wt("d6", "puzzle"), "pop"], [wt("d6", "solves"), "chime"], [wt("d6", "stops"), "drain"]],
    draw: (t, S) => { row8(t, 4); const p = P(t, "d6", "puzzle"), s = P(t, "d6", "solves"), x0 = P(t, "d6", "stops"); panel(480, 645, 720, 440, "QUICK CHECK", t, pop(t, S.t0 + 0.02), C.blue); lab("Tap the red one", 480, 540, 42); [C.blue, C.red, C.green, C.amber].forEach((c, i) => { rr(205 + i * 145, 590, 118, 118, 14); pfill(c, 0.6); if (i === 1 && s) check(264 + i * 145, 650, 1.2, "#FFFFFF", s); }); lab(s ? "Thanks, enjoy the game" : p ? "Waiting…" : "", 480, 800, 36, s ? C.green : C.ink2); mach(1160, 590, 1.5, t, pop(t, S.t0 + 0.06), { dead: x0 > 0 }); lab(x0 ? "no answer" : "seat 4", 1160, 790, 40, x0 ? C.red : C.ink2); EX(480, 895); } });
  OP({ at: "d9", sec: 4, mood: 6, head: ["A REAL PERSON.", "A HIDDEN HELPER."], sfx: () => [[wt("d9", "software"), "alert"], [wt("d9", "assistance"), "stamp"]],
    draw: (t, S) => { const f = P(t, "d9", "software"), a = P(t, "d9", "assistance"); idc(330, 590, 420, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "REAL", C.note, 5); panel(900, 590, 560, 420, "POKER TABLE", t, pop(t, S.t0 + 0.05), C.green); [0, 1].forEach((j) => pc(850 + j * 100, 600, 88, ["K", "Q"][j], j, 1)); if (f) { jit(t, 71, 2, () => { pcard(1210, 480, 330, 170, 0.03, C.red, 16, f); big("RAISE", 1210, 520, 96, "#FFFFFF", f, 290); }); arrow(1050, 480, 560, 540, t, f, true, C.red, 8); } if (a) block("REAL-TIME ASSISTANCE", 755, 855, 70, C.red, a); EX(330, 780); } });
  OP({ at: "d7", sec: 4, mood: 8, head: ["ONE SIGN", "PROVES NOTHING."], sfx: () => [[wt("d7", "proof"), "pop"], [wt("d7", "add"), "snap"]],
    draw: (t, S) => { const a = P(t, "d7", "add"); SG8.forEach((s, i) => { const x = 215 + i * 270, k = a ? pop(t, cu("d7", "add") + i * 0.08) : 0; panel(x, 560, 250, 300, s, t, pop(t, S.t0 + 0.02 + i * 0.04), k || !i ? C.amber : C.ink3); if (k || !i) check(x, 590, 1.5, C.red, 1); }); const n = a ? 5 : 1; ctx.fillStyle = C.creamDk; ctx.fillRect(110, 790, 1290, 34); ctx.fillStyle = n > 1 ? C.red : C.green; ctx.fillRect(110, 790, 258 * (a ? lerp(1, 5, clamp(a)) : 1), 34); lab(a ? "very likely" : "maybe nothing", 755, 880, 44, a ? C.red : C.green); } });
  OP({ at: "d10", sec: 4, mood: 9, head: ["ALL FIVE?", "FREEZE IT."], sfx: () => [[wt("d10", "Interesting"), "pop"], [wt("d10", "rhythm"), "tick"], [wt("d10", "freeze"), "lock"]],
    draw: (t, S) => { const f = P(t, "d10", "freeze"); idc(420, 590, 540, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "SEAT 4", f ? "#DCE8F7" : C.card, 5); [["Hours", "hours?"], ["Rhythm", "rhythm,"], ["Choices", "choices,"], ["Computer", "computer?"]].forEach(([s, w], i) => { const k = P(t, "d10", w), y = 420 + i * 118; pcard(1110, y, 520, 100, 0, k ? "#FBE0D8" : C.card, 12, pop(t, S.t0 + 0.04 + i * 0.04)); lab(s, 880, y + 14, 42, k ? C.ink : C.ink3, 1, "left"); if (k) check(1320, y, 0.9, C.red, k); }); if (f) { lock(420, 600, 2.8, C.blue, f); block("FROZEN", 420, 840, 84, C.blue, f); } } });
  OP({ at: "d8", sec: 4, mood: 10, head: ["FOUND BEFORE", "ANYONE COMPLAINS."], sfx: () => [[wt("d8", "95"), "hit"], [wt("d8", "5"), "pop"]],
    draw: (t, S) => { const n = cu("d8", "95"), g = inOut(seg(t, n, n + 0.9)), r = P(t, "d8", "reports"); panel(755, 560, 1240, 420, "WHO FINDS THEM", t, pop(t, S.t0 + 0.02)); rr(180, 520, 1150, 130, 10); pfill(C.creamDk, 0.2); rr(180, 520, 1150 * 0.95 * Math.max(0.03, g), 130, 10); pfill(C.green, 0.5); big(t < n ? "?" : Math.max(1, Math.round(95 * g)) + "%", 640, 622, 120, "#FFFFFF", 1); lab("the site's own team", 190, 710, 38, C.green, 1, "left"); if (r) lab("player reports: 5%", 1330, 710, 38, C.red, r, "right"); lens(lerp(260, 1250, ((t - S.t0) * 0.18) % 1), 830, 54, 0.7, 1); SRC("PokerStars' own figure, via PokerNews (Apr 2020)"); } });

  // ================= 5 THE STRANGE PART =================
  OP({ at: "e1", sec: 5, bg: "rose", mood: 6, head: ["SOMETIMES THEY'RE ON", "THE HOUSE'S SIDE."], sfx: () => [[t0("e1"), "hit"], [wt("e1", "house"), "alert"]],
    draw: (t, S) => { const s = P(t, "e1", "house"), k = inOut(seg(t, cu("e1", "robots"), cu("e1", "house"))); door(1100, 590, 420, 540, t, pop(t, S.t0 + 0.02)); mach(lerp(330, 1100, k), 640, lerp(1.7, 1.2, k), t, pop(t, S.t0 + 0.01), { col: C.red }); if (s) block("INSIDE JOB?", 480, 620, 110, C.red, s, -0.03); } });
  OP({ at: "e2", sec: 5, bg: "rose", mood: 7, head: ["SOLD TO SITES,", "TO FILL TABLES."], sfx: () => [[wt("e2", "second"), "pop"], [wt("e2", "sold"), "chime"], [wt("e2", "fill"), "grains", 1]],
    draw: (t, S) => { const f = cu("e2", "fill"), l = P(t, "e2", "looked"); [420, 1090].forEach((cx, j) => { table(cx, 600, 250, 120, pop(t, S.t0 + 0.02 + j * 0.05)); [[-190, -120], [0, -160], [190, -120], [190, 130], [0, 165], [-190, 130]].forEach(([dx, dy], i) => { const real = (i === 1 && !j) || (i === 4 && j), k = real ? pop(t, S.t0 + 0.05) : pop(t, f + (i + j * 6) * 0.06); if (real) { pcard(cx + dx, 600 + dy, 150, 70, 0, C.note, 12, k); lab("YOU", cx + dx, 612 + dy, 34); } else if (k > 0) { pcard(cx + dx, 600 + dy, 150, 70, 0, l ? C.card : "#4A5560", 12, k); lab("PLAYER", cx + dx, 611 + dy, 30, l ? C.ink : "#FFFFFF", k); } else { ctx.save(); ctx.setLineDash([8, 8]); ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 4; rr(cx + dx - 75, 565 + dy, 150, 70, 12); ctx.stroke(); ctx.restore(); } }); }); SRC("PokerNews interview with Bloomberg's Kit Chellel (Sep 2024)"); } });
  OP({ at: "e3", sec: 5, bg: "rose", mood: 8, head: ["ASK YOUR SITE", "ONE QUESTION."], sfx: () => [[wt("e3", "own"), "pop"], [wt("e3", "writing"), "stamp"]],
    draw: (t, S) => { const o = P(t, "e3", "ever"), w = P(t, "e3", "writing"); panel(480, 590, 720, 460, "TO: SUPPORT", t, pop(t, S.t0 + 0.02), C.blue); ["Do you ever put", "your own robots", "at the table?"].forEach((s, i) => lab(s, 170, 510 + i * 75, 52, o ? C.ink : C.creamDk, 1, "left")); lab("SEND", 740, 780, 44, C.red); doc(1150, 590, 420, 440, 0.03, "THEIR ANSWER", pop(t, S.t0 + 0.07)); if (w) block("IN WRITING", 1150, 660, 70, C.green, w, -0.06); else big("?", 1150, 700, 190, C.yellow, 1); } });

  // ================= 6 WHEN ONE IS CAUGHT =================
  OP({ at: "f1", sec: 6, mood: 9, head: ["CLOSED. FROZEN.", "PAID BACK."], sfx: () => [[wt("f1", "closed"), "stamp"], [wt("f1", "frozen"), "lock"], [wt("f1", "back"), "chime"]],
    draw: (t, S) => { [["CLOSED", "closed.", C.red], ["FROZEN", "frozen.", C.blue], ["PAID BACK", "gives", C.green]].forEach(([s, w, c], i) => { const x = 300 + i * 455, k = P(t, "f1", w); panel(x, 590, 400, 430, k ? s : "?", t, pop(t, S.t0 + 0.02 + i * 0.06), k ? c : C.ink3); if (i === 0) mach(x, 610, 1.2, t, 1, { dead: k > 0 }); if (i === 1) { coin(x, 580, 76, 1); if (k) lock(x, 690, 1.4, C.blue, k); } if (i === 2) { idc(x, 640, 230, 0, 1, "", k ? "#DDEBDD" : C.card, 4); if (k) for (let j = 0; j < 3; j++) { const u = (t * 0.8 + j / 3) % 1; coin(x - 70 + j * 70, lerp(470, 620, u), 24, clamp(Math.sin(u * Math.PI) * 4)); } } if (i < 2) arrow(x + 205, 590, x + 250, 590, t, 1); }); } });
  OP({ at: "f2", sec: 6, mood: 9, head: ["98 ACCOUNTS.", "1,360 REFUNDS."], sfx: () => [[wt("f2", "98"), "pop"], [wt("f2", "156"), "hit"], [wt("f2", "115"), "chime"]],
    draw: (t, S) => { const a = P(t, "f2", "98"), b = P(t, "f2", "156"), d = P(t, "f2", "1,360"), e = P(t, "f2", "115"); [[a, "98", "accounts banned", C.red, 300], [b, "$156,446", "returned", C.ink, 755], [d, "1,360", "players paid", C.green, 1210]].forEach(([k, s, l, c, x], i) => { jit(t, 81 + i, k ? 1.8 : 0.7, () => { pcard(x, 520, 420, 300, 0.008 * (i - 1), k ? c : C.card, 18, pop(t, S.t0 + 0.02 + i * 0.05)); if (k) { big(s, x, 550, 118, i === 1 ? C.yellow : "#FFFFFF", k, 380); lab(l, x, 625, 36, "#FFFFFF", k); } else big("?", x, 570, 130, C.creamDk, 1); }); }); if (e) block("ABOUT $115 EACH", 755, 795, 100, C.green, e); SRC("CoinPoker's own figures, via SoMuchPoker (2026) · average worked out by us"); } });
  OP({ at: "f5", sec: 6, mood: 6, head: ["TOO SMALL?", "TOO LATE?"], sfx: () => [[wt("f5", "small"), "pop"], [wt("f5", "late"), "tick"], [wt("f5", "longer"), "drain"]],
    draw: (t, S) => { const g = seg(t, cu("f5", "longer"), cu("f5", "back") + 0.2); panel(400, 590, 560, 440, "WHAT PLAYERS LOST", t, pop(t, S.t0 + 0.02), C.red); const h = 90 + 210 * g; rr(300, 780 - h, 200, h, 6); pfill(C.red, 0.5); panel(1080, 590, 560, 440, "WHAT CAN BE RETURNED", t, pop(t, S.t0 + 0.06), C.green); rr(980, 700, 200, 80, 6); pfill(C.green, 0.5); clock(740, 480, 90, t, 1, C.ink, 4 + g * 10); SRC("Player complaints, via PokerListings · drawn example"); } });
  OP({ at: "f3", sec: 6, mood: 5, head: ["QUIET PLAYERS", "ARE REAL TOO."], sfx: () => [[wt("f3", "patient"), "pop"], [wt("f3", "checks"), "tick"], [wt("f3", "explain"), "chime"]],
    draw: (t, S) => { const c = P(t, "f3", "checks"), e = P(t, "f3", "explain"); idc(400, 580, 540, -0.02 + 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "QUIET", C.note, 6); lab("slow, careful, human", 400, 800, 40); [["CHECK", c, C.blue], ["LET THEM EXPLAIN", e, C.green], ["THEN DECIDE", e && t > cu("f3", "explain") + 0.35 ? pop(t, cu("f3", "explain") + 0.35) : 0, C.ink]].forEach(([s, k, col], i) => { const y = 440 + i * 155; if (k) block(s, 1090, y, 72, col, k, 0); else pcard(1090, y, 540, 126, 0, C.card, 14, pop(t, S.t0 + 0.05 + i * 0.05)); }); } });

  // ================= 7 YOUR SIDE =================
  OP({ at: "g1", sec: 7, mood: 8, head: ["WHAT CAN", "YOU DO?"], sfx: () => [[wt("g1", "three"), "hit"]],
    draw: (t, S) => { ["LOOK FOR NUMBERS", "REPORT IT", "KEEP YOUR ACCOUNT"].forEach((s, i) => { const y = 430 + i * 160; jit(t, 141 + i, 1.4, () => pcard(755, y, 1000, 136, (i - 1) * 0.006, C.card, 16, pop(t, S.t0 + 0.02 + i * 0.1))); stepBadge(i + 1, 330, y, true, pop(t, S.t0 + 0.05 + i * 0.1), 44); big(s, 800, y + 32, 84, i % 2 ? "#FFFFFF" : C.yellow, pop(t, S.t0 + 0.04 + i * 0.1), 780); }); } });
  OP({ at: "g2", sec: 7, mood: 9, head: ["1. LOOK FOR", "PUBLISHED NUMBERS."], sfx: () => [[wt("g2", "closed"), "pop"], [wt("g2", "back"), "chime"]],
    draw: (t, S) => { const a = P(t, "g2", "closed"), b = P(t, "g2", "back"); doc(440, 590, 560, 500, -0.015, "INTEGRITY REPORT", pop(t, S.t0 + 0.02)); [["Accounts closed", a, 560], ["Money paid back", b, 700]].forEach(([s, k, y]) => { pcard(440, y, 480, 108, 0, k ? "#DDEBDD" : "#FFFFFF", 10, 1); lab(s, 220, y + 14, 38, k ? C.ink : C.ink3, 1, "left"); if (k) check(640, y, 0.9, C.green, k); }); lens(1080 + 40 * Math.sin(t * 2.4), 560, 170, 0.7, pop(t, S.t0 + 0.06)); if (b) block("GOOD SIGN", 1090, 820, 78, C.green, b); } });
  OP({ at: "g3", sec: 7, mood: 9, head: ["2. SOMETHING OFF?", "REPORT IT."], sfx: () => [[wt("g3", "chats"), "tick"], [wt("g3", "stops"), "tick"], [wt("g3", "same"), "tick"], [wt("g3", "report"), "stamp"]],
    draw: (t, S) => { [["Never chats", "chats,"], ["Never stops", "stops,"], ["Always the same time", "time,"]].forEach(([s, w], i) => { const k = P(t, "g3", w), y = 440 + i * 150; pcard(470, y, 680, 126, 0, k ? "#FBE0D8" : C.card, 14, pop(t, S.t0 + 0.02 + i * 0.05)); lab(s, 180, y + 16, 46, k ? C.ink : C.ink3, 1, "left"); if (k) check(745, y, 1, C.red, k); }); const r = P(t, "g3", "report"); mach(1120, 540, 1.5, t, pop(t, S.t0 + 0.06)); if (r) block("REPORT", 1120, 780, 120, C.red, r, -0.03); } });
  OP({ at: "g4", sec: 7, mood: 7, head: ["3. NEVER RENT OUT", "YOUR ACCOUNT."], sfx: () => [[wt("g4", "never"), "stamp"], [wt("g4", "farms"), "pop"], [wt("g4", "lose"), "drain"]],
    draw: (t, S) => { const f = P(t, "g4", "farms"), l = P(t, "g4", "lose"); idc(380, 580, 480, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "YOU", C.note, 5); if (f) { for (let i = 0; i < 4; i++) mach(960 + (i % 2) * 260, 480 + Math.floor(i / 2) * 230, 0.9, t + i, pop(t, cu("g4", "farms") + i * 0.07), { col: C.red }); string(620, 580, 850, 580, f, C.red, 9); } else { panel(1090, 580, 480, 300, "ACCOUNT FOR RENT", t, pop(t, S.t0 + 0.06), C.amber); cross(1090, 610, 90, P(t, "g4", "rent")); } if (l) { lock(380, 600, 2.4, C.blue, l); block("YOUR MONEY, FROZEN", 755, 860, 66, C.red, l); } } });

  // ================= 8 VERDICT =================
  OP({ at: "h1", sec: 8, bg: "rose", mood: 12, head: ["ONE EVENING: YES.", "A MILLION HANDS: NO."], sfx: () => [[wt("h1", "yes"), "pop"], [wt("h1", "million"), "hit"]],
    draw: (t, S) => { const y = P(t, "h1", "yes"), m = P(t, "h1", "million"); panel(400, 580, 540, 440, "ONE EVENING", t, pop(t, S.t0 + 0.01), C.green); idc(400, 580, 340, 0.01 * Math.sin(t * 3), 1, "HUMAN?", C.card, 5); if (y) check(400, 730, 2, C.green, y); panel(1090, 580, 580, 440, "A MILLION HANDS", t, pop(t, S.t0 + 0.06), m ? C.red : C.ink3); mach(1090, 570, 1.5, t, m || 0.001, { col: C.red }); if (!m) big("?", 1090, 650, 200, C.yellow, 1); if (m) block("SEEN", 1090, 780, 80, C.red, m); } });

  // ================= 9 NEXT =================
  OP({ at: "z1", sec: 9, mood: 13, head: ["EPISODE 9:", "THE MATCH WAS FIXED."], sfx: () => [[wt("z1", "decided"), "alert"], [wt("z1", "data"), "chime"]],
    draw: (t, S) => { const d = P(t, "z1", "decided"), k = P(t, "z1", "data"); jit(t, 91, 1, () => { rr(120, 400, 640, 400, 12); pfill("#3F8A5C", 1); ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 6; ctx.strokeRect(145, 425, 590, 350); ctx.beginPath(); ctx.moveTo(440, 425); ctx.lineTo(440, 775); ctx.arc(440, 600, 62, Math.PI * 1.5, Math.PI * 3.5); ctx.stroke(); }); ctx.beginPath(); ctx.arc(440 + 220 * Math.sin(t * 1.4), 600 + 90 * Math.sin(t * 2.2), 20, 0, 7); pfill("#FFFFFF", 0.6); if (d) block("2 : 1, ALREADY DECIDED", 440, 860, 52, C.red, d); panel(1090, 600, 560, 420, "BETS ON THIS MATCH", t, pop(t, S.t0 + 0.05), k ? C.red : C.ink); ctx.lineWidth = 11; ctx.strokeStyle = k ? C.red : C.blue; ctx.lineCap = "round"; ctx.beginPath(); for (let i = 0; i <= 30; i++) { const x = 860 + i * 15.4, y = 740 - (i > 20 ? (k ? Math.pow(i - 20, 1.9) * 2.6 * clamp(k) : 0) : 0) - 10 * Math.sin(i * 1.1 + t * 2); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); EX(1090, 860); } });
  OP({ at: "z2", sec: 9, mood: 13, head: ["PLAYED AGAINST", "A ROBOT?"], sfx: () => [[wt("z2", "Yes"), "pop"], [wt("z2", "no"), "pop"], [wt("z2", "subscribe"), "chime"]],
    draw: (t, S) => { const y = P(t, "z2", "Yes,"), n = P(t, "z2", "no?"), u = P(t, "z2", "subscribe"); mach(755, 510, 1.5, t, pop(t, S.t0 + 0.02)); block("YES", 350, 560, 150, C.red, y || pop(t, S.t0 + 0.06), -0.04 + (y ? 0.02 * Math.sin(t * 9) : 0)); block("NO", 1160, 560, 150, C.green, n || pop(t, S.t0 + 0.1), 0.04); if (P(t, "z2", "Tell")) block("TELL ME IN THE COMMENTS", 480, 800, 56, C.ink, P(t, "z2", "Tell")); if (u) block("SUBSCRIBE", 1160, 800, 72, C.green, u, 0.02); lab("18+ · educational, not gambling advice", 755, 900, 26, C.ink2); } });
  OP({ at: "z3", sec: 9, bg: "terra", mood: 14, head: ["WHEN DID IT", "LAST SLEEP?"], sfx: () => [[wt("z3", "sleep"), "hit"], [wt("z3", "sleep") + 0.35, "chord"]],
    draw: (t, S) => { mach(560, 540, 1.9, t, pop(t, S.t0 + 0.01), { col: C.yellow }); clock(1050, 540, 170, t, pop(t, S.t0 + 0.05), C.red, 9); jit(t, 171, 1.5, () => { pcard(755, 815, 940, 120, -0.008, C.card, 18, pop(t, S.t0 + 0.3)); big("NEXT: THE FIXED MATCH", 755, 842, 76, C.yellow, pop(t, S.t0 + 0.3), 860); }); lab("18+ · educational, not gambling advice · screens and amounts are examples unless sourced", 755, 910, 24, "#FFF1E6"); } });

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

  const SURPRISE = [wt("i2", "robot"), wt("a2", "won"), wt("a3", "150"), wt("b5", "ten"), wt("d4", "brain"), wt("d8", "95"), wt("e1", "house"), wt("h1", "million")];
  const QUESTION = [["i4", t0("i4"), wt("i4", "human") + 0.4], ["a1", t0("a1"), t1("a1")], ["d1", t0("d1"), wt("d1", "you") + 0.4], ["e3", wt("e3", "Do"), wt("e3", "table") + 0.4], ["g1", t0("g1"), wt("g1", "do") + 0.3], ["h1", t0("h1"), wt("h1", "human") + 0.4], ["z2", t0("z2"), wt("z2", "robot") + 0.4]].map((x) => [x[1] - 0.1, x[2] + 0.2]);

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
    const vt = t - t0("h1"), nod = vt > 0 && vt < 1.3 ? 3.2 * Math.sin(vt * Math.PI * 3) * (1 - vt / 1.3) : 0, lean = seg(t, t0("e1") - 0.2, t0("e1") + 0.3) * (1 - seg(t, t1("e1"), t1("e1") + 0.5));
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
