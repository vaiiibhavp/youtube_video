// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with the creator's Lottie host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1080): one machine diagram that builds up across the reel · paper-strip captions (y ~1215)
// · the host (the creator's Lottie character, bottom centre, from y ~1380 down). Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: keeping an iGaming platform alive at peak traffic (topic-sheet row 10, 2026-12-22). All values on screen are labelled "example".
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
  const KICKER = "PEAK TRAFFIC";
  const HEAD = [
    ["TO SURVIVE KICKOFF,", "SWITCH FEATURES OFF."], ["4 DEFENCES", "+ 1 RETRY TRAP."], ["DEFENCE 1:", "CAPACITY PLANNING."],
    ["DEFENCE 2:", "A QUEUE."], ["DEFENCE 3:", "GRACEFUL DEGRADATION."], ["DEFENCE 4:", "WALL OFF THE MONEY."],
    ["THE TRAP:", "RETRIES."], ["A BLIND RETRY", "CAN CHARGE TWICE."], ["FIX 1:", "BACKOFF + JITTER."],
    ["FIX 2:", "AN IDEMPOTENCY KEY."], ["STILL BREAKING?", "INCIDENT RESPONSE."], ["SERVERS AREN'T ENOUGH.", "KNOW WHAT SWITCHES OFF."],
    ["RUNNING A PLATFORM?", "SAVE THIS."], ["THE SECRET IS", "AN OFF SWITCH."]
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
  // nth word (0-based) in line i matching a prefix
  const wn = (i, word, nth = 0) => { const ws = lines[i].words.filter((x) => x.w.toLowerCase().startsWith(word.toLowerCase())); return ws[nth] ? ws[nth].t0 : lines[i].t0 + lines[i].d * 0.5; };
  const Q = {};
  Q.kick = wt(0, "kickoff", 0.3); Q.off0 = wt(0, "off", 0.9);
  Q.four = wt(1, "four", 0.3); Q.spikes = wt(1, "spikes", 0.6); Q.trap = wt(1, "trap", 0.95);
  Q.plan = wt(2, "planning", 0.2); Q.load = wt(2, "Load", 0.35); Q.peak = wt(2, "peak", 0.6); Q.servers = wt(2, "servers", 0.8); Q.kick2 = wt(2, "kickoff", 0.95);
  Q.queue = wt(3, "queue", 0.2); Q.wait = wt(3, "wait", 0.45); Q.steady = wt(3, "steady", 0.9);
  Q.degr = wt(4, "degradation", 0.2); Q.sw4 = wt(4, "Switch", 0.35); Q.recs = wt(4, "recommendations", 0.5); Q.bets = wt(4, "bets", 0.7); Q.power = wt(4, "power", 0.95);
  Q.wall = wt(5, "Wall", 0.15); Q.money = wt(5, "money", 0.25); Q.payments = wt(5, "Payments", 0.4); Q.own = wt(5, "own", 0.6); Q.lobby = wt(5, "lobby", 0.8); Q.starve = wt(5, "starve", 0.95);
  Q.retries = wt(6, "Retries", 0.2); Q.times = wt(6, "times", 0.4); Q.again1 = wn(6, "again", 0); Q.again2 = wn(6, "again", 1); Q.feeds = wt(6, "feeds", 0.9);
  Q.blind = wt(7, "blindly", 0.2); Q.deposit7 = wt(7, "deposit", 0.4); Q.twice = wt(7, "twice", 0.95);
  Q.fix = wt(8, "fix", 0.1); Q.longer = wt(8, "longer", 0.3); Q.jitter = wt(8, "jitter", 0.7); Q.spread = wt(8, "spread", 0.9);
  Q.key = wt(9, "key", 0.3); Q.unique = wt(9, "unique", 0.45); Q.send = wt(9, "Send", 0.65); Q.once = wt(9, "once", 0.95);
  Q.still = lines[10].t0; Q.incident = wt(10, "Incident", 0.2); Q.commander = wt(10, "commander", 0.45); Q.playbook = wt(10, "playbook", 0.7); Q.status = wt(10, "status", 0.85);
  Q.so = lines[11].t0; Q.alone = wt(11, "alone", 0.4); Q.knowing = wt(11, "knowing", 0.8); Q.off11 = wt(11, "off", 0.95);
  Q.save = wt(12, "Save", 0.2); Q.what = wt(12, "What", 0.6); Q.below = wt(12, "below", 0.95);
  Q.last = lines[13].t0; Q.sw13 = wt(13, "switch", 0.9);

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 6 && k !== 11 && k !== 13) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 1.2 }); ev(0.25, "pop"); ev(Q.off0 - 0.12, "snap"); ev(Q.off0, "stamp");
  ev(Q.four, "tick"); ev(Q.four + 0.22, "tick"); ev(Q.four + 0.44, "tick"); ev(Q.four + 0.66, "tick"); ev(Q.trap, "alert");
  ev(Q.plan, "pop"); ev(Q.load, "rise", { dur: 1.0 }); ev(Q.peak, "tick"); ev(Q.servers, "lock"); ev(Q.kick2, "chime");
  ev(Q.queue, "pop"); ev(Q.wait, "grains", { dur: 0.9 }); ev(Q.steady, "tick"); ev(Q.steady + 0.4, "tick");
  ev(Q.degr, "pop"); ev(Q.sw4, "snap"); ev(Q.recs, "snap"); ev(Q.bets, "rise", { dur: 0.8 }); ev(Q.power, "chime");
  ev(Q.wall, "drawer"); ev(Q.money, "hit"); ev(Q.own, "lock"); ev(Q.starve, "snap");
  ev(lines[6].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.retries, "hit"); ev(Q.times, "alert"); ev(Q.again1, "tick"); ev(Q.again2, "tick"); ev(Q.feeds, "alarm");
  ev(sceneStart(7), "whoosh"); ev(Q.deposit7, "pop"); ev(Q.twice - 0.4, "tick"); ev(Q.twice, "stamp");
  ev(Q.fix, "pop"); ev(Q.jitter, "grains", { dur: 0.8 }); ev(Q.spread, "chime");
  ev(Q.key, "pop"); ev(Q.send, "drawer"); ev(Q.once, "stamp");
  ev(Q.incident, "pop"); ev(Q.commander, "lock"); ev(Q.playbook, "tick"); ev(Q.status, "chime");
  ev(lines[11].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.off11 - 0.1, "snap"); ev(Q.off11, "chime");
  ev(Q.save, "snap"); ev(Q.what, "pop");
  ev(Q.last, "whoosh"); ev(Q.sw13, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [Q.off0, Q.retries, Q.twice];   // red "surprise" ticks around the host's head
  const QUESTION = [[lines[10].t0 - 0.1, Q.incident - 0.15], [lines[12].t0 - 0.1, Q.save - 0.2], [Q.what - 0.1, lines[12].t1 + 0.2]];   // "Still breaking?" / "Running a platform?" / "What would you…?"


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



  // ---------- machine-diagram props for this story ----------
  const REQS = ["bet", "deposit", "spin", "login", "cash-out", "bet", "lobby", "spin"];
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
  // the four defences as boxes; lit = current one (earlier ones done, later ones greyed)
  const SLOT_X = [225, 435, 645, 855], SLOTS = [["PLAN", "capacity"], ["QUEUE", "line up"], ["DEGRADE", "extras off"], ["WALL OFF", "the money"]];
  function slots(t, y, lit, a = 1, show = [1, 1, 1, 1], q = false) {
    if (a <= 0) return;
    SLOTS.forEach(([h, s], i) => {
      const k = clamp(show[i]) * a; if (k <= 0) return;
      const on = i === lit, done = i < lit;
      ctx.save(); ctx.globalAlpha *= k * (on || done ? 1 : 0.55);
      ctx.save(); ctx.translate(...boil(t, 300 + i, on ? 2 : 1));
      rr(SLOT_X[i] - 92, y - 52, 184, 104, 14); pfill(on ? "#FFF7D6" : C.card, on ? 1 : 0.6);
      if (on) { ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(SLOT_X[i] - 92, y - 52, 184, 104, 14); ctx.stroke(); }
      txt(q ? "?" : h, SLOT_X[i] + 10, y - 2, F.title(q ? 44 : 34), on ? C.red : C.ink, "center");
      txt(s, SLOT_X[i] + 10, y + 32, F.ui(600, 24), C.ink2, "center");
      ctx.restore();
      ctx.restore();
      stepBadge(i + 1, SLOT_X[i] - 88, y - 48, on || done, k);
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
  const REF = "how it works: Google SRE book · AWS Builders' Library · Azure patterns · Stripe docs";

  // ---------- scenes (one per voice line) ----------
  const scenes = [
    // 0: hook — kickoff spike on the traffic chart; extras flip OFF, bets + deposits stay ON, servers cool down
    (t, S) => {
      const off = seg(t, Q.off0 - 0.15, Q.off0 + 0.1), off2 = seg(t, Q.off0 + 0.05, Q.off0 + 0.3);
      ctx.save(); ctx.translate(...boil(t, 1, 1.5)); panel(320, 590, 460, 400, "MATCH-DAY TRAFFIC", -0.02); ctx.restore();
      traffic(120, 470, 400, 260, t, 0.45 + 0.55 * seg(t, 0, 1.4), C.red, 1, 0.5, 0.78);
      chip("KICKOFF", 330, 760, pop(t, Math.min(Q.kick, 0.9), 0.3), C.red, "#FFFFFF", -0.04, 26);
      exampleTag(440, 760, 1);
      ctx.save(); ctx.translate(...boil(t, 2, 1.5)); panel(790, 590, 380, 400, "FEATURES", 0.02); ctx.restore();
      toggle(880, 480 + 14, "recs", 1 - off, 1, 120, 28);
      toggle(880, 570 + 14, "leaders", 1 - off2, 1, 120, 28);
      toggle(880, 660 + 14, "bets", 1, 1, 120, 28);
      toggle(880, 750 + 14, "deposits", 1, 1, 120, 28);
      const heat = 1 - seg(t, Q.off0 + 0.3, Q.off0 + 0.9);
      txt("SERVERS", 540, 860, F.title(36), C.ink, "center");
      for (let i = 0; i < 4; i++) server(225 + i * 210, 930, 190, t, i, 1, i < 3 ? heat : heat * 0.6);
      stamp("OFF", 860, 1030, C.red, seg(t, Q.off0 - 0.1, Q.off0 + 0.2), -0.08, 54);
    },
    // 1: promise — four defence boxes pop in (greyed, "?"), plus the red retry-trap box
    (t, S) => {
      flow(160, 395, 920, 395, t, 7, 0.3, 1, false, 2);
      slots(t, 530, -1, 1, [0, 1, 2, 3].map((i) => pop(t, Q.four - 0.1 + i * 0.22, 0.3)), true);
      strip("match-day spike", 540, 650, 30, "#FFFFFF", C.red, -0.02, pop(t, Q.spikes - 0.3, 0.3), F.ui(700, 30));
      const b = pop(t, Q.trap - 0.3, 0.35);
      ctx.save(); ctx.translate(...boil(t, 12, 2)); ctx.globalAlpha = clamp(b);
      ctx.setLineDash([18, 12]); ctx.lineWidth = 6; ctx.strokeStyle = C.red; rr(200, 720, 680, 270, 24); ctx.stroke(); ctx.setLineDash([]);
      txt("THE RETRY TRAP", 540, 820, F.title(64), C.red, "center");
      txt("+ the engineering fix", 540, 890, F.ui(700, 34), C.ink2, "center");
      ctx.restore();
      loopArrow(300, 940, 34, t, C.red, b, 3); loopArrow(780, 940, 34, -t, C.red, b, 3);
      spark(180, 740, 34, t, C.red, b);
    },
    // 2: defence 1 — load test past the expected peak; add servers before kickoff
    (t, S) => {
      slots(t, 430, 0, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      panel(370, 790, 520, 420, "LOAD TEST", -0.015, a);
      const g = seg(t, Q.load - 0.2, Q.peak + 1.2), bars = 8;
      const peakY = 1000 - 0.62 * 300;
      for (let i = 0; i < bars; i++) {
        const v = 0.2 + i * 0.1, k = clamp(g * bars - i), hgt = v * 300 * k, x = 150 + i * 56;
        ctx.save(); ctx.globalAlpha = clamp(a); rr(x, 1000 - hgt, 40, hgt, 6); pfill(v > 0.62 ? C.red : C.creamDk, 0.4, 0.05); ctx.restore();
      }
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.setLineDash([14, 10]); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(135, peakY); ctx.lineTo(610, peakY); ctx.stroke(); ctx.restore();
      txt("expected peak", 140, peakY - 14, F.ui(700, 24), C.ink, "left", a);
      strip("test past the peak", 440, 1045, 26, "#FFFFFF", C.red, 0.03, pop(t, Q.peak - 0.1, 0.3), F.ui(700, 26));
      exampleTag(190, 1045, a);
      const n = 2 + Math.floor(3 * seg(t, Q.servers - 0.3, Q.servers + 0.6));
      txt("SERVERS", 820, 600, F.title(36), C.ink, "center", a);
      for (let i = 0; i < 5; i++) server(820, 950 - i * 62, 200, t, i, i < n ? a : 0.15);
      strip("+" + (n - 2), 920, 640, 28, "#FFFFFF", C.green, 0.08, n > 2 ? 1 : 0, F.ui(700, 28));
      clock(700, 1030, 30, t, pop(t, Q.kick2 - 0.4, 0.3), C.ink);
      strip("before kickoff", 830, 1030, 26, C.ink, "#FFF7D6", -0.02, pop(t, Q.kick2 - 0.4, 0.3), F.ui(700, 26));
    },
    // 3: defence 2 — a queue: spiky arrivals in, a steady pace out
    (t, S) => {
      slots(t, 430, 1, 1);
      const a = pop(t, S.t0 + 0.1, 0.35), qk = pop(t, Q.queue - 0.3, 0.35);
      txt("arrivals: spiky", 220, 560, F.ui(700, 28), C.red, "center", a);
      flow(120, 600, 330, 740, t, 6, 0.45, a, true, 1);
      // the queue: a long paper tray with chips lined up, moving one slot at a time
      ctx.save(); ctx.globalAlpha = clamp(qk); ctx.translate(...boil(t, 31, 1.5));
      rr(320, 705, 380, 110, 20); pfill(C.ink, 1, 0.08); ctx.restore();
      if (qk > 0) {
        ctx.save(); rr(330, 715, 360, 90, 16); ctx.clip();
        const step = Math.floor(t * 2.2), ph = inOut(clamp((t * 2.2 - step) * 2.5));
        for (let i = -1; i < 5; i++) chip(["bet", "spin", "login", "bet", "deposit"][(i - step + 50) % 5], 640 - (i - ph) * 92, 760, qk * seg(t, Q.wait - 0.6 + i * 0.1, Q.wait - 0.3 + i * 0.1), i % 2 ? C.card : C.yellow, C.ink, 0, 20);
        ctx.restore();
      }
      strip("QUEUE", 510, 690, 26, "#FFFFFF", C.red, -0.03, qk, F.ui(700, 26));
      const sk = pop(t, Q.steady - 0.6, 0.35);
      arrow(715, 760, 790, 760, t, qk, C.green, true, 2.2);
      svc(880, 760, 170, 130, "BETS", "service", "on", t, Math.max(qk, 0.4), 3);
      txt("steady pace", 870, 640, F.ui(700, 28), C.green, "center", sk);
      // in vs out mini chart
      panel(540, 960, 760, 150, null, 0.01, a);
      traffic(200, 905, 300, 100, t, 1, C.red, a, 0.3, 0.75);
      ctx.save(); ctx.globalAlpha = clamp(sk); ctx.strokeStyle = C.green; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(560, 975); ctx.lineTo(860, 975); ctx.stroke(); ctx.restore();
      txt("in", 190, 935, F.ui(700, 24), C.red, "right", a); txt("out", 870, 965, F.ui(700, 24), C.green, "left", sk);
      exampleTag(540, 1032, a);
    },
    // 4: defence 3 — graceful degradation: extras switch off, capacity flows to bets + deposits
    (t, S) => {
      slots(t, 430, 2, 1);
      const a = pop(t, S.t0 + 0.1, 0.35);
      panel(300, 690, 420, 300, "EXTRAS", -0.02, a, C.ink3);
      const o1 = seg(t, Q.recs - 0.2, Q.recs + 0.05), o2 = seg(t, Q.recs + 0.15, Q.recs + 0.4), o3 = seg(t, Q.recs + 0.5, Q.recs + 0.75);
      toggle(400, 620, "recommendations", 1 - o1, a, 110, 24);
      toggle(400, 700, "leaderboards", 1 - o2, a, 110, 24);
      toggle(400, 780, "promo banners", 1 - o3, a, 110, 24);
      const bk = pop(t, Q.bets - 0.3, 0.35);
      panel(780, 690, 340, 300, "CORE", 0.02, a, C.green);
      svc(780, 640, 280, 90, "BETS", null, "on", t, a, 41);
      svc(780, 760, 280, 90, "DEPOSITS", null, "on", t, a, 42);
      // shared capacity battery at the bottom
      const fl = seg(t, Q.recs, Q.power), cx = 540, cy = 960;
      ctx.save(); ctx.globalAlpha = clamp(a); rr(cx - 170, cy - 42, 340, 84, 14); pfill(C.ink, 0.8, 0.06);
      rr(cx - 160, cy - 32, 320, 64, 10); pfill("#3B3F4A", 0, 0.04);
      rr(cx - 160, cy - 32, 320 * lerp(0.5, 0.5, fl), 64, 10); pfill(C.creamDk, 0, 0.04);
      rr(cx, cy - 32, 160 * lerp(0.5, 1, fl), 64, 10); pfill(C.yellow, 0, 0.04);
      ctx.restore();
      txt("CAPACITY", cx, cy + 12, F.title(36), C.ink, "center", a);
      arrow(430, 920, 330, 850, t, a * (1 - fl * 0.8), C.ink3, fl < 0.5, 1.2);
      arrow(650, 920, 760, 830, t, a, C.green, true, 1.2 + fl * 1.5);
      if (fl > 0.6) arrow(690, 925, 830, 830, t + 0.5, a, C.green, true, 2.5);
      strip("keeps the power", 860, 1040, 26, "#FFFFFF", C.green, -0.03, pop(t, Q.power - 0.4, 0.3), F.ui(700, 26));
      exampleTag(160, 1040, a);
    },
    // 5: defence 4 — a wall between the busy lobby and the money paths, each with its own capacity
    (t, S) => {
      slots(t, 430, 3, 1);
      const a = pop(t, S.t0 + 0.1, 0.35), wk = backOut(seg(t, Q.wall - 0.2, Q.wall + 0.15));
      const hot = seg(t, Q.lobby - 0.5, Q.lobby);
      panel(300, 760, 380, 460, "LOBBY POOL", -0.01, a, hot > 0.5 ? C.red : C.ink);
      for (let i = 0; i < 14; i++) {
        const x = 170 + (i % 4) * 85 + (rnd(i) - 0.5) * 20, y = 990 - Math.floor(i / 4) * 60 - (Math.floor(t * 12 + i) % 4 === 0 ? 4 : 0);
        chip(i % 2 ? "lobby" : "browse", x, y, a * clamp(t - S.t0 - i * 0.12), i % 3 ? C.card : "#FBE0D8", C.ink, (rnd(i * 2) - 0.5) * 0.2, 20);
      }
      svc(300, 650, 280, 90, "LOBBY", null, hot > 0.5 ? "hot" : "on", t, a, 51);
      // the wall
      ctx.save(); ctx.translate(540, 760 - (1 - wk) * 400); ctx.globalAlpha = clamp(wk * 2);
      rr(-22, -250, 44, 500, 8); pfill(C.ink, 1, 0.1);
      for (let i = 0; i < 6; i++) { ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(-22, -240 + i * 84, 44, 6); }
      ctx.restore();
      chip("WALL", 540, 520, clamp(wk * 2), C.red, "#FFFFFF", -0.05, 26);
      const mk = pop(t, Q.money - 0.2, 0.35);
      panel(780, 760, 380, 460, "MONEY PATHS", 0.01, mk, C.green);
      svc(780, 650, 300, 90, "PAYMENTS", null, "on", t, pop(t, Q.payments - 0.2, 0.3), 52);
      svc(780, 760, 300, 90, "GAME ROUNDS", null, "on", t, pop(t, Q.payments + 0.3, 0.3), 53);
      const ok = pop(t, Q.own - 0.2, 0.3);
      for (let i = 0; i < 2; i++) server(700 + i * 160, 880, 140, t, i, ok);
      strip("own capacity", 780, 950, 26, "#FFFFFF", C.green, 0.02, ok, F.ui(700, 26));
      check(880, 1010, 0.6, C.green, seg(t, Q.starve, Q.starve + 0.3));
      txt("can't starve", 760, 1020, F.ui(700, 26), C.ink, "center", seg(t, Q.starve - 0.2, Q.starve + 0.1));
    },
    // 6: the turn — retries: a request times out, the app retries, the load multiplies
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.4);
      phone(200, 620, 190, 330, -0.04, a, (w, h) => {
        txt("PLAYER APP", 0, -h / 2 + 80, F.ui(700, 22), C.ink2, "center");
        rr(-w / 2 + 20, -30, w - 40, 60, 14); pfill(C.red, 0.3, 0.05); txt("loading…", 0, 9, F.ui(700, 24), "#FFFFFF", "center");
      });
      svc(820, 600, 260, 150, "SERVER", "overloaded", seg(t, Q.times - 0.3, Q.times) > 0.5 ? "hot" : "on", t, a, 61);
      const tk = pop(t, Q.times - 0.3, 0.3);
      clock(820, 740, 40, t, tk, C.red, 9);
      chip("TIMEOUT", 820, 810, tk, C.red, "#FFFFFF", 0.05, 24);
      const n = 1 + (t > Q.again1 - 0.1 ? 1 : 0) + (t > Q.again2 - 0.1 ? 1 : 0) + Math.floor(4 * seg(t, Q.feeds - 0.6, Q.feeds + 0.6));
      for (let i = 0; i < n; i++) arrow(310, 560 + i * 22, 680, 560 + i * 22, t + i * 0.37, a, i ? C.red : C.ink2, true, 1.6 + i * 0.2);
      txt(i18(n), 490, 520, F.title(44), C.red, "center", a);
      ctx.save(); ctx.translate(...boil(t, 66, 1.5)); panel(540, 960, 700, 180, null, 0.01, a); ctx.restore();
      traffic(240, 890, 600, 130, t, 0.2 + 0.8 * seg(t, Q.again1, Q.feeds + 0.4), C.red, a, 0.35, 0.85);
      loopArrow(900, 955, 40, t, C.red, pop(t, Q.feeds - 0.2, 0.3), 4);
      exampleTag(300, 1040, a);
      stamp("RETRY STORM", 560, 830, C.red, seg(t, Q.feeds - 0.15, Q.feeds + 0.15), -0.06, 48);
    },
    // 7: a blindly retried deposit lands twice on the player's statement
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      panel(290, 620, 380, 260, "DEPOSIT REQUEST", -0.03, a, C.ink);
      txt("50.00", 290, 690, F.title(80), C.ink, "center", a);
      exampleTag(400, 730, a);
      const r = pop(t, Q.blind - 0.2, 0.3);
      chip("timeout → retry", 290, 800, r, C.red, "#FFFFFF", 0.03, 26);
      arrow(480, 620, 600, 620, t, a, C.ink2, true, 1.4);
      arrow(480, 680, 600, 720, t + 0.4, r, C.red, true, 1.4);
      ctx.save(); ctx.translate(...boil(t, 71, 1.5)); panel(790, 760, 360, 470, "PLAYER STATEMENT", 0.02, a, C.teal); ctx.restore();
      const l1 = pop(t, Q.deposit7 - 0.2, 0.3), l2 = pop(t, Q.twice - 0.4, 0.3);
      [["deposit", "−50.00", l1, false], ["deposit", "−50.00", l2, true]].forEach(([s, v, k, hl], i) => {
        const y = 640 + i * 90;
        ctx.save(); ctx.globalAlpha = clamp(k); rr(640, y - 34, 300, 68, 12); pfill(hl ? "#FBE0D8" : C.card2, 0.4, 0.05); ctx.restore();
        txt(s, 660, y + 10, F.ui(700, 28), C.ink, "left", k); txt(v, 925, y + 10, F.ui(700, 28), hl ? C.red : C.ink, "right", k);
      });
      txt("PLAYER", 790, 870, F.ui(700, 24), C.ink2, "center", a);
      stamp("TWICE", 790, 950, C.red, seg(t, Q.twice - 0.1, Q.twice + 0.2), -0.08, 60);
    },
    // 8: fix 1 — backoff + jitter: retries spread out in time instead of hitting together
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      panel(540, 735, 880, 600, "RETRY TIMING · 6 APPS", 0, a);
      const play = seg(t, S.t0 + 0.3, Q.spread + 0.3);
      // top: no jitter — everyone retries at the same moment
      txt("no jitter", 130, 520, F.ui(700, 28), C.red, "left", a);
      const T = [0.18, 0.4, 0.82];
      for (let c = 0; c < 6; c++) for (const u of T) {
        const x = 150 + u * 760, y = 550 + c * 22;
        if (play * 1.05 >= u) { ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fillStyle = C.red; ctx.fill(); }
      }
      T.forEach((u) => { if (play >= u) chip("SPIKE", 150 + u * 760, 700, a, C.red, "#FFFFFF", 0.04, 20); });
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = C.creamDk; ctx.fillRect(130, 740, 800, 4); ctx.restore();
      // bottom: backoff + jitter — gaps grow, and each app is randomly offset
      const jk = seg(t, Q.jitter - 0.4, Q.jitter + 0.2);
      txt("wait longer + jitter", 130, 790, F.ui(700, 28), C.green, "left", pop(t, Q.longer - 0.3, 0.3));
      for (let c = 0; c < 6; c++) [0.1, 0.3, 0.7].forEach((u, j) => {
        const uu = u + (rnd(c * 7 + j * 3) - 0.5) * 0.22 * jk * (j + 1) * 0.7, x = 150 + clamp(uu, 0.02, 0.98) * 760, y = 820 + c * 22;
        if (play >= uu && pop(t, Q.longer - 0.3, 0.3) > 0) { ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fillStyle = C.green; ctx.fill(); }
      });
      ["wait 1s", "2s", "4s"].forEach((s, j) => txt(s, 150 + [0.1, 0.3, 0.7][j] * 760, 975, F.ui(600, 22), C.ink2, "center", pop(t, Q.longer, 0.3)));
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = C.ink; ctx.fillRect(150 + play * 760, 500, 4, 470); ctx.restore();
      exampleTag(820, 1030, a);
      strip("spread out", 640, 1030, 26, "#FFFFFF", C.green, -0.02, pop(t, Q.spread - 0.3, 0.3), F.ui(700, 26));
    },
    // 9: fix 2 — the idempotency key: the same request twice, charged once
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), k1 = pop(t, Q.key - 0.3, 0.3), k2 = pop(t, Q.send - 0.1, 0.3);
      [0, 1].forEach((i) => {
        const k = i ? k2 : a, y = 560 + i * 220;
        ctx.save(); ctx.translate(...boil(t, 90 + i, 1.5)); panel(270, y + 40, 340, 180, i ? "SAME REQUEST, AGAIN" : "DEPOSIT REQUEST", -0.02, k, i ? C.red : C.ink); ctx.restore();
        txt("amount 50.00", 270, y + 80, F.ui(700, 28), C.ink, "center", k);
        chip("key: 7f3a-91c2", 270, y + 120, k * (i ? 1 : k1), C.yellow, C.ink, 0.02, 24);
        arrow(450, y + 40, 580, 700, t + i * 0.5, k, i ? C.red : C.ink2, true, 1.4);
      });
      txt("a unique request ID", 270, 1050, F.ui(700, 26), C.ink2, "center", pop(t, Q.unique - 0.2, 0.3));
      ctx.save(); ctx.translate(...boil(t, 95, 1.5)); panel(790, 720, 340, 430, "PAYMENTS", 0.02, a, C.green); ctx.restore();
      txt("seen this key?", 790, 600, F.ui(700, 26), C.ink2, "center", k1);
      chip("new → charge", 790, 660, k1, C.card, C.ink, 0, 26);
      chip("seen → same result", 790, 730, k2, "#FFF7D6", C.ink, 0, 26);
      txt("charged:", 740, 850, F.ui(700, 32), C.ink, "center", a);
      title("1", 860, 870, 90, C.yellow, "center", a);
      exampleTag(790, 910 + 40, k1);
      stamp("ONCE", 790, 1010, C.green, seg(t, Q.once - 0.1, Q.once + 0.2), -0.06, 56);
    },
    // 10: incident response — commander, playbook, status message
    (t, S) => {
      const c = pop(t, Q.commander - 0.3, 0.35), p = pop(t, Q.playbook - 0.3, 0.35), s = pop(t, Q.status - 0.3, 0.35);
      const a = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 101, 1.5)); panel(290, 520, 400, 200, "INCIDENT COMMANDER", -0.02, Math.max(c, a * 0.4), C.red); ctx.restore();
      seal(165, 545, 44, "1", null, t, c, 54);
      txt("one named lead", 345, 555, F.ui(700, 28), C.ink, "center", c);
      ctx.save(); ctx.translate(...boil(t, 102, 1.5)); panel(290, 830, 400, 340, "PLAYBOOK", 0.015, Math.max(p, a * 0.4), C.ink); ctx.restore();
      ["switch extras off", "open the queue", "protect payments"].forEach((x, i) => {
        stepBadge(i + 1, 140, 735 + i * 80, true, p * seg(t, Q.playbook - 0.2 + i * 0.25, Q.playbook + i * 0.25));
        txt(x, 185, 746 + i * 80, F.ui(700, 28), C.ink, "left", p * seg(t, Q.playbook - 0.2 + i * 0.25, Q.playbook + i * 0.25));
      });
      phone(780, 760, 280, 520, 0.03, Math.max(s, a * 0.4), (w, h) => {
        txt("STATUS", 0, -h / 2 + 80, F.ui(700, 24), C.ink2, "center");
        if (s > 0) { rr(-w / 2 + 16, -100, w - 32, 220, 16); pfill(C.card, 0.6, 0.05);
          ["Some features", "are paused.", "Bets and", "deposits work."].forEach((x, i) => txt(x, 0, -55 + i * 46, F.ui(700, 26), i < 2 ? C.ink2 : C.green, "center")); }
      });
      exampleTag(780, 1050, s);
    },
    // 11: verdict — the whole machine live: spike in, queue, extras OFF, money walled off, all green
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4), off = seg(t, Q.off11 - 0.2, Q.off11);
      flow(140, 400, 940, 400, t, 7, 0.3, a, false, 3);
      ctx.save(); ctx.globalAlpha = clamp(a); rr(200, 450, 680, 70, 20); pfill(C.ink, 1, 0.08); ctx.restore();
      if (a > 0) { ctx.save(); rr(210, 458, 660, 54, 14); ctx.clip(); for (let i = 0; i < 8; i++) chip(["bet", "spin", "login", "bet"][i % 4], 240 + ((i * 90 + t * 60) % 720), 485, a, i % 2 ? C.card : C.yellow, C.ink, 0, 18); ctx.restore(); }
      chip("QUEUE", 200, 455, a, C.red, "#FFFFFF", -0.05, 22);
      arrow(540, 525, 540, 575, t, a, C.ink2, true, 1.6);
      svc(200, 650, 190, 110, "LOBBY", null, "on", t, a, 111);
      svc(400, 650, 190, 110, "EXTRAS", null, off > 0.5 ? "off" : "on", t, a, 112);
      toggle(400, 740, null, 1 - off, a, 110);
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.lineWidth = 8; ctx.strokeStyle = C.green; ctx.setLineDash([16, 10]); rr(515, 575, 445, 200, 22); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      svc(630, 650, 190, 110, "BETS", null, "on", t, a, 113);
      svc(845, 650, 200, 110, "PAYMENTS", null, "on", t, a, 114);
      chip("MONEY: WALLED OFF", 738, 795, a, C.green, "#FFFFFF", 0.02, 22);
      for (let i = 0; i < 4; i++) server(225 + i * 210, 880, 190, t, i, a, 0);
      check(830, 990, 0.7, C.green, seg(t, Q.alone, Q.alone + 0.3));
      txt("servers alone? no.", 540, 1000, F.ui(700, 30), C.ink, "center", pop(t, Q.alone - 0.3, 0.3));
      stamp("OFF", 300, 980, C.red, seg(t, Q.off11 - 0.1, Q.off11 + 0.2), -0.1, 50);
    },
    // 12: CTA — big-fixture checklist + save chip + comment chip
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4);
      panel(540, 640, 820, 460, "BEFORE YOUR NEXT BIG FIXTURE", -0.015, a, C.ink);
      ["capacity plan", "queue", "extras off-switch", "money walled off"].forEach((s, i) => {
        const x = i % 2 ? 590 : 190, y = 510 + Math.floor(i / 2) * 76;
        stepBadge(i + 1, x, y - 10, true, a);
        txt(s, x + 46, y, F.ui(700, 31), C.ink, "left", a);
      });
      ["retries: backoff + jitter", "payments: idempotency keys", "a named incident commander"].forEach((s, i) => {
        const y = 690 + i * 60, k = seg(t, S.t0 + 0.6 + i * 0.4, S.t0 + 1.0 + i * 0.4);
        check(205, y - 10, 0.5, C.green, k);
        txt(s, 250, y, F.ui(700, 30), C.ink, "left", a);
      });
      const sk = pop(t, Q.save - 0.2, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(sk); ctx.translate(300, 935); ctx.rotate(-0.03); rr(-170, -48, 340, 96, 48); pfill(C.yellow, 1);
      bookmark(-110, 0, 1.2); txt("SAVE THIS", 25, 13, F.ui(700, 36), C.ink, "center"); ctx.restore();
      const wk = pop(t, Q.what - 0.2, 0.4), s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.globalAlpha = clamp(wk); ctx.translate(520, 1035); ctx.rotate(0.015); ctx.scale(s, s); rr(-410, -46, 820, 92, 46); pfill(C.card, 1);
      txt("WHAT WOULD YOU SWITCH OFF FIRST?", 0, 12, F.ui(700, 31), C.red, "center"); ctx.restore();
      txt("18+ · educational, not gambling advice", 750, 930, F.ui(500, 22), C.ink3, "center", a);
    },
    // 13: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 620, 200, "OFF SWITCH", "SURVIVE THE SPIKE", t, p, 70);
      spark(250, 460, 40, t, C.yellow, p); spark(830, 800, 30, t, C.yellow, p);
      const fl = (Math.floor(t * 1.2) % 2) ? 1 : 0;
      toggle(620, 900, "extras", fl, p, 140, 32);
      strip("Follow for one of these every day", 540, 1010, 40, C.ink, C.card, -0.015, seg(t, S.t0 + 0.4, S.t0 + 0.8), F.ui(700, 40));
    }
  ];
  function i18(n) { return n > 1 ? "×" + n + " requests" : "1 request"; }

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
