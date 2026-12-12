// Paper Cut, landscape (1920x1080) long-form explainer. Pure Canvas 2D, same look as the paper-cut reels:
// cream torn paper, Anton titles (white + yellow, black outline), two-word paper-strip captions with one red keyword,
// red seals, step badges, paper cards with drop shadows and grain, 12 fps boil, and the creator's Lottie host (bottom right).
// Contract: window.render(t), window.DUR, window.READY, window.EV, window.SCENES (k = music mood), window.CHAPTERS.
// Layout: badge + section strip y 30-90 · headline y 110-250 (x 110, left aligned) · stage x 90-1420, y 290-890
// · SOURCE strip y ~915 · captions y ~990 (centred on x 755) · host right column (x 1440-1900), feet at the bottom.
// This video: "The Algorithm That Watches You Gamble" (2026-12-12). Alex and his data are a fictional illustration.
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
  const SECTIONS = ["COLD OPEN", "WHY THE OLD WAY FAILED", "HOW THE AI WORKS", "WHEN YOU GET FLAGGED", "THE DARK SIDE", "WHAT'S NEXT", "OUTRO"];
  const T = window.FACTS_TEXT || {};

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
  const wt = (id, word, frac = 0.5) => { const L = LN(id); const w = word && L.words.find((x) => x.w.toLowerCase().replace(/^[^a-z0-9£]+/, "").startsWith(word.toLowerCase())); return w ? w.t0 : L.t0 + L.d * frac; };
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
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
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
  const pop = (t, at, dur = 0.3) => backOut(seg(t, at, at + dur));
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
    [0.785, -0.785].forEach((r) => { ctx.save(); ctx.rotate(r); rr(-s, -12, s * 2, 24, 10); pfill(C.red, 0.6, 0.06); ctx.restore(); });
    ctx.restore();
  }
  function phone(cx, cy, w, h, rot, a, drawScreen, dark = false) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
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
  const ILLU = (a = 1, x = 1290, y = 318) => strip("ILLUSTRATION · Alex is fictional", x, y, 20, "#FFFFFF", C.ink2, 0.02, a, F.ui(600, 20));
  function seal(cx, cy, r, big, small, t, a = 1, px = null) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(Math.sin(Math.floor(t * 12) * 0.7) * 0.02);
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
  function bgMode(mode) {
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

  // ---------- the scenes (each starts at a line id) ----------
  // sc: { at, sec (section index), bg, mood (music), head: [white, yellow], draw(t, S), sfx() -> [[t, type, dur?]] }
  const Q = {};
  const SC = [];
  const scene = (o) => SC.push(o);

  // ---- COLD OPEN ----
  scene({ at: "c1", sec: 0, bg: "night", mood: 7, head: ["1:47 A.M.", "THE FOURTH DEPOSIT."],
    sfx: () => [[0.1, "pop"], [wt("c1", "fourth"), "tick"], [wt("c1", "deposit", 0.9), "snap"], [wt("c2", "noticed", 0.9), "chime"]],
    draw: (t, S) => {
      const n = 1 + Math.floor(clamp(seg(t, 0.2, wt("c1", "deposit", 0.9)) * 3.99));
      phone(560, 600, 300, 560, -0.03, 1, (w, h) => {
        txt("1:47", 0, -h / 2 + 110, F.title(76), "#FFFFFF", "center");
        txt("a.m.", 0, -h / 2 + 148, F.ui(600, 24), "#AEB6C4", "center");
        for (let i = 0; i < n; i++) { const k = pop(t, 0.2 + i * 0.5, 0.3); rr(-w / 2 + 22, -h / 2 + 180 + i * 62, w - 44, 50, 12); ctx.save(); ctx.globalAlpha *= clamp(k); pfill("#3E4656", 0, 0.05);
          txt("Deposit " + (i + 1) + " · example", -w / 2 + 40, -h / 2 + 213 + i * 62, F.ui(600, 22), "#FFFFFF"); ctx.restore(); }
        const pr = 1 + 0.06 * Math.sin(t * 6);
        ctx.save(); ctx.translate(0, h / 2 - 70); ctx.scale(pr, pr); rr(-110, -32, 220, 64, 32); pfill(C.red, 0.4, 0.05);
        txt("DEPOSIT", 0, 11, F.ui(700, 28), "#FFFFFF", "center"); ctx.restore();
      }, true);
      profileCard(1050, 470, 420, 110, "Alex", "fictional player · our example", pop(t, 0.4, 0.35));
      title("#" + n, 1050, 700, 150, C.yellow, "center", 1);
      txt("deposit tonight", 1050, 760, F.ui(700, 34), "#E9E1D4", "center");
      strip("“nobody noticed”", 1050, 840, 32, C.ink, C.note, 0.03, pop(t, wt("c2", "nobody", 0.3), 0.35), F.ui(700, 32));
      ILLU(1, 1050, 395);
    } });
  scene({ at: "c3", sec: 0, bg: "night", mood: 7, head: ["A MODEL IS WATCHING", "EVERY TAP."],
    sfx: () => [[wt("c3", "machine-learning"), "grains", 1.0], [wt("c4", "loss"), "alert"], [wt("c4", "withdrawal"), "tick"], [wt("c4", "bigger"), "tick"], [wt("c4", "faster", 0.9), "tick"]],
    draw: (t, S) => {
      phone(260, 600, 220, 410, -0.03, 1, (w, h) => { txt("1:47", 0, -h / 2 + 90, F.title(54), "#FFFFFF", "center"); }, true);
      server(1220, 600, 300, 360, "RISK MODEL", t, pop(t, S.t0 + 0.1, 0.35));
      const evs = ["session_start", "bet_placed", "deposit", "bet_placed", "withdrawal_requested", "bet_placed", "deposit", "spin"];
      for (let i = 0; i < 10; i++) {
        const ph = (t * 0.45 + i / 10) % 1, x = lerp(400, 1040, ph), y = 380 + (i % 5) * 92;
        strip(evs[(i + Math.floor(t * 0.45)) % evs.length], x, y, 22, "#E9E1D4", "#3E4656", 0, clamp(Math.sin(ph * Math.PI) * 1.6), F.mono(22));
      }
      const hi = [["deposit right after loss", wt("c4", "loss")], ["withdrawal cancelled", wt("c4", "withdrawal")], ["stakes ↑  speed ↑", wt("c4", "bigger")]];
      hi.forEach(([s, at], i) => strip(s, 720, 830 - (2 - i) * 0, 30, "#FFFFFF", C.red, (i - 1) * 0.02, pop(t, at - 0.2, 0.3) * (i === 2 || t < hi[i + 1][1] - 0.2 ? 1 : 0), F.ui(700, 30)));
      ILLU(1, 1220, 340);
    } });
  scene({ at: "c5", sec: 0, bg: "night", mood: 6, head: ["AND IT JUST", "GAVE HIM A SCORE."],
    sfx: () => [[t0("c5"), "grains", 1.2], [wt("c5", "score", 0.9), "hit"]],
    draw: (t, S) => {
      const v = 0.87 * inOut(seg(t, S.t0 + 0.2, wt("c5", "score", 0.9) + 0.2));
      gauge(CX, 720, 300, v, pop(t, S.t0, 0.35));
      ILLU(1, CX, 330);
    } });
  scene({ at: "c6", sec: 0, bg: "cream", mood: 0, head: ["THE ALGORITHM", "THAT WATCHES YOU GAMBLE."],
    sfx: () => [[t0("c6"), "stamp"], [wt("c7", "", 0.5), "pop"], [wt("c8", "data"), "pop"], [wt("c8", "models"), "pop"], [wt("c8", "flagged", 0.9), "pop"], [wt("c9", "protect"), "pop"]],
    draw: (t, S) => {
      const items = [["WHAT DATA IT READS", wt("c8", "data")], ["HOW THE MODELS WORK", wt("c8", "models")], ["WHAT HAPPENS WHEN FLAGGED", wt("c8", "flagged")], ["PROTECT YOU, OR SQUEEZE YOU?", wt("c9", "protect")]];
      items.forEach(([s, at], i) => {
        const k = pop(t, at - 0.25, 0.35), x = 470 + (i % 2) * 600, y = 470 + Math.floor(i / 2) * 190;
        ctx.save(); ctx.translate(...boil(t, 61 + i, 2)); pcard(x, y, 540, 150, (rnd(i * 5) - 0.5) * 0.04, i === 3 ? C.note : C.card, 16, k);
        stepBadge(i + 1, x - 230, y, true, k); txt(s, x + 25, y + 11, F.ui(700, 28), i === 3 ? C.red : C.ink, "center", k); ctx.restore();
      });
      const rk = pop(t, t0("c7") - 0.2, 0.35) * (1 - seg(t, t0("c8") - 0.1, t0("c8") + 0.2));
      if (rk > 0) { ctx.save(); ctx.translate(...boil(t, 69, 2)); pcard(CX, 560, 880, 220, -0.02, C.note, 16, rk); txt(T.c7card || "2026", CX, 545, F.title(56), C.ink, "center", rk); txt(T.c7sub || "", CX, 600, F.ui(600, 28), C.ink2, "center", rk); ctx.restore(); }
      if (T.c7src) SRC(T.c7src, rk);
    } });

  // ---- ACT 1 ----
  scene({ at: "a1", sec: 1, bg: "cream", mood: 3, head: ["THE OLD WAY:", "THREE TOOLS."],
    sfx: () => [[wt("a2", "link"), "pop"], [wt("a2", "deposit"), "pop"], [wt("a2", "self-exclusion"), "pop"], [wt("a3", "first", 0.9), "stamp"]],
    draw: (t, S) => {
      ctx.save(); ctx.translate(...boil(t, 71, 2));
      pcard(CX, 520, 1100, 300, -0.01, C.card, 12, pop(t, S.t0 + 0.05, 0.35));
      ctx.fillStyle = C.creamDk; for (let i = 0; i < 4; i++) ctx.fillRect(260, 410 + i * 34, 600 - i * 80, 14);
      rr(205, 590, 1100, 70, 0); pfill("#D8D0C3", 0, 0.08);
      txt("© 2010 · terms · privacy · Gamble Responsibly", 230, 634, F.ui(500, 20), C.ink3);
      ctx.restore();
      const cx = 640 + Math.sin(t * 2.2) * 20, cy = 610 + Math.cos(t * 1.7) * 10;
      poly([[cx, cy], [cx, cy + 40], [cx + 11, cy + 30], [cx + 22, cy + 48], [cx + 30, cy + 44], [cx + 20, cy + 27], [cx + 34, cy + 26]]); pfill("#FFFFFF", 0.4); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.stroke();
      const tools = [["FOOTER LINK", wt("a2", "link")], ["DEPOSIT LIMIT", wt("a2", "deposit")], ["SELF-EXCLUSION", wt("a2", "self-exclusion")]];
      tools.forEach(([s, at], i) => { const k = pop(t, at - 0.2, 0.3); strip(s, 400 + i * 360, 770, 34, C.ink, C.note, (i - 1) * 0.03, k, F.ui(700, 34)); stepBadge(i + 1, 400 + i * 360 - measure(s, F.ui(700, 34)) / 2 - 40, 770, true, k, 24); });
      stamp("PLAYER MUST NOTICE FIRST", CX, 860, C.red, seg(t, wt("a3", "first") - 0.2, wt("a3", "first") + 0.1), -0.03, 40);
    } });
  scene({ at: "a4", sec: 1, bg: "cream", mood: 3, head: ["THEN:", "FIXED RULES."],
    sfx: () => [[wt("a4", "rules"), "drawer"], [wt("a4", "flagged", 0.9), "alert"], [wt("a5", "context", 0.9), "stamp"]],
    draw: (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      ctx.save(); ctx.translate(...boil(t, 81, 2));
      pcard(CX, 560, 1000, 320, 0.01, "#2E3440", 16, p);
      const code = ["IF deposits_24h > £1,000", "THEN flag_player()", "ELSE do_nothing()"];
      code.forEach((s, i) => txt(s, 330, 490 + i * 62, F.mono(44), i === 1 ? C.yellow : "#E9E1D4", "left", pop(t, S.t0 + 0.3 + i * 0.3, 0.3)));
      ctx.restore();
      strip("example rule", 1150, 410, 24, C.ink2, C.note, 0.03, p, F.ui(600, 24));
      stamp("BLIND TO CONTEXT", CX, 820, C.red, seg(t, wt("a5", "context") - 0.2, wt("a5", "context") + 0.1), -0.05, 56);
    } });
  scene({ at: "a6", sec: 1, bg: "cream", mood: 3, head: ["THE RULE CATCHES", "THE WRONG ONE."],
    sfx: () => [[wt("a6", "£5,000"), "pop"], [wt("a7", "£40"), "pop"], [wt("a7", "loss"), "tick"], [wt("a8", "wrong", 0.9), "hit"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), b = pop(t, t0("a7") - 0.2, 0.35), v = seg(t, wt("a8", "catches") - 0.2, wt("a8", "wrong") + 0.2);
      ctx.save(); ctx.translate(...boil(t, 91, 2));
      pcard(430, 600, 560, 460, -0.02, C.card, 18, a);
      txt("HIGH ROLLER", 430, 430, F.ui(700, 32), C.ink2, "center", a);
      title("£5,000", 430, 560, 110, C.yellow, "center", a);
      txt("one deposit · plays within budget", 430, 620, F.ui(600, 26), C.ink2, "center", a);
      pcard(1080, 600, 560, 460, 0.02, C.card, 18, b);
      txt("STUDENT", 1080, 430, F.ui(700, 32), C.ink2, "center", b);
      for (let i = 0; i < 5; i++) { const k = pop(t, wt("a7", "five") - 0.3 + i * 0.18, 0.3); strip("£40", 900 + i * 90, 520, 34, C.ink, C.note, (rnd(i) - 0.5) * 0.15, k * b, F.ui(700, 34)); }
      txt("5× in one night, each after a loss", 1080, 620, F.ui(600, 26), C.ink2, "center", b);
      ctx.restore();
      stamp("FLAGGED", 430, 740, C.red, v, -0.1, 52); cross(600, 420, 50, v);
      stamp("IGNORED", 1080, 740, C.green, v, 0.08, 52); check(1250, 420, 0.9, C.green, v);
      strip("examples", CX, 860, 24, C.ink2, C.note, 0, a, F.ui(600, 24));
    } });
  scene({ at: "a9", sec: 1, bg: "cream", mood: 3, head: ["RULES FIRE", "TOO LATE."],
    sfx: () => [[t0("a9"), "drain"], [wt("a9", "triggers"), "alert"], [wt("a9", "gone", 0.9), "stamp"]],
    draw: (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35), d = inOut(seg(t, S.t0 + 0.2, wt("a9", "triggers")));
      ctx.save(); ctx.translate(...boil(t, 101, 2));
      pcard(CX, 590, 1100, 360, 0, C.card, 18, p);
      txt("BALANCE", 260, 470, F.ui(700, 28), C.ink2, "left", p);
      rr(260, 500, 1000 * (1 - d * 0.95), 80, 12); pfill(C.green, 0.5);
      dashed(310, 470, 310, 720, C.red, 5, p); txt("hard limit", 320, 712, F.ui(700, 24), C.red, "left", p);
      ctx.restore();
      strip("example", 1230, 440, 22, C.ink2, C.note, 0.03, p, F.ui(600, 22));
      stamp("MONEY ALREADY GONE", CX, 830, C.red, seg(t, wt("a9", "gone") - 0.2, wt("a9", "gone") + 0.1), -0.04, 52);
    } });
  scene({ at: "a10", sec: 1, bg: "cream", mood: 4, head: T.regHead || ["2026: SPOT RISK", "EARLY."],
    sfx: () => [[t0("a10"), "drawer"], [wt("a10", "", 0.5), "pop"], [wt("a11", "", 0.3), "pop"], [wt("a12", "early", 0.9), "stamp"]],
    draw: (t, S) => {
      const regs = T.regs || [];
      regs.forEach((r, i) => {
        const k = pop(t, lerp(t0("a10"), t1("a11"), i / regs.length) - 0.1, 0.35), x = 330 + i * 425;
        ctx.save(); ctx.translate(...boil(t, 111 + i, 2));
        pcard(x, 590, 390, 400, (i - 1) * 0.03, C.card, 18, k);
        txt(r[0], x, 450, F.title(48), C.ink, "center", k);
        txt(r[1], x, 490, F.ui(600, 22), C.ink2, "center", k);
        (r[2] || []).forEach((s, j) => txt(s, x, 560 + j * 40, F.ui(600, 27), C.ink, "center", k));
        ctx.restore();
      });
      stamp("PREDICT, DON'T REACT", CX, 835, C.red, seg(t, wt("a12", "early") - 0.2, wt("a12", "early") + 0.1), -0.03, 46);
      if (T.regSrc) SRC(T.regSrc, pop(t, S.t0, 0.4));
    } });

  // ---- ACT 2 ----
  const PIPE = ["EVENTS", "FEATURES", "MODEL", "RISK SCORE", "ACTION"];
  function pipeline(cx, cy, scale, lit, t, a = 1, litAll = -1) {
    const bw = 210 * scale, gap = 52 * scale, x0 = cx - (5 * bw + 4 * gap) / 2 + bw / 2;
    PIPE.forEach((s, i) => {
      const x = x0 + i * (bw + gap), on = i === lit || i <= litAll;
      ctx.save(); ctx.translate(...boil(t, 121 + i, 1.5 * scale));
      pcard(x, cy, bw, 110 * scale, 0, on ? C.note : C.card, 14 * scale, a);
      stepBadge(i + 1, x - bw / 2 + 4, cy - 55 * scale + 4, on, a, 22 * scale);
      txt(s, x, cy + 12 * scale, F.ui(700, Math.round(30 * scale)), on ? C.red : C.ink3, "center", a);
      ctx.restore();
      if (i < 4) arrow(x + bw / 2 + 6, cy, x + bw / 2 + gap - 6, cy, t + i * 0.3, a, on || i < litAll, C.ink, 5 * scale);
    });
  }
  const mini = (t, lit) => pipeline(CX, 330, 0.62, lit, t, 1);
  scene({ at: "b1", sec: 2, bg: "cream", mood: 4, head: ["OPEN THE HOOD:", "A 5-STEP PIPELINE."],
    sfx: () => ["Events", "Features", "Model", "Risk", "action"].map((w) => [wt("b2", w), "pop"]),
    draw: (t, S) => {
      const words = ["Events", "Features", "Model", "Risk", "action"];
      let lit = -1; words.forEach((w, i) => { if (t >= wt("b2", w) - 0.1) lit = i; });
      pipeline(CX, 600, 1.0, -1, t, pop(t, S.t0 + 0.05, 0.4), lit);
      strip("almost every system works this way", CX, 800, 30, C.ink, C.note, -0.01, pop(t, S.t0 + 0.4, 0.35), F.ui(600, 30));
    } });
  scene({ at: "b3", sec: 2, bg: "cream", mood: 4, head: ["STEP 1:", "EVENTS."],
    sfx: () => [[wt("b4", "spin"), "tick"], [wt("b4", "bet"), "tick"], [wt("b4", "deposit"), "tick"], [wt("b5", "real", 0.6), "grains", 1.0], [wt("b6", "412"), "hit"]],
    draw: (t, S) => {
      mini(t, 0);
      const p = pop(t, S.t0 + 0.05, 0.35);
      ctx.save(); ctx.translate(...boil(t, 131, 2));
      pcard(560, 640, 760, 440, -0.01, "#2E3440", 16, p);
      const names = ["bet_placed", "spin", "deposit", "session_start", "limit_changed", "withdrawal_cancelled", "login", "bet_placed", "spin"];
      ctx.save(); rr(190, 430, 740, 420, 16); ctx.clip();
      const sp = 3.2, off = (t * sp) % 1, base = Math.floor(t * sp);
      for (let i = -1; i < 9; i++) {
        const nm = names[(base + i + 9 * 5) % names.length], y = 470 + (i + 1 - off) * 46, ts = (1 + ((base + i) % 59)).toString().padStart(2, "0");
        txt("01:47:" + ts + "  " + nm, 220, y, F.mono(28), nm.includes("withdrawal") ? "#FF8A73" : "#B9E7C9", "left", p);
      }
      ctx.restore(); ctx.restore();
      const g = expOut(seg(t, wt("b6", "Alex") - 0.2, wt("b6", "412") + 0.4));
      ctx.save(); ctx.translate(...boil(t, 132, 2));
      pcard(1180, 600, 380, 360, 0.03, C.card, 18, pop(t, t0("b6") - 0.3, 0.35));
      txt("ALEX TONIGHT", 1180, 480, F.ui(700, 28), C.ink2, "center", g > 0 ? 1 : 0);
      title(String(Math.round(412 * g)), 1180, 640, 130, C.red, "center", g > 0 ? 1 : 0);
      txt("events", 1180, 700, F.ui(700, 34), C.ink, "center", g > 0 ? 1 : 0);
      ctx.restore();
      strip("streamed in real time", 560, 890, 28, C.ink, C.note, 0.02, pop(t, wt("b5", "real") - 0.2, 0.35), F.ui(700, 28));
      if (t > t0("b6") - 0.3) ILLU(1, 1180, 830);
    } });
  scene({ at: "b7", sec: 2, bg: "cream", mood: 4, head: ["STEP 2:", "FEATURES."],
    sfx: () => [[wt("b8", "nothing"), "tick"], [wt("b9", "features"), "drawer"], [wt("b9", "harm", 0.9), "pop"]],
    draw: (t, S) => {
      mini(t, 1);
      const p = pop(t, S.t0 + 0.05, 0.35);
      ctx.save(); ctx.globalAlpha = clamp(p);
      poly([[560, 450], [950, 450], [800, 650], [710, 650]]); pfill(C.amber, 1);
      rr(710, 650, 90, 120, 6); pfill("#D88A2A", 0.6);
      ctx.restore();
      const evs = ["deposit", "bet_placed", "spin", "withdrawal_cancelled", "login"];
      for (let i = 0; i < 6; i++) { const ph = (t * 0.6 + i / 6) % 1; strip(evs[i % 5], lerp(260, 740, ph), lerp(420, 520, ph * ph), 22, "#E9E1D4", "#3E4656", (rnd(i) - 0.5) * 0.3, clamp((1 - ph) * 3) * p, F.mono(22)); }
      const outs = ["Loss chasing", "Night play", "Reversed withdrawal", "Bet escalation", "Deposit frequency"];
      outs.forEach((s, i) => { const k = pop(t, wt("b9", "features") + i * 0.35, 0.35); strip(s, 1120 + (i % 2) * 40, 440 + i * 85, 30, C.ink, C.card, (rnd(i * 3) - 0.5) * 0.06, k, F.ui(700, 30)); });
      arrow(830, 720, 960, 640, t, pop(t, wt("b9", "features"), 0.35));
      strip("measurable signals linked to harm", CX, 860, 28, C.red, C.note, -0.01, pop(t, wt("b9", "harm") - 0.3, 0.35), F.ui(700, 28));
    } });
  const FEATS = [["LOSS CHASING", "deposit again minutes after losing", "b10"], ["REVERSED WITHDRAWALS", "cash out, then cancel", "b11"], ["BET ESCALATION", "stakes creep up", "b12"],
    ["TIME", "long sessions, late nights", "b13"], ["PAYMENTS", "declines, new card mid-session", "b14"], ["TOOL BEHAVIOUR", "limits raised or removed", "b15"]];
  scene({ at: "b10", sec: 2, bg: "cream", mood: 5, head: ["SIX SIGNALS", "LINKED TO HARM."],
    sfx: () => FEATS.map((f) => [t0(f[2]), "pop"]),
    draw: (t, S) => {
      mini(t, 1);
      FEATS.forEach(([h, s, id], i) => {
        const k = pop(t, t0(id) - 0.2, 0.35), x = 325 + (i % 3) * 440, y = 530 + Math.floor(i / 3) * 215;
        const on = t >= t0(id) - 0.2 && (i === 5 || t < t0(FEATS[i + 1][2]) - 0.2);
        ctx.save(); ctx.translate(...boil(t, 141 + i, 2)); const sc = on ? 1.06 : 1; ctx.translate(x, y); ctx.scale(sc, sc); ctx.translate(-x, -y);
        pcard(x, y, 400, 180, (rnd(i * 7) - 0.5) * 0.04, on ? C.note : C.card, 16, k);
        stepBadge(i + 1, x - 200, y - 90, on, k, 22);
        txt(h, x, y - 8, F.title(36), on ? C.red : C.ink, "center", k);
        txt(s, x, y + 40, F.ui(600, 24), C.ink2, "center", k);
        ctx.restore();
      });
    } });
  scene({ at: "b16", sec: 2, bg: "cream", mood: 5, head: ["SMALL MARKERS.", "ONE PATTERN."],
    sfx: () => [[t0("b16"), "drawer"], [wt("b17", "harmless"), "tick"], [wt("b17", "pattern"), "chime"]],
    draw: (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(...boil(t, 151, 2));
      rr(520, 420, 380, 440, 40); ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = "#B9C7CC"; ctx.stroke();
      rr(560, 390, 300, 50, 12); pfill("#9AA6B2", 0.5);
      const n = Math.floor(18 * seg(t, S.t0 + 0.3, t1("b17") - 0.5));
      const lab = ["loss chase", "stake swing", "cancel w/d", "late night", "decline", "limit ↑"];
      for (let i = 0; i < n; i++) { const fy = 830 - Math.floor(i / 4) * 64, fx = 600 + (i % 4) * 75 + (Math.floor(i / 4) % 2) * 30; const drop = seg(t, S.t0 + 0.3 + i * 0.3, S.t0 + 0.6 + i * 0.3); coinNug(fx, lerp(380, fy, drop), 32, i < 6 ? lab[i] : "", 1); }
      ctx.restore();
      txt(T.nugQuote || "", 1150, 520, F.ui(700, 34), C.ink, "center", pop(t, S.t0 + 0.3, 0.35));
      strip("one marker: harmless", 1150, 640, 30, C.ink, C.card, 0.02, pop(t, wt("b17", "harmless") - 0.2, 0.35), F.ui(700, 30));
      strip("the pile: the signal", 1150, 720, 34, "#FFFFFF", C.red, -0.02, pop(t, wt("b17", "pattern") - 0.2, 0.35), F.ui(700, 34));
      if (T.nugSrc) SRC(T.nugSrc, p);
    } });
  scene({ at: "b18", sec: 2, bg: "cream", mood: 4, head: ["STEP 3:", "THE MODEL."],
    sfx: () => [[wt("b19", "machine-learning"), "pop"], [wt("b20", "Tree-based"), "grains", 1.4], [wt("b20", "explain", 0.9), "pop"]],
    draw: (t, S) => {
      mini(t, 2);
      const g = seg(t, wt("b20", "Tree-based") - 0.3, wt("b20", "forests") + 1.2);
      tree(CX, 520, 1.15, pop(t, S.t0 + 0.1, 0.35), clamp(seg(t, S.t0 + 0.2, S.t0 + 1.4)));
      for (let i = 0; i < 6; i++) { const x = 300 + i * 180 + (i > 2 ? 0 : 0), k = clamp(g * 6 - i); if (Math.abs(x - CX) < 60) continue; tree(x, 700, 0.6, k, k, [C.green, C.teal, C.blue][i % 3]); }
      strip("tree-based models: random forests, gradient boosting", CX, 830, 28, C.ink, C.note, -0.01, pop(t, wt("b20", "Tree-based") - 0.2, 0.35), F.ui(700, 28));
      strip("accurate on table data · explainable", CX, 885, 26, C.red, C.card, 0.01, pop(t, wt("b20", "explain") - 0.3, 0.35), F.ui(700, 26));
    } });
  scene({ at: "b21", sec: 2, bg: "cream", mood: 4, head: ["SEQUENCE MODELS:", "ORDER MATTERS."],
    sfx: () => [[t0("b21"), "drawer"], [wt("b22", "loss"), "alert"], [wt("b22", "morning", 0.9), "pop"]],
    draw: (t, S) => {
      mini(t, 2);
      const toks = ["login", "bet", "bet", "LOSS", "DEPOSIT", "bet ↑", "LOSS", "DEPOSIT"];
      toks.forEach((s, i) => { const k = pop(t, S.t0 + 0.2 + i * 0.22, 0.3); strip(s, 230 + i * 150, 500, 30, /LOSS|DEP/.test(s) ? "#FFFFFF" : C.ink, /LOSS/.test(s) ? C.ink : /DEP/.test(s) ? C.red : C.card, (rnd(i) - 0.5) * 0.06, k, F.ui(700, 30)); });
      arrow(160, 560, 1350, 560, t, pop(t, S.t0 + 0.2, 0.35), true, C.ink2, 5);
      txt("read like a sentence →", 1350, 610, F.ui(600, 26), C.ink2, "right", pop(t, S.t0 + 0.6, 0.35));
      const a = pop(t, wt("b22", "deposit") - 0.2, 0.35), b = pop(t, wt("b22", "different") - 0.2, 0.35);
      ctx.save(); ctx.translate(...boil(t, 161, 2));
      pcard(480, 760, 520, 150, -0.02, C.note, 14, a); txt("LOSS → DEPOSIT 30 s later", 480, 750, F.ui(700, 30), C.red, "center", a); txt("example · risky", 480, 795, F.ui(600, 24), C.ink2, "center", a);
      pcard(1060, 760, 520, 150, 0.02, C.card, 14, b); txt("LOSS → DEPOSIT next morning", 1060, 750, F.ui(700, 30), C.ink, "center", b); txt("example · different meaning", 1060, 795, F.ui(600, 24), C.ink2, "center", b);
      ctx.restore();
    } });
  scene({ at: "b23", sec: 2, bg: "rose", mood: 3, head: ["THE HARD PART:", "LABELS."],
    sfx: () => [[wt("b23", "Labels", 0.9), "hit"], [wt("b25", "proxies"), "pop"], [wt("b25", "contacted"), "pop"], [wt("b26", "noisy"), "grains", 0.8]],
    draw: (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      ctx.save(); ctx.translate(...boil(t, 171, 2));
      pcard(CX, 470, 780, 170, -0.02, C.card, 18, p);
      title("GROUND TRUTH = ???", CX, 505, 84, C.red, "center", p);
      ctx.restore();
      cross(500, 660, 40, seg(t, wt("b25", "diagnoses") - 0.1, wt("b25", "diagnoses") + 0.3));
      strip("medical diagnosis", 500, 660, 30, C.ink3, C.card2, -0.02, pop(t, wt("b25", "medical") - 0.3, 0.35), F.ui(700, 30));
      const pr = [["self-excluded later", wt("b25", "self-excluded")], ["contacted support about harm", wt("b25", "contacted")]];
      pr.forEach(([s, at], i) => { const k = pop(t, at - 0.2, 0.35); const jit = t > wt("b26", "noisy") - 0.2 ? (rnd(Math.floor(t * 14) + i) - 0.5) * 10 : 0; strip("proxy: " + s, 1030 + jit, 640 + i * 90, 30, C.ink, C.note, (i - 0.5) * 0.05, k, F.ui(700, 30)); });
      stamp("NOISY", CX, 850, C.red, seg(t, wt("b26", "noisy") - 0.2, wt("b26", "noisy") + 0.1), -0.06, 60);
    } });
  scene({ at: "b27", sec: 2, bg: "cream", mood: 4, head: ["COMPARED WITH", "YOUR OWN BASELINE."],
    sfx: () => [[wt("b27", "baseline"), "pop"], [wt("b28", "normally"), "tick"], [wt("b28", "is.", 0.95), "hit"]],
    draw: (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35), base = 850;
      ctx.save(); ctx.translate(...boil(t, 181, 2));
      for (let i = 0; i < 9; i++) { const k = pop(t, S.t0 + 0.2 + i * 0.12, 0.3); const h = 26 + rnd(i) * 10; rr(240 + i * 90, base - h * k, 60, h * k, 8); pfill(C.blue, 0.4); }
      txt("Alex's usual stakes: ~£5", 600, base + 44, F.ui(700, 28), C.ink2, "center", p);
      const g = expOut(seg(t, wt("b28", "normally") - 0.5, wt("b28", "is.", 0.95)));
      rr(1100, base - 420 * g, 120, 420 * g, 10); pfill(C.red, 0.8);
      ctx.restore();
      title("£" + Math.round(lerp(5, 100, g)), 1160, base - 420 * g - 20, 70, C.yellow, "center", g > 0.02 ? 1 : 0);
      txt("tonight", 1160, base + 44, F.ui(700, 28), C.ink, "center", g > 0.02 ? 1 : 0);
      dashed(220, base - 32, 1300, base - 32, C.ink2, 4, p); txt("his baseline", 230, base - 48, F.ui(600, 22), C.ink2, "left", p);
      ILLU(1, 1180, 330);
    } });
  scene({ at: "b29", sec: 2, bg: "cream", mood: 4, head: ["STEP 4:", "THE RISK SCORE."],
    sfx: () => [[t0("b29"), "grains", 1.0], [wt("b31", "top"), "pop"], [wt("b31", "reasons"), "pop"], [wt("b31", "score", 0.9), "pop"]],
    draw: (t, S) => {
      mini(t, 3);
      const v = 0.87 + 0.025 * Math.sin(t * 1.3) - 0.3 * (1 - inOut(seg(t, S.t0, S.t0 + 1.5)));
      gauge(520, 740, 250, v, pop(t, S.t0 + 0.05, 0.35));
      const rs = ["Reversed withdrawal ×2", "Deposits after loss ×4", "Play after 1 a.m."];
      const k0 = pop(t, wt("b31", "top") - 0.3, 0.35);
      ctx.save(); ctx.translate(...boil(t, 191, 2)); pcard(1110, 640, 520, 380, 0.02, C.card, 16, k0);
      txt("WHY: TOP REASONS", 1110, 500, F.ui(700, 30), C.red, "center", k0);
      rs.forEach((s, i) => { const k = pop(t, wt("b31", "top") + i * 0.4, 0.3); stepBadge(i + 1, 900, 580 + i * 80, true, k, 22); txt(s, 940, 590 + i * 80, F.ui(700, 30), C.ink, "left", k); });
      ctx.restore();
      strip("“the AI said so” is not an answer", 520, 880, 28, C.ink, C.note, -0.02, pop(t, wt("b31", "said") - 0.3, 0.35), F.ui(700, 28));
      ILLU(1, 1110, 860);
    } });
  scene({ at: "b32", sec: 2, bg: "cream", mood: 4, head: T.gsHead || ["STEP 5:", "HUMANS IN THE LOOP."],
    sfx: () => [[wt("b32", "loop", 0.9), "pop"], [t0("b34"), "drawer"], [t0("b35"), "hit"], [t0("b36"), "pop"]],
    draw: (t, S) => {
      mini(t, 4);
      const p = pop(t, S.t0 + 0.05, 0.35);
      server(330, 620, 260, 300, "MODEL", t, p);
      arrow(480, 620, 610, 620, t, p);
      const roles = T.gsRoles || ["PSYCHOLOGIST", "RESEARCHER", "REVIEWER"];
      roles.forEach((s, i) => profileCard(830, 470 + i * 120, 400, 100, s, "reviews patterns · retrains", pop(t, wt("b33", "alone") + i * 0.25, 0.35)));
      arrow(1040, 600, 1100, 600, t, pop(t, t0("b34"), 0.35));
      const k = pop(t, t0("b34") - 0.2, 0.35);
      ctx.save(); ctx.translate(...boil(t, 201, 2));
      pcard(1250, 520, 300, 220, 0.03, C.note, 16, k);
      txt(T.gsName || "", 1250, 470, F.title(40), C.ink, "center", k);
      txt(T.gsVendor || "", 1250, 510, F.ui(600, 24), C.ink2, "center", k);
      ctx.restore();
      if (T.gsStat) { const ks = pop(t, t0("b35") - 0.2, 0.35); seal(1250, 720, 110, T.gsStat[0], T.gsStat[1], t, ks, 58); strip(T.gsStat[2], 1250, 860, 24, C.ink, C.note, 0.02, ks, F.ui(700, 24)); }
      if (T.bsName) strip(T.bsName, 640, 850, 30, "#FFFFFF", C.ink, -0.02, pop(t, t0("b36") - 0.2, 0.35), F.ui(700, 30));
      if (T.gsSrc) SRC(T.gsSrc, k);
    } });

  // ---- ACT 3 ----
  const LADDER = [["NUDGE", "reality check pop-up", "d3"], ["FRICTION", "cool-off pause · set a limit", "d4"], ["HUMAN CONTACT", "a trained agent calls", "d5"], ["HARD STOP", "deposits blocked · referral", "d6"]];
  function ladder(lit, t, a = 1) {
    LADDER.forEach(([h, s], i) => {
      const x = 260 + i * 300, y = 800 - i * 110, on = i <= lit;
      ctx.save(); ctx.translate(...boil(t, 211 + i, 1.5));
      rr(x - 140, y, 280, 880 - y + 0, 8); ctx.globalAlpha *= clamp(a); pfill(on ? [C.green, C.amber, C.terra, C.red][i] : C.creamDk, 1);
      txt(h, x, y + 46, F.title(36), "#FFFFFF", "center", a);
      txt(s, x, y + 82, F.ui(600, 20), "#FFFFFF", "center", a * (on ? 1 : 0.7));
      ctx.restore();
    });
  }
  scene({ at: "d1", sec: 3, bg: "cream", mood: 8, head: ["ALEX IS AT 0.87.", "WHAT HAPPENS NOW?"],
    sfx: () => [[wt("d1", "now", 0.9), "pop"], [wt("d2", "ladder"), "drawer"], [wt("d2", "rises", 0.9), "tick"]],
    draw: (t, S) => {
      gauge(400, 520, 130, 0.87 + 0.02 * Math.sin(t * 1.5), pop(t, S.t0 + 0.05, 0.35));
      const a = pop(t, wt("d2", "ladder") - 0.2, 0.4);
      ladder(Math.floor(seg(t, wt("d2", "ladder"), t1("d2")) * 4) - 1, t, a);
      ILLU(1, 400, 330);
    } });
  scene({ at: "d3", sec: 3, bg: "cream", mood: 8, head: ["THE INTERVENTION", "LADDER."],
    sfx: () => LADDER.map((l) => [t0(l[2]), "pop"]),
    draw: (t, S) => {
      let lit = 0; LADDER.forEach((l, i) => { if (t >= t0(l[2]) - 0.2) lit = i; });
      ladder(lit, t, 1);
      const cardTxt = [["“You've been playing for 2 hours", "and are down £180.”"], ["Pause: next deposit in 15 min", "· Set a deposit limit?"], ["Safer-gambling team:", "“Can we talk?”"], ["Deposits blocked.", "Support services referral."]][lit];
      const k = pop(t, t0(LADDER[lit][2]) - 0.2, 0.35);
      ctx.save(); ctx.translate(...boil(t, 221, 2));
      pcard(560, 430, 560, 170, -0.02, C.note, 16, k);
      txt(cardTxt[0], 560, 420, F.ui(700, 28), C.ink, "center", k); txt(cardTxt[1], 560, 462, F.ui(700, 28), C.ink, "center", k);
      ctx.restore();
      strip("examples", 560, 540, 22, C.ink2, C.card, 0.02, k, F.ui(600, 22));
    } });
  scene({ at: "d7", sec: 3, bg: "cream", mood: 8, head: ["NEW LAYER:", "GENERATIVE AI."],
    sfx: () => [[wt("d8", "language"), "tick"], [wt("d8", "tailored"), "pop"], [wt("d9", "land", 0.9), "chime"]],
    draw: (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      const msg = "Hey Alex, quick check-in. Want to take a 24-hour break?";
      const n = Math.floor(msg.length * seg(t, wt("d8", "language"), wt("d8", "moment", 0.9)));
      phone(560, 610, 340, 600, -0.03, p, (w, h) => {
        txt("1:52 a.m.", 0, -h / 2 + 70, F.ui(700, 24), C.ink2, "center");
        rr(-w / 2 + 22, -h / 2 + 110, w - 44, 200, 22); pfill("#FFFFFF", 0.5, 0.04);
        const words = msg.slice(0, n).split(" "); let line = "", ly = -h / 2 + 156;
        words.forEach((wd) => { if (measure(line + wd, F.ui(600, 26)) > w - 80) { txt(line, -w / 2 + 40, ly, F.ui(600, 26), C.ink); ly += 36; line = ""; } line += wd + " "; });
        txt(line, -w / 2 + 40, ly, F.ui(600, 26), C.ink);
        const b = seg(t, wt("d8", "moment"), wt("d8", "moment") + 0.4);
        rr(-w / 2 + 22, 40, w - 44, 70, 35); ctx.save(); ctx.globalAlpha *= b; pfill(C.green, 0.3, 0.05); ctx.restore(); txt("Take a break", 0, 84, F.ui(700, 28), "#FFFFFF", "center", b);
        rr(-w / 2 + 22, 130, w - 44, 70, 35); ctx.save(); ctx.globalAlpha *= b; pfill(C.creamDk, 0.3, 0.05); ctx.restore(); txt("I'm fine", 0, 174, F.ui(700, 28), C.ink, "center", b);
      });
      server(1120, 560, 280, 300, "LANGUAGE MODEL", t, pop(t, wt("d8", "language") - 0.3, 0.35), C.lilac);
      arrow(970, 600, 760, 600, t, pop(t, wt("d8", "language"), 0.35));
      ["their language", "their tone", "the right moment"].forEach((s, i) => strip(s, 1120, 760 + i * 52, 26, C.ink, C.note, (i - 1) * 0.03, pop(t, wt("d8", "tailored") + i * 0.4, 0.3), F.ui(700, 26)));
      ILLU(1, 860, 330);
    } });
  scene({ at: "d10", sec: 3, bg: "cream", mood: 8, head: ["THE HARD PART:", "CALIBRATION."],
    sfx: () => [[wt("d11", "many"), "tick"], [wt("d12", "few"), "tick"], [wt("d12", "hurt", 0.9), "alert"], [wt("d13", "recall", 0.9), "pop"]],
    draw: (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      let tilt = Math.sin(t * 1.4) * 0.05;
      if (t > wt("d11", "many") - 0.2 && t < t0("d12")) tilt = -0.16 + Math.sin(t * 3) * 0.02;
      if (t >= t0("d12") && t < t0("d13")) tilt = 0.16 + Math.sin(t * 3) * 0.02;
      ctx.save(); ctx.globalAlpha = clamp(p);
      poly([[CX - 30, 840], [CX + 30, 840], [CX + 10, 470], [CX - 10, 470]]); pfill("#8A6A55", 1);
      ctx.translate(CX, 470); ctx.rotate(tilt);
      rr(-440, -12, 880, 24, 10); pfill("#8A6A55", 0.8);
      [-1, 1].forEach((s) => { ctx.save(); ctx.translate(s * 420, 0); ctx.rotate(-tilt); ctx.strokeStyle = C.ink2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-100, 140); ctx.moveTo(0, 0); ctx.lineTo(100, 140); ctx.stroke();
        rr(-150, 140, 300, 40, 18); pfill(C.amber, 0.6); txt(s < 0 ? "PLAYER PROTECTION" : "CUSTOMER EXPERIENCE", 0, 240, F.ui(700, 28), C.ink, "center"); ctx.restore(); });
      ctx.restore();
      strip("flag too many → healthy players leave", 430, 340, 26, C.ink, C.note, -0.02, pop(t, wt("d11", "many") - 0.2, 0.35), F.ui(700, 26));
      strip("flag too few → fines, and harm", 1090, 340, 26, "#FFFFFF", C.red, 0.02, pop(t, wt("d12", "few") - 0.2, 0.35), F.ui(700, 26));
      strip("PRECISION  vs  RECALL", CX, 880, 36, C.ink, C.card, 0, pop(t, wt("d13", "precision") - 0.2, 0.35), F.title(36));
    } });
  scene({ at: "d14", sec: 3, bg: "rose", mood: 8, head: ["A SCORE IS", "JUST A NUMBER."],
    sfx: () => [[t0("d14"), "drawer"], [wt("d15", "number"), "hit"], [wt("d15", "after"), "pop"]],
    draw: (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      ctx.save(); ctx.translate(...boil(t, 231, 2));
      pcard(CX, 480, 1100, 230, -0.015, C.card, 18, p);
      title("“", 270, 520, 160, C.red, "center", p);
      (T.gliQuote || []).forEach((s, i) => txt(s, CX + 20, 460 + i * 48, F.ui(700, 36), C.ink, "center", p));
      txt(T.gliWho || "", CX + 20, 570, F.ui(600, 24), C.ink2, "center", p);
      ctx.restore();
      const k = pop(t, wt("d15", "number") - 0.3, 0.35), k2 = pop(t, wt("d15", "after") - 0.3, 0.35);
      title("0.87", 470, 780, 110, C.yellow, "center", k);
      arrow(620, 750, 860, 750, t, k2);
      strip("WHAT YOU DO NEXT", 1100, 750, 44, "#FFFFFF", C.green, -0.02, k2, F.title(44));
      if (T.gliSrc) SRC(T.gliSrc, p);
    } });

  // ---- ACT 4 ----
  scene({ at: "e1", sec: 4, bg: "night", mood: 7, head: ["SAME DATA.", "DIFFERENT GOAL."],
    sfx: () => [[t0("e1"), "freeze", 0.6], [wt("e2", "Loss"), "tick"], [wt("e2", "Late-night"), "tick"], [wt("e2", "escalation"), "tick"], [wt("e3", "engagement"), "hit"]],
    draw: (t, S) => {
      const fl = inOut(seg(t, wt("e3", "engagement") - 0.4, wt("e3", "engagement") + 0.6));
      ctx.save(); ctx.translate(560, 640); ctx.rotate(fl * Math.PI); ctx.translate(-560, -640);
      gauge(560, 700, 240, 0.87, pop(t, S.t0 + 0.05, 0.35), "RISK SCORE", 0);
      ctx.restore();
      if (fl > 0.5) { ctx.save(); ctx.translate(560, 640); ctx.rotate(Math.PI * (fl - 1)); ctx.translate(-560, -640); gauge(560, 700, 240, 0.87, 1, "VALUE SCORE", 1); ctx.restore(); }
      [["loss chasing", "Loss"], ["late-night play", "Late-night"], ["bet escalation", "escalation"]].forEach(([s, w], i) => strip(s, 1170, 460 + i * 90, 32, C.ink, C.card, (i - 1) * 0.03, pop(t, wt("e2", w) - 0.2, 0.3), F.ui(700, 32)));
      strip("same inputs → harm model AND value model", 1100, 760, 26, "#FFFFFF", C.red, 0.01, pop(t, wt("e3", "same") - 0.2, 0.35), F.ui(700, 26));
    } });
  scene({ at: "e4", sec: 4, bg: "night", mood: 7, head: ["SAME SCORE.", "TWO ACTIONS."],
    sfx: () => [[wt("e5", "break"), "chime"], [wt("e5", "bonus"), "alert"], [wt("e6", "incentives"), "stamp"]],
    draw: (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      [[420, "OFFER A BREAK", C.green, wt("e5", "break")], [1090, "SEND A BONUS AT 2 A.M.", C.red, wt("e5", "bonus")]].forEach(([x, s, col, at], i) => {
        ctx.save(); ctx.translate(...boil(t, 241 + i, 2));
        pcard(x, 460, 300, 110, 0, C.card, 14, p); title("0.87", x, 490, 60, C.yellow, "center", p);
        arrow(x, 525, x, 640, t + i * 0.5, p);
        const k = pop(t, at - 0.2, 0.35);
        pcard(x, 720, 520, 130, (i - 0.5) * 0.04, col, 16, k); txt(s, x, 732, F.title(44), "#FFFFFF", "center", k);
        ctx.restore();
      });
      txt("“highly engaged”", 1090, 830, F.ui(700, 28), "#E9E1D4", "center", pop(t, wt("e5", "engaged") - 0.2, 0.35));
      stamp("THE INCENTIVES DECIDE", CX, 880, C.yellow, seg(t, wt("e6", "incentives") - 0.2, wt("e6", "incentives") + 0.1), -0.03, 44);
      ILLU(1, CX, 330);
    } });
  scene({ at: "e7", sec: 4, bg: "night", mood: 7, head: T.lawHead || ["LAWSUITS:", "ALLEGATIONS, NOT FINDINGS."],
    sfx: () => [[t0("e7"), "drawer"], [t0("e8"), "drawer"]],
    draw: (t, S) => {
      (T.laws || []).forEach((l, i) => {
        const k = pop(t, t0(i ? "e8" : "e7") - 0.2, 0.4), x = 470 + i * 600;
        ctx.save(); ctx.translate(...boil(t, 251 + i, 2));
        pcard(x, 600, 540, 420, (i - 0.5) * 0.05, C.card, 6, k);
        txt(l[0], x, 450, F.ui(700, 26), C.red, "center", k);
        ctx.fillStyle = C.ink; ctx.save(); ctx.globalAlpha *= clamp(k); ctx.fillRect(x - 240, 470, 480, 4); ctx.restore();
        l[1].forEach((s, j) => txt(s, x, 530 + j * 46, F.title(38), C.ink, "center", k));
        (l[2] || []).forEach((s, j) => txt(s, x, 700 + j * 34, F.ui(600, 24), C.ink2, "center", k));
        ctx.restore();
      });
      if (T.lawSrc) SRC(T.lawSrc, pop(t, S.t0, 0.4));
    } });
  scene({ at: "e9", sec: 4, bg: "night", mood: 7, head: T.govHead || ["GOVERNANCE", "IS BEHIND."],
    sfx: () => [[t0("e9"), "pop"], [wt("e9", "fewer", 0.6), "hit"], [t0("e10"), "hit"]],
    draw: (t, S) => {
      (T.gov || []).forEach((g, i) => {
        const at = g[3] === "e10" ? t0("e10") : wt("e9", g[3] || "", i ? 0.6 : 0.2);
        const k = pop(t, at - 0.2, 0.4), x = 340 + i * 420;
        ctx.save(); ctx.translate(...boil(t, 261 + i, 2));
        pcard(x, 600, 380, 400, (i - 1) * 0.03, C.card, 18, k);
        title(g[0], x, 600, 120, i === 2 ? C.red : C.yellow, "center", k);
        g[1].forEach((s, j) => txt(s, x, 670 + j * 34, F.ui(700, 26), C.ink, "center", k));
        ctx.restore();
      });
      if (T.govSrc) SRC(T.govSrc, pop(t, S.t0, 0.4));
    } });
  scene({ at: "e11", sec: 4, bg: "night", mood: 6, head: ["TO PROTECT YOU WELL,", "IT HAS TO KNOW YOU WELL."],
    sfx: () => [[wt("e12", "habits"), "tick"], [wt("e12", "money"), "tick"], [wt("e12", "mood"), "tick"], [t0("e13"), "pop"]],
    draw: (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      ctx.save(); ctx.translate(...boil(t, 271, 2));
      pcard(470, 610, 520, 460, -0.02, C.card, 18, p);
      ctx.beginPath(); ctx.arc(470, 470, 56, 0, 7); ctx.save(); ctx.globalAlpha *= clamp(p); pfill("#B8B1A6", 0.2, 0.05); ctx.restore();
      [["HABITS", "habits"], ["MONEY", "money"], ["MOOD?", "mood"]].forEach(([s, w], i) => { const k = pop(t, wt("e12", w) - 0.2, 0.3); rr(260, 560 + i * 80, 420, 60, 10); ctx.save(); ctx.globalAlpha *= clamp(p); pfill(k > 0.5 ? C.note : C.card2, 0.2, 0.05); ctx.restore(); txt(s, 290, 600 + i * 80, F.ui(700, 28), C.ink, "left", p); });
      ctx.restore();
      const mx = 470 + Math.sin(t * 1.3) * 120, my = 620 + Math.cos(t * 1.1) * 90;
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.lineWidth = 14; ctx.strokeStyle = "#8A6A55"; ctx.beginPath(); ctx.arc(mx, my, 70, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(mx + 50, my + 50); ctx.lineTo(mx + 120, my + 120); ctx.lineWidth = 22; ctx.stroke(); ctx.restore();
      ["What exactly is collected?", "How long is it kept?", "Can I see my own score?"].forEach((s, i) => strip(s, 1110, 480 + i * 110, 34, C.ink, C.note, (i - 1) * 0.03, pop(t, wt("e13", ["collected", "long", "see"][i], 0.3 + i * 0.3) - 0.3, 0.35), F.ui(700, 34)));
    } });
  scene({ at: "e14", sec: 4, bg: "night", mood: 6, head: ["IT DEPENDS WHO POINTS IT,", "AND AT WHAT."],
    sfx: () => [[wt("e14", "depends"), "pop"], [wt("e14", "what.", 0.95), "chord"]],
    draw: (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      ctx.save(); ctx.globalAlpha = clamp(p);
      ctx.beginPath(); ctx.arc(CX, 640, 230, 0, 7); pfill(C.card, 1);
      const an = Math.sin(t * 0.9) * 1.1;
      ctx.translate(CX, 640); ctx.rotate(an); poly([[0, -200], [26, 0], [0, 30], [-26, 0]]); pfill(C.red, 0.5); poly([[0, 200], [20, 0], [-20, 0]]); pfill(C.ink2, 0.3);
      ctx.restore();
      strip("PROTECT", CX - 420, 640, 46, "#FFFFFF", C.green, -0.03, p, F.title(46));
      strip("SQUEEZE", CX + 420, 640, 46, "#FFFFFF", C.red, 0.03, p, F.title(46));
    } });

  // ---- ACT 5 ----
  scene({ at: "f1", sec: 5, bg: "cream", mood: 2, head: ["WATCH #1:", "CROSS-OPERATOR SIGNALS."],
    sfx: () => [[wt("f1", "watch", 0.9), "pop"], [t0("f3"), "whoosh"], [wt("f4", "Shared"), "chime"]],
    draw: (t, S) => {
      const sites = [[330, 520, "SITE A"], [760, 440, "SITE B"], [1190, 520, "SITE C"], [560, 780, "SITE D"], [980, 780, "SITE E"]];
      const sh = seg(t, wt("f4", "Shared") - 0.2, wt("f4", "Shared") + 0.8);
      sites.forEach(([x, y], i) => sites.forEach(([x2, y2], j) => { if (j > i) dashed(x, y, x2, y2, C.red, 4, sh); }));
      sites.forEach(([x, y, s], i) => { ctx.save(); ctx.translate(...boil(t, 281 + i, 2)); pcard(x, y, 250, 130, (rnd(i) - 0.5) * 0.05, C.card, 14, pop(t, S.t0 + 0.1 + i * 0.12, 0.35)); txt(s, x, y + 12, F.title(40), C.ink, "center", 1); ctx.restore(); });
      const hop = seg(t, t0("f3"), t1("f3"));
      const ax = lerp(330, 760, inOut(hop)), ay = lerp(520, 440, inOut(hop)) - 90 - Math.sin(hop * Math.PI) * 80;
      profileCard(ax, ay, 220, 70, "Alex", "", pop(t, t0("f2"), 0.35));
      stamp("FLAGGED", 330, 600, C.red, seg(t, wt("f3", "flagged") - 0.2, wt("f3", "flagged") + 0.1), -0.08, 34);
      strip("privacy-preserving sharing", CX, 885, 28, C.ink, C.note, 0, sh, F.ui(700, 28));
    } });
  scene({ at: "f5", sec: 5, bg: "cream", mood: 2, head: ["WATCH #2:", "REGULATORS RUN AI."],
    sfx: () => [[t0("f6"), "drawer"], [wt("f7", "algorithms", 0.9), "pop"]],
    draw: (t, S) => {
      for (let i = 0; i < 24; i++) { const x = 270 + (i % 8) * 140, y = 470 + Math.floor(i / 8) * 120; const k = pop(t, S.t0 + 0.1 + i * 0.04, 0.3); ctx.save(); ctx.translate(...boil(t, 291 + i, 1.5)); pcard(x, y, 110, 90, 0, C.card, 10, k); txt("licensee", x, y + 8, F.ui(600, 18), C.ink2, "center", k); ctx.restore(); }
      const sw = seg(t, t0("f6"), t1("f7"));
      const mx = lerp(270, 1250, (Math.sin(sw * Math.PI * 2 - Math.PI / 2) + 1) / 2), my = 590 + Math.sin(sw * 9) * 80;
      ctx.save(); ctx.globalAlpha = clamp(pop(t, t0("f6") - 0.2, 0.35)); ctx.lineWidth = 14; ctx.strokeStyle = "#8A6A55"; ctx.beginPath(); ctx.arc(mx, my, 90, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(mx + 64, my + 64); ctx.lineTo(mx + 140, my + 140); ctx.lineWidth = 24; ctx.stroke(); ctx.restore();
      strip("one licensee at a time  →  the whole market's data", CX, 840, 30, C.ink, C.note, -0.01, pop(t, t0("f6") + 0.6, 0.35), F.ui(700, 30));
      if (T.swSrc) SRC(T.swSrc, pop(t, t0("f6"), 0.4));
    } });
  scene({ at: "f8", sec: 5, bg: "cream", mood: 2, head: ["WATCH #3:", "AI AGENTS THAT BET."],
    sfx: () => [[t0("f9"), "pop"], [wt("f10", "watching", 0.9), "hit"]],
    draw: (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      server(330, 600, 260, 300, "AI AGENT", t, p, C.lilac);
      phone(1180, 600, 220, 380, 0.04, p, (w, h) => { txt("PLAYER", 0, -h / 2 + 70, F.ui(700, 26), C.ink2, "center"); });
      const reach = 0.5 + 0.5 * Math.sin(t * 1.6);
      arrow(470, 600, lerp(560, 640, reach), 600, t, p); arrow(1060, 600, lerp(970, 880, 1 - reach), 600, t + 0.5, p);
      ctx.save(); ctx.translate(CX, 600); const s = 1 + 0.04 * Math.sin(Math.floor(t * 12) * 0.7); ctx.scale(s, s); rr(-110, -50, 220, 100, 50); ctx.globalAlpha = clamp(p); pfill(C.red, 1); txt("PLACE BET", 0, 12, F.ui(700, 32), "#FFFFFF", "center"); ctx.restore();
      strip("whose behaviour is the model watching?", CX, 850, 32, "#FFFFFF", C.ink, -0.01, pop(t, wt("f10", "whose") - 0.2, 0.35), F.ui(700, 32));
      if (T.agentSrc) SRC(T.agentSrc, pop(t, t0("f9"), 0.4));
    } });

  // ---- OUTRO ----
  scene({ at: "g1", sec: 6, bg: "cream", mood: 9, head: ["A CHECK-IN AT 2 A.M.", "ISN'T RANDOM."],
    sfx: () => [[wt("g1", "know", 0.9), "pop"], [wt("g2", "model"), "pop"], [wt("g2", "score"), "pop"], [wt("g2", "decision"), "chime"]],
    draw: (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35), tap = seg(t, wt("g1", "know") - 0.1, wt("g1", "know") + 0.2);
      phone(400, 610, 300, 540, -0.03, p, (w, h) => {
        txt("2:00 a.m.", 0, -h / 2 + 70, F.ui(700, 24), C.ink2, "center");
        rr(-w / 2 + 20, -h / 2 + 110, w - 40, 140, 20); pfill("#FFFFFF", 0.4, 0.04);
        txt("Quick check-in.", 0, -h / 2 + 170, F.ui(700, 26), C.ink, "center"); txt("Take a break?", 0, -h / 2 + 210, F.ui(700, 26), C.ink, "center");
        ctx.save(); const sc = 1 - 0.06 * Math.sin(tap * Math.PI); ctx.scale(sc, sc); rr(-w / 2 + 20, 40, w - 40, 70, 35); pfill(tap > 0.5 ? C.green : "#7FB79A", 0.3, 0.05); txt(tap > 0.5 ? "✓ Taking a break" : "Take a break", 0, 84, F.ui(700, 26), "#FFFFFF", "center"); ctx.restore();
      });
      [["MODEL", "model"], ["SCORE", "score"], ["A DECISION", "decision"]].forEach(([s, w], i) => {
        const k = pop(t, wt("g2", w) - 0.2, 0.35), x = 760 + i * 230;
        ctx.save(); ctx.translate(...boil(t, 301 + i, 2)); pcard(x, 600, 200, 130, (i - 1) * 0.04, i === 2 ? C.note : C.card, 14, k); txt(s, x, 612, F.title(36), i === 2 ? C.red : C.ink, "center", k); ctx.restore();
        if (i < 2) arrow(x + 105, 600, x + 125, 600, t, k, false);
      });
      ILLU(1, 400, 300);
    } });
  scene({ at: "g3", sec: 6, bg: "cream", mood: 9, head: ["PLAYERS: ASK.", "OPERATORS: CHECK YOUR AIM."],
    sfx: () => [[wt("g3", "track", 0.9), "pop"], [wt("g4", "pointed", 0.9), "pop"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), b = pop(t, t0("g4") - 0.2, 0.35);
      ctx.save(); ctx.translate(...boil(t, 311, 2));
      pcard(450, 600, 560, 340, -0.03, C.card, 18, a); txt("IF YOU PLAY", 450, 490, F.ui(700, 30), C.red, "center", a);
      txt("Ask your operator", 450, 590, F.title(48), C.ink, "center", a); txt("what they track.", 450, 650, F.title(48), C.ink, "center", a);
      pcard(1070, 600, 560, 340, 0.03, C.note, 18, b); txt("IF YOU RUN A PLATFORM", 1070, 490, F.ui(700, 30), C.red, "center", b);
      txt("Which way is", 1070, 590, F.title(48), C.ink, "center", b); txt("your model pointed?", 1070, 650, F.title(48), C.ink, "center", b);
      ctx.restore();
      txt("18+ · educational, not gambling advice", CX, 850, F.ui(500, 24), C.ink2, "center", a);
    } });
  scene({ at: "g5", sec: 6, bg: "terra", mood: 10, head: ["NEXT TIME:", "DEEPFAKES VS CASINOS."],
    sfx: () => [[t0("g5"), "whoosh"], [wt("g6", "Subscribe"), "chord"]],
    draw: (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.translate(...boil(t, 321, 2));
      pcard(560, 560, 640, 360, -0.03, "#1E1A18", 14, p);
      title("DEEPFAKES VS CASINOS", 560, 540, 56, "#FFFFFF", "center", p, 580); title("HOW AI BROKE KYC", 560, 610, 56, C.yellow, "center", p, 580);
      strip("NEXT VIDEO", 380, 400, 26, "#FFFFFF", C.red, -0.05, p, F.ui(700, 26));
      ctx.restore();
      const k = pop(t, wt("g6", "Subscribe") - 0.2, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(k); ctx.translate(1110, 520); const s = 1 + 0.04 * Math.sin(Math.floor(t * 12) * 0.7); ctx.scale(s, s);
      rr(-200, -56, 400, 112, 56); pfill(C.red, 1); txt("SUBSCRIBE", 0, 14, F.title(48), "#FFFFFF", "center"); ctx.restore();
      spark(1320, 430, 30, t, C.yellow, k);
      txt("If gambling is affecting you or someone you know, free and confidential help is available.", CX, 820, F.ui(600, 24), "#FFF1E6", "center", p);
      txt("UK: National Gambling Helpline 0808 8020 133 · US: 1-800-GAMBLER", CX, 856, F.ui(600, 24), "#FFF1E6", "center", p);
    } });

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

  const SURPRISE = [0.15, wt("c5", "score", 0.9), wt("a8", "wrong", 0.9), wt("b6", "412"), wt("b26", "noisy"), wt("d12", "hurt"), wt("e3", "engagement"), wt("e6", "incentives")];
  const QUESTION = ["d1", "e13", "f10"].map((id) => [t0(id), t0(id) + 1.7]);

  // ---------- header, headline, captions ----------
  function header(t, sec) {
    ctx.save();
    ctx.save(); ctx.translate(...boil(t, 1, 1)); const bw = strip(BRAND, 0, -999, 26, C.ink, C.card, 0, 0, F.ui(700, 26)); strip(BRAND, 110 + bw / 2 + 30, 60, 26, C.ink, C.card, -0.015, 1, F.ui(700, 26), F.ui(700, 26)); ctx.restore();
    rr(110, 45, 28, 28, 6); pfill(C.amber, 0.5);
    const k = SECTIONS[sec], kw = measure(k, F.ui(600, 22)) + 11;
    strip(k, 1400 - kw / 2, 62, 22, "#FFFFFF", C.red, 0.02, 1, F.ui(600, 22));
    for (let i = 0; i < SECTIONS.length; i++) { ctx.beginPath(); ctx.arc(1460 + i * 34, 62, 10, 0, 7); pfill(i <= sec ? C.red : C.creamDk, 0.3, 0.05); }
    ctx.restore();
  }
  function headline(t, n, ts) {
    const hd = SC[n].head || ["", ""];
    const e = n === 0 ? 1 : backOut(seg(t, ts, ts + 0.4));
    [0, 1].forEach((i) => {
      const k = n === 0 ? 1 : clamp(e * 1.3 - i * 0.25);
      ctx.save(); ctx.translate(110, 0); ctx.scale(lerp(0.88, 1, k), lerp(0.88, 1, k)); ctx.translate(-110, 0);
      title(hd[i], 110, 160 + i * 88, 84, i ? C.yellow : "#FFFFFF", "left", k, 1290);
      ctx.restore();
    });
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

  // ---------- the host: the creator's Lottie character (bottom right) ----------
  const HOST = LottieMini(window.HOST_LOTTIE);
  const HS = 2.3, HSKIN = "#E4AE7C";
  const HC = document.createElement("canvas"); HC.width = Math.ceil(HOST.w * HS); HC.height = Math.ceil(HOST.h * HS);
  const hx = HC.getContext("2d"), HGRAIN = hx.createPattern(GRAIN_C, "repeat");
  const EYES = [[174, 117], [212, 117]], MOUTHP = [194, 149], HEADC = [194, 105], FOOT = [194, 246];
  function mouthAt(t) {
    const M = window.MOUTH; if (!M) { const on = lines.some((l) => t >= l.t0 && t <= l.t1); return on ? 0.35 + 0.3 * Math.sin(t * 22) : 0; }
    const f = t * (window.MOUTH_FPS || 30), i = Math.floor(f), k = f - i;
    return lerp(M[i] || 0, M[i + 1] || 0, k);
  }
  function host(t) {
    let f = 100 + ((t * 60) % 480), showQ = false;
    for (const [a, b] of QUESTION) if (t >= a && t <= b) { f = Math.min(99, (t - a) * 60); showQ = true; }
    hx.setTransform(1, 0, 0, 1, 0, 0); hx.clearRect(0, 0, HC.width, HC.height);
    hx.save(); hx.scale(HS, HS);
    HOST.draw(hx, f, { hide: showQ ? [] : ["?"], font: "700 40px Fredoka" });
    const talk = mouthAt(t);
    if (talk > 0.12) { hx.fillStyle = "#5A1E1A"; hx.beginPath(); hx.ellipse(MOUTHP[0], MOUTHP[1], 6, 1.2 + 6 * talk, 0, 0, 7); hx.fill(); }
    if ((t + 0.7) % 3.4 < 0.12) EYES.forEach(([x, y]) => { hx.fillStyle = HSKIN; hx.beginPath(); hx.ellipse(x, y, 8, 8, 0, 0, 7); hx.fill(); hx.fillStyle = "#3F2716"; hx.fillRect(x - 7, y, 14, 1.6); });
    hx.globalCompositeOperation = "source-atop"; hx.globalAlpha = 0.12; hx.fillStyle = HGRAIN; hx.fillRect(0, 0, HOST.w, HOST.h);
    hx.restore(); hx.globalCompositeOperation = "source-over"; hx.globalAlpha = 1;
    const [bx, by] = boil(t, 9, 2);
    const ox = 1665 + bx, oy = 1100 + Math.sin(t * 2.1) * 5 + by;
    let sp = 0; for (const s of SURPRISE) sp = Math.max(sp, seg(t, s, s + 0.12) * (1 - seg(t, s + 0.9, s + 1.2)));
    const pulse = 1 + 0.03 * sp;
    ctx.save(); ctx.translate(ox, oy); ctx.scale(pulse, pulse);
    ctx.shadowColor = "rgba(45,22,10,0.35)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; ctx.shadowOffsetX = 3;
    ctx.drawImage(HC, -FOOT[0] * HS, -FOOT[1] * HS);
    ctx.shadowColor = "transparent";
    if (sp > 0) {
      const cx = (HEADC[0] - FOOT[0]) * HS, cy = (HEADC[1] - FOOT[1]) * HS;
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + (i - 3.5) * 0.36 + (i > 3 ? 0.3 : -0.3), r0 = 180 + 8 * Math.sin(Math.floor(t * 12) + i), r1 = r0 + 36 * sp;
        ctx.save(); ctx.translate(cx + Math.cos(a) * (r0 + r1) / 2, cy + Math.sin(a) * (r0 + r1) / 2); ctx.rotate(a);
        rr(-(r1 - r0) / 2, -5, r1 - r0, 10, 4); pfill(C.red, 0.3, 0.05); ctx.restore();
      }
    }
    ctx.restore();
  }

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
    const e = n === 0 ? 1 : backOut(seg(t, S.t0, S.t0 + 0.3), 1.6);
    ctx.save(); ctx.translate(CX, 600); ctx.scale(lerp(0.92, 1, e), lerp(0.92, 1, e)); ctx.translate(-CX, -600 - (1 - clamp(e)) * 30); ctx.globalAlpha = clamp(e * 2);
    SC[n].draw(t, S);
    ctx.restore();
    headline(t, n, S.t0);
    host(t);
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
