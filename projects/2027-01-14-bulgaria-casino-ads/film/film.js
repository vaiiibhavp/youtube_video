// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look. No character or presenter: the diagrams and props carry the story.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1400): the diagrams and props · paper-strip captions (y ~1510) · y 1600-1920 stays clear for the app's own buttons.
// Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: Bulgaria's gambling-ad ban (in force 1 Jan 2027): what is gone, three exceptions, and the regulator that can't reach Meta.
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
  const KICKER = "CASINO AD BAN";
  const HEAD = [
    ["CASINO ADS: BANNED.", "FACEBOOK: NO ANSWER."], ["GONE, ALLOWED,", "AND THE HARD PART"], ["SINCE JANUARY 1:", "14 CHANNELS LISTED"],
    ["TEXTS OUT. POSTS OUT.", "FINES IN."], ["CASINOS HAVE", "UNTIL FEBRUARY 28"], ["EXCEPTION 1:", "TEAM SHIRTS"],
    ["EXCEPTION 2:", "LICENSED AFFILIATES"], ["EXCEPTION 3:", "THEIR OWN BUILDING"], ["WRITING TO META", "AGAIN AND AGAIN"],
    ["GOOGLE?", "THAT LINE WORKS."], ["THE ASK:", "CHECK THE COUNTRY"], ["STREET: EASY.", "YOUR FEED: NOT YET."], ["STILL SEE ONE?", "REPORT THE AD"], ["ADS BANNED.", "STILL NO ANSWER."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "cream", "cream", "rose", "cream", "cream", "rose", "cream", "terra"];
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
  Q.ban0 = wn(0, "banned"); Q.ad0 = wn(0, "ads"); Q.cant0 = wn(0, "can't"); Q.fb0 = wn(0, "Facebook");
  Q.gone1 = wn(1, "gone"); Q.thr1 = wn(1, "through"); Q.feed1 = wn(1, "feed"); Q.part1 = wn(1, "part");
  Q.jan2 = wn(2, "January"); Q.n14 = wn(2, "fourteen"); Q.tv2 = wn(2, "TV"); Q.web2 = wn(2, "Websites"); Q.bb2 = wn(2, "Billboards"); Q.bus2 = wn(2, "buses"); Q.soc2 = wn(2, "social");
  Q.text3 = wn(3, "text"); Q.out3 = wn(3, "out", 1); Q.inf3 = wn(3, "Influencer"); Q.out3b = wn(3, "out", 2); Q.cas3 = wn(3, "casino"); Q.n75 = wn(3, "75"); Q.dbl3 = wn(3, "Double");
  Q.feb4 = wn(4, "February"); Q.clean4 = wn(4, "clean");
  Q.exc5 = wn(5, "exceptions"); Q.shirt5 = wn(5, "shirts"); Q.spon5 = wn(5, "sponsor"); Q.kids5 = wn(5, "kids'");
  Q.aff6 = wn(6, "affiliates"); Q.paid6 = wn(6, "paid"); Q.name6 = wn(6, "name"); Q.cant6 = wn(6, "can't"); Q.bon6 = wn(6, "bonus");
  Q.bld7 = wn(7, "building"); Q.fif7 = wn(7, "fifth"); Q.scr7 = wn(7, "screens"); Q.mov7 = wn(7, "moving");
  Q.tax8 = wn(8, "tax"); Q.law8 = wn(8, "law"); Q.wrote8 = wn(8, "written"); Q.ag8 = wn(8, "again", 1); Q.ag8b = wn(8, "again", 2); Q.ill8 = wn(8, "illegal"); Q.own8 = wn(8, "owns"); Q.ig8 = wn(8, "Instagram"); Q.still8 = wn(8, "Still"); Q.con8 = wn(8, "contact");
  Q.g9 = wn(9, "different"); Q.n432 = wn(9, "432"); Q.site9 = wn(9, "sites"); Q.wk9 = wn(9, "works");
  Q.eu10 = wn(10, "Europe"); Q.rul10 = wn(10, "rules"); Q.chk10 = wn(10, "check"); Q.in10 = wn(10, "in"); Q.ban10 = wn(10, "banned"); Q.nev10 = wn(10, "never"); Q.now10 = wn(10, "now"); Q.req10 = wn(10, "request");
  Q.down11 = wn(11, "down"); Q.feed11 = wn(11, "feed"); Q.up11 = wn(11, "up");
  Q.see12 = wn(12, "see"); Q.rep12 = wn(12, "Report"); Q.wh12 = wn(12, "Which"); Q.sh12 = wn(12, "shirts"); Q.af12 = wn(12, "affiliates"); Q.tell12 = wn(12, "Tell");
  Q.last = lines[13].t0; Q.let13 = wn(13, "Letters"); Q.ans13 = wn(13, "answer");

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && ![8, 11, 13].includes(k)) ev(sceneStart(k), "whoosh"); });
  ev(0.02, "pop"); ev(Q.ban0, "stamp"); ev(Q.cant0, "drawer"); ev(Q.fb0, "alert");
  ev(Q.gone1, "stamp"); ev(Q.thr1, "pop"); ev(Q.feed1, "tick");
  ev(Q.jan2, "stamp"); [Q.tv2, Q.web2, Q.bb2, Q.bus2, Q.soc2].forEach((x) => ev(x, "snap"));
  ev(Q.out3, "stamp"); ev(Q.inf3, "pop"); ev(Q.out3b, "stamp"); ev(Q.n75, "grains", { dur: 0.9 }); ev(Q.dbl3, "stamp");
  ev(Q.feb4, "stamp"); ev(Q.clean4, "drawer");
  ev(Q.exc5, "pop"); ev(Q.shirt5, "snap"); ev(Q.spon5, "chime"); ev(Q.kids5, "stamp");
  ev(Q.aff6, "pop"); ev(Q.paid6, "grains", { dur: 0.5 }); ev(Q.name6, "chime"); ev(Q.bon6, "stamp");
  ev(Q.bld7, "pop"); ev(Q.fif7, "drawer"); ev(Q.scr7, "stamp"); ev(Q.mov7, "stamp");
  ev(lines[8].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[8].t0, "hit"); ev(Q.tax8, "pop"); ev(Q.wrote8, "drawer"); ev(Q.ag8, "drawer"); ev(Q.ag8b, "drawer"); ev(Q.own8, "snap"); ev(Q.con8, "stamp");
  ev(Q.g9, "pop"); ev(Q.n432, "grains", { dur: 0.9 }); ev(Q.wk9, "chime");
  ev(Q.eu10, "pop"); ev(Q.chk10, "tick"); ev(Q.in10, "snap"); ev(Q.nev10, "stamp"); ev(Q.req10, "drawer");
  ev(lines[11].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[11].t0, "hit"); ev(Q.down11, "drain"); ev(Q.feed11, "tick"); ev(Q.up11, "stamp");
  ev(Q.rep12, "snap"); ev(Q.wh12, "pop"); ev(Q.sh12, "tick"); ev(Q.af12, "tick");
  ev(Q.last, "whoosh"); ev(Q.ans13, "chord");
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

  // ---------- props for this reel: casino ad, billboard, bus, feed phone, shirt, letter, building ----------
  const BLU = "#4B68B8";
  const big = (s, x, y, px, bg, col, rot, k) => strip(s, x, y, px, col || "#FFFFFF", bg, rot, k, F.title(px));
  const P0 = (v) => Math.max(0, v);
  const fitT = (s, x, y, px, maxW, col, al = "center", a = 1) => { let p = px; while (measure(s, F.title(p)) > maxW && p > 20) p -= 1; txt(s, x, y, F.title(p), col, al, a); };
  // a made-up casino ad, drawn around (0,0) after translate. live = reels spin
  function adArt(w, h, t, live = 1) {
    rr(-w / 2, -h / 2, w, h, Math.min(16, w * 0.05)); pfill("#7B2E8E", 0.5, 0.12);
    for (let i = 0; i < 10; i++) { const an = i / 10 * Math.PI * 2 + Math.floor(t * 12) * 0.02 * live; ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, Math.min(16, w * 0.05)); ctx.clip(); ctx.globalAlpha *= 0.16; poly([[0, 0], [Math.cos(an) * w, Math.sin(an) * w], [Math.cos(an + 0.3) * w, Math.sin(an + 0.3) * w]]); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore(); }
    const u = Math.min(w / 2.5, h), rx = Math.min(w * 0.24, u * 0.52);
    for (let i = 0; i < 3; i++) { const x = (i - 1) * rx * 1.08; rr(x - rx * 0.47, -u * 0.4, rx * 0.94, u * 0.48, 10); ctx.fillStyle = C.card; ctx.fill(); const id = live ? Math.floor(t * (7 + i)) % 6 : 0; fitT(SYM[id][0], x, -u * 0.02, u * 0.4, rx * 0.84, SYM[id][1]); }
    fitT("CASINO AD", 0, u * 0.38, u * 0.28, w * 0.86, C.yellow);
  }
  function ad(cx, cy, w, h, t, a = 1, rot = 0, live = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot); adArt(w, h, t, live); ctx.restore(); }
  // billboard on posts; fall 0..1 tips it over; blank = ad removed
  function billboard(cx, cy, w, h, t, a = 1, fall = 0, blank = 0) {
    if (a <= 0) return;
    const ph = h * 0.45;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy);
    [-0.28, 0.28].forEach((k) => { ctx.beginPath(); ctx.rect(cx + k * w - 13, cy + h * 0.4, 26, ph); pfill("#8A6A4C", 0.8, 0.12); });
    ctx.translate(cx, cy + h / 2); ctx.rotate(fall * 0.5); ctx.translate(0, -h / 2 + fall * h * 0.35); ctx.translate(...boil(t, 31 + cx, 1.6));
    rr(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32, 12); pfill(C.ink, 1.2);
    if (blank) { rr(-w / 2, -h / 2, w, h, 6); pfill(C.card, 0, 0.12); } else adArt(w, h, t, 1);
    ctx.restore();
  }
  function bus(cx, cy, w, t, a = 1) {
    if (a <= 0) return;
    const h = w * 0.5; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy + Math.sin(Math.floor(t * 12) * 1.7) * 2);
    rr(-w / 2, -h / 2, w, h, 18); pfill(C.teal, 0.9);
    for (let i = 0; i < 4; i++) { rr(-w * 0.45 + i * w * 0.23, -h * 0.4, w * 0.2, h * 0.3, 6); ctx.fillStyle = "#D5E6EE"; ctx.fill(); }
    rr(-w * 0.45, -h * 0.04, w * 0.72, h * 0.34, 5); pfill("#7B2E8E", 0, 0.1); fitT("CASINO AD", -w * 0.09, h * 0.24, h * 0.3, w * 0.66, C.yellow);
    [-0.28, 0.28].forEach((k) => { ctx.beginPath(); ctx.arc(k * w, h * 0.5, h * 0.17, 0, 7); pfill(C.ink, 0.5); ctx.save(); ctx.translate(k * w, h * 0.5); ctx.rotate(t * 5); ctx.fillStyle = C.ink3; ctx.fillRect(-h * 0.1, -3, h * 0.2, 6); ctx.restore(); });
    ctx.restore();
  }
  function tv(cx, cy, w, t, a = 1) { if (a <= 0) return; const h = w * 0.62; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); rr(-w / 2, -h / 2, w, h, 16); pfill(C.ink, 1); ctx.save(); ctx.translate(0, -2); adArt(w - 28, h - 32, t); ctx.restore(); rr(-w * 0.2, h / 2, w * 0.4, 14, 5); pfill(C.ink2, 0.4); ctx.restore(); }
  function web(cx, cy, w, h, t, a = 1, title2 = "") {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); rr(-w / 2, -h / 2, w, h, 14); pfill(C.card, 1);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, 42, [14, 14, 0, 0]); ctx.fillStyle = C.creamDk; ctx.fill(); [C.red, C.amber, C.green].forEach((c, i) => { ctx.beginPath(); ctx.arc(-w / 2 + 24 + i * 24, -h / 2 + 21, 8, 0, 7); ctx.fillStyle = c; ctx.fill(); });
    if (title2) txt(title2, 20, -h / 2 + 30, F.ui(700, 24), C.ink2, "center"); ctx.restore();
  }
  // a phone whose feed scrolls; every third post is a casino ad. o.noAd: 0..1 blanks the ads
  function feedPhone(cx, cy, w, h, t, a = 1, o = {}) {
    phone(cx, cy, w, h, o.rot || 0, a, (ww, hh) => {
      const ph = w * 0.62, off = (t * (o.spd === undefined ? 90 : o.spd)) % (ph * 3);
      for (let i = -3; i < 7; i++) {
        const y = -hh / 2 + 70 + ph * (i + 0.5) - off + (o.y0 || 0), isAd = ((i % 3) + 3) % 3 === 1;
        if (y < -hh / 2 - ph || y > hh / 2 + ph) continue;
        ctx.save(); ctx.translate(0, y);
        if (isAd && !o.noAd) adArt(ww * 0.88, ph * 0.9, t);
        else if (isAd) { rr(-ww * 0.44, -ph * 0.45, ww * 0.88, ph * 0.9, 12); ctx.setLineDash([12, 10]); ctx.lineWidth = 5; ctx.strokeStyle = C.green; ctx.stroke(); ctx.setLineDash([]); check(0, -ph * 0.06, w * 0.0032, C.green, 1); fitT("NO AD", 0, ph * 0.34, ph * 0.24, ww * 0.6, C.green); }
        else { rr(-ww * 0.44, -ph * 0.45, ww * 0.88, ph * 0.9, 12); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.beginPath(); ctx.arc(-ww * 0.35, -ph * 0.33, ww * 0.05, 0, 7); ctx.fillStyle = C.ink3; ctx.fill(); ctx.fillStyle = C.creamDk; ctx.fillRect(-ww * 0.26, -ph * 0.35, ww * 0.4, 10); rr(-ww * 0.38, -ph * 0.2, ww * 0.76, ph * 0.56, 8); ctx.fillStyle = ((i % 2) + 2) % 2 ? "#BFD3C6" : "#C9D2EA"; ctx.fill(); }
        ctx.restore();
      }
      ctx.fillStyle = o.bar || BLU; ctx.fillRect(-ww / 2, -hh / 2, ww, 86); txt(o.title || "YOUR FEED", 0, -hh / 2 + 76, F.title(Math.min(34, ww * 0.13)), "#FFFFFF", "center");
    });
  }
  // a team shirt (no person); label on the chest; lk = label pop
  function shirt(cx, cy, s, col, label, lk, t, a = 1, rot = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 88 + cx, 1.8)); ctx.rotate(rot); ctx.scale(s, s);
    poly([[-62, -150], [-38, -128], [0, -118], [38, -128], [62, -150], [120, -128], [190, -30], [128, 14], [102, -22], [102, 160], [-102, 160], [-102, -22], [-128, 14], [-190, -30], [-120, -128]]); pfill(col, 1.3, 0.14);
    ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(-102, 112, 204, 12); ctx.fillRect(-102, 132, 204, 8);
    ctx.beginPath(); ctx.moveTo(-62, -150); ctx.quadraticCurveTo(0, -84, 62, -150); ctx.lineWidth = 12; ctx.strokeStyle = C.card; ctx.stroke();
    if (label && lk > 0) { const z = lerp(1.7, 1, clamp(lk)); ctx.save(); ctx.globalAlpha *= clamp(lk * 2); ctx.scale(z, z); rr(-92, -40, 184, 76, 8); pfill(C.yellow, 0.5); fitT(label, 0, 18, 56, 166, C.ink); ctx.restore(); }
    else if (!label || lk <= 0) { ctx.setLineDash([12, 9]); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,0.7)"; rr(-90, -38, 180, 72, 8); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
  }
  function letter(cx, cy, w, t, a = 1, rot = 0, lab = "") {
    if (a <= 0) return; const h = w * 0.64;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot); rr(-w / 2, -h / 2, w, h, 6); pfill(C.card, 0.9);
    ctx.lineWidth = Math.max(3, w * 0.02); ctx.strokeStyle = C.ink3; ctx.beginPath(); ctx.moveTo(-w / 2 + 4, -h / 2 + 4); ctx.lineTo(0, h * 0.08); ctx.lineTo(w / 2 - 4, -h / 2 + 4); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, h * 0.06, w * 0.09, 0, 7); pfill(C.red, 0.3);
    if (lab) fitT(lab, 0, h * 0.42, w * 0.15, w * 0.8, C.ink2); ctx.restore();
  }
  // government-style building with columns
  function agency(cx, cy, w, label, t, a = 1, col = C.card) {
    if (a <= 0) return; const h = w * 0.72;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 77 + cx, 1.4));
    poly([[-w / 2, -h * 0.2], [0, -h / 2], [w / 2, -h * 0.2]]); pfill(C.amber, 1); ctx.beginPath(); ctx.rect(-w * 0.46, -h * 0.2, w * 0.92, h * 0.5); pfill(col, 0.8);
    for (let i = 0; i < 5; i++) { rr(-w * 0.42 + i * w * 0.19, -h * 0.16, w * 0.08, h * 0.42, 4); ctx.fillStyle = C.creamDk; ctx.fill(); }
    ctx.beginPath(); ctx.rect(-w / 2, h * 0.28, w, h * 0.22); pfill(C.ink, 0.8); fitT(label, 0, h * 0.455, h * 0.18, w * 0.92, C.yellow); ctx.restore();
  }
  function rowX(x, y, s, k) { smallX(x, y, k); }

  // ---------- scenes (one per voice line, drawn for the full stage y 350-1400) ----------
  const scenes = [
    // 0: hook — the billboard ad gets BANNED, letters to Facebook bounce
    (t, S) => {
      const bk = 0.94 + 0.06 * backOut(seg(t, Q.ban0, Q.ban0 + 0.3), 5), fb = backOut(tk(t, Q.fb0, 0.25));
      billboard(520, 560, 780, 320, t, 1);
      ctx.save(); ctx.translate(520, 560); ctx.scale(bk, bk); ctx.translate(-520, -560); big("BANNED", 520, 478, 150, C.red, "#FFFFFF", -0.05, 1); ctx.restore();
      feedPhone(760, 1085, 330, 590, t, 1, { title: "FACEBOOK", spd: 130 });
      agency(255, 1180, 330, "BULGARIA", t, 1);
      for (let i = 0; i < 3; i++) { const p = (t * 0.7 + i / 3) % 1, hit = p > 0.72; const x = hit ? lerp(575, 480, (p - 0.72) / 0.28) : lerp(300, 575, p / 0.72), y = hit ? lerp(950, 1300, Math.pow((p - 0.72) / 0.28, 2)) : 990 - Math.sin(p / 0.72 * Math.PI) * 60 - p * 30; letter(x, y, 130, t, clamp(Math.sin(p * Math.PI) * 5), hit ? p * 7 : -0.1); }
      if (fb > 0) big("NO ANSWER", 715, 1270, 96, C.red, "#FFFFFF", -0.05, fb);
      SRC("State Gazette 115/2026 · finance minister, Dec 2026", 500, 1392, 1);
    },
    // 1: promise
    (t, S) => {
      const R = [["WHAT'S GONE", Q.gone1, "14 channels"], ["WHAT GETS THROUGH", Q.thr1, "the exceptions"], ["THE HARD PART", Q.feed1, "your feed"]];
      R.forEach(([s, at, sub], i) => { const y = 530 + i * 310, k = pop(t, S.t0 + 0.04 + i * 0.13, 0.35), on = t > at - 0.1 && (i === 2 || t < R[i + 1][1] - 0.1), z = on ? 1.03 : 1;
        ctx.save(); ctx.translate(520, y); ctx.scale(z, z); ctx.translate(-520, -y); ctx.translate(...boil(t, 20 + i, on ? 3 : 1.4)); pcard(520, y, 860, 280, (i - 1) * 0.006, on ? "#FFE9A8" : C.card, 20, k);
        if (i === 0) { ad(245, y, 230, 170, t, k, -0.04); cross(245, y, 80, tk(t, Q.gone1, 0.3)); }
        else if (i === 1) shirt(245, y + 6, 0.68, G, "CASINO", 1, t, k, Math.sin(t * 3) * 0.05);
        else { ctx.save(); ctx.beginPath(); ctx.rect(100, y - 128, 320, 256); ctx.clip(); feedPhone(245, y + 110, 200, 430, t, k, { title: "FEED", spd: 110 }); ctx.restore(); }
        stepBadge(i + 1, 130, y - 100, true, k);
        fitT(s, 400, y + 12, 86, 520, C.ink, "left", k); txt(sub, 403, y + 72, F.ui(600, 42), C.ink2, "left", k); ctx.restore(); });
    },
    // 2: the list — five of fourteen channels light up, each crossed out as it's named
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.35), nk = P0(pop(t, Q.n14 - 0.12, 0.35)), n = Math.round(14 * seg(t, Q.n14 - 0.1, Q.n14 + 0.6));
      ctx.save(); ctx.translate(...boil(t, 9, 2)); pcard(245, 495, 310, 260, -0.03, C.card, 14, a); ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(245, 495); ctx.rotate(-0.03); ctx.beginPath(); ctx.roundRect(-155, -130, 310, 76, [14, 14, 0, 0]); pfill(C.red, 0, 0.08); txt("JANUARY 2027", 0, -76, F.title(42), "#FFFFFF", "center"); txt("1", 0, 108, F.title(170), C.ink, "center"); ctx.restore(); ctx.restore();
      panel(685, 495, 530, 260, "CHANNELS ON THE LIST", 0.008, P0(pop(t, S.t0 + 0.2, 0.35)), C.ink);
      if (nk > 0) title(String(n), 685, 605, 175, C.yellow, "center", 1, 440); else for (let i = 0; i < 7; i++) { ctx.globalAlpha = clamp((t - S.t0 - 0.3) * 4) * (0.4 + 0.6 * ((Math.floor(t * 8) + i) % 7 === 0)); ctx.beginPath(); ctx.arc(490 + i * 65, 540, 18, 0, 7); ctx.fillStyle = C.amber; ctx.fill(); ctx.globalAlpha = 1; }
      const I = [["TV", Q.tv2, 230, 790], ["WEBSITES", Q.web2, 520, 790], ["BILLBOARDS", Q.bb2, 810, 790], ["BUSES", Q.bus2, 320, 1155], ["SOCIAL MEDIA", Q.soc2, 720, 1155]];
      I.forEach(([s, at, x, y], i) => { const w = i < 3 ? 275 : 390, k = pop(t, S.t0 + 0.35 + i * 0.09, 0.3), on = t > at - 0.1, xk = tk(t, at + 0.16, 0.25);
        ctx.save(); const z = on ? 1 + 0.06 * Math.sin(Math.PI * seg(t, at - 0.1, at + 0.35)) : 1; ctx.translate(x, y); ctx.scale(z, z); ctx.translate(-x, -y); pcard(x, y, w, 335, (i % 2 ? 1 : -1) * 0.008, on ? "#FBD0C4" : C.card, 16, k);
        if (i === 0) tv(x, y - 40, 215, t, k); else if (i === 1) { web(x, y - 42, 225, 180, t, k); ad(x, y - 24, 195, 110, t, k); } else if (i === 2) billboard(x, y - 68, 205, 105, t, k); else if (i === 3) bus(x, y - 50, 300, t, k); else { ctx.save(); ctx.beginPath(); ctx.rect(x - 190, y - 160, 380, 222); ctx.clip(); feedPhone(x, y + 60, 215, 400, t, k, { title: "FEED", spd: 120 }); ctx.restore(); }
        fitT(s, x, y + 138, 60, w - 30, on ? C.red : C.ink, "center", k); cross(x, y - 40, 74, xk); ctx.restore(); });
      SRC("State Gazette 115/2026, Art. 10", 520, 1385, a);
    },
    // 3: texts, influencer posts, then the fine
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.4), o1 = P0(backOut(tk(t, Q.out3, 0.28))), inf = pop(t, S.t0 + 0.25, 0.35), o2 = P0(backOut(tk(t, Q.out3b, 0.28))), f = P0(pop(t, Q.cas3 - 0.1, 0.4)), d = P0(pop(t, Q.dbl3 - 0.1, 0.35)), nn = seg(t, Q.n75 - 0.05, Q.n75 + 1.3);
      pcard(300, 640, 420, 560, -0.015, "#DDE5FA", 26, a); txt("TEXT MESSAGE", 300, 425, F.title(44), BLU, "center", a);
      [["FREE BET!", C.yellow], ["100% BONUS", C.yellow], ["WIN TONIGHT", C.yellow]].forEach(([s, c], i) => { const k = pop(t, S.t0 + 0.15 + i * 0.22, 0.3), y = 530 + i * 120 + Math.sin(t * 6 + i) * 4; rr(125, y - 46, 350, 92, 28); ctx.save(); ctx.globalAlpha = clamp(k); pfill(c, 0.6); ctx.restore(); fitT(s, 300, y + 21, 58, 310, C.ink, "center", k); }); 
      exampleTag(300, 875, a); 
      big("OUT", 300, 660, 170, C.red, "#FFFFFF", -0.12, o1);
      pcard(745, 640, 410, 560, 0.015, C.card, 26, inf); ctx.save(); ctx.globalAlpha = clamp(inf); ctx.beginPath(); ctx.arc(600, 420, 32, 0, 7); ctx.fillStyle = C.ink3; ctx.fill(); txt("INFLUENCER", 645, 424, F.title(36), C.ink, "left"); txt("5,000+ followers", 646, 454, F.ui(600, 25), C.ink2, "left"); ctx.restore(); ad(745, 620, 350, 270, t, inf); const lk = Math.floor((t - S.t0) * 90) + 4200; txt("♥ " + lk.toLocaleString("en-US"), 575, 830, F.ui(700, 44), C.red, "left", inf); txt("example", 905, 830, F.ui(600, 22), C.ink2, "right", inf);
      big("OUT", 745, 660, 170, C.red, "#FFFFFF", 0.1, o2);
      panel(520, 1150, 860, 390, f > 0 ? "A CASINO THAT BREAKS THE RULE PAYS" : "THE PENALTY", 0.004, P0(pop(t, S.t0 + 0.4, 0.35)), f > 0 ? C.red : C.ink);
      if (nn > 0) { title("€" + Math.round(75 * clamp(nn * 2.2)) + "K – €" + Math.round(lerp(75, 150, clamp(nn * 2 - 1))) + "K", 520, 1215, 160, C.yellow, "center", 1, 780); } else { const pk = pop(t, S.t0 + 0.45, 0.3); for (let i = 0; i < 7; i++) { const q = (t * 0.8 + i * 0.37) % 1; coin(200 + i * 107, lerp(1050, 1235, backOut(clamp(q * 2), 1)), 44, "€", C.yellow, C.ink, clamp(pk) * clamp((1 - q) * 5) * clamp(q * 8)); } txt("what does it cost?", 520, 1315, F.ui(700, 44), C.ink2, "center", pk); }
      if (d > 0) big("REPEAT? ×2", 520, 1290, 84, C.ink, C.yellow, -0.02, d); else if (nn > 0) txt("per breach of the ad ban", 520, 1295, F.ui(700, 38), C.ink2, "center", nn * 3);
      SRC("State Gazette 115/2026, Art. 105", 520, 1380, a);
    },
    // 4: deadline — 28 Feb, posters come down
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.35), c = seg(t, Q.clean4 - 0.1, Q.clean4 + 0.7), dd = Math.round(lerp(1, 28, inOut(seg(t, S.t0 + 0.35, Q.feb4 + 0.3)))), fk = tk(t, Q.feb4 + 0.1, 0.3);
      ctx.save(); ctx.translate(...boil(t, 9, 2)); pcard(520, 640, 620, 530, -0.015, C.card, 18, a); ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(520, 640); ctx.rotate(-0.015); ctx.beginPath(); ctx.roundRect(-310, -265, 620, 130, [18, 18, 0, 0]); pfill(C.red, 0, 0.08); txt("FEBRUARY 2027", 0, -172, F.title(84), "#FFFFFF", "center"); txt(String(dd), 0, 195, F.title(340), fk > 0 ? C.red : C.ink, "center"); ctx.restore(); ctx.restore();
      if (fk > 0) big("DEADLINE", 770, 860, 84, C.ink, C.yellow, -0.06, backOut(fk));
      [0, 1, 2].forEach((i) => { const k = pop(t, S.t0 + 0.12 + i * 0.08, 0.3), q = inOut(clamp(c * 1.6 - i * 0.25)); billboard(235 + i * 285, 1105, 250, 165, t, k, 0, 1); ctx.save(); ctx.translate(0, q * 170); if (q < 1) ad(235 + i * 285, 1105, 250, 165, t, k * (1 - q * q), q * 0.5 * (i - 1 || 0.6)); ctx.restore(); });
      SRC("State Gazette 115/2026, §68: casinos must comply by 28 Feb", 520, 1360, a);
    },
    // 5: exception 1 — shirts
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.4), lk = backOut(tk(t, Q.spon5, 0.3)), ok = tk(t, Q.spon5 + 0.25, 0.3), kd = tk(t, Q.kids5, 0.3), kp = pop(t, S.t0 + 0.35, 0.4), ex = tk(t, Q.shirt5, 0.3);
      pcard(520, 730, 860, 700, 0.003, "#E1EFE3", 24, a); stepBadge(1, 145, 440, true, a);
      shirt(520, 755, lerp(1.45, 1.75, backOut(ex > 0 ? ex : 0.01)), C.green, "CASINO", tk(t, Q.spon5, 0.01) > 0 ? lk : 0, t, a, Math.sin(t * 2.4) * 0.035);
      check(860, 950, 2.2, G, ok); if (ok > 0) big("ALLOWED", 765, 455, 84, G, "#FFFFFF", 0.04, backOut(ok));
      pcard(520, 1230, 860, 260, -0.004, kd > 0 ? "#FBD0C4" : C.card, 20, kp); shirt(245, 1232, 0.6, C.blue, kd > 0 ? "" : "", 0, t, kp, Math.sin(t * 3) * 0.05); cross(245, 1235, 78, kd);
      fitT("KIDS' KIT", 400, 1228, 100, 480, kd > 0 ? C.red : C.ink, "left", kp); txt(kd > 0 ? "no casino names" : "and the juniors?", 403, 1300, F.ui(700, 46), C.ink2, "left", kp);
      SRC("State Gazette 115/2026, Art. 10(2)", 520, 1388, a);
    },
    // 6: exception 2 — affiliates
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.4), pd = clamp((t - Q.paid6 + 0.15) * 4), nm = tk(t, Q.name6, 0.3), cb = tk(t, Q.bon6, 0.3), sd = P0(pop(t, Q.paid6 - 0.15, 0.35));
      web(520, 590, 860, 430, t, a, "TOP-CASINOS.EXAMPLE"); stepBadge(2, 130, 400, true, a);
      txt("LICENSED AFFILIATE", 520, 495, F.title(72), C.ink, "center", a);
      for (let i = 0; i < 3; i++) { const y = 560 + i * 78, hi = Math.floor(t * 3) % 3 === i; rr(140, y - 32, 760, 66, 12); ctx.save(); ctx.globalAlpha = clamp(a); pfill(hi ? "#FFE9A8" : C.card2, 0.3); ctx.restore(); txt("★★★★★".slice(0, 5 - i), 165, y + 14, F.ui(700, 36), C.amber, "left", a); txt("Casino " + "ABC"[i], 430, y + 15, F.title(42), C.ink, "left", a); rr(740, y - 23, 140, 48, 24); ctx.save(); ctx.globalAlpha = clamp(a); pfill(G, 0.3); ctx.restore(); txt("visit", 810, y + 11, F.ui(700, 30), "#FFFFFF", "center", a); }
      pcard(235, 905, 290, 160, -0.01, C.card, 16, a); fitT("PLAYERS", 235, 930, 68, 250, C.ink, "center", a); pcard(805, 905, 290, 160, 0.01, "#7B2E8E", 16, a); fitT("CASINO", 805, 930, 68, 250, C.yellow, "center", a);
      arrow(390, 875, 650, 875, t, a, C.teal, true, 1.6); if (pd > 0) { for (let i = 0; i < 2; i++) { const p = (t * 0.9 + i / 2) % 1; coin(lerp(805, 700, p), lerp(850, 700, p), 40, "€", C.yellow, C.ink, pd * clamp(Math.sin(p * Math.PI) * 4)); } } 
      const k1 = pop(t, S.t0 + 0.3, 0.35), k2 = pop(t, S.t0 + 0.4, 0.35);
      pcard(300, 1205, 420, 270, -0.012, nm > 0 ? "#E1EFE3" : C.card, 20, k1); fitT("CASINO NAME", 300, 1165, 68, 370, C.ink, "center", k1); if (nm > 0) check(300, 1255, 1.9, G, nm); else loopArrow(300, 1250, 36, t, C.amber, k1, 5);
      pcard(740, 1205, 420, 270, 0.012, cb > 0 ? "#FBD0C4" : C.card, 20, k2); fitT("BONUS OFFER", 740, 1165, 68, 370, C.ink, "center", k2); if (cb > 0) cross(740, 1255, 62, cb); else loopArrow(740, 1250, 36, t + 0.4, C.amber, k2, 5);
      txt("one website, up to 5 apps + profiles in total", 520, 1035, F.ui(600, 30), C.ink2, "center", a);
      SRC("State Gazette 115/2026, Art. 10(2), (6)", 520, 1385, a);
    },
    // 7: exception 3 — the building
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.4), sg = P0(backOut(seg(t, Q.fif7 - 0.15, Q.fif7 + 0.3))), x1 = tk(t, Q.scr7, 0.3), x2 = tk(t, Q.mov7, 0.3), k1 = pop(t, S.t0 + 0.3, 0.35), k2 = pop(t, S.t0 + 0.4, 0.35);
      ctx.save(); ctx.globalAlpha = clamp(a); arrive(a, 520, 700); ctx.translate(...boil(t, 50, 1.4)); rr(140, 400, 760, 600, 10); pfill("#B98A6A", 1.3, 0.16);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { if (r === 2 && (c === 2)) continue; const lit = (Math.floor(t * 2) + r * 5 + c * 3) % 4 === 0; rr(182 + c * 142, 590 + r * 132, 104, 96, 6); ctx.fillStyle = lit ? "#FFE28A" : "#5E6E7A"; ctx.fill(); }
      rr(450, 850, 140, 150, 8); pfill(C.ink, 0.5); ctx.beginPath(); ctx.rect(110, 995, 820, 20); pfill(C.ink2, 0.5); ctx.restore();
      stepBadge(3, 145, 405, true, a);
      // the sign: 760 x 150 of a 760 x 600 front = drawn at ~20%
      ctx.save(); ctx.setLineDash([16, 12]); ctx.lineDashOffset = -Math.floor(t * 12) * 4; ctx.lineWidth = 6; ctx.strokeStyle = C.yellow; ctx.globalAlpha = clamp(a); rr(165, 422, 710, 128, 8); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      if (sg > 0) { ctx.save(); ctx.translate(520, 486); ctx.scale(clamp(sg, 0, 1.1), 1); rr(-355, -64, 710, 128, 8); pfill("#7B2E8E", 0.8); fitT("CASINO", 0, 42, 112, 600, C.yellow); ctx.restore(); seal(790, 690, 118, "20%", "MAX", t, P0(pop(t, Q.fif7 + 0.05, 0.35)), 84); } else txt("sign goes here", 520, 500, F.ui(700, 46), C.yellow, "center", a);
      pcard(300, 1190, 420, 290, -0.01, x1 > 0 ? "#FBD0C4" : C.card, 20, k1); tv(300, 1160, 250, t, k1); fitT("SCREENS", 300, 1318, 58, 360, C.ink, "center", k1); cross(300, 1155, 82, x1);
      pcard(740, 1190, 420, 290, 0.01, x2 > 0 ? "#FBD0C4" : C.card, 20, k2); for (let i = 0; i < 3; i++) { const p = (t * 1.1 + i / 3) % 1; ad(lerp(620, 860, p), 1160, 130, 130, t, k2 * clamp(Math.sin(p * Math.PI) * 3), (p - 0.5) * 0.4); } fitT("MOVING PICTURES", 740, 1318, 58, 370, C.ink, "center", k2); cross(740, 1155, 82, x2);
      SRC("State Gazette 115/2026, Art. 10(2): 20%, max 50 m²", 520, 1385, a);
    },
    // 8: the turn — letters to Meta, no contact
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.4), law = tk(t, Q.law8, 0.3), mk = P0(pop(t, Q.wrote8 - 0.15, 0.35)), fly = t > Q.wrote8 - 0.1, il = P0(pop(t, Q.ill8 - 0.1, 0.35)), ow = P0(pop(t, Q.own8 - 0.15, 0.35)), nc = P0(pop(t, Q.con8 - 0.12, 0.35));
      const nL = t < Q.wrote8 - 0.05 ? 0 : t < Q.ag8 ? 1 : t < Q.ag8b ? 2 : Math.min(9, 3 + Math.floor((t - Q.ag8b) * 1.1));
      agency(275, 560, 370, "TAX AGENCY", t, a); if (law > 0 && !fly) big("POLICES THE BAN", 275, 735, 48, C.red, "#FFFFFF", -0.02, backOut(law));
      // Meta block (or a question mark before it is named)
      ctx.save(); ctx.globalAlpha = clamp(a); arrive(a, 765, 560); ctx.translate(...boil(t, 61, 1.6)); rr(605, 420, 320, 270, 26); pfill(mk > 0 ? BLU : C.ink2, 1.2); if (mk > 0) { ctx.save(); ctx.translate(765, 560); const z = lerp(1.5, 1, clamp(mk)); ctx.scale(z, z); txt("META", 0, 15, F.title(110), "#FFFFFF", "center"); ctx.restore(); txt(t > Q.con8 ? "no contact so far" : "letters" + ".".repeat(1 + Math.floor(t * 3) % 3), 765, 645, F.ui(700, 36), "#FFFFFF", "center"); } else { txt("?", 765, 625, F.title(190), C.yellow, "center", 0.75 + 0.25 * Math.sin(t * 7)); } ctx.restore();
      if (fly) for (let i = 0; i < 3; i++) { const p = ((t - Q.wrote8) * 0.62 + i / 3) % 1; letter(lerp(490, 600, p), 590 - Math.sin(p * Math.PI) * 130, 110, t, clamp(Math.sin(p * Math.PI) * 5), lerp(-0.2, 0.15, p)); } else arrow(470, 560, 595, 560, t, a, C.ink, true, 1.5);
      // lower board: pile of letters -> illegal ads feed -> apps -> no contact
      panel(520, 1075, 860, 590, ow > 0 ? "META OWNS" : il > 0 ? "WHAT THE LETTERS ARE ABOUT" : fly ? "LETTERS SENT" : "WHO CHECKS YOUR FEED?", 0.003, pop(t, S.t0 + 0.2, 0.35), C.ink);
      const b = clamp((t - S.t0 - 0.35) * 4);
      if (ow > 0) { feedPhone(315, 1090, 250, 430, t, ow, { title: "FACEBOOK", spd: 120 }); feedPhone(725, 1090, 250, 430, t + 1.3, P0(pop(t, Q.ig8 - 0.15, 0.35)), { title: "INSTAGRAM", bar: "#A8447F", spd: 120 }); if (nc > 0) big("STILL NO CONTACT", 520, 1110, 124, C.red, "#FFFFFF", -0.05, nc); }
      else if (il > 0) { [-1, 0, 1].forEach((i) => { const x = 520 + i * 270, y = 1085 + Math.sin(t * 3 + i) * 8; ad(x, y, 245, 250, t, P0(pop(t, Q.ill8 - 0.1 + (i + 1) * 0.1, 0.3)), i * 0.04); }); big("NO LICENCE", 520, 1275, 104, C.red, "#FFFFFF", -0.02, P0(pop(t, Q.ill8 + 0.25, 0.3))); }
      else if (fly) { for (let i = 0; i < nL; i++) { const at = i === 0 ? Q.wrote8 : i === 1 ? Q.ag8 : Q.ag8b + (i - 2) * 0.9 * 0.3, k = clamp((t - at + 0.05) * 5); { const c = nL < 3 ? nL : 3, x = 520 + ((i % 3) - (Math.min(3, c) - 1) / 2) * 280; letter(x, lerp(820, 1010 + Math.floor(i / 3) * 190, backOut(k, 1)) + (nL < 4 ? 60 : 0), 265, t, k, (rnd(i) - 0.5) * 0.2 + Math.sin(Math.floor(t * 12) * 0.9 + i) * 0.015); } } txt("illustration: no official count", 520, 1345, F.ui(600, 28), C.ink2, "center"); }
      else { ctx.save(); ctx.globalAlpha = b; ctx.beginPath(); ctx.rect(100, 845, 840, 520); ctx.clip(); feedPhone(520, 1180, 380, 640, t, 1, { spd: 150 }); ctx.restore(); lens(520 + Math.sin(t * 2.4) * 180, 1090 + Math.cos(t * 1.9) * 70, 110, b); }
      SRC("finance minister's reply to parliament, Dec 2026 (24 Chasa, Investor.bg)", 520, 1392, a);
    },
    // 9: Google answers
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.4), n = Math.round(432 * inOut(seg(t, Q.n432 - 0.1, Q.n432 + 1.1))), wk = P0(pop(t, Q.wk9 - 0.12, 0.35)), sb = tk(t, Q.site9, 0.3);
      agency(265, 530, 330, "TAX AGENCY", t, a); ctx.save(); ctx.globalAlpha = clamp(a); arrive(a, 775, 530); ctx.translate(...boil(t, 63, 1.6)); rr(620, 410, 310, 240, 26); pfill(G, 1.2); fitT("GOOGLE", 775, 560, 110, 270, "#FFFFFF"); txt("in contact", 775, 615, F.ui(700, 36), "#FFFFFF", "center"); ctx.restore();
      arrow(440, 490, 605, 490, t, a, C.ink, true, 1.4); arrow(605, 585, 440, 585, t, a, G, true, 1.4);
      panel(520, 900, 860, 420, "ORDERS + DECISIONS SENT TO GOOGLE", 0.004, pop(t, S.t0 + 0.2, 0.35), C.ink);
      if (n > 0) { title(String(n), 520, 1010, 270, C.yellow, "center", 1, 700); txt("212 court orders + 220 decisions", 520, 1080, F.ui(700, 40), C.ink2, "center", seg(t, Q.n432 + 0.8, Q.n432 + 1.1)); } else for (let i = 0; i < 4; i++) { const p = (t * 0.8 + i / 4) % 1; doc(210 + i * 205, lerp(780, 960, p), 150, 190, (i - 1.5) * 0.05, "ORDER", clamp(Math.sin(p * Math.PI) * 4) * clamp((t - S.t0 - 0.35) * 4)); }
      const k = pop(t, S.t0 + 0.4, 0.35); for (let i = 0; i < 4; i++) { const x = 205 + i * 210; web(x, 1235, 190, 170, t, k); fitT("ILLEGAL SITE", x, 1262, 34, 160, sb > 0 ? C.red : C.ink2, "center", k); if (sb > 0) stamp("ORDER SENT", x, 1302, C.red, tk(t, Q.site9 + i * 0.07, 0.25), -0.05, 26); else { ctx.fillStyle = C.creamDk; ctx.fillRect(x - 70, 1285, 20 + 120 * ((t * 0.9 + i * 0.2) % 1), 10); } }
      big("THIS LINE WORKS", 520, 1200, 120, G, "#FFFFFF", -0.03, wk);
      SRC("finance minister's reply to parliament, Dec 2026", 520, 1385, a);
    },
    // 10: the request — location check before the ad loads
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.4), eu = P0(pop(t, Q.eu10 - 0.12, 0.35)), ck = tk(t, Q.chk10, 0.3), inn = tk(t, Q.in10, 0.3), bn = tk(t, Q.ban10, 0.3), nv = tk(t, Q.nev10, 0.3), rq = P0(pop(t, Q.req10 - 0.12, 0.35));
      const pr = ck > 0;
      panel(520, 455, 860, 210, "WHAT BULGARIA ASKS EUROPE FOR", -0.003, a, BLU); fitT(pr ? "CHECK THE COUNTRY FIRST" : "CHANGE THE PLATFORM RULES", 520, 515, 84, 790, eu > 0 || pr ? BLU : C.ink, "center", a);
      // phone
      feedPhone(275, 965, 340, 690, t, a, { spd: nv > 0 ? 60 : 110, noAd: nv > 0 });
      if (inn > 0) { ctx.save(); const by = 745 - Math.abs(Math.sin(t * 5)) * 16; ctx.beginPath(); ctx.arc(275, by, 52, Math.PI, 0); ctx.lineTo(275, by + 92); ctx.closePath(); pfill(C.red, 1); ctx.beginPath(); ctx.arc(275, by, 20, 0, 7); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.restore(); big("BULGARIA", 275, 880, 60, C.red, "#FFFFFF", -0.03, backOut(inn)); }
      const ST = [["1. WHERE'S", "THE PHONE?", ck, inn], ["2. CASINO ADS", "BANNED THERE?", Math.max(inn, 0), bn], ["3. AD", "NEVER LOADS", Math.max(bn, 0), nv]];
      ST.forEach(([l1, l2, st, dn], i) => { const y = 700 + i * 235, k = pop(t, S.t0 + 0.25 + i * 0.12, 0.35); pcard(705, y, 450, 205, (i - 1) * 0.008, dn > 0 ? (i === 2 ? "#CFE6D6" : "#FFE9A8") : C.card, 18, k); fitT(l1, 500, y - 15, 62, 290, st > 0 || dn > 0 ? C.ink : C.ink3, "left", k); fitT(l2, 500, y + 60, 62, 290, st > 0 || dn > 0 ? C.ink : C.ink3, "left", k); if (dn > 0) check(868, y + 8, 1.25, i === 2 ? G : C.red, dn); else loopArrow(868, y + 5, 30, t + i * 0.3, C.amber, k, st > 0 ? 7 : 3); if (i < 2) arrow(705, y + 104, 705, y + 130, t, k, C.ink2, false); });
      if (rq > 0) big("ONLY A REQUEST", 520, 1310, 120, C.amber, C.ink, -0.025, rq); else strip("the proposal, not the law", 705, 1310, 34, C.ink2, "#FFF7D6", 0.01, a, F.ui(600, 34));
      SRC("Bulgarian government position, 23 Dec 2026", 520, 1392, a);
    },
    // 11: verdict — billboard falls; the feed still shows the ad while a phone rings
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.4), d = inOut(seg(t, Q.down11 - 0.15, Q.down11 + 0.5)), f = tk(t, Q.feed11, 0.3), u = P0(pop(t, Q.up11 - 0.1, 0.35));
      pcard(290, 830, 430, 920, -0.008, C.card, 24, a); txt("THE STREET", 290, 445, F.title(74), C.ink, "center", a);
      billboard(290, 700, 360, 290, t, a, 0, 1); if (d < 1) { ctx.save(); ctx.translate(0, d * 330); ad(290, 700, 360, 290, t, a * (1 - d * d * 0.9), d * 0.7); ctx.restore(); }
      if (d > 0.6) big("COMES DOWN", 290, 1180, 76, G, "#FFFFFF", -0.03, backOut(seg(t, Q.down11 + 0.2, Q.down11 + 0.5))); else loopArrow(290, 1180, 36, t, C.amber, a, 5);
      pcard(750, 830, 430, 920, 0.008, f > 0 ? "#FFE9A8" : C.card, 24, a); txt("YOUR FEED", 750, 445, F.title(74), C.ink, "center", a); feedPhone(750, 785, 310, 590, t, a, { spd: 130 });
      const rg = 1 + 0.05 * Math.sin(t * 30); ctx.save(); ctx.translate(750, 1180); ctx.scale(rg, rg); ctx.translate(-750, -1180); if (u > 0) big("WHO PICKS UP?", 750, 1180, 72, C.red, "#FFFFFF", 0.03, u); else bell(750, 1175, 1.3, t, C.red, a, 1); ctx.restore();
    },
    // 12: CTA
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.4), mn = P0(pop(t, Q.rep12 - 0.35, 0.3)), rp = tk(t, Q.rep12, 0.25), wk = pop(t, S.t0 + 0.3, 0.35), fl = t > Q.af12 - 0.05 ? 2 : t > Q.sh12 - 0.05 ? 1 : 0;
      feedPhone(285, 690, 370, 660, t, a, { spd: t > Q.rep12 - 0.35 ? 0 : 120, y0: t > Q.rep12 - 0.35 ? 30 : 0 });
      pcard(715, 560, 420, 380, 0.01, C.card, 20, a); ["Hide ad", "Why this ad?", "⚑ Report ad"].forEach((s, i) => { const on = i === 2 && rp > 0, hv = !on && Math.floor((t - S.t0) * 3.2) % 3 === i && rp <= 0; rr(525, 395 + i * 115, 380, 98, 16); ctx.save(); ctx.globalAlpha = clamp(a); pfill(on ? C.red : hv ? "#FFE9A8" : C.card2, 0.5); ctx.restore(); txt(s, 555, 460 + i * 115, F.ui(700, 46), on ? "#FFFFFF" : C.ink, "left", a); });
      if (rp > 0) { const s1 = 1 + 0.02 * Math.sin(Math.floor(t * 12) * 0.8); ctx.save(); ctx.translate(715, 875); ctx.rotate(-0.02); ctx.scale(s1 * lerp(0.6, 1, backOut(rp)), s1 * lerp(0.6, 1, backOut(rp))); rr(-220, -66, 440, 132, 66); pfill(C.yellow, 1); txt("⚑ REPORT IT", 0, 20, F.ui(700, 58), C.ink, "center"); ctx.restore(); } else arrow(715, 950, 715, 790, t, a, C.red, true, 2);
      pcard(520, 1210, 860, 330, 0.004, t > Q.wh12 - 0.1 ? "#FFE9A8" : C.card, 20, wk); txt("WHICH WOULD YOU BAN NEXT?", 520, 1140, F.title(74), C.ink, "center", wk);
      [["SHIRTS", 1, G], ["AFFILIATES", 2, BLU]].forEach(([s, id, col], i) => { const on = fl === id || (t > Q.tell12 && Math.floor(t * 3) % 2 === i), jy = on ? Math.sin(t * 12) * 3 : 0; ctx.save(); ctx.globalAlpha = clamp(wk); rr(125 + i * 400, 1195 + jy, 385, 130, 65); pfill(on ? col : C.card2, 0.7); ctx.restore(); txt("💬 " + s, 317 + i * 400, 1278 + jy, F.ui(700, 50), on ? "#FFFFFF" : C.ink, "center", wk); });
      txt("18+ · educational, not gambling advice", 520, 1398, F.ui(600, 26), C.ink2, "center", a);
    },
    // 13: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 760, 290, "NO ANSWER", "FROM FACEBOOK", t, p, 110);
      for (let i = 0; i < 3; i++) { const q = (t * 0.5 + i / 3) % 1; letter(lerp(150, 930, q), 1120 - Math.sin(q * Math.PI) * 50, 120, t, p * clamp(Math.sin(q * Math.PI) * 4), Math.sin(q * 9) * 0.15); }
      spark(190, 470, 54, t, C.yellow, p); spark(890, 480, 42, t, C.yellow, p);
      strip("Follow for one of these every day", 540, 1260, 50, C.ink, C.card, -0.015, seg(t, S.t0 + 0.25, S.t0 + 0.6), F.ui(700, 50));
    }
  ];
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
    const cam = (k, S0) => { const z = lerp(1, 1.04, inOut(seg(t, S0.t0, S0.t1))); ctx.translate(540, 500); ctx.scale(z, z); ctx.translate(-540, -500 + STAGE_DY); };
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
