// Instagram cover for 2026-11-30-kyc-not-enough. 1080x1920; key content kept inside the 3:4 / 1:1 grid crops (y 420-1500).
(function () {
  const W = 1080, H = 1920;
  const ctx = document.getElementById("c").getContext("2d");
  const C = { ground: "#0B0B0A", ledger: "#151512", sheet2: "#1C1C18", sheet3: "#24241F", ivory: "#F7F5EF", ink: "#0E0E0C", honey: "#FFC21A", red: "#FF4A3D", grey: "#8D8B83", dim: "#5E5C55", rule: "rgba(255,255,255,0.045)", border: "rgba(255,255,255,0.10)" };
  const F = { cap: (px, w = 900) => `${w} ${px}px "Inter Tight", Inter, Arial, sans-serif`, mono: (w, px) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace` };
  // ---------- images ----------
  let presenter = null, slots = null;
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
  img.src = window.PRESENTER_SRC;
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  function txt(s, x, y, font, color, align = "left", track = 0) { ctx.save(); ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; if (track) ctx.letterSpacing = track + "px"; ctx.fillText(s, x, y); ctx.restore(); }
  function block(s, x, y, font, fill, color, align = "left", padX = 22, padY = 14) {
    ctx.save(); ctx.font = font; const m = ctx.measureText(s), w = m.width + padX * 2, asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
    const x0 = align === "center" ? x - w / 2 : x; ctx.fillStyle = fill; ctx.fillRect(x0, y - asc - padY, w, asc + desc + padY * 2);
    ctx.fillStyle = color; ctx.fillText(s, x0 + padX, y); ctx.restore(); return w;
  }
  function person(x, y, s, color, hood = false) {
    ctx.save(); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y - 40 * s, 30 * s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y + 34 * s, 56 * s, 42 * s, 0, Math.PI, 0); ctx.fill();
    if (hood) { ctx.strokeStyle = color; ctx.lineWidth = 10 * s; ctx.beginPath(); ctx.arc(x, y - 36 * s, 42 * s, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.fillStyle = C.ledger; ctx.fillRect(x - 20 * s, y - 46 * s, 40 * s, 10 * s); }
    ctx.restore();
  }
  function check(x, y, s, color) { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 7 * s; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(x - 20 * s, y); ctx.lineTo(x - 5 * s, y + 15 * s); ctx.lineTo(x + 22 * s, y - 16 * s); ctx.stroke(); ctx.restore(); }

  function render() {
    ctx.fillStyle = C.ground; ctx.fillRect(0, 0, W, H);
    // ledger sheet behind the grid-safe area
    ctx.fillStyle = C.ledger; ctx.fillRect(48, 380, 984, 1160);
    for (let y = 434; y < 1540; y += 54) { ctx.fillStyle = C.rule; ctx.fillRect(48, y, 984, 2); }
    ctx.fillStyle = "rgba(255,74,61,0.5)"; ctx.fillRect(106, 380, 2, 1160); ctx.fillRect(114, 380, 2, 1160);
    // bug
    ctx.font = F.cap(34); const w1 = ctx.measureText("KYC").width + 36; ctx.fillStyle = C.honey; ctx.fillRect(56, 150, w1, 62); txt("KYC", 74, 194, F.cap(34), C.ink);
    ctx.fillStyle = C.ink; ctx.fillRect(56 + w1, 150, 210, 62); txt("EXPLAINED", 74 + w1, 191, F.mono(700, 26), C.honey, "left", 2);
    // headline
    txt("KYC AT SIGNUP", 150, 560, F.cap(108), C.ivory);
    block("ISN'T ENOUGH", 150, 700, F.cap(108), C.honey, C.ink, "left", 20, 12);
    // stat
    ctx.font = F.cap(200); txt("+76%", 150, 980, F.cap(200), C.red);
    txt("ATTACK RATE ON GAMING &", 150, 1046, F.mono(700, 30), C.ivory, "left", 1);
    txt("GAMBLING SITES IN 2025", 150, 1088, F.mono(700, 30), C.ivory, "left", 1);
    // verified ID -> attacker strip
    rr(150, 1150, 330, 190, 18); ctx.fillStyle = C.sheet3; ctx.fill(); ctx.strokeStyle = C.border; ctx.lineWidth = 2; ctx.stroke();
    rr(172, 1172, 100, 146, 10); ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fill(); person(222, 1262, 0.6, "rgba(247,245,239,0.5)");
    ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fillRect(292, 1196, 160, 16); ctx.fillRect(292, 1230, 120, 16);
    block("VERIFIED ✓", 290, 1300, F.mono(700, 22), C.honey, C.ink, "left", 10, 7);
    ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 8; ctx.setLineDash([18, 12]); ctx.beginPath(); ctx.moveTo(510, 1245); ctx.lineTo(720, 1245); ctx.stroke(); ctx.restore();
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(740, 1245); ctx.lineTo(712, 1226); ctx.lineTo(712, 1264); ctx.fill();
    person(830, 1260, 1.15, C.red, true);
    txt("LOGIN ATTACKED", 830, 1370, F.mono(700, 22), C.red, "center", 1);
    txt("Source: LexisNexis Risk Solutions, Cybercrime Report 2026", 150, 1450, F.mono(500, 20), C.grey);
    // presenter bust, bottom right, outside the 1:1 crop
    if (presenter) {
      const g = ctx.createRadialGradient(840, 1800, 20, 840, 1800, 420); g.addColorStop(0, "rgba(255,194,26,0.18)"); g.addColorStop(1, "rgba(255,194,26,0)");
      ctx.fillStyle = g; ctx.fillRect(400, 1400, 680, 520);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 1545, W, H - 1545); ctx.clip();
      const s = 0.62; ctx.translate(840 - 424 * s, 1560 - 120 * s); ctx.scale(s, s); ctx.drawImage(presenter, 0, 0, 848, 1264); ctx.restore();
    }
    txt("Verified once.", 64, 1730, F.cap(50, 800), C.ivory);
    txt("Attacked at", 64, 1790, F.cap(50, 800), C.ivory);
    block("every login.", 64, 1856, F.cap(50, 900), C.honey, C.ink, "left", 12, 8);
  }
  window.render = render;
  Promise.all([document.fonts.ready, new Promise((r) => { const c = () => (presenter ? r() : setTimeout(c, 30)); c(); })]).then(() => { render(); window.READY = true; });
})();
