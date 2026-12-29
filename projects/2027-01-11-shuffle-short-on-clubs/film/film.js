// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look. No character or presenter: the diagrams and props carry the story.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1400): the diagrams and props · paper-strip captions (y ~1510) · y 1600-1920 stays clear for the app's own buttons.
// Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: WPT Global's tournament shuffle bug (clubs dealt slightly less often), and how random numbers can still make an uneven deck.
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
  const KICKER = "POKER SHUFFLE BUG";
  const HEAD = [
    ["BROKEN SHUFFLE.", "TOO FEW CLUBS."], ["RANDOM NUMBERS.", "UNFAIR DECK?"], ["WPT GLOBAL", "CONFIRMS A BUG"],
    ["WHAT A FAIR DECK", "LOOKS LIKE"], ["A SHUFFLE", "HAS TWO PARTS"], ["PERFECT DICE.", "UNEVEN DECK."],
    ["A CLASSIC", "SHUFFLE BUG"], ["27 PATHS", "INTO 6 ORDERS"], ["THE FIX:", "PLACED? LEAVE IT."],
    ["COULD YOU SPOT IT", "AT THE TABLE?"], ["BUG FIXED.", "WHO GETS PAID?"], ["RANDOM NUMBERS", "AREN'T ENOUGH"],
    ["PLAY POKER ONLINE?", "ASK YOUR SITE THIS"], ["TOO FEW CLUBS.", "ONE BROKEN SHUFFLE."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "rose", "cream", "cream", "cream", "cream", "cream", "rose", "cream", "terra"];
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
  // time of the n-th word in line i that starts with `word`
  const wn = (i, word, n = 1) => { const w = lines[i].words.filter((x) => x.w.toLowerCase().startsWith(word.toLowerCase()))[n - 1]; return w ? w.t0 : lines[i].t0 + lines[i].d * 0.5; };
  Q.few0 = wn(0, "too"); Q.clubs0 = wn(0, "clubs");
  Q.rand1 = wn(1, "random"); Q.build1 = wn(1, "build"); Q.deck1 = wn(1, "deck"); Q.never1 = wn(1, "almost"); Q.notice1 = wn(1, "notice");
  Q.dec2 = wn(2, "December"); Q.bug2 = wn(2, "bug"); Q.tour2 = wn(2, "tournament"); Q.clubs2 = wn(2, "clubs"); Q.slight2 = wn(2, "slightly"); Q.cash2 = wn(2, "Cash"); Q.aff2 = wn(2, "affected");
  Q.thir3 = wn(3, "thirteen"); Q.over3 = wn(3, "over"); Q.one3 = wn(3, "one"); Q.four3 = wn(3, "four"); Q.club3 = wn(3, "club");
  Q.two4 = wn(4, "two"); Q.gen4 = wn(4, "random"); Q.dice4 = wn(4, "dice"); Q.code4 = wn(4, "code"); Q.turns4 = wn(4, "turns"); Q.deck4 = wn(4, "deck");
  Q.dice5 = wn(5, "dice"); Q.perf5 = wn(5, "perfect"); Q.deck5 = wn(5, "deck"); Q.uneven5 = wn(5, "uneven");
  Q.said6 = wn(6, "said"); Q.wrong6 = wn(6, "wrong"); Q.classic6 = wn(6, "classic"); Q.three6 = wn(6, "three"); Q.swap6 = wn(6, "Swap"); Q.any6 = wn(6, "any");
  Q.p27 = wn(7, "27"); Q.six7 = wn(7, "six"); Q.div7 = wn(7, "27", 2); Q.often7 = wn(7, "often"); Q.one7 = wn(7, "one"); Q.share7 = wn(7, "share");
  Q.once8 = wn(8, "Once"); Q.placed8 = wn(8, "placed"); Q.alone8 = wn(8, "alone"); Q.six8 = wn(8, "six"); Q.ord8 = wn(8, "orders"); Q.fair8 = wn(8, "fair");
  Q.table9 = wn(9, "table"); Q.say9 = wn(9, "Say"); Q.p24 = wn(9, "24"); Q.need9 = wn(9, "need"); Q.h3800 = wn(9, "3,800"); Q.site9 = lines[9].words.filter((x) => x.w === "The")[0].t0; Q.count9 = wn(9, "count");
  Q.fixed10 = wn(10, "fixed"); Q.rev10 = wn(10, "review"); Q.pay10 = wn(10, "pay"); Q.d600 = wn(10, "600"); Q.bots10 = wn(10, "bots"); Q.not10 = wn(10, "not");
  Q.dont11 = wn(11, "don't"); Q.fair11 = wn(11, "fair"); Q.some11 = wn(11, "Someone"); Q.count11 = wn(11, "count");
  Q.save12 = wn(12, "Save"); Q.ask12 = wn(12, "ask"); Q.shuf12 = wn(12, "shuffle"); Q.would12 = wn(12, "Would"); Q.tell12 = wn(12, "Tell");
  Q.last = lines[13].t0; Q.broken13 = wn(13, "broken");

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && ![5, 11, 13].includes(k)) ev(sceneStart(k), "whoosh"); });
  ev(0.02, "grains", { dur: 0.9 }); ev(Q.few0, "pop"); ev(Q.clubs0, "stamp");
  ev(Q.rand1, "grains", { dur: 0.6 }); ev(Q.deck1, "alert"); ev(Q.notice1, "pop");
  ev(Q.dec2, "drawer"); ev(Q.bug2, "stamp"); ev(Q.clubs2, "drain"); ev(Q.cash2, "pop"); ev(Q.aff2, "chime");
  ev(Q.thir3, "grains", { dur: 0.9 }); ev(Q.one3, "pop"); ev(Q.four3, "chime");
  ev(Q.gen4, "grains", { dur: 0.5 }); ev(Q.code4, "lock"); ev(Q.deck4, "drawer");
  ev(lines[5].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[5].t0, "hit"); ev(Q.perf5, "chime"); ev(Q.uneven5, "stamp");
  ev(Q.wrong6, "tick"); ev(Q.classic6, "pop"); ev(Q.three6, "drawer"); ev(Q.swap6, "snap"); ev(Q.any6, "tick");
  ev(Q.p27, "grains", { dur: 1.4 }); ev(Q.div7, "alert"); ev(Q.often7, "stamp"); ev(Q.one7, "pop"); ev(Q.share7, "drain");
  ev(Q.placed8, "lock"); ev(Q.alone8, "lock"); ev(Q.ord8, "grains", { dur: 0.4 }); ev(Q.fair8, "chime");
  ev(Q.say9, "pop"); ev(Q.p24, "tick"); ev(Q.need9, "grains", { dur: 0.8 }); ev(Q.h3800, "stamp"); ev(Q.count9, "chime");
  ev(Q.fixed10, "lock"); ev(Q.rev10, "pop"); ev(Q.d600, "drawer"); ev(Q.bots10, "tick"); ev(Q.not10, "stamp");
  ev(lines[11].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[11].t0, "hit"); ev(Q.fair11, "tick"); ev(Q.count11, "chime");
  ev(Q.save12, "snap"); ev(Q.ask12, "pop"); ev(Q.would12, "pop");
  ev(Q.last, "whoosh"); ev(Q.broken13, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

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
  // long paper fibres, drawn once
  const FIBRE_C = (function () {
    const g = document.createElement("canvas"); g.width = W; g.height = H; const x = g.getContext("2d");
    for (let i = 0; i < 520; i++) {
      const px = rnd(i * 1.3) * W, py = rnd(i * 2.7 + 5) * H, L = 8 + rnd(i * 3.1) * 26, an = rnd(i * 4.9) * Math.PI * 2;
      x.strokeStyle = rnd(i * 6.1) > 0.5 ? "rgba(110,90,70,0.06)" : "rgba(255,252,244,0.14)"; x.lineWidth = 1 + rnd(i * 7.3);
      x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(an + 0.2) * L * 0.5, py + Math.sin(an + 0.2) * L * 0.5, px + Math.cos(an) * L, py + Math.sin(an) * L); x.stroke();
    }
    return g;
  })();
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
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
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
  const pop = (t, at, dur = 0.3) => (t <= at ? 0 : backOut(seg(t, at, at + dur)));
  // a strip of translucent paper tape
  function tape(x, y, w, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.rect(-w / 2, -15, w, 30); ctx.fillStyle = "rgba(250,244,226,0.72)"; ctx.fill(); ctx.globalAlpha *= 0.08; ctx.globalCompositeOperation = "overlay"; ctx.fillStyle = GRAIN; ctx.fill(); ctx.restore(); }
  // arrival: a prop grows in from 60% and squashes as it lands (a = its pop value, which overshoots past 1)
  function arrive(a, cx, cy) {
    const o = Math.max(0, Math.min(0.2, a - 1)), s = lerp(0.6, 1, clamp(a * 1.8));
    ctx.translate(cx, cy); ctx.scale(s * (1 + o * 0.8), s * (1 - o * 0.8)); ctx.translate(-cx, -cy);
  }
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
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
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
      const g = ctx.createRadialGradient(540, 900, 60, 540, 960, 1250);
      g.addColorStop(0, "#D27A57"); g.addColorStop(0.45, "#A44E35"); g.addColorStop(1, C.terraDk);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else if (mode === "rose") {
      ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
      const pts = [[0, 0], [W, 0], ...tornPts(W, 1690, 0, 1690, 40, 14, 5)];
      poly(pts); pfill(C.rose, 1.4, 0.12);
    } else {
      ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
      poly([[0, 0], ...tornPts(70, 0, 70, H, 60, 16, 11), [0, H]]); pfill(C.creamDk, 1, 0.12);
      poly([[W, 0], ...tornPts(W - 70, 0, W - 70, H, 60, 16, 23), [W, H]]); pfill(C.creamDk, 1, 0.12);
    }
    ctx.save(); ctx.globalAlpha = 0.16; ctx.globalCompositeOperation = "overlay"; ctx.fillStyle = GRAIN; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.drawImage(FIBRE_C, 0, 0);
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
    [0, 1].forEach((li) => {
      const line = hd[li]; if (!line) return;
      const px0 = 96, y = 225 + li * 100, maxW = 980;
      let p = px0; while (measure(line, F.title(p)) > maxW && p > 40) p -= 2;
      const words = line.split(" "), sp = measure(" ", F.title(p)), ws = words.map((w) => measure(w, F.title(p)));
      let x = 540 - (ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1)) / 2;
      words.forEach((w, wi) => {
        const k = n === 0 ? 1 : backOut(seg(t, t0 + li * 0.18 + wi * 0.07, t0 + li * 0.18 + wi * 0.07 + 0.32), 1.8);
        const cx = x + ws[wi] / 2;
        ctx.save(); ctx.translate(cx, y - p * 0.35); ctx.scale(lerp(0.4, 1, Math.min(1.2, k)), lerp(0.4, 1, Math.min(1.2, k))); ctx.rotate((1 - clamp(k)) * (wi % 2 ? 0.2 : -0.2)); ctx.translate(-cx, -(y - p * 0.35));
        title(w, cx, y, p, li ? C.yellow : "#FFFFFF", "center", clamp(k * 2), 2000);
        ctx.restore();
        x += ws[wi] + sp;
      });
    });
  }


  // ---------- captions: each word on its own paper strip, popping in when spoken; one red keyword ----------
  const CAP = { y: 1510, maxW: 940 };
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

  // ---------- story props ----------
  // red seal badge (like a sticker): big text + small text
  function seal(cx, cy, r, big, small, t, a = 1, px = null) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(Math.sin(Math.floor(t * 12) * 0.7) * 0.02);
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
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); pfill(color, 0.7);
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,0.15)"; ctx.stroke();
    txt(label, cx, cy + r * 0.25, F.ui(700, Math.round(r * 0.7)), ink, "center");
    ctx.restore();
  }
  function tile(s, cx, cy, sz, rot, a = 1, xk = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-sz / 2, -sz / 2, sz, sz, 10); pfill("#F3E7CF", 0.8);
    if (xk > 0) { ctx.strokeStyle = "rgba(217,71,43,0.55)"; ctx.lineWidth = 9; ctx.lineCap = "round"; const e = sz * 0.42 * clamp(xk);
      ctx.beginPath(); ctx.moveTo(-e, -e); ctx.lineTo(e, e); ctx.moveTo(e, -e); ctx.lineTo(-e, e); ctx.stroke(); }
    txt(s, 0, sz * 0.18, F.ui(700, Math.round(sz * 0.42)), C.ink, "center");
    ctx.restore();
  }
  function doc(cx, cy, w, h, rot, head, a = 1, hl = false) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 6); pfill(hl ? "#FFF7D6" : C.card, 0.9);
    tape(0, -h / 2, Math.min(110, w * 0.45), 0.05);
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
  // a paper card with a header band
  function panel(cx, cy, w, h, head, rot = 0, a = 1, band = C.ink, bg = C.card) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 16); pfill(bg, 1);
    tape(-w / 2 + 18, -h / 2 + 10, 90, -0.7);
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
    ctx.save(); ctx.globalAlpha *= clamp(a) * (mode === "off" ? 0.72 : 1); arrive(a, cx, cy);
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
  // ---------- props for this reel: hour dial, labelled rack, test icons, sealed envelope, key ----------
  // an hour dial with `m` minutes filled in red
  function dial(cx, cy, r, m, t, a = 1, label = "MIN OFFLINE") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 700 + r, 1.4));
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); pfill(C.ink, 1.3); ctx.beginPath(); ctx.arc(0, 0, r * 0.93, 0, 7); pfill(C.card, 0.2);
    const e = -Math.PI / 2 + (m / 60) * Math.PI * 2;
    if (m > 0.2) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.9, -Math.PI / 2, e); ctx.closePath(); pfill(C.red, 0.3, 0.12); }
    for (let i = 0; i < 60; i++) { const an = (i / 60) * Math.PI * 2 - Math.PI / 2, l = i % 5 ? 0.86 : 0.8; ctx.strokeStyle = i <= m ? "rgba(255,255,255,0.75)" : C.ink2; ctx.lineWidth = i % 5 ? 4 : 8; ctx.beginPath(); ctx.moveTo(Math.cos(an) * r * l, Math.sin(an) * r * l); ctx.lineTo(Math.cos(an) * r * 0.9, Math.sin(an) * r * 0.9); ctx.stroke(); }
    ctx.save(); ctx.rotate(Math.floor(t * 12) / 12 * 2.2); rr(-4, -r * 0.88, 8, r * 0.88, 4); pfill(C.yellow, 0.4, 0.04); ctx.restore();
    ctx.save(); ctx.rotate(e + Math.PI / 2); rr(-8, -r * 0.8, 16, r * 0.8, 8); pfill(C.ink, 0.5, 0.04); ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.52, 0, 7); pfill(C.card, 0.8);
    txt(String(Math.round(m)), 0, r * 0.14, F.title(Math.round(r * 0.6)), C.red, "center"); txt(label, 0, r * 0.32, F.title(Math.round(r * 0.135)), C.ink, "center");
    ctx.restore();
  }
  // a server rack with its own label; hot = 1 means it's down
  function rack(cx, cy, w, h, label, t, a = 1, hot = 0, body = C.ink) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 950 + cx, hot ? 5 : 1.4));
    rr(-w / 2, -h / 2, w, h, 16); pfill(hot ? "#5A2A22" : body === C.blue ? "#3E569C" : body, 1.1, 0.06);
    let p = Math.min(40, Math.round(w * 0.2)); while (p > 18 && measure(label, F.title(p)) > w - 30) p -= 1;
    txt(hot ? "OFFLINE" : label, 0, -h / 2 + 50, F.title(p), hot ? "#FFB3A3" : body === C.blue ? "#FFFFFF" : C.yellow, "center");
    ctx.translate(-cx, -cy); const n = Math.max(1, Math.floor((h - 74) / 62)); for (let i = 0; i < n; i++) server(cx, cy - h / 2 + 100 + i * 62, w - 36, t, i + Math.round(cx), 1, hot);
    ctx.restore();
  }
  // a payment message in an envelope; signed = wax seal
  function envelope(cx, cy, w, label, t, a = 1, signed = true) {
    if (a <= 0) return;
    const h = w * 0.62;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 720 + w, 2));
    rr(-w / 2, -h / 2, w, h, 8); pfill(signed ? C.card : "#E9DFD0", 0.9);
    ctx.lineWidth = 4; ctx.strokeStyle = C.creamDk; ctx.beginPath(); ctx.moveTo(-w / 2 + 4, -h / 2 + 4); ctx.lineTo(0, -h * 0.02); ctx.lineTo(w / 2 - 4, -h / 2 + 4); ctx.stroke();
    txt(label, 0, h * 0.38, F.title(Math.round(w * 0.17)), signed ? C.ink : C.red, "center");
    if (signed) { ctx.beginPath(); ctx.arc(0, -h * 0.1, w * 0.12, 0, 7); pfill(G, 0.5); check(0, -h * 0.1, w * 0.0026, "#FFFFFF", 1); }
    ctx.restore();
  }
  // a paper key
  function keyg(cx, cy, s, color, t, a = 1, rot = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(Math.min(a, 1.2), cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 740 + s, 2)); ctx.rotate(rot); ctx.scale(s, s);
    ctx.beginPath(); ctx.roundRect(-30, -13, 135, 26, 6); ctx.rect(62, 8, 16, 30); ctx.rect(86, 8, 16, 38); ctx.moveTo(-16, 0); ctx.arc(-66, 0, 50, 0, 7); ctx.moveTo(-48, 0); ctx.arc(-66, 0, 18, 0, 7, true); pfill(color, 0.9);
    ctx.beginPath(); ctx.arc(-66, 0, 18, 0, 7); ctx.fillStyle = C.card; ctx.fill();
    ctx.restore();
  }
  // small icon for each of the six tests
  function glyph(i, cx, cy, s, t, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    if (i === 0) { ctx.scale(1, 1); clock(0, 0, 42, t, 1, C.red, 4); }
    else if (i === 1) { arrow(-60, -16, 60, -16, t, 1, C.teal, true, 1.8); arrow(60, 22, -60, 22, t, 1, C.red, true, 1.8); }
    else if (i === 2) lens(-6, -6, 32, 1);
    else if (i === 3) { for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.ellipse(0, 28 - j * 26, 46, 15, 0, 0, 7); pfill(j % 2 ? C.lilac : C.blue, 0.4); } }
    else if (i === 4) keyg(4, 0, 0.62, C.yellow, t, 1, -0.2);
    else bell(0, 0, 1, t, C.red, 1, 0.6);
    ctx.restore();
  }
  const smallX = (x, y, k) => { ctx.save(); ctx.translate(x, y); ctx.scale(0.42, 0.42); cross(0, 0, 66, k); ctx.restore(); };
  // ---------- props kept from earlier reels: slot reels, round record, wallet, bet / undo slips ----------
  const SYM = [["7", C.red], ["BAR", C.ink], ["★", C.amber], ["◆", C.blue], ["♣", C.green], ["7", C.red]];
  // three slot reels in a paper frame. spin = 1 rolling, 0 stopped on `res`; ice = 0..1 frozen tint
  function reels(cx, cy, w, t, a = 1, spin = 1, res = [0, 0, 0], ice = 0) {
    if (a <= 0) return;
    const h = w * 0.52, cw = w * 0.27;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy);
    rr(-w / 2, -h / 2, w, h, 20); pfill(C.red, 1);
    for (let r = 0; r < 3; r++) {
      const x = (r - 1) * w * 0.305;
      ctx.save(); rr(x - cw / 2, -h * 0.4, cw, h * 0.8, 12); ctx.fillStyle = C.card; ctx.fill(); ctx.clip();
      const pos = spin > 0 ? (Math.floor(t * 24) / 24 * (7 + r * 1.3)) % 6 : 0, ch = h * 0.62;
      for (let j = -2; j < 3; j++) {
        const f = spin > 0 ? pos % 1 : 0, id = spin > 0 ? (((Math.floor(pos) - j + r * 2) % 6) + 6) % 6 : (((res[r] - j) % 6) + 6) % 6;
        const [s, col] = SYM[id]; txt(s, x, (j + f) * ch + cw * 0.27, F.title(Math.round(s === "BAR" ? cw * 0.46 : cw * 0.78)), col, "center");
      }
      if (ice > 0) { ctx.fillStyle = `rgba(150,190,225,${0.5 * ice})`; ctx.fillRect(x - cw / 2, -h / 2, cw, h); }
      ctx.restore();
    }
    ctx.fillStyle = "rgba(255,210,31,0.9)"; ctx.fillRect(-w / 2 + 8, -3, w - 16, 5);
    if (ice > 0) { ctx.strokeStyle = `rgba(255,255,255,${0.85 * ice})`; ctx.lineWidth = 4; [[-0.42, -0.4, -0.2, -0.1, -0.3, 0.2], [0.1, -0.42, 0.02, 0, 0.14, 0.38], [0.44, -0.2, 0.3, 0.05, 0.4, 0.4]].forEach((p) => { ctx.beginPath(); ctx.moveTo(p[0] * w, p[1] * h); ctx.lineTo(p[2] * w, p[3] * h); ctx.lineTo(p[4] * w, p[5] * h); ctx.stroke(); }); }
    ctx.restore();
  }
  // a bet or undo slip. state: "" | "ghost" (dashed, see-through)
  function slip(cx, cy, w, kind, id, t, a = 1, state = "", rot = 0) {
    if (a <= 0) return;
    const h = w * 0.56, col = kind === "UNDO" ? C.blue : C.yellow, gh = state === "ghost";
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 900 + w, gh ? 4 : 1.5)); ctx.rotate(rot);
    if (gh) ctx.globalAlpha *= 0.72;
    rr(-w / 2, -h / 2, w, h, 12); pfill(gh ? "#EDE9FA" : col, gh ? 0.4 : 1);
    if (gh) { ctx.setLineDash([14, 10]); ctx.lineWidth = 5; ctx.strokeStyle = C.ink2; rr(-w / 2, -h / 2, w, h, 12); ctx.stroke(); ctx.setLineDash([]); }
    const ink = kind === "UNDO" && !gh ? "#FFFFFF" : C.ink;
    txt(kind, 0, -h * 0.02, F.title(Math.round(w * 0.27)), ink, "center"); txt(id, 0, h * 0.33, F.ui(700, Math.round(w * 0.14)), ink, "center");
    ctx.restore();
  }
  // the player's wallet: balance card; bad tints it red
  function wallet(cx, cy, w, val, t, a = 1, bad = 0, sub = "the player's balance") {
    if (a <= 0) return;
    const h = w * 0.68;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 940, bad > 0.5 ? 5 : 1.5));
    rr(-w / 2, -h / 2, w, h, 22); pfill(C.teal, 1.1);
    rr(-w / 2 + 14, -h / 2 + h * 0.3, w - 28, h * 0.62, 14); pfill(bad > 0.5 ? "#FBE0D8" : C.card, 0.2, 0.05);
    txt("WALLET", 0, -h / 2 + h * 0.21, F.title(Math.round(w * 0.13)), "#FFFFFF", "center");
    txt(val, 0, h * 0.21, F.title(Math.round(w * 0.24)), bad > 0.5 ? C.red : C.ink, "center");
    txt(sub, 0, h * 0.355, F.ui(600, Math.max(19, Math.round(w * 0.062))), C.ink2, "center");
    ctx.restore();
  }
  // game server: tall rack box with blinking lights
  function gserver(cx, cy, w, h, t, a = 1, hot = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 950, 1.4)); 
    rr(-w / 2, -h / 2, w, h, 18); pfill(C.ink, 1.1, 0.06);
    txt("GAME SERVER", 0, -h / 2 + 52, F.title(Math.min(40, w * 0.15)), C.yellow, "center");
    ctx.translate(-cx, -cy); const n = Math.max(1, Math.floor((h - 86) / 64)); for (let i = 0; i < n; i++) server(cx, cy - h / 2 + 104 + i * 64, w - 44, t, i, 1, hot);
    ctx.restore();
  }
  // round record: ticket with rows; ks = progress of each row (0 hidden .. 1)
  function record(cx, cy, w, t, rows, ks, a = 1, rot = 0, head = "ROUND #77", band = C.ink) {
    if (a <= 0) return;
    const rh = 92, h = 76 + rows.length * rh + 14;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 960 + w, 1.2)); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 14); pfill(C.card, 1.1); tape(0, -h / 2 - 2, 120, 0.04);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, 68, [14, 14, 0, 0]); pfill(band, 0, 0.05); txt(head, 0, -h / 2 + 49, F.title(40), band === C.ink ? C.yellow : "#FFFFFF", "center");
    rows.forEach(([l, v, col], i) => {
      const y = -h / 2 + 76 + rh * (i + 0.5), k = clamp(ks[i]);
      ctx.fillStyle = C.creamDk; if (i) ctx.fillRect(-w / 2 + 24, y - rh / 2, w - 48, 3);
      txt(l, -w / 2 + 34, y + 14, F.ui(700, 36), C.ink2, "left");
      if (k > 0) { ctx.save(); ctx.translate(w / 2 - 34, y + 15); const s = lerp(1.6, 1, backOut(k)); ctx.scale(s, s); txt(v, 0, 0, F.title(44), col || C.ink, "right", k * 2); ctx.restore(); }
      else { ctx.setLineDash([8, 10]); ctx.lineWidth = 4; ctx.strokeStyle = C.creamDk; ctx.beginPath(); ctx.moveTo(w / 2 - 170, y + 10); ctx.lineTo(w / 2 - 34, y + 10); ctx.stroke(); ctx.setLineDash([]); }
    });
    ctx.restore();
  }
  // wifi signal glyph; off = 0..1 greys it and adds a cross
  function wifi(cx, cy, s, t, off = 0, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s); ctx.lineCap = "round"; ctx.lineWidth = 15;
    const lit = off > 0.5 ? 0 : 1 + Math.floor(t * 4) % 3;
    [26, 54, 82].forEach((r, i) => { ctx.beginPath(); ctx.arc(0, 40, r, Math.PI * 1.25, Math.PI * 1.75); ctx.strokeStyle = i < lit ? C.green : C.ink3; ctx.stroke(); });
    ctx.beginPath(); ctx.arc(0, 40, 11, 0, 7); ctx.fillStyle = off > 0.5 ? C.ink3 : C.green; ctx.fill();
    ctx.restore(); cross(cx, cy, 56 * s, off);
  }
  // a playing card
  function pcardFace(cx, cy, w, r, s, t, a = 1, rot = 0, back = false) {
    if (a <= 0) return;
    const h = w * 1.4, red = s === "♥" || s === "♦";
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 970 + cx, 1.3)); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 14); pfill(back ? C.blue : "#FFFFFF", 1);
    if (back) { ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,0.7)"; rr(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 8); ctx.stroke(); }
    else { txt(r, 0, 2, F.title(Math.round(w * 0.56)), red ? C.red : C.ink, "center"); txt(s, 0, h * 0.34, F.ui(700, Math.round(w * 0.4)), red ? C.red : C.ink, "center"); }
    ctx.restore();
  }
  function lens(cx, cy, r, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.save(); ctx.rotate(0.75); rr(r, -15, r * 1.2, 30, 12); pfill(C.ink2, 0.8); ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = "rgba(255,255,255,0.22)"; ctx.fill(); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  // slot phone: used in the hook, the show, the verdict
  function slotPhone(cx, cy, w, h, t, a, spin, ice, res, band, rot = 0) {
    phone(cx, cy, w, h, rot, a, (ww, hh) => {
      ctx.fillStyle = C.ink2; ctx.fillRect(-ww / 2, -hh / 2, ww, hh);
      txt("SLOT", 0, -hh * 0.3, F.title(Math.round(ww * 0.2)), C.yellow, "center");
      reels(0, -hh * 0.03, ww * 0.92, t, 1, spin, res, ice);
      ctx.save(); rr(-ww * 0.4, hh * 0.24, ww * 0.8, hh * 0.14, 20); pfill(ice > 0.5 ? C.ink3 : C.green, 0.4, 0.05); ctx.restore();
      if (ice > 0.5) loopArrow(-ww * 0.26, hh * 0.31, ww * 0.055, t, "#FFFFFF", 1, 5);
      txt(band, ice > 0.5 ? ww * 0.06 : 0, hh * 0.33, F.title(Math.round(ww * 0.11)), "#FFFFFF", "center");
    });
  }
  const mv = (k, x0, y0, x1, y1, arc = 0) => [lerp(x0, x1, inOut(k)), lerp(y0, y1, inOut(k)) - Math.sin(clamp(k) * Math.PI) * arc];
  const tk = (t, at, d = 0.3) => seg(t, at - 0.08, at - 0.08 + d);
  const G = C.green;

  // ---------- props for this reel: dice, suit stacks, mini decks, card orders ----------
  const SUITS = ["♠", "♥", "♦", "♣"];
  const isRed = (s) => s === "♥" || s === "♦";
  // a paper die showing n pips; rolling = changes face at 8 fps
  function die(cx, cy, s, n, t, a = 1, roll = 0, color = C.card, ink = C.ink) {
    if (a <= 0) return;
    const f = Math.floor(t * 8), m = roll > 0 ? 1 + Math.floor(rnd(f * 3.7 + cx) * 6) : n, r = roll > 0 ? (rnd(f * 5.1 + cx) - 0.5) * 0.5 : 0;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 60 + cx, 2)); ctx.rotate(r);
    rr(-s / 2, -s / 2, s, s, s * 0.18); pfill(color, 1);
    const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[m];
    P.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x * s * 0.26, y * s * 0.26, s * 0.085, 0, 7); ctx.fillStyle = ink; ctx.fill(); });
    ctx.restore();
  }
  // a growing stack of dealt cards for one suit; v = height in px, base = bottom y
  function suitStack(cx, base, w, v, suit, t, a = 1, hot = false) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    const n = Math.max(1, Math.floor(v / 24));
    for (let i = 0; i < n; i++) { rr(cx - w / 2 + (rnd(i * 2.3 + cx) - 0.5) * 12, base - 34 - i * 24, w, 34, 7); pfill(i % 2 ? "#FFFFFF" : (hot ? "#FBE0D8" : C.card2), 0.4, 0.05); }
    const y = base - n * 24 - w * 0.5;
    rr(cx - w / 2, y - w * 0.5, w, w * 1.05, 14); pfill("#FFFFFF", 0.9); if (hot) { ctx.lineWidth = 7; ctx.strokeStyle = C.red; ctx.stroke(); }
    txt(suit, cx, y + w * 0.3, F.ui(700, Math.round(w * 0.82)), isRed(suit) ? C.red : C.ink, "center");
    ctx.restore();
    return y - w * 0.5;
  }
  // three small cards side by side = one possible order
  const TRIO = [["Q", "♠"], ["K", "♥"], ["A", "♣"]];
  function order(cx, cy, w, ids, a = 1) {
    if (a <= 0) return;
    ids.forEach((id, i) => { const [r, s] = TRIO[id]; ctx.save(); ctx.globalAlpha *= clamp(a); rr(cx + (i - 1) * w * 1.08 - w / 2, cy - w * 0.7, w, w * 1.4, 7); pfill(id === 2 ? C.yellow : "#FFFFFF", 0.5); txt(r, cx + (i - 1) * w * 1.08, cy + 2, F.title(Math.round(w * 0.6)), isRed(s) ? C.red : C.ink, "center"); txt(s, cx + (i - 1) * w * 1.08, cy + w * 0.52, F.ui(700, Math.round(w * 0.5)), isRed(s) ? C.red : C.ink, "center"); ctx.restore(); });
  }
  function lock(cx, cy, s, a = 1, color = C.green) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s * lerp(1.5, 1, clamp(a)), s * lerp(1.5, 1, clamp(a)));
    ctx.lineWidth = 11; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, -16, 20, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-20, -17); ctx.lineTo(-20, 0); ctx.moveTo(20, -17); ctx.lineTo(20, 0); ctx.stroke();
    rr(-34, -6, 68, 52, 10); pfill(color, 0.7); ctx.beginPath(); ctx.arc(0, 18, 8, 0, 7); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.restore();
  }
  // a stack of cards seen from the front, fanned a little; skew = uneven
  function deck(cx, cy, w, t, a = 1, skew = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 81, skew > 0.5 ? 4 : 1.5));
    for (let i = 5; i >= 0; i--) { ctx.save(); ctx.translate(i * 9 + skew * (rnd(i * 3.1) - 0.5) * 60, -i * 9); ctx.rotate(skew * (rnd(i * 7.7) - 0.5) * 0.5); rr(-w / 2, -w * 0.7, w, w * 1.4, 14); pfill(i ? (i % 2 ? "#EFE9DC" : "#FFFFFF") : C.blue, 0.8); if (!i) { ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,0.75)"; rr(-w / 2 + 14, -w * 0.7 + 14, w - 28, w * 1.4 - 28, 8); ctx.stroke(); } ctx.restore(); }
    txt("♣", 0, w * 0.26, F.ui(700, Math.round(w * 0.7)), "#FFFFFF", "center"); ctx.restore();
  }
  const ribbon = (s, y, px, bg, k, ink = "#FFFFFF", x = 520, rot = -0.015) => strip(s, x, y, px, ink, bg, rot, k, F.title(px));

  // ---------- scenes (one per voice line, drawn for the full stage y 350-1400) ----------
  const scenes = [
    // 0: hook — four suit stacks grow from frame 0; clubs stays short
    (t, S) => {
      const g = lerp(0.7, 1, inOut(seg(t, 0, 1.3))), wob = 6 * Math.sin(Math.floor(t * 12) * 0.9), few = pop(t, Q.few0 - 0.08, 0.3);
      ctx.fillStyle = C.creamDk; ctx.fillRect(90, 1160, 860, 10);
      SUITS.forEach((s, i) => suitStack(190 + i * 220, 1158, 180, (i === 3 ? 270 : 500) * g + (i === 3 ? 0 : wob), s, t, 1, i === 3));
      if (few > 0) { ctx.save(); ctx.setLineDash([16, 12]); ctx.lineWidth = 6; ctx.strokeStyle = C.red; rr(762, 505, 176, 170, 14); ctx.globalAlpha = clamp(few); ctx.stroke(); ctx.restore(); title("?", 850, 640, 130, C.yellow, "center", few); }
      SUITS.forEach((s, i) => txt(["SPADES", "HEARTS", "DIAMONDS", "CLUBS"][i], 190 + i * 220, 1212, F.title(40), i === 3 ? C.red : C.ink, "center"));
      const rk = pop(t, Q.clubs0 - 0.35, 0.3); if (rk <= 0) flow3(t, 1295, 1); ribbon("TOO FEW CLUBS", 1300, 100, C.red, rk);
      strip("example, not to scale · the site says “slightly less often”", 520, 1385, 24, C.ink2, "#FFF7D6", 0, 1, F.ui(600, 24));
    },
    // 1: promise — dice into code into a deck that tips over; then a lens hunting through a table of cards
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.35), un = tk(t, Q.deck1, 0.3), nk = Math.max(0, pop(t, Q.never1 - 0.15, 0.35));
      pcard(230, 600, 320, 380, -0.012, "#DDEBDD", 20, a); txt("RANDOM", 230, 475, F.title(58), C.ink, "center", a); die(165, 600, 120, 5, t, a, 1); die(300, 680, 120, 3, t + 0.4, a, 1);
      arrow(400, 600, 560, 600, t, a, C.ink2, true, 2);
      pcard(760, 600, 370, 380, 0.012, un > 0.5 ? "#FBE0D8" : C.card, 20, Math.max(a, 0)); txt(un > 0.5 ? "UNFAIR" : "DECK", 760, 475, F.title(58), un > 0.5 ? C.red : C.ink, "center", a); deck(735, 640, 150, t, a, un);
      const N = 24, sx = 540 + 360 * Math.sin((t - S.t0) * 1.15 + 3.6), sy = 1095 + 80 * Math.cos((t - S.t0) * 2.3);
      for (let i = 0; i < N; i++) { const x = 150 + (i % 8) * 106, y = 930 + Math.floor(i / 8) * 150, k = pop(t, S.t0 + 0.15 + i * 0.03, 0.3), s = SUITS["012021010321201102021301"[i]]; pcard(x, y, 88, 126, (rnd(i) - 0.5) * 0.1, "#FFFFFF", 10, k); txt(s, x, y + 22, F.ui(700, 66), isRed(s) ? C.red : C.ink, "center", k); }
      lens(sx, sy, 90, a);
      ribbon("WOULD YOU NOTICE?", 1335, 92, C.red, nk);
    },
    // 2: the statement — notice card, clubs line, tournaments vs cash games
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.35), bk = tk(t, Q.bug2, 0.3), ck = pop(t, Q.clubs2 - 0.12, 0.3), tk2 = Math.max(0, pop(t, Q.tour2 - 0.15, 0.35)), ca = Math.max(0, pop(t, Q.cash2 - 0.15, 0.35)), ok = tk(t, Q.aff2, 0.3);
      panel(520, 640, 860, 520, "GAME INTEGRITY UPDATE", -0.008, a, C.ink);
      txt("WPT GLOBAL", 130, 533, F.title(68), C.ink, "left", a); strip("29 DEC 2026", 800, 505, 44, C.ink, C.yellow, 0.02, pop(t, Q.dec2 - 0.08, 0.3), F.title(44));
      ctx.save(); ctx.globalAlpha = clamp(a); if (t > Q.clubs2) { const hk = seg(t, Q.clubs2, Q.clubs2 + 1.6); ctx.fillStyle = "#FFE27A"; ctx.fillRect(125, 582, 790 * clamp(hk * 2), 62); ctx.fillRect(125, 650, 560 * clamp(hk * 2 - 1), 62); } ctx.restore();
      txt("“…a certain suit (clubs) being dealt", 130, 628, F.ui(700, 45), C.ink, "left", a); txt("slightly less often than the", 130, 696, F.ui(700, 45), C.ink, "left", a); txt("other suits.”", 130, 764, F.ui(700, 45), C.ink, "left", a);
      SUITS.forEach((s, i) => { const x = 180 + i * 125; txt(s, x, 872 + (i === 3 ? 10 * ck : 0), F.ui(700, i === 3 ? 100 - 26 * ck : 100), isRed(s) ? C.red : C.ink, "center", a); });
      stamp("BUG", 790, 810, C.red, bk, -0.12, 90);
      SRC("WPT Global on X · PokerNews", 520, 935, a);
      svc(300, 1130, 400, 270, "", null, t > Q.tour2 ? "hot" : "on", t, Math.max(a, 0), 3); txt("TOURNAMENTS", 300, 1090, F.title(62), t > Q.tour2 ? C.red : C.ink, "center", a); if (tk2 > 0) { cross(300, 1175, 44, tk2); } else loopArrow(300, 1175, 36, t, C.amber, a, 4);
      if (ca > 0) { svc(740, 1130, 400, 270, "", null, "on", t, ca, 4); txt("CASH GAMES", 740, 1090, F.title(62), C.ink, "center", ca); check(740, 1175, 1.35, G, ok); if (ok <= 0) loopArrow(740, 1175, 36, t, C.amber, ca, 4); }
      else deck(740, 1130, 150, t, a, 0);
      if (ok > 0) ribbon("NOT AFFECTED", 1325, 62, G, pop(t, Q.aff2 - 0.2, 0.3), "#FFFFFF", 740); if (tk2 > 0) ribbon("SHUFFLE BUG", 1325, 62, C.red, tk2, "#FFFFFF", 300, 0.012);
    },
    // 3: what fair means — 4 rows of 13, then one in four
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.3), on = Math.max(0, pop(t, Q.over3 - 0.15, 0.35)), fk = pop(t, Q.four3 - 0.3, 0.3);
      const R = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
      SUITS.forEach((s, r) => R.forEach((v, i) => { const k = t < Q.thir3 - 0.1 ? (i < 4 ? pop(t, S.t0 + 0.02 + i * 0.04 + r * 0.03, 0.25) : pop(t, S.t0 + 0.3 + i * 0.05 + r * 0.05, 0.25)) : 1; const x = 128 + i * 65, y = 440 + r * 122, up = t > Q.thir3 && Math.floor((t - Q.thir3) * 16) === i ? 14 : 0; pcard(x, y - up, 60, 108, (rnd(i + r * 13) - 0.5) * 0.06, "#FFFFFF", 7, k, 0.6); txt(v, x, y - up - 2, F.title(36), isRed(s) ? C.red : C.ink, "center", k); txt(s, x, y - up + 42, F.ui(700, 38), isRed(s) ? C.red : C.ink, "center", k); }));
      ribbon("13 OF EACH SUIT", 918, 66, C.ink, pop(t, Q.thir3 - 0.05, 0.3) * clamp(1 - 0));
      if (on <= 0) deck(520, 1160, 170, t, a, 0);
      else { SUITS.forEach((s, i) => { const x = 190 + i * 220, hot = i === 3 && t > Q.one3; pcard(x, 1090 - (hot ? 12 : 0), 190, 236, (i - 1.5) * 0.015, hot ? C.yellow : "#FFFFFF", 16, on); txt(s, x, 1125 - (hot ? 12 : 0), F.ui(700, 150), isRed(s) ? C.red : C.ink, "center", on); txt("25%", x, 1190 - (hot ? 12 : 0), F.title(50), C.ink, "center", on); });
        ribbon("1 IN 4 IS A CLUB", 1320, 112, C.red, fk); if (fk <= 0) flow3(t, 1310, on); }
    },
    // 4: the two parts — generator feeds code, code feeds the deck
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.35), gk = tk(t, Q.gen4, 0.3), dk = Math.max(0, pop(t, Q.code4 - 0.3, 0.35)), fk = Math.max(0, pop(t, Q.turns4 - 0.1, 0.35)), done = tk(t, Q.deck4, 0.3);
      panel(520, 540, 860, 340, "RANDOM NUMBER GENERATOR", -0.006, a, C.teal); stepBadge(1, 120, 385, true, a);
      die(200, 575, 140, 4, t, a, 1, C.yellow); die(360, 575, 140, 2, t + 0.3, a, 1, "#FFFFFF");
      for (let i = 0; i < 4; i++) txt(String(100 + Math.floor(rnd(Math.floor(t * 10) + i * 17) * 899)), 480 + i * 115, 595, F.title(62), i % 2 ? C.red : C.ink, "left", a);
      txt("the digital dice", 690, 665, F.ui(700, 36), C.ink2, "center", pop(t, Q.dice4 - 0.4, 0.3));
      arrow(520, 725, 520, 815, t, a, C.ink2, true, 2.2);
      if (dk > 0) { panel(520, 940, 860, 230, "SHUFFLE CODE", 0.006, dk, C.ink); stepBadge(2, 120, 845, true, dk); const ln = ["take number", "pick a card", "place it", "repeat"], cur = Math.floor(t * 3) % 4; ln.forEach((s, i) => { rr(115 + i * 206, 910, 192, 100, 14); pfill(i === cur ? C.yellow : C.card2, 0.4); txt(s, 211 + i * 206, 972, F.ui(700, 29), C.ink, "center", dk); }); }
      else { deck(520, 1090, 190, t, a, 0); }
      if (dk > 0 && fk <= 0) deck(520, 1230, 125, t, dk, 0);
      if (fk > 0) { arrow(520, 1062, 520, 1130, t, fk, C.ink2, true, 2.2); for (let i = 0; i < 6; i++) { const k = pop(t, Q.turns4 + i * 0.16, 0.28), [r, s] = [["A", "♠"], ["7", "♥"], ["K", "♣"], ["4", "♦"], ["J", "♣"], ["9", "♥"]][i]; pcardFace(155 + i * 146, 1265 + (Math.floor(t * 4) % 6 === i ? -14 : 0), 132, r, s, t, k, (i - 2.5) * 0.02); } }
    },
    // 5: the turn — perfect dice, uneven deck
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.35), pk = tk(t, Q.perf5, 0.3), d = Math.max(0, pop(t, Q.deck5 - 0.25, 0.35)), u = tk(t, Q.uneven5, 0.3);
      pcard(520, 570, 860, 370, -0.01, "#DDEBDD", 22, a); die(230, 570, 200, 6, t, a, 1, "#FFFFFF"); die(470, 570, 200, 5, t + 0.5, a, 1, C.yellow); check(790, 570, 2.6, G, pk); if (pk <= 0) loopArrow(790, 570, 66, t, C.amber, a, 5);
      arrow(520, 775, 520, 870, t, a, u > 0.3 ? C.red : C.ink2, true, 2.4);
      if (d > 0) { SUITS.forEach((s, i) => suitStack(190 + i * 220, 1230, 160, [170, 190, 170, lerp(170, 50, u)][i], s, t, d, i === 3 && u > 0.3)); }
      else deck(520, 1060, 190, t, a, 0);
      ribbon("UNEVEN DECK", 1325, 118, C.red, pop(t, Q.uneven5 - 0.12, 0.3)); if (u <= 0) exampleTag(300, 820, d); else exampleTag(300, 820, 1);
    },
    // 6: a classic bug — three cards, swap each with any position
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.35), cl = Math.max(0, pop(t, Q.classic6 - 0.3, 0.35)), c3 = Math.max(0, pop(t, Q.three6 - 0.25, 0.35)), sw = t - Q.swap6;
      if (cl <= 0) { panel(520, 720, 820, 540, "WPT GLOBAL'S CAUSE", -0.01, a, C.ink); title("?", 520, 800, 270, C.yellow, "center", a); stamp("NOT PUBLISHED", 520, 905, C.red, tk(t, Q.said6 - 0.1, 0.3), -0.05, 84); spark(170, 1120, 50, t, C.red, a); spark(880, 1120, 40, t, C.yellow, a); die(520, 1190, 170, 4, t, a, 1); return; }
      strip("WPT Global hasn't published its cause · this is a textbook example", 520, 395, 29, C.ink, "#FFF7D6", 0, cl, F.ui(700, 29));
      const X = [210, 520, 830];
      X.forEach((x, i) => { ctx.save(); ctx.globalAlpha = clamp(cl) * 0.9; ctx.setLineDash([16, 12]); ctx.lineWidth = 5; ctx.strokeStyle = C.ink3; rr(x - 135, 560, 270, 380, 18); ctx.stroke(); ctx.restore(); strip("POSITION " + (i + 1), x, 985, 42, C.ink, C.card, 0, cl, F.title(42)); });
      // swap sequence: (step, i<->j)
      const seqs = [[0, 2], [1, 0], [2, 1], [0, 1], [1, 2], [2, 0]], step = sw < 0 ? -1 : Math.min(5, Math.floor(sw / 0.55)); const at = [0, 1, 2]; // at[pos] = card id
      for (let k = 0; k < step; k++) { const [i, j] = seqs[k];[at[i], at[j]] = [at[j], at[i]]; }
      const pr = step < 0 ? 0 : clamp((sw - step * 0.55) / 0.4), cur = step >= 0 ? seqs[step] : null;
      at.forEach((id, pos) => { let to = pos, arc = 0; if (cur && pos === cur[0]) { to = cur[1]; arc = 90; } else if (cur && pos === cur[1]) { to = cur[0]; arc = -60; } const [x, y] = mv(pr, X[pos], 750, X[to], 750, arc); pcardFace(x, y, 240, TRIO[id][0], TRIO[id][1], t + pos, Math.max(c3, 0) , (pos - 1) * 0.02); });
      if (c3 <= 0) deck(520, 760, 190, t, cl, 0);
      ribbon("SWAP EACH CARD…", 1110, 82, C.ink, pop(t, Q.swap6 - 0.08, 0.3)); ribbon("…WITH ANY POSITION", 1230, 92, C.red, pop(t, Q.any6 - 0.12, 0.3), "#FFFFFF", 520, 0.012);
      if (t > Q.any6 - 0.1) { [0, 1, 2].forEach((i) => die(360 + i * 160, 1345, 84, i + 1, t + i, 1, 1, i === 1 ? C.yellow : "#FFFFFF")); } else die(520, 1310, 130, 3, t, cl, 1);
    },
    // 7: 27 paths drop into six orders: 5 5 5 4 4 4; then who lands on top
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.3), dv = Math.max(0, pop(t, Q.div7 - 0.1, 0.3)), of = tk(t, Q.often7, 0.3), top = inOut(seg(t, Q.one7 - 0.2, Q.one7 + 0.25));
      const ORD = [[[1, 2, 0], 5], [[1, 0, 2], 5], [[0, 2, 1], 5], [[2, 0, 1], 4], [[2, 1, 0], 4], [[0, 1, 2], 4]];
      ctx.save(); ctx.globalAlpha = 1 - top;
      if (top < 1) {
        let n = 0; const T0 = S.t0 + 0.1, tot = Math.max(1.2, Q.six7 + 0.5 - T0);
        ORD.forEach(([ids, c], b) => { const x = 140 + b * 152, hot = of > 0.3 && c === 5; rr(x - 68, 550, 136, 580, 16); ctx.save(); ctx.globalAlpha *= clamp(a); pfill(hot ? "#FBE0D8" : C.card2, 0.7); ctx.restore();
          order(x, 1205, 42, ids, pop(t, Q.six7 - 0.3 + b * 0.06, 0.3));
          for (let j = 0; j < c; j++) { const idx = j * 6 + b, at = T0 + (idx / 30) * tot, k = seg(t, at, at + 0.35); if (k <= 0) continue; n++; const y = lerp(400, 1080 - j * 98, k * k); ctx.save(); ctx.translate(...boil(t, idx, 2)); coin(x, y, 43, "", hot && j === 4 ? C.red : C.yellow, C.ink, 1); ctx.restore(); }
          if (n && t > Q.div7 - 0.3) txt(String(c), x, 618, F.title(58), hot ? C.red : C.ink, "center", tk(t, Q.div7 - 0.3 + b * 0.05, 0.25)); });
        strip(n + " PATHS", dv > 0 ? 250 : 520, 450, 88, "#FFFFFF", C.ink, -0.02, a, F.title(88)); if (dv > 0) strip("27 ÷ 6 = 4.5", 690, 450, 88, "#FFFFFF", C.red, 0.015, dv, F.title(88));
        ribbon("SOME COME UP MORE", 1325, 92, C.red, pop(t, Q.often7 - 0.35, 0.3)); if (t < Q.often7 - 0.35) ribbon("6 POSSIBLE ORDERS", 1325, 84, C.ink, pop(t, Q.six7, 0.3));
      }
      ctx.restore();
      if (top > 0) { ctx.save(); ctx.globalAlpha = top;
        strip("WHO LANDS ON TOP? (OUT OF 27)", 520, 430, 58, "#FFFFFF", C.ink, -0.01, 1, F.title(58));
        [[1, 10], [0, 9], [2, 8]].forEach(([id, v], i) => { const x = 210 + i * 310, k = pop(t, Q.one7 - 0.1 + i * 0.1, 0.35), hot = id === 2, h = v * 34 * inOut(seg(t, Q.one7, Q.one7 + 0.8)); rr(x - 110, 960 - h, 220, h + 30, 12); pfill(hot ? C.red : C.teal, 0.8); title(String(v), x, 960 - 20, 120, "#FFFFFF", "center", k); pcardFace(x, 1120, 180, TRIO[id][0], TRIO[id][1], t + i, k, (i - 1) * 0.03); });
        ctx.setLineDash([18, 12]); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(90, 960 - 306); ctx.lineTo(950, 960 - 306); ctx.stroke(); ctx.setLineDash([]); strip("fair share: 9", 830, 610, 36, C.ink, C.yellow, 0, 1, F.ui(700, 36));
        ribbon("LESS THAN ITS SHARE", 1325, 92, C.red, pop(t, Q.share7 - 0.6, 0.3)); ctx.restore(); }
    },
    // 8: the fix — placed cards are locked: 3 x 2 x 1 = six equal paths
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.35), l1 = tk(t, Q.placed8, 0.3), l2 = tk(t, Q.alone8 - 0.2, 0.3), l3 = tk(t, Q.alone8 + 0.35, 0.3), six = Math.max(0, pop(t, Q.six8 - 0.2, 0.35)), od = tk(t, Q.ord8 - 0.05, 0.4), fk = pop(t, Q.fair8 - 0.15, 0.3);
      const X = [210, 520, 830], L = [l1, l2, l3];
      X.forEach((x, i) => { const free = L[i] <= 0, y = 565 + (free ? 12 * Math.sin(Math.floor(t * 12) * 0.8 + i * 2) : 0); pcardFace(x, y, 220, TRIO[[2, 0, 1][i]][0], TRIO[[2, 0, 1][i]][1], t + i, a, free ? (i - 1) * 0.04 : 0); if (!free) { ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = G; rr(x - 114, 565 - 158, 228, 316, 16); ctx.stroke(); ctx.restore(); lock(x + 82, 435, 0.95, L[i]); } });
      strip(l1 <= 0 ? "PLACE ONE" : "LOCKED = DON'T TOUCH", 520, 785, 60, "#FFFFFF", l1 <= 0 ? C.ink : G, -0.01, a, F.title(60));
      if (six > 0) {
        strip("3 × 2 × 1 = 6 PATHS", 520, 890, 64, C.ink, C.yellow, 0.01, six, F.title(64));
        [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].forEach((ids, b) => { const x = 140 + b * 152; rr(x - 68, 960, 136, 130, 16); ctx.save(); ctx.globalAlpha = clamp(six); pfill(fk > 0 ? "#DDEBDD" : C.card2, 0.6); ctx.restore(); const k = seg(t, Q.six8 + b * 0.1, Q.six8 + 0.35 + b * 0.1); if (k > 0) coin(x, lerp(955, 1025 + boil(t, b, 4)[1], k * k), 44, "1", G, "#FFFFFF", clamp(k * 3)); order(x, 1155, 42, ids, clamp(od)); });
        ribbon("EVERY ORDER, EQUAL CHANCE", 1310, 80, G, fk);
      } else { [0, 1, 2].forEach((i) => { const left = 3 - i, on = i === 0 || L[i - 1] > 0; pcard(X[i], 1070, 270, 360, (i - 1) * 0.012, on ? C.card : C.card2, 18, a); title(String(left), X[i], 1130, 190, on ? C.yellow : "#FFFFFF", "center", clamp(a) * (on ? 1 : 0.55)); txt(left === 1 ? "choice left" : "choices", X[i], 1205, F.ui(700, 40), C.ink2, "center", a); if (i < 2) txt("×", X[i] + 155, 1105, F.ui(700, 110), C.ink, "center", a); }); }
      strip("Fisher–Yates shuffle", 520, 1385, 26, C.ink2, C.card, 0, a, F.ui(600, 26));
    },
    // 9: could you spot it — 25 vs 24, a hand counter, then the site's full view
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.35), sy = Math.max(0, pop(t, Q.say9 - 0.12, 0.35)), p24 = tk(t, Q.p24, 0.3), nd = Math.max(0, pop(t, Q.need9 - 0.15, 0.35)), st = inOut(seg(t, Q.site9 - 0.15, Q.site9 + 0.3)), ct = tk(t, Q.count9, 0.3);
      if (st < 1) { ctx.save(); ctx.translate(-W * st, 0);
        if (sy <= 0) { ctx.beginPath(); ctx.ellipse(520, 840, 420, 270, 0, 0, 7); ctx.save(); ctx.globalAlpha *= clamp(a); pfill("#6E3B24", 1); ctx.beginPath(); ctx.ellipse(520, 840, 375, 228, 0, 0, 7); pfill(G, 0.3); ctx.restore(); [["10", "♣"], ["K", "♥"], ["3", "♦"], ["8", "♠"], ["Q", "♥"]].forEach(([r, s], i) => pcardFace(250 + i * 135, 800, 118, r, s, t, pop(t, S.t0 + 0.05 + i * 0.12, 0.3), (i - 2) * 0.02)); pcardFace(455, 1130, 150, "A", "♣", t, a, -0.08); pcardFace(600, 1130, 150, "J", "♣", t, a, 0.08); ribbon("YOUR SEAT", 1300, 72, C.ink, a); }
        else {
          pcard(300, 570, 400, 370, -0.015, C.card, 20, sy); txt("FAIR", 300, 450, F.title(56), C.ink2, "center", sy); title("25%", 300, 635, 160, "#FFFFFF", "center", sy); txt("of cards are ♣", 300, 715, F.ui(700, 36), C.ink2, "center", sy);
          pcard(745, 570, 400, 370, 0.015, p24 > 0 ? "#FBE0D8" : C.card, 20, sy); txt("BUGGY", 745, 450, F.title(56), C.red, "center", sy); title(p24 > 0 ? "24%" : "25%", 745, 635, 160, C.yellow, "center", sy); txt("of cards are ♣", 745, 715, F.ui(700, 36), C.ink2, "center", sy); exampleTag(880, 405, sy);
          const c = 3800 * inOut(seg(t, Q.need9, Q.h3800 + 0.35)); if (nd > 0) { panel(520, 1030, 860, 430, "HANDS YOU'D NEED TO SEE", 0.005, nd, C.ink); title(c >= 3799 ? "~3,800" : Math.floor(c).toLocaleString("en-US"), 520, 1110, 205, C.yellow, "center", nd); for (let i = 0; i < 20; i++) { rr(125 + i * 40, 1175, 32, 44, 5); pfill(i < (c / 3800) * 20 ? C.red : C.card2, 0.3); } SRC("GlobalPokerSites · our own check (7 cards a hand)", 520, 1310, nd); }
          else { for (let i = 0; i < 7; i++) pcardFace(150 + i * 123, 1030 + (Math.floor(t * 5) % 7 === i ? -16 : 0), 112, ["9", "2", "K", "5", "J", "7", "A"][i], SUITS[(i * 3) % 4], t, sy, (i - 3) * 0.02); ribbon("LOOKS THE SAME, HAND BY HAND", 1230, 62, C.ink, sy); }
        } ctx.restore(); }
      if (st > 0) { ctx.save(); ctx.translate(W * (1 - st), 0); rack(520, 560, 460, 330, "THE SITE", t, 1, 0); const f = Math.floor((t - Q.site9) * 14);
        for (let i = 0; i < 40; i++) { const x = 135 + (i % 10) * 86, y = 830 + Math.floor(i / 10) * 100, s = SUITS[Math.floor(rnd(i * 9.1 + 1) * 4)], on = i < f * 2; rr(x - 36, y - 44, 72, 88, 8); pfill(on && s === "♣" ? C.yellow : "#FFFFFF", 0.4); txt(s, x, y + 20, F.ui(700, 56), isRed(s) ? C.red : C.ink, "center", on ? 1 : 0.35); }
        ribbon("SEES AND COUNTS EVERY CARD", 1300, 76, G, pop(t, Q.count9 - 0.1, 0.3)); ctx.restore(); }
    },
    // 10: what happens now — fixed, review, $600K for bot games, nothing announced for the shuffle
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.35), fx = tk(t, Q.fixed10, 0.3), rv = tk(t, Q.rev10, 0.3), py = Math.max(0, pop(t, Q.pay10 - 0.2, 0.35)), bt = Math.max(0, pop(t, Q.bots10 - 0.5, 0.35)), nt = tk(t, Q.not10, 0.3);
      panel(520, 530, 860, 330, "WPT GLOBAL SAYS", -0.006, a, C.ink);
      [["Shuffle bug fixed", fx, G], ["Full review to come", rv, C.amber]].forEach(([s, k, col], i) => { const y = 505 + i * 110; txt(s, 230, y + 18, F.title(66), C.ink, "left", a); rr(125, y - 38, 76, 76, 14); pfill(C.card2, 0.4); if (i === 0) check(165, y, 1, G, k); else if (k > 0) loopArrow(163, y, 22, t, C.amber, 1, 3); if (k <= 0) loopArrow(163, y, 20, t, C.ink3, 0.6 * clamp(a), 2); });
      SRC("WPT Global on X · PokerNews · 29 Dec 2026", 520, 735, a);
      if (py <= 0) { [0, 1, 2, 3].forEach((i) => pcardFace(190 + i * 220, 1010, 190, ["A", "K", "Q", "J"][i], SUITS[(i + Math.floor(t * 3)) % 4], t, a, (i - 1.5) * 0.04)); ribbon("“THE BUG HAS BEEN RESOLVED”", 1240, 62, C.ink, a); }
      else { title("~$600,000", 520, 938, 165, C.yellow, "center", py, 860);
        const y = 1130; if (bt > 0) { pcard(300, y, 410, 270, -0.01, "#DDEBDD", 18, bt); txt("GAMES VS", 300, y - 50, F.title(52), C.ink, "center", bt); txt("SUSPECTED BOTS", 300, y + 14, F.title(52), C.ink, "center", bt); check(300, y + 80, 1, G, bt); arrow(430, 950, 330, 985, t, bt, G, true, 2); }
        if (nt > 0) { pcard(740, y, 410, 270, 0.01, "#FBE0D8", 18, pop(t, Q.not10 - 0.05, 0.3)); txt("THE SHUFFLE", 740, y - 50, F.title(58), C.red, "center", nt); txt("no payout announced", 740, y + 4, F.ui(700, 34), C.ink, "center", nt); smallX(740, y + 75, nt); }
        if (bt <= 0) for (let i = 0; i < 5; i++) coin(200 + i * 160, 1130 + boil(t, i, 10)[1], 66, "$", i % 2 ? C.amber : C.yellow, C.ink, pop(t, Q.pay10 + i * 0.08, 0.3));
        SRC("WPT Global · Somuchpoker · GlobalPokerSites", 520, 1345, bt); }
    },
    // 11: verdict — dice crossed out as proof; a tally counts every suit
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.35), no = tk(t, Q.dont11, 0.3), tl = Math.max(0, pop(t, Q.some11 - 0.2, 0.35)), c = seg(t, Q.some11, Q.count11 + 0.7);
      pcard(520, 510, 860, 270, -0.008, C.card, 20, a); die(210, 510, 160, 5, t, a, 1, C.yellow); die(390, 510, 160, 2, t + 0.4, a, 1, "#FFFFFF"); txt(no > 0 ? "≠" : "=", 540, 550, F.title(130), no > 0 ? C.red : C.ink, "center", a); txt("FAIR", 775, 565, F.title(150), no > 0.5 ? C.ink3 : C.ink, "center", a);
      if (tl > 0) { panel(520, 960, 860, 520, "COUNT THE CARDS", 0.006, tl, C.teal); SUITS.forEach((s, i) => { const y = 805 + i * 102, v = Math.min(1, c * 1.15); txt(s, 160, y + 30, F.ui(700, 84), isRed(s) ? C.red : C.ink, "center", tl); rr(225, y - 26, 560, 54, 10); pfill(C.card2, 0.2); rr(225, y - 26, Math.max(20, 560 * v), 54, 10); pfill(i === 3 ? G : C.blue, 0.4); txt((25 * v).toFixed(0) + "%", 810, y + 18, F.title(52), C.ink, "left", tl); }); lens(lerp(260, 760, (Math.sin(t * 1.9) + 1) / 2), 1095, 66, tl); ribbon("RANDOM IN ≠ FAIR OUT", 1325, 88, C.red, pop(t, Q.count11, 0.3)); }
      else deck(520, 980, 220, t, a, 1);
    },
    // 12: CTA — the question to ask, the lab rule, save + comment chips
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.35), ak = Math.max(0, pop(t, Q.ask12 - 0.15, 0.35)), sk = pop(t, Q.save12 - 0.12, 0.35), ck = pop(t, Q.would12 - 0.1, 0.35);
      panel(520, 640, 860, 520, "ASK SUPPORT", -0.006, a, C.ink);
      if (ak > 0) { ctx.save(); arrive(ak, 540, 560); ctx.globalAlpha = clamp(ak); rr(180, 470, 730, 190, 34); pfill(C.blue, 0.7); ctx.restore(); txt("Who tests your shuffle,", 545, 550, F.ui(700, 52), "#FFFFFF", "center", ak); txt("not just the random numbers?", 545, 618, F.ui(700, 44), "#FFFFFF", "center", ak); }
      else [0, 1, 2, 3].forEach((i) => pcardFace(205 + i * 210, 650, 180, ["A", "K", "Q", "J"][i], SUITS[(i + Math.floor(t * 4)) % 4], t, a, (i - 1.5) * 0.04));
      if (ak > 0) { rr(130, 720, 270, 100, 34); ctx.save(); ctx.globalAlpha = clamp(ak); pfill(C.card2, 0.5); ctx.restore(); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(205 + i * 60, 770 - (Math.floor(t * 6) % 3 === i ? 12 : 0), 15, 0, 7); ctx.fillStyle = C.ink2; ctx.fill(); } }
      doc2(520, 1000, t, a);
      ctx.save(); ctx.globalAlpha = clamp(sk); arrive(Math.max(sk, 0), 300, 1190); ctx.translate(300, 1190); ctx.rotate(-0.03); rr(-200, -54, 400, 108, 54); pfill(C.yellow, 1); bookmark(-130, 0, 1.4); txt("SAVE THIS", 30, 16, F.ui(700, 44), C.ink, "center"); ctx.restore();
      const s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.globalAlpha = clamp(ck); ctx.translate(520, 1325); ctx.rotate(0.012); ctx.scale(s, s); rr(-395, -54, 790, 108, 54); pfill(C.card, 1); txt("💬 WOULD YOU HAVE NOTICED?", 0, 15, F.ui(700, 46), C.red, "center"); ctx.restore();
      txt("18+ · educational, not gambling advice", 735, 1198, F.ui(500, 24), C.ink2, "center", a);
    },
    // 13: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 760, 290, "TOO FEW ♣", "COUNT THE CARDS", t, p, 130);
      spark(190, 500, 54, t, C.yellow, p); spark(890, 1030, 42, t, C.yellow, p); spark(210, 1040, 30, t, C.yellow, p);
      strip("Follow for one of these every day", 540, 1230, 50, C.ink, C.card, -0.015, seg(t, S.t0 + 0.25, S.t0 + 0.6), F.ui(700, 50));
    }
  ];
  // cards streaming past (scene 3, before the 1-in-4 ribbon)
  function flow3(t, y, a) { for (let i = 0; i < 9; i++) { const ph = (t * 0.35 + i / 9) % 1, s = SUITS[(i * 3) % 4], x = lerp(100, 940, ph), al = a * clamp(Math.sin(ph * Math.PI) * 4); pcard(x, y, 74, 104, 0, "#FFFFFF", 8, al, 0.5); txt(s, x, y + 20, F.ui(700, 58), isRed(s) ? C.red : C.ink, "center", al); } }
  // the test-lab rule, quoted from the published standard
  function doc2(cx, cy, t, a) { pcard(cx, cy, 860, 170, 0.008, "#FFF7D6", 14, a); txt("Lab standard GLI-19: test the outcomes", cx, cy - 28, F.ui(700, 38), C.ink, "center", a); txt("“after scaling, shuffling, or other mapping”", cx, cy + 22, F.ui(700, 36), C.red, "center", a); txt("Source: GLI-19 v3.0, section 3.2.2", cx, cy + 62, F.ui(500, 24), C.ink2, "center", a); }
  const STAGE_DY = 0, MID = 875;
  const VIG = (function () { const g = ctx.createRadialGradient(540, 860, 420, 540, 900, 1250); g.addColorStop(0, "rgba(40,20,10,0)"); g.addColorStop(1, "rgba(40,20,10,0.30)"); return g; })();
  function render(time) {
    const t = clamp(time, 0, DUR);
    let n = 0;
    SCN.forEach((s, i) => { if (t >= sceneStart(s)) n = i; });
    const S = { t0: sceneStart(SCN[n]), t1: sceneEnd(SCN[n]) };
    ctx.save();
    bg(t, n);
    header(t);
    // stop-motion entrance: the stage content drops in with a small overshoot
    const cam = (k, S0) => { const z = lerp(1, 1.04, inOut(seg(t, S0.t0, S0.t1))); ctx.translate(540, MID); ctx.scale(z, z); ctx.translate(-540, -MID + STAGE_DY); };
    const slide = n > 0 && BGS[n] === BGS[n - 1] ? inOut(seg(t, S.t0, S.t0 + 0.45)) : 1;
    if (slide < 1) {
      // camera pans from the last step to the next: the old stage slides out left, the new one in from the right
      const P = { t0: sceneStart(SCN[n - 1]), t1: S.t0 };
      ctx.save(); ctx.translate(-W * slide, 0); cam(n - 1, P); scenes[n - 1](t, P); ctx.restore();
      ctx.save(); ctx.translate(W * (1 - slide), 0); cam(n, S); scenes[n](t, S); ctx.restore();
    } else {
      const e = n === 0 ? 1 : backOut(seg(t, S.t0, S.t0 + 0.35), 1.6);
      ctx.save(); ctx.translate(540, MID); ctx.scale(lerp(1.18, 1, e), lerp(1.18, 1, e)); ctx.translate(-540, -MID); ctx.globalAlpha = clamp(e * 2.5);
      cam(n, S); scenes[n](t, S);
      ctx.restore();
    }
    headline(t, n, S.t0);
    // warm grade + soft vignette (captions stay on top, untouched)
    ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = "rgba(255,196,140,0.18)"; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.fillStyle = VIG; ctx.fillRect(0, 0, W, H);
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
