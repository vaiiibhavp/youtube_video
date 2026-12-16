// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with the creator's Lottie host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1080): one machine diagram that builds up across the reel · paper-strip captions (y ~1215)
// · the host (the creator's Lottie character, bottom centre, from y ~1380 down). Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: why a white label is how creators and streamers earn from their audience (topic explainer, 2026-12-25). Illustrative values are labelled "example".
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
  const KICKER = "WHITE LABEL";
  const HEAD = [
    ["CASINOS PAY FOR PLAYERS.", "STREAMERS HAVE THEM."], ["4 PROBLEMS.", "1 FIX: A WHITE LABEL."], ["PROBLEM 1:", "YOU DON'T OWN THE PLAYER."],
    ["PROBLEM 2:", "YOUR CHANNEL'S AT RISK."], ["PROBLEM 3:", "YOUR NAME, THEIR SERVICE."], ["PROBLEM 4:", "BUILDING TAKES MONTHS."],
    ["THE FIX:", "A WHITE LABEL."], ["THE PROVIDER", "RUNS THE MACHINE."], ["YOU RUN", "THE BRAND."],
    ["YOUR SITE.", "YOUR SHARE."], ["NOT A WAY", "AROUND THE RULES."], ["OWN THE BUSINESS,", "NOT JUST THE LINK."],
    ["CREATOR OR STREAMER?", "SAVE THIS."], ["THEY PAY FOR PLAYERS.", "YOU HAVE THEM."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "rose", "cream", "cream", "cream", "cream", "rose", "cream", "terra"];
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
  const SCN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };


  // ---------- cue times (shared by picture and sound) ----------
  const Q = {};
  Q.pay = wt(0, "pay", 0.15); Q.fortune = wt(0, "fortune", 0.3); Q.stream = wt(0, "Streamers", 0.6); Q.them0 = wt(0, "them", 0.95);
  Q.four = wt(1, "four", 0.3); Q.ref = wt(1, "referral", 0.5); Q.white1 = wt(1, "white", 0.8); Q.fixes = wt(1, "fixes", 0.9);
  Q.own = wt(2, "own", 0.2); Q.link2 = wt(2, "link", 0.45); Q.account = wt(2, "account", 0.7); Q.data = wt(2, "data", 0.8); Q.value = wt(2, "value", 0.95);
  Q.risk = wt(3, "risk", 0.25); Q.y2022 = wt(3, "2022", 0.4); Q.banned = wt(3, "banned", 0.6); Q.unlic = wt(3, "unlicensed", 0.9);
  Q.name = wt(4, "name", 0.2); Q.slow = wt(4, "slow", 0.6); Q.blames = wt(4, "blames", 0.75); Q.oper = wt(4, "operator", 0.95);
  Q.lic = wt(5, "licence", 0.4); Q.paym = wt(5, "payments", 0.5); Q.ident = wt(5, "identity", 0.6); Q.game = wt(5, "game", 0.7); Q.months = wt(5, "months", 0.9);
  Q.fix = lines[6].t0; Q.wl = wt(6, "white", 0.3); Q.brand6 = wt(6, "brand", 0.5); Q.built = wt(6, "built", 0.95);
  Q.machine = wt(7, "machine", 0.2); Q.agg = wt(7, "aggregator", 0.35); Q.cashier = wt(7, "cashier", 0.5); Q.paym7 = wt(7, "payments", 0.6); Q.kyc = wt(7, "KYC", 0.7); Q.riskk = wt(7, "risk", 0.8); Q.support = wt(7, "support", 0.95);
  Q.brand8 = wt(8, "brand", 0.2); Q.site = wt(8, "site", 0.5); Q.comm = wt(8, "community", 0.7); Q.promo = wt(8, "promotions", 0.9);
  Q.signup = wt(9, "sign", 0.1); Q.colours = wt(9, "colours", 0.3); Q.rel = wt(9, "relationship", 0.5); Q.rev = wt(9, "revenue", 0.8); Q.oneoff = wt(9, "one-off", 0.9);
  Q.rules = wt(10, "rules", 0.2); Q.markets = wt(10, "markets", 0.35); Q.ads = wt(10, "ads", 0.6); Q.adults = wt(10, "adults", 0.95);
  Q.buy = wt(11, "buy", 0.1); Q.already = wt(11, "already", 0.35); Q.business = wt(11, "business", 0.8); Q.linkv = wt(11, "link", 0.95);
  Q.save = wt(12, "Save", 0.3); Q.aff = wt(12, "Affiliate", 0.6); Q.below = wt(12, "below", 0.95);
  Q.last = lines[13].t0; Q.have = wt(13, "have", 0.9);

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 6 && k !== 11 && k !== 13) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 1.0 }); ev(0.2, "pop"); ev(Q.fortune, "drain"); ev(Q.stream, "pop"); ev(Q.them0, "stamp");
  for (let i = 0; i < 4; i++) ev(Q.four - 0.1 + i * 0.22, "tick"); ev(Q.ref, "snap"); ev(Q.fixes, "chime");
  ev(Q.own, "hit"); ev(Q.link2, "snap"); ev(Q.account, "drawer"); ev(Q.value, "lock");
  ev(Q.risk, "pop"); ev(Q.y2022, "tick"); ev(Q.banned, "stamp");
  ev(Q.name, "pop"); ev(Q.slow, "tick"); ev(Q.blames, "alert"); ev(Q.oper, "snap");
  ev(Q.lic, "pop"); ev(Q.paym, "pop"); ev(Q.ident, "pop"); ev(Q.game, "pop"); ev(Q.months, "grains", { dur: 0.9 });
  ev(lines[6].t0 - 0.9, "freeze", { dur: 0.9 }); ev(Q.fix, "hit"); ev(Q.wl, "drawer"); ev(Q.brand6, "lock"); ev(Q.built, "chime");
  ev(Q.machine, "pop"); [Q.agg, Q.cashier, Q.paym7, Q.kyc, Q.riskk, Q.support].forEach((x) => ev(x, "tick"));
  ev(Q.brand8, "pop"); ev(Q.site, "snap"); ev(Q.comm, "snap"); ev(Q.promo, "chime");
  ev(Q.signup, "pop"); ev(Q.rel, "lock"); ev(Q.rev, "rise", { dur: 0.8 }); ev(Q.oneoff, "snap");
  ev(Q.rules, "alert"); ev(Q.markets, "stamp"); ev(Q.ads, "stamp"); ev(Q.adults, "stamp");
  ev(lines[11].t0 - 0.9, "freeze", { dur: 0.9 }); ev(Q.buy, "hit"); ev(Q.already, "pop"); ev(Q.business, "chime");
  ev(Q.save, "snap"); ev(Q.aff, "pop");
  ev(Q.last, "whoosh"); ev(Q.have, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [Q.fortune, Q.banned, Q.blames, Q.months];   // red "surprise" ticks around the host's head
  const QUESTION = [[lines[12].t0 - 0.1, Q.save - 0.15], [Q.aff - 0.1, lines[12].t1 + 0.2]];   // "Creator or streamer?" / "Affiliate link or your own brand?"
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
    if (small) { rr(-r * 0.75, r * 0.32, r * 1.5, r * 0.34, 6); pfill(C.yellow, 0.4); txt(small, 0, r * 0.57, F.ui(700, Math.round(r * 0.2)), C.ink, "center"); }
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



  // ---------- machine-diagram props for this story ----------
  const REQS = ["viewer", "sign-up", "viewer", "player", "viewer", "deposit", "viewer", "player"];
  const chip = (s, x, y, a = 1, bg = C.card, ink = C.ink, rot = 0, px = 22) => strip(s, x, y, px, ink, bg, rot, a, F.ui(700, px));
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
  // the four defences as boxes; lit = current one (earlier ones done, later ones greyed)
  const SLOT_X = [225, 435, 645, 855], SLOTS = [["PLAN", "capacity"], ["QUEUE", "line up"], ["DEGRADE", "extras off"], ["WALL OFF", "the money"]];
  function slots(t, y, lit, a = 1, show = [1, 1, 1, 1], q = false) {
    if (a <= 0) return;
    SLOTS.forEach(([h, s], i) => {
      const k = clamp(show[i]) * a; if (k <= 0) return;
      const on = i === lit, done = i < lit;
      ctx.save(); ctx.globalAlpha *= k * (on || done ? 1 : 0.55);
      ctx.save(); ctx.translate(...boil(t, 300 + i, on ? 2 : 1));
      rr(SLOT_X[i] - 92, y - 52, 184, 104, 14); pfill(on ? "#FFF7D6" : C.card, on ? 1 : 0.6);
      if (on) { ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(SLOT_X[i] - 92, y - 52, 184, 104, 14); ctx.stroke(); }
      txt(q ? "?" : h, SLOT_X[i] + 10, y - 2, F.title(q ? 44 : 34), on ? C.red : C.ink, "center");
      txt(s, SLOT_X[i] + 10, y + 32, F.ui(600, 24), C.ink2, "center");
      ctx.restore();
      ctx.restore();
      stepBadge(i + 1, SLOT_X[i] - 88, y - 48, on || done, k);
    });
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
  function exampleTag(x, y, a = 1) { strip("example", x, y, 20, C.ink2, "#FFF7D6", 0.04, a, F.ui(600, 20)); }
  // a small server box; heat 0..1 tints it red
  function server(cx, cy, w, t, i, a = 1, heat = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(cx - w / 2, cy - 26, w, 52, 10); pfill(heat > 0.5 ? "#7A3A2E" : C.ink2, 0.7, 0.06);
    for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(cx - w / 2 + 24 + j * 22, cy, 7, 0, 7); ctx.fillStyle = heat > 0.5 ? ((Math.floor(t * 10) + i + j) % 2 ? C.red : C.yellow) : (Math.floor(t * 6) + i + j) % 3 ? C.green : C.yellow; ctx.fill(); }
    ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(cx, cy - 4, w / 2 - 20, 8);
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
  // a traffic line chart with a match-day spike, drawn up to prog (0..1)
  function traffic(x0, y0, w, h, t, prog, color = C.red, a = 1, spikeAt = 0.55, peak = 0.8) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.fillStyle = C.creamDk; ctx.fillRect(x0, y0 + h, w, 4);
    ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineJoin = "round"; ctx.beginPath();
    const N = 48, f = Math.floor(t * 12);
    for (let i = 0; i <= N * clamp(prog); i++) {
      const u = i / N, sp = u > spikeAt ? peak * (1 - Math.exp(-(u - spikeAt) * 16)) : 0;
      const v = 0.14 + 0.04 * Math.sin(u * 23) + sp + (rnd(i * 3.3 + (u > spikeAt ? f : 0)) - 0.5) * (u > spikeAt ? 0.07 : 0.03);
      const x = x0 + u * w, y = y0 + h - v * h;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke(); ctx.restore();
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
  // a service box: mode "on" (green dot), "off" (dim), "hot" (red, shaking)
  function svc(cx, cy, w, h, label, sub, mode, t, a = 1, seed = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a) * (mode === "off" ? 0.5 : 1);
    ctx.translate(...boil(t, 500 + seed, mode === "hot" ? 6 : 1.5));
    rr(cx - w / 2, cy - h / 2, w, h, 14); pfill(mode === "hot" ? "#FBE0D8" : mode === "off" ? C.card2 : C.card, 0.8);
    if (mode === "hot") { ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(cx - w / 2, cy - h / 2, w, h, 14); ctx.stroke(); }
    txt(label, cx, cy + (sub ? -4 : 12), F.title(Math.min(36, w * 0.2)), mode === "hot" ? C.red : C.ink, "center");
    if (sub) txt(sub, cx, cy + 30, F.ui(600, 22), C.ink2, "center");
    ctx.beginPath(); ctx.arc(cx + w / 2 - 18, cy - h / 2 + 18, 8, 0, 7); ctx.fillStyle = mode === "on" ? C.green : mode === "hot" ? C.red : C.ink3; ctx.fill();
    ctx.restore();
  }
  // a bookmark glyph
  function bookmark(cx, cy, s, color = C.red) { ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); poly([[-14, -20], [14, -20], [14, 20], [0, 9], [-14, 20]]); pfill(color, 0.3, 0.04); ctx.restore(); }
  // a looping circular arrow (spinning)
  function loopArrow(cx, cy, r, t, color = C.green, a = 1, spd = 2) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(t * spd);
    ctx.lineWidth = r * 0.22; ctx.strokeStyle = color; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(0, 0, r, 0.3, Math.PI * 1.75); ctx.stroke();
    ctx.rotate(Math.PI * 1.75); poly([[r - r * 0.32, 0], [r + r * 0.32, 0], [r, r * 0.38]]); pfill(color, 0.2, 0.04);
    ctx.restore();
  }
  // request chips flowing along a straight path; bursty = clustered arrivals
  function flow(x0, y0, x1, y1, t, n, spd, a = 1, bursty = false, seed = 0) {
    if (a <= 0) return;
    for (let i = 0; i < n; i++) {
      let ph = (t * spd + i / n) % 1;
      if (bursty) ph = (t * spd + Math.floor(i / 3) / Math.ceil(n / 3) + (i % 3) * 0.12) % 1;
      const al = clamp(Math.sin(ph * Math.PI) * 4);
      chip(REQS[(i + seed) % REQS.length], lerp(x0, x1, ph), lerp(y0, y1, ph), a * al, i % 3 === 1 ? C.yellow : C.card, C.ink, (rnd(i + seed) - 0.5) * 0.1);
    }
  }
  // ---------- story props: creator -> referral link -> someone else's casino, then a white-label stack ----------
  // the four problems as a row of paper boxes; lit = current (earlier ones done, later ones greyed)
  const PX = [225, 435, 645, 855], PROBS = [["OWNERSHIP", "player + data"], ["CHANNEL", "ban risk"], ["REPUTATION", "their service"], ["BUILD", "months"]];
  function probs(t, y, lit, a = 1, show = [1, 1, 1, 1], q = false) {
    if (a <= 0) return;
    PROBS.forEach(([h, s], i) => {
      const k = clamp(show[i]) * a; if (k <= 0) return;
      const on = i === lit, done = i < lit;
      ctx.save(); ctx.globalAlpha *= k * (on || done || q ? 1 : 0.5);
      ctx.save(); ctx.translate(...boil(t, 300 + i, on ? 2 : 1));
      rr(PX[i] - 92, y - 46, 184, 92, 14); pfill(on ? "#FFF7D6" : C.card, on ? 1 : 0.6);
      if (on) { ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(PX[i] - 92, y - 46, 184, 92, 14); ctx.stroke(); }
      txt(q ? "?" : h, PX[i] + 8, y + 2, F.title(q ? 44 : 30), on ? C.red : C.ink, "center");
      if (!q) txt(s, PX[i] + 8, y + 32, F.ui(600, 22), C.ink2, "center");
      ctx.restore(); ctx.restore();
      stepBadge(i + 1, PX[i] - 88, y - 44, on || done, k);
    });
  }
  // a paper stream window: LIVE pill, viewer count, chat ticks; viewer chips can stream out of it
  function streamWin(cx, cy, w, h, t, a = 1, label = "YOUR STREAM", viewers = "12,480") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 51, 1.5));
    rr(-w / 2, -h / 2, w, h, 18); pfill(C.ink, 1, 0.08);
    rr(-w / 2 + 14, -h / 2 + 14, w - 28, h * 0.62, 12); pfill("#3A3F6B", 0, 0.08);
    // a simple game screen: three spinning reels (generic shapes)
    for (let i = 0; i < 3; i++) { const x = -w * 0.25 + i * w * 0.25, f = Math.floor(t * 8 + i * 3) % 3;
      rr(x - w * 0.1, -h / 2 + h * 0.14, w * 0.2, h * 0.36, 8); pfill(C.card, 0.3, 0.05);
      ctx.beginPath(); if (f === 0) ctx.arc(x, -h / 2 + h * 0.32, w * 0.05, 0, 7); else if (f === 1) ctx.rect(x - w * 0.045, -h / 2 + h * 0.275, w * 0.09, w * 0.09); else poly([[x, -h / 2 + h * 0.26], [x + w * 0.055, -h / 2 + h * 0.37], [x - w * 0.055, -h / 2 + h * 0.37]]);
      ctx.fillStyle = [C.red, C.amber, C.green][f]; ctx.fill(); }
    rr(-w / 2 + 26, -h / 2 + 24, 74, 32, 8); ctx.fillStyle = C.red; ctx.fill(); txt("LIVE", -w / 2 + 63, -h / 2 + 48, F.ui(700, 22), "#FFFFFF", "center");
    txt(label, -w / 2 + 24, h / 2 - 72, F.ui(700, 26), C.yellow, "left");
    txt("● " + viewers + " viewers", -w / 2 + 24, h / 2 - 32, F.ui(600, 22), "rgba(255,255,255,0.8)", "left");
    ctx.restore();
  }
  // a casino box (generic; no brand)
  function casinoBox(cx, cy, w, h, label, sub, t, a = 1, band = C.ink2, seed = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 70 + seed, 1.5));
    rr(-w / 2, -h / 2, w, h, 16); pfill(C.card, 1);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, 56, [16, 16, 0, 0]); pfill(band, 0, 0.06);
    txt(label, 0, -h / 2 + 38, F.ui(700, 26), "#FFFFFF", "center");
    if (sub) txt(sub, 0, h / 2 - 20, F.ui(600, 22), C.ink2, "center");
    ctx.restore();
  }
  // a padlock
  function lock(cx, cy, s, color = C.ink, k = 1) {
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(k); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.lineWidth = 8; ctx.strokeStyle = color; ctx.beginPath(); ctx.arc(0, -16, 18, Math.PI, 0); ctx.stroke();
    rr(-28, -16, 56, 44, 8); pfill(color, 0.4, 0.05); ctx.beginPath(); ctx.arc(0, 4, 6, 0, 7); ctx.fillStyle = C.yellow; ctx.fill();
    ctx.restore();
  }
  // a stack layer (wide flat card with a label), used for the white-label stack
  function layer(cx, cy, w, h, label, sub, color, ink, t, a = 1, seed = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 90 + seed, 1.2));
    rr(-w / 2, -h / 2, w, h, 16); pfill(color, 1);
    txt(label, 0, sub ? -2 : 14, F.title(Math.min(44, h * 0.42)), ink, "center");
    if (sub) txt(sub, 0, h / 2 - 16, F.ui(600, 22), ink === C.ink ? C.ink2 : "rgba(255,255,255,0.8)", "center");
    ctx.restore();
  }
  // a chat panel with messages popping in
  function chatPanel(cx, cy, w, h, msgs, t, at, a = 1) {
    if (a <= 0) return;
    panel(cx, cy, w, h, "LIVE CHAT", 0.01, a);
    msgs.forEach(([who, s, hl], i) => {
      const k = pop(t, at + i * 0.35, 0.3); if (k <= 0) return;
      const y = cy - h / 2 + 100 + i * 66;
      ctx.save(); ctx.globalAlpha *= clamp(a * k);
      rr(cx - w / 2 + 20, y - 26, w - 40, 52, 12); pfill(hl ? "#FBE0D8" : C.card2, 0.3);
      ctx.beginPath(); ctx.arc(cx - w / 2 + 48, y, 14, 0, 7); ctx.fillStyle = C.ink3; ctx.fill();
      txt(who, cx - w / 2 + 72, y + 8, F.ui(700, 22), C.ink2, "left");
      txt(s, cx - w / 2 + 72 + measure(who, F.ui(700, 22)) + 12, y + 8, F.ui(600, 24), hl ? C.red : C.ink, "left");
      ctx.restore();
    });
  }
  // a tear-off calendar page
  function calPage(cx, cy, day, mon, rot = 0, a = 1, hl = false, w = 170) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    const h = w * 1.05;
    rr(-w / 2, -h / 2, w, h, 14); pfill(C.card, 1);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h * 0.3, [14, 14, 0, 0]); pfill(hl ? C.red : C.ink, 0, 0.06);
    txt(mon, 0, -h / 2 + h * 0.22, F.title(Math.round(w * 0.2)), hl ? "#FFFFFF" : C.yellow, "center");
    txt(day, 0, h * 0.34, F.title(Math.round(w * 0.5)), hl ? C.red : C.ink, "center");
    pin(-w * 0.28, -h / 2 + 4, C.ink3); pin(w * 0.28, -h / 2 + 4, C.ink3);
    ctx.restore();
  }
  // a betting wallet card (the player's balance inside the betting site)
  function wallet(cx, cy, amt, t, a = 1, frozen = 0, w = 300) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 77, 1.5));
    rr(-w / 2, -95, w, 190, 18); pfill(C.ink, 1, 0.08);
    txt("BETTING WALLET", 0, -48, F.ui(700, 24), C.yellow, "center");
    txt(amt, 0, 22, F.title(64), "#FFFFFF", "center");
    txt("player balance", 0, 66, F.ui(600, 22), "rgba(255,255,255,0.7)", "center");
    if (frozen > 0) { ctx.globalAlpha *= clamp(frozen); ctx.strokeStyle = "#9FD3F2"; ctx.lineWidth = 6; rr(-w / 2 - 6, -101, w + 12, 202, 22); ctx.stroke(); }
    ctx.restore();
  }
  // coins travelling along a line (money flow)
  function coins(x0, y0, x1, y1, t, n, spd, a = 1, color = C.yellow, label = "R$", arc = 60) {
    if (a <= 0) return;
    for (let i = 0; i < n; i++) {
      const ph = (t * spd + i / n) % 1, al = clamp(Math.sin(ph * Math.PI) * 4);
      coin(lerp(x0, x1, ph), lerp(y0, y1, ph) - Math.sin(ph * Math.PI) * arc, 26, label, color, C.ink, a * al);
    }
  }
  // a site card that can go dark (k 0..1)
  function siteCard(cx, cy, w, h, label, dark, t, seed, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 600 + seed, 1.2)); ctx.rotate((rnd(seed) - 0.5) * 0.08);
    rr(-w / 2, -h / 2, w, h, 14); pfill(C.card, 0.9);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, 34, [14, 14, 0, 0]); pfill(C.creamDk, 0, 0.05);
    [0, 1, 2].forEach((j) => { ctx.beginPath(); ctx.arc(-w / 2 + 20 + j * 20, -h / 2 + 17, 6, 0, 7); ctx.fillStyle = [C.red, C.amber, C.green][j]; ctx.fill(); });
    txt(label, 0, -h / 2 + 76, F.ui(700, 26), C.ink, "center");
    for (let j = 0; j < 3; j++) { rr(-w / 2 + 20 + j * (w - 40) / 3, -h / 2 + 96, (w - 60) / 3, 40, 8); pfill([C.green, C.blue, C.amber][j], 0.3, 0.05); }
    if (dark > 0) { ctx.globalAlpha *= clamp(dark); rr(-w / 2, -h / 2, w, h, 14); ctx.fillStyle = "#1E1A18"; ctx.fill();
      txt("OFFLINE", 0, 12, F.title(34), C.red, "center"); }
    ctx.restore();
  }
  // a speech bubble glyph
  function bubble(cx, cy, s, color = C.red) { ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); rr(-20, -16, 40, 28, 8); pfill(color, 0.3, 0.04); poly([[-8, 10], [-14, 22], [2, 11]]); pfill(color, 0, 0.04); ctx.restore(); }
  // a pause / play glyph on a paper circle
  function pausePlay(cx, cy, r, playK, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); pfill(playK > 0.5 ? C.red : C.ink2, 0.6);
    if (playK > 0.5) { poly([[cx - r * 0.3, cy - r * 0.42], [cx + r * 0.45, cy], [cx - r * 0.3, cy + r * 0.42]]); pfill("#FFFFFF", 0, 0.04); }
    else { rr(cx - r * 0.35, cy - r * 0.4, r * 0.24, r * 0.8, 4); pfill("#FFFFFF", 0, 0.04); rr(cx + r * 0.11, cy - r * 0.4, r * 0.24, r * 0.8, 4); pfill("#FFFFFF", 0, 0.04); }
    ctx.restore();
  }
  // a 10-day countdown flip card
  function countdown(cx, cy, n, t, a = 1, w = 230) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 88, 1.5));
    rr(-w / 2, -w * 0.62, w, w * 1.1, 18); pfill(C.red, 1);
    ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.fillRect(-w / 2, -w * 0.07, w, 5);
    title(String(n), 0, w * 0.2, Math.round(w * 0.62), "#FFFFFF", "center", 1, w * 0.9);
    txt(n === 1 ? "DAY LEFT" : "DAYS LEFT", 0, w * 0.4, F.ui(700, Math.round(w * 0.12)), "#FFFFFF", "center");
    ctx.restore();
  }
  const SRC_HOW = "how it works: Blask · iGaming Business · European Gaming";

  // ---------- scenes (one per voice line) ----------
  const scenes = [
    // 0: hook — a casino pays coins out to ADS to buy players; the stream window is already full of viewers
    (t, S) => {
      casinoBox(780, 560, 330, 280, "A CASINO", "buying players", t, 1, C.ink2, 0);
      ctx.save(); ctx.globalAlpha = 1; txt("$$$", 780, 590, F.title(80), C.green, "center"); ctx.restore();
      coins(690, 700, 720, 900, t, 4, 0.9, 1, C.yellow, "$", -10);
      layer(780, 950, 280, 100, "ADS", "paid acquisition", C.card2, C.ink, t, 1, 1);
      stamp("A FORTUNE", 870, 790, C.red, seg(t, Q.fortune - 0.1, Q.fortune + 0.2), -0.1, 44);
      streamWin(300, 720, 400, 460, t, 1);
      for (let i = 0; i < 6; i++) chip("viewer", 210 + (i % 3) * 95, 1000 + Math.floor(i / 3) * 0 + (i > 2 ? 0 : 0), pop(t, Q.stream - 0.3 + i * 0.08, 0.3) * (i < 3 ? 1 : 0), i % 2 ? C.yellow : C.card, C.ink, (rnd(i) - 0.5) * 0.12, 22);
      stamp("ALREADY HERE", 300, 440, C.green, seg(t, Q.them0 - 0.15, Q.them0 + 0.15), -0.08, 40);
      exampleTag(440, 960, 1);
      SRC("Blask · iGaming Business (acquisition cost)", 540, 1060, seg(t, 0.3, 0.8));
    },
    // 1: promise — the referral link from the stream to someone else's casino; four greyed problems; the white-label fix
    (t, S) => {
      probs(t, 440, -1, 1, [0, 1, 2, 3].map((i) => pop(t, Q.four - 0.1 + i * 0.22, 0.3)), true);
      const r = pop(t, Q.ref - 0.3, 0.35);
      streamWin(250, 680, 280, 300, t, r, "YOU", "12,480");
      arrow(400, 680, 610, 680, t, r, C.ink2, true, 1.3);
      chip("referral link", 505, 640, r, C.card, C.ink, -0.03, 24);
      casinoBox(760, 680, 260, 220, "THEIR CASINO", "not yours", t, r, C.ink2, 1);
      const w = pop(t, Q.white1 - 0.3, 0.35);
      ctx.save(); ctx.globalAlpha = clamp(w); ctx.translate(...boil(t, 12, 2)); ctx.setLineDash([18, 12]); ctx.lineWidth = 6; ctx.strokeStyle = C.green; rr(200, 860, 680, 160, 24); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      txt("THE FIX: A WHITE LABEL", 540, 955, F.title(54), C.green, "center", w);
      check(850, 880, 0.7, C.green, seg(t, Q.fixes - 0.1, Q.fixes + 0.2));
    },
    // 2: problem 1 — viewers go through your link; the casino locks the account, the data and the long-term value in its vault
    (t, S) => {
      probs(t, 430, 0, 1);
      streamWin(230, 700, 260, 290, t, 1, "YOU", "12,480");
      flow(380, 640, 570, 640, t, 3, 0.35, pop(t, Q.link2 - 0.4, 0.3), false, 0);
      const v = pop(t, S.t0 + 0.2, 0.35);
      casinoBox(770, 720, 360, 420, "THEIR CASINO", null, t, v, C.ink2, 2);
      [["the account", Q.account], ["the data", Q.data], ["long-term value", Q.value]].forEach(([s, at], i) => {
        const k = pop(t, at - 0.3, 0.3); strip(s, 770, 610 + i * 80, 28, C.ink, i === 2 ? C.yellow : C.card2, (i - 1) * 0.03, k * v, F.ui(700, 28));
      });
      lock(770, 870, 1.1, C.ink, seg(t, Q.value - 0.2, Q.value + 0.2));
      txt("you get a cut", 230, 900, F.ui(700, 28), C.ink2, "center", seg(t, Q.value, Q.value + 0.3));
      coin(230, 960, 24, "$", C.yellow, C.ink, seg(t, Q.value, Q.value + 0.3));
    },
    // 3: problem 2 — 2022: Twitch banned streams of slots, roulette and dice from unlicensed sites
    (t, S) => {
      probs(t, 430, 1, 1);
      streamWin(330, 720, 440, 420, t, 1, "YOUR CHANNEL", "12,480");
      ctx.save(); ctx.globalAlpha = 0.7 * seg(t, Q.banned, Q.banned + 0.3); rr(110, 510, 440, 420, 18); ctx.fillStyle = "#1E1A18"; ctx.fill(); ctx.restore();
      stamp("BANNED", 330, 720, C.red, seg(t, Q.banned - 0.1, Q.banned + 0.2), -0.12, 70);
      calPage(790, 620, "2022", "SEP", 0.05, pop(t, Q.y2022 - 0.4, 0.3), true, 200);
      ["slots", "roulette", "dice"].forEach((s, i) => chip(s, 700 + i * 0 + (i - 1) * 0, 800 + i * 56, pop(t, Q.banned - 0.2 + i * 0.15, 0.3), C.card, C.ink, (i - 1) * 0.04, 28));
      cross(790, 856, 70, seg(t, Q.unlic - 0.2, Q.unlic + 0.1) * 0.6);
      chip("from unlicensed sites", 790, 990, pop(t, Q.unlic - 0.3, 0.3), C.red, "#FFFFFF", -0.02, 26);
      SRC("NPR · Engadget (Twitch policy, 20 Sep 2022)", 420, 1060, 1);
    },
    // 4: problem 3 — your name, their service: chat blames you when withdrawals are slow
    (t, S) => {
      probs(t, 430, 2, 1);
      chatPanel(380, 760, 560, 440, [["viewer1", "withdrawal??", 1], ["viewer2", "still pending 3 days", 1], ["viewer3", "@you fix this", 1], ["viewer4", "is this legit?", 0]], t, Q.slow - 0.6, pop(t, S.t0 + 0.1, 0.35));
      exampleTag(560, 990, 1);
      const b = pop(t, Q.blames - 0.3, 0.35);
      strip("YOU", 830, 640, 54, "#FFFFFF", C.red, -0.04, b, F.title(54));
      arrow(690, 700, 790, 660, t, b, C.red, false);
      strip("the operator", 830, 860, 30, C.ink3, C.card2, 0.04, pop(t, Q.oper - 0.3, 0.3), F.ui(600, 30));
      ctx.save(); ctx.globalAlpha = clamp(seg(t, Q.oper, Q.oper + 0.3)); ctx.strokeStyle = C.ink3; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(740, 862); ctx.lineTo(920, 856); ctx.stroke(); ctx.restore();
      txt("blamed", 830, 720, F.ui(700, 28), C.red, "center", b);
    },
    // 5: problem 4 — building from scratch: licence, payments, identity checks, game deals pile up; an hourglass runs
    (t, S) => {
      probs(t, 430, 3, 1);
      [["LICENCE", Q.lic], ["PAYMENTS", Q.paym], ["IDENTITY CHECKS", Q.ident], ["GAME DEALS", Q.game]].forEach(([s, at], i) => {
        const k = pop(t, Math.min(at - 0.25, S.t0 + 0.2 + i * 0.3), 0.3), on = t >= at - 0.1;
        layer(330 + (i % 2) * 20, 960 - i * 105, 440, 90, s, null, on ? "#FFF7D6" : C.card2, on ? C.ink : C.ink3, t, k, i);
      });
      exampleTag(330, 1040, 0);
      const h = pop(t, S.t0 + 0.5, 0.35);
      ctx.save(); ctx.globalAlpha = clamp(h); ctx.translate(800, 700); ctx.rotate(Math.sin(t * 2) * 0.08);
      poly([[-70, -120], [70, -120], [0, 0]]); pfill(C.amber, 0.6); poly([[-70, 120], [70, 120], [0, 0]]); pfill(C.amber, 0.6);
      const sand = (t * 0.3) % 1; ctx.fillStyle = C.ink2; ctx.fillRect(-4, 0, 8, 110 * sand); ctx.restore();
      stamp("MONTHS", 800, 900, C.red, seg(t, Q.months - 0.1, Q.months + 0.2), -0.08, 60);
      SRC(SRC_HOW, 540, 1060, 1);
    },
    // 6: the turn — the pile collapses into one ready-built PLATFORM; a thin YOUR BRAND layer lands on top
    (t, S) => {
      const k = inOut(seg(t, S.t0 + 0.2, Q.wl));
      ["LICENCE", "PAYMENTS", "IDENTITY CHECKS", "GAME DEALS"].forEach((s, i) => {
        layer(540, lerp(960 - i * 105, 880, k), lerp(440, 760, k), lerp(90, 200, k), k > 0.95 ? "" : s, null, C.card, C.ink, t, 1 - k * 0.9, i);
      });
      const p = pop(t, Q.wl - 0.1, 0.35);
      layer(540, 880, 760, 200, "PLATFORM", "already built · provider", C.ink, "#FFFFFF", t, p, 7);
      const b = pop(t, Q.brand6 - 0.3, 0.4);
      ctx.save(); ctx.translate(0, (1 - clamp(b)) * -120); layer(540, 700, 760, 110, "YOUR BRAND", null, C.yellow, C.ink, t, b, 8); ctx.restore();
      stamp("WHITE LABEL", 540, 540, C.red, seg(t, Q.wl - 0.1, Q.wl + 0.2), -0.06, 66);
      check(880, 880, 0.8, C.green, seg(t, Q.built - 0.1, Q.built + 0.2));
    },
    // 7: the provider runs the machine — request flow through aggregator, cashier, payments, KYC, risk, support
    (t, S) => {
      layer(540, 420, 760, 90, "YOUR BRAND", null, C.yellow, C.ink, t, 1, 8);
      const boxes = [["AGGREGATOR", "games", Q.agg], ["CASHIER", "deposits", Q.cashier], ["PAYMENTS", "PSPs", Q.paym7], ["KYC", "identity", Q.kyc], ["RISK", "fraud", Q.riskk], ["SUPPORT", "24/7", Q.support]];
      const pos = [[230, 600], [540, 600], [850, 600], [850, 820], [540, 820], [230, 820]];
      panel(540, 715, 920, 470, "PROVIDER RUNS", 0, pop(t, Q.machine - 0.3, 0.35));
      boxes.forEach(([h, s, at], i) => {
        const k = pop(t, at - 0.25, 0.3);
        svc(pos[i][0], pos[i][1] + 10, 240, 120, h, s, t >= at ? "on" : "off", t, k, 10 + i);
        if (i < 5) arrow(pos[i][0] + (i === 2 ? 0 : i < 2 ? 125 : -125), pos[i][1] + (i === 2 ? 75 : 10), pos[i + 1][0] + (i === 2 ? 0 : i < 2 ? -125 : 125), pos[i + 1][1] + (i === 2 ? -55 : 10), t, seg(t, boxes[i + 1][2] - 0.3, boxes[i + 1][2]), C.ink2, true, 1.4);
      });
      SRC(SRC_HOW, 540, 1060, 1);
    },
    // 8: you run the brand — the top layer opens into site, community, promotions; your stream feeds straight in
    (t, S) => {
      const items = [["SITE", "your colours", Q.site], ["COMMUNITY", "your viewers", Q.comm], ["PROMOS", "your offers", Q.promo]];
      layer(540, 920, 820, 120, "PLATFORM", "provider", C.ink, "#FFFFFF", t, 1, 7);
      panel(540, 680, 820, 300, "YOU RUN", 0.01, pop(t, Q.brand8 - 0.3, 0.35), C.red);
      items.forEach(([h, s, at], i) => {
        const k = pop(t, at - 0.3, 0.3);
        layer(290 + i * 250, 720, 220, 150, h, s, i === 0 ? C.yellow : C.card2, C.ink, t, k, 20 + i);
      });
      streamWin(200, 480, 200, 150, t, 0, "YOU");
    },
    // 9: payoff — players sign up on your site; you keep the relationship; a revenue share, not a one-off fee
    (t, S) => {
      phone(260, 700, 300, 540, -0.04, pop(t, Q.signup - 0.3, 0.35), (w, h) => {
        ctx.fillStyle = C.yellow; ctx.fillRect(-w / 2, -h / 2, w, h * 0.22);
        txt("YOUR BRAND", 0, -h / 2 + 80, F.title(34), C.ink, "center");
        txt("Create account", 0, -h / 2 + 170, F.ui(700, 24), C.ink, "center");
        [0, 1].forEach((j) => { rr(-w / 2 + 20, -h / 2 + 200 + j * 70, w - 40, 50, 10); pfill(C.card, 0.3); });
        rr(-w / 2 + 20, -h / 2 + 350, w - 40, 60, 14); pfill(C.red, 0.4); txt("SIGN UP", 0, -h / 2 + 390, F.ui(700, 26), "#FFFFFF", "center");
      });
      exampleTag(260, 1000, 1);
      const r = pop(t, Q.rel - 0.3, 0.35);
      strip("the relationship: yours", 720, 520, 30, C.ink, C.card, -0.02, r, F.ui(700, 30));
      const v = pop(t, Q.rev - 0.4, 0.35), g = seg(t, Q.rev - 0.2, Q.rev + 1.0);
      panel(720, 730, 420, 250, "REVENUE SHARE", 0.01, v);
      ctx.save(); ctx.globalAlpha = clamp(v); rr(540, 700, 360 * g, 60, 10); pfill(C.green, 0.4); rr(540 + 360 * 0.65 * g, 700, 360 * 0.35 * g, 60, 10); pfill(C.ink3, 0, 0.05); ctx.restore();
      txt("you", 600, 790, F.ui(700, 24), C.green, "center", v * g); txt("provider", 840, 790, F.ui(700, 24), C.ink2, "center", v * g);
      exampleTag(720, 830, v);
      const o = pop(t, Q.oneoff - 0.3, 0.3);
      strip("one-off fee", 720, 940, 40, C.ink2, C.card2, 0.03, o, F.ui(700, 40)); cross(860, 940, 34, seg(t, Q.oneoff, Q.oneoff + 0.2) * 0.7);
    },
    // 10: not a way around the rules — three seals: licence per market, ad rules, adults only
    (t, S) => {
      stamp("RULES", 540, 470, C.red, seg(t, Q.rules - 0.1, Q.rules + 0.2), -0.06, 56);
      [[240, 680, "LICENCE", "PER MARKET", Q.markets, 54], [540, 760, "ADS", "OWN RULES", Q.ads, 64], [840, 680, "18+", "ADULTS ONLY", Q.adults, 76]].forEach(([x, y, b, sm, at, px], i) => {
        const on = seg(t, at - 0.2, at + 0.1), a0 = pop(t, S.t0 + 0.2 + i * 0.25, 0.35);
        ctx.save(); ctx.globalAlpha = 0.45 + 0.55 * on; seal(x, y, 140 * (0.85 + 0.15 * backOut(on)), b, sm, t, a0, px); ctx.restore();
      });
      strip("check before you launch", 540, 960, 32, "#FFFFFF", C.red, -0.02, pop(t, Q.adults + 0.1, 0.3), F.ui(700, 32));
      SRC("Mondaq · iGaming Business (Curaçao LOK) · Blask", 540, 1060, 1);
    },
    // 11: verdict — casino buys players (coins out to ADS) vs your stream already full; the link is crossed out for OWN THE BUSINESS
    (t, S) => {
      casinoBox(260, 600, 300, 220, "CASINO", "buys players", t, 1, C.ink2, 3); txt("$$$", 260, 630, F.title(70), C.green, "center");
      coins(260, 690, 260, 860, t, 3, 0.9, 1, C.yellow, "$", -10);
      streamWin(780, 620, 340, 300, t, pop(t, Q.already - 0.3, 0.35), "YOU", "12,480");
      const b = pop(t, Q.business - 0.3, 0.4);
      layer(540, 930, 700, 120, "OWN THE BUSINESS", null, C.yellow, C.ink, t, b, 30);
      strip("just the link", 760, 820, 36, C.ink2, C.card2, 0.03, b, F.ui(700, 36)); cross(900, 820, 34, seg(t, Q.linkv - 0.1, Q.linkv + 0.2) * 0.7);
    },
    // 12: CTA — save this before your next casino deal (a deal checklist), and the comment ask as a chip
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      panel(540, 620, 820, 340, "BEFORE YOUR NEXT CASINO DEAL", -0.01, a);
      ["who holds the licence?", "who owns the player data?", "what's your revenue share?"].forEach((s, i) => {
        const y = 560 + i * 74, k = seg(t, S.t0 + 0.6 + i * 0.4, S.t0 + 1.0 + i * 0.4);
        check(205, y - 10, 0.5, C.green, k); txt(s, 250, y, F.ui(700, 32), C.ink, "left", a);
      });
      const sk = pop(t, Q.save - 0.2, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(sk); ctx.translate(300, 850); ctx.rotate(-0.03); rr(-170, -48, 340, 96, 48); pfill(C.yellow, 1);
      bookmark(-110, 0, 1.2); txt("SAVE THIS", 25, 13, F.ui(700, 36), C.ink, "center"); ctx.restore();
      const wk = pop(t, Q.aff - 0.2, 0.4), s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.globalAlpha = clamp(wk); ctx.translate(520, 960); ctx.rotate(0.015); ctx.scale(s, s); rr(-400, -46, 800, 92, 46); pfill(C.card, 1);
      bubble(-350, 0, 1.2); txt("AFFILIATE OR OWN BRAND?", 30, 12, F.ui(700, 34), C.red, "center"); ctx.restore();
      txt("18+ · educational, not gambling advice", 760, 860, F.ui(500, 22), C.ink3, "center", a);
    },
    // 13: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 620, 200, "YOUR BRAND", "NOT JUST A LINK", t, p, 64);
      spark(250, 460, 40, t, C.yellow, p); spark(830, 800, 30, t, C.yellow, p);
      for (let i = 0; i < 4; i++) chip("viewer", 330 + i * 140, 880, p * clamp(Math.sin((t * 2 + i) % Math.PI)), i % 2 ? C.yellow : C.card, C.ink, (rnd(i) - 0.5) * 0.1, 22);
      strip("Follow for one of these every day", 540, 1010, 40, C.ink, C.card, -0.015, seg(t, S.t0 + 0.4, S.t0 + 0.8), F.ui(700, 40));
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
