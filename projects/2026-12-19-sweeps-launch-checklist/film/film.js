// Paper Cut, landscape (1920x1080) long-form explainer. Pure Canvas 2D, same look as the paper-cut reels:
// cream torn paper, Anton titles (white + yellow, black outline), two-word paper-strip captions with one red keyword,
// red seals, step badges, paper cards with drop shadows and grain, 12 fps boil, and the creator's Lottie host (bottom right).
// Contract: window.render(t), window.DUR, window.READY, window.EV, window.SCENES (k = music mood), window.CHAPTERS.
// Layout: badge + section strip y 30-90 · headline y 110-250 (x 110, left aligned) · stage x 90-1420, y 290-890
// · SOURCE strip y ~915 · captions y ~990 (centred on x 755) · host right column (x 1440-1900), feet at the bottom.
// This video: "The Complete Checklist for Launching a Sweepstakes Casino in the USA" (the creator's script, 2026-12-19). Values on screen marked "example" are illustrative.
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
  const SECTIONS = ["INTRO", "1 · LEGAL", "2 · COMPANY", "3 · PLATFORM", "4 · COINS + AMOE", "5 · GAMES", "6 · PAYMENTS + KYC", "7 · GEO + RG", "8 · TERMS + SUPPORT", "9 · MARKETING", "10 · GO-LIVE", "BIG PICTURE"];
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
  // sc: { at, sec (section index), bg, mood (music), head: [white, yellow], draw(t, S), sfx() -> [[t, type, dur?]] }
  const Q = {};
  const SC = [];
  const scene = (o) => SC.push(o);

  // ---------- reusable props for this video ----------
  const STEPS = ["LEGAL OPINION", "COMPANY STRUCTURE", "PLATFORM + PROVIDER", "COINS + AMOE", "GAMES + CONTENT", "PAYMENTS + KYC", "GEO + RESP. GAMING", "TERMS + SUPPORT", "MARKETING", "TESTING + GO-LIVE"];
  const W_ = (id, w, lead = 0.2) => wt(id, w) - lead;   // cue: a word's start, minus a small lead
  // a card with a label; k = pop 0..1; hl = highlighted (note colour, red text)
  function tag(s, x, y, w, h, k, t, seed, opt = {}) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(...boil(t, seed, 1.6));
    pcard(x, y, w, h, opt.rot != null ? opt.rot : (rnd(seed) - 0.5) * 0.05, opt.bg || C.card, 14, k);
    const px = opt.px || 28; let p = px; while (p > 16 && measure(s, F.ui(700, p)) > w - 30) p -= 1;
    txt(s, x, y + p * 0.36 + (opt.sub ? -12 : 0), F.ui(700, p), opt.ink || C.ink, "center", k);
    if (opt.sub) txt(opt.sub, x, y + 26, F.ui(500, 20), C.ink2, "center", k);
    ctx.restore();
    if (opt.badge != null) stepBadge(opt.badge, x - w / 2 + 6, y - h / 2 + 6, true, k, 20);
    if (opt.check) check(x + w / 2 - 22, y - h / 2 + 10, 0.5, C.green, opt.check);
    if (opt.cross > 0) { const sw = Math.min(w - 20, measure(s, F.ui(700, opt.px || 28)) + 30) * clamp(opt.cross * 1.4); ctx.save(); ctx.translate(x, y); ctx.rotate(-0.04); rr(-sw / 2, -5, sw, 10, 5); pfill(C.red, 0.3, 0.05); ctx.restore(); }
  }
  // a grid of tags; items: [label, cueTime, opt]
  function grid(items, x0, y0, cols, cw, ch, gw, gh, t, seed = 0, base = {}) {
    items.forEach(([s, at, o], i) => {
      const c = i % cols, r = Math.floor(i / cols);
      tag(s, x0 + c * (cw + gw) + cw / 2, y0 + r * (ch + gh) + ch / 2, cw, ch, pop(t, at, 0.3), t, seed + i, Object.assign({}, base, o || {}));
    });
  }
  // a checklist card: rows [label, cueTime]; numbered badges, ticks when spoken
  function listCard(x, y, w, head, rows, t, a, seed, opt = {}) {
    const gap = opt.gap || 58, h = 70 + rows.length * gap + 10;
    ctx.save(); ctx.translate(...boil(t, seed, 1.2)); pcard(x + w / 2, y + h / 2, w, h, opt.rot || -0.01, opt.bg || C.card, 16, a);
    if (head) { ctx.save(); ctx.globalAlpha *= clamp(a); ctx.beginPath(); ctx.roundRect(x, y, w, 56, [16, 16, 0, 0]); pfill(opt.band || C.ink, 0, 0.06); ctx.restore();
      txt(head, x + w / 2, y + 37, F.ui(700, 24), opt.band ? "#FFFFFF" : C.yellow, "center", a); }
    ctx.restore();
    rows.forEach(([s, at], i) => {
      const k = Math.max(opt.dim == null ? 0.35 : opt.dim, pop(t, at, 0.3)) * a, on = t >= at;
      const yy = y + 70 + i * gap + gap / 2;
      if (opt.num !== false) stepBadge(i + 1, x + 40, yy, on, k, 19);
      txt(s, x + (opt.num !== false ? 72 : 30), yy + 10, F.ui(700, opt.px || 26), on ? C.ink : C.ink3, "left", k);
      if (opt.ticks !== false) check(x + w - 36, yy, 0.42, C.green, on ? seg(t, at + 0.1, at + 0.35) : 0);
    });
    return h;
  }
  // the 10-step track (used on each step opener and at the end)
  function track(cur, x0, y, t, a = 1, w = 120) {
    STEPS.forEach((s, i) => {
      const x = x0 + i * w, on = i === cur, done = i < cur;
      ctx.save(); ctx.globalAlpha *= clamp(a) * (on || done ? 1 : 0.6);
      if (i < 9) { ctx.fillStyle = done ? C.red : C.creamDk; ctx.fillRect(x + 22, y - 4, w - 44, 8); }
      ctx.restore();
      stepBadge(i + 1, x, y, on || done, a * (on ? 1 : 0.85), on ? 32 : 24);
      if (done) check(x + 18, y - 22, 0.3, C.green, a);
    });
  }
  // step opener: track, a big seal with the number, the step name on a paper strip
  function opener(n, at, head, extra) {
    scene({ at, sec: n + 1, bg: "cream", mood: n % 2 ? 4 : 3, head,
      sfx: () => [[t0(at) + 0.1, "stamp"], ...(extra && extra.sfx ? extra.sfx() : [])],
      draw: (t, S) => {
        track(n, 215, 340, t, 1);
        const k = pop(t, S.t0 + 0.1, 0.4);
        seal(470, 620, 170, "STEP " + (n + 1), "OF 10", t, k, 74);
        ctx.save(); ctx.translate(...boil(t, 900 + n, 2)); pcard(1030, 600, 640, 190, 0.02, C.note, 18, pop(t, S.t0 + 0.3, 0.4));
        title(STEPS[n], 1030, 625, 64, "#FFFFFF", "center", pop(t, S.t0 + 0.3, 0.4), 590); ctx.restore();
        spark(1340, 470, 30, t, C.yellow, k);
        if (extra && extra.draw) extra.draw(t, S);
      } });
  }
  // a document card with a title and lines
  function paper(cx, cy, w, h, head, a, t, seed, hl = false, rot = 0) {
    ctx.save(); ctx.translate(...boil(t, seed, 1.4)); doc(cx, cy, w, h, rot, head, a, hl); ctx.restore();
  }
  // big paper coin
  function bigCoin(cx, cy, r, label, color, a, t, seed) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); const sq = 0.85 + 0.15 * Math.abs(Math.cos(Math.floor(t * 12) / 12 * 1.4 + seed));
    ctx.scale(sq, 1); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); pfill(color, 0.9);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, 7); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(0,0,0,0.15)"; ctx.stroke();
    title(label, 0, r * 0.22, r * 0.62, "#FFFFFF", "center", 1, r * 1.5); ctx.restore();
  }
  // US tile map (50 states, schematic)
  const USMAP = [["AK",0,0],["ME",10,0],["VT",9,1],["NH",10,1],["WA",0,2],["ID",1,2],["MT",2,2],["ND",3,2],["MN",4,2],["IL",5,2],["WI",6,2],["MI",7,2],["NY",8,2],["RI",9,2],["MA",10,2],
    ["OR",0,3],["NV",1,3],["WY",2,3],["SD",3,3],["IA",4,3],["IN",5,3],["OH",6,3],["PA",7,3],["NJ",8,3],["CT",9,3],
    ["CA",0,4],["UT",1,4],["CO",2,4],["NE",3,4],["MO",4,4],["KY",5,4],["WV",6,4],["VA",7,4],["MD",8,4],["DE",9,4],
    ["AZ",1,5],["NM",2,5],["KS",3,5],["AR",4,5],["TN",5,5],["NC",6,5],["SC",7,5],["OK",3,6],["LA",4,6],["MS",5,6],["AL",6,6],["GA",7,6],["HI",0,7],["TX",3,7],["FL",8,7]];
  function usMap(x0, y0, s, t, a, colorOf) {
    USMAP.forEach(([st, c, r], i) => {
      const k = a * pop(t, -1 + i * 0.0, 0.3), col = colorOf(st, i);
      const [bx, by] = boil(t, 700 + i, 1.2);
      ctx.save(); ctx.globalAlpha *= clamp(k); rr(x0 + c * s * 1.12 + bx, y0 + r * s * 1.12 + by, s, s, 8); pfill(col.bg, 0.4, 0.06); ctx.restore();
      txt(st, x0 + c * s * 1.12 + s / 2 + bx, y0 + r * s * 1.12 + s * 0.62 + by, F.ui(700, Math.round(s * 0.36)), col.ink, "center", k);
    });
  }
  const NOTE_EX = (x, y, a = 1, s = "example") => strip(s, x, y, 22, C.ink2, C.note, 0.03, a, F.ui(600, 22));

  // ================= INTRO =================
  scene({ at: "i1", sec: 0, bg: "cream", mood: 3, head: ["LAUNCHING A SWEEPS CASINO", "LOOKS SIMPLE."],
    sfx: () => [[0.1, "pop"], ...["platform", "games", "payments", "brand", "ads", "players"].map((w) => [wt("i2", w), "tick"])],
    draw: (t, S) => {
      // a sweepstakes lobby in a browser card, from frame 0
      ctx.save(); ctx.translate(...boil(t, 11, 1.5)); pcard(380, 600, 520, 480, -0.02, C.card, 18, 1);
      rr(130, 370, 500, 50, 12); pfill(C.ink, 0, 0.05); txt("YOUR SWEEPS CASINO", 380, 404, F.ui(700, 24), C.yellow, "center");
      for (let i = 0; i < 6; i++) { const c = i % 3, r = Math.floor(i / 3); ctx.save(); ctx.globalAlpha = clamp(pop(t, 0.05 * i - 0.3, 0.3)); rr(160 + c * 150, 450 + r * 140, 130, 120, 14); pfill([C.lilac, C.amber, C.blue, C.rose, C.teal, C.yellow][i], 0.4, 0.06); ctx.restore(); }
      ctx.restore();
      bigCoin(560, 800, 56, "GC", C.amber, 1, t, 1); bigCoin(680, 790, 50, "SC", C.green, 1, t, 2);
      const chain = [["PLATFORM", "platform"], ["GAMES", "games"], ["PAYMENTS", "payments"], ["BRAND", "brand"], ["ADS", "ads"], ["PLAYERS", "players"]];
      chain.forEach(([s, w], i) => {
        const k = pop(t, W_("i2", w), 0.3), y = 360 + i * 88;
        tag(s, 1010, y, 300, 66, Math.max(0.25, k), t, 20 + i, { badge: i + 1 });
        if (i < 5) arrow(1010, y + 36, 1010, y + 52, t, k * 0.7, false, C.ink2, 5);
      });
      seal(1270, 820, 80, "EASY?", null, t, pop(t, wt("i2", "players", 0.9), 0.35), 44);
    } });
  scene({ at: "i3", sec: 0, bg: "cream", mood: 4, head: ["THE REALITY:", "NOT JUST A TECH PROJECT."],
    sfx: () => [[wt("i3", "reality"), "hit"], ...["Legal", "operations", "finance", "payments", "compliance", "marketing"].map((w) => [wt("i4", w), "pop"]), [wt("i4", "survives"), "stamp"]],
    draw: (t, S) => {
      const tk = pop(t, S.t0 + 0.1, 0.35), sh = seg(t, wt("i3", "technology") - 0.2, wt("i3", "project") + 0.3);
      tag("TECHNOLOGY", lerp(CX, 260, sh), lerp(560, 400, sh), lerp(520, 280, sh), lerp(140, 70, sh), tk, t, 30, { px: lerp(56, 26, sh), bg: C.note });
      const P = [["LEGAL", "Legal"], ["OPERATIONS", "operations"], ["FINANCE", "finance"], ["PAYMENTS", "payments"], ["COMPLIANCE", "compliance"], ["MARKETING", "marketing"]];
      P.forEach(([s, w], i) => tag(s, 260 + (i % 3) * 330 + (Math.floor(i / 3) ? 160 : 0) + 150, 530 + Math.floor(i / 3) * 150, 290, 100, pop(t, W_("i4", w), 0.3), t, 31 + i, { px: 34, rot: (rnd(i) - 0.5) * 0.06 }));
      stamp("DECIDES IF YOU SURVIVE", CX, 830, C.red, seg(t, wt("i4", "survives") - 0.15, wt("i4", "survives") + 0.15), -0.03, 46);
    } });
  scene({ at: "i5", sec: 0, bg: "cream", mood: 0, head: ["THE COMPLETE", "LAUNCH CHECKLIST."],
    sfx: () => [[wt("i5", "casino"), "pop"], [wt("i6", "checklist"), "drawer"], ...STEPS.map((_, i) => [wt("i7", "Ten") + 0.4 + i * 0.35, "tick"]), [wt("i8", "advice"), "stamp"]],
    draw: (t, S) => {
      const xk = pop(t, S.t0 + 0.1, 0.35) * (1 - seg(t, t0("i6") - 0.2, t0("i6") + 0.2));
      tag("CASINO PLATFORMS", 520, 560, 420, 110, xk, t, 40, { px: 36, sub: "built and run" }); tag("SPORTSBOOK PLATFORMS", 990, 560, 460, 110, xk * pop(t, W_("i5", "sportsbook"), 0.3), t, 41, { px: 36, sub: "built and run" });
      const gk = pop(t, t0("i6") - 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 42, 1.2)); pcard(CX, 600, 1180, 520, -0.008, C.card, 18, gk); ctx.restore();
      const base = wt("i7", "Ten");
      STEPS.forEach((s, i) => {
        const c = i % 2, r = Math.floor(i / 2), k = gk * Math.max(0.3, pop(t, base + 0.3 + i * 0.35, 0.3));
        stepBadge(i + 1, 250 + c * 560, 400 + r * 92, t > base + 0.3 + i * 0.35, k, 26);
        txt(s, 295 + c * 560, 412 + r * 92, F.ui(700, 32), C.ink, "left", k);
      });
      strip("practical guide · not legal advice", CX, 880, 30, "#FFFFFF", C.red, -0.02, pop(t, W_("i8", "practical"), 0.35), F.ui(700, 30));
    } });

  // ================= 1. LEGAL =================
  opener(0, "l1", ["STEP 1:", "LEGAL STRUCTURE + OPINION."], { sfx: () => [[wt("l2", "important"), "hit"]],
    draw: (t) => stamp("MOST IMPORTANT", 1030, 790, C.red, seg(t, wt("l2", "important") - 0.15, wt("l2", "important") + 0.15), -0.05, 50) });
  scene({ at: "l3", sec: 1, bg: "cream", mood: 3, head: ["LEGAL FIRST.", "THEN EVERYTHING ELSE."],
    sfx: () => [[wt("l3", "technology"), "tick"], [wt("l3", "branding"), "tick"], [wt("l3", "marketing"), "tick"], [wt("l3", "structure"), "lock"]],
    draw: (t, S) => {
      const lk = pop(t, W_("l3", "structure"), 0.35);
      tag("1 · LEGAL STRUCTURE", 400, 560, 460, 160, Math.max(0.4, lk), t, 50, { px: 40, bg: C.note, ink: C.red });
      [["TECHNOLOGY", "technology"], ["BRANDING", "branding"], ["MARKETING", "marketing"]].forEach(([s, w], i) => {
        const k = pop(t, W_("l3", w), 0.3), y = 420 + i * 150;
        tag(s, 1050, y, 360, 100, k, t, 51 + i, { px: 34, sub: "spend comes after" });
        arrow(640, 560, 860, y, t, k * lk, true, C.ink2, 5);
      });
      strip("understand the business you'll run", 400, 700, 26, C.ink2, C.card, -0.02, lk, F.ui(700, 26));
    } });
  scene({ at: "l4", sec: 1, bg: "cream", mood: 4, head: ["THE MODEL:", "REMOVE CONSIDERATION."],
    sfx: () => [[wt("l4", "principles"), "pop"], [wt("l4", "removing"), "snap"], [wt("l4", "free"), "chime"], [wt("l5", "own"), "stamp"], [wt("l6", "federal"), "pop"], [wt("l6", "state"), "pop"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), xr = seg(t, W_("l4", "removing"), wt("l4", "consideration") + 0.2);
      txt("a sweepstakes stays a promotion, not a lottery, when one of these is missing", CX, 330, F.ui(600, 24), C.ink2, "center", a);
      [["PRIZE", 0], ["CHANCE", 1], ["CONSIDERATION", 2]].forEach(([s, i]) => {
        tag(s, 300 + i * 390, 440, 330, 110, a * pop(t, S.t0 + 0.2 + i * 0.25, 0.3), t, 60 + i, { px: 38, cross: i === 2 ? xr : 0, bg: i === 2 && xr > 0.5 ? "#FBE0D8" : C.card });
        if (i < 2) title("+", 495 + i * 390, 460, 64, C.yellow, "center", a);
      });
      strip("+ a genuine FREE way to enter", 1080, 540, 30, "#FFFFFF", C.green, 0.02, pop(t, W_("l4", "free"), 0.3), F.ui(700, 30));
      const nk = pop(t, t0("l5") - 0.1, 0.35);
      tag("2 CURRENCIES + “NO PURCHASE NECESSARY”", 520, 680, 720, 90, nk, t, 64, { px: 30 });
      stamp("NOT LEGAL ON ITS OWN", 520, 790, C.red, seg(t, wt("l5", "own") - 0.15, wt("l5", "own") + 0.15), -0.04, 40);
      tag("FEDERAL LAW", 1110, 670, 300, 80, pop(t, W_("l6", "federal"), 0.3), t, 65, { px: 30 });
      tag("STATE LAW", 1110, 780, 300, 80, pop(t, W_("l6", "state"), 0.3), t, 66, { px: 30, bg: C.note });
    } });
  scene({ at: "l7", sec: 1, bg: "cream", mood: 3, head: ["OPTION 1:", "YOUR OWN LAW FIRM."],
    sfx: () => [[wt("l8", "law"), "drawer"], ...["dual-currency", "Gold", "free", "prize", "terms", "official", "state", "advertising"].map((w, i) => [wt(i < 4 ? "l9" : "l10", w === "prize" ? "" : w), "tick"])],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), fk = pop(t, W_("l8", "law"), 0.35);
      tag("OPTION 1", 300, 380, 220, 70, a, t, 70, { px: 30, bg: C.red, ink: "#FFFFFF" }); tag("OPTION 2", 300, 470, 220, 70, a * 0.45, t, 71, { px: 30 });
      paper(330, 700, 300, 300, "LEGAL OPINION", fk, t, 72, true, -0.04);
      txt("US gaming / sweepstakes law firm", 330, 890, F.ui(600, 22), C.ink2, "center", fk);
      const R = [["dual-currency structure", W_("l9", "dual-currency")], ["Gold Coin + Sweeps Coin mechanics", W_("l9", "Gold")], ["free entry route (AMOE)", W_("l9", "AMOE")], ["prize redemption", W_("l10", "prize")],
        ["terms + official sweepstakes rules", W_("l10", "terms")], ["state requirements", W_("l10", "state")], ["advertising", W_("l10", "advertising")]];
      listCard(560, 330, 820, "WHAT THEY SHOULD REVIEW", R, t, fk, 73, { gap: 72, px: 30 });
    } });
  scene({ at: "l11", sec: 1, bg: "cream", mood: 4, head: ["ASK FOR:", "STATE BY STATE."],
    sfx: () => [[wt("l11", "state-by-state"), "grains", 1.0], [wt("l11", "block"), "alert"], [wt("l12", "compliant"), "hit"], [wt("l12", "product"), "chime"]],
    draw: (t, S) => {
      const sk = seg(t, W_("l11", "state-by-state"), wt("l11", "access") + 0.3);
      usMap(130, 330, 46, t, Math.max(0.6, pop(t, S.t0, 0.3)), (st, i) => {
        const on = sk * USMAP.length > i; if (!on) return { bg: C.card, ink: C.ink3 };
        return rnd(i * 3.7) > 0.72 ? { bg: C.red, ink: "#FFFFFF" } : { bg: C.green, ink: "#FFFFFF" };
      });
      NOTE_EX(330, 850, sk, "example map · your lawyer decides");
      strip("operate", 300, 790, 26, "#FFFFFF", C.green, 0, sk, F.ui(700, 26)); strip("block access", 470, 790, 26, "#FFFFFF", C.red, 0, sk, F.ui(700, 26));
      const ck = pop(t, W_("l12", "document"), 0.35), pk = pop(t, W_("l12", "product"), 0.35);
      paper(860, 600, 220, 280, "“WE'RE COMPLIANT”", ck, t, 80, false, -0.04); cross(860, 600, 70, seg(t, wt("l12", "compliant"), wt("l12", "compliant") + 0.3));
      paper(1160, 600, 260, 300, "OPINION ON YOUR PRODUCT", pk, t, 81, true, 0.03); check(1250, 480, 0.8, C.green, seg(t, wt("l12", "launch") - 0.1, wt("l12", "launch") + 0.2));
    } });
  scene({ at: "l13", sec: 1, bg: "cream", mood: 5, head: ["OPTION 2:", "A WHITE-LABEL FRAMEWORK."],
    sfx: () => [[wt("l13", "white-label"), "drawer"], [wt("l14", "KodeDice"), "chime"], [wt("l15", "time"), "rise", 0.8]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), kk = pop(t, W_("l14", "KodeDice", 0.3), 0.4);
      tag("OPTION 1", 300, 380, 220, 70, a * 0.45, t, 90, { px: 30 }); tag("OPTION 2", 300, 470, 220, 70, a, t, 91, { px: 30, bg: C.red, ink: "#FFFFFF" });
      ctx.save(); ctx.translate(...boil(t, 92, 1.4)); pcard(860, 560, 700, 300, -0.015, C.card, 20, kk);
      ctx.save(); ctx.globalAlpha *= clamp(kk); ctx.beginPath(); ctx.roundRect(510, 410, 700, 60, [20, 20, 0, 0]); pfill(C.ink, 0, 0.05); ctx.restore();
      txt("WHITE-LABEL PROVIDER · FOR EXAMPLE", 860, 450, F.ui(700, 24), C.yellow, "center", kk);
      title("KODEDICE", 860, 575, 104, C.yellow, "center", kk, 640);
      txt("sweepstakes platform + legal support in the package", 860, 650, F.ui(700, 28), C.ink, "center", kk); ctx.restore();
      const sk = pop(t, W_("l15", "save"), 0.35);
      [["less time", 640], ["less complexity", 1000]].forEach(([s, x], i) => strip(s, x, 790, 32, "#FFFFFF", C.green, (i - 0.5) * 0.05, pop(t, W_("l15", i ? "complexity" : "time"), 0.3), F.ui(700, 32)));
      clock(320, 750, 70, t, sk, C.ink, 9);
    } });
  scene({ at: "l16", sec: 1, bg: "cream", mood: 4, head: ["7 QUESTIONS", "BEFORE YOU RELY ON IT."],
    sfx: () => [[wt("l16", "seven"), "hit"], [t0("l17"), "pop"], [wt("l17", "independent"), "pop"], [t0("l18"), "pop"], [wt("l18", "company"), "pop"], [t0("l19"), "pop"], [t0("l20"), "pop"], [wt("l20", "updates"), "pop"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      const L = [["Who issued it?", t0("l17")], ["Independent opinion, or internal review?", W_("l17", "independent")], ["Your exact dual-currency model?", t0("l18")], ["Your company + operating structure?", W_("l18", "company")],
        ["Which states: covered, restricted, excluded?", t0("l19")], ["Can YOU rely on it, or only the provider?", t0("l20")], ["Who updates it when laws change?", W_("l20", "updates")]];
      listCard(130, 300, 1000, "ASK YOUR PROVIDER", L, t, a, 100, { gap: 74, px: 32, ticks: false });
      stamp("ASSUME NOTHING", 1265, 640, C.red, seg(t, wt("l16", "covers") - 0.1, wt("l16", "covers") + 0.2), -0.18, 34);
    } });
  scene({ at: "l21", sec: 1, bg: "rose", mood: 6, head: ["NEVER LET A SALES DECK", "BE YOUR LEGAL STRATEGY."],
    sfx: () => [[wt("l21", "matches"), "lock"], [t0("l22"), "pop"], [wt("l22", "white-label"), "pop"], [wt("l23", "strategy"), "stamp"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), mk = seg(t, W_("l21", "matches"), wt("l21", "reviewed") + 0.2);
      paper(300, 470, 220, 250, "REVIEWED", a, t, 110, true, -0.04); paper(660, 470, 220, 250, "SHIPPED", a, t, 111, false, 0.04);
      title(mk > 0.5 ? "=" : "?", 480, 500, 90, mk > 0.5 ? C.green : C.yellow, "center", a);
      check(760, 360, 0.7, C.green, mk);
      tag("ON YOUR OWN", 1080, 400, 440, 80, pop(t, t0("l22") - 0.1, 0.3), t, 112, { px: 30 });
      tag("→ get your own opinion", 1080, 480, 440, 64, pop(t, W_("l22", "opinion"), 0.3), t, 113, { px: 26, bg: C.note });
      tag("GOING WHITE-LABEL", 1080, 600, 440, 80, pop(t, W_("l22", "white-label"), 0.3), t, 114, { px: 30 });
      tag("→ know the legal cover in the contract", 1080, 680, 440, 64, pop(t, W_("l22", "legal"), 0.3), t, 115, { px: 24, bg: C.note });
      stamp("SALES DECK IS NOT A STRATEGY", 520, 790, C.red, seg(t, wt("l23", "strategy") - 0.15, wt("l23", "strategy") + 0.15), -0.04, 40);
    } });

  // ================= 2. COMPANY =================
  opener(1, "b1", ["STEP 2:", "COMPANY STRUCTURE."]);
  scene({ at: "b2", sec: 2, bg: "cream", mood: 3, head: ["WHICH ENTITY", "DOES WHAT?"],
    sfx: () => [[wt("b2", "entity"), "pop"], [wt("b3", "incorporated"), "tick"], [wt("b3", "owners"), "tick"], ...["brand", "signs", "takes", "pays", "carries"].map((w) => [wt("b4", w), "pop"]), [wt("b5", "contracts"), "lock"], [wt("b6", "operate"), "stamp"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 120, 1.2)); pcard(CX, 370, 560, 110, -0.01, C.ink, 16, a); ctx.restore();
      title("OPERATING COMPANY", CX, 375, 44, C.yellow, "center", a, 520);
      txt("incorporated where?  ·  owners + directors?", CX, 412, F.ui(600, 22), "#E9E1D4", "center", pop(t, W_("b3", "incorporated"), 0.3));
      const K = [["BRAND + DOMAIN", "brand"], ["TECH CONTRACT", "signs"], ["PLAYER PAYMENTS", "takes"], ["PRIZE PAYOUTS", "pays"], ["COMPLIANCE", "carries"]];
      const ck = seg(t, W_("b5", "contracts"), wt("b5", "what") + 0.3);
      K.forEach(([s, w], i) => {
        const k = pop(t, W_("b4", w), 0.3), x = 230 + i * 262;
        ctx.save(); ctx.globalAlpha = clamp(k); ctx.strokeStyle = C.ink2; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(CX, 430); ctx.lineTo(x, 540); ctx.stroke(); ctx.restore();
        tag(s, x, 590, 240, 100, k, t, 121 + i, { px: 24, sub: ck * 5 > i ? "entity: named ✓" : "which entity?" });
      });
      paper(CX, 770, 420, 170, "CONTRACTS: WHO DOES WHAT", ck, t, 127, true, 0.02);
      txt("ownership · liability · player funds · duties", CX, 820, F.ui(600, 22), C.ink2, "center", ck);
      stamp("FIT HOW YOU OPERATE", 1220, 800, C.red, seg(t, wt("b6", "operate") - 0.15, wt("b6", "operate") + 0.15), 0.05, 34);
    } });

  // ================= 3. PLATFORM =================
  opener(2, "p1", ["STEP 3:", "PLATFORM + TECH PROVIDER."]);
  scene({ at: "p2", sec: 3, bg: "cream", mood: 4, head: ["BUILD IT", "OR WHITE-LABEL IT?"],
    sfx: () => [[wt("p2", "build"), "pop"], [wt("p2", "white-label"), "pop"], [wt("p3", "control"), "chime"], [wt("p4", "own"), "alert"], [wt("p5", "KodeDice"), "chime"], [wt("p5", "faster"), "rise", 0.8], [wt("p6", "stack"), "stamp"]],
    draw: (t, S) => {
      const bk = pop(t, W_("p2", "build"), 0.35), wk = pop(t, W_("p2", "white-label"), 0.35);
      ctx.save(); ctx.translate(...boil(t, 130, 1.2)); panelCard(420, 590, 560, 520, "BUILD YOUR OWN", bk, C.ink); panelCard(1090, 590, 560, 520, "WHITE-LABEL", wk, C.red); ctx.restore();
      const ck = pop(t, W_("p3", "control"), 0.3);
      ["product", "architecture", "roadmap"].forEach((s, i) => { txt("✓ control: " + s, 190, 420 + i * 46, F.ui(700, 28), C.green, "left", ck * pop(t, W_("p3", s), 0.3)); });
      txt("you also own, for good:", 190, 590, F.ui(700, 26), C.red, "left", pop(t, W_("p4", "own"), 0.3));
      ["development", "infrastructure", "security", "integrations", "testing", "maintenance"].forEach((s, i) => strip(s, 230 + (i % 3) * 170, 650 + Math.floor(i / 3) * 62, 24, C.ink, C.note, (rnd(i) - 0.5) * 0.08, pop(t, W_("p4", s), 0.3), F.ui(700, 24)));
      const kk = pop(t, W_("p5", "KodeDice"), 0.35);
      title("KODEDICE", 1090, 470, 76, C.yellow, "center", kk, 500); txt("for example", 1090, 510, F.ui(600, 24), C.ink2, "center", kk);
      clock(1090, 610, 60, t, pop(t, W_("p5", "live"), 0.3), C.green, 10); title("LIVE FASTER", 1090, 730, 50, C.green, "center", pop(t, W_("p5", "faster"), 0.3), 260);
      stamp("BUT CHECK THE WHOLE STACK", 1090, 790, C.red, seg(t, wt("p6", "stack") - 0.15, wt("p6", "stack") + 0.15), -0.03, 30);
    } });
  scene({ at: "p7", sec: 3, bg: "cream", mood: 5, head: ["CHECK THE", "WHOLE STACK."],
    sfx: () => [["p7:Player", "p7:Game", "p7:studio", "p8:dual-currency", "p8:bonus", "p8:Affiliate", "p9:Payments", "p9:redemptions", "p9:KYC", "p9:fraud", "p9:CRM", "p9:reporting", "p9:admin"].map((x) => { const [id, w] = x.split(":"); return [wt(id, w), "tick"]; })].flat(),
    draw: (t, S) => {
      const M = [["PLAYER ACCOUNTS (PAM)", "p7:Player"], ["GAME AGGREGATION", "p7:Game"], ["STUDIO INTEGRATIONS", "p7:studio"], ["DUAL-CURRENCY WALLET", "p8:dual-currency"], ["BONUS ENGINE", "p8:bonus"], ["AFFILIATES", "p8:Affiliate"], ["PAYMENTS", "p9:Payments"],
        ["REDEMPTIONS", "p9:redemptions"], ["KYC", "p9:KYC"], ["FRAUD DETECTION", "p9:fraud"], ["CRM", "p9:CRM"], ["REPORTING", "p9:reporting"], ["ADMIN CONTROLS", "p9:admin"]];
      const items = M.map(([s, c]) => { const [id, w] = c.split(":"); const at = W_(id, w); return [s, Math.min(at, S.t0 + 0.2 + M.indexOf(M.find((m) => m[1] === c)) * 0.04), { check: seg(t, at + 0.1, at + 0.4), bg: t > at ? C.note : C.card }]; });
      grid(items, 120, 320, 4, 300, 100, 20, 22, t, 140, { px: 24 });
      txt("a sweepstakes platform stack", 1150, 840, F.ui(700, 26), C.ink2, "center", pop(t, S.t0, 0.3));
    } });
  scene({ at: "p10", sec: 3, bg: "cream", mood: 4, head: ["CAN I LEAVE", "WITH MY DATA?"],
    sfx: () => [...["scale", "uptime", "disaster", "security", "API", "data"].map((w) => [wt("p10", w), "pop"]), [wt("p11", "players"), "whoosh"], [wt("p11", "me"), "alert"], [wt("p12", "forever"), "stamp"]],
    draw: (t, S) => {
      const Ch = [["SCALE", "scale"], ["UPTIME", "uptime"], ["DISASTER RECOVERY", "disaster"], ["SECURITY", "security"], ["API ACCESS", "API"], ["DATA OWNERSHIP", "data"]];
      Ch.forEach(([s, w], i) => strip(s, 230 + (i % 3) * 400, 350 + Math.floor(i / 3) * 70, 30, i === 5 ? "#FFFFFF" : C.ink, i === 5 ? C.red : C.card, (rnd(i) - 0.5) * 0.06, pop(t, W_("p10", w), 0.3), F.ui(700, 30)));
      const mk = pop(t, t0("p11") - 0.1, 0.35), mv = seg(t, W_("p11", "players"), wt("p11", "me") + 0.3);
      tag("PROVIDER A", 300, 650, 300, 150, mk, t, 150, { px: 36, sub: "today" });
      tag("PROVIDER B", 1210, 650, 300, 150, mk, t, 151, { px: 36, sub: "tomorrow?" });
      [["players", "players"], ["transaction history", "transaction"], ["your data", "data"]].forEach(([s, w], i) => {
        const k = pop(t, W_("p11", w), 0.3), ph = clamp(mv * 1.4 - i * 0.2);
        strip(s, lerp(520, 860, inOut(ph)), 600 + i * 50, 26, C.ink, C.yellow, 0.02, k * mk, F.ui(700, 26));
      });
      dashed(460, 720, 1050, 720, C.ink2, 4, mk);
      stamp("NO VENDOR LOCK-IN", CX, 830, C.red, seg(t, wt("p12", "forever") - 0.15, wt("p12", "forever") + 0.15), -0.04, 44);
    } });

  // ================= 4. COINS + AMOE =================
  opener(3, "c1", ["STEP 4:", "DUAL CURRENCY + AMOE."]);
  scene({ at: "c2", sec: 4, bg: "cream", mood: 5, head: ["TWO CURRENCIES.", "ONE SYSTEM."],
    sfx: () => [[wt("c2", "two"), "pop"], [wt("c3", "Gold"), "chime"], [wt("c4", "Sweeps"), "chime"], [wt("c4", "redeemable"), "pop"], [wt("c5", "enough"), "stamp"]],
    draw: (t, S) => {
      const gk = Math.max(0.4, pop(t, W_("c3", "Gold"), 0.35)), sk = Math.max(0.4, pop(t, W_("c4", "Sweeps"), 0.35));
      bigCoin(320, 520, 130, "GC", C.amber, gk, t, 1); title("GOLD COINS", 320, 720, 54, "#FFFFFF", "center", gk); txt("play just for fun", 320, 765, F.ui(700, 28), C.ink2, "center", gk);
      bigCoin(800, 520, 130, "SC", C.green, sk, t, 2); title("SWEEPS COINS", 800, 720, 54, C.yellow, "center", sk);
      txt("promotional sweepstakes entries", 800, 765, F.ui(700, 26), C.ink2, "center", sk); txt("may be redeemable for prizes, per the official rules", 800, 800, F.ui(600, 22), C.ink2, "center", pop(t, W_("c4", "redeemable"), 0.3));
      const nk = pop(t, t0("c5") - 0.1, 0.35);
      tag("GC 10,000", 1200, 450, 300, 80, nk, t, 160, { px: 34 }); tag("SC 25.00", 1200, 550, 300, 80, nk, t, 161, { px: 34, bg: C.note });
      NOTE_EX(1200, 620, nk);
      stamp("NOT ENOUGH", 1200, 720, C.red, seg(t, wt("c5", "enough") - 0.15, wt("c5", "enough") + 0.15), 0.05, 44);
    } });
  scene({ at: "c6", sec: 4, bg: "cream", mood: 4, head: ["KNOW THE", "WHOLE JOURNEY."],
    sfx: () => [[wt("c6", "bought"), "pop"], [wt("c6", "entries"), "pop"], [wt("c6", "free"), "pop"], [wt("c7", "winnings"), "pop"], [wt("c7", "redeemed"), "pop"], [wt("c7", "recorded"), "lock"]],
    draw: (t, S) => {
      const J = [["BUY / AWARD", W_("c6", "bought")], ["ENTRIES", W_("c6", "entries")], ["FREE ENTRY", W_("c6", "free")], ["PLAY", W_("c7", "winnings") - 0.4], ["WINNINGS", W_("c7", "winnings")], ["REDEEM", W_("c7", "redeemed")]];
      J.forEach(([s, at], i) => {
        const k = Math.max(0.3, pop(t, at, 0.3)), x = 200 + i * 220;
        tag(s, x, 480, 190, 110, k, t, 170 + i, { px: 26, badge: i + 1, bg: t > at ? C.note : C.card });
        if (i < 5) arrow(x + 98, 480, x + 122, 480, t + i * 0.2, k, false, C.ink2, 5);
      });
      const lk = seg(t, W_("c7", "recorded"), wt("c7", "recorded") + 0.4);
      ctx.save(); ctx.translate(...boil(t, 180, 1.2)); pcard(CX, 700, 1240, 130, 0, "#2E3440", 14, Math.max(0.3, lk)); ctx.restore();
      txt("LEDGER · every step recorded", 200, 690, F.ui(700, 28), C.yellow, "left", Math.max(0.3, lk));
      for (let i = 0; i < 6; i++) { const k = seg(lk * 6, i, i + 1); txt("#" + (1001 + i), 300 + i * 190, 740, F.mono(24), "#E9E1D4", "center", k); }
      for (let i = 0; i < 6; i++) { const ph = (t * 0.6 + i / 6) % 1; ctx.save(); ctx.globalAlpha = clamp(Math.sin(ph * Math.PI) * 2) * Math.max(0.3, lk); rr(200 + ph * 1100, 580, 22, 22, 6); pfill(C.yellow, 0.3, 0.05); ctx.restore(); }
      NOTE_EX(1200, 820, lk);
    } });
  scene({ at: "c8", sec: 4, bg: "cream", mood: 4, head: ["THE FREE ENTRY", "MUST BE GENUINE."],
    sfx: () => [[wt("c8", "genuine"), "chime"], [wt("c9", "hidden"), "snap"], [wt("c9", "hard"), "snap"], [wt("c9", "disadvantage"), "snap"], ...["limits", "odds", "promo", "eligibility"].map((w) => [wt("c10", w), "tick"]), [wt("c11", "end"), "stamp"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 190, 1.4)); pcard(330, 560, 400, 300, -0.03, C.card, 16, a);
      poly([[150, 430], [510, 430], [330, 560]]); ctx.globalAlpha = clamp(a); ctx.lineWidth = 5; ctx.strokeStyle = C.ink2; ctx.stroke(); ctx.restore();
      title("FREE ENTRY", 330, 640, 50, C.yellow, "center", a); txt("AMOE", 330, 685, F.ui(700, 28), C.ink2, "center", a);
      check(480, 450, 0.8, C.green, seg(t, wt("c8", "genuine"), wt("c8", "genuine") + 0.3));
      [["hidden", "hidden"], ["made deliberately hard", "hard"], ["free entrants disadvantaged", "disadvantage"]].forEach(([s, w], i) =>
        tag(s, 860, 380 + i * 95, 440, 74, pop(t, W_("c9", w) - 0.3, 0.3), t, 191 + i, { px: 28, cross: seg(t, wt("c9", w), wt("c9", w) + 0.3) }));
      txt("clearly explained:", 1150, 360, F.ui(700, 24), C.ink2, "center", pop(t, t0("c10"), 0.3));
      ["entry limits", "odds", "promo terms", "prize eligibility"].forEach((s, i) => strip(s, 1210, 420 + i * 70, 26, C.ink, C.note, (rnd(i) - 0.5) * 0.08, pop(t, W_("c10", s.split(" ")[s.split(" ").length - 1] === "eligibility" ? "eligibility" : s.split(" ")[0]), 0.3), F.ui(700, 26)));
      stamp("DEMO IT END TO END", 700, 810, C.red, seg(t, wt("c11", "end") - 0.15, wt("c11", "end") + 0.15), -0.04, 42);
    } });

  // ================= 5. GAMES =================
  opener(4, "g1", ["STEP 5:", "GAMES + CONTENT."]);
  scene({ at: "g2", sec: 5, bg: "cream", mood: 5, head: ["JUDGE THE", "CONTENT."],
    sfx: () => [...["portfolio", "popular", "mobile", "integration"].map((w) => [wt("g3", w), "tick"]), ...["promo", "round-level", "contract"].map((w) => [wt("g4", w), "tick"])],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 200, 1.2)); pcard(330, 590, 420, 520, -0.02, C.card, 18, a); ctx.restore();
      for (let i = 0; i < 12; i++) { const c = i % 3, r = Math.floor(i / 3); ctx.save(); ctx.globalAlpha = clamp(a * pop(t, S.t0 + 0.1 + i * 0.06, 0.3)); rr(170 + c * 110, 370 + r * 112, 96, 96, 14); pfill([C.lilac, C.amber, C.blue, C.rose, C.teal, C.yellow][i % 6], 0.4, 0.06); ctx.restore(); }
      txt("your lobby", 330, 830, F.ui(700, 24), C.ink2, "center", a);
      const R = [["portfolio", W_("g3", "portfolio")], ["popular titles", W_("g3", "popular")], ["mobile performance", W_("g3", "mobile")], ["integration reliability", W_("g3", "integration")],
        ["promo tools", W_("g4", "promo")], ["round-level reporting", W_("g4", "round-level")], ["rights for your sweeps model", W_("g4", "contract")]];
      listCard(600, 320, 780, "AGGREGATOR + STUDIO SCORECARD", R, t, a, 201, { gap: 70, px: 30 });
    } });
  scene({ at: "g5", sec: 5, bg: "rose", mood: 6, head: ["REAL-MONEY RIGHTS", "AREN'T SWEEPS RIGHTS."],
    sfx: () => [[wt("g5", "real-money"), "pop"], [wt("g5", "sweepstakes"), "alert"], [wt("g6", "written"), "lock"], [wt("g6", "territories"), "chime"], [wt("g7", "mobile"), "pop"], [wt("g7", "slow"), "hit"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), xk = seg(t, wt("g5", "sweepstakes") - 0.1, wt("g5", "sweepstakes") + 0.3);
      paper(240, 470, 230, 260, "REAL MONEY", a, t, 210, false, -0.04);
      arrow(370, 470, 520, 470, t, a, false, C.ink2, 6); cross(445, 470, 34, xk);
      paper(640, 470, 230, 260, "SWEEPS?", Math.max(0.5 * a, xk), t, 211, false, 0.04);
      const wk = pop(t, W_("g6", "written"), 0.35);
      paper(1080, 470, 400, 280, "WRITTEN AUTHORIZATION", wk, t, 212, true, 0.02);
      ["studio + aggregator", "your model", "your territories"].forEach((s, i) => { txt("✓ " + s, 960, 560 + i * 0 + (i - 1) * 0, F.ui(700, 1), C.ink, "left", 0); });
      strip("studio + aggregator · your model · your territories", 1080, 640, 22, C.ink, C.card, 0, pop(t, W_("g6", "territories"), 0.3), F.ui(700, 22));
      const mk = pop(t, t0("g7") - 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 213, 1.2)); pcard(450, 770, 380, 200, 0, "#2E3440", 14, mk); ctx.restore();
      txt("desktop", 450, 700, F.ui(700, 22), "#E9E1D4", "center", mk);
      phone(780, 770, 110, 200, 0.05, mk, (w, h) => { ctx.save(); ctx.translate(0, 0); ctx.rotate(t * 4); ctx.lineWidth = 6; ctx.strokeStyle = C.ink3; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 4.5); ctx.stroke(); ctx.restore(); });
      ctx.save(); ctx.globalAlpha = clamp(mk); ctx.translate(450, 790); ctx.rotate(t * 4); ctx.lineWidth = 8; ctx.strokeStyle = "#E9E1D4"; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 4.5); ctx.stroke(); ctx.restore();
      stamp("SLOW GAME = LOST PLAYERS", 1120, 790, C.red, seg(t, wt("g7", "slow") - 0.15, wt("g7", "slow") + 0.15), -0.04, 36);
    } });

  // ================= 6. PAYMENTS =================
  opener(5, "m1", ["STEP 6:", "PAYMENTS, KYC + REDEMPTIONS."], { sfx: () => [[wt("m2", "underestimate"), "hit"]],
    draw: (t) => stamp("OFTEN UNDERESTIMATED", 1030, 790, C.red, seg(t, wt("m2", "underestimate") - 0.15, wt("m2", "underestimate") + 0.15), -0.05, 44) });
  scene({ at: "m3", sec: 6, bg: "cream", mood: 4, head: ["TWO JOURNEYS:", "BUY AND REDEEM."],
    sfx: () => [[wt("m3", "buying"), "pop"], [wt("m3", "redeeming"), "pop"], ...["Cards", "ACH", "digital", "other"].map((w) => [wt("m4", w), "tick"]), [wt("m5", "sweepstakes"), "alert"], [wt("m5", "explicit"), "stamp"]],
    draw: (t, S) => {
      const bk = Math.max(0.35, pop(t, W_("m3", "buying"), 0.35)), rk = Math.max(0.35, pop(t, W_("m3", "redeeming"), 0.35));
      tag("PLAYER", 200, 420, 180, 80, 1, t, 220, { px: 30 });
      tag("BUY A COIN PACKAGE", 520, 420, 330, 80, bk, t, 221, { px: 26, badge: 1 }); arrow(295, 420, 345, 420, t, bk, true, C.ink2, 6);
      tag("PAYMENT PROVIDER", 900, 420, 300, 80, bk, t, 222, { px: 26 }); arrow(690, 420, 745, 420, t + 0.3, bk, true, C.ink2, 6);
      tag("PLAYER", 200, 560, 180, 80, 1, t, 223, { px: 30 });
      tag("REDEEM A PRIZE", 520, 560, 330, 80, rk, t, 224, { px: 26, badge: 2, bg: C.note }); arrow(295, 560, 345, 560, t + 0.5, rk, true, C.ink2, 6);
      tag("CHECKS → PAYOUT", 900, 560, 300, 80, rk, t, 225, { px: 26 }); arrow(690, 560, 745, 560, t + 0.8, rk, true, C.ink2, 6);
      ["cards", "ACH", "digital wallets", "other approved methods"].forEach((s, i) => strip(s, 230 + i * 260, 690, 26, C.ink, C.card, (rnd(i) - 0.5) * 0.08, pop(t, W_("m4", s === "cards" ? "Cards" : s.split(" ")[0]), 0.3), F.ui(700, 26)));
      const pk = pop(t, t0("m5") - 0.1, 0.35);
      tag("accepts iGaming ✓", 1250, 400, 280, 66, pk, t, 226, { px: 24 }); tag("accepts sweepstakes ?", 1250, 480, 280, 66, pk * pop(t, W_("m5", "sweepstakes"), 0.3), t, 227, { px: 24, bg: "#FBE0D8" });
      stamp("GET EXPLICIT APPROVAL", 800, 810, C.red, seg(t, wt("m5", "explicit") - 0.15, wt("m5", "explicit") + 0.15), -0.04, 44);
    } });
  scene({ at: "m6", sec: 6, bg: "cream", mood: 5, head: ["REDEMPTIONS:", "A CLEAR PROCESS."],
    sfx: () => ["Identity", "Eligibility", "Limits", "Fraud", "Payment", "Monitoring", "disputes"].map((w) => [wt("m7", w), "tick"]),
    draw: (t, S) => {
      const P = [["IDENTITY", "Identity"], ["ELIGIBILITY", "Eligibility"], ["LIMITS", "Limits"], ["FRAUD SCREEN", "Fraud"], ["PAYOUT", "Payment"], ["MONITORING", "Monitoring"], ["DISPUTES", "disputes"]];
      P.forEach(([s, w], i) => {
        const at = W_("m7", w), k = Math.max(0.3, pop(t, Math.min(at, S.t0 + 0.2 + i * 0.1), 0.3)), x = 190 + (i % 4) * 330, y = 430 + Math.floor(i / 4) * 200;
        tag(s, x, y, 280, 120, k, t, 230 + i, { px: 30, badge: i + 1, check: seg(t, at, at + 0.3), bg: t > at ? C.note : C.card });
        if (i % 4 < 3 && i < 6) arrow(x + 145, y, x + 185, y, t, k, false, C.ink2, 5);
      });
      const ph = clamp(seg(t, wt("m7", "Identity"), wt("m7", "disputes") + 0.4));
      strip("SC redemption request", lerp(190, 1180, ph), 330, 24, C.ink, C.yellow, 0.02, pop(t, S.t0 + 0.3, 0.3), F.ui(700, 24));
      NOTE_EX(1180, 840, 1);
    } });
  scene({ at: "m8", sec: 6, bg: "cream", mood: 4, head: ["KYC MATTERS", "MOST HERE."],
    sfx: () => [...["identity", "age", "suspicious", "multiple", "promo"].map((w) => [wt("m8", w), "tick"]), [wt("m9", "policy"), "drawer"], [wt("m10", "customer"), "stamp"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      const R = [["verify identity", W_("m8", "identity")], ["verify age", W_("m8", "age")], ["flag suspicious activity", W_("m8", "suspicious")], ["spot multiple accounts", W_("m8", "multiple")], ["stop promo abuse", W_("m8", "promo")]];
      listCard(130, 320, 560, "KYC CHECKS", R, t, a, 240, { gap: 70, px: 28 });
      const mk = pop(t, W_("m8", "multiple"), 0.35);
      [0, 1, 2].forEach((i) => tag("account " + (i + 1), 900 + i * 0, 380 + i * 80, 260, 64, mk, t, 241 + i, { px: 24, rot: (i - 1) * 0.04 }));
      tag("same device", 1210, 460, 200, 70, mk, t, 245, { px: 24, bg: "#FBE0D8", ink: C.red });
      for (let i = 0; i < 3; i++) dashed(1030, 380 + i * 80, 1110, 460, C.red, 4, mk);
      paper(1010, 720, 340, 180, "FAILED REDEMPTIONS + COMPLAINTS", pop(t, W_("m9", "policy"), 0.35), t, 246, true, 0.02);
      stamp("CAN'T REDEEM? WON'T STAY.", 520, 830, C.red, seg(t, wt("m10", "customer") - 0.15, wt("m10", "customer") + 0.15), -0.04, 40);
    } });

  // ================= 7. GEO + RG =================
  opener(6, "r1", ["STEP 7:", "GEOLOCATION + RESPONSIBLE GAMING."]);
  scene({ at: "r2", sec: 7, bg: "cream", mood: 6, head: ["NOT ONE MODEL", "FOR ALL 50 STATES."],
    sfx: () => [[wt("r2", "fifty"), "grains", 0.9], [wt("r3", "doesn't"), "hit"], [wt("r4", "California"), "alert"], [wt("r4", "Oklahoma"), "alert"], [wt("r5", "excluded"), "stamp"]],
    draw: (t, S) => {
      const dk = seg(t, wt("r3", "doesn't") - 0.1, wt("r3", "doesn't") + 0.2), ca = seg(t, W_("r4", "California"), wt("r4", "California") + 0.3), ok = seg(t, W_("r4", "Oklahoma"), wt("r4", "Oklahoma") + 0.3);
      usMap(130, 320, 50, t, 1, (st) => {
        if (st === "CA" && ca > 0.5) return { bg: C.red, ink: "#FFFFFF" };
        if (st === "OK" && ok > 0.5) return { bg: C.red, ink: "#FFFFFF" };
        return dk > 0.5 ? { bg: C.card, ink: C.ink3 } : { bg: C.green, ink: "#FFFFFF" };
      });
      strip(dk > 0.5 ? "state by state" : "same everywhere?", 450, 790, 30, "#FFFFFF", dk > 0.5 ? C.ink : C.green, -0.02, 1, F.ui(700, 30));
      tag("CALIFORNIA", 1080, 430, 400, 110, pop(t, W_("r4", "California"), 0.35), t, 250, { px: 40, sub: "ban in effect · Jan 2026", bg: "#FBE0D8" });
      tag("OKLAHOMA", 1080, 570, 400, 110, pop(t, W_("r4", "Oklahoma"), 0.35), t, 251, { px: 40, sub: "ban in effect · Nov 2026", bg: "#FBE0D8" });
      tag("YOUR LAWYERS: ALLOWED / EXCLUDED", 1080, 720, 460, 80, pop(t, t0("r5") - 0.1, 0.35), t, 252, { px: 22, bg: C.note });
      if (T.banSrc) SRC(T.banSrc, ca);
    } });
  scene({ at: "r6", sec: 7, bg: "cream", mood: 4, head: ["BLOCK BY STATE.", "NO RELEASE NEEDED."],
    sfx: () => [[wt("r6", "geolocation"), "pop"], [wt("r6", "VPN"), "alert"], [wt("r6", "state-level"), "lock"], [wt("r7", "purchases"), "snap"], [wt("r7", "gameplay"), "snap"], [wt("r7", "redemptions"), "snap"], [wt("r7", "edit"), "tick"], [wt("r8", "release"), "stamp"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      phone(260, 600, 230, 430, -0.03, a, (w, h) => {
        ctx.save(); ctx.translate(0, -60); ctx.beginPath(); ctx.arc(0, -20, 40, Math.PI, 0); ctx.lineTo(0, 50); ctx.closePath(); pfill(C.red, 0.4, 0.05); ctx.beginPath(); ctx.arc(0, -20, 15, 0, 7); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.restore();
        txt("location: State X", 0, 40, F.ui(700, 20), C.ink, "center"); txt("VPN / proxy?", 0, 80, F.ui(700, 20), C.red, "center", pop(t, W_("r6", "VPN"), 0.3));
      });
      NOTE_EX(260, 840, a);
      const lk = pop(t, W_("r6", "state-level"), 0.35);
      ctx.save(); ctx.translate(...boil(t, 260, 1.2)); pcard(700, 600, 420, 400, 0.01, C.card, 16, lk); ctx.restore();
      txt("STATE X · example", 700, 450, F.ui(700, 26), C.ink2, "center", lk);
      [["purchases", "purchases"], ["gameplay", "gameplay"], ["redemptions", "redemptions"]].forEach(([s, w], i) => toggle(760, 540 + i * 100, s, 1 - seg(t, wt("r7", w), wt("r7", w) + 0.25), lk));
      const ek = pop(t, W_("r7", "exclusion"), 0.35);
      ctx.save(); ctx.translate(...boil(t, 261, 1.2)); pcard(1160, 560, 360, 330, -0.02, "#2E3440", 14, ek); ctx.restore();
      txt("EXCLUSION LIST", 1160, 430, F.ui(700, 24), C.yellow, "center", ek);
      ["CA  blocked", "OK  blocked", "State X  blocked", "…"].forEach((s, i) => txt(s, 1020, 490 + i * 52, F.mono(26), "#E9E1D4", "left", ek * pop(t, W_("r7", "edit") + i * 0.15, 0.3)));
      if (Math.floor(t * 2) % 2 && ek > 0.5) { ctx.fillStyle = C.yellow; ctx.fillRect(1240, 606, 14, 30); }
      strip("config change, not a platform release", 1080, 810, 28, "#FFFFFF", C.green, -0.02, pop(t, W_("r8", "release"), 0.3), F.ui(700, 28));
    } });
  scene({ at: "r9", sec: 7, bg: "cream", mood: 5, head: ["RESPONSIBLE GAMING,", "BUILT INTO THE PLATFORM."],
    sfx: () => [...["Self-exclusion", "account", "session", "support", "step"].map((w) => [wt("r9", w), "pop"]), [wt("r10", "works"), "stamp"]],
    draw: (t, S) => {
      const T5 = [["SELF-EXCLUSION", "Self-exclusion"], ["ACCOUNT LIMITS", "account"], ["SESSION CONTROLS", "session"], ["PLAYER SUPPORT", "support"], ["A WAY TO STEP IN", "step"]];
      grid(T5.map(([s, w]) => [s, W_("r9", w)]), 130, 330, 5, 230, 130, 22, 0, t, 270, { px: 24 });
      const tk = pop(t, t0("r10") - 0.1, 0.35);
      paper(420, 660, 260, 260, "TERMS + CONDITIONS", tk, t, 275, false, -0.04);
      txt("written down…", 420, 830, F.ui(700, 26), C.ink2, "center", tk);
      server(1010, 650, 300, 250, "PLATFORM", t, pop(t, W_("r10", "platform"), 0.35));
      txt("…and built in", 1010, 830, F.ui(700, 26), C.green, "center", pop(t, W_("r10", "works"), 0.35));
      check(1180, 540, 0.8, C.green, seg(t, wt("r10", "works"), wt("r10", "works") + 0.3));
    } });

  // ================= 8. TERMS + SUPPORT =================
  opener(7, "t1", ["STEP 8:", "TERMS, PRIVACY + SUPPORT."]);
  scene({ at: "t2", sec: 8, bg: "cream", mood: 3, head: ["EVERY POLICY,", "BEFORE LAUNCH."],
    sfx: () => [...["Terms", "Official", "Privacy", "Responsible", "Promo", "redemption", "AML"].map((w) => [wt("t3", w), "drawer"]), [wt("t4", "counsel"), "stamp"]],
    draw: (t, S) => {
      const D = [["TERMS", "of service", "Terms"], ["OFFICIAL RULES", "sweepstakes", "Official"], ["PRIVACY", "policy", "Privacy"], ["RESP. GAMING", "policy", "Responsible"], ["PROMO TERMS", "+ conditions", "Promo"], ["REDEMPTION", "policy", "redemption"], ["AML + FRAUD", "where they apply", "AML"]];
      D.forEach(([h, sub, w], i) => {
        const r = i < 4 ? 0 : 1, c = r ? i - 4 : i, x = r ? 400 + c * 300 : 250 + c * 300, y = r ? 700 : 460;
        const k = Math.max(0.25, pop(t, Math.min(W_("t3", w), S.t0 + 0.2 + i * 0.12), 0.3));
        paper(x, y, 250, 200, h, k, t, 280 + i, i === 1, (rnd(i) - 0.5) * 0.06);
        txt(sub, x, y + 80, F.ui(600, 20), C.ink2, "center", k);
        check(x + 105, y - 85, 0.45, C.green, seg(t, W_("t4", "counsel"), wt("t4", "counsel") + 0.3 + i * 0.05));
      });
      stamp("REVIEWED BY COUNSEL", CX, 870, C.red, seg(t, wt("t4", "counsel") - 0.15, wt("t4", "counsel") + 0.15), -0.03, 38);
    } });
  scene({ at: "t5", sec: 8, bg: "cream", mood: 4, head: ["TRAIN SUPPORT.", "MAKE IT EASY TO REACH."],
    sfx: () => [...["verification", "payments", "promos", "redemptions", "complaints", "escalations"].map((w) => [wt("t5", w), "pop"]), [wt("t6", "reach"), "chime"], [wt("t6", "sink"), "drain", 1.0]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      phone(300, 600, 260, 480, -0.03, a, (w, h) => {
        txt("SUPPORT CHAT", 0, -h / 2 + 70, F.ui(700, 22), C.ink2, "center");
        ["Where's my redemption?", "Verify my ID?", "Promo didn't apply"].forEach((s, i) => { const k = pop(t, S.t0 + 0.4 + i * 0.6, 0.3); ctx.save(); ctx.globalAlpha *= clamp(k); rr(-w / 2 + 16 + (i % 2) * 20, -h / 2 + 110 + i * 80, w - 52, 60, 14); pfill(i % 2 ? C.note : "#FFFFFF", 0.3, 0.04); ctx.restore(); txt(s, -w / 2 + 28 + (i % 2) * 20, -h / 2 + 147 + i * 80, F.ui(600, 18), C.ink, "left", k); });
      });
      const TK = [["verification", "verification"], ["payments", "payments"], ["promos", "promos"], ["redemptions", "redemptions"], ["complaints", "complaints"], ["RG escalations", "escalations"]];
      txt("train the team on:", 620, 370, F.ui(700, 26), C.ink2, "left", a);
      TK.forEach(([s, w], i) => strip(s, 700 + (i % 2) * 280, 440 + Math.floor(i / 2) * 76, 28, C.ink, i === 5 ? C.note : C.card, (rnd(i) - 0.5) * 0.06, pop(t, W_("t5", w), 0.3), F.ui(700, 28)));
      const sk = seg(t, W_("t6", "sink"), wt("t6", "fast") + 0.4), stars = Math.round(lerp(5, 2, sk));
      for (let i = 0; i < 5; i++) spark(1220 + (i - 2) * 46 - 60, 720, 18, t, i < stars ? C.amber : C.creamDk, pop(t, W_("t6", "Great"), 0.3));
      txt("great tech + poor support", 1100, 790, F.ui(700, 24), C.red, "center", pop(t, W_("t6", "Great"), 0.3)); NOTE_EX(1100, 840, pop(t, W_("t6", "Great"), 0.3));
    } });

  // ================= 9. MARKETING =================
  opener(8, "k1", ["STEP 9:", "MARKETING + AFFILIATES."]);
  scene({ at: "k2", sec: 9, bg: "cream", mood: 5, head: ["NO PLAYERS,", "NO BUSINESS."],
    sfx: () => [...["SEO", "content", "influencers", "affiliates", "social", "email", "paid"].map((w) => [wt("k3", w), "tick"]), [wt("k4", "promotions"), "alert"], [wt("k4", "policy"), "stamp"]],
    draw: (t, S) => {
      const CH = [["SEO", "SEO"], ["CONTENT", "content"], ["INFLUENCERS", "influencers"], ["AFFILIATES", "affiliates"], ["SOCIAL", "social"], ["EMAIL + CRM", "email"], ["PAID ADS*", "paid"]];
      const pk = seg(t, W_("k4", "promotions"), wt("k4", "policy") + 0.3);
      CH.forEach(([s, w], i) => tag(s, 230 + (i % 4) * 310, 420 + Math.floor(i / 4) * 170, 270, 120, Math.max(0.3, pop(t, W_("k3", w), 0.3)), t, 290 + i, { px: 32, sub: pk * 7 > i ? "ad policy: check" : "", bg: pk * 7 > i ? C.note : C.card }));
      const pk0 = pop(t, S.t0 + 0.2, 0.35) * (1 - seg(t, t0("k3") - 0.2, t0("k3") + 0.2));
      tag("BEST PLATFORM ✓   PLAYERS: 0", CX, 800, 620, 100, pk0, t, 299, { px: 34, bg: C.note, ink: C.red });
      txt("* where allowed", 1170, 630, F.ui(600, 22), C.ink2, "center", pop(t, W_("k3", "paid"), 0.3));
      stamp("CHECK EACH CHANNEL'S POLICY", CX, 820, C.red, seg(t, wt("k4", "policy") - 0.15, wt("k4", "policy") + 0.15), -0.04, 40);
    } });
  scene({ at: "k5", sec: 9, bg: "cream", mood: 4, head: ["AFFILIATES:", "NO MISLEADING CLAIMS."],
    sfx: () => [[wt("k5", "guaranteed"), "snap"], [wt("k5", "risk-free"), "snap"], [wt("k5", "misleading"), "snap"], ...["registrations", "activity", "revenue", "commissions", "suspicious"].map((w) => [wt("k6", w), "tick"]), [wt("k7", "consent"), "lock"], [wt("k8", "bring"), "stamp"]],
    draw: (t, S) => {
      [["“GUARANTEED WINS!”", "guaranteed"], ["“RISK-FREE INCOME!”", "risk-free"], ["MISLEADING OFFERS", "misleading"]].forEach(([s, w], i) =>
        tag(s, 300, 380 + i * 110, 380, 86, Math.max(0.4, pop(t, W_("k5", w), 0.3)), t, 300 + i, { px: 28, bg: "#FBE0D8", ink: C.red, cross: seg(t, wt("k5", w), wt("k5", w) + 0.3) }));
      const a = pop(t, t0("k6") - 0.1, 0.35);
      const R = [["registrations", W_("k6", "registrations")], ["activity", W_("k6", "activity")], ["revenue", W_("k6", "revenue")], ["commissions", W_("k6", "commissions")], ["suspicious traffic ⚑", W_("k6", "suspicious")]];
      listCard(570, 320, 520, "AFFILIATE TRACKING", R, t, a, 305, { gap: 62, px: 28, dim: 0 });
      toggle(1300, 420, "consent", seg(t, wt("k7", "consent"), wt("k7", "consent") + 0.3), pop(t, W_("k7", "consent"), 0.3));
      stamp("NON-COMPLIANT ADS COST MORE", 830, 820, C.red, seg(t, wt("k8", "bring") - 0.15, wt("k8", "bring") + 0.15), -0.04, 40);
    } });

  // ================= 10. GO-LIVE =================
  opener(9, "v1", ["STEP 10:", "FINAL TESTING + GO-LIVE."]);
  scene({ at: "v2", sec: 10, bg: "cream", mood: 2, head: ["TEST THE WHOLE", "PLAYER JOURNEY."],
    sfx: () => [[wt("v2", "opens"), "pop"], ...[["v3", "Registration"], ["v3", "Age"], ["v3", "Account"], ["v4", "Coin"], ["v4", "free"], ["v4", "Gameplay"], ["v4", "Promo"], ["v5", "Prize"], ["v5", "redemption"], ["v5", "Customer"], ["v6", "Geolocation"], ["v6", "blocking"], ["v6", "Affiliate"], ["v7", "Failed"], ["v7", "Duplicate"], ["v7", "Suspicious"], ["v8", "Mobile"], ["v8", "reporting"]].map(([id, w]) => [wt(id, w), "tick"])],
    draw: (t, S) => {
      const TT = [["registration", "v3", "Registration"], ["age + ID checks", "v3", "Age"], ["account creation", "v3", "Account"], ["coin purchase", "v4", "Coin"], ["free entry (AMOE)", "v4", "free"], ["gameplay", "v4", "Gameplay"],
        ["promo credits", "v4", "Promo"], ["prize eligibility", "v5", "Prize"], ["redemption", "v5", "redemption"], ["customer support", "v5", "Customer"], ["geolocation", "v6", "Geolocation"], ["restricted states", "v6", "blocking"],
        ["affiliate tracking", "v6", "Affiliate"], ["failed payments", "v7", "Failed"], ["duplicate accounts", "v7", "Duplicate"], ["suspicious transactions", "v7", "Suspicious"], ["mobile layouts", "v8", "Mobile"], ["reporting + admin", "v8", "reporting"]];
      const a = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 310, 1.2)); pcard(CX, 600, 1260, 540, -0.006, C.card, 18, a); ctx.restore();
      strip("not just “does the site open?”", 1150, 330, 24, "#FFFFFF", C.red, 0.03, pop(t, W_("v2", "opens"), 0.3), F.ui(700, 24));
      TT.forEach(([s, id, w], i) => {
        const at = W_(id, w), c = Math.floor(i / 6), r = i % 6, x = 170 + c * 420, y = 400 + r * 80, on = t > at + 0.1;
        ctx.save(); ctx.globalAlpha = clamp(a); rr(x - 26, y - 26, 52, 52, 10); pfill(on ? "#E6F2E9" : C.card2, 0.3, 0.04); ctx.restore();
        check(x, y, 0.5, C.green, on ? seg(t, at + 0.1, at + 0.35) : 0);
        txt(s, x + 46, y + 10, F.ui(700, 28), on ? C.ink : C.ink3, "left", a);
      });
    } });
  scene({ at: "v9", sec: 10, bg: "rose", mood: 6, head: ["SIGN OFF ON", "THE FINAL VERSION."],
    sfx: () => [[wt("v9", "sign-off"), "stamp"], [wt("v9", "production"), "lock"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      server(520, 590, 360, 380, "PRODUCTION · FINAL", t, a, "#5B7A9A");
      tag("staging", 1060, 470, 240, 70, a, t, 320, { px: 28, cross: seg(t, W_("v9", "final"), wt("v9", "final") + 0.3) });
      tag("demo", 1060, 570, 240, 70, a, t, 321, { px: 28, cross: seg(t, W_("v9", "final"), wt("v9", "final") + 0.3) });
      tag("final production", 1060, 670, 300, 80, pop(t, W_("v9", "production"), 0.3), t, 322, { px: 28, bg: C.note, check: seg(t, wt("v9", "version"), wt("v9", "version") + 0.3) });
      stamp("LEGAL + COMPLIANCE SIGN-OFF", 600, 830, C.red, seg(t, wt("v9", "sign-off") - 0.15, wt("v9", "sign-off") + 0.15), -0.04, 40);
    } });
  scene({ at: "v10", sec: 10, bg: "cream", mood: 9, head: ["EVERY TEAM SIGNS.", "THEN YOU LAUNCH."],
    sfx: () => [[wt("v10", "document"), "drawer"], ...["v11", "v12", "v13", "v14", "v15"].map((id) => [t1(id) - 0.3, "stamp"]), [wt("v16", "launch"), "chord"]],
    draw: (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 330, 1.2)); pcard(560, 600, 900, 560, -0.01, C.card, 14, a); ctx.restore();
      title("GO-LIVE SIGN-OFF", 560, 380, 50, C.yellow, "center", a, 800);
      const SG = [["LEGAL", "structure · permitted states", "v11"], ["TECHNOLOGY", "stability · security", "v12"], ["PAYMENTS", "processing · redemptions", "v13"], ["COMPLIANCE", "player checks · fraud · policies", "v14"], ["BUSINESS", "support · marketing · launch", "v15"]];
      SG.forEach(([s, sub, id], i) => {
        const y = 450 + i * 82, k = Math.max(0.35, pop(t, t0(id) - 0.1, 0.3)), sg = seg(t, t1(id) - 0.4, t1(id));
        txt(s, 150, y + 10, F.ui(700, 30), C.ink, "left", k * a); txt(sub, 380, y + 10, F.ui(600, 24), C.ink2, "left", k * a);
        ctx.save(); ctx.globalAlpha = clamp(a); ctx.strokeStyle = C.ink3; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(790, y + 18); ctx.lineTo(980, y + 18); ctx.stroke();
        if (sg > 0) { ctx.strokeStyle = C.blue; ctx.lineWidth = 4; ctx.beginPath(); for (let j = 0; j <= 30 * sg; j++) { const x = 795 + j * 6, yy = y + 8 + Math.sin(j * 0.9 + i) * 10; j ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke(); }
        ctx.restore();
      });
      const lk = pop(t, W_("v16", "launch"), 0.4), pr = 1 + 0.05 * Math.sin(t * 6) * lk;
      ctx.save(); ctx.globalAlpha = clamp(Math.max(0.35, lk)); ctx.translate(1240, 600); ctx.scale(pr, pr); ctx.beginPath(); ctx.arc(0, 0, 120, 0, 7); pfill(lk > 0.5 ? C.green : C.ink3, 1); title("LAUNCH", 0, 18, 50, "#FFFFFF", "center", 1); ctx.restore();
      spark(1360, 460, 30, t, C.yellow, lk); spark(1120, 760, 24, t, C.yellow, lk);
    } });

  // ================= THE BIGGER PICTURE =================
  scene({ at: "z1", sec: 11, bg: "cream", mood: 8, head: ["THE BIGGER PICTURE:", "FIVE PILLARS."],
    sfx: () => [[wt("z2", "website"), "pop"], [wt("z3", "five"), "hit"], ...["Legal", "Technology", "Games", "Player", "marketing"].map((w) => [wt("z4", w), "rise", 0.6])],
    draw: (t, S) => {
      const wk = pop(t, W_("z2", "website"), 0.35) * (1 - seg(t, t0("z3"), t0("z3") + 0.4));
      tag("A WEBSITE + SOME GAMES", CX, 560, 560, 140, wk, t, 340, { px: 40 });
      const PL = [["LEGAL +", "COMPLIANCE", "Legal"], ["TECH +", "PLATFORM", "Technology"], ["GAMES +", "PAYMENTS", "Games"], ["PLAYER PROTECTION", "+ OPERATIONS", "Player"], ["MARKETING", "", "marketing"]];
      const rk = pop(t, W_("z3", "five"), 0.4);
      ctx.save(); ctx.globalAlpha = clamp(rk); poly([[200, 400], [CX, 320], [1310, 400]]); pfill(C.ink, 0.6, 0.05); ctx.restore();
      txt("A SUSTAINABLE BUSINESS", CX, 388, F.ui(700, 24), C.yellow, "center", rk);
      PL.forEach(([l1, l2, w], i) => {
        const k = seg(t, W_("z4", w), wt("z4", w) + 0.4), x = 290 + i * 232, hgt = 380 * backOut(k);
        if (k <= 0) return;
        ctx.save(); ctx.translate(...boil(t, 341 + i, 1.2)); rr(x - 90, 820 - hgt, 180, hgt, 8); pfill(i % 2 ? C.card : C.note, 0.8); ctx.restore();
        txt(l1, x, 520, F.ui(700, i === 3 ? 19 : 24), C.ink, "center", k); txt(l2, x, 552, F.ui(700, i === 3 ? 19 : 24), C.ink, "center", k);
        stepBadge(i + 1, x, 470, true, k, 22);
      });
      ctx.save(); ctx.globalAlpha = clamp(rk); rr(170, 820, 1170, 30, 6); pfill(C.ink2, 0.5, 0.05); ctx.restore();
    } });
  scene({ at: "z5", sec: 11, bg: "rose", mood: 6, head: ["DON'T ASK HOW FAST.", "ASK IF YOU'RE READY."],
    sfx: () => [[wt("z6", "fast"), "snap"], [wt("z7", "legal"), "pop"], [wt("z7", "technology"), "pop"], [wt("z7", "operations"), "pop"]],
    draw: (t, S) => {
      const fk = pop(t, t0("z6") - 0.1, 0.35);
      tag("“HOW FAST CAN WE LAUNCH?”", 430, 470, 600, 120, fk, t, 350, { px: 34, cross: seg(t, wt("z6", "launch"), wt("z6", "launch") + 0.3) });
      const R = [["right legal structure?", W_("z7", "legal")], ["right technology partner?", W_("z7", "technology")], ["right operations, long term?", W_("z7", "operations")]];
      listCard(800, 340, 600, "ASK INSTEAD", R, t, pop(t, t0("z7") - 0.1, 0.35), 351, { gap: 86, px: 32 });
      clock(300, 720, 70, t, fk, C.red, 12);
    } });
  scene({ at: "z8", sec: 11, bg: "cream", mood: 8, head: ["OUTSOURCE THE TECH.", "NOT THE RESPONSIBILITY."],
    sfx: () => [[wt("z8", "technology"), "pop"], [wt("z8", "KodeDice"), "chime"], [wt("z8", "operations"), "pop"], [wt("z9", "responsibility"), "lock"], [wt("z10", "business"), "stamp"]],
    draw: (t, S) => {
      const tk = pop(t, W_("z8", "technology"), 0.35);
      tag("TECHNOLOGY", 330, 400, 380, 90, tk, t, 360, { px: 34, sub: "" });
      txt("in-house, or a partner like", 330, 480, F.ui(600, 24), C.ink2, "center", tk);
      title("KODEDICE", 330, 545, 56, C.yellow, "center", pop(t, W_("z8", "KodeDice"), 0.35), 360);
      tag("OPERATIONS · LEGAL · COMPLIANCE HELP", 330, 660, 480, 90, pop(t, W_("z8", "operations"), 0.35), t, 361, { px: 22 });
      [400, 660].forEach((y, i) => arrow(580, y, 700, y, t + i * 0.4, [tk, pop(t, W_("z8", "operations"), 0.35)][i], true, C.green, 6));
      txt("can be outsourced", 640, 760, F.ui(700, 24), C.green, "center", tk);
      const rk = pop(t, W_("z9", "responsibility"), 0.4);
      ctx.save(); ctx.translate(...boil(t, 362, 1.4)); pcard(1080, 540, 480, 300, 0.02, C.note, 18, rk); ctx.restore();
      txt("UNDERSTANDING", 1080, 500, F.title(52), C.ink, "center", rk); txt("YOUR BUSINESS", 1080, 560, F.title(52), C.ink, "center", rk);
      txt("can't be outsourced", 1080, 630, F.ui(700, 26), C.red, "center", rk); pin(1080, 405);
      stamp("WEBSITE ≠ BUSINESS".replace("≠", "VS"), 1080, 800, C.red, seg(t, wt("z10", "business") - 0.15, wt("z10", "business") + 0.15), -0.04, 40);
    } });
  scene({ at: "z11", sec: 11, bg: "terra", mood: 10, head: ["RUN THE CHECKLIST", "BEFORE YOU COMMIT."],
    sfx: () => [[wt("z11", "capital"), "stamp"], [wt("z12", "follow"), "chord"]],
    draw: (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.translate(...boil(t, 370, 1.2)); pcard(560, 600, 860, 520, -0.01, C.card, 18, p); ctx.restore();
      STEPS.forEach((s, i) => {
        const c = i % 2, r = Math.floor(i / 2), at = S.t0 + 0.3 + i * 0.25;
        stepBadge(i + 1, 180 + c * 410, 400 + r * 90, true, p, 24); txt(s, 220 + c * 410, 410 + r * 90, F.ui(700, 26), C.ink, "left", p);
        check(160 + c * 410 + 360, 398 + r * 90, 0.4, C.green, seg(t, at, at + 0.3));
      });
      const k = pop(t, W_("z12", "follow"), 0.4), s = 1 + 0.04 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.globalAlpha = clamp(k); ctx.translate(1230, 520); ctx.scale(s, s); rr(-170, -56, 340, 112, 56); pfill(C.red, 1); title("FOLLOW", 0, 18, 52, "#FFFFFF", "center"); ctx.restore();
      txt("for practical iGaming tech", 1230, 620, F.ui(700, 24), "#FFF1E6", "center", k);
      spark(1380, 430, 30, t, C.yellow, k);
      txt("Educational, not legal advice. Get qualified counsel for your own launch.", CX, 900, F.ui(600, 24), "#FFF1E6", "center", p);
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

  const SURPRISE = [wt("i3", "reality"), wt("l5", "own", 0.9), wt("g5", "sweepstakes", 0.9), wt("r3", "doesn't"), wt("m10", "customer", 0.9)];
  const QUESTION = [["l17", 0], ["l18", 0], ["l20", 0], ["b3", 0], ["p11", 0], ["z5", 0]].map(([id]) => [t0(id), t0(id) + 1.7]);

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
