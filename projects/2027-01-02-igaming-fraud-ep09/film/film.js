// Paper Cut, landscape (1920x1080) long-form explainer. Pure Canvas 2D, same look as the paper-cut reels:
// cream torn paper, Anton titles (white + yellow, black outline), two-word paper-strip captions with one red keyword,
// red seals, step badges, paper cards with drop shadows and grain, 12 fps boil, and the creator's Lottie host (bottom right).
// Contract: window.render(t), window.DUR, window.READY, window.EV, window.SCENES (k = music mood), window.CHAPTERS.
// Layout: badge + section strip y 30-90 · headline y 110-250 (x 110, left aligned) · stage x 90-1420, y 290-890
// · SOURCE strip y ~915 · captions y ~990 (centred on x 755) · host right column (x 1440-1900), feet at the bottom.
// This video: iGaming Fraud Files, episode 9: match-fixing. Values on screen marked "example" are illustrative.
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
  const SECTIONS = ["INTRO", "THE DEAL", "A REAL CASE", "HOW DATA SEES IT", "5 WARNING SIGNS", "AN ALERT ISN'T PROOF", "WHAT STOPS IT", "IF YOU BET", "THE ANSWER", "NEXT"];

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
  const building = (cx, cy, s, col, a = 1) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.scale(s, s); poly([[-54, -14], [0, -46], [54, -14]]); pfill(col, 0.6); [-38, -13, 13, 38].forEach((x) => { rr(x - 7, -10, 14, 40, 2); pfill(col, 0.3); }); rr(-54, 32, 108, 13, 3); pfill(col, 0.5); ctx.restore(); };
  function bubble(s, x, y, px, a, col = C.card, tc = C.ink) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, x, y); ctx.font = F.title(px); const w = ctx.measureText(s).width + px * 0.9; rr(x - w / 2, y - px * 0.85, w, px * 1.6, px * 0.4); pfill(col, 0.8); poly([[x - 26, y + px * 0.7], [x + 14, y + px * 0.7], [x - 36, y + px * 1.2]]); pfill(col, 0); txt(s, x, y + px * 0.32, F.title(px), tc, "center"); ctx.restore(); }
  function chips(cx, cy, n, r, col = C.red, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); for (let i = 0; i < n; i++) { const y = cy - i * r * 0.34; ctx.beginPath(); ctx.ellipse(cx, y, r, r * 0.42, 0, 0, 7); ctx.fillStyle = "#2A2320"; ctx.fill(); ctx.beginPath(); ctx.ellipse(cx, y - r * 0.12, r, r * 0.42, 0, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.setLineDash([r * 0.3, r * 0.34]); ctx.lineWidth = r * 0.14; ctx.strokeStyle = "#FFFFFF"; ctx.beginPath(); ctx.ellipse(cx, y - r * 0.12, r * 0.86, r * 0.34, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); } ctx.restore(); }
  function playc(cx, cy, w, v, s, rot = 0, a = 1, back = 0) { if (a <= 0) return; const h = w * 1.4, red = s === "♥" || s === "♦"; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot); rr(-w / 2, -h / 2, w, h, w * 0.09); pfill(back ? C.blue : "#FFFFFF", 0.8, 0.04); if (back) { rr(-w * 0.4, -h * 0.43, w * 0.8, h * 0.86, w * 0.05); ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = w * 0.04; ctx.stroke(); txt("?", 0, w * 0.2, F.title(w * 0.6), "#FFFFFF", "center"); } else { txt(v, 0, w * 0.02, F.title(w * 0.56), red ? C.red : C.ink, "center"); txt(s, 0, w * 0.5, `400 ${w * 0.48}px "DejaVu Sans", sans-serif`, red ? C.red : C.ink, "center"); } ctx.restore(); }
  // poker table: 6 seats; team = linked seat numbers (0-based); o.hot = seat to light up
  const SEAT = [[-0.52, -0.92], [0, -1.12], [0.52, -0.92], [0.52, 0.92], [0, 1.12], [-0.52, 0.92]];
  function table(cx, cy, w, t, a = 1, o = {}) { if (a <= 0) return; const h = w * 0.42; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.beginPath(); ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, 7); pfill("#6B4127", 1.2); ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.455, h * 0.42, 0, 0, 7); pfill(C.green, 0.3); ctx.restore(); const team = o.team || [], n = o.names || ["1", "2", "3", "4", "5", "6"], sw = o.sw || w * 0.17, pos = SEAT.map(([x, y]) => [cx + x * w * 0.62, cy + y * h * 0.62]); if (o.link) team.forEach((s, i) => { const u = team[(i + 1) % team.length]; string(pos[s][0], pos[s][1], pos[u][0], pos[u][1], clamp(o.link * team.length - i), C.red, 8); }); pos.forEach(([x, y], i) => { const bad = team.includes(i) && o.link; idc(x, y, sw, 0.01 * Math.sin(t * 3 + i), pop(t, (o.t0 || 0) + i * 0.05), n[i] || "", bad ? "#F4B2A2" : o.hot === i ? C.note : C.card, i + 2); }); if (o.pot !== 0) { chips(cx - w * 0.05, cy + h * 0.06, 3, w * 0.035, C.red); chips(cx + w * 0.04, cy + h * 0.07, 4, w * 0.035, C.blue); } return pos; }
  // three panels, each revealed on its word: [label, word, colour, draw(x, k)]
  function trio(t, S, id, L, o = {}) { const cy = o.cy || 580, h = o.h || 410, n = L.length, w = n === 2 ? 580 : 400, gap = n === 2 ? 700 : 455, x0 = n === 2 ? 405 : 300; L.forEach(([s, wd, c, dr], i) => { const x = x0 + i * gap, k = wd ? P(t, id, wd) : 1; panel(x, cy, w, h, k || o.show ? s : "?", t, pop(t, S.t0 + 0.02 + i * 0.07), k ? c : C.ink3); if (dr) dr(x, k); }); }
  // list of rows, each ticked on its word: [text, word]
  function list(t, S, id, L, cx, y0, w, o = {}) { const g = o.g || 118, px = o.px || 40; L.forEach(([s, wd], i) => { const k = P(t, id, wd), y = y0 + i * g; jit(t, 60 + i, 1.2, () => pcard(cx, y, w, g * 0.82, 0, k ? (o.bad ? "#FBE0D8" : "#DDEBDD") : C.card, 12, pop(t, S.t0 + 0.04 + i * 0.06))); if (k) { lab(s, cx - w / 2 + 34, y + px * 0.35, px, C.ink, k, "left"); o.bad ? cross(cx + w / 2 - 50, y, 26, k) : check(cx + w / 2 - 50, y, 0.85, C.green, k); } else lab("?", cx - w / 2 + 34, y + px * 0.35, px, C.ink3, 1, "left"); }); }
  function numcard(cx, cy, w, h, s, sub, col, a, tc = C.yellow, seed = 1) { if (a <= 0) return; jit(1, seed, 0.1, () => { pcard(cx, cy, w, h, -0.008, col, 18, a); big(s, cx, cy + h * (sub ? 0.16 : 0.24), h * 0.66, tc, a, w * 0.9); if (sub) lab(sub, cx, cy + h * 0.4, Math.min(34, h * 0.17), "#FFFFFF", a); }); }
  function rowsteps(t, names, cur) { names.forEach((s, i) => { const x = 195 + i * 280, on2 = i === cur, d = i < cur; jit(t, 20 + i, on2 ? 2 : 0.7, () => { pcard(x, 336, 262, 74, 0, on2 ? C.yellow : d ? "#DDEBDD" : C.card, 12, 1); }); lab(s, x + 14, 349, 30, on2 || d ? C.ink : C.ink3); stepBadge(i + 1, x - 122, 308, on2 || d, 1, 22); }); }
  function five(t, S, L) { L.forEach((s, i) => { const y = 370 + i * 112, k = pop(t, S.t0 + 0.04 + i * 0.12); if (k > 0) { jit(t, 121 + i, 1.2, () => pcard(755, y, 900, 98, (i % 2 ? 1 : -1) * 0.006, C.card, 14, k)); stepBadge(i + 1, 350, y, true, k, 34); big(s, 790, y + 26, 66, i % 2 ? "#FFFFFF" : C.yellow, k); } }); }
  const endlab = (s) => lab(s, 755, 910, 24, "#FFF1E6");
  function ask(t, S, L, cw = "Tell", sw = "subscribe") { L.forEach((s, i) => { const y = 520 + 10 * Math.sin(t * 3 + i); jit(t, 151 + i, 1.4, () => pcard(300 + i * 455, y, 410, 210, (i - 1) * 0.03, i === 1 ? C.note : C.card, 12, pop(t, S.t0 + 0.02 + i * 0.09))); big(s, 300 + i * 455, y + 22, 64, i % 2 ? "#FFFFFF" : C.yellow, pop(t, S.t0 + 0.02 + i * 0.09), 370); }); const k = P(t, "z2", cw), u = P(t, "z2", sw); if (k) block("TELL ME IN THE COMMENTS", 480, 790, 56, C.red, k); if (u) block("SUBSCRIBE", 1160, 790, 72, C.green, u, 0.02); lab("18+ · educational, not gambling advice", 755, 900, 26, C.ink2); }
  const cards3 = (i) => [C.red, C.blue, C.amber, C.green][i % 4];
  const SG = ["BIG MONEY", "NEW ACCOUNT", "ODD BET", "ONE PLACE", "NO FEAR"];
  // football pitch (top view) with a moving ball; label tiles only, no figures
  function pitch(cx, cy, w, t, a = 1, o = {}) { if (a <= 0) return; const h = w * 0.6; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); rr(-w / 2, -h / 2, w, h, 12); pfill(C.green, 1); ctx.save(); rr(-w / 2, -h / 2, w, h, 12); ctx.clip(); ctx.fillStyle = "rgba(255,255,255,0.09)"; for (let i = 0; i < 8; i += 2) ctx.fillRect(-w / 2 + i * w / 8, -h / 2, w / 8, h); ctx.restore(); ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = Math.max(3, w * 0.007); ctx.strokeRect(-w * 0.46, -h * 0.44, w * 0.92, h * 0.88); ctx.beginPath(); ctx.moveTo(0, -h * 0.44); ctx.lineTo(0, h * 0.44); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, h * 0.17, 0, 7); ctx.stroke(); [-1, 1].forEach((s) => ctx.strokeRect(s < 0 ? -w * 0.46 : w * 0.46 - w * 0.13, -h * 0.24, w * 0.13, h * 0.48)); if (o.ball !== 0) { const bx = w * 0.36 * Math.sin(t * 0.9), by = h * 0.3 * Math.sin(t * 1.7); ctx.beginPath(); ctx.arc(bx, by, w * 0.022, 0, 7); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.stroke(); } ctx.restore(); }
  // price line: f(u) 0..1 -> -1..1, drawn up to g
  function chart(cx, cy, w, h, head, t, a, g, f, col, band = C.ink) { panel(cx, cy, w, h, head, t, a, band); if (a <= 0) return; ctx.save(); ctx.strokeStyle = C.creamDk; ctx.lineWidth = 3; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(cx - w * 0.45, cy - h * 0.3 + i * h * 0.19); ctx.lineTo(cx + w * 0.45, cy - h * 0.3 + i * h * 0.19); ctx.stroke(); } ctx.strokeStyle = col; ctx.lineWidth = 11; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.beginPath(); let lx = 0, ly = 0; const n = 80; for (let i = 0; i <= n * clamp(g); i++) { const u = i / n; lx = cx - w * 0.45 + w * 0.9 * u; ly = cy + h * 0.1 - h * 0.3 * f(u); i ? ctx.lineTo(lx, ly) : ctx.moveTo(lx, ly); } ctx.stroke(); if (lx) { ctx.beginPath(); ctx.arc(lx, ly, 13 + 3 * Math.sin(t * 8), 0, 7); ctx.fillStyle = col; ctx.fill(); } ctx.restore(); }
  const calm = (u) => 0.12 * Math.sin(u * 22) + 0.05 * Math.sin(u * 61), jump = (u) => calm(u) + (u > 0.55 ? Math.min(1, (u - 0.55) * 6) : 0);
  const slipB = (cx, cy, w, l1, l2, col, a, rot = 0) => { if (a <= 0) return; pcard(cx, cy, w, w * 0.46, rot, "#FFFFFF", 8, a); lab(l1, cx, cy - w * 0.03, w * 0.095, C.ink, a); lab(l2, cx, cy + w * 0.13, w * 0.11, col, a); };

  // ================= COLD OPEN =================
  OP({ at: "i1", sec: 0, mood: 2, head: ["DECIDED BEFORE", "THE KICK-OFF."], sfx: () => [[t0("i1"), "hit"], [wt("i1", "data"), "alert"]],
    draw: (t, S) => { const d = P(t, "i1", "data"); pitch(480, 590, 760, t, 1); block("0 - 3", 480, 590, 150, C.red, pop(t, S.t0 + 0.25), -0.04); chart(1150, 590, 520, 440, "THE BETTING DATA", t, 1, d ? 1 : 0.5 * seg(t, S.t0, S.t0 + 1.5), jump, d ? C.red : C.blue, d ? C.red : C.ink); if (d) block("IT KNEW FIRST", 1150, 850, 70, C.red, d); lab("kick-off: in 2 hours", 480, 850, 38); EX(230, 890); } });
  OP({ at: "i2", sec: 0, mood: 7, head: ["ONE YEAR.", "TWO NUMBERS."], sfx: () => [[wt("i2", "300"), "hit"], [wt("i2", "54"), "hit"]],
    draw: (t, S) => { const n = cu("i2", "300"), m = cu("i2", "54"), pm = P(t, "i2", "54"); trio(t, S, "i2", [["ALERTS", "300", C.amber, (x, k) => { big(t < n ? "?" : String(Math.max(1, roll(t, n, 0.8, 300))), x, 660, 230, C.yellow, 1, 500); lab("strange bets, reported", x, 740, 36); }], ["PROVEN", "54", C.red, (x, k) => { big(pm ? String(Math.max(1, roll(t, m, 0.6, 54))) : "?", x, 660, 230, pm ? "#FF8A70" : C.yellow, 1, 500); lab("matches found corrupt", x, 740, 36); }]], { show: 1, h: 460 }); SRC("International Betting Integrity Association, 2025 integrity report (Feb 2026) · iGaming Business"); } });
  OP({ at: "i3", sec: 0, mood: 5, head: ["AN ALERT", "ISN'T PROOF."], sfx: () => [[wt("i3", "question"), "pop"], [wt("i3", "years"), "drain"]],
    draw: (t, S) => { const y = P(t, "i3", "years"); panel(400, 590, 540, 430, "AN ALERT", t, pop(t, S.t0 + 0.02), C.amber); big("?", 400, 720, 300, C.yellow, 1); panel(1110, 590, 540, 430, "PROOF", t, pop(t, S.t0 + 0.08), y ? C.red : C.ink3); if (y) { ["2023", "2024", "2025", "2026"].forEach((s, i) => { pcard(960 + i * 100, 590 - i * 8, 130, 170, (rnd(i) - 0.5) * 0.12, "#FFFFFF", 8, pop(t, cu("i3", "years") + i * 0.1)); lab(s, 960 + i * 100, 605 - i * 8, 40, C.ink); }); } else clock(1110, 600, 120, t, 1, C.ink, 7); } });
  OP({ at: "i4", sec: 0, mood: 1, head: ["A SECRET", "ONLY A FEW KNOW."], sfx: () => [[wt("i4", "fix"), "pop"], [wt("i4", "ask"), "pop"], [wt("i4", "expose"), "chime"]],
    draw: (t, S) => trio(t, S, "i4", [["HOW IT WORKS", "work?", C.blue, (x) => pitch(x, 590, 320, t, 1)], ["WHO THEY ASK", "Who", C.amber, (x) => idc(x, 590, 290, 0.02 * Math.sin(t * 3), 1, "YOU?", C.note, 5)], ["HOW IT SHOWS", "strange", C.red, (x, k) => { slipB(x, 560, 280, "LOSE BY 3+", "€2,000", C.red, 1); if (k) lens(x + 40, 610, 90, 0.7, k); }]]) });

  // ================= 1 THE DEAL =================
  OP({ at: "a1", sec: 1, mood: 3, head: ["NOT THE", "BIG STARS."], sfx: () => [[wt("a1", "movies"), "pop"], [wt("a1", "stars"), "stamp"]],
    draw: (t, S) => { const s = P(t, "a1", "stars"); idc(755, 590, 560, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.01), "SUPERSTAR", C.note, 7); for (let i = 0; i < 6; i++) { const an = i / 6 * 6.28 + t * 0.4; ctx.save(); ctx.translate(755 + Math.cos(an) * 470, 590 + Math.sin(an) * 210); ctx.rotate(t); poly(Array.from({ length: 10 }, (_, j) => { const r = j % 2 ? 16 : 38, q = j / 10 * 6.283 - 1.57; return [Math.cos(q) * r, Math.sin(q) * r]; })); pfill(C.yellow, 0.6); ctx.restore(); } if (s) cross(755, 590, 180, s); } });
  OP({ at: "a2", sec: 1, mood: 5, head: ["SMALL LEAGUES.", "SMALL PAY."], sfx: () => [[wt("a2", "little"), "pop"], [wt("a2", "watching"), "drain"]],
    draw: (t, S) => { const w = P(t, "a2", "watching"); pitch(500, 600, 760, t, pop(t, S.t0 + 0.02)); panel(1150, 480, 480, 220, "MONTHLY PAY", t, pop(t, S.t0 + 0.08), C.amber); big("€600", 1150, 550, 110, C.yellow, 1); panel(1150, 740, 480, 220, "CROWD", t, pop(t, S.t0 + 0.14), w ? C.red : C.ink); big(w ? "37" : "?", 1150, 810, 110, "#FFFFFF", 1); EX(1150, 885); } });
  OP({ at: "a3", sec: 1, mood: 6, head: ["YOU DON'T HAVE", "TO LOSE IT ALL."], sfx: () => [[wt("a3", "goals"), "tick"], [wt("a3", "set"), "tick"], [wt("a3", "corner"), "tick"]],
    draw: (t, S) => trio(t, S, "a3", [["HOW MANY GOALS", "goals.", C.blue, (x) => { big("3+", x, 670, 220, C.yellow, 1); }], ["ONE BAD SET", "set.", C.amber, (x) => { big("0 : 6", x, 660, 150, C.yellow, 1, 360); }], ["AN EXTRA CORNER", "corner.", C.red, (x) => { ctx.strokeStyle = C.ink2; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x - 50, 720); ctx.lineTo(x - 50, 480); ctx.stroke(); poly([[x - 50, 480], [x + 90 + 10 * Math.sin(t * 6), 520], [x - 50, 565]]); pfill(C.red, 0.6); ctx.beginPath(); ctx.arc(x + 60, 710, 26, 0, 7); pfill("#FFFFFF", 0.5); }]]) });
  OP({ at: "a4", sec: 1, mood: 6, head: ["“THE RESULT", "WAS REAL.”"], sfx: () => [[wt("a4", "real"), "pop"], [wt("a4", "knew"), "alert"], [wt("a4", "bet"), "hit"]],
    draw: (t, S) => { const k = P(t, "a4", "knew"), b = P(t, "a4", "bet."); idc(360, 590, 440, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "PLAYER", C.note, 5); bubble("IT WAS REAL", 520, 400, 66, P(t, "a4", "real.") || pop(t, S.t0 + 0.5)); [["SOMEBODY KNEW", k, C.amber], ["SOMEBODY BET", b, C.red]].forEach(([s, q, c], i) => { panel(1090, 460 + i * 270, 600, 230, q ? s : "?", t, pop(t, S.t0 + 0.08 + i * 0.07), q ? c : C.ink3); if (q) i ? slipB(1090, 750, 260, "4 CORNERS", "€500", C.red, q) : big("!", 1090, 550, 150, C.yellow, q); }); EX(360, 870); } });
  OP({ at: "a5", sec: 1, mood: 5, head: ["TENNIS, 2025:", "THE LOWER LEVELS."], sfx: () => [[wt("a5", "lower"), "hit"], [wt("a5", "travel"), "drain"]],
    draw: (t, S) => { const l = P(t, "a5", "lower"), tr = P(t, "a5", "travel"); [["TOP TOURNAMENTS", 460], ["MIDDLE", 700], ["LOWER LEVELS", 940]].forEach(([s, w], i) => { const y = 430 + i * 150; jit(t, 31 + i, 1.2, () => pcard(620, y, w, 130, 0, l && i === 2 ? C.red : [C.note, C.card, C.amber][i], 10, pop(t, S.t0 + 0.02 + i * 0.07))); lab(s, 620, y + 15, 40, l && i === 2 ? "#FFFFFF" : C.ink); }); if (l) block("MOST ALERTS", 1230, 730, 70, C.red, l); if (tr) { bubble("PRIZE < TRAVEL", 1180, 470, 62, tr); } SRC("International Tennis Integrity Agency, 2025 quarterly match alerts"); } });

  // ================= 2 REAL CASE =================
  OP({ at: "b1", sec: 2, bg: "rose", mood: 6, head: ["HONG KONG,", "MAY 2026."], sfx: () => [[t0("b1"), "hit"], [wt("b1", "prison"), "stamp"], [wt("b1", "agent"), "pop"]],
    draw: (t, S) => { const p = P(t, "b1", "prison"); ["PLAYER", "PLAYER", "AGENT"].forEach((s, i) => { const x = 300 + i * 455, k = i < 2 ? P(t, "b1", "Two") : P(t, "b1", "agent"); panel(x, 580, 400, 420, s, t, pop(t, S.t0 + 0.02 + i * 0.06), k ? C.red : C.ink); idc(x, 580, 270, 0, 1, "", "#FBE0D8", i + 5); if (p) for (let j = 0; j < 5; j++) { rr(x - 160 + j * 76, 440, 16, 330, 5); pfill(C.ink2, 0.4); } }); if (p) block("PRISON", 755, 840, 96, C.red, p); SRC("Independent Commission Against Corruption, Hong Kong (29 May 2026) · AP · appeals pending when last reported"); } });
  OP({ at: "b2", sec: 2, bg: "rose", mood: 7, head: ["THE FIRST TRY", "FAILED."], sfx: () => [[wt("b2", "offered"), "pop"], [wt("b2", "no."), "stamp"], [wt("b2", "reported"), "chime"]],
    draw: (t, S) => { const o = P(t, "b2", "offered"), n = P(t, "b2", "no."), r = P(t, "b2", "reported"); idc(300, 580, 380, 0, pop(t, S.t0 + 0.02), "PLAYER", "#FBE0D8", 5); idc(1160, 440, 340, 0.02, pop(t, S.t0 + 0.08), "TEAMMATE", C.note, 3); idc(1160, 720, 340, -0.02, pop(t, S.t0 + 0.12), "TEAMMATE", C.note, 4); if (o) { [[440], [720]].forEach(([y]) => { arrow(500, 580, 970, y, t, o, !n, C.red, 9); }); lab("money, to lose by more", 690, 850, 36, C.ink, o); } if (n) { cross(735, 512, 60, n); cross(735, 648, 60, n); } if (r) block("REPORTED", 1160, 580, 88, C.green, r, -0.03); SRC("Independent Commission Against Corruption, Hong Kong (29 May 2026) · appeals pending when last reported"); } });
  OP({ at: "b3", sec: 2, bg: "rose", mood: 7, head: ["NEXT SEASON,", "THEY WENT AHEAD."], sfx: () => [[wt("b3", "ahead"), "alert"], [wt("b3", "30"), "hit"]],
    draw: (t, S) => { const n = P(t, "b3", "30"); for (let i = 0; i < 32; i++) { const x = 170 + (i % 8) * 167, y = 365 + Math.floor(i / 8) * 108; pitch(x, y, 145, t + i, pop(t, S.t0 + 0.02 + i * 0.01)); if (n && t > cu("b3", "30") + i * 0.02) { ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 8; ctx.strokeRect(x - 74, y - 45, 148, 90); ctx.restore(); } } numcard(755, 800, 760, 170, n ? "30+ MATCHES" : "?", "", C.ink, pop(t, S.t0 + 0.1)); SRC("Independent Commission Against Corruption, Hong Kong (29 May 2026) · appeals pending when last reported"); } });
  OP({ at: "b4", sec: 2, bg: "rose", mood: 7, head: ["17 MONTHS.", "NOT MILLIONS."], sfx: () => [[wt("b4", "17"), "hit"], [wt("b4", "Tens"), "pop"], [wt("b4", "millions"), "stamp"]],
    draw: (t, S) => { const n = P(t, "b4", "17"), b = P(t, "b4", "Tens"), m = P(t, "b4", "millions"); numcard(410, 580, 580, 400, n ? "17" : "?", "months, the longest", C.ink, pop(t, S.t0 + 0.02)); panel(1110, 580, 600, 400, "THE BETS", t, pop(t, S.t0 + 0.08), b ? C.amber : C.ink3); if (b) { big("TENS OF", 1110, 580, 96, C.yellow, b, 520); big("THOUSANDS", 1110, 680, 96, C.yellow, b, 520); lab("Hong Kong dollars", 1110, 740, 36, C.ink, b); } else big("?", 1110, 690, 220, C.yellow, 1); if (m) block("NOT MILLIONS", 1110, 830, 70, C.red, m); SRC("ICAC: “at least several tens of thousands of dollars in over 30 matches” · appeals pending when last reported"); } });
  OP({ at: "b5", sec: 2, bg: "rose", mood: 6, head: ["A CAREER, FOR", "VERY LITTLE."], sfx: () => [[wt("b5", "career"), "pop"], [wt("b5", "little"), "drain"]],
    draw: (t, S) => { const l = P(t, "b5", "little"), tilt = 0.18 * inOut(seg(t, cu("b5", "career"), cu("b5", "little") + 0.4)); ctx.save(); ctx.translate(755, 470); ctx.rotate(-tilt); rr(-470, -10, 940, 20, 6); pfill(C.ink2, 0.8); ctx.restore(); poly([[755, 470], [830, 830], [680, 830]]); pfill(C.ink2, 0.8); const yl = 470 + 470 * Math.sin(tilt), yr = 470 - 470 * Math.sin(tilt); pitch(300, yl + 130, 330, t, pop(t, S.t0 + 0.02)); lab("a career", 300, yl + 280, 40); chips(1210, yr + 110, 2, 70, C.amber, pop(t, S.t0 + 0.08)); lab("the money", 1210, yr + 180, 40); if (l) block("NOT WORTH IT", 1130, 780, 80, C.red, l); } });

  // ================= 3 HOW DATA SEES IT =================
  OP({ at: "c1", sec: 3, mood: 3, head: ["HOW DOES DATA", "NOTICE?"], sfx: () => [[wt("c1", "notice"), "pop"]],
    draw: (t, S) => { chart(755, 590, 1160, 480, "A NORMAL MATCH: THE PRICE", t, 1, seg(t, S.t0 - 0.2, S.t1), calm, C.blue); if (on(t, "c1", "normal")) block("NORMAL", 755, 860, 72, C.green, P(t, "c1", "normal")); } });
  OP({ at: "c2", sec: 3, mood: 5, head: ["EVERY PRICE", "TELLS A STORY."], sfx: () => [[wt("c2", "lose"), "pop"], [wt("c2", "injury"), "alert"], [wt("c2", "moves"), "snap"]],
    draw: (t, S) => { const i1 = P(t, "c2", "injury"); chart(980, 590, 800, 480, "THE PRICE", t, pop(t, S.t0 + 0.02), i1 ? seg(t, cu("c2", "injury") - 2, cu("c2", "moves") + 0.6) : 0.5 * seg(t, S.t0, cu("c2", "news,") + 0.2), jump, C.blue); panel(320, 590, 400, 400, i1 ? "NEWS" : "THE TEAMS", t, pop(t, S.t0 + 0.08), i1 ? C.red : C.ink); if (i1) { rr(290, 520, 60, 180, 8); pfill(C.red, 0.3); rr(230, 580, 180, 60, 8); pfill(C.red, 0); lab("injury", 320, 755, 42); } else { [["STRONG", "1.30"], ["WEAK", "9.00"]].forEach(([s, v], i) => { pcard(320, 530 + i * 140, 340, 116, 0, "#FFFFFF", 10, 1); lab(s, 175, 545 + i * 140, 40, C.ink, 1, "left"); lab(v, 465, 545 + i * 140, 44, C.red, 1, "right"); }); } EX(320, 830); } });
  OP({ at: "c3", sec: 3, mood: 7, head: ["THE PRICE MOVES.", "THERE'S NO NEWS."], sfx: () => [[wt("c3", "moves"), "snap"], [wt("c3", "injured"), "tick"], [wt("c3", "fine"), "tick"], [wt("c3", "sure"), "alert"]],
    draw: (t, S) => { chart(980, 590, 800, 480, "THE PRICE", t, pop(t, S.t0 + 0.02), 0.5 + 0.5 * seg(t, S.t0 + 0.1, cu("c3", "news.")), jump, C.red, C.red); list(t, S, "c3", [["News? None", "news."], ["Injury? None", "injured."], ["Weather? Fine", "fine."]], 320, 460, 440, { g: 130, px: 38 }); if (on(t, "c3", "sure")) block("SOMEBODY IS VERY SURE", 755, 870, 64, C.red, P(t, "c3", "sure")); EX(150, 840); } });
  OP({ at: "c6", sec: 3, mood: 5, head: ["ONE PERSON RUNS", "THE OTHER WAY."], sfx: () => [[wt("c6", "running"), "alert"], [wt("c6", "look"), "chime"]],
    draw: (t, S) => { const r = P(t, "c6", "running"); ctx.fillStyle = "#CFC7BA"; ctx.fillRect(90, 380, 1330, 430); for (let i = 0; i < 36; i++) { const u = ((t * 0.07 + (i % 9) / 9) % 1), x = lerp(100, 1400, u), y = 420 + Math.floor(i / 9) * 115; idc(x, y, 88, 0, clamp(Math.sin(u * Math.PI) * 6), "", C.card, i + 1); } if (r) { const u = ((t - cu("c6", "running")) * 0.24) % 1, x = lerp(1380, 120, u); idc(x, 592, 130, -0.08, 1, "", "#F0A08C", 7); arrow(x - 80, 592, x - 160, 592, t, 1, false, C.red, 12); } if (on(t, "c6", "look")) block("YOU LOOK", 755, 860, 80, C.red, P(t, "c6", "look")); } });
  OP({ at: "c4", sec: 3, mood: 7, head: ["MONEY THAT", "KNOWS SOMETHING."], sfx: () => [[wt("c4", "warning"), "alert"], [wt("c4", "knows"), "hit"]],
    draw: (t, S) => { const k = P(t, "c4", "knows"); for (let i = 0; i < 14; i++) coin(180 + (i % 7) * 190, 440 + Math.floor(i / 7) * 270 + 10 * Math.sin(t * 3 + i), 62, pop(t, S.t0 + 0.02 + i * 0.03)); jit(t, 41, 2, () => pcard(755, 580, 800, 210, -0.01, C.ink, 18, 1)); big(k ? "IT KNOWS." : "FIRST WARNING", 755, 615, 130, C.yellow, 1, 740); } });
  OP({ at: "c5", sec: 3, mood: 9, head: ["ONE SEES A BET.", "FIVE SEE A PATTERN."], sfx: () => [[wt("c5", "share"), "snap"], [wt("c5", "nothing"), "pop"], [wt("c5", "alert"), "alert"]],
    draw: (t, S) => { const s = P(t, "c5", "share"), f = P(t, "c5", "five"), a = P(t, "c5", "alert"); for (let i = 0; i < 5; i++) { const x = 215 + i * 270, y = 450; if (s) string(x, 540, 755, 740, clamp(seg(t, cu("c5", "share"), cu("c5", "share") + 0.8) * 5 - i), C.red, 7); panel(x, y, 240, 200, "COMPANY " + (i + 1), t, pop(t, S.t0 + 0.02 + i * 0.05), a ? C.red : C.ink); slipB(x, 465, 180, "LOSE BY 3+", "€900", C.red, f ? pop(t, cu("c5", "five") + i * 0.08) : i === 0 ? pop(t, S.t0 + 0.3) : 0); } box(755, 770, 460, 150, a ? "ALERT" : "SHARED DATA", "", t, pop(t, S.t0 + 0.2), a ? 1 : 0); EX(1200, 800); } });
  OP({ at: "c7", sec: 3, mood: 8, head: ["NO HUMAN COULD", "KEEP UP."], sfx: () => [[wt("c7", "computers"), "grains", 1], [wt("c7", "human"), "pop"]],
    draw: (t, S) => { for (let i = 0; i < 28; i++) { const x = 170 + (i % 7) * 195, y = 385 + Math.floor(i / 7) * 120, hot = (Math.floor(t * 1.3) * 5 + 3) % 28 === i; pcard(x, y, 176, 102, 0, hot ? "#FBE0D8" : C.card, 8, pop(t, S.t0 + 0.02 + i * 0.012)); ctx.save(); ctx.strokeStyle = hot ? C.red : C.blue; ctx.lineWidth = 5; ctx.beginPath(); for (let j = 0; j <= 20; j++) { const u = j / 20, yy = y + 6 - 26 * (hot ? jump(u) : 1.4 * calm((u + t * 0.05 + i * 0.13) % 1)); j ? ctx.lineTo(x - 74 + 148 * u, yy) : ctx.moveTo(x - 74, yy); } ctx.stroke(); ctx.restore(); } if (on(t, "c7", "human")) block("ALL DAY LONG", 755, 860, 84, C.ink, P(t, "c7", "human")); else lens(400 + 600 * (0.5 + 0.5 * Math.sin(t * 1.4)), 570, 100, 0.7, 1); } });

  // ================= 4 SIGNS =================
  OP({ at: "d1", sec: 4, mood: 8, head: ["FIVE", "WARNING SIGNS."], sfx: () => [[wt("d1", "Five"), "hit"]],
    draw: (t, S) => five(t, S, ["SMALL MATCH, BIG MONEY", "BRAND-NEW ACCOUNTS", "THE SAME ODD BET", "ALL FROM ONE PLACE", "NO FEAR"]) });
  OP({ at: "d2", sec: 4, mood: 9, head: ["1. SMALL MATCH,", "BIG MONEY."], sfx: () => [[wt("d2", "big"), "hit"]],
    draw: (t, S) => { rowsteps(t, SG, 0); const b = P(t, "d2", "big"); ctx.fillStyle = C.ink2; ctx.fillRect(140, 838, 1240, 10); ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "THIS ONE"].forEach((s, i) => { const x = 220 + i * 178, h = i < 6 ? 34 + 18 * rnd(i) : 34 + (b ? 340 * inOut(seg(t, cu("d2", "big"), cu("d2", "big") + 0.6)) : 0); rr(x - 60, 838 - h, 120, h, 6); pfill(i < 6 ? C.blue : C.red, 0.5); lab(s, x, 885, 30, i < 6 ? C.ink2 : C.red); }); lab("money bet on small matches", 480, 480, 38); EX(480, 530); } });
  OP({ at: "d3", sec: 4, mood: 8, head: ["2. NEW ACCOUNTS.", "BIGGEST BET."], sfx: () => [[wt("d3", "week"), "tick"], [wt("d3", "biggest"), "hit"]],
    draw: (t, S) => { rowsteps(t, SG, 1); const w = P(t, "d3", "week"), b = P(t, "d3", "biggest"); [0, 1, 2].forEach((i) => { const x = 300 + i * 455; panel(x, 640, 400, 420, "ACCOUNT " + (i + 1), t, pop(t, S.t0 + 0.02 + i * 0.06), b ? C.red : C.ink); idc(x, 570, 200, 0, 1, "", C.card, i + 3); lab(w ? "opened: Tuesday" : "opened: ?", x, 700, 34); big(b ? "MAX BET" : "?", x, 800, 88, b ? "#FF8A70" : C.yellow, 1, 340); }); EX(300, 885); } });
  OP({ at: "d4", sec: 4, mood: 9, head: ["3. ALL WANT THE", "SAME ODD THING."], sfx: () => [[wt("d4", "win"), "pop"], [wt("d4", "lose"), "hit"]],
    draw: (t, S) => { rowsteps(t, SG, 2); const l = cu("d4", "lose"); for (let i = 0; i < 12; i++) { const x = 230 + (i % 4) * 350, y = 480 + Math.floor(i / 3.99) * 145, k = t > l + i * 0.05; slipB(x, y, 290, k ? "LOSE BY 3+" : "WHO WINS?", k ? "€900" : "€10", k ? C.red : C.ink2, pop(t, S.t0 + 0.02 + i * 0.03), (rnd(i) - 0.5) * 0.06); } EX(150, 890); } });
  OP({ at: "d5", sec: 4, mood: 8, head: ["4. ALL FROM", "ONE PLACE."], sfx: () => [[wt("d5", "town"), "tick"], [wt("d5", "hour"), "tick"], [wt("d5", "shop"), "stamp"]],
    draw: (t, S) => { rowsteps(t, SG, 3); const s = P(t, "d5", "shop"), tn = P(t, "d5", "town"); panel(560, 650, 860, 440, "THE MAP", t, pop(t, S.t0 + 0.02), C.blue, "#DCE6D2"); ctx.save(); ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 16; [[[150, 560], [970, 700]], [[300, 470], [430, 860]], [[150, 780], [970, 560]], [[760, 470], [700, 860]]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); }); ctx.restore(); for (let i = 0; i < 14; i++) { const an = i * 2.4, r0 = 330, g = tn ? inOut(seg(t, cu("d5", "town"), cu("d5", "town") + 0.7)) : 0, x = lerp(560 + Math.cos(an) * r0 * rnd(i + 2), 640 + Math.cos(an) * 46, g), y = lerp(670 + Math.sin(an) * 150 * rnd(i + 9), 650 + Math.sin(an) * 40, g); pin(x, y, C.red); } clock(1200, 580, 110, t, 1, C.ink, 5); lab("same hour", 1200, 740, 38, C.ink, P(t, "d5", "hour") || 0.001); if (s) block("SAME SHOP", 1180, 830, 80, C.red, s); } });
  OP({ at: "d6", sec: 4, mood: 9, head: ["5. NO", "FEAR."], sfx: () => [[wt("d6", "stop"), "pop"], [wt("d6", "keep"), "alert"]],
    draw: (t, S) => { rowsteps(t, SG, 4); const s = P(t, "d6", "stop"), k = P(t, "d6", "keep"); ["9.00", "6.50", "4.00", "2.80", "1.90"].forEach((v, i) => { const x = 250 + i * 250; pcard(x, 500, 210, 110, 0, C.card, 10, pop(t, S.t0 + 0.02 + i * 0.06)); lab(v, x, 516, 50, C.ink); if (i < 4) arrow(x + 108, 500, x + 142, 500, t, 1, false, C.ink3, 6); [[620, i < 2 || !s, C.green], [760, i < 2 || k, C.red]].forEach(([y, onn, c], j) => { if (onn && (i < 2 || j || !s)) chips(x, y + 40, j && k ? 4 : 2, 50, c, i < 2 ? 1 : j ? pop(t, cu("d6", "keep") + (i - 2) * 0.12) : 0.35); }); }); lab("normal people", 1370, 575, 0.1, C.ink); lab("NORMAL PEOPLE STOP", 1130, 660, 36, C.green, s || 0.001); if (k) block("THEY DON'T", 755, 870, 66, C.red, k); EX(150, 885); } });
  OP({ at: "d7", sec: 4, mood: 10, head: ["ONE MEANS LITTLE.", "THREE? CALL."], sfx: () => [[wt("d7", "little"), "pop"], [wt("d7", "three"), "hit"], [wt("d7", "phone"), "alert"]],
    draw: (t, S) => { const n = on(t, "d7", "three") ? 3 : 1, p = P(t, "d7", "phone"); SG.forEach((s, i) => { const lit = [0, 2, 3].slice(0, n).includes(i); const y = 390 + i * 108; jit(t, 51 + i, lit ? 2 : 0.7, () => pcard(480, y, 720, 92, 0, lit ? C.red : C.card, 14, pop(t, S.t0 + 0.02 + i * 0.05))); lab(s, 480, y + 15, 44, lit ? "#FFFFFF" : C.ink3); }); phone(1160, 600, 260, 440, p ? 0.05 * Math.sin(t * 24) : 0, pop(t, S.t0 + 0.1), () => { txt(p ? "CALLING" : "...", 0, 0, F.title(50), p ? C.red : C.ink3, "center"); }); } });

  // ================= 5 NOT PROOF =================
  OP({ at: "e1", sec: 5, mood: 4, head: ["AN ALERT", "ISN'T A CRIME."], sfx: () => [[wt("e1", "crime"), "stamp"], [wt("e1", "idea"), "chime"]],
    draw: (t, S) => { const g = P(t, "e1", "good"); box(380, 590, 460, 220, "ALERT", "", t, pop(t, S.t0 + 0.02), 1); big("≠", 755, 660, 200, C.yellow, 1); box(1130, 590, 460, 220, "CRIME", "", t, pop(t, S.t0 + 0.08)); if (g) { for (let i = 0; i < 9; i++) idc(200 + i * 140, 800 + 6 * Math.sin(t * 4 + i), 118, 0, pop(t, cu("e1", "good") + i * 0.04), "", C.note, i + 1); lab("they all had the same idea", 755, 885, 38, C.ink, g); } } });
  OP({ at: "e2", sec: 5, mood: 8, head: ["A MILLION EVENTS.", "99% CLEAN."], sfx: () => [[wt("e2", "million"), "grains", 1], [wt("e2", "1,116"), "hit"], [wt("e2", "99"), "chime"]],
    draw: (t, S) => { const m = cu("e2", "1,116"), c = P(t, "e2", "99"); for (let i = 0; i < 200; i++) { const x = 135 + (i % 25) * 51.5, y = 350 + Math.floor(i / 25) * 44, a = pop(t, S.t0 + 0.02 + i * 0.003); if (a > 0) { rr(x - 20, y - 16, 40, 32, 5); ctx.fillStyle = i === 87 && t > m ? C.red : C.green; ctx.globalAlpha = clamp(a); ctx.fill(); ctx.globalAlpha = 1; } } numcard(c ? 430 : 755, 790, c ? 620 : 860, 170, t < m ? "?" : money(Math.max(1, roll(t, m, 0.8, 1116))), "suspicious matches in 2025", C.ink, 1); if (c) numcard(1090, 790, 620, 170, "99%+", "no sign of trouble", C.green, c, "#FFFFFF"); SRC("Sportradar, Integrity in Action 2025 (Feb 2026), via Inside World Football and CasinoBeats"); } });
  OP({ at: "e3", sec: 5, mood: 6, head: ["DATA POINTS.", "PEOPLE PROVE."], sfx: () => [[wt("e3", "look"), "pop"], [wt("e3", "Phones"), "tick"], [wt("e3", "Bank"), "tick"], [wt("e3", "Witnesses"), "tick"]],
    draw: (t, S) => trio(t, S, "e3", [["PHONES", "Phones.", C.blue, (x) => phone(x, 595, 160, 270, 0.01 * Math.sin(t * 3), 1, () => txt("•••", 0, 10, F.title(56), C.ink, "center"))], ["BANK ACCOUNTS", "Bank", C.amber, (x) => building(x, 600, 2, C.ink2, 1)], ["WITNESSES", "Witnesses.", C.green, (x) => { bubble("I SAW IT", x, 590, 64, 1, C.card); }]]) });
  OP({ at: "e4", sec: 5, mood: 7, head: ["A FALSE RUMOR", "ENDS CAREERS TOO."], sfx: () => [[wt("e4", "dangerous"), "alert"], [wt("e4", "rumor"), "stamp"]],
    draw: (t, S) => { const r = P(t, "e4", "rumor"); idc(420, 590, 500, r ? 0.02 * Math.sin(t * 20) : 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "A PLAYER", C.note, 5); ["CHEAT?", "FIXER?", "I KNEW IT"].forEach((s, i) => { const k = pop(t, (r ? cu("e4", "false") : S.t0 + 0.6) + i * 0.3); bubble(s, 1080 + (i % 2) * 150, 430 + i * 150, 70, k, r ? C.red : C.card, r ? "#FFFFFF" : C.ink); }); if (r) block("NOT PROVEN", 420, 820, 86, C.ink, r); EX(420, 890); } });
  OP({ at: "e5", sec: 5, mood: 6, head: ["ANGRY MESSAGES,", "FOR HONEST MISTAKES."], sfx: () => [[wt("e5", "angry"), "alert"], [wt("e5", "honest"), "pop"], [wt("e5", "worse"), "drain"]],
    draw: (t, S) => { const w = P(t, "e5", "worse"); phone(430, 590, 360, 570, w ? 0.02 * Math.sin(t * 26) : 0, pop(t, S.t0 + 0.02), (pw, h) => { txt("MESSAGES", 0, -h / 2 + 80, F.title(44), C.ink, "center"); for (let i = 0; i < 4; i++) if (t > S.t0 + 0.2 + i * 0.6) { rr(-pw / 2 + 22, -160 + i * 92, pw - 44, 76, 16); pfill("#FBE0D8", 0.3, 0.05); txt(["You cost me money!", "I lost my bet!", "Never play again!", "Shame on you!"][i], -pw / 2 + 42, -112 + i * 92, F.ui(700, 26), C.red, "left"); } }); const h = P(t, "e5", "honest"); pitch(1090, 540, 520, t, pop(t, S.t0 + 0.08)); if (h) block("JUST A MISTAKE", 1090, 780, 80, C.green, h); EX(430, 905); } });

  // ================= 6 WHAT STOPS IT =================
  OP({ at: "f1", sec: 6, mood: 8, head: ["WHAT STOPS IT?", "THREE THINGS."], sfx: () => [[wt("f1", "Three"), "hit"]],
    draw: (t, S) => { ["PAY PLAYERS", "MAKE REPORTING EASY", "BE BRAVE"].forEach((s, i) => { const y = 430 + i * 165; jit(t, 141 + i, 1.4, () => pcard(755, y, 1060, 142, (i - 1) * 0.006, C.card, 16, pop(t, S.t0 + 0.02 + i * 0.12))); stepBadge(i + 1, 320, y, true, pop(t, S.t0 + 0.05 + i * 0.12), 46); big(s, 810, y + 32, 90, i % 2 ? "#FFFFFF" : C.yellow, pop(t, S.t0 + 0.04 + i * 0.12), 820); }); } });
  OP({ at: "f2", sec: 6, mood: 4, head: ["PAY THEM.", "ON TIME."], sfx: () => [[wt("f2", "time"), "chime"], [wt("f2", "harder"), "lock"]],
    draw: (t, S) => { const h = P(t, "f2", "harder"); panel(430, 590, 620, 440, "THIS MONTH", t, pop(t, S.t0 + 0.02), C.green); [["Salary", "paid.", "PAID"], ["Rent", "rent", "PAID"]].forEach(([s], i) => { const k = i ? P(t, "f2", "rent") : P(t, "f2", "time."); pcard(430, 530 + i * 130, 520, 104, 0, k ? "#DDEBDD" : "#FFFFFF", 10, 1); lab(s, 200, 545 + i * 130, 44, C.ink, 1, "left"); if (k) lab("PAID", 610, 545 + i * 130, 44, C.green, k, "right"); }); idc(1120, 560, 420, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.08), "PLAYER", C.note, 5); if (h) { lock(1230, 700, 1.7, C.green, h); block("HARDER TO BUY", 1110, 850, 72, C.green, h); } } });
  OP({ at: "f3", sec: 6, mood: 9, head: ["TWO PEOPLE", "SAID NO."], sfx: () => [[wt("f3", "report"), "pop"], [wt("f3", "no,"), "stamp"], [wt("f3", "computer"), "pop"]],
    draw: (t, S) => { const n = P(t, "f3", "no,"), c = P(t, "f3", "computer"); [410, 1100].forEach((x, i) => { idc(x, 570, 440, (i ? 1 : -1) * 0.02 + 0.008 * Math.sin(t * 3 + i), pop(t, S.t0 + 0.02 + i * 0.06), "TEAMMATE", n ? "#DDEBDD" : C.card, 3 + i); if (n) bubble("NO.", x + 60, 410, 100, pop(t, cu("f3", "no,") + i * 0.15), C.green, "#FFFFFF"); }); if (c) block("NO COMPUTER CAN DO THAT", 755, 820, 72, C.ink, c); SRC("Independent Commission Against Corruption, Hong Kong (29 May 2026) · appeals pending", n ? 1 : 0); } });
  OP({ at: "f4", sec: 6, mood: 9, head: ["BETTING SITE?", "BE BRAVE."], sfx: () => [[wt("f4", "Lower"), "tick"], [wt("f4", "Close"), "lock"], [wt("f4", "Send"), "alert"]],
    draw: (t, S) => trio(t, S, "f4", [["LOWER THE LIMIT", "Lower", C.amber, (x, k) => { rr(x - 40, 470, 80, 250, 10); pfill(C.creamDk, 0.3); const h = k ? 60 : 230; rr(x - 40, 720 - h, 80, h, 10); pfill(k ? C.green : C.red, 0.4); }], ["CLOSE THE MARKET", "Close", C.red, (x, k) => { lock(x, 590, 2.3, k ? C.red : C.ink3, 1); }], ["SEND THE ALERT", "Send", C.green, (x, k) => { big("!", x, 720, 260, C.yellow, 1); }]], { show: 1 }) });
  OP({ at: "f5", sec: 6, mood: 6, head: ["KEEP THE", "EVIDENCE."], sfx: () => [[wt("f5", "Who"), "tick"], [wt("f5", "when,"), "tick"], [wt("f5", "where"), "tick"], [wt("f5", "phone"), "tick"], [wt("f5", "later"), "drain"]],
    draw: (t, S) => { list(t, S, "f5", [["Who bet", "Who"], ["When", "when,"], ["From where", "where,"], ["Which phone", "phone."]], 430, 420, 640, { g: 122, px: 44 }); const l = P(t, "f5", "two"); panel(1130, 590, 480, 440, "THE POLICE ASK", t, pop(t, S.t0 + 0.1), l ? C.red : C.ink3); if (l) { big("+2", 1130, 680, 220, C.yellow, l); lab("years later", 1130, 750, 40, C.ink, l); } else clock(1130, 610, 120, t, 1, C.ink, 6); EX(1130, 850); } });

  // ================= 7 IF YOU BET =================
  OP({ at: "g1", sec: 7, mood: 6, head: ["“FIXED MATCH", "FOR SALE.”"], sfx: () => [[wt("g1", "careful"), "alert"], [wt("g1", "fixed"), "stamp"]],
    draw: (t, S) => { const f = P(t, "g1", "fixed"); phone(420, 590, 360, 570, -0.02, pop(t, S.t0 + 0.02), (w, h) => { ctx.fillStyle = C.blue; ctx.fillRect(-w / 2, -h / 2, w, 100); txt("NEW MESSAGE", 0, -h / 2 + 82, F.title(38), "#FFFFFF", "center"); rr(-w / 2 + 22, -140, w - 44, 230, 20); pfill("#FFFFFF", 0.4, 0.05); ["100% SURE!", "Fixed match", "tonight. Only", "$50."].forEach((s, i) => txt(s, -w / 2 + 44, -88 + i * 48, F.ui(700, i ? 30 : 36), i ? C.ink2 : C.red, "left")); }); if (f) block("CAREFUL", 1090, 590, 170, C.red, f, -0.04); else lens(1090 + 50 * Math.sin(t * 2), 590, 150, 0.7, pop(t, S.t0 + 0.1)); EX(420, 905); } });
  OP({ at: "g2", sec: 7, mood: 7, head: ["IF THEY KNEW,", "WHY SELL IT?"], sfx: () => [[wt("g2", "fifty"), "pop"], [wt("g2", "scam"), "stamp"], [wt("g2", "crime"), "stamp"]],
    draw: (t, S) => { const f = P(t, "g2", "fifty"), s = P(t, "g2", "scam"), c = P(t, "g2", "crime"); if (!s) { idc(400, 590, 460, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "“I KNOW”", "#FBE0D8", 7); big(f ? "$50?" : "?", 1090, 690, 260, C.yellow, 1, 600); } else { [["PROBABLY", "A SCAM", s, C.red], ["IF IT'S REAL", "A CRIME", c, C.ink]].forEach(([a, b, k, col], i) => { panel(410 + i * 690, 590, 600, 430, k ? a : "?", t, k || 1, k ? col : C.ink3); if (k) big(b, 410 + i * 690, 680, 170, C.yellow, k, 540); }); } } });

  // ================= 8 VERDICT =================
  OP({ at: "h1", sec: 8, bg: "rose", mood: 12, head: ["THE BET", "TELLS THE SECRET."], sfx: () => [[wt("h1", "Yes"), "hit"], [wt("h1", "bets"), "pop"], [wt("h1", "anymore"), "chime"]],
    draw: (t, S) => { const b = P(t, "h1", "moment"), n = P(t, "h1", "isn't"); panel(400, 580, 520, 420, "THE SECRET", t, pop(t, S.t0 + 0.02), b ? C.red : C.ink); if (n) { slipB(400, 590, 380, "LOSE BY 3+", "€2,000", C.red, 1); } else lock(400, 590, 3, C.green, 1, b ? 1 : 0); chart(1090, 580, 640, 420, "THE DATA", t, pop(t, S.t0 + 0.08), b ? 1 : 0.5, jump, b ? C.red : C.blue, b ? C.red : C.ink); if (n) block("NOT A SECRET ANYMORE", 755, 855, 78, C.green, n); } });

  // ================= 9 NEXT =================
  OP({ at: "z1", sec: 9, mood: 13, head: ["EPISODE 10:", "DIRTY MONEY."], sfx: () => [[wt("z1", "laundering"), "pop"], [wt("z1", "receipt"), "chime"]],
    draw: (t, S) => { const r = P(t, "z1", "receipt"); file(8, 400, 610, 520, t, pop(t, S.t0 + 0.02), { hot: true }); block("EPISODE 10", 275, 358, 84, C.red, pop(t, S.t0 + 0.2), -0.04); door(1010, 570, 280, 420, t, pop(t, S.t0 + 0.08)); for (let i = 0; i < 4; i++) { const k = (t * 0.5 + i / 4) % 1; coin(lerp(720, 1010, k), 700, 34, clamp(Math.sin(k * Math.PI) * 4)); } if (r) { doc(1280, 580, 230, 300, 0.04, "RECEIPT", r); lab("€10,000", 1280, 640, 44, C.ink, r); lab("“winnings”", 1280, 690, 32, C.ink2, r); } EX(1010, 840); } });
  OP({ at: "z2", sec: 9, mood: 13, head: ["THE STRANGEST", "RESULT EVER?"], sfx: () => [[wt("z2", "comments"), "pop"], [wt("z2", "subscribe"), "chime"]],
    draw: (t, S) => ask(t, S, ["0 : 9?", "6-0, 0-6?", "5 OWN GOALS?"]) });
  OP({ at: "z3", sec: 9, bg: "terra", mood: 14, head: ["IT HASN'T STARTED.", "SOMEBODY KNOWS."], sfx: () => [[wt("z3", "Somebody"), "hit"], [wt("z3", "knows") + 0.3, "chord"]],
    draw: (t, S) => { pitch(755, 540, 660, t, 1, { ball: 0 }); if (on(t, "z3", "Somebody")) block("0 - 3", 755, 540, 170, C.red, P(t, "z3", "Somebody"), -0.04); jit(t, 171, 1.5, () => { pcard(755, 825, 900, 110, -0.008, C.card, 18, pop(t, S.t0 + 0.3)); big("NEXT: DIRTY MONEY", 755, 852, 74, C.yellow, pop(t, S.t0 + 0.3), 840); }); endlab("18+ · educational, not gambling advice · scores and amounts on screen are examples unless sourced"); } });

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

  const SURPRISE = [wt("i2", "300"), wt("b3", "30"), wt("b4", "17"), wt("d3", "biggest"), wt("e2", "1,116"), wt("g2", "scam")];
  const QUESTION = [["i4", t0("i4"), wt("i4", "know") + 0.4], ["c1", t0("c1"), wt("c1", "notice") + 0.4], ["d1", t0("d1"), wt("d1", "for") + 0.4], ["f1", t0("f1"), wt("f1", "it") + 0.4], ["h1", t0("h1"), wt("h1", "first") + 0.4], ["z2", t0("z2"), wt("z2", "seen") + 0.4]].map((x) => [x[1] - 0.1, x[2] + 0.2]);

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
    const vt = t - t0("h1"), nod = vt > 0 && vt < 1.3 ? 3.2 * Math.sin(vt * Math.PI * 3) * (1 - vt / 1.3) : 0, lean = seg(t, t0("b1") - 0.2, t0("b1") + 0.3) * (1 - seg(t, t1("b1"), t1("b1") + 0.5));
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
