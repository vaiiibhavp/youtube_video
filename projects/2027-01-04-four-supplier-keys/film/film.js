// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with the creator's Lottie host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1080): one machine diagram that builds up across the reel · paper-strip captions (y ~1215)
// · the host (the creator's Lottie character, bottom centre, from y ~1380 down). Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: cybersecurity across the iGaming supplier chain (topic sheet row 14): four suppliers, four keys, one hole, the fix.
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
  const KICKER = "SUPPLIER SECURITY";
  const HEAD = [
    ["4 SUPPLIERS HOLD KEYS", "TO YOUR CASINO."], ["4 KEYS. 1 CHAIN.", "1 FIX."], ["KEY 1: THE PLATFORM", "EVERY BRAND AT ONCE."],
    ["KEY 2: THE STUDIO", "STOLEN KEY, FAKE WIN."], ["KEY 3: PAYMENTS", "FAKE DEPOSIT, REAL BALANCE."], ["KEY 4: IDENTITY", "A FACE CAN'T RESET."],
    ["WHERE IT BREAKS:", "1 HOLE, 3 BRANDS."], ["SAME SOFTWARE,", "SAME HOLE."], ["THE FIX:", "CUT SMALLER KEYS."],
    ["THEN CHECK", "EVERY MESSAGE."], ["AND TEST", "THE OFF SWITCH."], ["YOU CHOOSE", "WHAT EACH KEY OPENS."],
    ["RUNNING A PLATFORM?", "SAVE THIS."], ["FOUR KEYS.", "ONE IS ENOUGH."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "rose", "rose", "cream", "cream", "cream", "rose", "cream", "terra"];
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
  [["attacker", 0, "attacker"], ["one0", 0, "one"], ["opens1", 1, "opens"], ["chain1", 1, "chain"], ["fix1", 1, "fix"], ["small1", 1, "small"],
   ["acc2", 2, "accounts"], ["wal2", 2, "wallet"], ["hole2", 2, "hole"], ["every2", 2, "every"], ["it2", 2, "it."],
   ["bet3", 3, "bet"], ["pay3", 3, "pay"], ["stolen3", 3, "stolen"], ["fake3", 3, "fake"],
   ["dep4", 4, "deposit"], ["landed4", 4, "landed"], ["fake4", 4, "Fake"], ["bal4", 4, "balances"], ["money4", 4, "money"], ["there4", 4, "there"],
   ["pass5", 5, "passports"], ["self5", 5, "selfies"], ["reset5", 5, "reset"], ["cant5", 5, "can't"], ["face5", 5, "face"],
   ["breaks6", 6, "breaks"], ["res6", 6, "researcher"], ["hole6", 6, "hole"], ["n6", 6, "800,000"], ["three6", 6, "three"], ["reach6", 6, "reach"],
   ["same7", 7, "Same"], ["hole7", 7, "hole"], ["small8", 8, "smaller"], ["own8", 8, "own"], ["opens8", 8, "opens"], ["exp8", 8, "expires"],
   ["sig9", 9, "signature"], ["seal9", 9, "seal"], ["conf9", 9, "confirm"], ["look9", 9, "lookup"],
   ["switch10", 10, "switch"], ["cut10", 10, "Cut"], ["rest10", 10, "rest"], ["run10", 10, "running"],
   ["choose11", 11, "choose"], ["opens11", 11, "opens"], ["save", 12, "Save"], ["which", 12, "Which"], ["enough13", 13, "enough"]].forEach((c) => cue(...c));
  Q.win3 = lines[3].words[lines[3].words.length - 1].t0;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 6 && k !== 11 && k !== 13) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 1.0 }); ev(Q.one0, "alert");
  ev(Q.opens1, "pop"); ev(Q.chain1, "snap"); ev(Q.small1, "chime");
  ev(Q.acc2, "pop"); ev(Q.wal2, "pop"); ev(Q.hole2, "stamp"); ev(Q.every2, "alert");
  ev(Q.bet3, "tick"); ev(Q.pay3, "chime"); ev(Q.stolen3, "pop"); ev(Q.win3, "stamp");
  ev(Q.landed4, "chime"); ev(Q.fake4, "alert"); ev(Q.there4, "stamp");
  ev(Q.pass5, "pop"); ev(Q.self5, "pop"); ev(Q.reset5, "snap"); ev(Q.face5, "stamp");
  ev(lines[6].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[6].t0, "hit"); ev(Q.hole6, "alert"); ev(Q.n6, "hit"); ev(Q.reach6, "stamp");
  ev(Q.hole7, "stamp");
  ev(Q.small8, "snap"); ev(Q.own8, "lock"); ev(Q.exp8, "chime");
  ev(Q.sig9, "lock"); ev(Q.seal9, "stamp"); ev(Q.look9, "chime");
  ev(Q.cut10, "snap"); ev(Q.run10, "chime");
  ev(lines[11].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[11].t0, "hit"); ev(Q.opens11, "chime");
  ev(Q.save, "snap"); ev(Q.which, "pop"); ev(Q.enough13, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [Q.one0, Q.win3, Q.n6];   // red "surprise" ticks around the host's head
  const QUESTION = [[lines[12].t0 - 0.1, Q.save - 0.2], [Q.which - 0.1, lines[12].words.find((w) => w.w === "most?").t1 + 0.2]];   // "Running a platform?" / "Which key…?"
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
  const pop = (t, at, dur = 0.3) => backOut(seg(t, at, at + dur));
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
    title(big, 0, w * 0.28, Math.round(w * 0.42), C.ink, "center", 1, w * 0.9);
    if (flip > 0 && flip < 1) { ctx.save(); ctx.translate(0, -w * 0.27); ctx.scale(1, 1 - flip); rr(-w / 2, 0, w, w * 0.8, 10); pfill(C.card2, 0.6); ctx.restore(); }
    ctx.restore();
  }

  // ---------- props for this reel: keys, the casino box, messages ----------
  // a paper key: ring + shaft + teeth (about 200 px long at s = 1)
  function keyG(cx, cy, s, color = C.yellow, rot = 0, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
    ctx.beginPath(); ctx.arc(-62, 0, 40, 0, Math.PI * 2); ctx.moveTo(-46, 0); ctx.arc(-62, 0, 16, 0, Math.PI * 2, true);
    ctx.moveTo(-26, -11); ctx.lineTo(98, -11); ctx.lineTo(98, 40); ctx.lineTo(76, 40); ctx.lineTo(76, 11); ctx.lineTo(58, 11); ctx.lineTo(58, 32); ctx.lineTo(38, 32); ctx.lineTo(38, 11); ctx.lineTo(-26, 11); ctx.closePath();
    pfill(color, 0.8, 0.12);
    ctx.restore();
  }
  // the casino: a box with marquee bulbs around the edge
  function casino(cx, cy, w, h, t, a = 1, hot = 0, sub = "accounts · wallet · cashier") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); arrive(a, cx, cy); ctx.translate(...boil(t, 611, hot > 0.5 ? 6 : 1.5));
    rr(cx - w / 2, cy - h / 2, w, h, 20); pfill(hot > 0.5 ? "#8E2C1B" : C.ink, 1.2, 0.08);
    rr(cx - w / 2 + 24, cy - h / 2 + 24, w - 48, h - 48, 12); pfill(hot > 0.5 ? "#FBE0D8" : C.card, 0.2, 0.08);
    const nx = Math.round(w / 34), ny = Math.round(h / 34), f = Math.floor(t * 6);
    const bulb = (x, y, i) => { ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fillStyle = (i + f) % 2 ? C.yellow : hot > 0.5 ? C.red : "#8A7A4A"; ctx.fill(); };
    for (let i = 0; i <= nx; i++) { const x = cx - w / 2 + 14 + i * (w - 28) / nx; bulb(x, cy - h / 2 + 12, i); bulb(x, cy + h / 2 - 12, i + 1); }
    for (let i = 1; i < ny; i++) { const y = cy - h / 2 + 12 + i * (h - 24) / ny; bulb(cx - w / 2 + 12, y, i); bulb(cx + w / 2 - 12, y, i + 1); }
    title("YOUR CASINO", cx, cy + (sub ? 6 : 18), 54, hot > 0.5 ? C.red : C.yellow, "center", 1, w - 80);
    if (sub) txt(sub, cx, cy + 46, F.ui(700, 22), C.ink2, "center");
    ctx.restore();
  }
  const SUP = [["PLATFORM", "accounts + wallet"], ["GAME STUDIO", "spins + wins"], ["PAYMENTS", "deposits"], ["IDENTITY", "ID checks"]];
  const KCOL = [C.blue, C.amber, C.teal, C.lilac];
  // the four keys as a row of tags; lit = current one (red outline), earlier ones ticked, later ones waiting
  const KR_X = [186, 422, 658, 894];
  function keyRow(t, y, lit, a = 1) {
    if (a <= 0) return;
    SUP.forEach(([h], i) => {
      const on = i === lit, done = i < lit;
      ctx.save(); ctx.globalAlpha *= clamp(a) * (on || done ? 1 : 0.8); ctx.translate(...boil(t, 300 + i, on ? 2 : 0.8));
      rr(KR_X[i] - 108, y - 48, 216, 96, 14); pfill(on ? "#FFF7D6" : C.card, on ? 1 : 0.6);
      if (on) { ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(KR_X[i] - 108, y - 48, 216, 96, 14); ctx.stroke(); }
      keyG(KR_X[i] + 4, y - 14, 0.5, on || done ? KCOL[i] : C.creamDk, on ? 0.08 * Math.sin(Math.floor(t * 12) * 0.5) : 0);
      txt(h, KR_X[i] + 4, y + 36, F.ui(700, 23), on || done ? C.ink : C.ink2, "center");
      ctx.restore();
      stepBadge(i + 1, KR_X[i] - 100, y - 44, on || done, a);
    });
  }
  // a message slip that rides a straight line, k = 0..1
  function slip(s, x0, y0, x1, y1, k, bg = C.card, ink = C.ink, px = 30) {
    if (k <= 0 || k >= 1) return;
    const e = inOut(k); chip(s, lerp(x0, x1, e), lerp(y0, y1, e) - 16 * Math.sin(k * Math.PI), clamp(Math.sin(k * Math.PI) * 5), bg, ink, -0.03, px);
  }
  // big balance card with a value that can turn red
  function balance(cx, cy, w, head, val, t, a = 1, bad = 0, sub = "") {
    if (a <= 0) return;
    ctx.save(); ctx.translate(...boil(t, 620 + cx, bad > 0.5 ? 5 : 1.2)); panel(cx, cy, w, 220, head, 0.01, a, bad > 0.5 ? C.red : C.ink, bad > 0.5 ? "#FBE0D8" : C.card);
    title(val, cx, cy + 62, 78, bad > 0.5 ? C.red : C.yellow, "center", a, w - 50);
    if (sub) txt(sub, cx, cy + 96, F.ui(700, 22), C.ink2, "center", a);
    ctx.restore();
  }
  function lock(cx, cy, s, color = C.green, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink2; ctx.beginPath(); ctx.arc(0, -12, 20, Math.PI, 2 * Math.PI); ctx.stroke();
    rr(-32, -12, 64, 50, 9); pfill(color, 0.6, 0.06); ctx.beginPath(); ctx.arc(0, 10, 7, 0, 7); ctx.fillStyle = "#FFFFFF"; ctx.fill();
    ctx.restore();
  }
  // a jagged hole torn in paper
  function hole(cx, cy, r, t, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(clamp(a, 0, 1.15), clamp(a, 0, 1.15)); ctx.beginPath();
    for (let i = 0; i < 18; i++) { const an = i / 18 * Math.PI * 2, q = r * (i % 2 ? 1 : 0.72) * (0.92 + 0.12 * rnd(i * 5.1)); ctx.lineTo(Math.cos(an) * q, Math.sin(an) * q * 0.8); }
    ctx.closePath(); pfill("#1B1210", 0.4, 0.05); ctx.lineWidth = 5; ctx.strokeStyle = (Math.floor(t * 6) % 2) ? C.red : "#F0795F"; ctx.stroke(); ctx.restore();
  }

  // ---------- scenes (one per voice line) ----------
  const CORN = [[222, 455], [858, 455], [222, 965], [858, 965]], CIN = [[400, 625], [680, 625], [400, 795], [680, 795]];
  const scenes = [
    // 0: hook — four suppliers, four keys going into the casino; one turns red
    (t, S) => {
      const ok = seg(t, Q.one0 - 0.15, Q.one0 + 0.2), bad = t > Q.attacker;
      CORN.forEach(([x, y], i) => {
        const hot = bad && i === 1;
        arrow(x, y + (i < 2 ? 70 : -70), ...CIN[i], t + i * 0.2, 1, hot ? C.red : C.ink2, false);
      });
      casino(540, 710, 440, 200, t, 1, ok);
      CORN.forEach(([x, y], i) => {
        const hot = bad && i === 1;
        svc(x, y, 270, 126, SUP[i][0], SUP[i][1], hot ? "hot" : "on", t, 1, i);
        const ph = hot ? lerp(0.35, 1, inOut(seg(t, Q.attacker, Q.one0))) : 0.5 + 0.28 * Math.sin(t * 2.6 + i * 1.4);
        const x0 = x + (i % 2 ? -10 : 10), y0 = y + (i < 2 ? 85 : -85);
        keyG(lerp(x0, CIN[i][0], ph), lerp(y0, CIN[i][1], ph), hot ? 0.95 : 0.78, hot ? C.red : KCOL[i], (i % 2 ? Math.PI - 0.7 : 0.7) * (i < 2 ? 1 : -1));
      });
      stamp("1 IS ENOUGH", 540, 890, C.red, ok, -0.05, 60);
    },
    // 1: promise — what each key opens / where it breaks / the fix
    (t, S) => {
      const R = [[Q.opens1, "WHAT EACH KEY OPENS", C.ink], [Q.chain1, "WHERE THE CHAIN BREAKS", C.red], [Q.fix1, "THE FIX", C.green]];
      const bk = 1 - seg(t, Q.chain1 - 0.3, Q.chain1 - 0.1);
      if (bk > 0) for (let j = 0; j < 4; j++) keyG(225 + j * 210, 840, 1.35 * lerp(0.8, 1, bk), KCOL[j], 1.57 + 0.13 * Math.sin(t * 4 + j), Math.min(bk, pop(t, S.t0 + 0.1 + j * 0.08, 0.3)));
      R.forEach(([q, s, col], i) => {
        const a = i ? pop(t, q - 0.25, 0.35) : pop(t, S.t0 + 0.02, 0.3), y = 480 + i * 215;
        if (a <= 0) return;
        ctx.save(); ctx.translate(...boil(t, 21 + i, 1.4)); pcard(540, y, 860, 185, (i - 1) * 0.012, C.card, 18, a); ctx.restore();
        stepBadge(i + 1, 130, y - 78, true, a);
        title(s, 640, y + 20, 56, i === 1 ? C.red : i === 2 ? "#7FD3A2" : C.yellow, "center", a, 590);
        if (i === 0) for (let j = 0; j < 4; j++) keyG(180 + (j % 2) * 110, y - 34 + Math.floor(j / 2) * 72, 0.5, KCOL[j], 0.12 * Math.sin(t * 4 + j * 1.5), a);
        if (i === 1) { const d = 14 + 8 * Math.sin(t * 5), k = seg(t, Q.chain1, Q.chain1 + 0.35);
          ctx.save(); ctx.globalAlpha = clamp(a); ctx.lineWidth = 17; [[-78, C.ink2], [-22, C.red], [40, C.ink2]].forEach(([dx, c], j) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.ellipse(232 + dx + (j === 2 ? d * k : j === 0 ? -d * 0.3 * k : 0), y + (j === 1 ? 12 * k : 0), 40, 23, j === 1 ? 0.5 * k : 0, j === 1 ? 0.7 * k : 0, Math.PI * 2 - (j === 1 ? 0.7 * k : 0)); ctx.stroke(); }); ctx.restore(); }
        if (i === 2) { keyG(230, y, lerp(1, 0.55, inOut(seg(t, Q.small1 - 0.5, Q.small1 + 0.1))), C.green, 0.1 * Math.sin(t * 5), a); check(330, y - 36, 0.5, C.green, seg(t, Q.small1, Q.small1 + 0.25)); }
      });
    },
    // 2: key one — the platform provider: accounts + wallet under every brand; one hole reaches them all
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), ak = Math.max(0, pop(t, Q.acc2 - 0.2, 0.3)), wk = Math.max(0, pop(t, Q.wal2 - 0.2, 0.3)), hk = pop(t, Q.hole2 - 0.15, 0.3), ek = Q.every2;
      keyRow(t, 430, 0, a);
      const hot = t > Q.hole2;
      [0, 1, 2].forEach((i) => { const q = ek + i * 0.22, bad = t > q; arrow(540 + (i - 1) * 190, 735, 215 + i * 325, 850, t + i * 0.3, a, bad ? C.red : C.green, true, 1.4); });
      ctx.save(); ctx.translate(...boil(t, 31, hot ? 4 : 1.2)); panel(540, 645, 780, 210, "PLATFORM PROVIDER", 0, a, hot ? C.red : C.ink, hot ? "#FBE0D8" : C.card); ctx.restore();
      if (t < Q.acc2 - 0.2) keyG(540, 680, 0.95, KCOL[0], 0.1 * Math.sin(t * 5), a);
      svc(340, 685, 300, 100, "ACCOUNTS", "", "on", t, ak, 32); svc(740, 685, 300, 100, "WALLET", "", "on", t, wk, 33);
      if (wk > 0) coin(860, 640, 27 + 2 * Math.sin(t * 6), "€", C.yellow, C.ink, wk);
      hole(540, 690, 66, t, hk);
      [0, 1, 2].forEach((i) => { const bad = t > ek + i * 0.22; site(215 + i * 325, 940, 260, 160, i, t, a, bad ? "blocked" : null); if (bad) cross(300 + i * 325, 890, 28, seg(t, ek + i * 0.22, ek + 0.25 + i * 0.22)); });
      stamp("EVERY BRAND", 540, 1050, C.red, seg(t, Q.it2 - 0.2, Q.it2 + 0.1), -0.04, 46);
    },
    // 3: key two — the game studio: spin messages to the wallet; a stolen key fakes a win
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), sk = Math.max(0, pop(t, Q.stolen3 - 0.2, 0.3)), fk = seg(t, Q.fake3 - 0.1, Q.fake3 + 0.55), bad = fk >= 0.95 ? 1 : 0;
      keyRow(t, 430, 1, a);
      // reel window
      ctx.save(); ctx.translate(...boil(t, 41, 1.3)); panel(255, 690, 350, 290, "GAME STUDIO", -0.01, a, C.ink); ctx.restore();
      const SY = ["7", "★", "♥", "♦"]; [0, 1, 2].forEach((i) => { const f = Math.floor(t * 9) + i * 2; tile(SY[(t > Q.pay3 && t < Q.stolen3 ? 0 : f) % 4], 155 + i * 100, 715, 88, 0, a); });
      txt("SPIN", 255, 805, F.title(34), C.red, "center", a);
      const val = bad ? "€5,014" : t > Q.pay3 + 0.5 ? "€14" : t > Q.bet3 + 0.35 ? "€9" : "€10";
      balance(815, 690, 350, "PLAYER'S WALLET", val, t, a, bad);
      arrow(440, 625, 632, 625, t, a, C.ink2, false); arrow(440, 760, 632, 760, t, a, C.ink2, false);
      if (t < Q.bet3 - 0.2) slip("SPIN", 440, 625, 632, 625, ((t - S.t0) * 0.9) % 1, C.card, C.ink, 28);
      slip("BET −€1", 440, 600, 660, 600, seg(t, Q.bet3 - 0.35, Q.bet3 + 0.55), C.yellow, C.ink, 32);
      slip("WIN +€5", 440, 740, 660, 740, seg(t, Q.pay3 - 0.1, Q.pay3 + 0.85), C.green, "#FFFFFF", 32);
      if (sk < 0.01) { keyG(540, 940, 1.5, KCOL[1], 0.07 * Math.sin(t * 5), a); chip("the studio's key signs each message", 540, 1050, pop(t, S.t0 + 0.5, 0.3), C.card, C.ink, -0.01, 30); }
      // the thief's lane: a box with a red key
      if (sk > 0) { svc(255, 960, 350, 130, "ATTACKER", "stolen studio key", "hot", t, sk, 44); keyG(465, 960, 0.75, C.red, 0.15 * Math.sin(t * 7), sk); arrow(560, 930, 760, 825, t, sk, C.red, true, 1.6); }
      slip("WIN +€5,000", 520, 940, 780, 815, fk, C.red, "#FFFFFF", 36);
      stamp("FAKE WIN", 815, 965, C.red, seg(t, Q.win3 - 0.1, Q.win3 + 0.2), -0.08, 60);
      exampleTag(935, 560, a);
    },
    // 4: key three — the payment vendor: "deposit landed" → cashier; forged message fills the balance, the bank stays empty
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), mk = seg(t, Q.dep4 - 0.2, Q.landed4 + 0.35), fk = seg(t, Q.fake4 - 0.1, Q.fake4 + 0.8), n = Math.floor(seg(t, Q.bal4 - 0.2, Q.there4) * 9), bad = t > Q.bal4 - 0.2 ? 1 : 0;
      keyRow(t, 430, 2, a);
      svc(235, 640, 300, 140, "PAYMENT VENDOR", "", fk > 0 ? "hot" : "on", t, a, 51);
      balance(790, 660, 400, "CASHIER BALANCE", bad ? "€" + (100 + n * 1000).toLocaleString("en-US") : mk > 0.95 ? "€100" : "€0", t, a, bad);
      arrow(400, 640, 578, 640, t, a, fk > 0 ? C.red : C.green, true, 1.4);
      slip("DEPOSIT LANDED ✓", 400, 570, 590, 570, mk, C.green, "#FFFFFF", 32);
      if (fk > 0 && t < Q.there4 + 0.4) for (let i = 0; i < 3; i++) slip("DEPOSIT ✓", 450, 568 + i * 72, 580, 568 + i * 72, ((t - Q.fake4 + 0.1) * 0.9 + 3 - i * 0.3) % 1 * (t - Q.fake4 + 0.1 > i * 0.33 ? 1 : 0), C.red, "#FFFFFF", 30);
      // hollow coins stack on the cashier; the bank box stays at zero
      for (let i = 0; i < n; i++) { const x = 640 + (i % 5) * 75, y = 960 - Math.floor(i / 5) * 78 + 30; ctx.save(); ctx.setLineDash([9, 7]); ctx.lineWidth = 5; ctx.strokeStyle = C.red; ctx.beginPath(); ctx.arc(x + boil(t, i, 2)[0], y, 32, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); txt("€", x, y + 13, F.ui(700, 36), C.red, "center"); }
      if (t < Q.money4 - 0.2) payCard(260, 930, 310, -0.05 + 0.03 * Math.sin(t * 3), "DEPOSIT", t, a, C.teal);
      if (bad < 1) { coin(700, 930, 62, "€", C.yellow, C.ink, a); arrow(440, 930, 615, 930, t, a, C.green, true, 1.5); coin(850, 930, 62, "€", C.yellow, C.ink, mk); }
      const bk = Math.max(0, pop(t, Q.money4 - 0.2, 0.3)); balance(260, 930, 340, "IN THE BANK", "€0", t, bk, bk > 0.5 ? 1 : 0);
      stamp("NOT THERE", 790, 1065, C.red, seg(t, Q.there4 - 0.1, Q.there4 + 0.2), -0.04, 44);
      exampleTag(925, 545, a);
    },
    // 5: key four — the identity provider: passports + selfies; a password resets, a face doesn't
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), pk = Math.max(0, pop(t, Q.pass5 - 0.2, 0.3)), sk = Math.max(0, pop(t, Q.self5 - 0.2, 0.3)), rk = Math.max(0, pop(t, Q.reset5 - 0.25, 0.3)), ck = Math.max(0, pop(t, Q.cant5 - 0.25, 0.3)), xk = seg(t, Q.face5 - 0.1, Q.face5 + 0.2);
      keyRow(t, 430, 3, a);
      ctx.save(); ctx.translate(...boil(t, 61, 1.2)); panel(540, 655, 860, 250, "IDENTITY PROVIDER", 0, a, C.ink); ctx.restore();
      if (t < Q.pass5 - 0.2) keyG(540, 685, 1, KCOL[3], 0.1 * Math.sin(t * 5), a);
      if (pk > 0) { ctx.save(); ctx.translate(...boil(t, 62, 1.5)); pcard(310, 685, 270, 150, -0.03, "#7A2F3A", 12, pk); txt("PASSPORT", 310, 660, F.title(38), "#F3D68A", "center", pk); ctx.fillStyle = "#F3D68A"; ctx.globalAlpha = clamp(pk); for (let i = 0; i < 2; i++) ctx.fillRect(220, 690 + i * 22, 180 - i * 50, 8); ctx.restore(); }
      if (rk < 0.01) keyG(540, 930, 1.6, KCOL[3], 0.07 * Math.sin(t * 5), a);
      if (sk > 0) { ctx.save(); ctx.translate(770, 685); ctx.globalAlpha = clamp(sk); rr(-120, -75, 240, 150, 12); pfill(C.card2, 0.8); txt("SELFIE", -104, 8, F.ui(700, 24), C.ink2, "left"); ctx.translate(45, 0); ctx.beginPath(); ctx.arc(0, 0, 42, 0, 7); ctx.fillStyle = C.ink3; ctx.fill();
        ctx.strokeStyle = C.red; ctx.lineWidth = 7; ctx.lineCap = "round"; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.moveTo(dx * 62, dy * 40); ctx.lineTo(dx * 62, dy * 60); ctx.lineTo(dx * 40, dy * 60); ctx.stroke(); });
        ctx.fillStyle = "rgba(217,71,43,0.6)"; ctx.fillRect(-62, -58 + ((t * 1.3) % 1) * 116, 124, 6); ctx.restore(); }
      ctx.save(); ctx.translate(...boil(t, 63, 1.2)); panel(300, 925, 380, 230, "PASSWORD", -0.015, rk, C.green); panel(780, 925, 380, 230, "FACE", 0.015, ck, C.red); ctx.restore();
      if (rk > 0) { txt("• • • • •", 260, 950, F.ui(700, 54), C.ink, "center", rk); loopArrow(425, 930, 32, t, C.green, rk, 3); txt("reset it", 300, 1015, F.ui(700, 32), C.green, "center", rk); }
      if (ck > 0) { ctx.save(); ctx.globalAlpha = clamp(ck); ctx.beginPath(); ctx.arc(780, 940, 42, 0, 7); ctx.fillStyle = C.ink3; ctx.fill(); ctx.restore(); loopArrow(880, 930, 32, 0, C.ink3, ck, 0); cross(880, 930, 38, xk); txt("no reset", 780, 1015, F.ui(700, 32), C.red, "center", ck); }
    },
    // 6: the turn — one supplier's software, three brands, 800,000+ players reportedly within reach
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), hk = pop(t, Q.hole6 - 0.15, 0.3), nk = pop(t, Q.n6 - 0.15, 0.35), tk = Q.three6, rk = seg(t, Q.reach6 - 0.1, Q.reach6 + 0.2);
      const hot = t > Q.hole6;
      ctx.save(); ctx.translate(...boil(t, 71, hot ? 4 : 1.2)); panel(540, 480, 720, 210, "ONE SUPPLIER · CASINO SOFTWARE", 0, a, hot ? C.red : C.ink, hot ? "#FBE0D8" : C.card); ctx.restore();
      for (let i = 0; i < 4; i++) server(300 + (i % 2) * 480, 484 + Math.floor(i / 2) * 60, 200, t, i, a, hot ? 1 : 0);
      const rs = Math.max(0, pop(t, Q.res6 - 0.2, 0.3)); if (nk < 0.01) { pcard(540, 935, 700, 150, -0.012, C.card, 16, rs); txt("Reported by a", 540, 922, F.ui(700, 36), C.ink, "center", rs); txt("security researcher", 540, 968, F.ui(700, 36), C.red, "center", rs); }
      hole(540, 520, 72, t, hk);
      chip("2025", 850, 375, a, C.yellow, C.ink, 0.05, 36);
      [0, 1, 2].forEach((i) => { const bad = t > tk + i * 0.18; arrow(540 + (i - 1) * 200, 590, 215 + i * 325, 680, t + i * 0.3, a, bad ? C.red : C.ink2, true, 1.3); site(215 + i * 325, 755, 230, 140, i + 3, t, a, bad ? "blocked" : null); });
      if (nk > 0) { ctx.save(); ctx.translate(...boil(t, 72, 1.5)); pcard(540, 935, 700, 170, -0.012, C.red, 18, nk); title("800,000+", 540, 963, 100, "#FFFFFF", "center", nk, 640); txt("players' data, reportedly within reach", 540, 1004, F.ui(700, 29), "#FFFFFF", "center", nk); ctx.restore(); }
      SRC("heise online · iGaming Business (Mar 2025)", 540, 1062, Math.max(0, a));
      if (rk > 0) spark(925, 865, 34, t, C.yellow, rk);
    },
    // 7: same software, same hole — every front door locked, the way in is underneath
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), sk = Math.max(0, pop(t, Q.same7 - 0.2, 0.3)), hk = pop(t, Q.hole7 - 0.2, 0.3);
      [0, 1, 2].forEach((i) => { const x = 215 + i * 325; site(x, 480, 270, 190, i + 3, t, a, sk > 0.5 ? "blocked" : null); lock(x + 80, 520, 1.05, C.green, pop(t, S.t0 + 0.15 + i * 0.12, 0.3)); });
      [0, 1, 2].forEach((i) => arrow(540 + (i - 1) * 180, 780, 215 + i * 325, 600, t + i * 0.25, sk, C.red, true, 1.8));
      chip("front doors: locked", 540, 655, a, C.green, "#FFFFFF", -0.01, 38);
      ctx.save(); ctx.translate(...boil(t, 76, 3)); panel(540, 895, 760, 230, "SAME SOFTWARE", 0, Math.max(a, 0), C.red, "#FBE0D8"); ctx.restore();
      hole(540, 935, 105, t, Math.max(0.55 * clamp(a), hk));
      title("HOLE", 540, 952, 56, C.yellow, "center", Math.max(0, hk));
      server(265, 930, 180, t, 1, a, 1); server(815, 930, 180, t, 2, a, 1);
    },
    // 8: fix 1 — swap the master key for four small ones that each open one thing and expire
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), xk = seg(t, Q.small8 - 0.1, Q.small8 + 0.2), oq = Q.small8 + 0.65;
      ctx.save(); ctx.translate(...boil(t, 81, 1.3)); pcard(540, 445, 640, 150, -0.012, C.card, 18, a); ctx.restore();
      keyG(400, 440, 1.0, C.ink2, 0.04 * Math.sin(t * 5), a); txt("MASTER KEY", 640, 458, F.title(44), C.ink, "center", a);
      cross(400, 445, 62, xk);
      SUP.forEach(([h], i) => {
        const k = pop(t, oq - 0.35 + i * 0.16, 0.3), y = 612 + i * 118; if (k <= 0) return;
        const op = seg(t, Q.opens8 - 0.1 + i * 0.14, Q.opens8 + 0.2 + i * 0.14), left = clamp(1 - ((t * 0.16 + i * 0.21) % 1));
        ctx.save(); ctx.translate(...boil(t, 82 + i, 1)); pcard(540, y, 880, 102, 0, C.card, 14, k); ctx.restore();
        keyG(185, y - 6, 0.62, KCOL[i], 0.06 * Math.sin(t * 6 + i), k);
        txt(h, 270, y + 13, F.title(36), C.ink, "left", k);
        if (op > 0) chip("only: " + ["accounts API", "bets + wins", "deposit status", "ID result"][i], 628, y, op, "#FFF7D6", C.ink, 0, 27);
        const ek = pop(t, Q.exp8 - 0.3 + i * 0.08, 0.25);
        if (ek > 0) { ctx.save(); ctx.globalAlpha = clamp(ek); ctx.beginPath(); ctx.arc(895, y, 32, 0, 7); pfill(C.card2, 0.4); ctx.beginPath(); ctx.moveTo(895, y); ctx.arc(895, y, 28, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); ctx.closePath(); ctx.fillStyle = left < 0.25 ? C.red : C.green; ctx.fill(); ctx.restore(); }
      });
    },
    // 9: fix 2 — the gate: signature check, then a second lookup before money moves
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), gk = seg(t, Q.sig9 - 0.1, Q.sig9 + 0.3), lk = Math.max(0, pop(t, Q.conf9 - 0.25, 0.3)), dk = seg(t, Q.look9 - 0.1, Q.look9 + 0.25);
      // lane A: real message with a seal; lane B: forged one bounces
      const lane = (y, s, good, off) => {
        const ph = ((t - S.t0) * 0.42 + off) % 1, stop = good ? 1 : 0.55, x = good ? lerp(130, 760, inOut(clamp(ph * 1.15))) : ph < stop ? lerp(130, 395, inOut(ph / stop)) : lerp(395, 60, inOut((ph - stop) / (1 - stop)));
        const al = clamp(Math.sin(ph * Math.PI) * 5) * a; ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(good ? -0.02 : ph > stop ? -0.35 * (ph - stop) * 2 : 0.03);
        rr(-105, -50, 210, 100, 10); pfill(good ? C.card : "#FBE0D8", 0.8); poly([[-105, -50], [0, 12], [105, -50]]); ctx.lineWidth = 4; ctx.strokeStyle = C.creamDk; ctx.stroke();
        txt(s, 0, 36, F.ui(700, 24), good ? C.ink : C.red, "center");
        if (good) { ctx.beginPath(); ctx.arc(0, -4, 20, 0, 7); pfill(C.green, 0.4); check(0, -3, 0.28, "#FFFFFF", 1); } else txt("?", 0, 6, F.title(38), C.red, "center"); ctx.restore();
      };
      ctx.save(); ctx.globalAlpha = clamp(a); rr(462, 380, 156, 390, 16); pfill(C.ink, 1); title("SEAL", 540, 440, 46, C.yellow, "center", 1, 130); title("CHECK", 540, 490, 46, C.yellow, "center", 1, 130);
      check(540, 570, 0.7, C.green, gk); cross(540, 690, 30, gk); ctx.restore();
      lane(520, "DEPOSIT", true, 0.12); lane(690, "DEPOSIT", false, 0.35);
      casino(840, 565, 290, 170, t, a, 0, "");
      if (lk < 0.01) [[300, "SEAL MATCHES", "let it in", C.green, 1], [780, "NO SEAL", "send it back", C.red, 0]].forEach(([x, h, sub, col, ok], i) => {
        const k = pop(t, S.t0 + 0.25 + i * 0.12, 0.3); ctx.save(); ctx.translate(...boil(t, 95 + i, 1.4)); panel(x, 935, 400, 210, h, i ? 0.012 : -0.012, k, col); ctx.restore();
        if (ok) check(x - 110, 965, 0.85 + 0.06 * Math.sin(t * 6), C.green, k); else cross(x - 110, 965, 40 + 3 * Math.sin(t * 6), k);
        txt(sub, x + 45, 978, F.ui(700, 34), C.ink, "center", k);
      });
      if (lk > 0) {
        svc(250, 950, 330, 130, "PAYMENT VENDOR", "", "on", t, lk, 91); balance(800, 950, 360, "2ND LOOKUP", dk > 0.5 ? "PAID ✓" : "PAID?", t, lk);
        arrow(610, 920, 425, 920, t, lk, C.ink2, true, 1.6); arrow(425, 980, 610, 980, t, dk, C.green, true, 1.6);
        chip("did it land?", 516, 870, lk, C.yellow, C.ink, -0.02, 28); chip("yes, €100", 516, 1035, dk, C.green, "#FFFFFF", 0.02, 28); exampleTag(930, 1070, dk);
      }
    },
    // 10: fix 3 — the off switch: one studio cut, the rest of the lobby keeps running
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), off = seg(t, Q.cut10 - 0.05, Q.cut10 + 0.25), rk = Q.rest10;
      ctx.save(); ctx.translate(...boil(t, 101, 1)); panel(540, 715, 880, 660, "GAME LOBBY", 0, a, C.ink); ctx.restore();
      ["STUDIO A", "STUDIO B", "STUDIO C", "STUDIO D"].forEach((s, i) => {
        const y = 520 + i * 142, dead = i === 1 && off > 0.5, col = [C.blue, C.red, C.teal, C.amber][i];
        toggle(270, y, "", i === 1 ? 1 - off : 1, a, 150); txt(s, 370, y + 13, F.title(38), dead ? C.ink3 : C.ink, "left", a);
        for (let j = 0; j < 3; j++) { ctx.save(); ctx.globalAlpha = dead ? 0.55 : 1; const x = 650 + j * 125, SY = ["7", "★", "♥", "♦"]; ctx.save(); ctx.translate(x, y); rr(-52, -56, 104, 112, 12); ctx.globalAlpha *= clamp(a); pfill(dead ? C.creamDk : col, 0.6); ctx.restore();
          txt(dead ? "–" : SY[(Math.floor(t * 7) + i + j) % 4], x, y + 20, F.ui(700, 56), "#FFFFFF", "center", a); ctx.restore(); }
        if (i !== 1) check(555, y, 0.45, C.green, seg(t, rk + i * 0.12, rk + 0.25 + i * 0.12));
      });
      if (off > 0) { cross(775, 662, 44, off); chip("CUT OFF", 470, 718, off, C.red, "#FFFFFF", -0.03, 28); }
    },
    // 11: verdict — the hook's picture again, but the red key is small and boxed in
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), ck = seg(t, Q.choose11 - 0.1, Q.opens11);
      CORN.forEach(([x, y], i) => arrow(x, y + (i < 2 ? 70 : -70), ...CIN[i], t + i * 0.2, a, i === 1 ? C.red : C.green, i !== 1, 1.2));
      casino(540, 710, 440, 200, t, a, 0);
      CORN.forEach(([x, y], i) => {
        svc(x, y, 270, 126, SUP[i][0], SUP[i][1], i === 1 ? "hot" : "on", t, a, i);
        const ph = 0.45 + 0.12 * Math.sin(t * 2.6 + i * 1.4), x0 = x + (i % 2 ? -10 : 10), y0 = y + (i < 2 ? 85 : -85);
        keyG(lerp(x0, CIN[i][0], ph), lerp(y0, CIN[i][1], ph), lerp(0.95, 0.5, ck), i === 1 ? C.red : KCOL[i], (i % 2 ? Math.PI - 0.7 : 0.7) * (i < 2 ? 1 : -1), a);
      });
      if (ck > 0) { ctx.save(); ctx.globalAlpha = clamp(ck * 2); ctx.setLineDash([18, 12]); ctx.lineDashOffset = -t * 40; ctx.lineWidth = 8; ctx.strokeStyle = C.red; rr(700, 372, 306, 262, 26); ctx.stroke(); ctx.restore(); }
      strip("SMALL KEYS, SMALL BREAK", 540, 1090, 50, "#FFFFFF", C.green, -0.015, pop(t, Q.opens11 - 0.3, 0.3), F.title(50));
    },
    // 12: CTA — supplier review checklist + save chip + comment chip
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4);
      panel(540, 640, 860, 520, "YOUR NEXT SUPPLIER REVIEW", -0.015, a, C.ink);
      ["One key per supplier?", "Opens only what they need?", "Does it expire?", "Every message's seal checked?", "Off switch tested?"].forEach((s, i) => {
        const y = 484 + i * 90;
        stepBadge(i + 1, 180, y - 10, true, a);
        txt(s, 230, y, F.ui(700, 34), C.ink, "left", a);
        check(880, y - 10, 0.42, C.green, seg(t, S.t0 + 0.5 + i * 0.3, S.t0 + 0.8 + i * 0.3));
      });
      const sk = pop(t, Q.save - 0.2, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(sk); ctx.translate(290, 962); ctx.rotate(-0.03); rr(-170, -48, 340, 96, 48); pfill(C.yellow, 1);
      bookmark(-110, 0, 1.2); txt("SAVE THIS", 25, 13, F.ui(700, 36), C.ink, "center"); ctx.restore();
      const wk = pop(t, Q.which - 0.2, 0.4), s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.globalAlpha = clamp(wk); ctx.translate(620, 1078); ctx.rotate(0.012); ctx.scale(s, s); rr(-320, -44, 640, 88, 44); pfill(C.card, 1);
      txt("💬 WHICH KEY WORRIES YOU?", 0, 13, F.ui(700, 36), C.red, "center"); ctx.restore();
      txt("18+ · educational, not gambling advice", 725, 975, F.ui(600, 24), C.ink2, "center", a);
    },
    // 13: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.4), e = seg(t, Q.enough13 - 0.3, Q.enough13);
      [0, 1, 2, 3].forEach((i) => keyG(255 + i * 190, 455 + 10 * Math.sin(t * 4 + i), 0.8, i === 1 && e > 0.5 ? C.red : KCOL[i], 1.57 + 0.08 * Math.sin(t * 5 + i), pop(t, S.t0 + 0.05 + i * 0.07, 0.3)));
      seal(540, 760, 205, "4 KEYS", "ONE IS ENOUGH", t, p, 100);
      spark(230, 700, 40, t, C.yellow, p); spark(850, 850, 32, t, C.yellow, p);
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
