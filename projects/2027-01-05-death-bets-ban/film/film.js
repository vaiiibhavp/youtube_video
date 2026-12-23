// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with the creator's Lottie host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1080): one machine diagram that builds up across the reel · paper-strip captions (y ~1215)
// · the host (the creator's Lottie character, bottom centre, from y ~1380 down). Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: the DEATH BETS Act (S. 4035): two tests that ban a contract, three kinds of bets that could slip through.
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
  const KICKER = "PREDICTION MARKETS";
  const HEAD = [
    ["CONGRESS VOTED TO BAN", "BETTING ON DEATH."], ["2 TESTS BAN A BET.", "3 COULD SLIP THROUGH."], ["YES OR NO?", "BE RIGHT, GET $1."],
    ["TEST 1: THE WORDS.", "SAYS WAR? IT'S OUT."], ["TEST 2: THE OUTCOME.", "DECIDED BY A DEATH?"], ["THE GREY AREA:", "A $54 MILLION QUESTION."],
    ["NO FULL PAYOUT.", "SOME TRADERS SUED."], ["SLIPS THROUGH? NO. 1", "THE GREY AREA."], ["SLIPS THROUGH? NO. 2", "OFFSHORE SITES."],
    ["SLIPS THROUGH? NO. 3", "SPORTS."], ["NOT LAW YET.", "ONE STEP LEFT."], ["NAMES WAR? OUT.", "MAYBE A DEATH? GREY."],
    ["TRADING THE NEWS?", "READ THE RULES."], ["NO BETS ON DEATH.", "ALMOST."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "rose", "rose", "cream", "cream", "cream", "cream", "rose", "cream", "terra"];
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
  const cue = (name, i, word, frac) => { if (!lines[i].words.some((x) => x.w.toLowerCase().startsWith(word.toLowerCase()))) console.error("CUE MISSING", name, word); Q[name] = wt(i, word, frac); };
  [["voted0", 0, "voted"], ["ban0", 0, "ban"], ["death0", 0, "death"], ["tests1", 1, "tests"], ["go1", 1, "go"], ["three1", 1, "three"], ["slip1", 1, "slip"], ["thr1", 1, "through"],
   ["sells2", 2, "sells"], ["yes2", 2, "yes-or-no"], ["news2", 2, "news"], ["right2", 2, "right"], ["dollar2", 2, "dollar"],
   ["words3", 3, "words"], ["war3", 3, "war"], ["ter3", 3, "terrorism"], ["ass3", 3, "assassination"], ["mil3", 3, "United"], ["listed3", 3, "listed"],
   ["out4", 4, "outcome"], ["dec4", 4, "decided"], ["some4", 4, "someone's"], ["death4", 4, "death"], ["listed4", 4, "listed"],
   ["area5", 5, "area"], ["ask5", 5, "asked"], ["office5", 5, "office"], ["n5", 5, "$54"], ["trades5", 5, "trades"],
   ["killed6", 6, "killed"], ["rules6", 6, "rules"], ["death6", 6, "death"], ["yes6", 6, "yes"], ["pay6", 6, "payout"], ["sued6", 6, "sued"],
   ["pol7", 7, "politics"], ["bill7", 7, "bill"], ["day7", 7, "day"], ["listed7", 7, "listed"], ["thr7", 7, "through"],
   ["off8", 8, "offshore"], ["ban8", 8, "ban"], ["reg8", 8, "registered"], ["poly8", 8, "Polymarket"], ["isnt8", 8, "isn't"],
   ["sports9", 9, "sports"], ["touch9", 9, "touch"], ["fight9", 9, "fight"], ["courts9", 9, "courts"],
   ["law10", 10, "law"], ["dec10", 10, "December"], ["wait10", 10, "waiting"], ["sign10", 10, "signature"],
   ["war11", 11, "war"], ["go11", 11, "go"], ["maybe11", 11, "maybe"], ["stay11", 11, "stay"], ["read12", 12, "Read"], ["send12", 12, "send"], ["alm13", 13, "Almost"]].forEach((c) => cue(...c));

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 5 && k !== 11 && k !== 13) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 0.9 }); ev(Q.death0, "stamp");
  ev(Q.tests1, "snap"); ev(Q.three1, "pop"); ev(Q.thr1, "chime");
  ev(Q.yes2, "tick"); ev(Q.news2, "pop"); ev(Q.dollar2, "chime");
  ev(Q.war3, "pop"); ev(Q.ter3, "pop"); ev(Q.ass3, "pop"); ev(Q.mil3, "pop"); ev(Q.listed3, "stamp");
  ev(Q.dec4, "pop"); ev(Q.death4, "hit"); ev(Q.listed4, "stamp");
  ev(lines[5].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[5].t0, "hit"); ev(Q.office5, "pop"); ev(Q.n5, "hit");
  ev(Q.rules6, "drawer"); ev(Q.pay6, "alert"); ev(Q.sued6, "stamp");
  ev(Q.pol7, "pop"); ev(Q.listed7, "lock"); ev(Q.thr7, "chime");
  ev(Q.reg8, "lock"); ev(Q.poly8, "pop"); ev(Q.isnt8, "alert");
  ev(Q.touch9, "snap"); ev(Q.courts9, "stamp");
  ev(Q.dec10, "tick"); ev(Q.sign10, "drawer");
  ev(lines[11].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[11].t0, "hit"); ev(Q.go11, "stamp"); ev(Q.stay11, "chime");
  ev(Q.read12, "pop"); ev(Q.send12, "snap"); ev(Q.alm13, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [Q.death0, Q.n5, Q.isnt8];   // red "surprise" ticks around the host's head
  const QUESTION = [[lines[7].t0 - 0.1, Q.bill7 - 0.6], [lines[12].t0 - 0.1, Q.read12 - 0.2]];   // "Death bet, or politics bet?" / "Trading on a prediction app?"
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
  const EYES = [[174, 117], [212, 117]], MOUTHP = [194, 149], HEADC = [194, 105], FOOT = [194, 246];
  function mouthAt(t) {
    const M = window.MOUTH; if (!M) { const on = lines.some((l) => t >= l.t0 && t <= l.t1); return on ? 0.35 + 0.3 * Math.sin(t * 22) : 0; }
    const f = t * (window.MOUTH_FPS || 30), i = Math.floor(f), k = f - i;
    return lerp(M[i] || 0, M[i + 1] || 0, k);
  }
  const H3 = Host3D(HOST, HS, GRAIN_C);
  const PB = Object.keys(window.PAUSE_BEFORE || {}).map(Number).sort((a, b) => a - b);
  const TURN_L = PB[0], VERD_L = PB[1];
  function host(t, n = 0, S = { t0: 0 }) {
    let f = 100 + ((t * 60) % 480), showQ = false, qk = 0;
    for (const [a, b] of QUESTION) if (t >= a && t <= b) { f = Math.min(99, (t - a) * 60); showQ = true; qk = seg(t, a, a + 0.3) * (1 - seg(t, b - 0.2, b)); }
    let sp = 0; for (const s of SURPRISE) sp = Math.max(sp, seg(t, s, s + 0.12) * (1 - seg(t, s + 0.9, s + 1.2)));
    // glance toward the stage when a new scene lands, alternating sides
    const dir = n % 2 ? 1 : -1, look = n ? seg(t, S.t0, S.t0 + 0.25) * (1 - seg(t, S.t0 + 1.0, S.t0 + 1.4)) : 0;
    const b = (t + 0.7) % 3.4, blink = b < 0.16 ? Math.sin((b / 0.16) * Math.PI) : 0;
    const vt = VERD_L !== undefined ? t - lines[VERD_L].t0 : -1, nod = vt > 0 && vt < 1.3 ? 3.2 * Math.sin(vt * Math.PI * 2 * 1.5) * (1 - vt / 1.3) : 0;
    const talk = mouthAt(t);
    const st = {
      talk, phase: t * 9.5, blink, brow: 4.5 * sp + 2 * qk, breathe: 0.009 * Math.sin(t * 2.1), showQ,
      roll: 0.02 * Math.sin(t * 0.9) + 0.07 * qk * dir + 0.035 * look * dir,
      yaw: 2.4 * Math.sin(t * 0.55) + 3.2 * look * dir + 0.8 * talk * Math.sin(t * 3.1),
      nod, eyeX: 2.4 * look * dir + 0.5 * Math.sin(t * 0.7), eyeY: -1.6 * look
    };
    const cv = H3.draw(f, st);
    const lean = TURN_L !== undefined ? seg(t, lines[TURN_L].t0 - 0.2, lines[TURN_L].t0 + 0.3) * (1 - seg(t, lines[TURN_L].t1, lines[TURN_L].t1 + 0.5)) : 0;
    const [bx, by] = boil(t, 9, 2);
    const ox = 540 + bx, oy = 1940 + Math.sin(t * 2.1) * 4 + by - 14 * lean;
    const pulse = (1 + 0.03 * sp) * (1 + 0.035 * lean);
    ctx.save(); ctx.translate(ox, oy); ctx.scale(pulse, pulse);
    // two shadows: a wide soft one (depth) and a close one (contact)
    ctx.save(); ctx.shadowColor = "rgba(45,22,10,0.28)"; ctx.shadowBlur = 46; ctx.shadowOffsetY = 22; ctx.shadowOffsetX = 16; ctx.globalAlpha = 0.9;
    ctx.drawImage(cv, -FOOT[0] * HS, -FOOT[1] * HS); ctx.restore();
    ctx.shadowColor = "rgba(45,22,10,0.35)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5; ctx.shadowOffsetX = 2;
    ctx.drawImage(cv, -FOOT[0] * HS, -FOOT[1] * HS);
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
    [0.785, -0.785].forEach((r) => { ctx.save(); ctx.rotate(r); const th = Math.min(28, s * 0.5); rr(-s, -th / 2, s * 2, th, th * 0.35); pfill(C.red, 0.6, 0.06); ctx.restore(); });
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
  // ---------- props for this story: payment cards, ID scan, ads, register, court, bank ----------
  const BRAND_C = [C.blue, C.red, C.teal, C.amber, C.lilac, C.green, "#F09A8E", C.ink2, C.rose, C.yellow];
  const LETTERS = "ABCDEFGHIJ";
  // a site as a small paper card: coloured top bar, letter logo, two text lines. state: "blocked" | "welcome" | null
  function site(cx, cy, w, h, i, t, a = 1, state = null) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 600 + i, 1.2)); ctx.rotate((rnd(i * 3.7) - 0.5) * 0.05);
    rr(-w / 2, -h / 2, w, h, 12); pfill(C.card, 0.8);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h * 0.24, [12, 12, 0, 0]); pfill(BRAND_C[i % 10], 0, 0.06);
    ctx.beginPath(); ctx.arc(-w * 0.22, h * 0.08, h * 0.2, 0, 7); pfill(BRAND_C[i % 10], 0.3, 0.05);
    txt(LETTERS[i % 10], -w * 0.22, h * 0.08 + h * 0.08, F.title(Math.round(h * 0.26)), "#FFFFFF", "center");
    ctx.fillStyle = C.creamDk; ctx.fillRect(0, 0, w * 0.36, h * 0.07); ctx.fillRect(0, h * 0.16, w * 0.26, h * 0.07);
    if (state === "blocked") { ctx.fillStyle = "rgba(217,71,43,0.16)"; rr(-w / 2, -h / 2, w, h, 12); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(-w / 2, -h / 2, w, h, 12); ctx.stroke(); }
    ctx.restore();
  }
  // an account card (no figure: grey placeholder circle + label)
  function account(cx, cy, w, t, a = 1, label = "PLAYER", sub = "", tint = C.card) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 801 + cx, 1.5));
    rr(-w / 2, -40, w, 80, 14); pfill(tint, 0.9);
    ctx.beginPath(); ctx.arc(-w / 2 + 40, 0, 22, 0, 7); ctx.fillStyle = C.ink3; ctx.fill();
    txt(label, -w / 2 + 76, sub ? -2 : 10, F.ui(700, 28), C.ink, "left");
    if (sub) txt(sub, -w / 2 + 76, 28, F.ui(600, 20), C.ink2, "left");
    ctx.restore();
  }
  // a bank card made of paper: kind = "CREDIT" | "DEBIT"
  function payCard(cx, cy, w, rot, kind, t, a = 1, color = C.blue) {
    if (a <= 0) return;
    const h = w * 0.63;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 40 + cx, 1.4)); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, w * 0.06); pfill(color, 1);
    rr(-w / 2 + w * 0.09, -h * 0.18, w * 0.16, h * 0.22, 6); pfill("#E8C46A", 0.2, 0.05);
    ctx.fillStyle = "rgba(255,255,255,0.55)"; for (let i = 0; i < 4; i++) ctx.fillRect(-w / 2 + w * 0.09 + i * w * 0.2, h * 0.16, w * 0.15, h * 0.07);
    txt(kind, w / 2 - w * 0.08, -h / 2 + h * 0.24, F.title(Math.round(w * 0.13)), "#FFFFFF", "right");
    ctx.restore();
  }
  // a digital wallet: a small phone with a balance
  function walletCard(cx, cy, w, t, a = 1, bal = "funds: ✓") {
    phone(cx, cy, w, w * 1.5, 0.03, a, (ww, hh) => {
      ctx.fillStyle = C.teal; ctx.fillRect(-ww / 2, -hh / 2, ww, hh * 0.3);
      txt("WALLET", 0, -hh / 2 + hh * 0.2, F.title(Math.round(ww * 0.2)), "#FFFFFF", "center");
      txt(bal, 0, hh * 0.08, F.ui(700, Math.round(ww * 0.13)), C.ink, "center");
      rr(-ww * 0.38, hh * 0.2, ww * 0.76, hh * 0.14, 10); pfill(C.green, 0.2, 0.05);
      txt("no credit", 0, hh * 0.3, F.ui(700, Math.round(ww * 0.11)), "#FFFFFF", "center");
    });
  }
  // a face-scan frame: corner brackets, a grey placeholder circle, a moving scan line
  function scanFrame(cx, cy, s, t, a = 1, ok = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    ctx.beginPath(); ctx.arc(0, -s * 0.08, s * 0.3, 0, 7); ctx.fillStyle = C.ink3; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, s * 0.42, s * 0.42, s * 0.2, 0, Math.PI, 2 * Math.PI); ctx.fill();
    ctx.strokeStyle = ok > 0.5 ? C.green : C.red; ctx.lineWidth = 8; ctx.lineCap = "round"; const e = s * 0.5, l = s * 0.16;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.moveTo(dx * e, dy * (e - l)); ctx.lineTo(dx * e, dy * e); ctx.lineTo(dx * (e - l), dy * e); ctx.stroke(); });
    if (ok < 0.5) { const y = -e + ((t * 1.4) % 1) * 2 * e; ctx.fillStyle = "rgba(217,71,43,0.55)"; ctx.fillRect(-e, y - 3, 2 * e, 6); }
    ctx.restore();
  }
  // a football shirt (object) with a sponsor patch
  function shirt(cx, cy, s, t, a = 1, color = C.blue) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 71, 1.4)); ctx.scale(s, s);
    poly([[-40, -70], [-15, -78], [0, -66], [15, -78], [40, -70], [80, -40], [62, -10], [44, -22], [44, 80], [-44, 80], [-44, -22], [-62, -10], [-80, -40]]); pfill(color, 1);
    rr(-34, -20, 68, 34, 6); pfill(C.yellow, 0.3, 0.05);
    txt("SPONSOR", 0, 3, F.ui(700, 12), C.ink, "center");
    ctx.restore();
  }
  // a torn welcome-bonus coupon
  function coupon(cx, cy, w, t, a = 1) {
    if (a <= 0) return;
    const h = w * 0.55;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 73, 1.4)); ctx.rotate(0.05);
    poly([[-w / 2, -h / 2], ...tornPts(w / 2, -h / 2, w / 2, h / 2, 8, 6, 77), [-w / 2, h / 2]]); pfill(C.yellow, 1);
    ctx.setLineDash([8, 8]); ctx.strokeStyle = C.ink2; ctx.lineWidth = 3; ctx.strokeRect(-w / 2 + 12, -h / 2 + 12, w - 30, h - 24); ctx.setLineDash([]);
    txt("WELCOME", 0, -h * 0.08, F.title(Math.round(w * 0.16)), C.ink, "center");
    txt("BONUS 100%", 0, h * 0.26, F.ui(700, Math.round(w * 0.11)), C.red, "center");
    ctx.restore();
  }
  // a tear-off calendar page with a number
  function calendar(cx, cy, w, t, big, small, a = 1, flip = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.translate(...boil(t, 91, 1.2));
    rr(-w / 2, -w * 0.55, w, w * 1.1, 14); pfill(C.card, 1);
    ctx.beginPath(); ctx.roundRect(-w / 2, -w * 0.55, w, w * 0.28, [14, 14, 0, 0]); pfill(C.red, 0, 0.06);
    txt(small, 0, -w * 0.36, F.ui(700, Math.round(w * 0.11)), "#FFFFFF", "center");
    { let p = Math.round(w * 0.46); while (measure(big, F.title(p)) > w * 0.82) p--; txt(big, 0, w * 0.13 + p * 0.38, F.title(p), C.ink, "center"); }
    if (flip > 0 && flip < 1) { ctx.save(); ctx.translate(0, -w * 0.27); ctx.scale(1, 1 - flip); rr(-w / 2, 0, w, w * 0.8, 10); pfill(C.card2, 0.6); ctx.restore(); }
    ctx.restore();
  }

  // ---------- props for this reel: contract tickets, gates, buildings, sea ----------
  // a yes/no contract as a paper ticket. o: {rot, hot, grey, pick:"YES"|"NO", tag, px, mark (word to highlight), mk (0..1)}
  function ticket(cx, cy, w, q, t, a = 1, o = {}) {
    if (a <= 0) return;
    const px = o.px || Math.round(w * 0.095), h = o.h || (q.length * px * 1.15 + w * 0.36), seed = o.seed || 0;
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 640 + seed, o.hot > 0.5 ? 4 : 1.3)); ctx.rotate(o.rot || 0);
    ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2);
    const n = 7, r = h / (n * 3.2); for (let i = 0; i < n; i++) { const y = -h / 2 + (i + 0.5) * h / n; ctx.lineTo(w / 2, y - r); ctx.arc(w / 2, y, r, -Math.PI / 2, Math.PI / 2, true); }
    ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2);
    for (let i = n - 1; i >= 0; i--) { const y = -h / 2 + (i + 0.5) * h / n; ctx.lineTo(-w / 2, y + r); ctx.arc(-w / 2, y, r, Math.PI / 2, -Math.PI / 2, true); }
    ctx.closePath(); pfill(o.hot > 0.5 ? "#FBE0D8" : o.grey > 0.5 ? "#D9D5CE" : C.card, 1);
    const top = -h / 2 + w * 0.045;
    ctx.fillStyle = o.hot > 0.5 ? C.red : o.band || C.ink; ctx.fillRect(-w * 0.44, top, w * 0.88, w * 0.075);
    txt(o.tag || "YES-OR-NO CONTRACT", 0, top + w * 0.057, F.ui(700, Math.round(w * 0.05)), "#FFFFFF", "center");
    q.forEach((s, i) => {
      const y = top + w * 0.075 + px * (1.15 + i * 1.15); let p = px; while (measure(s, F.ui(700, p)) > w * 0.86 && p > 12) p--;
      if (o.mark && s.includes(o.mark) && o.mk > 0) { const f = F.ui(700, p), W0 = measure(s, f), x = -W0 / 2 + measure(s.slice(0, s.indexOf(o.mark)), f), mw = measure(o.mark, f); ctx.fillStyle = C.yellow; ctx.fillRect(x - 6, y - p * 0.86, (mw + 12) * clamp(o.mk), p * 1.12); }
      txt(s, 0, y, F.ui(700, p), C.ink, "center");
    });
    const by = h / 2 - w * 0.115, bw = w * 0.38, bh = w * 0.135;
    ["YES", "NO"].forEach((s, i) => { const x = (i ? 1 : -1) * w * 0.215, on = o.pick === s, k = on ? 1 + 0.05 * Math.sin(t * 7) : 1; rr(x - bw * k / 2, by - bh * k / 2, bw * k, bh * k, bh * 0.3); pfill(on || !o.pick ? (i ? C.red : C.green) : C.creamDk, on ? 0.8 : 0.3, 0.06); txt(s + (o.price ? " " + o.price[i] : ""), x, by + w * 0.024, F.ui(700, Math.round(w * 0.066)), "#FFFFFF", "center"); });
    ctx.restore();
  }
  // domed building (Congress) or a plain court; w = width
  function building(cx, cy, w, t, a = 1, dome = true, label = "") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 655 + cx, 1.2)); const u = w / 100;
    if (dome) {
      ctx.strokeStyle = C.ink2; ctx.lineWidth = 1.2 * u; ctx.beginPath(); ctx.moveTo(0, -42 * u); ctx.lineTo(0, -58 * u); ctx.stroke();
      const wv = Math.sin(t * 7) * 1.6 * u; ctx.beginPath(); ctx.moveTo(0, -58 * u); ctx.quadraticCurveTo(7 * u, -60 * u + wv, 14 * u, -57 * u - wv); ctx.lineTo(14 * u, -50 * u - wv); ctx.quadraticCurveTo(7 * u, -53 * u + wv, 0, -51 * u); ctx.closePath(); pfill(C.red, 0.3, 0.05);
      ctx.beginPath(); ctx.arc(0, -18 * u, 21 * u, Math.PI, 0); ctx.closePath(); pfill("#FFFFFF", 0.8, 0.12);
      rr(-3.5 * u, -45 * u, 7 * u, 9 * u, 2 * u); pfill("#FFFFFF", 0.3);
      ctx.beginPath(); ctx.rect(-24 * u, -18 * u, 48 * u, 8 * u); pfill(C.card2, 0.5);
    } else { poly([[-46 * u, -10 * u], [0, -32 * u], [46 * u, -10 * u]]); pfill("#FFFFFF", 0.8, 0.12); }
    ctx.beginPath(); ctx.rect(-48 * u, -10 * u, 96 * u, 7 * u); pfill(C.card, 0.6);
    ctx.beginPath(); ctx.rect(-44 * u, -3 * u, 88 * u, 28 * u); pfill(C.creamDk, 0.3);
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.rect((-41 + i * 11) * u, -3 * u, 5 * u, 28 * u); pfill("#FFFFFF", 0.3, 0.1); }
    ctx.beginPath(); ctx.rect(-50 * u, 25 * u, 100 * u, 6 * u); pfill(C.card, 0.7);
    if (label) txt(label, 0, 44 * u > 44 ? 31 * u + 34 : 44 * u, F.ui(700, 28), C.ink, "center");
    ctx.restore();
  }
  // a stamp on a solid paper label, readable on top of other props
  function label(s, x, y, color, k, rot = -0.06, px = 70) {
    if (k <= 0) return; const sc = lerp(1.6, 1, backOut(k));
    ctx.save(); ctx.globalAlpha *= clamp(k * 3); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); const w = measure(s, F.title(px)) + px * 0.7;
    rr(-w / 2, -px * 0.78, w, px * 1.56, 10); pfill(color, 1.2, 0.1); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,0.75)"; rr(-w / 2 + 10, -px * 0.78 + 10, w - 20, px * 1.56 - 20, 6); ctx.stroke();
    txt(s, 0, px * 0.37, F.title(px), "#FFFFFF", "center"); ctx.restore();
  }
  // a test gate on the conveyor: two posts, a header and a scan light
  function gate(cx, cy, w, h, label, t, a = 1, hot = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); arrive(a, cx, cy);
    ctx.fillStyle = hot ? "rgba(217,71,43,0.25)" : "rgba(255,210,31,0.28)"; ctx.fillRect(cx - w / 2 + 16, cy - h / 2 + 50, w - 32, h - 50);
    ctx.fillStyle = hot ? C.red : C.amber; ctx.fillRect(cx - w / 2 + 16, cy - h / 2 + 60 + ((t * 0.9) % 1) * (h - 70), w - 32, 6);
    [-1, 1].forEach((s) => { rr(cx + s * (w / 2 - 10) - 12, cy - h / 2 + 30, 24, h - 30, 6); pfill(C.ink, 0.8); });
    rr(cx - w / 2 - 14, cy - h / 2, w + 28, 66, 12); pfill(C.ink, 1); title(label, cx, cy - h / 2 + 48, 42, C.yellow, "center", 1, w);
    ctx.restore();
  }
  function belt(x0, x1, y, t, a = 1) {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); rr(x0, y, x1 - x0, 34, 17); pfill(C.ink2, 0.9); ctx.save(); rr(x0, y, x1 - x0, 34, 17); ctx.clip();
    for (let x = x0 - 60 + (t * 90) % 60; x < x1; x += 60) { ctx.fillStyle = "rgba(255,255,255,0.22)"; ctx.fillRect(x, y + 4, 10, 26); } ctx.restore(); ctx.restore();
  }
  // a door that swings open (k 0..1)
  function door(cx, cy, w, h, label, k, t, a = 1, num = "") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); arrive(a, cx, cy); ctx.translate(cx, cy);
    rr(-w / 2 - 14, -h / 2 - 14, w + 28, h + 14, 10); pfill(C.ink, 1); ctx.fillStyle = "#F7D98A"; ctx.fillRect(-w / 2, -h / 2, w, h);
    const sx = lerp(1, 0.25, inOut(k)); ctx.save(); ctx.translate(-w / 2, 0); ctx.scale(sx, 1);
    ctx.beginPath(); ctx.rect(0, -h / 2, w, h); pfill(C.teal, 0.8); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.strokeRect(18, -h / 2 + 18, w - 36, h - 36);
    title(label, w / 2, 32, 90, "#FFFFFF", "center", 1, w - 30); ctx.beginPath(); ctx.arc(w - 26, 22, 9, 0, 7); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore();
    ctx.restore(); if (num) stepBadge(num, cx - w / 2 - 6, cy - h / 2 - 8, true, a);
  }
  function waves(y0, y1, x0, x1, t, a = 1) {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a);
    for (let r = 0; r < 4; r++) { const y = lerp(y0, y1, r / 4); ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x0, y); for (let x = x0; x <= x1; x += 15) ctx.lineTo(x, y + 11 * Math.sin(x * 0.05 + t * (1.6 + r * 0.3) + r * 2)); ctx.lineTo(x1, y1); ctx.closePath(); pfill(["#8FB6DE", "#7BA6D6", "#6A97CC", "#5B88C0"][r], 0.4, 0.12); }
    ctx.restore();
  }
  function ball(cx, cy, r, t, a = 1) {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(t * 1.4); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); pfill("#FFFFFF", 1, 0.1); ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.clip();
    const pent = (x, y, q, an) => { ctx.beginPath(); for (let i = 0; i < 5; i++) ctx.lineTo(x + Math.cos(an + i * 1.2566) * q, y + Math.sin(an + i * 1.2566) * q); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill(); };
    pent(0, 0, r * 0.34, -1.57); ctx.strokeStyle = C.ink; ctx.lineWidth = r * 0.05; for (let i = 0; i < 5; i++) { const an = -1.57 + i * 1.2566; ctx.beginPath(); ctx.moveTo(Math.cos(an) * r * 0.34, Math.sin(an) * r * 0.34); ctx.lineTo(Math.cos(an) * r * 0.7, Math.sin(an) * r * 0.7); ctx.stroke(); pent(Math.cos(an) * r * 0.95, Math.sin(an) * r * 0.95, r * 0.3, an); }
    ctx.restore(); ctx.restore();
  }
  function gavel(cx, cy, s, ang, a = 1) {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s); rr(-60, 44, 120, 20, 8); pfill("#6B4430", 0.7);
    ctx.translate(90, 0); ctx.rotate(ang); ctx.translate(-90, 0); rr(-10, -8, 150, 16, 8); pfill("#8A5A3E", 0.7); rr(-34, -40, 50, 80, 10); pfill("#6B4430", 0.8); ctx.restore();
  }
  function pen(cx, cy, s, rot, a = 1) {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s); poly([[0, 0], [14, -34], [-14, -34]]); pfill("#E8C46A", 0.4); rr(-16, -190, 32, 158, 10); pfill(C.blue, 0.9); ctx.fillStyle = "#E8C46A"; ctx.fillRect(-16, -110, 32, 8); ctx.restore();
  }

  // ---------- scenes (one per voice line) ----------
  const WAYS = [["RESIGNS", C.blue], ["REMOVED", C.amber], ["DIES", C.red]];
  const scenes = [
    // 0: hook — Congress, and a death bet stamped out
    (t, S) => {
      const k = seg(t, Q.death0 - 0.08, Q.death0 + 0.18), hot = k > 0.4 ? 1 : 0;
      building(540, 555, 330, t, 1, true);
      const y = 872 + 8 * Math.sin(t * 3) - 18 * seg(t, 0, 0.5);
      
      ticket(540, y, 620, ["Will a leader die", "this year?"], t, 1, { hot, rot: -0.02 + 0.015 * Math.sin(t * 4), px: 62 });
      [[200, 520], [880, 520]].forEach(([x, yy], i) => { check(x, yy, 1.0, C.green, seg(t, Q.voted0 - 0.1 + i * 0.12, Q.voted0 + 0.15 + i * 0.12)); txt(i ? "HOUSE" : "SENATE", x, yy + 85, F.title(44), C.ink, "center"); });
      label("VOTED OUT", 540, y + 126, C.red, k, -0.05, 104);
      exampleTag(885, 735); SRC("S. 4035, the DEATH BETS Act (Dec 21, 2026)", 540, 1078);
    },
    // 1: promise — contracts ride through two test gates; three doors they may slip through
    (t, S) => {
      const g = pop(t, S.t0 + 0.05, 0.3), dk = [0, 1, 2].map((i) => pop(t, Q.three1 - 0.2 + i * 0.12, 0.3));
      belt(70, 1010, 660, t, g);
      const QQ = [["War by", "June?"], ["Rain", "Friday?"], ["Leader", "out?"], ["Home", "win?"], ["A leader", "dies?"]];
      for (let i = 0; i < 5; i++) { const ph = ((t - S.t0) * 0.17 + i / 5) % 1, x = lerp(20, 1060, ph), bad = (i === 0 && x > 370) || (i === 4 && x > 745), out = i === 0 ? seg(x, 440, 560) : i === 4 ? seg(x, 800, 920) : 0;
        if (out < 1) ticket(x, 572 + out * 90, 178, QQ[i], t, g * clamp(Math.sin(ph * Math.PI) * 6) * (1 - out), { hot: bad ? 1 : 0, seed: i, tag: "CONTRACT", px: 27 }); }
      gate(350, 535, 210, 320, "TEST 1", t, pop(t, Q.tests1 - 0.3, 0.3)); gate(730, 535, 210, 320, "TEST 2", t + 0.4, pop(t, Q.tests1 - 0.15, 0.3));
      if (dk[0] < 0.02) { chip("fails a test? it can't be listed", 540, 830, g, C.red, "#FFFFFF", -0.012, 44); cross(200, 960, 52 + 4 * Math.sin(t * 6), g); txt("1 test failed is enough", 600, 978, F.title(56), C.ink, "center", g); }
      [0, 1, 2].forEach((i) => { const x = 230 + i * 310, op = seg(t, Q.slip1 + i * 0.1, Q.slip1 + 0.45 + i * 0.1); door(x, 905, 190, 270, "?", op * 0.9, t, dk[i], i + 1); if (op > 0.5) ticket(x + 42, 930 + 40 * seg(op, 0.5, 1), 150, ["?"], t, seg(op, 0.5, 0.8), { rot: 0.08 * Math.sin(t * 4 + i), tag: "CONTRACT", px: 40, seed: 9 + i }); });
    },
    // 2: basics — how a yes/no contract works
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), nk = pop(t, Q.news2 - 0.2, 0.3), dk = pop(t, Q.dollar2 - 0.2, 0.35), pick = t > Q.right2 - 0.2;
      phone(360, 735, 480, 690, -0.02, a, (w, h) => { ctx.fillStyle = C.ink; ctx.fillRect(-w / 2, -h / 2, w, 110); txt("PREDICTION MARKET", 0, -h / 2 + 88, F.ui(700, 30), C.yellow, "center");
        ticket(0, -40, 400, ["Will it rain", "on Friday?"], t, pop(t, S.t0 + 0.2, 0.3), { pick: pick ? "YES" : null, price: t > Q.yes2 - 0.1 ? ["60¢", "40¢"] : null, px: 44, tag: t > Q.yes2 - 0.1 ? "YES-OR-NO CONTRACT" : "CONTRACT" });
        traffic(-w / 2 + 40, 150, w - 80, 130, t, 0.35 + 0.65 * seg(t, S.t0, Q.news2), C.green, 1, 0.5, 0.45); txt("YES price", -w / 2 + 40, 145, F.ui(600, 22), C.ink2, "left"); });
      if (dk < 0.02) { ["RAIN", "RATES", "ELECTIONS"].forEach((s, i) => { const k = pop(t, nk > 0 ? Math.min(Q.news2 - 0.2 + i * 0.14, 1e9) : 1e9, 0.3); ctx.save(); ctx.translate(...boil(t, 30 + i, 1.3)); pcard(800, 520 + i * 180, 370, 145, (i - 1) * 0.025, [C.blue, C.amber, C.teal][i], 14, k); title(s, 800, 545 + i * 180, 64, "#FFFFFF", "center", k, 330); ctx.restore(); });
        if (nk < 0.02) { const k = pop(t, S.t0 + 0.3, 0.3); ["YES", "NO"].forEach((s, i) => { rr(645, 480 + i * 240, 320, 190, 28); ctx.save(); ctx.globalAlpha = clamp(k); pfill(i ? C.red : C.green, 1); ctx.restore(); title(s, 805, 612 + i * 240 + 5 * Math.sin(t * 5 + i * 2), 110, "#FFFFFF", "center", k); }); } }
      if (dk > 0) { arrow(610, 720, 670, 720, t, dk, C.green, false); coin(815, 700, 150 + 5 * Math.sin(t * 6), "$1", C.yellow, C.ink, dk); txt("for each correct contract", 800, 920, F.ui(700, 29), C.ink, "center", dk); check(935, 580, 0.9, C.green, seg(t, Q.dollar2 + 0.15, Q.dollar2 + 0.4)); }
      exampleTag(560, 1040, a);
    },
    // 3: test one — a scanner reads the words
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), mk = seg(t, Q.war3 - 0.15, Q.war3 + 0.2), lk = seg(t, Q.listed3 - 0.1, Q.listed3 + 0.15);
      stepBadge(1, 120, 400, true, a);
      ticket(540, 562, 700, ["Will there be a new war", "before June?"], t, a, { px: 56, mark: "war", mk, hot: lk > 0.4 ? 1 : 0 });
      const mx = 540 + (t < Q.war3 - 0.15 ? 250 * Math.sin((t - S.t0) * 2.2) : lerp(0, 245, inOut(seg(t, Q.war3 - 0.15, Q.war3 + 0.2)))) + 8 * Math.sin(t * 3), my = 535 + 6 * Math.sin(t * 4);
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.lineCap = "round"; ctx.lineWidth = 26; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(mx + 58, my + 58); ctx.lineTo(mx + 130, my + 130); ctx.stroke(); ctx.lineWidth = 15; ctx.beginPath(); ctx.arc(mx, my, 78, 0, 7); ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fill(); ctx.stroke(); ctx.restore();
      const WD = [["WAR", Q.war3, 310, 835], ["TERRORISM", Q.ter3, 770, 835], ["ASSASSINATION", Q.ass3, 310, 955], ["US MILITARY OPERATION", Q.mil3, 770, 955]];
      if (t < Q.war3 - 0.2) chip("which words does it use?", 540, 860, pop(t, S.t0 + 0.3, 0.3), C.yellow, C.ink, -0.015, 52);
      WD.forEach(([s, q, x, y], i) => { const k = pop(t, q - 0.15, 0.3); if (k <= 0) return; ctx.save(); ctx.translate(...boil(t, 50 + i, 1.5)); pcard(x, y, 420, 105, (i % 2 ? 1 : -1) * 0.015, C.red, 12, k); title(s, x - 8, y + 20, 54, "#FFFFFF", "center", k, 340); ctx.restore(); });
      label("CAN'T BE LISTED", 540, 690, C.red, lk, -0.04, 86);
      SRC("S. 4035, section 2 · contract is an example", 540, 1050, a);
    },
    // 4: test two — what decides the outcome
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), f = inOut(seg(t, Q.dec4 - 0.2, Q.death4 + 0.1)), lk = seg(t, Q.listed4 - 0.1, Q.listed4 + 0.15);
      stepBadge(2, 120, 400, true, a);
      ticket(540, 540, 640, ["Will a leader die", "this year?"], t, a, { px: 58, hot: lk > 0.4 ? 1 : 0 });
      ctx.save(); ctx.translate(...boil(t, 61, 1.2)); panel(540, 890, 880, 290, "WHAT DECIDES THE RESULT?", 0, pop(t, S.t0 + 0.2, 0.3), C.ink); ctx.restore();
      const v = lerp(0.12 + 0.05 * Math.sin(t * 4), 0.92 + 0.01 * Math.sin(t * 9), f);
      rr(150, 860, 780, 84, 16); ctx.fillStyle = C.creamDk; ctx.fill(); rr(150, 860, 780 * v, 84, 16); pfill(f > 0.5 ? C.red : C.amber, 0.3, 0.06);
      ctx.fillStyle = C.ink; ctx.fillRect(538, 845, 6, 114); txt("mainly", 541, 990, F.ui(700, 30), C.ink, "center");
      title(f > 0.55 ? "A DEATH" : "?", lerp(200, 480, f), 922, 58, "#FFFFFF", "center", 1); 
      label("CAN'T BE LISTED", 540, 655, C.red, lk, -0.04, 84);
      SRC("S. 4035, section 2 · contract is an example", 540, 1070, a);
    },
    // 5: the turn — the $54M grey-area market
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), ok = pop(t, Q.ask5 - 0.2, 0.3), nk = pop(t, Q.n5 - 0.15, 0.35);
      ticket(540, 580, 760, ["Will Iran's supreme leader", "leave office?"], t, a, { px: 60, tag: "KALSHI MARKET · 2026", grey: 1, rot: 0.012 * Math.sin(t * 2) });
      if (nk < 0.02) { ["DEATH BET?", "POLITICS BET?"].forEach((s, i) => { const k = pop(t, S.t0 + 0.35 + i * 0.25, 0.3); ctx.save(); ctx.translate(...boil(t, 66 + i, 1.6)); pcard(310 + i * 460, 920 + 8 * Math.sin(t * 4 + i * 2), 400, 150, i ? 0.03 : -0.03, i ? C.blue : C.red, 16, k); title(s, 310 + i * 460, 945 + 8 * Math.sin(t * 4 + i * 2), 62, "#FFFFFF", "center", k, 360); ctx.restore(); }); }
      else { const n = Math.round(54 * inOut(seg(t, Q.n5 - 0.1, Q.n5 + 0.6))); ctx.save(); ctx.translate(...boil(t, 72, 1.6)); pcard(540, 920, 760, 210, -0.012, C.red, 18, nk); title("$" + n + " MILLION+", 540, 950, 118, "#FFFFFF", "center", nk, 700); txt("in trades on one question", 540, 1002, F.ui(700, 34), "#FFFFFF", "center", nk); ctx.restore();
        for (let i = 0; i < 5; i++) { const ph = ((t - Q.n5) * 0.6 + i * 0.2) % 1; coin(150 + i * 195, 800 - 50 * Math.sin(ph * Math.PI), 26, "$", C.yellow, C.ink, nk * clamp(Math.sin(ph * Math.PI) * 4)); } }
      SRC("NPR (Mar 1, 2026) · Fox Business", 540, 1065, a);
    },
    // 6: what happened — the rules page, the partial payout, the lawsuit
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), rk = pop(t, Q.rules6 - 0.25, 0.3), pk = pop(t, Q.yes6 - 0.3, 0.3), sk = pop(t, Q.sued6 - 0.15, 0.3), xk = seg(t, Q.pay6 - 0.1, Q.pay6 + 0.2);
      ticket(270, 520, 400, ["Leader leaves", "office?"], t, a, { px: 46, tag: "KALSHI MARKET", grey: 1, pick: t > Q.yes6 - 0.1 ? "YES" : null });
      if (rk < 0.02) { ctx.save(); ctx.translate(...boil(t, 77, 1.4)); pcard(765, 520, 420, 250, 0.02, C.ink, 16, pop(t, S.t0 + 0.25, 0.3)); title("28 FEB 2026", 765, 510, 72, C.yellow, "center", a, 370); txt("he is killed in airstrikes", 765, 570, F.ui(700, 30), "#FFFFFF", "center", a); ctx.restore(); clock(300, 860, 115, t, a, C.ink, 3); label("TRADING PAUSED", 700, 860, C.red, seg(t, S.t0 + 0.7, S.t0 + 0.95), -0.03, 72); }
      else { ctx.save(); ctx.translate(...boil(t, 78, 1.2)); panel(765, 520, 430, 300, "KALSHI'S RULES", 0.012, rk, C.ink); txt("If he dies:", 765, 500, F.ui(700, 36), C.ink, "center", rk); txt("last price before", 765, 555, F.ui(700, 36), C.red, "center", rk); txt("the death, not $1", 765, 602, F.ui(700, 36), C.red, "center", rk); ctx.restore(); }
      if (rk > 0.02 && pk < 0.02) { title("NO PROFIT", 540, 860, 130, "#FFFFFF", "center", seg(t, Q.rules6 + 0.1, Q.rules6 + 0.3)); title("FROM A DEATH", 540, 985 + 5 * Math.sin(t * 5), 104, C.yellow, "center", seg(t, Q.death6 - 0.4, Q.death6 - 0.1)); }
      if (pk > 0) { const w = sk > 0.02 ? 540 : 880, cx = sk > 0.02 ? 350 : 540, L = cx - w / 2 + 40, full = w - 80, part = full * 0.3 * inOut(seg(t, Q.yes6, Q.pay6)) + 6 * Math.sin(t * 6);
        ctx.save(); ctx.translate(...boil(t, 79, 1.2)); panel(cx, 860, w, 310, "PAID TO YES TRADERS", 0, pk, C.ink); ctx.restore();
        ctx.save(); ctx.globalAlpha = clamp(pk); ctx.setLineDash([12, 10]); ctx.lineWidth = 5; ctx.strokeStyle = C.ink3; rr(L, 800, full, 80, 12); ctx.stroke(); ctx.setLineDash([]); if (part > 10) { rr(L, 800, part, 80, 12); pfill(C.green, 0.4); } ctx.restore();
        txt("part", L + 12, 930, F.ui(700, 32), C.green, "left", pk); txt("full $1", L + full, 930, F.ui(700, 32), C.ink2, "right", pk); cross(L + full * 0.72, 840, 40, xk); txt("bar not to scale · fees refunded", cx, 985, F.ui(600, 24), C.ink2, "center", pk); }
      if (sk > 0) { doc(815, 860, 330, 330, 0.05, "CLASS ACTION", sk); label("SUED", 815, 890, C.red, seg(t, Q.sued6 - 0.05, Q.sued6 + 0.2), -0.12, 96); }
      SRC("NPR · Fox Business / Reuters (Mar 2026)", 540, 1065, a);
    },
    // 7: judged on listing day — three ways to leave office, only one is a death
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), bk = pop(t, Q.day7 - 0.3, 0.3), dk = pop(t, Q.thr7 - 0.7, 0.3), cy = 495;
      ticket(330, cy + 35, 500, ["Leader leaves", "office?"], t, a, { px: 48, tag: "CONTRACT", grey: 1 });
      if (bk < 0.02) seal(810, 520, 125 + 4 * Math.sin(t * 5), "?", "DEATH OR POLITICS", t, a, 120); else calendar(810, 505, 230, t, "DAY 1", "LISTED ON", bk);
      if (bk > 0) label("JUDGED HERE", 810, 648, C.red, seg(t, Q.listed7 - 0.1, Q.listed7 + 0.15), -0.07, 46);
      WAYS.forEach(([s, col], i) => { const k = pop(t, S.t0 + 0.3 + i * 0.25, 0.3), x = 215 + i * 325, y = 815; arrow(330 + (i - 1) * 90, 690, x, 745, t + i * 0.3, k, C.ink2, true, 1.3); ctx.save(); ctx.translate(...boil(t, 85 + i, 1.4)); pcard(x, y, 290, 130, (i - 1) * 0.015, col, 14, k); title(s, x, y + 24, 58, "#FFFFFF", "center", k, 250); ctx.restore(); });
      if (dk < 0.02) { txt("one question, three ways it can end", 540, 960, F.ui(700, 42), C.ink, "center", pop(t, S.t0 + 0.9, 0.3)); }
      else { door(205, 985, 120, 170, "1", seg(t, Q.thr7 - 0.25, Q.thr7 + 0.2) * 0.9, t, dk); strip("COULD STILL GET THROUGH", 620, 960, 56, "#FFFFFF", C.green, -0.015, dk, F.title(56)); }
      SRC("S. 4035, section 2: \"at the time of listing\"", 600, 1052, a);
    },
    // 8: offshore — the ban stops at the shore
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), bk = pop(t, Q.ban8 - 0.2, 0.3), pk = pop(t, Q.poly8 - 0.25, 0.3), ik = seg(t, Q.isnt8 - 0.1, Q.isnt8 + 0.15);
      waves(800, 1100, 60, 1020, t, a);
      ctx.save(); ctx.globalAlpha = clamp(a); poly([[60, 760], ...tornPts(60, 760, 470, 790, 14, 8, 4), [500, 1100], [60, 1100]]); pfill("#D9B77E", 1); ctx.beginPath(); ctx.ellipse(800, 905, 215, 62 , 0, 0, 7); pfill("#D9B77E", 1); ctx.restore();
      site(270, 640, 290, 200, 0, t, a, bk > 0.5 ? "blocked" : null); chip("US-REGISTERED", 270, 800, a, C.ink, C.yellow, -0.015, 40); 
      const by = 790 + 8 * Math.sin(t * 2.2); ctx.save(); ctx.translate(0, by - 790); site(800, 745, 330, 225, 1, t, a, null); ctx.restore(); chip(pk > 0.02 ? "POLYMARKET INTERNATIONAL" : "OFFSHORE SITE", 795, 905, a, C.ink, C.yellow, 0.012, pk > 0.02 ? 28 : 40);
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.setLineDash([20, 14]); ctx.lineDashOffset = -t * 40; ctx.lineWidth = 8; ctx.strokeStyle = C.red; ctx.beginPath(); ctx.moveTo(525, 390); ctx.lineTo(525, 1000); ctx.stroke(); ctx.restore();
      if (bk > 0) { const n = ((t - Q.ban8 + 0.2) * 0.8) % 1, x = lerp(150, 455, Math.min(1, n * 1.5)) - (n > 0.67 ? (n - 0.67) * 260 : 0); pcard(x, 450, 170, 90, -0.04, C.red, 12, bk); title("BAN", x, 475, 66, "#FFFFFF", "center", bk); }
      else { chip("the ban's reach?", 540, 440, a, C.yellow, C.ink, 0, 42); }
      if (ik > 0) label("NOT COVERED", 780, 545, C.red, ik, -0.06, 68);
      SRC("S. 4035 · Latin Times · 24/7 Wall St.", 540, 1070, a);
    },
    // 9: sports — untouched, still in the courts
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), tk = seg(t, Q.touch9 - 0.1, Q.touch9 + 0.2), ck = pop(t, Q.fight9 - 0.25, 0.3), hit = Math.max(0, Math.sin((t - S.t0) * 6));
      ticket(370, 560, 560, ["Will the home team", "win on Sunday?"], t, a, { px: 50, band: C.teal });
      ball(830, 540 - 40 * Math.abs(Math.sin(t * 3.4)), 115, t, a);
      label("UNTOUCHED", 370, 680, C.green, tk, -0.05, 80);
      if (ck < 0.02) { ctx.save(); ctx.translate(...boil(t, 91, 1.3)); panel(540, 910, 860, 220, "S. 4035, SECTION 3", 0, pop(t, S.t0 + 0.3, 0.3), C.ink); ctx.restore(); txt("other kinds of contract:", 540, 920, F.ui(700, 40), C.ink, "center", a); title("NOT CHANGED", 540, 990, 66, C.yellow, "center", a); }
      else { building(330, 885, 320, t, ck, false); gavel(700, 880, 1.7, 0.15 + 0.6 * hit, ck); txt("STATES vs PREDICTION MARKETS", 540, 1032, F.title(42), C.ink, "center", ck); }
      SRC("S. 4035, section 3 · Center Square", 540, 1072, a);
    },
    // 10: not law yet — Senate, House, president
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), dk = pop(t, Q.dec10 - 0.2, 0.3), sk = seg(t, Q.sign10 - 0.2, Q.sign10 + 0.4);
      [["SENATE", "19 Nov"], ["HOUSE", "21 Dec"], ["PRESIDENT", "?"]].forEach(([s, d], i) => { const x = 215 + i * 325, k = pop(t, S.t0 + 0.05 + i * 0.12, 0.3), w = i === 2; if (i) arrow(x - 205, 480, x - 145, 480, t, k, w ? C.red : C.green, false); ctx.save(); ctx.translate(...boil(t, 95 + i, w ? 2.5 : 1.2)); pcard(x, 480, 270, 190, 0, w ? "#FFF7D6" : C.card, 16, k); title(s, x, 470, 50, w ? C.yellow : "#FFFFFF", "center", k, 240); txt(d, x - (w ? 0 : 25), 540, F.ui(700, w ? 56 : 38), w ? C.red : C.ink, "center", k); ctx.restore(); if (!w) check(x + 80, 525, 0.55, C.green, seg(t, S.t0 + 0.3 + i * 0.15, S.t0 + 0.55 + i * 0.15)); });
      ctx.save(); ctx.translate(...boil(t, 99, 1)); pcard(420, 845, 640, 430, -0.012, C.card, 8, a); tape(420, 632, 120, 0.04); title("DEATH BETS ACT", 420, 725, 66, C.yellow, "center", a); ctx.fillStyle = C.creamDk; for (let i = 0; i < 4; i++) ctx.fillRect(150, 765 + i * 36, 540 - (i % 2) * 90, 12);
      ctx.fillStyle = C.ink; ctx.fillRect(190, 990, 430, 5); txt("president's signature", 190, 1026, F.ui(600, 28), C.ink2, "left"); title("X", 165, 992, 42, C.red, "center", a); ctx.restore();
      pen(lerp(520, 400, sk) + 50 * Math.sin(t * 2.6), 965 + 12 * Math.sin(t * 5), 1.05, 0.45, a);
      if (dk > 0) calendar(870, 830, 230, t, "23", "DEC 2026", dk); else label("NOT LAW YET", 865, 830, C.red, seg(t, Q.law10 - 0.1, Q.law10 + 0.15), -0.1, 50);
      chip("waiting", 870, 1000, pop(t, Q.wait10 - 0.15, 0.3), C.red, "#FFFFFF", -0.02, 46);
      SRC("govinfo.gov · Gizmodo (Dec 2026)", 540, 1085, a);
    },
    // 11: verdict — war is out, the maybe could stay
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), g = seg(t, Q.go11 - 0.1, Q.go11 + 0.15), mk = pop(t, Q.maybe11 - 0.9, 0.3), sk = seg(t, Q.stay11 - 0.1, Q.stay11 + 0.2);
      const L = mk > 0.02 ? 1 : 0, e = inOut(seg(t, Q.maybe11 - 0.9, Q.maybe11 - 0.5)), w1 = lerp(720, 440, e), x1 = lerp(540, 290, e);
      ticket(x1, 640, w1, ["Will there be", "a new war?"], t, a, { px: w1 * 0.11, mark: "war", mk: seg(t, Q.war11 - 0.1, Q.war11 + 0.1), hot: g > 0.4 ? 1 : 0, rot: 0.015 * Math.sin(t * 3) });
      label("OUT", x1, lerp(800, 752, e), C.red, g, -0.05, lerp(110, 72, e));
      if (L) { ticket(790, 640, 440, ["Will the leader", "leave office?"], t, mk, { px: 48, grey: 1, seed: 4, rot: 0.03 * Math.sin(t * 3.4) }); label("COULD STAY", 790, 752, C.green, sk, -0.05, 66); }
      if (L) { title("NAMES IT", 290, 960, 74, "#FFFFFF", "center", a); title("ONLY A MAYBE", 790, 960, 74, C.yellow, "center", mk, 420); } else title("NAMES WAR", 540, 1000, 100, "#FFFFFF", "center", a);
      txt("both contracts are examples", 540, 1055, F.ui(600, 26), C.ink, "center", a);
    },
    // 12: CTA — read the settlement rules + send chip
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.translate(...boil(t, 121, 1)); panel(540, 625, 860, 470, "BEFORE YOU BUY A CONTRACT", -0.012, a, C.ink); ctx.restore();
      ["What exactly makes it a YES?", "Who decides the result?", "What if someone dies?", "Is the site registered in the US?"].forEach((s, i) => { const y = 510 + i * 92; stepBadge(i + 1, 180, y - 12, true, a); txt(s, 232, y, F.ui(700, 40), C.ink, "left", a); check(900, y - 12, 0.45, C.green, seg(t, Q.read12 + i * 0.35, Q.read12 + 0.3 + i * 0.35)); });
      const sk = pop(t, Q.send12 - 0.2, 0.35), s = 1 + 0.035 * Math.sin(t * 7);
      if (sk > 0) { ctx.save(); ctx.globalAlpha = clamp(sk); ctx.translate(540, 960); ctx.scale(s, s); ctx.rotate(-0.015); rr(-330, -56, 660, 112, 56); pfill(C.yellow, 1); txt("↗ SEND TO A FRIEND", 0, 18, F.ui(700, 54), C.ink, "center"); ctx.restore(); }
      else chip("read how it settles", 540, 960, a, C.red, "#FFFFFF", -0.015 + 0.01 * Math.sin(t * 5), 54);
      txt("18+ · educational, not gambling or trading advice", 540, 1070, F.ui(600, 27), C.ink2, "center", a);
    },
    // 13: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.4), k = seg(t, Q.alm13 - 0.1, Q.alm13 + 0.15);
      ticket(300, 500, 330, ["Leader dies?"], t, p, { rot: -0.12 + 0.02 * Math.sin(t * 4), hot: 1, px: 42 }); ticket(780, 500, 330, ["Leader out?"], t, p, { rot: 0.12 + 0.02 * Math.sin(t * 4 + 1), grey: 1, seed: 3, px: 42 });
      seal(540, 760, 200, "NO DEATH BETS", k > 0.3 ? "ALMOST" : "", t, p, 80);
      spark(210, 780, 40, t, C.yellow, p); spark(870, 830, 32, t, C.yellow, p);
      strip("Follow for one of these every day", 540, 1050, 42, C.ink, C.card, -0.015, seg(t, S.t0 + 0.25, S.t0 + 0.55), F.ui(700, 42));
    }
  ];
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
    const cam = (k, S0) => { const z = lerp(1, 1.04, inOut(seg(t, S0.t0, S0.t1))); ctx.translate(540, 715); ctx.scale(z, z); ctx.translate(-540, -715); };
    const slide = n > 0 && BGS[n] === BGS[n - 1] ? inOut(seg(t, S.t0, S.t0 + 0.45)) : 1;
    if (slide < 1) {
      // camera pans from the last step to the next: the old stage slides out left, the new one in from the right
      const P = { t0: sceneStart(SCN[n - 1]), t1: S.t0 };
      ctx.save(); ctx.translate(-W * slide, 0); cam(n - 1, P); scenes[n - 1](t, P); ctx.restore();
      ctx.save(); ctx.translate(W * (1 - slide), 0); cam(n, S); scenes[n](t, S); ctx.restore();
    } else {
      const e = n === 0 ? 1 : backOut(seg(t, S.t0, S.t0 + 0.35), 1.6);
      ctx.save(); ctx.translate(540, 700); ctx.scale(lerp(1.18, 1, e), lerp(1.18, 1, e)); ctx.translate(-540, -700); ctx.globalAlpha = clamp(e * 2.5);
      cam(n, S); scenes[n](t, S);
      ctx.restore();
    }
    headline(t, n, S.t0);
    host(t, n, S);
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
