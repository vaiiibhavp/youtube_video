// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look. No character or presenter: the diagrams and props carry the story.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1400): the diagrams and props · paper-strip captions (y ~1510) · y 1600-1920 stays clear for the app's own buttons.
// Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: the Coinbase fake-deposit bug (25 Dec 2026): a token account as a mailbox, the name swap, the missing owner check, the fix.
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
  const KICKER = "COINBASE HACK";
  const HEAD = [
    ["THE MONEY NEVER CAME.", "$87.5M WENT OUT."], ["ONE TRICK.", "ONE MISSING CHECK."], ["CHRISTMAS DAY:", "298 FAKE DEPOSITS"],
    ["A SOLANA ACCOUNT", "IS LIKE A MAILBOX"], ["THE TRICK:", "SWAP THE NAME"], ["RIGHT NUMBER.", "WRONG NAME."],
    ["SAME MONEY,", "ROUND AND ROUND"], ["8 MINUTES TO SPOT.", "34 TO STOP."], ["THE FIX:", "WHO OWNS IT NOW?"],
    ["CUSTOMERS HIT?", "COINBASE SAYS NO"], ["THE CHAIN WAS FINE.", "THE CHECK WASN'T."], ["8 MINUTES:", "FAST OR SLOW?"], ["THE MONEY NEVER CAME.", "IT STILL WENT OUT."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "rose", "cream", "cream", "cream", "rose", "cream", "terra"];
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
  const Q = {};
  // time of the n-th word in line i that starts with `word`
  const wn = (i, word, n = 1) => { const w = lines[i].words.filter((x) => x.w.toLowerCase().startsWith(word.toLowerCase()))[n - 1]; return w ? w.t0 : lines[i].t0 + lines[i].d * 0.5; };
  Q.arr0 = wn(0, "arrived"); Q.paid0 = wn(0, "paid"); Q.num0 = wn(0, "87"); Q.any0 = wn(0, "anyway");
  Q.trick1 = wn(1, "trick"); Q.miss1 = wn(1, "missing"); Q.cust1 = wn(1, "customers"); Q.mon1 = wn(1, "money");
  Q.day2 = wn(2, "Christmas"); Q.n298 = wn(2, "298"); Q.dep2 = wn(2, "deposits"); Q.n54 = wn(2, "54"); Q.sol2 = wn(2, "Solana");
  Q.tok3 = wn(3, "tokens"); Q.acc3 = wn(3, "accounts"); Q.num3 = wn(3, "numbered"); Q.own3 = wn(3, "owner"); Q.front3 = wn(3, "front");
  Q.emp4 = wn(4, "empty"); Q.cb4 = wn(4, "Coinbase"); Q.one4 = wn(4, "one"); Q.close4 = wn(4, "closes"); Q.reop4 = wn(4, "reopens"); Q.att4 = wn(4, "attacker's"); Q.drop4 = wn(4, "tokens");
  Q.land5 = wn(5, "land"); Q.num5 = wn(5, "number"); Q.didnt5 = wn(5, "didn't"); Q.name5 = wn(5, "name"); Q.cred5 = wn(5, "credited"); Q.dep5 = wn(5, "deposit");
  Q.left6 = wn(6, "left"); Q.round6 = wn(6, "round"); Q.sm6 = wn(6, "Security"); Q.n409 = wn(6, "409"); Q.reu6 = wn(6, "reused");
  Q.al7 = wn(7, "alarm"); Q.n8 = wn(7, "eight"); Q.last7 = wn(7, "last"); Q.n34 = wn(7, "34");
  Q.q8 = wn(8, "question"); Q.who8 = wn(8, "who"); Q.now8 = wn(8, "now"); Q.any8 = wn(8, "Any"); Q.chk8 = wn(8, "check"); Q.cas8 = wn(8, "Crypto");
  Q.did9 = wn(9, "customers"); Q.no9 = wn(9, "no"); Q.cash9 = wn(9, "company"); Q.nob9 = wn(9, "Nobody"); Q.bug9 = wn(9, "bug"); Q.fix9 = wn(9, "fixed");
  Q.fine10 = wn(10, "fine"); Q.cb10 = wn(10, "Coinbase"); Q.num10 = wn(10, "number"); Q.name10 = wn(10, "name");
  Q.send11 = wn(11, "Send"); Q.e11 = wn(11, "Eight"); Q.fast11 = wn(11, "Fast"); Q.slow11 = wn(11, "slow"); Q.tell11 = wn(11, "Tell");
  Q.last = lines[12].t0; Q.out12 = wn(12, "out");

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && ![6, 10, 12].includes(k)) ev(sceneStart(k), "whoosh"); });
  ev(0.02, "pop"); ev(Q.arr0, "tick"); ev(Q.num0, "stamp"); ev(Q.any0, "grains", { dur: 0.6 });
  ev(Q.trick1, "pop"); ev(Q.miss1, "tick"); ev(Q.cust1, "pop");
  ev(Q.n298, "grains", { dur: 0.9 }); ev(Q.dep2, "stamp"); ev(Q.n54, "drawer"); ev(Q.sol2, "snap");
  ev(Q.tok3, "pop"); ev(Q.num3, "tick"); ev(Q.own3, "snap");
  ev(Q.emp4, "drawer"); ev(Q.cb4, "stamp"); ev(Q.one4, "tick"); ev(Q.close4, "lock"); ev(Q.reop4, "pop"); ev(Q.att4, "stamp"); ev(Q.drop4, "grains", { dur: 0.5 });
  ev(Q.land5, "pop"); ev(Q.num5, "chime"); ev(Q.name5, "alert"); ev(Q.cred5, "stamp");
  ev(lines[6].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[6].t0, "hit"); ev(Q.round6, "drawer"); ev(Q.n409, "stamp"); ev(Q.reu6, "grains", { dur: 0.8 });
  ev(Q.n8, "alert"); ev(Q.n34, "stamp");
  ev(Q.q8, "pop"); ev(Q.now8, "alert"); ev(Q.any8, "drawer"); ev(Q.chk8, "chime"); ev(Q.cas8, "snap");
  ev(Q.no9, "stamp"); ev(Q.cash9, "drain"); ev(Q.nob9, "tick"); ev(Q.fix9, "chime");
  ev(lines[10].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[10].t0, "hit"); ev(Q.fine10, "tick"); ev(Q.num10, "snap"); ev(Q.name10, "stamp");
  ev(Q.send11, "snap"); ev(Q.e11, "tick"); ev(Q.fast11, "pop");
  ev(Q.last, "whoosh"); ev(Q.out12, "chord");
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

  // ---------- props for this reel: numbered mailbox (= a token account), calendar page ----------
  const BLU = "#4B68B8";
  const big = (s, x, y, px, bg, col, rot, k) => strip(s, x, y, px, col || "#FFFFFF", bg, rot, k, F.title(px));
  // a mailbox seen from the front. o: name/col/nk (nameplate text, colour, pop), num, open 0..1 (door), fold 1..0 (flattened), ring ("num" | "name"), rk
  function mbox(cx, cy, w, t, a = 1, o = {}) {
    if (a <= 0) return;
    const h = w * 0.86, fold = o.fold === undefined ? 1 : o.fold, op = o.open || 0, body = o.body || C.teal;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 610 + w, 1.4));
    ctx.beginPath(); ctx.rect(-w * 0.07, h * 0.44, w * 0.14, w * 0.3); pfill("#8A6A4C", 0.8, 0.12);
    ctx.translate(0, h * 0.5); ctx.scale(lerp(1.12, 1, fold), Math.max(0.05, fold)); ctx.translate(0, -h * 0.5);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, [w * 0.42, w * 0.42, 14, 14]); pfill(body, 1.3, 0.14);
    ctx.beginPath(); ctx.roundRect(-w * 0.43, -h * 0.42, w * 0.86, h * 0.86, [w * 0.36, w * 0.36, 10, 10]); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.stroke();
    if (op > 0) { ctx.save(); ctx.globalAlpha *= clamp(op); ctx.beginPath(); ctx.roundRect(-w * 0.4, -h * 0.39, w * 0.8, h * 0.52, [w * 0.33, w * 0.33, 10, 10]); ctx.fillStyle = "#17302E"; ctx.fill(); txt("EMPTY", 0, h * 0.0, F.title(Math.round(w * 0.17)), "rgba(255,255,255,0.75)", "center"); ctx.restore(); }
    else { txt(o.num || "77", 0, h * 0.02, F.title(Math.round(w * 0.36)), "#FFFFFF", "center"); rr(-w * 0.27, h * 0.075, w * 0.54, h * 0.05, 8); ctx.fillStyle = "#17302E"; ctx.fill(); }
    const nk = o.nk === undefined ? 1 : o.nk;
    rr(-w * 0.41, h * 0.18, w * 0.82, h * 0.24, 8); ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.fill();
    if (nk > 0 && o.name) { const s = lerp(1.7, 1, clamp(nk)); ctx.save(); ctx.globalAlpha *= clamp(nk * 2); ctx.translate(0, h * 0.3); ctx.scale(s, s); ctx.rotate(-0.015); rr(-w * 0.41, -h * 0.12, w * 0.82, h * 0.24, 8); pfill(o.col || C.card, 0.7);
      let p = Math.round(w * 0.17); while (p > 16 && measure(o.name, F.title(p)) > w * 0.74) p -= 1; txt(o.name, 0, p * 0.37, F.title(p), o.ink || "#FFFFFF", "center"); ctx.restore(); }
    if (o.ring && o.rk > 0) { const s = lerp(1.4, 1, backOut(o.rk)); ctx.save(); ctx.globalAlpha *= clamp(o.rk * 2); ctx.translate(0, o.ring === "num" ? -h * 0.11 : h * 0.3); ctx.scale(s, s); ctx.lineWidth = 11; ctx.strokeStyle = o.ring === "num" ? C.yellow : C.red; ctx.beginPath(); ctx.ellipse(0, 0, o.ring === "num" ? w * 0.3 : w * 0.49, o.ring === "num" ? h * 0.2 : h * 0.18, -0.04, 0, 7); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }
  // coins falling into the box; draw BEFORE the mailbox so they vanish behind it
  function rain(cx, y0, y1, t, a, n = 3, r = 44, spread = 60) { if (a <= 0) return; for (let i = 0; i < n; i++) { const ph = (t * 0.9 + i / n) % 1; coin(cx + (i - (n - 1) / 2) * spread, lerp(y0, y1, ph * ph), r, "$", C.yellow, C.ink, a * clamp(ph * 6)); } }
  const row = (y, h, a, bg = C.card, x = 520, w = 860) => { pcard(x, y, w, h, 0, bg, 18, a); };
  function friendBubble(x, y, w, h, a, col) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, x, y); rr(x - w / 2, y - h / 2, w, h, 40); pfill(col, 1); poly([[x - w / 2 + 60, y + h / 2 - 6], [x - w / 2 + 40, y + h / 2 + 50], [x - w / 2 + 130, y + h / 2 - 6]]); pfill(col, 0.2); ctx.restore(); }

  // ---------- scenes (one per voice line, drawn for the full stage y 350-1400) ----------
  const scenes = [
    // 0: hook — nothing comes in (dashed coins), $87.5M goes out
    (t, S) => {
      const ar = tk(t, Q.arr0, 0.25), nk = 0.94 + 0.06 * backOut(seg(t, Q.num0, Q.num0 + 0.3), 5);
      panel(520, 505, 860, 250, "MONEY IN", -0.005, 1, C.ink);
      for (let i = 0; i < 5; i++) { const ph = (t * 0.45 + i / 5) % 1, x = lerp(140, 560, ph), al = clamp(Math.sin(ph * Math.PI) * 4) * 0.95; ctx.save(); ctx.globalAlpha = al; ctx.setLineDash([12, 9]); ctx.lineWidth = 5; ctx.strokeStyle = C.ink3; ctx.beginPath(); ctx.arc(x, 540, 46, 0, 7); ctx.stroke(); ctx.setLineDash([]); txt("?", x, 560, F.title(50), C.ink3, "center"); ctx.restore(); }
      txt("$0", 770, 585, F.title(130), C.ink, "center", 1); big("NEVER ARRIVED", 345, 548, 74, C.red, "#FFFFFF", -0.05, ar > 0 ? backOut(ar) : 0);
      arrow(520, 640, 520, 715, t, 1, C.ink3, false);
      ctx.save(); ctx.translate(...boil(t, 4, 2)); rr(230, 725, 580, 150, 22); pfill(BLU, 1.2); txt("COINBASE", 520, 830, F.title(92), "#FFFFFF", "center"); ctx.restore();
      panel(520, 1140, 860, 370, " ", 0.004, 1, C.red); txt("MONEY OUT", 125, 996, F.title(40), "#FFFFFF", "left");
      for (let i = 0; i < 7; i++) { const ph = (t * 0.75 + i / 7) % 1; coin(lerp(520, 150 + i * 122, ph), lerp(880, 1300, ph * ph), 38, "$", C.yellow, C.ink, clamp(Math.sin(ph * Math.PI) * 5) * (ph > 0.6 ? clamp((1 - ph) * 4) : 1)); }
      ctx.save(); ctx.translate(520, 1190); ctx.scale(nk, nk); title("$87.5M", 0, 85, 250, C.yellow, "center", 1, 800); ctx.restore();
      SRC("Coinbase, 29 Dec 2026", 520, 1368, 1);
    },
    // 1: promise — three things this video opens
    (t, S) => {
      const R = [["THE TRICK", Q.trick1, "how fake deposits got in"], ["THE MISSING CHECK", Q.miss1, "what nobody asked"], ["CUSTOMER MONEY", Q.cust1, "was it touched?"]];
      R.forEach(([s, at, sub], i) => { const y = 530 + i * 310, k = pop(t, S.t0 + 0.04 + i * 0.13, 0.35), on = t > at - 0.1 && (i === 2 || t < R[i + 1][1] - 0.1), z = on ? 1.03 : 1;
        ctx.save(); ctx.translate(520, y); ctx.scale(z, z); ctx.translate(-520, -y); ctx.translate(...boil(t, 20 + i, on ? 3 : 1.4)); pcard(520, y, 860, 280, (i - 1) * 0.006, on ? "#FFE9A8" : C.card, 20, k);
        stepBadge(i + 1, 135, y - 95, true, k);
        if (i === 0) mbox(250, y - 24, 170, t, k, { name: Math.floor(t * 3) % 2 ? "NAME A" : "NAME B", col: Math.floor(t * 3) % 2 ? BLU : C.red });
        else if (i === 1) { ctx.save(); ctx.globalAlpha = clamp(k); rr(165, y - 80, 170, 170, 18); ctx.setLineDash([16, 12]); ctx.lineDashOffset = -Math.floor(t * 12) * 3; ctx.lineWidth = 8; ctx.strokeStyle = C.red; ctx.stroke(); ctx.setLineDash([]); txt("?", 250, y + 62, F.title(150), C.red, "center"); ctx.restore(); }
        else { for (let j = 0; j < 3; j++) coin(200 + j * 52, y + 10 + Math.sin(t * 5 + j) * 10, 56, "$", C.yellow, C.ink, k); }
        let p = 86; while (measure(s, F.title(p)) > 540) p -= 2; txt(s, 385, y + 12, F.title(p), C.ink, "left", k); txt(sub, 388, y + 72, F.ui(600, 42), C.ink2, "left", k); ctx.restore(); });
    },
    // 2: context — Christmas Day, 298 attempts, 54 accounts, Solana
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), c = Math.round(298 * inOut(seg(t, Q.n298 - 0.1, Q.dep2 + 0.15))), b = Math.max(0, pop(t, S.t0 + 0.3, 0.35)), k54 = Math.max(0, pop(t, Q.n54 - 0.15, 0.35)), sl = Math.max(0, pop(t, Q.sol2 - 0.12, 0.35));
      ctx.save(); ctx.translate(...boil(t, 9, 2)); pcard(235, 560, 310, 370, -0.03, C.card, 14, a); ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(235, 560); ctx.rotate(-0.03); ctx.beginPath(); ctx.roundRect(-155, -185, 310, 96, [14, 14, 0, 0]); pfill(C.red, 0, 0.08); txt("DECEMBER", 0, -118, F.title(56), "#FFFFFF", "center"); txt("25", 0, 135, F.title(230), C.ink, "center"); ctx.restore(); ctx.restore();
      panel(700, 560, 500, 370, "FAKE DEPOSITS TRIED", 0.01, b, C.ink);
      if (c > 0) title(String(c), 700, 690, 250, C.yellow, "center", 1, 440); else { for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; slip(700, lerp(440, 700, ph), 210, "FAKE", "deposit", t, b * clamp(Math.sin(ph * Math.PI) * 4), "ghost", (i - 1) * 0.06); } }
      const w0 = k54 > 0; panel(520, 985, 860, 400, w0 ? "54 ACCOUNTS" : "ACCOUNTS USED", -0.004, Math.max(0, pop(t, S.t0 + 0.45, 0.35)), BLU);
      const m = w0 ? Math.round(54 * seg(t, Q.n54 - 0.1, Q.n54 + 0.6)) : 0;
      for (let i = 0; i < 54; i++) { const x = 146 + (i % 9) * 93.5, y = 868 + Math.floor(i / 9) * 53, on = i < m, tw = (Math.floor(t * 8) + i * 5) % 17 === 0; ctx.save(); ctx.globalAlpha = clamp((t - S.t0 - 0.5) * 4); rr(x - 40, y - 20, 80, 42, 8); pfill(on ? (tw ? C.yellow : C.red) : tw ? C.amber : C.creamDk, 0.3, 0.06); ctx.beginPath(); ctx.arc(x - 24, y + 1, 7, 0, 7); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.fillRect(x - 10, y - 3, 38, 8); ctx.restore(); }
      big("ALL ON SOLANA", 520, 1278, 100, C.teal, "#FFFFFF", -0.014, sl); if (sl <= 0) arrow(200, 1278, 840, 1278, t, a, C.ink2, true, 1.2);
      SRC("Coinbase, 29 Dec 2026", 520, 1378, a);
    },
    // 3: the mailbox — number = address, name = who controls it
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.4), nn = Math.max(0, pop(t, Q.num3 - 0.12, 0.35)), nm = Math.max(0, pop(t, Q.own3 - 0.12, 0.35));
      rain(520, 380, 700, t, clamp((t - S.t0 - 0.25) * 4), 3, 54, 110);
      mbox(520, 830, 520, t, a, { name: "OWNER'S NAME", col: C.card, ink: C.ink, ring: nm > 0 ? "name" : nn > 0 ? "num" : null, rk: nm > 0 ? tk(t, Q.own3, 0.3) : tk(t, Q.num3, 0.3) });
      pcard(275, 1290, 400, 210, -0.012, C.yellow, 18, nn); txt("THE NUMBER", 275, 1275, F.title(70), C.ink, "center", nn); txt("the account's address", 275, 1340, F.ui(700, 34), C.ink, "center", nn);
      pcard(745, 1290, 400, 210, 0.012, C.red, 18, nm); txt("THE NAME", 745, 1275, F.title(70), "#FFFFFF", "center", nm); txt("who controls it", 745, 1340, F.ui(700, 34), "#FFFFFF", "center", nm);
      if (nn <= 0) big("1 BOX = 1 TOKEN ACCOUNT", 520, 1290, 76, C.ink, "#FFFFFF", -0.012, Math.max(0, pop(t, S.t0 + 0.3, 0.35)));
      exampleTag(850, 640, a);
    },
    // 4: the trick — Coinbase's name goes on; in one transaction the box closes, reopens under the attacker's name, tokens drop in
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.4), cb = seg(t, Q.cb4 - 0.08, Q.cb4 + 0.2), ot = Math.max(0, pop(t, Q.one4 - 0.12, 0.4)), cl = inOut(seg(t, Q.close4 - 0.08, Q.close4 + 0.3)), ro = seg(t, Q.reop4 - 0.05, Q.reop4 + 0.35), at = seg(t, Q.att4 - 0.08, Q.att4 + 0.2), dr = clamp((t - Q.drop4 + 0.1) * 4);
      if (ot > 0) { ctx.save(); ctx.globalAlpha = clamp(ot); rr(100, 375, 840, 770, 30); pfill("#F6E3B8", 0.8); ctx.setLineDash([26, 16]); ctx.lineDashOffset = -Math.floor(t * 12) * 5; ctx.lineWidth = 9; ctx.strokeStyle = C.amber; rr(116, 391, 808, 738, 22); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
      rain(520, 420, 640, t, dr, 3, 50, 100);
      const fold = cl >= 1 ? lerp(0.08, 1, backOut(ro, 1.2)) : 1 - 0.92 * cl, open = t < Q.cb4 - 0.1 ? 1 : ro > 0 || cb >= 1 ? (t < Q.close4 - 0.1 ? 1 : 0) : 1;
      mbox(520, 745, 460, t, a, { name: ro > 0 ? "ATTACKER" : "COINBASE", col: ro > 0 ? C.red : BLU, nk: ro > 0 ? (at > 0 ? backOut(at) : 0) : cb > 0 ? backOut(cb) : 0, fold, open });
      if (cb <= 0) { const w = 1 + 0.05 * Math.sin(Math.floor(t * 12) * 0.9); ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(520, 864); ctx.scale(w, w); ctx.setLineDash([18, 12]); ctx.lineDashOffset = -Math.floor(t * 12) * 5; ctx.lineWidth = 7; ctx.strokeStyle = C.yellow; rr(-185, -44, 370, 88, 10); ctx.stroke(); ctx.setLineDash([]); txt("NAME?", 0, 22, F.title(62), C.yellow, "center"); ctx.restore(); }
      if (ot > 0) big("ONE TRANSACTION", 520, 415, 64, C.amber, C.ink, -0.01, ot);
      const ST = [["CLOSE", Q.close4], ["REOPEN", Q.reop4], ["FILL", Q.drop4]];
      if (ot > 0) ST.forEach(([s, at2], i) => { const x = 235 + i * 285, on = t > at2 - 0.1, k = Math.max(0, pop(t, Q.one4 - 0.05 + i * 0.1, 0.3)); pcard(x, 1265, 265, 190, (i - 1) * 0.012, on ? (i === 2 ? C.yellow : i ? "#FBD0C4" : "#FFE9A8") : C.card, 16, k); stepBadge(i + 1, x - 95, 1205, on, k); txt(s, x, 1310, F.title(74), on ? C.ink : C.ink3, "center", k); if (i < 2) arrow(x + 128, 1265, x + 158, 1265, t, k, C.ink2, false); });
      else { panel(520, 1265, 860, 210, "STEP ONE", 0.005, Math.max(0, pop(t, S.t0 + 0.2, 0.35)), C.ink); txt(cb > 0 ? "COINBASE'S NAME GOES ON" : "AN EMPTY BOX", 520, 1325, F.title(cb > 0 ? 80 : 96), cb > 0 ? BLU : C.ink, "center", clamp((t - S.t0 - 0.25) * 5)); }
      exampleTag(850, 1100, a);
    },
    // 5: what the software saw — number ok, name never checked, deposit credited
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.4), p2 = Math.max(0, pop(t, S.t0 + 0.2, 0.35)), n1 = tk(t, Q.num5, 0.3), n2 = tk(t, Q.didnt5, 0.3), nm = Math.max(0, pop(t, Q.name5 - 0.1, 0.3)), cr = Math.max(0, pop(t, Q.cred5 - 0.1, 0.35));
      rain(275, 385, 600, t, clamp((t - Q.land5 + 0.2) * 5), 2, 44, 90);
      mbox(275, 680, 360, t, a, { name: "ATTACKER", col: C.red, ring: n2 > 0 ? "name" : "num", rk: n2 > 0 ? n2 : n1 });
      panel(735, 685, 430, 600, "COINBASE'S SOFTWARE", 0.008, p2, BLU);
      txt("NUMBER", 550, 530, F.title(62), C.ink, "left", p2); txt("77", 550, 625, F.title(84), BLU, "left", p2); if (n1 > 0) check(860, 575, 1.5, G, n1); else loopArrow(860, 570, 38, t, C.amber, p2, 5);
      ctx.save(); ctx.globalAlpha = clamp(p2); ctx.fillStyle = C.creamDk; ctx.fillRect(545, 675, 380, 4); ctx.restore();
      txt("NAME", 550, 775, F.title(62), n2 > 0 ? C.red : C.ink3, "left", p2); txt(n2 > 0 ? "?" : "…", 860, 800, F.title(120), n2 > 0 ? C.red : C.ink3, "center", p2); big("NOT CHECKED", 735, 895, 66, C.red, "#FFFFFF", -0.03, nm);
      panel(520, 1210, 860, 310, "ATTACKER'S COINBASE BALANCE", -0.004, Math.max(0, pop(t, S.t0 + 0.35, 0.35)), cr > 0 ? G : C.ink);
      const v = Math.round(1000 * seg(t, Q.cred5 - 0.05, Q.cred5 + 0.45)); txt("$" + v.toLocaleString("en-US"), 140, 1300, F.title(150), cr > 0 ? G : C.ink, "left", clamp((t - S.t0 - 0.4) * 4)); big("CREDITED", 740, 1250, 88, G, "#FFFFFF", -0.03, cr); if (cr <= 0) txt("waiting…", 740, 1265, F.ui(700, 48), C.ink3, "center", p2 * (0.65 + 0.35 * Math.sin(t * 8)));
      exampleTag(860, 1345, a);
    },
    // 6: the turn — the attacker still holds the tokens, so the same money goes round again
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.4), rd = clamp((t - Q.round6 + 0.15) * 3), sm = Math.max(0, pop(t, Q.sm6 - 0.1, 0.35)), n4 = Math.max(0, pop(t, Q.n409 - 0.1, 0.4)), re = tk(t, Q.reu6, 0.3);
      const X = 520, Y = 650, RX = 270, RY = 190;
      ctx.save(); ctx.globalAlpha = clamp(a) * 0.9; ctx.setLineDash([6, 20]); ctx.lineCap = "round"; ctx.lineDashOffset = -Math.floor(t * 12) * 6 * rd; ctx.lineWidth = 11; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(X, Y, RX, RY, 0, 0, 7); ctx.stroke(); ctx.restore();
      for (let i = 0; i < 4; i++) { const sp = rd > 0 ? (t - Q.round6 + 0.15) * 2.6 : 0, an = Math.PI + (i - 1.5) * 0.38 + sp; coin(X + Math.cos(an) * RX, Y + Math.sin(an) * RY + (rd ? 0 : Math.sin(t * 5 + i) * 6), 50, "$", C.yellow, C.ink, a); }
      pcard(225, 650, 290, 230, -0.02, C.red, 20, a); txt("ATTACKER", 225, 640, F.title(66), "#FFFFFF", "center", a); txt("still has it all", 225, 700, F.ui(700, 34), "#FFFFFF", "center", a);
      mbox(810, 630, 250, t, a, { name: "ATTACKER", col: C.red });
      const loops = rd > 0 ? Math.floor((t - Q.round6 + 0.15) * 2.6 / (Math.PI * 2) * 2) + 1 : 0;
      if (rd > 0) seal(520, 650, 100, "×" + Math.min(9, loops + 1), "AGAIN", t, Math.max(0, pop(t, Q.round6 - 0.1, 0.3)), 90); else txt("SAME COINS", 520, 670, F.title(62), C.ink, "center", a);
      if (sm > 0) { panel(520, 1140, 860, 380, "SECURITY FIRM SLOWMIST SAYS", 0.004, sm, C.ink); if (n4 > 0) title("$409,000", 520, 1212, 180, C.yellow, "center", n4, 790); else loopArrow(520, 1160, 60, t, C.amber, sm, 5); if (re > 0) { big("REUSED, OVER AND OVER", 520, 1298, 58, C.red, "#FFFFFF", -0.01, Math.max(0, pop(t, Q.reu6 - 0.08, 0.3))); } else txt("in circulating funds", 520, 1300, F.ui(700, 36), C.ink2, "center", sm); }
      else { panel(520, 1140, 860, 380, "FAKE CREDITS AT COINBASE", 0.004, a, BLU); const n = rd > 0 ? Math.min(6, 1 + Math.floor((t - Q.round6 + 0.15) * 3.6)) : 1; for (let i = 0; i < 6; i++) { const x = 235 + (i % 3) * 285, y = 1085 + Math.floor(i / 3) * 130, on = i < n; rr(x - 130, y - 52, 260, 106, 12); ctx.save(); ctx.globalAlpha = clamp(a); if (on) pfill(i % 2 ? "#CFE6D6" : "#DDEBDD", 0.6); else { ctx.setLineDash([10, 9]); ctx.lineWidth = 4; ctx.strokeStyle = C.creamDk; ctx.stroke(); ctx.setLineDash([]); } ctx.restore(); if (on) txt("+ CREDIT", x, y + 20, F.title(56), G, "center", a); } }
      if (sm > 0) SRC("SlowMist analysis, via ChainCatcher + TokenPost", 520, 1378, sm); else exampleTag(520, 1370, a); if (sm > 0) exampleTag(520, 905, sm);
    },
    // 7: the clock — alarm at 8 minutes, last fake credit at 34
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.4), m = t < Q.last7 ? 8 * inOut(seg(t, S.t0 + 0.2, Q.n8 + 0.1)) : lerp(8, 34, inOut(seg(t, Q.last7, Q.n34 + 0.15))), k8 = Math.max(0, pop(t, Q.n8 - 0.1, 0.35)), k34 = Math.max(0, pop(t, Q.n34 - 0.1, 0.35));
      dial(520, 710, 325, m, t, a, "MINUTES IN");
      bell(845, 430, 1.7, t, k8 > 0 ? C.red : C.ink3, a, k8 > 0 ? 1 : 0);
      pcard(290, 1225, 420, 270, -0.01, k8 > 0 ? "#FFE9A8" : C.card, 18, a); txt(k8 > 0 ? "8 MIN" : "…", 290, 1240, F.title(130), C.ink, "center", a); txt("alarm goes off", 290, 1315, F.ui(700, 42), C.ink2, "center", a);
      pcard(750, 1225, 420, 270, 0.01, k34 > 0 ? C.red : C.card, 18, a); txt(k34 > 0 ? "34 MIN" : "…", 750, 1240, F.title(130), k34 > 0 ? "#FFFFFF" : C.ink3, "center", a); txt("last fake credit", 750, 1315, F.ui(700, 42), k34 > 0 ? "#FFFFFF" : C.ink3, "center", a);
      SRC("Coinbase, 29 Dec 2026", 520, 1392, a);
    },
    // 8: the fix — read the name before crediting; every site that takes Solana deposits
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.4), wh = tk(t, Q.who8, 0.3), nw = tk(t, Q.now8, 0.3), an = Math.max(0, pop(t, Q.any8 - 0.1, 0.35)), ck = tk(t, Q.chk8, 0.3), cs = tk(t, Q.cas8, 0.3);
      mbox(275, 640, 360, t, a, { name: "ATTACKER", col: C.red });
      const lx = wh > 0 ? 275 : 275 + Math.sin(t * 2.2) * 90, ly = wh > 0 ? lerp(560, 735, inOut(wh)) : 560 + Math.cos(t * 2.2) * 40; lens(lx, ly + Math.sin(t * 4) * 5, lerp(95, 168, inOut(wh)), a);
      panel(735, 650, 430, 560, "BEFORE ADDING MONEY", 0.008, Math.max(0, pop(t, S.t0 + 0.15, 0.35)), G);
      txt("RIGHT NUMBER?", 548, 510, F.title(48), C.ink, "left", a); check(895, 495, 0.85, G, a); ctx.save(); ctx.globalAlpha = clamp(a); if (wh > 0) { rr(535, 560, 400, 210, 12); pfill("#FFE9A8", 0.3); } ctx.restore();
      txt("WHO OWNS", 548, 645, F.title(64), wh > 0 ? C.red : C.ink3, "left", a); txt("IT NOW?", 548, 730, F.title(64), wh > 0 ? C.red : C.ink3, "left", a); if (nw > 0) cross(875, 668, 40, nw); else if (wh > 0) loopArrow(875, 668, 34, t, C.amber, 1, 5);
      if (nw > 0) big("NOT US: REJECT", 735, 860, 62, C.red, "#FFFFFF", -0.025, Math.max(0, pop(t, Q.now8 + 0.1, 0.3)));
      if (an > 0) { panel(520, 1190, 860, 330, "TAKES SOLANA DEPOSITS? SAME CHECK", -0.004, an, C.ink); ["EXCHANGE", "WALLET APP", "CRYPTO CASINO"].forEach((s, i) => { const x = 238 + i * 282, on = i < 2 ? tk(t, Q.chk8 + i * 0.12, 0.25) : cs, hot = i === 2 && cs > 0; rr(x - 130, 1105, 260, 220, 14); ctx.save(); ctx.globalAlpha = clamp(an); pfill(hot ? C.yellow : C.card2, 0.6); ctx.restore(); if (on > 0) check(x, 1180, 1.25, G, on); else loopArrow(x, 1180, 34, t + i, C.amber, an, 4); let p = 54; while (measure(s, F.title(p)) > 235) p -= 1; txt(s, x, 1295, F.title(p), C.ink, "center", an); }); }
      else { panel(520, 1190, 860, 330, "ONE QUESTION", -0.004, a, C.ink); txt(wh > 0 ? "WHOSE NAME IS ON IT?" : "BEFORE YOU PAY OUT…", 520, 1250, F.title(100), wh > 0 ? C.red : C.ink, "center", a); }
      exampleTag(300, 960, a);
    },
    // 9: were customers hit — four rows, attributed to Coinbase
    (t, S) => {
      const R = [["CUSTOMER MONEY", "NOT TOUCHED", Q.no9, G], ["COMPANY CASH", "−$87.5M", Q.cash9, C.red], ["ITS SYSTEMS", "NO BREAK-IN", Q.nob9, G], ["THE BUG", "FIXED", Q.fix9, G]];
      R.forEach(([l, v, at, col], i) => { const y = 465 + i * 232, k = pop(t, S.t0 + 0.04 + i * 0.09, 0.35), on = tk(t, at, 0.3), vk = Math.max(0, pop(t, at - 0.1, 0.32));
        ctx.save(); ctx.translate(...boil(t, 40 + i, i === 1 && on > 0 ? 3.5 : 1.4)); pcard(520, y, 860, 208, (i % 2 ? 1 : -1) * 0.004, on > 0 ? (i === 1 ? "#FBE0D8" : "#E1EFE3") : C.card, 18, k);
        txt(l, 125, y + 21, F.title(56), C.ink, "left", k); let p = 74; while (measure(v, F.title(p)) > 310) p -= 2; if (on > 0) { big(v, 750, y, p, col, "#FFFFFF", -0.02, vk); } else loopArrow(750, y, 36, t + i * 0.3, C.amber, k, 5); ctx.restore(); });
      SRC("Coinbase, 29 Dec 2026", 520, 1310, 1); 
    },
    // 10: verdict — the chain worked; the number was read, the name wasn't
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.4), fn = tk(t, Q.fine10, 0.3), nu = tk(t, Q.num10, 0.3), na = tk(t, Q.name10, 0.3);
      pcard(520, 470, 860, 200, -0.005, C.card, 20, a); for (let i = 0; i < 4; i++) { const x = 160 + i * 88, on = Math.floor(t * 5) % 4 === i; rr(x - 34, 436, 68, 68, 12); ctx.save(); ctx.globalAlpha = clamp(a); pfill(on ? C.yellow : C.teal, 0.5); if (i < 3) { ctx.fillStyle = C.ink2; ctx.fillRect(x + 34, 465, 20, 10); } ctx.restore(); }
      txt("THE CHAIN", 495, 492, F.title(68), C.ink, "left", a); check(860, 470, 1.35, G, fn); if (fn <= 0) loopArrow(860, 470, 34, t, C.amber, a, 5);
      rain(330, 600, 820, t, a, 2, 44, 100);
      mbox(330, 930, 430, t, a, { name: "ATTACKER", col: C.red, ring: na > 0 ? "name" : nu > 0 ? "num" : null, rk: na > 0 ? na : nu });
      pcard(765, 800, 340, 260, 0.014, C.card, 18, a); txt("NUMBER", 765, 775, F.title(72), C.ink, "center", a); if (nu > 0) check(765, 855, 1.5, G, nu); else loopArrow(765, 850, 34, t, C.amber, a, 5);
      pcard(765, 1090, 340, 260, -0.014, na > 0 ? "#FBD0C4" : C.card, 18, a); txt("NAME", 765, 1065, F.title(72), na > 0 ? C.red : C.ink, "center", a); if (na > 0) cross(765, 1145, 46, na); else txt("?", 765, 1190, F.title(110), C.ink3, "center", a * (0.75 + 0.25 * Math.sin(t * 7)));
      big("READ THE NAME", 520, 1335, 112, C.red, "#FFFFFF", -0.015, Math.max(0, pop(t, Q.name10 - 0.05, 0.35)));
      if (na <= 0) txt("example", 520, 1345, F.ui(600, 26), C.ink, "center", a);
    },
    // 11: CTA — a message to forward, the alarm question
    (t, S) => {
      const a = pop(t, S.t0 + 0.04, 0.4), sk = Math.max(0, pop(t, Q.send11 - 0.12, 0.4)), ck = Math.max(0, pop(t, S.t0 + 0.3, 0.4)), e8 = t > Q.e11 - 0.08, fl = t > Q.slow11 - 0.05 ? 2 : t > Q.fast11 - 0.05 ? 1 : 0;
      const L = ["Company cash, not customers'", "Fake deposits, not a break-in", "The bug is fixed"];
      friendBubble(520, 590, 860, 430, a, "#DDE5FA"); txt("THAT COINBASE HACK?", 140, 470, F.title(76), BLU, "left", a);
      L.forEach((s, i) => { const k = tk(t, S.t0 + 0.4 + i * 0.4, 0.3); txt(s, 215, 565 + i * 82, F.ui(700, 46), C.ink, "left", k); check(165, 550 + i * 82, 0.75, G, k); });
      txt("Source: Coinbase", 880, 785, F.ui(500, 24), C.ink2, "right", a);
      ctx.save(); ctx.globalAlpha = clamp(sk); ctx.translate(560, 905); ctx.rotate(-0.02); const s1 = lerp(0.6, 1, clamp(sk)) * (1 + 0.02 * Math.sin(Math.floor(t * 12) * 0.8)); ctx.scale(s1, s1); rr(-330, -62, 660, 124, 62); pfill(C.yellow, 1); txt("↗ SEND TO A FRIEND", 0, 18, F.ui(700, 54), C.ink, "center"); ctx.restore();
      pcard(520, 1180, 860, 370, 0.004, e8 ? "#FFE9A8" : C.card, 20, ck); if (ck > 0) { ctx.save(); ctx.globalAlpha = clamp(ck); clock(215, 1125, 90, t, 1, C.red, 6); bell(320, 1050, 0.7, t, C.red, 1, 1); txt(e8 ? "8 MINUTES" : Math.min(8, Math.floor((t - S.t0) * 4)) + " MINUTES", 385, 1130, F.title(100), C.ink, "left"); txt("to the alarm", 390, 1185, F.ui(700, 40), C.ink2, "left");
        [["FAST", 1, G], ["SLOW", 2, C.red]].forEach(([s, id, col], i) => { const on = fl === id || (t > Q.tell11 && Math.floor(t * 3) % 2 === i); rr(130 + i * 400, 1235, 380, 100, 50); pfill(on ? col : C.card2, 0.7); txt("💬 " + s + "?", 320 + i * 400, 1303, F.ui(700, 50), on ? "#FFFFFF" : C.ink, "center"); }); ctx.restore(); }
      txt("educational, not financial advice", 520, 1395, F.ui(500, 24), C.ink2, "center", a);
    },
    // 12: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 760, 290, "$87.5M", "READ THE NAME", t, p, 190);
      spark(190, 500, 54, t, C.yellow, p); spark(890, 1030, 42, t, C.yellow, p); spark(210, 1040, 30, t, C.yellow, p);
      strip("Follow for one of these every day", 540, 1230, 50, C.ink, C.card, -0.015, seg(t, S.t0 + 0.25, S.t0 + 0.6), F.ui(700, 50));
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
