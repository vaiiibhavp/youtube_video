// Night Glow explainer (vertical 1080x1920). Pure Canvas 2D. No presenter. Default style from 2026-12-06. Story: are digital card rips gambling? (NY Gaming Commission view, PrizePicks Packs, Dec 2026).
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: badge (top-left) + 1-2-3 step dots (top-right) · kicker status pill (y 148-198) · two-line hero headline (y 210-350,
// line 1 white, line 2 amber with glow) · frameless stage: white UI cards float on the night sky (x 40-1040, y 350-1270;
// scenes draw in a 1080-wide stage, y 230-1290, scaled in) · white pastel-dot pills (y ~1318) · captions (y 1370-1510).
// Text drawn straight on the sky uses C.n1/C.n2/C.n3; text inside white cards uses C.t1/C.t2/C.t3. Sky shifts to dawn for the last 3 scenes.
// Per-reel content to edit: BRAND, KICKER, HEAD, PILLS, cue times (Q), sound events (EV), scenes.
(function () {
  const W = 1080, H = 1920;
  const cv = document.getElementById("c");
  const ctx = cv.getContext("2d");
  // ---------- palette: warm paper, ink, one orange accent, blue pixel mosaic ----------
  const C = {
    stage: "#11143A", s1: "#FFFFFF", s2: "#F6F4FB", s3: "#ECE9F5", s4: "#DDD9EC",
    border: "rgba(21,24,56,0.10)", hi: "rgba(255,255,255,0)", line: "rgba(21,24,56,0.26)",
    t1: "#151838", t2: "#4A4F72", t3: "#8A8FAE",
    n1: "#F5F2EA", n2: "#BEC2E0", n3: "#8A90BC",            // text drawn straight on the night sky
    acc: "#F7A21B", accGlow: "rgba(255,178,62,0.45)", accDim: "rgba(247,162,27,0.16)", onAcc: "#151838",
    red: "#EF5A5A", redGlow: "rgba(239,90,90,0.30)", redDim: "rgba(239,90,90,0.13)",
    ok: "#1FB57A", blue: "#5B7CFA", ink: "#151838", unspoken: "rgba(245,242,234,0.32)",
    pastel: ["#8FB2FF", "#FF9A8B", "#7FE0B0", "#C3A6FF", "#FFD27A", "#7FD8E8"]
  };
  const F = {
    ui: (w, px) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`,
    num: (px) => `800 ${px}px "Inter Tight", Inter, Arial, sans-serif`,
    head: (px) => `800 ${px}px "Inter Tight", Inter, Arial, sans-serif`,
    mono: (w, px) => `${w} ${px}px "JetBrains Mono", ui-monospace, Menlo, monospace`
  };
  // ---------- per-reel framing content (edit for each story) ----------
  const BRAND = "Inside iGaming Tech";        // creator's channel name for the badge
  const KICKER = "CARD RIPS · US";            // status pill under the badge
  const WIN_TITLE = "";
  // one two-line headline per scene (line 2 is the accent line)
  const HEAD = [
    ["A $1 card pack.", "New York: gambling."], ["Digital card rips:", "pay, open, own."], ["$1 to $2,500 packs.", "Top card: $8m+."],
    ["Is it gambling?", "Three questions."], ["1. Payment:", "real money."], ["2. Chance:", "a random pull."],
    ["3. Prize:", "30¢ to $20."], ["Then:", "the buyback."], ["Sell it back:", "100% to balance."],
    ["Pay. Random.", "Cash out."], ["Platforms say:", "collectibles."], ["No ruling yet.", "A ban is planned."],
    ["Three boxes ticked.", "The buyback decides."], ["Ripping packs?", "Set a limit first."], ["A $1 pack.", "Or a bet?"]
  ];
  // pills under the stage: [text, style] with style "dot" | "dark" (amber, active) | "green" | "plain"
  const PILLS = [
    [["NY Gaming Commission", "dot"], ["Dec 2026", "plain"]], [["Real, vaulted cards", "dot"], ["Ship or sell", "plain"]],
    [["PrizePicks Packs", "dot"], ["Launched 21 Oct", "plain"]], [["Prize", "dot"], ["Chance", "dot"], ["Payment", "dot"]],
    [["Payment", "dark"], ["Chance", "plain"], ["Prize", "plain"]], [["Payment ✓", "green"], ["Chance", "dark"], ["Prize", "plain"]],
    [["Payment ✓", "green"], ["Chance ✓", "green"], ["Prize", "dark"]], [["Instant sell-back", "dark"]],
    [["100% of its price", "dark"], ["App balance", "plain"]], [["NY regulator", "dot"], ["Gambling?", "dark"]],
    [["Collectibles, not bets", "dot"]], [["No court ruling", "dot"], ["NY bill planned", "dark"]],
    [["Verdict", "dot"]], [["18+ · not gambling advice", "green"]],
    [["Follow for one of these every day", "dot"]]
  ];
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

  // caption chunks: <= 4 words / 22 chars, break after punctuation
  lines.forEach((L) => {
    L.chunks = []; let cur = [];
    L.words.forEach((w, k) => {
      cur.push(w);
      const chars = cur.map((x) => x.w).join(" ").length;
      if (/[.,:?!]$/.test(w.w) || cur.length >= 4 || chars >= 20 || k === L.words.length - 1) { L.chunks.push(cur); cur = []; }
    });
  });
  window.CUES = () => lines.flatMap((l) => l.chunks.map((c, k) => ({ t0: c[0].t0, t1: k < l.chunks.length - 1 ? l.chunks[k + 1][0].t0 : l.t1 + 0.6, text: c.map((w) => w.w).join(" ") })));


  // scene k covers line k
  const SCN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };

  // ---------- cue times (shared by picture and sound) ----------
  const Q = {};
  Q.one = wt(0, "$1", 0.1); Q.pack0 = wt(0, "pack", 0.25); Q.ny = wt(0, "York's", 0.45); Q.reg = wt(0, "regulator", 0.6); Q.gamb0 = wt(0, "gambling.", 0.95);
  Q.boom = wt(1, "booming", 0.3); Q.pay1 = wt(1, "pay,", 0.5); Q.opens = wt(1, "opens", 0.65); Q.real1 = wt(1, "real", 0.85); Q.yours = wt(1, "yours", 0.98);
  Q.launch = wt(2, "launched", 0.15); Q.oct = wt(2, "October", 0.3); Q.from = wt(2, "from", 0.4); Q.p2500 = wt(2, "$2,500", 0.55); Q.top = wt(2, "top", 0.7); Q.m8 = wt(2, "$8", 0.9);
  Q.isit = wt(3, "is", 0.1); Q.three = wt(3, "three", 0.5); Q.prize3 = wt(3, "prize", 0.7); Q.chance3 = wt(3, "chance", 0.82); Q.payment3 = wt(3, "payment", 0.95);
  Q.payment = lines[4].t0; Q.buy = wt(4, "buy", 0.4); Q.money = wt(4, "money", 0.95);
  Q.chance = lines[5].t0; Q.choose = wt(5, "choose", 0.4); Q.random = wt(5, "random", 0.95);
  Q.prize = lines[6].t0; Q.typical = wt(6, "typical", 0.2); Q.c30 = wt(6, "30", 0.55); Q.d20 = wt(6, "$20", 0.75); Q.says6 = wt(6, "says", 0.95);
  Q.buyback = wt(7, "buyback", 0.3); Q.dont = wt(7, "Don't", 0.5); Q.sell = wt(7, "Sell", 0.75); Q.inst = wt(7, "instantly", 0.95);
  Q.pays = wt(8, "pays", 0.15); Q.p100 = wt(8, "100%", 0.3); Q.own = wt(8, "own", 0.5); Q.straight = wt(8, "straight", 0.7); Q.bal = wt(8, "balance", 0.95);
  Q.pay9 = wt(9, "Pay,", 0.03); Q.rand9 = wt(9, "random", 0.15); Q.cash9 = wt(9, "cash", 0.3); Q.ny9 = wt(9, "York's", 0.5); Q.calls = wt(9, "calls", 0.6); Q.masq = wt(9, "masquerading", 0.75); Q.ent = wt(9, "entertainment", 0.95);
  Q.disagree = wt(10, "disagree", 0.15); Q.coll = wt(10, "collectibles", 0.7); Q.bets = wt(10, "bets", 0.95);
  Q.court = wt(11, "court", 0.15); Q.ruled = wt(11, "ruled", 0.3); Q.law = wt(11, "lawmaker", 0.55); Q.bill = wt(11, "bill", 0.7); Q.ban = wt(11, "ban", 0.8); Q.state = wt(11, "state", 0.98);
  Q.so = lines[12].t0; Q.ticks = wt(12, "ticks", 0.3); Q.boxes = wt(12, "boxes", 0.45); Q.bb12 = wt(12, "buyback", 0.6); Q.look = wt(12, "look", 0.8); Q.bet12 = wt(12, "bet", 0.95);
  Q.rip = lines[13].t0; Q.limit = wt(13, "limit", 0.3); Q.send = wt(13, "send", 0.6); Q.grails = wt(13, "grails", 0.95);
  Q.last = lines[14].t0; Q.or = wt(14, "Or", 0.6); Q.bet14 = wt(14, "bet", 0.9); Q.end = lines[14].t1;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 7 && k !== 12 && k !== 13 && k !== 14) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "grains", { dur: 1.0 }); ev(Q.one, "hit"); ev(Q.pack0, "snap"); ev(Q.reg, "pop"); ev(Q.gamb0, "stamp");
  ev(Q.boom, "rise", { dur: 0.6 }); ev(Q.pay1, "tick"); ev(Q.opens, "snap"); ev(Q.real1, "pop"); ev(Q.yours, "chime");
  ev(Q.launch, "pop"); ev(Q.from, "grains", { dur: 0.9 }); ev(Q.p2500, "tick"); ev(Q.top, "rise", { dur: 0.6 }); ev(Q.m8, "hit");
  ev(Q.three, "pop"); ev(Q.prize3, "tick"); ev(Q.chance3, "tick"); ev(Q.payment3, "tick");
  ev(Q.buy, "drawer"); ev(Q.money, "lock");
  ev(Q.choose, "grains", { dur: 0.8 }); ev(Q.random, "lock");
  ev(Q.c30, "tick"); ev(Q.d20, "tick"); ev(Q.says6, "lock");
  ev(lines[7].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.buyback, "hit"); ev(Q.sell, "snap"); ev(Q.inst, "chime");
  ev(Q.p100, "hit"); ev(Q.straight, "drawer"); ev(Q.bal, "chime");
  ev(Q.pay9, "tick"); ev(Q.rand9, "tick"); ev(Q.cash9, "tick"); ev(Q.calls, "pop"); ev(Q.masq, "stamp");
  ev(Q.disagree, "pop"); ev(Q.coll, "snap"); ev(Q.bets, "drain");
  ev(Q.court, "pop"); ev(Q.ruled, "drain"); ev(Q.law, "pop"); ev(Q.ban, "stamp");
  ev(lines[12].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.boxes, "lock"); ev(Q.bet12, "chime");
  ev(Q.rip, "whoosh"); ev(Q.limit, "snap"); ev(Q.send, "pop");
  ev(Q.last, "whoosh"); ev(Q.bet14, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  // ---------- drawing kit ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  // pixel-mosaic clusters (blue squares, a few orange), gently twinkling
  const MOSAIC = [];
  (function () {
    for (let n = 1; n <= 70; n++) {
      const x = rnd(n * 3.1) * W, y = rnd(n * 7.7) * H;
      if (y > 330 && y < 1290 && x > 40 && x < 1040) continue;   // keep stars off the scene stage
      MOSAIC.push({ x, y, a: 0.15 + 0.5 * rnd(n * 5.3), orange: rnd(n * 9.1) > 0.9, ph: rnd(n * 2.2) * 6.28 });
    }
  })();
  function bg(t = 0) {
    const dawn = inOut(seg(t, sceneStart(SCN[SCN.length - 3]) - 0.4, sceneStart(SCN[SCN.length - 3]) + 1.2));
    const mix = (a, b) => { const A = a.match(/\w\w/g).map((h) => parseInt(h, 16)), B = b.match(/\w\w/g).map((h) => parseInt(h, 16)); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], dawn))).join(",")})`; };
    const g0 = ctx.createLinearGradient(0, 0, 0, H);
    g0.addColorStop(0, mix("#1C2158", "#2A2466")); g0.addColorStop(0.55, mix("#121541", "#4B3A80")); g0.addColorStop(1, mix("#090B22", "#A45C86"));
    ctx.fillStyle = g0; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(540, 820, 0, 540, 820, 900);
    g.addColorStop(0, "rgba(110,120,255,0.20)"); g.addColorStop(1, "rgba(110,120,255,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const m of MOSAIC) {
      const a = (0.25 + m.a) * (0.55 + 0.45 * Math.sin(t * 1.6 + m.ph));
      ctx.fillStyle = m.orange ? `rgba(255,178,62,${a})` : `rgba(220,225,255,${a * 0.8})`;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.orange ? 3 : 2, 0, 7); ctx.fill();
    }
  }
  function vignette() {}
  function panel(x, y, w, h, r = 28, lvl = 1, a = 1, stroke = null) {
    ctx.save(); ctx.globalAlpha *= a;
    ctx.shadowColor = "rgba(5,6,25,0.45)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    rr(x, y, w, h, r); ctx.fillStyle = [C.s1, C.s2, C.s3, C.s4][lvl - 1]; ctx.fill();
    ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.lineWidth = stroke ? 3 : 2; ctx.strokeStyle = stroke || C.border;
    ctx.stroke();
    ctx.restore();
  }
  function txt(s, x, y, font, color, align = "left", a = 1, track = 0) {
    ctx.save(); ctx.globalAlpha *= a; ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "alphabetic";
    if (track) ctx.letterSpacing = track + "px";
    ctx.fillText(s, x, y); ctx.restore();
  }
  const label = (s, x, y, color = C.t3, a = 1, align = "left") => txt(s.toUpperCase(), x, y, F.mono(500, 24), color, align, a, 3);
  function chip(s, x, y, color, fill, a = 1, align = "left", px = 24) {
    ctx.save(); ctx.globalAlpha *= a; ctx.font = F.mono(500, px); ctx.letterSpacing = "1px";
    const w = ctx.measureText(s).width + 36, h = px + 22;
    const x0 = align === "center" ? x - w / 2 : x;
    rr(x0, y - h / 2, w, h, h / 2); ctx.fillStyle = fill; ctx.fill();
    ctx.fillStyle = fill === C.acc ? C.onAcc : color; ctx.textBaseline = "middle"; ctx.fillText(s, x0 + 18, y + 1);
    ctx.restore(); return w;
  }
  function glowText(s, x, y, font, color, glow, a = 1, align = "center") {
    ctx.save(); ctx.globalAlpha *= a; ctx.font = font; ctx.textAlign = align; ctx.fillStyle = color; ctx.fillText(s, x, y); ctx.restore();
  }
  function scramble(final, k, seed) {
    let out = ""; const n = final.length;
    for (let i = 0; i < n; i++) {
      const ch = final[i];
      out += !/[0-9]/.test(ch) || k >= (i + 1) / n ? ch : "0123456789"[Math.floor(rnd(seed + i * 7 + Math.floor(k * 40)) * 10)];
    }
    return out;
  }
  const pop = (t, at, dur = 0.3) => backOut(seg(t, at, at + dur));
  function arrow(x1, y1, x2, y2, k, color = C.line, w = 4, head = true, dash = null) {
    if (k <= 0) return;
    const x = lerp(x1, x2, k), y = lerp(y1, y2, k);
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w; ctx.lineCap = "round";
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
    if (head && k > 0.85) { const a = Math.atan2(y2 - y1, x2 - x1); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 18 * Math.cos(a - 0.45), y - 18 * Math.sin(a - 0.45)); ctx.lineTo(x - 18 * Math.cos(a + 0.45), y - 18 * Math.sin(a + 0.45)); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  function dot(x, y, r, color, glow) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = color; if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 18; } ctx.fill(); ctx.restore(); }
  // ---- icons (line drawings, s = scale) ----
  function icon(kind, cx, cy, s, color, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.lineWidth = 5; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (kind === "laptop") { rr(-70, -58, 140, 92, 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-96, 44); ctx.lineTo(96, 44); ctx.lineTo(84, 58); ctx.lineTo(-84, 58); ctx.closePath(); ctx.stroke(); }
    if (kind === "wallet") { rr(-62, -44, 124, 88, 14); ctx.stroke(); rr(18, -16, 52, 32, 10); ctx.stroke(); ctx.beginPath(); ctx.arc(36, 0, 5, 0, 7); ctx.fill(); }
    if (kind === "vault") { rr(-64, -64, 128, 128, 14); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.stroke(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); ctx.lineTo(Math.cos(a) * 30, Math.sin(a) * 30); ctx.stroke(); } }
    if (kind === "box") { ctx.beginPath(); ctx.moveTo(0, -56); ctx.lineTo(52, -28); ctx.lineTo(52, 30); ctx.lineTo(0, 58); ctx.lineTo(-52, 30); ctx.lineTo(-52, -28); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-52, -28); ctx.lineTo(0, 0); ctx.lineTo(52, -28); ctx.moveTo(0, 0); ctx.lineTo(0, 58); ctx.stroke(); }
    if (kind === "user") { ctx.beginPath(); ctx.arc(0, -20, 18, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 34, 34, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
    if (kind === "key") { ctx.beginPath(); ctx.arc(-26, 0, 18, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(40, 0); ctx.moveTo(26, 0); ctx.lineTo(26, 14); ctx.moveTo(38, 0); ctx.lineTo(38, 12); ctx.stroke(); }
    if (kind === "lock") { ctx.beginPath(); ctx.arc(0, -10, 16, Math.PI, 0); ctx.stroke(); rr(-24, -10, 48, 36, 7); ctx.fill(); }
    if (kind === "unlock") { ctx.beginPath(); ctx.arc(0, -10, 16, Math.PI, Math.PI * 1.9); ctx.stroke(); rr(-24, -10, 48, 36, 7); ctx.fill(); }
    if (kind === "code") { ctx.font = F.mono(500, 64); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("{ }", 0, 4); }
    if (kind === "drawer") { rr(-70, -40, 140, 80, 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(24, 0); ctx.stroke(); }
    if (kind === "shield") { ctx.beginPath(); ctx.moveTo(0, -56); ctx.lineTo(46, -38); ctx.lineTo(42, 14); ctx.quadraticCurveTo(30, 44, 0, 58); ctx.quadraticCurveTo(-30, 44, -42, 14); ctx.lineTo(-46, -38); ctx.closePath(); ctx.stroke(); }
    if (kind === "check") { ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-6, 18); ctx.lineTo(26, -18); ctx.stroke(); }
    if (kind === "pen") { ctx.beginPath(); ctx.moveTo(-40, 40); ctx.lineTo(30, -30); ctx.lineTo(42, -18); ctx.lineTo(-28, 52); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-50, 56); ctx.quadraticCurveTo(-10, 30, 20, 56); ctx.stroke(); }
    ctx.restore();
  }
  // node: rounded card with icon + title + sub
  function node(x, y, w, h, ic, title, sub, k, opts = {}) {
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(k * 1.4); ctx.translate(x + w / 2, y + h / 2); ctx.scale(lerp(0.86, 1, k), lerp(0.86, 1, k)); ctx.translate(-(x + w / 2), -(y + h / 2));
    panel(x, y, w, h, 26, opts.lvl || 2, 1, opts.stroke || null);
    icon(ic, x + 70, y + h / 2, opts.iconScale || 0.55, opts.iconColor || C.t1);
    txt(title, x + 136, y + h / 2 - (sub ? 6 : -14), F.ui(600, opts.titlePx || 40), opts.titleColor || C.t1);
    if (sub) txt(sub, x + 136, y + h / 2 + 38, F.mono(400, 24), opts.subColor || C.t3);
    ctx.restore();
  }
  // UI expand transition: content revealed inside a rounded rect growing from a source rect
  function expand(k, from, draw) {
    const e = expOut(k);
    if (e >= 0.999) { draw(); return; }
    ctx.save(); rr(lerp(from[0], 0, e), lerp(from[1], 0, e), lerp(from[2], W, e), lerp(from[3], H, e), lerp(28, 0, e)); ctx.clip(); draw(); ctx.restore();
  }

  // ---------- frame: badge, kicker pill, headline, browser window, pills ----------
  const WIN = { x: 40, y: 350, w: 1000, h: 920, bar: 58 };
  const STAGE = { x0: 60, y0: 230, w: 960, h: 1060 };   // the scene coordinate box drawn into the window
  const WS = Math.min((WIN.w - 40) / STAGE.w, (WIN.h - WIN.bar - 16) / STAGE.h);
  function header(t) {
    const lx = 60, ly = 74;
    [[0, 0, C.blue], [26, 0, C.acc], [0, 26, C.blue], [26, 26, C.blue]].forEach(([dx, dy, c], i) => { rr(lx + dx, ly + dy, 22, 22, 5); ctx.fillStyle = c; ctx.globalAlpha = i === 1 ? 1 : 0.9; ctx.fill(); ctx.globalAlpha = 1; });
    txt(BRAND, lx + 64, ly + 38, F.ui(700, 30), C.n1);
    // chapter steps: 1 hook, 2 explain, 3 verdict
    const n = SCN.length, k = SCN.filter((s) => t >= sceneStart(s)).length - 1;
    const step = k <= 0 ? 0 : k >= n - 3 ? 2 : 1;
    for (let i = 0; i < 3; i++) {
      const cx = W - 60 - 26 - (2 - i) * 64, cy = 100, on = i <= step;
      ctx.beginPath(); ctx.arc(cx, cy, 26, 0, 7); ctx.fillStyle = on ? C.acc : "rgba(255,255,255,0.06)"; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = on ? C.acc : "rgba(255,255,255,0.28)"; ctx.stroke();
      txt(String(i + 1), cx, cy + 9, F.ui(700, 24), on ? C.onAcc : C.n2, "center");
    }
    // kicker pill (amber dot), like a status pill
    ctx.save(); ctx.font = F.mono(500, 24); ctx.letterSpacing = "2px";
    const w = ctx.measureText(KICKER).width + 74, x = 60, y = 148;
    rr(x, y, w, 50, 25); ctx.fillStyle = "rgba(255,255,255,0.07)"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.border; ctx.stroke();
    dot(x + 28, y + 25, 7 + Math.sin(t * 4) * 1.2, C.acc, C.accGlow);
    ctx.fillStyle = C.n1; ctx.textBaseline = "middle"; ctx.fillText(KICKER, x + 48, y + 26);
    ctx.restore();
  }
  function headline(t, k, t0) {
    const hd = HEAD[k] || ["", ""];
    const e = k === 0 ? 1 : expOut(seg(t, t0, t0 + 0.45));
    [0, 1].forEach((i) => {
      const s = hd[i]; if (!s) return;
      let px = 72; ctx.font = F.head(px); while (ctx.measureText(s).width > W - 130 && px > 44) { px -= 2; ctx.font = F.head(px); }
      const y = 268 + i * 72 + (1 - e) * 30 * (i + 1);
      ctx.save(); ctx.globalAlpha = clamp(e * 1.4 - i * 0.2); ctx.letterSpacing = "-1.5px";
      if (i) { ctx.shadowColor = C.accGlow; ctx.shadowBlur = 24; }
      txt(s, 60, y, F.head(px), i ? "#FFB23E" : C.n1);
      ctx.restore();
    });
  }
  function windowCard(t, draw) {
    const { x, y, w, h, bar } = WIN;
    ctx.save();
    rr(x + 2, y + 20, w - 4, h - 22, 34); ctx.clip();
    ctx.translate(540, y + bar + 8); ctx.scale(WS, WS); ctx.translate(-540, -STAGE.y0);
    draw();
    ctx.restore();
  }
  function pills(t, k, t0) {
    const P = PILLS[k] || []; let x = 60; const y = 1318;
    P.forEach(([s, st], i) => {
      const a = backOut(seg(t, t0 + 0.25 + i * 0.08, t0 + 0.55 + i * 0.08)); if (a <= 0) return;
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.font = F.ui(700, 26);
      const amb = st === "dark", w = ctx.measureText(s).width + (amb ? 48 : 84);
      if (x + w > W - 110) { ctx.restore(); return; }
      rr(x, y - 28, w, 56, 28); ctx.fillStyle = amb ? C.acc : "rgba(255,255,255,0.92)"; ctx.fill();
      if (!amb) { ctx.beginPath(); ctx.arc(x + 30, y, 13, 0, 7); ctx.fillStyle = st === "green" ? C.ok : C.pastel[(k * 2 + i) % C.pastel.length]; ctx.fill(); }
      ctx.fillStyle = amb ? C.onAcc : "#151838"; ctx.textBaseline = "middle"; ctx.fillText(s, x + (amb ? 24 : 56), y + 1);
      ctx.restore();
      x += w + 14;
    });
  }

  // ---------- captions: bold centred words, grey until spoken, one accent keyword ----------
  const CAP = { y: 1400, maxW: 900 };
  function captions(t) {
    let L = null;
    for (const l of lines) if (t >= l.t0 - 0.12 && t <= l.t1 + 0.6) L = l;
    if (!L) return;
    let ch = null;
    for (const c of L.chunks) if (t >= c[0].t0 - 0.12) ch = c;
    if (!ch) return;
    const enter = seg(t, ch[0].t0 - 0.12, ch[0].t0 + 0.06);
    const exit = ch === L.chunks[L.chunks.length - 1] ? seg(t, L.t1 + 0.35, L.t1 + 0.6) : 0;
    const a = enter * (1 - exit);
    if (a <= 0) return;
    ctx.save();
    let px = 60; ctx.font = F.head(px);
    const sp = () => ctx.measureText(" ").width;
    let rows;
    for (;;) {
      rows = [[]]; let cw = 0;
      for (const w of ch) { const ww = ctx.measureText(w.w).width; if (cw > 0 && cw + sp() + ww > CAP.maxW) { rows.push([]); cw = 0; } rows[rows.length - 1].push(w); cw += (cw ? sp() : 0) + ww; }
      if (rows.length <= 2 || px <= 40) break;
      px -= 2; ctx.font = F.head(px);
    }
    const lh = px * 1.16;
    ctx.globalAlpha = a; ctx.textBaseline = "alphabetic";
    rows.forEach((row, ri) => {
      const rw = row.reduce((s, w, i) => s + ctx.measureText(w.w).width + (i ? sp() : 0), 0);
      let cx = 540 - rw / 2;
      const y = CAP.y + px + ri * lh + (1 - backOut(enter)) * 14;
      row.forEach((w) => {
        const on = t >= w.t0, ww = ctx.measureText(w.w).width;
        const p = on ? 1 - backOut(seg(t, w.t0, w.t0 + 0.18)) : 0;
        if (w.key && on) { rr(cx - 10, y - px * 0.86 + p * 6, ww + 20, px * 1.08, 12); ctx.fillStyle = C.acc; ctx.fill(); }
        ctx.fillStyle = on ? (w.key ? C.onAcc : C.n1) : C.unspoken;
        ctx.fillText(w.w, cx, y + p * 6);
        cx += ww + sp();
      });
    });
    ctx.restore();
  }
  // SOURCE tag (every factual number / claim on screen)
  const SRC = (s, x, y, a = 1, align = "left") => chip("SOURCE · " + s, x, y, C.t2, C.s3, a, align, 20);
  // extra line icons
  function icon2(kind, cx, cy, s, color, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.lineWidth = 5; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (kind === "server") { for (let i = 0; i < 3; i++) { rr(-70, -66 + i * 46, 140, 36, 8); ctx.stroke(); ctx.beginPath(); ctx.arc(-46, -48 + i * 46, 5, 0, 7); ctx.fill(); ctx.fillRect(10, -50 + i * 46, 40, 4); } }
    if (kind === "gear") { ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 40 : 54; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 16, 0, 7); ctx.stroke(); }
    if (kind === "mail") { rr(-70, -46, 140, 92, 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-66, -40); ctx.lineTo(0, 8); ctx.lineTo(66, -40); ctx.stroke(); }
    if (kind === "doc") { ctx.beginPath(); ctx.moveTo(-40, -56); ctx.lineTo(18, -56); ctx.lineTo(40, -34); ctx.lineTo(40, 56); ctx.lineTo(-40, 56); ctx.closePath(); ctx.stroke(); for (let i = 0; i < 3; i++) ctx.fillRect(-24, -20 + i * 22, 48, 5); }
    if (kind === "phone") { rr(-46, -80, 92, 160, 16); ctx.stroke(); ctx.fillRect(-12, 62, 24, 5); }
    if (kind === "hood") { ctx.beginPath(); ctx.moveTo(-50, 56); ctx.quadraticCurveTo(-56, -40, 0, -58); ctx.quadraticCurveTo(56, -40, 50, 56); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -6, 24, 30, 0, 0, 7); ctx.fill(); ctx.fillStyle = C.stage; ctx.fillRect(-14, -12, 10, 5); ctx.fillRect(4, -12, 10, 5); }
    if (kind === "x") { ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-22, -22); ctx.lineTo(22, 22); ctx.moveTo(22, -22); ctx.lineTo(-22, 22); ctx.stroke(); }
    ctx.restore();
  }
  // a dot travelling along a straight path, looping
  function packet(x1, y1, x2, y2, t, speed, color, glow, n = 3) {
    for (let i = 0; i < n; i++) { const k = ((t * speed) + i / n) % 1; dot(lerp(x1, x2, k), lerp(y1, y2, k), 9, color, glow); }
  }
  function stamp(s, x, y, color, k, rot = -0.12, px = 54) {
    if (k <= 0) return;
    const sc = lerp(1.8, 1, backOut(k));
    ctx.save(); ctx.globalAlpha *= clamp(k * 2); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.font = F.mono(500, px); ctx.letterSpacing = "4px"; const w = ctx.measureText(s).width + 50;
    rr(-w / 2, -px * 0.85, w, px * 1.7, 14); ctx.lineWidth = 6; ctx.strokeStyle = color; ctx.stroke();
    ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, 0, 4);
    ctx.restore();
  }
  const HEX = "0123456789abcdef";
  const hexRow = (seed, n) => { let s = ""; for (let i = 0; i < n; i++) s += (i && i % 4 === 0 ? " " : "") + HEX[Math.floor(rnd(seed + i * 3.1) * 16)]; return s; };

  // extra icons for this story
  function icon3(kind, cx, cy, s, color, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.lineWidth = 5; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (kind === "card") { rr(-64, -42, 128, 84, 12); ctx.stroke(); ctx.fillRect(-64, -22, 128, 12); ctx.fillRect(-44, 16, 36, 8); }
    if (kind === "bank") { ctx.beginPath(); ctx.moveTo(-60, -20); ctx.lineTo(0, -56); ctx.lineTo(60, -20); ctx.closePath(); ctx.stroke(); for (let i = 0; i < 4; i++) ctx.fillRect(-46 + i * 28, -10, 8, 48); ctx.fillRect(-62, 44, 124, 8); }
    if (kind === "route") { ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.stroke(); for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 0.9 + Math.PI / 2; ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(60, (i - 1) * 34); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(-22, 0); ctx.stroke(); }
    if (kind === "radar") { ctx.beginPath(); ctx.arc(0, 0, 54, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(38, -38); ctx.stroke(); }
    if (kind === "finger") { for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(0, 6, 14 + i * 13, 22 + i * 14, 0, Math.PI * 1.05, Math.PI * 2.0); ctx.stroke(); } }
    if (kind === "reel") { rr(-66, -50, 132, 100, 14); ctx.stroke(); ctx.fillRect(-23, -50, 4, 100); ctx.fillRect(19, -50, 4, 100); }
    if (kind === "pin") { ctx.beginPath(); ctx.arc(0, -16, 26, Math.PI * 0.85, Math.PI * 2.15); ctx.lineTo(0, 46); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -16, 9, 0, 7); ctx.fill(); }
    if (kind === "ledger") { rr(-56, -64, 112, 128, 10); ctx.stroke(); for (let i = 0; i < 4; i++) ctx.fillRect(-36, -36 + i * 24, 72, 5); }
    ctx.restore();
  }

  // ---------- story kit ----------
  const mmss = (s) => { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
  // stopwatch ring: frac 0..1 around, big centre text
  function stopwatch(cx, cy, r, frac, big, small, a = 1, col = C.acc) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.lineWidth = 22; ctx.strokeStyle = "rgba(255,255,255,0.10)"; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(frac)); ctx.strokeStyle = col; ctx.lineCap = "round";
    ctx.shadowColor = C.accGlow; ctx.shadowBlur = 24; ctx.stroke(); ctx.shadowBlur = 0;
    for (let i = 0; i < 60; i += 5) { const an = i / 60 * Math.PI * 2; ctx.fillStyle = "rgba(220,225,255,0.5)"; ctx.beginPath(); ctx.arc(cx + Math.cos(an) * (r - 34), cy + Math.sin(an) * (r - 34), 4, 0, 7); ctx.fill(); }
    rr(cx - 26, cy - r - 52, 52, 28, 8); ctx.fillStyle = col; ctx.fill();
    glowText(big, cx, cy + r * 0.16, F.num(Math.round(r * 0.5)), col, C.accGlow, 1);
    if (small) txt(small, cx, cy + r * 0.16 + 56, F.mono(500, 26), C.n2, "center", 1, 2);
    ctx.restore();
  }
  // switch toggle inside a card
  function toggle(x, y, on, a = 1, bad = false) {
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x, y - 22, 84, 44, 22); ctx.fillStyle = on ? C.ok : bad ? C.red : C.s4; ctx.fill();
    dot(lerp(x + 22, x + 62, clamp(on)), y, 17, "#FFFFFF");
    ctx.restore();
  }
  // bell icon
  function bell(cx, cy, s, color, a = 1, off = false) {
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.lineWidth = 6; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-40, 30); ctx.quadraticCurveTo(-34, 22, -34, -6); ctx.quadraticCurveTo(-34, -44, 0, -46); ctx.quadraticCurveTo(34, -44, 34, -6); ctx.quadraticCurveTo(34, 22, 40, 30); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 40, 9, 0, 7); ctx.fill();
    if (off) { ctx.beginPath(); ctx.moveTo(-50, -50); ctx.lineTo(50, 50); ctx.stroke(); }
    ctx.restore();
  }
  // event row in a log card
  function evRow(x, y, w, name, ts, col, a = 1, tag = null, tagCol = C.red) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x, y, w, 64, 14); ctx.fillStyle = tag ? (tagCol === C.red ? C.redDim : C.accDim) : C.s2; ctx.fill();
    dot(x + 30, y + 32, 10, col);
    txt(name, x + 56, y + 42, F.mono(500, 26), C.t1);
    txt(ts, x + w - 24, y + 42, F.mono(400, 24), C.t2, "right");
    if (tag) chip(tag, x + 270, y + 32, "#FFFFFF", tagCol, 1, "left", 20);
    ctx.restore();
  }
  const EVN = [["deposit", C.pastel[0]], ["bet_placed", C.pastel[4]], ["bet_settled", C.pastel[2]], ["loss", C.pastel[1]], ["login", C.pastel[3]]];


  // ---------- story kit ----------
  const euro = (n) => "€" + Math.round(n).toLocaleString("en-US");
  // big amber CTA-style button
  function bigChip(s, cx, cy, t, a = 1, px = 32) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    const sc = 1 + 0.03 * Math.sin(t * 5);
    ctx.translate(cx, cy); ctx.scale(sc, sc);
    ctx.font = F.ui(800, px); const w = ctx.measureText(s).width + 70;
    rr(-w / 2, -50, w, 100, 50); ctx.fillStyle = C.acc; ctx.shadowColor = C.accGlow; ctx.shadowBlur = 30; ctx.fill(); ctx.shadowBlur = 0;
    txt(s, 0, 12, F.ui(800, px), C.onAcc, "center");
    ctx.restore();
  }
  // card row: key on the left, value on the right
  function kv(x, y, w, k, v, col, a, hl = null) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x, y, w, 88, 18); ctx.fillStyle = hl || C.s2; ctx.fill();
    txt(k, x + 30, y + 56, F.ui(600, 32), C.t2);
    txt(v, x + w - 30, y + 57, F.ui(800, 36), col, "right");
    ctx.restore();
  }
  // a balance scale, tilt in radians
  function scale(cx, cy, tilt, a = 1) {
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.strokeStyle = C.n1; ctx.fillStyle = C.n1; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx, cy - 10); ctx.lineTo(cx, cy + 330); ctx.stroke();
    rr(cx - 110, cy + 320, 220, 24, 12); ctx.fill();
    dot(cx, cy - 14, 16, C.acc, C.accGlow);
    const L = 330, dx = Math.cos(tilt) * L, dy = Math.sin(tilt) * L;
    ctx.beginPath(); ctx.moveTo(cx - dx, cy - dy); ctx.lineTo(cx + dx, cy + dy); ctx.stroke();
    ctx.restore();
    return [[cx - dx, cy - dy], [cx + dx, cy + dy]];
  }

  // ---------- scenes ----------
  // ---------- story kit (card rips) ----------
  const usd = (n, d = 0) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  // a foil card pack; tear 0..1 opens the top; no brand art
  function cardPack(cx, cy, w, h, price, tear, t, a = 1) {
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    const sh = (Math.sin(t * 2) + 1) / 2;
    g.addColorStop(0, "#5B7CFA"); g.addColorStop(clamp(0.35 + sh * 0.3), "#C3A6FF"); g.addColorStop(1, "#FF9A8B");
    ctx.shadowColor = "rgba(5,6,25,0.5)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    rr(-w / 2, -h / 2 + tear * 40, w, h - tear * 40, 22); ctx.fillStyle = g; ctx.fill();
    ctx.shadowColor = "transparent";
    // crimped top
    if (tear < 0.5) { ctx.fillStyle = "rgba(255,255,255,0.35)"; for (let i = 0; i < 12; i++) ctx.fillRect(-w / 2 + 10 + i * (w - 20) / 12, -h / 2 + 8, (w - 20) / 24, 22); }
    else { ctx.save(); ctx.translate(-w / 2 + 20, -h / 2 + 10 - tear * 60); ctx.rotate(-0.4 * tear); ctx.fillStyle = "#C3A6FF"; rr(0, 0, w - 40, 36, 8); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.font = F.mono(500, 26); ctx.textAlign = "center"; ctx.letterSpacing = "4px";
    ctx.fillText("CARD PACK", 0, h / 2 - 40);
    // price tag
    ctx.save(); ctx.translate(w / 2 - 20, -h / 2 + 90); ctx.rotate(0.12);
    rr(-60, -36, 120, 72, 14); ctx.fillStyle = C.acc; ctx.fill();
    ctx.fillStyle = C.onAcc; ctx.font = F.num(44); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.letterSpacing = "0px"; ctx.fillText(price, 0, 4);
    ctx.restore();
    ctx.restore();
  }
  // a graded card in a clear case (generic, no brand)
  function slab(cx, cy, w, h, title, sub, a = 1, glow = false, t = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    if (glow) { ctx.shadowColor = C.accGlow; ctx.shadowBlur = 40 + 10 * Math.sin(t * 5); }
    rr(-w / 2, -h / 2, w, h, 18); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = 3; ctx.strokeStyle = C.s4; ctx.stroke();
    rr(-w / 2 + 16, -h / 2 + 16, w - 32, 54, 10); ctx.fillStyle = C.s3; ctx.fill();
    ctx.fillStyle = C.t1; ctx.font = F.mono(500, 22); ctx.textAlign = "center"; ctx.fillText(title, 0, -h / 2 + 52);
    const g = ctx.createLinearGradient(0, -h / 2 + 80, 0, h / 2 - 16);
    g.addColorStop(0, "#8FB2FF"); g.addColorStop(1, "#C3A6FF");
    rr(-w / 2 + 26, -h / 2 + 84, w - 52, h - 110, 10); ctx.fillStyle = g; ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.beginPath(); ctx.arc(0, 10, Math.min(w, h) * 0.16, 0, 7); ctx.fill();
    if (sub) { ctx.fillStyle = C.t1; ctx.font = F.ui(700, 24); ctx.fillText(sub, 0, h / 2 - 34); }
    ctx.restore();
  }
  // three test boxes across the top: [label, tickTime]
  function tests(t, ticks, y = 290, hl = -1) {
    const L = ["PAYMENT", "CHANCE", "PRIZE"];
    L.forEach((s, i) => {
      const x = 110 + i * 295, on = ticks[i] != null && t >= ticks[i];
      const k = ticks[i] != null ? pop(t, ticks[i], 0.35) : 0;
      panel(x, y, 270, 120, 24, 1, 1, i === hl ? C.acc : on ? C.ok : null);
      rr(x + 24, y + 32, 56, 56, 12); ctx.fillStyle = on ? C.ok : C.s3; ctx.fill();
      if (on) { ctx.save(); ctx.translate(x + 52, y + 60); ctx.scale(lerp(1.6, 1, clamp(k)), lerp(1.6, 1, clamp(k))); icon("check", 0, 0, 0.8, "#FFFFFF"); ctx.restore(); }
      txt(s, x + 100, y + 72, F.mono(500, 28), C.t1, "left", 1, 2);
    });
  }

  // ---------- scenes ----------
  const scenes = {
    // 0: hook — a $1 pack; New York's regulator says rips are gambling
    0(t, S) {
      const ph = (t % 2.4) / 2.4, tear = inOut(seg(ph, 0.2, 0.45)) * (1 - seg(ph, 0.9, 1));
      const rise = inOut(seg(ph, 0.4, 0.7)) * (1 - seg(ph, 0.9, 1));
      slab(300, 560 - rise * 150, 200, 280, "GRADED CARD", "real card", rise);
      cardPack(300, 600, 300, 420, "$1", tear, t);
      const hp = 1 + 0.04 * Math.sin(t * 5);
      ctx.save(); ctx.translate(760, 560); ctx.scale(hp, hp);
      glowText("$1", 0, 0, F.num(230), C.acc, C.accGlow, 1); ctx.restore();
      txt("card pack", 760, 640, F.ui(700, 38), C.n1, "center");
      panel(110, 880, 860, 250, 28, 1, 1, C.red);
      label("new york state gaming commission", 150, 940, C.t3);
      txt("Digital rips:", 150, 1010, F.ui(800, 44), C.t1);
      txt("unauthorized gambling", 150, 1070, F.ui(800, 44), C.red);
      stamp("GAMBLING?", 820, 930, C.red, Math.max(0.6, seg(t, Q.gamb0 - 0.2, Q.gamb0 + 0.2)), -0.1, 28);
      SRC("NYSGC VIA SBC AMERICAS · GAMINGTODAY · COVERS · DEC 2026", 540, 1215, 1, "center");
    },
    // 1: how a digital rip works
    1(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      node(110, 280, 380, 140, "user", "You pay", "in an app", p, { titlePx: 36 });
      const op = pop(t, Q.opens - 0.3, 0.4);
      const tear = inOut(seg(t, Q.opens, Q.opens + 0.6));
      cardPack(780, 400, 220, 300, "$", tear, t, op);
      arrow(490, 350, 650, 380, clamp(op), C.n3, 4);
      const rk = pop(t, Q.real1 - 0.3, 0.45);
      slab(540, 800, 240, 330, "GRADED · VAULTED", "a real card", rk, true, t);
      arrow(760, 560, 640, 640, clamp(rk), C.n3, 4);
      const ok = seg(t, Q.yours - 0.3, Q.yours + 0.1);
      ["keep", "ship", "sell back"].forEach((s, i) => chip(s, 290 + i * 250, 1080, i === 2 ? C.onAcc : C.t1, i === 2 ? C.acc : "#FFFFFF", ok, "center", 28));
      txt("the physical card sits in a vault", 540, 1170, F.ui(600, 30), C.n2, "center", ok);
    },
    // 2: PrizePicks Packs — nine price tiers and the top card's estimated value
    2(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(110, 260, 860, 520, 30, 1, 1);
      label("prizepicks packs · 9 tiers", 150, 318, C.t3);
      const tiers = [1, 5, 10, 25, 50, 100, 250, 1000, 2500];
      tiers.forEach((v, i) => {
        const k = inOut(seg(t, Q.from - 0.3 + i * 0.1, Q.from + i * 0.1 + 0.2));
        const h = (30 + Math.log10(v) * 105) * k, x = 160 + i * 88;
        rr(x, 690 - h, 64, Math.max(4, h), 10); ctx.fillStyle = i === 0 ? C.acc : i === 8 ? C.red : C.pastel[i % 6]; ctx.fill();
        txt(v >= 1000 ? "$" + v / 1000 + "k" : "$" + v, x + 32, 735, F.mono(500, 22), C.t2, "center", k);
      });
      ctx.restore();
      const mk = pop(t, Q.top - 0.3, 0.4);
      const k = inOut(seg(t, Q.top, Q.m8 + 0.4));
      glowText(k >= 1 ? "$8,040,000" : usd(8040000 * k), 540, 940, F.num(120), C.acc, C.accGlow, 0.3 + 0.7 * clamp(mk));
      txt("top card · PrizePicks' estimated value", 540, 1010, F.ui(600, 32), C.n1, "center", clamp(mk));
      SRC("PRIZEPICKS PRESS RELEASE · CARDLINES · 21 OCT 2026", 540, 1215, clamp(p), "center");
    },
    // 3: the three-part test
    3(t, S) {
      tests(t, [null, null, null], 290);
      const k = [Q.payment3, Q.chance3, Q.prize3];
      [["PAYMENT", "did you pay to play?"], ["CHANCE", "is the result luck?"], ["PRIZE", "can you win value?"]].forEach(([s, q], i) => {
        const a = pop(t, k[i] - 0.4, 0.4);
        ctx.save(); ctx.globalAlpha = clamp(a);
        panel(110, 470 + i * 150, 860, 125, 24, 1, 1);
        txt(String(i + 1), 160, 550 + i * 150, F.num(60), C.acc);
        txt(q, 230, 548 + i * 150, F.ui(700, 38), C.t1);
        ctx.restore();
      });
      const qk = pop(t, Q.three - 0.3, 0.4);
      glowText("all three = gambling", 540, 1050, F.num(60), C.acc, C.accGlow, clamp(qk) * (0.85 + 0.15 * Math.sin(t * 4)));
      txt("the usual US test · it varies by state", 540, 1120, F.ui(600, 30), C.n2, "center", clamp(qk));
      SRC("US FISH & WILDLIFE ETHICS GUIDE · VIRGINIA LAW REVIEW", 540, 1215, clamp(qk), "center");
    },
    // 4: payment — real money in
    4(t, S) {
      tests(t, [Q.money - 0.1, null, null], 290, 0);
      const p = pop(t, S.t0 + 0.1, 0.4);
      node(110, 520, 360, 150, "wallet", "Your card", "real money", p, { titlePx: 36 });
      cardPack(800, 620, 220, 300, "$1", 0, t, p);
      arrow(470, 595, 670, 610, clamp(pop(t, Q.buy - 0.2, 0.4)), C.n3, 4);
      if (t > Q.buy) packet(475, 595, 665, 610, t, 1.2, C.acc, C.accGlow, 3);
      const mk = pop(t, Q.money - 0.2, 0.4);
      glowText("−$1.00", 540, 970, F.num(110), C.acc, C.accGlow, 0.3 + 0.7 * clamp(mk));
      txt("you pay before you see the card", 540, 1050, F.ui(700, 34), C.n1, "center", clamp(mk));
    },
    // 5: chance — a random pull
    5(t, S) {
      tests(t, [S.t0 - 0.5, Q.random - 0.1, null], 290, 1);
      const p = pop(t, S.t0 + 0.1, 0.4);
      const pick = Math.floor(t * 5) % 5;
      for (let i = 0; i < 5; i++) {
        const x = 170 + i * 185, on = i === pick && t < Q.random + 0.3 || (t >= Q.random + 0.3 && i === 3);
        ctx.save(); ctx.globalAlpha = clamp(p);
        ctx.translate(x, 680 + (on ? -30 : 0));
        rr(-75, -110, 150, 220, 16); ctx.fillStyle = on ? C.acc : "rgba(255,255,255,0.95)"; ctx.fill();
        txt("?", 0, 26, F.num(90), on ? C.onAcc : C.t3, "center");
        ctx.restore();
      }
      const rk = pop(t, Q.random - 0.2, 0.4);
      glowText("random pull", 540, 1000, F.num(90), C.acc, C.accGlow, 0.3 + 0.7 * clamp(rk));
      txt("you don't choose the card", 540, 1070, F.ui(700, 34), C.n1, "center", clamp(p));
    },
    // 6: prize — a $1 pack holds a card worth $0.30 to $20 (PrizePicks)
    6(t, S) {
      tests(t, [S.t0 - 0.5, S.t0 - 0.5, Q.d20], 290, 2);
      const p = pop(t, S.t0 + 0.1, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(110, 480, 860, 300, 28, 1, 1);
      label("typical $1 pack · card value", 150, 540, C.t3);
      const x0 = 170, x1 = 910, y = 640;
      rr(x0, y - 14, x1 - x0, 28, 14); ctx.fillStyle = C.s3; ctx.fill();
      const fill = inOut(seg(t, Q.c30, Q.d20 + 0.3));
      const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, C.pastel[0]); g.addColorStop(1, C.acc);
      rr(x0, y - 14, Math.max(28, (x1 - x0) * fill), 28, 14); ctx.fillStyle = g; ctx.fill();
      const m = x0 + (x1 - x0) * (0.5 + 0.45 * Math.sin(t * 2.3) * Math.sin(t * 0.9));
      dot(m, y, 22, "#FFFFFF"); dot(m, y, 14, C.acc);
      txt("$0.30", x0, 720, F.num(48), C.t1);
      txt("$20", x1, 720, F.num(48), C.t1, "right");
      txt("your pack: $1", 540, 735, F.mono(500, 24), C.t2, "center");
      ctx.restore();
      const hk = pop(t, Q.d20 - 0.2, 0.4);
      glowText("30¢ – $20", 540, 960, F.num(110), C.acc, C.accGlow, 0.3 + 0.7 * clamp(hk));
      txt("for a $1 pack, PrizePicks says", 540, 1035, F.ui(700, 32), C.n1, "center", clamp(hk));
      SRC("PRIZEPICKS VIA CARDLINES · ROTOWIRE · 2026", 540, 1215, clamp(p), "center");
    },
    // 7: the turn — the instant buyback
    7(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      slab(300, 640, 300, 420, "YOUR PULL", "example card", p, false, t);
      const bk = pop(t, Q.dont - 0.3, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(bk);
      panel(520, 450, 450, 140, 26, 1, 1);
      txt("Ship it", 570, 535, F.ui(800, 40), C.t3);
      icon2("mail", 900, 520, 0.45, C.t3);
      ctx.restore();
      const sk = pop(t, Q.sell - 0.3, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(sk); const s = 1 + 0.04 * Math.sin(t * 6); ctx.translate(745, 710); ctx.scale(s, s);
      rr(-225, -70, 450, 140, 70); ctx.fillStyle = C.acc; ctx.shadowColor = C.accGlow; ctx.shadowBlur = 40; ctx.fill(); ctx.shadowBlur = 0;
      txt("SELL BACK", 0, 16, F.num(52), C.onAcc, "center");
      ctx.restore();
      txt("instantly", 745, 850, F.num(64), "#FFB23E", "center", seg(t, Q.inst - 0.3, Q.inst + 0.1));
      txt("buyback", 540, 1060, F.num(110), C.n1, "center", clamp(p) * 0.25);
    },
    // 8: PrizePicks pays 100% of its own price into the app balance
    8(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      slab(250, 560, 240, 340, "SOLD BACK", "example card", p);
      const ak = clamp(pop(t, Q.straight - 0.4, 0.4));
      arrow(380, 560, 600, 560, ak, C.acc, 6);
      if (ak >= 1) packet(385, 560, 595, 560, t, 1.4, C.acc, C.accGlow, 3);
      ctx.save(); ctx.globalAlpha = clamp(pop(t, Q.straight - 0.2, 0.4));
      panel(610, 440, 360, 240, 28, 1, 1, C.ok);
      label("app balance", 640, 500, C.t3);
      const bal = 25 + 12.4 * inOut(seg(t, Q.bal - 0.4, Q.bal + 0.3));
      txt(usd(bal, 2), 940, 600, F.num(60), C.ok, "right");
      txt("example", 640, 650, F.mono(400, 22), C.t3);
      ctx.restore();
      const hk = pop(t, Q.p100 - 0.3, 0.4);
      ctx.save(); ctx.translate(540, 920); const s = 1 + 0.03 * Math.sin(t * 4); ctx.scale(s, s);
      glowText("100%", 0, 0, F.num(170), C.acc, C.accGlow, 0.3 + 0.7 * clamp(hk)); ctx.restore();
      txt("of PrizePicks' own market price", 540, 1010, F.ui(700, 34), C.n1, "center", clamp(hk));
      txt("usable on all PrizePicks products", 540, 1060, F.ui(500, 28), C.n2, "center", clamp(pop(t, Q.bal - 0.2, 0.4)));
      SRC("PRIZEPICKS HELP CENTER · ROTOWIRE · 2026", 540, 1215, clamp(p), "center");
    },
    // 9: pay → random → cash out loop + New York's regulator quote
    9(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      const cx = 540, cy = 560, R = 210;
      ctx.save(); ctx.globalAlpha = clamp(p);
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.stroke();
      const sp = 0.6 + 1.6 * seg(t, S.t0, Q.cash9 + 0.5);
      const an = t * sp * 2.2;
      dot(cx + Math.cos(an) * R, cy + Math.sin(an) * R, 16, C.acc, C.accGlow);
      [["Pay", Q.pay9, -Math.PI / 2], ["Random", Q.rand9, Math.PI / 6], ["Cash out", Q.cash9, Math.PI * 5 / 6]].forEach(([s, at, a]) => {
        const k = pop(t, at - 0.2, 0.35);
        const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
        ctx.save(); ctx.globalAlpha *= 0.4 + 0.6 * clamp(k);
        rr(x - 120, y - 44, 240, 88, 44); ctx.fillStyle = "#FFFFFF"; ctx.fill();
        txt(s, x, y + 13, F.ui(800, 36), C.t1, "center");
        ctx.restore();
      });
      txt("seconds", cx, cy + 14, F.num(50), "#FFB23E", "center");
      ctx.restore();
      const qk = pop(t, Q.calls - 0.3, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(qk);
      panel(110, 860, 860, 290, 28, 1, 1, C.red);
      label("ny state gaming commission spokesperson", 150, 920, C.t3);
      txt("“the latest online gambling trend", 150, 990, F.ui(800, 36), C.t1);
      txt("masquerading as harmless", 150, 1045, F.ui(800, 36), C.red, "left", seg(t, Q.masq - 0.2, Q.masq + 0.2));
      txt("entertainment”", 150, 1100, F.ui(800, 36), C.red, "left", seg(t, Q.ent - 0.3, Q.ent + 0.1));
      ctx.restore();
      SRC("SBC AMERICAS VIA GAMINGTODAY · COVERS (BARRON'S) · DEC 2026", 540, 1215, clamp(qk), "center");
    },
    // 10: the platforms' view — collectibles, not bets
    10(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      const tilt = lerp(0, 0.16, inOut(seg(t, Q.coll - 0.4, Q.coll + 0.4))) + 0.015 * Math.sin(t * 2.5);
      const [Lp, Rp] = scale(540, 470, tilt, clamp(p));
      slab(Lp[0], Lp[1] + 150, 170, 240, "COLLECTIBLE", "real card", p);
      ctx.save(); ctx.globalAlpha = clamp(p) * 0.85;
      rr(Rp[0] - 100, Rp[1] + 60, 200, 150, 20); ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.fill();
      txt("BET?", Rp[0], Rp[1] + 155, F.num(56), C.red, "center");
      ctx.restore();
      ctx.save(); ctx.globalAlpha = clamp(pop(t, Q.disagree - 0.2, 0.4));
      panel(110, 930, 860, 200, 26, 1, 1);
      label("platforms' view", 150, 985, C.t3);
      txt("“purchases of digital goods", 150, 1045, F.ui(800, 34), C.t1);
      txt("rather than gambling”", 150, 1095, F.ui(800, 34), C.t1);
      ctx.restore();
      SRC("PHYGITALS TERMS · DEADSPIN · 2026", 540, 1215, clamp(p), "center");
    },
    // 11: no court ruling yet; a New York ban bill planned
    11(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(110, 270, 860, 330, 28, 1, 1);
      label("us courts · are digital rips gambling?", 150, 328, C.t3);
      txt("Ruling:", 150, 430, F.ui(800, 48), C.t1);
      const cur = Math.floor(t * 2) % 2 ? "_" : "";
      txt("none yet" + cur, 360, 430, F.ui(800, 48), C.red, "left", seg(t, Q.ruled - 0.3, Q.ruled));
      txt("not currently classified as gambling", 150, 520, F.ui(600, 30), C.t2);
      ctx.restore();
      const bk = pop(t, Q.law - 0.3, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(bk);
      panel(110, 660, 860, 360, 28, 1, 1, C.acc);
      label("new york · assembly member clyde vanel", 150, 718, C.t3);
      txt("Planned bill (2027):", 150, 800, F.ui(800, 44), C.t1);
      txt("ban offering or promoting", 150, 870, F.ui(700, 38), C.t2);
      txt("digital rips in the state", 150, 922, F.ui(700, 38), C.t2);
      ctx.restore();
      stamp("PLANNED", 800, 980, C.acc, seg(t, Q.ban - 0.1, Q.ban + 0.3), -0.08, 32);
      SRC("CASINO.ORG · DEADSPIN · COVERS · GAMINGTODAY · DEC 2026", 540, 1215, clamp(p), "center");
    },
    // 12: verdict — three boxes ticked; the buyback makes it look like a bet
    12(t, S) {
      const tk = Q.boxes - 0.4;
      tests(t, [tk - 0.3, tk - 0.15, tk], 290);
      const bk = pop(t, Q.bb12 - 0.3, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(bk);
      panel(110, 480, 860, 260, 30, 1, 1, C.acc);
      txt("+ instant buyback", 540, 580, F.num(64), C.t1, "center");
      txt("pay → random → cash out", 540, 660, F.mono(500, 30), C.t2, "center");
      ctx.restore();
      const lk = seg(t, Q.look - 0.3, Q.look + 0.1);
      ctx.save(); ctx.translate(540, 940); const s = 1 + 0.05 * Math.sin(t * 5); ctx.scale(s, s);
      glowText("looks like a bet", 0, 0, F.num(84), C.acc, C.accGlow, lk); ctx.restore();
    },
    // 13: CTA — set a monthly limit; send to the friend who chases grails
    13(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(80, 260, 920, 600, 34, 1, 1, C.acc);
      label("before you rip", 540, 330, C.acc, 1, "center");
      const on = inOut(seg(t, Q.limit - 0.1, Q.limit + 0.5));
      rr(130, 380, 820, 130, 22); ctx.fillStyle = C.s2; ctx.fill();
      txt("Monthly limit", 170, 440, F.ui(800, 40), C.t1);
      txt(on > 0.5 ? "on · you pick the number" : "off", 170, 484, F.ui(500, 28), on > 0.5 ? C.ok : C.t3);
      ctx.save(); ctx.translate(860, 445); ctx.scale(1.3, 1.3); toggle(-42, 0, on, 1); ctx.restore();
      const sk = seg(t, Q.limit, Q.limit + 0.4);
      rr(170, 590, 740, 16, 8); ctx.fillStyle = C.s3; ctx.fill();
      const sx = 170 + 740 * (0.3 + 0.05 * Math.sin(t * 2)) * sk;
      rr(170, 590, Math.max(16, sx - 170), 16, 8); ctx.fillStyle = C.acc; ctx.fill(); dot(sx, 598, 20, "#FFFFFF"); dot(sx, 598, 12, C.acc);
      icon("check", 180, 700, 0.8, C.ok, sk); txt("count packs as spending, not saving", 230, 714, F.ui(700, 32), C.t1, "left", sk);
      txt("18+ · educational, not gambling advice", 540, 815, F.mono(400, 22), C.t3, "center");
      ctx.restore();
      bigChip("↗ SEND TO THE FRIEND WHO CHASES GRAILS", 540, 1000, t, pop(t, Q.send - 0.15, 0.45), 30);
      const gk = pop(t, Q.grails - 0.3, 0.4);
      if (gk > 0) txt("pay · random · cash out", 540, 1160, F.ui(700, 32), C.n1, "center", clamp(gk));
    },
    // 14: end card — takeaway + follow line (on screen only)
    14(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.5);
      ctx.save(); ctx.globalAlpha = clamp(p) * 0.95;
      glowText("$1", 540, 540 + Math.sin(t * 2) * 6, F.num(220), C.acc, C.accGlow, 1);
      ctx.restore();
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(80, 680, 920, 560, 36, 1, 1, C.acc);
      label("takeaway", 540, 750, C.acc, 1, "center");
      ["A $1 pack.", "Or a bet?"].forEach((s, i) => glowText(s, 540, 860 + i * 90, F.num(72), i ? C.acc : C.t1, null, seg(t, S.t0 + 0.1 + i * 0.3, S.t0 + 0.4 + i * 0.3)));
      ["payment", "chance", "prize"].forEach((s, i) => { const on = Math.floor(t * 2) % 3 === i; chip(s, 540 + (i - 1) * 230, 1050, on ? C.onAcc : C.t2, on ? C.acc : C.s3, 1, "center", 24); });
      txt("Follow for one of these every day", 540, 1170, F.ui(600, 34), C.t1, "center", seg(t, S.t0 + 0.6, S.t0 + 1.0));
      ctx.restore();
    }
  };
  function scrambleId(id, k) { let o = ""; for (let i = 0; i < id.length; i++) o += i < 3 || k >= (i + 1) / id.length ? id[i] : "0123456789ABCDEF"[Math.floor(rnd(i * 5 + Math.floor(k * 30)) * 16)]; return o; }

  function render(time) {
    const t = clamp(time, 0, DUR);
    ctx.save();
    bg(t);
    let k = 0;
    for (const s of SCN) if (t >= sceneStart(s)) k = s;
    const S = { t0: sceneStart(k), t1: sceneEnd(k) };
    header(t);
    headline(t, k, S.t0);
    windowCard(t, () => scenes[k](t, S));
    pills(t, k, S.t0);
    captions(t);
    const off = seg(t, DUR - 0.4, DUR);
    if (off > 0) { ctx.fillStyle = `rgba(9,11,34,${off})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }
  window.render = render;

  // ---------- preview driver ----------
  const q = new URLSearchParams(location.search);
  const hud = document.getElementById("hud");
  const fontsReady = (document.fonts && document.fonts.ready) || Promise.resolve();
  fontsReady.then(() => {
    window.READY = true;
    if (q.has("t")) { render(parseFloat(q.get("t"))); return; }
    if (q.has("still")) return;
    const start = performance.now();
    const loop = () => { const tt = ((performance.now() - start) / 1000) % DUR; render(tt); if (hud) hud.textContent = tt.toFixed(1) + " / " + DUR.toFixed(1) + "s"; requestAnimationFrame(loop); };
    loop();
  });
})();
