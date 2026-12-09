// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with an original paper host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1070): paper cards, phones and notes with soft drop shadows and paper grain · paper-strip captions (y 1110-1250)
// · the host (the creator's Lottie character, bottom centre, from y ~1250 down). Backgrounds per scene: "cream" (torn side strips),
// "rose" (rose paper over a torn cream sheet), "terra" (terracotta glow, dark edges).
// This reel: Kenya gambling rules (2026-12-15). Per reel, edit: BRAND, KICKER, HEAD, BGS, POSES, SURPRISE, cue times (Q), sound events (EV), scenes.
(function () {
  const W = 1080, H = 1920;
  const cv = document.getElementById("c");
  const ctx = cv.getContext("2d");
  // ---------- palette: paper ----------
  const C = {
    cream: "#E7E1D6", creamDk: "#CBC3B6", card: "#FAF6EE", card2: "#F1EBDF", ink: "#1E1A18", ink2: "#5B534C", ink3: "#958B80",
    rose: "#C98385", roseDk: "#B56E71", terra: "#C86A4C", terraDk: "#2A140F",
    red: "#D9472B", yellow: "#FFD21F", amber: "#F2A23A", green: "#3E9B6A", blue: "#6E8FE8", lilac: "#B9A3F0",
    // host
    skin: "#E8B48A", skinDk: "#D39A6F", hair: "#3A2620", hairDk: "#2A1B16", shirt: "#2E8B86", shirtDk: "#22706C", tee: "#F4F1EA",
    pants: "#3B3F4A", eye: "#FBF8F2", pupil: "#1A1717", mouth: "#5A1E1A", glasses: "#1E1B1A", cheek: "rgba(225,110,95,0.22)"
  };
  const F = {
    title: (px) => `400 ${px}px Anton, "Bebas Neue", Impact, sans-serif`,
    ui: (w, px) => `${w} ${px}px Fredoka, Inter, "Helvetica Neue", Arial, sans-serif`
  };
  // ---------- per-reel framing content (edit for each story) ----------
  const BRAND = "Inside iGaming Tech";
  const KICKER = "BETTING RULES · KENYA";
  // one headline per scene (index = position in SCN)
  const HEAD = [
    ["KSH 50 MILLION", "FOR A BETTING LICENCE."], ["PLUS KSH 100M", "IN CAPITAL."], ["KENYA'S NEW", "GAMBLING RULES."], ["OPERATORS SAY:", "FEES = A TAX."],
    ["SENATE PANEL:", "SCRAP ALL SIX."], ["SIX RULES", "ON THE TABLE."], ["THE TWIST:", "NO VOTE."], ["DEC 3: LAST SITTING.", "NO DECISION."],
    ["BACK FEB 8.", "RULES STAY IN FORCE."], ["NOT FINAL:", "21 DAYS FOR MPs."], ["GOVERNMENT:", "PROTECT YOUNG KENYANS."], ["SURVIVES 2026.", "FEBRUARY DECIDES."],
    ["BETTING IN KENYA?", "CHECK THE LICENCE."], ["KSH 50 MILLION.", "STILL NO VOTE."]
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
  Q.m50 = wt(0, "million", 0.1); Q.fee = wt(0, "fee", 0.4); Q.licence = wt(0, "licence", 0.8); Q.kenya0 = wt(0, "Kenya", 0.95);
  Q.prove = wt(1, "prove", 0.5); Q.m100 = wt(1, "million", 0.75); Q.capital = wt(1, "capital", 0.95);
  Q.figures = wt(2, "figures", 0.1); Q.rules2 = wt(2, "rules", 0.6); Q.june = wt(2, "June", 0.95);
  Q.ops = wt(3, "Operators", 0.05); Q.tax = wt(3, "tax", 0.4); Q.lock = wt(3, "lock", 0.75); Q.out = wt(3, "out", 0.95);
  Q.senate4 = wt(4, "Senate", 0.2); Q.six = wt(4, "six", 0.7); Q.scrapped = wt(4, "scrapped", 0.95);
  Q.lic5 = wt(5, "Licensing", 0.05); Q.adv = wt(5, "advertising", 0.25); Q.foreign = wt(5, "foreign", 0.5); Q.lottery = wt(5, "lottery", 0.95);
  Q.twist = wt(6, "twist", 0.3); Q.never = wt(6, "never", 0.7); Q.voted = wt(6, "voted", 0.95);
  Q.last7 = wt(7, "last", 0.1); Q.dec3 = wt(7, "December", 0.6); Q.decision = wt(7, "decision", 0.95);
  Q.resume = wt(8, "resume", 0.2); Q.feb8 = wt(8, "February", 0.3); Q.until = wt(8, "Until", 0.6); Q.force = wt(8, "force", 0.95);
  Q.final9 = wt(9, "final", 0.3); Q.assembly = wt(9, "Assembly", 0.55); Q.d21 = wt(9, "21", 0.8); Q.weigh = wt(9, "weigh", 0.95);
  Q.gov = wt(10, "government", 0.1); Q.protect = wt(10, "protect", 0.6); Q.young = wt(10, "young", 0.8);
  Q.so = lines[11].t0; Q.survives = wt(11, "survives", 0.4); Q.february = wt(11, "February", 0.7); Q.lasts = wt(11, "lasts", 0.95);
  Q.betting = lines[12].t0; Q.check = wt(12, "Check", 0.3); Q.send = wt(12, "send", 0.7);
  Q.last = lines[13].t0; Q.still = wt(13, "Still", 0.6); Q.end = lines[13].t1;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 6 && k !== 11 && k !== 12 && k !== 13) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "grains", { dur: 0.8 }); ev(0.3, "hit"); ev(Q.m50, "stamp"); ev(Q.licence, "pop");
  ev(Q.prove, "grains", { dur: 1.0 }); ev(Q.m100, "hit"); ev(Q.capital, "lock");
  ev(Q.figures, "drawer"); ev(Q.rules2, "pop"); ev(Q.june, "stamp");
  ev(Q.ops, "pop"); ev(Q.tax, "tick"); ev(Q.lock, "lock"); ev(Q.out, "snap");
  ev(Q.senate4, "pop"); ev(Q.six, "tick"); ev(Q.scrapped, "stamp");
  ev(Q.lic5, "tick"); ev(Q.adv, "tick"); ev(Q.foreign, "tick"); ev(Q.lottery, "snap");
  ev(lines[6].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.twist, "hit"); ev(Q.voted, "alert");
  ev(Q.last7, "drawer"); ev(Q.dec3, "tick"); ev(Q.decision, "stamp");
  ev(Q.resume, "pop"); ev(Q.feb8, "grains", { dur: 0.8 }); ev(Q.force, "lock");
  ev(Q.final9, "pop"); ev(Q.assembly, "drawer"); ev(Q.d21, "tick"); ev(Q.weigh, "chime");
  ev(Q.gov, "pop"); ev(Q.protect, "chime");
  ev(lines[11].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.survives, "lock"); ev(Q.lasts, "chime");
  ev(Q.betting, "whoosh"); ev(Q.check, "snap"); ev(Q.send, "pop");
  ev(Q.last, "whoosh"); ev(Q.still, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [0.15, Q.m50, Q.m100, Q.voted, Q.decision, Q.force];   // red "surprise" ticks around the host's head
  const QUESTION = [[lines[12].t0 - 0.2, Q.check + 0.2]];   // the Lottie's "?" pops in on the question line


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

  // ---------- scenes (one per voice line, quick cuts like the reference) ----------
  // ---------- extra props for this story ----------
  // a paper banknote (generic, no real design): green paper, "KSh" corner, oval
  function note(cx, cy, w, rot, a = 1) {
    if (a <= 0) return;
    const h = w * 0.48;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 8); pfill("#8DBF8F", 0.7);
    rr(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 6); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(30,60,35,0.35)"; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, w * 0.16, h * 0.3, 0, 0, 7); ctx.fillStyle = "rgba(30,60,35,0.18)"; ctx.fill();
    txt("KSh", -w / 2 + 18, -h / 2 + 34, F.ui(700, Math.round(w * 0.1)), "#24452A");
    ctx.restore();
  }
  // a tear-off calendar page
  function calPage(cx, cy, w, mon, day, yr, rot, a = 1, ring = 0) {
    if (a <= 0) return;
    const h = w * 1.1;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 14); pfill(C.card, 1);
    rr(-w / 2, -h / 2, w, h * 0.24, 14); pfill(C.red, 0, 0.08); ctx.fillRect(-w / 2, -h / 2 + h * 0.12, w, h * 0.12);
    txt(mon, 0, -h / 2 + h * 0.18, F.ui(700, Math.round(w * 0.13)), "#FFFFFF", "center");
    txt(day, 0, h * 0.2, F.title(Math.round(w * 0.42)), C.ink, "center");
    txt(yr, 0, h / 2 - h * 0.08, F.ui(600, Math.round(w * 0.09)), C.ink2, "center");
    if (ring > 0) { ctx.strokeStyle = C.red; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.beginPath(); ctx.ellipse(0, h * 0.08, w * 0.34, h * 0.26, -0.1, -1.2, -1.2 + Math.PI * 2.1 * clamp(ring)); ctx.stroke(); }
    ctx.restore();
  }
  // a licence certificate (generic)
  function licence(cx, cy, w, h, rot, a = 1, fee = "KSh 50,000,000") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 10); pfill("#FFF8E4", 1);
    rr(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32, 6); ctx.lineWidth = 4; ctx.strokeStyle = C.amber; ctx.stroke();
    txt("LICENCE", 0, -h / 2 + 90, F.title(Math.round(w * 0.12)), C.ink, "center");
    txt("Online bookmaker · Kenya", 0, -h / 2 + 140, F.ui(600, Math.round(w * 0.05)), C.ink2, "center");
    ctx.fillStyle = C.creamDk; for (let i = 0; i < 3; i++) ctx.fillRect(-w / 2 + 50, -h / 2 + 180 + i * 30, w - 100 - (i % 2) * 60, 9);
    txt("LICENCE FEE", 0, h / 2 - 120, F.ui(700, Math.round(w * 0.045)), C.ink2, "center");
    txt(fee, 0, h / 2 - 60, F.title(Math.round(w * 0.1)), C.red, "center");
    ctx.restore();
  }

  // ---------- scenes (one per voice line, quick cuts like the reference) ----------
  const scenes = [
    // 0: hook — the licence and its KSh 50M fee; notes pile up from frame 0
    (t, S) => {
      for (let i = 0; i < 7; i++) { const d = seg(t, i * 0.16, i * 0.16 + 0.35); note(250 + (rnd(i) - 0.5) * 160, lerp(380, 860 - i * 22, backOut(d)), 230, (rnd(i * 3) - 0.5) * 0.5, d > 0 ? 1 : 0); }
      ctx.save(); ctx.translate(...boil(t, 1, 2));
      licence(560, 660, 520, 560, 0.03, 1);
      ctx.restore();
      seal(860, 470, 110, "KSH 50M", "LICENCE FEE", t, 1, 52);
      stamp("ONLINE BETTING", 560, 760, C.red, seg(t, Q.licence - 0.2, Q.licence + 0.15), -0.1, 46);
      SRC("Gambling Control (Licensing) Regs 2026, LN 111 · iGB", 540, 1060);
    },
    // 1: plus KSh 100M capital — two bars
    (t, S) => {
      const base = 900, sc = 4.6;
      const g1 = pop(t, S.t0 + 0.1, 0.4), g2 = expOut(seg(t, Q.prove - 0.2, Q.m100 + 0.3));
      ctx.save(); ctx.translate(...boil(t, 11, 2));
      rr(240, base - 50 * sc * g1, 180, 50 * sc * g1, 10); pfill(C.amber, 0.8);
      txt("KSh 50M", 330, base - 50 * sc * g1 - 20, F.title(52), C.ink, "center", g1);
      txt("licence fee", 330, base + 50, F.ui(700, 34), C.ink2, "center", g1);
      rr(560, base - 100 * sc * g2, 260, 100 * sc * g2, 10); pfill(C.green, 0.9);
      for (let i = 0; i < Math.floor(9 * g2); i++) note(690, base - 40 - i * 48, 200, (rnd(i * 5) - 0.5) * 0.12, 0.9);
      ctx.restore();
      const n = Math.round(100 * g2);
      title("KSh " + n + "M", 690, base - 100 * sc * g2 - 24, 72, C.yellow, "center", seg(t, Q.prove - 0.2, Q.prove));
      txt("minimum capital", 690, base + 50, F.ui(700, 34), C.ink2, "center", g2 > 0 ? 1 : 0);
      SRC("LN 111 of 2026, Third Schedule · Kenyans.co.ke · iGB", 540, 1065, g1);
    },
    // 2: six legal notices, published June
    (t, S) => {
      for (let i = 0; i < 6; i++) {
        const k = pop(t, Q.figures - 0.2 + i * 0.12, 0.35);
        doc(190 + i * 140, 660 + Math.abs(i - 2.5) * 22, 180, 300, (i - 2.5) * 0.07, "LN " + (111 + i), k, i === 0);
      }
      stamp("PUBLISHED JUNE 2026", 540, 900, C.red, seg(t, Q.june - 0.25, Q.june + 0.1), -0.06, 50);
      SRC("Kenya Senate Order Paper, 1 Dec 2026 · iGB, 3 Dec 2026", 540, 1065, pop(t, S.t0, 0.4));
    },
    // 3: operators — fees work like a tax; smaller firms locked out
    (t, S) => {
      const w = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.globalAlpha = clamp(w); ctx.translate(...boil(t, 21, 2));
      rr(600, 420, 70, 440, 8); pfill("#7A5A48", 1);
      for (let i = 0; i < 5; i++) { rr(600, 440 + i * 84, 70, 10, 3); ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.fill(); }
      ctx.save(); ctx.translate(635, 640); ctx.rotate(-Math.PI / 2); txt("FEES + CAPITAL", 0, 12, F.ui(700, 32), "#FFFFFF", "center"); ctx.restore();
      ctx.restore();
      ["SMALL FIRM", "SMALL FIRM", "SMALL FIRM"].forEach((s, i) => {
        const k = pop(t, Q.ops + i * 0.2, 0.35), bump = Math.max(0, Math.sin((t - Q.lock) * 9 + i)) * 14 * seg(t, Q.lock - 0.1, Q.lock + 0.2);
        ctx.save(); ctx.translate(330 - bump, 500 + i * 140); pcard(0, 0, 360, 110, (i - 1) * 0.03, C.card, 14, k);
        txt(s, 0, 12, F.ui(700, 34), C.ink, "center", k); ctx.restore();
      });
      cross(330, 640, 150, pop(t, Q.out - 0.2, 0.35));
      ctx.save(); ctx.translate(...boil(t, 23, 2));
      pcard(840, 640, 260, 300, 0.05, "#FFF7D6", 16, pop(t, Q.tax - 0.3, 0.35));
      txt("AGOK:", 840, 540, F.ui(700, 30), C.red, "center", seg(t, Q.tax - 0.3, Q.tax));
      ["“taxation", "rather than", "legitimate", "regulatory", "fees”"].forEach((s, i) => txt(s, 840, 590 + i * 44, F.ui(600, 32), C.ink, "center", seg(t, Q.tax - 0.2 + i * 0.08, Q.tax + i * 0.08)));
      ctx.restore();
      SRC("AGOK to the Senate, via Kenyans.co.ke · iGB (Nov 2026)", 540, 1065, w);
    },
    // 4: Senate committee — annul all six
    (t, S) => {
      const p = pop(t, S.t0 + 0.1, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(...boil(t, 31, 2));
      pcard(470, 660, 600, 560, -0.03, C.card); pin(470, 395);
      txt("KENYA SENATE", 470, 460, F.ui(700, 30), C.red, "center");
      txt("Select Committee on", 470, 510, F.ui(600, 32), C.ink, "center");
      txt("Delegated Legislation", 470, 552, F.ui(600, 32), C.ink, "center");
      txt("REPORT", 470, 610, F.title(48), C.ink, "center");
      ctx.fillStyle = C.creamDk; for (let i = 0; i < 4; i++) ctx.fillRect(220, 650 + i * 34, 500 - (i % 2) * 70, 10);
      ctx.restore();
      stamp("ANNUL ALL 6", 470, 820, C.red, seg(t, Q.scrapped - 0.25, Q.scrapped + 0.1), -0.08, 64);
      seal(850, 470, 100, "6", "RULES", t, pop(t, Q.six - 0.25, 0.35), 110);
      SRC("Kenya Senate Order Paper, 1 Dec 2026 · iGB · iGaming AFRIKA", 540, 1065, p);
    },
    // 5: the six rules
    (t, S) => {
      const items = ["LICENSING", "ADVERTISING", "FOREIGN OPS", "OPERATIONS", "APPEALS", "LOTTERY"];
      const at = [Q.lic5 - 0.2, Q.adv - 0.2, Q.foreign - 0.2, Q.foreign + 0.3, Q.foreign + 0.6, Q.lottery - 0.2];
      items.forEach((s, i) => {
        const k = pop(t, Math.min(at[i], Q.lottery - 0.2), 0.35), x = 290 + (i % 2) * 400, y = 470 + Math.floor(i / 2) * 170;
        ctx.save(); ctx.translate(...boil(t, 40 + i, 2));
        pcard(x, y, 360, 130, (rnd(i * 9) - 0.5) * 0.06, i === 5 ? "#FFF7D6" : C.card, 14, k);
        stepBadge(i + 1, x - 140, y, i === 5 && t > Q.lottery - 0.2, k);
        txt(s, x + 25, y + 13, F.ui(700, 36), C.ink, "center", k);
        ctx.restore();
      });
      SRC("Legal Notices 111–116 of 2026 · Kenya Senate Order Paper", 540, 1065, pop(t, S.t0, 0.4));
    },
    // 6: the turn — the Senate never voted
    (t, S) => {
      const p = pop(t, S.t0 + 0.1, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(...boil(t, 51, 2));
      pcard(540, 620, 720, 480, -0.02, C.card); pin(540, 395);
      txt("SENATE VOTE · ANNUL 6 RULES?", 540, 470, F.ui(700, 32), C.ink, "center");
      [["YES", 330], ["NO", 750]].forEach(([s, x]) => {
        rr(x - 140, 510, 280, 200, 16); pfill(C.card2, 0.3);
        txt(s, x, 570, F.ui(700, 34), C.ink2, "center");
        txt(Math.floor(t * 2) % 2 ? "—" : "_", x, 670, F.title(80), C.ink3, "center");
      });
      ctx.restore();
      stamp("NO VOTE", 540, 790, C.red, seg(t, Q.voted - 0.25, Q.voted + 0.1), -0.1, 80);
      SRC("focusgn, 7 Dec 2026 · iGaming AFRIKA, 9 Dec 2026", 540, 1065, p);
    },
    // 7: last sitting Dec 3, no decision
    (t, S) => {
      const p = pop(t, S.t0 + 0.1, 0.4);
      calPage(380, 640, 360, "DECEMBER", "3", "2026", -0.05, p, seg(t, Q.dec3 - 0.2, Q.dec3 + 0.5));
      ctx.save(); ctx.translate(...boil(t, 61, 2));
      pcard(790, 560, 330, 150, 0.04, "#FFF7D6", 14, pop(t, Q.last7 - 0.1, 0.35));
      txt("LAST SITTING", 790, 550, F.ui(700, 34), C.ink, "center", pop(t, Q.last7 - 0.1, 0.35));
      txt("of 2026", 790, 595, F.ui(600, 30), C.ink2, "center", pop(t, Q.last7 - 0.1, 0.35));
      ctx.restore();
      stamp("NO DECISION", 760, 790, C.red, seg(t, Q.decision - 0.25, Q.decision + 0.1), 0.06, 50);
      SRC("focusgn, 7 Dec 2026 · iGaming AFRIKA, 9 Dec 2026", 540, 1065, p);
    },
    // 8: back Feb 8; until then, the rules stay in force
    (t, S) => {
      const p = pop(t, S.t0 + 0.1, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.setLineDash([4, 18]); ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(250, 520); ctx.lineTo(830, 520); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
      calPage(200, 520, 190, "DEC", "3", "2026", -0.06, p);
      calPage(880, 520, 190, "FEB", "8", "2027", 0.06, pop(t, Q.feb8 - 0.3, 0.35), seg(t, Q.feb8, Q.feb8 + 0.5));
      const mv = inOut(seg(t, Q.resume - 0.3, Q.until));
      ctx.save(); ctx.translate(lerp(320, 760, mv), 470 + Math.sin(t * 8) * 4); poly([[-22, -30], [22, -30], [0, 0]]); pfill(C.red, 0.5); ctx.restore();
      const f = pop(t, Q.until - 0.2, 0.4);
      ctx.save(); ctx.translate(...boil(t, 71, 2));
      pcard(540, 800, 560, 190, -0.02, C.card, 16, f);
      txt("6 RULES: IN FORCE", 580, 805, F.title(56), C.ink, "center", f);
      check(330, 790, 1.0, C.green, seg(t, Q.force - 0.2, Q.force + 0.2));
      txt("subject to High Court orders", 560, 860, F.ui(600, 28), C.ink2, "center", f);
      ctx.restore();
      SRC("iGB, 3 Dec 2026 · iGaming AFRIKA, 8–9 Dec 2026", 540, 1065, p);
    },
    // 9: not final — the National Assembly gets 21 days
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), b = pop(t, Q.assembly - 0.3, 0.35);
      ctx.save(); ctx.translate(...boil(t, 81, 2));
      pcard(250, 600, 300, 220, -0.04, C.card, 16, a); txt("SENATE", 250, 590, F.title(54), C.ink, "center", a); txt("vote to annul", 250, 640, F.ui(600, 28), C.ink2, "center", a);
      pcard(790, 600, 360, 220, 0.04, C.card, 16, b); txt("NATIONAL", 790, 575, F.title(54), C.ink, "center", b); txt("ASSEMBLY", 790, 635, F.title(54), C.ink, "center", b);
      ctx.restore();
      const ar = seg(t, Q.final9, Q.assembly);
      ctx.save(); ctx.globalAlpha = clamp(ar * 2); ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.setLineDash([2, 24]);
      ctx.beginPath(); ctx.moveTo(420, 600); ctx.lineTo(420 + 160 * ar, 600); ctx.stroke(); ctx.setLineDash([]);
      poly([[580, 575], [608, 600], [580, 625]]); pfill(C.red, 0.4); ctx.restore();
      seal(790, 850, 95, "21", "DAYS", t, pop(t, Q.d21 - 0.25, 0.35), 90);
      strip("if MPs disagree: mediation", 340, 860, 34, C.ink, C.card, -0.02, seg(t, Q.weigh - 0.2, Q.weigh + 0.1), F.ui(600, 34));
      SRC("iGB, 3 Dec 2026 · iGaming AFRIKA, 8 Dec 2026", 540, 1065, a);
    },
    // 10: the government's case
    (t, S) => {
      const p = pop(t, S.t0 + 0.1, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(...boil(t, 91, 2));
      ctx.translate(300, 640);
      poly([[0, -200], [160, -140], [150, 40], [0, 200], [-150, 40], [-160, -140]]); pfill(C.blue, 1);
      check(0, 0, 2.0, "#FFFFFF", seg(t, Q.protect - 0.2, Q.protect + 0.2) + 0.001);
      ctx.restore();
      ctx.save(); ctx.translate(...boil(t, 93, 2));
      pcard(740, 640, 420, 380, 0.03, "#FFF7D6", 16, p); pin(740, 465, C.blue);
      txt("GOVERNMENT", 740, 530, F.ui(700, 30), C.ink2, "center", p);
      txt("Prime CS Mudavadi:", 740, 585, F.ui(600, 30), C.ink, "center", p);
      txt("protect Kenyans,", 740, 650, F.ui(700, 38), C.ink, "center", seg(t, Q.protect - 0.3, Q.protect));
      txt("especially", 740, 700, F.ui(600, 32), C.ink, "center", seg(t, Q.young - 0.3, Q.young));
      txt("young people", 740, 755, F.ui(700, 42), C.red, "center", seg(t, Q.young - 0.2, Q.young + 0.1));
      ctx.restore();
      SRC("iGB, 3 Dec 2026 · iGaming AFRIKA, 8 Dec 2026", 540, 1065, p);
    },
    // 11: verdict — the KSh 50M rule survives 2026; February decides
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.translate(390, 420); ctx.rotate(Math.sin(t * 2.2) * 0.05); ctx.translate(-390, -420);
      licence(390, 680, 440, 500, 0, p, "KSh 50,000,000");
      ctx.restore(); pin(390, 430);
      check(390, 740, 1.4, C.green, seg(t, Q.survives - 0.2, Q.survives + 0.2));
      const fk = pop(t, Q.february - 0.3, 0.4);
      calPage(820, 600, 240, "FEB", "2027", "Senate returns Feb 8", 0.05 + Math.sin(t * 3) * 0.04, fk);
      title("?", 820, 860, 120 + 8 * Math.sin(t * 5), C.yellow, "center", seg(t, Q.lasts - 0.3, Q.lasts));
    },
    // 12: CTA — check the licence; send to a friend who bets
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(...boil(t, 101, 2));
      pcard(540, 560, 840, 360, -0.02, C.card);
      txt("BETTING IN KENYA?", 540, 445, F.ui(700, 32), C.red, "center");
      const k = seg(t, Q.check - 0.2, Q.check + 0.3);
      check(200, 530, 0.9, C.green, k); txt("check your site holds", 250, 525, F.ui(700, 40), C.ink, "left", 0.4 + 0.6 * k);
      txt("a Kenyan licence", 250, 575, F.ui(700, 40), C.ink, "left", 0.4 + 0.6 * k);
      check(200, 640, 0.9, C.green, k); txt("rules may change after February", 250, 655, F.ui(600, 30), C.ink2, "left", 0.4 + 0.6 * k);
      txt("18+ · educational, not gambling advice", 540, 715, F.ui(500, 24), C.ink3, "center");
      ctx.restore();
      const sk = pop(t, Q.send - 0.2, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(sk); ctx.translate(530, 900); ctx.rotate(-0.02); const s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7); ctx.scale(s, s);
      rr(-380, -60, 760, 120, 60); pfill(C.yellow, 1);
      txt("↗ SEND TO A FRIEND WHO BETS", 0, 14, F.ui(700, 38), C.ink, "center");
      ctx.restore();
    },
    // 13: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 620, 200, "KSH 50M", "STILL NO VOTE", t, p, 96);
      spark(260, 470, 40, t, C.yellow, p); spark(820, 820, 30, t, C.yellow, p);
      strip("Follow for one of these every day", 540, 960, 40, C.ink, C.card, -0.015, seg(t, S.t0 + 0.4, S.t0 + 0.8), F.ui(700, 40));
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
