// Claymation explainer (vertical 1080x1920). Pure Canvas 2D, drawn with film/clay.js (no images, no 3D library).
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: clay badge + kicker (y 40-110) · two-line Titan One headline (y 150-340) · full-frame clay set
// (wall above the horizon at y 1130, tabletop floor below; figures stand at y ~1340) · two-word clay captions (y ~1500).
// Stop-motion: the scene clock snaps to 12 fps ("on twos") and shapes boil slightly, like hand-moved plasticine.
// This reel: the 2014 slot-machine PRNG cheat, told in second person (creator request, 2026-12-15). Figures are generic clay characters, not real people.
(function () {
  const W = 1080, H = 1920, HY = 1130, FY = 1340;
  const cv = document.getElementById("c");
  const ctx = cv.getContext("2d");
  const K = ClayKit(ctx);
  const { ball, slab, tube, shape, text, plain, sign, measure, backdrop, floorShadow, phone, coin, symbol, slot, figure, lite, dark, FT, FU } = K;
  const C = {
    cream: "#FFF3D6", yellow: "#F2B92E", red: "#E2452F", green: "#3E9B6A", lime: "#3BD67A", blue: "#2E6FD8", ink: "#1B1226", ink2: "#2A1B33",
    purple: "#5B2E9E", purpleFloor: "#3A2A6B", teal: "#1F7C82", tealFloor: "#7A4A2B", night: "#22356E", snow: "#C9D6EE",
    maroon: "#8A2438", carpet: "#B8323F", rose: "#B5606A", roseFloor: "#6E3A52", navy: "#182448", navyFloor: "#2B2440", terra: "#C8623C", terraFloor: "#6B2E1E",
    skin: "#F0C39A", skin2: "#C98C5E", skin3: "#E8B48A"
  };
  // ---------- per-reel framing content ----------
  const BRAND = "Inside iGaming Tech";
  const KICKER = "SLOT HACK";
  const HEAD = [
    ["You're the hacker.", "0.25 s to beat this slot."], ["Read its mind. Get caught.", "Still can't be patched."], ["2009: Russia bans", "almost all gambling."],
    ["A workshop in", "St. Petersburg."], ["Open the back panel.", "Find the flaw."], ["Step 1:", "It runs a formula."], ["Step 2:", "Numbers follow a pattern."],
    ["Step 3:", "Film the spins."], ["Step 4:", "Find its place."], ["The buzz comes", "a quarter second early."], ["Press.", "Payout."],
    ["June 2014, St. Louis:", "Paying out too much."], ["Security pulls", "the footage."], ["Arrested in Missouri.", "Then Singapore."],
    ["The trick lives", "inside the machines."], ["You never beat luck.", "You beat math."], ["Thinks slots are luck?", "Send this."], ["All you needed:", "a quarter second."]
  ];
  const SETS = [
    [C.purple, C.purpleFloor], [C.teal, C.tealFloor], [C.night, C.snow], [C.teal, C.tealFloor], [C.teal, C.tealFloor], [C.purple, C.purpleFloor], [C.purple, C.purpleFloor],
    [C.maroon, C.carpet], [C.teal, C.tealFloor], [C.navy, C.navyFloor], [C.maroon, C.carpet], [C.rose, C.roseFloor], [C.navy, C.navyFloor], [C.rose, C.roseFloor],
    [C.purple, C.purpleFloor], [C.rose, C.roseFloor], [C.teal, C.tealFloor], [C.terra, C.terraFloor]
  ];
  const SRC_TXT = "Source: WIRED (2017), as reported by iTechPost and LCB";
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
  const SCN = lines.map((_, i) => i);
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => (k < SCN.length - 1 ? sceneStart(k + 1) : DUR);
  const wn = (i, word, nth = 0) => { const ws = lines[i].words.filter((x) => x.w.toLowerCase().startsWith(word.toLowerCase())); return ws[nth] ? ws[nth].t0 : lines[i].t0 + lines[i].d * 0.5; };

  // ---------- cue times (shared by picture and sound) ----------
  const Q = {};
  Q.quarter0 = wt(0, "quarter"); Q.slot0 = wt(0, "slot");
  Q.mind = wt(1, "mind"); Q.caught = wt(1, "caught"); Q.patch = wt(1, "patch");
  Q.bans = wt(2, "bans"); Q.dumped = wt(2, "dumped"); Q.bargain = wt(2, "bargain");
  Q.few = wt(3, "few"); Q.peters = wt(3, "Petersburg");
  Q.unscrew = wt(4, "unscrew"); Q.panel = wt(4, "panel"); Q.flaw = wt(4, "flaw");
  Q.random = wt(5, "random"); Q.formula = wt(5, "formula"); Q.churn = wt(5, "churning");
  Q.pattern6 = wt(6, "pattern"); Q.place = wt(6, "place"); Q.next = wt(6, "next");
  Q.players = wt(7, "players"); Q.older = wt(7, "older"); Q.phones = wt(7, "phones"); Q.filming = wt(7, "filming");
  Q.footage = wt(8, "footage"); Q.work = wt(8, "work"); Q.pattern8 = wt(8, "pattern");
  Q.signal = wt(9, "signal"); Q.buzzes = wt(9, "buzzes"); Q.early = wt(9, "early"); Q.thumb = wt(9, "thumb");
  Q.p1 = wn(10, "Press", 0); Q.pay1 = wn(10, "Payout", 0); Q.p2 = wn(10, "Press", 1); Q.pay2 = wn(10, "Payout", 1);
  Q.june = lines[11].t0; Q.notices = wt(11, "notices"); Q.paying = wt(11, "paying"); Q.more = wt(11, "more");
  Q.pulls = wt(12, "pulls"); Q.player12 = wt(12, "player"); Q.close = wt(12, "close"); Q.screen = wt(12, "screen");
  Q.arrested = wt(13, "arrested"); Q.two = wt(13, "Two"); Q.singapore = wt(13, "Singapore");
  Q.lives = wt(14, "lives"); Q.reports = wt(14, "Reports"); Q.fix = wt(14, "fix");
  Q.luck = wt(15, "luck"); Q.math = wt(15, "math"); Q.quarter15 = wt(15, "quarter");
  Q.send = lines[16].t0; Q.would = wt(16, "Would"); Q.below = wt(16, "below");
  Q.last = lines[17].t0; Q.second = wt(17, "second");

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 11 && k !== 15 && k !== 17) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 1.0 }); ev(0.3, "pop"); ev(Q.quarter0, "tick"); ev(Q.quarter0 + 0.25, "tick"); ev(Q.slot0, "stamp"); ev(Q.slot0 + 0.15, "grains", { dur: 0.8 });
  ev(Q.mind, "pop"); ev(Q.caught, "alert"); ev(Q.patch, "snap");
  ev(Q.bans, "stamp"); ev(Q.dumped, "drawer"); ev(Q.bargain, "tick");
  ev(Q.few, "pop"); ev(Q.peters, "lock");
  ev(Q.unscrew, "grains", { dur: 0.6 }); ev(Q.panel, "drawer"); ev(Q.flaw, "hit");
  ev(Q.random, "tick"); ev(Q.formula, "pop"); ev(Q.churn, "grains", { dur: 1.0 });
  ev(Q.pattern6, "pop"); ev(Q.place, "lock"); ev(Q.next, "chime");
  ev(Q.players, "pop"); ev(Q.older, "tick"); ev(Q.phones, "snap"); ev(Q.filming, "tick");
  ev(Q.footage, "rise", { dur: 0.9 }); ev(Q.work, "tick"); ev(Q.pattern8, "chime");
  ev(Q.signal, "pop"); ev(Q.buzzes, "alarm", { dur: 0.35 }); ev(Q.early, "tick"); ev(Q.thumb, "snap");
  ev(Q.p1, "snap"); ev(Q.pay1, "chime"); ev(Q.pay1 + 0.05, "grains", { dur: 0.6 }); ev(Q.p2, "snap"); ev(Q.pay2, "chime"); ev(Q.pay2 + 0.05, "grains", { dur: 0.8 });
  ev(lines[11].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.june, "hit"); ev(Q.notices, "alert"); ev(Q.more, "rise", { dur: 0.7 });
  ev(sceneStart(12), "whoosh"); ev(Q.pulls, "drawer"); ev(Q.close, "tick"); ev(Q.screen, "alert");
  ev(Q.arrested, "stamp"); ev(Q.arrested + 0.2, "lock"); ev(Q.singapore, "hit");
  ev(Q.lives, "pop"); ev(Q.fix, "snap");
  ev(lines[15].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[15].t0, "hit"); ev(Q.math, "chime"); ev(Q.quarter15, "tick"); ev(Q.quarter15 + 0.25, "tick");
  ev(Q.send + 0.2, "snap"); ev(Q.would, "pop");
  ev(Q.last, "whoosh"); ev(Q.second, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  // ---------- helpers ----------
  const pop = (t, at, dur = 0.3) => backOut(seg(t, at, at + dur));
  const boil = (t, seed, amp = 1.5) => { const f = Math.floor(t * 12); return [(rnd(f * 3.1 + seed) - 0.5) * amp, (rnd(f * 7.7 + seed) - 0.5) * amp]; };
  // draw fn scaled by k around (cx, cy), fading in: a lump of clay pressed onto the set
  function G(k, cx, cy, fn) { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(k * 2.5); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy); fn(); ctx.restore(); }
  function badge(n, x, y, k = 1) { G(k, x, y, () => { ball(x, y, 44, C.red, { sh: 0.8 }); text(String(n), x, y + 19, 52, C.cream, "center", 1, 0, "#5A1410"); }); }
  const src = (a = 1, y = 1408) => sign(SRC_TXT, 540, y, 24, "#E9DDC4", C.ink2, -0.005, a, FU(600, 24));
  const example = (x, y, a = 1) => sign("example", x, y, 22, "#FFE9A8", C.ink2, 0.04, a, FU(600, 22));
  // a timer dial: frac of the face filled red, hand at frac
  function dial(cx, cy, r, frac, label = "0.25 s") {
    ball(cx, cy, r * 1.12, C.ink2); ball(cx, cy, r, C.cream, { sh: 0 });
    ctx.save(); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r * 0.9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(frac)); ctx.closePath(); ctx.fillStyle = "rgba(226,69,47,0.85)"; ctx.fill(); ctx.restore();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; ball(cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82, r * 0.045, C.ink2, { sh: 0 }); }
    const a = -Math.PI / 2 + Math.PI * 2 * clamp(frac); tube(cx, cy, cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72, r * 0.1, C.ink2, 0.3); ball(cx, cy, r * 0.12, C.red, { sh: 0.3 });
    ball(cx, cy - r * 1.2, r * 0.16, C.ink2, { sh: 0.3 });
    if (label) sign(label, cx, cy + r * 1.42, r * 0.42, C.yellow, C.ink2, -0.03, 1, FT(r * 0.42));
  }
  // buzz rings around a point
  function rings(cx, cy, r, t, a = 1, col = "#3BD67A") { if (a <= 0) return; ctx.save(); ctx.lineCap = "round"; for (let i = 0; i < 3; i++) { const ph = (Math.floor(t * 12) / 12 * 2.2 + i / 3) % 1; ctx.globalAlpha = a * (1 - ph) * 0.9; ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(cx, cy, r * (0.6 + ph), -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, r * (0.6 + ph), Math.PI - 0.9, Math.PI + 0.9); ctx.stroke(); } ctx.restore(); }
  function coinBurst(cx, cy, t, t0, n = 14, seed = 0) { const u = t - t0; if (u < 0 || u > 1.6) return; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (rnd(i * 3.3 + seed) - 0.5) * 2.2, v = 520 + rnd(i * 7.1 + seed) * 420, x = cx + Math.cos(a) * v * u, y = cy + Math.sin(a) * v * u + 900 * u * u; if (y < FY + 40) coin(x, y, 22 + rnd(i) * 10, u * 6 + i); } }
  function cross(cx, cy, s, k) { if (k <= 0) return; G(lerp(1.6, 1, clamp(k)), cx, cy, () => { tube(cx - s, cy - s, cx + s, cy + s, s * 0.36, C.red, 0.6); tube(cx + s, cy - s, cx - s, cy + s, s * 0.36, C.red, 0.6); }); }
  function tick(cx, cy, s, k, col = C.lime) { if (k <= 0) return; G(lerp(1.6, 1, clamp(k)), cx, cy, () => { tube(cx - s, cy, cx - s * 0.3, cy + s * 0.7, s * 0.36, col, 0.6); tube(cx - s * 0.3, cy + s * 0.7, cx + s, cy - s * 0.7, s * 0.36, col, 0.6); }); }
  function pin(x, y, col = C.red) { tube(x, y, x, y + 46, 10, "#B8B4C4", 0.3); ball(x, y, 22, col, { sh: 0.6 }); }
  const HACKER = { body: "#3E9B6A", pants: "#39456E", hat: "hood", glasses: true, skin: C.skin };
  const PLAYER = { body: "#E08A2E", pants: "#4A3A66", hat: "beanie", hatCol: "#2E6FD8", skin: C.skin2 };
  const PLAYER2 = { body: "#2E8FB8", pants: "#3A2A22", hat: "hair", hatCol: "#5A3A22", skin: C.skin3 };
  const LCG = [7, 2, 9, 4, 1, 8, 3, 6, 5, 0, 7, 2];
  function wheel(cx, cy, R, cur, t, showNext = 0, here = 0) {
    ctx.save(); ctx.lineWidth = 30; ctx.strokeStyle = "rgba(27,18,38,0.55)"; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.restore();
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + (i / 12) * Math.PI * 2, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, isCur = i === cur, isNext = i === (cur + 1) % 12 && showNext > 0;
      const r = R * 0.175 * (isCur ? 1.15 : 1);
      if (isNext) { ctx.save(); ctx.globalAlpha = 0.5 * showNext; ctx.fillStyle = "#FFE27A"; ctx.beginPath(); ctx.arc(x, y, r * 1.7, 0, 7); ctx.fill(); ctx.restore(); }
      ball(x, y, r, isNext ? C.yellow : isCur && here > 0 ? C.red : ["#8E7BB5", "#6FA8DC", "#7BC47F", "#E9A0B0"][i % 4], { sh: 0.6 });
      text(String(LCG[i]), x, y + r * 0.38, r * 1.05, C.cream, "center", 1, 0, C.ink);
    }
  }

  // ---------- scenes (one per voice line). t = stop-motion clock (12 fps), rt = real clock ----------
  const scenes = [
    // 0: hook — you, a phone, a spinning slot and a quarter-second dial
    (t, S) => {
      const won = t >= Q.slot0;
      slot(330, FY, 1.22, { spin: !won, glow: won ? 1 : 0, press: seg(t, Q.slot0 - 0.15, Q.slot0) * (1 - seg(t, Q.slot0 + 0.2, Q.slot0 + 0.4)) }, t);
      coinBurst(330, 1130, t, Q.slot0 + 0.1, 16, 1);
      const fr = t < Q.quarter0 ? (t * 0.9) % 1 : 0.25 * seg(t, Q.quarter0, Q.quarter0 + 0.3);
      ctx.save(); ctx.translate(...boil(t, 5, 3)); dial(800, 560, 118, t < Q.quarter0 ? fr : Math.max(fr, 0.02)); ctx.restore();
      const buzz = seg(t, Q.quarter0, Q.quarter0 + 0.1) * (1 - seg(t, Q.slot0 + 0.6, Q.slot0 + 0.9));
      const [bx, by] = boil(t, 9, buzz ? 7 : 2);
      const f = figure(800 + bx, FY + 20 + by, 1.02, { ...HACKER, armR: 118, armL: 20, look: [-0.9, -0.2], mouth: won ? "smile" : "flat", hold: "phone", flip: true }, t);
      rings(f.handR[0] - 6, f.handR[1] - 26, 90, t, buzz);
    },
    // 1: promise — three clay cards: read its mind, get caught, can't patch
    (t, S) => {
      const rows = [["READ ITS MIND", Q.mind, C.yellow], ["GET CAUGHT", Q.caught, C.red], ["CAN'T BE PATCHED", Q.patch, "#8E7BB5"]];
      rows.forEach(([s, q, col], i) => {
        const k = pop(t, q - 0.25, 0.35), y = 420 + i * 215, [bx, by] = boil(t, 20 + i, 2);
        if (k <= 0) { ctx.save(); ctx.globalAlpha = 0.35; slab(150, y, 780, 180, 50, "#17585C", { sh: 0.2 }); text("?", 540, y + 125, 110, "#2B8C92", "center", 1, 0, null); ctx.restore(); return; }
        G(k, 540, y + 90, () => {
          slab(150 + bx, y + by, 780, 180, 50, C.cream);
          ball(250 + bx, y + 90 + by, 62, col, { sh: 0.6 }); text(String(i + 1), 250 + bx, y + 115 + by, 72, C.cream, "center", 1, 0, C.ink);
          text(s, 345 + bx, y + 118 + by, 62, C.ink2, "left", 1, 550, null);
        });
      });
      figure(200, FY + 30, 0.62, { ...HACKER, look: [0.6, -0.8], armR: 150, mouth: "smile" }, t);
      slot(880, FY + 20, 0.46, { spin: true }, t);
    },
    // 2: 2009 — the ban; machines dumped at bargain prices
    (t, S) => {
      for (let i = 0; i < 26; i++) { const x = rnd(i * 3.7) * W, y = ((rnd(i * 9.1) * 1100 + t * (60 + rnd(i) * 60)) % 760) + 370; ball(x, y, 6 + rnd(i * 2) * 7, "#FFFFFF", { sh: 0 }); }
      slab(90, 560, 520, 580, 30, "#8A2438"); slab(60, 520, 580, 90, 30, "#5E1626");
      slab(150, 470, 400, 110, 40, C.yellow); text("CASINO", 350, 552, 76, C.red, "center", 1, 360, "#5A1410");
      slab(270, 840, 160, 300, 20, "#2A1420", { sh: 0.3 }); ball(400, 1000, 12, C.yellow, { sh: 0 });
      [150, 470].forEach((x) => slab(x, 660, 90, 130, 16, t < Q.bans ? "#FFE27A" : "#2A1420", { sh: 0.2 }));
      const b = seg(t, Q.bans - 0.12, Q.bans + 0.12);
      if (b > 0) G(lerp(2.2, 1, backOut(b)), 350, 800, () => { slab(40, 730, 620, 140, 30, C.red, { rot: -0.14 }); ctx.save(); ctx.translate(350, 800); ctx.rotate(-0.14); text("BANNED", 0, 38, 104, C.cream, "center", 1, 560, "#5A1410"); ctx.restore(); });
      G(pop(t, S.t0 + 0.15, 0.35), 840, 520, () => text("2009", 840, 560, 130, C.yellow, "center", 1, 0, C.ink));
      [730, 880, 1010].forEach((x, i) => { const k = pop(t, Q.dumped - 0.2 + i * 0.15, 0.3); G(k, x, FY, () => slot(x, FY + 30 + i * 14, 0.4, { reels: ["?", "?", "?"], col: ["#7B3FC4", "#2E8FB8", "#C8623C"][i] }, 0)); });
      const pk = pop(t, Q.bargain - 0.15, 0.3);
      G(pk, 870, 930, () => { tube(870, 890, 870, 950, 6, C.cream, 0); sign("CHEAP", 870, 930 + 40, 44, C.yellow, C.ink2, 0.08 * Math.sin(Math.floor(t * 12) * 0.5), 1, FT(44)); });
      src(pop(t, Q.bans, 0.3));
    },
    // 3: a workshop in St. Petersburg
    (t, S) => {
      slab(90, 430, 480, 300, 20, "#17585C", { sh: 0.4 });
      [[160, 470, 160, 640, "#B8B4C4"], [240, 470, 240, 600, C.red], [330, 480, 400, 620, C.yellow], [470, 470, 470, 660, "#B8B4C4"]].forEach(([a, b, c, d, col]) => tube(a, b, c, d, 18, col, 0.5));
      tube(820, 360, 820, 470, 10, C.ink2, 0); shape(() => { ctx.moveTo(740, 560); ctx.lineTo(900, 560); ctx.lineTo(860, 460); ctx.lineTo(780, 460); ctx.closePath(); }, [740, 460, 160, 100], C.yellow, 0.6);
      const k1 = pop(t, S.t0 + 0.15, 0.35), k2 = pop(t, Q.few - 0.3, 0.35);
      G(k1, 250, FY, () => slot(250, FY, 0.86, { reels: ["7", "ch", "bar"], col: "#7B3FC4" }, 0));
      G(k2, 520, FY, () => slot(520, FY + 24, 0.86, { reels: ["bell", "7", "ch"], col: "#C8623C" }, 0));
      const hx = lerp(1250, 850, expOut(seg(t, S.t0 + 0.2, S.t0 + 1.1))), step = Math.sin(Math.floor(t * 12) * 1.3) * 5 * (1 - seg(t, S.t0 + 1.0, S.t0 + 1.2));
      figure(hx, FY + 30 + step, 1.0, { ...HACKER, look: [-0.9, 0], mouth: "smile", armR: t > Q.few ? 100 : 20, flip: true }, t);
      G(pop(t, Q.peters - 0.2, 0.35), 760, 720, () => { sign("ST. PETERSBURG", 760, 740, 40, C.cream, C.ink2, -0.04, 1, FT(40)); pin(590, 690); });
    },
    // 4: unscrew the back panel, find the flaw
    (t, S) => {
      slot(470, FY + 20, 1.4, { back: true, col: "#7B3FC4" }, t);
      const X0 = 470 - 165, Y0 = FY + 20 - 616, PW = 330, PH = 420, open = inOut(seg(t, Q.panel - 0.1, Q.panel + 0.5));
      // circuit board behind the panel
      slab(X0, Y0, PW, PH, 20, "#1F6B45", { sh: 0.2 });
      [[40, 60, 110, 80], [190, 50, 100, 130], [50, 200, 90, 90], [60, 330, 220, 50]].forEach(([x, y, w, h]) => slab(X0 + x, Y0 + y, w, h, 10, "#1B1530", { sh: 0.3 }));
      [[150, 100, 190, 100], [95, 140, 95, 200], [140, 245, 230, 245], [240, 180, 240, 245], [170, 300, 170, 330]].forEach(([a, b, c, d]) => tube(X0 + a, Y0 + b, X0 + c, Y0 + d, 9, C.yellow, 0));
      const fk = seg(t, Q.flaw - 0.1, Q.flaw + 0.15), pulse = 0.5 + 0.5 * Math.sin(Math.floor(t * 12) * 1.1);
      const fx = X0 + 240, fy = Y0 + 245;
      if (fk > 0) { ctx.save(); ctx.globalAlpha = 0.45 * fk * (0.6 + 0.4 * pulse); ctx.fillStyle = "#FF6A4A"; ctx.beginPath(); ctx.arc(fx, fy, 90, 0, 7); ctx.fill(); ctx.restore(); }
      slab(fx - 42, fy - 42, 84, 84, 12, fk > 0 ? C.red : "#1B1530", { sh: 0.4 });
      // the panel swings open on its left hinge
      if (open < 0.98) { ctx.save(); ctx.translate(X0, 0); ctx.scale(lerp(1, 0.12, open), 1); ctx.translate(-X0, 0); slab(X0, Y0, PW, PH, 20, "#4E2A8A", { sh: 0.5 });
        [[26, 26], [PW - 26, 26], [26, PH - 26], [PW - 26, PH - 26]].forEach(([x, y], i) => { if (t < Q.unscrew + 0.15 + i * 0.12) ball(X0 + x, Y0 + y, 12, "#B8B4C4", { sh: 0.3 }); }); ctx.restore(); }
      else slab(X0 - 26, Y0, 30, PH, 12, "#4E2A8A", { sh: 0.5 });
      const sd = seg(t, Q.unscrew - 0.2, Q.unscrew) * (1 - seg(t, Q.panel - 0.1, Q.panel + 0.1));
      if (sd > 0) { const a = Math.floor(t * 12) * 0.8; ctx.save(); ctx.globalAlpha = sd; ctx.translate(X0 + PW - 26, Y0 + 26); ctx.rotate(0.6 + Math.sin(a) * 0.25); tube(0, 0, 150, 0, 14, "#B8B4C4", 0.5); tube(150, 0, 260, 0, 40, C.red, 0.6); ctx.restore(); }
      G(pop(t, Q.flaw - 0.05, 0.3), fx, fy - 110, () => sign("THE FLAW", fx - 20, fy - 110, 46, C.yellow, C.ink2, -0.06, 1, FT(46)));
      figure(900, FY + 40, 0.92, { ...HACKER, look: [-0.9, -0.5], mouth: t > Q.flaw ? "o" : "flat", armR: t > Q.flaw ? 150 : 30, flip: true }, t);
    },
    // 5: step 1 — it runs a formula, churning out numbers
    (t, S) => {
      slab(120, 420, 840, 300, 26, "#7A4A2B"); slab(145, 445, 790, 250, 14, "#1F4F3A", { sh: 0 });
      const fk = seg(t, Q.formula - 0.3, Q.formula + 0.2);
      plain("looks random…", 540, 560, FU(600, 58), "rgba(255,243,214,0.9)", "center", (1 - fk) * seg(t, S.t0 + 0.2, S.t0 + 0.5));
      plain("next = (a × last + c) mod m", 540, 560, FU(700, 54), C.cream, "center", fk);
      plain("the same recipe, every time", 540, 640, FU(500, 34), "rgba(255,243,214,0.75)", "center", fk);
      example(880, 700, fk);
      badge(1, 130, 430, pop(t, S.t0 + 0.1, 0.3));
      // the formula box and its conveyor of numbers
      tube(330, 1010, 1010, 1010, 40, C.ink2, 0.6);
      for (let i = 0; i < 6; i++) { const u = (t * 0.33 + i / 6) % 1, x = 330 + u * 700, a = clamp(Math.sin(u * Math.PI) * 5); if (t > Q.random - 0.6) { ctx.save(); ctx.globalAlpha = a; ball(x, 940, 46, ["#8E7BB5", "#6FA8DC", "#7BC47F", "#E9A0B0"][i % 4], { rot: u * 9 }); text(String(LCG[(i + Math.floor(t * 0.33)) % 12]), x, 958, 48, C.cream, "center", 1, 0, C.ink); ctx.restore(); } }
      const [bx, by] = boil(t, 50, 3);
      slab(100 + bx, 820 + by, 270, 250, 40, C.red); text("FORMULA", 235 + bx, 965 + by, 44, C.cream, "center", 1, 240, "#5A1410");
      ball(235 + bx, 800 + by, 30, C.yellow, { sh: 0.5 }); tube(235 + bx, 800 + by, 235 + bx + Math.cos(t * 5) * 40, 800 + by + Math.sin(t * 5) * 40, 12, C.yellow, 0.3);
      figure(880, FY + 40, 0.72, { ...HACKER, look: [-0.8, -0.6], armL: 20, armR: 140, mouth: "smile", flip: true }, t);
    },
    // 6: step 2 — the numbers follow a pattern; find your place, know the next spin
    (t, S) => {
      const here = seg(t, Q.place - 0.1, Q.place + 0.1), cur = here > 0 ? 3 + Math.floor(Math.max(0, t - Q.place) * 1.1) % 9 : Math.floor(t * 4) % 12;
      const nx = seg(t, Q.next - 0.1, Q.next + 0.1);
      ctx.save(); ctx.translate(...boil(t, 60, 2)); wheel(540, 790, 280, cur % 12, t, nx, here); ctx.restore();
      G(pop(t, Q.pattern6 - 0.2, 0.35), 540, 790, () => { text("THE", 540, 770, 54, C.cream, "center", 1, 0, C.ink); text("PATTERN", 540, 840, 64, C.yellow, "center", 1, 0, C.ink); });
      const a = -Math.PI / 2 + ((cur % 12) / 12) * Math.PI * 2, px = 540 + Math.cos(a) * 395, py = 790 + Math.sin(a) * 395;
      G(pop(t, Q.place - 0.1, 0.3), px, py, () => sign("YOU ARE HERE", clamp(px, 230, 850), py, 30, C.red, C.cream, 0, 1, FU(700, 30)));
      const a2 = -Math.PI / 2 + (((cur + 1) % 12) / 12) * Math.PI * 2;
      G(pop(t, Q.next - 0.1, 0.3), 540 + Math.cos(a2) * 180, 790 + Math.sin(a2) * 180, () => sign("NEXT", 540 + Math.cos(a2) * 170, 790 + Math.sin(a2) * 170, 30, C.yellow, C.ink2, 0, 1, FU(700, 30)));
      badge(2, 130, 430, pop(t, S.t0 + 0.1, 0.3));
      example(930, 1110, 1);
      figure(170, FY + 50, 0.6, { ...HACKER, look: [0.7, -0.8], armR: 150, mouth: "smile" }, t);
    },
    // 7: step 3 — players sit at older machines, phones held close, filming
    (t, S) => {
      slot(260, FY, 1.12, { spin: true, col: "#2E8FB8" }, t);
      slot(900, FY - 20, 0.8, { spin: true, col: "#C8623C" }, t);
      const pk = pop(t, Q.players - 0.3, 0.35), ph = seg(t, Q.phones - 0.2, Q.phones + 0.1);
      let f = null;
      G(pk, 590, FY, () => { f = figure(590, FY + 40, 1.0, { ...PLAYER, look: [-0.9, -0.1], armR: lerp(30, 112, ph), hold: "phone", phoneCol: "#22303A", flip: true, mouth: "flat" }, t); });
      if (f && ph > 0.5) { const rec = Math.floor(t * 3) % 2; ball(f.handR[0] - 6, f.handR[1] - 40, 9, rec ? C.red : "#7A1B12", { sh: 0 }); }
      G(pop(t, Q.filming - 0.1, 0.3), 650, 660, () => { sign("REC", 680, 660, 40, C.ink2, C.cream, 0.03, 1, FU(700, 40)); ball(610, 660, 16, Math.floor(t * 3) % 2 ? C.red : "#7A1B12", { sh: 0 }); });
      G(pop(t, Q.older - 0.15, 0.3), 260, 470, () => sign("OLDER MACHINE", 280, 440, 34, C.cream, C.ink2, -0.04, 1, FU(700, 34)));
      badge(3, 130, 560, pop(t, S.t0 + 0.1, 0.3));
      src(pop(t, Q.phones, 0.3));
    },
    // 8: step 4 — the footage reaches you; find the machine's place in its pattern
    (t, S) => {
      badge(4, 130, 430, pop(t, S.t0 + 0.1, 0.3));
      const [bx, by] = boil(t, 80, 2);
      phone(210 + bx, 700 + by, 190, 340, -0.08, (w, h) => { ctx.fillStyle = "#3A1420"; ctx.fillRect(-w / 2, -h / 2, w, h); for (let i = 0; i < 3; i++) { ctx.fillStyle = C.cream; ctx.fillRect(-62 + i * 44, -60, 38, 90); symbol(["7", "ch", "bar", "bell"][(Math.floor(t * 12) + i) % 4], -43 + i * 44, -15, 40); } ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(-50, -110, 9, 0, 7); ctx.fill(); plain("REC", -10, -102, FU(700, 22), "#FFFFFF"); });
      sign("CASINO", 210, 920, 30, C.cream, C.ink2, -0.03, 1, FU(700, 30));
      const fl = seg(t, Q.footage - 0.2, Q.footage + 0.2);
      for (let i = 0; i < 5; i++) { const u = (t * 0.6 + i / 5) % 1, x = lerp(300, 700, u), y = 600 - Math.sin(u * Math.PI) * 170; ctx.save(); ctx.globalAlpha = fl * clamp(Math.sin(u * Math.PI) * 4); slab(x - 34, y - 24, 68, 48, 10, C.yellow, { sh: 0.5, rot: (u - 0.5) * 0.8 }); ctx.fillStyle = C.ink2; ctx.beginPath(); ctx.moveTo(x - 8, y - 11); ctx.lineTo(x + 12, y); ctx.lineTo(x - 8, y + 11); ctx.fill(); ctx.restore(); }
      slab(600, 520, 400, 320, 24, C.ink2); slab(622, 542, 356, 276, 12, "#0F2A30", { sh: 0 });
      const found = seg(t, Q.pattern8 - 0.15, Q.pattern8 + 0.1), cur = found > 0 ? 4 : Math.floor(t * 6) % 12;
      wheel(800, 670, 96, cur, t, found, found);
      G(pop(t, Q.pattern8 - 0.1, 0.3), 800, 880, () => sign("POSITION FOUND", 800, 884, 32, C.lime, C.ink2, -0.02, 1, FU(700, 32)));
      tick(960, 540, 30, seg(t, Q.pattern8, Q.pattern8 + 0.25));
      G(pop(t, Q.work - 0.3, 0.3), 800, 470, () => sign("ST. PETERSBURG", 800, 470, 28, C.cream, C.ink2, 0.02, 1, FU(700, 28)));
      figure(820, FY + 40, 0.86, { ...HACKER, look: [0, -0.9], armL: found ? 160 : 60, armR: found ? 160 : 60, mouth: found ? "smile" : "flat" }, t);
    },
    // 9: the buzz comes a quarter second early: buzz -> 0.25 s -> thumb on SPIN
    (t, S) => {
      const live = t > Q.buzzes - 0.1, u = live ? ((t - Q.buzzes + 0.1) * 0.55) % 1 : 0, XB = 330, XP = 770, px = lerp(140, 940, u);
      tube(140, 520, 940, 520, 26, C.ink2, 0.6);
      tube(XB, 520, XP, 520, 26, C.yellow, 0);
      ball(XB, 520, 34, C.lime, { sh: 0.6 }); ball(XP, 520, 34, C.red, { sh: 0.6 });
      sign("BUZZ", XB, 440, 32, C.lime, C.ink2, -0.03, pop(t, Q.buzzes - 0.2, 0.3), FU(700, 32)); sign("PRESS", XP, 440, 32, C.red, C.cream, 0.03, pop(t, Q.thumb - 0.9, 0.3), FU(700, 32));
      G(pop(t, Q.early - 0.5, 0.35), 550, 610, () => text("0.25 s", 550, 640, 84, C.yellow, "center", 1, 0, C.ink));
      if (live) ball(px, 520, 20, C.cream, { sh: 0.5 });
      const buzzing = live && px > XB - 10 && px < XB + 150, pressing = live && px > XP - 10 && px < XP + 130;
      const [bx, by] = boil(t, 90, buzzing ? 14 : 2);
      phone(300 + bx, 960 + by, 250, 450, -0.06 + (buzzing ? Math.sin(t * 60) * 0.03 : 0), (w, h) => { ctx.fillStyle = buzzing ? "#3BD67A" : "#17323A"; ctx.fillRect(-w / 2, -h / 2, w, h); text(buzzing ? "NOW" : "…", 0, 24, 66, C.cream, "center", 1, 0, C.ink); });
      rings(300, 960, 210, t, buzzing ? 1 : 0);
      // the SPIN button and the thumb
      slab(600, 1010, 380, 190, 50, "#4E2A8A"); const d = pressing ? 16 : 0;
      ball(790, 1010 + d, 130, C.red, { sy: 0.5 - d * 0.004 }); text("SPIN", 790, 1024 + d, 56, C.cream, "center", 1, 0, "#5A1410");
      const hy = pressing ? 930 : 760 - (live ? 0 : 40);
      tube(900, hy - 220, 820, hy - 60, 110, C.skin, 0.7); ball(800, hy - 30, 62, C.skin, { sx: 0.9, sy: 1.15, rot: 0.3 });
      G(pop(t, Q.thumb - 0.1, 0.3), 820, 1260, () => sign("time for a thumb to move", 790, 1262, 30, C.cream, C.ink2, -0.02, 1, FU(700, 30)));
      src(pop(t, Q.early, 0.3));
    },
    // 10: press, payout, press, payout
    (t, S) => {
      const spin = (t >= Q.p1 && t < Q.pay1) || (t >= Q.p2 && t < Q.pay2), win = (t >= Q.pay1 && t < Q.p2) || t >= Q.pay2, press = Math.max(1 - seg(t, Q.p1, Q.p1 + 0.25), 0) * (t >= Q.p1 ? 1 : 0) || (t >= Q.p2 ? 1 - seg(t, Q.p2, Q.p2 + 0.25) : 0);
      slot(430, FY + 30, 1.42, { spin: spin || t < Q.p1, glow: win ? 1 : 0, press }, t);
      coinBurst(430, 1160, t, Q.pay1, 14, 2); coinBurst(430, 1160, t, Q.pay2, 22, 5);
      const [bx, by] = boil(t, 100, win ? 5 : 2);
      figure(890 + bx, FY + 50 + by - (win ? 14 : 0), 0.92, { ...PLAYER, look: [-0.9, -0.2], armL: win ? 165 : 20, armR: win ? 165 : press ? 95 : 40, mouth: win ? "smile" : "flat", flip: true }, t);
      G(pop(t, Q.pay1, 0.25) * (t < Q.p2 ? 1 : 0), 860, 620, () => text("PAYOUT!", 860, 640, 76, C.yellow, "center", 1, 0, C.ink));
      G(pop(t, Q.pay2, 0.25), 860, 620, () => text("PAYOUT!", 860, 640, 86, C.yellow, "center", 1, 0, C.ink));
    },
    // 11: the turn — June 2014, St. Louis: machines pay out more than they take in
    (t, S) => {
      slab(90, 440, 560, 600, 30, C.cream); plain("SLOT FLOOR", 370, 505, FU(700, 34), C.ink2);
      const g = expOut(seg(t, Q.paying - 0.2, Q.more + 0.5));
      slab(170, 980 - 230, 150, 230, 18, C.blue, { sh: 0.5 }); slab(410, 980 - lerp(60, 400, g), 150, lerp(60, 400, g), 18, C.red, { sh: 0.5 });
      plain("MONEY IN", 245, 1022, FU(700, 28), C.ink2); plain("PAID OUT", 485, 1022, FU(700, 28), C.red);
      example(580, 470, 1);
      G(pop(t, S.t0 + 0.1, 0.35), 800, 470, () => sign("JUNE 2014", 840, 450, 40, C.yellow, C.ink2, 0.04, 1, FT(40)));
      G(pop(t, S.t0 + 0.4, 0.35), 800, 540, () => sign("ST. LOUIS", 840, 536, 36, C.cream, C.ink2, -0.03, 1, FT(36)));
      const nk = seg(t, Q.notices - 0.1, Q.notices + 0.1);
      const f = figure(850, FY + 40, 1.0, { body: "#6B7280", pants: "#2A2F3A", hat: "hair", hatCol: "#3A2A22", tie: C.red, skin: C.skin3, look: [-0.9, -0.4], mouth: nk > 0.5 ? "o" : "flat", armL: nk > 0.5 ? 150 : 20, armR: 20, flip: true }, t);
      G(pop(t, Q.notices - 0.05, 0.3), 960, 800, () => { ball(960, 790, 52, C.yellow); text("?", 960, 814, 66, C.ink2, "center", 1, 0, null); });
      src(pop(t, Q.paying, 0.3));
    },
    // 12: security pulls the footage: your player, phone strangely close to the screen
    (t, S) => {
      const on = seg(t, Q.pulls - 0.1, Q.pulls + 0.15);
      slab(90, 420, 900, 640, 40, C.ink2); tube(540, 1060, 540, 1150, 60, C.ink2, 0.5);
      ctx.save(); ctx.beginPath(); ctx.roundRect(125, 455, 830, 570, 22); ctx.clip();
      if (on > 0.5) {
        backdrop(W, 1100, C.maroon, C.carpet, 900);
        slot(400, 990, 0.8, { spin: true, col: "#2E8FB8" }, t);
        const f = figure(650, 1000, 0.78, { ...PLAYER, look: [-0.9, -0.1], armR: 112, hold: "phone", phoneCol: "#22303A", flip: true }, t);
        ctx.fillStyle = "rgba(20,40,60,0.22)"; ctx.fillRect(125, 455, 830, 570);
        for (let y = 455; y < 1025; y += 8) { ctx.fillStyle = "rgba(0,0,0,0.13)"; ctx.fillRect(125, y + (Math.floor(t * 12) % 2) * 4, 830, 3); }
        plain("CAM 04", 160, 505, FU(700, 30), "#FFFFFF", "left"); ctx.fillStyle = Math.floor(t * 3) % 2 ? C.red : "#7A1B12"; ctx.beginPath(); ctx.arc(900, 494, 12, 0, 7); ctx.fill();
        const z = seg(t, Q.close - 0.3, Q.close + 0.2);
        if (z > 0) { const r = lerp(330, 84, backOut(z)); ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(f.handR[0] - 5, f.handR[1] - 22, r, 0, 7); ctx.stroke(); }
      } else { ctx.fillStyle = "#0A0E18"; ctx.fillRect(125, 455, 830, 570); }
      ctx.restore();
      G(pop(t, Q.screen - 0.25, 0.3), 760, 600, () => sign("PHONE", 800, 590, 44, C.red, C.cream, 0.05, 1, FT(44)));
      figure(940, FY + 20, 0.7, { body: "#24365E", pants: "#1B2238", hat: "cap", hatCol: "#24365E", skin: C.skin, look: [-0.6, -0.9], armL: seg(t, Q.player12 - 0.2, Q.player12) > 0.5 ? 150 : 20, armR: 20, mouth: "flat", label: "SECURITY", labelCol: C.yellow, flip: true }, t);
      src(pop(t, Q.close, 0.3), 1425);
    },
    // 13: arrests in Missouri; two years later, more in Singapore
    (t, S) => {
      const ar = seg(t, Q.arrested - 0.12, Q.arrested + 0.12), cuffed = ar > 0.5;
      [[300, PLAYER, 1], [540, PLAYER2, 2]].forEach(([x, P, sd]) => {
        const f = figure(x, FY + 30, 0.9, { ...P, look: [0.5, 0.5], armL: cuffed ? -22 : 20, armR: cuffed ? -22 : 20, mouth: cuffed ? "sad" : "flat", seed: sd }, t);
        if (cuffed) { tube(f.handL[0], f.handL[1], f.handR[0], f.handR[1], 14, "#B8B4C4", 0.4); ball(f.handL[0], f.handL[1] - 8, 20, "#B8B4C4", { sh: 0.3 }); ball(f.handR[0], f.handR[1] - 8, 20, "#B8B4C4", { sh: 0.3 }); }
      });
      figure(850, FY + 40, 0.96, { body: "#1D2A4A", pants: "#141A2E", hat: "cap", hatCol: "#1D2A4A", skin: C.skin3, look: [-0.9, 0], armL: cuffed ? 95 : 20, armR: 20, mouth: "flat", label: "AGENT", labelCol: C.yellow, flip: true }, t);
      if (ar > 0) G(lerp(2.2, 1, backOut(ar)), 440, 560, () => { slab(150, 480, 580, 150, 30, C.red, { rot: -0.08 }); ctx.save(); ctx.translate(440, 555); ctx.rotate(-0.08); text("ARRESTED", 0, 38, 96, C.cream, "center", 1, 530, "#5A1410"); ctx.restore(); });
      G(pop(t, Q.arrested + 0.3, 0.3), 850, 470, () => sign("MISSOURI", 860, 460, 34, C.cream, C.ink2, 0.04, 1, FT(34)));
      G(pop(t, Q.two - 0.1, 0.3), 540, 730, () => { sign("2 YEARS LATER: SINGAPORE", 540, 740, 38, C.yellow, C.ink2, 0.02, 1, FT(38)); pin(230, 690); });
      src(pop(t, Q.arrested, 0.3), 1425);
    },
    // 14: the trick lives inside the machines; no easy fix
    (t, S) => {
      const lk = seg(t, Q.lives - 0.2, Q.lives + 0.1), pulse = 0.5 + 0.5 * Math.sin(Math.floor(t * 12) * 0.9);
      [[210, "#2E8FB8", 0.86], [540, "#7B3FC4", 0.96], [870, "#C8623C", 0.86]].forEach(([x, col, s], i) => {
        slot(x, FY + (i === 1 ? 40 : 0), s, { reels: ["7", "ch", "bar"], col }, t);
        const cy = FY + (i === 1 ? 40 : 0) - 208 * s;
        if (lk > 0) { ctx.save(); ctx.globalAlpha = lk * (0.35 + 0.3 * pulse); ctx.fillStyle = "#FF6A4A"; ctx.beginPath(); ctx.arc(x, cy, 80 * s, 0, 7); ctx.fill(); ctx.restore(); G(lk, x, cy, () => slab(x - 34 * s, cy - 34 * s, 68 * s, 68 * s, 10, C.red, { sh: 0.5 })); }
      });
      const fk = seg(t, Q.fix - 0.5, Q.fix - 0.2);
      G(pop(t, Q.reports - 0.1, 0.3), 540, 560, () => { tube(440, 620, 600, 480, 34, "#B8B4C4", 0.7); ball(620, 462, 46, "#B8B4C4", { sh: 0.6 }); ball(634, 448, 20, C.purple, { sh: 0 }); });
      cross(530, 550, 80, fk);
      G(pop(t, Q.fix - 0.2, 0.3), 540, 720, () => sign("NO EASY FIX", 540, 716, 52, C.yellow, C.ink2, -0.03, 1, FT(52)));
      src(pop(t, Q.reports, 0.3));
    },
    // 15: verdict — you never beat luck; you beat math, with a quarter second to spare
    (t, S) => {
      const lk = seg(t, Q.luck - 0.1, Q.luck + 0.15), mk = seg(t, Q.math - 0.1, Q.math + 0.15);
      const [bx, by] = boil(t, 150, 2);
      slab(110 + bx, 610 + by, 230, 230, 44, C.cream, { rot: -0.1 }); [[170, 670], [280, 780], [225, 725], [170, 780], [280, 670]].forEach(([x, y]) => ball(x + bx, y + by, 17, C.ink2, { sh: 0 }));
      sign("LUCK", 225, 900, 44, C.cream, C.ink2, 0.03, 1, FT(44)); cross(225, 725, 90, lk);
      slab(700, 590, 290, 250, 26, "#7A4A2B"); slab(718, 608, 254, 214, 12, "#1F4F3A", { sh: 0 });
      plain("a × last + c", 845, 700, FU(700, 36), C.cream); plain("mod m", 845, 760, FU(700, 36), C.cream);
      sign("MATH", 845, 900, 44, C.yellow, C.ink2, -0.03, 1, FT(44)); tick(960, 600, 36, mk);
      const q = t >= Q.quarter15 ? 0.25 * seg(t, Q.quarter15, Q.quarter15 + 0.3) + 0.02 * Math.sin(Math.floor(t * 12)) * seg(t, Q.quarter15 + 0.3, Q.quarter15 + 0.4) : (t * 0.7) % 1;
      dial(540, 560, 100, q);
      const f = figure(540, FY + 50, 1.0, { ...HACKER, look: [mk > 0.5 ? 0.6 : -0.6, -0.3], armR: 112, armL: mk > 0.5 ? 150 : 20, mouth: mk > 0.5 ? "smile" : "flat", hold: "phone" }, t);
      rings(f.handR[0] + 6, f.handR[1] - 26, 80, t, seg(t, Q.quarter15, Q.quarter15 + 0.1));
    },
    // 16: CTA — send it to the friend who thinks slots are pure luck; would you have spotted the phone?
    (t, S) => {
      const [bx, by] = boil(t, 160, 2);
      phone(300 + bx, 800 + by, 330, 600, -0.05, (w, h) => {
        ctx.fillStyle = "#EDE3F7"; ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.roundRect(-120, -210, 210, 90, 24); ctx.fill(); plain("slots are", -110, -172, FU(600, 28), C.ink2, "left"); plain("pure luck", -110, -138, FU(600, 28), C.ink2, "left");
        const k = seg(t, Q.send + 0.4, Q.send + 0.6); if (k > 0) { ctx.globalAlpha = k; ctx.fillStyle = C.lime; ctx.beginPath(); ctx.roundRect(-70, -90, 190, 150, 24); ctx.fill(); ctx.fillStyle = C.ink2; ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(50, -10); ctx.lineTo(0, 20); ctx.fill(); plain("watch this", 25, 48, FU(700, 24), C.ink2); ctx.globalAlpha = 1; }
      });
      G(pop(t, Q.send + 0.15, 0.35), 760, 560, () => { sign("SEND TO A FRIEND", 750, 560, 40, C.yellow, C.ink2, -0.03, 1, FU(700, 40)); });
      const s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      G(pop(t, Q.would - 0.2, 0.35) * s, 540, 1180, () => sign("WOULD YOU HAVE SPOTTED THE PHONE?", 540, 1180, 38, C.cream, C.red, 0.01, 1, FU(700, 38)));
      figure(800, FY - 250, 0.74, { ...PLAYER, look: [-0.8, 0.1], armR: t > Q.would ? 112 : 20, hold: t > Q.would ? "phone" : null, phoneCol: "#22303A", flip: true, mouth: "smile" }, t);
      plain("18+ · educational, not gambling advice · dramatised from published reports", 540, 1415, FU(500, 24), "rgba(255,243,214,0.85)");
    },
    // 17: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45), q = 0.25 * seg(t, Q.second - 0.3, Q.second) || ((t * 0.8) % 1);
      G(p, 540, 790, () => dial(540, 790, 170, q));
      G(pop(t, S.t0 + 0.4, 0.35), 540, 440, () => sign("Follow for one of these every day", 540, 440, 42, C.cream, C.ink2, -0.015, 1, FU(700, 42)));
      figure(200, FY + 60, 0.8, { ...HACKER, look: [0.7, -0.5], armR: 150 + Math.sin(Math.floor(t * 12) * 0.9) * 18, mouth: "smile" }, t);
      slot(900, FY + 50, 0.62, { spin: true }, t);
    }
  ];

  // ---------- header, headline, captions ----------
  function header(t) {
    const [bx, by] = boil(t, 1, 1);
    ball(84, 80, 20, C.yellow, { sh: 0.5 });
    const bw = measure(BRAND, FU(700, 28)) + 28; sign(BRAND, 116 + bw / 2 + bx, 80 + by, 28, C.cream, C.ink2, -0.012, 1, FU(700, 28));
    const kw = measure(KICKER, FU(700, 24)) + 24; sign(KICKER, W - 64 - kw / 2, 82, 24, C.red, C.cream, 0.02, 1, FU(700, 24));
  }
  function headline(t, n, t0) {
    const hd = HEAD[n] || ["", ""];
    [0, 1].forEach((i) => {
      const k = n === 0 ? 1 : backOut(seg(t, t0 + i * 0.1, t0 + 0.4 + i * 0.1));
      G(lerp(0.8, 1, clamp(k)) * (k > 0 ? 1 : 0), 540, 215 + i * 98, () => text(hd[i], 540, 240 + i * 98, i ? 82 : 74, i ? C.yellow : C.cream, "center", clamp(k * 1.5), 990));
    });
  }
  const CAP = { y: 1500, maxW: 960 };
  function captions(t) {
    let L = null;
    for (const l of lines) if (t >= l.t0 - 0.12 && t <= l.t1 + 0.5) L = l;
    if (!L) return;
    let ch = null;
    for (const c of L.chunks) if (t >= c[0].t0 - 0.08) ch = c;
    if (!ch) return;
    const exit = ch === L.chunks[L.chunks.length - 1] ? seg(t, L.t1 + 0.3, L.t1 + 0.5) : 0;
    const px = 62, font = FU(700, px), gap = 14;
    const ws = ch.map((w) => measure(w.w, font) + px * 1.0);
    const rw = ws.reduce((s, w, j) => s + w + (j ? gap : 0), 0);
    let x = 540 - rw / 2;
    ch.forEach((w, i) => {
      const k = backOut(seg(t, w.t0 - 0.06, w.t0 + 0.14)), seed = L.i * 31 + i * 7;
      ctx.save(); ctx.translate(x + ws[i] / 2, CAP.y + (1 - clamp(k)) * 18); ctx.scale(lerp(0.7, 1, clamp(k)), lerp(0.7, 1, clamp(k)));
      sign(w.w, 0, 0, px, w.key ? C.red : C.cream, w.key ? C.cream : C.ink2, (rnd(seed) - 0.5) * 0.06, clamp(k * 1.5) * (1 - exit), font);
      ctx.restore();
      x += ws[i] + gap;
    });
  }

  function render(time) {
    const rt = clamp(time, 0, DUR), t = Math.floor(rt * 12 + 0.001) / 12;   // scenes run on twos, like stop-motion
    let n = 0;
    SCN.forEach((s, i) => { if (rt >= sceneStart(s)) n = i; });
    const S = { t0: sceneStart(n), t1: sceneEnd(n) };
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    backdrop(W, H, SETS[n][0], SETS[n][1], HY, { sx: 540, sy: 700, blobs: [[120, 520, 260, lite(SETS[n][0], 0.25)], [960, 900, 300, lite(SETS[n][0], 0.2)]] });
    // a clay curtain wipes across on a set change
    if (n > 0 && SETS[n][0] !== SETS[n - 1][0]) { const k = inOut(seg(rt, S.t0, S.t0 + 0.35)); if (k < 1) { ctx.save(); ctx.beginPath(); ctx.rect(W * k, 0, W, H); ctx.clip(); backdrop(W, H, SETS[n - 1][0], SETS[n - 1][1], HY, { sx: 540, sy: 700 }); ctx.restore(); slab(W * k - 30, -40, 60, H + 80, 30, C.ink2, { sh: 1 }); } }
    const e = n === 0 ? 1 : backOut(seg(rt, S.t0, S.t0 + 0.3), 1.4);
    ctx.save(); ctx.translate(540, 900); ctx.scale(lerp(0.92, 1, e), lerp(0.92, 1, e)); ctx.translate(-540, -900 - (1 - clamp(e)) * 30); ctx.globalAlpha = clamp(e * 2.5);
    scenes[n](t, S);
    ctx.restore();
    header(t);
    headline(rt, n, S.t0);
    captions(rt);
    const off = seg(rt, DUR - 0.35, DUR);
    if (off > 0) { ctx.fillStyle = `rgba(20,10,24,${off})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }
  window.render = render;

  // ---------- preview driver ----------
  const q = new URLSearchParams(location.search);
  const hud = document.getElementById("hud");
  const fontsReady = Promise.all(['400 100px "Titan One"', "500 50px Fredoka", "600 50px Fredoka", "700 50px Fredoka"].map((f) => document.fonts.load(f))).catch(() => {}).then(() => document.fonts.ready);
  fontsReady.then(() => {
    window.READY = true;
    if (q.has("t")) { render(parseFloat(q.get("t"))); return; }
    if (q.has("still")) return;
    const start = performance.now();
    const loop = () => { const tt = ((performance.now() - start) / 1000) % DUR; render(tt); if (hud) hud.textContent = tt.toFixed(1) + " / " + DUR.toFixed(1) + "s"; requestAnimationFrame(loop); };
    loop();
  });
})();
