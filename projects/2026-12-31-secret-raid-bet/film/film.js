// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with the creator's Lottie host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1080): one machine diagram that builds up across the reel · paper-strip captions (y ~1215)
// · the host (the creator's Lottie character, bottom centre, from y ~1380 down). Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
  // This reel: the first prediction-market insider-trading verdict (Polymarket bets on the Maduro raid; news day, 2026-12-31). Illustrative values on screen are labelled "example" or "illustration".
(function () {
  const W = 1080, H = 1920;
  const cv = document.getElementById("c");
  const ctx = cv.getContext("2d");
  // ---------- palette: paper ----------
  const C = {
    cream: "#E7E1D6", creamDk: "#CBC3B6", card: "#FAF6EE", card2: "#F1EBDF", ink: "#1E1A18", ink2: "#5B534C", ink3: "#958B80",
    rose: "#C98385", roseDk: "#B56E71", terra: "#C86A4C", terraDk: "#2A140F",
    red: "#D9472B", yellow: "#FFD21F", amber: "#F2A23A", green: "#3E9B6A", blue: "#6E8FE8", lilac: "#B9A3F0", teal: "#2E8B86"
  };
  const F = {
    title: (px) => `400 ${px}px Anton, "Bebas Neue", Impact, sans-serif`,
    ui: (w, px) => `${w} ${px}px Fredoka, Inter, "Helvetica Neue", Arial, sans-serif`
  };
  // ---------- per-reel framing content ----------
  const BRAND = "Inside iGaming Tech";
  const KICKER = "PREDICTION MARKETS · US";
  const HEAD = [
    ["HE BET ON A SECRET RAID.", "WON OVER $400,000."], ["5 CHARGES.", "ONLY 1 STUCK. WHY?"], ["STEP 1: THE SECRET.", "CLASSIFIED BRIEFINGS."],
    ["STEP 2: THE BETS.", "DEC 27 – JAN 2."], ["STEP 3: JAN 3.", "PAID OUT $400,000+."], ["THE PLATFORM", "FLAGGED IT."],
    ["HIS DEFENSE:", "PUBLIC NEWS."], ["THE CASE:", "5 CHARGES."], ["THE VERDICT:", "GUILTY ON 1 OF 5."],
    ["THE QUESTION:", "WHY NEW YORK?"], ["THE MONEY MOVED", "THROUGH NEW YORK."], ["UP TO 20 YEARS.", "SENTENCING: JUNE 25."],
    ["4 CHARGES FAILED.", "1 WIRE WAS ENOUGH."], ["TRADE ON PREDICTION APPS?", "TRADES GET FLAGGED."], ["ONE SECRET RAID.", "ONE CHARGE STUCK."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "cream", "cream", "rose", "cream", "cream", "cream", "rose", "cream", "terra"];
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
      L.t0 = tt0;
      const weights = L.words.map((w) => 0.55 + w.w.length * 0.075 + (/[.,:?!]$/.test(w.w) ? 0.25 : 0));
      const total = L.words.length / WPS, sum = weights.reduce((a, b) => a + b, 0);
      let c = tt0;
      L.words.forEach((w, k) => { w.t0 = c; c += (weights[k] / sum) * total; w.t1 = c - 0.04; });
      L.t1 = c; tt0 = c + GAP;
    }
    L.d = L.t1 - L.t0;
  });
  const DUR = window.VO_DUR || lines[lines.length - 1].t1 + 2.6;
  window.DUR = DUR;
  window.LINE_T = lines.map((l) => [l.t0, l.t1]);
  // time of the first word in line i matching a prefix (falls back to a fraction of the line)
  const wt = (i, word, frac = 0.5) => { const w = lines[i].words.find((x) => x.w.toLowerCase().startsWith(word.toLowerCase())); return w ? w.t0 : lines[i].t0 + lines[i].d * frac; };

  // caption chunks: <= 2 words / 16 chars, break after punctuation (the reference shows two words at a time)
  lines.forEach((L) => {
    L.chunks = []; let cur = [];
    L.words.forEach((w, k) => {
      cur.push(w);
      const chars = cur.map((x) => x.w).join(" ").length;
      if (/[.,:?!]$/.test(w.w) || cur.length >= 2 || chars >= 16 || k === L.words.length - 1) { L.chunks.push(cur); cur = []; }
    });
  });
  window.CUES = () => lines.flatMap((l) => l.chunks.map((c, k) => ({ t0: c[0].t0, t1: k < l.chunks.length - 1 ? l.chunks[k + 1][0].t0 : l.t1 + 0.6, text: c.map((w) => w.w).join(" ") })));



  // scene k covers line k
  const SCN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };

  // ---------- cue times (shared by picture and sound) ----------
  const Q = {};
  Q.bet0 = wt(0, "bet", 0.1); Q.secret0 = wt(0, "secret", 0.3); Q.raid0 = wt(0, "raid", 0.4); Q.won0 = wt(0, "won", 0.6); Q.k400 = wt(0, "$400", 0.8);
  Q.jury1 = wt(1, "jury", 0.1); Q.five1 = wt(1, "five", 0.3); Q.why1 = wt(1, "why", 0.6); Q.one1 = wt(1, "one", 0.8); Q.stuck1 = wt(1, "stuck", 0.95);
  Q.secret2 = wt(2, "secret", 0.1); Q.pros2 = wt(2, "Prosecutors", 0.2); Q.sf2 = wt(2, "Special", 0.35); Q.brief2 = wt(2, "briefings", 0.6); Q.mission2 = wt(2, "mission", 0.7); Q.maduro2 = wt(2, "Maduro", 0.95);
  Q.bets3 = wt(3, "bets", 0.1); Q.dec27 = wt(3, "December", 0.2); Q.jan2 = wt(3, "January", 0.3); Q.k30 = wt(3, "$30", 0.45); Q.poly3 = wt(3, "Polymarket", 0.55); Q.out3 = wt(3, "out", 0.75); Q.endjan = wt(3, "end", 0.9);
  Q.payout = wt(4, "payout", 0.1); Q.jan3 = wt(4, "January", 0.2); Q.captured = wt(4, "captured", 0.4); Q.caracas = wt(4, "Caracas", 0.55); Q.paid = wt(4, "paid", 0.75); Q.k400b = wt(4, "$400", 0.9);
  Q.flagged = wt(5, "flagged", 0.3); Q.coop = wt(5, "cooperated", 0.6); Q.invest = wt(5, "investigation", 0.9);
  Q.testified = wt(6, "testified", 0.1); Q.illegal = wt(6, "illegal", 0.4); Q.lawyers = wt(6, "lawyers", 0.5); Q.public6 = wt(6, "public", 0.75); Q.secrets6 = wt(6, "secrets", 0.95);
  Q.five7 = wt(7, "five", 0.15); Q.using = wt(7, "Using", 0.3); Q.stealing = wt(7, "Stealing", 0.5); Q.commod = wt(7, "Commodities", 0.6); Q.money7 = wt(7, "money", 0.75); Q.wire7 = wt(7, "wire", 0.9);
  Q.jury8 = wt(8, "jury", 0.1); Q.convicted = wt(8, "convicted", 0.3); Q.one8 = wt(8, "one", 0.6); Q.wire8 = wt(8, "wire", 0.8);
  Q.four9 = wt(9, "four", 0.2); Q.legal9 = wt(9, "legal", 0.4); Q.could = wt(9, "Could", 0.55); Q.ny9 = wt(9, "New", 0.6); Q.warship = wt(9, "warship", 0.85); Q.venez = wt(9, "Venezuela", 0.95);
  Q.didnt = wt(10, "Prosecutors", 0.05); Q.juror10 = wt(10, "yes", 0.15); Q.trans = wt(10, "money", 0.3); Q.cross10 = wt(10, "New", 0.5); Q.ny10 = wt(10, "enough", 0.9);
  Q.carries = wt(11, "carries", 0.2); Q.y20 = wt(11, "20", 0.3); Q.sentencing = wt(11, "Sentencing", 0.6); Q.june = wt(11, "June", 0.85);
  Q.so = lines[12].t0; Q.failed = wt(12, "failed", 0.2); Q.wire12 = wt(12, "wire", 0.35); Q.enough = wt(12, "enough", 0.45); Q.trading12 = wt(12, "Trading", 0.6); Q.fraud12 = wt(12, "fraud", 0.95);
  Q.trade13 = lines[13].t0; Q.poly13 = wt(13, "Polymarket", 0.25); Q.reports = wt(13, "reports", 0.4); Q.send = wt(13, "Send", 0.6); Q.friend = wt(13, "friend", 0.75); Q.news13 = wt(13, "news", 0.95);
  Q.last = lines[14].t0; Q.charge14 = wt(14, "charge", 0.7); Q.stuck14 = wt(14, "stuck", 0.9);

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 8 && k !== 12 && k !== 14) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 1.0 }); ev(0.2, "pop"); ev(0.3, "grains", { dur: 0.8 }); ev(Q.secret0, "stamp"); ev(Q.won0, "pop"); ev(Q.k400, "chime");
  ev(Q.jury1, "pop"); for (let i = 0; i < 5; i++) ev(Q.five1 + i * 0.16, "tick"); ev(Q.why1, "snap"); ev(Q.stuck1, "alert");
  ev(Q.pros2, "pop"); ev(Q.brief2, "drawer"); ev(Q.brief2 + 0.3, "stamp"); ev(Q.maduro2, "snap");
  ev(Q.dec27, "pop"); for (let i = 0; i < 6; i++) ev(Q.dec27 + 0.2 + i * 0.16, "tick"); ev(Q.k30, "grains", { dur: 0.7 }); ev(Q.poly3, "pop"); ev(Q.out3, "snap");
  ev(Q.jan3, "pop"); ev(Q.captured, "stamp"); ev(Q.caracas, "tick"); ev(Q.paid, "grains", { dur: 0.9 }); ev(Q.k400b, "chime");
  ev(Q.flagged, "alert"); ev(Q.flagged + 0.2, "tick"); ev(Q.flagged + 0.4, "tick"); ev(Q.coop, "drawer"); ev(Q.invest, "lock");
  ev(Q.testified, "pop"); ev(Q.lawyers, "pop"); ev(Q.public6, "snap"); ev(Q.secrets6, "stamp");
  ev(Q.five7, "hit"); [Q.using, Q.stealing, Q.commod, Q.money7, Q.wire7].forEach((q) => ev(q, "pop"));
  ev(lines[8].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.jury8, "hit"); for (let i = 0; i < 4; i++) ev(Q.convicted + i * 0.2, "stamp"); ev(Q.wire8, "alarm", { dur: 0.6 });
  ev(Q.four9, "pop"); ev(Q.legal9, "tick"); ev(Q.ny9, "snap"); ev(Q.warship, "drawer"); ev(Q.venez, "alert");
  ev(Q.trans, "pop"); ev(Q.cross10, "lock"); ev(Q.ny10, "stamp");
  ev(Q.y20, "hit"); ev(Q.sentencing, "pop"); ev(Q.june, "stamp");
  ev(lines[12].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.failed, "tick"); ev(Q.enough, "snap"); ev(Q.fraud12, "chime");
  ev(Q.poly13, "pop"); ev(Q.reports, "alert"); ev(Q.send, "snap"); ev(Q.news13, "pop");
  ev(Q.last, "whoosh"); ev(Q.stuck14, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [Q.k400, Q.one8, Q.y20];   // red "surprise" ticks around the host's head
  const QUESTION = [[Q.could - 0.1, lines[9].t1 + 0.2], [Q.trade13 - 0.1, Q.poly13 - 0.15]];   // "Could New York…?" / "Trade on prediction apps?"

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
  // fill the current path as paper: drop shadow + flat colour + grain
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
  // a torn edge polyline from (x0,y0) to (x1,y1) with jitter perpendicular to it
  function tornPts(x0, y0, x1, y1, n, amp, seed) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n, j = (rnd(seed + i * 1.7) - 0.5) * 2 * amp;
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
      pts.push([x0 + dx * k + (-dy / L) * j, y0 + dy * k + (dx / L) * j]);
    }
    return pts;
  }
  // a paper card: rounded, slightly rotated, shadowed
  function pcard(cx, cy, w, h, rot = 0, color = C.card, r = 18, a = 1, sh = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, r); pfill(color, sh);
    ctx.restore();
  }
  // a word on its own paper strip; returns its width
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
  // heavy condensed title: fill + thick black outline + drop shadow
  function title(s, x, y, px, fill = "#FFFFFF", align = "center", a = 1, maxW = 960) {
    if (a <= 0 || !s) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    let p = px; ctx.font = F.title(p); while (ctx.measureText(s).width > maxW && p > 40) { p -= 2; ctx.font = F.title(p); }
    ctx.textAlign = align; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    ctx.lineWidth = p * 0.16; ctx.strokeStyle = "#141010"; ctx.strokeText(s, x, y);
    ctx.shadowColor = "transparent"; ctx.fillStyle = fill; ctx.fillText(s, x, y);
    ctx.restore();
  }
  const pop = (t, at, dur = 0.3) => backOut(seg(t, at, at + dur));
  // stop-motion "boil": positions snap at 12 fps with a tiny jitter, like hand-moved paper
  const boil = (t, seed, amp = 1.5) => { const f = Math.floor(t * 12); return [(rnd(f * 3.1 + seed) - 0.5) * amp, (rnd(f * 7.7 + seed) - 0.5) * amp]; };
  // a small paper starburst (asterisk) that turns slowly
  function spark(cx, cy, r, t, color = C.red, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(Math.floor(t * 6) * 0.12);
    for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); rr(-5, -r, 10, r, 5); pfill(color, 0.4, 0.06); }
    ctx.restore();
  }
  // check mark cut from paper
  function check(cx, cy, s, color = C.red, k = 1) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s * lerp(1.6, 1, clamp(k)), s * lerp(1.6, 1, clamp(k))); ctx.globalAlpha *= clamp(k * 2);
    poly([[-30, 0], [-12, 20], [32, -26], [38, -18], [-12, 34], [-38, 8]]); pfill(color, 0.5, 0.08);
    ctx.restore();
  }
  // phone mockup made of paper
  function phone(cx, cy, w, h, rot, a, drawScreen) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, w * 0.14); pfill("#1F1C1B", 1, 0.06);
    rr(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, w * 0.11); pfill(C.card2, 0, 0.1);
    rr(-w * 0.18, -h / 2 + 22, w * 0.36, 22, 11); ctx.fillStyle = "#1F1C1B"; ctx.fill();
    ctx.save(); rr(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, w * 0.11); ctx.clip(); drawScreen(w - 24, h - 24); ctx.restore();
    ctx.restore();
  }
  // a foil card pack (paper), tear 0..1
  function pack(cx, cy, w, h, price, tear, t, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); const sh = 0.4 + 0.25 * Math.sin(Math.floor(t * 12) * 0.4);
    g.addColorStop(0, C.blue); g.addColorStop(sh, C.lilac); g.addColorStop(1, "#F09A8E");
    rr(-w / 2, -h / 2 + tear * h * 0.12, w, h - tear * h * 0.12, 12); pfill(g, 0.8);
    if (tear < 0.5) { for (let i = 0; i < 9; i++) { ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.fillRect(-w / 2 + 8 + i * (w - 16) / 9, -h / 2 + 6, (w - 16) / 18, h * 0.06); } }
    else { ctx.save(); ctx.translate(-w / 2 + 10, -h / 2 - tear * 30); ctx.rotate(-0.35 * tear); rr(0, 0, w - 20, h * 0.1, 6); pfill(C.lilac, 0.6); ctx.restore(); }
    txt("CARD PACK", 0, h / 2 - h * 0.1, F.ui(700, Math.round(w * 0.12)), "rgba(255,255,255,0.92)", "center");
    ctx.save(); ctx.translate(w / 2 - w * 0.12, -h / 2 + h * 0.22); ctx.rotate(0.14);
    rr(-w * 0.2, -w * 0.12, w * 0.4, w * 0.24, 8); pfill(C.yellow, 0.5);
    txt(price, 0, w * 0.075, F.title(Math.round(w * 0.17)), C.ink, "center");
    ctx.restore(); ctx.restore();
  }
  // a graded card in a clear case (generic, no brand)
  function slab(cx, cy, w, h, rot, a = 1, label = "GRADED") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 12); pfill("#FFFFFF", 0.9);
    rr(-w / 2 + 10, -h / 2 + 10, w - 20, h * 0.16, 6); pfill(C.red, 0, 0.08);
    txt(label, 0, -h / 2 + 10 + h * 0.11, F.ui(700, Math.round(w * 0.1)), "#FFFFFF", "center");
    rr(-w / 2 + 16, -h / 2 + h * 0.22, w - 32, h * 0.7, 8); pfill(C.blue, 0, 0.1);
    ctx.beginPath(); ctx.arc(0, h * 0.08, w * 0.2, 0, 7); pfill(C.yellow, 0.4);
    ctx.restore();
  }
  // round push-pin
  function pin(x, y, color = C.red) { ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); pfill(color, 0.6, 0.05); ctx.beginPath(); ctx.arc(x - 4, y - 4, 4, 0, 7); ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fill(); }
  // ink stamp (rough rectangle outline + text)
  function stamp(s, x, y, color, k, rot = -0.1, px = 44) {
    if (k <= 0) return;
    const sc = lerp(1.7, 1, backOut(k));
    ctx.save(); ctx.globalAlpha *= clamp(k * 2) * 0.92; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.font = F.title(px); const w = ctx.measureText(s).width + 44;
    ctx.lineWidth = 6; ctx.strokeStyle = color; ctx.strokeRect(-w / 2, -px * 0.8, w, px * 1.6);
    ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, 0, 3);
    ctx.restore();
  }
  // SOURCE strip (every factual number)
  const SRC = (s, x, y, a = 1) => strip("Source: " + s, x, y, 22, C.ink2, C.card, -0.01, a, F.ui(500, 22));

  // ---------- backgrounds ----------
  function bgMode(mode, t) {
    if (mode === "terra") {
      const g = ctx.createRadialGradient(540, 760, 60, 540, 860, 1200);
      g.addColorStop(0, "#D27A57"); g.addColorStop(0.45, "#A44E35"); g.addColorStop(1, C.terraDk);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else if (mode === "rose") {
      ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
      const pts = [[0, 0], [W, 0], ...tornPts(W, 1330, 0, 1330, 40, 14, 5)];
      poly(pts); pfill(C.rose, 1.4, 0.12);
    } else {
      ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
      poly([[0, 0], ...tornPts(70, 0, 70, H, 60, 16, 11), [0, H]]); pfill(C.creamDk, 1, 0.12);
      poly([[W, 0], ...tornPts(W - 70, 0, W - 70, H, 60, 16, 23), [W, H]]); pfill(C.creamDk, 1, 0.12);
    }
    ctx.save(); ctx.globalAlpha = 0.16; ctx.globalCompositeOperation = "overlay"; ctx.fillStyle = GRAIN; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  function bg(t, n) {
    const t0 = sceneStart(SCN[n]);
    bgMode(BGS[n], t);
    if (n > 0 && BGS[n] !== BGS[n - 1]) {   // paper wipe: the old sheet slides away for 0.35 s
      const k = inOut(seg(t, t0, t0 + 0.35));
      if (k < 1) { ctx.save(); ctx.translate(-W * k, 0); ctx.rotate(-0.04 * k); bgMode(BGS[n - 1], t); ctx.restore(); }
    }
  }

  // ---------- header + headline ----------
  function header(t) {
    ctx.save();
    const bw = strip(BRAND, 0, -999, 28, C.ink, C.card, 0, 0, F.ui(700, 28));
    const x = 60 + bw / 2 + 30;
    ctx.save(); ctx.translate(...boil(t, 1, 1)); strip(BRAND, x, 80, 28, C.ink, C.card, -0.015, 1, F.ui(700, 28)); ctx.restore();
    rr(60, 64, 30, 30, 6); pfill(C.amber, 0.5);
    const kw = measure(KICKER, F.ui(600, 24)) + 12;
    strip(KICKER, W - 60 - kw / 2 - 10, 82, 24, "#FFFFFF", C.red, 0.02, 1, F.ui(600, 24));
    ctx.restore();
  }
  function headline(t, n, t0) {
    const hd = HEAD[n] || ["", ""];
    const e = n === 0 ? 1 : backOut(seg(t, t0, t0 + 0.4));
    [0, 1].forEach((i) => {
      const k = n === 0 ? 1 : clamp(e * 1.3 - i * 0.25);
      ctx.save(); ctx.translate(540, 0); ctx.scale(lerp(0.85, 1, k), lerp(0.85, 1, k)); ctx.translate(-540, 0);
      title(hd[i], 540, 225 + i * 100, 96, i ? C.yellow : "#FFFFFF", "center", k, 980);
      ctx.restore();
    });
  }

  // ---------- captions: each word on its own paper strip, popping in when spoken; one red keyword ----------
  const CAP = { y: 1215, maxW: 940 };
  function captions(t) {
    let L = null;
    for (const l of lines) if (t >= l.t0 - 0.12 && t <= l.t1 + 0.5) L = l;
    if (!L) return;
    let ch = null;
    for (const c of L.chunks) if (t >= c[0].t0 - 0.08) ch = c;
    if (!ch) return;
    const exit = ch === L.chunks[L.chunks.length - 1] ? seg(t, L.t1 + 0.3, L.t1 + 0.5) : 0;
    const px = 60, font = F.ui(600, px), gap = 12;
    const ws = ch.map((w) => measure(w.w, font) + px * 0.5);
    const rows = [[]]; let cw = 0;
    ch.forEach((w, i) => { if (cw && cw + gap + ws[i] > CAP.maxW) { rows.push([]); cw = 0; } rows[rows.length - 1].push(i); cw += (cw ? gap : 0) + ws[i]; });
    rows.forEach((row, ri) => {
      const rw = row.reduce((s, i, j) => s + ws[i] + (j ? gap : 0), 0);
      let x = 540 - rw / 2;
      row.forEach((i) => {
        const w = ch[i], k = backOut(seg(t, w.t0 - 0.06, w.t0 + 0.14));
        const seed = L.i * 31 + i * 7;
        ctx.save(); ctx.translate(x + ws[i] / 2, CAP.y + ri * 84 + (1 - k) * 18); ctx.scale(lerp(0.7, 1, clamp(k)), lerp(0.7, 1, clamp(k)));
        strip(w.w, 0, 0, px, w.key ? C.red : C.ink, C.card, (rnd(seed) - 0.5) * 0.07, clamp(k * 1.5) * (1 - exit), font);
        ctx.restore();
        x += ws[i] + gap;
      });
    });
  }

  // ---------- the host: the creator's Lottie character, played by lottie-mini ----------
  // Frames 0-100 play the "?" pop (question lines); otherwise frames 100-580 loop (brows, eyes, idle).
  // On top: lip-sync from window.MOUTH, blinks, breathing bob, paper grain + drop shadow, surprise ticks.
  const HOST = LottieMini(window.HOST_LOTTIE);
  const HS = 2.75, HSKIN = "#E4AE7C";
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
    const ox = 540 + bx, oy = 1940 + Math.sin(t * 2.1) * 5 + by;
    let sp = 0; for (const s of SURPRISE) sp = Math.max(sp, seg(t, s, s + 0.12) * (1 - seg(t, s + 0.9, s + 1.2)));
    const pulse = 1 + 0.03 * sp;
    ctx.save(); ctx.translate(ox, oy); ctx.scale(pulse, pulse);
    ctx.shadowColor = "rgba(45,22,10,0.35)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; ctx.shadowOffsetX = 3;
    ctx.drawImage(HC, -FOOT[0] * HS, -FOOT[1] * HS);
    ctx.shadowColor = "transparent";
    if (sp > 0) {
      const cx = (HEADC[0] - FOOT[0]) * HS, cy = (HEADC[1] - FOOT[1]) * HS;
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + (i - 3.5) * 0.36 + (i > 3 ? 0.3 : -0.3), r0 = 215 + 8 * Math.sin(Math.floor(t * 12) + i), r1 = r0 + 42 * sp;
        ctx.save(); ctx.translate(cx + Math.cos(a) * (r0 + r1) / 2, cy + Math.sin(a) * (r0 + r1) / 2); ctx.rotate(a);
        rr(-(r1 - r0) / 2, -5, r1 - r0, 10, 4); pfill(C.red, 0.3, 0.05); ctx.restore();
      }
    }
    ctx.restore();
  }

  // ---------- story props ----------
  // red seal badge (like a sticker): big text + small text
  function seal(cx, cy, r, big, small, t, a = 1, px = null) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(Math.sin(Math.floor(t * 12) * 0.7) * 0.02);
    ctx.beginPath(); for (let i = 0; i < 32; i++) { const an = (i / 32) * Math.PI * 2, rr2 = i % 2 ? r : r * 0.92; ctx.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2); } ctx.closePath(); pfill(C.red, 1);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.stroke();
    title(big, 0, small ? r * 0.18 : r * 0.25, px || r * 0.62, "#FFFFFF", "center", 1, r * 1.6);
    if (small) { rr(-r * 0.75, r * 0.32, r * 1.5, r * 0.34, 6); pfill(C.yellow, 0.4); let sp = Math.round(r * 0.2); while (sp > 14 && measure(small, F.ui(700, sp)) > r * 1.4) sp -= 1; txt(small, 0, r * 0.57, F.ui(700, sp), C.ink, "center"); }
    ctx.restore();
  }
  function stepBadge(nm, x, y, on, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); pfill(on ? C.red : C.creamDk, 0.5);
    txt(String(nm), x, y + 12, F.ui(700, 34), "#FFFFFF", "center"); ctx.restore();
  }
  function coin(cx, cy, r, label, color, ink = C.ink, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); pfill(color, 0.7);
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,0.15)"; ctx.stroke();
    txt(label, cx, cy + r * 0.25, F.ui(700, Math.round(r * 0.7)), ink, "center");
    ctx.restore();
  }
  function tile(s, cx, cy, sz, rot, a = 1, xk = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-sz / 2, -sz / 2, sz, sz, 10); pfill("#F3E7CF", 0.8);
    if (xk > 0) { ctx.strokeStyle = "rgba(217,71,43,0.55)"; ctx.lineWidth = 9; ctx.lineCap = "round"; const e = sz * 0.42 * clamp(xk);
      ctx.beginPath(); ctx.moveTo(-e, -e); ctx.lineTo(e, e); ctx.moveTo(e, -e); ctx.lineTo(-e, e); ctx.stroke(); }
    txt(s, 0, sz * 0.18, F.ui(700, Math.round(sz * 0.42)), C.ink, "center");
    ctx.restore();
  }
  function doc(cx, cy, w, h, rot, head, a = 1, hl = false) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 6); pfill(hl ? "#FFF7D6" : C.card, 0.9);
    txt(head, 0, -h / 2 + 44, F.ui(700, 26), hl ? C.red : C.ink, "center");
    ctx.fillStyle = C.creamDk; for (let i = 0; i < 5; i++) ctx.fillRect(-w / 2 + 24, -h / 2 + 76 + i * 26, w - 48 - (i % 2) * 40, 8);
    ctx.restore();
  }
  function cross(cx, cy, s, k) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(lerp(1.5, 1, clamp(k)), lerp(1.5, 1, clamp(k))); ctx.globalAlpha *= clamp(k * 2);
    [0.785, -0.785].forEach((r) => { ctx.save(); ctx.rotate(r); rr(-s, -14, s * 2, 28, 10); pfill(C.red, 0.6, 0.06); ctx.restore(); });
    ctx.restore();
  }



  // ---------- case-board props for this story ----------
  const chip = (s, x, y, a = 1, bg = C.card, ink = C.ink, rot = 0, px = 22) => strip(s, x, y, px, ink, bg, rot, a, F.ui(700, px));
  const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
  // a dashed arrow with a packet riding it
  function arrow(x0, y0, x1, y1, t, a = 1, color = C.ink2, packet = true, spd = 1.2) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.setLineDash([4, 16]);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
    const an = Math.atan2(y1 - y0, x1 - x0);
    ctx.translate(x1, y1); ctx.rotate(an); poly([[6, 0], [-20, -14], [-20, 14]]); pfill(color, 0.3, 0.04);
    ctx.restore();
    if (packet) {
      const ph = (t * spd) % 1;
      ctx.save(); ctx.globalAlpha *= clamp(a) * clamp(Math.sin(ph * Math.PI) * 3);
      rr(lerp(x0, x1, ph) - 14, lerp(y0, y1, ph) - 10, 28, 20, 5); pfill(C.yellow, 0.4, 0.05); ctx.restore();
    }
  }
  // a paper card with a header band
  function panel(cx, cy, w, h, head, rot = 0, a = 1, band = C.ink, bg = C.card) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 16); pfill(bg, 1);
    if (head) { ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, 56, [16, 16, 0, 0]); pfill(band, 0, 0.06);
      txt(head, 0, -h / 2 + 36, F.ui(700, 24), band === C.ink ? C.yellow : "#FFFFFF", "center"); }
    ctx.restore();
  }
  function bubble(cx, cy, w, s, a = 1, ink = C.red) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    rr(-w / 2, -44, w, 88, 44); pfill(C.card, 1);
    poly([[-w / 2 + 50, 36], [-w / 2 + 30, 70], [-w / 2 + 90, 40]]); pfill(C.card, 0);
    txt(s, 0, 12, F.ui(700, 31), ink, "center");
    ctx.restore();
  }
  // a courthouse made of paper
  function court(cx, cy, w, label, sub, t, a = 1, hot = false, seed = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 700 + seed, hot ? 3 : 1.2));
    const h = w * 0.7;
    poly([[-w / 2 - 10, -h * 0.28], [0, -h / 2 - 20], [w / 2 + 10, -h * 0.28]]); pfill(hot ? C.red : C.ink2, 0.8);
    rr(-w / 2, -h * 0.28, w, 22, 4); pfill(C.card2, 0.4);
    for (let i = 0; i < 5; i++) { rr(-w / 2 + 14 + i * (w - 28) / 5 + 6, -h * 0.28 + 30, (w - 28) / 5 - 22, h * 0.5, 6); pfill(C.card, 0.5); }
    rr(-w / 2 - 12, h * 0.28, w + 24, 34, 6); pfill(hot ? C.red : C.ink2, 0.6);
    txt(label, 0, h * 0.28 + 26, F.ui(700, Math.round(Math.min(26, w * 0.11))), "#FFFFFF", "center");
    if (sub) txt(sub, 0, h * 0.28 + 70, F.ui(600, 22), C.ink2, "center");
    ctx.restore();
  }
  // a manila folder; label on the tab, lines inside
  function folder(cx, cy, w, h, rot, label, a = 1, seed = 0, t = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot); ctx.translate(...boil(t, 900 + seed, 1.2));
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2 - 30, w * 0.42, 44, [12, 12, 0, 0]); pfill("#D9B46A", 0.6);
    rr(-w / 2, -h / 2, w, h, 12); pfill("#E8C57E", 1);
    txt(label, -w / 2 + 20, -h / 2 - 2, F.ui(700, 22), C.ink, "left");
    ctx.fillStyle = "rgba(90,60,20,0.25)"; for (let i = 0; i < 4; i++) ctx.fillRect(-w / 2 + 30, -h / 2 + 50 + i * 30, w - 60 - (i % 2) * 50, 8);
    ctx.restore();
  }
  // a paper warship silhouette on paper waves
  function ship(cx, cy, w, t, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy + Math.sin(t * 2) * 4); ctx.rotate(Math.sin(t * 1.6) * 0.025);
    const s = w / 400;
    ctx.scale(s, s);
    rr(-60, -120, 90, 70, 6); pfill("#8C939B", 0.6); rr(-30, -160, 36, 44, 4); pfill("#7A8189", 0.5);
    rr(40, -78, 120, 30, 6); pfill("#8C939B", 0.5); rr(-170, -72, 90, 24, 6); pfill("#8C939B", 0.5);
    poly([[-200, -50], [200, -50], [160, 30], [-180, 30]]); pfill("#6B737C", 0.9);
    ctx.restore();
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy + 30 * (w / 400));
    poly([[-w * 0.65, 0], ...tornPts(-w * 0.65, 0, w * 0.65, 0, 14, 8, Math.floor(t * 6)), [w * 0.65, 40], [-w * 0.65, 40]]); pfill(C.blue, 0.4, 0.08);
    ctx.restore();
  }
  // calendar page
  function cal(cx, cy, mon, day, rot, a = 1, w = 170, hot = false) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -w * 0.6, w, w * 1.15, 12); pfill(C.card, 1);
    ctx.beginPath(); ctx.roundRect(-w / 2, -w * 0.6, w, w * 0.32, [12, 12, 0, 0]); pfill(hot ? C.red : C.ink2, 0, 0.06);
    txt(mon, 0, -w * 0.6 + w * 0.24, F.ui(700, Math.round(w * 0.17)), "#FFFFFF", "center");
    title(day, 0, w * 0.4, Math.round(w * 0.52), hot ? C.yellow : "#FFFFFF", "center", 1, w * 0.9);
    ctx.restore();
  }
  // the three-step board (THE SECRET → THE BETS → THE PAYOUT)
  const STEP_X = [220, 540, 860], STEPS = [["THE SECRET", "briefings"], ["THE BETS", "Dec 27 – Jan 2"], ["THE PAYOUT", "Jan 3"]];
  function steps(t, y, lit, a = 1) {
    if (a <= 0) return;
    STEPS.forEach(([h, s], i) => {
      const on = i === lit, done = i < lit;
      ctx.save(); ctx.globalAlpha *= a * (on || done ? 1 : 0.5);
      ctx.save(); ctx.translate(...boil(t, 300 + i, on ? 2 : 1));
      rr(STEP_X[i] - 140, y - 46, 280, 92, 14); pfill(on ? "#FFF7D6" : C.card, on ? 1 : 0.6);
      if (on) { ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(STEP_X[i] - 140, y - 46, 280, 92, 14); ctx.stroke(); }
      title(h, STEP_X[i] + 10, y + 4, 36, on ? C.yellow : "#FFFFFF", "center", 1, 230);
      txt(s, STEP_X[i] + 10, y + 34, F.ui(600, 22), C.ink2, "center");
      ctx.restore(); ctx.restore();
      stepBadge(i + 1, STEP_X[i] - 136, y - 42, on || done, a);
    });
  }
  // the five charges; state per card: 0 neutral, 1 not guilty, 2 guilty
  const CHARGES = ["USING SECRET INFO", "STEALING SECRETS", "COMMODITIES FRAUD", "MONEY CHARGE", "WIRE FRAUD"];
  const CPOS = [[220, 560], [540, 560], [860, 560], [380, 750], [700, 750]];
  function charge(i, a, state, t, q = false, sc = 1) {
    if (a <= 0) return;
    const [x, y] = CPOS[i];
    ctx.save(); ctx.globalAlpha *= clamp(a) * (state === 1 ? 0.6 : 1); ctx.translate(x, y); ctx.scale(sc, sc); ctx.rotate((rnd(i + 3) - 0.5) * 0.06); ctx.translate(...boil(t, 500 + i, state === 2 ? 2.5 : 1));
    rr(-140, -70, 280, 140, 14); pfill(state === 2 ? "#FFF7D6" : C.card, 1);
    if (state === 2) { ctx.lineWidth = 6; ctx.strokeStyle = C.red; rr(-140, -70, 280, 140, 14); ctx.stroke(); }
    const [l1, l2] = CHARGES[i].split(/ (?=[^ ]+$)/);
    const ta = state === 1 ? 0.25 : 1;
    txt(q ? "?" : l1, 0, l2 && !q ? -4 : 14, q ? F.title(60) : F.ui(700, 30), q ? C.ink3 : C.ink, "center", ta);
    if (l2 && !q) txt(l2, 0, 34, F.ui(700, 30), C.ink, "center", ta);
    ctx.restore();
    stepBadge(i + 1, x - 130, y - 62, state !== 1, clamp(a));
  }
  // a market screen inside a phone (generic, no logos)
  function market(w, h, yesK) {
    txt("PREDICTION MARKET", 0, -h / 2 + 70, F.ui(700, 22), C.ink2, "center");
    txt("Maduro out by", 0, -h / 2 + 130, F.ui(700, 30), C.ink, "center");
    txt("end of January?", 0, -h / 2 + 168, F.ui(700, 30), C.ink, "center");
    rr(-w / 2 + 20, -40, w - 40, 80, 16); pfill(C.green, 0.3, 0.05); txt("YES", 0, 12, F.ui(700, 34), "#FFFFFF", "center");
    if (yesK > 0) { ctx.save(); ctx.globalAlpha *= clamp(yesK); ctx.lineWidth = 6; ctx.strokeStyle = C.yellow; rr(-w / 2 + 14, -46, w - 28, 92, 20); ctx.stroke(); ctx.restore(); }
    rr(-w / 2 + 20, 60, w - 40, 80, 16); pfill(C.ink3, 0.3, 0.05); txt("NO", 0, 112, F.ui(700, 34), "#FFFFFF", "center");
    txt("illustration", 0, h / 2 - 40, F.ui(600, 20), C.ink2, "center");
  }

  // ---------- scenes (one per voice line) ----------
  const scenes = [
    // 0: hook — the classified folder feeds a bet on a phone; the payout counter runs up to $400,000+
    (t, S) => {
      folder(240, 640, 330, 250, -0.05, "MISSION", 1, 1, t);
      stamp("CLASSIFIED", 240, 660, C.red, Math.max(0.85, seg(t, Q.secret0 - 0.05, Q.secret0 + 0.25)), -0.12, 46);
      arrow(420, 650, 560, 650, t, 1, C.red, true, 1.5);
      phone(760, 640, 300, 480, 0.03, 1, (w, h) => market(w, h, seg(t, Q.bet0, Q.bet0 + 0.3)));
      const zk = 1 + 0.1 * (1 - backOut(seg(t, 0, 0.6))) + 0.1 * Math.sin(Math.PI * seg(t, Q.k400, Q.k400 + 0.5));
      ctx.save(); ctx.translate(540, 990); ctx.rotate(-0.02); rr(-330, -80, 660, 140, 18); pfill(C.ink, 1); ctx.restore();
      txt("PAID OUT", 285, 975, F.ui(700, 26), C.yellow, "center");
      ctx.save(); ctx.translate(610, 995); ctx.scale(zk, zk); title("$400,000+", 0, 35, 104, C.yellow, "center", 1, 460); ctx.restore();
      SRC("CNBC · Reuters · Al Jazeera", 540, 1100, 1);
    },
    // 1: promise — the five charges greyed with "?"; the jury box; one card waits
    (t, S) => {
      [0, 1, 2, 3, 4].forEach((i) => charge(i, Math.max(0.35, pop(t, Q.five1 - 0.2 + i * 0.16, 0.3)), 0, t, true));
      const ok = pop(t, Q.one1 - 0.2, 0.3);
      if (ok > 0) { ctx.save(); ctx.globalAlpha = clamp(ok); ctx.setLineDash([16, 10]); ctx.lineWidth = 6; ctx.strokeStyle = C.red; rr(700 - 160, 750 - 90, 320, 180, 20); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
      chip("only one stuck", 700, 870, pop(t, Q.stuck1 - 0.3, 0.3), C.red, "#FFFFFF", -0.03, 30);
      const jk = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 14, 1.2)); panel(300, 960, 400, 150, "THE JURY", -0.02, jk, C.ink); ctx.restore();
      for (let i = 0; i < 12; i++) { ctx.save(); ctx.globalAlpha = clamp(jk); rr(130 + (i % 6) * 56, 960 + Math.floor(i / 6) * 40, 40, 30, 6); pfill(C.amber, 0.3, 0.05); ctx.restore(); }
      strip("why?", 820, 990, 56, "#FFFFFF", C.ink, 0.04, pop(t, Q.why1 - 0.3, 0.3), F.title(56));
    },
    // 2: step 1 — the secret: a soldier's ID card (no figure) → classified mission briefing
    (t, S) => {
      steps(t, 440, 0, 1);
      const a = pop(t, S.t0 + 0.1, 0.35), ik = Math.max(0.5 * a, pop(t, Q.sf2 - 0.3, 0.35)), fk = Math.max(0.45 * a, pop(t, Q.brief2 - 0.3, 0.35));
      ctx.save(); ctx.translate(...boil(t, 21, 1.2)); panel(250, 700, 340, 250, "US ARMY · ID", -0.03, ik, C.ink); ctx.restore();
      ctx.save(); ctx.globalAlpha = clamp(ik); ctx.beginPath(); ctx.arc(160, 740, 44, 0, 7); pfill(C.creamDk, 0.3, 0.05); ctx.restore();
      txt("SPECIAL", 300, 720, F.ui(700, 28), C.ink, "center", ik); txt("FORCES", 300, 756, F.ui(700, 28), C.ink, "center", ik); txt("soldier", 300, 790, F.ui(600, 22), C.ink2, "center", ik);
      arrow(430, 700, 560, 700, t, fk, C.red, true, 1.3);
      folder(750, 710, 320, 240, 0.03, "BRIEFING", fk, 2, t);
      stamp("CLASSIFIED", 750, 730, C.red, seg(t, Q.brief2, Q.brief2 + 0.3), -0.1, 42);
      chip("prosecutors say", 750, 522, pop(t, Q.pros2 - 0.3, 0.3), C.yellow, C.ink, 0.03, 28);
      strip("mission: capture Maduro", 540, 950, 36, "#FFFFFF", C.ink, -0.015, pop(t, Q.mission2 - 0.2, 0.3), F.ui(700, 36));
      SRC("CNBC · Reuters · Al Jazeera", 470, 1060, pop(t, Q.brief2 - 0.2, 0.3));
    },
    // 3: step 2 — the bets: seven calendar days, $30,000+ into the market
    (t, S) => {
      steps(t, 440, 1, 1);
      const days = [["DEC", "27"], ["DEC", "28"], ["DEC", "29"], ["DEC", "30"], ["DEC", "31"], ["JAN", "1"], ["JAN", "2"]];
      days.forEach(([m, d], i) => cal(150 + i * 130, 620, m, d, (rnd(i + 40) - 0.5) * 0.1, Math.max(0.3, pop(t, Q.dec27 + i * 0.16, 0.25)), 110, i === 0 || i === 6));
      const ck = pop(t, Q.k30 - 0.3, 0.35);
      for (let i = 0; i < 5; i++) coin(220 + (i % 2) * 8, 930 - i * 26 - (1 - clamp(ck)) * 120, 70, i === 4 ? "$" : "", C.yellow, C.ink, ck);
      chip("$30,000+", 220, 1010, ck, C.ink, C.yellow, -0.03, 36);
      arrow(330, 880, 470, 880, t, ck, C.ink2, true, 1.4);
      const pk = Math.max(0.45 * pop(t, S.t0 + 0.2, 0.3), pop(t, Q.poly3 - 0.3, 0.35));
      ctx.save(); ctx.translate(...boil(t, 33, 1.2)); panel(700, 880, 420, 220, "POLYMARKET", 0.02, pk, C.blue); ctx.restore();
      txt("Maduro out by end of Jan?", 700, 910, F.ui(700, 26), C.ink, "center", pk);
      chip("YES", 700, 960, pop(t, Q.out3 - 0.2, 0.3), C.green, "#FFFFFF", 0.02, 30);
      SRC("Reuters · AP · Al Jazeera", 600, 1080, pop(t, Q.k30 - 0.2, 0.3));
    },
    // 4: step 3 — Jan 3: the raid, then staked vs paid out
    (t, S) => {
      steps(t, 440, 2, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      cal(230, 690, "JAN", "3", -0.04, a, 220, true);
      stamp("CAPTURED", 230, 860, C.red, seg(t, Q.captured - 0.05, Q.captured + 0.25), -0.08, 42);
      chip("Caracas", 230, 950, pop(t, Q.caracas - 0.3, 0.3), C.ink, C.yellow, 0.03, 30);
      const base = 980, bk = pop(t, Q.payout - 0.2, 0.35), pk = expOut(seg(t, Q.paid - 0.1, Q.k400b + 0.5));
      ctx.save(); ctx.globalAlpha = clamp(bk);
      rr(520, base - 30, 160, 30, 6); pfill(C.ink3, 0.5);
      rr(740, base - Math.max(8, 380 * pk), 160, Math.max(8, 380 * pk), 6); pfill(C.green, 0.8);
      ctx.restore();
      txt("staked", 600, base + 40, F.ui(700, 26), C.ink2, "center", bk); txt("$30,000+", 600, base - 50, F.ui(700, 30), C.ink, "center", bk);
      txt("paid out", 820, base + 40, F.ui(700, 26), C.ink2, "center", bk);
      title(pk > 0.02 ? money(400000 * pk) + (pk > 0.99 ? "+" : "") : "", 820, base - 380 * pk - 20, 52, C.yellow, "center", bk, 300);
      SRC("Reuters · Al Jazeera · iGB", 430, 1080, pop(t, Q.k400b - 0.3, 0.3));
    },
    // 5: the platform flagged the trades and cooperated with the investigation
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 51, 1.2)); panel(290, 720, 420, 440, "TRADES", -0.02, a, C.blue); ctx.restore();
      for (let i = 0; i < 5; i++) {
        const y = 580 + i * 72, hot = i % 2 === 0;
        ctx.save(); ctx.globalAlpha = clamp(a); rr(110, y - 26, 360, 52, 10); pfill(C.card2, 0.2, 0.04); ctx.restore();
        txt("YES · Maduro out", 130, y + 9, F.ui(600, 24), C.ink, "left", a);
        if (hot) { const fk = pop(t, Q.flagged - 0.2 + i * 0.1, 0.3); ctx.save(); ctx.globalAlpha = clamp(fk); ctx.fillStyle = C.ink; ctx.fillRect(420, y - 24, 4, 46); poly([[424, y - 24], [458, y - 14], [424, y - 2]]); pfill(C.red, 0.3); ctx.restore(); }
      }
      txt("example rows", 290, 935, F.ui(600, 20), C.ink2, "center", a);
      stamp("FLAGGED", 800, 520, C.red, seg(t, Q.flagged + 0.3, Q.flagged + 0.6), -0.1, 50);
      const ck = Math.max(0.45 * a, pop(t, Q.coop - 0.3, 0.35));
      arrow(510, 720, 630, 720, t, ck, C.red, true, 1.3);
      court(800, 700, 250, "PROSECUTORS", "the investigation", t, ck, false, 5);
      chip("cooperated", 800, 920, pop(t, Q.coop - 0.1, 0.3), C.yellow, C.ink, 0.03, 32);
      SRC("AP · Reuters · Al Jazeera", 540, 1060, pop(t, Q.flagged - 0.2, 0.3));
    },
    // 6: his defense — public news, not secrets; he testified he didn't think it was illegal
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), nk = Math.max(0.45 * a, pop(t, Q.public6 - 0.3, 0.35)), sk = Math.max(0.45 * a, pop(t, Q.secrets6 - 0.3, 0.35));
      strip("he testified: he didn't think it was illegal", 540, 520, 30, C.ink, C.card, -0.015, pop(t, Q.testified - 0.2, 0.3), F.ui(700, 30));
      ctx.save(); ctx.translate(...boil(t, 61, 1.2)); panel(290, 760, 360, 340, "PUBLIC NEWS", -0.03, nk, C.green); ctx.restore();
      ctx.save(); ctx.globalAlpha = clamp(nk); txt("NEWS", 290, 730, F.title(64), C.ink, "center"); ctx.fillStyle = C.creamDk; for (let i = 0; i < 4; i++) ctx.fillRect(160, 760 + i * 30, 260 - (i % 2) * 50, 10); ctx.restore();
      check(400, 640, 0.6, C.green, pop(t, Q.public6, 0.3));
      folder(760, 780, 320, 240, 0.03, "SECRETS", sk, 3, t);
      cross(760, 790, 100, seg(t, Q.secrets6, Q.secrets6 + 0.3));
      chip("the defense says", 540, 980, pop(t, Q.lawyers - 0.3, 0.3), C.yellow, C.ink, -0.02, 30);
      SRC("Reuters · Al Jazeera", 540, 1060, pop(t, Q.lawyers - 0.2, 0.3));
    },
    // 7: the five charges pop in, one per spoken charge
    (t, S) => {
      const qs = [Q.using, Q.stealing, Q.commod, Q.money7, Q.wire7];
      qs.forEach((q, i) => charge(i, Math.max(0.3 * pop(t, S.t0 + 0.1, 0.3), pop(t, q - 0.25, 0.3)), 0, t, pop(t, q - 0.25, 0.3) < 0.5));
      seal(860, 860, 90, "5", "CHARGES", t, pop(t, Q.five7 - 0.3, 0.3), 80);
      SRC("CNBC · Al Jazeera · iGB", 420, 1000, pop(t, Q.five7 - 0.2, 0.3));
    },
    // 8: the turn — four NOT GUILTY, wire fraud GUILTY
    (t, S) => {
      [0, 1, 2, 3].forEach((i) => {
        const k = seg(t, Q.convicted + i * 0.2, Q.convicted + i * 0.2 + 0.3);
        charge(i, 1, k > 0.5 ? 1 : 0, t);
        stamp("NOT GUILTY", CPOS[i][0], CPOS[i][1] + 4, C.ink, k, -0.08, 34);
      });
      const gk = seg(t, Q.one8 - 0.1, Q.one8 + 0.3);
      charge(4, 1, gk > 0.3 ? 2 : 0, t, false, 1 + 0.12 * backOut(gk));
      stamp("GUILTY", 700, 875, C.red, seg(t, Q.wire8 - 0.1, Q.wire8 + 0.2), -0.1, 48);
      seal(240, 900, 95, "1 OF 5", "CONVICTED", t, pop(t, Q.one8 - 0.2, 0.3), 46);
      SRC("CNBC · Reuters · AP · iGB", 560, 1000, pop(t, Q.convicted - 0.2, 0.3));
    },
    // 9: the question — could New York try trades placed from a warship off Venezuela?
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), wk = Math.max(0.5 * a, pop(t, Q.warship - 0.3, 0.35));
      [0, 1, 2, 3].forEach((i) => chip(CHARGES[i].toLowerCase(), 180 + (i % 2) * 330 + 60, 520 + Math.floor(i / 2) * 56, a * 0.8, C.card, C.ink2, (rnd(i) - 0.5) * 0.06, 24));
      chip("4 charges: ?", 880, 548, pop(t, Q.four9 - 0.3, 0.3), C.red, "#FFFFFF", 0.04, 28);
      ship(260, 800, 340, t, wk);
      chip("warship · off Venezuela", 260, 920, wk, C.ink, C.yellow, -0.02, 26);
      const nk = Math.max(0.5 * a, pop(t, Q.ny9 - 0.3, 0.35));
      court(790, 770, 260, "NEW YORK", "federal court", t, nk, false, 6);
      arrow(450, 780, 630, 780, t, wk, C.ink2, true, 1.2);
      title("?", 790, 690, 130, C.red, "center", pop(t, Q.venez - 0.3, 0.3));
      SRC("AP · Reuters (jurors after the verdict)", 540, 1060, pop(t, Q.legal9 - 0.2, 0.3));
    },
    // 10: wire fraud only needed the transaction to cross through New York
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), tk = pop(t, Q.trans - 0.3, 0.35), xk = seg(t, Q.cross10 - 0.1, Q.cross10 + 0.3);
      chip("prosecutors: yes", 540, 520, pop(t, Q.juror10 - 0.3, 0.3), C.yellow, C.ink, -0.02, 30);
      ship(190, 690, 230, t, a);
      ctx.save(); ctx.translate(...boil(t, 101, 1.2)); panel(540, 820, 260, 170, "NEW YORK", 0, a, xk > 0.5 ? C.red : C.ink2); ctx.restore();
      txt("money passes", 540, 870, F.ui(700, 26), C.ink, "center", a); txt("through", 540, 900, F.ui(600, 22), C.ink2, "center", a);
      ctx.save(); ctx.translate(...boil(t, 102, 1.2)); panel(870, 690, 230, 150, "MARKET", 0.02, a, C.blue); ctx.restore();
      txt("Polymarket", 870, 750, F.ui(700, 26), C.ink, "center", a);
      // the wire: ship → New York → market, a packet riding it
      ctx.save(); ctx.globalAlpha = clamp(tk); ctx.strokeStyle = C.red; ctx.lineWidth = 8; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(300, 720); ctx.lineTo(420, 820); ctx.moveTo(670, 820); ctx.lineTo(760, 720); ctx.stroke();
      const ph = (t * 0.7) % 1, px = ph < 0.5 ? lerp(300, 420, ph * 2) : lerp(670, 760, (ph - 0.5) * 2), py = ph < 0.5 ? lerp(720, 820, ph * 2) : lerp(820, 720, (ph - 0.5) * 2);
      rr(px - 18, py - 13, 36, 26, 6); pfill(C.yellow, 0.4); ctx.restore();
      check(660, 760, 0.6, C.green, xk);
      strip("for wire fraud: enough", 540, 1000, 34, "#FFFFFF", C.red, -0.015, pop(t, Q.ny10 - 0.2, 0.3), F.ui(700, 34));
      SRC("AP · Reuters · the verdict", 540, 1075, pop(t, Q.juror10 - 0.2, 0.3));
    },
    // 11: up to 20 years; sentencing June 25
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      seal(300, 720, 170, "20 YRS", "MAXIMUM", t, Math.max(0.4 * a, pop(t, Q.y20 - 0.3, 0.35)), 100);
      cal(770, 690, "JUNE", "25", 0.04, Math.max(0.4 * a, pop(t, Q.june - 0.3, 0.35)), 220, true);
      chip("sentencing", 770, 860, pop(t, Q.sentencing - 0.3, 0.3), C.ink, C.yellow, 0.03, 30);
      chip("the judge has wide discretion", 540, 970, pop(t, Q.sentencing, 0.3), C.card, C.ink, -0.02, 30);
      SRC("Reuters · Al Jazeera", 540, 1060, pop(t, Q.y20 - 0.2, 0.3));
    },
    // 12: verdict — secrets → the wire → still fraud; four failed charges fade, one stands
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4);
      folder(230, 640, 280, 210, -0.04, "SECRETS", a, 4, t);
      arrow(390, 650, 560, 650, t, a, C.red, true, 1.6);
      ctx.save(); ctx.translate(760, 650); const pulse = 1 + 0.04 * Math.sin(t * 6); ctx.scale(pulse, pulse); ctx.translate(-760, -650);
      ctx.save(); ctx.translate(...boil(t, 121, 2)); rr(620, 570, 280, 160, 16); pfill("#FFF7D6", 1); ctx.lineWidth = 6; ctx.strokeStyle = C.red; rr(620, 570, 280, 160, 16); ctx.stroke(); ctx.restore();
      title("FRAUD", 760, 675, 72, C.red, "center", a);
      ctx.restore();
      ["SECRET INFO", "STEALING", "COMMODITIES", "MONEY"].forEach((s, i) => { const x = 180 + i * 210, k = a * (1 - 0.4 * seg(t, Q.failed, Q.failed + 0.5)); ctx.save(); ctx.globalAlpha = clamp(k); rr(x - 95, 840, 190, 80, 12); pfill(C.card, 0.6); ctx.restore(); txt(s, x, 890, F.ui(700, 22), C.ink3, "center", k); cross(x, 880, 50, seg(t, Q.failed - 0.2 + i * 0.1, Q.failed + 0.1 + i * 0.1)); });
      strip("1 wire = enough", 540, 1010, 40, "#FFFFFF", C.ink, -0.02, pop(t, Q.enough - 0.3, 0.3), F.ui(700, 40));
    },
    // 13: CTA — trades get flagged; send this to a friend who trades on news
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4);
      phone(260, 740, 300, 520, -0.03, a, (w, h) => {
        txt("MY TRADES", 0, -h / 2 + 80, F.ui(700, 26), C.ink2, "center");
        ["YES · news event", "NO · election", "YES · game"].forEach((s, i) => {
          rr(-w / 2 + 20, -110 + i * 90, w - 40, 70, 14); pfill(C.card, 0.3, 0.04);
          txt(s, -w / 2 + 36, -66 + i * 90, F.ui(600, 22), C.ink, "left");
        });
        const fk = pop(t, Q.reports - 0.2, 0.3);
        ctx.save(); ctx.globalAlpha *= clamp(fk); ctx.fillStyle = C.ink; ctx.fillRect(w / 2 - 70, -104, 4, 50); poly([[w / 2 - 66, -104], [w / 2 - 30, -92], [w / 2 - 66, -80]]); pfill(C.red, 0.3); ctx.restore();
        txt("example", 0, h / 2 - 40, F.ui(600, 20), C.ink2, "center");
      });
      chip("suspicious trades get reported", 700, 560, Math.max(0.4 * a, pop(t, Q.reports - 0.3, 0.3)), C.red, "#FFFFFF", 0.02, 28);
      const s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.translate(700, 720); ctx.scale(s, s); chip("↗ SEND TO A FRIEND", 0, 0, Math.max(0.4 * a, pop(t, Q.send - 0.2, 0.3)), C.yellow, C.ink, -0.02, 40); ctx.restore();
      bubble(700, 860, 400, "who trades on news", Math.max(0.3 * a, pop(t, Q.friend - 0.2, 0.3)));
      txt("18+ · educational, not gambling advice", 520, 1070, F.ui(500, 24), C.ink3, "center", a);
    },
    // 14: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 640, 210, "1 RAID", "1 CHARGE STUCK", t, p, 100);
      spark(250, 470, 40, t, C.yellow, p); spark(830, 800, 30, t, C.yellow, p);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(540, 940); ctx.rotate(-0.03); rr(-150, -40, 300, 80, 14); pfill("#FFF7D6", 1); ctx.restore();
      txt("WIRE FRAUD", 540, 952, F.ui(700, 34), C.red, "center", p);
      strip("Follow for one of these every day", 540, 1050, 40, C.ink, C.card, -0.015, seg(t, S.t0 + 0.4, S.t0 + 0.8), F.ui(700, 40));
    }
  ];

  function render(time) {
    const t = clamp(time, 0, DUR);
    let n = 0;
    SCN.forEach((s, i) => { if (t >= sceneStart(s)) n = i; });
    const S = { t0: sceneStart(SCN[n]), t1: sceneEnd(SCN[n]) };
    ctx.save();
    bg(t, n);
    header(t);
    // stop-motion entrance: the stage content drops in with a small overshoot
    const e = n === 0 ? 1 : backOut(seg(t, S.t0, S.t0 + 0.3), 1.6);
    ctx.save(); ctx.translate(540, 700); ctx.scale(lerp(0.9, 1, e), lerp(0.9, 1, e)); ctx.translate(-540, -700 - (1 - clamp(e)) * 40); ctx.globalAlpha = clamp(e * 2);
    scenes[n](t, S);
    ctx.restore();
    headline(t, n, S.t0);
    host(t);
    captions(t);
    const off = seg(t, DUR - 0.35, DUR);
    if (off > 0) { ctx.fillStyle = `rgba(30,20,16,${off})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }
  window.render = render;

  // ---------- preview driver ----------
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
