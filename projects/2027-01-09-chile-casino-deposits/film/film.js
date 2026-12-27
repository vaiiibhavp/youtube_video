// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look. No character or presenter: the diagrams and props carry the story.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1400): the diagrams and props · paper-strip captions (y ~1510) · y 1600-1920 stays clear for the app's own buttons.
// Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: Chile's Law 21.866 cuts off payments to unlicensed betting sites: website blocks, the 7995 shop code, the label problem, balances.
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
  const KICKER = "CASINO PAYMENTS";
  const HEAD = [
    ["CHILE CUT OFF", "CASINO DEPOSITS"], ["HOW A BANK SEES A BET", "AND WHAT IT MISSES"], ["THE OLD WAY:", "BLOCK THE WEBSITE"],
    ["NEW NAME, SAME SITE", "SO CUT THE PAYMENT"], ["THE NEW LAW:", "NO MONEY FOR BETS"], ["FOREIGN LICENCE?", "NOT ENOUGH"],
    ["HOW A BANK SPOTS A BET", "CODE 7995"], ["THE WEAK SPOT:", "IT'S JUST A LABEL"], ["THE PAYMENT BAN", "STOPS AT THE BORDER"],
    ["STILL, IT MOVED FAST", "GONE THE SAME DAY"], ["MONEY ALREADY INSIDE?", "THE LAW DOESN'T SAY"], ["CUT THE MONEY", "IF THE LABEL IS HONEST"],
    ["MONEY ON A SITE?", "DO THESE 3 THINGS"], ["FIRST THE WEBSITE", "NOW THE MONEY"]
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
  const Q = {};
  Q.cut0 = wt(0, "cut"); Q.web0 = wt(0, "website"); Q.money0 = wt(0, "money");
  Q.bet1 = wt(1, "bet"); Q.slips = wt(1, "slips"); Q.balance1 = wt(1, "balance");
  Q.sept = wt(2, "September"); Q.b42 = wt(2, "42"); Q.three2 = wt(2, "Three"); Q.weeks = wt(2, "weeks"); Q.b37 = wt(2, "37");
  Q.under = wt(3, "under"); Q.name3 = wt(3, "new"); Q.law3 = wt(3, "law"); Q.pay3 = wt(3, "payment");
  Q.day4 = wt(4, "day"); Q.banks = wt(4, "Banks"); Q.issuers = wt(4, "issuers"); Q.companies = wt(4, "companies"); Q.cant4 = wt(4, "can't"); Q.auth = wt(4, "authorised");
  Q.enough = wt(5, "enough"); Q.allows = wt(5, "allows"); Q.lott = wt(5, "lotteries"); Q.stay = wt(5, "stay");
  Q.card6 = wt(6, "card"); Q.code6 = wt(6, "code"); Q.c7995 = wt(6, "7995"); Q.gambling = wt(6, "gambling"); Q.reads = wt(6, "reads"); Q.no6 = wt(6, "no");
  Q.label7 = wt(7, "label"); Q.filed = wt(7, "filed"); Q.different = wt(7, "different"); Q.sees = wt(7, "sees"); Q.shop7 = wt(7, "shop");
  Q.chile8 = wt(8, "Chile."); Q.head8 = wt(8, "head"); Q.logos = wt(8, "logos"); Q.intl = wt(8, "international");
  Q.betano = wt(9, "Betano"); Q.stopped = wt(9, "stopped"); Q.day9 = wt(9, "day"); Q.company = wt(9, "company"); Q.cut9 = wt(9, "cut");
  Q.already = wt(10, "already"); Q.say10 = wt(10, "say."); Q.betano10 = wt(10, "Betano"); Q.withdraw = wt(10, "refunded"); Q.other = wt(10, "still"); Q.check10 = wt(10, "Ask");
  Q.harder = wt(11, "harder"); Q.web11 = wt(11, "website"); Q.label11 = wt(11, "label"); Q.honest = wt(11, "honest");
  Q.save12 = wt(12, "Save"); Q.receipts = wt(12, "receipts"); Q.ask12 = wt(12, "ask"); Q.send12 = wt(12, "Send");
  Q.last = lines[13].t0; Q.money13 = wt(13, "money", 0.8);

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && ![7, 11, 13].includes(k)) ev(sceneStart(k), "whoosh"); });
  ev(0.02, "grains", { dur: 0.4 }); ev(Q.cut0, "snap"); ev(Q.money0, "stamp");
  ev(Q.bet1, "pop"); ev(Q.slips, "pop"); ev(Q.balance1, "drawer");
  ev(Q.b42, "stamp"); ev(Q.b37, "stamp");
  ev(Q.name3, "pop"); ev(Q.pay3, "snap");
  ev(Q.day4, "stamp"); ev(Q.banks, "tick"); ev(Q.issuers, "tick"); ev(Q.companies, "tick"); ev(Q.cant4, "lock"); ev(Q.auth, "stamp");
  ev(Q.enough, "stamp"); ev(Q.lott, "pop"); ev(Q.stay, "chime");
  ev(Q.code6, "drawer"); ev(Q.c7995, "lock"); ev(Q.no6, "stamp");
  ev(lines[7].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[7].t0, "hit"); ev(Q.filed, "drawer"); ev(Q.shop7, "alert");
  ev(Q.chile8, "stamp"); ev(Q.logos, "tick"); ev(Q.intl, "pop");
  ev(Q.stopped, "drain"); ev(Q.day9, "stamp"); ev(Q.cut9, "snap");
  ev(Q.say10, "stamp"); ev(Q.withdraw, "chime"); ev(Q.check10, "tick");
  ev(lines[11].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[11].t0, "hit"); ev(Q.harder, "snap"); ev(Q.honest, "chime");
  ev(Q.save12, "tick"); ev(Q.receipts, "tick"); ev(Q.ask12, "tick"); ev(Q.send12, "pop");
  ev(Q.last, "whoosh"); ev(Q.money13, "chord");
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
  // ---------- shared props: slot symbols, record, wallet, lens ----------
  const SYM = [["7", C.red], ["BAR", C.ink], ["★", C.amber], ["◆", C.blue], ["♣", C.green], ["7", C.red]];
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
  function lens(cx, cy, r, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.save(); ctx.rotate(0.75); rr(r, -15, r * 1.2, 30, 12); pfill(C.ink2, 0.8); ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = "rgba(255,255,255,0.22)"; ctx.fill(); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  // ---------- props for this reel: casino site, bank, payment card, money pipe, scissors, tag, shirt ----------
  // a generic casino web page in a browser window. lights 0..1 dims it; shut 0..1 lowers a shutter over it
  function site(cx, cy, w, h, url, t, a = 1, o = {}) {
    if (a <= 0) return;
    const lit = o.lit === undefined ? 1 : o.lit, bar = Math.max(44, h * 0.15);
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 600 + w + cy, 1.4)); ctx.rotate(o.rot || 0);
    rr(-w / 2, -h / 2, w, h, 18); pfill(lit > 0.5 ? "#3B2350" : C.ink3, 1.1, 0.06);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, bar, [18, 18, 0, 0]); pfill(C.card, 0, 0.05);
    [C.red, C.amber, C.green].forEach((c, i) => { ctx.beginPath(); ctx.arc(-w / 2 + 24 + i * 24, -h / 2 + bar / 2, 8, 0, 7); ctx.fillStyle = c; ctx.fill(); });
    rr(-w / 2 + 100, -h / 2 + bar * 0.18, w - 124, bar * 0.64, bar * 0.3); ctx.fillStyle = C.creamDk; ctx.fill();
    let up = Math.round(bar * 0.46); while (up > 14 && measure(url, F.ui(700, up)) > w - 150) up--;
    txt(url, -w / 2 + 116, -h / 2 + bar * 0.66, F.ui(700, up), C.ink, "left");
    const by = -h / 2 + bar, bh = h - bar;
    ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, by, w, bh, [0, 0, 18, 18]); ctx.clip();
    txt(o.name || "CASINO", 0, by + bh * 0.3, F.title(Math.round(Math.min(bh * 0.26, w * 0.15))), lit > 0.5 ? C.yellow : C.creamDk, "center");
    for (let i = 0; i < 3; i++) { const s = Math.min(bh * 0.42, w * 0.22), x = (i - 1) * s * 1.18, y = by + bh * 0.64;
      rr(x - s / 2, y - s / 2, s, s, 10); ctx.fillStyle = lit > 0.5 ? C.card : C.creamDk; ctx.fill();
      const id = lit > 0.5 ? Math.floor(t * 5 + i * 1.7) % SYM.length : 0; txt(SYM[id][0], x, y + s * 0.24, F.title(Math.round(SYM[id][0] === "BAR" ? s * 0.42 : s * 0.62)), lit > 0.5 ? SYM[id][1] : C.ink3, "center"); }
    const n = Math.floor(w / 46); for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(-w / 2 + 24 + i * 46, h / 2 - 15, 7, 0, 7); ctx.fillStyle = lit > 0.5 && (Math.floor(t * 6) + i) % 2 ? C.yellow : "rgba(255,255,255,0.25)"; ctx.fill(); }
    if (o.shut > 0) { const sh = bh * clamp(o.shut), sl = 34; ctx.fillStyle = "#8D8479"; ctx.fillRect(-w / 2, by, w, sh); ctx.fillStyle = "rgba(0,0,0,0.18)"; for (let y = sh; y > 0; y -= sl) ctx.fillRect(-w / 2, by + y - 6, w, 6); ctx.fillStyle = C.ink; ctx.fillRect(-w / 2, by + sh - 12, w, 12); }
    ctx.restore(); ctx.restore();
  }
  // bank building
  function bank(cx, cy, w, t, a = 1, label = "BANK", col = C.teal) {
    if (a <= 0) return;
    const h = w * 0.86;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 640 + cx, 1.3));
    rr(-w * 0.44, -h * 0.22, w * 0.88, h * 0.56, 4); pfill(C.card2, 0.8);
    for (let i = 0; i < 4; i++) { rr(-w * 0.38 + i * w * 0.213, -h * 0.2, w * 0.12, h * 0.52, 6); pfill(C.card, 0.7); }
    rr(-w * 0.5, h * 0.33, w, h * 0.13, 6); pfill(col, 0.9);
    poly([[-w * 0.54, -h * 0.2], [0, -h * 0.52], [w * 0.54, -h * 0.2]]); pfill(col, 1);
    txt(label, 0, -h * 0.245, F.title(Math.round(w * 0.125)), "#FFFFFF", "center");
    ctx.restore();
  }
  // payment card (generic). intl adds a turning globe
  function pay(cx, cy, w, t, a = 1, rot = 0, col = C.blue, label = "PAYMENT CARD", intl = false) {
    if (a <= 0) return;
    const h = w * 0.62;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 660 + w, 1.3)); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, w * 0.06); pfill(col, 1.1);
    rr(-w * 0.42, -h * 0.16, w * 0.15, h * 0.2, 6); pfill(C.yellow, 0.2);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(-w * 0.4 + i * w * 0.205 + j * w * 0.036, h * 0.2, w * 0.012, 0, 7); ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.fill(); }
    let p = Math.round(w * 0.085); while (p > 14 && measure(label, F.ui(700, p)) > w * (intl ? 0.62 : 0.84)) p--;
    txt(label, -w * 0.42, -h * 0.27, F.ui(700, p), "#FFFFFF", "left");
    if (intl) { ctx.save(); ctx.translate(w * 0.32, -h * 0.17); ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 4; const r = w * 0.11; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke(); const e = Math.abs(Math.sin(Math.floor(t * 12) / 12 * 1.6)); [e, 1 - e].forEach((k) => { ctx.beginPath(); ctx.ellipse(0, 0, r * k, r, 0, 0, 7); ctx.stroke(); }); ctx.restore(); }
    ctx.restore();
  }
  // a money pipe with coins riding through; cut = 0..1 opens a gap at u=g and coins fall out of the open end
  function pipe(x0, y0, x1, y1, t, cut = 0, a = 1, g = 0.5, r = 34) {
    if (a <= 0) return;
    const L = Math.hypot(x1 - x0, y1 - y0), an = Math.atan2(y1 - y0, x1 - x0), gap = 46 * clamp(cut);
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x0, y0); ctx.rotate(an);
    const part = (s, e, tilt, px) => { ctx.save(); ctx.translate(px, 0); ctx.rotate(tilt); ctx.translate(-px, 0); ctx.beginPath(); ctx.rect(s, -r, e - s, r * 2); pfill(C.teal, 0.9); ctx.fillStyle = "rgba(255,255,255,0.22)"; ctx.fillRect(s, -r + 8, e - s, 10); ctx.restore(); };
    const m = L * g;
    if (cut > 0) { part(0, m - gap, 0.05 * cut, 0); part(m + gap, L, -0.05 * cut, L); } else part(0, L, 0, 0);
    const n = Math.max(2, Math.floor(L / 95));
    for (let i = 0; i < n; i++) { const u = (t * 0.75 + i / n) % 1; if (cut > 0 && u * L > m - gap - 6) continue; coinFlat(u * L, 0, r * 0.74, 1); }
    ctx.restore();
    if (cut > 0) for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; const px = x0 + Math.cos(an) * (m - gap) + 14 + u * 26, py = y0 + Math.sin(an) * (m - gap) + u * u * 230; ctx.save(); ctx.globalAlpha *= clamp(a) * clamp((1 - u) * 3); coinFlat(px, py, r * 0.74, 1); ctx.restore(); }
  }
  function coinFlat(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); pfill(C.yellow, 0.4, 0.05); txt("$", x, y + r * 0.42, F.ui(700, Math.round(r * 1.2)), C.ink, "center"); }
  // paper scissors, pointing left-down; open 0..1
  function scissors(cx, cy, s, rot, open, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
    [1, -1].forEach((d) => { ctx.save(); ctx.rotate(d * lerp(0.05, 0.42, open));
      poly([[-7, 20], [-13 * d - 3, -150], [9, -166], [13, 20]]); pfill("#D8D3CB", 0.9, 0.06);
      ctx.beginPath(); ctx.arc(d * -20, 74, 40, 0, 7); ctx.lineWidth = 19; ctx.strokeStyle = C.red; ctx.stroke(); rr(-9, 6, 18, 38, 6); pfill(C.red, 0.4); ctx.restore(); });
    ctx.beginPath(); ctx.arc(0, 8, 9, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
  }
  // a string tag (the shop code)
  function tag(cx, cy, w, big, small, t, a = 1, rot = 0, col = "#FFF7D6", ink = C.red) {
    if (a <= 0) return;
    const h = w * 0.5;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy - h * 0.5); ctx.rotate(rot + 0.03 * Math.sin(Math.floor(t * 12) * 0.35)); ctx.translate(0, h * 0.5);
    ctx.strokeStyle = C.ink2; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-w * 0.42, -h * 0.02); ctx.quadraticCurveTo(-w * 0.55, -h * 0.5, -w * 0.3, -h * 0.8); ctx.stroke();
    poly([[-w * 0.5, 0], [-w * 0.36, -h / 2], [w * 0.5, -h / 2], [w * 0.5, h / 2], [-w * 0.36, h / 2]]); pfill(col, 1);
    ctx.beginPath(); ctx.arc(-w * 0.4, 0, w * 0.028, 0, 7); ctx.fillStyle = C.ink2; ctx.fill();
    let p = Math.round(w * 0.24); while (p > 20 && measure(big, F.title(p)) > w * 0.76) p--;
    txt(big, w * 0.06, h * 0.12, F.title(p), ink, "center"); txt(small, w * 0.06, h * 0.36, F.ui(700, Math.round(w * 0.075)), C.ink, "center");
    ctx.restore();
  }
  // football shirt with a generic betting logo
  function shirt(cx, cy, w, t, a = 1, lk = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 690, 1.5)); ctx.scale(w / 200, w / 200);
    poly([[-34, -92], [-62, -84], [-100, -40], [-72, -12], [-56, -28], [-56, 92], [56, 92], [56, -28], [72, -12], [100, -40], [62, -84], [34, -92], [14, -76], [-14, -76]]); pfill(C.red, 0.7);
    ctx.fillStyle = "rgba(255,255,255,0.25)"; [-34, 22].forEach((x) => ctx.fillRect(x, -70, 12, 162));
    if (lk > 0) { ctx.save(); ctx.translate(0, -4); ctx.scale(lerp(1.7, 1, backOut(lk)), lerp(1.7, 1, backOut(lk))); ctx.globalAlpha *= clamp(lk * 2); rr(-48, -20, 96, 40, 6); pfill(C.yellow, 0.4); txt("BET LOGO", 0, 8, F.title(22), C.ink, "center"); ctx.restore(); }
    ctx.restore();
  }
  // a small blocked-address chip
  function addr(x, y, w, k, hit, t, seed) {
    if (k <= 0) return;
    const h = w * 0.62, s = lerp(0.5, 1, backOut(k));
    ctx.save(); ctx.globalAlpha *= clamp(k * 2); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate((rnd(seed) - 0.5) * 0.08);
    rr(-w / 2, -h / 2, w, h, 7); pfill(C.card, 0.5, 0.05); ctx.fillStyle = "#3B2350"; ctx.fillRect(-w / 2 + 6, -h / 2 + 18, w - 12, h - 24);
    [C.red, C.amber, C.green].forEach((c, i) => { ctx.beginPath(); ctx.arc(-w / 2 + 12 + i * 11, -h / 2 + 10, 3.6, 0, 7); ctx.fillStyle = c; ctx.fill(); });
    ctx.restore(); if (hit > 0) xs(x, y + 3, w * 0.36, hit);
  }
  // a thin red X for small props
  function xs(x, y, s, k) { ctx.save(); ctx.globalAlpha *= clamp(k * 2); ctx.strokeStyle = C.red; ctx.lineWidth = Math.max(8, s * 0.3); ctx.lineCap = "round"; const e = s * lerp(1.4, 0.8, clamp(k)); ctx.beginPath(); ctx.moveTo(x - e, y - e); ctx.lineTo(x + e, y + e); ctx.moveTo(x + e, y - e); ctx.lineTo(x - e, y + e); ctx.stroke(); ctx.restore(); }
  const out = (k) => clamp(1 - k * 3);   // an opening prop leaves as the next one lands
  // a check-list / fact row card
  function row(cx, cy, w, h, s, t, a, col = C.card, ink = C.ink, px = 40, mark = null, seed = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 720 + seed, 1.3)); rr(-w / 2, -h / 2, w, h, 16); pfill(col, 0.9);
    txt(s, -w / 2 + 34, px * 0.35, F.ui(700, px), ink, "left"); if (mark) mark(w / 2 - 60, 0); ctx.restore();
  }
  const mv = (k, x0, y0, x1, y1, arc = 0) => [lerp(x0, x1, inOut(k)), lerp(y0, y1, inOut(k)) - Math.sin(clamp(k) * Math.PI) * arc];
  const tk = (t, at, d = 0.3) => seg(t, at - 0.08, at - 0.08 + d);
  const pp = (t, at, d = 0.35) => (t <= at - 0.12 ? 0 : Math.max(0, pop(t, at - 0.12, d)));
  const G = C.green;
  // the gazette page carrying the law
  function gazette(cx, cy, w, h, t, a, rot, hl) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 710, 1.2)); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 6); pfill(C.card, 1.1); tape(0, -h / 2, 130, 0.04);
    txt("DIARIO OFICIAL", 0, -h / 2 + 74, F.title(Math.round(w * 0.1)), C.ink, "center"); ctx.fillStyle = C.ink; ctx.fillRect(-w / 2 + 30, -h / 2 + 90, w - 60, 4);
    txt("Law 21.866 · Article 101", 0, -h / 2 + 134, F.ui(700, Math.round(w * 0.058)), C.red, "center");
    ctx.restore(); return;
  }

  // ---------- scenes (one per voice line, drawn for the full stage y 350-1400) ----------
  const scenes = [
    // 0: hook — the money pipe from a player's phone to a casino site, cut by scissors
    (t, S) => {
      const c = tk(t, Q.cut0, 0.18), wk = pp(t, Q.web0), mk = pp(t, Q.money0, 0.4);
      site(690, 570, 580, 390, "casino-site.example", t, 1, { lit: c > 0.5 ? 0 : 1 });
      pipe(395, 985, 790, 985, t, c, 1, 0.52, 44); ctx.save(); ctx.beginPath(); ctx.rect(746, 765, 88, 264); pfill(C.teal, 0.8); ctx.fillStyle = "rgba(255,255,255,0.22)"; ctx.fillRect(758, 765, 10, 264); ctx.restore();
      if (c <= 0) for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; coinFlat(790, lerp(985, 790, u), 33); }
      phone(240, 1010, 330, 620, -0.02, 1, (ww, hh) => {
        ctx.fillStyle = C.card; ctx.fillRect(-ww / 2, -hh / 2, ww, hh); txt("DEPOSIT", 0, -hh * 0.27, F.title(66), C.ink, "center");
        txt("$20.000", 0, -hh * 0.09, F.title(76), c > 0.5 ? C.ink3 : G, "center"); txt("example", 0, -hh * 0.02, F.ui(600, 24), C.ink2, "center");
        rr(-ww * 0.4, hh * 0.12, ww * 0.8, hh * 0.15, 22); pfill(c > 0.5 ? C.red : G, 0.5); txt(c > 0.5 ? "BLOCKED" : "PAY", 0, hh * 0.22, F.title(52), "#FFFFFF", "center");
      });
      const op = t < Q.cut0 ? 0.55 + 0.45 * Math.sin(t * 16) : Math.max(0, 1 - c * 1.4);
      scissors(600, lerp(1165, 1120, c), 1.15, 0.04 + 0.03 * Math.sin(Math.floor(t * 12)), op, 1);
      strip("NOT JUST THE WEBSITE", 690, 735, 56, "#FFFFFF", C.ink, -0.02, wk, F.title(56));
      seal(845, 1190, 122, "$", "THE MONEY", t, mk, 115);
      SRC("Diario Oficial, Law 21.866 (24 Dec 2026) · unlicensed sites", 510, 1385);
    },
    // 1: promise — the payment path, then three question cards
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.3), k1 = pp(t, Q.bet1), k2 = pp(t, Q.slips), k3 = pp(t, Q.balance1);
      row(190, 490, 250, 150, "", t, a, C.card); txt("PLAYER", 190, 508, F.title(54), C.ink, "center", a); bank(520, 480, 260, t, a); site(850, 480, 260, 220, "casino", t, a);
      arrow(325, 500, 385, 500, t, a, C.ink2, true, 1.8); arrow(655, 500, 712, 500, t + 0.4, a, C.ink2, true, 1.8);
      if (k1 < 0.34) { ctx.save(); ctx.globalAlpha *= out(k1); pay(510, 960, 640, t, a, 0.05 * Math.sin(t * 5)); lens(510 + 200 * Math.sin(t * 5), 1000, 110, a); ctx.restore(); }
      [[205, k1, C.card, "SPOT IT"], [510, k2, "#FFF7D6", "SLIP PAST"], [815, k3, C.card, "YOUR BALANCE"]].forEach(([x, k, col, s], i) => {
        pcard(x, 985, 285, 660, (i - 1) * 0.015, col, 18, k); if (k > 0) { stepBadge(i + 1, x - 105, 690, true, k); txt(s, x, 1275, F.title(i === 2 ? 46 : 56), C.ink, "center", k); } });
      tag(205, 930, 240, "7995", "shop code", t, k1, 0); lens(205 + 40 * Math.sin(t * 2.4), 1090, 56, k1);
      if (k2 > 0) { ctx.save(); ctx.globalAlpha *= clamp(k2); for (let r = 0; r < 6; r++) for (let j = 0; j < 3; j++) { if ((r === 2 || r === 3) && j === 1) continue; rr(400 + j * 76, 770 + r * 66, 68, 58, 6); pfill(C.roseDk, 0.4); } ctx.restore(); const u = (t * 0.8) % 1; coin(lerp(380, 640, u), 935, 34, "$", C.yellow, C.ink, clamp(Math.sin(u * Math.PI) * 4) * clamp(k2)); }
      wallet(815, 960, 245, "$ ?", t, k3, 0, "still inside"); spark(815, 1140, 34, t, C.yellow, k3);
    },
    // 2: the old way — 42 blocked addresses, then 37 more
    (t, S) => {
      const p1 = seg(t, S.t0 + 0.05, S.t0 + 0.9), p2 = seg(t, Q.b42 - 0.1, Q.b42 + 1.2), q1 = seg(t, Q.three2 - 0.1, Q.b37), q2 = seg(t, Q.b37, Q.b37 + 0.9);
      for (let i = 0; i < 42; i++) addr(120 + (i % 7) * 92, 445 + Math.floor(i / 7) * 74, 82, clamp(p1 * 42 - i * 0.98 + 1), clamp(p2 * 44 - i), t, i);
      for (let i = 0; i < 37; i++) addr(120 + (i % 7) * 92, 965 + Math.floor(i / 7) * 70, 82, clamp(q1 * 38 - i), clamp(q2 * 39 - i), t, 60 + i);
      strip("1 SEPTEMBER", 855, 440, 44, "#FFFFFF", C.ink, 0.02, pp(t, Q.sept), F.title(44)); seal(855, 640, 145, "42", "BLOCKED", t, pp(t, Q.b42), 150);
      const lv = seg(t, Q.three2 - 0.25, Q.three2); if (lv < 1) { ctx.save(); ctx.globalAlpha *= 1 - lv; site(400, 1140, 660, 400, "casino-site.example", t, pop(t, S.t0 + 0.02, 0.3), { lit: t > Q.b42 ? 0 : 1 }); stamp("BLOCKED", 400, 1180, C.red, tk(t, Q.b42, 0.3), -0.1, 110); clock(850, 1140, 84, t, clamp((t - Q.sept) * 3), C.ink, 3); ctx.restore(); }
      strip("21 SEPTEMBER", 835, 960, 44, "#FFFFFF", C.ink, -0.02, pp(t, Q.three2), F.title(44)); seal(835, 1150, 125, "+37", "MORE", t, pp(t, Q.b37), 110);
      
      SRC("Subtel · BioBioChile · El Mostrador (Sept 2026)", 420, 1385);
    },
    // 3: same site, new name — so the law also goes for the payment
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.3), n = pp(t, Q.name3), p = pp(t, Q.law3), hit = tk(t, Q.pay3, 0.3);
      site(315, 590, 470, 390, "lucky-bets.example", t, a, { lit: 0, name: "CASINO", rot: -0.02 }); stamp("BLOCKED", 315, 620, C.red, tk(t, S.t0 + 0.35, 0.3), -0.12, 86);
      const j = t > Q.under ? 1 : 0; site(735, 680, 470, 390, "lucky-bets-2.example", t, n, { rot: 0.02 }); if (j) loopArrow(560, 440, 48, t, G, n, 3);
      strip("NEW NAME", 735, 905, 60, "#FFFFFF", G, 0.02, n, F.title(60));
      if (p < 0.34) { const j2 = t > Q.name3 - 0.15; ctx.save(); ctx.globalAlpha *= out(p) * clamp(a); pcard(490, 1160, 800, 250, 0.01, C.card, 20, 1); rr(140, 1110, 700, 100, 50); ctx.fillStyle = C.creamDk; ctx.fill(); const full = j2 ? "lucky-bets-2.example" : "lucky-bets.example"; txt(full, 185, 1178, F.ui(700, 52), j2 ? G : C.ink, "left"); if (Math.floor(t * 4) % 2) { ctx.fillStyle = C.ink; ctx.fillRect(195 + measure(full, F.ui(700, 52)), 1130, 5, 60); } if (!j2) xs(790, 1160, 34, tk(t, S.t0 + 0.4)); else check(790, 1160, 1, G, tk(t, Q.name3)); ctx.restore(); }
      pay(240, 1180, 310, t, p, -0.05); pipe(410, 1180, 760, 1180, t, hit, clamp(p), 0.55, 34); coin(845, 1180, 92, "$", C.amber, C.ink, p);
      scissors(603, 1330, 0.8, 0, Math.max(0, 1 - hit * 1.4), clamp(p)); strip("ALSO: THE PAYMENT", 500, 1045, 56, "#FFFFFF", C.red, -0.015, pp(t, Q.pay3), F.title(56)); exampleTag(140, 820, a);
    },
    // 4: the law — published and in force on 24 December; three kinds of firm, all blocked
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.3), d = pp(t, Q.day4), ks = [pp(t, Q.banks), pp(t, Q.issuers), pp(t, Q.companies)], x = tk(t, Q.cant4, 0.3), na = tk(t, Q.auth, 0.3);
      gazette(675, 555, 590, 350, t, a, 0.012);
      txt("“no podrán autorizar, cursar, procesar,", 675, 590 + 40, F.ui(600, 29), C.ink, "center", a); txt("transferir ni liquidar…”", 675, 668, F.ui(600, 29), C.ink, "center", a); txt("may not authorise, process, transfer or settle", 675, 706, F.ui(600, 23), C.ink2, "center", a);
      pcard(215, 550, 270, 320, -0.03, C.card, 18, a); if (a > 0) { ctx.save(); ctx.translate(215, 550); ctx.rotate(-0.03); ctx.beginPath(); ctx.roundRect(-135, -160, 270, 84, [18, 18, 0, 0]); pfill(C.red, 0); txt("DEC", 0, -98, F.title(60), "#FFFFFF", "center"); txt("24", 0, 105, F.title(190), C.ink, "center"); ctx.restore(); }
      strip("IN FORCE THAT DAY", 260, 755, 46, "#FFFFFF", G, -0.02, d, F.title(46));
      const mvk = inOut(seg(t, Q.banks - 0.45, Q.banks - 0.05)); site(lerp(490, 760, mvk), lerp(1070, 1075, mvk), lerp(680, 390, mvk), lerp(470, 340, mvk), "unlicensed site", t, a, { lit: x > 0.5 ? 0 : 1 });
      [["BANKS", 890], ["CARD ISSUERS", 1070], ["PAYMENT FIRMS", 1250]].forEach(([s, y], i) => { svc(245, y, 340, 130, s, null, "on", t, ks[i], i); if (ks[i] > 0) { arrow(430, y, 545, lerp(y, 1075, 0.45), t + i * 0.3, clamp(ks[i]), x > 0.3 ? C.red : C.ink2, x < 0.3, 1.8); xs(487, lerp(y, 1075, 0.22), 34, x); } });
      stamp("NOT AUTHORISED", 760, 1100, C.red, na, -0.1, 58); SRC("Diario Oficial, 24 Dec 2026", 480, 1375);
    },
    // 5: a foreign licence isn't enough; what Chilean law allows can stay
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.3), n = tk(t, Q.enough, 0.3), al = pp(t, Q.allows), l = pp(t, Q.lott), st = tk(t, Q.stay, 0.3);
      panel(500, 610, 780, 420, "GAMING LICENCE", -0.015, a, C.blue); txt("Issued by: another country", 160, 560, F.ui(700, 42), C.ink, "left", a); ctx.save(); ctx.globalAlpha *= clamp(a); for (let i = 0; i < 4; i++) { ctx.fillStyle = C.creamDk; ctx.fillRect(160, 600 + i * 44, 380 - (i % 2) * 70, 14); } ctx.restore();
      ctx.save(); ctx.translate(760, 660); ctx.rotate(Math.floor(t * 6) * 0.05); ctx.globalAlpha *= clamp(a); ctx.beginPath(); for (let i = 0; i < 28; i++) { const r = i % 2 ? 84 : 74, q = i / 28 * 6.283; ctx.lineTo(Math.cos(q) * r, Math.sin(q) * r); } ctx.closePath(); pfill(C.amber, 0.8); ctx.restore();
      stamp("NOT ENOUGH", 480, 690, C.red, n, -0.1, 104);
      if (al < 0.34) { ctx.save(); ctx.globalAlpha *= out(al); site(490, 1110, 640, 430, "foreign-casino.example", t, a, { lit: n > 0.5 ? 0 : 1 }); cross(490, 1140, 120, n); ctx.restore(); }
      strip("ALLOWED BY CHILEAN LAW", 500, 890, 54, "#FFFFFF", G, 0.01, al, F.title(54));
      [[285, "LOTTERY 1", C.yellow], [715, "LOTTERY 2", "#F09A8E"]].forEach(([x, s, col], i) => { const k = Math.max(0, pop(t, Q.lott - 0.12 + i * 0.18, 0.35)); if (k <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(k); arrive(k, x, 1130); ctx.translate(x, 1130); ctx.translate(...boil(t, 730 + i, 1.5)); ctx.rotate(i ? 0.02 : -0.02); rr(-195, -150, 390, 300, 14); pfill(col, 1); txt(s, 0, -80, F.title(56), C.ink, "center");
        for (let j = 0; j < 4; j++) { const y = 20 - Math.abs(Math.sin(t * 3 + j * 0.8 + i)) * 28; ctx.beginPath(); ctx.arc(-126 + j * 84, y, 36, 0, 7); pfill("#FFFFFF", 0.6); txt(String([7, 12, 23, 31, 4, 18, 26, 35][j + i * 4]), -126 + j * 84, y + 12, F.ui(700, 34), C.ink, "center"); } txt("within its own permit", 0, 118, F.ui(700, 30), C.ink, "center"); ctx.restore(); check(x + 150, 1000, 1.2, G, st); });
      if (al > 0 && l <= 0) loopArrow(500, 1130, 50, t, G, al, 3);
      SRC("Law 21.866, art. 101 · Cooperativa · Pisapapeles", 480, 1360);
    },
    // 6: the shop code — 7995 means gambling; the bank reads it and declines
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.3), cd = tk(t, Q.card6, 0.7), cp = pp(t, Q.code6), n7 = tk(t, Q.c7995, 0.3), gm = tk(t, Q.gambling, 0.3), rd = tk(t, Q.reads, 0.3), no = tk(t, Q.no6, 0.3);
      bank(760, 590, 400, t, a); const p = mv(cd, 230, 560, 300, 560, 30); pay(p[0], p[1], 360, t, a, -0.06);
      arrow(490, 590, 545, 590, t, clamp(a), no > 0.4 ? C.red : C.ink2, no < 0.4, 2);
      if (cp < 0.34) { ctx.save(); ctx.globalAlpha *= out(cp); seal(480, 1040, 210, "?", "IS THIS A BET?", t, a, 210); lens(480 + 230 * Math.sin(t * 2.6), 1150, 90, clamp(a)); ctx.restore(); }
      record(480, 1000, 800, t, [["AMOUNT", "$20.000"], ["SHOP CODE", n7 > 0 ? "7995" : "• • • •", n7 > 0 ? C.red : C.ink3], ["MEANS", "GAMBLING", C.red]], [1, 1, gm], cp, -0.01, "PAYMENT REQUEST");
      if (rd > 0 && no < 0.6) lens(lerp(420, 790, inOut(rd)), 1024, 80, 1);
      if (n7 > 0) { ctx.save(); ctx.lineWidth = 8; ctx.strokeStyle = C.red; ctx.globalAlpha = n7; ctx.beginPath(); ctx.ellipse(795, 1022, 78 + 4 * Math.sin(Math.floor(t * 12)), 46, 0, 0, 6.283 * n7); ctx.stroke(); ctx.restore(); }
      stamp("DECLINED", 480, 1262, C.red, no, -0.04, 120); exampleTag(180, 838, cp);
      SRC("card code list · Univ. of Bristol · UK Financial Ombudsman", 480, 1388, cp);
    },
    // 7: TURN — the label is swapped; the bank sees a normal shop and pays
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.35), sw = tk(t, Q.filed, 0.45), sh = tk(t, Q.different, 0.3), se = pp(t, Q.sees), ok = tk(t, Q.shop7, 0.3);
      site(310, 580, 460, 390, "casino-site.example", t, a);
      ctx.save(); ctx.translate(310, 950); ctx.scale(Math.max(0.03, Math.abs(Math.cos(sw * Math.PI))), 1); ctx.translate(-310, -950);
      if (sw < 0.5) tag(310, 950, 430, "7995", "GAMBLING", t, a, 0.02); else tag(310, 950, 430, "OTHER", "ORDINARY SHOP", t, 1, 0.02, "#DDEFE4", G); ctx.restore();
      strip("JUST A LABEL", 310, 1140, 58, "#FFFFFF", C.ink, -0.02, pp(t, Q.label7), F.title(58));
      bank(780, 580, 370, t, a); if (t > Q.label7 + 0.4 && se <= 0) lens(780 + 50 * Math.sin(t * 3), 920, 80, 1);
      if (se > 0) { pcard(765, 960, 370, 330, 0.02, C.card, 18, se); txt("BANK SEES:", 765, 860, F.ui(700, 36), C.ink2, "center", se); poly([[640, 960], [890, 960], [870, 905], [660, 905]]); ctx.save(); ctx.globalAlpha *= clamp(se); pfill(C.blue, 0.6); rr(655, 960, 220, 105, 4); pfill(C.card2, 0.6); rr(680, 985, 60, 80, 3); pfill(C.teal, 0.2); rr(765, 985, 85, 45, 3); pfill(C.yellow, 0.2); ctx.restore(); txt("A SHOP", 765, 1108, F.title(44), C.ink, "center", se); }
      check(905, 1100, 1.1, G, ok); pipe(130, 1275, 860, 1275, t, 1 - sh, clamp(a), 0.5, 38); if (sh < 0.5) strip("7995 = DECLINED", 705, 1375, 44, "#FFFFFF", C.red, 0.01, a, F.title(44));
      strip("PAID", 495, 1375, 60, "#FFFFFF", G, -0.03, ok, F.title(60)); exampleTag(140, 800, a);
    },
    // 8: the payment ban covers firms working in Chile; a card from abroad may go round
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.3), ch = tk(t, Q.chile8, 0.3), s = pp(t, Q.head8), lg = tk(t, Q.logos, 0.3), c = pp(t, Q.intl);
      panel(275, 610, 400, 440, "WORKING IN CHILE", 0, a, C.teal); panel(775, 610, 400, 440, "OUTSIDE CHILE", 0, a, C.ink3);
      bank(275, 610, 270, t, a); stamp("LAW APPLIES", 275, 780, C.red, ch, -0.05, 50); site(775, 625, 310, 270, "casino", t, a);
      ctx.save(); ctx.setLineDash([22, 16]); ctx.lineDashOffset = -Math.floor(t * 12) * 3; ctx.lineWidth = 9; ctx.strokeStyle = C.red; ctx.globalAlpha *= clamp(a); ctx.beginPath(); ctx.moveTo(525, 380); ctx.lineTo(525, 850); ctx.stroke(); ctx.restore();
      cross(525, 610, 44, ch);
      if (s < 0.34) { ctx.save(); ctx.globalAlpha *= out(s); pay(490, 1140, 520, t, a, -0.03, C.blue, "CHILEAN CARD"); arrow(400, 965, 320, 850, t, clamp(a), ch > 0.3 ? C.red : C.ink2, ch < 0.3, 1.8); xs(360, 908, 36, ch); ctx.restore(); }
      shirt(245, 1080, 360, t, s, lg); 
      pay(715, 1090, 420, t, c, 0.04, C.ink, "INTERNATIONAL", true); arrow(740, 950, 770, 845, t, clamp(c), C.red, true, 1.8);
      if (c <= 0 && s > 0) { strip("“Blocking a card", 700, 1050, 46, C.ink, C.card, -0.02, Math.max(0, pop(t, Q.head8 + 0.7, 0.3))); strip("won't be a solution”", 700, 1125, 46, C.ink, C.card, 0.01, Math.max(0, pop(t, Q.head8 + 1.1, 0.3))); }
      SRC("ANFP president, La Tercera via T13 (22 Dec) · translated", 480, 1340, clamp(s));
    },
    // 9: it moved fast — the shutter comes down the same day, then the payment plug is pulled
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.3), sh = inOut(seg(t, Q.stopped - 0.1, Q.stopped + 0.55)), sd = tk(t, Q.day9, 0.3), pk = pp(t, Q.company), cut = seg(t, Q.cut9 - 0.05, Q.cut9 + 0.4);
      site(510, 620, 820, 480, "a big betting site in Chile", t, a, { name: t > Q.betano - 0.1 ? "BETANO" : "BETTING", shut: sh });
      if (sh > 0.9) { txt("SUSPENDED", 510, 720, F.title(120), "#FFFFFF", "center", sh); } strip("24 DECEMBER", 780, 425, 56, "#FFFFFF", C.red, 0.03, Math.max(0, pop(t, Q.day9 - 0.1, 0.3)), F.title(56));
      if (pk <= 0) { clock(510, 1100, 120, t, clamp(a), C.ink, 9); }
      if (pk > 0) { const g = 70 * inOut(cut); svc(235, 1110, 350, 190, "PRONTOPAGA", "payment company", "on", t, pk, 5); svc(790, 1110, 330, 190, "BETTING SITES", "online", cut > 0.5 ? "off" : "on", t, pk, 6);
        ctx.save(); ctx.globalAlpha *= clamp(pk); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(410, 1110); ctx.lineTo(490 - g * 0.6, 1110 + g * 0.4); ctx.moveTo(625, 1110); ctx.lineTo(560 + g * 0.5, 1110 - g * 0.1); ctx.stroke();
        rr(478 - g * 0.6, 1078 + g * 0.4, 44, 64, 8); pfill(C.red, 0.6); rr(530 + g * 0.5, 1078 - g * 0.1, 40, 64, 8); pfill(C.ink2, 0.6); ctx.restore(); if (cut > 0.5) spark(522, 1100, 38, t, C.yellow, 1); }
      strip("SAYS IT WILL CUT THEM OFF", 480, 1275, 46, "#FFFFFF", C.ink, -0.01, pp(t, Q.cut9), F.title(46));
      SRC("Betano notice via T13 · BioBioChile · Diario Financiero", 480, 1365, a);
    },
    // 10: the gap — money already inside
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.3), al = pp(t, Q.already), sy = tk(t, Q.say10, 0.3), b = pp(t, Q.betano10), w = tk(t, Q.withdraw, 0.3), o = pp(t, Q.other), c = tk(t, Q.check10, 0.3);
      wallet(290, 600, 420, "$ ?", t, a, 0, "already in your account"); coin(130 + 0, 400 + 10 * Math.sin(t * 5), 46, "$", C.yellow, C.ink, al);
      gazette(755, 610, 430, 440, t, al, 0.02); if (al > 0) { rr(575, 610, 360, 110, 10); ctx.save(); ctx.globalAlpha *= clamp(al); ctx.setLineDash([12, 10]); ctx.lineWidth = 5; ctx.strokeStyle = C.ink3; ctx.stroke(); ctx.restore(); txt("Player balances:", 755, 590, F.ui(700, 34), C.ink, "center", al); }
      if (al > 0 && sy < 1) lens(755 + 120 * Math.sin(t * 2.6), 665, 66, clamp(al) * (1 - sy)); txt("NOTHING", 755, 690, F.title(68), C.red, "center", sy);
      if (b < 0.34) { ctx.save(); ctx.globalAlpha *= out(b); seal(480, 1080, 190, "?", "YOUR BALANCE", t, a, 210); for (let i = 0; i < 6; i++) { const q = t * 0.9 + i * 1.047; coinFlat(480 + Math.cos(q) * 310, 1080 + Math.sin(q) * 190, 34); } ctx.restore(); }
      row(480, 980, 820, 170, "", t, b, C.card, C.ink, 44, null, 1); txt("BETANO SAYS ITS OPEN BETS WERE", 120, 962, F.ui(700, 32), C.ink2, "left", b); txt("settled, voided or refunded", 120, 1022, F.ui(700, 44), C.ink, "left", b); check(800, 980, 1.3, G, w);
      row(480, 1190, 820, 170, "", t, o, "#FFF7D6", C.ink, 44, null, 2); txt("STILL HAVE A BALANCE?", 120, 1172, F.ui(700, 32), C.ink2, "left", o); txt("ask the site now", 120, 1232, F.ui(700, 46), C.ink, "left", o); if (o > 0) lens(800 + 16 * Math.sin(t * 5), 1170, 40, o);
      SRC("BioBioChile · T13 (24 Dec 2026)", 480, 1340, a);
    },
    // 11: VERDICT — website comes back, money doesn't; but the label must be honest
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.35), h = tk(t, Q.harder, 0.25), w = pp(t, Q.web11), l = pp(t, Q.label11), hn = tk(t, Q.honest, 0.3);
      pcard(500, 560, 840, 340, -0.008, C.card, 20, a); txt("CUT THE MONEY", 110, 458, F.title(54), C.red, "left", a);
      pipe(120, 580, 560, 580, t, clamp(a * 1.2 - 0.2), clamp(a), 0.55, 38); scissors(362, 690, 0.8, 0, Math.max(0, 0.5 + 0.5 * Math.sin(t * 5)), clamp(a)); site(755, 580, 290, 250, "casino", t, a, { lit: 0 });
      strip("HITS HARDER", 735, 460, 48, "#FFFFFF", C.red, 0.02, h, F.title(48));
      if (w < 0.34) { ctx.save(); ctx.globalAlpha *= out(w); site(490, 1070, 680, 470, "casino-site.example", t, a, { lit: h > 0.5 ? 0 : 1 }); stamp("NO MONEY IN", 490, 1110, "#FFFFFF", h, -0.06, 96); ctx.restore(); }
      if (w > 0) { pcard(480, 900, 800, 270, 0.008, C.card, 20, w); txt("BLOCK A WEBSITE", 110, 830, F.title(48), C.ink, "left", w); const f = Math.floor(t * 1.6) % 2; site(240, 930, 230, 165, "site-1", t, w, { lit: 0 }); cross(240, 940, 46, clamp(w)); arrow(375, 930, 455, 930, t, clamp(w), C.ink2, true, 2); site(590, 930, 230, 165, f ? "site-2" : "site-3", t, w); txt("back again", 725, 940, F.ui(700, 27), C.ink2, "left", w); }
      tag(400, 1230, 440, "7995", "THE TRUE LABEL?", t, l, 0.01); check(760, 1230, 2.2, "#FFFFFF", hn);
    },
    // 12: CTA — three steps, and send it to a friend
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.35), k = [tk(t, Q.save12, 0.3), tk(t, Q.receipts, 0.3), tk(t, Q.ask12, 0.3)], s = pp(t, Q.send12, 0.4);
      panel(500, 740, 840, 720, "BETTING SITE IN CHILE? DO THIS", -0.008, a, C.ink);
      [["Save your balance", "screenshot it"], ["Keep your receipts", "deposits and messages"], ["Ask for a withdrawal", "on the site itself"]].forEach(([m, sub], i) => { const y = 530 + i * 200; stepBadge(i + 1, 150, y, k[i] > 0.3, a);
        const z = k[i] > 0 && k[i] < 1 ? 1 + 0.06 * Math.sin(k[i] * Math.PI) : 1; ctx.save(); ctx.translate(205, y); ctx.scale(z, z); txt(m, 0, 8, F.ui(700, 50), C.ink, "left", a); txt(sub, 0, 52, F.ui(600, 30), C.ink2, "left", a); ctx.restore(); check(840, y + 6, 1.3, G, k[i]); if (k[i] <= 0) { ctx.save(); ctx.globalAlpha *= clamp(a); rr(806, y - 30, 68, 68, 10); ctx.lineWidth = 5; ctx.strokeStyle = C.ink3; ctx.stroke(); ctx.restore(); } });
      const u = (t * 0.8) % 1; if (s <= 0) spark(480, 1225, 44, t, C.red, a);
      const z = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7); if (s > 0) { ctx.save(); ctx.globalAlpha *= clamp(s); ctx.translate(480, 1220); ctx.rotate(-0.012); ctx.scale(z * lerp(0.6, 1, clamp(s)), z * lerp(0.6, 1, clamp(s))); rr(-370, -66, 740, 132, 66); pfill(C.yellow, 1); txt("SEND TO A FRIEND", 40, 21, F.title(62), C.ink, "center"); ctx.translate(-270 + u * 14, 6 - u * 14); poly([[-34, 14], [36, -30], [10, 34], [0, 10]]); pfill(C.red, 0.4); ctx.restore(); }
      txt("18+ · educational, not gambling or legal advice", 480, 1345, F.ui(500, 26), C.ink2, "center", a);
    },
    // 13: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.02, 0.4), m = tk(t, Q.money13, 0.3);
      seal(540, 740, 270, "$", "NOW THE MONEY", t, p, 250); pipe(120, 1090, 960, 1090, t, 1, clamp(p), 0.5, 40); scissors(540, 1215, 0.95, 0, 0.5 + 0.5 * Math.sin(t * 7), clamp(p));
      spark(190, 520, 54, t, C.yellow, p); spark(890, 560, 42, t, C.yellow, p);
      strip("Follow for one of these every day", 540, 1370, 50, C.ink, C.card, -0.015, seg(t, S.t0 + 0.2, S.t0 + 0.5), F.ui(700, 50));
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
