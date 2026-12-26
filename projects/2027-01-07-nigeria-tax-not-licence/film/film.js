// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with the creator's Lottie host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1080): one hero prop per voice line · paper-strip captions (y ~1215)
// · the host (the creator's Lottie character, bottom centre, from y ~1380 down). Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: Nigeria, tax registration is not a gaming licence (FSGRN notice, 16 Dec 2026). Hero props: a tax receipt vs a gaming licence, and 36 state tiles.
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
  const KICKER = "NIGERIA BETTING";
  const HEAD = [
    ["TAX PAID.", "STILL NOT LEGAL?"], ["NIGERIA'S BETTING RULES:", "3 THINGS TO KNOW."], ["ONE NOTICE.", "23 STATES ON IT."],
    ["A TAX NUMBER", "ISN'T A LICENCE."], ["LIKE A CAR:", "A BILL ISN'T PERMISSION."], ["WHO SAYS YES?", "EACH STATE."],
    ["THE CATCH:", "APPS CROSS STATE LINES."], ["WHAT COUNTS:", "WHERE THE PLAYER LIVES."], ["THE SHORTCUT:", "1 PERMIT, MANY STATES."],
    ["AND ABUJA?", "LAGOS DISAGREES."], ["FROM JANUARY 1:", "BIG SITES OWE TAX."], ["A RECEIPT SAYS PAID.", "A LICENCE SAYS LEGAL."],
    ["BETTING IN LAGOS?", "CHECK THE REGISTER."], ["TAXES PAID?", "THAT'S NOT A LICENCE."]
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
  const SCN = window.LINES.map((_, i) => i);
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };

  // ---------- cue times (shared by picture and sound) ----------
  const Q = {};
  const cue = (name, i, word, frac) => { if (!lines[i].words.some((x) => x.w.toLowerCase().startsWith(word.toLowerCase()))) console.error("CUE MISSING", name, word); Q[name] = wt(i, word, frac); };
  [["legal0", 0, "legal"], ["who1", 1, "decides"], ["permit1", 1, "permit"], ["check1", 1, "check"],
   ["notice2", 2, "notice"], ["n23", 2, "Twenty-three"], ["named2", 2, "named"],
   ["tax3", 3, "Tax"], ["not3", 3, "not"], ["lic3", 3, "licence"],
   ["road4", 4, "road"], ["lic4", 4, "licence"], ["owe4", 4, "owe"], ["perm4", 4, "permission"],
   ["perm5", 5, "permission"], ["court5", 5, "Court"], ["state5", 5, "state"], ["n36", 5, "thirty-six"],
   ["catch6", 6, "catch"], ["line6", 6, "line"], ["app6", 6, "app"], ["lagos6", 6, "Lagos"], ["oyo6", 6, "Oyo"], ["kad6", 6, "Kaduna"],
   ["player7", 7, "player"], ["serve7", 7, "Serve"], ["need7", 7, "need"], ["appr7", 7, "approval"], ["off7", 7, "offshore"],
   ["cert8", 8, "certificate"], ["every8", 8, "every"], ["group8", 8, "group"], ["out8", 8, "outside"], ["levy8", 8, "levy"],
   ["reg9", 9, "regulator"], ["choose9", 9, "choose"], ["would9", 9, "Would"], ["not9", 9, "Lagos"], ["say9", 9, "no."],
   ["jan10", 10, "January"], ["big10", 10, "big"], ["pay10", 10, "pay"], ["bill10", 10, "bill"], ["per10", 10, "permit"],
   ["paid11", 11, "paid"], ["only11", 11, "Only"], ["legal11", 11, "legal"],
   ["search12", 12, "Search"], ["reg12", 12, "register"], ["exp12", 12, "expiry"], ["send12", 12, "send"], ["not13", 13, "not"]].forEach((c) => cue(...c));

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 6 && k !== 11 && k !== 13) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 1.0 }); ev(Q.legal0, "stamp");
  ev(Q.permit1, "pop"); ev(Q.check1, "snap");
  ev(Q.notice2, "stamp"); ev(Q.n23, "drawer"); ev(Q.named2, "chime");
  ev(Q.not3, "stamp"); ev(Q.lic3, "lock");
  ev(Q.owe4, "stamp"); ev(Q.perm4, "chime");
  ev(Q.court5, "hit"); ev(Q.n36, "drawer");
  ev(lines[6].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[6].t0, "hit"); ev(Q.lagos6, "pop"); ev(Q.oyo6, "pop"); ev(Q.kad6, "pop");
  ev(Q.player7, "snap"); ev(Q.appr7, "lock"); ev(Q.off7, "alert");
  ev(Q.cert8, "snap"); ev(Q.group8, "chime"); ev(Q.out8, "stamp"); ev(Q.levy8, "pop");
  ev(Q.choose9, "pop"); ev(Q.would9, "alert"); ev(Q.say9, "stamp");
  ev(Q.jan10, "stamp"); ev(Q.pay10, "drawer"); ev(Q.per10, "stamp");
  ev(lines[11].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[11].t0, "hit"); ev(Q.legal11, "chime");
  ev(Q.reg12, "snap"); ev(Q.exp12, "lock"); ev(Q.send12, "pop"); ev(Q.not13, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [Q.legal0, Q.n23, Q.catch6, Q.off7];   // red "surprise" ticks around the host's head
  const QUESTION = [[lines[5].t0 - 0.1, Q.perm5 + 0.6], [lines[9].t0 - 0.1, lines[9].words[3].t1 + 0.2], [Q.would9 - 0.1, Q.not9 - 0.3], [lines[12].t0 - 0.1, Q.search12 - 0.2], [lines[13].t0 - 0.1, lines[13].words[2].t1 + 0.2]];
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

  // a magnifying glass
  function lens(cx, cy, r, rot = 0.7, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.save(); ctx.rotate(rot); rr(r - 2, -13, r * 1.05, 26, 12); pfill(C.ink, 1); ctx.restore();
    ctx.shadowColor = "rgba(45,22,10,0.35)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 6; ctx.lineWidth = 16; ctx.strokeStyle = C.red; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.shadowColor = "transparent"; ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fill(); ctx.restore();
  }
  function lock(cx, cy, s, color = C.green, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink2; ctx.beginPath(); ctx.arc(0, -12, 20, Math.PI, 2 * Math.PI); ctx.stroke();
    rr(-32, -12, 64, 50, 9); pfill(color, 0.6, 0.06); ctx.beginPath(); ctx.arc(0, 10, 7, 0, 7); ctx.fillStyle = "#FFFFFF"; ctx.fill();
    ctx.restore();
  }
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
  function label(s, x, y, color, k, rot = -0.06, px = 70) {
    if (k <= 0) return; const sc = lerp(1.6, 1, backOut(k));
    ctx.save(); ctx.globalAlpha *= clamp(k * 3); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); const w = measure(s, F.title(px)) + px * 0.7;
    rr(-w / 2, -px * 0.78, w, px * 1.56, 10); pfill(color, 1.2, 0.1); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,0.75)"; rr(-w / 2 + 10, -px * 0.78 + 10, w - 20, px * 1.56 - 20, 6); ctx.stroke();
    txt(s, 0, px * 0.37, F.title(px), "#FFFFFF", "center"); ctx.restore();
  }
  function waves(y0, y1, x0, x1, t, a = 1) {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a);
    for (let r = 0; r < 4; r++) { const y = lerp(y0, y1, r / 4); ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x0, y); for (let x = x0; x <= x1; x += 15) ctx.lineTo(x, y + 11 * Math.sin(x * 0.05 + t * (1.6 + r * 0.3) + r * 2)); ctx.lineTo(x1, y1); ctx.closePath(); pfill(["#8FB6DE", "#7BA6D6", "#6A97CC", "#5B88C0"][r], 0.4, 0.12); }
    ctx.restore();
  }
  function gavel(cx, cy, s, ang, a = 1) {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s); rr(-60, 44, 120, 20, 8); pfill("#6B4430", 0.7);
    ctx.translate(90, 0); ctx.rotate(ang); ctx.translate(-90, 0); rr(-10, -8, 150, 16, 8); pfill("#8A5A3E", 0.7); rr(-34, -40, 50, 80, 10); pfill("#6B4430", 0.8); ctx.restore();
  }
  // ---------- props for this reel: tax receipt, gaming licence, 36 state tiles, betting phone ----------
  // a long till receipt with a zigzag foot; paid 0..1 stamps it. h follows `feed` (0..1) so it can print out
  function receipt(cx, top, w, t, a = 1, o = {}) {
    if (a <= 0) return;
    const h = w * 1.28 * (o.feed === undefined ? 1 : o.feed), u = w / 100, n = 10;
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); arrive(a, cx, top + h / 2); ctx.translate(cx, top); ctx.translate(...boil(t, 700 + (o.seed || 0), 1.3)); ctx.rotate(o.rot || 0);
    ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2, h);
    for (let i = 0; i < n; i++) { ctx.lineTo(w / 2 - (i + 0.5) * w / n, h + 5 * u); ctx.lineTo(w / 2 - (i + 1) * w / n, h); } ctx.closePath(); pfill("#FFFFFF", 1.2, 0.12);
    ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, 0, w, h); ctx.clip();
    txt(o.head || "TAX RECEIPT", 0, 17 * u, F.title(Math.round(15 * u)), C.ink, "center"); ctx.fillStyle = C.ink; ctx.fillRect(-42 * u, 22 * u, 84 * u, 1.4 * u);
    [["Site", "BET SITE"], ["Tax", "on profit"], ["Status", o.status || "filed"]].forEach(([l, r], i) => { const y = (35 + i * 12) * u; txt(l, -41 * u, y, F.ui(600, Math.round(8.5 * u)), C.ink2, "left"); txt(r, 41 * u, y, F.ui(700, Math.round(8.5 * u)), C.ink, "right"); });
    ctx.fillStyle = C.creamDk; ctx.fillRect(-42 * u, 65 * u, 84 * u, 1 * u);
    ctx.fillStyle = C.ink; for (let i = 0; i < 26; i++) ctx.fillRect((-39 + i * 3) * u, 108 * u, (0.7 + rnd(i * 2.2) * 1.5) * u, 13 * u);
    ctx.restore();
    if (o.paid > 0) stamp(o.stamp || "PAID", 0, 87 * u, C.green, o.paid, -0.08, Math.round(24 * u));
    ctx.restore();
  }
  // a gaming licence: green double border + red seal. o: {who, ghost (dashed empty slot), ok}
  function licence(cx, cy, w, t, a = 1, o = {}) {
    if (a <= 0) return;
    const h = w * (o.ratio || 0.72), u = w / 100;
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 720 + (o.seed || 0), 1.3)); ctx.rotate(o.rot || 0);
    if (o.ghost) {
      rr(-w / 2, -h / 2, w, h, 3 * u); ctx.fillStyle = "rgba(250,246,238,0.55)"; ctx.fill(); ctx.setLineDash([16, 14]); ctx.lineDashOffset = -t * 40; ctx.lineWidth = 6; ctx.strokeStyle = C.red; ctx.stroke(); ctx.setLineDash([]);
      txt(o.head || "GAMING LICENCE", 0, -3 * u, F.title(Math.round(13 * u)), C.red, "center"); txt(o.who || "missing", 0, 13 * u, F.ui(700, Math.round(11 * u)), C.red, "center"); ctx.restore(); return;
    }
    rr(-w / 2, -h / 2, w, h, 3 * u); pfill("#F4FAF0", 1.2, 0.1);
    ctx.lineWidth = 2.4 * u; ctx.strokeStyle = C.green; rr(-w / 2 + 3 * u, -h / 2 + 3 * u, w - 6 * u, h - 6 * u, 2 * u); ctx.stroke();
    ctx.lineWidth = 0.7 * u; rr(-w / 2 + 6 * u, -h / 2 + 6 * u, w - 12 * u, h - 12 * u, 1.5 * u); ctx.stroke();
    let p = Math.round(13 * u); const hd = o.head || "GAMING LICENCE"; while (measure(hd, F.title(p)) > w * 0.8) p--;
    txt(hd, 0, -h / 2 + 22 * u, F.title(p), C.ink, "center");
    let q = Math.round(11 * u); const who = o.who || "YOUR STATE", flat = h < 66 * u; while (measure(who, F.ui(700, q)) > w * (flat ? 0.5 : 0.8)) q--;
    txt(who, flat ? -12 * u : 0, -h / 2 + (flat ? 39 : 37) * u, F.ui(700, q), C.green, "center");
    if (!flat) { ctx.fillStyle = C.creamDk; ctx.fillRect(-38 * u, h / 2 - 22 * u, 40 * u, 1.6 * u); ctx.fillRect(-38 * u, h / 2 - 15 * u, 30 * u, 1.6 * u); }
    ctx.save(); ctx.translate(27 * u, h / 2 - 18 * u); poly([[-6 * u, 4 * u], [-9 * u, 17 * u], [-4 * u, 13 * u], [0, 17 * u], [0, 4 * u]]); pfill(C.red, 0.3); poly([[6 * u, 4 * u], [9 * u, 17 * u], [4 * u, 13 * u], [0, 17 * u], [0, 4 * u]]); pfill(C.red, 0.3);
    ctx.beginPath(); for (let i = 0; i < 24; i++) { const an = i / 24 * Math.PI * 2, r = (i % 2 ? 10 : 8.8) * u; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); pfill(C.red, 0.6); check(0, 0, 0.17 * u, "#FFFFFF", 1); ctx.restore();
    ctx.restore();
  }
  // Nigeria's 36 states, alphabetical; the 23 named on the 16 Dec 2026 notice are marked 1
  const STATES = [["Abia", 1], ["Adamawa", 1], ["Akwa Ibom", 1], ["Anambra", 1], ["Bauchi", 0], ["Bayelsa", 1], ["Benue", 1], ["Borno", 0], ["Cross River", 1], ["Delta", 0], ["Ebonyi", 0], ["Edo", 1],
    ["Ekiti", 0], ["Enugu", 0], ["Gombe", 1], ["Imo", 1], ["Jigawa", 0], ["Kaduna", 1], ["Kano", 1], ["Katsina", 1], ["Kebbi", 0], ["Kogi", 1], ["Kwara", 0], ["Lagos", 1],
    ["Nasarawa", 1], ["Niger", 0], ["Ogun", 0], ["Ondo", 1], ["Osun", 1], ["Oyo", 1], ["Plateau", 0], ["Rivers", 0], ["Sokoto", 1], ["Taraba", 1], ["Yobe", 1], ["Zamfara", 1]];
  // all 36 as paper tiles; on(i, named) -> 0..1 highlight
  function stateGrid(x0, y0, w, h, t, a, on, col = C.green) {
    const cw = w / 6, ch = h / 6;
    STATES.forEach(([s, nm], i) => {
      const x = x0 + (i % 6 + 0.5) * cw, y = y0 + (Math.floor(i / 6) + 0.5) * ch, k = clamp(on(i, nm)), z = 1 + 0.12 * Math.sin(Math.PI * k), al = typeof a === "function" ? a(i) : a; if (al <= 0) return;
      ctx.save(); ctx.globalAlpha *= clamp(al); ctx.translate(x, y); ctx.translate(...boil(t, 740 + i, 1.4)); ctx.rotate((rnd(i * 3.3) - 0.5) * 0.05); ctx.scale(z * lerp(0.6, 1, clamp(al)), z * lerp(0.6, 1, clamp(al)));
      rr(-cw / 2 + 6, -ch / 2 + 6, cw - 12, ch - 12, 10); pfill(k > 0.5 ? col : C.card, 0.7);
      let p = 28; while (measure(s, F.ui(700, p)) > cw - 26) p--; txt(s, 0, 10, F.ui(700, p), k > 0.5 ? (col === C.yellow ? C.ink : "#FFFFFF") : C.ink2, "center"); ctx.restore();
    });
  }
  // a betting app on a phone (example odds, no brand)
  function betPhone(cx, cy, w, t, a = 1, rot = 0, o = {}) {
    phone(cx, cy, w, w * (o.ratio || 1.75), rot, a, (ww, hh) => {
      const u = ww / 100; ctx.fillStyle = C.teal; ctx.fillRect(-ww / 2, -hh / 2, ww, 38 * u); txt("BET SITE", 0, -hh / 2 + 32 * u, F.title(Math.round(17 * u)), "#FFFFFF", "center");
      for (let i = 0; i < 3; i++) { const y = -hh / 2 + (52 + i * 24) * u; rr(-43 * u, y - 9 * u, 86 * u, 20 * u, 3 * u); pfill("#FFFFFF", 0.2, 0.05); ctx.fillStyle = C.creamDk; ctx.fillRect(-38 * u, y - 2 * u, 32 * u, 5 * u);
        [0, 1].forEach((j) => { const hot = Math.floor(t * 2.2) % 6 === i * 2 + j; rr((4 + j * 19) * u, y - 6 * u, 17 * u, 14 * u, 2 * u); pfill(hot ? C.yellow : C.card2, 0.1, 0.04); txt(["1.9", "2.4", "3.1", "1.6", "2.2", "1.7"][i * 2 + j], (12.5 + j * 19) * u, y + 4 * u, F.ui(700, Math.round(8.5 * u)), C.ink, "center"); }); }
      const by = hh / 2 - 26 * u, s = 1 + 0.03 * Math.sin(t * 6); rr(-40 * u * s, by - 11 * u * s, 80 * u * s, 22 * u * s, 6 * u); pfill(C.green, 0.4, 0.06); txt("PLACE BET", 0, by + 4.5 * u, F.title(Math.round(13 * u)), "#FFFFFF", "center");
    });
  }
  // a location pin
  function locPin(cx, cy, s, t, a = 1, color = C.red) {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy - Math.abs(Math.sin(t * 3.2)) * 10 * s); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-14, -28, -34, -40, -34, -64); ctx.arc(0, -64, 34, Math.PI, 0); ctx.bezierCurveTo(34, -40, 14, -28, 0, 0); pfill(color, 0.9, 0.08); ctx.beginPath(); ctx.arc(0, -64, 13, 0, 7); ctx.fillStyle = C.card; ctx.fill(); ctx.restore();
  }
  // a side-view paper car, wheels turning
  function car(cx, cy, s, t, a = 1, color = C.blue) {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy + Math.sin(t * 13) * 2.5); ctx.scale(s, s);
    poly([[-78, -30], [-48, -78], [40, -78], [78, -30]]); pfill(color, 0.9); poly([[-60, -32], [-40, -66], [-6, -66], [-6, -32]]); pfill("#DDEBF5", 0.1, 0.05); poly([[4, -32], [4, -66], [34, -66], [58, -32]]); pfill("#DDEBF5", 0.1, 0.05);
    rr(-130, -34, 260, 58, 20); pfill(color, 1); rr(112, -20, 20, 16, 5); pfill(C.yellow, 0.2); rr(-132, -20, 14, 16, 5); pfill(C.red, 0.2); ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(-100, -10, 200, 5);
    [-72, 72].forEach((x) => { ctx.save(); ctx.translate(x, 26); ctx.rotate(t * 9); ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); pfill(C.ink, 0.6); ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); pfill(C.creamDk, 0.1); ctx.fillStyle = C.ink2; ctx.fillRect(-13, -2.5, 26, 5); ctx.fillRect(-2.5, -13, 5, 26); ctx.restore(); }); ctx.restore();
  }
  // big round "not equal" badge
  function neq(cx, cy, r, t, a) {
    if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a * 2); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(0.03 * Math.sin(t * 5)); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); pfill(C.yellow, 1.2);
    [-1, 1].forEach((s) => { rr(-r * 0.55, s * r * 0.24 - r * 0.09, r * 1.1, r * 0.18, r * 0.06); pfill(C.ink, 0.1, 0.04); }); ctx.save(); ctx.rotate(-0.95); rr(-r * 0.75, -r * 0.08, r * 1.5, r * 0.16, r * 0.06); pfill(C.red, 0.4, 0.04); ctx.restore(); ctx.restore();
  }

  // ---------- scenes (one per voice line) ----------
  const scenes = [
    // 0: hook — a paid tax receipt beside a live betting phone whose licence slot is empty
    (t, S) => {
      const k = seg(t, Q.legal0 - 0.1, Q.legal0 + 0.18);
      rr(95, 395, 440, 46, 14); pfill(C.ink, 1.1); receipt(315, 418, 370, t, 1, { feed: lerp(0.55, 1, inOut(seg(t, 0, 0.8))), rot: 0.012 * Math.sin(t * 3), paid: seg(t, 0.75, 1.0) });
      betPhone(765, 625, 300, t, 1, 0.02, { ratio: 1.65 });
      licence(765, 975, 380, t, 1, { ghost: 1, ratio: 0.42, who: k > 0 ? "NOT FOUND" : "looking..." });
      if (k > 0) label("LEGAL?", 765, 640, C.red, k, -0.08, 100);
      txt("example", 315, 985, F.ui(600, 24), C.ink2, "center");
      if (t < Q.legal0 - 0.1) lens(890 + 26 * Math.sin(t * 4), 965 + 12 * Math.cos(t * 4), 50, 0.7, 1);
    },
    // 1: promise — NIGERIA in letter tiles, then the three things
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.3);
      "NIGERIA".split("").forEach((c, i) => tile(c, 180 + i * 120, 440 + 5 * Math.sin(t * 4 + i), 108, (i % 2 ? 1 : -1) * 0.04, pop(t, S.t0 + 0.05 + i * 0.06, 0.28)));
      const rows = [[pop(t, S.t0 + 0.45, 0.3), "WHO DECIDES", C.yellow], [pop(t, Q.permit1 - 0.2, 0.3), "THE PERMIT FOR MANY STATES", "#FFFFFF"], [pop(t, Q.check1 - 0.2, 0.3), "HOW TO CHECK YOUR SITE", "#7FD3A2"]];
      rows.forEach(([k, s, col], i) => { if (k <= 0) return; const y = 610 + i * 185; ctx.save(); ctx.translate(...boil(t, 21 + i, 1.4)); pcard(540, y, 880, 165, (i - 1) * 0.008, C.card, 18, k); ctx.restore(); stepBadge(i + 1, 120, y - 66, true, k); title(s, 620, y + 22, 62, col, "center", k, 590);
        if (i === 0) building(215, y + 12, 160, t, k, false); if (i === 1) { licence(208, y + 8, 130, t, k, { who: "STATES", rot: -0.1 }); licence(228, y - 4, 130, t, k, { who: "STATES", rot: 0.05, seed: 2 }); } if (i === 2) { pcard(205, y, 130, 110, -0.04, "#FFFFFF", 8, k, 0.4); lens(215 + 14 * Math.sin(t * 5), y - 6, 36, 0.7, k); } });
      for (let i = 0; i < 2; i++) { if (t > [Q.permit1, Q.check1][i] - 0.2) continue; const y = 795 + i * 185, p = (t * 1.2 + i * 0.5) % 1; ctx.save(); ctx.globalAlpha = clamp(a) * 0.9; ctx.setLineDash([14, 14]); ctx.lineDashOffset = -t * 40; ctx.lineWidth = 5; ctx.strokeStyle = C.ink3; rr(100, y - 80, 880, 160, 18); ctx.stroke(); ctx.restore(); title("?", 540, y + 34 + 6 * Math.sin(p * 6.28), 100, C.yellow, "center", a); }
    },
    // 2: the notice, then all 36 states with the 23 named ones turning green
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), g = Q.n23 - 0.15, nk = seg(t, Q.notice2 - 0.05, Q.notice2 + 0.2);
      if (t < g) {
        ctx.save(); ctx.translate(...boil(t, 31, 1.6)); panel(540, 700, 720, 620, "PUBLIC NOTICE", -0.012 + 0.01 * Math.sin(t * 2.4), a, C.ink); txt("State gaming regulators", 540, 515, F.ui(700, 50), C.ink, "center", a); txt("of Nigeria", 540, 575, F.ui(700, 46), C.ink, "center", a);
        const n = clamp((t - S.t0 - 0.3) / 2.6) * 6; for (let i = 0; i < 6; i++) { const w = clamp(n - i) * (i % 2 ? 500 : 580); ctx.fillStyle = C.creamDk; ctx.fillRect(250, 612 + i * 30, w, 13); }
        calendar(390, 890, 185, t, "16", "DEC 2026", pop(t, S.t0 + 0.4, 0.3)); if (nk <= 0) bell(690, 885, 1.7, t, C.amber, pop(t, S.t0 + 0.55, 0.3), 0.8); if (nk > 0) seal(690, 890, 112, "NOTICE", "OFFICIAL", t, pop(t, Q.notice2 - 0.05, 0.3), 56); ctx.restore(); return;
      }
      stateGrid(80, 375, 920, 610, t, (i) => pop(t, g + i * 0.008, 0.22), (i, nm) => nm ? seg(t, Q.n23 + 0.05 + i * 0.028, Q.n23 + 0.2 + i * 0.028) : 0);
      const c = STATES.filter(([, nm], i) => nm && t > Q.n23 + 0.12 + i * 0.028).length; strip(c ? c + " STATES NAMED" : "36 STATES", 400, 1040, 62, "#FFFFFF", C.green, -0.012, 1, F.title(62)); SRC("FSGRN, 16 Dec 2026", 805, 1045, 1);
    },
    // 3: tax registration ≠ gaming licence
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), tk = pop(t, Q.tax3 - 0.2, 0.3), nk = pop(t, Q.not3 - 0.12, 0.35), lk = pop(t, Q.lic3 - 0.55, 0.3);
      if (tk <= 0) { ctx.save(); ctx.translate(...boil(t, 41, 1.6)); panel(540, 700, 760, 480, "PUBLIC NOTICE", -0.01, a, C.ink); title("“", 540, 790, 300, C.yellow, "center", a); ctx.fillStyle = C.creamDk; for (let i = 0; i < 4; i++) ctx.fillRect(250, 760 + i * 40, 580 * clamp((t - S.t0) * 2 - i * 0.3), 14); ctx.restore(); return; }
      receipt(290, 400 + 5 * Math.sin(t * 3), 370, t, tk, { head: "TAX RECORD", paid: seg(t, Q.tax3 + 0.3, Q.tax3 + 0.55), stamp: "FILED", rot: -0.015 });
      if (lk > 0) licence(790, 650 + 5 * Math.sin(t * 3 + 1), 420, t, lk, { who: "FROM A STATE", rot: 0.015, ratio: 0.9 }); else licence(790, 650, 420, t, tk, { ghost: 1, ratio: 0.9, who: "?" });
      neq(530, 660, 96, t, nk);
      ctx.save(); ctx.translate(...boil(t, 43, 1.4)); pcard(540, 1000, 900, 110, -0.006, C.card, 14, tk); txt("“Tax registration is not a gaming licence.”", 540, 1012, F.ui(700, 40), C.ink, "center", tk); ctx.restore(); SRC("FSGRN notice, 16 Dec 2026", 540, 1078, tk);
    },
    // 4: the car comparison — road tax is owed, a driving licence is permission
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), rk = pop(t, Q.road4 - 0.2, 0.3), lk = pop(t, Q.lic4 - 0.6, 0.3), ok = seg(t, Q.owe4 - 0.1, Q.owe4 + 0.2), pk = seg(t, Q.perm4 - 0.1, Q.perm4 + 0.2);
      ctx.save(); ctx.globalAlpha = clamp(a); rr(60, 610, 960, 60, 8); pfill(C.ink2, 0.8); ctx.save(); rr(60, 610, 960, 60, 8); ctx.clip(); ctx.fillStyle = C.yellow; for (let x = 60 - (t * 340) % 130; x < 1020; x += 130) ctx.fillRect(x, 636, 70, 8); ctx.restore(); ctx.restore();
      const big = rk <= 0 ? 1 : 0; car(lerp(140, 540, inOut(seg(t, S.t0, S.t0 + 0.9))) + 40 * Math.sin(t * 1.4), 565, 1.45, t, a);
      if (big) { strip("ROAD-LEGAL?", 540, 880 + 6 * Math.sin(t * 4), 110, C.ink, C.card, -0.015, a, F.title(110)); return; }
      ctx.save(); ctx.translate(...boil(t, 51, 1.4)); panel(300, 880, 420, 370, "ROAD TAX", -0.012, rk, C.ink); if (ok > 0) label("YOU OWE", 300, 890, C.red, ok, -0.05, 84); else { coin(300, 890 + 8 * Math.sin(t * 5), 82, "₦", C.yellow, C.ink, rk); } txt("a bill", 300, 1040, F.ui(700, 40), C.ink2, "center", rk); ctx.restore();
      if (lk > 0) { ctx.save(); ctx.translate(...boil(t, 52, 1.4)); panel(780, 880, 420, 370, "DRIVING LICENCE", 0.012, lk, C.green); if (pk > 0) label("YOU MAY", 780, 890, C.green, pk, 0.05, 84); else { rr(655, 820, 250, 150, 14); pfill("#DDF0E4", 0.6); ctx.beginPath(); ctx.arc(715, 892, 34, 0, 7); ctx.fillStyle = C.ink3; ctx.fill(); ctx.fillStyle = C.green; ctx.fillRect(770, 860, 110, 14); ctx.fillRect(770, 890, 90, 14); ctx.fillRect(770, 920, 100, 14); } txt("permission", 780, 1040, F.ui(700, 40), C.ink2, "center", lk); ctx.restore(); }
      else licence(780, 880, 400, t, rk, { ghost: 1, ratio: 0.8, head: "DRIVING LICENCE", who: "separate" });
    },
    // 5: the Supreme Court ruling, then 36 states, each deciding
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), g = Q.state5 - 0.35, hk = seg(t, Q.court5 - 0.15, Q.court5 + 0.05);
      if (t < g) {
        building(540, hk > 0 ? 650 : 620, 640, t, a, false);
        const ang = hk > 0 ? lerp(-0.75, 0, hk) : -0.55 - 0.2 * Math.sin(t * 4); if (hk > 0) gavel(480, 945, 1.15, ang, 1); else licence(540, 965, 400, t, a, { ghost: 1, ratio: 0.5, who: "signed by: ?" });
        if (hk > 0) { label("SUPREME COURT", 540, 465, C.ink, seg(t, Q.court5 - 0.1, Q.court5 + 0.15), -0.03, 76); calendar(870, 930, 190, t, "22", "NOV 2024", pop(t, Q.court5 + 0.15, 0.3)); SRC("Supreme Court ruling, SC/1/2008", 340, 1072, pop(t, Q.court5 + 0.3, 0.3)); } return;
      }
      stateGrid(80, 375, 920, 610, t, (i) => pop(t, g + i * 0.012, 0.25), (i) => seg(t, Q.n36 - 0.1 + (i % 6 + Math.floor(i / 6)) * 0.06, Q.n36 + 0.1 + (i % 6 + Math.floor(i / 6)) * 0.06), C.yellow);
      const n = Math.round(36 * seg(t, Q.n36 - 0.1, Q.n36 + 0.5)); strip(n ? n + " STATES. " + n + " DECISIONS." : "EACH STATE DECIDES", 540, 1040, 62, n ? C.ink : "#FFFFFF", n ? C.yellow : C.red, -0.012, 1, F.title(62));
    },
    // 6: the turn — one app opens in three states; state lines don't stop it
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), P3 = [["LAGOS", Q.lagos6, 215], ["OYO", Q.oyo6, 540], ["KADUNA", Q.kad6, 865]], ak = pop(t, Q.app6 - 0.2, 0.3);
      betPhone(540, 570, 250, t, a, 0.02 * Math.sin(t * 2), { ratio: 1.6 });
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.setLineDash([22, 16]); ctx.lineDashOffset = t * 30; ctx.lineWidth = 9; ctx.strokeStyle = "#FFF3EC"; [378, 702].forEach((x) => { ctx.beginPath(); ctx.moveTo(x, 800); ctx.lineTo(x, 1085); ctx.stroke(); }); ctx.restore();
      P3.forEach(([s, q, x], i) => { const k = pop(t, S.t0 + 0.1 + i * 0.08, 0.3), o = pop(t, q - 0.12, 0.3); ctx.save(); ctx.translate(...boil(t, 60 + i, o > 0 ? 2 : 1.2)); pcard(x, 945, 285, 260, (i - 1) * 0.015, o > 0 ? "#FFF7D6" : C.card, 18, k); locPin(x, 925, 0.85, t + i * 0.3, k, o > 0 ? C.red : C.ink3); txt(s, x, 985, F.title(50), C.ink, "center", k); if (o > 0) strip("APP OPENS", x, 1036, 38, "#FFFFFF", C.green, 0.02, o, F.title(38)); else txt("state " + (i + 1), x, 1040, F.ui(700, 32), C.ink2, "center", k); ctx.restore();
        arrow(540 + (i - 1) * 110, 735 + (i === 1 ? 45 : 0), x + (i === 0 ? 40 : i === 2 ? -40 : 0), 808, t + i * 0.25, o > 0 ? 1 : a * 0.55, o > 0 ? C.ink : "#FFF3EC", o > 0, 1.7); });
      if (t > Q.line6 - 0.15 && ak <= 0.999) [378, 702].forEach((x, i) => strip("STATE LINE", x, 850 + i * 6, 34, "#FFFFFF", C.red, -0.05 + i * 0.1, pop(t, Q.line6 - 0.15 + i * 0.1, 0.25), F.title(34)));
      if (ak > 0) { strip("SAME APP", 245, 530, 66, C.ink, C.yellow, -0.05, ak, F.title(66)); strip("3 RULEBOOKS", 838, 530, 60, "#FFFFFF", C.red, 0.04, pop(t, Q.kad6 + 0.1, 0.3), F.title(60)); }
    },
    // 7: the player's location is what counts; the offshore site needs the state's approval too
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), pk = pop(t, Q.player7 - 0.2, 0.3), sk = pop(t, Q.serve7 - 0.2, 0.3), nk = pop(t, Q.need7 - 0.15, 0.3), ok = seg(t, Q.appr7 - 0.1, Q.appr7 + 0.2), fk = seg(t, Q.off7 - 0.15, Q.off7 + 0.1);
      ctx.save(); ctx.translate(...boil(t, 71, 1.4)); panel(785, 640, 400, 500, "A STATE", 0.01, a, C.green, "#EEF6E9"); betPhone(785, 722, 165, t, a, 0.03, { ratio: 1.75 }); ctx.restore(); locPin(785, 572, pk > 0 ? 1.0 + 0.12 * Math.sin(t * 8) * (1 - seg(t, Q.player7, Q.player7 + 1)) : 0.8, t, a, pk > 0 ? C.red : C.ink3);
      if (pk > 0) strip("THE PLAYER LIVES HERE", 785, 905, 46, "#FFFFFF", C.red, -0.02, pk, F.title(46));
      waves(760, 890, 80, 490, t, a); ctx.save(); ctx.translate(0, 4 * Math.sin(t * 2.2)); ctx.beginPath(); ctx.ellipse(285, 750, 160, 42, 0, 0, 7); pfill("#E9D29A", 0.9); for (let i = 0; i < 3; i++) server(285, 565 + i * 60, 210, t, i, a, 0); strip("BETTING SITE", 285, 480, 50, C.ink, C.card, -0.02, a, F.title(50)); ctx.restore();
      if (fk > 0) label("OFFSHORE", 285, 860, C.red, fk, -0.05, 76);
      arrow(570, 590, 410, 590, t, sk > 0 ? 1 : a * 0.6, C.ink2, true, 1.6);
      if (sk > 0) txt("bets", 490, 565, F.ui(700, 34), C.ink, "center", sk);
      if (nk > 0) { ctx.save(); ctx.translate(...boil(t, 74, 1.6)); pcard(540, 1010, 880, 130, 0.006, ok > 0 ? "#DDF0E4" : C.card, 16, nk); lock(180, 1005, 1.1, ok > 0 ? C.green : C.amber, nk); title("NEEDS THIS STATE'S APPROVAL", 600, 1032, 62, ok > 0 ? "#7FD3A2" : "#FFFFFF", "center", nk, 720); ctx.restore(); }
      else { ctx.save(); ctx.translate(...boil(t, 75, 1.4)); pcard(540, 1010, 880, 130, 0.006, C.card, 16, a); title(pk > 0 ? "NOT WHERE THE SERVER IS" : "WHERE DOES THE BET COUNT?", 540, 1032, 62, C.yellow, "center", a, 820); ctx.restore(); }
    },
    // 8: the shortcut — one certificate lights up the group; outside states stay grey; each keeps its levy
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), ck = pop(t, Q.cert8 - 0.35, 0.35), ek = Q.every8, ok = pop(t, Q.out8 - 0.25, 0.3), vk = Q.levy8 - 0.5;
      if (ck <= 0) { for (let i = 0; i < 6; i++) licence(540 + (i - 2.5) * 95, 700 + Math.abs(i - 2.5) * 34 + 10 * Math.sin(t * 5 + i), 270, t, pop(t, S.t0 + 0.02 + i * 0.05, 0.25), { who: "STATE " + (i + 1), rot: (i - 2.5) * 0.12, seed: i, ratio: 0.95 }); title("ONE EACH?", 540, 1030, 110, C.yellow, "center", a); return; }
      licence(540, 510, 470, t, ck, { head: "ONE CERTIFICATE", who: "MANY STATES", ratio: 0.56 });
      ctx.save(); ctx.translate(...boil(t, 81, 1.2)); panel(385, 880, 630, 380, "THE REGULATORS' GROUP", -0.005, ck, C.green, "#EEF6E9"); ctx.restore();
      ctx.save(); ctx.translate(...boil(t, 82, 1.2)); panel(870, 880, 270, 380, "OUTSIDE", 0.008, ck, C.ink2, C.card2); ctx.restore();
      for (let i = 0; i < 8; i++) { const x = 160 + (i % 4) * 150, y = 800 + Math.floor(i / 4) * 145, k = seg(t, ek + i * 0.09, ek + 0.2 + i * 0.09), z = 1 + 0.12 * Math.sin(k * Math.PI); ctx.save(); ctx.globalAlpha = clamp(ck); ctx.translate(x, y + 3 * Math.sin(t * 4 + i)); ctx.scale(z, z); rr(-65, -46, 130, 92, 12); pfill(k > 0.5 ? C.green : C.card, 0.7); txt("STATE", 0, k > 0.5 ? -8 : 10, F.ui(700, 28), k > 0.5 ? "#FFFFFF" : C.ink2, "center"); if (k > 0.5) check(0, 20, 0.45, "#FFFFFF", k); ctx.restore();
        const l = pop(t, vk + i * 0.05, 0.25); if (l > 0) coin(x + 48, y + 44, 31, "₦", i % 3 ? C.yellow : C.amber, C.ink, l); if (k <= 0) { const p = (t * 1.3 + i * 0.3) % 1; if (i < 4) arrow(540, 650, x + 20, 720, t + i * 0.2, 0.7 * ck, C.green, i % 2 === 0, 1.4); } }
      [0, 1].forEach((i) => { const y = 800 + i * 145; ctx.save(); ctx.globalAlpha = clamp(ck); rr(805, y - 46, 130, 92, 12); pfill(C.card, 0.6); ctx.restore(); txt("STATE", 870, y + 10, F.ui(700, 28), C.ink3, "center", ck); cross(870, y, 40, ok > 0 ? seg(t, Q.out8 + i * 0.12, Q.out8 + 0.25 + i * 0.12) : 0); });
      if (t > vk) strip("EACH STATE SETS ITS OWN LEVY", 385, 1052, 44, C.ink, C.yellow, -0.01, pop(t, vk, 0.3), F.title(44));
    },
    // 9: Abuja — sites can choose a regulator; will the states accept it? nobody says
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), rk = pop(t, Q.reg9 - 0.2, 0.3), ck = pop(t, Q.choose9 - 0.2, 0.3), wk = pop(t, Q.would9 - 0.15, 0.3), nk = pop(t, Q.not9 - 0.2, 0.3), sk = seg(t, Q.say9 - 0.1, Q.say9 + 0.15);
      if (wk <= 0) {
        building(540, 590, 600, t, a, false); locPin(540, 470, 0.95, t, a); label("ABUJA", 540, 800, C.teal, seg(t, S.t0 + 0.15, S.t0 + 0.4), -0.03, 104);
        if (rk > 0) { ctx.save(); ctx.translate(...boil(t, 91, 1.5)); pcard(540, 990, 880, 170, 0.006, C.card, 18, rk); if (ck > 0) { title("“FREE TO CHOOSE THE REGULATOR”", 540, 1012, 66, C.yellow, "center", ck, 820); } else { title("ITS OWN REGULATOR", 540, 1016, 80, "#FFFFFF", "center", rk); } ctx.restore(); SRC("FCT Lottery Regulatory Office notice, Nov 2026", 540, 1086, ck); }
        else { ctx.save(); ctx.translate(...boil(t, 92, 1.5)); pcard(540, 990, 880, 170, 0.006, C.card, 18, a); title("THE CAPITAL", 540, 1016, 80, C.yellow, "center", a); ctx.restore(); } return;
      }
      licence(275, 560, 390, t, wk, { who: "ABUJA", ratio: 0.8, rot: -0.02 }); ctx.save(); ctx.translate(...boil(t, 93, 1.4)); panel(795, 560, 400, 330, "THE STATES", 0.01, wk, C.green, "#EEF6E9"); [0, 1, 2, 3, 4, 5].forEach((i) => { rr(630 + (i % 3) * 115, 480 + Math.floor(i / 3) * 105 + 3 * Math.sin(t * 4 + i), 100, 84, 10); ctx.save(); ctx.globalAlpha = clamp(wk); pfill(C.card, 0.6); ctx.restore(); lock(680 + (i % 3) * 115, 522 + Math.floor(i / 3) * 105 + 3 * Math.sin(t * 4 + i), 0.6, C.amber, wk); }); ctx.restore();
      arrow(485, 560, 585, 560, t, wk, C.ink2, true, 1.5); title("?", 532, 520 + 8 * Math.sin(t * 5), 150, C.red, "center", wk);
      if (nk > 0) { ctx.save(); ctx.translate(...boil(t, 95, 1.5)); panel(540, 910, 880, 290, "LAGOS REGULATOR", 0.006, nk, C.ink); txt("“must be licensed by the Lagos State", 430, 885, F.ui(700, 34), C.ink, "center", nk); txt("Lotteries and Gaming Authority”", 430, 935, F.ui(700, 34), C.ink, "center", nk); locPin(190, 1035, 0.62, t, nk); txt("to serve Lagos", 330, 1025, F.ui(700, 32), C.ink2, "center", nk); ctx.restore(); if (sk > 0) label("NO", 865, 935, C.red, sk, -0.08, 130); SRC("Lagos State Lotteries and Gaming Authority", 540, 1086, nk); }
      else { ctx.save(); ctx.translate(...boil(t, 94, 1.5)); pcard(540, 910, 880, 240, 0.006, C.card, 18, wk); title("ACCEPTED?", 540, 960, 140, C.yellow, "center", wk); ctx.restore(); }
    },
    // 10: from 1 January — the tax bill for big foreign sites; a bill isn't a permit
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), jk = pop(t, Q.jan10 - 0.2, 0.35), bk = pop(t, Q.big10 - 0.2, 0.3), pk = pop(t, Q.pay10 - 0.2, 0.3), lk = seg(t, Q.bill10 - 0.1, Q.bill10 + 0.15), mk = seg(t, Q.per10 - 0.1, Q.per10 + 0.15);
      receipt(290, 385, 380, t, a, { head: "TAX BILL", status: "due", feed: lerp(0.45, 1, inOut(seg(t, S.t0 + 0.1, Q.jan10 + 0.6))), rot: 0.01 * Math.sin(t * 3) }); if (lk > 0) label("A BILL", 290, 770, C.ink, lk, -0.06, 96);
      if (jk > 0 && lk <= 0) calendar(780, 560, 300, t, "1", "JAN 2027", jk); else if (jk <= 0) for (let i = 0; i < 4; i++) coin(670 + (i % 2) * 200, 520 + Math.floor(i / 2) * 200 + 14 * Math.sin(t * 5 + i), 74, "₦", i % 2 ? C.amber : C.yellow, C.ink, pop(t, S.t0 + 0.1 + i * 0.1, 0.25));
      if (lk > 0) { licence(785, 560, 420, t, 1, { ghost: 1, ratio: 0.8, who: "still separate" }); if (mk > 0) label("NOT A PERMIT", 785, 668, C.red, mk, 0.05, 80); }
      if (bk > 0) { ctx.save(); ctx.translate(...boil(t, 103, 1.4)); pcard(540, 985, 900, 180, -0.006, C.card, 18, bk); for (let i = 0; i < 2; i++) server(185, 955 + i * 58, 170, t, i, bk, 0); title(pk > 0 ? "₦100M+ A YEAR" : "BIG FOREIGN SITES", 635, 990, 80, C.yellow, "center", bk, 640); txt(pk > 0 ? "from Nigerian users: taxed in Nigeria" : "no office in Nigeria needed", 635, 1045, F.ui(700, 34), C.ink2, "center", bk); ctx.restore(); SRC("Nigeria's Finance Ministry", 540, 1090, bk); }
      else { ctx.save(); ctx.translate(...boil(t, 104, 1.4)); pcard(540, 985, 900, 180, -0.006, C.card, 18, a); [0, 1, 2, 3].forEach((i) => { const h = 30 + i * 28 * inOut(seg(t, S.t0 + 0.3 + i * 0.15, S.t0 + 0.8 + i * 0.15)); rr(130 + i * 46, 1055 - h, 36, h, 5); pfill(C.red, 0.3); }); title("THE TAX SIDE GROWS", 660, 1010, 78, C.yellow, "center", a, 600); ctx.restore(); }
    },
    // 11: verdict — receipt = paid, licence = legal
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), pk = seg(t, Q.paid11 - 0.1, Q.paid11 + 0.15), lk = pop(t, Q.only11 - 0.2, 0.35), gk = seg(t, Q.legal11 - 0.1, Q.legal11 + 0.15);
      receipt(290, 400 + 6 * Math.sin(t * 3), 390, t, a, { rot: -0.02 + 0.01 * Math.sin(t * 2), paid: pk });
      if (lk > 0) { if (gk > 0) [0, 1, 2, 3].forEach((i) => spark([600, 985, 610, 975][i], [430, 440, 880, 870][i], 34, t + i, C.yellow, gk)); licence(790, 650 + 6 * Math.sin(t * 3 + 1), 430, t, lk, { who: "YOUR STATE", ratio: 1.05, rot: 0.02 }); } else licence(790, 650, 430, t, a, { ghost: 1, ratio: 1.05, who: "covers your state?" });
      if (t < Q.paid11 - 0.1) strip("WHICH ONE COUNTS?", 540, 1010, 84, C.ink, C.yellow, -0.012, a, F.title(84));
      strip("SAYS: PAID", 290, 1010, 70, C.ink, C.card, -0.015, pop(t, Q.paid11 + 0.1, 0.3), F.title(70)); if (gk > 0) strip("SAYS: LEGAL", 790, 1010, 80, "#FFFFFF", C.green, 0.015, pop(t, Q.legal11 - 0.05, 0.3), F.title(80));
    },
    // 12: CTA — search the state's register, check the expiry date, send
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4), sk = seg(t, Q.search12, Q.search12 + 1.0), rk = pop(t, Q.reg12 - 0.35, 0.3), ek = pop(t, Q.exp12 - 0.2, 0.3), dk = pop(t, Q.send12 - 0.2, 0.4), q = "my betting site";
      ctx.save(); ctx.translate(...boil(t, 121, 1)); panel(540, 635, 880, 510, "LAGOS: REGISTER OF LICENSED OPERATORS", -0.008, a, C.ink); ctx.restore();
      ctx.save(); ctx.globalAlpha = clamp(a); rr(140, 458, 800, 84, 42); pfill("#FFFFFF", 0.4, 0.05); ctx.lineWidth = 4; ctx.strokeStyle = C.ink3; ctx.stroke(); ctx.restore();
      const s = q.slice(0, Math.floor(sk * q.length)); txt(s || "search a site...", 185, 513, F.ui(700, 38), s ? C.ink : C.ink3, "left", a); if (Math.floor(t * 4) % 2) { ctx.fillStyle = C.ink; ctx.fillRect(190 + (s ? measure(s, F.ui(700, 38)) : 0), 480, 4, 42); } lens(870, 492 + 4 * Math.sin(t * 5), 28, 0.7, a);
      [["COMPANY", "on the list?"], ["LICENCE TYPE", "sports betting, casino..."], ["EXPIRY DATE", "still in the future?"]].forEach(([l, v], i) => { const y = 605 + i * 100, hot = i === 2 && ek > 0; pcard(540, y, 800, 86, 0, hot ? "#FFF7D6" : "#FFFFFF", 12, a, hot ? 1 : 0.4); if (hot) { ctx.lineWidth = 6; ctx.strokeStyle = C.red; rr(140, y - 43, 800, 86, 12); ctx.stroke(); } txt(l, 175, y + 13, F.title(36), C.ink, "left", a); txt(v, 850, y + 12, F.ui(700, 32), hot ? C.red : C.ink2, "right", a); check(900, y, 0.5, C.green, i < 2 ? seg(t, Q.reg12 + i * 0.25, Q.reg12 + 0.25 + i * 0.25) : seg(t, Q.exp12 + 0.35, Q.exp12 + 0.6)); });
      SRC("Lagos State Lotteries and Gaming Authority", 540, 905, a);
      if (dk > 0) { const z = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7); ctx.save(); ctx.globalAlpha = clamp(dk); ctx.translate(540, 995); ctx.rotate(-0.015); ctx.scale(z, z); rr(-320, -52, 640, 104, 52); pfill(C.yellow, 1.2); txt("↗ SEND TO A FRIEND", 0, 16, F.ui(700, 46), C.ink, "center"); ctx.restore(); }
      else { strip("IN ANOTHER STATE? ASK ITS REGULATOR", 540, 995, 44, C.ink, C.card, -0.01, a, F.title(44)); }
      txt("18+ · educational, not gambling advice", 540, 1088, F.ui(600, 26), C.ink2, "center", a);
    },
    // 13: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.4), k = t > Q.not13 - 0.15;
      receipt(195, 430 + 7 * Math.sin(t * 3), 230, t, p, { rot: -0.08, paid: 1 }); licence(880, 560 + 7 * Math.sin(t * 3 + 1.5), 240, t, p, { who: "YOUR STATE", ratio: 1.0, rot: 0.08, ghost: !k });
      seal(540, 720, 205, k ? "NOT A" : "TAX PAID", k ? "LICENCE" : "SO IT'S LEGAL?", t, p, 84); spark(250, 900, 40, t, C.yellow, p); spark(840, 870, 34, t, C.yellow, p);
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
