// Paper Cut, landscape (1920x1080) long-form explainer. Pure Canvas 2D, same look as the paper-cut reels:
// cream torn paper, Anton titles (white + yellow, black outline), two-word paper-strip captions with one red keyword,
// red seals, step badges, paper cards with drop shadows and grain, 12 fps boil, and the creator's Lottie host (bottom right).
// Contract: window.render(t), window.DUR, window.READY, window.EV, window.SCENES (k = music mood), window.CHAPTERS.
// Layout: badge + section strip y 30-90 · headline y 110-250 (x 110, left aligned) · stage x 90-1420, y 290-890
// · SOURCE strip y ~915 · captions y ~990 (centred on x 755) · host right column (x 1440-1900), feet at the bottom.
// This video: iGaming Fraud Files, episode 5: chargebacks, and the player who says it wasn't me. Values on screen marked "example" are illustrative.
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
  const SECTIONS = ["INTRO", "THE SAFETY NET", "HOW IT TRAVELS", "FRIENDLY FRAUD", "MANY ARE TRUE", "THE EVIDENCE", "STOP IT FIRST", "IF IT'S YOU", "THE ANSWER", "NEXT"];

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
  function building(cx, cy, s, col, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.scale(s, s); poly([[-54, -14], [0, -46], [54, -14]]); pfill(col, 0.6); [-38, -13, 13, 38].forEach((x) => { rr(x - 7, -10, 14, 40, 2); pfill(col, 0.3); }); rr(-54, 32, 108, 13, 3); pfill(col, 0.5); ctx.restore(); }
  // phone in a call; says = the speech card text
  function call(cx, cy, w, t, a, name, col, says = "") { if (a <= 0) return; phone(cx, cy, w, w * 1.7, 0.012 * Math.sin(t * 6), a, (pw, ph) => { ctx.fillStyle = col; ctx.fillRect(-pw / 2, -ph / 2, pw, pw * 0.3); txt("CALLING", 0, -ph / 2 + pw * 0.24, F.title(pw * 0.13), "#FFFFFF", "center"); txt(name, 0, -ph * 0.1, F.ui(700, pw * 0.105), C.ink, "center"); for (let i = 0; i < 9; i++) { const h = 10 + pw * 0.12 * Math.abs(Math.sin(t * 7 + i * 1.3)); rr(-pw * 0.3 + i * pw * 0.075 - 5, ph * 0.1 - h / 2, 10, h, 4); pfill(col, 0); } ctx.beginPath(); ctx.arc(0, ph * 0.32, pw * 0.12, 0, 7); pfill(C.red, 0.4); }); if (says) block(says, cx, cy + w * 0.98, w * 0.21, col, a, -0.02); }
  function bubble(s, x, y, px, a, col = C.card, tc = C.ink) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, x, y); ctx.font = F.title(px); const w = ctx.measureText(s).width + px * 0.9; rr(x - w / 2, y - px * 0.85, w, px * 1.6, px * 0.4); pfill(col, 0.8); poly([[x - 26, y + px * 0.7], [x + 14, y + px * 0.7], [x - 36, y + px * 1.2]]); pfill(col, 0); txt(s, x, y + px * 0.32, F.title(px), tc, "center"); ctx.restore(); }
  const EV5 = ["DEVICE", "PLACE", "LOGIN", "PLAY", "HISTORY"];
  function steps(t, cur, a = 1) { EV5.forEach((s, i) => { const x = 195 + i * 280, on2 = i === cur, d = i < cur; jit(t, 20 + i, on2 ? 2 : 0.7, () => { pcard(x, 336, 262, 74, 0, on2 ? C.yellow : d ? "#DDEBDD" : C.card, 12, a); }); lab(s, x + 14, 349, 31, on2 || d ? C.ink : C.ink3); stepBadge(i + 1, x - 122, 308, on2 || d, a, 22); }); }
  const row = (s, x, y, w, k, col = "#DDEBDD", px = 38) => { pcard(x, y, w, px * 2.3, 0, k ? col : "#FFFFFF", 10, 1); if (k) lab(s, x - w / 2 + 28, y + px * 0.35, px, C.ink, k, "left"); };

  // ================= COLD OPEN =================
  OP({ at: "i1", sec: 0, mood: 2, head: ["“IT WASN'T ME.”", "REALLY?"], sfx: () => [[wt("i1", "500"), "drain"], [wt("i1", "Monday,"), "pop"], [wt("i1", "wasn't"), "hit"]],
    draw: (t, S) => { const m = P(t, "i1", "Monday,"), w = P(t, "i1", "wasn't"); panel(410, 590, 600, 500, "FRIDAY NIGHT", t, 1, C.blue); big(on(t, "i1", "Friday.") ? "€0" : "€" + Math.max(0, 500 - Math.floor(clamp((t - S.t0) / 1.6) * 500)), 410, 625, 200, on(t, "i1", "Friday.") ? "#FF8A70" : C.yellow, 1, 520); lab("betting balance", 410, 720, 34); panel(1090, 590, 600, 500, "MONDAY", t, m || pop(t, S.t0 + 0.05), m ? C.red : C.ink3); if (m) { building(1090, 560, 1.9, C.ink2, m); lab("the bank", 1090, 690, 34, C.ink, m); } if (w) bubble("IT WASN'T ME", 1050, 780, 84, w, C.red, "#FFFFFF"); EX(410, 875); } });
  OP({ at: "i2", sec: 0, mood: 6, head: ["MONEY BACK.", "BUT WHO PAYS?"], sfx: () => [[wt("i2", "back."), "chime"], [wt("i2", "loses"), "drain"], [wt("i2", "quiet"), "pop"]],
    draw: (t, S) => { const l = P(t, "i2", "loses"), q = P(t, "i2", "quiet"); idc(330, 560, 420, -0.02 + 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "PLAYER", C.note, 5); door(1180, 580, 340, 500, t, pop(t, S.t0 + 0.05)); for (let i = 0; i < 6; i++) { const k = (t * 0.6 + i / 6) % 1; coin(lerp(1040, 500, k), 560 - 90 * Math.sin(k * 3.1), 40, clamp(Math.sin(k * Math.PI) * 4)); } big("+€500", 330, 780, 100, "#7FD3A2", P(t, "i2", "back.")); if (l) block("−€500", 1180, 700, 100, C.red, l); if (q) bubble("...", 560, 420, 90, q); EX(330, 880); } });
  OP({ at: "i3", sec: 0, mood: 5, head: ["TWO CALLS.", "THE SAME WORDS."], sfx: () => [[wt("i3", "wasn't"), "alert"], [wt("i3", "same."), "hit"]],
    draw: (t, S) => { const s = P(t, "i3", "same."); call(390, 555, 290, t, pop(t, S.t0 + 0.02), "Caller A", C.green, s ? "IT WASN'T ME" : ""); call(1110, 555, 290, t + 1, pop(t, S.t0 + 0.08), "Caller B", C.red, s ? "IT WASN'T ME" : ""); big("?", 750, 660, 260, C.yellow, 1); EX(750, 800); } });
  OP({ at: "i4", sec: 0, mood: 1, head: ["5 PIECES OF PROOF", "TELL THEM APART."], sfx: () => [[wt("i4", "reversed"), "snap"], [wt("i4", "alike"), "pop"], [wt("i4", "five"), "hit"]],
    draw: (t, S) => { const f = cu("i4", "five"), b = t > f; if (!b) { const r = P(t, "i4", "reversed"), al = P(t, "i4", "honest"); panel(440, 590, 560, 430, "THE PAYMENT", t, pop(t, S.t0 + 0.02)); big("€500", 440, 650, 160, C.yellow, 1); if (r) arrow(620, 740, 260, 740, t, r, true, C.red, 14); if (al) { idc(1090, 480, 360, -0.02, al, "HONEST?", C.card, 4); idc(1090, 720, 360, 0.02, al, "LYING?", C.card, 4); } else lens(1090 + 50 * Math.sin(t * 2), 590, 140, 0.7, pop(t, S.t0 + 0.1)); } else EV5.forEach((s, i) => { const x = 195 + i * 280, k = pop(t, f + i * 0.12); if (k) { jit(t, 41 + i, 1.4, () => pcard(x, 590, 262, 330, (i % 2 ? 1 : -1) * 0.015, i % 2 ? C.card : C.note, 16, k)); stepBadge(i + 1, x, 500, true, k, 46); lab(s, x, 660, 44, C.ink, k); } }); } });

  // ================= 1 WHAT IT IS =================
  OP({ at: "a1", sec: 1, mood: 3, head: ["WHAT IS", "A CHARGEBACK?"], sfx: () => [[wt("a1", "chargeback"), "chime"]],
    draw: (t, S) => { payCard(420, 590, 520, -0.04 + 0.015 * Math.sin(t * 3), t, pop(t, S.t0 + 0.01), C.blue, "€500"); const k = ((t - S.t0) * 0.7) % 1; arrow(1050, 520, 720, 520, t, 1, true, C.red, 14); building(1210, 590, 2.4, C.ink2, pop(t, S.t0 + 0.06)); coin(lerp(1050, 720, k), 660, 46, clamp(Math.sin(k * Math.PI) * 4)); } });
  OP({ at: "a2", sec: 1, mood: 4, head: ["A SAFETY NET", "FOR CARD PAYMENTS."], sfx: () => [[wt("a2", "safety"), "pop"], [wt("a2", "steals"), "alert"], [wt("a2", "never"), "pop"], [wt("a2", "back"), "chime"]],
    draw: (t, S) => { const s = P(t, "a2", "steals"), n = P(t, "a2", "never"), b = P(t, "a2", "back."); panel(360, 520, 500, 330, s ? "NUMBER STOLEN" : "?", t, pop(t, S.t0 + 0.03), s ? C.red : C.ink3); payCard(360, 540, 300, 0.02 * Math.sin(t * 3), t, 1, s ? C.red : C.blue, ""); panel(1120, 520, 500, 330, n ? "NOTHING ARRIVED" : "?", t, pop(t, S.t0 + 0.09), n ? C.amber : C.ink3); rr(1040, 480, 160, 140, 6); pfill("#C99B62", 0.8); rr(1108, 480, 26, 140, 2); pfill("#E8D3A6", 0); if (n) cross(1120, 550, 60, n); ctx.save(); ctx.strokeStyle = C.ink2; ctx.lineWidth = 5; const sag = 60 + 12 * Math.sin(t * 4); for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(180 + i * 104, 745); ctx.quadraticCurveTo(760, 745 + sag * 2, 240 + (11 - i) * 104, 745); ctx.stroke(); } ctx.restore(); if (b) block("MONEY BACK", 755, 850, 78, C.green, b); } });
  OP({ at: "a3", sec: 1, mood: 6, head: ["WITHOUT IT,", "YOU'RE ALONE."], sfx: () => [[wt("a3", "good"), "chime"], [wt("a3", "alone"), "alert"]],
    draw: (t, S) => { const al = P(t, "a3", "alone"); idc(755, 590, 440, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "YOU", C.note, 5); [["THIEF", 230, 460, "thief,"], ["THIEF", 230, 720, "thief,"], ["FAKE SHOP", 1280, 460, "fake"], ["FAKE SHOP", 1280, 720, "fake"]].forEach(([s, x, y, w], i) => { const k = P(t, "a3", w); if (k) { box(x, y, 290, 130, s, "", t, k, 1); arrow(x + (x < 755 ? 155 : -155), y, x < 755 ? 520 : 990, 590 + (y - 590) * 0.5, t, k, true, C.red, 9); } }); if (!al) { ctx.save(); ctx.strokeStyle = C.green; ctx.lineWidth = 16; ctx.setLineDash([40, 20]); ctx.lineDashOffset = -t * 60; ctx.beginPath(); ctx.ellipse(755, 590, 340, 230, 0, 0, 7); ctx.stroke(); ctx.restore(); lab("the safety net", 755, 865, 38, C.green); } } });
  OP({ at: "a5", sec: 1, mood: 4, head: ["YOUR BANK STANDS", "IN THE MIDDLE."], sfx: () => [[wt("a5", "safe"), "chime"], [wt("a5", "bank"), "pop"]],
    draw: (t, S) => { const b = P(t, "a5", "bank"); idc(290, 580, 370, -0.02, pop(t, S.t0 + 0.02), "YOU", C.note, 5); panel(1240, 580, 330, 360, "ONLINE SHOP", t, pop(t, S.t0 + 0.08)); big("€", 1240, 680, 190, C.yellow, 1); if (b) { panel(755, 580, 330, 400, "YOUR BANK", t, b, C.green); building(755, 610, 2, C.green, b); arrow(490, 580, 580, 580, t, b, true, C.green, 10); arrow(930, 580, 1065, 580, t, b, true, C.green, 10); } else arrow(490, 580, 1065, 580, t, 1, true, C.ink, 9); } });
  OP({ at: "a4", sec: 1, mood: 7, head: ["ONE YEAR,", "AROUND THE WORLD."], sfx: () => [[wt("a4", "261"), "hit"]],
    draw: (t, S) => { const n = cu("a4", "261"); for (let i = 0; i < 60; i++) { const x = 140 + (i % 15) * 88, y = 360 + Math.floor(i / 15) * 78, k = (t * 2 + i * 0.37) % 3 < 1.2; ctx.save(); ctx.globalAlpha *= pop(t, S.t0 + 0.02 + i * 0.006); rr(x - 34, y - 24, 68, 48, 7); pfill(k ? C.red : C.card, 0.4); ctx.restore(); lab("€ ↩", x, y + 10, 24, k ? "#FFFFFF" : C.ink2); } jit(t, 61, 2, () => { pcard(755, 770, 1100, 210, -0.008, C.ink, 18, 1); big(t < n ? "?" : Math.max(1, roll(t, n, 1, 261)) + " MILLION", 755, 832, 180, C.yellow, 1, 1000); }); SRC("Mastercard / Datos Insights estimate for 2025, via TechRadar"); } });

  // ================= 2 HOW IT TRAVELS =================
  const HOP = [["YOUR BANK", 480], ["CARD NETWORK", 840], ["CASINO'S BANK", 1200]];
  OP({ at: "b1", sec: 2, mood: 5, head: ["STEP ONE:", "THE PHONE CALL."], sfx: () => [[wt("b1", "tell"), "pop"], [wt("b1", "didn't"), "hit"]],
    draw: (t, S) => { call(430, 590, 330, t, pop(t, S.t0 + 0.02), "Your bank", C.blue); panel(1060, 480, 620, 240, "THE PAYMENT", t, pop(t, S.t0 + 0.08)); lab("CASINO", 800, 540, 52, C.ink, 1, "left"); big("€500", 1230, 550, 100, C.yellow, 1); const d = P(t, "b1", "didn't"); if (d) bubble("I DIDN'T MAKE THIS", 1050, 730, 92, d, C.red, "#FFFFFF"); EX(1060, 870); } });
  OP({ at: "b2", sec: 2, mood: 6, head: ["THE MONEY", "TRAVELS BACK."], sfx: () => [[wt("b2", "network."), "pop"], [wt("b2", "casino's"), "pop"], [wt("b2", "takes"), "drain"]],
    draw: (t, S) => { const c = [S.t0 + 0.1, cu("b2", "network."), cu("b2", "casino's")], tk = P(t, "b2", "takes"); HOP.forEach(([s, x], i) => { const k = t > c[i]; panel(x - 230, 520, 320, 280, s, t, pop(t, S.t0 + 0.02 + i * 0.07), k ? [C.blue, C.lilac, C.amber][i] : C.ink3); if (i === 1) payCard(x - 230, 545, 190, 0, t, 1, k ? C.lilac : C.ink3, ""); else building(x - 230, 545, 1.6, k ? [C.blue, 0, C.amber][i] : C.ink3, 1); if (i < 2) arrow(x - 65, 520, x - 28, 520, t, 1, true, C.ink, 7); }); door(1275, 560, 230, 380, t, pop(t, S.t0 + 0.25)); if (tk) { for (let i = 0; i < 5; i++) { const k = (t * 0.7 + i / 5) % 1; coin(lerp(1250, 220, k), 775, 36, clamp(Math.sin(k * Math.PI) * 4)); } block("MONEY PULLED BACK", 720, 860, 70, C.red, tk); } else { ctx.fillStyle = C.creamDk; ctx.fillRect(150, 770, 1180, 10); coin(lerp(200, 1200, ((t - S.t0) * 0.25) % 1), 775, 30, 1); } } });
  OP({ at: "b6", sec: 2, mood: 4, head: ["THREE COMPANIES", "BEFORE THE CASINO."], sfx: () => [[wt("b6", "three"), "hit"], [wt("b6", "casino"), "pop"]],
    draw: (t, S) => { const u = inOut(seg(t, S.t0 + 0.1, cu("b6", "hears"))); ["YOUR BANK", "CARD NETWORK", "CASINO'S BANK", "CASINO"].forEach((s, i) => { const x = 230 + i * 350, k = u * 3 >= i - 0.15; panel(x, 540, 310, 280, s, t, pop(t, S.t0 + 0.02 + i * 0.05), i === 3 ? C.red : k ? C.green : C.ink3); if (i < 3) stepBadge(i + 1, x, 565, k, 1, 60); else big(k ? "!" : "...", x, 630, 150, C.yellow, 1); }); ctx.fillStyle = C.creamDk; ctx.fillRect(230, 775, 1050, 12); bubble("NOT ME", lerp(230, 1280, u), 765, 44, 1, C.red, "#FFFFFF"); } });
  OP({ at: "b3", sec: 2, mood: 6, head: ["ACCEPT IT.", "OR FIGHT IT."], sfx: () => [[wt("b3", "Accept"), "pop"], [wt("b3", "fight"), "hit"], [wt("b3", "clock"), "alert"]],
    draw: (t, S) => { const a = P(t, "b3", "Accept"), f = P(t, "b3", "fight"), c = P(t, "b3", "clock"); panel(370, 580, 480, 420, "ACCEPT", t, pop(t, S.t0 + 0.02), a ? C.amber : C.ink3); big("−€500", 370, 640, 140, "#FF8A70", 1, 420); panel(920, 580, 480, 420, "FIGHT, WITH PROOF", t, pop(t, S.t0 + 0.08), f ? C.green : C.ink3); [0, 1, 2].forEach((i) => doc(800 + i * 120, 605 + 6 * Math.sin(t * 3 + i), 150, 210, (i - 1) * 0.08, "PROOF", 1)); clock(1300, 580, 105, t, pop(t, S.t0 + 0.14), c ? C.red : C.ink, c ? 12 : 4); if (c) block("DEADLINE", 1300, 760, 58, C.red, c); } });
  OP({ at: "b4", sec: 2, mood: 7, head: ["LOSE THE CASE,", "LOSE IT ALL."], sfx: () => [[wt("b4", "deposit"), "drain"], [wt("b4", "winnings"), "drain"], [wt("b4", "fee"), "stamp"]],
    draw: (t, S) => { [["THE DEPOSIT", "deposit,", "−€500"], ["PAID WINNINGS", "winnings", "−€200"], ["A FEE ON TOP", "fee", "+ FEE"]].forEach(([s, w, v], i) => { const k = P(t, "b4", w), x = 300 + i * 455; panel(x, 580, 400, 400, s, t, pop(t, S.t0 + 0.02 + i * 0.07), k ? C.red : C.ink3); if (k) big(v, x, 650, 130, "#FF8A70", k, 350); else coin(x, 620 + 6 * Math.sin(t * 4 + i), 70, 1); }); EX(300, 830); } });
  OP({ at: "b5", sec: 2, mood: 7, head: ["TOO MANY?", "THE NETWORK STEPS IN."], sfx: () => [[wt("b5", "many"), "grains", 1], [wt("b5", "fines"), "stamp"], [wt("b5", "worst"), "alert"]],
    draw: (t, S) => { const n = Math.min(24, Math.floor((t - S.t0) * 9)), f = P(t, "b5", "fines"), w = P(t, "b5", "worst"); for (let i = 0; i < n; i++) { const x = 200 + (i % 6) * 105 + (rnd(i) - 0.5) * 20, y = 790 - Math.floor(i / 6) * 95; pcard(x, y, 96, 78, (rnd(i + 5) - 0.5) * 0.2, "#FBE0D8", 6, pop(t, S.t0 + i / 9)); lab("↩", x, y + 14, 40, C.red); } gauge(1130, 610, 210, clamp(0.15 + (t - S.t0) * 0.2), 1, "CHARGEBACKS"); if (f) block("FINES", 1130, 760, 96, C.red, f); if (w) block("NO MORE CARD PAYMENTS", 1050, 870, 58, C.ink, w); SRC("Visa Acquirer Monitoring Program · Mastercard (rules)", f && !w ? 1 : 0); } });

  // ================= 3 FRIENDLY FRAUD =================
  OP({ at: "c1", sec: 3, mood: 3, head: ["A STRANGE NAME:", "FRIENDLY FRAUD."], sfx: () => [[wt("c1", "friendly"), "chime"]],
    draw: (t, S) => { const f = P(t, "c1", "friendly"); idc(755, 540, 560, 0.02 * Math.sin(t * 2.5), pop(t, S.t0 + 0.02), f ? "HELLO!" : "...", C.note, 5); if (f) block("“FRIENDLY FRAUD”", 755, 800, 130, C.green, f, -0.02); else lab("a false claim", 755, 790, 44); } });
  OP({ at: "c2", sec: 3, mood: 5, head: ["NOTHING", "WAS STOLEN."], sfx: () => [[wt("c2", "name"), "tick"], [wt("c2", "card"), "tick"], [wt("c2", "phone"), "tick"], [wt("c2", "Nothing"), "hit"]],
    draw: (t, S) => { [["REAL NAME", "name."], ["REAL CARD", "card."], ["REAL PHONE", "phone."]].forEach(([s, w], i) => { const x = 300 + i * 455, k = P(t, "c2", w); panel(x, 570, 400, 410, k ? s : "?", t, pop(t, S.t0 + 0.02 + i * 0.06), k ? C.green : C.ink3); if (i === 0) idc(x, 560, 270, 0.01 * Math.sin(t * 3), 1, "ME", C.note, 5); if (i === 1) payCard(x, 560, 290, 0.01 * Math.sin(t * 3 + 1), t, 1, C.blue, ""); if (i === 2) phone(x, 580, 130, 225, 0.02 * Math.sin(t * 3), 1, () => { txt("MINE", 0, 14, F.title(38), C.green, "center"); }); if (k) check(x + 140, 715, 1.2, C.green, k); }); if (on(t, "c2", "Nothing")) block("NOTHING STOLEN", 755, 855, 74, C.ink, P(t, "c2", "Nothing")); } });
  OP({ at: "c3", sec: 3, mood: 4, head: ["VISA'S NAME:", "FIRST-PARTY MISUSE."], sfx: () => [[wt("c3", "first"), "pop"], [wt("c3", "always"), "pop"]],
    draw: (t, S) => { const a = P(t, "c3", "always"); [["A MISTAKE", C.amber], ["FAMILY", C.blue], ["A LIE", C.red]].forEach(([s, c], i) => { const x = 300 + i * 455; panel(x, 580, 400, 380, a ? s : "?", t, pop(t, S.t0 + 0.02 + i * 0.07), a ? c : C.ink3); big(a ? String(i + 1) : "?", x, 690 + 6 * Math.sin(t * 3 + i), 210, C.yellow, 1); }); SRC("Visa, friendly fraud explained (first-party misuse)"); } });
  OP({ at: "c4", sec: 3, mood: 5, head: ["1. A MISTAKE.", "WHO IS THAT?"], sfx: () => [[wt("c4", "recognize"), "pop"], [wt("c4", "called"), "pop"], [wt("c4", "another"), "alert"]],
    draw: (t, S) => { const c = P(t, "c4", "website"), a = P(t, "c4", "another"); panel(430, 590, 640, 500, "YOUR STATEMENT", t, pop(t, S.t0 + 0.02), C.blue); [["Bakery", "€6"], ["XQ PAY 0417 LTD", "€50"], ["Fuel", "€45"]].forEach(([x, v], i) => { const y = 450 + i * 125, h = i === 1; jit(t, 71 + i, h ? 2.4 : 0.6, () => pcard(430, y, 560, 100, 0, h ? "#FBE0D8" : "#FFFFFF", 8, 1)); lab(x, 175, y + 14, 38, h ? C.red : C.ink, 1, "left"); lab(v, 685, y + 14, 38, h ? C.red : C.ink, 1, "right"); }); if (c) { panel(1120, 500, 480, 280, "THE WEBSITE", t, c, C.green); big("YOUR CASINO", 1120, 570, 100, C.yellow, c, 420); } else big("?", 1120, 690, 280, C.yellow, 1); if (a) block("SAME COMPANY", 1120, 760, 76, C.red, a); EX(430, 885); } });
  OP({ at: "c5", sec: 3, mood: 5, head: ["2. FAMILY.", "“I USED YOUR CARD.”"], sfx: () => [[wt("c5", "home"), "pop"], [wt("c5", "saved"), "tick"], [wt("c5", "never"), "alert"]],
    draw: (t, S) => { const s = P(t, "c5", "saved"), n = P(t, "c5", "never"); poly([[300, 400], [755, 300], [1210, 400]]); pfill(C.red, 0.7); rr(350, 400, 810, 420, 6); pfill("#F4E7D0", 0.8); idc(530, 560, 280, -0.02, pop(t, S.t0 + 0.02), "YOU", C.note, 5); idc(980, 560, 280, 0.02, pop(t, S.t0 + 0.08), "FAMILY", C.card, 3); payCard(s ? lerp(530, 980, inOut(seg(t, cu("c5", "saved"), cu("c5", "saved") + 0.6))) : 530, 735, 180, 0.02 * Math.sin(t * 4), t, 1, C.blue, ""); if (n) bubble("OOPS", 1180, 470, 80, n, C.amber); EX(1290, 790); } });
  OP({ at: "c6", sec: 3, mood: 7, head: ["3. A LIE.", "SOME ADMIT IT."], sfx: () => [[wt("c6", "lie"), "alert"], [wt("c6", "16"), "hit"]],
    draw: (t, S) => { const n = cu("c6", "16"); for (let i = 0; i < 50; i++) { const x = 165 + (i % 10) * 82, y = 380 + Math.floor(i / 10) * 100, h = t > n + 0.1 && i % 25 < 4; idc(x, y, 74, 0, pop(t, S.t0 + 0.02 + i * 0.01), "", h ? "#F0A08C" : C.card, i + 1); if (h) { ctx.strokeStyle = C.red; ctx.lineWidth = 5; ctx.strokeRect(x - 39, y - 26, 78, 52); } } jit(t, 81, 2, () => { pcard(1200, 580, 420, 400, 0.01, C.ink, 18, 1); big(t < n ? "?" : Math.max(1, roll(t, n, 0.6, 16)) + "%", 1200, 640, 200, C.yellow, 1, 370); lab("admitted a false claim", 1200, 715, 31, "#FFFFFF"); }); SRC("Sift, Digital Trust Index Q4 2025 (survey; Sift sells fraud tools)"); } });
  OP({ at: "c7", sec: 3, mood: 6, head: ["ABOUT", "ONE IN SIX."], sfx: () => [[wt("c7", "six"), "hit"], [wt("c7", "admitted"), "pop"]],
    draw: (t, S) => { const s = on(t, "c7", "six"); for (let i = 0; i < 6; i++) idc(200 + i * 222, 570 + (i === 3 && s ? -40 : 0) + 6 * Math.sin(t * 3 + i), 205, 0, pop(t, S.t0 + 0.02 + i * 0.05), "", i === 3 && s ? "#F0A08C" : C.card, i + 2); if (s) block("1 IN 6", 866, 740, 110, C.red, P(t, "c7", "six")); if (on(t, "c7", "admitted")) lab("...that we know of", 755, 860, 44, C.ink, P(t, "c7", "admitted")); SRC("Sift, Digital Trust Index Q4 2025 (survey)"); } });
  OP({ at: "c8", sec: 3, mood: 6, head: ["A FEW TAPS.", "SOMEBODY PAYS."], sfx: () => [[wt("c8", "easy"), "pop"], [wt("c8", "taps"), "tick"], [wt("c8", "back"), "chime"], [wt("c8", "pays"), "drain"]],
    draw: (t, S) => { const tp = P(t, "c8", "taps"), b = P(t, "c8", "back."), p = P(t, "c8", "pays"); phone(400, 590, 370, 560, 0, pop(t, S.t0 + 0.02), (w, h) => { ctx.fillStyle = C.blue; ctx.fillRect(-w / 2, -h / 2, w, 100); txt("BANKING APP", 0, -h / 2 + 82, F.title(40), "#FFFFFF", "center"); txt("€500  CASINO", 0, -110, F.ui(700, 34), C.ink, "center"); const pr = tp ? 0.92 + 0.08 * Math.sin(t * 10) : 1; rr(-145 * pr, -60, 290 * pr, 92, 18); pfill(C.red, 0.5); txt("NOT ME", 0, 4, F.title(50), "#FFFFFF", "center"); if (b) { rr(-145, 90, 290, 92, 18); pfill(C.green, 0.4); txt("+€500", 0, 154, F.title(50), "#FFFFFF", "center"); } }); door(1110, 560, 330, 460, t, pop(t, S.t0 + 0.08)); if (p) block("SOMEBODY PAYS", 1110, 830, 84, C.red, p); else for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i / 3) % 1; coin(lerp(960, 600, k), 640, 32, clamp(Math.sin(k * Math.PI) * 4)); } EX(400, 900); } });

  // ================= 4 MANY ARE TRUE =================
  OP({ at: "d1", sec: 4, bg: "rose", mood: 6, head: ["BE CAREFUL.", "MANY ARE TRUE."], sfx: () => [[t0("d1"), "hit"], [wt("d1", "true"), "chime"]],
    draw: (t, S) => { const k = P(t, "d1", "true"); for (let i = 0; i < 3; i++) call(330 + i * 425, 580, 240, t + i, pop(t, S.t0 + 0.02 + i * 0.07), "It wasn't me", k ? C.green : C.ink2); if (k) block("TRUE", 755, 560, 190, C.green, k, -0.05); EX(150, 890); } });
  OP({ at: "d2", sec: 4, bg: "rose", mood: 7, head: ["BRITAIN, 2025:", "REAL VICTIMS."], sfx: () => [[wt("d2", "3.2"), "hit"], [wt("d2", "420"), "hit"]],
    draw: (t, S) => { const n = cu("d2", "3.2"), l = P(t, "d2", "losses"); for (let i = 0; i < 32; i++) payCard(160 + (i % 8) * 170, 355 + Math.floor(i / 8) * 88, 124, 0, t, pop(t, S.t0 + 0.02 + i * 0.01), t > n + i * 0.03 ? C.red : C.ink3, ""); jit(t, 91, 2, () => { pcard(l ? 430 : 755, 790, l ? 620 : 860, 180, -0.01, C.ink, 18, 1); big(t < n ? "?" : (Math.max(1, roll(t, n, 0.7, 32)) / 10).toFixed(1) + " MILLION", l ? 430 : 755, 836, 118, C.yellow, 1, 560); lab("fraud cases", l ? 430 : 755, 866, 27, "#FFFFFF"); }); if (l) jit(t, 92, 2, () => { pcard(1080, 790, 600, 180, 0.01, C.red, 18, l); big("£423.5M", 1080, 836, 118, "#FFFFFF", l, 540); lab("lost", 1080, 866, 27, "#FFFFFF", l); }); SRC("UK Finance Fraud Report 2026 (remote purchase card fraud), via Which?"); } });
  OP({ at: "d3", sec: 4, bg: "rose", mood: 6, head: ["SAME WORDS.", "AND THEY'RE RIGHT."], sfx: () => [[wt("d3", "wasn't"), "hit"], [wt("d3", "right"), "chime"]],
    draw: (t, S) => { idc(400, 600, 500, -0.02 + 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "VICTIM", "#DDEBDD", 4); const w = P(t, "d3", "wasn't"), r = P(t, "d3", "right"); if (w) bubble("IT WASN'T ME", 1040, 520, 110, w); else building(1090, 560, 2.4, C.ink2, pop(t, S.t0 + 0.08)); if (r) { check(1040, 730, 3, C.green, r); } EX(400, 800); } });
  OP({ at: "d4", sec: 4, bg: "rose", mood: 8, head: ["DON'T GUESS.", "GET EVIDENCE."], sfx: () => [[wt("d4", "liar"), "stamp"], [wt("d4", "evidence"), "chime"]],
    draw: (t, S) => { const l = P(t, "d4", "liar"), e = P(t, "d4", "evidence"); idc(400, 590, 480, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "CUSTOMER", C.card, 5); if (l && !e) block("LIAR?", 400, 600, 150, C.red, l, -0.08); if (e) cross(400, 590, 1, 0); [0, 1, 2, 3].forEach((i) => doc(960 + (i % 2) * 230, 480 + Math.floor(i / 2) * 230, 200, 210, (rnd(i) - 0.5) * 0.12, e ? "EVIDENCE" : "?", pop(t, S.t0 + 0.1 + i * 0.05), !!e)); if (e) lens(1080 + 60 * Math.sin(t * 2.4), 600, 130, 0.7, e); } });

  // ================= 5 FIVE PIECES =================
  OP({ at: "e1", sec: 5, mood: 8, head: ["WHAT COUNTS", "AS EVIDENCE?"], sfx: () => [[wt("e1", "Five"), "hit"]],
    draw: (t, S) => { EV5.forEach((s, i) => { const y = 370 + i * 112, k = pop(t, S.t0 + 0.04 + i * 0.12); if (k > 0) { jit(t, 121 + i, 1.2, () => pcard(755, y, 900, 98, (i % 2 ? 1 : -1) * 0.006, C.card, 14, k)); stepBadge(i + 1, 350, y, true, k, 34); big(["THE DEVICE", "THE PLACE", "THE LOGIN", "THE PLAY", "THE HISTORY"][i], 790, y + 26, 66, i % 2 ? "#FFFFFF" : C.yellow, k); } }); } });
  OP({ at: "e2", sec: 5, mood: 9, head: ["1. THE DEVICE.", "SAME PHONE?"], sfx: () => [[wt("e2", "device"), "pop"], [wt("e2", "day"), "chime"]],
    draw: (t, S) => { steps(t, 0); const d = P(t, "e2", "every"); [["EVERY DAY", 430, C.blue], ["THE €500", 1080, C.red]].forEach(([s, x, c], i) => { panel(x, 640, 480, 420, s, t, pop(t, S.t0 + 0.02 + i * 0.07), c); phone(x, 660, 180, 300, 0.01 * Math.sin(t * 4 + i), 1, () => { txt("PHONE", 0, -14, F.title(38), C.ink, "center"); txt("#7F2A", 0, 40, F.title(46), C.red, "center"); }); }); big(d ? "=" : "?", 755, 690, 170, d ? "#7FD3A2" : C.yellow, 1); if (d) block("SAME PHONE", 755, 870, 66, C.green, d); EX(430, 885); } });
  OP({ at: "e3", sec: 5, mood: 8, head: ["2. THE PLACE.", "AND THE TIME."], sfx: () => [[wt("e3", "city"), "tick"], [wt("e3", "home"), "tick"], [wt("e3", "night"), "tick"], [wt("e3", "else"), "alert"]],
    draw: (t, S) => { steps(t, 1); const e = P(t, "e3", "else"); panel(480, 640, 720, 430, "THIS PLAYER", t, pop(t, S.t0 + 0.02), C.green); [["Same city", "city."], ["Same home internet", "home"], ["Same time of night", "night."]].forEach(([s, w], i) => { const k = P(t, "e3", w), y = 535 + i * 110; row(s, 480, y, 620, k); if (k) check(745, y, 0.9, C.green, k); }); panel(1130, 640, 440, 430, "A THIEF", t, pop(t, S.t0 + 0.08), e ? C.red : C.ink3); if (e) { big("1,900 KM", 1130, 660, 100, "#FF8A70", e, 390); lab("away", 1130, 725, 40, C.ink, e); } else lens(1130 + 40 * Math.sin(t * 2.4), 650, 100, 0.7, 1); EX(1130, 885); } });
  OP({ at: "e4", sec: 5, mood: 9, head: ["3. THE LOGIN.", "WHO OPENED IT?"], sfx: () => [[wt("e4", "password"), "tick"], [wt("e4", "fingerprint"), "chime"], [wt("e4", "yes"), "lock"]],
    draw: (t, S) => { steps(t, 2); const ps = P(t, "e4", "password"), f = P(t, "e4", "fingerprint"), y = P(t, "e4", "yes"); [["PASSWORD", ps], ["FINGERPRINT", f], ["BANK CHECK", y]].forEach(([s, k], i) => { const x = 300 + i * 455; panel(x, 630, 400, 390, s, t, pop(t, S.t0 + 0.02 + i * 0.06), k ? C.green : C.ink3); if (i === 0) { rr(x - 140, 600, 280, 80, 10); pfill("#FFFFFF", 0.4, 0.05); lab("•".repeat(1 + Math.floor((t - S.t0) * 5) % 9), x, 655, 48); } if (i === 1) { ctx.save(); ctx.strokeStyle = k ? C.green : C.ink2; ctx.lineWidth = 9; ctx.lineCap = "round"; for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.arc(x, 665, 18 + j * 20, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(x - 90, 560 + ((t * 90) % 120)); ctx.lineTo(x + 90, 560 + ((t * 90) % 120)); ctx.strokeStyle = C.red; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); } if (i === 2) big(k ? "YES" : "?", x, 685, 130, k ? "#7FD3A2" : C.yellow, 1); if (k) check(x + 150, 780, 1, C.green, k); }); } });
  OP({ at: "e5", sec: 5, mood: 8, head: ["4. THE PLAY.", "THE USUAL HABITS?"], sfx: () => [[wt("e5", "usual"), "pop"], [wt("e5", "habits"), "alert"]],
    draw: (t, S) => { steps(t, 3); const u = P(t, "e5", "usual"), h = P(t, "e5", "thief"); ["Sat 20:10", "Sun 20:05", "Fri 20:15", "Fri 20:20"].forEach((d, i) => { const y = 470 + i * 100, l = i === 3; pcard(560, y, 860, 84, 0, u ? (l ? C.note : "#DDEBDD") : "#FFFFFF", 10, pop(t, S.t0 + 0.02 + i * 0.05)); lab(d, 165, y + 13, 36, C.ink, 1, "left"); lab("Blue Team to win", 420, y + 13, 36, C.ink, 1, "left"); lab(l ? "€500" : "€20", 960, y + 13, 36, l ? C.red : C.ink, 1, "right"); }); if (u) block("SAME TEAM", 1220, 560, 72, C.green, u); if (h) block("A THIEF CAN'T KNOW", 1130, 860, 54, C.red, h); EX(200, 880); } });
  OP({ at: "e6", sec: 5, mood: 9, head: ["5. THE HISTORY.", "THE STRONG ONE."], sfx: () => [[wt("e6", "history"), "pop"], [wt("e6", "strongest"), "hit"]],
    draw: (t, S) => { steps(t, 4); const k = P(t, "e6", "strongest"); for (let i = 0; i < 7; i++) { doc(260 + i * 165, 640 + 8 * Math.sin(t * 3 + i), 170, 250, (rnd(i + 3) - 0.5) * 0.14, "PAID", pop(t, S.t0 + 0.02 + i * 0.05), i === 2 || i === 4); } if (k) block("STRONGEST", 755, 850, 100, C.green, k); } });
  OP({ at: "e7", sec: 5, mood: 10, head: ["VISA'S RULE:", "TWO OLD PAYMENTS."], sfx: () => [[wt("e7", "two"), "pop"], [wt("e7", "matches"), "snap"], [wt("e7", "one"), "tick"], [wt("e7", "loss"), "lock"]],
    draw: (t, S) => { steps(t, 4); const tw = P(t, "e7", "two"), nd = P(t, "e7", "nobody"), m = P(t, "e7", "device"), o = P(t, "e7", "one"), l = P(t, "e7", "loss"); [["OLD PAYMENT 1", 260], ["OLD PAYMENT 2", 590]].forEach(([s, x], i) => { panel(x, 560, 300, 260, s, t, pop(t, S.t0 + 0.02 + i * 0.06), tw ? C.green : C.ink3); lab(nd ? "not disputed" : "4+ months old", x, 575, 32, C.ink2); if (nd) check(x, 640, 1.2, C.green, nd); }); panel(1140, 560, 440, 260, "DISPUTED PAYMENT", t, pop(t, S.t0 + 0.14), C.red); big("€500", 1140, 640, 110, C.yellow, 1); if (m) { string(410, 740, 1140, 740, m, C.green, 9); box(520, 755, 480, 96, "SAME DEVICE OR INTERNET", "", t, m, 0, "#DDEBDD"); } if (o) box(990, 755, 380, 96, "+ ONE MORE DETAIL", "", t, o, 0, "#DDEBDD"); if (l) block("LOSS MOVES TO THE CUSTOMER'S BANK", 755, 852, 50, C.red, l, 0); SRC("Visa, Compelling Evidence 3.0 merchant FAQ (Mar 2023); payments 120 to 365 days old"); } });
  OP({ at: "e8", sec: 5, mood: 11, head: ["IN PLAIN WORDS:", "YOU, YOU, AND YOU."], sfx: () => [[wt("e8", "twice"), "pop"], [wt("e8", "never"), "tick"], [wt("e8", "probably"), "chime"]],
    draw: (t, S) => { steps(t, 4); const p = P(t, "e8", "probably"); [["MARCH", 270], ["MAY", 660], ["NOW", 1130]].forEach(([s, x], i) => { panel(x, 610, i === 2 ? 460 : 340, 340, s, t, pop(t, S.t0 + 0.02 + i * 0.08), i === 2 ? (p ? C.amber : C.red) : C.green); phone(x - (i === 2 ? 90 : 0), 635, 125, 215, 0.01 * Math.sin(t * 4 + i), 1, () => { txt("#7F2A", 0, 12, F.title(32), C.red, "center"); }); if (i < 2 && on(t, "e8", "never")) check(x + 100, 640, 1.1, C.green, P(t, "e8", "never")); }); if (p) block("YOU TOO?", 1245, 650, 48, C.red, p); if (p) block("PROBABLY YOU", 755, 850, 86, C.amber, p); EX(270, 850); } });
  OP({ at: "e9", sec: 5, mood: 6, head: ["NOT PERFECT.", "NOT A MIND READER."], sfx: () => [[wt("e9", "son"), "pop"], [wt("e9", "same"), "tick"], [wt("e9", "minds"), "alert"]],
    draw: (t, S) => { const s = P(t, "e9", "son"), m = P(t, "e9", "minds"); phone(755, 580, 250, 440, 0.01 * Math.sin(t * 4), pop(t, S.t0 + 0.02), () => { txt("SAME", 0, -14, F.title(56), C.ink, "center"); txt("PHONE", 0, 50, F.title(56), C.red, "center"); }); idc(310, 580, 360, -0.02, pop(t, S.t0 + 0.06), "PARENT", C.note, 5); idc(1200, 580, 360, 0.02, s || pop(t, S.t0 + 0.1), s ? "SON?" : "?", s ? "#FBE0D8" : C.card, 3); string(490, 580, 630, 580, 1, C.green, 8); if (s) string(1020, 580, 880, 580, s, C.red, 8); if (on(t, "e9", "Evidence")) block(m ? "IT CAN'T READ MINDS" : "PROBABLY. NOT CERTAINLY.", 755, 860, 68, m ? C.red : C.amber, P(t, "e9", "Evidence")); } });
  OP({ at: "k1", sec: 5, mood: 9, head: ["NEVER JUST", "ONE PIECE."], sfx: () => [[wt("k1", "nothing"), "pop"], [wt("k1", "city"), "tick"], [wt("k1", "strange"), "alert"], [wt("k1", "theft"), "stamp"]],
    draw: (t, S) => { const n = P(t, "k1", "nothing."), c = P(t, "k1", "city,"), b = P(t, "k1", "strange"), th = P(t, "k1", "theft"); [["NEW PHONE", 1], ["NEW CITY", c], ["STRANGE BET", b]].forEach(([s, k], i) => { const x = 300 + i * 455; panel(x, 560, 400, 360, k ? s : "?", t, pop(t, S.t0 + 0.02 + i * 0.06), k ? (c ? C.red : C.amber) : C.ink3, k && c ? "#FBE0D8" : C.card); big(k ? "+1" : "?", x, 640 + 5 * Math.sin(t * 3 + i), 170, k ? C.yellow : "#FFFFFF", 1); }); if (th) block("LOOKS LIKE A REAL THEFT", 755, 840, 88, C.red, th); else if (n && !c) block("MEANS NOTHING", 755, 840, 80, C.green, n); } });

  // ================= 6 STOP IT FIRST =================
  OP({ at: "f1", sec: 6, mood: 4, head: ["THE BEST ONE", "NEVER HAPPENS."], sfx: () => [[wt("f1", "never"), "chime"]],
    draw: (t, S) => { const n = P(t, "f1", "never"); call(420, 560, 290, t, pop(t, S.t0 + 0.02), "The bank", n ? C.ink3 : C.red); if (n) cross(420, 560, 170, n); big(n ? "0" : "1", 1080, 690, 330, n ? "#7FD3A2" : C.yellow, 1); lab("chargebacks", 1080, 770, 44); } });
  OP({ at: "f2", sec: 6, mood: 9, head: ["THREE SIMPLE", "FIXES."], sfx: () => [[wt("f2", "clear"), "pop"], [wt("f2", "message"), "chime"], [wt("f2", "person"), "pop"]],
    draw: (t, S) => { const a = P(t, "f2", "clear"), b = P(t, "f2", "message"), c = P(t, "f2", "easy"); panel(300, 580, 410, 430, "CLEAR NAME", t, pop(t, S.t0 + 0.02), a ? C.green : C.ink3); pcard(300, 520, 350, 84, 0, "#FBE0D8", 8, 1); lab("XQ PAY 0417", 300, 533, 34, C.red); if (a) { arrow(300, 575, 300, 625, t, a, false, C.green, 9); pcard(300, 690, 350, 84, 0, "#DDEBDD", 8, a); lab("YOUR CASINO", 300, 702, 32, C.ink, a); } panel(755, 580, 410, 430, "A MESSAGE", t, pop(t, S.t0 + 0.08), b ? C.green : C.ink3); phone(755, 605, 200, 320, 0.02 * Math.sin(t * 5), 1, () => { if (b) { rr(-82, -60, 164, 120, 14); pfill("#DDEBDD", 0.4); txt("Deposit", 0, -12, F.ui(700, 30), C.ink, "center"); txt("€50", 0, 36, F.title(44), C.green, "center"); } }); panel(1210, 580, 410, 430, "A REAL PERSON", t, pop(t, S.t0 + 0.14), c ? C.green : C.ink3); if (c) { bubble("HOW CAN I HELP?", 1210, 560, 50, c, C.green, "#FFFFFF"); lab("24 / 7", 1210, 720, 56, C.ink, c); } else big("?", 1210, 680, 180, C.yellow, 1); EX(300, 830); } });
  OP({ at: "f3", sec: 6, mood: 11, head: ["HELPED BY YOU?", "NO NEED FOR THE BANK."], sfx: () => [[wt("f3", "help"), "chime"], [wt("f3", "bank"), "lock"]],
    draw: (t, S) => { const b = P(t, "f3", "doesn't"); idc(330, 580, 400, -0.01 + 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "CUSTOMER", C.note, 5); box(1100, 450, 460, 160, "YOUR SUPPORT", "", t, pop(t, S.t0 + 0.07), 0, "#DDEBDD"); arrow(550, 550, 850, 460, t, 1, true, C.green, 13); box(1100, 740, 460, 160, "THE BANK", "", t, pop(t, S.t0 + 0.12)); if (b) { arrow(550, 640, 850, 730, t, b, false, C.ink3, 9); cross(700, 686, 50, b); } check(1370, 450, 1.4, C.green, P(t, "f3", "help")); } });
  OP({ at: "f4", sec: 6, mood: 6, head: ["NOT A CRIMINAL.", "MAYBE IN TROUBLE."], sfx: () => [[wt("f4", "every"), "tick"], [wt("f4", "trouble"), "alert"], [wt("f4", "limits"), "chime"]],
    draw: (t, S) => { const tr = P(t, "f4", "trouble"), l = P(t, "f4", "limits,"); panel(420, 590, 600, 480, "LAST FOUR WEEKS", t, pop(t, S.t0 + 0.02), tr ? C.amber : C.ink); ["Fri: lost €300, disputed", "Fri: lost €450, disputed", "Sat: lost €280, disputed", "Fri: lost €500, disputed"].forEach((s, i) => { const y = 440 + i * 102; pcard(420, y, 530, 84, 0, t > S.t0 + 0.2 + i * 0.35 ? "#FBE0D8" : "#FFFFFF", 8, 1); if (t > S.t0 + 0.2 + i * 0.35) lab(s, 180, y + 12, 32, C.ink, 1, "left"); }); if (l) { [["LIMITS", "limits,"], ["A BREAK", "break,"], ["REAL HELP", "help."]].forEach(([s, w], i) => { const k = P(t, "f4", w); if (k) { box(1090, 450 + i * 145, 500, 120, s, "", t, k, 0, "#DDEBDD"); check(1290, 450 + i * 145, 0.9, C.green, k); } }); } else if (tr) block("IN TROUBLE?", 1090, 590, 110, C.amber, tr); else big("?", 1090, 690, 280, C.yellow, 1); EX(420, 870); } });

  // ================= 7 THE PLAYER =================
  OP({ at: "g1", sec: 7, mood: 3, head: ["WHAT IF YOU'RE", "THE PLAYER?"], sfx: () => [[wt("g1", "player"), "pop"]],
    draw: (t, S) => { idc(430, 590, 560, -0.02 + 0.012 * Math.sin(t * 3), pop(t, S.t0 + 0.01), "YOU", C.note, 5); [["IT WASN'T ME", C.green], ["IT WAS ME", C.red]].forEach(([s, c], i) => box(1110, 480 + i * 220, 520, 170, s, "", t, pop(t, S.t0 + 0.06 + i * 0.12), 0, i ? "#FBE0D8" : "#DDEBDD")); } });
  OP({ at: "g2", sec: 7, mood: 9, head: ["REALLY NOT YOU?", "CALL TODAY."], sfx: () => [[wt("g2", "call"), "alert"], [wt("g2", "today"), "stamp"]],
    draw: (t, S) => { const d = P(t, "g2", "today"); call(420, 570, 310, t, pop(t, S.t0 + 0.02), "Your bank", C.green); payCard(1090, 520, 480, 0.02 * Math.sin(t * 3), t, pop(t, S.t0 + 0.07), d ? "#A9A298" : C.blue, "YOURS"); if (d) { lock(1090, 520, 2.1, C.green, d); block("CALL TODAY", 1090, 790, 110, C.green, d); } } });
  OP({ at: "g3", sec: 7, mood: 7, head: ["IT WAS YOU?", "DON'T SAY IT WASN'T."], sfx: () => [[wt("g3", "wasn't"), "alert"], [wt("g3", "fraud"), "stamp"], [wt("g3", "close"), "lock"], [wt("g3", "money"), "drain"]],
    draw: (t, S) => { [["IT CAN BE FRAUD", "fraud."], ["ACCOUNT CLOSED", "close"], ["THEY WANT IT BACK", "after"]].forEach(([s, w], i) => { const k = P(t, "g3", w), y = 430 + i * 160; jit(t, 141 + i, 1.4, () => pcard(1010, y, 720, 136, (i - 1) * 0.006, k ? "#FBE0D8" : C.card, 16, pop(t, S.t0 + 0.04 + i * 0.07))); if (k) big(s, 1010, y + 26, 76, "#FFFFFF", k, 640); else lab("?", 1010, y + 16, 48, C.ink3); }); bubble("IT WASN'T ME", 350, 590, 76, pop(t, S.t0 + 0.02)); if (on(t, "g3", "don't")) cross(350, 590, 130, P(t, "g3", "don't")); SRC("GamblingHarm.org (May 2026) and sportsbook terms, on disputed deposits", on(t, "g3", "close") ? 1 : 0); } });

  // ================= 8 VERDICT =================
  OP({ at: "h1", sec: 8, bg: "rose", mood: 12, head: ["NOT THE WORDS.", "THE EVIDENCE."], sfx: () => [[wt("h1", "lie"), "pop"], [wt("h1", "same"), "hit"], [wt("h1", "evidence"), "chime"]],
    draw: (t, S) => { const e = P(t, "h1", "evidence"); [[390, C.green, "TRUE"], [1120, C.red, "FALSE"]].forEach(([x, c, s], i) => { idc(x, 480, 380, (i ? 1 : -1) * 0.02 + 0.008 * Math.sin(t * 3 + i), pop(t, S.t0 + 0.02 + i * 0.06), e ? s : "?", e ? (i ? "#FBE0D8" : "#DDEBDD") : C.card, 4 + i); bubble("IT WASN'T ME", x, 690, 70, pop(t, S.t0 + 0.08 + i * 0.06)); }); lens(755 + (e ? 0 : 160 * Math.sin(t * 1.8)), 520, 120, 0.7, 1); if (e) block("LOOK AT THE EVIDENCE", 755, 850, 82, C.green, e); } });

  // ================= 9 NEXT =================
  OP({ at: "z1", sec: 9, mood: 13, head: ["EPISODE 6:", "ACCOUNT TAKEOVER."], sfx: () => [[wt("z1", "takeover"), "pop"], [wt("z1", "inside"), "alert"]],
    draw: (t, S) => { const n = P(t, "z1", "inside"); file(4, 400, 610, 520, t, pop(t, S.t0 + 0.02), { hot: true }); block("EPISODE 6", 262, 358, 88, C.red, pop(t, S.t0 + 0.2), -0.04); phone(1070, 590, 340, 540, 0.01 * Math.sin(t * 4), pop(t, S.t0 + 0.08), (w, h) => { txt("YOUR ACCOUNT", 0, -170, F.title(44), C.ink, "center"); rr(-130, -120, 260, 76, 10); pfill("#FFFFFF", 0.3, 0.05); txt("•••••••", 0, -66, F.ui(700, 40), C.ink2, "center"); rr(-130, -10, 260, 84, 16); pfill(n ? C.red : C.green, 0.4); txt(n ? "LOGGED IN" : "LOG IN", 0, 48, F.title(44), "#FFFFFF", "center"); if (n) txt("not by you", 0, 140, F.ui(700, 36), C.red, "center"); }); } });
  OP({ at: "z2", sec: 9, mood: 13, head: ["THE STRANGEST NAME", "ON YOUR STATEMENT?"], sfx: () => [[wt("z2", "comments"), "pop"], [wt("z2", "subscribe"), "chime"]],
    draw: (t, S) => { ["XQ PAY 0417", "WWW*NTHG", "QZ 88 LTD"].forEach((s, i) => { jit(t, 151 + i, 1.4, () => pcard(300 + i * 455, 530 + 10 * Math.sin(t * 3 + i), 400, 190, (i - 1) * 0.03, i === 1 ? C.note : C.card, 12, pop(t, S.t0 + 0.02 + i * 0.09))); lab(s, 300 + i * 455, 546 + 10 * Math.sin(t * 3 + i), 46, C.ink, pop(t, S.t0 + 0.02 + i * 0.09)); }); lab("(made-up examples)", 755, 690, 28, C.ink2); const k = P(t, "z2", "Tell"), u = P(t, "z2", "subscribe"); if (k) block("TELL ME IN THE COMMENTS", 480, 800, 56, C.red, k); if (u) block("SUBSCRIBE", 1160, 800, 72, C.green, u, 0.02); lab("18+ · educational, not gambling advice", 755, 900, 26, C.ink2); } });
  OP({ at: "z3", sec: 9, bg: "terra", mood: 14, head: ["“IT WASN'T ME.”", "OR WAS IT?"], sfx: () => [[wt("z3", "wasn't"), "hit"], [wt("z3", "Or") + 0.4, "chord"]],
    draw: (t, S) => { const o = P(t, "z3", "Or"); bubble("IT WASN'T ME", 755, 500, 150, pop(t, S.t0 + 0.01)); if (o) block("OR WAS IT?", 755, 680, 96, C.red, o, -0.03); jit(t, 171, 1.5, () => { pcard(755, 815, 900, 120, -0.008, C.card, 18, pop(t, S.t0 + 0.3)); big("NEXT: ACCOUNT TAKEOVER", 755, 842, 76, C.yellow, pop(t, S.t0 + 0.3), 840); }); lab("18+ · educational, not gambling advice · the €500 story and names on screen are examples", 755, 910, 24, "#FFF1E6"); } });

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

  const SURPRISE = [wt("i1", "wasn't"), wt("a4", "261"), wt("b4", "fee"), wt("c6", "16"), wt("d2", "3.2"), wt("e7", "loss"), wt("k1", "theft")];
  const QUESTION = [["a1", t0("a1"), t1("a1")], ["c8", t0("c8"), wt("c8", "it") + 0.4], ["e1", t0("e1"), wt("e1", "evidence") + 0.4], ["g1", t0("g1"), t1("g1")], ["h1", t0("h1"), wt("h1", "lie") + 0.4], ["z2", t0("z2"), wt("z2", "statement") + 0.4]].map((x) => [x[1] - 0.1, x[2] + 0.2]);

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
