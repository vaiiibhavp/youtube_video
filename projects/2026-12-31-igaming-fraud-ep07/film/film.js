// Paper Cut, landscape (1920x1080) long-form explainer. Pure Canvas 2D, same look as the paper-cut reels:
// cream torn paper, Anton titles (white + yellow, black outline), two-word paper-strip captions with one red keyword,
// red seals, step badges, paper cards with drop shadows and grain, 12 fps boil, and the creator's Lottie host (bottom right).
// Contract: window.render(t), window.DUR, window.READY, window.EV, window.SCENES (k = music mood), window.CHAPTERS.
// Layout: badge + section strip y 30-90 · headline y 110-250 (x 110, left aligned) · stage x 90-1420, y 290-890
// · SOURCE strip y ~915 · captions y ~990 (centred on x 755) · host right column (x 1440-1900), feet at the bottom.
// This video: iGaming Fraud Files, episode 7: collusion and chip dumping. Values on screen marked "example" are illustrative.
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
  const SECTIONS = ["INTRO", "A NORMAL TABLE", "WHAT A TEAM DOES", "CHIP DUMPING", "THE BIG ARGUMENT", "FIVE SIGNS", "BEING FAIR", "IF YOU PLAY", "THE ANSWER", "NEXT"];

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
  const SG = ["TOGETHER", "GENTLE", "ODD CHOICE", "ONE WAY", "LINKS"];

  // ================= COLD OPEN =================
  OP({ at: "i1", sec: 0, mood: 2, head: ["38 ACCOUNTS.", "ONE SECRET TEAM."], sfx: () => [[t0("i1"), "hit"], [wt("i1", "team"), "snap"], [wt("i1", "paying"), "drain"]],
    draw: (t, S) => { const k = seg(t, cu("i1", "secret"), cu("i1", "secret") + 0.8); for (let i = 0; i < 38; i++) { const x = 170 + (i % 10) * 130, y = 380 + Math.floor(i / 10) * 118; if (k && i % 10) string(x - 130, y, x, y, clamp(k * 3 - Math.floor(i / 10) * 0.5), C.red, 6); idc(x, y, 112, 0.012 * Math.sin(t * 3 + i), 1, "", k > 0.3 ? "#F4B2A2" : C.card, i + 1); } numcard(1130, 790, 460, 170, "38", "accounts", C.ink, pop(t, S.t0 + 0.01)); if (on(t, "i1", "paying")) block("EVERYONE ELSE PAID", 480, 855, 70, C.red, P(t, "i1", "paying")); SRC("PokerStars statement (2010), via Poker News Daily"); } });
  OP({ at: "i2", sec: 0, mood: 6, head: ["THEY MADE $494,000.", "IT COST $2.1 MILLION."], sfx: () => [[wt("i2", "494"), "hit"], [wt("i2", "closed"), "lock"], [wt("i2", "2.1"), "hit"]],
    draw: (t, S) => { const a = cu("i2", "494"), b = P(t, "i2", "2.1"), h1 = 110 * inOut(seg(t, a, a + 0.7)), h2 = b ? 440 * inOut(seg(t, cu("i2", "2.1"), cu("i2", "2.1") + 0.8)) : 0; ctx.fillStyle = C.ink2; ctx.fillRect(180, 850, 1140, 10); rr(330, 850 - Math.max(8, h1), 260, Math.max(8, h1), 8); pfill(C.red, 0.6); rr(900, 850 - Math.max(8, h2), 260, Math.max(8, h2), 8); pfill(C.green, 0.6); big(t < a ? "?" : "$" + money(Math.max(1, roll(t, a, 0.7, 494000))), 460, 850 - h1 - 30, 92, C.yellow, 1); lab("the team's profit", 460, 890, 32); big(b ? "$2.1M" : "?", 1030, 850 - h2 - 30, 110, "#7FD3A2", 1); lab("paid back to players", 1030, 890, 32); chips(720, 830, 5 + Math.floor(t * 2) % 3, 46, C.blue); SRC("PokerStars statement (2010), via Poker News Daily and Casino City Times"); } });
  OP({ at: "i3", sec: 0, mood: 5, head: ["NO HACKING.", "NO MARKED DECK."], sfx: () => [[wt("i3", "hacked"), "pop"], [wt("i3", "deck"), "pop"], [wt("i3", "allowed"), "chime"]],
    draw: (t, S) => trio(t, S, "i3", [["NO HACKING", "hacked", C.ink, (x, k) => { phone(x, 590, 170, 280, 0.01 * Math.sin(t * 4), 1, () => txt("•••", 0, 10, F.title(60), C.ink, "center")); if (k) cross(x, 590, 90, k); }], ["CLEAN DECK", "deck", C.ink, (x, k) => { [-1, 0, 1].forEach((i) => playc(x + i * 70, 590, 130, "A", ["♠", "♥", "♣"][i + 1], i * 0.15, 1)); if (k) check(x, 740, 1.4, C.green, k); }], ["ALL ALLOWED", "allowed", C.green, (x, k) => { chips(x, 660, 6, 70, C.red); if (k) check(x, 740, 1.6, C.green, k); }]], { show: 1 }) });
  OP({ at: "i4", sec: 0, mood: 1, head: ["LOSING ON PURPOSE", "TO WIN."], sfx: () => [[wt("i4", "friends"), "pop"], [wt("i4", "losing"), "drain"], [wt("i4", "five"), "hit"]],
    draw: (t, S) => { const f = cu("i4", "five"); if (t < f) table(755, 600, 900, t, pop(t, S.t0 + 0.02), { t0: S.t0, team: [0, 2, 4], link: seg(t, cu("i4", "friends"), cu("i4", "friends") + 0.8) }); else SG.forEach((s, i) => { const x = 195 + i * 280, k = pop(t, f + i * 0.12); if (k) { jit(t, 41 + i, 1.4, () => pcard(x, 590, 262, 330, (i % 2 ? 1 : -1) * 0.015, i % 2 ? C.card : C.note, 16, k)); stepBadge(i + 1, x, 500, true, k, 46); lab(s, x, 660, 36, C.ink, k); } }); } });

  // ================= 1 NORMAL TABLE =================
  OP({ at: "a1", sec: 1, mood: 3, head: ["SIX PLAYERS.", "EACH FOR THEMSELVES."], sfx: () => [[wt("a1", "Six"), "pop"]],
    draw: (t, S) => { table(755, 625, 860, t, 1, { t0: S.t0 }); if (on(t, "a1", "themselves")) block("EVERYONE ALONE", 755, 625, 64, C.ink, P(t, "a1", "themselves")); } });
  OP({ at: "a2", sec: 1, mood: 4, head: ["NOT AGAINST", "THE HOUSE."], sfx: () => [[wt("a2", "house"), "pop"], [wt("a2", "each"), "chime"]],
    draw: (t, S) => { const h = P(t, "a2", "house"), e = P(t, "a2", "each"); door(270, 590, 300, 450, t, pop(t, S.t0 + 0.02)); if (h) cross(270, 590, 110, h); table(930, 600, 760, t, pop(t, S.t0 + 0.06), { t0: S.t0, sw: 140 }); if (e) block("AGAINST EACH OTHER", 930, 600, 56, C.red, e); } });
  OP({ at: "a3", sec: 1, mood: 5, head: ["THE SITE TAKES", "A SMALL CUT."], sfx: () => [[wt("a3", "small"), "tick"], [wt("a3", "fair"), "chime"]],
    draw: (t, S) => { chips(460, 730, 9, 120, C.red, pop(t, S.t0 + 0.02)); chips(700, 730, 6, 120, C.blue, pop(t, S.t0 + 0.06)); const s = P(t, "a3", "small"); arrow(850, 660, 1010, 660, t, 1, true, C.ink, 9); chips(1170, 730, 1, 90, C.amber, 1); lab("the pot", 580, 850, 40); lab("the site's part", 1170, 850, 40); if (s) big("a little", 1170, 600, 84, C.yellow, s); if (on(t, "a3", "fair")) block("ONLY WORKS IF IT'S FAIR", 755, 400, 70, C.green, P(t, "a3", "fair")); } });
  OP({ at: "a5", sec: 1, mood: 6, head: ["CHEAT A SLOT?", "CHEAT AT POKER?"], sfx: () => [[wt("a5", "casino"), "pop"], [wt("a5", "poker,") + 0.4, "hit"], [wt("a5", "poker,"), "alert"]],
    draw: (t, S) => trio(t, S, "a5", [["CHEAT A SLOT", "slot,", C.blue, (x, k) => { ["7", "7", "?"].forEach((v, i) => { rr(x - 165 + i * 115, 480, 100, 140, 10); pfill("#FFFFFF", 0.4, 0.04); big(v === "?" ? String(Math.floor(t * 9) % 9) : v, x - 115 + i * 115, 590, 100, C.red, 1); }); if (k) block("THE CASINO LOSES", x, 710, 52, C.ink, k); }], ["CHEAT AT POKER", "poker,", C.red, (x, k) => { idc(x, 545, 300, 0.01 * Math.sin(t * 3), 1, "YOU", C.note, 5); if (k) block("YOU LOSE", x, 710, 76, C.red, k); }]], { show: 1, h: 430 }) });
  OP({ at: "a4", sec: 1, mood: 6, head: ["THREE OF THEM", "ARE FRIENDS."], sfx: () => [[wt("a4", "Three"), "snap"], [wt("a4", "call"), "alert"]],
    draw: (t, S) => { const l = seg(t, cu("a4", "Three"), cu("a4", "friends.") + 0.3), c = P(t, "a4", "phone"); table(700, 600, 880, t, 1, { t0: S.t0 - 1, team: [0, 2, 4], link: l }); if (c) phone(1300, 560, 200, 340, 0.03 * Math.sin(t * 9), c, () => { txt("GROUP", 0, -50, F.title(44), C.ink, "center"); txt("CALL", 0, 0, F.title(44), C.ink, "center"); txt("3 people", 0, 60, F.ui(700, 28), C.red, "center"); }); } });

  // ================= 2 WHAT A TEAM DOES =================
  OP({ at: "b1", sec: 2, mood: 3, head: ["WHAT CAN A", "SECRET TEAM DO?"], sfx: () => [[wt("b1", "More"), "hit"]],
    draw: (t, S) => { ["SHARE", "SQUEEZE", "GO EASY"].forEach((s, i) => { const x = 300 + i * 455; jit(t, 31 + i, 1.4, () => pcard(x, 590, 400, 330, (i - 1) * 0.02, i === 1 ? C.note : C.card, 16, pop(t, S.t0 + 0.02 + i * 0.12))); stepBadge(i + 1, x, 510, true, pop(t, S.t0 + 0.05 + i * 0.12), 48); big(s, x, 690, 96, i % 2 ? "#FFFFFF" : C.yellow, pop(t, S.t0 + 0.04 + i * 0.12), 360); }); } });
  OP({ at: "b2", sec: 2, mood: 5, head: ["1. YOU KNOW ONE.", "THEY KNOW THREE."], sfx: () => [[wt("b2", "one"), "pop"], [wt("b2", "three"), "hit"], [wt("b2", "deck"), "pop"]],
    draw: (t, S) => { const th = P(t, "b2", "three"); panel(330, 590, 440, 430, "YOU KNOW", t, pop(t, S.t0 + 0.02), C.green); playc(270, 610, 150, "K", "♥", -0.08, 1); playc(400, 610, 150, "9", "♥", 0.06, 1); panel(1000, 590, 820, 430, "THEY KNOW", t, pop(t, S.t0 + 0.08), C.red); [["7", "♣"], ["2", "♦"], ["J", "♠"], ["4", "♠"], ["A", "♥"], ["9", "♣"]].forEach(([v, s], i) => playc(660 + i * 136, 610 + 5 * Math.sin(t * 3 + i), 118, v, s, (rnd(i) - 0.5) * 0.12, 1, th ? 0 : 1)); if (on(t, "b2", "deck")) block("SO THEY KNOW WHAT'S LEFT", 1000, 850, 54, C.red, P(t, "b2", "deck")); EX(330, 850); } });
  OP({ at: "b3", sec: 2, mood: 7, head: ["2. THE", "SQUEEZE."], sfx: () => [[wt("b3", "raises."), "pop"], [wt("b3", "again"), "hit"], [wt("b3", "up"), "drain"]],
    draw: (t, S) => { const r = P(t, "b3", "raises."), a = P(t, "b3", "again."), g = P(t, "b3", "give"); const sq = a ? 60 * inOut(seg(t, cu("b3", "again."), cu("b3", "again.") + 0.5)) : 0; idc(270 + sq, 560, 340, 0, pop(t, S.t0 + 0.02), "FRIEND 1", r ? "#F4B2A2" : C.card, 7); idc(1240 - sq, 560, 340, 0, pop(t, S.t0 + 0.08), "FRIEND 2", a ? "#F4B2A2" : C.card, 6); idc(755, 560, 300 - sq * 0.5, 0.02 * Math.sin(t * (a ? 18 : 3)), pop(t, S.t0 + 0.05), "YOU", C.note, 5); chips(270 + sq, 780, r ? 4 : 1, 60, C.red); chips(755, 780, r ? 4 : 1, 60, C.amber); chips(1240 - sq, 800, a ? 6 : 1, 60, C.red); if (a) { arrow(470, 460, 600, 500, t, a, true, C.red, 11); arrow(1040, 460, 910, 500, t, a, true, C.red, 11); } if (g) block("PAY MORE, OR GIVE UP", 755, 870, 58, C.red, g); } });
  OP({ at: "b4", sec: 2, mood: 6, head: ["IT HAS A NAME:", "THE WHIPSAW."], sfx: () => [[wt("b4", "whipsaw"), "stamp"], [wt("b4", "2010"), "pop"]],
    draw: (t, S) => { const w = P(t, "b4", "whipsaw"); const x = 755 + 420 * Math.sin(t * 5); ctx.save(); poly(Array.from({ length: 31 }, (_, i) => [155 + i * 40, i % 2 ? 640 : 690]).concat([[1355, 560], [155, 560]])); pfill("#9AA6B2", 0.8); ctx.restore(); idc(x, 500, 170, 0.1 * Math.cos(t * 5), 1, "YOU", C.note, 5); if (w) block("WHIPSAW", 755, 790, 150, C.red, w, -0.02); SRC("Poker News Daily on the PokerStars case (2010)", on(t, "b4", "2010") ? 1 : 0); } });
  OP({ at: "b5", sec: 2, mood: 5, head: ["3. EASY ON", "EACH OTHER."], sfx: () => [[wt("b5", "fights"), "pop"], [wt("b5", "soft"), "chime"]],
    draw: (t, S) => { const s = P(t, "b5", "soft"); idc(330, 540, 400, -0.02, pop(t, S.t0 + 0.02), "FRIEND 1", "#F4B2A2", 7); idc(1180, 540, 400, 0.02, pop(t, S.t0 + 0.07), "FRIEND 2", "#F4B2A2", 6); bubble("AFTER YOU", 500, 400, 56, P(t, "b5", "easy")); bubble("NO, YOU", 1010, 400, 56, P(t, "b5", "other.")); chips(755, 640, 1, 70, C.amber, 1); lab("tiny bets", 755, 720, 36); if (s) block("“SOFT PLAY”", 755, 830, 120, C.green, s, -0.02); } });
  OP({ at: "b7", sec: 2, mood: 6, head: ["NO SPECIAL SOFTWARE.", "JUST A CHAT."], sfx: () => [[wt("b7", "chat"), "chime"], [wt("b7", "Three"), "pop"]],
    draw: (t, S) => { ["KITCHEN 1", "KITCHEN 2", "KITCHEN 3"].forEach((s, i) => { const x = 300 + i * 455; panel(x, 590, 380, 500, s, t, pop(t, S.t0 + 0.02 + i * 0.08), [C.blue, C.amber, C.lilac][i]); phone(x, 610, 210, 360, 0.02 * Math.sin(t * 5 + i), 1, () => { ["I have A 9", "fold", "ok"].forEach((m, j) => { if (t > S.t0 + 0.4 + (i + j) * 0.55) { rr(-86, -110 + j * 74, 172, 56, 14); pfill(j % 2 ? "#DDEBDD" : "#FFFFFF", 0.3, 0.05); txt(m, 0, -73 + j * 74, F.ui(700, 26), C.ink, "center"); } }); }); if (i < 2) dashed(x + 195, 480, x + 260, 480, C.red, 7, 1); }); EX(755, 880); } });
  OP({ at: "b6", sec: 2, mood: 6, head: ["ALONE, EACH MOVE", "LOOKS NORMAL."], sfx: () => [[wt("b6", "ordinary"), "tick"], [wt("b6", "hard"), "alert"]],
    draw: (t, S) => { const o = P(t, "b6", "ordinary"); ["RAISE", "CALL", "FOLD", "RAISE", "CHECK", "FOLD"].forEach((s, i) => { const x = 300 + (i % 3) * 455, y = 480 + Math.floor(i / 3) * 210; jit(t, 51 + i, 1.2, () => pcard(x, y, 400, 170, (rnd(i) - 0.5) * 0.04, C.card, 14, pop(t, S.t0 + 0.02 + i * 0.05))); lab(s, x - 30, y + 20, 56, C.ink); if (o) check(x + 145, y, 1.2, C.green, pop(t, cu("b6", "ordinary") + i * 0.07)); }); if (on(t, "b6", "hard")) block("HARD TO SEE", 755, 585, 90, C.red, P(t, "b6", "hard")); } });

  // ================= 3 CHIP DUMPING =================
  OP({ at: "c1", sec: 3, mood: 7, head: ["THE CRAZY ONE:", "CHIP DUMPING."], sfx: () => [[wt("c1", "crazy"), "alert"], [wt("c1", "dumping"), "drain"]],
    draw: (t, S) => { const d = P(t, "c1", "dumping"); poly([[1010, 560], [1330, 560], [1290, 850], [1050, 850]]); pfill("#8D98A3", 1); for (let i = 0; i < 9; i++) { const k = ((t - S.t0) * 0.7 + i / 9) % 1; ctx.save(); ctx.translate(lerp(420, 1170, k), 520 - 260 * Math.sin(k * 2.7) + 120 * k); ctx.rotate(k * 9 + i); chips(0, 0, 1, 52, cards3(i)); ctx.restore(); } chips(330, 780, 8, 110, C.red, pop(t, S.t0 + 0.02)); if (d) block("CHIP DUMPING", 660, 850, 110, C.red, d, -0.02); } });
  OP({ at: "c2", sec: 3, mood: 7, head: ["LOSE ON PURPOSE,", "TO A FRIEND."], sfx: () => [[wt("c2", "purpose"), "pop"], [wt("c2", "terrible"), "alert"], [wt("c2", "wins"), "chime"]],
    draw: (t, S) => { const p = P(t, "c2", "push"), h = P(t, "c2", "terrible"), w = P(t, "c2", "wins"), m = inOut(seg(t, cu("c2", "wins") - 0.1, cu("c2", "wins") + 0.7)); panel(360, 590, 520, 460, "YOU... ON PURPOSE", t, pop(t, S.t0 + 0.02), C.red); playc(290, 540, 130, "7", "♣", -0.06, 1, h ? 0 : 1); playc(420, 540, 130, "2", "♦", 0.06, 1, h ? 0 : 1); if (h) lab("the worst hand", 360, 680, 34, C.red, h); panel(1150, 590, 520, 460, "YOUR FRIEND", t, pop(t, S.t0 + 0.08), w ? C.green : C.ink3); playc(1085, 540, 130, "A", "♠", -0.06, 1, w ? 0 : 1); playc(1215, 540, 130, "A", "♥", 0.06, 1, w ? 0 : 1); chips(lerp(p ? 620 : 420, 1150, m), 790, 8, 62, C.amber, 1); if (w) block("WINS IT ALL", 1150, 880, 60, C.green, w); EX(360, 870); } });
  OP({ at: "c3", sec: 3, mood: 5, head: ["REASON 1:", "ONE BIG STACK."], sfx: () => [[wt("c3", "teammate"), "pop"], [wt("c3", "big"), "hit"]],
    draw: (t, S) => { const b = P(t, "c3", "big"), n = b ? 11 : 4; chips(480, 830, n, 110, C.red, pop(t, S.t0 + 0.02)); lab("your friend", 480, 895, 36); [0, 1, 2].forEach((i) => { const sh = on(t, "c3", "push") ? 14 * Math.sin(t * 20 + i) + 30 : 0; chips(860 + i * 200 + sh, 830, 3, 64, C.blue, pop(t, S.t0 + 0.05 + i * 0.05)); lab("others", 860 + i * 200, 895, 30, C.ink2); }); if (b) block("BIG STACK", 1050, 480, 100, C.red, b); if (on(t, "c3", "push")) arrow(640, 640, 820, 720, t, 1, true, C.red, 13); } });
  OP({ at: "c4", sec: 3, mood: 7, head: ["REASON 2:", "HIDE A TRANSFER."], sfx: () => [[wt("c4", "darker"), "alert"], [wt("c4", "moves"), "pop"], [wt("c4", "game"), "chime"]],
    draw: (t, S) => { const g = P(t, "c4", "game."); panel(280, 590, 360, 360, "ACCOUNT A", t, pop(t, S.t0 + 0.02), C.red); panel(1230, 590, 360, 360, "ACCOUNT B", t, pop(t, S.t0 + 0.08), C.green); const u = inOut(seg(t, cu("c4", "moves") - 0.2, cu("c4", "game.") - 0.2)); big("€" + money(Math.round(2000 * (1 - u))), 280, 650, 100, "#FF8A70", 1, 330); big("€" + money(Math.round(2000 * u)), 1230, 650, 100, "#7FD3A2", 1, 330); table(755, 600, 430, t, 1, { t0: S.t0 - 1, sw: 80, names: [], pot: 0 }); for (let i = 0; i < 4; i++) { const k = (t * 0.6 + i / 4) % 1; coin(lerp(470, 1040, k), 600 - 60 * Math.sin(k * 3.1), 30, clamp(Math.sin(k * Math.PI) * 4)); } if (g) block("“JUST A GAME”", 755, 850, 86, C.ink, g); EX(280, 830); } });
  OP({ at: "c5", sec: 3, mood: 7, head: ["CANADA'S WARNING:", "STOLEN CARD IN."], sfx: () => [[wt("c5", "Canada's"), "pop"], [wt("c5", "stolen"), "alert"], [wt("c5", "loses"), "drain"], [wt("c5", "partner"), "chime"]],
    draw: (t, S) => { const s = P(t, "c5", "stolen"), l = P(t, "c5", "loses"), p = P(t, "c5", "partner"); panel(755, 400, 900, 110, "FINTRAC, CANADA'S FINANCIAL INTELLIGENCE AGENCY", t, pop(t, S.t0 + 0.02), C.ink); payCard(260, 660, 340, -0.04, t, pop(t, S.t0 + 0.06), s ? C.red : C.blue, s ? "STOLEN" : ""); arrow(445, 660, 540, 660, t, 1, true, C.red, 10); box(720, 660, 330, 230, "ACCOUNT 1", l ? "loses on purpose" : "", t, pop(t, S.t0 + 0.1), l ? 1 : 0); arrow(900, 660, 1010, 660, t, 1, true, C.red, 10); box(1200, 660, 330, 230, "ACCOUNT 2", p ? "the partner" : "", t, pop(t, S.t0 + 0.14), 0, p ? "#DDEBDD" : C.card); if (l) for (let i = 0; i < 3; i++) { const k = (t * 0.8 + i / 3) % 1; chips(lerp(760, 1160, k), 820, 1, 40, C.amber, clamp(Math.sin(k * Math.PI) * 4)); } SRC("FINTRAC special bulletin on online gambling (Jan 2024), via Casino.org and McCarthy Tétrault"); } });
  OP({ at: "c6", sec: 3, mood: 6, head: ["ON PAPER:", "JUST BAD LUCK."], sfx: () => [[wt("c6", "nobody"), "pop"], [wt("c6", "bad"), "drain"]],
    draw: (t, S) => { const b = P(t, "c6", "bad"); doc(520, 600, 560, 520, -0.015, "THE RECORD", pop(t, S.t0 + 0.02)); [["Transfers", "0"], ["Hands played", "14"], ["Result", "−€2,000"]].forEach(([a, v], i) => { pcard(520, 520 + i * 108, 480, 86, 0, "#FFFFFF", 8, pop(t, S.t0 + 0.08 + i * 0.07)); lab(a, 305, 533 + i * 108, 36, C.ink, 1, "left"); lab(v, 735, 533 + i * 108, 36, i === 2 ? C.red : C.ink, 1, "right"); }); if (b) block("“A BAD NIGHT”", 1120, 600, 90, C.red, b, -0.04); else lens(1120 + 60 * Math.sin(t * 2), 600, 140, 0.7, pop(t, S.t0 + 0.1)); EX(520, 890); } });

  // ================= 4 THE BIG ARGUMENT =================
  OP({ at: "d1", sec: 4, bg: "rose", mood: 6, head: ["SUMMER 2025.", "NOT ONLINE."], sfx: () => [[t0("d1"), "hit"], [wt("d1", "biggest"), "stamp"]],
    draw: (t, S) => { panel(755, 580, 960, 480, "CASE FILE", t, pop(t, S.t0 + 0.02), C.red); [["A", "♠"], ["K", "♥"], ["Q", "♣"], ["J", "♦"], ["10", "♠"]].forEach(([v, s], i) => playc(455 + i * 150, 590 + 6 * Math.sin(t * 3 + i), 140, v, s, (i - 2) * 0.05, pop(t, S.t0 + 0.06 + i * 0.05))); if (on(t, "d1", "arguments")) block("THE BIG ARGUMENT", 755, 800, 84, C.red, P(t, "d1", "arguments")); SRC("ESPN · PokerNews (June 2025)"); } });
  OP({ at: "d2", sec: 4, bg: "rose", mood: 5, head: ["TWO PLAYERS LEFT.", "9 TO 1."], sfx: () => [[wt("d2", "Two"), "pop"], [wt("d2", "nine"), "hit"]],
    draw: (t, S) => { const n = P(t, "d2", "nine"); chips(480, 820, n ? 9 : 4, 120, C.red, pop(t, S.t0 + 0.02)); chips(1080, 820, 1, 120, C.blue, pop(t, S.t0 + 0.08)); lab("the leader", 480, 895, 38); lab("the other player", 1080, 895, 38); if (n) block("ABOUT 9 : 1", 1080, 500, 120, C.red, n); SRC("ESPN (June 2025): “a 9-1 chip lead”", n ? 1 : 0); } });
  OP({ at: "d3", sec: 4, bg: "rose", mood: 7, head: ["THE LEAD", "MELTED AWAY."], sfx: () => [[wt("d3", "melted"), "drain"], [wt("d3", "noticed"), "alert"], [wt("d3", "million"), "hit"], [wt("d3", "only"), "snap"]],
    draw: (t, S) => { const m = seg(t, S.t0 + 0.1, cu("d3", "away.") + 1), b = P(t, "d3", "million"), o = P(t, "d3", "only"); chips(300, 820, Math.max(1, Math.round(lerp(9, 1, m))), 100, C.red, 1); chips(620, 820, Math.max(1, Math.round(lerp(1, 9, m))), 100, C.blue, 1); lab("leader", 300, 890, 34); lab("the other", 620, 890, 34); if (b) { numcard(1110, 510, 560, 230, "$1 MILLION", "extra bonus", C.ink, b); if (o) block("ONLY FOR A WIN", 1110, 720, 80, C.red, o); } else lens(1100 + 50 * Math.sin(t * 2.2), 560, 140, 0.7, pop(t, S.t0 + 0.1)); SRC("ESPN · PokerNews (June 2025)"); } });
  OP({ at: "d4", sec: 4, bg: "rose", mood: 8, head: ["NO WINNER.", "NO BRACELET."], sfx: () => [[wt("d4", "winner"), "stamp"], [wt("d4", "nobody"), "stamp"], [wt("d4", "split"), "snap"], [wt("d4", "public"), "pop"]],
    draw: (t, S) => trio(t, S, "d4", [["NO WINNER", "winner", C.red, (x, k) => big(k ? "0" : "?", x, 670, 260, C.yellow, 1)], ["NO BRACELET", "nobody", C.red, (x, k) => { ctx.save(); ctx.lineWidth = 34; ctx.strokeStyle = C.amber; ctx.beginPath(); ctx.ellipse(x, 600, 110, 76, 0.02 * Math.sin(t * 3), 0, 7); ctx.stroke(); ctx.restore(); if (k) cross(x, 600, 100, k); }], ["PRIZE SPLIT", "split", C.amber, (x, k) => { chips(x - 80, 690, 5, 60, C.red); chips(x + 80, 690, 5, 60, C.blue); }]]) });

  // ================= 5 FIVE SIGNS =================
  OP({ at: "e1", sec: 5, mood: 8, head: ["FIVE SIGNS OF", "A SECRET TEAM."], sfx: () => [[wt("e1", "five"), "hit"]],
    draw: (t, S) => five(t, S, ["ALWAYS TOGETHER", "NEVER HURT EACH OTHER", "THE IMPOSSIBLE CHOICE", "MONEY FLOWS ONE WAY", "THE LINKS"]) });
  OP({ at: "e2", sec: 5, mood: 9, head: ["1. ALWAYS", "TOGETHER."], sfx: () => [[wt("e2", "tables"), "tick"], [wt("e2", "times"), "tick"], [wt("e2", "Chance"), "alert"]],
    draw: (t, S) => { rowsteps(t, SG, 0); const c = P(t, "e2", "Chance"); ["MON", "TUE", "WED", "THU", "FRI"].forEach((d, i) => { const x = 240 + i * 257; panel(x, 640, 235, 390, d, t, pop(t, S.t0 + 0.02 + i * 0.06), c ? C.red : C.ink); lab("Table 4", x, 545, 32); lab("21:00", x, 585, 32, C.ink2); ["A", "B", "C"].forEach((s, j) => idc(x, 645 + j * 68, 116, 0, pop(t, S.t0 + 0.15 + i * 0.12 + j * 0.05), s, "#F4B2A2", j + 5)); }); if (c) block("NOT CHANCE", 755, 868, 66, C.red, c); EX(150, 875); } });
  OP({ at: "e3", sec: 5, mood: 8, head: ["2. THEY NEVER HURT", "EACH OTHER."], sfx: () => [[wt("e3", "hard"), "hit"], [wt("e3", "quiet"), "drain"]],
    draw: (t, S) => { rowsteps(t, SG, 1); const h = P(t, "e3", "hard"), q = P(t, "e3", "quiet"); [["AGAINST STRANGERS", 410, h, C.red, 0.92], ["AGAINST FRIENDS", 1100, q, C.green, 0.12]].forEach(([s, x, k, c, v]) => { panel(x, 640, 600, 420, s, t, pop(t, S.t0 + 0.02), k ? c : C.ink3); for (let i = 0; i < 8; i++) { const b = k ? 260 * v * (0.6 + 0.4 * rnd(i + 3)) + (v > 0.5 ? 14 * Math.sin(t * 8 + i) : 2 * Math.sin(t * 3 + i)) : 24; rr(x - 250 + i * 63, 815 - b, 46, b, 5); pfill(c, 0.3, 0.05); } }); lab("how hard they bet", 755, 890, 32); } });
  OP({ at: "e4", sec: 5, mood: 9, head: ["3. THE IMPOSSIBLE", "CHOICE."], sfx: () => [[wt("e4", "terrible"), "alert"], [wt("e4", "same"), "snap"]],
    draw: (t, S) => { rowsteps(t, SG, 2); const b = P(t, "e4", "terrible"), s = P(t, "e4", "same"); panel(420, 640, 580, 420, "A GREAT HAND", t, pop(t, S.t0 + 0.02), b ? C.red : C.green); playc(330, 650, 160, "K", "♠", -0.07 + (b ? -0.2 : 0), 1); playc(500, 650, 160, "K", "♥", 0.07 + (b ? 0.2 : 0), 1); if (b) block("FOLDS?!", 420, 800, 90, C.red, b); idc(1130, 610, 440, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.08), s ? "WINS AGAIN" : "WINNER", s ? "#F4B2A2" : C.card, 7); if (s) block("ALWAYS THE SAME PERSON", 1090, 830, 54, C.red, s); EX(420, 880); } });
  OP({ at: "e5", sec: 5, mood: 9, head: ["4. MONEY FLOWS", "ONE WAY."], sfx: () => [[wt("e5", "forth"), "pop"], [wt("e5", "always"), "alert"]],
    draw: (t, S) => { rowsteps(t, SG, 3); const al = P(t, "e5", "Here"); [["HONEST", 410, C.green, (u) => 60 * Math.sin(u * 14) + 25 * Math.sin(u * 31)], ["A TEAM", 1100, C.red, (u) => 130 - 270 * u + 8 * Math.sin(u * 30)]].forEach(([s, x, c, f], j) => { panel(x, 640, 600, 420, s, t, pop(t, S.t0 + 0.02 + j * 0.06), c); if (j && !al) { big("?", x, 730, 180, C.yellow, 1); return; } const g = seg(t, j ? cu("e5", "Here") : S.t0 + 0.1, (j ? cu("e5", "Here") : S.t0 + 0.1) + 2); ctx.save(); ctx.strokeStyle = C.creamDk; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 260, 670); ctx.lineTo(x + 260, 670); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 12; ctx.lineJoin = "round"; ctx.beginPath(); for (let i = 0; i <= 60 * g; i++) { const u = i / 60; i ? ctx.lineTo(x - 260 + 520 * u, 670 + f(u)) : ctx.moveTo(x - 260, 670 + f(0)); } ctx.stroke(); ctx.restore(); }); EX(410, 885); } });
  OP({ at: "e6", sec: 5, mood: 9, head: ["5. THE LINKS", "THEY FORGET."], sfx: () => [[wt("e6", "internet"), "tick"], [wt("e6", "device"), "tick"], [wt("e6", "bank"), "hit"]],
    draw: (t, S) => { rowsteps(t, SG, 4); const L = [["SAME INTERNET", "internet."], ["SAME DEVICE", "device."], ["SAME BANK ACCOUNT", "bank"]]; idc(250, 640, 300, 0, pop(t, S.t0 + 0.02), "PLAYER A", "#F4B2A2", 5); idc(1260, 640, 300, 0, pop(t, S.t0 + 0.06), "PLAYER B", "#F4B2A2", 6); L.forEach(([s, w], i) => { const k = P(t, "e6", w), y = 490 + i * 150; if (k) { string(400, 640, 555, y, k, C.red, 7); string(1110, 640, 955, y, k, C.red, 7); } jit(t, 141 + i, 1.2, () => pcard(755, y, 420, 110, 0, k ? C.yellow : C.card, 14, pop(t, S.t0 + 0.05 + i * 0.05))); lab(k ? s : "?", 755, y + 13, 38, k ? C.ink : C.ink3); }); } });
  OP({ at: "e7", sec: 5, mood: 10, head: ["THREE MONTHS.", "ONE WEBSITE."], sfx: () => [[wt("e7", "2,848"), "hit"], [wt("e7", "80"), "hit"]],
    draw: (t, S) => { const n = cu("e7", "2,848"), p = P(t, "e7", "80"); for (let i = 0; i < 40; i++) { const x = 170 + (i % 10) * 130, y = 365 + Math.floor(i / 10) * 80, c = t > n + i * 0.02; idc(x, y, 104, 0, pop(t, S.t0 + 0.02 + i * 0.01), "", p && i >= 32 ? C.note : c ? "#F4B2A2" : C.card, i + 1); } numcard(p ? 430 : 755, 780, p ? 620 : 860, 190, t < n ? "?" : money(Math.max(1, roll(t, n, 0.9, 2848))), "cases of collusion, Oct to Dec 2019", C.ink, 1); if (p) numcard(1090, 780, 620, 190, "80%", "found by the site itself", C.green, p, "#FFFFFF"); SRC("PokerStars Game Integrity report 2019, via World Poker Deals"); } });
  OP({ at: "e8", sec: 5, mood: 7, head: ["TRUST COSTS MORE", "THAN MONEY."], sfx: () => [[wt("e8", "more"), "hit"], [wt("e8", "leave"), "drain"]],
    draw: (t, S) => { const l = P(t, "e8", "leave"); table(600, 600, 820, t, 1, { t0: S.t0 - 1, sw: 150, names: l ? ["", "", "", "", "", ""] : undefined }); if (l) { for (let i = 0; i < 5; i++) { const k = (t * 0.5 + i / 5) % 1; idc(lerp(700, 1330, k), 420 + i * 90, 130, 0.05, clamp(Math.sin(k * Math.PI) * 4), "BYE", C.card, i + 1); } block("PLAYERS LEAVE", 600, 600, 92, C.red, l); } else { chips(1160, 800, on(t, "e8", "more") ? 14 : 3, 80, C.green, 1); lab("paid back", 1160, 880, 36); } } });

  // ================= 6 FAIR =================
  OP({ at: "f1", sec: 6, mood: 4, head: ["FRIENDS DO", "PLAY TOGETHER."], sfx: () => [[wt("f1", "Couples"), "pop"], [wt("f1", "Brothers"), "pop"], [wt("f1", "club"), "pop"]],
    draw: (t, S) => trio(t, S, "f1", [["COUPLES", "Couples.", C.green, (x) => { idc(x - 85, 590, 190, -0.04, 1, "", C.note, 3); idc(x + 85, 610, 190, 0.04, 1, "", C.card, 4); }], ["BROTHERS", "Brothers.", C.green, (x) => { idc(x, 520, 200, -0.03, 1, "", C.card, 5); idc(x, 680, 200, 0.03, 1, "", C.card, 5); }], ["A POKER CLUB", "People", C.green, (x) => { [0, 1, 2, 3].forEach((i) => idc(x - 80 + (i % 2) * 160, 520 + Math.floor(i / 2) * 150, 150, 0, 1, "", C.card, i + 2)); }]], { show: 1 }) });
  OP({ at: "f2", sec: 6, mood: 6, head: ["ONE STRANGE HAND", "PROVES NOTHING."], sfx: () => [[wt("f2", "nothing"), "pop"], [wt("f2", "hundreds"), "grains", 1], [wt("f2", "pattern"), "hit"]],
    draw: (t, S) => { const h = cu("f2", "hundreds"); if (t < h) { playc(480, 590, 260, "7", "♣", -0.05 + 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02)); if (on(t, "f2", "nothing")) block("PROVES NOTHING", 1040, 590, 90, C.ink, P(t, "f2", "nothing")); else big("?", 1040, 690, 260, C.yellow, 1); } else { for (let i = 0; i < 60; i++) playc(150 + (i % 15) * 86, 400 + Math.floor(i / 15) * 118, 66, "", "♣♦♠♥"[i % 4], 0, pop(t, h + i * 0.015)); if (on(t, "f2", "pattern")) block("THE SAME PATTERN", 755, 870, 80, C.red, P(t, "f2", "pattern")); } } });
  OP({ at: "f3", sec: 6, mood: 5, head: ["THE WINNER MAY", "NOT EVEN KNOW."], sfx: () => [[wt("f3", "know"), "pop"], [wt("f3", "bad"), "drain"]],
    draw: (t, S) => { const b = P(t, "f3", "bad"); idc(410, 580, 480, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "WINNER", "#DDEBDD", 4); bubble("ME?", 560, 400, 80, P(t, "f3", "know.") || pop(t, S.t0 + 0.4)); idc(1110, 580, 480, 0.01 * Math.sin(t * 3 + 1), pop(t, S.t0 + 0.08), "LOSER", C.card, 6); if (b) block("JUST NOT VERY GOOD", 1080, 790, 72, C.amber, b); chips(410, 850, 7, 60, C.red); } });
  OP({ at: "f4", sec: 6, mood: 9, head: ["HOLD. READ.", "THEN DECIDE."], sfx: () => [[wt("f4", "hold"), "lock"], [wt("f4", "read"), "pop"], [wt("f4", "decide"), "chime"]],
    draw: (t, S) => trio(t, S, "f4", [["1. HOLD", "hold", C.amber, (x) => { lock(x, 590, 2.4, C.green, 1); }], ["2. READ", "read", C.blue, (x) => { doc(x, 600, 220, 260, 0.02 * Math.sin(t * 2), "HISTORY", 1, true); }], ["3. DECIDE", "decide.", C.green, (x, k) => { k ? check(x, 600, 3, C.green, k) : big("?", x, 690, 200, C.yellow, 1); }]], { show: 1 }) });

  // ================= 7 YOU =================
  OP({ at: "g1", sec: 7, mood: 8, head: ["THREE RULES", "IF YOU PLAY."], sfx: () => [[wt("g1", "Three"), "hit"]],
    draw: (t, S) => { ["KEEP YOUR HAND SECRET", "CHANGE TABLES", "REPORT IT"].forEach((s, i) => { const y = 430 + i * 165; jit(t, 141 + i, 1.4, () => pcard(755, y, 1060, 142, (i - 1) * 0.006, C.card, 16, pop(t, S.t0 + 0.02 + i * 0.12))); stepBadge(i + 1, 320, y, true, pop(t, S.t0 + 0.05 + i * 0.12), 46); big(s, 810, y + 32, 90, i % 2 ? "#FFFFFF" : C.yellow, pop(t, S.t0 + 0.04 + i * 0.12), 820); }); } });
  OP({ at: "g2", sec: 7, mood: 9, head: ["SEE A SQUEEZE?", "LEAVE AND REPORT."], sfx: () => [[wt("g2", "joke"), "pop"], [wt("g2", "change"), "pop"], [wt("g2", "report"), "chime"], [wt("g2", "players"), "hit"]],
    draw: (t, S) => { list(t, S, "g2", [["Tell no one your hand", "anyone"], ["Squeezed twice? Move", "change"], ["Report it", "report"]], 480, 440, 760, { g: 145, px: 46 }); const p = P(t, "g2", "rest"); if (p) { ctx.save(); ctx.translate(1160, 590); ctx.beginPath(); ctx.arc(0, 0, 170, 0, 7); pfill(C.green, 0.8); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 170, -1.57, -1.57 + 1.257 * clamp(p)); ctx.closePath(); pfill(C.amber, 0.2); ctx.restore(); lab("found by players", 1160, 820, 38); } else playc(1160, 590, 230, "", "", 0.03 * Math.sin(t * 3), pop(t, S.t0 + 0.1), 1); SRC("PokerStars Game Integrity report 2019, via World Poker Deals", p ? 1 : 0); } });

  // ================= 8 VERDICT =================
  OP({ at: "h1", sec: 8, bg: "rose", mood: 12, head: ["WORDS CAN HIDE.", "MONEY CAN'T."], sfx: () => [[wt("h1", "while"), "pop"], [wt("h1", "words"), "pop"], [wt("h1", "money"), "hit"]],
    draw: (t, S) => { const m = P(t, "h1", "money"); table(755, 580, 900, t, 1, { t0: S.t0 - 0.5, team: [0, 2, 4], link: m ? seg(t, cu("h1", "money"), cu("h1", "money") + 0.6) : 0 }); if (!m && on(t, "h1", "words")) bubble("...", 480, 420, 90, P(t, "h1", "words")); if (m) block("FOLLOW THE MONEY", 755, 580, 72, C.red, m); } });

  // ================= 9 NEXT =================
  OP({ at: "z1", sec: 9, mood: 13, head: ["EPISODE 8:", "THE PLAYER WHO NEVER SLEEPS."], sfx: () => [[wt("z1", "sleeps"), "pop"], [wt("z1", "person"), "alert"]],
    draw: (t, S) => { const p = P(t, "z1", "person"); file(6, 400, 610, 520, t, pop(t, S.t0 + 0.02), { hot: true }); block("EPISODE 8", 262, 358, 88, C.red, pop(t, S.t0 + 0.2), -0.04); clock(1070, 540, 170, t, pop(t, S.t0 + 0.08), p ? C.red : C.ink, 8); big(money(Math.floor(3000 + (t - S.t0) * 900)), 1070, 810, 110, C.yellow, 1); lab(p ? "nobody there?" : "hands played", 1070, 865, 38, p ? C.red : C.ink); } });
  OP({ at: "z2", sec: 9, mood: 13, head: ["TWO PLAYERS,", "WORKING TOGETHER?"], sfx: () => [[wt("z2", "comments"), "pop"], [wt("z2", "subscribe"), "chime"]],
    draw: (t, S) => ask(t, S, ["SAME TABLES", "SOFT PLAY", "THE SQUEEZE"]) });
  OP({ at: "z3", sec: 9, bg: "terra", mood: 14, head: ["ONE TABLE.", "ONE SECRET TEAM."], sfx: () => [[wt("z3", "secret"), "hit"], [wt("z3", "team") + 0.3, "chord"]],
    draw: (t, S) => { table(755, 540, 700, t, 1, { t0: S.t0 - 0.5, sw: 130, team: [0, 2, 4], link: seg(t, cu("z3", "One"), cu("z3", "team.") + 0.4) }); jit(t, 171, 1.5, () => { pcard(755, 835, 900, 110, -0.008, C.card, 18, pop(t, S.t0 + 0.3)); big("NEXT: NEVER SLEEPS", 755, 862, 72, C.yellow, pop(t, S.t0 + 0.3), 840); }); endlab("18+ · educational, not gambling advice · hands and names on screen are examples"); } });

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

  const SURPRISE = [wt("i2", "2.1"), wt("a5", "poker,"), wt("c5", "stolen"), wt("d3", "million"), wt("e7", "2,848"), wt("h1", "money")];
  const QUESTION = [["i4", t0("i4"), wt("i4", "money") + 0.4], ["b1", t0("b1"), wt("b1", "do") + 0.4], ["c3", t0("c3"), wt("c3", "that") + 0.4], ["e1", t0("e1"), wt("e1", "screen") + 0.4], ["h1", t0("h1"), wt("h1", "rule") + 0.4], ["z2", t0("z2"), wt("z2", "together") + 0.4]].map((x) => [x[1] - 0.1, x[2] + 0.2]);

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
