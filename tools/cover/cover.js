// Instagram Reel cover (1080x1920) drawn from a project's cover.json, in the Caption News look.
// Driven by tools/cover.mjs, which injects window.COVER (the JSON) and window.PRESENTER_SRC, then calls window.startCover().
// Key content sits inside y 420-1500 so the profile-grid crops (3:4 and 1:1) keep it; the tagline + presenter sit below.
(function () {
  const W = 1080, H = 1920;
  const ctx = document.getElementById("c").getContext("2d");
  const C = { ground: "#0B0B0A", ledger: "#151512", sheet3: "#24241F", ivory: "#F7F5EF", ink: "#0E0E0C", honey: "#FFC21A", red: "#FF4A3D", grey: "#8D8B83", rule: "rgba(255,255,255,0.045)", border: "rgba(255,255,255,0.10)" };
  const F = { cap: (px, w = 900) => `${w} ${px}px "Inter Tight", Inter, Arial, sans-serif`, mono: (w, px) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace` };
  let presenter = null;
  const SHIRT = [36, 64, 107]; // navy tee
  const img = new Image();
  img.onload = () => {
    const oc = document.createElement("canvas"); oc.width = img.width; oc.height = img.height;
    const o = oc.getContext("2d"); o.drawImage(img, 0, 0);
    const d = o.getImageData(0, 0, oc.width, oc.height), p = d.data, w = oc.width, h = oc.height;
    const seen = new Uint8Array(w * h), stack = [];
    const isBg = (i) => p[i * 4] > 226 && p[i * 4 + 1] > 226 && p[i * 4 + 2] > 226;
    for (let x = 0; x < w; x++) stack.push(x);
    for (let y = 0; y < h; y++) { stack.push(y * w); stack.push(y * w + w - 1); }
    while (stack.length) {
      const i = stack.pop(); if (seen[i] || !isBg(i)) continue; seen[i] = 1;
      const x = i % w, y = (i / w) | 0;
      if (x > 0) stack.push(i - 1); if (x < w - 1) stack.push(i + 1); if (y > 0) stack.push(i - w); if (y < h - 1) stack.push(i + w);
    }
    const sy = h / 1264; // source scale
    for (let i = 0; i < w * h; i++) {
      if (seen[i]) { p[i * 4 + 3] = 0; continue; }
      const y = (i / w) | 0;
      if (y < 575 * sy) continue;
      const r = p[i * 4], g = p[i * 4 + 1], b = p[i * 4 + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (mx > 120 && mx - mn < 46 && b >= r - 6) { // white / lavender-grey shirt pixels (skin is warm and saturated)
        const L = (r + g + b) / 765; const k = Math.pow(L, 1.6);
        p[i * 4] = SHIRT[0] * (0.35 + k); p[i * 4 + 1] = SHIRT[1] * (0.35 + k); p[i * 4 + 2] = SHIRT[2] * (0.35 + k);
      }
    }
    o.putImageData(d, 0, 0); presenter = oc;
  };
  function txt(s, x, y, font, color, align = "left", track = 0) { ctx.save(); ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; if (track) ctx.letterSpacing = track + "px"; ctx.fillText(s, x, y); ctx.restore(); }
  function block(s, x, y, font, fill, color, padX = 20, padY = 12) {
    ctx.save(); ctx.font = font; const m = ctx.measureText(s), w = m.width + padX * 2, asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
    ctx.fillStyle = fill; ctx.fillRect(x, y - asc - padY, w, asc + desc + padY * 2); ctx.fillStyle = color; ctx.fillText(s, x + padX, y); ctx.restore(); return w;
  }
  function fit(lines, maxW, px, weight = 900, min = 56) { // largest size (<= px) at which every line fits maxW
    for (; px > min; px -= 2) { ctx.font = F.cap(px, weight); if (lines.every((s) => ctx.measureText(s).width <= maxW)) break; }
    return px;
  }

  function render() {
    const J = window.COVER || {};
    const col = (k) => (k === "honey" ? C.honey : k === "ivory" ? C.ivory : C.red);
    ctx.fillStyle = C.ground; ctx.fillRect(0, 0, W, H);
    // ledger sheet over the grid-safe area
    ctx.fillStyle = C.ledger; ctx.fillRect(48, 380, 984, 1160);
    for (let y = 434; y < 1540; y += 54) { ctx.fillStyle = C.rule; ctx.fillRect(48, y, 984, 2); }
    ctx.fillStyle = "rgba(255,74,61,0.5)"; ctx.fillRect(106, 380, 2, 1160); ctx.fillRect(114, 380, 2, 1160);
    // channel bug
    const kicker = (J.kicker || "TECH").toUpperCase();
    ctx.font = F.cap(34); const w1 = ctx.measureText(kicker).width + 36; ctx.fillStyle = C.honey; ctx.fillRect(56, 150, w1, 62); txt(kicker, 74, 194, F.cap(34), C.ink);
    ctx.fillStyle = C.ink; ctx.fillRect(56 + w1, 150, 210, 62); txt("EXPLAINED", 74 + w1, 191, F.mono(700, 26), C.honey, "left", 2);
    // headline: line 1 ivory, line 2 on a honey block
    const hl = (J.headline || ["", ""]).map((s) => s.toUpperCase());
    const hp = fit(hl, 820, 112);
    txt(hl[0] || "", 150, 520 + hp * 0.4, F.cap(hp), C.ivory);
    if (hl[1]) block(hl[1], 150, 660 + hp * 0.4, F.cap(hp), C.honey, C.ink);
    // big stat + label
    let y = 980;
    if (J.stat) {
      const sp = fit([J.stat], 820, 200, 900, 90);
      txt(J.stat, 150, y, F.cap(sp), col(J.statColor));
      (J.statLabel || []).slice(0, 2).forEach((s, i) => txt(s.toUpperCase(), 150, y + 66 + i * 42, F.mono(700, 30), C.ivory, "left", 1));
    }
    // chips: up to 3 short labels, one row of cards
    const chips = (J.chips || []).slice(0, 3);
    if (chips.length) {
      const gap = 20, cw = (820 - gap * (chips.length - 1)) / chips.length;
      chips.forEach((s, i) => {
        const x = 150 + i * (cw + gap); ctx.fillStyle = C.sheet3; ctx.fillRect(x, 1180, cw, 150); ctx.fillStyle = i === chips.length - 1 ? C.red : C.honey; ctx.fillRect(x, 1180, 10, 150);
        const words = s.split(" "); let cp = 40; ctx.font = F.cap(cp, 800);
        while (cp > 24 && words.some((w) => ctx.measureText(w).width > cw - 50)) { cp -= 2; ctx.font = F.cap(cp, 800); }
        // greedy wrap to 2 lines
        const lines = [""]; words.forEach((w) => { const t = (lines[lines.length - 1] + " " + w).trim(); if (ctx.measureText(t).width <= cw - 50 || !lines[lines.length - 1]) lines[lines.length - 1] = t; else lines.push(w); });
        lines.slice(0, 2).forEach((l, k) => txt(l, x + 30, 1180 + (lines.length > 1 ? 66 : 88) + k * (cp + 8), F.cap(cp, 800), C.ivory));
      });
    }
    if (J.source) txt(J.source, 150, 1450, F.mono(500, 20), C.grey);
    // presenter bust bottom-right, below the grid crop
    if (presenter) {
      const g = ctx.createRadialGradient(840, 1800, 20, 840, 1800, 420); g.addColorStop(0, "rgba(255,194,26,0.18)"); g.addColorStop(1, "rgba(255,194,26,0)");
      ctx.fillStyle = g; ctx.fillRect(400, 1400, 680, 520);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 1545, W, H - 1545); ctx.clip();
      const s = 0.62; ctx.translate(840 - 424 * s, 1560 - 120 * s); ctx.scale(s, s); ctx.drawImage(presenter, 0, 0, 848, 1264); ctx.restore();
    }
    // tagline (the loop line): last line on a honey block
    const tg = (J.tagline || []).slice(0, 3);
    const tp = fit(tg, 560, 50, 900, 34);
    tg.forEach((s, i) => { const yy = 1856 - (tg.length - 1 - i) * 62; if (i === tg.length - 1) block(s, 64, yy, F.cap(tp, 900), C.honey, C.ink, 12, 8); else txt(s, 64, yy, F.cap(tp, 800), C.ivory); });
  }
  window.render = render;
  window.startCover = () => new Promise((res) => {
    img.src = window.PRESENTER_SRC;
    const fonts = ['900 100px "Inter Tight"', '800 100px "Inter Tight"', '700 30px "JetBrains Mono"', '500 20px "JetBrains Mono"'].map((f) => document.fonts.load(f).catch(() => null));
    Promise.all([...fonts, new Promise((r) => { const c = () => (presenter ? r() : setTimeout(c, 30)); c(); })]).then(() => { render(); window.READY = true; res(); });
  });
})();
