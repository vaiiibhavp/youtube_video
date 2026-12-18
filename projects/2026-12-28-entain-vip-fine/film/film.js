// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with the creator's Lottie host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1080): one machine diagram that builds up across the reel · paper-strip captions (y ~1215)
// · the host (the creator's Lottie character, bottom centre, from y ~1380 down). Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: Entain's A$185M AUSTRAC penalty (creator request, 2026-12-28). Illustrative values on screen are labelled "example".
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
  const KICKER = "AML · AUSTRALIA";
  const HEAD = [
    ["THE FINE: OVER 3X", "THE REVENUE."], ["THE MONEY. THE AFFILIATE.", "THE MATH."], ["LADBROKES & NEDS OWNER", "TAKEN TO COURT."],
    ["STEP 1:", "THE MONEY IN."], ["20+ WAYS TO DEPOSIT.", "WHO PAID?"], ["STEP 2:", "17 HIGH-RISK CUSTOMERS."],
    ["WHAT THEY", "EARNED ENTAIN."], ["THE WORST CASE:", "A CHARGED CUSTOMER."], ["RISK REPORTED…", "THEN MADE AN AFFILIATE."],
    ["THE AFFILIATE", "GOT PAID."], ["THE COURT:", "MONTHS OR YEARS."],
    ["A$57M IN.", "A$185M FINE."], ["ASKED WHERE YOUR", "MONEY COMES FROM?"], ["A$57M IN.", "THEN THE FINE."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "cream", "rose", "cream", "cream", "cream", "rose", "cream", "terra"];  // ---------- math ----------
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
  // nth word (0-based) in line i matching a prefix
  const wn = (i, word, nth = 0) => { const ws = lines[i].words.filter((x) => x.w.toLowerCase().startsWith(word.toLowerCase())); return ws[nth] ? ws[nth].t0 : lines[i].t0 + lines[i].d * 0.5; };
  const Q = {};
  Q.fine0 = wt(0, "fine", 0.1); Q.triple = wt(0, "triple", 0.2); Q.n185 = wt(0, "A$185", 0.5); Q.n57 = wt(0, "A$57", 0.8);
  Q.money1 = wt(1, "money", 0.4); Q.aff1 = wt(1, "affiliate", 0.6); Q.math = wt(1, "math", 0.9);
  Q.runs = wt(2, "runs", 0.1); Q.lad = wt(2, "Ladbrokes", 0.2); Q.neds = wt(2, "Neds", 0.3); Q.watch = wt(2, "watchdog", 0.6); Q.austrac2 = wt(2, "AUSTRAC", 0.7); Q.court2 = wt(2, "court", 0.95);
  Q.money3 = wt(3, "money", 0.1); Q.from3 = wt(3, "From", 0.2); Q.b11 = wt(3, "A$11", 0.4); Q.chan = wt(3, "channels", 0.6); Q.gaps = wt(3, "gaps", 0.95);
  Q.twenty = wt(4, "twenty", 0.1); Q.cash = wt(4, "cash", 0.3); Q.qr = wt(4, "QR", 0.45); Q.news = wt(4, "newsagents", 0.6); Q.who = wt(4, "who", 0.9);
  Q.seven5 = wt(5, "seventeen", 0.1); Q.dep5 = wt(5, "deposited", 0.35); Q.with5 = wt(5, "withdrew", 0.6); Q.turn5 = wt(5, "turned", 0.85);
  Q.rev6 = wt(6, "revenue", 0.3); Q.n57b = wt(6, "A$57", 0.8);
  Q.worst = wt(7, "worst", 0.1); Q.knew = wt(7, "knew", 0.3); Q.shoot = wt(7, "shooting", 0.6); Q.rob = wt(7, "robbery", 0.75); Q.gang = wt(7, "gang", 0.9);
  Q.warned = wt(8, "warned", 0.1); Q.crime = wt(8, "crime", 0.45); Q.made8 = wt(8, "made", 0.75); Q.aff8 = wt(8, "affiliate", 0.95);
  Q.job = wt(9, "job", 0.1); Q.players9 = wt(9, "players", 0.35); Q.comm = wt(9, "commissions", 0.6); Q.k650 = wt(9, "A$650", 0.9);
  Q.found = wt(10, "found", 0.1); Q.months = wt(10, "months", 0.5); Q.years = wt(10, "years", 0.65); Q.risks = wt(10, "risks", 0.95);
  Q.so = lines[11].t0; Q.n57c = wt(11, "A$57", 0.2); Q.n185c = wt(11, "A$185", 0.6); Q.three = wt(11, "three", 0.85);
  Q.asked = lines[12].t0; Q.why = wt(12, "why", 0.4); Q.should = wt(12, "Should", 0.55); Q.below = wt(12, "below", 0.95);
  Q.last = lines[13].t0; Q.fine13 = wt(13, "fine", 0.9);

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 7 && k !== 11 && k !== 13) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 1.0 }); ev(0.25, "pop"); ev(Q.triple, "hit"); ev(Q.n185, "stamp"); ev(Q.n57, "grains", { dur: 0.6 });
  for (let i = 0; i < 4; i++) ev(Q.money1 - 0.3 + i * 0.2, "tick"); ev(Q.aff1, "pop"); ev(Q.math, "snap");
  ev(Q.lad, "pop"); ev(Q.neds, "pop"); ev(Q.watch, "drawer"); ev(Q.court2, "stamp");
  ev(Q.money3, "pop"); ev(Q.b11, "rise", { dur: 1.2 }); ev(Q.chan, "grains", { dur: 1.0 }); ev(Q.gaps, "alert");
  ev(Q.twenty, "drawer"); ev(Q.cash, "pop"); ev(Q.qr, "tick"); ev(Q.news, "pop"); ev(Q.who, "alert");
  ev(Q.seven5, "pop"); ev(Q.dep5, "grains", { dur: 0.8 }); ev(Q.with5, "tick"); ev(Q.turn5, "rise", { dur: 0.8 });
  ev(Q.rev6, "pop"); ev(Q.n57b, "chime");
  ev(lines[7].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.worst, "hit"); ev(Q.shoot, "stamp"); ev(Q.rob, "stamp"); ev(Q.gang, "stamp");
  ev(Q.warned, "drawer"); ev(Q.crime, "alert"); ev(Q.aff8, "snap");
  ev(Q.players9, "pop"); ev(Q.comm, "grains", { dur: 1.0 }); ev(Q.k650, "chime");
  ev(Q.found, "hit"); ev(Q.months, "tick"); ev(Q.years, "tick"); ev(Q.risks, "alarm");
  ev(lines[11].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.n185c, "stamp"); ev(Q.three, "chime");
  ev(Q.why, "snap"); ev(Q.should, "pop");
  ev(Q.last, "whoosh"); ev(Q.fine13, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [Q.triple, Q.gang, Q.aff8];   // red "surprise" ticks around the host's head
  const QUESTION = [[Q.who - 0.6, Q.who + 0.6], [Q.asked - 0.1, Q.why - 0.2], [Q.should - 0.1, lines[12].t1 + 0.2]];   // "who paid" / "Asked where…?" / "Should affiliates…?"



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
  // the case timeline: four dated boxes; lit = current (earlier done, later greyed); q = show "?"
  const SLOT_X = [195, 425, 655, 885], SLOTS = [["MONEY IN", "A$11B+"], ["17 RISKY", "customers"], ["AFFILIATE", "the worst case"], ["THE FINE", "A$185M"]];
  function slots(t, y, lit, a = 1, show = [1, 1, 1, 1], q = false) {
    if (a <= 0) return;
    SLOTS.forEach(([h, s], i) => {
      const k = clamp(show[i]) * a; if (k <= 0) return;
      const on = i === lit || lit === 9, done = i < lit;
      ctx.save(); ctx.globalAlpha *= k * (on || done ? 1 : 0.55);
      ctx.save(); ctx.translate(...boil(t, 300 + i, on ? 2 : 1));
      rr(SLOT_X[i] - 100, y - 50, 200, 100, 14); pfill(on ? "#FFF7D6" : C.card, on ? 1 : 0.6);
      if (on) { ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(SLOT_X[i] - 100, y - 50, 200, 100, 14); ctx.stroke(); }
      title(q ? "?" : h, SLOT_X[i] + 8, y + 4, q ? 44 : 38, on ? C.yellow : "#FFFFFF", "center", 1, 170);
      txt(q ? "" : s, SLOT_X[i] + 8, y + 36, F.ui(600, 22), C.ink2, "center");
      ctx.restore();
      ctx.restore();
      stepBadge(i + 1, SLOT_X[i] - 96, y - 46, on || done, k);
      if (i < 3) { ctx.save(); ctx.globalAlpha *= k * 0.8; poly([[SLOT_X[i] + 104, y - 10], [SLOT_X[i] + 114, y], [SLOT_X[i] + 104, y + 10]]); pfill(C.ink2, 0.2, 0.02); ctx.restore(); }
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
  // a ballot paper: question + YES / NO boxes; tick 0..1 draws the NO tick
  function ballot(cx, cy, w, h, rot, q, tick, a = 1, seed = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 6); pfill("#FFFFFF", 1);
    ctx.fillStyle = C.ink; ctx.fillRect(-w / 2, -h / 2, w, 16);
    txt("OFFICIAL BALLOT", 0, -h / 2 + 56, F.ui(700, Math.round(w * 0.07)), C.ink2, "center");
    q.forEach((s, i) => txt(s, 0, -h / 2 + 108 + i * Math.round(w * 0.085), F.title(Math.round(w * 0.085)), C.ink, "center"));
    const by = h / 2 - h * 0.26;
    [["YES", -w * 0.22], ["NO", w * 0.22]].forEach(([s, x]) => {
      ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.strokeRect(x - w * 0.16, by - w * 0.07, w * 0.12, w * 0.12);
      txt(s, x + w * 0.04, by + w * 0.03, F.ui(700, Math.round(w * 0.08)), C.ink, "left");
    });
    if (tick > 0) { ctx.save(); ctx.translate(w * 0.12, by - w * 0.01); check(0, 0, w * 0.0035, C.red, tick); ctx.restore(); }
    ctx.restore();
  }
  // a courthouse made of paper: pediment, columns, label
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
  // an app card (no logos: a coloured tile + the name in plain text)
  function app(cx, cy, name, color, t, a = 1, rot = 0, seed = 0, w = 250) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot); ctx.translate(...boil(t, 800 + seed, 1.4));
    rr(-w / 2, -60, w, 120, 18); pfill(C.card, 1);
    rr(-w / 2 + 16, -40, 80, 80, 18); pfill(color, 0.4);
    txt("YES", -w / 2 + 56, -4, F.ui(700, 20), "#FFFFFF", "center"); txt("NO", -w / 2 + 56, 24, F.ui(700, 20), "rgba(255,255,255,0.7)", "center");
    let px = 30; while (px > 18 && measure(name, F.ui(700, px)) > w - 120) px -= 1;
    txt(name, -w / 2 + 108, 0, F.ui(700, px), C.ink, "left");
    txt("prediction app", -w / 2 + 108, 30, F.ui(600, 18), C.ink2, "left");
    ctx.restore();
  }
  // balance scales; tilt -1..1 (negative = left pan down)
  function scales(cx, cy, s, tilt, lA, lB, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    rr(-12, -150, 24, 260, 8); pfill(C.ink2, 0.6); rr(-90, 100, 180, 30, 10); pfill(C.ink2, 0.6);
    ctx.save(); ctx.translate(0, -140); ctx.rotate(tilt * 0.22);
    rr(-260, -9, 520, 18, 9); pfill(C.ink, 0.5);
    [[-240, lA, C.red], [240, lB, C.teal]].forEach(([x, l, col]) => {
      ctx.save(); ctx.translate(x, 0); ctx.rotate(-tilt * 0.22);
      ctx.strokeStyle = C.ink2; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, 110); ctx.moveTo(0, 0); ctx.lineTo(70, 110); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 112, 100, 22, 0, 0, Math.PI); pfill(C.amber, 0.6);
      strip(l, 0, 80, 34, "#FFFFFF", col, 0, 1, F.ui(700, 34));
      ctx.restore();
    });
    ctx.restore(); ctx.restore();
  }
  // a horizontal vote bar (label, fraction)
  function vbar(x, y, w, frac, label, color, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x, y - 22, w, 44, 10); pfill(C.card2, 0, 0.04);
    if (frac > 0) { rr(x, y - 22, Math.max(20, w * frac), 44, 10); pfill(color, 0.3, 0.05); }
    ctx.restore();
    txt(label, x - 16, y + 10, F.ui(700, 28), C.ink, "right", a);
  }
  function bubble(cx, cy, w, s, color, a = 1, ink = C.red) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    rr(-w / 2, -44, w, 88, 44); pfill(C.card, 1);
    poly([[-w / 2 + 50, 36], [-w / 2 + 30, 70], [-w / 2 + 90, 40]]); pfill(C.card, 0);
    txt(s, 0, 12, F.ui(700, 31), ink, "center");
    ctx.restore();
  }
  const xmark = (cx, cy, s, k) => cross(cx, cy, s, k);
  // a stack of paper coins/notes growing to h (0..1 of maxH)
  function stack(cx, by, w, frac, maxH, color, label, val, t, a = 1, seed = 0) {
    if (a <= 0) return;
    const h = Math.max(8, maxH * clamp(frac)), n = Math.max(1, Math.floor(h / 26));
    ctx.save(); ctx.globalAlpha *= clamp(a);
    for (let i = 0; i < n; i++) { const [jx] = boil(t, seed + i, 3); rr(cx - w / 2 + jx, by - (i + 1) * 26, w, 22, 6); pfill(i % 2 ? color : shade(color), 0.5, 0.06); }
    ctx.restore();
    title(val, cx, by - n * 26 - 24, 68, color === C.red ? C.red : C.yellow, "center", a, w + 80);
    txt(label, cx, by + 42, F.ui(700, 28), C.ink, "center", a);
  }
  function shade(c) { return c === C.red ? "#B93A22" : c === C.green ? "#33845A" : "#E9C21A"; }
  function acct(cx, cy, w, h, name, tag, t, a = 1, rot = 0, hot = false, seed = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot); ctx.translate(...boil(t, 900 + seed, hot ? 2.5 : 1.2));
    rr(-w / 2, -h / 2, w, h, 14); pfill(hot ? "#FBE0D8" : C.card, 0.8);
    ctx.beginPath(); ctx.arc(-w / 2 + h * 0.42, 0, h * 0.26, 0, 7); ctx.fillStyle = C.creamDk; ctx.fill();
    txt(name, -w / 2 + h * 0.8, tag ? -4 : 10, F.ui(700, Math.round(h * 0.24)), C.ink, "left");
    if (tag) txt(tag, -w / 2 + h * 0.8, h * 0.28, F.ui(700, Math.round(h * 0.19)), hot ? C.red : C.ink2, "left");
    if (hot) { ctx.lineWidth = 4; ctx.strokeStyle = C.red; rr(-w / 2, -h / 2, w, h, 14); ctx.stroke(); }
    ctx.restore();
  }
  function qr(cx, cy, s, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); rr(cx - s / 2, cy - s / 2, s, s, 6); pfill("#FFFFFF", 0.5);
    const n = 9, c = (s - 16) / n; ctx.fillStyle = C.ink;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const corner = (i < 3 && j < 3) || (i > 5 && j < 3) || (i < 3 && j > 5); if (corner ? !(i % 6 === 1 && j % 6 === 1) : rnd(i * 13 + j * 7) > 0.5) ctx.fillRect(cx - s / 2 + 8 + i * c, cy - s / 2 + 8 + j * c, c, c); }
    ctx.restore();
  }
  function bell(cx, cy, s, t, color = C.red, a = 1, shake = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(Math.sin(t * 40) * 0.18 * shake); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-30, 18); ctx.quadraticCurveTo(-28, -34, 0, -36); ctx.quadraticCurveTo(28, -34, 30, 18); ctx.lineTo(38, 26); ctx.lineTo(-38, 26); ctx.closePath(); pfill(color, 0.5, 0.05);
    ctx.beginPath(); ctx.arc(0, 32, 9, 0, 7); pfill(color, 0.3, 0.05);
    ctx.restore();
  }
  const REF = "Federal Court judgment, via Gaming Intelligence · Gaming.net";

  // ---------- scenes (one per voice line) ----------
  const scenes = [
    // 0: hook — revenue stack vs fine stack; the fine towers over it
    (t, S) => {
      const g = expOut(seg(t, 0.0, 1.2)), f = expOut(seg(t, 0.2, Math.max(1.6, Q.n185)));
      stack(300, 960, 220, 0.3 * g, 520, C.green, "revenue", "A$57M", t, 1, 10);
      stack(720, 960, 220, 0.97 * f, 520, C.red, "the fine", "A$185M", t, 1, 40);
      seal(510, 520, 80, "3X+", null, t, pop(t, Math.min(Q.triple, 1.2), 0.3), 56);
      txt("from 17 high-risk customers", 300, 1050, F.ui(600, 22), C.ink2, "center", pop(t, Q.n57 - 0.3, 0.3));
      SRC("AUSTRAC · Federal Court of Australia", 540, 1095, pop(t, Q.n185 - 0.3, 0.3));
    },
    // 1: promise — four steps greyed with "?"; three chips pop on the words
    (t, S) => {
      slots(t, 450, -1, 1, [0, 1, 2, 3].map((i) => pop(t, S.t0 + 0.1 + i * 0.2, 0.3)), true);
      const e = pop(t, S.t0 + 0.2, 0.3);
      [["the money", Q.money1, 230], ["the affiliate", Q.aff1, 540], ["the math", Q.math, 850]].forEach(([s, q, x], i) => {
        const k = Math.max(0.4 * e, pop(t, q - 0.3, 0.3));
        ctx.save(); ctx.translate(...boil(t, 20 + i, 1.5)); pcard(x, 720, 270, 220, (i - 1) * 0.04, C.card, 18, k); ctx.restore();
        title(["A$", "?", "3X"][i], x, 730, 90, i === 1 ? C.red : C.yellow, "center", k);
        strip(s, x, 860, 30, "#FFFFFF", i === 1 ? C.red : C.ink, -0.02, k, F.ui(700, 30));
      });
      strip("how chasing risky revenue backfired", 540, 990, 30, C.ink, C.card, 0.01, pop(t, Q.math - 0.3, 0.3), F.ui(700, 30));
    },
    // 2: context — Entain (Ladbrokes, Neds) taken to court by AUSTRAC
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), wk = Math.max(0.45 * a, pop(t, Q.watch - 0.3, 0.35));
      ctx.save(); ctx.translate(...boil(t, 31, 1.2)); panel(290, 640, 400, 300, "ENTAIN · AUSTRALIA", -0.02, a, C.ink); ctx.restore();
      chip("Ladbrokes", 290, 650, Math.max(0.5 * a, pop(t, Q.lad - 0.2, 0.3)), C.card2, C.ink, -0.03, 34);
      chip("Neds", 290, 730, Math.max(0.5 * a, pop(t, Q.neds - 0.2, 0.3)), C.card2, C.ink, 0.03, 34);
      ctx.save(); ctx.translate(...boil(t, 32, 1.2)); panel(760, 640, 340, 300, "AUSTRAC", 0.02, wk, C.teal); ctx.restore();
      txt("financial crime", 760, 680, F.ui(700, 30), C.ink, "center", wk); txt("watchdog", 760, 725, F.ui(700, 30), C.ink, "center", wk);
      court(540, 960, 200, "FEDERAL COURT", null, t, Math.max(0.4 * a, pop(t, Q.court2 - 0.4, 0.3)), true, 1);
      arrow(700, 800, 620, 880, t, wk, C.red, true, 1.3);
      arrow(330, 800, 440, 880, t + 0.5, wk, C.ink2, false);
    },
    // 3: step 1 — money pours through deposit channels; counter to A$11B+
    (t, S) => {
      slots(t, 430, 0, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      const CH = ["card", "bank", "cash", "QR code", "voucher", "card", "cash"];
      for (let i = 0; i < 9; i++) {
        const ph = (t * 0.45 + i / 9) % 1, x = lerp(150 + (i % 3) * 120, 470, ph), y = lerp(560 + Math.floor(i / 3) * 90, 720, ph);
        chip(CH[i % CH.length], x, y, a * clamp(Math.sin(ph * Math.PI) * 3), i % 3 === 2 ? C.yellow : C.card, C.ink, (rnd(i) - 0.5) * 0.12, 24);
      }
      ctx.save(); ctx.translate(...boil(t, 41, 1.2)); poly([[480, 600], [620, 660], [620, 780], [480, 840]]); pfill(C.ink2, 0.8); ctx.restore();
      txt("DEPOSIT", 550, 712, F.ui(700, 22), "#FFFFFF", "center", a); txt("CHANNELS", 550, 740, F.ui(700, 22), "#FFFFFF", "center", a);
      arrow(630, 720, 700, 720, t, a, C.ink2, true, 1.5);
      const ck = pop(t, Q.b11 - 0.3, 0.35), v = 11;
      ctx.save(); ctx.translate(...boil(t, 42, 1.2)); panel(830, 720, 260, 260, "IN", 0.02, a, C.ink); ctx.restore();
      title("A$" + v + "B+", 830, 790, 70, C.yellow, "center", a * Math.max(0.35, ck), 230);
      txt("2019 – mid-2024", 830, 830, F.ui(700, 22), C.ink2, "center", a);
      stamp("AML GAPS", 540, 960, C.red, seg(t, Q.gaps - 0.15, Q.gaps + 0.15), -0.05, 50);
      SRC(REF, 540, 1060, pop(t, Q.b11 - 0.2, 0.3));
    },
    // 4: 20+ deposit methods; cash by QR code at a newsagent; who paid?
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      for (let i = 0; i < 20; i++) { const k = pop(t, S.t0 + 0.1 + i * 0.05, 0.25); rr(130 + (i % 10) * 82, 400 + Math.floor(i / 10) * 70, 66, 52, 8); ctx.save(); ctx.globalAlpha = clamp(k); pfill(i === 13 ? C.yellow : C.card, 0.4, 0.05); ctx.restore(); }
      title("20+", 960, 470, 64, C.yellow, "center", a, 120);
      const nk = Math.max(0.45 * a, pop(t, Q.news - 0.4, 0.35));
      ctx.save(); ctx.translate(...boil(t, 51, 1.2)); panel(330, 780, 400, 340, "NEWSAGENT", -0.02, nk, C.amber); ctx.restore();
      qr(260, 800, 150, Math.max(0.45 * a, pop(t, Q.qr - 0.3, 0.3)));
      coin(420, 780, 46, "$", C.green, "#FFFFFF", Math.max(0.45 * a, pop(t, Q.cash - 0.3, 0.3)));
      coin(445, 850, 40, "$", C.green, "#FFFFFF", Math.max(0.45 * a, pop(t, Q.cash - 0.1, 0.3)));
      arrow(540, 780, 640, 780, t, nk, C.ink2, true, 1.4);
      const wk = pop(t, Q.who - 0.4, 0.35);
      ctx.save(); ctx.translate(...boil(t, 52, 1.2)); panel(790, 780, 280, 300, "DEPOSITOR", 0.03, Math.max(0.45 * a, wk), C.ink); ctx.restore();
      title("???", 790, 860, 90, C.red, "center", Math.max(0.45 * a, wk));
      stamp("WHO PAID?", 560, 1010, C.red, seg(t, Q.who - 0.15, Q.who + 0.15), -0.04, 46);
      SRC("AUSTRAC, via AML Intelligence · Gaming.net", 540, 1085, a);
    },
    // 5: step 2 — 17 high-risk accounts; deposits, withdrawals, turnover bars
    (t, S) => {
      slots(t, 430, 1, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      for (let i = 0; i < 17; i++) { const k = pop(t, Q.seven5 - 0.3 + i * 0.05, 0.25), x = 150 + (i % 9) * 98, y = 540 + Math.floor(i / 9) * 80;
        ctx.save(); ctx.globalAlpha = clamp(Math.max(0.35 * a, k)); rr(x - 40, y - 32, 80, 64, 10); pfill("#FBE0D8", 0.4, 0.05); ctx.beginPath(); ctx.arc(x, y - 4, 16, 0, 7); ctx.fillStyle = C.creamDk; ctx.fill(); ctx.fillStyle = C.red; ctx.fillRect(x - 30, y + 18, 60, 7); ctx.restore(); }
      chip("17 high-risk", 900, 700, pop(t, Q.seven5 - 0.2, 0.3), C.red, "#FFFFFF", 0.04, 26);
      const R = [["deposited", "> A$152M", 152, Q.dep5, C.green], ["withdrew", "> A$105M", 105, Q.with5, C.amber], ["turned over", "≈ A$580M", 580, Q.turn5, C.red]];
      R.forEach(([l, s, v, q, col], i) => { const k = expOut(seg(t, q - 0.3, q + 0.6)), y = 790 + i * 80;
        vbar(330, y, 600, (v / 580) * k, l, col, Math.max(0.4 * a, pop(t, q - 0.4, 0.3)));
        txt(s, 330 + Math.max(20, 600 * (v / 580) * k) + 12, y + 10, F.ui(700, 26), C.ink, "left", k); });
      SRC(REF, 540, 1060, pop(t, Q.dep5 - 0.2, 0.3));
    },
    // 6: their revenue to Entain — about A$57M
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), k = expOut(seg(t, S.t0 + 0.2, Q.n57b + 0.3));
      for (let i = 0; i < 6; i++) { const ph = (t * 0.6 + i / 6) % 1; coin(lerp(250, 700, ph), 600 + Math.sin(ph * Math.PI) * -80, 30, "$", C.yellow, C.ink, a * clamp(Math.sin(ph * Math.PI) * 3)); }
      acct(220, 620, 260, 110, "17 accounts", "high-risk", t, a, -0.03, true, 6);
      ctx.save(); ctx.translate(...boil(t, 61, 1.2)); panel(800, 620, 260, 160, "ENTAIN", 0.02, a, C.ink); ctx.restore();
      txt("revenue", 800, 670, F.ui(700, 28), C.ink2, "center", a);
      title("≈ A$" + Math.round(57 * k) + "M", 540, 880, 130, C.yellow, "center", Math.max(0.5 * a, k), 800);
      txt("estimated gross revenue", 540, 950, F.ui(700, 30), C.ink, "center", a);
      SRC(REF, 540, 1040, a);
    },
    // 7: the turn — one customer, charged over a shooting, a robbery, gang membership
    (t, S) => {
      slots(t, 430, 2, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      acct(460, 640, 480, 150, "CUSTOMER", "account holder", t, a, -0.02, t > Q.knew, 7);
      chip("CHARGED OVER:", 540, 760, pop(t, Q.knew - 0.2, 0.3), C.ink, C.yellow, -0.02, 26);
      [["a shooting", Q.shoot], ["a robbery", Q.rob], ["gang membership", Q.gang]].forEach(([s, q], i) => {
        const k = pop(t, q - 0.3, 0.3);
        strip(s, 540 + (i - 1) * 40, 830 + i * 64, 40, "#FFFFFF", C.red, (i - 1) * 0.03, k, F.ui(700, 40));
      });
      stamp("HIGH RISK", 760, 560, C.red, seg(t, Q.knew - 0.1, Q.knew + 0.2), 0.08, 40);
      txt("Entain knew", 840, 650, F.title(40), C.ink, "center", pop(t, Q.knew - 0.3, 0.3));
      SRC("AUSTRAC, via AML Intelligence · Gaming Intelligence", 540, 1075, a);
    },
    // 8: suspicious matter report to AUSTRAC — then the customer becomes an AFFILIATE
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), wk = Math.max(0.5 * a, pop(t, Q.warned - 0.3, 0.35)), fk = seg(t, Q.aff8 - 0.4, Q.aff8 + 0.1);
      doc(270, 680, 300, 340, -0.04, "SUSPICIOUS MATTER", wk, true);
      txt("REPORT", 270, 600, F.ui(700, 26), C.red, "center", wk);
      chip("risk: crime money", 270, 820, pop(t, Q.crime - 0.3, 0.3), C.red, "#FFFFFF", -0.03, 26);
      arrow(270, 470, 270, 400, t, wk, C.ink2, true, 1.2); chip("→ AUSTRAC", 270, 380, wk, C.teal, "#FFFFFF", 0.02, 26);
      acct(760, 640, 380, 140, fk > 0.5 ? "AFFILIATE" : "CUSTOMER", fk > 0.5 ? "partner · paid per referral" : "high-risk", t, a, 0.02, fk <= 0.5, 8);
      arrow(440, 680, 560, 660, t, pop(t, Q.made8 - 0.3, 0.3), C.red, false);
      stamp("NEW PARTNER", 760, 830, C.red, seg(t, Q.aff8 - 0.05, Q.aff8 + 0.25), -0.06, 48);
      txt("instead of confirming his source of funds", 540, 980, F.ui(700, 28), C.ink2, "center", pop(t, Q.made8 - 0.4, 0.3));
      SRC("AUSTRAC, via AML Intelligence · Gaming Intelligence", 540, 1060, a);
    },
    // 9: the affiliate refers players; commissions flow back — almost A$650K
    (t, S) => {
      slots(t, 430, 2, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      acct(250, 720, 330, 130, "AFFILIATE", "refers players", t, a, -0.02, false, 9);
      for (let i = 0; i < 3; i++) { const y = 580 + i * 140, k = Math.max(0.4 * a, pop(t, Q.players9 - 0.3 + i * 0.15, 0.3));
        arrow(420, 720, 640, y, t + i * 0.3, k, C.ink2, true, 1.2); acct(780, y, 240, 100, "new player", "referred", t, k, 0.02 * (i - 1), false, 20 + i); }
      const ck = seg(t, Q.comm - 0.3, Q.k650 + 0.3);
      for (let i = 0; i < 5; i++) { const ph = (t * 0.7 + i / 5) % 1; coin(lerp(660, 300, ph), 900 - Math.sin(ph * Math.PI) * 40, 26, "$", C.yellow, C.ink, ck * clamp(Math.sin(ph * Math.PI) * 3)); }
      title("almost A$650K", 540, 1010, 76, C.yellow, "center", Math.max(0.35 * a, pop(t, Q.k650 - 0.4, 0.35)), 700);
      txt("in commissions", 820, 1050, F.ui(700, 26), C.ink, "center", ck);
      SRC("AUSTRAC, via AML Intelligence · Gaming.net", 540, 1090, ck);
    },
    // 10: the court — relationships kept for months or years despite high risk
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      court(250, 640, 240, "FEDERAL COURT", "Justice Thawley", t, a, false, 2);
      ctx.save(); ctx.translate(...boil(t, 101, 1.2)); panel(700, 640, 440, 300, "THE COURT FOUND", 0.02, a, C.ink); ctx.restore();
      txt("relationships kept for", 700, 700, F.ui(700, 28), C.ink, "center", a);
      txt("months or years", 700, 760, F.title(54), C.red, "center", pop(t, Q.months - 0.3, 0.3));
      txt("despite high risk", 700, 810, F.ui(700, 28), C.ink, "center", pop(t, Q.risks - 0.4, 0.3));
      for (let i = 0; i < 6; i++) { const k = pop(t, Q.months - 0.2 + i * 0.25, 0.25); ctx.save(); ctx.translate(180 + i * 120, 960); ctx.rotate((rnd(i) - 0.5) * 0.1); rr(-48, -44, 96, 88, 8); ctx.globalAlpha = clamp(k); pfill(C.card, 0.6); ctx.fillStyle = C.red; ctx.fillRect(-48, -44, 96, 20); txt(["JAN", "MAY", "SEP", "JAN", "MAY", "SEP"][i], 0, 22, F.ui(700, 26), C.ink, "center"); ctx.restore(); }
      bell(880, 950, 0.6, t, C.red, pop(t, Q.risks - 0.3, 0.3), 1);
      SRC("Justice Thawley, via AML Intelligence", 540, 1060, a);
    },
    // 11: verdict — the scales: A$57M revenue vs A$185M fine
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4), f = pop(t, Q.n185c - 0.3, 0.35);
      scales(540, 780, 0.95, lerp(0, 0.85, f) + 0.06 * Math.sin(t * 2.2), "A$57M", "A$185M", a);
      seal(840, 470, 80, "3X+", null, t, pop(t, Q.three - 0.3, 0.3), 54);
      strip("revenue", 315, 1000, 30, C.ink, C.card, -0.02, a, F.ui(700, 30));
      strip("fine + A$7.35M costs", 760, 1040, 26, "#FFFFFF", C.red, 0.02, f, F.ui(700, 26));
    },
    // 12: CTA — a source-of-funds prompt (example) + comment chip
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4);
      phone(280, 710, 320, 540, -0.03, a, (w, h) => {
        txt("DEPOSIT CHECK", 0, -h / 2 + 84, F.ui(700, 24), C.ink2, "center");
        txt("Where does this", 0, -80, F.ui(700, 26), C.ink, "center"); txt("money come from?", 0, -46, F.ui(700, 26), C.ink, "center");
        ["salary", "savings", "other"].forEach((s, i) => { rr(-w / 2 + 24, -10 + i * 70, w - 48, 56, 12); pfill(C.card, 0.3, 0.04); txt(s, -w / 2 + 44, 26 + i * 70, F.ui(700, 24), C.ink, "left"); });
        txt("example", 0, h / 2 - 30, F.ui(600, 20), C.ink2, "center");
      });
      chip("THIS IS WHY", 720, 560, Math.max(0.5 * a, pop(t, Q.why - 0.3, 0.3)), C.yellow, C.ink, 0.03, 40);
      const s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.translate(700, 780); ctx.scale(s, s); bubble(0, 0, 440, "SAME CHECKS FOR AFFILIATES?", C.card, Math.max(0.4 * a, pop(t, Q.should - 0.2, 0.4))); ctx.restore();
      txt("tell me below", 700, 870, F.ui(700, 28), C.ink2, "center", pop(t, Q.below - 0.4, 0.3));
      txt("18+ · educational, not gambling advice", 520, 1060, F.ui(500, 24), C.ink3, "center", a);
    },
    // 13: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 610, 200, "A$185M", "FOR A$57M OF REVENUE", t, p, 96);
      spark(250, 450, 40, t, C.yellow, p); spark(830, 790, 30, t, C.yellow, p);
      scales(540, 930, 0.32, 0.85 + 0.06 * Math.sin(t * 2.2), "57", "185", p);
      strip("Follow for one of these every day", 540, 1040, 40, C.ink, C.card, -0.015, seg(t, S.t0 + 0.4, S.t0 + 0.8), F.ui(700, 40));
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
