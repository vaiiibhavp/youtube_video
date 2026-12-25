// Paper Cut, landscape (1920x1080) long-form explainer. Pure Canvas 2D, same look as the paper-cut reels:
// cream torn paper, Anton titles (white + yellow, black outline), two-word paper-strip captions with one red keyword,
// red seals, step badges, paper cards with drop shadows and grain, 12 fps boil, and the creator's Lottie host (bottom right).
// Contract: window.render(t), window.DUR, window.READY, window.EV, window.SCENES (k = music mood), window.CHAPTERS.
// Layout: badge + section strip y 30-90 · headline y 110-250 (x 110, left aligned) · stage x 90-1420, y 290-890
// · SOURCE strip y ~915 · captions y ~990 (centred on x 755) · host right column (x 1440-1900), feet at the bottom.
// This video: iGaming Fraud Files, episode 1: the 10 frauds. Values on screen marked "example" are illustrative.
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
  const SECTIONS = ["INTRO", "1 · FAKE IDENTITIES", "2 · BONUS ABUSE", "3 · STOLEN CARDS", "4 · CHARGEBACKS", "5 · ACCOUNT TAKEOVER", "6 · COLLUSION", "7 · BOTS", "8 · MATCH-FIXING", "9 · LAUNDERING", "10 · AFFILIATE FRAUD", "THE MISTAKE", "THE FIX", "NEXT"];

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
  // ================= COLD OPEN =================
  function door(cx, cy, w, h, t, a = 1) {
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); rr(cx - w / 2, cy - h / 2, w, h, 20); pfill(C.ink, 1.2); rr(cx - w / 2 + 34, cy - h / 2 + 120, w - 68, h - 120, 10); pfill("#4A2A1C", 0.2);
    const f = Math.floor(t * 6); for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(cx - w / 2 + 18 + i * (w - 36) / 11, cy - h / 2 + 16, 7, 0, 7); ctx.fillStyle = (i + f) % 2 ? C.yellow : "#8A7A4A"; ctx.fill(); }
    title("CASINO", cx, cy - h / 2 + 95, 66, C.yellow, "center", 1, w - 50); ctx.restore();
  }
  OP({ at: "i1", sec: 0, mood: 2, head: ["3,000 STOLEN IDENTITIES.", "$3 MILLION. NO HACKING."], sfx: () => [[wt("i1", "million") - 0.4, "hit"], [wt("i1", "hacking"), "stamp"]],
    draw: (t, S) => {
      door(1180, 600, 380, 560, t);
      for (let i = 0; i < 11; i++) { const k = (t * 0.32 + i / 11) % 1; idc(lerp(60, 1170, k), 560 + 150 * Math.sin(i * 2.4) * (1 - k) + 60 * Math.sin(k * 3), lerp(210, 110, k), (rnd(i) - 0.5) * 0.7 * (1 - k), clamp(Math.sin(k * Math.PI) * 4), "", C.card, i * 3); }
      const mk = P(t, "i1", "million", 0.35), hk = P(t, "i1", "hacking");
      jit(t, 3, 2, () => { pcard(470, 420, 640, 180, -0.02, C.red, 18, 1); big(money(Math.max(1, roll(t, 0, 1.2, 3000))), 470, 458, 118, "#FFFFFF", 1, 560); lab("identities", 470, 500, 24, "#FFFFFF"); });
      if (mk) jit(t, 4, 2, () => { pcard(500, 770, 620, 170, 0.02, C.yellow, 18, mk); big("$3 MILLION", 500, 810, 110, "#FFFFFF", mk, 560); });
      if (hk) block("NO HACKING", 1180, 700, 58, C.green, hk, -0.06);
      strip("ALLEGED", 880, 700, 40, "#FFFFFF", C.ink2, 0.08, mk, F.title(40));
      SRC("IRS Criminal Investigation · US Attorney, Connecticut (Feb 2026)");
    } });
  OP({ at: "i2", sec: 0, mood: 3, head: ["ALL IT TOOK:", "A WELCOME BONUS."], sfx: () => [[wt("i3", "opening"), "pop"], [t0("i4"), "stamp"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.3), ak = P(t, "i3", "That's"), ck = P(t, "i4", "charged");
      coupon(lerp(755, 400, inOut(seg(t, t0("i3") - 0.3, t0("i3") + 0.1))), 580, lerp(700, 520, inOut(seg(t, t0("i3") - 0.3, t0("i3") + 0.1))), -0.04 + 0.015 * Math.sin(t * 3), a);
      if (ak) { panel(1050, 580, 620, 520, "NEW BETTING ACCOUNT", t, ak); const f = Math.floor((t - S.t0) * 5), NM = ["J. Moore", "A. Patel", "S. Rossi", "K. Brown", "L. Diaz", "M. Chen", "R. Novak", "T. Adams"];
        ["NAME", "DATE OF BIRTH", "BONUS"].forEach((h, i) => { const y = 420 + i * 130; lab(h, 780, y, 22, C.ink2, ak, "left"); rr(780, y + 12, 540, 70, 10); ctx.save(); ctx.globalAlpha *= clamp(ak); pfill(i === 2 ? C.note : "#FFFFFF", 0.3, 0.05); ctx.restore(); lab(i === 0 ? NM[f % 8] : i === 1 ? `${10 + f * 7 % 18}/0${1 + f % 9}/19${70 + f * 5 % 29}` : "CLAIMED ✓", 804, y + 60, 36, i === 2 ? C.red : C.ink, ak, "left"); }); EX(1290, 850, ak); }
      if (ck) block("CHARGED, NOT CONVICTED", 755, 600, 104, C.red, ck, -0.04);
      SRC("IRS Criminal Investigation · US Attorney, Connecticut (Feb 2026)");
    } });
  OP({ at: "i5", sec: 0, mood: 1, head: ["10 KINDS OF FRAUD.", "10 CLUES."], sfx: () => [[wt("i5", "ten"), "hit"], [wt("i6", "clue"), "chime"], [wt("i7", "separate"), "alert"]],
    draw: (t, S) => {
      wall(t, S.t0 + 0.02);
      if (t > t0("i6") - 0.2 && t < t0("i7") + 0.4) { const k = (t - t0("i6")) * 0.35; lens(300 + 900 * (0.5 - 0.5 * Math.cos(k * 3.1)), 560 + 120 * Math.sin(k * 4), 92, 0.7, seg(t, t0("i6") - 0.2, t0("i6"))); }
      const k = seg(t, cu("i7", "biggest"), cu("i7", "separate") + 0.4) * 5; [[0, 2], [2, 1], [1, 5], [5, 8], [8, 0]].forEach(([p, q], i) => { const A = WALL(p), B = WALL(q); string(A[0], A[1] - 60, B[0], B[1] - 60, k - i); });
      if (on(t, "i7", "separate")) block("SEPARATE?", 1230, 865, 64, C.red, P(t, "i7", "separate"), -0.04);
    } });

  // ================= 1 IDENTITIES =================
  opener(0, "a1", ["NUMBER 1:", "THE FAKE PLAYER."], (t, S) => { for (let i = 0; i < 4; i++) idc(-120 + i * 75, -90 + i * 62, 330, -0.12 + i * 0.07 + 0.02 * Math.sin(t * 3 + i), pop(t, S.t0 + 0.15 + i * 0.12), ["ANNA?", "ALEX?", "SAM?", "WHO?"][i], i === 3 ? "#FBE0D8" : C.card, i + 2); });
  OP({ at: "a2", sec: 1, head: ["STOLEN...", "OR STITCHED TOGETHER."], sfx: () => [[wt("a3", "synthetic"), "pop"], [wt("a3", "real"), "snap"], [wt("a3", "invented"), "snap"], [wt("a3", "exist"), "stamp"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.02), sk = P(t, "a3", "Others"), rk = P(t, "a3", "real"), nk = P(t, "a3", "invented"), xk = P(t, "a3", "exist");
      panel(400, 590, 560, 520, "STOLEN IDENTITY", t, a); idc(400, 560, 400, -0.03 + 0.02 * Math.sin(t * 3), a, "REAL NAME", C.card, 3); block("ONE REAL VICTIM", 400, 780, 42, C.red, a);
      if (!sk) { for (let i = 0; i < 3; i++) idc(950 + i * 90, 500 + i * 90, 330, -0.1 + i * 0.1 + 0.02 * Math.sin(t * 4 + i), a, "", C.card, i + 5); return; }
      panel(1090, 590, 660, 520, "SYNTHETIC IDENTITY", t, sk, C.red);
      const gx = (k, x) => lerp(x, 0, inOut(clamp(k)));
      idc(1090, 560, 420, 0, sk * 0.6, "", C.card2, 7);
      if (rk) { jit(t, 21, 2, () => { pcard(960 + gx(rk, -80), 590, 170, 200, -0.06, C.lilac, 8, rk); lab("REAL", 960 + gx(rk, -80), 585, 34, C.ink, rk); lab("number", 960 + gx(rk, -80), 620, 24, C.ink, rk); }); }
      if (nk) { jit(t, 22, 2, () => { pcard(1190 + gx(nk, 90), 540, 260, 110, 0.05, C.amber, 8, nk); lab("INVENTED", 1190 + gx(nk, 90), 538, 34, C.ink, nk); lab("name", 1190 + gx(nk, 90), 570, 24, C.ink, nk); pcard(1185 + gx(nk, 90), 660, 250, 90, -0.04, "#F09A8E", 8, nk); lab("NEW ADDRESS", 1185 + gx(nk, 90), 670, 28, C.ink, nk); }); }
      if (xk) block("DOESN'T EXIST", 1090, 790, 52, C.red, xk);
      SRC("Federal Reserve, synthetic identity fraud definition", nk);
    } });
  OP({ at: "a4", sec: 1, head: ["NOW ADD AI:", "FAKE PAPERS, SWAPPED FACES."], sfx: () => [[wt("a4", "face"), "pop"], [wt("a4", "Britain's"), "alert"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.02), fk = P(t, "a4", "face"), bk = P(t, "a4", "Britain's");
      jit(t, 31, 1.6, () => { pcard(390, 560, 460, 330, -0.03, "#7A2F3A", 18, a); title("PASSPORT", 390, 520, 72, "#F3D68A", "center", a); for (let i = 0; i < 3; i++) { ctx.fillStyle = "#F3D68A"; ctx.fillRect(220, 560 + i * 34, 300 - i * 60, 12); } }); block("AI-MADE", 520, 690, 54, C.red, P(t, "a4", "AI,"), -0.1);
      if (!fk) { for (let i = 0; i < 3; i++) idc(930 + i * 130, 480 + i * 100, 300, 0.05 * Math.sin(t * 4 + i), a, "", C.card, i + 12); }
      if (fk) { panel(1010, 550, 620, 400, "FACE CHECK", t, fk); [[850, C.ink3], [1170, "#A89BC9"]].forEach(([x, c], i) => { ctx.save(); ctx.globalAlpha *= clamp(fk); ctx.beginPath(); ctx.arc(x, 560, 76, 0, 7); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = i ? C.red : C.green; ctx.lineWidth = 8; ctx.strokeRect(x - 100, 460, 200, 200); ctx.fillStyle = "rgba(217,71,43,0.6)"; ctx.fillRect(x - 100, 460 + ((t * 0.9 + i * 0.5) % 1) * 196, 200, 6); ctx.restore(); lab(i ? "swapped" : "camera", x, 710, 28, C.ink, fk); }); arrow(965, 560, 1055, 560, t, fk); }
      if (bk) block("REGULATOR WARNING", 755, 830, 62, C.red, bk);
      SRC("UK Gambling Commission, emerging money laundering risks", bk);
    } });
  OP({ at: "a5", sec: 1, clue: 1, head: ["NEW PEOPLE,", "SAME DEVICE."], sfx: () => [[wt("a5", "device"), "alert"], [wt("a5", "One"), "snap"]],
    draw: (t, S) => {
      const dk = seg(t, cu("a5", "device") - 0.1, cu("a5", "device") + 0.9);
      phone(755, 610, 230, 420, 0.02 * Math.sin(t * 2), pop(t, S.t0 + 0.02), (w, h) => { txt("SIGN UP", 0, -h / 2 + 90, F.title(44), C.ink, "center"); title("#" + (1 + Math.floor((t - S.t0) * 2.2) % 10), 0, 40, 100, C.yellow); rr(-80, 90, 160, 54, 27); pfill(C.green, 0.4); txt("JOIN", 0, 128, F.title(32), "#FFFFFF", "center"); });
      for (let i = 0; i < 10; i++) { const L = i < 5, x = L ? (i % 2 ? 210 : 420) : (i % 2 ? 1090 : 1300), y = 400 + (i % 5) * 108; idc(x, y, 170, (rnd(i) - 0.5) * 0.15, pop(t, S.t0 + 0.1 + i * 0.08), "", C.card, i + 1); if (dk > 0) string(x + (L ? 70 : -70), y, L ? 640 : 870, 520 + (i % 5) * 45, dk * 2 - i * 0.08, C.red, 5); }
      EX(755, 860, 1);
    } });
  OP({ at: "a6", sec: 1, head: ["FAKE ID =", "THE MASTER KEY."], sfx: () => [[wt("a6", "key"), "lock"]],
    draw: (t, S) => {
      keyG(330, 600, 2.1, C.yellow, 0.06 * Math.sin(t * 3), pop(t, S.t0 + 0.02));
      for (let i = 1; i < 10; i++) { const x = 740 + ((i - 1) % 3) * 240, y = 400 + Math.floor((i - 1) / 3) * 190, k = seg(t, cu("a6", "Nearly") + i * 0.18, cu("a6", "Nearly") + 0.3 + i * 0.18); jit(t, 40 + i, 1.4, () => { pcard(x, y, 215, 165, (rnd(i) - 0.5) * 0.05, k > 0 ? C.note : C.card, 14, pop(t, S.t0 + 0.05 + i * 0.05)); ic(i, x - 30, y - 8, 1.0, t, pop(t, S.t0 + 0.1 + i * 0.05)); }); lock(x + 74, y + 40, 0.75, k > 0 ? C.red : C.ink3, pop(t, S.t0 + 0.15 + i * 0.05), k); }
    } });

  // ================= 2 BONUS =================
  opener(1, "b1", ["NUMBER 2:", "BONUS ABUSE."], (t, S) => { for (let i = 0; i < 5; i++) coupon(-90 + i * 45, -110 + i * 60, 340, -0.2 + i * 0.09 + 0.02 * Math.sin(t * 4 + i), pop(t, S.t0 + 0.1 + i * 0.1)); });
  OP({ at: "b2", sec: 2, head: ["1 PERSON,", "50 “NEW” PLAYERS."], sfx: () => [[wt("b2", "fifty"), "grains", 1], [wt("b2", "fifty"), "hit"]],
    draw: (t, S) => {
      const fk = seg(t, cu("b2", "becomes"), cu("b2", "becomes") + 1.4), a = pop(t, S.t0 + 0.02);
      idc(300, 540, 340, -0.04 + 0.02 * Math.sin(t * 3), a, "PLAYER 1"); coupon(300, 770, 230, 0.05, P(t, "b2", "bonus"));
      if (fk <= 0) { coupon(950, 600, 560, 0.03 * Math.sin(t * 3), a); return; }
      for (let i = 0; i < 50; i++) { const k = clamp(fk * 50 - i); if (k > 0) { const x = 600 + (i % 10) * 84, y = 390 + Math.floor(i / 10) * 100; idc(lerp(300, x, k), lerp(540, y, k) + 3 * Math.sin(t * 5 + i), 78, 0, k, "", i ? C.card : C.note, i); } }
      if (fk >= 1) block("50 ACCOUNTS", 980, 862, 58, C.red, pop(t, cu("b2", "becomes") + 1.4)); EX(610, 865, 1);
    } });
  OP({ at: "b3", sec: 2, head: ["EACH ONE LOOKS FINE.", "THAT'S THE TRICK."], sfx: () => [[wt("b3", "claims"), "pop"], [wt("b4", "trick"), "stamp"]],
    draw: (t, S) => {
      const fk = on(t, "b3", "winnings"), okk = t0("b4");
      for (let i = 0; i < 12; i++) { const x = 190 + (i % 4) * 175, y = 400 + Math.floor(i / 4) * 170; idc(x, y, 150, 0, pop(t, S.t0 + 0.02 + i * 0.04), "", C.card, i + 2); if (t > cu("b3", "claims") + i * 0.05) coupon(x + 45, y + 45, 66, 0.1, pop(t, cu("b3", "claims") + i * 0.05)); if (fk) slip("€", x + 60, y, 1120, 600, loopK(t, S, 0.5, i * 0.13), C.yellow, C.ink, 30); check(x + 55, y - 40, 0.6, C.green, seg(t, okk + i * 0.05, okk + 0.2 + i * 0.05)); }
      panel(1190, 610, 360, 330, "ONE WALLET", t, pop(t, S.t0 + 0.1), C.red); big("€" + money(fk ? Math.min(4800, Math.floor((t - cu("b3", "winnings")) * 900)) : 0), 1190, 660, 90, C.yellow, 1, 320); EX(1190, 740);
      if (on(t, "b4", "trick")) block("“NOTHING WRONG HERE”", 760, 862, 54, C.green, P(t, "b4", "trick"));
    } });
  OP({ at: "b5", sec: 2, clue: 1, head: ["DON'T LOOK AT ACCOUNTS.", "LOOK AT LINKS."], sfx: () => [["same", 0]].map(() => [wt("b5", "device"), "snap"]).concat([[wt("b5", "card"), "snap"], [wt("b5", "bets"), "snap"], [wt("b5", "minutes"), "alert"]]),
    draw: (t, S) => {
      const hubs = [["SAME DEVICE", 755, 430, "device", C.lilac], ["SAME CARD", 470, 740, "card", C.blue], ["SAME BETS", 1040, 740, "bets", C.amber]], N = [[200, 430], [190, 620], [240, 830], [480, 520], [755, 620], [1030, 520], [1300, 480], [1320, 660], [1280, 840], [755, 840]];
      hubs.forEach(([s, x, y, w, c], h) => N.forEach(([nx, ny], i) => { if ((i + h) % 2 === 0 || i === 4) { const k = seg(t, cu("b5", w) + i * 0.04, cu("b5", w) + 0.4 + i * 0.04); if (k > 0) { ctx.save(); ctx.globalAlpha = 0.75; ctx.strokeStyle = C.red; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lerp(x, nx, k), lerp(y, ny, k)); ctx.stroke(); ctx.restore(); } } }));
      N.forEach(([x, y], i) => idc(x, y, 130, (rnd(i) - 0.5) * 0.1, pop(t, S.t0 + 0.02 + i * 0.04), "", C.card, i + 1));
      hubs.forEach(([s, x, y, w, c]) => { const k = P(t, "b5", w); if (k) block(s, x, y, 44, c, k, 0, C.ink); });
      if (on(t, "b5", "minutes")) block("MINUTES APART", 755, 540, 46, C.red, P(t, "b5", "minutes"));
    } });
  OP({ at: "b6", sec: 2, head: ["CAREFUL:", "A FAMILY LOOKS LINKED TOO."], sfx: () => [[wt("b6", "Wi-Fi"), "pop"], [wt("b7", "several"), "snap"], [wt("b7", "block"), "chime"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.02), vk = t0("b7");
      jit(t, 61, 1.4, () => { ctx.save(); ctx.globalAlpha *= clamp(a); poly([[110, 520], [390, 330], [670, 520], [670, 860], [110, 860]]); pfill(C.card, 1); poly([[80, 530], [390, 316], [700, 530], [670, 545], [390, 356], [110, 545]]); pfill(C.red, 0.6); ctx.restore(); });
      [0, 1, 2, 3].forEach((i) => phone(205 + i * 123, 740, 88, 160, 0.03 * Math.sin(t * 3 + i), pop(t, S.t0 + 0.1 + i * 0.07), (w, h) => { ctx.fillStyle = [C.lilac, C.amber, C.blue, C.rose][i]; ctx.fillRect(-w / 2, -h / 2, w, h); }));
      const wk = P(t, "b6", "Wi-Fi", 0.3) || 0.001; for (let j = 0; j < 3; j++) { ctx.save(); ctx.globalAlpha *= clamp(wk) * ((Math.floor(t * 4) % 4) > j ? 1 : 0.35); ctx.lineWidth = 13; ctx.strokeStyle = C.ink; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(390, 590, 28 + j * 32, Math.PI * 1.25, Math.PI * 1.75); ctx.stroke(); ctx.restore(); } ctx.beginPath(); ctx.arc(390, 590, 10, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
      panel(1060, 600, 640, 520, "WEIGH THE SIGNALS", t, a);
      [["Same Wi-Fi", 0, 1], ["Same card", 1, 0], ["Same bets", 2, 0], ["Minutes apart", 3, 0]].forEach(([s, i, yes]) => { const y = 430 + i * 82, k = i ? pop(t, vk + i * 0.35) : a; if (k <= 0) return; lab(s, 790, y + 12, 38, C.ink, k, "left"); if (yes) block("YES", 1290, y, 36, C.amber, k, 0, C.ink); else block("NO", 1290, y, 36, C.green, k, 0); });
      if (on(t, "b7", "block")) block("LET THEM PLAY ✓", 1060, 800, 58, C.green, P(t, "b7", "block")); EX(150, 330);
    } });

  // ================= 3 STOLEN CARDS =================
  opener(2, "c1", ["NUMBER 3:", "STOLEN CARDS."], (t, S) => { for (let i = 0; i < 5; i++) payCard(-90 + i * 48, -130 + i * 68, 330, -0.22 + i * 0.1 + 0.02 * Math.sin(t * 4 + i), t, pop(t, S.t0 + 0.1 + i * 0.1), [C.blue, C.teal, C.ink2, C.lilac, C.red][i], "STOLEN"); });
  OP({ at: "c2", sec: 3, head: ["A LIST OF NUMBERS.", "WHICH ONES WORK?"], sfx: () => [[wt("c2", "work"), "alert"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.02), qk = P(t, "c2", "which");
      panel(440, 600, 620, 540, "CARD LIST", t, a); for (let i = 0; i < 6; i++) { const y = 420 + i * 72, k = pop(t, S.t0 + 0.1 + i * 0.1); payCard(200, y, 74, 0, t, k, [C.blue, C.teal, C.ink2, C.lilac, C.red, C.amber][i]); txt("•••• •••• •••• " + (1204 + i * 1371 % 8000), 262, y + 12, F.ui(700, 34), C.ink, "left", k); if (qk) big("?", 700, y + 20, 56, C.red, pop(t, cu("c2", "which") + i * 0.08)); }
      for (let i = 0; i < 4; i++) payCard(1090 + (i % 2) * 40 - 20, 430 + i * 125 + 8 * Math.sin(t * 3 + i), 260, (i % 2 ? 1 : -1) * 0.1, t, pop(t, S.t0 + 0.15 + i * 0.1), [C.teal, C.blue, C.lilac, C.ink2][i]); if (qk) big("?", 1310, 690, 330, C.yellow, qk); EX(180, 850);
    } });
  OP({ at: "c3", sec: 3, head: ["CARD TESTING:", "TINY PAYMENTS, ONE BY ONE."], sfx: () => [[wt("c3", "small"), "pop"], [wt("c3", "testing"), "stamp"]],
    draw: (t, S) => {
      ctx.fillStyle = C.ink2; rr(100, 640, 1310, 40, 20); pfill(C.ink2, 1); for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.arc(115 + ((i * 52 + t * 170) % 1290), 660, 9, 0, 7); ctx.fillStyle = C.ink3; ctx.fill(); }
      box(755, 480, 300, 230, "€1 TEST", "", t, 1, 0, C.note); const f = Math.floor((t - S.t0) * 1.6);
      for (let i = -1; i < 7; i++) { const x = 100 + ((i * 230 + (t - S.t0) * 368 * 0.46) % 1610) - 100; const id = Math.floor(i - Math.floor((i * 230 + (t - S.t0) * 169) / 1610) * 7), done = x > 755; payCard(x, 580, 170, 0, t, clamp((1400 - x) / 90), [C.blue, C.teal, C.lilac, C.ink2, C.red, C.amber, C.blue][((id % 7) + 7) % 7], "", done ? (((id % 7) + 7) % 7 === 3 ? 1 : -1) : 0); }
      const n = Math.min(27, 3 + Math.floor((t - S.t0) * 3)); jit(t, 71, 1.5, () => { pcard(400, 795, 460, 130, -0.015, C.card, 16, 1); lab("DECLINED", 300, 808, 34, C.ink); big(String(n), 540, 825, 88, C.red); pcard(1100, 795, 460, 130, 0.015, C.card, 16, 1); lab("WORKS", 990, 808, 34, C.ink); big(String(Math.floor(n / 9)), 1240, 825, 88, C.green); });
      if (on(t, "c3", "testing")) block("CARD TESTING", 755, 340, 58, C.red, P(t, "c3", "testing")); EX(755, 795); SRC("Stripe · PayPal, card testing guides");
    } });
  OP({ at: "c4", sec: 3, head: ["A WORKING CARD", "BECOMES CASH."], sfx: () => [[wt("c4", "fund"), "pop"], [wt("c4", "withdraw"), "chime"]],
    draw: (t, S) => {
      const fk = P(t, "c4", "fund"), wk = P(t, "c4", "withdraw");
      payCard(290, 590, 340, -0.05, t, pop(t, S.t0 + 0.02), C.blue, "WORKS", 1); lab("stolen card", 290, 740, 32);
      arrow(480, 590, 600, 590, t, 1, true, fk ? C.red : C.ink3); panel(770, 590, 320, 300, "ACCOUNT", t, pop(t, S.t0 + 0.12)); big("€" + (fk ? Math.min(900, Math.floor((t - cu("c4", "fund")) * 700)) : 0), 770, 650, 96, C.yellow); arrow(945, 590, 1065, 590, t, 1, !!wk, wk ? C.red : C.ink3);
      if (wk) { panel(1240, 590, 320, 300, "CLEAN PLACE", t, wk, C.green); for (let i = 0; i < 3; i++) coin(1160 + i * 80, 620 + 6 * Math.sin(t * 5 + i), 44, wk); } else panel(1240, 590, 320, 300, "?", t, pop(t, S.t0 + 0.2), C.ink3);
      EX(770, 780);
    } });
  OP({ at: "c5", sec: 3, clue: 1, head: ["SPEED GIVES", "IT AWAY."], sfx: () => [[wt("c5", "declines"), "alert"], [wt("c6", "nine"), "grains", 1], [wt("c6", "minutes"), "stamp"]],
    draw: (t, S) => {
      const nk = t0("c6"); clock(300, 590, 180, t, 1, C.ink, 5); if (on(t, "c6", "four")) block("4 MINUTES", 300, 830, 58, C.red, P(t, "c6", "four")); else lab("the clock is running", 300, 830, 32, C.ink2);
      const many = [["lots of cards", "Lots"], ["small amounts", "small"], ["many declines", "declines"], ["one place", "one"]];
      if (t < nk - 0.2) many.forEach(([s, w], i) => { const k = P(t, "c5", w) || (i === 0 ? pop(t, S.t0 + 0.05) : 0); if (k) { jit(t, 81 + i, 1.4, () => pcard(960, 410 + i * 125, 760, 108, 0, i % 2 ? C.card : C.note, 14, k)); stepBadge(i + 1, 630, 410 + i * 125, true, k, 28); lab(s.toUpperCase(), 690, 424 + i * 125, 42, C.ink, k, "left"); cross(1280, 410 + i * 125, 26, k); } });
      else for (let i = 0; i < 9; i++) payCard(690 + (i % 3) * 260, 420 + Math.floor(i / 3) * 165, 215, (rnd(i) - 0.5) * 0.1, t, pop(t, nk + i * 0.14), [C.blue, C.teal, C.lilac, C.ink2, C.red, C.amber, C.green, C.blue, C.teal][i], "", i === 8 ? 1 : -1);
      EX(1330, 875);
    } });

  // ================= 4 CHARGEBACKS =================
  opener(3, "d1", ["NUMBER 4:", "THE CARD ISN'T STOLEN."], (t, S) => { payCard(0, -40, 430, -0.05 + 0.02 * Math.sin(t * 3), t, pop(t, S.t0 + 0.1), C.teal, "REAL"); block("REAL CUSTOMER", 0, 190, 58, C.green, P(t, "d1", "isn't")); });
  OP({ at: "d2", sec: 4, head: ["DEPOSIT. PLAY. LOSE.", "“THAT WASN'T ME.”"], sfx: () => [[wt("d2", "deposits"), "pop"], [wt("d2", "loses"), "drain"], [wt("d2", "wasn't"), "alert"]],
    draw: (t, S) => {
      const st = [["DEPOSIT", "deposits", C.green, "€100"], ["PLAY", "plays", C.blue, "7 ★ ♥"], ["LOSE", "loses", C.red, "€0"]];
      st.forEach(([s, w, c, v], i) => { const k = P(t, "d2", w) || (i ? 0 : pop(t, S.t0 + 0.02)), y = 410 + i * 175; if (k) { panel(400, y, 560, 150, s, t, k, c); big(v, 400, y + 56, 72, C.yellow, k); } });
      const mk = P(t, "d2", "call"); phone(1050, 590, 340, 580, 0.02, pop(t, S.t0 + 0.1), (w, h) => { ctx.fillStyle = C.lilac; ctx.fillRect(-w / 2, -h / 2, w, 120); txt("YOUR BANK", 0, -h / 2 + 95, F.title(44), C.ink, "center"); if (mk) { txt("Dispute €100", 0, -70, F.ui(700, 38), C.ink, "center"); if (on(t, "d2", "wasn't")) { rr(-135, -20, 270, 150, 20); pfill(C.red, 0.5); txt("“That", 0, 40, F.title(46), "#FFFFFF", "center"); txt("wasn't me.”", 0, 95, F.title(46), "#FFFFFF", "center"); } else txt("calling" + "...".slice(0, 1 + Math.floor(t * 3) % 3), 0, 40, F.ui(700, 36), C.ink2, "center"); } else txt("Balance", 0, 0, F.ui(700, 40), C.ink2, "center"); }); EX(1290, 850);
    } });
  OP({ at: "d3", sec: 4, head: ["THE BANK PULLS", "THE MONEY BACK."], sfx: () => [[wt("d3", "reverse"), "whoosh"], [wt("d3", "lose"), "drain"], [wt("d3", "fee"), "stamp"]],
    draw: (t, S) => {
      const rk = on(t, "d3", "reverse"), lk = on(t, "d3", "lose"), fk = P(t, "d3", "fee");
      panel(320, 590, 420, 340, "THE BANK", t, pop(t, S.t0 + 0.02), C.lilac); panel(1190, 590, 420, 340, "THE CASINO", t, pop(t, S.t0 + 0.08), lk ? C.red : C.ink, lk ? "#FBE0D8" : C.card);
      big(rk ? "+€100" : "€0", 320, 640, 100, "#7FD3A2"); big(lk ? "−€100" : "€100", 1190, 640, 100, lk ? "#F0795F" : C.yellow);
      arrow(960, 590, 560, 590, t, 1, false, rk ? C.red : C.ink3, 10); if (rk) for (let i = 0; i < 3; i++) slip("€", 960, 560, 560, 560, loopK(t, S, 0.7, i / 3), C.yellow, C.ink, 40); else lab("reversal", 760, 560, 32, C.ink2);
      if (fk) seal(1010, 790, 105, "+ FEE", "ON TOP", t, fk, 66); EX(320, 800);
    } });
  OP({ at: "d4", sec: 4, head: ["IT'S CALLED", "“FRIENDLY” FRAUD."], sfx: () => [[wt("d4", "friendly"), "pop"], [wt("d4", "first-party"), "pop"]],
    draw: (t, S) => {
      jit(t, 91, 1.8, () => { pcard(755, 470, 900, 230, -0.02, C.note, 18, pop(t, S.t0 + 0.02)); big("“FRIENDLY” FRAUD", 755, 515, 120, C.yellow, pop(t, S.t0 + 0.02), 840); });
      const v = P(t, "d4", "Visa"); if (v) jit(t, 92, 1.8, () => { pcard(755, 740, 900, 190, 0.015, C.card, 18, v); lab("Visa's term", 755, 700, 30, C.ink2, v); big("FIRST-PARTY MISUSE", 755, 790, 88, "#FFFFFF", v, 820); }); else [0, 1, 2].forEach((i) => ic(3, 500 + i * 255, 740, 1.7, t + i, pop(t, S.t0 + 0.2 + i * 0.1)));
      spark(1290, 370, 34, t, C.red); SRC("Visa, friendly fraud explained", v);
    } });
  OP({ at: "d5", sec: 4, clue: 1, head: ["DON'T ARGUE.", "SHOW THE EVIDENCE."], sfx: () => [[wt("d6", "device"), "snap"], [wt("d6", "address"), "snap"], [wt("d6", "login"), "snap"], [wt("d6", "argue"), "stamp"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.02); ctx.save(); ctx.translate(...boil(t, 95, 1.3)); rr(150, 330, 330, 90, 20); pfill("#D9B877", 0.8); rr(150, 380, 700, 490, 20); pfill("#E9CF9B", 1.2); ctx.restore(); title("EVIDENCE", 500, 465, 74, "#FFFFFF");
      [["Same device", "device"], ["Same address", "address"], ["Same login", "login"], ["Last 20 sessions", "sessions"]].forEach(([s, w], i) => { const k = P(t, "d6", w); if (k) { jit(t, 96 + i, 1.2, () => pcard(500, 540 + i * 84, 610, 72, (rnd(i) - 0.5) * 0.02, "#FFFFFF", 10, k)); lab(s, 230, 553 + i * 84, 38, C.ink, k, "left"); check(760, 540 + i * 84, 0.65, C.green, k); } else if (t < t0("d6")) lab("?", 500, 555 + i * 84, 46, C.ink2, a); });
      panel(1130, 600, 460, 420, "THE CLAIM", t, a, C.red); if (on(t, "d6", "argue")) { lab("“That wasn't me.”", 1130, 560, 42, C.ink); block("REALLY?", 1130, 690, 84, C.red, P(t, "d6", "argue"), -0.06); } else { lab("“That wasn't me.”", 1130, 560, 42, C.ink); lab("true, or not?", 1130, 680, 38, C.ink2); lens(1130 + 90 * Math.sin(t * 2), 640, 60, 0.7); } EX(210, 895);
    } });

  // ================= 5 ATO =================
  opener(4, "e1", ["NUMBER 5:", "STEAL THE ACCOUNT."], (t, S) => { keyG(-20, -60, 2.0, C.yellow, -0.2 + 0.08 * Math.sin(t * 3), pop(t, S.t0 + 0.1)); lock(120, 150, 2.4, C.red, pop(t, S.t0 + 0.2), seg(t, cu("e1", "steal"), cu("e1", "steal") + 0.3)); });
  OP({ at: "e2", sec: 5, head: ["ONE LEAKED PASSWORD,", "MANY DOORS."], sfx: () => [[wt("e2", "leaked"), "drawer"], [wt("e2", "bots"), "grains", 1.2], [wt("e3", "stuffing"), "stamp"]],
    draw: (t, S) => {
      const bk = on(t, "e2", "bots"); panel(300, 590, 400, 480, "LEAKED LOGINS", t, pop(t, S.t0 + 0.02), C.red); for (let i = 0; i < 6; i++) { const y = 420 + i * 66 - ((t * 40) % 66) * (bk ? 1 : 0); if (y > 385 && y < 800) lab("user" + (214 + i * 37 + (bk ? Math.floor(t * 40 / 66) * 37 : 0)) + "  •••••••", 300, y + 12, 30, C.ink); }
      box(680, 590, 210, 150, "BOTS", "", t, Math.max(P(t, "e2", "bots"), 0.0), 1);
      for (let i = 0; i < 9; i++) { const x = 940 + (i % 3) * 170, y = 420 + Math.floor(i / 3) * 170, tr = bk ? Math.floor((t - cu("e2", "bots")) * 4) : -1, open = [2, 6].includes(i) && tr > i + 2, cur = tr % 9 === i; jit(t, 110 + i, cur ? 4 : 1, () => { ctx.save(); const k = pop(t, S.t0 + 0.05 + i * 0.05); ctx.globalAlpha *= clamp(k); rr(x - 62, y - 74, 124, 148, 10); pfill(open ? "#4A1A10" : [C.teal, C.blue, C.lilac][i % 3], 0.8); if (!open) { ctx.beginPath(); ctx.arc(x + 38, y + 6, 8, 0, 7); ctx.fillStyle = C.yellow; ctx.fill(); } ctx.restore(); if (open) txt("IN", x, y + 16, F.title(54), C.yellow, "center"); if (cur && !open) cross(x, y, 26, 1); }); if (cur) keyG(x - 80, y + 40, 0.55, C.yellow, 0.2); }
      arrow(505, 590, 570, 590, t, 1); if (on(t, "e3", "credential")) block("CREDENTIAL STUFFING", 680, 885, 62, C.red, P(t, "e3", "credential")); EX(300, 845);
    } });
  OP({ at: "e4", sec: 5, head: ["ONE ATTACK, 2022:", "60,000 ACCOUNTS."], sfx: () => [[wt("e4", "60,000"), "hit"], [wt("e5", "600,000"), "hit"], [wt("e5", "1,600"), "pop"]],
    draw: (t, S) => {
      const ck = cu("e4", "60,000"), mk = P(t, "e5", "600,000"), nk = P(t, "e5", "1,600");
      for (let i = 0; i < 96; i++) { const x = 130 + (i % 16) * 84, y = 330 + Math.floor(i / 16) * 62, h = seg(t, ck, ck + 1) * 96 > i, st = nk && i % 37 === 5; ctx.save(); ctx.globalAlpha *= pop(t, S.t0 + (i % 16) * 0.02); rr(x - 34, y - 22, 68, 44, 7); pfill(st ? C.yellow : h ? C.red : C.card, 0.4); ctx.restore(); }
      jit(t, 121, 2, () => { pcard(mk ? 430 : 755, 760, mk ? 600 : 800, 190, -0.012, C.ink, 18, 1); big(t < ck ? "?" : money(Math.max(1, roll(t, ck, 1, 60000))), mk ? 430 : 755, 800, 130, C.yellow, 1, 560); lab("accounts opened up", mk ? 430 : 755, 838, 28, "#FFFFFF"); });
      if (mk) jit(t, 122, 2, () => { pcard(1080, 760, 600, 190, 0.012, C.red, 18, mk); big("$600,000", 1080, 800, 116, "#FFFFFF", mk, 540); lab(nk ? "taken from about 1,600 of them" : "taken", 1080, 838, 28, "#FFFFFF", mk); });
      SRC("US Attorney, SDNY · Help Net Security · Security Affairs");
    } });
  OP({ at: "e6", sec: 5, clue: 1, head: ["A SUDDEN", "CHANGE OF HABITS."], sfx: () => [[wt("e6", "device"), "pop"], [wt("e6", "payment"), "pop"], [wt("e6", "withdrawal"), "alert"]],
    draw: (t, S) => {
      panel(755, 390, 1200, 130, "", t, pop(t, S.t0 + 0.02)); lab("usual:", 210, 402, 32, C.ink2, 1, "left"); ["same phone", "same card", "small bets"].forEach((s, i) => { strip(s, 480 + i * 270, 390, 36, C.ink, "#DDEBDD", 0, 1, F.ui(700, 36)); check(600 + i * 270, 365, 0.4, C.green, 1); });
      [["NEW DEVICE", "device"], ["NEW PAYMENT METHOD", "payment"], ["WITHDRAW NOW", "withdrawal"]].forEach(([s, w], i) => { const x = 300 + i * 455, k = P(t, "e6", w); if (!k) { panel(x, 660, 380, 320, "?", t, 0.999, C.ink3); big("?", x, 730, 130, C.creamDk); return; } panel(x, 660, 380, 320, s, t, k, C.red, "#FBE0D8"); if (i === 0) phone(x, 690, 120, 210, 0.05 * Math.sin(t * 4), k, (w2, h) => txt("NEW", 0, 20, F.title(44), C.red, "center")); if (i === 1) payCard(x, 690, 250, -0.05, t, k, C.ink2, "NEW"); if (i === 2) { big("€0", x, 740, 130, "#F0795F", k); lab("everything, right away", x, 785, 26, C.ink, k); } if (i < 2) arrow(x + 200, 660, x + 255, 660, t, k); }); EX(1290, 860);
    } });
  OP({ at: "e7", sec: 5, mood: 8, head: ["IF YOU'RE A PLAYER:", "TWO QUICK FIXES."], sfx: () => [[wt("e7", "password"), "lock"], [wt("e7", "two-step"), "lock"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.02), k = P(t, "e7", "turn"); panel(430, 590, 580, 440, "1. ONE SITE, ONE PASSWORD", t, a, C.green); keyG(400, 570, 1.7, C.yellow, 0.06 * Math.sin(t * 3), a); lab("used nowhere else", 430, 740, 38, C.ink, a);
      panel(1080, 590, 580, 440, "2. TWO-STEP LOGIN", t, k || 0.999, k ? C.green : C.ink3); if (k) { phone(980, 610, 170, 300, -0.04, k, (w, h) => { txt("CODE", 0, -40, F.title(40), C.ink, "center"); txt("4 7 1", 0, 30, F.title(56), C.red, "center"); }); lock(1200, 600, 2.4, C.green, k); check(1240, 500, 1.2, C.green, k); } else lock(1080, 610, 2.2, C.ink3, 1);
    } });

  // ================= 6 COLLUSION =================
  const SEAT = [[755, 385], [1120, 470], [1120, 730], [755, 815], [390, 730], [390, 470]];
  const table = (t, a = 1) => { ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, 755, 600); ctx.beginPath(); ctx.ellipse(755, 600, 420, 235, 0, 0, 7); pfill("#6B3F26", 1.4); ctx.beginPath(); ctx.ellipse(755, 600, 385, 202, 0, 0, 7); pfill("#2F7D55", 0.2, 0.12); ctx.restore(); };
  const seat = (i, t, a, hot = 0, lbl = null) => { const [x, y] = SEAT[i]; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, x, y); ctx.translate(...boil(t, 130 + i, hot ? 3 : 1)); rr(x - 78, y - 32, 156, 64, 32); pfill(hot ? C.red : C.card, 0.9); txt(lbl || "SEAT " + (i + 1), x, y + 12, F.title(34), hot ? "#FFFFFF" : C.ink, "center"); ctx.restore(); };
  const cards = (x, y, s, t, a = 1, up = false) => [-1, 1].forEach((q) => { ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x + q * 17 * s, y); ctx.rotate(q * 0.12); rr(-20 * s, -29 * s, 40 * s, 58 * s, 5); pfill(up ? "#FFFFFF" : C.blue, 0.5); if (up) txt(q > 0 ? "A" : "K", 0, 12 * s, F.title(32 * s), C.red, "center"); ctx.restore(); });
  opener(5, "f1", ["NUMBER 6:", "THE POKER TABLE."], (t, S) => { ctx.save(); ctx.scale(0.72, 0.72); ctx.translate(-755, -600); table(t, pop(t, S.t0 + 0.08)); for (let i = 0; i < 6; i++) seat(i, t, pop(t, S.t0 + 0.15 + i * 0.05)); cards(755, 600, 1.8, t, pop(t, S.t0 + 0.3), true); ctx.restore(); });
  OP({ at: "f2", sec: 6, head: ["NOT THE HOUSE.", "EACH OTHER."], sfx: () => [[wt("f2", "other"), "snap"]],
    draw: (t, S) => {
      table(t); for (let i = 0; i < 6; i++) { const [x, y] = SEAT[i], q = Math.floor(t * 3) % 6 === i; seat(i, t, 1, 0); cards(lerp(x, 755, 0.33), lerp(y, 600, 0.38), 0.9, t, 1); if (on(t, "f2", "You're") && q) spark(x + 90, y - 34, 22, t, C.red); }
      coin(700, 600, 34); coin(755, 590, 34); coin(810, 602, 34); lab("the pot", 755, 665, 28, "#FFFFFF"); const k = P(t, "f2", "house"); if (k) { box(1310, 340, 190, 90, "HOUSE", "", t, k); cross(1310, 340, 44, seg(t, cu("f2", "house") + 0.2, cu("f2", "house") + 0.45)); }
    } });
  OP({ at: "f3", sec: 6, head: ["THREE PLAYERS,", "ONE SECRET TEAM."], sfx: () => [[wt("f3", "three"), "snap"], [wt("f3", "team"), "alert"], [wt("f3", "squeeze"), "stamp"]],
    draw: (t, S) => {
      table(t); const T3 = [0, 2, 4], k = seg(t, cu("f3", "three"), cu("f3", "team") + 0.2) * 3, sh = on(t, "f3", "share"), sq = P(t, "f3", "squeeze"); for (let i = 0; i < 6; i++) { const h = T3.includes(i) && k > 0.3; seat(i, t, 1, h, h ? "TEAM" : null); const [x, y] = SEAT[i]; cards(lerp(x, 755, 0.33), lerp(y, 600, 0.38), 0.9, t, 1, sh && h); }
      T3.forEach((p, i) => { const A = SEAT[p], B = SEAT[T3[(i + 1) % 3]]; string(lerp(A[0], 755, 0.16), lerp(A[1], 600, 0.2), lerp(B[0], 755, 0.16), lerp(B[1], 600, 0.2), k - i, C.red, 6); });
      if (sh) for (let i = 0; i < 3; i++) { const A = SEAT[T3[i]], B = SEAT[T3[(i + 1) % 3]]; slip("A K", A[0], A[1], B[0], B[1], loopK(t, S, 0.6, i / 3), "#FFFFFF", C.red, 28); }
      if (sq) [1, 3, 5].forEach((i) => block("SQUEEZED", SEAT[i][0], SEAT[i][1] + 52, 30, C.ink2, sq, 0));
    } });
  OP({ at: "f4", sec: 6, head: ["CHIP DUMPING:", "LOSING ON PURPOSE."], sfx: () => [[wt("f4", "loses"), "grains", 1.4], [wt("f5", "transfer"), "stamp"]],
    draw: (t, S) => {
      const lk = seg(t, cu("f4", "One"), t1("f5")), n = Math.floor(lk * 12); panel(330, 580, 420, 400, "PLAYER A", t, pop(t, S.t0 + 0.02)); panel(1180, 580, 420, 400, "PLAYER B", t, pop(t, S.t0 + 0.06), n > 6 ? C.red : C.ink);
      const st = (cx, c) => { for (let i = 0; i < c; i++) { ctx.beginPath(); ctx.ellipse(cx + (Math.floor(i / 6) - 0.5) * 120, 720 - (i % 6) * 32, 52, 19, 0, 0, 7); pfill(i % 2 ? C.red : C.amber, 0.5); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.stroke(); } }; st(330, 12 - n); st(1180, n);
      arrow(560, 590, 950, 590, t, 1, false, C.red, 9); for (let i = 0; i < 3; i++) { const k = loopK(t, S, 0.7, i / 3); ctx.save(); ctx.globalAlpha *= clamp(Math.sin(k * Math.PI) * 4); ctx.beginPath(); ctx.ellipse(lerp(570, 930, k), 540 - 30 * Math.sin(k * 3.1), 40, 15, 0, 0, 7); pfill(C.amber, 0.6); ctx.restore(); }
      if (on(t, "f5", "bad") && !on(t, "f5", "money")) block("BAD LUCK?", 755, 700, 64, C.ink2, P(t, "f5", "bad")); if (on(t, "f5", "money")) block("MONEY TRANSFER", 755, 850, 74, C.red, P(t, "f5", "money")); EX(330, 830); SRC("Sumsub · SEON, chip dumping", 1);
    } });
  OP({ at: "f6", sec: 6, clue: 1, head: ["CHECK THE HISTORY,", "NOT THE HAND."], sfx: () => [[wt("f6", "folds"), "pop"], [wt("f6", "night"), "alert"]],
    draw: (t, S) => {
      panel(755, 610, 1220, 520, "PLAYER A · RECENT GAMES", t, pop(t, S.t0 + 0.02)); ["NIGHT", "HAND", "MOVE", "LOST TO"].forEach((h, i) => lab(h, [220, 470, 800, 1130][i], 455, 26, C.ink2, 1, "left"));
      for (let i = 0; i < 5; i++) { const y = 520 + i * 74, k = pop(t, S.t0 + 0.2 + i * 0.35); if (k <= 0) continue; ctx.save(); ctx.globalAlpha *= clamp(k); rr(180, y - 36, 1150, 62, 8); pfill(i % 2 ? C.card2 : "#FFFFFF", 0.2, 0.05); ctx.restore(); lab(["Mon", "Tue", "Wed", "Thu", "Fri"][i], 220, y + 8, 34, C.ink, k, "left"); lab(["strong", "strong", "very strong", "strong", "very strong"][i], 470, y + 8, 34, C.green, k, "left"); lab("folds", 800, y + 8, 34, on(t, "f6", "folds") ? C.red : C.ink, k, "left"); if (on(t, "f6", "same")) block("PLAYER B", 1210, y - 4, 32, C.red, pop(t, cu("f6", "same") + i * 0.1), 0); else lab("Player B", 1130, y + 8, 34, C.ink, k, "left"); }
      EX(1290, 885);
    } });

  // ================= 7 BOTS =================
  opener(6, "g1", ["NUMBER 7:", "IT NEVER SLEEPS."], (t, S) => { ic(6, 0, -30, 3.8, t, pop(t, S.t0 + 0.1)); ["Z", "Z", "z"].forEach((z, i) => { const x = 170 + i * 45, y = -150 - i * 50 + 8 * Math.sin(t * 3 + i); big(z, x, y, 90 - i * 18, C.creamDk, pop(t, S.t0 + 0.3 + i * 0.1)); }); cross(215, -190, 80, seg(t, cu("g1", "never"), cu("g1", "never") + 0.25)); });
  OP({ at: "g2", sec: 7, head: ["24 HOURS A DAY,", "NO BREAKS."], sfx: () => [[wt("g2", "clock"), "tick"]],
    draw: (t, S) => { clock(340, 600, 230, t, pop(t, S.t0 + 0.02), C.ink, 9); lab("24/7", 340, 880, 46, C.red); for (let i = 0; i < 6; i++) { const x = 820 + (i % 3) * 220, y = 460 + Math.floor(i / 3) * 260; panel(x, y, 200, 220, "TABLE " + (i + 1), t, pop(t, S.t0 + 0.05 + i * 0.07)); ic(6, x, y + 10, 0.95, t + i, 1); lab(["bet", "call", "raise", "fold"][(Math.floor(t * 4) + i) % 4], x, y + 92, 28, C.red); } EX(1300, 850); } });
  OP({ at: "g3", sec: 7, head: ["OR A HUMAN", "WITH LIVE HELP."], sfx: () => [[wt("g3", "software"), "pop"], [wt("g3", "best"), "chime"], [wt("g3", "real-time"), "stamp"]],
    draw: (t, S) => {
      panel(520, 590, 800, 520, "POKER ROOM", t, pop(t, S.t0 + 0.02)); ctx.beginPath(); ctx.ellipse(520, 610, 330, 160, 0, 0, 7); pfill("#2F7D55", 0.4); cards(520, 620, 1.9, t, 1, true); lab("your turn: " + (9 - Math.floor((t - S.t0) * 2) % 9), 520, 815, 32, C.ink);
      const k = P(t, "g3", "software"); if (k) { panel(1150, 560, 440, 380, "HELPER APP", t, k, C.red, "#FBE0D8"); ["FOLD", "CALL", "RAISE"].forEach((s, i) => { const b = i === 2 && on(t, "g3", "best"); hbar(1010, 470 + i * 84, 330, [0.15, 0.4, b ? 0.95 : 0.6][i], s, b ? C.green : C.ink3); }); arrow(925, 640, 700, 640, t, k, true, C.red); }
      if (on(t, "g3", "real-time")) block("REAL-TIME ASSISTANCE", 1010, 840, 60, C.red, P(t, "g3", "real-time")); EX(200, 820);
    } });
  OP({ at: "g4", sec: 7, head: ["ONE SITE'S 2023:", "161 ACCOUNTS CAUGHT."], sfx: () => [[wt("g4", "161"), "hit"], [wt("g5", "360,000"), "hit"], [wt("g5", "four"), "pop"]],
    draw: (t, S) => {
      const ak = cu("g4", "161"), mk = P(t, "g5", "refunded"), pk = P(t, "g5", "four");
      jit(t, 151, 2, () => { pcard(360, 590, 480, 440, -0.015, C.ink, 18, 1); big(t < ak - 0.4 ? "?" : String(Math.max(1, roll(t, ak - 0.4, 0.8, 161))), 360, 640, 210, C.yellow); lab("accounts", 360, 710, 36, "#FFFFFF"); });
      for (let i = 0; i < 15; i++) if (!mk) ic(6, 780 + (i % 5) * 135, 440 + Math.floor(i / 5) * 160, 1.05, t + i, pop(t, S.t0 + 0.05 + i * 0.05)); if (!mk && t > ak) for (let i = 0; i < 15; i++) cross(780 + (i % 5) * 135, 440 + Math.floor(i / 5) * 160, 34, seg(t, ak + i * 0.05, ak + 0.2 + i * 0.05));
      if (mk) { jit(t, 152, 2, () => { pcard(1020, 510, 760, 270, 0.012, C.green, 18, mk); big("$" + money(Math.max(1, roll(t, cu("g5", "refunded"), 1.2, 362893))), 1020, 560, 150, "#FFFFFF", mk, 690); lab("refunded, says the site", 1020, 610, 32, "#FFFFFF", mk); }); if (pk) jit(t, 153, 2, () => { pcard(1020, 760, 760, 170, -0.01, C.card, 18, pk); big("4,068 PLAYERS", 1020, 795, 100, C.yellow, pk, 680); }); }
      SRC("888poker figures via PokerNews · Pokerfuse (Jan 2024)");
    } });
  OP({ at: "g6", sec: 7, clue: 1, head: ["TOO PERFECT", "TO BE HUMAN."], sfx: () => [[wt("g6", "hesitate"), "pop"], [wt("g6", "consistent"), "alert"]],
    draw: (t, S) => {
      const B = (y, name, col, fn, a) => { panel(755, y, 1240, 240, name, t, a, col); ctx.fillStyle = C.creamDk; ctx.fillRect(190, y + 95, 1130, 4); const n = Math.floor(seg(t, S.t0 + 0.2, S.t0 + 4.5) * 28); for (let i = 0; i < n; i++) { const h = fn(i); rr(205 + i * 40, y + 95 - h, 26, h, 4); pfill(col === C.ink ? C.amber : C.red, 0.2, 0.05); } };
      B(440, "HUMAN · SECONDS PER MOVE", C.ink, (i) => 25 + 95 * rnd(i * 3.3), 1); B(720, "BOT · SECONDS PER MOVE", C.red, () => 58, 1); if (on(t, "g6", "mistakes")) block("messy", 1230, 400, 44, C.green, P(t, "g6", "mistakes")); if (on(t, "g6", "consistent")) block("TOO CONSISTENT", 1130, 690, 54, C.red, P(t, "g6", "consistent")); EX(230, 865);
    } });

  // ================= 8 MATCH-FIXING =================
  const pitch = (cx, cy, w, h, t, a = 1) => { ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); rr(cx - w / 2, cy - h / 2, w, h, 12); pfill("#4E9A62", 1.2, 0.12); ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 6; ctx.strokeRect(cx - w / 2 + 22, cy - h / 2 + 22, w - 44, h - 44); ctx.beginPath(); ctx.moveTo(cx, cy - h / 2 + 22); ctx.lineTo(cx, cy + h / 2 - 22); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, h * 0.17, 0, 7); ctx.stroke(); [-1, 1].forEach((q) => ctx.strokeRect(q < 0 ? cx - w / 2 + 22 : cx + w / 2 - 22 - w * 0.13, cy - h * 0.22, w * 0.13, h * 0.44)); ctx.restore(); };
  opener(7, "h1", ["NUMBER 8:", "IT'S ON THE PITCH."], (t, S) => { pitch(0, 0, 600, 390, t, pop(t, S.t0 + 0.1)); ic(7, 200 * Math.sin(t * 1.6), 90 * Math.sin(t * 2.3), 0.9, t, 1); });
  OP({ at: "h2", sec: 8, head: ["THEY KNOW", "BEFORE IT HAPPENS."], sfx: () => [[wt("h2", "result"), "pop"], [wt("h2", "before"), "alert"], [wt("h2", "bet"), "stamp"]],
    draw: (t, S) => {
      pitch(420, 600, 600, 400, t); ic(7, 420 + 190 * Math.sin(t * 1.5), 600 + 90 * Math.sin(t * 2.1), 0.9, t); block("NOT STARTED YET", 420, 350, 44, C.ink2, 1); const r = P(t, "h2", "result"), b = P(t, "h2", "bet");
      jit(t, 161, 1.5, () => { pcard(1060, 460, 560, 230, 0.015, C.note, 16, 1); lab("TOMORROW'S RESULT", 1060, 400, 28, C.ink2); big(r ? "0 – 2" : "? – ?", 1060, 535, 112, r ? C.red : C.yellow); });
      if (b) { panel(1060, 740, 560, 240, "BET SLIP", t, b, C.red); big("BIG BET: 0 – 2", 1060, 800, 78, C.yellow, b, 500); } else if (on(t, "h2", "part")) { panel(1060, 740, 560, 240, "OR ONE SMALL PART", t, P(t, "h2", "part")); lab("first goal · first set · a card", 1060, 780, 32); } EX(200, 850);
    } });
  OP({ at: "h3", sec: 8, head: ["300 SUSPICIOUS", "BETTING ALERTS."], sfx: () => [[wt("h3", "300"), "hit"], [wt("h3", "29%"), "rise", 0.8]],
    draw: (t, S) => {
      const k = cu("h3", "300") - 0.3, u = P(t, "h3", "Up"); for (let i = 0; i < 60; i++) { const x = 150 + (i % 15) * 88, y = 350 + Math.floor(i / 15) * 82, a = pop(t, S.t0 + 0.05 + i * 0.045); if (a > 0) { ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = C.ink2; ctx.fillRect(x - 24, y - 32, 5, 64); poly([[x - 19, y - 32], [x + 26 + 4 * Math.sin(t * 5 + i), y - 17], [x - 19, y - 2]]); pfill(t > k + i * 0.01 ? C.red : C.amber, 0.4); ctx.restore(); } }
      jit(t, 171, 2, () => { pcard(u ? 470 : 755, 770, u ? 680 : 800, 200, -0.01, C.ink, 18, 1); big(t < k ? "?" : String(Math.max(1, roll(t, k, 0.9, 300))), u ? 300 : 580, 822, 150, C.yellow); lab("alerts in 2025", u ? 610 : 910, 770, 36, "#FFFFFF"); lab("across 16 sports", u ? 610 : 910, 815, 28, "#FFFFFF"); });
      if (u) jit(t, 172, 2, () => { pcard(1130, 770, 480, 200, 0.015, C.red, 18, u); big("+29%", 1130, 825, 150, "#FFFFFF", u); }); SRC("IBIA, 2025 Sports Betting Integrity Report");
    } });
  OP({ at: "h4", sec: 8, head: ["AN ALERT", "ISN'T PROOF."], sfx: () => [[wt("h4", "proof"), "stamp"], [wt("h4", "54"), "hit"]],
    draw: (t, S) => {
      panel(390, 590, 540, 420, "AN ALERT", t, pop(t, S.t0 + 0.02), C.amber); big("!", 390, 700, 260, C.yellow); if (on(t, "h4", "proof")) block("≠ PROOF", 390, 770, 64, C.red, P(t, "h4", "proof"));
      const k = P(t, "h4", "But"), n = cu("h4", "54"); if (k) { panel(1060, 590, 640, 420, "PROVEN CORRUPTED, 2025", t, k, C.red); big(t > n - 0.3 ? String(Math.max(1, roll(t, n - 0.3, 0.7, 54))) : "?", 1060, 700, 230, C.yellow, k); lab("matches, with help from IBIA data", 1060, 765, 30, C.ink, k); } else { lens(1060 + 60 * Math.sin(t * 2), 590, 130, 0.7); } SRC("IBIA, 2025 Sports Betting Integrity Report");
    } });
  OP({ at: "h5", sec: 8, clue: 1, head: ["MONEY THAT KNOWS", "TOO MUCH."], sfx: () => [[wt("h5", "Big"), "rise", 0.8], [wt("h5", "never"), "alert"]],
    draw: (t, S) => {
      panel(560, 600, 840, 500, "BETS ON ONE SMALL MATCH", t, pop(t, S.t0 + 0.02)); const bk = cu("h5", "Big"), pr = seg(t, S.t0 + 0.1, bk + 1.4); ctx.save(); ctx.lineWidth = 9; ctx.lineJoin = "round"; ctx.lineCap = "round"; const f = Math.floor(t * 12); let p = null; for (let i = 0; i <= 60 * pr; i++) { const u = i / 60, bt = (bk - S.t0) / (bk + 1.4 - S.t0), v = u > bt ? 0.12 + 0.75 * (1 - Math.exp(-(u - bt) * 14)) : 0.1 + 0.03 * Math.sin(i); const q = [190 + u * 740, 810 - v * 380 + (u > bt ? (rnd(i + f) - 0.5) * 8 : 0)]; if (p) { ctx.strokeStyle = u > bt ? C.red : C.green; ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.stroke(); } p = q; } ctx.restore(); ctx.fillStyle = C.creamDk; ctx.fillRect(180, 815, 760, 5); if (t > bk + 0.6) block("SPIKE", 400, 480, 60, C.red, pop(t, bk + 0.6), -0.08);
      const ak = P(t, "h5", "accounts"); for (let i = 0; i < 4; i++) { const y = 420 + i * 118; idc(1090, y, 150, 0, pop(t, S.t0 + 0.1 + i * 0.08), "", C.card, i + 4); if (ak) { lab("first bet on", 1185, y - 4, 26, C.ink2, ak, "left"); lab("this league", 1185, y + 28, 30, C.red, ak, "left"); } else { ctx.fillStyle = C.creamDk; ctx.fillRect(1185, y - 14, 160, 12); ctx.fillRect(1185, y + 10, 110, 12); } } EX(230, 870);
    } });

  // ================= 9 LAUNDERING =================
  opener(8, "j1", ["NUMBER 9:", "WINNING DOESN'T MATTER."], (t, S) => { ic(8, 0, 0, 4.4, t, pop(t, S.t0 + 0.1)); });
  OP({ at: "j2", sec: 9, head: ["DEPOSIT. PLAY A LITTLE.", "WITHDRAW."], sfx: () => [[wt("j2", "deposit"), "pop"], [wt("j2", "play"), "tick"], [wt("j2", "withdraw"), "chime"], [wt("j3", "winnings"), "stamp"]],
    draw: (t, S) => {
      const d = P(t, "j2", "deposit"), w = P(t, "j2", "withdraw"); panel(270, 600, 300, 340, "NO EXPLANATION", t, pop(t, S.t0 + 0.02), C.ink); for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(270 + 4 * Math.sin(t * 3 + i), 700 - i * 34); ctx.rotate((rnd(i) - 0.5) * 0.14); rr(-85, -26, 170, 52, 6); pfill("#8B9A6B", 0.5); txt("€", 0, 16, F.title(42), "#FFFFFF", "center"); ctx.restore(); }
      jit(t, 181, d && !w ? 5 : 1.4, () => { rr(565, 370, 380, 470, 24); pfill("#F4F1EA", 1.2); ctx.beginPath(); ctx.arc(755, 630, 150, 0, 7); pfill(C.ink3, 0.4); ctx.beginPath(); ctx.arc(755, 630, 124, 0, 7); pfill(C.blue, 0); ctx.save(); ctx.translate(755, 630); ctx.rotate(t * 3.4); for (let i = 0; i < 4; i++) { ctx.rotate(1.57); rr(40, -22, 70, 44, 5); pfill("#8B9A6B", 0.3); } ctx.restore(); block(!d ? "CASINO" : on(t, "j2", "play") ? (w ? "WITHDRAW" : "PLAY A LITTLE") : "DEPOSIT", 755, 425, 48, C.red, 1, 0); });
      arrow(430, 600, 550, 600, t, 1, !!d, d ? C.red : C.ink3); arrow(960, 600, 1080, 600, t, 1, !!w, w ? C.green : C.ink3); panel(1240, 600, 290, 340, w ? "“WINNINGS”" : "?", t, pop(t, S.t0 + 0.1), w ? C.green : C.ink3); if (w) { for (let i = 0; i < 4; i++) coin(1190 + (i % 2) * 100, 580 + Math.floor(i / 2) * 105 + 5 * Math.sin(t * 5 + i), 46, w); } if (on(t, "j3", "winnings")) block("LOOKS CLEAN", 1240, 830, 52, C.green, P(t, "j3", "winnings"));
    } });
  OP({ at: "j4", sec: 9, head: ["STOLEN MONEY,", "GAMBLED AWAY."], sfx: () => [[wt("j5", "£600,000"), "hit"], [wt("j6", "returned"), "chime"], [wt("j6", "settlement"), "stamp"]],
    draw: (t, S) => {
      const n = cu("j5", "£600,000"), r = P(t, "j6", "returned"), p = P(t, "j6", "paid"), fk = P(t, "j5", "Britain");
      box(290, 470, 330, 170, "CONVICTED", "fraudster's account", t, pop(t, S.t0 + 0.02), 1); box(1210, 470, 380, 170, "ONLINE OPERATOR", "", t, pop(t, S.t0 + 0.06)); arrow(470, 470, 1005, 470, t, 1, false, C.red, 9); if (!r) for (let i = 0; i < 4; i++) slip("£", 470, 445, 1000, 445, loopK(t, S, 0.55, i / 4), C.yellow, C.ink, 42);
      if (!r) jit(t, 191, 2, () => { const a = fk || pop(t, S.t0 + 0.15); pcard(755, 730, 900, 230, -0.01, C.red, 18, a); big(t > n - 0.4 ? "£" + money(Math.max(1, roll(t, n - 0.4, 1.1, 629420))) : "STOLEN £", 755, 785, 160, "#FFFFFF", a, 800); lab("of stolen money, one operator", 755, 825, 30, "#FFFFFF", a); });
      if (r) { jit(t, 192, 2, () => { pcard(430, 740, 620, 220, -0.012, C.green, 18, r); big("£629,420", 430, 775, 124, "#FFFFFF", r, 560); lab("returned to the victims", 430, 822, 32, "#FFFFFF", r); }); if (p) jit(t, 193, 2, () => { pcard(1080, 740, 620, 220, 0.012, C.ink, 18, p); big("£990,200", 1080, 775, 124, C.yellow, p, 560); lab("paid in a settlement", 1080, 822, 32, "#FFFFFF", p); }); }
      SRC("UK Gambling Commission · iGaming Business · SBC News (2019)");
    } });
  OP({ at: "j7", sec: 9, clue: 1, head: ["THE MONEY DOESN'T", "FIT THE PLAYER."], sfx: () => [[wt("j7", "Large"), "pop"], [wt("j7", "little"), "pop"], [t0("j8"), "hit"]],
    draw: (t, S) => {
      const l = seg(t, cu("j7", "Large"), cu("j7", "Large") + 0.7), y = P(t, "j7", "little"), q = t0("j8") - 0.2; panel(430, 610, 620, 500, "THIS PLAYER", t, pop(t, S.t0 + 0.02)); [["DEPOSITS", Math.max(0.06, l * 0.95), C.red], ["PLAY", y ? 0.09 : 0.04, C.amber], ["INCOME PROOF", 0.02, C.ink3]].forEach(([s, v, c], i) => { const Y = 460 + i * 140; lab(s, 170, Y - 6, 30, C.ink, 1, "left"); rr(170, Y + 10, 520, 60, 10); pfill(C.card2, 0, 0.05); rr(170, Y + 10, Math.max(14, 520 * v), 60, 10); pfill(c, 0.3); });
      if (t < q) { doc(1080, 610, 430, 440, 0.02 * Math.sin(t * 2), "PROOF OF FUNDS", pop(t, S.t0 + 0.1)); if (on(t, "j7", "clear")) big("?", 1080, 740, 300, C.red, P(t, "j7", "clear")); } else { jit(t, 201, 3, () => { pcard(1070, 610, 600, 440, -0.02, C.yellow, 18, pop(t, q)); big("WHERE DID", 1070, 540, 110, "#FFFFFF", 1, 540); big("THIS COME", 1070, 660, 110, "#FFFFFF", 1, 540); big("FROM?", 1070, 790, 130, "#F0795F", 1, 540); }); } EX(200, 880);
    } });

  // ================= 10 AFFILIATES =================
  opener(9, "k1", ["NUMBER 10:", "BEFORE YOU SIGN UP."], (t, S) => { ic(9, 0, -10, 4.0, t, pop(t, S.t0 + 0.1)); });
  OP({ at: "k2", sec: 10, head: ["AFFILIATES:", "PAID PER PLAYER."], sfx: () => [[wt("k2", "affiliates"), "pop"], [wt("k2", "players"), "chime"]],
    draw: (t, S) => {
      box(300, 590, 380, 230, "AFFILIATE", "partner website", t, pop(t, S.t0 + 0.02), 0, C.note); box(1210, 590, 380, 230, "CASINO", "", t, pop(t, S.t0 + 0.06)); arrow(505, 545, 1005, 545, t, 1, false, C.green, 9); arrow(1005, 660, 505, 660, t, 1, false, C.red, 9);
      for (let i = 0; i < 2; i++) { slip("NEW PLAYER", 610, 505, 900, 505, loopK(t, S, 0.5, i / 2), C.card, C.ink, 32); if (on(t, "k2", "pay")) slip("COMMISSION €", 890, 705, 620, 705, loopK(t, S, 0.5, i / 2), C.yellow, C.ink, 32); } lab("sends players", 755, 420, 34); lab("gets paid", 755, 800, 34);
    } });
  OP({ at: "k3", sec: 10, head: ["THE “PLAYERS”", "WERE BOTS."], sfx: () => [[wt("k3", "fake"), "alert"], [wt("k3", "register"), "tick"], [wt("k3", "deposit"), "tick"], [wt("k3", "never"), "drain"]],
    draw: (t, S) => {
      const fl = cu("k3", "Bots"), v = cu("k3", "never"); for (let i = 0; i < 18; i++) { const x = 190 + (i % 6) * 226, y = 400 + Math.floor(i / 6) * 140, k = seg(t, fl + i * 0.05, fl + 0.3 + i * 0.05), g = 1 - 0.75 * seg(t, v + i * 0.05, v + 0.4 + i * 0.05); ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(0.05, Math.abs(1 - 2 * k)), 1); ctx.globalAlpha *= g * clamp(pop(t, S.t0 + i * 0.03)); rr(-98, -54, 196, 108, 12); pfill(k > 0.5 ? "#9AA6B2" : C.note, 0.7); txt(k > 0.5 ? "BOT" : "NEW PLAYER", 0, 14, F.title(k > 0.5 ? 50 : 36), k > 0.5 ? "#FFFFFF" : C.ink, "center"); ctx.restore(); }
      [["REGISTER", "register"], ["MINIMUM DEPOSIT", "minimum"], ["GONE", "never"]].forEach(([s, w], i) => { const k = P(t, "k3", w); if (k) block((i + 1) + ". " + s, 330 + i * 425, 850, 50, [C.ink2, C.amber, C.red][i], k, 0); });
    } });
  OP({ at: "k4", sec: 10, head: ["COOKIE STUFFING:", "STEALING THE CREDIT."], sfx: () => [[wt("k4", "cookie"), "drawer"], [wt("k4", "paid"), "chime"], [wt("k5", "stuffing"), "stamp"]],
    draw: (t, S) => {
      const c = cu("k4", "drop"), k = inOut(seg(t, c, c + 0.8)), p = P(t, "k4", "paid"); jit(t, 211, 1.3, () => { pcard(600, 600, 900, 520, 0, C.card, 18, 1); rr(150, 340, 900, 66, 16); pfill(C.ink, 0, 0.06); [C.red, C.yellow, C.green].forEach((q, i) => { ctx.beginPath(); ctx.arc(190 + i * 36, 373, 11, 0, 7); ctx.fillStyle = q; ctx.fill(); }); lab("YOUR BROWSER", 600, 384, 28, C.yellow); for (let i = 0; i < 4; i++) { ctx.fillStyle = C.creamDk; ctx.fillRect(210, 460 + i * 40, 420 - i * 50, 16); } rr(210, 660, 250, 140, 12); pfill(C.lilac, 0.3); rr(490, 660, 250, 140, 12); pfill(C.blue, 0.3); });
      ic(9, lerp(860, 880, k), lerp(270, 600, k), 1.9, t, t > c - 0.5 ? 1 : 0.999 * pop(t, S.t0 + 0.05)); if (k >= 1) lab("tracking cookie", 880, 730, 30, C.ink);
      panel(1250, 600, 300, 340, "AFFILIATE", t, pop(t, S.t0 + 0.1), p ? C.red : C.ink); if (p) { big("+€", 1250, 660, 130, "#7FD3A2", p); lab("never sent you", 1250, 730, 30, C.red, p); } else big("€0", 1250, 660, 110, C.creamDk); if (on(t, "k5", "cookie")) block("COOKIE STUFFING", 600, 855, 60, C.red, P(t, "k5", "cookie")); SRC("Group-IB · SEON, cookie stuffing", on(t, "k5", "cookie") ? 1 : 0);
    } });
  OP({ at: "k6", sec: 10, head: ["NOT A CASINO:", "THE EBAY CASE."], sfx: () => [[wt("k6", "28"), "hit"], [wt("k7", "prison"), "stamp"]],
    draw: (t, S) => {
      const n = cu("k6", "28"), p = P(t, "k7", "sentenced"), a = pop(t, S.t0 + 0.02); jit(t, 221, 2, () => { pcard(p ? 470 : 755, 580, p ? 720 : 1000, 400, -0.012, C.ink, 18, a); big(t > n - 0.4 ? "$" + Math.max(1, roll(t, n - 0.4, 1, 28)) + " MILLION+" : "ONE AFFILIATE", p ? 470 : 755, 600, 170, C.yellow, a, p ? 640 : 900); lab("in eBay commissions, to one affiliate", p ? 470 : 755, 690, 34, "#FFFFFF", a); });
      if (!p) { ic(9, 260, 400, 1.2, t, a); ic(9, 1250, 760, 1.2, t + 1, a); } if (p) { panel(1130, 580, 500, 400, "WIRE FRAUD", t, p, C.red); for (let i = 0; i < 6; i++) { rr(925 + i * 78, 440, 18, 280, 6); ctx.save(); ctx.globalAlpha *= clamp(p); pfill(C.ink2, 0.4); ctx.restore(); } block("5 MONTHS", 1130, 590, 80, C.red, p, -0.04); } SRC("MarTech · Affiliate Fraud Litigation Index (sentenced May 2014)");
    } });
  OP({ at: "k8", sec: 10, clue: 1, head: ["HUGE TRAFFIC.", "NO PLAYERS."], sfx: () => [[wt("k8", "huge"), "rise", 0.7], [wt("k8", "vanish"), "drain"]],
    draw: (t, S) => {
      const h = seg(t, S.t0 + 0.1, cu("k8", "huge") + 0.6), v = seg(t, cu("k8", "vanish") - 0.3, cu("k8", "vanish") + 0.7); panel(755, 610, 1200, 500, "SAME AFFILIATE, ONE MONTH", t, 1); [["CLICKS", 0.95 * h, C.blue], ["SIGN-UPS", 0.6 * h, C.amber], ["STILL PLAYING", Math.max(0.015, 0.45 * h * (1 - v)), C.red]].forEach(([s, q, c], i) => { const y = 480 + i * 130; lab(s, 480, y + 12, 36, C.ink, 1, "right"); rr(510, y - 36, 780, 72, 10); pfill(C.card2, 0, 0.05); rr(510, y - 36, Math.max(12, 780 * q), 72, 10); pfill(c, 0.4); }); if (v > 0.6) block("GONE", 900, 740, 66, C.red, pop(t, cu("k8", "vanish") + 0.2), -0.05); EX(230, 880);
    } });

  // ================= THE TURN =================
  const RING = [[0, 400, 440], [2, 755, 370], [1, 1110, 440], [5, 980, 760], [8, 530, 760]];
  OP({ at: "t1", sec: 11, bg: "rose", mood: 6, head: ["THE MISTAKE:", "10 SEPARATE PROBLEMS."], sfx: () => [[t0("t1"), "hit"], [wt("t1", "mistake"), "stamp"], [wt("t2", "together"), "snap"]],
    draw: (t, S) => { wall(t, S.t0 - 0.2); if (on(t, "t1", "mistake") && !on(t, "t2", "work")) { ctx.save(); block("10 SEPARATE PROBLEMS", 755, 600, 100, C.ink, P(t, "t1", "mistake"), -0.03); ctx.restore(); } const k = seg(t, t0("t2"), cu("t2", "together") + 0.5) * 5; [[0, 2], [2, 1], [1, 5], [5, 8], [8, 0]].forEach(([p, q], i) => { const A = WALL(p), B = WALL(q); string(A[0], A[1] - 50, B[0], B[1] - 50, k - i, C.red, 9); }); } });
  OP({ at: "t3", sec: 11, bg: "rose", mood: 7, head: ["ONE RING,", "FIVE FRAUDS."], sfx: () => [[wt("t3", "opens"), "snap"], [wt("t4", "funds"), "snap"], [wt("t4", "claims"), "snap"], [wt("t5", "dumps"), "snap"], [wt("t5", "cashes"), "snap"], [wt("t6", "team"), "hit"]],
    draw: (t, S) => {
      const at = [cu("t3", "opens"), cu("t4", "funds"), cu("t4", "claims"), cu("t5", "dumps"), cu("t5", "cashes")]; RING.forEach(([f, x, y], i) => { const n = RING[(i + 1) % 5], k = i < 4 ? seg(t, at[i + 1] - 0.3, at[i + 1]) : seg(t, t0("t6") - 0.2, t0("t6") + 0.3); string(x, y - 20, n[1], n[2] - 20, k, C.red, 9); });
      RING.forEach(([f, x, y], i) => { const hot = t > at[i]; file(f, x, y, 270, t, Math.max(0.0, pop(t, S.t0 + 0.03 + i * 0.05)), { hot, off: !hot }); if (hot) stepBadge(i + 1, x + (f === 8 ? -125 : 125), y - 105, true, pop(t, at[i]), 32); });
      const k = P(t, "t6", "Five"); if (k) seal(755, 590, 105, "1 TEAM", "5 FRAUDS", t, k, 58); else lab("the ring", 755, 605, 40, "#FFFFFF"); EX(1290, 860);
    } });
  const DESK = [["ID CHECK", 0, "one odd ID"], ["PAYMENTS", 2, "one odd card"], ["POKER TEAM", 5, "one odd fold"]];
  OP({ at: "t7", sec: 11, bg: "rose", mood: 7, head: ["THREE TEAMS,", "NO SHARED NOTES."], sfx: () => [[wt("t7", "identity"), "pop"], [wt("t7", "payments"), "pop"], [wt("t7", "poker"), "pop"], [wt("t8", "through"), "alert"]],
    draw: (t, S) => {
      DESK.forEach(([s, f, o], i) => { const x = 300 + i * 455, th = t > cu("t8", "through"); panel(x, 560, 380, 420, s, t, pop(t, S.t0 + 0.02 + i * 0.05)); ic(f, x, 530, 1.7, t, 1); if (on(t, "t7", "odd") || on(t, "t7", "each")) { block(o, x, 680, 40, C.amber, P(t, "t7", "each"), 0, C.ink); } if (th) block("OK ✓", x, 735, 48, C.green, pop(t, cu("t8", "through") + i * 0.12), -0.06); if (i < 2) { ctx.save(); rr(x + 208, 340, 38, 470, 6); pfill("#7A4B3C", 1); for (let j = 0; j < 7; j++) { ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.fillRect(x + 208, 400 + j * 60, 38, 4); } ctx.restore(); } });
      const k = seg(t, cu("t8", "through"), cu("t8", "through") + 1.2); if (k > 0) { ctx.save(); arrow(120, 855, lerp(150, 1390, k), 855, t, 1, false, C.ink, 12); ctx.restore(); } EX(1310, 330);
    } });

  // ================= THE FIX =================
  OP({ at: "x1", sec: 12, mood: 8, head: ["THE FIX:", "ONE SHARED PICTURE."], sfx: () => [[wt("x1", "shared"), "chime"]],
    draw: (t, S) => { const k = inOut(seg(t, cu("x1", "one") - 0.2, cu("x1", "picture") + 0.2)); DESK.forEach(([s, f], i) => { const x = lerp(300 + i * 455, 455 + i * 300, k); jit(t, 231 + i, 1.4, () => { pcard(x, 580, lerp(380, 302, k), 400, 0, [C.lilac, C.note, "#A9D3B5"][i], lerp(18, 2, k), pop(t, S.t0 + 0.02)); ic(f, x, 550, 1.8, t); lab(s, x, 720, 34); }); if (i < 2 && k < 0.6) { ctx.save(); ctx.translate(300 + i * 455 + 227, 800); ctx.rotate(1.5 * k); ctx.globalAlpha *= 1 - k; rr(-19, -440, 38, 440, 6); pfill("#7A4B3C", 1); ctx.restore(); } }); if (k >= 1) { ctx.save(); ctx.lineWidth = 12; ctx.strokeStyle = C.green; rr(300, 376, 910, 408, 14); ctx.stroke(); ctx.restore(); block("ONE PICTURE", 755, 840, 72, C.green, pop(t, cu("x1", "picture") + 0.2)); } } });
  OP({ at: "x2", sec: 12, mood: 9, head: ["1. LINK", "EVERYTHING."], sfx: () => ["Accounts", "devices", "cards", "withdrawals"].map((w) => [wt("x2", w), "snap"]),
    draw: (t, S) => { const N = [["ACCOUNTS", "Accounts", 300, 430, C.lilac], ["DEVICES", "devices", 1210, 430, C.amber], ["CARDS", "cards", 300, 790, C.blue], ["WITHDRAWALS", "withdrawals", 1210, 790, C.yellow]]; N.forEach(([s, w, x, y]) => string(755, 610, x, y, seg(t, cu("x2", w), cu("x2", w) + 0.3), C.green, 9)); seal(755, 610, 130, "LINK", "ONE RISK VIEW", t, pop(t, S.t0 + 0.02), 80); N.forEach(([s, w, x, y, c]) => box(x, y, 360, 150, s, "", t, P(t, "x2", w) || pop(t, S.t0 + 0.05), 0, on(t, "x2", w) ? c : C.card)); } });
  OP({ at: "x3", sec: 12, mood: 9, head: ["2. SCORE THE RISK", "AT EVERY STEP."], sfx: () => [[wt("x3", "every"), "grains", 1], [wt("x3", "signup"), "chime"]],
    draw: (t, S) => { ctx.fillStyle = C.creamDk; ctx.fillRect(180, 640, 1150, 12); const st = ["SIGN UP", "DEPOSIT", "BONUS", "PLAY", "WITHDRAW"], k = seg(t, S.t0 + 0.2, t1("x3")) * 5; st.forEach((s, i) => { const x = 205 + i * 275, h = k > i; box(x, 645, 230, 130, s, "", t, pop(t, S.t0 + 0.02 + i * 0.05), 0, h ? "#DDEBDD" : C.card); ctx.save(); ctx.translate(x, 505); ctx.scale(0.62, 0.62); gauge(0, 0, 130, h ? [0.12, 0.35, 0.48, 0.3, 0.72][i] : 0, 1, "RISK"); ctx.restore(); if (h) check(x + 100, 590, 0.6, C.green, clamp(k - i) * 2); }); const px = 205 + Math.min(4, k) * 275; coin(px, 770, 40); lab("one player", px, 850, 30); EX(1300, 350); } });
  OP({ at: "x4", sec: 12, mood: 10, head: ["3. MATCH THE RESPONSE", "TO THE RISK."], sfx: () => [[wt("x4", "Good"), "chime"], [wt("x4", "Unclear"), "pop"], [wt("x4", "worst"), "stamp"]],
    draw: (t, S) => { [["LOW RISK", "PASS", "Good", C.green, "straight through"], ["UNCLEAR", "CHECK", "Unclear", C.amber, "one more check"], ["HIGH RISK", "STOP", "Only", C.red, "only the worst"]].forEach(([s, r, w, c, sub], i) => { const y = 410 + i * 175, k = P(t, "x4", w); jit(t, 241 + i, 1.2, () => pcard(755, y, 1240, 150, 0, C.card, 16, pop(t, S.t0 + 0.02 + i * 0.07))); ctx.save(); ctx.beginPath(); ctx.arc(230, y, 48, 0, 7); pfill(k ? c : C.creamDk, 0.6); ctx.restore(); lab(s, 320, y + 14, 42, C.ink, 1, "left"); if (k) { for (let j = 0; j < 3; j++) { const q = loopK(t, S, 0.5, j / 3), e = i === 0 ? q : i === 1 ? Math.min(q * 1.6, 0.75) : Math.min(q * 2, 0.5); ctx.save(); ctx.globalAlpha *= clamp(Math.sin(q * Math.PI) * 4); idc(lerp(620, 960, e), y, 84, 0, 1, "", i === 2 ? "#FBE0D8" : C.card, j + i); ctx.restore(); } block(r, 1150, y - 14, 64, c, k, 0); lab(sub, 1150, y + 55, 26, C.ink2, k); } }); } });
  OP({ at: "x5", sec: 12, mood: 11, head: ["4. PEOPLE REVIEW", "THE HARD CASES."], sfx: () => [[wt("x5", "review"), "pop"], [wt("x5", "honest"), "alert"], [wt("x5", "failure"), "stamp"]],
    draw: (t, S) => { const h = P(t, "x5", "honest"); panel(430, 600, 620, 500, "REVIEW DESK", t, pop(t, S.t0 + 0.02), C.green); idc(400, 550, 360, -0.03, 1, "CASE 14", C.card, 5); lens(520 + 60 * Math.sin(t * 2), 590, 88, 0.7); ["ALLOW", "ASK", "BLOCK"].forEach((s, i) => block(s, 245 + i * 180, 790, 44, [C.green, C.amber, C.red][i], pop(t, S.t0 + 0.2 + i * 0.1), 0)); if (h) { panel(1090, 600, 560, 500, "HONEST PLAYER", t, h, C.red, "#FBE0D8"); idc(1090, 530, 300, 0.03, h, "", C.card, 8); block("BLOCKED", 1090, 640, 72, C.red, h, -0.08); if (on(t, "x5", "failure")) block("= ALSO A FAILURE", 1090, 780, 52, C.ink, P(t, "x5", "failure"), 0); } else { panel(1090, 600, 560, 500, "SCORE: UNCLEAR", t, pop(t, S.t0 + 0.1), C.amber); ctx.save(); ctx.translate(1090, 680); gauge(0, 0, 170, 0.5 + 0.06 * Math.sin(t * 2), 1, "RISK"); ctx.restore(); } EX(200, 880); } });

  // ================= VERDICT + NEXT =================
  OP({ at: "z1", sec: 13, bg: "rose", mood: 12, head: ["THEY WORK AS A TEAM.", "SO SHOULD YOU."], sfx: () => [[t0("z1"), "hit"], [wt("z1", "defence"), "chime"]],
    draw: (t, S) => { const d = seg(t, cu("z1", "defence"), cu("z1", "well") + 0.2); [[400, C.red, "FRAUDSTERS", [0, 2, 8]], [1110, C.green, "THE DEFENCE", null]].forEach(([cx, col, s, f], q) => { const pts = [[cx, 492], [cx - 170, 725], [cx + 170, 725]]; panel(cx, 590, 620, 500, s, t, pop(t, S.t0 + 0.02), col); pts.forEach((p, i) => string(p[0], p[1], pts[(i + 1) % 3][0], pts[(i + 1) % 3][1], q ? d * 3 - i : 1, col, 9)); pts.forEach(([x, y], i) => { jit(t, 251 + q * 3 + i, 1.3, () => { pcard(x, y, 170, 140, 0, "#FFFFFF", 14, 1); if (f) ic(f[i], x, y, 1.1, t); else { ic(DESK[i][1], x, y - 14, 0.85, t); lab(["ID", "PAY", "PLAY"][i], x, y + 58, 26, C.ink); } }); }); }); } });
  OP({ at: "z2", sec: 13, mood: 13, head: ["EPISODE 1 OF A SERIES.", "NEXT: THE FAKE PLAYER."], sfx: () => [[wt("z2", "own"), "pop"], [wt("z3", "deepfake"), "alert"], [wt("z3", "check"), "stamp"]],
    draw: (t, S) => { const n = t0("z3") - 0.2; if (t < n) { wall(t, S.t0 - 0.2, (i) => ({ hot: Math.floor((t - S.t0) * 3.2) % 10 === i })); return; } file(0, 400, 610, 520, t, pop(t, n), { hot: true }); block("EPISODE 2", 400, 365, 60, C.red, pop(t, n + 0.15), -0.04); const d = P(t, "z3", "deepfake") || 0.0; panel(1080, 600, 600, 480, "ID CHECK", t, pop(t, n + 0.1)); ctx.save(); ctx.beginPath(); ctx.arc(1080, 580, 95, 0, 7); ctx.fillStyle = Math.floor(t * 8) % 5 ? C.ink3 : C.lilac; ctx.fill(); ctx.strokeStyle = C.red; ctx.lineWidth = 9; ctx.strokeRect(960, 455, 240, 250); ctx.fillStyle = "rgba(217,71,43,0.6)"; ctx.fillRect(960, 455 + ((t * 0.9) % 1) * 244, 240, 7); ctx.restore(); if (d) block("REAL OR DEEPFAKE?", 1080, 785, 56, C.red, d); } });
  OP({ at: "z4", sec: 13, mood: 13, head: ["WHICH ONE NEXT?", "PICK A NUMBER."], sfx: () => [[wt("z4", "number"), "pop"], [wt("z5", "subscribe"), "chime"]],
    draw: (t, S) => { FR.forEach((s, i) => { const x = 215 + (i % 5) * 270, y = 420 + Math.floor(i / 5) * 190, h = Math.floor((t - S.t0) * 2.6) % 10 === i; jit(t, 261 + i, h ? 4 : 1, () => { pcard(x, y, 245, 165, 0, h ? C.yellow : C.card, 14, pop(t, S.t0 + 0.02 + i * 0.03)); big(String(i + 1), x, y + 20, 92, h ? "#FFFFFF" : C.yellow); let px = 24; while (measure(s, F.ui(700, px)) > 225) px--; lab(s, x, y + 62, px); }); }); const k = P(t, "z4", "comments") || P(t, "z4", "Tell"), u = P(t, "z5", "subscribe"); if (k) block("COMMENT YOUR NUMBER", 480, 780, 58, C.red, k, -0.015); if (u) block("SUBSCRIBE", 1150, 780, 70, C.green, u, 0.02); lab("18+ · educational, not gambling advice", 755, 885, 26, C.ink2); } });
  OP({ at: "z6", sec: 13, bg: "terra", mood: 14, head: ["TEN FRAUDS.", "TEN CLUES."], sfx: () => [[wt("z6", "clues"), "chord"]],
    draw: (t, S) => { FR.forEach((s, i) => { const x = 215 + (i % 5) * 270, y = 400 + Math.floor(i / 5) * 165; pcard(x, y, 200, 140, (rnd(i) - 0.5) * 0.06, C.card, 14, pop(t, S.t0 + 0.02 + i * 0.03)); ic(i, x, y, 1.0, t, pop(t, S.t0 + 0.04 + i * 0.03)); check(x + 86, y - 58, 0.6, C.green, seg(t, cu("z6", "clues") + i * 0.05, cu("z6", "clues") + 0.2 + i * 0.05)); }); const k = pop(t, S.t0 + 0.3); jit(t, 271, 1.5, () => { pcard(755, 745, 1000, 170, -0.01, C.card, 18, k); big("NEXT: CAN A DEEPFAKE PASS?", 755, 772, 84, C.yellow, k, 920); }); lab("18+ · educational, not gambling advice · amounts marked “example” are illustrative", 755, 890, 24, "#FFF1E6"); } });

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

  const SURPRISE = [wt("i1", "million"), wt("a5", "device"), wt("b2", "fifty"), wt("e4", "60,000"), wt("h4", "54"), wt("j5", "£600,000"), wt("t1", "mistake"), wt("t6", "team")];
  const QUESTION = [["c2", wt("c2", "which"), t1("c2")], ["e1", t0("e1") + 0.9, t1("e1")], ["j8", t0("j8"), t1("j8")], ["z4", t0("z4"), wt("z4", "Tell") - 0.3]].map((x) => [x[1] - 0.1, x[2] + 0.2]);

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
    if (SC[n].clue) { const k = pop(t, ts + 0.15, 0.35); if (k > 0) { const x = 1290, y = 205; ctx.save(); arrive(k, x, y); strip("THE CLUE", x + 6, y, 50, C.ink, C.yellow, 0.03, k, F.title(50)); lens(x - 146, y - 6, 30, 0.7, k); ctx.restore(); } }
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
    const vt = t - t0("z1"), nod = vt > 0 && vt < 1.3 ? 3.2 * Math.sin(vt * Math.PI * 3) * (1 - vt / 1.3) : 0, lean = seg(t, t0("t1") - 0.2, t0("t1") + 0.3) * (1 - seg(t, t1("t2"), t1("t2") + 0.5));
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
