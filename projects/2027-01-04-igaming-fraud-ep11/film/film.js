// Paper Cut, landscape (1920x1080) long-form explainer. Pure Canvas 2D, same look as the paper-cut reels:
// cream torn paper, Anton titles (white + yellow, black outline), two-word paper-strip captions with one red keyword,
// red seals, step badges, paper cards with drop shadows and grain, 12 fps boil, and the creator's Lottie host (bottom right).
// Contract: window.render(t), window.DUR, window.READY, window.EV, window.SCENES (k = music mood), window.CHAPTERS.
// Layout: badge + section strip y 30-90 · headline y 110-250 (x 110, left aligned) · stage x 90-1420, y 290-890
// · SOURCE strip y ~915 · captions y ~990 (centred on x 755) · host right column (x 1440-1900), feet at the bottom.
// This video: iGaming Fraud Files, episode 11: affiliate fraud, series finale. Values on screen marked "example" are illustrative.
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
  const SECTIONS = ["INTRO", "THE PARTNER BUSINESS", "FOUR WAYS TO CHEAT", "THE FALSE PROMISE", "CATCHING IT", "ALL TEN", "THE CONNECTION", "IF YOU PLAY", "THE ANSWER", "WHAT'S NEXT?"];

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
  const SG = ["DO THEY STAY?", "TWINS?", "TOO GOOD?", "WHERE FROM?", "PAY LATER"];
  function site(cx, cy, w, h, t, a = 1, head = "BEST CASINOS", rows = ["CASINO A", "CASINO B", "CASINO C"]) { panel(cx, cy, w, h, head, t, a, C.blue); if (a <= 0) return; rows.forEach((s, i) => { const y = cy - h * 0.2 + i * h * 0.25; pcard(cx, y, w * 0.86, h * 0.2, 0, "#FFFFFF", 8, a); lab(s, cx - w * 0.38, y + h * 0.035, Math.min(36, h * 0.09), C.ink, a, "left"); rr(cx + w * 0.2, y - h * 0.062, w * 0.18, h * 0.124, 8); pfill(C.green, 0.3); lab("GO", cx + w * 0.29, y + h * 0.032, Math.min(30, h * 0.08), "#FFFFFF", a); }); }
  function tag(x, y, s, a, rot = 0) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, x, y); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); poly([[-60, 0], [-34, -26], [64, -26], [64, 26], [-34, 26]]); pfill(C.red, 0.6); ctx.beginPath(); ctx.arc(-34, 0, 7, 0, 7); ctx.fillStyle = C.cream; ctx.fill(); txt("MINE", 18, 13, F.title(34), "#FFFFFF", "center"); ctx.restore(); }
  const trioNum = (t, cx, cy, w, h, s, sub, col, a) => numcard(cx, cy, w, h, s, sub, col, a, col === C.red ? "#FFFFFF" : C.yellow);
  const wallAt = (i) => [170 + (i % 5) * 293, 450 + Math.floor(i / 5) * 265];
  function wall10(t, t00, lit, o = {}) { for (let i = 0; i < 10; i++) { const [x, y] = wallAt(i); file(i, x, y, 262, t, pop(t, t00 + i * (o.gap ?? 0.05)), { hot: lit(i) }); } }

  // ================= COLD OPEN =================
  OP({ at: "i1", sec: 0, mood: 2, head: ["$28 MILLION.", "THEN THE FBI."], sfx: () => [[wt("i1", "28"), "hit"], [wt("i1", "FBI"), "alert"], [wt("i1", "door"), "stamp"]],
    draw: (t, S) => { const f = P(t, "i1", "FBI"), kn = f ? 6 * Math.sin(t * 40) * Math.max(0, 1 - (t - cu("i1", "FBI")) * 0.8) : 0; numcard(480, 590, 760, 420, "$" + Math.max(1, Math.round(28 * clamp((t - S.t0 + 0.3) / 1.1))) + "M", "in commission", C.ink, 1); ctx.save(); ctx.translate(kn, 0); rr(1010, 350, 310, 510, 6); pfill("#6B4127", 1.2); rr(1036, 380, 258, 200, 6); pfill("#7D5033", 0.4); rr(1036, 610, 258, 220, 6); pfill("#7D5033", 0.4); ctx.beginPath(); ctx.arc(1290, 600, 14, 0, 7); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore(); if (f) block("FBI", 1165, 480, 130, C.ink, f); for (let i = 0; i < 4; i++) { const k = (t * 0.5 + i / 4) % 1; coin(lerp(180, 820, k), 850, 30, clamp(Math.sin(k * Math.PI) * 4)); } SRC("Business Insider, from court papers (2013), via Yahoo Finance · MarTech (2014)"); } });
  OP({ at: "i2", sec: 0, mood: 6, head: ["THE TOP PARTNER", "OF EBAY."], sfx: () => [[wt("i2", "partner"), "pop"], [wt("i2", "nothing"), "drain"], [wt("i2", "guilty"), "stamp"], [wt("i2", "five"), "hit"]],
    draw: (t, S) => { const g = P(t, "i2", "guilty"), f = P(t, "i2", "five"), n = P(t, "i2", "nothing"); idc(400, 580, 500, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "PARTNER", g ? "#FBE0D8" : C.note, 7); if (g) block("GUILTY", 400, 640, 110, C.red, g, -0.06); if (f) numcard(1110, 580, 600, 380, "5", "months in prison", C.ink, f); else { panel(1110, 580, 600, 380, "SALES HE CLAIMED", t, pop(t, S.t0 + 0.08), n ? C.red : C.ink); for (let i = 0; i < 6; i++) { tag(950 + (i % 3) * 160, 530 + Math.floor(i / 3) * 120, 1, pop(t, S.t0 + 0.3 + i * 0.12), (rnd(i) - 0.5) * 0.2); if (n) cross(960 + (i % 3) * 160, 530 + Math.floor(i / 3) * 120, 34, n); } } SRC("MarTech (May 2014) · Business Insider via Yahoo Finance (2013)"); } });
  OP({ at: "i3", sec: 0, mood: 5, head: ["THE LAST ONE", "ON OUR LIST."], sfx: () => [[wt("i3", "casinos"), "pop"], [wt("i3", "affiliate"), "stamp"], [wt("i3", "last"), "hit"]],
    draw: (t, S) => { const l = P(t, "i3", "last"), af = P(t, "i3", "affiliate"); wall10(t, S.t0 - 0.6, (i) => i === 9 && af > 0); if (l) { const [x, y] = wallAt(9); ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(x, y, 160, 135, 0.03 * Math.sin(t * 4), 0, 6.283 * clamp((t - cu("i3", "last")) * 2.5)); ctx.stroke(); ctx.restore(); } } });
  OP({ at: "i4", sec: 0, mood: 1, head: ["FOUR WAYS TO CHEAT.", "ONE THING IN COMMON."], sfx: () => [[wt("i4", "works"), "pop"], [wt("i4", "four"), "hit"], [wt("i4", "common"), "chime"]],
    draw: (t, S) => trio(t, S, "i4", [["HOW IT WORKS", "works,", C.blue, (x) => { site(x, 595, 300, 270, t, 1, "LINKS", ["A", "B", "C"]); }], ["FOUR WAYS TO CHEAT", "four", C.red, (x) => big("4", x, 700, 280, C.yellow, 1)], ["THE ONE THING", "one", C.green, (x, k) => { [[-100, -70], [100, -70], [-100, 80], [100, 80]].forEach(([dx, dy]) => { if (k) string(x, 600, x + dx, 600 + dy, k, C.red, 6); }); [[-100, -70], [100, -70], [-100, 80], [100, 80]].forEach(([dx, dy], i) => idc(x + dx, 600 + dy, 120, 0, 1, "", C.card, i + 2)); }]]) });

  // ================= 1 PARTNER BUSINESS =================
  OP({ at: "a1", sec: 1, mood: 3, head: ["WHAT IS", "AN AFFILIATE?"], sfx: () => [[wt("a1", "compares"), "pop"], [wt("a1", "tips"), "pop"]],
    draw: (t, S) => { site(420, 590, 600, 500, t, pop(t, S.t0 + 0.02)); const tp = P(t, "a1", "channel"); panel(1100, 590, 580, 500, tp ? "BETTING TIPS" : "?", t, pop(t, S.t0 + 0.1), tp ? C.red : C.ink3); rr(850, 440, 500, 290, 10); pfill(C.ink, 0.6); poly([[1060, 520], [1060, 650], [1170, 585]]); pfill(tp ? C.red : C.ink3, 0.4); rr(860, 710, 480 * (((t - S.t0) * 0.12) % 1), 10, 3); pfill(C.red, 0); if (tp) lab("Tonight's 3 picks", 1100, 790, 40, C.ink, tp); EX(420, 885); } });
  OP({ at: "a2", sec: 1, mood: 5, head: ["YOU CLICK.", "THEY GET PAID."], sfx: () => [[wt("a2", "link"), "tick"], [wt("a2", "account"), "pop"], [wt("a2", "reward"), "chime"]],
    draw: (t, S) => { const l = P(t, "a2", "link."), ac = P(t, "a2", "account."), r = P(t, "a2", "reward"); site(290, 560, 420, 380, t, pop(t, S.t0 + 0.02)); idc(755, 560, 320, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.07), "YOU", C.note, 5); door(1220, 560, 280, 420, t, pop(t, S.t0 + 0.12)); if (l) arrow(510, 560, 585, 560, t, l, true, C.green, 10); if (ac) arrow(925, 560, 1070, 560, t, ac, true, C.green, 10); if (r) { ctx.fillStyle = C.creamDk; ctx.fillRect(290, 838, 930, 10); for (let i = 0; i < 5; i++) { const k = (t * 0.5 + i / 5) % 1; coin(lerp(1200, 310, k), 830, 40, clamp(Math.sin(k * Math.PI) * 4)); } } } });
  OP({ at: "a3", sec: 1, mood: 5, head: ["TWO COMMON", "DEALS."], sfx: () => [[wt("a3", "fixed"), "pop"], [wt("a3", "share"), "pop"]],
    draw: (t, S) => { trio(t, S, "a3", [["A FIXED PRICE", "fixed", C.green, (x) => { big("€100", x, 650, 190, C.yellow, 1, 500); lab("per new player", x, 740, 42); }], ["A SHARE", "share", C.amber, (x) => { ctx.beginPath(); ctx.arc(x, 580, 110, 0, 7); pfill(C.blue, 0.7); ctx.beginPath(); ctx.moveTo(x, 580); ctx.arc(x, 580, 110, -1.57, 0.3 + 0.05 * Math.sin(t * 3)); ctx.closePath(); pfill(C.yellow, 0.2); lab("of the losses, for months", x, 755, 40); }]], { h: 450 }); EX(405, 850); } });
  OP({ at: "a4", sec: 1, mood: 4, head: ["PLENTY OF THEM", "ARE HONEST."], sfx: () => [[wt("a4", "write"), "tick"], [wt("a4", "film"), "tick"], [wt("a4", "compare"), "chime"]],
    draw: (t, S) => trio(t, S, "a4", [["THEY WRITE", "write,", C.green, (x) => doc(x, 600, 230, 260, 0.02 * Math.sin(t * 2), "REVIEW", 1)], ["THEY FILM", "film,", C.green, (x) => { rr(x - 120, 510, 190, 150, 16); pfill(C.ink, 0.8); ctx.beginPath(); ctx.arc(x - 25, 585, 48, 0, 7); pfill(C.blue, 0.3); poly([[x + 78, 560], [x + 140, 525], [x + 140, 645], [x + 78, 610]]); pfill(C.ink, 0.6); ctx.beginPath(); ctx.arc(x - 95, 535, 10, 0, 7); ctx.fillStyle = Math.floor(t * 2) % 2 ? C.red : "#5A2018"; ctx.fill(); }], ["THEY COMPARE", "compare.", C.green, (x, k) => { ["A", "B", "C"].forEach((s, i) => { const h = 90 + [90, 40, 130][i]; rr(x - 130 + i * 95, 730 - h, 74, h, 8); pfill([C.blue, C.amber, C.green][i], 0.4); lab(s, x - 93 + i * 95, 720, 36, "#FFFFFF"); }); }]], { show: 1 }) });
  OP({ at: "a5", sec: 1, mood: 6, head: ["NOT A PERSON.", "A LINE."], sfx: () => [[wt("a5", "person"), "pop"], [wt("a5", "database"), "tick"], [wt("a5", "faked"), "alert"]],
    draw: (t, S) => { const d = P(t, "a5", "database"), f = P(t, "a5", "faked"); idc(300, 590, 360, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "A PLAYER?", C.note, 5); if (d) cross(300, 590, 90, d); panel(985, 590, 800, 500, "NEW PLAYERS", t, pop(t, S.t0 + 0.08), C.ink); ["#1041", "#1042", "#1043", "#1044"].forEach((s, i) => { const y = 450 + i * 100, fk = f && i > 0; pcard(985, y, 720, 82, 0, fk ? "#FBE0D8" : "#FFFFFF", 8, pop(t, S.t0 + 0.12 + i * 0.08)); lab(s, 660, y + 13, 36, C.ink, 1, "left"); lab("partner 7", 920, y + 13, 34, C.ink2, 1, "left"); lab(fk ? "FAKE" : "€100", 1310, y + 13, 38, fk ? C.red : C.green, 1, "right"); }); EX(300, 780); } });
  OP({ at: "a6", sec: 1, mood: 7, head: ["ONE PARTNER.", "ONE BAD OFFER."], sfx: () => [[wt("a6", "Ontario"), "pop"], [wt("a6", "377"), "hit"], [wt("a6", "127"), "hit"]],
    draw: (t, S) => { const n = cu("a6", "377"), m = P(t, "a6", "127"); const cnt = t > n ? 60 : Math.floor(seg(t, S.t0, S.t0 + 1.5) * 24); for (let i = 0; i < cnt; i++) idc(145 + (i % 15) * 87, 365 + Math.floor(i / 15) * 72, 76, 0, 1, "", i % 4 ? C.card : C.note, i + 1); trioNum(t, 430, 775, 620, 190, t < n ? "?" : String(Math.max(1, roll(t, n, 0.7, 377))), "new accounts", C.ink, 1); trioNum(t, 1090, 775, 640, 190, m ? "$127,180" : "?", "commission, Canadian dollars", C.red, 1); SRC("Alcohol and Gaming Commission of Ontario (26 Mar 2025)"); } });

  // ================= 2 FOUR WAYS =================
  OP({ at: "b1", sec: 2, mood: 6, head: ["NUMBER ONE:", "FAKE PLAYERS."], sfx: () => [[wt("b1", "four"), "hit"], [wt("b1", "Fake"), "alert"]],
    draw: (t, S) => { const f = P(t, "b1", "Fake"); ["FAKE PLAYERS", "STOLEN CREDIT", "YOUR FRONT DOOR", "FALSE PROMISE"].forEach((s, i) => { const x = 420 + (i % 2) * 680, y = 470 + Math.floor(i / 2) * 230, hot = f && i === 0; jit(t, 31 + i, hot ? 2 : 1, () => pcard(x, y, 620, 190, (i % 2 ? 1 : -1) * 0.008, hot ? C.red : C.card, 16, pop(t, S.t0 + 0.02 + i * 0.1))); stepBadge(i + 1, x - 245, y, true, pop(t, S.t0 + 0.05 + i * 0.1), 44); lab(hot || !i ? s : "?", x + 45, y + 18, 46, hot ? "#FFFFFF" : C.ink); }); } });
  OP({ at: "b2", sec: 2, mood: 7, head: ["50 CUSTOMERS.", "NOBODY."], sfx: () => [[wt("b2", "alone"), "pop"], [wt("b2", "coins"), "chime"], [wt("b2", "minimum"), "tick"], [wt("b2", "nobody"), "drain"]],
    draw: (t, S) => { const n = P(t, "b2", "nobody"), m = P(t, "b2", "minimum"), v = cu("b2", "nobody"); for (let i = 0; i < 50; i++) { const x = 160 + (i % 10) * 132, y = 365 + Math.floor(i / 10) * 92, g = 1 - 0.86 * seg(t, v + i * 0.008, v + 0.35 + i * 0.008); ctx.save(); ctx.globalAlpha *= g; idc(x, y, 112, 0, pop(t, S.t0 + 0.02 + i * 0.02), "", C.card, i + 1); if (m) lab("€10", x + 26, y + 26, 22, C.green, 1); ctx.restore(); } if (n) block("PAID FOR 50. GOT 0.", 755, 560, 110, C.red, n, -0.03); EX(160, 850); } });
  OP({ at: "b7", sec: 2, mood: 5, head: ["ON PAPER:", "A STAR."], sfx: () => [[wt("b7", "star"), "chime"], [wt("b7", "happy"), "pop"], [wt("b7", "played"), "alert"]],
    draw: (t, S) => { const p = P(t, "b7", "checks"), st = P(t, "b7", "star"); panel(520, 590, 780, 500, "MONTHLY REPORT", t, pop(t, S.t0 + 0.02), p ? C.red : C.green); [["New accounts", "50", "Fifty"], ["Deposits", "50", "deposits."], ["Played after day 1", p ? "0" : "?", "checks"]].forEach(([a, v, w], i) => { const k = P(t, "b7", w), y = 460 + i * 130; pcard(520, y, 700, 108, 0, i === 2 && p ? "#FBE0D8" : k ? "#DDEBDD" : "#FFFFFF", 10, 1); lab(a, 205, y + 14, 40, C.ink, 1, "left"); lab(k || i === 2 ? v : "...", 835, y + 16, 50, i === 2 && p ? C.red : C.ink, 1, "right"); }); if (st && !p) { ctx.save(); ctx.translate(1160, 570); ctx.rotate(0.1 * Math.sin(t * 3)); const q = clamp(st); ctx.scale(q, q); poly(Array.from({ length: 10 }, (_, j) => { const r = j % 2 ? 80 : 180, an = j / 10 * 6.283 - 1.57; return [Math.cos(an) * r, Math.sin(an) * r]; })); pfill(C.yellow, 1); ctx.restore(); } if (p) block("NOBODY PLAYED", 1150, 590, 84, C.red, p, -0.04); EX(520, 885); } });
  OP({ at: "b3", sec: 2, mood: 7, head: ["2. STEALING", "THE CREDIT."], sfx: () => [[wt("b3", "Hidden"), "alert"], [wt("b3", "tag"), "snap"], [wt("b3", "bought"), "pop"], [wt("b3", "paid"), "chime"]],
    draw: (t, S) => { const tg = P(t, "b3", "tag"), b = P(t, "b3", "bought"), p = P(t, "b3", "paid"); rr(150, 420, 560, 340, 16); pfill(C.ink, 1); rr(172, 442, 516, 296, 6); pfill("#DCE6F5", 0); poly([[90, 770], [770, 770], [815, 820], [45, 820]]); pfill("#8D98A3", 0.8); lab("somebody's computer", 430, 875, 34); lab("reading a blog...", 430, 600, 38, C.ink2); tag(600, 500, 1.4, tg, -0.1); if (b) { box(1110, 500, 480, 170, "BUYS SOMETHING", "weeks later", t, b, 0, "#DDEBDD"); arrow(730, 560, 860, 510, t, b, true, C.ink, 8); } if (p) { box(1110, 740, 480, 170, "PARTNER GETS PAID", "", t, p, 1); arrow(1110, 590, 1110, 650, t, p, true, C.red, 9); } else if (!b) lens(1080 + 50 * Math.sin(t * 2), 590, 130, 0.7, pop(t, S.t0 + 0.1)); SRC("Business Insider, from court papers (2013), via Yahoo Finance"); } });
  OP({ at: "b4", sec: 2, mood: 6, head: ["NOBODY SENT THEM.", "SOMEBODY TAGGED THEM."], sfx: () => [[wt("b4", "sent"), "pop"], [wt("b4", "name"), "snap"]],
    draw: (t, S) => { const n = cu("b4", "name"); for (let i = 0; i < 12; i++) { const x = 220 + (i % 4) * 355, y = 430 + Math.floor(i / 4) * 170; idc(x, y, 230, 0.01 * Math.sin(t * 3 + i), pop(t, S.t0 + 0.02 + i * 0.03), "", C.card, i + 1); tag(x + 80, y - 40, 0.95, t > n - 0.3 ? pop(t, n - 0.3 + i * 0.07) : 0, (rnd(i) - 0.5) * 0.3); } } });
  OP({ at: "b5", sec: 2, mood: 7, head: ["3. AT YOUR OWN", "FRONT DOOR."], sfx: () => [[wt("b5", "search"), "tick"], [wt("b5", "first"), "alert"], [wt("b5", "partner"), "snap"], [wt("b5", "anyway"), "drain"]],
    draw: (t, S) => { const f = P(t, "b5", "first"), p = P(t, "b5", "partner"); panel(480, 590, 720, 520, "SEARCH", t, pop(t, S.t0 + 0.02), C.blue); rr(160, 410, 640, 74, 37); pfill("#FFFFFF", 0.4, 0.04); lab("mycasino".slice(0, Math.floor(clamp((t - S.t0) / 1.2) * 8)) + (Math.floor(t * 3) % 2 ? "|" : ""), 200, 460, 38, C.ink, 1, "left"); [["mycasino, official?", f], ["mycasino", 0], ["what is mycasino", 0]].forEach(([s, k], i) => { const y = 555 + i * 105; pcard(480, y, 640, 88, 0, k ? "#FBE0D8" : "#FFFFFF", 8, 1); lab(s, 190, y + 13, 36, k ? C.red : C.ink, 1, "left"); if (k && !i) lab("ad", 760, y + 11, 28, C.ink3); }); door(1240, 590, 260, 400, t, pop(t, S.t0 + 0.1)); if (p) { box(1000, 590, 200, 150, "PARTNER", "", t, p, 1); arrow(815, 560, 890, 580, t, p, true, C.red, 8); arrow(1105, 590, 1150, 590, t, p, false, C.red, 8); } if (on(t, "b5", "anyway")) block("COMING ANYWAY", 1150, 850, 66, C.red, P(t, "b5", "anyway")); EX(480, 890); } });
  OP({ at: "b8", sec: 2, mood: 5, head: ["PAID FOR A GUEST", "ALREADY AT THE DOOR."], sfx: () => [[wt("b8", "guest"), "pop"], [wt("b8", "bell"), "chime"]],
    draw: (t, S) => { const b = on(t, "b8", "bell"); rr(900, 340, 380, 520, 8); pfill("#6B4127", 1.2); rr(930, 372, 320, 210, 6); pfill("#7D5033", 0.4); rr(930, 612, 320, 220, 6); pfill("#7D5033", 0.4); ctx.beginPath(); ctx.arc(1360, 580, 34 + (b ? 5 * Math.sin(t * 40) : 0), 0, 7); pfill(C.yellow, 0.6); if (b) bubble("DING", 1330, 460, 60, P(t, "b8", "bell")); idc(660, 600, 340, 0.01 * Math.sin(t * 3), pop(t, S.t0 + 0.02), "GUEST", C.note, 5); idc(270, 600, 260, -0.02, pop(t, S.t0 + 0.08), "STRANGER", "#FBE0D8", 7); bubble("I BROUGHT THEM", 330, 430, 56, P(t, "b8", "bringing"), C.red, "#FFFFFF"); for (let i = 0; i < 2; i++) coin(210 + i * 100, 760, 40, P(t, "b8", "paying")); } });
  OP({ at: "b6", sec: 2, mood: 6, head: ["4. THE FALSE", "PROMISE."], sfx: () => [[wt("b6", "false"), "alert"], [wt("b6", "real"), "hit"]],
    draw: (t, S) => { const r = P(t, "b6", "real"); panel(500, 590, 760, 500, "“NEWS”", t, pop(t, S.t0 + 0.02), C.red); big("HE WON IT ALL!", 500, 500, 96, C.yellow, 1, 680); [0, 1, 2, 3].forEach((i) => { rr(170, 560 + i * 52, 660 - (i % 2) * 120, 22, 6); pfill(C.creamDk, 0); }); rr(330, 770, 340, 56, 28); pfill(C.green, 0.4); lab("CLICK HERE", 500, 811, 34, "#FFFFFF"); if (r) { idc(1160, 560, 420, 0.01 * Math.sin(t * 3), r, "PERSON", C.note, 5); block("REAL HARM", 1160, 780, 90, C.red, r); } else lens(1150 + 50 * Math.sin(t * 2.2), 590, 140, 0.7, pop(t, S.t0 + 0.1)); EX(500, 885); } });

  // ================= 3 WILLIAM =================
  OP({ at: "c1", sec: 3, bg: "rose", mood: 6, head: ["2017.", "THE STORY OF “WILLIAM”."], sfx: () => [[t0("c1"), "hit"], [wt("c1", "William"), "stamp"]],
    draw: (t, S) => { panel(755, 590, 1000, 500, "ADVERTISING STANDARDS AUTHORITY, 2017", t, pop(t, S.t0 + 0.02), C.red); doc(500, 610, 320, 380, -0.03 + 0.01 * Math.sin(t * 2), "THE STORY", pop(t, S.t0 + 0.08)); if (on(t, "c1", "William")) block("“WILLIAM”", 960, 600, 120, C.ink, P(t, "c1", "William")); else lens(960 + 40 * Math.sin(t * 2.4), 600, 120, 0.7, 1); SRC("UK Advertising Standards Authority rulings (Sept 2017), via CMS and Osborne Clarke"); } });
  OP({ at: "c2", sec: 3, bg: "rose", mood: 7, head: ["SICK WIFE. NO HOUSE.", "£130,000 IN DEBT."], sfx: () => [[wt("c2", "sick"), "pop"], [wt("c2", "house"), "pop"], [wt("c2", "130"), "hit"], [wt("c2", "casino"), "chime"]],
    draw: (t, S) => { const c = P(t, "c2", "casino"); [["HIS WIFE IS SICK", "sick."], ["THE HOUSE IS SOLD", "house."], ["£130,000+ IN DEBT", "130"]].forEach(([s, w], i) => { const k = P(t, "c2", w), y = 430 + i * 155; jit(t, 51 + i, 1.2, () => pcard(470, y, 700, 132, (i - 1) * 0.006, k ? "#FBE0D8" : C.card, 14, pop(t, S.t0 + 0.02 + i * 0.07))); lab(k ? s : "...", 470, y + 17, 50, k ? C.ink : C.ink3); }); door(1160, 590, 320, 480, t, c || pop(t, S.t0 + 0.15) * 0.999); if (c) block("AND THEN...", 1160, 590, 72, C.green, c, -0.04); SRC("The advert's text, quoted by CMS Law-Now (Sept 2017)"); } });
  OP({ at: "c3", sec: 3, bg: "rose", mood: 7, head: ["IT WASN'T NEWS.", "IT WAS AN ADVERT."], sfx: () => [[wt("c3", "news"), "pop"], [wt("c3", "advert"), "stamp"], [wt("c3", "four"), "hit"]],
    draw: (t, S) => { const a = P(t, "c3", "advert"), f = cu("c3", "four"); panel(440, 590, 640, 500, "24 HOUR NEWS", t, pop(t, S.t0 + 0.02), C.ink); [0, 1, 2, 3, 4].forEach((i) => { rr(170, 460 + i * 58, 540 - (i % 2) * 110, 26, 6); pfill(C.creamDk, 0); }); if (a) block("ADVERT", 440, 600, 170, C.red, a, -0.08); for (let i = 0; i < 4; i++) { const k = t > f ? pop(t, f + i * 0.12) : 0; box(960 + (i % 2) * 290, 480 + Math.floor(i / 2) * 220, 265, 190, k ? "COMPANY " + (i + 1) : "?", k ? "same story" : "", t, pop(t, S.t0 + 0.1 + i * 0.05), k ? 1 : 0); } SRC("UK Advertising Standards Authority rulings (Sept 2017), via CMS and Osborne Clarke"); } });
  OP({ at: "c4", sec: 3, bg: "rose", mood: 8, head: ["YOU BENEFIT?", "YOU'RE RESPONSIBLE."], sfx: () => [[wt("c4", "fired"), "snap"], [wt("c4", "benefit"), "pop"], [wt("c4", "responsible"), "stamp"]],
    draw: (t, S) => { const f = P(t, "c4", "fired"), b = P(t, "c4", "benefit"), r = P(t, "c4", "responsible"); idc(330, 580, 380, f ? 0.12 : 0, pop(t, S.t0 + 0.02), "PARTNER", "#FBE0D8", 7); if (f) block("FIRED", 330, 740, 90, C.ink, f, -0.06); panel(1040, 580, 760, 440, "THE WATCHDOG", t, pop(t, S.t0 + 0.08), C.red); if (b) big("YOU BENEFIT", 1040, 570, 120, C.yellow, b, 680); else big("...", 1040, 610, 150, C.yellow, 1); if (r) big("YOU'RE RESPONSIBLE", 1040, 710, 110, "#FF8A70", r, 700); SRC("UK Advertising Standards Authority rulings (Sept 2017), via CMS Law-Now"); } });
  OP({ at: "c5", sec: 3, bg: "rose", mood: 8, head: ["YOU CAN'T", "OUTSOURCE BLAME."], sfx: () => [[wt("c5", "find"), "chime"], [wt("c5", "blame"), "stamp"]],
    draw: (t, S) => trio(t, S, "c5", [["PAY FOR CUSTOMERS", "find", C.green, (x, k) => { idc(x, 560, 300, 0.01 * Math.sin(t * 3), 1, "NEW", C.note, 4); if (k) check(x, 730, 2, C.green, k); }], ["PAY SOMEONE TO TAKE THE BLAME", "blame.", C.red, (x, k) => { idc(x, 560, 300, 0.01 * Math.sin(t * 3 + 1), 1, "BLAME", "#FBE0D8", 7); if (k) cross(x, 730, 60, k); }]], { show: 1, h: 440 }) });

  // ================= 4 CATCHING IT =================
  OP({ at: "d1", sec: 4, mood: 8, head: ["DON'T WATCH THE PARTNER.", "FOLLOW THE PLAYERS."], sfx: () => [[wt("d1", "Follow"), "hit"]],
    draw: (t, S) => { const f = P(t, "d1", "Follow"); idc(280, 590, 340, 0, pop(t, S.t0 + 0.02), "PARTNER", "#FBE0D8", 7); for (let i = 0; i < 6; i++) { const x = 820 + (i % 3) * 240, y = 480 + Math.floor(i / 3) * 220; if (f) string(455, 590, x - 95, y, clamp((t - cu("d1", "Follow")) * 4 - i * 0.3), C.red, 7); idc(x, y, 200, 0, pop(t, S.t0 + 0.06 + i * 0.05), "PLAYER", f ? C.note : C.card, i + 1); } lens(f ? 820 + 240 * (1 + Math.sin(t * 1.6)) : 280 + 40 * Math.sin(t * 3), f ? 590 : 590, 100, 0.7, 1); } });
  OP({ at: "d2", sec: 4, mood: 9, head: ["1. DO THEY", "STAY?"], sfx: () => [[wt("d2", "Real"), "chime"], [wt("d2", "disappear"), "drain"]],
    draw: (t, S) => { rowsteps(t, SG, 0); const r = P(t, "d2", "Real"), f = P(t, "d2", "disappear"); [["REAL PLAYERS", 410, C.green, [1, 0.86, 0.78, 0.72, 0.7, 0.68], r], ["FAKE PLAYERS", 1100, C.red, [1, 0.02, 0.02, 0.02, 0.02, 0.02], f]].forEach(([s, x, c, v, k], j) => { panel(x, 640, 600, 420, s, t, pop(t, S.t0 + 0.02 + j * 0.06), k ? c : C.ink3); v.forEach((q, i) => { const h = Math.max(8, 270 * (k ? q : i ? 0.02 : 1) * (0.98 + 0.02 * Math.sin(t * 5 + i))); rr(x - 262 + i * 90, 800 - h, 70, h, 6); pfill(c, 0.3); lab("day " + [1, 2, 7, 14, 21, 30][i], x - 227 + i * 90, 834, 21, C.ink2); }); }); EX(410, 885); } });
  OP({ at: "d3", sec: 4, mood: 8, head: ["2. DO THEY LOOK", "LIKE TWINS?"], sfx: () => [[wt("d3", "device"), "tick"], [wt("d3", "deposit"), "tick"], [wt("d3", "hour"), "tick"]],
    draw: (t, S) => { rowsteps(t, SG, 1); for (let i = 0; i < 4; i++) { const x = 240 + i * 343; panel(x, 640, 310, 430, "PLAYER " + (i + 1), t, pop(t, S.t0 + 0.02 + i * 0.05), on(t, "d3", "hour") ? C.red : C.ink); idc(x, 545, 170, 0, 1, "", C.card, 6); [["#7F2A", "device."], ["€10", "deposit."], ["03:15", "hour"]].forEach(([s, w], j) => { const k = P(t, "d3", w), y = 648 + j * 70; pcard(x, y, 250, 58, 0, k ? "#FBE0D8" : "#FFFFFF", 8, 1); lab(k ? s : "...", x, y + 12, 34, k ? C.red : C.ink3); }); } EX(150, 890); } });
  OP({ at: "d4", sec: 4, mood: 9, head: ["3. TOO GOOD", "TO BE TRUE?"], sfx: () => [[wt("d4", "good"), "pop"], [wt("d4", "every"), "hit"]],
    draw: (t, S) => { rowsteps(t, SG, 2); const e = P(t, "d4", "every"); [["USUAL PARTNER", 410, 3, C.green, 1], ["THIS PARTNER", 1100, 100, C.red, e]].forEach(([s, x, n, c, k], j) => { panel(x, 640, 600, 420, s, t, pop(t, S.t0 + 0.02 + j * 0.06), k ? c : C.ink3); for (let i = 0; i < 40; i++) { const h = k && (n === 100 || i % 20 === 4); rr(x - 250 + (i % 10) * 51, 520 + Math.floor(i / 10) * 44, 40, 33, 5); ctx.fillStyle = h ? c : C.creamDk; ctx.fill(); } big(k ? (j ? "100%" : "5%") : "?", x, 815, 96, k ? (j ? "#FF8A70" : "#7FD3A2") : C.yellow, 1); }); lab("visitors who sign up", 755, 888, 32); EX(150, 890); } });
  OP({ at: "d5", sec: 4, mood: 8, head: ["4. SHOW ME", "THE PAGE."], sfx: () => [[wt("d5", "page"), "pop"], [wt("d5", "Click"), "tick"], [wt("d5", "won't"), "alert"], [wt("d5", "answer"), "stamp"]],
    draw: (t, S) => { rowsteps(t, SG, 3); const w = P(t, "d5", "won't"), a = P(t, "d5", "answer"); if (w) { panel(500, 640, 720, 430, "PAGE NOT FOUND", t, 1, C.red); big("404", 500, 740, 220, C.yellow, 1); } else site(500, 640, 720, 430, t, pop(t, S.t0 + 0.02), "WHERE DID THEY COME FROM?", ["the page", "the link", "the advert"]); if (a) block("THAT'S YOUR ANSWER", 1130, 640, 64, C.red, a, -0.03); else { bubble("SHOW ME", 1120, 560, 84, pop(t, S.t0 + 0.2)); if (w) bubble("...", 1180, 740, 84, w, "#FBE0D8"); } } });
  OP({ at: "d6", sec: 4, mood: 10, head: ["5. DON'T PAY", "ON DAY ONE."], sfx: () => [[wt("d6", "one"), "pop"], [wt("d6", "month"), "tick"], [wt("d6", "there"), "chime"]],
    draw: (t, S) => { rowsteps(t, SG, 4); const m = inOut(seg(t, cu("d6", "Wait"), cu("d6", "month.") + 0.6)), th = P(t, "d6", "there"); for (let i = 0; i < 30; i++) { const x = 175 + (i % 10) * 88, y = 500 + Math.floor(i / 10) * 100, past = i < Math.floor(m * 30); pcard(x, y, 78, 86, 0, i === 29 && th ? C.green : past ? "#DDEBDD" : C.card, 6, pop(t, S.t0 + 0.02 + i * 0.008)); lab(String(i + 1), x, y + 12, 32, i === 29 && th ? "#FFFFFF" : C.ink); } if (!on(t, "d6", "Wait")) cross(175, 500, 34, P(t, "d6", "one.")); if (th) { block("PAY NOW", 1230, 560, 90, C.green, th); lab("for those still there", 1230, 660, 34, C.ink, th); [0, 1, 2].forEach((i) => idc(1130 + i * 100, 750, 92, 0, th, "", C.note, i + 3)); } else lock(1230, 600, 2.4, C.amber, 1); } });
  OP({ at: "d7", sec: 4, mood: 4, head: ["BE FAIR.", "WRITE IT DOWN."], sfx: () => [[wt("d7", "bad"), "pop"], [wt("d7", "Talk"), "chime"], [wt("d7", "write"), "tick"]],
    draw: (t, S) => { const w = P(t, "d7", "write"); idc(330, 560, 380, 0, pop(t, S.t0 + 0.02), "YOU", C.note, 5); bubble("CAN WE TALK?", 400, 400, 60, P(t, "d7", "Talk")); idc(1180, 560, 380, 0, pop(t, S.t0 + 0.07), "PARTNER", C.card, 7); bubble("SURE", 1200, 400, 60, on(t, "d7", "Talk") ? pop(t, cu("d7", "Talk") + 0.5) : 0); doc(755, 610, 330, 420, 0.01 * Math.sin(t * 2), "THE RULES", pop(t, S.t0 + 0.12), !!w); if (w) block("AGREED FIRST", 755, 850, 76, C.green, w); } });

  // ================= 5 ALL TEN =================
  OP({ at: "r1", sec: 5, mood: 1, head: ["NUMBER TEN.", "THE WHOLE WALL."], sfx: () => [[wt("r1", "ten"), "hit"], [wt("r1", "wall"), "chime"]],
    draw: (t, S) => { wall10(t, S.t0 + 0.02, () => false, { gap: Math.max(0.05, (S.t1 - S.t0 - 0.9) / 10) }); } });
  OP({ at: "r2", sec: 5, mood: 7, head: ["ONE TO", "FIVE."], sfx: () => ["Fake", "Bonus", "Stolen", "False", "accounts"].map((w) => [wt("r2", w), "pop"]),
    draw: (t, S) => { const W = ["Fake", "Bonus", "Stolen", "False", "accounts."]; let cur = -1; W.forEach((w, i) => { if (on(t, "r2", w)) cur = i; }); wall10(t, S.t0 - 3, (i) => i <= cur && i < 5); if (cur >= 0) { const [x, y] = wallAt(cur); spark(x, y - 60, 90, t, C.red, clamp(1 - (t - cu("r2", W[cur])) * 1.6)); } } });
  OP({ at: "r3", sec: 5, mood: 7, head: ["SIX TO", "TEN."], sfx: () => ["Secret", "Players", "Fixed", "Dirty", "partners"].map((w) => [wt("r3", w), "pop"]),
    draw: (t, S) => { const W = ["Secret", "Players", "Fixed", "Dirty", "partners"]; let cur = -1; W.forEach((w, i) => { if (on(t, "r3", w)) cur = i; }); wall10(t, S.t0 - 3, (i) => i < 5 || i - 5 <= cur); if (cur >= 0) { const [x, y] = wallAt(cur + 5); spark(x, y - 60, 90, t, C.red, clamp(1 - (t - cu("r3", W[cur])) * 1.6)); } } });
  OP({ at: "r4", sec: 5, mood: 8, head: ["TEN FRAUDS.", "THE SAME THING."], sfx: () => [[wt("r4", "Ten"), "hit"], [wt("r4", "same"), "snap"]],
    draw: (t, S) => { const s = P(t, "r4", "same"); wall10(t, S.t0 - 3, () => true); if (s) { const g = (t - cu("r4", "same")) * 8; for (let i = 0; i < 9; i++) { const a = wallAt(i < 5 ? i : 14 - i), b = wallAt(i + 1 < 5 ? i + 1 : 14 - (i + 1)); string(a[0], a[1], b[0], b[1], clamp(g - i), C.red, 9); } } else lens(200 + 1100 * (0.5 - 0.5 * Math.cos((t - S.t0) * 1.6)), 590, 120, 0.7, 1); } });

  // ================= 6 THE CONNECTION =================
  OP({ at: "r6", sec: 6, mood: 9, head: ["THEY ALL HIDE", "A CONNECTION."], sfx: () => [[wt("r6", "phone"), "snap"], [wt("r6", "people"), "snap"], [wt("r6", "table"), "snap"]],
    draw: (t, S) => trio(t, S, "r6", [["50 ACCOUNTS, 1 PHONE", "phone.", C.red, (x, k) => { [[-120, -80], [120, -80], [-120, 90], [120, 90]].forEach(([dx, dy], i) => { if (k) string(x, 595, x + dx, 595 + dy, k, C.red, 6); idc(x + dx, 595 + dy, 110, 0, 1, "", C.card, i + 1); }); phone(x, 595, 90, 150, 0, 1, () => {}); }], ["1 DEPOSIT, 2 PEOPLE", "people.", C.red, (x, k) => { idc(x, 520, 190, 0, 1, "", C.note, 5); idc(x, 700, 190, 0, 1, "", "#FBE0D8", 7); if (k) string(x, 570, x, 650, k, C.red, 8); coin(x, 610, 34, 1); }], ["3 FRIENDS, 1 TABLE", "table.", C.red, (x, k) => { ctx.beginPath(); ctx.ellipse(x, 610, 120, 60, 0, 0, 7); pfill(C.green, 0.7); const p = [[x - 115, 520], [x + 115, 520], [x, 715]]; p.forEach(([a, b], i) => { const n = p[(i + 1) % 3]; if (k) string(a, b, n[0], n[1], k, C.red, 6); }); p.forEach(([a, b], i) => idc(a, b, 120, 0, 1, "", "#F4B2A2", i + 5)); }]], { show: 1 }) });
  OP({ at: "r5", sec: 6, mood: 10, head: ["MANY? ONE?", "THE LINK SHOWS."], sfx: () => [[wt("r5", "many"), "grains", 1], [wt("r5", "strangers"), "pop"], [wt("r5", "connection"), "snap"]],
    draw: (t, S) => { const s = P(t, "r5", "strangers"), c = P(t, "r5", "connection"); panel(410, 580, 600, 460, "ONE, PRETENDING TO BE MANY", t, pop(t, S.t0 + 0.02), C.amber); panel(1100, 580, 600, 460, "MANY, PRETENDING TO BE STRANGERS", t, pop(t, S.t0 + 0.08), s ? C.lilac : C.ink3); const A = [[230, 470], [230, 700], [590, 470], [590, 700], [410, 760]], B = [[920, 470], [1280, 470], [920, 720], [1280, 720], [1100, 600]]; if (c) { A.forEach(([x, y]) => string(410, 590, x, y, c, C.red, 7)); B.forEach(([x, y], i) => { const n = B[(i + 1) % 5]; string(x, y, n[0], n[1], c, C.red, 7); }); } A.forEach(([x, y], i) => idc(x, y, 130, 0, on(t, "r5", "many.") ? pop(t, cu("r5", "many.") - 0.2 + i * 0.07) : 0, "", C.card, i + 1)); idc(410, 590, 190, 0, 1, "1", C.note, 5); B.forEach(([x, y], i) => idc(x, y, 140, 0.01 * Math.sin(t * 3 + i), pop(t, S.t0 + 0.12 + i * 0.05), "", C.card, i + 4)); if (c) block("THE CONNECTION", 755, 860, 78, C.red, c); } });
  OP({ at: "r7", sec: 6, mood: 9, head: ["DRAW", "THE LINES."], sfx: () => [[wt("r7", "lines"), "snap"], [wt("r7", "account"), "snap"], [wt("r7", "device"), "snap"], [wt("r7", "sense"), "chime"]],
    draw: (t, S) => { const PT = [[200, 420], [200, 730], [470, 570], [700, 390], [700, 760], [960, 560], [1190, 400], [1200, 760], [1370, 570]], E = [[0, 2], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5], [5, 6], [5, 7], [6, 8], [7, 8], [3, 6]], g = seg(t, cu("r7", "draw"), cu("r7", "sense")) * E.length; E.forEach(([a, b], i) => string(PT[a][0], PT[a][1], PT[b][0], PT[b][1], clamp(g - i), C.red, 8)); PT.forEach(([x, y], i) => i % 3 === 2 ? phone(x, y, 100, 165, 0, pop(t, S.t0 + 0.02 + i * 0.04), () => {}) : idc(x, y, 180, (rnd(i) - 0.5) * 0.08, pop(t, S.t0 + 0.02 + i * 0.04), "", C.card, i + 1)); if (on(t, "r7", "sense")) block("NOW IT MAKES SENSE", 755, 870, 64, C.green, P(t, "r7", "sense")); } });
  OP({ at: "r8", sec: 6, mood: 4, head: ["MOST PLAYERS", "ARE HONEST."], sfx: () => [[wt("r8", "honest"), "chime"], [wt("r8", "everybody"), "pop"], [wt("r8", "closer"), "snap"]],
    draw: (t, S) => { const h = P(t, "r8", "honest"), c = P(t, "r8", "closer"); for (let i = 0; i < 40; i++) { const x = 170 + (i % 10) * 130, y = 390 + Math.floor(i / 10) * 118; idc(x, y, 112, 0, pop(t, S.t0 + 0.02 + i * 0.012), "", c && i === 26 ? "#F0A08C" : h ? "#DDEBDD" : C.card, i + 1); } lens(c ? 950 : 755 + 420 * Math.sin(t * 1.1), c ? 626 : 560, 105, 0.7, 1); if (c) block("LOOK CLOSER, AT THE RIGHT MOMENT", 755, 868, 54, C.green, c); } });

  // ================= 7 IF YOU PLAY =================
  OP({ at: "g1", sec: 7, mood: 8, head: ["YOUR NAME.", "YOUR ACCOUNT."], sfx: () => [[wt("g1", "name"), "tick"], [wt("g1", "account"), "lock"], [wt("g1", "lend"), "stamp"]],
    draw: (t, S) => trio(t, S, "g1", [["USE YOUR OWN NAME", "own", C.green, (x) => idc(x, 595, 290, 0.01 * Math.sin(t * 3), 1, "YOU", C.note, 5)], ["PROTECT YOUR ACCOUNT", "account.", C.green, (x, k) => lock(x, 600, 2.4, C.green, 1, k ? 0 : 1)], ["NEVER LEND EITHER", "lend", C.red, (x, k) => { idc(x, 570, 260, 0.03, 1, "“LEND ME?”", "#FBE0D8", 7); if (k) cross(x, 580, 90, k); }]], { show: 1 }) });

  // ================= 8 ANSWER =================
  OP({ at: "h1", sec: 8, bg: "rose", mood: 12, head: ["DON'T LOOK AT ONE.", "LOOK AT THE LINKS."], sfx: () => [[wt("h1", "one"), "pop"], [wt("h1", "connects"), "snap"]],
    draw: (t, S) => { const c = cu("h1", "connects"), PT = Array.from({ length: 10 }, (_, i) => [755 + Math.cos(i / 10 * 6.283 - 1.57) * 520, 590 + Math.sin(i / 10 * 6.283 - 1.57) * 205]); if (t > c) PT.forEach(([x, y], i) => { const n = PT[(i + 3) % 10]; string(x, y, n[0], n[1], clamp((t - c) * 6 - i * 0.4), C.red, 7); }); PT.forEach(([x, y], i) => ic(i, x, y, 1.05, t, pop(t, S.t0 + 0.02 + i * 0.04))); if (t > c) block("THE CONNECTION", 755, 590, 100, C.red, P(t, "h1", "connects")); else idc(755, 590, 260, 0.01 * Math.sin(t * 3), 1, "PLAYER", C.note, 5); } });

  // ================= 9 NEXT =================
  OP({ at: "z1", sec: 9, mood: 13, head: ["WHAT SHOULD WE", "OPEN NEXT?"], sfx: () => [[wt("z1", "Payments"), "pop"], [wt("z1", "Crypto"), "pop"], [wt("z1", "slot"), "chime"]],
    draw: (t, S) => trio(t, S, "z1", [["PAYMENTS?", "Payments?", C.blue, (x) => payCard(x, 595, 300, -0.04 + 0.02 * Math.sin(t * 3), t, 1, C.blue, "")], ["CRYPTO CASINOS?", "Crypto", C.amber, (x) => { ctx.beginPath(); ctx.arc(x, 595, 100, 0, 7); pfill(C.amber, 0.9); lab("₿", x, 640, 130, "#FFFFFF"); }], ["INSIDE A SLOT?", "slot", C.red, (x) => { [0, 1, 2].forEach((i) => { rr(x - 160 + i * 110, 520, 98, 150, 10); pfill("#FFFFFF", 0.4, 0.04); big(String(Math.floor(t * (7 + i * 2)) % 10), x - 111 + i * 110, 640, 104, C.red, 1); }); }]]) });
  OP({ at: "z2", sec: 9, mood: 13, head: ["TELL ME", "WHAT'S NEXT."], sfx: () => [[wt("z2", "comments"), "pop"], [wt("z2", "subscribe"), "chime"]],
    draw: (t, S) => ask(t, S, ["PAYMENTS", "CRYPTO", "SLOTS"]) });
  OP({ at: "z3", sec: 9, bg: "terra", mood: 14, head: ["TEN FRAUDS.", "CASE CLOSED."], sfx: () => [[wt("z3", "Ten"), "pop"], [wt("z3", "Case"), "stamp"], [wt("z3", "closed") + 0.3, "chord"]],
    draw: (t, S) => { wall10(t, S.t0 - 3, () => false); if (on(t, "z3", "Case")) block("CASE CLOSED", 755, 590, 190, C.red, P(t, "z3", "Case"), -0.06); endlab("18+ · educational, not gambling advice · numbers on screen are examples unless a source is shown"); } });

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

  const SURPRISE = [wt("i1", "FBI"), wt("a6", "127"), wt("b2", "nobody"), wt("c4", "responsible"), wt("r3", "nobody"), wt("h1", "connects")];
  const QUESTION = [["a1", t0("a1"), wt("a1", "affiliate") + 0.4], ["d1", t0("d1"), wt("d1", "partner") + 0.4], ["z1", wt("z1", "what"), t1("z1")]].map((x) => [x[1] - 0.1, x[2] + 0.2]);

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
