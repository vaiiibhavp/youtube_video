// Paper Cut, landscape (1920x1080) long-form explainer. Pure Canvas 2D, same look as the paper-cut reels:
// cream torn paper, Anton titles (white + yellow, black outline), two-word paper-strip captions with one red keyword,
// red seals, step badges, paper cards with drop shadows and grain, 12 fps boil, and the creator's Lottie host (bottom right).
// Contract: window.render(t), window.DUR, window.READY, window.EV, window.SCENES (k = music mood), window.CHAPTERS.
// Layout: badge + section strip y 30-90 · headline y 110-250 (x 110, left aligned) · stage x 90-1420, y 290-890
// · SOURCE strip y ~915 · captions y ~990 (centred on x 755) · host right column (x 1440-1900), feet at the bottom.
// This video: iGaming Fraud Files, episode 3: the welcome bonus (one person, fifty players). Values on screen marked "example" are illustrative.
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
  const SECTIONS = ["INTRO", "WHY BONUSES EXIST", "ONE BECOMES FIFTY", "THE MATH", "THE LINE", "WHY IT'S HARD", "FIVE SIGNS", "BEING FAIR", "THE ANSWER", "NEXT"];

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
  function simCard(cx, cy, w, rot, a = 1, col = C.amber) { if (a <= 0) return; const h = w * 1.35; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot); poly([[-w / 2, -h / 2], [w * 0.22, -h / 2], [w / 2, -h * 0.28], [w / 2, h / 2], [-w / 2, h / 2]]); pfill(col, 0.6); rr(-w * 0.28, -h * 0.02, w * 0.56, h * 0.36, w * 0.06); pfill("#E8D9A0", 0.2, 0.05); if (w > 34) { ctx.strokeStyle = "rgba(80,60,20,0.6)"; ctx.lineWidth = Math.max(1.5, w * 0.03); ctx.beginPath(); ctx.moveTo(-w * 0.28, h * 0.16); ctx.lineTo(w * 0.28, h * 0.16); ctx.moveTo(0, -h * 0.02); ctx.lineTo(0, h * 0.34); ctx.stroke(); } ctx.restore(); }
  function wallet(cx, cy, w, t, a = 1, val = "", hot = 0) { if (a <= 0) return; const h = w * 0.68; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 700, hot ? 3 : 1.2)); rr(-w / 2, -h / 2, w, h, w * 0.08); pfill("#7A4B2C", 1.2, 0.14); rr(-w / 2, -h / 2, w, h * 0.24, w * 0.08); pfill("#5E3820", 0.4); rr(w * 0.2, -h * 0.1, w * 0.36, h * 0.32, w * 0.05); pfill("#94603A", 0.7); ctx.beginPath(); ctx.arc(w * 0.31, h * 0.06, w * 0.04, 0, 7); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore(); if (val) big(val, cx - w * 0.1, cy + h * 0.33, w * 0.23, C.yellow, a, w * 0.55); }
  function gnome(cx, cy, s, t, a = 1) { // a garden-gnome HAT on a pot (object, no face)
    if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.scale(s, s); ctx.rotate(0.03 * Math.sin(t * 2.2)); poly([[-70, 20], [70, 20], [52, 110], [-52, 110]]); pfill("#B8673F", 0.9); rr(-80, 4, 160, 30, 8); pfill("#9A5230", 0.4); poly([[-74, 6], [-40, -80], [16, -176], [34, -168], [40, -80], [74, 6]]); pfill(C.red, 1); rr(-80, -14, 160, 26, 13); pfill("#F4EDE0", 0.4); ctx.restore(); }
  const five = (t, at, y, col = C.card, sz = 200) => { for (let i = 0; i < 5; i++) idc(195 + i * 280, y, sz, (rnd(i + 2) - 0.5) * 0.08 + 0.012 * Math.sin(t * 3 + i), Math.max(0, pop(t, at + i * 0.09)), "", col, i + 2); };
  const SG = ["DEVICE", "RHYTHM", "MIRROR", "WAY OUT", "VANISH"];
  function signs(t, cur, a = 1) { SG.forEach((s, i) => { const x = 195 + i * 280, on2 = i === cur, d = i < cur; jit(t, 20 + i, on2 ? 2 : 0.7, () => { pcard(x, 336, 262, 74, 0, on2 ? C.yellow : d ? "#DDEBDD" : C.card, 12, a); }); lab(s, x + 14, 349, 31, on2 || d ? C.ink : C.ink3); stepBadge(i + 1, x - 122, 308, on2 || d, a, 22); }); }

  // ================= COLD OPEN =================
  OP({ at: "i1", sec: 0, mood: 2, head: ["PAID TO SIGN UP.", "AGAIN AND AGAIN."], sfx: () => [[wt("i1", "signing"), "chime"], [wt("i1", "Again,"), "pop"], [wt("i1", "again."), "hit"]],
    draw: (t, S) => { const n = 1 + Math.floor(Math.max(0, t - 0.3) * 1.9); phone(400, 600, 330, 570, -0.02 + 0.01 * Math.sin(t * 3), 1, (w, h) => { txt("NEW ACCOUNT", 0, -h / 2 + 100, F.title(46), C.ink, "center"); title("#" + n, 0, 10, 130, C.yellow); rr(-w / 2 + 30, 70, w - 60, 90, 45); pfill(C.green, 0.5); txt("BONUS CLAIMED", 0, 128, F.title(38), "#FFFFFF", "center"); }); for (let i = 0; i < 9; i++) { const k = (t * 0.45 + i / 9) % 1; coupon(lerp(560, 1330, k), 345 + 400 * ((i * 0.37) % 1) + 20 * Math.sin(k * 6), 190, (rnd(i) - 0.5) * 0.5 + k * 0.3, clamp(Math.sin(k * Math.PI) * 4)); } if (on(t, "i1", "Five")) block("5 MEN, TENNESSEE", 1010, 845, 84, C.ink, 1, -0.02); SRC("US Attorney, Western District of Tennessee (Jan 2026) · drawn example"); } });
  OP({ at: "i2", sec: 0, mood: 6, head: ["BOUGHT IDENTITIES,", "FREE BETS."], sfx: () => [[wt("i2", "Birthdays"), "pop"], [wt("i2", "Bank"), "pop"], [wt("i2", "Social"), "alert"], [wt("i2", "bonus"), "chime"]],
    draw: (t, S) => { const ac = P(t, "i2", "opened"); panel(430, 600, 640, 520, "FOR SALE: SOMEONE'S DETAILS", t, pop(t, S.t0 + 0.02), C.red); [["Birthday", "Birthdays"], ["Bank details", "Bank"], ["Social Security number", "Social"]].forEach(([s, w], i) => { const k = P(t, "i2", w), y = 450 + i * 130; jit(t, 31 + i, 1.2, () => pcard(430, y, 560, 104, 0, k ? "#FBE0D8" : "#FFFFFF", 12, pop(t, S.t0 + 0.1 + i * 0.07))); lab(k ? s : "• • • • •", 180, y + 13, 38, k ? C.ink : C.ink3, 1, "left"); }); if (ac) { arrow(770, 600, 880, 600, t, ac, true, C.red, 9); for (let i = 0; i < 4; i++) { const x = 1010 + (i % 2) * 260, y = 470 + Math.floor(i / 2) * 240; idc(x, y, 225, 0, pop(t, cu("i2", "opened") + i * 0.14), "", C.card, i + 3); const b = P(t, "i2", "bonus"); if (b) coupon(x + 60, y + 70, 120, 0.08, pop(t, cu("i2", "bonus") + i * 0.1)); } } else { idc(1130, 600, 480, 0.03 + 0.012 * Math.sin(t * 3), pop(t, S.t0 + 0.08), "NOT THEIRS", "#FBE0D8", 7); } SRC("US Attorney, Western District of Tennessee · CasinoBeats (Jan 2026)"); } });
  OP({ at: "i3", sec: 0, mood: 7, head: ["ALL FIVE", "PLEADED GUILTY."], sfx: () => [[wt("i3", "guilty"), "stamp"], [wt("i3", "36"), "hit"]],
    draw: (t, S) => { const g = cu("i3", "guilty"), n = cu("i3", "36"), k = pop(t, S.t0 + 0.35); for (let i = 0; i < 5; i++) { const x = 215 + i * 270; panel(x, 470, 240, 280, "No. " + (i + 1), t, pop(t, S.t0 + 0.02 + i * 0.06), t > g + i * 0.1 ? C.red : C.ink); for (let j = 0; j < 4; j++) { rr(x - 84 + j * 50, 400, 14, 190, 5); pfill(C.ink2, 0.3); } if (t > g + i * 0.1) block("GUILTY", x, 500, 48, C.red, pop(t, g + i * 0.1), -0.07); } if (k) jit(t, 41, 2, () => { pcard(755, 760, 960, 210, -0.008, C.ink, 18, k); big(t < n - 0.3 ? "?" : Math.max(1, roll(t, n - 0.3, 0.8, 36)) + " MONTHS", 755, 805, 150, C.yellow, k, 860); if (on(t, "i3", "longest")) lab("the longest sentence", 755, 848, 30, "#FFFFFF", k); }); SRC("US Attorney, Western District of Tennessee · CasinoBeats · ReadWrite"); } });
  OP({ at: "i4", sec: 0, mood: 1, head: ["HOW ONE PERSON", "BECOMES 50 PLAYERS."], sfx: () => [[wt("i4", "prison"), "stamp"], [wt("i4", "fifty"), "grains", 1], [wt("i4", "away"), "chime"]],
    draw: (t, S) => { const f = seg(t, cu("i4", "becomes"), cu("i4", "becomes") + 1.2); idc(280, 580, 330, -0.03 + 0.015 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "1 PERSON", C.note, 4); for (let i = 0; i < 50; i++) { const k = clamp(f * 50 - i), aw = on(t, "i4", "gives"); if (k > 0) { const x = 610 + (i % 10) * 82, y = 380 + Math.floor(i / 10) * 100; idc(lerp(280, x, k), lerp(580, y, k), 74, 0, k, "", aw ? "#FBE0D8" : C.card, i + 1); if (aw && i % 10 < 9) { ctx.save(); ctx.globalAlpha = 0.55; ctx.strokeStyle = C.red; ctx.lineWidth = 4; const q = seg(t, cu("i4", "gives") + (i % 10) * 0.05, cu("i4", "gives") + 0.3 + (i % 10) * 0.05); ctx.beginPath(); ctx.moveTo(x + 37, y); ctx.lineTo(x + 37 + 8 * q, y); ctx.stroke(); ctx.restore(); } } } if (f <= 0) coupon(980, 590, 460, 0.03 * Math.sin(t * 3), pop(t, S.t0 + 0.08)); if (on(t, "i4", "gives")) block("SAME PERSON", 980, 860, 64, C.red, P(t, "i4", "gives")); } });

  // ================= 1 WHY BONUSES =================
  OP({ at: "a1", sec: 1, mood: 3, head: ["WHY GIVE", "MONEY AWAY?"], sfx: () => [[wt("a1", "money"), "chime"]],
    draw: (t, S) => { door(400, 600, 420, 560, t, pop(t, S.t0 + 0.02)); for (let i = 0; i < 8; i++) { const k = (t * 0.5 + i / 8) % 1; coin(lerp(520, 1360, k), 640 - 260 * Math.sin(k * 2.6) + 110 * k, 42, clamp(Math.sin(k * Math.PI) * 4)); } big("?", 1120, 700, 260, C.yellow, P(t, "a1", "all")); } });
  OP({ at: "a2", sec: 1, mood: 4, head: ["A NEW CUSTOMER", "IS WORTH PAYING FOR."], sfx: () => [[wt("a2", "valuable"), "pop"], [wt("a2", "50,"), "pop"], [wt("a2", "100"), "chime"]],
    draw: (t, S) => { const a = P(t, "a2", "50,"), b = P(t, "a2", "100."); idc(330, 590, 400, -0.03 + 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "NEW!", C.note, 6); lab("a new customer", 330, 770, 34); arrow(560, 590, 690, 590, t, 1); jit(t, 51, 1.6, () => { panel(1040, 470, 640, 240, "YOU PUT IN", t, pop(t, S.t0 + 0.12), C.ink); if (a) big("€50", 1040, 565, 120, C.yellow, a); }); panel(1040, 755, 640, 240, "YOU PLAY WITH", t, pop(t, S.t0 + 0.2), b ? C.green : C.ink3); if (b) { big("€100", 1040, 850, 130, "#7FD3A2", b); coupon(1290, 670, 170, 0.1, b); } EX(330, 830); } });
  OP({ at: "a3", sec: 1, mood: 5, head: ["ONE STATE.", "ONE YEAR."], sfx: () => [[wt("a3", "Pennsylvania"), "pop"], [wt("a3", "281"), "hit"]],
    draw: (t, S) => { const n = cu("a3", "about"); panel(755, 520, 1240, 400, "ONLINE SPORTS PROMOTIONS, PENNSYLVANIA 2025", t, pop(t, S.t0 + 0.02)); /* $m per month, PGCB */ const M = [32.8, 26.5, 22.2, 19.3, 16.6, 15.6, 11.6, 17.4, 42.0, 31.2, 27.1, 19.0]; for (let i = 0; i < 12; i++) { const h = M[i] * 6 * clamp(pop(t, S.t0 + 0.2 + i * 0.09)); if (h > 1) { rr(190 + i * 96, 690 - h, 64, h, 6); pfill(i === 8 ? C.red : C.amber, 0.3, 0.06); lab("JFMAMJJASOND"[i], 222 + i * 96, 714, 24, C.ink2); } } jit(t, 61, 2, () => { pcard(755, 800, 900, 160, -0.008, C.ink, 18, 1); big(t < n ? "?" : "$" + Math.max(1, roll(t, n, 1, 281)) + " MILLION", 755, 848, 136, C.yellow, 1, 820); }); SRC("Pennsylvania Gaming Control Board monthly reports · InGame"); } });
  OP({ at: "a4", sec: 1, mood: 6, head: ["IT ONLY WORKS IF", "NEW MEANS NEW."], sfx: () => [[wt("a4", "really"), "pop"], [wt("a4", "gap"), "alert"]],
    draw: (t, S) => { const g = P(t, "a4", "gap"); door(1170, 600, 380, 540, t, pop(t, S.t0 + 0.02)); for (let i = 0; i < 6; i++) { const k = (t * 0.28 + i / 6) % 1, same = g ? 5 : i + 2; idc(lerp(90, 1130, k), 600 + 40 * Math.sin(k * 5), lerp(230, 130, k), 0.04 * Math.sin(k * 9), clamp(Math.sin(k * Math.PI) * 4), g ? "NEW?" : "NEW!", g ? "#FBE0D8" : C.card, same); } if (g) block("THE GAP", 1170, 700, 72, C.red, g, -0.04); } });
  OP({ at: "a5", sec: 1, mood: 7, head: ["HONEST PLAYERS", "PAY FOR IT."], sfx: () => [[wt("a5", "fake"), "pop"], [wt("a5", "cut"), "snap"], [wt("a5", "less"), "drain"]],
    draw: (t, S) => { const f = P(t, "a5", "fake"), k = inOut(seg(t, cu("a5", "cut"), cu("a5", "cut") + 0.7)); panel(410, 590, 600, 480, "NEW CUSTOMERS", t, pop(t, S.t0 + 0.02)); for (let i = 0; i < 6; i++) { const bad = f && i > 1; idc(215 + (i % 3) * 195, 520 + Math.floor(i / 3) * 170, 170, 0.012 * Math.sin(t * 3 + i), pop(t, S.t0 + 0.05 + i * 0.05), bad ? "FAKE" : "REAL", bad ? "#FBE0D8" : C.card, i + 2); } arrow(730, 590, 830, 590, t, 1); coupon(1120, 570, lerp(500, 210, k), 0.03 * Math.sin(t * 3), pop(t, S.t0 + 0.1)); lab(k > 0.5 ? "next year's offer" : "this year's offer", 1120, 780, 36); if (on(t, "a5", "less")) block("LESS FOR EVERYONE", 1120, 850, 62, C.red, P(t, "a5", "less")); EX(200, 860); } });

  // ================= 2 HOW ONE BECOMES FIFTY =================
  OP({ at: "b1", sec: 2, mood: 2, head: ["THREE THINGS", "THEY NEED."], sfx: () => [[wt("b1", "three"), "hit"]],
    draw: (t, S) => { [["NAMES", (x) => idc(x, 610, 260, 0.02 * Math.sin(t * 3), 1, "", C.card, 3)], ["PHONE NUMBERS", (x) => { simCard(x - 60, 620, 120, -0.1, 1); simCard(x + 60, 620, 120, 0.08, 1, C.blue); }], ["A WAY OUT", (x) => wallet(x, 620, 260, t, 1)]].forEach(([s, f], i) => { const x = 300 + i * 455, k = pop(t, S.t0 + 0.02 + i * 0.35); if (k > 0) { panel(x, 600, 400, 440, s, t, k); f(x); stepBadge(i + 1, x - 185, 385, true, k, 36); } }); } });
  OP({ at: "b2", sec: 2, mood: 3, head: ["1. NAMES.", "STOLEN, BORROWED, RENTED."], sfx: () => [[wt("b2", "stolen"), "alert"], [wt("b2", "borrow"), "pop"], [wt("b2", "pay"), "pop"]],
    draw: (t, S) => { [["STOLEN", "stolen", C.red, 4], ["FROM FAMILY", "borrow", C.amber, 5], ["PAID FOR", "pay", C.lilac, 6]].forEach(([s, w, c, sd], i) => { const k = P(t, "b2", w), x = 300 + i * 455; panel(x, 600, 400, 440, k ? s : "?", t, pop(t, S.t0 + 0.02 + i * 0.06), k ? c : C.ink3); idc(x, 580, 290, 0.02 * Math.sin(t * 3 + i), 1, "", k && !i ? "#FBE0D8" : C.card, sd); if (k && i === 0) block("BOUGHT ONLINE", x, 745, 44, C.red, k); if (k && i === 1) lab("“can I use your name?”", x, 755, 29); if (k && i === 2) { coin(x - 50, 745, 34, k); coin(x + 10, 745, 34, k); coin(x + 70, 745, 34, k); } }); SRC("Sift · Fingerprint, multi-accounting guides"); } });
  OP({ at: "b3", sec: 2, mood: 4, head: ["THE INDUSTRY WORD:", "“GNOMING”."], sfx: () => [[wt("b3", "gnoming"), "chime"]],
    draw: (t, S) => { const g = P(t, "b3", "gnoming"); for (let i = 0; i < 5; i++) gnome(230 + i * 262, 700 + 8 * Math.sin(t * 3 + i * 1.4), 1.25, t + i, pop(t, S.t0 + 0.03 + i * 0.1)); if (g) block("GNOMING", 755, 400, 110, C.green, g, -0.02); SRC("Fingerprint, “gnoming” and matched betting", g ? 1 : 0); } });
  OP({ at: "b4", sec: 2, mood: 5, head: ["2. PHONE NUMBERS,", "BY THE THOUSAND."], sfx: () => [[wt("b4", "code"), "pop"], [wt("b4", "rent"), "grains", 1]],
    draw: (t, S) => { const r = cu("b4", "rent"), c = P(t, "b4", "code"); phone(320, 600, 290, 520, -0.02, pop(t, S.t0 + 0.02), (w, h) => { txt("ENTER CODE", 0, -100, F.title(42), C.ink, "center"); for (let i = 0; i < 4; i++) { rr(-112 + i * 58, -50, 50, 70, 8); pfill("#FFFFFF", 0.3, 0.05); if (c) txt("4827"[i], -87 + i * 58, 2, F.title(44), C.red, "center"); } }); EX(320, 890); for (let i = 0; i < 40; i++) { const k = t > r ? pop(t, r + i * 0.03) : (i < 3 ? pop(t, S.t0 + 0.1 + i * 0.08) : 0); simCard(640 + (i % 10) * 78, 410 + Math.floor(i / 10) * 125, 58, (rnd(i) - 0.5) * 0.16, k, [C.amber, C.blue, C.lilac, C.green, C.rose][i % 5]); } if (t > r + 0.8) block("NUMBERS FOR RENT", 990, 880, 60, C.red, pop(t, r + 0.8)); } });
  OP({ at: "b5", sec: 2, mood: 7, head: ["EUROPOL, 2025:", "THE SIM CARD FARM."], sfx: () => [[wt("b5", "shut"), "stamp"], [wt("b5", "40,000"), "hit"], [wt("b5", "49"), "hit"]],
    draw: (t, S) => { const f = cu("b5", "40,000"), n = cu("b5", "49"), k = P(t, "b5", "more"); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = 235 + c * 347, y = 370 + r * 108; jit(t, 71 + r * 4 + c, 1, () => { ctx.save(); ctx.globalAlpha *= pop(t, S.t0 + 0.02 + (r * 4 + c) * 0.03); rr(x - 155, y - 44, 310, 88, 10); pfill("#4A5560", 0.8); for (let i = 0; i < 8; i++) { simCard(x - 122 + i * 35, y - 4, 26, 0, 1, [C.amber, C.blue, C.lilac, C.green][(i + r) % 4]); ctx.beginPath(); ctx.arc(x - 122 + i * 35, y + 32, 4, 0, 7); ctx.fillStyle = on(t, "b5", "shut") ? C.red : (Math.floor(t * 7) + i + c) % 3 ? C.green : C.yellow; ctx.fill(); } ctx.restore(); }); } jit(t, 85, 2, () => { pcard(k ? 420 : 755, 775, k ? 600 : 800, 190, -0.01, C.ink, 18, 1); big(t < f - 0.3 ? "?" : money(Math.max(1, roll(t, f - 0.3, 0.9, 40000))), k ? 420 : 755, 818, 126, C.yellow, 1, 540); lab("active SIM cards seized", k ? 420 : 755, 854, 27, "#FFFFFF"); }); if (k) jit(t, 86, 2, () => { pcard(1090, 775, 640, 190, 0.01, C.red, 18, k); big(t < n - 0.3 ? "?" : Math.max(1, roll(t, n - 0.3, 0.8, 49)) + " MILLION+", 1090, 818, 112, "#FFFFFF", k, 580); lab("online accounts created, all kinds", 1090, 854, 27, "#FFFFFF", k); }); SRC("Europol, Operation SIMCARTEL (Oct 2025) · Infosecurity Magazine"); } });
  OP({ at: "b6", sec: 2, mood: 6, head: ["3. A WAY OUT", "FOR THE MONEY."], sfx: () => [[wt("b6", "wins"), "tick"], [wt("b6", "flows"), "chime"]],
    draw: (t, S) => { const f = on(t, "b6", "flows"); for (let i = 0; i < 12; i++) { const x = 180 + (i % 3) * 190, y = 400 + Math.floor(i / 3) * 130; idc(x, y, 150, 0, pop(t, S.t0 + 0.02 + i * 0.03), "", C.card, i + 2); if (on(t, "b6", "wins")) lab("+€", x + 52, y + 40, 26, C.green, 1); if (f) { const k = (t * 0.6 + i * 0.17) % 1; coin(lerp(x + 60, 1130, k), lerp(y, 620, inOut(k)), 22, clamp(Math.sin(k * Math.PI) * 4)); } } wallet(1150, 610, 430, t, pop(t, S.t0 + 0.12), f ? "€" + money(Math.min(2500, Math.floor((t - cu("b6", "flows")) * 1900))) : "", f); if (on(t, "b6", "place")) block("ONE PLACE", 1150, 830, 70, C.red, P(t, "b6", "place")); EX(180, 885); } });
  OP({ at: "b7", sec: 2, mood: 5, head: ["50 FORMS BY HAND?", "SOFTWARE DOES IT."], sfx: () => [[wt("b7", "form,"), "tick"], [wt("b7", "fifty"), "pop"], [wt("b7", "software"), "grains", 1]],
    draw: (t, S) => { const a = cu("b7", "software"), fast = t > a, n = fast ? Math.min(50, 3 + Math.floor((t - a) * 26)) : 1 + Math.floor((t - S.t0) * 0.45), v = fast ? 9 : 1.1, q = ((t - S.t0) * v) % 1; panel(470, 600, 680, 520, "SIGN-UP FORM", t, pop(t, S.t0 + 0.02), fast ? C.red : C.ink); ["Name", "Birthday", "Phone", "Email"].forEach((l, i) => { const y = 435 + i * 105; lab(l, 175, y + 12, 32, C.ink2, 1, "left"); pcard(570, y, 420, 78, 0, "#FFFFFF", 8, 1); const w = 340 * clamp(q * 4 - i); if (w > 4) { rr(385, y - 13, w, 26, 6); pfill(fast ? C.red : C.ink3, 0); } }); jit(t, 171, fast ? 3 : 1, () => { pcard(1130, 560, 480, 340, 0.01, C.ink, 18, pop(t, S.t0 + 0.1)); big(String(n), 1130, 625, 220, C.yellow, 1, 420); lab("accounts opened", 1130, 695, 34, "#FFFFFF"); }); if (fast) block("RUN BY SOFTWARE", 1130, 820, 64, C.red, pop(t, a)); EX(1130, 895); } });

  // ================= 3 THE MATHS =================
  OP({ at: "c1", sec: 3, mood: 3, head: ["THE MATH.", "(AN EXAMPLE)"], sfx: () => [[wt("c2", "50"), "pop"], [wt("c2", "fifty"), "grains", 1], [wt("c2", "2,500"), "hit"]],
    draw: (t, S) => { const o = P(t, "c2", "One") || pop(t, S.t0 + 0.05), m = cu("c2", "fifty"), r = P(t, "c2", "2,500"); const mv = inOut(seg(t, m - 0.7, m - 0.2)); coupon(lerp(755, 300, mv), lerp(570, 520, mv), lerp(640, 380, mv), -0.04 + 0.015 * Math.sin(t * 3), o, "BONUS", "€50"); if (t > m - 0.2) { big("×", 570, 570, 130, C.red, pop(t, m - 0.2)); jit(t, 91, 1.5, () => { pcard(830, 520, 380, 240, 0.02, C.card, 18, pop(t, m - 0.1)); big("50", 830, 560, 150, C.yellow, pop(t, m - 0.1)); lab("accounts", 830, 612, 30, C.ink, pop(t, m - 0.1)); }); } else if (mv <= 0) lab("one account", 755, 800, 40); if (r) jit(t, 92, 3, () => { pcard(755, 775, 1000, 190, -0.01, C.red, 18, r); big("= €" + money(Math.max(1, roll(t, cu("c2", "2,500"), 0.35, 2500))), 755, 832, 170, "#FFFFFF", r); }); EX(1290, 895); } });
  OP({ at: "c3", sec: 3, mood: 5, head: ["TAKE AWAY", "THE LUCK."], sfx: () => [[wt("c3", "home"), "pop"], [wt("c3", "away", 0.5), "pop"], [wt("c3", "draw"), "pop"], [wt("c3", "wins"), "chime"]],
    draw: (t, S) => { const w = P(t, "c3", "always"), win = Math.floor(t * 1.5) % 3; [["HOME WINS", "home", C.blue], ["AWAY WINS", "Another", C.red], ["DRAW", "draw", C.amber]].forEach(([s, wd, c], i) => { const k = P(t, "c3", wd), x = 300 + i * 455; panel(x, 590, 400, 440, k ? s : "?", t, pop(t, S.t0 + 0.02 + i * 0.06), k ? c : C.ink3, w && win === i ? "#DDEBDD" : C.card); idc(x, 540, 230, 0, 1, "", C.card, 5 + i); if (k) { rr(x - 120, 645, 240, 78, 12); pfill(C.note, 0.4); lab("€20 bet", x, 696, 36, C.ink, k); } if (w && win === i) { check(x + 140, 460, 1.3, C.green, 1); coin(x, 768, 34, 1); } }); if (w) block("SOMEONE ALWAYS WINS", 755, 865, 62, C.green, w); EX(150, 330); } });
  OP({ at: "c4", sec: 3, mood: 6, head: ["THREE HAPPY CUSTOMERS?", "ONE PERSON."], sfx: () => [[wt("c4", "three"), "pop"], [wt("c4", "one"), "stamp"]],
    draw: (t, S) => { const k = seg(t, cu("c4", "one") - 0.1, cu("c4", "one") + 0.6), e = inOut(k); [0, 1, 2].forEach((i) => idc(lerp(300 + i * 455, 755 + (i - 1) * 16, e), lerp(560, 560 + (i - 1) * 12, e), lerp(330, 420, e), (i - 1) * 0.05 * e + 0.012 * Math.sin(t * 3 + i) * (1 - e), pop(t, S.t0 + 0.02 + i * 0.07), k < 0.2 ? "HAPPY" : "", k > 0.6 ? "#FBE0D8" : C.card, k > 0.6 ? 6 : 5 + i)); if (k >= 1) block("BETTING AGAINST HIMSELF", 755, 800, 80, C.red, pop(t, cu("c4", "one") + 0.6)); EX(200, 860); } });
  OP({ at: "c5", sec: 3, mood: 4, head: ["THE USUAL RULE:", "BET IT FIRST."], sfx: () => [[wt("c5", "rule"), "pop"], [wt("c5", "several"), "tick"], [wt("c5", "home"), "lock"]],
    draw: (t, S) => { const b = cu("c5", "several"), n = t > b ? Math.min(5, 1 + Math.floor((t - b) * 2.6)) : 0; coupon(300, 580, 400, -0.04 + 0.015 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "BONUS", "€50"); for (let i = 0; i < 5; i++) { const x = 600 + i * 112, k = i < n; jit(t, 181 + i, 1.2, () => pcard(x, 580, 98, 130, 0, k ? C.yellow : C.card, 12, pop(t, S.t0 + 0.08 + i * 0.05))); lab("BET", x, 570, 30, C.ink); if (k) check(x, 615, 0.6, C.green, 1); } arrow(1150, 580, 1205, 580, t, 1); lock(1310, 570, 2, C.green, pop(t, S.t0 + 0.2)); lab("your money", 1310, 760, 32); if (n >= 5) block("THEN IT'S YOURS", 830, 790, 66, C.green, pop(t, b + 1.6)); EX(300, 760); } });
  OP({ at: "c6", sec: 3, mood: 6, head: ["SLOWER.", "NOT STOPPED."], sfx: () => [[wt("c6", "slows"), "pop"], [wt("c6", "every"), "alert"]],
    draw: (t, S) => { const c = P(t, "c6", "every"), sp = 0.12 + (c ? 0.1 : 0); ctx.fillStyle = C.creamDk; ctx.fillRect(110, 760, 1290, 14); [0, 1, 2].forEach((i) => { const x = 330 + i * 425; panel(x, 540, 370, 340, ["HOME", "AWAY", "DRAW"][i], t, pop(t, S.t0 + 0.02 + i * 0.06), c ? [C.blue, C.red, C.amber][i] : C.ink3); idc(x, 550, 230, 0.012 * Math.sin(t * 3 + i), 1, c ? "ME" : "", c ? "#FBE0D8" : C.card, 6); }); const k = ((t - S.t0) * sp) % 1; for (let i = 0; i < 3; i++) coin(150 + 1200 * ((k + i * 0.07) % 1), 735, 30, 1); if (c) block("EVERY SIDE COVERED", 755, 850, 70, C.red, c); EX(180, 850); } });

  // ================= 4 THE LINE =================
  OP({ at: "d1", sec: 4, mood: 8, head: ["USING A BONUS WELL", "ISN'T FRAUD."], sfx: () => [[wt("d1", "isn't"), "chime"], [wt("d2", "account"), "pop"], [wt("d2", "name"), "pop"], [wt("d2", "rules"), "pop"]],
    draw: (t, S) => { const n = t0("d2") - 0.2; idc(360, 600, 460, -0.02 + 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "YOU", C.note, 4); coupon(480, 760, 210, 0.08, pop(t, S.t0 + 0.15)); [["ONE PERSON", "One"], ["ONE ACCOUNT", "account."], ["YOUR OWN NAME", "own"], ["FOLLOW THE RULES", "rules."]].forEach(([s, w], i) => { const k = i ? P(t, "d2", w) : (t > n ? pop(t, n + 0.1) : 0), y = 395 + i * 125; jit(t, 101 + i, 1.2, () => pcard(1060, y, 620, 104, 0, k ? "#DDEBDD" : C.card, 14, pop(t, S.t0 + 0.12 + i * 0.06))); if (k) { lab(s, 790, y + 15, 42, C.ink, k, "left"); check(1320, y, 0.95, C.green, k); } }); if (on(t, "d2", "smart")) block("SMART CUSTOMER", 1060, 875, 60, C.green, P(t, "d2", "smart")); } });
  OP({ at: "d3", sec: 4, mood: 7, head: ["WHERE IT", "CROSSES THE LINE."], sfx: () => [[wt("d3", "crosses"), "alert"], [wt("d3", "identity"), "pop"], [wt("d3", "many"), "pop"], [wt("d3", "crime"), "stamp"]],
    draw: (t, S) => { ctx.save(); ctx.setLineDash([34, 22]); ctx.lineDashOffset = -t * 30; ctx.lineWidth = 14; ctx.strokeStyle = C.red; ctx.beginPath(); ctx.moveTo(560, 320); ctx.lineTo(560, 880); ctx.stroke(); ctx.restore(); lab("FINE", 320, 370, 48, C.green); lab("FRAUD", 1000, 370, 48, C.red); const c = inOut(seg(t, cu("d3", "crosses"), cu("d3", "crosses") + 0.6)); idc(lerp(320, 330, c), 590, 330, -0.02, pop(t, S.t0 + 0.02), "YOU", C.note, 4); const a = P(t, "d3", "someone"), m = P(t, "d3", "many"), x = P(t, "d3", "crime"); if (a) { idc(800, 560, 300, 0.03, a, "NOT YOU", "#FBE0D8", 7); lab("someone else's identity", 800, 700, 28, C.ink, a); } if (m) { for (let i = 0; i < 6; i++) idc(1090 + (i % 3) * 120, 500 + Math.floor(i / 3) * 110, 110, 0, pop(t, cu("d3", "many") + i * 0.06), "", "#FBE0D8", i + 2); lab("pretending to be many", 1210, 700, 28, C.ink, m); } if (x) block("STOLEN DETAILS = CRIME", 1000, 820, 70, C.red, x); } });

  // ================= 5 WHY IT'S HARD =================
  OP({ at: "e1", sec: 5, bg: "rose", mood: 6, head: ["WHY NOT JUST", "BLOCK THEM?"], sfx: () => [[t0("e1"), "hit"], [wt("e1", "block"), "stamp"]],
    draw: (t, S) => { five(t, S.t0 + 0.04, 470, C.card, 230); five(t, S.t0 + 0.2, 660, C.card, 230); const b = P(t, "e1", "block"); if (b) block("BLOCK?", 755, 570, 170, C.red, b, -0.05); } });
  OP({ at: "e2", sec: 5, bg: "rose", mood: 7, head: ["ALONE, EACH ONE", "LOOKS NORMAL."], sfx: () => [[wt("e2", "name"), "tick"], [wt("e2", "birthday"), "tick"], [wt("e2", "works"), "tick"], [wt("e2", "deposit"), "tick"]],
    draw: (t, S) => { idc(370, 600, 480, -0.02 + 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "NORMAL", C.card, 5); [["Real name", "name."], ["Real birthday", "birthday."], ["Working phone number", "works."], ["Small deposit", "deposit,"], ["A few bets", "bets."]].forEach(([s, w], i) => { const k = P(t, "e2", w), y = 380 + i * 105; jit(t, 111 + i, 1.1, () => pcard(1070, y, 640, 90, 0, k ? "#FFFFFF" : C.card, 12, pop(t, S.t0 + 0.1 + i * 0.05))); if (k) { lab(s, 790, y + 13, 38, C.ink, k, "left"); check(1345, y, 0.8, C.green, k); } }); } });
  OP({ at: "e3", sec: 5, bg: "rose", mood: 6, head: ["LOOK AT WHAT", "CONNECTS THEM."], sfx: () => [[wt("e3", "nothing"), "pop"], [wt("e3", "connects"), "snap"]],
    draw: (t, S) => { const PT = [[230, 430], [230, 720], [520, 590], [820, 420], [820, 760], [1110, 590], [1330, 410], [1330, 740]], k = seg(t, cu("e3", "connects"), cu("e3", "connects") + 1.2) * 9; [[0, 2], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5], [5, 6], [5, 7], [0, 3]].forEach(([a, b], i) => { const A = PT[a], B = PT[b]; string(A[0], A[1], B[0], B[1], k - i, C.red, 8); }); PT.forEach(([x, y], i) => idc(x, y, 190, (rnd(i) - 0.5) * 0.1, pop(t, S.t0 + 0.03 + i * 0.05), "", C.card, i + 2)); if (!on(t, "e3", "connects")) lens(520 + 30 * Math.sin(t * 3), 590, 100, 0.7); } });

  // ================= 6 FIVE SIGNS =================
  OP({ at: "f1", sec: 6, mood: 8, head: ["FIVE SIGNS THAT", "50 ARE REALLY ONE."], sfx: () => [[wt("f1", "five"), "hit"], [wt("f1", "one"), "chime"]],
    draw: (t, S) => { SG.forEach((s, i) => { const y = 370 + i * 112, k = pop(t, S.t0 + 0.05 + i * 0.13); if (k > 0) { jit(t, 121 + i, 1.2, () => pcard(755, y, 900, 98, (i % 2 ? 1 : -1) * 0.006, C.card, 14, k)); stepBadge(i + 1, 350, y, true, k, 34); big(["SAME DEVICE", "SAME RHYTHM", "MIRROR BETS", "SAME WAY OUT", "THEY VANISH"][i], 790, y + 26, 66, i % 2 ? "#FFFFFF" : C.yellow, k); } }); } });
  OP({ at: "f2", sec: 6, mood: 9, head: ["1. THE SAME", "DEVICE."], sfx: () => [[wt("f2", "name"), "pop"], [wt("f2", "email"), "pop"], [wt("f2", "phone"), "alert"]],
    draw: (t, S) => { signs(t, 0); const p = P(t, "f2", "phone"); phone(755, 650, 240, 430, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), (w, h) => { txt("DEVICE", 0, -10, F.title(46), C.ink, "center"); txt("#7F2A", 0, 56, F.title(56), C.red, "center"); }); [["NEW NAME", "name,", 270, 540], ["NEW EMAIL", "email,", 270, 760], ["NEW NAME", "name,", 1240, 540], ["NEW EMAIL", "email,", 1240, 760]].forEach(([s, w, x, y], i) => { const k = P(t, "f2", w); if (k) { box(x, y, 330, 130, s, "", t, k, 0, C.note); if (p) string(x + (x < 755 ? 165 : -165), y, x < 755 ? 640 : 870, 600 + (i % 2) * 100, p, C.red, 7); } }); if (p) block("SAME PHONE", 755, 885, 60, C.red, p); } });
  OP({ at: "f3", sec: 6, mood: 8, head: ["2. THE SAME", "RHYTHM."], sfx: () => ["sign", "claim", "bet", "out"].map((w) => [wt("f3", w), "tick"]).concat([[wt("f3", "speed"), "alert"]]),
    draw: (t, S) => { signs(t, 1); const ST = [["SIGN UP", "sign", C.lilac], ["CLAIM", "claim", C.yellow], ["BET", "bet,", C.blue], ["CASH OUT", "out.", C.red]]; for (let r = 0; r < 4; r++) { const y = 460 + r * 110; idc(180, y, 130, 0, pop(t, S.t0 + 0.03 + r * 0.06), "", C.card, r + 3); ctx.fillStyle = C.creamDk; ctx.fillRect(270, y - 3, 1090, 6); ST.forEach(([s, w, c], i) => { const k = r === 0 ? P(t, "f3", w) : P(t, "f3", "Every") ? pop(t, cu("f3", "Every") + r * 0.12 + i * 0.08) : 0; if (k) { const x = 400 + i * 285; ctx.save(); ctx.globalAlpha *= clamp(k); arrive(k, x, y); rr(x - 110, y - 36, 220, 72, 12); pfill(c, 0.5); ctx.restore(); lab(s, x, y + 11, 32, C.ink, k); } }); } if (on(t, "f3", "speed")) block("SAME ORDER, SAME SPEED", 815, 890, 56, C.red, P(t, "f3", "speed")); } });
  OP({ at: "f4", sec: 6, mood: 9, head: ["3. MIRROR", "BETS."], sfx: () => [[wt("f4", "Mirror"), "pop"], [wt("f4", "opposite"), "snap"], [wt("f4", "minutes"), "alert"]],
    draw: (t, S) => { signs(t, 2); const o = P(t, "f4", "opposite"), m = P(t, "f4", "minutes"); [[380, "HOME WINS", C.blue, "14:02", 3], [1130, "AWAY WINS", C.red, "14:05", 6]].forEach(([x, s, c, tm, sd], i) => { panel(x, 640, 520, 440, "ACCOUNT " + "AB"[i], t, pop(t, S.t0 + 0.02 + i * 0.06), o ? c : C.ink); idc(x, 580, 220, 0, 1, "", C.card, sd); if (o) { rr(x - 180, 680, 360, 80, 12); pfill(C.note, 0.4); lab(s, x, 733, 40, C.ink, o); } if (m) big(tm, x, 840, 76, C.yellow, m); }); ctx.save(); ctx.setLineDash([18, 14]); ctx.lineWidth = 8; ctx.strokeStyle = C.ink3; ctx.beginPath(); ctx.moveTo(755, 430); ctx.lineTo(755, 860); ctx.stroke(); ctx.restore(); if (o) block("SAME MATCH", 755, 560, 46, C.green, o, 0); EX(755, 885); } });
  OP({ at: "f5", sec: 6, mood: 10, head: ["4. THE SAME", "WAY OUT."], sfx: () => [[wt("f5", "names"), "pop"], [wt("f5", "wallet"), "stamp"]],
    draw: (t, S) => { signs(t, 3); const w = P(t, "f5", "lands"); ["ANNA", "SAM", "ALEX", "MIA"].forEach((n, i) => { const y = 460 + i * 118; idc(260, y, 170, 0, pop(t, S.t0 + 0.03 + i * 0.06), n, C.card, i + 2); if (w) { arrow(370, y, 880, lerp(y, 650, 0.8), t, w, false, C.red, 6); const k = (t * 0.8 + i * 0.25) % 1; coin(lerp(380, 880, k), lerp(y, lerp(y, 650, 0.8), k), 24, clamp(Math.sin(k * Math.PI) * 4)); } }); wallet(1130, 650, 440, t, pop(t, S.t0 + 0.1), "", w > 0); if (on(t, "f5", "wallet")) block("ONE WALLET", 1130, 860, 66, C.red, P(t, "f5", "wallet")); EX(560, 890); } });
  OP({ at: "f6", sec: 6, mood: 8, head: ["5. THEY", "VANISH."], sfx: () => [[wt("f6", "vanish"), "drain"], [wt("f6", "nobody"), "pop"]],
    draw: (t, S) => { signs(t, 4); const v = cu("f6", "vanish"); for (let i = 0; i < 24; i++) { const x = 195 + (i % 8) * 160, y = 480 + Math.floor(i / 8) * 130, g = 1 - 0.86 * seg(t, v + i * 0.03, v + 0.4 + i * 0.03); ctx.save(); ctx.globalAlpha *= g; idc(x, y, 138, 0, pop(t, S.t0 + 0.02 + i * 0.015), "", C.card, i + 1); ctx.restore(); } if (on(t, "f6", "nobody")) block("LAST LOGIN: DAY 2", 755, 620, 90, C.ink2, P(t, "f6", "nobody"), -0.02); EX(200, 880); } });
  OP({ at: "f7", sec: 6, mood: 10, head: ["ALL FIVE TOGETHER:", "ONE PERSON."], sfx: () => [[wt("f7", "together"), "snap"], [wt("f7", "one"), "hit"], [wt("f7", "names"), "stamp"]],
    draw: (t, S) => { const o = P(t, "f7", "one"), k = seg(t, cu("f7", "together") - 0.2, cu("f7", "together") + 1); SG.forEach((s, i) => { const x = 195 + i * 280; if (k * 5 > i) string(x, 385, 755, 560, clamp(k * 5 - i), C.red, 8); jit(t, 191 + i, 1.2, () => pcard(x, 345, 262, 84, 0, C.yellow, 12, pop(t, S.t0 + 0.02 + i * 0.07))); lab(s, x + 14, 358, 32, C.ink); stepBadge(i + 1, x - 122, 314, true, 1, 24); }); for (let i = 0; i < 16; i++) { const a0 = i / 16 * 6.283 + t * 0.25, R = lerp(1, 0.72, o ? 1 : 0); idc(755 + Math.cos(a0) * 520 * R, 665 + Math.sin(a0) * 150 * R, 120, 0, pop(t, S.t0 + 0.05 + i * 0.03), "", o ? "#FBE0D8" : C.card, i + 1); } idc(755, 660, 360, -0.02, o ? o : pop(t, S.t0 + 0.1), o ? "1 PERSON" : "?", o ? C.note : C.card, 4); if (on(t, "f7", "names")) block("50 NAMES", 755, 850, 70, C.red, P(t, "f7", "names")); } });

  // ================= 7 BEING FAIR =================
  OP({ at: "g1", sec: 7, mood: 5, head: ["HONEST PEOPLE CAN", "LOOK LIKE THIS TOO."], sfx: () => [[wt("g2", "laptop"), "pop"], [wt("g2", "Wi-Fi"), "pop"], [wt("g2", "lose"), "alert"]],
    draw: (t, S) => { const l = P(t, "g2", "Two"), w = P(t, "g2", "Students"); panel(400, 600, 580, 460, l ? "TWO BROTHERS, ONE LAPTOP" : "?", t, pop(t, S.t0 + 0.02), l ? C.amber : C.ink3); jit(t, 131, 1.2, () => { rr(270, 490, 260, 160, 12); pfill(C.ink, 0.8); rr(284, 504, 232, 130, 5); pfill(C.blue, 0); poly([[240, 660], [560, 660], [590, 700], [210, 700]]); pfill("#8D98A3", 0.6); }); if (l) { idc(300, 770, 150, -0.04, l, "", C.card, 3); idc(490, 770, 150, 0.04, l, "", C.card, 4); } panel(1110, 600, 580, 460, w ? "ONE BUILDING, ONE WI-FI" : "?", t, pop(t, S.t0 + 0.08), w ? C.amber : C.ink3); jit(t, 132, 1.2, () => { rr(970, 520, 280, 290, 8); pfill("#B9A08A", 0.9); for (let i = 0; i < 12; i++) { rr(995 + (i % 4) * 60, 540 + Math.floor(i / 4) * 85, 42, 56, 4); pfill((Math.floor(t * 1.5) + i * 3) % 5 ? C.yellow : C.ink2, 0.1, 0.05); } }); if (w) for (let j = 0; j < 3; j++) { ctx.save(); ctx.globalAlpha = Math.floor(t * 4) % 4 > j ? 1 : 0.3; ctx.lineWidth = 9; ctx.strokeStyle = C.red; ctx.beginPath(); ctx.arc(1110, 510, 18 + j * 20, Math.PI * 1.25, Math.PI * 1.75); ctx.stroke(); ctx.restore(); } if (on(t, "g2", "lose")) block("DON'T BLOCK REAL CUSTOMERS", 755, 875, 58, C.red, P(t, "g2", "lose")); } });
  OP({ at: "g3", sec: 7, mood: 9, head: ["DON'T ACT ON ONE.", "ADD THEM UP."], sfx: () => [[wt("g3", "nothing"), "pop"], [wt("g3", "closer"), "pop"], [wt("g3", "Hold"), "lock"], [wt("g3", "ask"), "chime"]],
    draw: (t, S) => { [["1 SIGN", "One", "DO NOTHING", "nothing.", C.green, 1], ["2 SIGNS", "Two?", "LOOK CLOSER", "closer", C.amber, 2], ["4 OR 5", "Four", "HOLD, AND ASK", "Hold", C.red, 5]].forEach(([s, w, r, w2, c, n], i) => { const y = 420 + i * 175, a = i ? P(t, "g3", w) : (t > cu("g3", "add") ? P(t, "g3", "sign?") : 0), k = P(t, "g3", w2); jit(t, 141 + i, 1.2, () => pcard(755, y, 1240, 150, 0, C.card, 16, pop(t, S.t0 + 0.02 + i * 0.07))); for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.arc(200 + j * 62, y, 23, 0, 7); pfill(a && j < n ? c : C.creamDk, 0.4); } lab(s, 570, y + 15, 44, a ? C.ink : C.ink3, 1, "left"); if (k) block(r, 1110, y, 60, c, k, 0); }); } });
  OP({ at: "g4", sec: 7, mood: 11, head: ["FIX THE OFFER,", "NOT JUST THE FILTER."], sfx: () => [[wt("g4", "small"), "snap"], [wt("g4", "rules"), "pop"], [wt("g4", "less"), "chime"]],
    draw: (t, S) => { const s = cu("g4", "small"), r = P(t, "g4", "rules"), k = inOut(seg(t, s, s + 0.7)); if (k < 1) coupon(420, 590, lerp(520, 300, k), 0.02 * Math.sin(t * 3), pop(t, S.t0 + 0.02) * (1 - k)); for (let i = 0; i < 5; i++) if (k > 0) { ctx.fillStyle = C.ink2; const x = 170 + i * 118, h = 60 + i * 62; ctx.save(); ctx.globalAlpha *= k; rr(x - 52, 800 - h, 104, h, 8); pfill([C.lilac, C.blue, C.teal, C.green, C.amber][i], 0.5); ctx.restore(); coupon(x, 760 - h - 10 * Math.sin(t * 3 + i), 100, 0, k); } if (k >= 1) lab("small steps", 410, 860, 34); doc(1100, 590, 480, 480, 0.015, r ? "THE RULES" : "PAGES OF RULES", pop(t, S.t0 + 0.08)); if (r) { ["1. One account each", "2. Bet it 5 times", "3. Then it's yours"].forEach((q, i) => { pcard(1100, 540 + i * 88, 430, 72, 0, "#FFFFFF", 8, pop(t, cu("g4", "rules") + i * 0.15)); lab(q, 910, 552 + i * 88, 30, C.ink, pop(t, cu("g4", "rules") + i * 0.15), "left"); }); EX(1300, 850); } if (on(t, "g4", "less")) block("LESS TO STEAL", 755, 880, 62, C.green, P(t, "g4", "less")); } });
  OP({ at: "g5", sec: 7, mood: 9, head: ["CATCH IT BEFORE", "THE MONEY LEAVES."], sfx: () => [[wt("g5", "before"), "lock"], [wt("g5", "gone"), "alert"]],
    draw: (t, S) => { const b = P(t, "g5", "before"), g = P(t, "g5", "gone"), k = inOut(seg(t, S.t0 + 0.2, cu("g5", "gone"))); ctx.fillStyle = C.ink3; ctx.fillRect(170, 604, 1150, 12); [["SIGN UP", 200], ["CLAIM", 500], ["BET", 800], ["PAID OUT", 1230]].forEach(([s, x], i) => { ctx.beginPath(); ctx.arc(x, 610, 26, 0, 7); pfill(i === 3 && g ? C.red : C.card, 0.6); lab(s, x, 690, 36, i === 3 && g ? C.red : C.ink); }); ctx.save(); ctx.lineWidth = 10; ctx.strokeStyle = C.red; ctx.restore(); coin(lerp(200, g ? 1230 : 1000, k), 610, 46, g ? Math.max(0, 1 - (t - cu("g5", "gone")) * 2) : 1); if (b) { lock(1010, 470, 1.7, C.green, b); block("STOP IT HERE", 1010, 790, 66, C.green, b); } if (g) block("TOO LATE", 1260, 480, 60, C.red, g, 0.03); if (!b) clock(420, 440, 80, t, pop(t, S.t0 + 0.02), C.red, 3); } });

  // ================= 8 WARNING + VERDICT =================
  OP({ at: "h1", sec: 8, bg: "rose", mood: 7, head: ["SOMEONE OFFERS CASH", "FOR YOUR NAME?"], sfx: () => [[wt("h1", "cash"), "chime"], [wt("h1", "no"), "stamp"]],
    draw: (t, S) => { const n = P(t, "h1", "no."); phone(420, 600, 360, 570, -0.02, pop(t, S.t0 + 0.02), (w, h) => { ctx.fillStyle = C.lilac; ctx.fillRect(-w / 2, -h / 2, w, 100); txt("NEW MESSAGE", 0, -h / 2 + 82, F.title(38), C.ink, "center"); rr(-w / 2 + 22, -150, w - 60, 190, 20); pfill("#FFFFFF", 0.4, 0.05); txt("Easy €100!", -w / 2 + 44, -98, F.ui(700, 34), C.ink, "left"); txt("Open an account,", -w / 2 + 44, -48, F.ui(600, 28), C.ink2, "left"); txt("I do the rest.", -w / 2 + 44, -10, F.ui(600, 28), C.ink2, "left"); if (n) { rr(-10, 80, w / 2 - 14, 90, 20); pfill(C.red, 0.4); txt("NO.", 72, 142, F.title(54), "#FFFFFF", "center"); } }); idc(1090, 540, 420, 0.03 + 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.08), "YOU", C.note, 5); [0, 1, 2].forEach((i) => coin(990 + i * 100, 760 + 6 * Math.sin(t * 4 + i), 44, P(t, "h1", "cash"))); if (n) cross(1090, 760, 90, n); EX(420, 905); } });
  OP({ at: "h2", sec: 8, bg: "rose", mood: 6, head: ["YOUR NAME IS ON", "EVERYTHING AFTER."], sfx: () => [[wt("h2", "next"), "alert"], [wt("h2", "mule"), "stamp"]],
    draw: (t, S) => { const m = P(t, "h2", "mule"), nx = P(t, "h2", "everything"); idc(330, 580, 420, -0.02, pop(t, S.t0 + 0.02), "YOU", C.note, 5); [["BETS", 0], ["DEPOSITS", 1], ["STOLEN MONEY", 2]].forEach(([s, i]) => { const k = nx ? pop(t, cu("h2", "everything") + i * 0.22) : 0, y = 380 + i * 148; if (k) { string(545, 580, 830, y, k, C.red, 7); box(1040, y, 420, 130, s, "", t, k, i === 2); } }); if (m) block("“MULE ACCOUNT”", 755, 838, 84, C.red, m, -0.02); SRC("UK Gambling Commission, via Malwarebytes (Jul 2026)", m ? 1 : 0); } });
  OP({ at: "h3", sec: 8, bg: "rose", mood: 12, head: ["CAN ONE BECOME 50?", "FOR A WHILE."], sfx: () => [[wt("h3", "Yes"), "hit"], [wt("h3", "one,"), "snap"], [wt("h3", "trail"), "chime"]],
    draw: (t, S) => { const m = on(t, "h3", "move"), tr = seg(t, cu("h3", "leave"), cu("h3", "trail") + 0.4); for (let i = 0; i < 50; i++) { const c = i % 10, r = Math.floor(i / 10), dx = m ? 40 * Math.sin((t - cu("h3", "move")) * 4) : 8 * Math.sin(t * 2 + i * 1.7), x = 330 + c * 94 + dx, y = 380 + r * 84; idc(x, y, 80, 0, pop(t, S.t0 + 0.02 + i * 0.012), "", m ? "#FBE0D8" : C.card, i + 1); } if (tr > 0) { ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 16; ctx.lineCap = "round"; ctx.setLineDash([2, 34]); ctx.beginPath(); ctx.moveTo(150, 850); ctx.lineTo(lerp(150, 1360, tr), 850 - 26 * Math.sin(tr * 6)); ctx.stroke(); ctx.restore(); } if (on(t, "h3", "trail")) block("ONE CLEAR TRAIL", 755, 850, 76, C.red, P(t, "h3", "trail")); } });

  // ================= 9 NEXT =================
  OP({ at: "z1", sec: 9, mood: 13, head: ["EPISODE 4:", "STOLEN CARDS."], sfx: () => [[wt("z1", "cards"), "pop"], [wt("z1", "leak"), "alert"]],
    draw: (t, S) => { file(2, 400, 610, 520, t, pop(t, S.t0 + 0.02), { hot: true }); block("EPISODE 4", 262, 358, 88, C.red, pop(t, S.t0 + 0.2), -0.04); payCard(1060, 520, 430, -0.05 + 0.02 * Math.sin(t * 3), t, pop(t, S.t0 + 0.1), C.blue, "YOURS"); const l = P(t, "z1", "leak"); clock(1240, 740, 90, t, pop(t, S.t0 + 0.2), l ? C.red : C.ink, 6); if (l) block("LEAKED", 980, 740, 84, C.red, l, -0.05); } });
  OP({ at: "z2", sec: 9, mood: 13, head: ["YOUR STRANGEST", "BONUS OFFER?"], sfx: () => [[wt("z2", "comments"), "pop"], [wt("z2", "subscribe"), "chime"]],
    draw: (t, S) => { [["FREE", "SOCKS"], ["WIN A", "GOAT"], ["BONUS", "PIZZA"]].forEach(([a, b], i) => coupon(300 + i * 455, 530 + 10 * Math.sin(t * 3 + i), 380, (i - 1) * 0.06, pop(t, S.t0 + 0.02 + i * 0.09), a, b)); lab("(made-up examples)", 755, 690, 28, C.ink2); const k = P(t, "z2", "Tell"), u = P(t, "z2", "subscribe"); if (k) block("TELL ME IN THE COMMENTS", 480, 800, 56, C.red, k); if (u) block("SUBSCRIBE", 1160, 800, 72, C.green, u, 0.02); lab("18+ · educational, not gambling advice", 755, 900, 26, C.ink2); } });
  OP({ at: "z3", sec: 9, bg: "terra", mood: 14, head: ["SOME FREE BETS", "END IN PRISON."], sfx: () => [[wt("z3", "prison"), "stamp"], [wt("z3", "prison") + 0.35, "chord"]],
    draw: (t, S) => { const p = P(t, "z3", "prison"); coupon(755, 540, 620, -0.03 + 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "FREE", "BET"); if (p) for (let i = 0; i < 6; i++) { ctx.save(); ctx.globalAlpha *= clamp(pop(t, cu("z3", "prison") + i * 0.04)); rr([470, 545, 620, 890, 965, 1040][i] - 10, 340, 20, 400, 7); pfill(C.ink, 0.8); ctx.restore(); } jit(t, 151, 1.5, () => { pcard(755, 815, 900, 120, -0.008, C.card, 18, pop(t, S.t0 + 0.3)); big("NEXT: STOLEN CARDS", 755, 842, 76, C.yellow, pop(t, S.t0 + 0.3), 840); }); lab("18+ · educational, not gambling advice · amounts and accounts on screen are examples", 755, 910, 24, "#FFF1E6"); } });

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

  const SURPRISE = [wt("i3", "36"), wt("a3", "281"), wt("b5", "49"), wt("c2", "2,500"), wt("e3", "connects"), wt("f2", "phone"), wt("h1", "no.")];
  const QUESTION = [["a1", t0("a1") + 0.3, t1("a1")], ["b1", t0("b1"), wt("b1", "fifty") + 0.4], ["e1", t0("e1"), t1("e1")], ["h3", t0("h3"), wt("h3", "players") + 0.4], ["z2", t0("z2"), wt("z2", "offered") + 0.4]].map((x) => [x[1] - 0.1, x[2] + 0.2]);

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
    const vt = t - t0("h3"), nod = vt > 0 && vt < 1.3 ? 3.2 * Math.sin(vt * Math.PI * 3) * (1 - vt / 1.3) : 0, lean = seg(t, t0("e1") - 0.2, t0("e1") + 0.3) * (1 - seg(t, t1("e1"), t1("e1") + 0.5));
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
