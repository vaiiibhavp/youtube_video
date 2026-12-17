// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with the creator's Lottie host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1080): one machine diagram that builds up across the reel · paper-strip captions (y ~1215)
// · the host (the creator's Lottie character, bottom centre, from y ~1380 down). Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: Nebraska vs prediction-market apps (news day, 2026-12-27). Illustrative values on screen are labelled "example".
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
  const KICKER = "PREDICTION MARKETS · US";
  const HEAD = [
    ["NEBRASKA VOTED NO.", "NOW IT'S SUING 3 APPS."], ["1 VOTE. 3 LAWSUITS.", "2 WORDS."], ["STEP 1: NOVEMBER.", "VOTERS SAY NO."],
    ["SPORTS BETS IN NEBRASKA:", "IN PERSON. 21+."], ["STEP 2: DEC 11.", "STATE SUES KALSHI."], ["HOW THESE", "APPS WORK."],
    ["THE STATE SAYS:", "THAT'S BETTING."], ["THE TWIST:", "THE APPS SUED FIRST."], ["THE 2 WORDS:", "EVENT CONTRACTS."],
    ["STEP 3: DEC 16.", "STATE SUES BACK."], ["NOT IN THE FIGHT:", "FINANCIAL CONTRACTS."],
    ["VOTERS SAID NO.", "NOW JUDGES DECIDE."], ["USING A PREDICTION APP?", "CHECK YOUR STATE."], ["NEBRASKA VOTED NO.", "NOW IT'S IN COURT."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "cream", "rose", "cream", "cream", "cream", "rose", "cream", "terra"];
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
  Q.voted = wt(0, "voted", 0.1); Q.no0 = wt(0, "no", 0.2); Q.suing = wt(0, "suing", 0.6); Q.three0 = wt(0, "three", 0.75); Q.them = wt(0, "them", 0.9);
  Q.vote1 = wt(1, "vote", 0.3); Q.law1 = wt(1, "lawsuits", 0.5); Q.words1 = wt(1, "words", 0.7); Q.about = wt(1, "about", 0.95);
  Q.rej = wt(2, "rejected", 0.3); Q.two2 = wt(2, "two", 0.4); Q.ballot = wt(2, "ballot", 0.45); Q.ten = wt(2, "ten", 0.9); Q.points = wt(2, "points", 0.95);
  Q.legal3 = wt(3, "legal", 0.3); Q.person = wt(3, "person", 0.45); Q.race = wt(3, "racetrack", 0.6); Q.age = wt(3, "age", 0.85); Q.t21 = wt(3, "twenty", 0.95);
  Q.dec11 = wt(4, "December", 0.25); Q.ag = wt(4, "attorney", 0.45); Q.kalshi = wt(4, "Kalshi", 0.65); Q.pm = wt(4, "prediction", 0.85);
  Q.yesno = wt(5, "yes", 0.2); Q.example = wt(5, "example", 0.45); Q.forty = wt(5, "forty", 0.55); Q.pays = wt(5, "pays", 0.75); Q.dollar = wt(5, "dollar", 0.85); Q.happens = wt(5, "happens", 0.95);
  Q.betting6 = wt(6, "betting", 0.3); Q.young = wt(6, "young", 0.55); Q.eighteen = wt(6, "eighteen", 0.65); Q.college = wt(6, "college", 0.9);
  Q.twist = wt(7, "twist", 0.1); Q.og = wt(7, "OG", 0.35); Q.under = wt(7, "Underdog", 0.55); Q.sued7 = wt(7, "sued", 0.75); Q.first = wt(7, "first", 0.95);
  Q.federal8 = wt(8, "federal", 0.05); Q.event = wt(8, "event", 0.2); Q.cftc = wt(8, "CFTC", 0.35); Q.futures = wt(8, "futures", 0.5); Q.argue = wt(8, "argue", 0.7); Q.state8 = wt(8, "state", 0.8); Q.apply = wt(8, "apply", 0.95);
  Q.later = wt(9, "later", 0.15); Q.back = wt(9, "back", 0.4); Q.sports9 = wt(9, "sports", 0.6); Q.elections = wt(9, "elections", 0.75); Q.awards = wt(9, "awards", 0.95);
  Q.interest = wt(10, "interest", 0.2); Q.commodity = wt(10, "commodity", 0.4); Q.challenging = wt(10, "challenging", 0.8);
  Q.so = lines[11].t0; Q.no11 = wt(11, "no", 0.15); Q.bet11 = wt(11, "bet", 0.6); Q.judges = wt(11, "judges", 0.95);
  Q.using = lines[12].t0; Q.check = wt(12, "Check", 0.3); Q.betor = wt(12, "Bet", 0.6); Q.below = wt(12, "below", 0.95);
  Q.last = lines[13].t0; Q.court13 = wt(13, "court", 0.9);

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 7 && k !== 11 && k !== 13) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 1.0 }); ev(0.25, "pop"); ev(Q.no0, "stamp"); ev(Q.suing, "hit");
  for (let i = 0; i < 3; i++) ev(Q.three0 + i * 0.22, "stamp");
  ev(Q.vote1, "pop"); for (let i = 0; i < 4; i++) ev(Q.law1 + i * 0.18, "tick"); ev(Q.words1, "snap"); ev(Q.about, "alert");
  ev(Q.rej, "pop"); ev(Q.ballot, "drawer"); ev(Q.ten, "stamp");
  ev(Q.legal3, "pop"); ev(Q.person, "tick"); ev(Q.race, "drawer"); ev(Q.t21, "stamp");
  ev(Q.dec11, "pop"); ev(Q.ag, "drawer"); ev(Q.kalshi, "hit");
  ev(Q.yesno, "pop"); ev(Q.forty, "tick"); ev(Q.pays, "grains", { dur: 0.8 }); ev(Q.dollar, "chime");
  ev(Q.betting6, "stamp"); ev(Q.eighteen, "alert"); ev(Q.college, "tick");
  ev(lines[7].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.twist, "hit"); ev(Q.og, "pop"); ev(Q.under, "pop"); ev(Q.first, "stamp");
  ev(Q.event, "snap"); ev(Q.cftc, "lock"); ev(Q.argue, "tick"); ev(Q.apply, "alarm");
  ev(Q.back, "hit"); ev(Q.sports9, "tick"); ev(Q.elections, "tick"); ev(Q.awards, "tick");
  ev(Q.interest, "pop"); ev(Q.commodity, "pop"); ev(Q.challenging, "chime");
  ev(lines[11].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.bet11, "snap"); ev(Q.judges, "chime");
  ev(Q.check, "snap"); ev(Q.betor, "pop");
  ev(Q.last, "whoosh"); ev(Q.court13, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [Q.suing, Q.eighteen, Q.first];   // red "surprise" ticks around the host's head
  const QUESTION = [[Q.interest - 0.1, Q.challenging - 0.3], [Q.using - 0.1, Q.check - 0.2], [Q.betor - 0.1, lines[12].t1 + 0.2]];   // "Contracts on…?" / "Using a prediction app?" / "Bet or derivative?"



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
  const SLOT_X = [195, 425, 655, 885], SLOTS = [["NOV", "voters: no"], ["DEC 11", "sues Kalshi"], ["DEC 14", "apps sue"], ["DEC 16", "sues back"]];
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
  const APPS = [["KALSHI", C.blue], ["OG.COM", C.teal], ["UNDERDOG", C.amber]];

  // ---------- scenes (one per voice line) ----------
  const scenes = [
    // 0: hook — the ballot says NO; three app cards get SUED stamps
    (t, S) => {
      const bk = 1;
      ballot(300, 680, 400, 520, -0.04, ["ONLINE SPORTS", "BETTING?"], seg(t, 0.15, 0.6), bk, 1);
      chip("NEBRASKA", 300, 975, 1, C.ink, C.yellow, -0.03, 30);
      stamp("VOTED NO", 300, 690, C.red, seg(t, Q.no0 - 0.05, Q.no0 + 0.25), -0.12, 56);
      APPS.forEach(([n, col], i) => {
        const y = 520 + i * 170, k = Math.max(0.6, pop(t, 0.35 + i * 0.15, 0.3));
        app(770, y, n, col, t, k, 0.02 * (i - 1), i);
        stamp("SUED", 840, y + 20, C.red, seg(t, Q.three0 + i * 0.22 - 0.05, Q.three0 + i * 0.22 + 0.2), -0.1, 40);
      });
      arrow(510, 700, 620, 700, t, seg(t, Q.suing - 0.3, Q.suing), C.red, true, 1.5);
      chip("3 lawsuits", 770, 1030, pop(t, Q.them - 0.3, 0.3), C.red, "#FFFFFF", 0.03, 30);
    },
    // 1: promise — the case timeline pops in greyed with "?", plus "1 vote / 3 lawsuits / 2 words"
    (t, S) => {
      slots(t, 450, -1, 1, [0, 1, 2, 3].map((i) => pop(t, S.t0 + 0.1 + i * 0.2, 0.3)), true);
      const e1 = pop(t, S.t0 + 0.15, 0.3), vk = Math.max(0.45 * e1, pop(t, Q.vote1 - 0.3, 0.3)), lk = Math.max(0.45 * e1, pop(t, Q.law1 - 0.3, 0.3)), wk = Math.max(0.45 * e1, pop(t, Q.words1 - 0.3, 0.35));
      seal(220, 680, 105, "1", "VOTE", t, vk, 90);
      seal(470, 680, 105, "3", "LAWSUITS", t, lk, 90);
      ctx.save(); ctx.translate(...boil(t, 12, 2)); ctx.globalAlpha = clamp(wk);
      ctx.setLineDash([18, 12]); ctx.lineWidth = 6; ctx.strokeStyle = C.red; rr(600, 590, 360, 190, 24); ctx.stroke(); ctx.setLineDash([]);
      txt("2 WORDS", 780, 660, F.title(52), C.red, "center");
      ctx.restore();
      tile("?", 720, 730, 70, -0.08, wk); tile("?", 840, 730, 70, 0.07, wk);
      strip("which court decides?", 540, 900, 36, "#FFFFFF", C.ink, -0.02, pop(t, Q.about - 0.4, 0.3), F.ui(700, 36));
      court(250, 1010, 150, "STATE", null, t, pop(t, Q.about - 0.2, 0.3), false, 1);
      court(830, 1010, 150, "FEDERAL", null, t, pop(t, Q.about - 0.1, 0.3), false, 2);
    },
    // 2: step 1 — two ballot measures, both NO, by nearly ten points
    (t, S) => {
      slots(t, 430, 0, 1);
      const a = pop(t, S.t0 + 0.1, 0.35), bk = pop(t, Q.two2 - 0.3, 0.35);
      ballot(230, 720, 280, 400, -0.05, ["INITIATIVE", "440"], seg(t, Q.rej, Q.rej + 0.4), a, 2);
      ballot(500, 730, 280, 400, 0.04, ["INITIATIVE", "441"], seg(t, Q.rej + 0.3, Q.rej + 0.7), Math.max(0.4 * a, bk), 3);
      const vk = seg(t, Q.ballot, Q.ten);
      vbar(760, 620, 200, 0.9 * vk, "NO", C.red, a);
      vbar(760, 700, 200, 0.74 * vk, "YES", C.ink3, a);
      txt("both measures", 860, 780, F.ui(700, 26), C.ink2, "center", a);
      seal(830, 880, 95, "~10", "POINTS", t, pop(t, Q.ten - 0.3, 0.3), 70);
      SRC("Nebraska Attorney General · Gaming.net", 540, 1050, pop(t, Q.ten - 0.2, 0.3));
    },
    // 3: the rule — no online sports bets; in person at a licensed racetrack; 21+
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), pk = pop(t, Q.person - 0.3, 0.3), rk = Math.max(0.5 * a, pop(t, Q.race - 0.3, 0.35));
      phone(210, 680, 230, 400, -0.05, a, (w, h) => {
        txt("ONLINE", 0, -h / 2 + 80, F.ui(700, 26), C.ink2, "center");
        rr(-w / 2 + 22, -60, w - 44, 70, 16); pfill(C.ink3, 0.3, 0.05); txt("BET", 0, -14, F.ui(700, 30), "#FFFFFF", "center");
      });
      cross(210, 680, 90, seg(t, Q.legal3, Q.legal3 + 0.3));
      ctx.save(); ctx.translate(...boil(t, 31, 1.2)); panel(600, 690, 340, 380, "LICENSED RACETRACK", 0.02, rk, C.green); ctx.restore();
      ctx.save(); ctx.globalAlpha = clamp(rk); ctx.strokeStyle = C.ink2; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(600, 720, 120, 60, 0, 0, 7); ctx.stroke();
      const an = t * 2.4; ctx.beginPath(); ctx.arc(600 + Math.cos(an) * 120, 720 + Math.sin(an) * 60, 14, 0, 7); pfill(C.red, 0.3); ctx.restore();
      chip("in person only", 600, 840, pk, C.yellow, C.ink, -0.02, 28);
      check(760, 560, 0.6, C.green, pk);
      seal(880, 920, 95, "21+", "MIN AGE", t, pop(t, Q.age - 0.2, 0.3), 70);
      SRC("Nebraska Attorney General · WRAL / Optimist", 470, 1050, pop(t, Q.t21 - 0.3, 0.3));
    },
    // 4: step 2 — Dec 11: the attorney general sues Kalshi in state court
    (t, S) => {
      slots(t, 430, 1, 1);
      const a = pop(t, S.t0 + 0.1, 0.35), gk = Math.max(0.6 * a, pop(t, Q.ag - 0.3, 0.35)), kk = Math.max(0.45 * a, pop(t, Q.kalshi - 0.3, 0.35));
      ctx.save(); ctx.translate(...boil(t, 41, 1.2)); panel(250, 690, 330, 230, "STATE OF NEBRASKA", -0.03, gk, C.ink); ctx.restore();
      txt("Attorney", 250, 740, F.title(42), C.ink, "center", gk); txt("General", 250, 785, F.title(42), C.ink, "center", gk);
      arrow(425, 690, 570, 690, t, kk, C.red, true, 1.4);
      app(770, 690, "KALSHI", C.blue, t, kk, 0.02, 0, 300);
      stamp("SUED", 860, 720, C.red, seg(t, Q.kalshi, Q.kalshi + 0.3), -0.1, 40);
      court(540, 960, 170, "STATE COURT", "Lancaster County", t, Math.max(0.45 * a, pop(t, Q.pm - 0.4, 0.3)), false, 3);
      SRC("Nebraska Attorney General · Defirate", 540, 1088, pop(t, Q.dec11 - 0.2, 0.3));
    },
    // 5: how the apps work — a yes/no contract; the state's example: 40-cent Yes pays $1 if it happens
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), ek = pop(t, Q.forty - 0.3, 0.3), pk = seg(t, Q.pays - 0.2, Q.dollar + 0.2);
      phone(250, 720, 300, 540, -0.03, a, (w, h) => {
        txt("Will the team win?", 0, -h / 2 + 90, F.ui(700, 24), C.ink, "center");
        rr(-w / 2 + 20, -100, w - 40, 90, 16); pfill(C.green, 0.3, 0.05); txt("YES  40¢", 0, -42, F.ui(700, 34), "#FFFFFF", "center");
        rr(-w / 2 + 20, 10, w - 40, 90, 16); pfill(C.red, 0.3, 0.05); txt("NO  60¢", 0, 68, F.ui(700, 34), "#FFFFFF", "center");
        txt("example", 0, 160, F.ui(600, 20), C.ink2, "center");
      });
      coin(520, 640, 52, "40¢", C.yellow, C.ink, ek);
      arrow(580, 640, 740, 640, t, ek, C.ink2, true, 1.2);
      coin(830, 640, 70 * (1 + 0.1 * Math.sin(Math.floor(t * 12))), "$1", C.green, "#FFFFFF", pop(t, Q.dollar - 0.3, 0.3));
      txt("if it happens", 830, 750, F.ui(700, 28), C.ink, "center", pop(t, Q.happens - 0.4, 0.3));
      coin(830, 880, 46, "$0", C.card2, C.ink3, pk);
      txt("if it doesn't", 830, 960, F.ui(700, 26), C.ink2, "center", pk);
      chip("the state's example", 520, 540, pop(t, Q.example - 0.3, 0.3), C.ink, C.yellow, -0.03, 26);
      SRC("Nebraska complaints, via WRAL / Optimist · Gaming.net", 500, 1060, pop(t, Q.example - 0.2, 0.3));
    },
    // 6: the state says that's betting — 18 on the app vs 21 under the law; Nebraska college games
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), yk = pop(t, Q.young - 0.3, 0.3), ck = pop(t, Q.college - 0.3, 0.3);
      stamp("SPORTS BETTING", 540, 545, C.red, seg(t, Q.betting6 - 0.2, Q.betting6 + 0.1), -0.04, 60);
      ctx.save(); ctx.translate(...boil(t, 61, 1.2)); panel(290, 790, 360, 300, "ON THE APPS", -0.03, yk, C.red); ctx.restore();
      title("18", 290, 900, 160, C.red, "center", yk);
      ctx.save(); ctx.translate(...boil(t, 62, 1.2)); panel(720, 790, 360, 300, "NEBRASKA LAW", 0.03, a, C.green); ctx.restore();
      title("21", 720, 900, 160, C.yellow, "center", a);
      chip("even Nebraska college games", 470, 985, ck, C.yellow, C.ink, 0.02, 30);
      SRC("Nebraska Attorney General · Gaming Intelligence", 470, 1055, yk);
    },
    // 7: the turn — OG.com and Underdog sue first, in federal court (Dec 14)
    (t, S) => {
      slots(t, 430, 2, 1);
      const ok = pop(t, Q.og - 0.3, 0.35), uk = pop(t, Q.under - 0.3, 0.35);
      app(260, 640, "OG.COM", C.teal, t, Math.max(0.4, ok), -0.03, 1);
      app(260, 810, "UNDERDOG", C.amber, t, Math.max(0.4, uk), 0.03, 2);
      arrow(400, 640, 590, 720, t, ok, C.red, true, 1.4);
      arrow(400, 810, 590, 760, t + 0.4, uk, C.red, true, 1.4);
      court(760, 740, 260, "FEDERAL COURT", "vs. the state", t, pop(t, Q.sued7 - 0.4, 0.35), true, 4);
      stamp("SUED FIRST", 540, 1010, C.red, seg(t, Q.first - 0.1, Q.first + 0.2), -0.05, 52);
      SRC("Nebraska Attorney General · KLKN-TV", 540, 1085, pop(t, Q.og - 0.2, 0.3));
    },
    // 8: the two words — EVENT CONTRACTS; the CFTC on top, state gambling law below, crossed (their argument)
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35), ek = pop(t, Q.event - 0.3, 0.35), fk = Math.max(0.45 * a, pop(t, Q.cftc - 0.3, 0.35)), sk = Math.max(0.4 * a, pop(t, Q.state8 - 0.4, 0.35));
      "EVENT".split("").forEach((c, i) => tile(c, 230 + i * 82, 470, 74, (rnd(i) - 0.5) * 0.15, pop(t, Q.event - 0.3 + i * 0.05, 0.3)));
      "CONTRACTS".split("").forEach((c, i) => tile(c, 210 + i * 75, 560, 68, (rnd(i + 9) - 0.5) * 0.15, pop(t, Q.event - 0.1 + i * 0.04, 0.3)));
      ctx.save(); ctx.translate(...boil(t, 81, 1.2)); panel(400, 730, 560, 150, "FEDERAL", -0.01, fk, C.teal); ctx.restore();
      txt("CFTC · futures regulator", 400, 790, F.ui(700, 32), C.ink, "center", fk);
      ctx.save(); ctx.translate(...boil(t, 82, 1.2)); panel(400, 940, 560, 130, "STATE", 0.01, sk, C.ink2); ctx.restore();
      txt("gambling law", 400, 990, F.ui(700, 32), C.ink, "center", sk);
      cross(400, 960, 120, seg(t, Q.apply - 0.2, Q.apply + 0.1));
      chip("their argument", 820, 840, pop(t, Q.argue - 0.3, 0.3), C.yellow, C.ink, 0.05, 30);
      arrow(800, 880, 720, 940, t, pop(t, Q.argue - 0.3, 0.3), C.ink2, false);
      SRC("Gaming.net · Defirate", 820, 1060, fk);
    },
    // 9: step 3 — Dec 16: the state sues them back, in state court; three topics
    (t, S) => {
      slots(t, 430, 3, 1);
      const bk = Math.max(0.45 * pop(t, S.t0 + 0.2, 0.3), pop(t, Q.back - 0.4, 0.35));
      court(260, 720, 230, "STATE COURT", "Nebraska sues", t, pop(t, S.t0 + 0.2, 0.35), true, 5);
      app(760, 620, "OG.COM", C.teal, t, bk, 0.02, 3);
      app(760, 780, "UNDERDOG", C.amber, t, bk, -0.02, 4);
      arrow(400, 680, 620, 620, t, bk, C.red, true, 1.4);
      arrow(400, 740, 620, 780, t + 0.4, bk, C.red, true, 1.4);
      [["sports", Q.sports9], ["elections", Q.elections], ["entertainment awards", Q.awards]].forEach(([s, q], i) => chip(s, [210, 430, 720][i], 950, pop(t, q - 0.3, 0.3), i === 0 ? C.red : C.card, i === 0 ? "#FFFFFF" : C.ink, (rnd(i) - 0.5) * 0.08, 32));
      strip("3 state lawsuits in under a week", 540, 1030, 28, "#FFFFFF", C.ink, -0.01, pop(t, Q.later - 0.2, 0.3), F.ui(700, 28));
      SRC("Nebraska Attorney General · WRAL / Optimist", 540, 1085, pop(t, Q.later - 0.2, 0.3));
    },
    // 10: what isn't challenged — financial contracts stay out of the fight
    (t, S) => {
      const a = pop(t, S.t0 + 0.1, 0.35);
      ctx.save(); ctx.translate(...boil(t, 101, 1.2)); panel(290, 720, 380, 470, "CHALLENGED", -0.02, a, C.red); ctx.restore();
      ["sports", "elections", "awards"].forEach((s, i) => { txt(s, 280, 610 + i * 100, F.ui(700, 38), C.ink, "center", a); xmark(420, 600 + i * 100, 18, seg(t, S.t0 + 0.3 + i * 0.15, S.t0 + 0.6 + i * 0.15)); });
      const nk = pop(t, Q.interest - 0.3, 0.35);
      ctx.save(); ctx.translate(...boil(t, 102, 1.2)); panel(740, 720, 420, 470, "NOT CHALLENGED", 0.02, nk, C.green); ctx.restore();
      [["interest rates", Q.interest], ["inflation", Q.interest + 0.4], ["commodity prices", Q.commodity]].forEach(([s, q], i) => { const k = pop(t, q - 0.2, 0.3); txt(s, 720, 610 + i * 100, F.ui(700, 34), C.ink, "center", k); check(900, 600 + i * 100, 0.4, C.green, k); });
      stamp("LEFT ALONE", 740, 1010, C.green, seg(t, Q.challenging - 0.1, Q.challenging + 0.2), -0.05, 44);
      SRC("Nebraska Attorney General · Gaming.net", 300, 1030, nk);
    },
    // 11: verdict — the scales swing between BET and DERIVATIVE; the NO ballot sits by
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4), bk = pop(t, Q.bet11 - 0.3, 0.35);
      ballot(200, 560, 200, 280, -0.06, ["NEBRASKA", "VOTE"], 1, a, 4);
      stamp("NO", 200, 600, C.red, a, -0.12, 60);
      const tilt = Math.sin(t * 1.6) * 0.9;
      scales(610, 780, 0.95, tilt, "BET?", "DERIVATIVE?", bk);
      strip("judges decide", 620, 1010, 38, "#FFFFFF", C.red, -0.02, pop(t, Q.judges - 0.4, 0.3), F.ui(700, 38));
      
    },
    // 12: CTA — check the app's rules for your state + comment chip
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4);
      phone(270, 700, 300, 520, -0.03, a, (w, h) => {
        txt("APP RULES", 0, -h / 2 + 84, F.ui(700, 26), C.ink2, "center");
        ["your state", "your age", "how it settles"].forEach((s, i) => {
          rr(-w / 2 + 20, -100 + i * 90, w - 40, 70, 14); pfill(C.card, 0.3, 0.04);
          txt(s, -w / 2 + 40, -56 + i * 90, F.ui(700, 24), C.ink, "left");
          check(w / 2 - 50, -66 + i * 90, 0.35, C.green, seg(t, Q.check + i * 0.3, Q.check + 0.3 + i * 0.3));
        });
      });
      chip("CHECK YOUR STATE", 700, 600, Math.max(0.5 * a, pop(t, Q.check - 0.3, 0.3)), C.yellow, C.ink, 0.03, 40);
      const s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.translate(690, 820); ctx.scale(s, s); bubble(0, 0, 420, "BET OR DERIVATIVE?", C.card, Math.max(0.4 * a, pop(t, Q.betor - 0.2, 0.4))); ctx.restore();
      txt("tell me below", 690, 910, F.ui(700, 28), C.ink2, "center", pop(t, Q.below - 0.4, 0.3));
      txt("18+ · educational, not gambling advice", 500, 1060, F.ui(500, 24), C.ink3, "center", a);
    },
    // 13: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 610, 200, "VOTED NO", "NOW IT'S IN COURT", t, p, 70);
      spark(250, 450, 40, t, C.yellow, p); spark(830, 790, 30, t, C.yellow, p);
      scales(540, 930, 0.32, Math.sin(t * 1.6) * 0.9, "BET?", "DERIV.?", p);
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
