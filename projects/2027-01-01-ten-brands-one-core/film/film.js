// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with the creator's Lottie host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1080): one machine diagram that builds up across the reel · paper-strip captions (y ~1215)
// · the host (the creator's Lottie character, bottom centre, from y ~1380 down). Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: a multi-brand, multi-jurisdiction platform (topic-sheet row 13, 2027-01-01). Shared core vs brand config vs market rules. Illustrative values are labelled "example"; the GB and DE stake caps carry SOURCE strips.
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
  const KICKER = "MULTI-BRAND PLATFORMS";
  const HEAD = [
    ["ONE PLATFORM.", "TEN CASINO BRANDS."], ["3 LAYERS + THE ONE", "FLAG THAT BREAKS."], ["LAYER 1:", "THE SHARED CORE."],
    ["LAYER 2:", "THE BRAND = CONFIG."], ["LAYER 3:", "THE MARKET'S RULES."], ["RULES CHANGE.", "KEEP THEM IN A TABLE."],
    ["THE WALLET:", "1 ENGINE, 1 LEDGER PER LICENCE."], ["WHERE IT BREAKS:", "A BAN STUCK IN ONE BRAND."], ["THE FIX:", "PROTECTION IN THE CORE."],
    ["SAME FOR LIMITS:", "SET ONCE, EVERY BRAND."], ["SHARE THE MACHINE.", "RULES PER MARKET."],
    ["RUNNING 2+ BRANDS?", "SAVE THIS."], ["TEN BRANDS.", "ONE MACHINE."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "cream", "rose", "cream", "cream", "rose", "cream", "terra"];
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
  const SCN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };


  // ---------- cue times (shared by picture and sound) ----------
  // nth word (0-based) in line i matching a prefix
  const wn = (i, word, nth = 0) => { const ws = lines[i].words.filter((x) => x.w.toLowerCase().startsWith(word.toLowerCase())); return ws[nth] ? ws[nth].t0 : lines[i].t0 + lines[i].d * 0.5; };
  const Q = {};
  Q.ten0 = wt(0, "ten", 0.2); Q.wrong = wt(0, "wrong", 0.6); Q.rules0 = wt(0, "rules", 0.95);
  Q.three = wt(1, "Three", 0.1); Q.share1 = wt(1, "share", 0.4); Q.split1 = wt(1, "split", 0.55); Q.flag1 = wt(1, "flag", 0.8); Q.breaks1 = wt(1, "breaks", 0.95);
  Q.core = wt(2, "core", 0.1); Q.accounts = wt(2, "accounts", 0.2); Q.wallet2 = wt(2, "wallet", 0.3); Q.payments = wt(2, "payments", 0.45); Q.hub = wt(2, "hub", 0.6); Q.once = wt(2, "once", 0.75); Q.plugs = wt(2, "plugs", 0.9);
  Q.brand3 = wt(3, "brand", 0.1); Q.logo = wt(3, "Logo", 0.15); Q.colours = wt(3, "colours", 0.2); Q.domain = wt(3, "domain", 0.25); Q.offer = wt(3, "offer", 0.35); Q.config = wt(3, "config", 0.5); Q.theme = wt(3, "theme", 0.85); Q.core3 = wt(3, "core", 0.95);
  Q.market = wt(4, "market", 0.1); Q.licence = wt(4, "licence", 0.2); Q.britain = wt(4, "Britain", 0.45); Q.five = wt(4, "five", 0.7); Q.two = wt(4, "two", 0.85); Q.under = wt(4, "under", 0.9);
  Q.germany = wt(5, "Germany", 0.05); Q.euro = wt(5, "euro", 0.2); Q.changed = wt(5, "changed", 0.35); Q.table = wt(5, "table", 0.65); Q.never = wt(5, "never", 0.85); Q.code5 = wt(5, "code", 0.95);
  Q.wallet6 = wt(6, "wallet", 0.05); Q.engine = wt(6, "engine", 0.2); Q.ledger = wt(6, "ledger", 0.4); Q.each6 = wt(6, "each", 0.6); Q.reports = wt(6, "reports", 0.85);
  Q.breaks7 = wt(7, "breaks", 0.1); Q.excl = wt(7, "self", 0.3); Q.flag7 = wt(7, "flag", 0.5); Q.sister = wt(7, "sister", 0.75); Q.play7 = wt(7, "play", 0.95);
  Q.fix = wt(8, "fix", 0.05); Q.core8 = wt(8, "core", 0.25); Q.person = wt(8, "person", 0.4); Q.every8 = wt(8, "Every", 0.6); Q.register = wt(8, "register", 0.95);
  Q.limits9 = wt(9, "limits", 0.1); Q.deposit = wt(9, "deposit", 0.3); Q.follows = wt(9, "follows", 0.7); Q.other = wt(9, "other", 0.95);
  Q.so = lines[10].t0; Q.machine10 = wt(10, "machine", 0.3); Q.rules10 = wt(10, "Rules", 0.5); Q.protect10 = wt(10, "Protection", 0.7); Q.player10 = wt(10, "player", 0.95);
  Q.save = wt(11, "Save", 0.2); Q.which = wt(11, "Which", 0.6); Q.below = wt(11, "below", 0.95);
  Q.last = lines[12].t0; Q.machine12 = wt(12, "machine", 0.9);

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 7 && k !== 10 && k !== 12) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 1.0 }); ev(0.25, "pop"); ev(Q.ten0, "grains", { dur: 0.8 }); ev(Q.wrong, "snap"); ev(Q.rules0, "stamp");
  for (let i = 0; i < 3; i++) ev(Q.three + 0.1 + i * 0.25, "tick"); ev(Q.share1, "chime"); ev(Q.split1, "snap"); ev(Q.flag1, "alert");
  ev(Q.core, "pop"); ev(Q.accounts, "tick"); ev(Q.wallet2, "tick"); ev(Q.payments, "tick"); ev(Q.hub, "tick"); ev(Q.once, "lock"); ev(Q.plugs, "grains", { dur: 0.8 });
  ev(Q.brand3, "pop"); ev(Q.logo, "tick"); ev(Q.colours, "drawer"); ev(Q.offer, "tick"); ev(Q.config, "stamp"); ev(Q.theme, "chime");
  ev(Q.market, "pop"); ev(Q.licence, "drawer"); ev(Q.five, "hit"); ev(Q.two, "snap");
  ev(Q.euro, "hit"); ev(Q.changed, "alert"); ev(Q.table, "drawer"); ev(Q.code5, "stamp");
  ev(Q.engine, "lock"); ev(Q.ledger, "grains", { dur: 0.8 }); ev(Q.reports, "chime");
  ev(lines[7].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.breaks7, "hit"); ev(Q.excl, "stamp"); ev(Q.sister, "whoosh"); ev(Q.play7, "alarm");
  ev(Q.fix, "pop"); ev(Q.core8, "lock"); ev(Q.every8, "grains", { dur: 0.8 }); ev(Q.register, "chime");
  ev(Q.deposit, "pop"); ev(Q.follows, "whoosh"); ev(Q.other, "chime");
  ev(lines[10].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.rules10, "snap"); ev(Q.player10, "chime");
  ev(Q.save, "snap"); ev(Q.which, "pop");
  ev(Q.last, "whoosh"); ev(Q.machine12, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [Q.rules0, Q.five, Q.play7];   // red "surprise" ticks around the host's head
  const QUESTION = [[lines[11].t0 - 0.1, Q.save - 0.2], [Q.which - 0.1, lines[11].t1 + 0.2]];   // "Running more than one brand?" / "Which layer hurts most…?"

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



  // ---------- machine-diagram props for this story ----------
  const REQS = ["login", "deposit", "launch", "spin", "payout", "login", "deposit", "spin"];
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
  // the five player-journey signals as boxes; lit = current one (earlier ones done, later ones greyed); bad = index shown red
  const SLOT_X = [176, 358, 540, 722, 904], SLOTS = [["LOGIN", "success"], ["DEPOSIT", "conversion"], ["LAUNCH", "errors"], ["SETTLE", "delays"], ["PROVIDERS", "up?"]];
  function slots(t, y, lit, a = 1, show = [1, 1, 1, 1, 1], q = false, bad = -1) {
    if (a <= 0) return;
    SLOTS.forEach(([h, s], i) => {
      const k = clamp(show[i]) * a; if (k <= 0) return;
      const on = i === lit || lit === 9, done = i < lit, isBad = i === bad;
      ctx.save(); ctx.globalAlpha *= k * (on || done || isBad ? 1 : 0.55);
      ctx.save(); ctx.translate(...boil(t, 300 + i, on ? 2 : 1));
      rr(SLOT_X[i] - 84, y - 50, 168, 100, 14); pfill(isBad ? "#FBE0D8" : on ? "#FFF7D6" : C.card, on ? 1 : 0.6);
      if (on || isBad) { ctx.lineWidth = 5; ctx.strokeStyle = isBad ? C.red : lit === 9 ? C.green : C.red; rr(SLOT_X[i] - 84, y - 50, 168, 100, 14); ctx.stroke(); }
      title(q ? "?" : h, SLOT_X[i] + 8, y + 4, q ? 44 : 30, isBad ? C.red : on ? C.yellow : "#FFFFFF", "center", 1, 140);
      txt(s, SLOT_X[i] + 8, y + 36, F.ui(600, 22), C.ink2, "center");
      ctx.restore();
      ctx.restore();
      stepBadge(i + 1, SLOT_X[i] - 80, y - 46, on || done, k);
      if (i < 4) { ctx.save(); ctx.globalAlpha *= k * 0.8; poly([[SLOT_X[i] + 88, y - 10], [SLOT_X[i] + 98, y], [SLOT_X[i] + 88, y + 10]]); pfill(C.ink2, 0.2, 0.02); ctx.restore(); }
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
  // a success-rate line: flat high, then a drop at dropAt (0..1) by depth; drawn up to prog
  function rateLine(x0, y0, w, h, t, prog, dropAt = 0.6, depth = 0.4, color = C.green, a = 1, base = 0.9) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.fillStyle = C.creamDk; ctx.fillRect(x0, y0 + h, w, 4);
    ctx.lineWidth = 7; ctx.lineJoin = "round"; ctx.lineCap = "round";
    const N = 40, f = Math.floor(t * 12); let px = null, py = null;
    for (let i = 0; i <= N * clamp(prog); i++) {
      const u = i / N, d = u > dropAt ? depth * (1 - Math.exp(-(u - dropAt) * 22)) : 0;
      const v = base - d + (rnd(i * 2.3 + (u > dropAt ? f : 0)) - 0.5) * 0.03;
      const x = x0 + u * w, y = y0 + h - v * h;
      if (px !== null) { ctx.strokeStyle = u > dropAt + 0.02 ? C.red : color; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke(); }
      px = x; py = y;
    }
    ctx.restore();
  }
  // a horizontal bar with a label and value
  function hbar(x, y, w, frac, label, val, color, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x, y - 22, w, 44, 10); pfill(C.card2, 0, 0.04);
    if (frac > 0) { rr(x, y - 22, Math.max(20, w * frac), 44, 10); pfill(color, 0.3, 0.05); }
    ctx.restore();
    txt(label, x - 16, y + 10, F.ui(700, 28), C.ink, "right", a);
    txt(val, x + w * frac - 14, y + 10, F.ui(700, 26), "#FFFFFF", "right", a * clamp(frac * 4));
  }
  // a pager / phone alert bubble
  function bell(cx, cy, s, t, color = C.red, a = 1, shake = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(Math.sin(t * 40) * 0.18 * shake); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-30, 18); ctx.quadraticCurveTo(-28, -34, 0, -36); ctx.quadraticCurveTo(28, -34, 30, 18); ctx.lineTo(38, 26); ctx.lineTo(-38, 26); ctx.closePath(); pfill(color, 0.5, 0.05);
    ctx.beginPath(); ctx.arc(0, 32, 9, 0, 7); pfill(color, 0.3, 0.05);
    ctx.restore();
  }
  // a gauge dial (CPU/MEMORY), value 0..1, green
  function gauge(cx, cy, r, v, label, t, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.lineWidth = r * 0.28; ctx.lineCap = "round";
    ctx.strokeStyle = C.card2; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 2 * Math.PI); ctx.stroke();
    const vv = v + 0.02 * Math.sin(Math.floor(t * 12) * 1.3);
    ctx.strokeStyle = C.green; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, Math.PI + Math.PI * vv); ctx.stroke();
    ctx.restore();
    txt(Math.round(vv * 100) + "%", cx, cy - 6, F.title(40), C.ink, "center", a);
    txt(label, cx, cy + 36, F.ui(700, 24), C.ink2, "center", a);
  }
  const xmark = (cx, cy, s, k) => cross(cx, cy, s, k);
  // ---------- props for this story: brand sites, layers, rules table, ledgers ----------
  const BRAND_C = [C.blue, C.red, C.teal, C.amber, C.lilac, C.green, "#F09A8E", C.ink2, C.rose, C.yellow];
  const LETTERS = "ABCDEFGHIJ";
  // a brand's site as a small paper card: coloured top bar, letter logo, two text lines. state: "blocked" | "welcome" | null
  function site(cx, cy, w, h, i, t, a = 1, state = null, logoK = 1, colK = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 600 + i, 1.2)); ctx.rotate((rnd(i * 3.7) - 0.5) * 0.05);
    rr(-w / 2, -h / 2, w, h, 12); pfill(C.card, 0.8);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h * 0.24, [12, 12, 0, 0]); pfill(colK > 0.5 ? BRAND_C[i % 10] : C.creamDk, 0, 0.06);
    if (logoK > 0) { ctx.save(); ctx.globalAlpha *= clamp(logoK); ctx.beginPath(); ctx.arc(-w * 0.22, h * 0.08, h * 0.2, 0, 7); pfill(colK > 0.5 ? BRAND_C[i % 10] : C.ink3, 0.3, 0.05);
      txt(LETTERS[i % 10], -w * 0.22, h * 0.08 + h * 0.08, F.title(Math.round(h * 0.26)), "#FFFFFF", "center"); ctx.restore(); }
    ctx.fillStyle = C.creamDk; ctx.fillRect(w * 0.0, h * 0.0, w * 0.36, h * 0.07); ctx.fillRect(w * 0.0, h * 0.16, w * 0.26, h * 0.07);
    if (state === "blocked") { ctx.fillStyle = "rgba(217,71,43,0.16)"; rr(-w / 2, -h / 2, w, h, 12); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(-w / 2, -h / 2, w, h, 12); ctx.stroke(); }
    if (state === "welcome") { ctx.lineWidth = 5; ctx.strokeStyle = C.green; rr(-w / 2, -h / 2, w, h, 12); ctx.stroke(); }
    ctx.restore();
  }
  // one layer of the platform as a long paper slab with a step badge
  function layer(cx, cy, w, h, label, sub, color, t, a = 1, num = 0, q = false, lit = false, seed = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(...boil(t, 700 + seed, lit ? 2 : 1));
    rr(cx - w / 2, cy - h / 2, w, h, 18); pfill(color, lit ? 1 : 0.7);
    if (lit) { ctx.lineWidth = 6; ctx.strokeStyle = C.ink; rr(cx - w / 2, cy - h / 2, w, h, 18); ctx.stroke(); }
    title(q ? "?" : label, cx, cy + (sub ? 4 : 18), 50, "#FFFFFF", "center", 1, w - 140);
    if (sub && !q) txt(sub, cx, cy + 42, F.ui(700, 24), "rgba(255,255,255,0.92)", "center");
    ctx.restore();
    if (num) stepBadge(num, cx - w / 2 + 6, cy - h / 2 + 6, lit, a);
  }
  // a paper flag on a pole
  function flag(x, y, s, t, color = C.red, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x, y); ctx.scale(s, s);
    rr(-4, -80, 8, 90, 4); pfill(C.ink, 0.3, 0.04);
    const wv = Math.sin(Math.floor(t * 12) * 0.9) * 5;
    poly([[4, -80], [64, -70 + wv], [4, -46]]); pfill(color, 0.4, 0.05);
    ctx.restore();
  }
  // a player account card (no figure: grey placeholder circle + label)
  function account(cx, cy, w, t, a = 1, label = "PLAYER", sub = "", tint = C.card) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 801, 1.5));
    rr(-w / 2, -40, w, 80, 14); pfill(tint, 0.9);
    ctx.beginPath(); ctx.arc(-w / 2 + 40, 0, 22, 0, 7); ctx.fillStyle = C.ink3; ctx.fill();
    txt(label, -w / 2 + 76, sub ? -2 : 10, F.ui(700, 28), C.ink, "left");
    if (sub) txt(sub, -w / 2 + 76, 28, F.ui(600, 20), C.ink2, "left");
    ctx.restore();
  }
  // a ledger book: spine + ruled lines that fill as rows are written
  function ledger(cx, cy, w, h, head, t, a = 1, rows = 0, cur = "£") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 900 + cx, 1.2));
    rr(-w / 2, -h / 2, w, h, 10); pfill(C.card, 0.9);
    ctx.fillStyle = C.ink2; ctx.fillRect(-w / 2, -h / 2, 16, h);
    txt(head, 8, -h / 2 + 38, F.ui(700, 24), C.ink, "center");
    for (let i = 0; i < 4; i++) {
      const y = -h / 2 + 70 + i * 34, k = clamp(rows - i);
      ctx.fillStyle = C.creamDk; ctx.fillRect(-w / 2 + 30, y + 12, w - 50, 3);
      if (k > 0) { txt((i % 2 ? "-" : "+") + cur + [20, 5, 40, 10][i], -w / 2 + 34, y + 6, F.ui(700, 20), i % 2 ? C.red : C.green, "left", k); ctx.fillStyle = C.creamDk; ctx.fillRect(-w / 2 + 110, y - 2, (w - 150) * k, 8); }
    }
    ctx.restore();
  }
  // the rules table: rows = [[market, who, cap, k]]
  function rulesTable(cx, y0, w, rows, t, a = 1, head = "RULES TABLE · max stake per slot spin") {
    if (a <= 0) return;
    const h = 120 + rows.length * 92;
    ctx.save(); ctx.translate(...boil(t, 950, 1)); panel(cx, y0 + h / 2, w, h, head, -0.008, a, C.ink); ctx.restore();
    const x0 = cx - w / 2 + 40;
    txt("MARKET", x0, y0 + 96, F.ui(700, 22), C.ink3, "left", a); txt("WHO", x0 + 230, y0 + 96, F.ui(700, 22), C.ink3, "left", a); txt("MAX PER SPIN", cx + w / 2 - 40, y0 + 96, F.ui(700, 22), C.ink3, "right", a);
    rows.forEach(([m, who, cap, k, hl], i) => {
      const y = y0 + 150 + i * 92; if (k <= 0) return;
      ctx.save(); ctx.globalAlpha *= clamp(k) * a; rr(cx - w / 2 + 24, y - 38, w - 48, 76, 12); pfill(hl ? "#FFF7D6" : C.card2, 0.2, 0.04); ctx.restore();
      tile(m, x0 + 40, y, 62, -0.04, k * a);
      txt(who, x0 + 230, y + 10, F.ui(700, 30), C.ink, "left", k * a);
      ctx.save(); ctx.translate(cx + w / 2 - 110, y); const s = lerp(1.5, 1, backOut(clamp(k))); ctx.scale(s, s); title(cap, 0, 22, 64, C.yellow, "center", k * a, 200); ctx.restore();
    });
  }

  // ---------- scenes (one per voice line) ----------
  const BX = [150, 345, 540, 735, 930];
  const scenes = [
    // 0: hook — ten brand sites all wired into one platform; one wrong shared link turns red; "BREAKS THE RULES"
    (t, S) => {
      const wk = seg(t, Q.wrong - 0.2, Q.wrong + 0.2);
      for (let i = 0; i < 10; i++) {
        const r = Math.floor(i / 5), c = i % 5, x = BX[c], y = 470 + r * 150;
        const k = i < 4 ? 1 : pop(t, 0.05 + (i - 4) * 0.12, 0.3);
        arrow(x, y + 55, lerp(x, 540, 0.75), 800, t + i * 0.13, k * 0.7, wk > 0.5 && i === 7 ? C.red : C.ink2, true, 1.1);
        site(x, y, 170, 120, i, t, k, wk > 0.5 && i === 7 ? "blocked" : null);
      }
      layer(540, 870, 820, 150, "ONE PLATFORM", "shared by every brand", C.ink, t, 1, 0, false, false, 1);
      exampleTag(880, 385, 1);
      const rk = seg(t, Q.rules0 - 0.15, Q.rules0 + 0.15);
      if (wk > 0) { ctx.save(); ctx.globalAlpha = clamp(wk); ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.setLineDash([12, 10]); rr(BX[2] - 100, 545, 200, 150, 16); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
      stamp("BREAKS THE RULES", 540, 1035, C.red, rk, -0.05, 50);
    },
    // 1: promise — three layers (core, brand, market) greyed with "?", lighting in turn; SHARE / SPLIT; the flag that breaks
    (t, S) => {
      const kk = (i) => seg(t, Q.three + 0.1 + i * 0.25, Q.three + 0.4 + i * 0.25);
      const L3 = [["MARKET", "split per licence", C.rose, 470], ["BRAND", "per brand", C.amber, 620], ["SHARED CORE", "one for all", C.ink, 770]];
      L3.forEach(([l, s, col, y], i) => { const k = kk(2 - i); layer(500, y, 760, 120, l, s, k > 0.5 ? col : C.ink3, t, Math.max(0.45, k), 3 - i, k < 0.5, false, 10 + i); });
      chip("SHARE", 960 - 40, 770, pop(t, Q.share1 - 0.2, 0.3), C.green, "#FFFFFF", 0.06, 30);
      chip("SPLIT", 960 - 40, 470, pop(t, Q.split1 - 0.2, 0.3), C.red, "#FFFFFF", -0.06, 30);
      const fk = Math.max(0.3, pop(t, Q.flag1 - 0.3, 0.35));
      ctx.save(); ctx.globalAlpha = fk; ctx.translate(...boil(t, 13, 2)); ctx.setLineDash([16, 10]); ctx.lineWidth = 6; ctx.strokeStyle = C.red; rr(200, 880, 600, 160, 22); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      flag(300, 1010, 1.2, t, C.red, fk);
      txt("THE FLAG THAT", 560, 950, F.title(46), C.red, "center", fk); txt("BREAKS", 560, 1005, F.title(52), C.red, "center", fk);
    },
    // 2: layer 1 — the shared core: accounts, wallet, payments, game hub; brands plug in
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 21, 1)); panel(540, 810, 900, 380, "LAYER 1 · SHARED CORE", -0.01, a, C.ink); ctx.restore();
      stepBadge(1, 105, 635, true, a);
      const SV = [["ACCOUNTS", "player profile", Q.accounts], ["WALLET", "holds balances", Q.wallet2], ["PAYMENTS", "in + out", Q.payments], ["GAME HUB", "all the games", Q.hub]];
      SV.forEach(([l, s, q], i) => { const x = 225 + i * 210, k = Math.max(0.35 * a, pop(t, q - 0.25, 0.3)); svc(x, 760, 190, 120, l, s, k > 0.9 ? "on" : "off", t, k, 20 + i); });
      const ok = pop(t, Q.once - 0.2, 0.3);
      strip("BUILD ONCE", 540, 900, 40, C.ink, C.yellow, -0.02, ok, F.ui(700, 40));
      const pk = seg(t, Q.plugs - 0.4, Q.plugs + 0.1);
      [0, 1, 2, 3].forEach((i) => {
        const x = 200 + i * 227;
        site(x, 450, 160, 110, i, t, Math.max(0.5 * a, pk));
        arrow(x, 510, x + (540 - x) * 0.15, 615, t + i * 0.2, pk, C.green, true, 1.3);
      });
      chip("plug in", 860, 540, pk, C.green, "#FFFFFF", 0.04, 26);
    },
    // 3: layer 2 — the brand: logo, colours, domain, offer on three phones; brand.json = config, not code; same core underneath
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      const lk = seg(t, Q.logo - 0.15, Q.logo + 0.1), ck = seg(t, Q.colours - 0.15, Q.colours + 0.1), dk = seg(t, Q.domain - 0.15, Q.domain + 0.1), ok = seg(t, Q.offer - 0.15, Q.offer + 0.1);
      const OFFERS = ["50 free spins", "100% bonus", "cashback"];
      [0, 1, 2].forEach((i) => {
        const x = 220 + i * 320, col = BRAND_C[i];
        phone(x, 610, 230, 400, (i - 1) * 0.03, a, (w, h) => {
          ctx.fillStyle = ck > 0.5 ? col : C.creamDk; ctx.fillRect(-w / 2, -h / 2, w, 110);
          if (lk > 0) { ctx.save(); ctx.globalAlpha *= lk; ctx.beginPath(); ctx.arc(0, -h / 2 + 170, 44, 0, 7); pfill(ck > 0.5 ? col : C.ink3, 0.4, 0.05); txt(LETTERS[i], 0, -h / 2 + 188, F.title(54), "#FFFFFF", "center"); ctx.restore(); }
          txt("brand-" + "abc"[i] + ".example", 0, -h / 2 + 252, F.ui(700, 19), C.ink, "center", dk);
          if (ok > 0) { ctx.save(); ctx.globalAlpha *= ok; rr(-w / 2 + 14, -h / 2 + 280, w - 28, 54, 12); pfill(ck > 0.5 ? col : C.ink3, 0.3, 0.05); txt(OFFERS[i], 0, -h / 2 + 315, F.ui(700, 21), "#FFFFFF", "center"); ctx.restore(); }
        });
      });
      stepBadge(2, 105, 420, true, a);
      const fk = Math.max(0.4 * a, pop(t, Q.config - 0.3, 0.3));
      ctx.save(); ctx.translate(...boil(t, 31, 1)); panel(330, 935, 450, 190, "brand-b.json", -0.015, fk, C.ink2); ctx.restore();
      ["theme: red", "domain: brand-b.example", "offer: 100% bonus"].forEach((s, i) => txt(s, 130, 915 + i * 36, F.ui(600, 24), C.ink, "left", fk));
      exampleTag(500, 1020, fk);
      stamp("CONFIG, NOT CODE", 760, 900, C.red, seg(t, Q.config - 0.1, Q.config + 0.2), 0.06, 34);
      strip("same core underneath", 760, 1010, 30, "#FFFFFF", C.ink, 0.02, pop(t, Q.theme - 0.2, 0.3), F.ui(700, 30));
    },
    // 4: layer 3 — the market: each licence its own rules; GB rows in the rules table; a 23-year-old's spin is checked against £2
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      stepBadge(3, 105, 420, true, a);
      const lk = Math.max(0.45 * a, pop(t, Q.licence - 0.3, 0.3));
      rulesTable(540, 400, 860, [["GB", "aged 25+", "£5", seg(t, Q.five - 0.25, Q.five + 0.1), t < Q.two - 0.2 && t > Q.five - 0.2], ["GB", "aged 18–24", "£2", seg(t, Q.two - 0.25, Q.two + 0.1), t > Q.two - 0.2]], t, lk);
      const uk = pop(t, Q.under - 0.1, 0.35);
      account(270, 870, 380, t, Math.max(0.4 * a, uk), "PLAYER", "GB licence · age 23 (example)");
      arrow(470, 870, 610, 870, t, uk, C.ink, true, 1.4);
      ctx.save(); ctx.globalAlpha = clamp(uk); ctx.translate(...boil(t, 41, 1.5)); rr(630, 820, 300, 100, 16); pfill("#FFF7D6", 0.8); ctx.restore();
      txt("spin ≤ £2", 780, 885, F.title(54), C.red, "center", uk);
      SRC("UK Gambling Commission · GOV.UK", 540, 1035, Math.max(0.4 * a, seg(t, Q.five - 0.2, Q.five + 0.2)));
    },
    // 5: rules change — DE row (default €1, changed 1 Jul 2026); limits live in a rules table, not in game code
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      const gk = seg(t, Q.euro - 0.3, Q.euro + 0.05);
      rulesTable(540, 380, 860, [["GB", "aged 25+", "£5", 1], ["GB", "aged 18–24", "£2", 1], ["DE", "default", "€1", Math.max(0.35, gk), gk > 0.5]], t, a);
      chip("since 1 Jul 2026: higher tiers for some 21+", 540, 762, pop(t, Q.changed - 0.2, 0.3), C.red, "#FFFFFF", -0.02, 24);
      const tk = Math.max(0.4 * a, pop(t, Q.table - 0.3, 0.3)), nk = seg(t, Q.code5 - 0.2, Q.code5 + 0.1);
      ctx.save(); ctx.translate(...boil(t, 51, 1.2)); panel(300, 905, 380, 150, "RULES TABLE", -0.02, tk, C.green); ctx.restore();
      txt("per market", 300, 935, F.ui(700, 30), C.ink, "center", tk); check(450, 925, 0.5, C.green, seg(t, Q.table, Q.table + 0.3));
      ctx.save(); ctx.translate(...boil(t, 52, 1.2)); panel(720, 905, 340, 150, "GAME CODE", 0.02, tk, C.ink2); ctx.restore();
      txt("hard-coded cap", 720, 935, F.ui(700, 28), C.ink3, "center", tk); cross(720, 915, 60, nk);
      SRC("GlüStV 2021 §22a · iGaming Business", 540, 1045, Math.max(0.4 * a, gk));
    },
    // 6: the wallet — one engine, a separate ledger per licence; coins flow; each ledger sends its own report
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), ek = Math.max(0.5 * a, pop(t, Q.engine - 0.3, 0.3)), lk = seg(t, Q.ledger - 0.3, Q.each6 + 0.6);
      svc(540, 470, 460, 130, "ONE WALLET ENGINE", "shared code", "on", t, ek, 60);
      chip("SHARE", 840, 405, pop(t, Q.engine - 0.2, 0.3), C.green, "#FFFFFF", 0.06, 26);
      const LX = [230, 540, 850], HEADS = ["GB licence", "DE licence", "market C"], CUR = ["£", "€", "$"];
      LX.forEach((x, i) => {
        const k = Math.max(0.4 * a, clamp(lk * 3 - i));
        arrow(540 + (x - 540) * 0.25, 540, x, 635, t + i * 0.3, k, C.ink2, false);
        const ph = (t * 0.8 + i * 0.33) % 1; coin(lerp(540 + (x - 540) * 0.25, x, ph), lerp(540, 635, ph), 24, CUR[i], C.yellow, C.ink, k * clamp(Math.sin(ph * Math.PI) * 3));
        ledger(x, 755, 270, 230, HEADS[i], t, k, clamp(lk * 3 - i) * 4 + (t - S.t0) * 0.3, CUR[i]);
      });
      exampleTag(850, 885, lk);
      const rk = seg(t, Q.reports - 0.3, Q.reports + 0.2);
      LX.forEach((x, i) => { const y = lerp(900, 950, rk); doc(x, y, 150, 76, (i - 1) * 0.06, "report", rk * 0.98); });
      strip("one ledger per licence", 540, 1050, 30, "#FFFFFF", C.red, -0.015, seg(t, Q.each6 - 0.2, Q.each6 + 0.2), F.ui(700, 30));
    },
    // 7: the turn — excluded on brand A; the flag lives inside brand A; the player walks to sister brand B and gets in
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.4), ek = seg(t, Q.excl - 0.1, Q.excl + 0.2), fk = pop(t, Q.flag7 - 0.2, 0.3);
      const mk = inOut(seg(t, Q.sister - 0.5, Q.sister + 0.4)), pk = seg(t, Q.play7 - 0.2, Q.play7 + 0.1);
      site(270, 600, 360, 300, 0, t, a, ek > 0.5 ? "blocked" : null);
      site(810, 600, 360, 300, 1, t, a, pk > 0.5 ? "blocked" : mk > 0.95 ? "welcome" : null);
      txt("BRAND A", 270, 790, F.title(40), C.ink, "center", a); txt("BRAND B · sister site", 810, 790, F.title(36), C.ink, "center", a);
      stamp("EXCLUDED", 300, 520, C.red, ek, -0.12, 40);
      flag(160, 730, 1, t, C.red, fk); chip("flag stored in brand A only", 300, 860, fk, C.red, "#FFFFFF", -0.02, 24);
      account(lerp(270, 810, mk), 660 - Math.sin(mk * Math.PI) * 120, 260, t, a, "PLAYER", mk > 0.95 ? "logged in" : "account");
      if (mk > 0.95 && pk < 0.5) chip("WELCOME!", 860, 520, 1, C.green, "#FFFFFF", 0.05, 28);
      bell(905, 930, 0.9, t, C.red, pk, 1);
      stamp("STILL PLAYING", 520, 1010, C.red, pk, -0.05, 52);
    },
    // 8: the fix — exclusion moves into the shared core, tied to the person; every brand checks it, plus the national register
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), ck = Math.max(0.5 * a, pop(t, Q.core8 - 0.3, 0.35)), pk = pop(t, Q.person - 0.2, 0.3), ek = seg(t, Q.every8 - 0.3, Q.every8 + 0.5), rk = pop(t, Q.register - 0.4, 0.35);
      ctx.save(); ctx.translate(...boil(t, 81, 1)); panel(450, 860, 720, 250, "SHARED CORE · PROTECTION", -0.01, ck, C.green); ctx.restore();
      account(450, 880, 520, t, ck, "PLAYER (the person)", "self-excluded · every brand", pk > 0.5 ? "#FBE0D8" : C.card);
      flag(160, 930, 0.9, t, C.red, pk);
      [0, 1, 2].forEach((i) => {
        const x = 200 + i * 250, k = clamp(ek * 3 - i);
        site(x, 480, 200, 140, i, t, a, k > 0.5 ? "blocked" : null);
        arrow(x, 560, lerp(x, 450, 0.4), 725, t + i * 0.25, Math.max(0.3 * a, k), C.green, true, 1.3);
        chip("check", lerp(x, 450, 0.2) + 40, 640, k, C.card, C.ink, 0.03, 22);
        cross(x + 70, 440, 22, k);
      });
      svc(860, 600, 190, 130, "NATIONAL", "register", "on", t, Math.max(0.35 * a, rk), 85);
      arrow(860, 670, 790, 760, t, rk, C.ink, true, 1.2);
      check(930, 540, 0.45, C.green, seg(t, Q.register, Q.register + 0.3));
      chip("where the market runs one", 830, 1040, rk, C.card, C.ink2, 0.02, 22);
    },
    // 9: same for limits — a deposit limit set on brand A lives in the core and appears on B and C
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), dk = pop(t, Q.deposit - 0.2, 0.3), fk = seg(t, Q.follows - 0.3, Q.other + 0.2);
      ctx.save(); ctx.translate(...boil(t, 91, 1)); panel(540, 870, 860, 220, "SHARED CORE", -0.01, a, C.green); ctx.restore();
      account(330, 895, 400, t, a, "PLAYER", "deposit limit: £100 / week");
      exampleTag(760, 900, dk);
      [0, 1, 2].forEach((i) => {
        const x = 200 + i * 340, k = i === 0 ? dk : clamp(fk * 2 - (i - 1));
        site(x, 470, 230, 150, i, t, a);
        ctx.save(); ctx.globalAlpha = clamp(Math.max(0.3 * a, k)); ctx.translate(x, 600); ctx.rotate((i - 1) * 0.03); rr(-120, -30, 240, 60, 14); pfill(k > 0.5 ? "#FFF7D6" : C.card2, 0.6); ctx.restore();
        txt("limit £100/wk", x, 610, F.ui(700, 26), k > 0.5 ? C.ink : C.ink3, "center", Math.max(0.3 * a, k));
        if (i === 0) arrow(x, 640, x + 60, 755, t, dk, C.ink, true, 1.3);
        else { arrow(540, 755, x - 20, 645, t + i * 0.3, k, C.green, true, 1.3); check(x + 110, 560, 0.4, C.green, k); }
      });
      chip("set on brand A", 200, 680, dk, C.card, C.ink, -0.03, 22);
    },
    // 10: verdict — the whole machine: shared core, brand row, market row per licence; a shield follows the player across brands
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4), mk = pop(t, Q.machine10 - 0.3, 0.35), rk = pop(t, Q.rules10 - 0.3, 0.35), pk = pop(t, Q.protect10 - 0.3, 0.35);
      ["GB", "DE", "C"].forEach((m, i) => { const x = 250 + i * 290; ctx.save(); ctx.translate(...boil(t, 101 + i, 1.2)); rr(x - 130, 410, 260, 110, 16); pfill(rk > 0.5 ? C.roseDk : C.ink3, 0.8); ctx.restore();
        txt("rules · " + m, x, 478, F.title(38), "#FFFFFF", "center", Math.max(0.5 * a, rk)); });
      for (let i = 0; i < 5; i++) site(150 + i * 195, 625, 160, 110, i, t, a);
      layer(540, 830, 880, 150, "ONE MACHINE", "accounts · wallet · payments · games · protection", C.ink, t, Math.max(0.5 * a, mk), 0, false, mk > 0.5, 3);
      // packets moving up and down the stack
      for (let i = 0; i < 5; i++) { const ph = (t * 0.9 + i * 0.2) % 1, x = 150 + i * 195; ctx.save(); ctx.globalAlpha = a * clamp(Math.sin(ph * Math.PI) * 3); rr(x - 12, lerp(755, 690, ph) - 8, 24, 16, 4); pfill(C.yellow, 0.3, 0.04); ctx.restore(); }
      const sx = 150 + ((Math.floor(t * 1.2) % 5) * 195);
      if (pk > 0) { ctx.save(); ctx.globalAlpha = clamp(pk); ctx.translate(sx, 1000); poly([[0, -46], [38, -30], [32, 20], [0, 46], [-32, 20], [-38, -30]]); pfill(C.green, 0.7); check(0, 0, 0.42, "#FFFFFF", 1); ctx.restore();
        chip("protection follows the player", 540, 1060, pk, C.green, "#FFFFFF", -0.02, 26); }
    },
    // 11: CTA — platform-review checklist + save chip + comment chip
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4);
      panel(540, 660, 860, 540, "YOUR NEXT PLATFORM REVIEW", -0.015, a, C.ink);
      ["What's in the shared core?", "Is a new brand just config?", "Rules table per market?", "One ledger per licence?", "Do bans follow the person?"].forEach((s, i) => {
        const y = 490 + i * 82;
        stepBadge(i + 1, 180, y - 10, true, a);
        txt(s, 230, y, F.ui(700, 32), C.ink, "left", a);
        check(870, y - 10, 0.45, C.green, seg(t, S.t0 + 0.6 + i * 0.3, S.t0 + 0.9 + i * 0.3));
      });
      const sk = pop(t, Q.save - 0.2, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(sk); ctx.translate(300, 975); ctx.rotate(-0.03); rr(-170, -48, 340, 96, 48); pfill(C.yellow, 1);
      bookmark(-110, 0, 1.2); txt("SAVE THIS", 25, 13, F.ui(700, 36), C.ink, "center"); ctx.restore();
      const wk = pop(t, Q.which - 0.2, 0.4), s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.globalAlpha = clamp(wk); ctx.translate(660, 1060); ctx.rotate(0.015); ctx.scale(s, s); rr(-270, -44, 540, 88, 44); pfill(C.card, 1);
      txt("💬 WHICH LAYER HURTS?", 0, 13, F.ui(700, 34), C.red, "center"); ctx.restore();
      txt("18+ · educational, not gambling advice", 720, 975, F.ui(500, 22), C.ink3, "center", a);
    },
    // 12: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 600, 200, "10 BRANDS", "ONE MACHINE", t, p, 66);
      spark(250, 450, 40, t, C.yellow, p); spark(830, 780, 30, t, C.yellow, p);
      for (let i = 0; i < 5; i++) site(300 + i * 120, 900, 100, 72, i, t, p * (Math.floor(t * 3 + i) % 5 ? 1 : 0.5));
      strip("Follow for one of these every day", 540, 1020, 40, C.ink, C.card, -0.015, seg(t, S.t0 + 0.4, S.t0 + 0.8), F.ui(700, 40));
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
