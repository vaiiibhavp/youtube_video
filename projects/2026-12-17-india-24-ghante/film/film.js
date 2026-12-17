// India in 24 hours: a dark news-map reel in Hindi (1080x1920). Our own take on a dark map-news style; no other brand's name, logo or wording.
// Contract: window.render(t), window.DUR, window.READY, window.EV, window.SCENES. Timing from timing.js (LINE_T, VO_DUR). Map from india.js.
(function () {
  const W = 1080, H = 1920, cv = document.getElementById("c"), ctx = cv.getContext("2d");
  const C = { bg: "#0E0D10", bg2: "#17151A", land: "#211E24", land2: "#2A262E", edge: "rgba(255,255,255,0.10)", red: "#E3262E", redDk: "#8E1219", white: "#F4F1EE", dim: "#8A8389", dim2: "#5A545A", ink: "#141215" };
  const FONT = (w, px) => `${w} ${px}px Mukta, "Noto Sans Devanagari", sans-serif`;
  const MONO = (w, px) => `${w} ${px}px "JetBrains Mono", ui-monospace, monospace`;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => clamp((t - a) / (b - a));
  const inOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const backOut = (x, s = 1.4) => { x = clamp(x); const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  const LT = window.LINE_T, DUR = window.VO_DUR; window.DUR = DUR;
  const st = (i) => (i === 0 ? 0 : LT[i][0] - 0.25);
  const en = (i) => (i < LT.length - 1 ? st(i + 1) : DUR);

  // ---------- map ----------
  const IN = window.INDIA, K = Math.cos(22.5 * Math.PI / 180);
  const pathOf = (polys) => { const p = new Path2D(); polys.forEach(([ring]) => ring.forEach(([x, y], i) => (i ? p.lineTo(x * K, -y) : p.moveTo(x * K, -y))) || p.closePath()); return p; };
  const SP = {}; for (const [n, s] of Object.entries(IN.states)) SP[n] = pathOf(s.poly);
  const NAT = pathOf(IN.india);
  const FULL = { c: [82.6, 22.6], z: 1 };
  let CAM = FULL;
  const BASE = 34, MY = 1190;
  const P = (lon, lat) => { const s = BASE * CAM.z; return [540 + (lon - CAM.c[0]) * K * s, MY - (lat - CAM.c[1]) * s]; };

  // ---------- stories ----------
  const STORIES = [
    null,
    { tag: "व्यापार", h: ["भारत–यूरोपीय संघ:", "मुक्त व्यापार समझौता"], states: "ALL", cam: { c: [80.5, 23], z: 1.05 },
      pins: [{ ll: [77.21, 28.61], l: "नई दिल्ली", s: "" }], arrow: { from: [77.21, 28.61], label: "ब्रसेल्स, बेल्जियम", sub: "हस्ताक्षर · 16 दिसंबर" },
      stat: { text: "2007 → 2026", sub: "2007 में शुरू हुई थी बातचीत" }, src: "स्रोत: Greater Kashmir · The Wire · Daily Pioneer" },
    { tag: "हादसा", h: ["आसनसोल खदान धमाका:", "मौतें बढ़कर 18"], states: ["West Bengal"], cam: { c: [87.6, 23.9], z: 3.1 },
      pins: [{ ll: [86.98, 23.68], l: "आसनसोल", s: "चिनाकुड़ी खदान" }], count: { to: 18, pre: "", post: "", sub: "मौतें · कई मज़दूर अब भी फंसे" }, dots: 18,
      src: "स्रोत: ETV भारत · पत्रिका · सत्य हिंदी" },
    { tag: "आंदोलन", h: ["गोरखालैंड की मांग:", "दार्जिलिंग बंद"], states: ["West Bengal"], cam: { c: [88.2, 24.9], z: 3.0 },
      pins: [{ ll: [88.26, 27.04], l: "दार्जिलिंग", s: "अनिश्चितकालीन बंद" }, { ll: [88.36, 22.57], l: "कलकत्ता हाईकोर्ट", s: "पुलिस को सामान्य जनजीवन रखने की छूट" }],
      chip: "बंद", src: "स्रोत: आज तक · इंडिया टीवी · अमर उजाला" },
    { tag: "मौसम", h: ["श्रीनगर में", "सीज़न की पहली बर्फ"], states: ["Jammu and Kashmir", "Ladakh"], cam: { c: [76.0, 33.9], z: 3.0 },
      pins: [{ ll: [74.80, 34.08], l: "श्रीनगर", s: "पहली बर्फबारी" }, { ll: [74.38, 34.05], l: "गुलमर्ग", s: "−8.5°C", left: true }],
      stat: { text: "−8.5°C", sub: "गुलमर्ग का न्यूनतम तापमान" }, snow: true, src: "स्रोत: Rising Kashmir · Kashmir Reader" },
    { tag: "राजनीति", h: ["कांग्रेस नेता की हत्या:", "पंजाब भर में मार्च"], states: ["Punjab"], cam: { c: [75.6, 30.8], z: 4.4 },
      pins: [{ ll: [76.72, 30.70], l: "मोहाली", s: "ज़िला अध्यक्ष कमल किशोर शर्मा" }],
      dotsAt: [[74.87, 31.63], [75.85, 30.90], [75.58, 31.33], [76.39, 30.34], [74.95, 30.21], [74.61, 30.93], [75.40, 32.04], [75.91, 31.53], [75.84, 30.25], [75.17, 30.81], [74.28, 30.69], [76.52, 30.97]],
      chip: "हर ज़िले में मार्च", src: "स्रोत: अमर उजाला · आज तक · ANI" },
    { tag: "बजट", h: ["उत्तर प्रदेश:", "आज अनुपूरक बजट"], states: ["Uttar Pradesh"], cam: { c: [80.6, 27.0], z: 2.6 },
      pins: [{ ll: [80.95, 26.85], l: "लखनऊ", s: "विधानसभा · शीतकालीन सत्र" }], coins: true,
      src: "स्रोत: प्रभात खबर · अमर उजाला" },
    { tag: "मौसम", h: ["घना कोहरा,", "शीतलहर का अलर्ट"], states: ["Bihar", "Rajasthan", "Madhya Pradesh"], cam: { c: [79.5, 25.2], z: 1.75 },
      pins: [{ ll: [85.14, 25.6], l: "बिहार", s: "घना कोहरा" }, { ll: [74.2, 26.9], l: "राजस्थान", s: "शीतलहर", left: true }, { ll: [77.6, 23.3], l: "मध्य प्रदेश", s: "शीतलहर" }],
      fog: true, src: "स्रोत: प्रभात खबर · ETV भारत · पत्रिका" },
    { tag: "दौरा", h: ["राष्ट्रपति मुर्मु:", "9 दिन, दक्षिण भारत"], states: ["Tamil Nadu", "Puducherry", "Telangana"], cam: { c: [79.3, 13.4], z: 2.4 },
      route: [[79.31, 9.29], [78.12, 9.93], [80.27, 13.08], [79.81, 11.94], [78.47, 17.39]],
      pins: [{ ll: [78.12, 9.93], l: "मदुरै", s: "16 दिसंबर", left: true }, { ll: [80.27, 13.08], l: "चेन्नई", s: "" }, { ll: [79.81, 11.94], l: "पुडुचेरी", s: "" }, { ll: [78.47, 17.39], l: "हैदराबाद", s: "24 दिसंबर तक" }],
      stat: { text: "16–24 दिसंबर", sub: "तमिलनाडु · पुडुचेरी · तेलंगाना" }, src: "स्रोत: PIB · आकाशवाणी" },
    { tag: "कारोबार", h: ["RBI की मंज़ूरी:", "जियो क्रेडिट में निवेश"], states: ["Maharashtra"], cam: { c: [75.6, 19.4], z: 2.7 },
      pins: [{ ll: [72.88, 19.08], l: "मुंबई", s: "जियो फाइनेंशियल", left: true }],
      count: { to: 18268, pre: "₹", post: " करोड़", sub: "तक · बैंक ऑफ़ अमेरिका की इकाई · 49.9% तक हिस्सेदारी" },
      src: "स्रोत: Millennium Post · Sahi · कंपनी फाइलिंग" },
    { tag: "खेल", h: ["IPL नीलामी:", "पथिराना ₹28 करोड़"], states: ["Maharashtra"], cam: { c: [74.4, 19.3], z: 3.3 },
      pins: [{ ll: [72.88, 19.08], l: "मुंबई इंडियंस", s: "ने खरीदा", left: true }],
      count: { to: 28, pre: "₹", post: " करोड़", sub: "IPL इतिहास के सबसे महंगे खिलाड़ी" }, ball: true,
      src: "स्रोत: The Statesman · Open · प्रभात खबर" }
  ];
  const ALLPINS = STORIES.filter(Boolean).map((s) => s.pins[0].ll);

  // ---------- sound events ----------
  const TS = 1.5;
  const EV = [], ev = (t, type, x = {}) => EV.push({ t: +t.toFixed(3), type, ...x });
  ev(0.05, "rise", { dur: 1.2 }); ALLPINS.forEach((_, i) => ev(0.4 + i * 0.16, "tick"));
  for (let i = 1; i <= 10; i++) {
    const o = (x) => st(i) + x / TS;
    ev(st(i), "whoosh"); ev(o(0.55), "pop");
    STORIES[i].pins.forEach((_, j) => j && ev(o(0.55 + j * 0.35), "pop"));
    if (STORIES[i].count) ev(o(0.6), "grains", { dur: 0.75 });
    if (STORIES[i].count || STORIES[i].stat) ev(o(1.75), "lock");
    if (STORIES[i].chip) ev(o(1.9), "stamp");
  }
  ev(st(11), "whoosh"); ev(st(11) + 0.6, "chime"); ev(LT[11][1] - 0.3, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = LT.map((_, i) => ({ k: i, t0: +st(i).toFixed(3), t1: +en(i).toFixed(3) }));
  window.LINE_T = LT;

  // ---------- drawing helpers ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function txt(s, x, y, font, color, align = "left", a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(s, x, y); ctx.restore(); }
  const mw = (s, font) => { ctx.save(); ctx.font = font; const w = ctx.measureText(s).width; ctx.restore(); return w; };
  function fitFont(s, w, px, max) { while (px > 30 && mw(s, FONT(800, px)) > max) px -= 2; return px; }

  function background(t) {
    const g = ctx.createRadialGradient(540, 1150, 80, 540, 1100, 1250);
    g.addColorStop(0, "#1C191F"); g.addColorStop(0.6, C.bg2); g.addColorStop(1, C.bg);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // faint lon/lat graticule moving with the camera
    ctx.save(); ctx.strokeStyle = "rgba(255,255,255,0.035)"; ctx.lineWidth = 1.5;
    for (let lon = 50; lon <= 110; lon += 5) { const [x] = P(lon, 0); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let lat = -10; lat <= 50; lat += 5) { const [, y] = P(0, lat); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.restore();
  }
  // which states are lit, with fade k
  function drawMap(t, lit) {
    const s = BASE * CAM.z, [ox, oy] = P(0, 0);
    ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 40; ctx.fillStyle = C.land; ctx.fill(NAT); ctx.restore();
    for (const [n, p] of Object.entries(SP)) {
      const k = lit[n] || 0;
      if (k > 0) {
        ctx.save(); ctx.shadowColor = `rgba(227,38,46,${0.55 * k})`; ctx.shadowBlur = 30;
        const g = ctx.createLinearGradient(0, -40, 0, -5); g.addColorStop(0, C.red); g.addColorStop(1, "#B5161E");
        ctx.globalAlpha = k; ctx.fillStyle = g; ctx.fill(p); ctx.restore();
      }
      ctx.lineWidth = 1.6 / s; ctx.strokeStyle = k > 0.5 ? "rgba(255,210,210,0.45)" : C.edge; ctx.stroke(p);
    }
    ctx.lineWidth = 2.4 / s; ctx.strokeStyle = "rgba(255,255,255,0.22)"; ctx.stroke(NAT);
    ctx.restore();
  }
  function pin(ll, t, at, a = 1, label = null, sub = "", left = false, big = true) {
    const k = backOut(seg(t, at, at + 0.35)); if (k <= 0 || a <= 0) return;
    const [x, y] = P(...ll);
    ctx.save(); ctx.globalAlpha *= clamp(a);
    for (let r = 0; r < 2; r++) { const ph = ((t - at) * 0.9 + r * 0.5) % 1; ctx.beginPath(); ctx.arc(x, y, (big ? 16 : 10) + ph * (big ? 46 : 28), 0, 7); ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - ph) * clamp(t - at)})`; ctx.lineWidth = 2.5; ctx.stroke(); }
    ctx.beginPath(); ctx.arc(x, y, (big ? 13 : 8) * k, 0, 7); ctx.fillStyle = C.white; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, (big ? 6 : 4) * k, 0, 7); ctx.fillStyle = C.red; ctx.fill();
    if (label) {
      const lk = seg(t, at + 0.15, at + 0.45), f1 = FONT(800, 34), f2 = FONT(600, 26);
      const w = Math.max(mw(label, f1), sub ? mw(sub, f2) : 0) + 34, h = sub ? 90 : 54;
      let tx = left ? x - 40 - w : x + 40, ty = y - 110;
      tx = clamp(tx, 30, W - 30 - w);
      ctx.globalAlpha *= lk;
      ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x, ty + h); ctx.lineTo(left ? tx + w : tx, ty + h); ctx.stroke();
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 18; rr(tx, ty, w, h, 8); ctx.fillStyle = C.white; ctx.fill(); ctx.restore();
      rr(tx, ty, 8, h, [8, 0, 0, 8]); ctx.fillStyle = C.red; ctx.fill();
      txt(label, tx + 20, ty + 40, f1, C.ink);
      if (sub) txt(sub, tx + 20, ty + 76, f2, "#5B5459");
    }
    ctx.restore();
  }

  // ---------- header, headline, stat, footer ----------
  function header(t, i) {
    rr(60, 62, 28, 28, 6); ctx.fillStyle = C.red; ctx.fill();
    txt("Inside iGaming Tech", 102, 87, FONT(700, 28), C.white);
    if (i >= 1 && i <= 10) {
      const s = String(i).padStart(2, "0") + " / 10   ·   " + STORIES[i].tag;
      const w = mw(s, FONT(700, 26));
      txt(s, W - 60, 87, FONT(700, 26), C.white, "right");
      for (let d = 0; d < 4; d++) { ctx.fillStyle = d < 2 ? C.red : "rgba(255,255,255,0.3)"; ctx.fillRect(W - 80 - w - 30 - d * 26, 76, 18, 4); }
      // progress segments
      for (let j = 1; j <= 10; j++) { const x = 60 + (j - 1) * 96.8; ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fillRect(x, 120, 88, 5);
        const k = j < i ? 1 : j === i ? seg(t, st(i), en(i)) : 0; if (k > 0) { ctx.fillStyle = C.red; ctx.fillRect(x, 120, 88 * k, 5); } }
    }
  }
  function headline(t, h1, h2, t0, big = false) {
    const k1 = inOut(seg(t, t0 + 0.05, t0 + 0.35)), k2 = inOut(seg(t, t0 + 0.2, t0 + 0.5));
    const px1 = fitFont(h1, 0, big ? 96 : 68, 960), px2 = fitFont(h2, 0, big ? 92 : 68, 930);
    const y1 = big ? 330 : 222, y2 = y1 + (big ? 118 : 88);
    ctx.save(); ctx.globalAlpha = k1; ctx.translate(0, (1 - k1) * 24); txt(h1, big ? 540 : 60, y1, FONT(800, px1), C.white, big ? "center" : "left"); ctx.restore();
    const w2 = mw(h2, FONT(800, px2)), x2 = big ? 540 - w2 / 2 : 60;
    ctx.save(); ctx.globalAlpha = k2;
    rr(x2 - 14, y2 - px2 * 0.92, (w2 + 28) * inOut(seg(t, t0 + 0.2, t0 + 0.45)), px2 * 1.22, 8); ctx.fillStyle = C.red; ctx.fill();
    txt(h2, x2, y2, FONT(800, px2), C.white, "left", seg(t, t0 + 0.32, t0 + 0.5));
    ctx.restore();
  }
  const fmt = (n) => Math.round(n).toLocaleString("en-IN");
  function statBlock(t, S, t0) {
    const a = seg(t, t0 + 0.5, t0 + 0.8);
    if (S.count) {
      const c = S.count, v = c.to * inOut(seg(t, t0 + 0.6, t0 + 1.8));
      txt(c.pre + fmt(v) + c.post, 60, 470, FONT(800, c.to > 999 ? 104 : 132), C.white, "left", a);
      txt(c.sub, 62, 522, FONT(600, 31), C.dim, "left", a);
    } else if (S.stat) {
      txt(S.stat.text, 60, 465, FONT(800, 100), C.white, "left", a);
      txt(S.stat.sub, 62, 517, FONT(600, 31), C.dim, "left", a);
    }
    if (S.dots) for (let d = 0; d < S.dots; d++) {
      const on = t > t0 + 0.6 + d * 0.065, x = 650 + (d % 6) * 54, y = 372 + Math.floor(d / 6) * 54;
      ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.fillStyle = on ? C.red : "rgba(255,255,255,0.12)"; ctx.fill();
    }
  }
  function footer(t, s, t0) { txt(s, 60, 1862, FONT(500, 27), C.dim, "left", seg(t, t0 + 0.6, t0 + 1.0)); }

  // ---------- story extras ----------
  function extras(t, S, t0) {
    if (S.arrow) {   // a great-circle-ish arc leaving India to the north-west, towards Brussels
      const [x0, y0] = P(...S.arrow.from), k = inOut(seg(t, t0 + 0.8, t0 + 1.8));
      const x1 = 150, y1 = 720, cx = 250, cy = 980;
      ctx.save(); ctx.strokeStyle = C.white; ctx.lineWidth = 4; ctx.setLineDash([14, 12]); ctx.lineDashOffset = -t * 40;
      ctx.beginPath(); const N = 40; for (let i = 0; i <= N * k; i++) { const u = i / N, x = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * cx + u * u * x1, y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * cy + u * u * y1; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
      if (k > 0.95) {
        const a = seg(t, t0 + 1.8, t0 + 2.1), f1 = FONT(800, 32), f2 = FONT(600, 22), w = Math.max(mw("↖ " + S.arrow.label, f1), mw(S.arrow.sub, f2)) + 48;
        ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 18; rr(60, 600, w, 84, 8); ctx.fillStyle = C.white; ctx.fill(); ctx.restore();
        ctx.save(); ctx.globalAlpha = a; rr(60, 600, 8, 84, [8, 0, 0, 8]); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
        txt("↖ " + S.arrow.label, 80, 638, f1, C.ink, "left", a); txt(S.arrow.sub, 80, 670, f2, "#5B5459", "left", a);
      }
    }
    if (S.route) {
      const k = seg(t, t0 + 0.7, t0 + 2.6), pts = S.route.map((ll) => P(...ll));
      ctx.save(); ctx.strokeStyle = C.white; ctx.lineWidth = 4; ctx.setLineDash([12, 10]); ctx.lineDashOffset = -t * 30; ctx.beginPath();
      const total = pts.length - 1, upto = k * total;
      for (let i = 0; i <= Math.floor(upto) && i < pts.length; i++) i ? ctx.lineTo(...pts[i]) : ctx.moveTo(...pts[i]);
      const f = upto - Math.floor(upto), j = Math.floor(upto); if (j < total) ctx.lineTo(lerp(pts[j][0], pts[j + 1][0], f), lerp(pts[j][1], pts[j + 1][1], f));
      ctx.stroke(); ctx.restore();
    }
    if (S.dotsAt) S.dotsAt.forEach((ll, i) => pin(ll, t, t0 + 1.3 + i * 0.12, 1, null, "", false, false));
    if (S.snow) for (let i = 0; i < 90; i++) {
      const x = (rnd(i) * W + Math.sin(t * 0.8 + i) * 20) % W, y = ((rnd(i * 3) * H + (t - t0) * (60 + rnd(i * 7) * 90)) % (H - 560)) + 560;
      ctx.beginPath(); ctx.arc(x, y, 2 + rnd(i * 5) * 4, 0, 7); ctx.fillStyle = `rgba(255,255,255,${0.35 + rnd(i * 9) * 0.5})`; ctx.fill();
    }
    if (S.fog) {
      ctx.save(); ctx.globalAlpha = 0.55 * seg(t, t0 + 0.5, t0 + 1.5);
      for (let i = 0; i < 9; i++) { const cy = 820 + (i % 5) * 150 + rnd(i) * 60, cx = ((t * (18 + i * 5) + rnd(i * 3) * 1400) % 1600) - 250;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(3.2, 1); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 120);
        g.addColorStop(0, "rgba(225,225,235,0.32)"); g.addColorStop(1, "rgba(225,225,235,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 120, 0, 7); ctx.fill(); ctx.restore(); }
      ctx.restore();
    }
    if (S.chip) {
      const k = backOut(seg(t, t0 + 1.9, t0 + 2.2)), w = mw(S.chip, FONT(800, 44)) + 60;
      ctx.save(); ctx.translate(540, 1690); ctx.rotate(-0.04); ctx.scale(lerp(1.6, 1, clamp(k)), lerp(1.6, 1, clamp(k))); ctx.globalAlpha = clamp(k * 2);
      ctx.lineWidth = 6; ctx.strokeStyle = C.red; rr(-w / 2, -46, w, 92, 10); ctx.stroke(); txt(S.chip, 0, 16, FONT(800, 44), C.red, "center"); ctx.restore();
    }
    if (S.coins) for (let i = 0; i < 8; i++) {
      const k = backOut(seg(t, t0 + 0.8 + i * 0.12, t0 + 1.1 + i * 0.12)); if (k <= 0) continue;
      const x = 820, y = 520 - i * 22;
      ctx.save(); ctx.globalAlpha = clamp(k); ctx.beginPath(); ctx.ellipse(x, y - (1 - k) * 60, 70, 20, 0, 0, 7); ctx.fillStyle = i % 2 ? "#C8A040" : "#E2B84E"; ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.3)"; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      if (i === 7) txt("₹", x, y + 12 - (1 - k) * 60, FONT(800, 34), "#5A4210", "center", k);
    }
    if (S.ball) {
      const k = backOut(seg(t, t0 + 0.9, t0 + 1.3)), x = 880, y = 430, r = 62 * clamp(k);
      if (r > 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = "#C8202A"; ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(-r * 1.6, 0, r * 1.35, -0.6, 0.6); ctx.stroke(); ctx.beginPath(); ctx.arc(r * 1.6, 0, r * 1.35, Math.PI - 0.6, Math.PI + 0.6); ctx.stroke(); ctx.restore(); }
    }
  }

  // ---------- render ----------
  function camAt(t, i) {
    const tgt = i >= 1 && i <= 10 ? STORIES[i].cam : FULL;
    const prev = i >= 2 && i <= 11 ? STORIES[i - 1].cam : FULL;
    const k = inOut(seg(t, st(i), st(i) + 0.6));
    const z = Math.exp(lerp(Math.log(prev.z), Math.log(tgt.z), k));
    const drift = 1 + 0.02 * seg(t, st(i) + 0.8, en(i));   // slow push-in
    return { c: [lerp(prev.c[0], tgt.c[0], k), lerp(prev.c[1], tgt.c[1], k)], z: z * drift };
  }
  function litAt(t, i) {
    const out = {}, fade = (S, k) => { if (!S) return; const names = S.states === "ALL" ? Object.keys(SP) : S.states; names.forEach((n) => (out[n] = Math.max(out[n] || 0, k * (S.states === "ALL" ? 0.55 : 1)))); };
    if (i >= 1 && i <= 10) { fade(STORIES[i], seg(t, st(i) + 0.35, st(i) + 0.8)); if (i > 1) fade(STORIES[i - 1], 1 - seg(t, st(i), st(i) + 0.4)); }
    if (i === 11) fade(STORIES[10], 1 - seg(t, st(11), st(11) + 0.4));
    return out;
  }
  function render(time) {
    const t = clamp(time, 0, DUR);
    let i = 0; for (let j = 0; j < LT.length; j++) if (t >= st(j)) i = j;
    CAM = camAt(t, i);
    ctx.save(); background(t); drawMap(t, litAt(t, i));
    if (i === 0) {   // intro: all ten story pins pop across the map
      ALLPINS.forEach((ll, j) => pin(ll, t, 0.35 + j * 0.16, 1, null, "", false, false));
      txt("गुरुवार · 17 दिसंबर 2026", 540, 200, MONO(700, 28), C.dim, "center");
      headline(t, "पिछले 24 घंटे", "भारत की 10 बड़ी खबरें", -0.6, true);
    } else if (i <= 10) {
      const S = STORIES[i], t0 = st(i), tt = t0 + (t - t0) * TS;   // in-scene animations run TS x faster
      extras(tt, S, t0);
      S.pins.forEach((p, j) => pin(p.ll, tt, t0 + 0.55 + j * 0.35, 1, p.l, p.s, p.left));
      headline(tt, S.h[0], S.h[1], t0);
      statBlock(tt, S, t0);
      footer(tt, S.src, t0);
    } else {   // outro: zoomed out, every pin, follow button
      ALLPINS.forEach((ll, j) => pin(ll, t, st(11) + 0.2 + j * 0.06, 1, null, "", false, false));
      headline(t, "हर दिन की खबरें,", "नक्शे पर", st(11), true);
      const k = backOut(seg(t, st(11) + 0.6, st(11) + 0.95)), w = 420;
      ctx.save(); ctx.translate(540, 1720); ctx.scale(clamp(k, 0, 1.2), clamp(k, 0, 1.2)); rr(-w / 2, -55, w, 110, 55); ctx.fillStyle = C.red; ctx.fill(); txt("+ फॉलो करें", 0, 18, FONT(800, 50), C.white, "center"); ctx.restore();
    }
    header(t, i);
    const off = seg(t, DUR - 0.4, DUR); if (off > 0) { ctx.fillStyle = `rgba(0,0,0,${off})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }
  window.render = render;

  const q = new URLSearchParams(location.search);
  Promise.all(["800 60px Mukta", "700 40px Mukta", "600 30px Mukta", "500 30px Mukta", "700 30px 'JetBrains Mono'"].map((f) => document.fonts.load(f, "अआ 12"))).catch(() => {}).then(() => document.fonts.ready).then(() => {
    window.READY = true;
    if (q.has("t")) { render(parseFloat(q.get("t"))); return; }
    if (q.has("still")) return;
    const s0 = performance.now(); const loop = () => { render(((performance.now() - s0) / 1000) % DUR); requestAnimationFrame(loop); }; loop();
  });
})();
