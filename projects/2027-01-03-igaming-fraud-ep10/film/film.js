// Paper Cut, landscape (1920x1080) long-form explainer. Pure Canvas 2D, same look as the paper-cut reels:
// cream torn paper, Anton titles (white + yellow, black outline), two-word paper-strip captions with one red keyword,
// red seals, step badges, paper cards with drop shadows and grain, 12 fps boil, and the creator's Lottie host (bottom right).
// Contract: window.render(t), window.DUR, window.READY, window.EV, window.SCENES (k = music mood), window.CHAPTERS.
// Layout: badge + section strip y 30-90 · headline y 110-250 (x 110, left aligned) · stage x 90-1420, y 290-890
// · SOURCE strip y ~915 · captions y ~990 (centred on x 755) · host right column (x 1440-1900), feet at the bottom.
// This video: iGaming Fraud Files, episode 10: money laundering. Values on screen marked "example" are illustrative.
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
  const SECTIONS = ["INTRO", "A STORY", "IN, AROUND, OUT", "OR JUST SPENT", "5 WARNING SIGNS", "WHAT WENT WRONG", "THE QUESTION", "YOUR SIDE", "THE ANSWER", "NEXT"];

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
  // a banknote bundle; dirty = red tint, clean = green
  function note(cx, cy, w, rot, a = 1, col = "#7DB892", sym = "$") { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot); const h = w * 0.5; rr(-w / 2, -h / 2, w, h, w * 0.04); pfill(col, 0.5, 0.08); ctx.lineWidth = Math.max(2, w * 0.018); ctx.strokeStyle = "rgba(255,255,255,0.75)"; rr(-w / 2 + w * 0.05, -h / 2 + w * 0.05, w * 0.9, h - w * 0.1, w * 0.02); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, h * 0.27, 0, 7); ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.fill(); ctx.font = F.title(h * 0.42); ctx.textAlign = "center"; ctx.fillStyle = col; ctx.fillText(sym, 0, h * 0.16); ctx.restore(); }
  const DIRTY = "#B5533F", CLEAN = "#5BA97A";
  function bag(cx, cy, s, t, a = 1) { if (a <= 0) return; note(cx - 50 * s, cy - 95 * s, 150 * s, -0.5, a, DIRTY); note(cx + 45 * s, cy - 100 * s, 150 * s, 0.45, a, DIRTY); note(cx, cy - 115 * s, 150 * s, 0.05, a, DIRTY); ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.scale(s, s); ctx.lineWidth = 16; ctx.strokeStyle = "#3A332C"; ctx.beginPath(); ctx.arc(0, -70, 52, Math.PI, 0); ctx.stroke(); poly([[-150, -70], [150, -70], [168, 95], [-168, 95]]); pfill("#4C433A", 1.1, 0.12); rr(-60, -20, 120, 44, 6); pfill("#6A5E51", 0.4); ctx.restore(); }
  // a washing machine: the picture for "laundering"
  function washer(cx, cy, s, t, a = 1, spin = 1, col = DIRTY) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.scale(s, s); rr(-170, -200, 340, 400, 20); pfill("#EDE7DB", 1.2); rr(-150, -182, 300, 56, 8); pfill("#D6CDBE", 0.3); ctx.beginPath(); ctx.arc(-112, -154, 17, 0, 7); ctx.fillStyle = C.red; ctx.fill(); rr(20, -170, 110, 32, 6); ctx.fillStyle = C.ink; ctx.fill(); ctx.beginPath(); ctx.arc(0, 40, 128, 0, 7); pfill("#8D98A3", 0.7); ctx.beginPath(); ctx.arc(0, 40, 104, 0, 7); ctx.fillStyle = "#BFD9EA"; ctx.fill(); ctx.save(); ctx.beginPath(); ctx.arc(0, 40, 104, 0, 7); ctx.clip(); for (let i = 0; i < 4; i++) { const an = t * 3.2 * spin + i * 1.571; note(Math.cos(an) * 52, 40 + Math.sin(an) * 52, 84, an, 1, col); } ctx.restore(); ctx.restore(); }
  const SG10 = ["DOESN'T FIT", "NO PLAY", "CIRCLES", "NAMES", "PIECES"];
  function row10(t, cur, a = 1) { SG10.forEach((s, i) => { const x = 195 + i * 280, on2 = i === cur, d = i < cur; jit(t, 20 + i, on2 ? 2 : 0.7, () => { pcard(x, 336, 262, 74, 0, on2 ? C.yellow : d ? "#DDEBDD" : C.card, 12, a); }); lab(s, x + 14, 349, 31, on2 || d ? C.ink : C.ink3); stepBadge(i + 1, x - 122, 308, on2 || d, a, 22); }); }

  // ================= COLD OPEN =================
  OP({ at: "i1", sec: 0, mood: 2, head: ["17 CUSTOMERS.", "152 MILLION."], sfx: () => [[t0("i1"), "hit"], [wt("i1", "152"), "hit"]],
    draw: (t, S) => { for (let i = 0; i < 17; i++) { const r = i < 9 ? 0 : 1, c = r ? i - 9 : i; idc(170 + c * 145 + r * 72, 400 + r * 125, 128, 0.012 * Math.sin(t * 3 + i), clamp((t - S.t0 + 0.25) * 9 - i * 0.35), "", C.card, i + 1); } const n = cu("i1", "152"); jit(t, 5, 2, () => { pcard(755, 745, 1120, 260, -0.008, C.ink, 18, 1); big(t < n - 0.1 ? "A$ ?" : "A$" + Math.max(1, roll(t, n - 0.1, 0.9, 152)) + " MILLION", 755, 800, 176, C.yellow, 1, 1020); lab("deposited", 755, 850, 34, "#FFFFFF"); }); SRC("Federal Court of Australia (10 Dec 2026), via iGaming Business and iGaming Expert"); } });
  OP({ at: "i2", sec: 0, mood: 6, head: ["HIGH RISK.", "STILL PLAYING."], sfx: () => [[wt("i2", "risk"), "alert"], [wt("i2", "anyway"), "pop"], [wt("i2", "years"), "tick"]],
    draw: (t, S) => { const r = P(t, "i2", "risk."), y = P(t, "i2", "years"); idc(400, 580, 520, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.01), "CUSTOMER", r ? "#FBE0D8" : C.card, 5); if (r) block("HIGH RISK", 420, 790, 84, C.red, r, -0.06); for (let i = 0; i < 5; i++) { const k = (t * 0.6 + i / 5) % 1; note(lerp(680, 1000, k), 560 + 40 * Math.sin(i * 2.4), 110, 0.2 * Math.sin(i), clamp(Math.sin(k * Math.PI) * 4), DIRTY); } door(1180, 580, 330, 460, t, pop(t, S.t0 + 0.05)); if (y) block("MONTHS. YEARS.", 1180, 860, 62, C.ink, y); } });
  OP({ at: "i3", sec: 0, mood: 7, head: ["THE COURT'S ORDER:", "185 MILLION."], sfx: () => [[wt("i3", "court"), "stamp"], [wt("i3", "185"), "hit"], [wt("i3", "watch"), "pop"]],
    draw: (t, S) => { const n = cu("i3", "185"), w = P(t, "i3", "watch"); building(330, 560, 3.5, "#8E7B5E", 1); lab("Federal Court", 330, 790, 40); jit(t, 31, 2, () => { pcard(1040, 540, 720, 330, 0.008, C.red, 18, pop(t, S.t0 + 0.04)); big(t < n ? "A$ ?" : "A$" + Math.max(1, roll(t, n, 0.9, 185)) + " MILLION", 1040, 590, 138, "#FFFFFF", 1, 660); lab("penalty, 10 December 2026", 1040, 665, 34, "#FFFFFF"); }); if (w) block("DIDN'T WATCH CLOSELY ENOUGH", 950, 810, 60, C.ink, w); SRC("AUSTRAC and Federal Court of Australia, via iGaming Business and SBC News (Dec 2026)"); } });
  OP({ at: "i4", sec: 0, mood: 1, head: ["DIRTY MONEY IN.", "CLEAN MONEY OUT?"], sfx: () => [[wt("i4", "clean"), "chime"], [wt("i4", "question"), "snap"]],
    draw: (t, S) => { const q = P(t, "i4", "question"), c = on(t, "i4", "clean"); for (let i = 0; i < 4; i++) { const k = (t * 0.45 + i / 4) % 1; note(lerp(130, 560, k), 610, 140, 0.15 * Math.sin(t * 3 + i), clamp(Math.sin(k * Math.PI) * 4), DIRTY); if (c) note(lerp(960, 1380, k), 610, 140, 0.15 * Math.sin(t * 3 + i), clamp(Math.sin(k * Math.PI) * 4), CLEAN); } washer(755, 590, 1.25, t, pop(t, S.t0 + 0.01)); if (q) block("ONE QUESTION", 755, 875, 70, C.green, q); } });

  // ================= 1 A STORY =================
  OP({ at: "a1", sec: 1, mood: 4, head: ["CRIME MONEY.", "HONEST LOOK."], sfx: () => [[wt("a1", "crime"), "alert"], [wt("a1", "honest"), "chime"]],
    draw: (t, S) => { const h = P(t, "a1", "honest"); note(380, 580, 470, -0.06 + 0.02 * Math.sin(t * 3), pop(t, S.t0 + 0.01), DIRTY); lab("from crime", 380, 760, 42, C.red); arrow(660, 580, 830, 580, t, 1, true, C.ink, 11); note(1120, 580, 470, 0.05 + 0.02 * Math.sin(t * 3 + 1), h || pop(t, S.t0 + 0.08), h ? CLEAN : "#A9A298"); lab(h ? "looks honest" : "?", 1120, 760, 42, h ? C.green : C.ink3); } });
  OP({ at: "a2", sec: 1, mood: 5, head: ["A BAG OF CASH.", "AND A PROBLEM."], sfx: () => [[wt("a2", "bag"), "pop"], [wt("a2", "bank"), "pop"], [wt("a2", "where"), "alert"]],
    draw: (t, S) => { const b = P(t, "a2", "bank"), h = P(t, "a2", "house"), w = P(t, "a2", "Somebody"); bag(330, 640, 1.25, t, pop(t, S.t0 + 0.01)); building(800, 600, 2.2, b ? C.blue : C.ink3, pop(t, S.t0 + 0.05)); lab("bank", 800, 750, 40); { const a = pop(t, S.t0 + 0.09); if (a > 0) { poly([[1080, 570], [1220, 460], [1360, 570]]); pfill(h ? C.red : C.ink3, 0.6); rr(1110, 570, 220, 140, 4); pfill(h ? "#F0E0C4" : C.creamDk, 0.6); rr(1195, 630, 50, 80, 3); pfill(C.ink2, 0.2); } } lab("house", 1220, 750, 40); arrow(560, 610, 650, 610, t, 1, true, C.red, 9); if (w) block("WHERE IS IT FROM?", 1010, 855, 76, C.red, w); } });
  OP({ at: "a3", sec: 1, mood: 5, head: ["SO THEY NEED", "A STORY."], sfx: () => [[wt("a3", "business"), "pop"], [wt("a3", "year"), "pop"], [wt("a3", "lucky"), "chime"]],
    draw: (t, S) => { [["“I sold my business.”", "sold"], ["“I had a good year.”", "good"], ["“I got lucky at a casino.”", "lucky"]].forEach(([s, w], i) => { const k = P(t, "a3", w), y = 430 + i * 165, hot = i === 2 && k; jit(t, 41 + i, hot ? 2.4 : 0.9, () => pcard(860, y, 920, 136, 0.006 * (i - 1), hot ? C.yellow : k ? "#FFFFFF" : C.card, 20, pop(t, S.t0 + 0.03 + i * 0.05))); lab(k ? s : "• • •", 860, y + 18, 56, k ? C.ink : C.ink3); }); note(230, 590, 260, -0.08 + 0.03 * Math.sin(t * 3), 1, DIRTY); } });
  OP({ at: "a4", sec: 1, mood: 6, head: ["A BIG WIN", "EXPLAINS A LOT."], sfx: () => [[wt("a4", "big"), "chime"], [wt("a4", "suddenly"), "pop"]],
    draw: (t, S) => { const b = P(t, "a4", "big"); jit(t, 51, 2, () => { pcard(430, 580, 580, 380, -0.02, C.yellow, 20, pop(t, S.t0 + 0.01)); big("BIG WIN!", 430, 620, 170, "#FFFFFF", 1, 520); }); for (let i = 0; i < 7; i++) { const k = (t * 0.55 + i / 7) % 1; coin(150 + i * 95, lerp(340, 860, k), 26, clamp(Math.sin(k * Math.PI) * 4)); } doc(1090, 590, 480, 460, 0.02, "EXPLANATION", pop(t, S.t0 + 0.06)); if (b) { lab("“I was lucky.”", 1090, 610, 48, C.ink, b); check(1090, 720, 1.8, C.green, b); } } });

  // ================= 2 IN, AROUND, OUT =================
  OP({ at: "b1", sec: 2, mood: 5, head: ["IN. AROUND.", "AND OUT."], sfx: () => [[wt("b1", "in."), "pop"], [wt("b1", "around"), "tick"], [wt("b1", "out"), "chime"]],
    draw: (t, S) => { [["1. IN", "in.", DIRTY], ["2. AROUND", "around.", "#C98A3C"], ["3. OUT", "out,", CLEAN]].forEach(([s, w, c], i) => { const x = 300 + i * 455, k = P(t, "b1", w); panel(x, 590, 400, 440, s, t, pop(t, S.t0 + 0.02 + i * 0.06), k ? [C.red, C.amber, C.green][i] : C.ink3); if (i === 1) washer(x, 620, 0.78, t, 1, k ? 1.4 : 0.15, k ? c : "#A9A298"); else note(x, 610 + 8 * Math.sin(t * 3 + i), 290, 0.05 * Math.sin(t * 2 + i), 1, k ? c : "#A9A298"); if (i < 2) arrow(x + 205, 590, x + 250, 590, t, 1); }); } });
  OP({ at: "b2", sec: 2, mood: 6, head: ["LOTS OF MONEY.", "ALMOST NO GAMBLING."], sfx: () => [[wt("b2", "Canada's"), "pop"], [wt("b2", "very"), "tick"], [wt("b2", "method"), "stamp"]],
    draw: (t, S) => { const v = P(t, "b2", "very"), w = P(t, "b2", "withdrawal"); panel(755, 580, 1220, 470, "ONE ACCOUNT", t, pop(t, S.t0 + 0.01)); [["DEPOSIT", 330, 300, C.blue, 1], ["GAMBLING", 755, 300, C.amber, v ? 0.07 : 0.5], ["WITHDRAWAL", 1180, 300, C.red, w ? 0.96 : 0.05]].forEach(([s, x, h, c, f]) => { const hh = Math.max(12, h * f * clamp(pop(t, S.t0 + 0.08))); rr(x - 95, 755 - hh, 190, hh, 8); pfill(c, 0.5); lab(s, x, 798, 36); }); SRC("FINTRAC special bulletin (Jan 2024), reports from 2016 to 2023 · drawn example"); } });
  OP({ at: "b3", sec: 2, mood: 7, head: ["NOT A WIN.", "A RECEIPT."], sfx: () => [[wt("b3", "win"), "pop"], [wt("b3", "play"), "pop"], [wt("b3", "receipt"), "stamp"]],
    draw: (t, S) => { const r = P(t, "b3", "receipt"); [["WIN", "win."], ["PLAY", "play."]].forEach(([s, w], i) => { const k = P(t, "b3", w), y = 480 + i * 220; pcard(380, y, 480, 170, 0, k ? "#FBE0D8" : C.card, 18, pop(t, S.t0 + 0.02 + i * 0.05)); big(s, 380, y + 38, 110, "#FFFFFF", 1); if (k) cross(380, y, 80, k); }); doc(1070, 590, 520, 500, 0.02 * Math.sin(t * 2), "RECEIPT", pop(t, S.t0 + 0.06)); if (r) { ["Paid by: betting site", "Reason: winnings"].forEach((s, i) => { pcard(1070, 560 + i * 90, 450, 72, 0, "#FFFFFF", 6, r); lab(s, 1070, 572 + i * 90, 36, C.ink, r); }); block("LOOKS CLEAN", 1070, 780, 66, C.green, r, -0.05); } EX(1070, 875); } });
  OP({ at: "b4", sec: 2, mood: 5, head: ["A SMALL LOSS", "IS JUST A FEE."], sfx: () => [[wt("b4", "little"), "tick"], [wt("b4", "price"), "chime"]],
    draw: (t, S) => { const p = P(t, "b4", "price"); note(330, 560, 400, -0.04, pop(t, S.t0 + 0.02), DIRTY); lab("10,000 in", 330, 720, 46); arrow(570, 560, 690, 560, t, 1, true, C.ink, 10); panel(850, 560, 260, 220, "LOST", t, pop(t, S.t0 + 0.06), C.red); big("400", 850, 620, 100, "#FFFFFF", 1); arrow(1000, 560, 1080, 560, t, 1, true, C.ink, 10); note(1260, 560, 290, 0.04, pop(t, S.t0 + 0.1), CLEAN); lab("9,600 out", 1260, 720, 46); if (p) block("THE PRICE OF A STORY", 755, 840, 76, C.red, p); EX(330, 790); } });
  OP({ at: "b5", sec: 2, mood: 8, head: ["WATCH THE ONE", "WHO BARELY PLAYS."], sfx: () => [[wt("b5", "loses"), "pop"], [wt("b5", "barely"), "alert"]],
    draw: (t, S) => { const b = P(t, "b5", "barely"); [["PLAYER A", 410, [260, 230, 210, 160, 120, 70, 20], C.blue], ["PLAYER B", 1100, [260, 258, 255, 254, 252, 251, 250], b ? C.red : C.ink3]].forEach(([n, x, H, c], j) => { panel(x, 580, 590, 440, n, t, pop(t, S.t0 + 0.02 + j * 0.05), c); H.forEach((h, i) => { rr(x - 235 + i * 68, 750 - h * clamp(pop(t, S.t0 + 0.1 + i * 0.05)), 50, Math.max(4, h * clamp(pop(t, S.t0 + 0.1 + i * 0.05))), 4); pfill(c, 0.3, 0.05); }); lab(j ? "balance barely moves" : "loses it all", x, 785, 32, j && b ? C.red : C.ink2); }); if (b) lens(1100 + 30 * Math.sin(t * 2), 600, 130, 0.7, b); EX(755, 860); } });

  // ================= 3 OR JUST SPEND IT =================
  OP({ at: "c1", sec: 3, mood: 5, head: ["OR THEY JUST", "SPEND IT."], sfx: () => [[wt("c1", "spend"), "drain"]],
    draw: (t, S) => { washer(400, 590, 1.05, t, pop(t, S.t0 + 0.01), 0.1); cross(400, 610, 130, P(t, "c1", "nobody") || P(t, "c1", "tries")); door(1130, 590, 360, 500, t, pop(t, S.t0 + 0.05)); for (let i = 0; i < 5; i++) { const k = (t * 0.6 + i / 5) % 1; note(lerp(680, 1130, k), 610, lerp(150, 80, k), 0.2 * Math.sin(i * 2), clamp(Math.sin(k * Math.PI) * 4), DIRTY); } } });
  OP({ at: "c2", sec: 3, mood: 7, head: ["BRITAIN:", "STOLEN MONEY."], sfx: () => [[wt("c2", "fraudster"), "pop"], [wt("c2", "629"), "hit"]],
    draw: (t, S) => { const n = cu("c2", "629"); idc(370, 580, 480, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.01), "ACCOUNT", P(t, "c2", "fraudster") ? "#FBE0D8" : C.card, 7); if (P(t, "c2", "fraudster")) block("CONVICTED FRAUDSTER", 370, 780, 50, C.red, P(t, "c2", "fraudster")); jit(t, 61, 2, () => { pcard(1050, 580, 660, 320, 0.008, C.ink, 18, pop(t, S.t0 + 0.05)); big(t < n ? "£ ?" : "£" + money(Math.max(1, roll(t, n, 1, 629420))), 1050, 625, 160, C.yellow, 1, 600); lab("of stolen money", 1050, 695, 38, "#FFFFFF"); }); SRC("UK Gambling Commission (12 Jun 2019)"); } });
  OP({ at: "c3", sec: 3, mood: 9, head: ["PAID BACK.", "AND PAID MORE."], sfx: () => [[wt("c3", "back"), "chime"], [wt("c3", "990,000"), "hit"]],
    draw: (t, S) => { const g = P(t, "c3", "back"), m = P(t, "c3", "990,000"); door(300, 590, 330, 480, t, pop(t, S.t0 + 0.01)); jit(t, 71, 1.6, () => { pcard(980, 470, 800, 220, 0, g ? C.green : C.card, 18, pop(t, S.t0 + 0.04)); big(g ? "£629,420" : "?", 980, 505, 130, g ? "#FFFFFF" : C.creamDk, 1, 720); if (g) lab("back to the victims", 980, 556, 34, "#FFFFFF", g); }); jit(t, 72, 1.6, () => { pcard(980, 730, 800, 220, 0, m ? C.red : C.card, 18, pop(t, S.t0 + 0.08)); big(m ? "£990,200" : "?", 980, 765, 130, m ? "#FFFFFF" : C.creamDk, 1, 720); if (m) lab("paid instead of a fine", 980, 816, 34, "#FFFFFF", m); }); arrow(480, 470, 565, 470, t, g || 0.01, true, C.green, 9); SRC("UK Gambling Commission (12 Jun 2019) · iGaming Business"); } });
  OP({ at: "c4", sec: 3, mood: 5, head: ["IT BELONGED TO", "SOMEBODY ELSE."], sfx: () => [[wt("c4", "somebody"), "alert"]],
    draw: (t, S) => { const e = P(t, "c4", "somebody"); for (let i = 0; i < 12; i++) { const x = 200 + (i % 4) * 370, y = 430 + Math.floor(i / 4) * 165; note(x, y, 250, 0.03 * Math.sin(t * 2.4 + i), pop(t, S.t0 + 0.01 + i * 0.025), e ? CLEAN : DIRTY, "£"); if (e) block("NOT THEIRS", x, y, 34, C.red, pop(t, cu("c4", "somebody") + i * 0.04), -0.08); } } });
  OP({ at: "c5", sec: 3, mood: 4, head: ["THAT WAS 2019.", "LESSON LEARNED?"], sfx: () => [[wt("c5", "2019"), "pop"], [wt("c5", "lesson"), "alert"]],
    draw: (t, S) => { const l = P(t, "c5", "lesson"); ctx.fillStyle = C.ink2; ctx.fillRect(170, 690, 1170, 12); for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(190 + i * 162, 696, 16, 0, 7); pfill(i === 0 ? C.amber : i === 7 && l ? C.red : C.card, 0.4); lab(String(2019 + i), 190 + i * 162, 770, 34, i === 0 || (i === 7 && l) ? C.ink : C.ink3); } panel(330, 510, 380, 220, "BRITAIN", t, pop(t, S.t0 + 0.02), C.amber); big("2019", 330, 580, 120, C.yellow, 1); if (l) { panel(1170, 510, 400, 220, "AUSTRALIA", t, l, C.red); big("2026", 1170, 580, 120, C.yellow, l); } const u = seg(t, S.t0, cu("c5", "lesson")); coin(lerp(190, 1324, u), 640, 28, 1); } });

  // ================= 4 FIVE WARNING SIGNS =================
  OP({ at: "d1", sec: 4, mood: 8, head: ["FIVE", "WARNING SIGNS."], sfx: () => [[wt("d1", "five"), "hit"]],
    draw: (t, S) => { SG10.forEach((s, i) => { const y = 370 + i * 112, k = pop(t, S.t0 + 0.05 + i * 0.13); if (k > 0) { jit(t, 121 + i, 1.2, () => pcard(755, y, 900, 98, (i % 2 ? 1 : -1) * 0.006, C.card, 14, k)); stepBadge(i + 1, 350, y, true, k, 34); big(["IT DOESN'T FIT", "ALMOST NO PLAY", "GOING IN CIRCLES", "OTHER NAMES", "SMALL PIECES"][i], 790, y + 26, 66, i % 2 ? "#FFFFFF" : C.yellow, k); } }); } });
  OP({ at: "d2", sec: 4, mood: 9, head: ["1. IT DOESN'T", "FIT."], sfx: () => [[wt("d2", "student"), "pop"], [wt("d2", "millionaire"), "alert"]],
    draw: (t, S) => { row10(t, 0); const s = P(t, "d2", "student"), m = P(t, "d2", "deposits"); panel(400, 640, 540, 420, "WHAT THEY SAID", t, pop(t, S.t0 + 0.02), C.blue); lab("Job:", 400, 580, 38, C.ink3); big(s ? "STUDENT" : "• • •", 400, 690, 110, C.yellow, 1, 470); panel(1090, 640, 580, 420, "WHAT THEY PUT IN", t, pop(t, S.t0 + 0.06), m ? C.red : C.ink3); if (m) { const v = roll(t, cu("d2", "deposits"), 0.9, 480000); lab("this month:", 1090, 580, 38, C.ink3); big("€" + money(Math.max(1, v)), 1090, 690, 110, "#FFFFFF", 1, 500); } else big("?", 1090, 720, 200, C.yellow, 1); EX(755, 890); } });
  OP({ at: "d3", sec: 4, mood: 9, head: ["2. ALMOST", "NO PLAY."], sfx: () => [[wt("d3", "large"), "hit"], [wt("d3", "little"), "tick"], [wt("d3", "straight"), "alert"]],
    draw: (t, S) => { row10(t, 1); const l = P(t, "d3", "large"), b = P(t, "d3", "little"), o = P(t, "d3", "straight"); door(755, 640, 340, 430, t, pop(t, S.t0 + 0.02)); note(250, 640, 300, 0.03 * Math.sin(t * 3), l || pop(t, S.t0 + 0.05), DIRTY); lab("in", 250, 770, 40); if (b) { block("BET €10", 755, 610, 50, C.amber, b); block("BET €10", 755, 690, 50, C.amber, pop(t, cu("d3", "little") + 0.25)); } if (o) { arrow(950, 640, 1080, 640, t, o, true, C.red, 12); note(1240, 640, 300, -0.03 * Math.sin(t * 3), o, CLEAN); lab("out", 1240, 770, 40, C.ink, o); } EX(755, 890); } });
  OP({ at: "d4", sec: 4, mood: 9, head: ["3. GOING IN", "CIRCLES."], sfx: () => [[wt("d4", "leaves"), "tick"], [wt("d4", "comes"), "tick"], [wt("d4", "again"), "alert"]],
    draw: (t, S) => { row10(t, 2); building(330, 640, 2.4, C.blue, pop(t, S.t0 + 0.02)); lab("bank account", 330, 800, 38); door(1180, 640, 280, 400, t, pop(t, S.t0 + 0.05)); for (let i = 0; i < 6; i++) { const an = -t * 1.7 + i * 1.047; note(755 + Math.cos(an) * 330, 640 + Math.sin(an) * 150, 110, 0, 1, DIRTY); } const a = P(t, "d4", "again"); big(String(1 + Math.floor(Math.max(0, t - S.t0) * 1.6)) + "×", 755, 685, 150, C.yellow, 1); if (a) block("SAME MONEY", 755, 870, 62, C.red, a); EX(330, 860); } });
  OP({ at: "d5", sec: 4, mood: 9, head: ["4. OTHER", "PEOPLE'S NAMES."], sfx: () => [[wt("d5", "students"), "pop"], [wt("d5", "vulnerable"), "pop"], [wt("d5", "open"), "alert"]],
    draw: (t, S) => { row10(t, 3); const o = P(t, "d5", "open"); [["STUDENT", "students"], ["IN DEBT", "vulnerable"], ["ALONE", "vulnerable"]].forEach(([s, w], i) => { const k = P(t, "d5", w); idc(330, 510 + i * 148, 260, 0, pop(t, S.t0 + 0.02 + i * 0.05), k ? s : "", k ? C.note : C.card, i + 3); if (o) string(465, 510 + i * 148, 900, 640, pop(t, cu("d5", "open") + i * 0.1), C.red, 8); }); panel(1120, 640, 440, 380, "WHO REALLY USES THEM", t, pop(t, S.t0 + 0.06), o ? C.red : C.ink3); big("?", 1120, 730, 220, C.yellow, 1); SRC("UK Gambling Commission, betting (remote) risk assessment (updated Jul 2024)"); } });
  OP({ at: "d6", sec: 4, mood: 9, head: ["5. MANY", "SMALL PIECES."], sfx: () => [[wt("d6", "one"), "pop"], [wt("d6", "lots"), "grains", 1], [wt("d6", "strange"), "alert"]],
    draw: (t, S) => { row10(t, 4); const l = cu("d6", "lots"), g = t > l; if (!g) note(755, 630, 560, 0.02 * Math.sin(t * 3), pop(t, S.t0 + 0.02), DIRTY); else for (let i = 0; i < 24; i++) note(210 + (i % 8) * 156, 500 + Math.floor(i / 8) * 125, 128, (rnd(i) - 0.5) * 0.2 + 0.02 * Math.sin(t * 4 + i), pop(t, l + i * 0.025), DIRTY); if (P(t, "d6", "strange")) block("EACH ONE LOOKS NORMAL", 755, 860, 62, C.red, P(t, "d6", "strange")); } });
  OP({ at: "d7", sec: 4, mood: 8, head: ["ONE: INNOCENT.", "THREE: ASK."], sfx: () => [[wt("d7", "innocent"), "pop"], [wt("d7", "Three"), "hit"], [wt("d7", "answer"), "chime"]],
    draw: (t, S) => { const th = P(t, "d7", "Three"); SG10.forEach((s, i) => { const x = 215 + i * 270, on2 = i === 1 || (th && (i === 0 || i === 3)); panel(x, 560, 250, 300, s, t, pop(t, S.t0 + 0.02 + i * 0.04), on2 ? C.red : C.ink3); if (on2) check(x, 590, 1.6, C.red, 1); }); block(th ? "TIME TO ASK" : "PROBABLY NOTHING", 755, 820, 84, th ? C.red : C.green, th || 1); } });
  OP({ at: "d8", sec: 4, mood: 9, head: ["NOTICE. ASK.", "WRITE IT DOWN."], sfx: () => [[wt("d8", "notice"), "pop"], [wt("d8", "ask"), "pop"], [wt("d8", "write"), "pop"], [wt("d8", "authorities"), "stamp"]],
    draw: (t, S) => { [["NOTICE", "notice,", C.amber], ["ASK", "ask,", C.blue], ["WRITE DOWN", "write", C.lilac], ["REPORT", "tell", C.red]].forEach(([s, w, c], i) => { const k = P(t, "d8", w), x = 245 + i * 342; panel(x, 580, 310, 400, s, t, pop(t, S.t0 + 0.02 + i * 0.05), k ? c : C.ink3); if (i === 0) lens(x, 600, 74, 0.7, 1); if (i === 1) big("?", x, 680, 180, C.yellow, 1); if (i === 2) for (let j = 0; j < 4; j++) { rr(x - 100, 500 + j * 56, 200 * (k ? clamp((t - cu("d8", "write")) * 2 - j * 0.3) : 0.25), 18, 6); ctx.fillStyle = k ? C.ink2 : C.creamDk; ctx.fill(); } if (i === 3) building(x, 610, 1.9, k ? C.red : C.ink3, 1); if (i < 3) arrow(x + 156, 580, x + 186, 580, t, 1); }); } });

  // ================= 5 WHY NOBODY STOPPED IT =================
  OP({ at: "e1", sec: 5, bg: "rose", mood: 6, head: ["BACK TO THE", "17 CUSTOMERS."], sfx: () => [[t0("e1"), "hit"], [wt("e1", "wrong"), "alert"]],
    draw: (t, S) => { for (let i = 0; i < 17; i++) { const r = i < 9 ? 0 : 1, c = r ? i - 9 : i; idc(170 + c * 145 + r * 72, 450 + r * 135, 130, 0.012 * Math.sin(t * 3 + i), pop(t, S.t0 + 0.01 + i * 0.015), "", "#FBE0D8", i + 1); } if (P(t, "e1", "wrong") || P(t, "e1", "What")) block("WHAT WENT WRONG?", 755, 790, 110, C.red, P(t, "e1", "What")); } });
  OP({ at: "e2", sec: 5, bg: "rose", mood: 7, head: ["THEY SAW IT.", "AND CARRIED ON."], sfx: () => [[wt("e2", "see"), "pop"], [wt("e2", "months"), "tick"], [wt("e2", "links"), "alert"]],
    draw: (t, S) => { const m = cu("e2", "months"), l = P(t, "e2", "suspected"); panel(400, 590, 540, 430, "RISK LEVEL", t, pop(t, S.t0 + 0.01), C.red); const an = lerp(-2.6, -0.45, inOut(seg(t, S.t0 + 0.1, cu("e2", "risk") + 0.2))); [C.green, C.amber, C.red].forEach((c, i) => { ctx.beginPath(); ctx.arc(400, 720, 170, Math.PI + i * 1.047 + 0.03, Math.PI + (i + 1) * 1.047 - 0.03); ctx.lineWidth = 46; ctx.strokeStyle = c; ctx.stroke(); }); ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(400, 720); ctx.lineTo(400 + Math.cos(an) * 150, 720 + Math.sin(an) * 150); ctx.stroke(); panel(1090, 590, 600, 430, "STILL TAKING BETS", t, pop(t, S.t0 + 0.06), C.ink); const n = t > m ? Math.min(24, Math.floor((t - m) * 14) + 1) : 1; for (let i = 0; i < 24; i++) { pcard(850 + (i % 8) * 69, 510 + Math.floor(i / 8) * 95, 58, 78, 0, i < n ? C.red : C.card, 6, 1); lab(String(i % 12 + 1), 850 + (i % 8) * 69, 522 + Math.floor(i / 8) * 95, 30, i < n ? "#FFFFFF" : C.ink3); } lab("month by month · drawn example", 1090, 785, 27, C.ink2); if (l) block("SUSPECTED CRIMINAL LINKS", 755, 865, 60, C.red, l); SRC("Federal Court of Australia (Dec 2026), via iGaming Business", l ? 0 : 1); } });
  OP({ at: "e5", sec: 5, bg: "rose", mood: 7, head: ["A$11 BILLION IN.", "WEAK CHECKS."], sfx: () => [[wt("e5", "11"), "hit"], [wt("e5", "problems"), "alert"], [wt("e5", "sure"), "pop"]],
    draw: (t, S) => { const n = cu("e5", "11"), p = P(t, "e5", "problems"), s = P(t, "e5", "nobody"); jit(t, 81, 2, () => { pcard(755, 490, 1120, 280, -0.006, C.ink, 18, pop(t, S.t0 + 0.01)); big(t < n ? "A$ ?" : "A$" + Math.max(1, roll(t, n, 0.6, 11)) + " BILLION+", 755, 545, 190, C.yellow, 1, 1020); lab("deposited, January 2019 to June 2024", 755, 605, 34, "#FFFFFF"); }); [["DIRTY?", C.red], ["HONEST?", C.green]].forEach(([l, c], i) => { pcard(500 + i * 510, 760, 440, 150, 0, C.card, 16, p || pop(t, S.t0 + 0.08)); big(l, 500 + i * 510, 795, 96, "#FFFFFF", 1); }); if (s) block("NOBODY COULD BE SURE", 755, 865, 58, C.red, s); SRC("Federal Court of Australia (Dec 2026), via iGaming Business", s ? 0 : 1); } });
  OP({ at: "e3", sec: 5, bg: "rose", mood: 7, head: ["THE ONE TO QUESTION", "IS THE BEST CUSTOMER."], sfx: () => [[wt("e3", "57"), "hit"], [wt("e3", "problem"), "pop"], [wt("e3", "best"), "alert"]],
    draw: (t, S) => { const n = cu("e3", "57"), b = P(t, "e3", "best"); jit(t, 91, 2, () => { pcard(430, 580, 620, 380, -0.008, C.green, 18, pop(t, S.t0 + 0.01)); big(t < n ? "A$ ?" : "A$" + Math.max(1, roll(t, n, 0.8, 57)) + "M", 430, 635, 190, "#FFFFFF", 1, 560); lab("revenue from 17 accounts", 430, 705, 36, "#FFFFFF"); }); idc(1110, 560, 460, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.05), b ? "BEST" : "VIP", b ? C.yellow : C.note, 5); const q = P(t, "e3", "question"); if (q) big("?", 1300, 510, 190, C.red, q); if (b) block("BEST CUSTOMER", 1110, 780, 76, C.red, b, -0.03); SRC("Federal Court of Australia (Dec 2026), via iGaming Business"); } });
  OP({ at: "e4", sec: 5, bg: "rose", mood: 9, head: ["TWO DESKS.", "NEVER ONE."], sfx: () => [[wt("e4", "earns"), "chime"], [wt("e4", "never"), "stamp"], [wt("e4", "decides"), "pop"]],
    draw: (t, S) => { const n = P(t, "e4", "never"); [["SALES", "earns from the player", 380, C.amber], ["CHECKS", "decides if it's clean", 1130, C.green]].forEach(([s, l, x, c], i) => { panel(x, 580, 540, 380, s, t, pop(t, S.t0 + 0.02 + i * 0.06), c); if (i) lens(x, 570, 80, 0.7, 1); else coin(x, 560, 80, 1); lab(l, x, 725, 36); }); if (n) { rr(735, 370, 40, 440, 4); pfill(C.ink, 1); block("KEEP THEM APART", 755, 860, 70, C.red, n); } else arrow(665, 580, 845, 580, t, 1, true, C.ink, 9); } });

  // ================= 6 THE QUESTION =================
  OP({ at: "f1", sec: 6, mood: 10, head: ["THE ONE", "QUESTION."], sfx: () => [[wt("f1", "Where"), "hit"]],
    draw: (t, S) => { const w = P(t, "f1", "Where"); note(755, 800, 260, 0.03 * Math.sin(t * 3), 1, w ? CLEAN : DIRTY); jit(t, 101, 1.6, () => pcard(755, 540, 1220, 310, -0.006, w ? C.note : C.card, 24, pop(t, S.t0 + 0.01))); if (w) { big("WHERE DID THIS", 755, 530, 120, "#FFFFFF", w, 1120); big("MONEY COME FROM?", 755, 655, 120, C.yellow, w, 1120); } else big("?", 755, 630, 260, C.yellow, 1); } });
  OP({ at: "f2", sec: 6, mood: 10, head: ["HONEST PLAYERS", "CAN ANSWER."], sfx: () => [[wt("f2", "salary"), "tick"], [wt("f2", "sold"), "tick"], [wt("f2", "grandmother"), "tick"]],
    draw: (t, S) => { [["SALARY", "salary."], ["SOLD A HOUSE", "sold"], ["INHERITANCE", "grandmother"]].forEach(([s, w], i) => { const x = 300 + i * 455, k = P(t, "f2", w); doc(x, 570, 390, 430, 0.012 * (i - 1), k ? s : "• • •", pop(t, S.t0 + 0.02 + i * 0.06)); if (k) check(x, 640, 2.2, C.green, k); }); if (P(t, "f2", "money.")) block("THANK YOU", 755, 855, 72, C.green, P(t, "f2", "money.")); EX(300, 830); } });
  OP({ at: "f3", sec: 6, mood: 6, head: ["ASK EARLY.", "EXPLAIN WHY."], sfx: () => [[wt("f3", "annoyed"), "alert"], [wt("f3", "early"), "pop"], [wt("f3", "why"), "pop"], [wt("f3", "only"), "pop"]],
    draw: (t, S) => { const an = P(t, "f3", "annoyed"); phone(380, 600, 360, 540, 0.01 * Math.sin(t * 4), pop(t, S.t0 + 0.02), (w, h) => { ctx.fillStyle = C.blue; ctx.fillRect(-w / 2, -h / 2, w, 96); txt("SUPPORT", 0, -h / 2 + 78, F.title(40), "#FFFFFF", "center"); rr(-w / 2 + 22, -145, w - 70, 130, 18); pfill("#FFFFFF", 0.4, 0.05); txt("We need to ask", -w / 2 + 42, -90, F.ui(700, 28), C.ink, "left"); txt("one question…", -w / 2 + 42, -48, F.ui(700, 28), C.ink, "left"); if (an) { rr(-90, 20, w / 2 + 68, 90, 18); pfill("#FBE0D8", 0.4, 0.05); txt("Really?!", 35, 80, F.ui(700, 36), C.red, "center"); } }); [["ASK EARLY", "early,"], ["EXPLAIN WHY", "why,"], ["ONLY WHEN IT DOESN'T FIT", "only"]].forEach(([s, w], i) => { const k = P(t, "f3", w), y = 440 + i * 160; if (k) block(s, 1050, y, i === 2 ? 56 : 78, [C.amber, C.blue, C.green][i], k, 0); else pcard(1050, y, 640, 128, 0, C.card, 14, pop(t, S.t0 + 0.05 + i * 0.05)); }); } });
  OP({ at: "f4", sec: 6, mood: 9, head: ["IT MAKES SENSE?", "SAY THANK YOU."], sfx: () => [[wt("f4", "thank"), "chime"], [wt("f4", "week"), "pop"]],
    draw: (t, S) => { const y = P(t, "f4", "thank"), w = P(t, "f4", "again") || P(t, "f4", "same"); idc(380, 580, 480, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "HONEST", y ? "#DDEBDD" : C.card, 5); if (y) check(380, 760, 2.2, C.green, y); panel(1080, 580, 600, 380, "NEXT WEEK", t, pop(t, S.t0 + 0.06), w ? C.green : C.ink3); lab("Send it again, please", 1080, 560, 42, C.ink2); if (w) { cross(1080, 600, 110, w); block("DON'T ASK TWICE", 1080, 820, 66, C.green, w); } else lab("…", 1080, 660, 80, C.ink3); } });

  // ================= 7 YOUR SIDE =================
  OP({ at: "g1", sec: 7, mood: 8, head: ["ASKED FOR PROOF?", "IT'S ROUTINE."], sfx: () => [[wt("g1", "proof"), "pop"], [wt("g1", "law"), "stamp"]],
    draw: (t, S) => { const l = P(t, "g1", "law"); phone(390, 590, 370, 560, -0.01, pop(t, S.t0 + 0.02), (w, h) => { txt("DOCUMENT CHECK", 0, -170, F.title(40), C.ink, "center"); rr(-w / 2 + 34, -120, w - 68, 180, 14); pfill("#FFFFFF", 0.4, 0.05); txt("Please upload", 0, -50, F.ui(700, 32), C.ink2, "center"); txt("a payslip", 0, -4, F.ui(700, 32), C.ink2, "center"); rr(-w / 2 + 60, 110, w - 120, 84, 18); pfill(C.blue, 0.4); txt("UPLOAD", 0, 168, F.title(46), "#FFFFFF", "center"); }); building(1080, 540, 3.2, l ? C.green : "#8E7B5E", pop(t, S.t0 + 0.06)); if (l) block("THE LAW SAYS CHECK", 1080, 790, 74, C.green, l); EX(390, 905); } });
  OP({ at: "g2", sec: 7, mood: 9, head: ["REAL SITE.", "NOT A LINK."], sfx: () => [[wt("g2", "real"), "chime"], [wt("g2", "Never"), "stamp"]],
    draw: (t, S) => { const r = P(t, "g2", "upload"), n = P(t, "g2", "Never"); panel(410, 580, 580, 420, "YOU LOG IN YOURSELF", t, pop(t, S.t0 + 0.02), C.green); pcard(410, 540, 480, 86, 0, "#FFFFFF", 30, 1); lab("my-betting-site", 410, 554, 40, C.ink2); if (r) check(410, 690, 2.2, C.green, r); else lock(410, 690, 1.3, C.green, 1); panel(1100, 580, 580, 420, "A LINK IN A MESSAGE", t, pop(t, S.t0 + 0.06), n ? C.red : C.ink3); pcard(1100, 540, 480, 86, 0, "#FFFFFF", 30, 1); lab("click-here-fast", 1100, 554, 40, n ? C.red : C.ink3); if (n) cross(1100, 690, 70, n); EX(755, 860); } });
  OP({ at: "g3", sec: 7, mood: 7, head: ["“JUST PASS IT", "THROUGH?” NO."], sfx: () => [[wt("g3", "pay"), "chime"], [wt("g3", "no"), "stamp"], [wt("g3", "crime"), "alert"]],
    draw: (t, S) => { const n = P(t, "g3", "no."), c = P(t, "g3", "crime"); note(230, 580, 240, 0.02, pop(t, S.t0 + 0.02), DIRTY); arrow(380, 580, 500, 580, t, 1, true, C.red, 10); idc(755, 580, 420, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.04), "YOU", c ? "#FBE0D8" : C.note, 5); arrow(1000, 580, 1120, 580, t, 1, true, C.red, 10); note(1270, 580, 240, -0.02, pop(t, S.t0 + 0.08), CLEAN); if (n) block("NO", 755, 800, 170, C.red, n, -0.04); } });

  // ================= 8 VERDICT =================
  OP({ at: "h1", sec: 8, bg: "rose", mood: 12, head: ["CLEAN ONLY IF", "NOBODY ASKS."], sfx: () => [[wt("h1", "clean"), "pop"], [wt("h1", "nobody"), "hit"], [wt("h1", "from"), "lock"]],
    draw: (t, S) => { const n = P(t, "h1", "nobody"); washer(400, 590, 1.2, t, pop(t, S.t0 + 0.01), n ? 0.05 : 1.2, n ? DIRTY : CLEAN); arrow(650, 590, 780, 590, t, 1, true, C.ink, 10); note(1090, 520, 420, 0.03 * Math.sin(t * 3), pop(t, S.t0 + 0.06), n ? DIRTY : CLEAN); if (n) block("WHERE IS IT FROM?", 1080, 780, 84, C.green, n, -0.02); } });

  // ================= 9 NEXT =================
  OP({ at: "z1", sec: 9, mood: 13, head: ["THE LAST EPISODE:", "FAKE NEW PLAYERS."], sfx: () => [[wt("z1", "thousands"), "grains", 1], [wt("z1", "pays"), "chime"], [wt("z1", "none"), "alert"]],
    draw: (t, S) => { const n = P(t, "z1", "none"), th = cu("z1", "thousands"); for (let i = 0; i < 28; i++) idc(180 + (i % 7) * 130, 430 + Math.floor(i / 7) * 120, 114, 0, i < 5 ? pop(t, S.t0 + 0.02 + i * 0.04) : pop(t, th + (i - 5) * 0.03), "", n ? "#FBE0D8" : C.card, i + 1); door(1240, 590, 300, 460, t, pop(t, S.t0 + 0.05)); for (let i = 0; i < 3; i++) { const k = (t * 0.7 + i / 3) % 1; coin(lerp(1090, 1010, k), 480 + i * 100, 28, clamp(Math.sin(k * Math.PI) * 4)); } if (n) block("NONE OF THEM REAL", 570, 700, 90, C.red, n, -0.03); } });
  OP({ at: "z2", sec: 9, mood: 13, head: ["WHAT WOULD", "YOU SAY?"], sfx: () => [[wt("z2", "Tell"), "pop"], [wt("z2", "subscribe"), "chime"]],
    draw: (t, S) => { ["“My job.”", "“A gift.”", "“None of your business!”"].forEach((s, i) => { const y = 420 + i * 125; jit(t, 111 + i, 1.4, () => pcard(755, y, [520, 520, 940][i], 104, 0.006 * (i - 1), [C.note, "#DDEBDD", "#FBE0D8"][i], 24, pop(t, S.t0 + 0.03 + i * 0.12))); lab(s, 755, y + 17, 50, C.ink, pop(t, S.t0 + 0.05 + i * 0.12)); }); const k = P(t, "z2", "Tell"), u = P(t, "z2", "subscribe"); if (k) block("TELL ME IN THE COMMENTS", 480, 815, 56, C.red, k); if (u) block("SUBSCRIBE", 1160, 815, 72, C.green, u, 0.02); lab("18+ · educational, not gambling advice", 755, 905, 26, C.ink2); } });
  OP({ at: "z3", sec: 9, bg: "terra", mood: 14, head: ["A$152 MILLION.", "FROM WHERE?"], sfx: () => [[wt("z3", "million"), "hit"], [wt("z3", "from") + 0.35, "chord"]],
    draw: (t, S) => { note(755, 540, 720, 0.02 * Math.sin(t * 3), pop(t, S.t0 + 0.01), P(t, "z3", "Where") ? DIRTY : CLEAN); if (P(t, "z3", "Where")) big("?", 755, 640, 300, C.yellow, P(t, "z3", "Where")); jit(t, 171, 1.5, () => { pcard(755, 815, 900, 120, -0.008, C.card, 18, pop(t, S.t0 + 0.3)); big("NEXT: THE FINAL EPISODE", 755, 842, 72, C.yellow, pop(t, S.t0 + 0.3), 840); }); lab("18+ · educational, not gambling advice · screens and amounts are examples unless sourced", 755, 910, 24, "#FFF1E6"); } });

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

  const SURPRISE = [wt("i1", "152"), wt("i3", "185"), wt("b3", "receipt"), wt("c2", "629"), wt("d2", "millionaire"), wt("e5", "11"), wt("e3", "best"), wt("h1", "nobody")];
  const QUESTION = [["i4", t0("i4"), wt("i4", "stops") + 0.4], ["a1", t0("a1"), wt("a1", "laundering") + 0.4], ["d1", t0("d1"), wt("d1", "signs") + 0.4], ["e1", wt("e1", "What"), t1("e1")], ["f1", wt("f1", "Where"), t1("f1")], ["h1", t0("h1"), wt("h1", "clean") + 0.4], ["z2", t0("z2"), wt("z2", "from") + 0.4]].map((x) => [x[1] - 0.1, x[2] + 0.2]);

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
