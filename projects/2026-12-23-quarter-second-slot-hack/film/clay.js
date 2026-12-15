// Clay kit: a code-drawn claymation look for Canvas 2D (no images, no 3D library).
// Every shape is a lump of plasticine: a lit gradient (light top-left, dark bottom-right), a bevel,
// a thumb-print texture and a soft contact shadow. Characters are built from balls, slabs and tubes.
// Usage: const K = ClayKit(ctx);  K.ball(...), K.slab(...), K.tube(...), K.figure(...), K.slot(...)
window.ClayKit = function (ctx) {
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const hex = (c) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
  const lite = (h, k) => hex(rgb(h).map((v) => v + (255 - v) * k));
  const dark = (h, k) => hex(rgb(h).map((v) => v * (1 - k)));
  const FT = (px) => `400 ${px}px "Titan One", "Fredoka", Impact, sans-serif`;
  const FU = (w, px) => `${w} ${px}px Fredoka, Inter, Arial, sans-serif`;

  // thumb-print / kneaded texture
  const TEX_C = (function () {
    const g = document.createElement("canvas"); g.width = g.height = 256; const x = g.getContext("2d");
    const img = x.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) { const v = 128 + (rnd(i * 0.37) - 0.5) * 70; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 9; k++) {   // faint fingerprint whorls and dents
      const cx = rnd(k * 3.1) * 256, cy = rnd(k * 5.3) * 256, rot = rnd(k) * 3;
      for (let r = 6; r < 46; r += 5) { x.beginPath(); x.ellipse(cx, cy, r, r * 0.7, rot, 0.3, 5.2); x.lineWidth = 1.6; x.strokeStyle = k % 2 ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.10)"; x.stroke(); }
    }
    for (let k = 0; k < 40; k++) { x.beginPath(); x.arc(rnd(k * 9.1) * 256, rnd(k * 4.7) * 256, 2 + rnd(k) * 5, 0, 7); x.fillStyle = k % 2 ? "rgba(0,0,0,0.07)" : "rgba(255,255,255,0.07)"; x.fill(); }
    return g;
  })();
  const TEX = ctx.createPattern(TEX_C, "repeat");
  const shadowOn = (sh) => { ctx.shadowColor = "rgba(18,8,28,0.45)"; ctx.shadowBlur = 22 * sh; ctx.shadowOffsetY = 12 * sh; ctx.shadowOffsetX = 5 * sh; };
  const texture = (a = 0.5) => { ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = TEX; ctx.fill(); ctx.restore(); };

  // a ball (or squashed ball) of clay
  function ball(cx, cy, r, col, o = {}) {
    const sx = o.sx || 1, sy = o.sy || 1, sh = o.sh === undefined ? 1 : o.sh;
    ctx.save(); ctx.translate(cx, cy); if (o.rot) ctx.rotate(o.rot); ctx.scale(sx, sy);
    const g = ctx.createRadialGradient(-r * 0.35, -r * 0.42, r * 0.08, 0, 0, r * 1.15);
    g.addColorStop(0, lite(col, 0.32)); g.addColorStop(0.45, col); g.addColorStop(1, dark(col, 0.34));
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7);
    if (sh) shadowOn(sh * Math.min(1, r / 40)); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = "transparent";
    if (r > 16) texture(0.45);
    ctx.restore();
  }
  // a slab (rounded block) of clay; o.rot rotates around its centre
  function slab(x, y, w, h, r, col, o = {}) {
    const sh = o.sh === undefined ? 1 : o.sh;
    ctx.save(); if (o.rot) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(o.rot); ctx.translate(-x - w / 2, -y - h / 2); }
    r = Math.min(r, w / 2, h / 2);
    const g = ctx.createLinearGradient(x, y, x + w * 0.35, y + h);
    g.addColorStop(0, lite(col, 0.22)); g.addColorStop(0.4, col); g.addColorStop(1, dark(col, 0.26));
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (sh) shadowOn(sh); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); ctx.clip(); const b = Math.min(7, w * 0.08, h * 0.08);
    ctx.lineWidth = b * 2; ctx.strokeStyle = "rgba(255,255,255,0.22)"; ctx.beginPath(); ctx.roundRect(x + b, y + b, w, h, r); ctx.stroke();
    ctx.strokeStyle = "rgba(0,0,0,0.20)"; ctx.beginPath(); ctx.roundRect(x - b, y - b, w, h, r); ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (w > 30 && h > 30) texture(0.45);
    ctx.restore();
  }
  // a rolled sausage of clay from A to B
  function tube(x0, y0, x1, y1, w, col, sh = 1) {
    ctx.save(); ctx.lineCap = "round";
    const seg = (ox, oy, lw, c, a = 1) => { ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x0 + ox, y0 + oy); ctx.lineTo(x1 + ox, y1 + oy + 0.01); ctx.stroke(); };
    const A = ctx.globalAlpha;
    if (sh) shadowOn(sh * Math.min(1, w / 40)); seg(0, 0, w, dark(col, 0.26), A); ctx.shadowColor = "transparent";
    seg(-w * 0.05, -w * 0.06, w * 0.8, col, A); seg(-w * 0.17, -w * 0.2, w * 0.26, lite(col, 0.3), A * 0.75);
    ctx.restore();
  }
  // any path as clay: pathFn builds the path; bbox [x,y,w,h] for the lighting
  function shape(pathFn, bb, col, sh = 1) {
    ctx.save(); const g = ctx.createLinearGradient(bb[0], bb[1], bb[0] + bb[2] * 0.35, bb[1] + bb[3]);
    g.addColorStop(0, lite(col, 0.22)); g.addColorStop(0.4, col); g.addColorStop(1, dark(col, 0.26));
    ctx.beginPath(); pathFn(); if (sh) shadowOn(sh); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = "transparent"; texture(0.45); ctx.restore();
  }
  // chunky clay lettering
  function text(s, x, y, px, col = "#FFF3D6", align = "center", a = 1, maxW = 0, edge = "#1B1226") {
    if (a <= 0 || !s) return 0;
    ctx.save(); ctx.globalAlpha *= clamp(a); let p = px; ctx.font = FT(p);
    if (maxW) while (ctx.measureText(s).width > maxW && p > 20) { p -= 2; ctx.font = FT(p); }
    ctx.textAlign = align; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round";
    if (edge) { ctx.shadowColor = "rgba(10,4,18,0.5)"; ctx.shadowBlur = p * 0.14; ctx.shadowOffsetY = p * 0.09; ctx.lineWidth = p * 0.2; ctx.strokeStyle = edge; ctx.strokeText(s, x, y); ctx.shadowColor = "transparent"; }
    const g = ctx.createLinearGradient(0, y - p * 0.85, 0, y + p * 0.1); g.addColorStop(0, lite(col, 0.3)); g.addColorStop(0.55, col); g.addColorStop(1, dark(col, 0.2));
    ctx.fillStyle = g; ctx.fillText(s, x, y); const w = ctx.measureText(s).width; ctx.restore(); return w;
  }
  function plain(s, x, y, font, col, align = "center", a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); ctx.font = font; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = "alphabetic"; ctx.fillText(s, x, y); ctx.restore(); }
  const measure = (s, font) => { ctx.save(); ctx.font = font; const w = ctx.measureText(s).width; ctx.restore(); return w; };
  // a clay sign: text pressed into a slab; returns its width
  function sign(s, cx, cy, px, col = "#F4E6C8", ink = "#2A1B33", rot = 0, a = 1, font = null) {
    const f = font || FU(700, px), w = measure(s, f) + px * 1.0, h = px * 1.55;
    if (a <= 0) return w;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    slab(-w / 2, -h / 2, w, h, h * 0.42, col, { sh: 0.7 });
    ctx.font = f; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillText(s, 1, px * 0.07 + 2); ctx.fillStyle = ink; ctx.fillText(s, 0, px * 0.05);
    ctx.restore(); return w;
  }
  // the set: a wall, a tabletop floor, a soft spotlight and out-of-focus clay lumps for depth
  function backdrop(W, H, wall, floor, hy, o = {}) {
    let g = ctx.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, dark(wall, 0.45)); g.addColorStop(1, wall);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, hy);
    g = ctx.createRadialGradient(o.sx || W / 2, o.sy || hy * 0.62, 40, o.sx || W / 2, o.sy || hy * 0.62, W * 0.9);
    g.addColorStop(0, "rgba(255,240,210,0.30)"); g.addColorStop(1, "rgba(255,240,210,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, hy);
    (o.blobs || []).forEach(([x, y, r, c]) => { const b = ctx.createRadialGradient(x, y, r * 0.2, x, y, r); b.addColorStop(0, c); b.addColorStop(1, "rgba(0,0,0,0)"); ctx.globalAlpha = 0.5; ctx.fillStyle = b; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1; });
    g = ctx.createLinearGradient(0, hy, 0, H); g.addColorStop(0, dark(floor, 0.18)); g.addColorStop(0.25, floor); g.addColorStop(1, dark(floor, 0.4));
    ctx.fillStyle = g; ctx.fillRect(0, hy, W, H - hy);
    g = ctx.createLinearGradient(0, hy - 26, 0, hy + 30); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, "rgba(0,0,0,0.28)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, hy - 26, W, 56);
    ctx.save(); ctx.globalAlpha = 0.5; ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = TEX; ctx.fillRect(0, 0, W, H); ctx.restore();
    g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.78); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(8,2,16,0.55)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function floorShadow(cx, cy, rx, ry = rx * 0.2, a = 0.34) { ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx); const g = ctx.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx); g.addColorStop(0, `rgba(10,4,18,${a})`); g.addColorStop(1, "rgba(10,4,18,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore(); }

  // a clay phone; screenFn(w,h) draws on the screen (origin = screen centre)
  function phone(cx, cy, w, h, rot = 0, screenFn = null, col = "#2A2433") {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    slab(-w / 2, -h / 2, w, h, w * 0.18, col, { sh: 0.8 });
    const iw = w * 0.84, ih = h * 0.88; ctx.beginPath(); ctx.roundRect(-iw / 2, -ih / 2, iw, ih, w * 0.12); ctx.fillStyle = "#101820"; ctx.fill();
    if (screenFn) { ctx.save(); ctx.clip(); screenFn(iw, ih); ctx.restore(); }
    ctx.restore();
  }
  function coin(cx, cy, r, rot = 0) { ball(cx, cy, r, "#F2B92E", { sy: 0.92, rot, sh: 0.5 }); ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r * 0.62, 0, 7); ctx.lineWidth = r * 0.14; ctx.strokeStyle = "rgba(120,70,0,0.45)"; ctx.stroke(); ctx.restore(); }
  function symbol(sym, cx, cy, sz) {
    if (sym === "7") text("7", cx, cy + sz * 0.36, sz, "#E2452F", "center", 1, 0, "#5A1410");
    else if (sym === "ch") { tube(cx - sz * 0.12, cy - sz * 0.05, cx + sz * 0.05, cy - sz * 0.4, sz * 0.09, "#3E9B4F", 0); tube(cx + sz * 0.2, cy, cx + sz * 0.05, cy - sz * 0.4, sz * 0.09, "#3E9B4F", 0); ball(cx - sz * 0.16, cy + sz * 0.12, sz * 0.2, "#D8323A", { sh: 0.3 }); ball(cx + sz * 0.2, cy + sz * 0.16, sz * 0.2, "#D8323A", { sh: 0.3 }); }
    else if (sym === "bell") { ball(cx, cy, sz * 0.3, "#F2B92E", { sh: 0.3, sy: 1.1 }); ball(cx, cy + sz * 0.36, sz * 0.09, "#C8861A", { sh: 0 }); }
    else if (sym === "bar") { slab(cx - sz * 0.38, cy - sz * 0.16, sz * 0.76, sz * 0.32, 8, "#2E6FD8", { sh: 0.3 }); plain("BAR", cx, cy + sz * 0.09, FU(700, sz * 0.24), "#FFFFFF"); }
    else text("?", cx, cy + sz * 0.3, sz * 0.8, "#8E7BB5", "center", 1, 0, null);
  }
  const SYMS = ["ch", "bell", "bar", "7"];
  // a slot machine. o: col, reels [3], spin (true = reels rolling), press (0..1 button down), sign, glow (0..1), back (true = back view)
  function slot(cx, by, s, o = {}, t = 0) {
    const col = o.col || "#7B3FC4", f = Math.floor(t * 12);
    ctx.save(); ctx.translate(cx, by); ctx.scale(s, s);
    floorShadow(10, 0, 230, 40);
    slab(-150, -520, 300, 520, 40, col);
    slab(-135, -610, 270, 110, 36, o.signCol || "#F2B92E");
    text(o.sign || "SLOTS", 0, -536, 56, "#E2452F", "center", 1, 230, "#5A1410");
    for (let i = 0; i < 7; i++) ball(-108 + i * 36, -494, 8, (f + i) % 2 ? "#FFF3D6" : "#F2B92E", { sh: 0 });
    if (o.back) { slab(-118, -440, 236, 300, 18, dark(col, 0.35), { sh: 0.3 }); ctx.restore(); return; }
    slab(-124, -452, 248, 184, 20, "#1B1530", { sh: 0.4 });
    for (let i = 0; i < 3; i++) {
      const x = -112 + i * 76;
      slab(x, -440, 72, 160, 12, "#FFF3D6", { sh: 0 });
      ctx.save(); ctx.beginPath(); ctx.rect(x, -440, 72, 160); ctx.clip();
      if (o.spin) { const k = (f * 3 + i * 5) % 4; symbol(SYMS[k], x + 36, -360 - 30 + ((f + i) % 3) * 30, 72); ctx.fillStyle = "rgba(27,21,48,0.16)"; for (let j = 0; j < 4; j++) ctx.fillRect(x + 6 + j * 17, -440, 6, 160); }
      else symbol((o.reels || ["7", "7", "7"])[i], x + 36, -360, 80);
      ctx.restore();
    }
    if (o.glow) { ctx.save(); ctx.globalAlpha = 0.35 * o.glow; ctx.fillStyle = "#FFE27A"; ctx.beginPath(); ctx.roundRect(-124, -452, 248, 184, 20); ctx.fill(); ctx.restore(); }
    slab(-124, -250, 248, 84, 18, dark(col, 0.3), { sh: 0.3 });
    const pr = (o.press || 0) * 8;
    ball(0, -208 + pr, 32, "#E2452F", { sy: 0.62 - (o.press || 0) * 0.14, sh: 0.5 }); plain("SPIN", 0, -200 + pr, FU(700, 18), "#FFFFFF");
    slab(-112, -130, 224, 64, 24, "#1B1530", { sh: 0.3 });
    tube(150, -360, 190, -450 + (o.pull || 0) * 60, 20, "#B8B4C4", 0.6); ball(190, -462 + (o.pull || 0) * 60, 28, "#E2452F", { sh: 0.6 });
    ctx.restore();
  }
  // googly clay eye
  function eye(cx, cy, r, lx = 0, ly = 0, blink = false, skin = "#F0C39A") {
    if (blink) { tube(cx - r * 0.8, cy, cx + r * 0.8, cy, r * 0.35, dark(skin, 0.35), 0); return; }
    ball(cx, cy, r, "#FFFFFF", { sh: 0.25 }); ball(cx + lx * r * 0.42, cy + ly * r * 0.42, r * 0.46, "#1B1226", { sh: 0 });
    ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.beginPath(); ctx.arc(cx + lx * r * 0.42 - r * 0.14, cy + ly * r * 0.42 - r * 0.16, r * 0.12, 0, 7); ctx.fill();
  }
  // a clay figure. (x, y) = feet. o: body, pants, skin, hat ("hood"|"cap"|"beanie"|"hair"|"bald"), hatCol, armL/armR (deg, 0 = down, 90 = out, 180 = up),
  // look [dx,dy], mouth (number open 0..1 | "smile" | "flat" | "o"), glasses, label, hold ("phone"), flip, blink. Returns {handL, handR, head} in canvas coords.
  function figure(x, y, s, o = {}, t = 0) {
    const body = o.body || "#3E9B6A", pants = o.pants || "#39456E", skin = o.skin || "#F0C39A", shoe = o.shoe || "#3A2A22";
    const look = o.look || [0, 0], fl = o.flip ? -1 : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * fl, s);
    floorShadow(0, 0, 130, 24);
    tube(-38, -118, -42, -22, 46, pants, 0.5); tube(38, -118, 42, -22, 46, pants, 0.5);
    ball(-52, -16, 36, shoe, { sx: 1.3, sy: 0.62, sh: 0.5 }); ball(52, -16, 36, shoe, { sx: 1.3, sy: 0.62, sh: 0.5 });
    const arm = (side, ang) => { const a = (ang * Math.PI) / 180, sx = side * 74, sy = -258, ex = sx + side * Math.sin(a) * 118, ey = sy + Math.cos(a) * 118; tube(sx, sy, ex, ey, 42, body, 0.5); ball(ex, ey, 27, skin, { sh: 0.4 }); return [ex, ey]; };
    const hL = arm(-1, o.armL === undefined ? 14 : o.armL);
    slab(-84, -300, 168, 206, 74, body);
    if (o.tie) { tube(0, -285, 0, -200, 18, o.tie, 0); }
    if (o.label) { ctx.save(); ctx.scale(fl, 1); plain(o.label, 0, -196, FU(700, 30), o.labelCol || "#FFFFFF"); ctx.restore(); }
    if (o.hat === "hood") ball(0, -372, 100, dark(body, 0.12), { sh: 0.6 });
    ball(0, -366, 84, skin, { sh: 0.7 });
    ball(-84, -362, 17, skin, { sh: 0 }); ball(84, -362, 17, skin, { sh: 0 });
    if (o.hat === "hair") ball(0, -420, 76, o.hatCol || "#3A2A22", { sy: 0.56, sh: 0.3 });
    if (o.hat === "beanie") { ball(0, -418, 80, o.hatCol || "#E08A2E", { sy: 0.62, sh: 0.3 }); tube(-70, -396, 70, -396, 26, dark(o.hatCol || "#E08A2E", 0.15), 0); ball(0, -470, 16, lite(o.hatCol || "#E08A2E", 0.2), { sh: 0 }); }
    if (o.hat === "cap") { ball(0, -420, 80, o.hatCol || "#24365E", { sy: 0.55, sh: 0.3 }); slab(-10, -410, 110, 22, 11, dark(o.hatCol || "#24365E", 0.2), { sh: 0.3 }); ball(0, -432, 12, "#F2B92E", { sh: 0 }); }
    if (o.hat === "hood") { ctx.save(); ctx.beginPath(); ctx.rect(-120, -480, 240, 78); ctx.clip(); ball(0, -372, 100, dark(body, 0.04), { sh: 0 }); ctx.restore(); }
    const bl = o.blink !== undefined ? o.blink : (t + (o.seed || 0) * 0.7 + 0.6) % 3.2 < 0.13;
    eye(-30, -376, 21, look[0], look[1], bl, skin); eye(30, -376, 21, look[0], look[1], bl, skin);
    if (o.glasses) { ctx.save(); ctx.lineWidth = 7; ctx.strokeStyle = "#1B1226"; [-30, 30].forEach((ex) => { ctx.beginPath(); ctx.arc(ex, -376, 27, 0, 7); ctx.stroke(); }); ctx.beginPath(); ctx.moveTo(-3, -376); ctx.lineTo(3, -376); ctx.stroke(); ctx.restore(); }
    ball(look[0] * 4, -350, 14, dark(skin, 0.08), { sh: 0.3 });
    const m = o.mouth === undefined ? "flat" : o.mouth;
    ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = "#5A1E1A"; ctx.lineWidth = 7;
    if (m === "smile") { ctx.beginPath(); ctx.arc(0, -330, 26, 0.25, Math.PI - 0.25); ctx.stroke(); }
    else if (m === "flat") { ctx.beginPath(); ctx.moveTo(-18, -316); ctx.lineTo(18, -316); ctx.stroke(); }
    else if (m === "sad") { ctx.beginPath(); ctx.arc(0, -296, 24, Math.PI + 0.35, -0.35); ctx.stroke(); }
    else { const op = m === "o" ? 0.8 : clamp(+m); ctx.fillStyle = "#5A1E1A"; ctx.beginPath(); ctx.ellipse(0, -316, 13 + op * 4, 3 + op * 15, 0, 0, 7); ctx.fill(); }
    ctx.restore();
    const hR = arm(1, o.armR === undefined ? 14 : o.armR);
    if (o.hold === "phone") phone(hR[0] + 6, hR[1] - 26, 50, 92, 0.12, (w, h) => { ctx.fillStyle = o.phoneCol || "#3BD67A"; ctx.fillRect(-w / 2, -h / 2, w, h); });
    ctx.restore();
    return { handL: [x + fl * s * hL[0], y + s * hL[1]], handR: [x + fl * s * hR[0], y + s * hR[1]], head: [x, y - s * 366] };
  }
  return { ball, slab, tube, shape, text, plain, sign, measure, backdrop, floorShadow, phone, coin, symbol, slot, eye, figure, lite, dark, FT, FU, TEX };
};
