// Night Glow explainer (vertical 1080x1920). Pure Canvas 2D. No presenter. Default style from 2026-12-06. Story: a slot supplier timed spin speed with a manual stopwatch (UKGC settlement with Stakelogic, 25 Jun 2026) → how to integrate a game provider.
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
  const KICKER = "GAME INTEGRATION";          // status pill under the badge
  const WIN_TITLE = "";
  // one two-line headline per scene (line 2 is the accent line)
  const HEAD = [
    ["1.97 seconds.", "Legal minimum: 2.5."], ["Timed with a", "manual stopwatch."], ["£122,835.", "Live on UK sites."],
    ["New provider?", "Don't buy debt."], ["Step 1:", "an API contract."], ["One ID per call.", "Paid once."],
    ["Step 2:", "lock the tested version."], ["A test is", "a snapshot."], ["15 more games.", "Too fast."],
    ["Measure live,", "then alert."], ["Provider times out?", "Settle or refund."], ["Reconcile daily.", "To the penny."],
    ["A stopwatch missed it.", "Checks catch it."], ["Play slots online?", "Use a licensed site."], ["1.97 seconds.", "Who was timing it?"]
  ];
  // pills under the stage: [text, style] with style "dot" | "dark" (amber, active) | "green" | "plain"
  const PILLS = [
    [["UKGC · 25 Jun 2026", "dot"], ["Tiger Temple 88", "plain"]], [["Stakelogic BV", "dot"], ["Manual timing", "dark"]],
    [["Settlement", "dot"], ["£122,835", "dark"]], [["Operational debt", "dark"]],
    [["bet", "dot"], ["win", "dot"], ["refund", "dot"], ["Contract", "dark"]], [["Unique ID", "dark"], ["IDs are examples", "plain"]],
    [["Tested build", "dot"], ["Version lock", "dark"]], [["Snapshot ≠ live", "dark"]],
    [["16 games in total", "dot"], ["0.001–0.675 s short", "plain"]], [["Logs", "dot"], ["Alerts", "dark"], ["Examples", "plain"]],
    [["Timeout", "dot"], ["Settle or refund", "dark"]], [["Wallet = report", "dark"], ["Example totals", "plain"]],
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
  Q.n197 = wt(0, "1.97", 0.02); Q.fast = wt(0, "fast", 0.35); Q.slot = wt(0, "slot", 0.45); Q.legal = wt(0, "legal", 0.7); Q.min = wt(0, "minimum", 0.8); Q.s25 = wt(0, "2.5", 0.9);
  Q.gc = wt(1, "Gambling", 0.15); Q.supp = wt(1, "supplier", 0.4); Q.stake = wt(1, "Stakelogic", 0.5); Q.checked = wt(1, "checked", 0.6); Q.manual = wt(1, "manual", 0.85); Q.watch = wt(1, "stopwatch", 0.95);
  Q.pay = wt(2, "pay", 0.2); Q.amt = wt(2, "£122,835", 0.3); Q.games2 = wt(2, "games", 0.6); Q.live2 = wt(2, "live", 0.75); Q.sites = wt(2, "sites", 0.95);
  Q.plug = wt(3, "Plug", 0.05); Q.prov3 = wt(3, "provider", 0.3); Q.short = wt(3, "shortcuts", 0.5); Q.debt = wt(3, "debt", 0.65); Q.avoid = wt(3, "avoid", 0.9);
  Q.step1 = wt(4, "Step", 0.05); Q.contract = wt(4, "contract", 0.4); Q.bet4 = wt(4, "bet", 0.55); Q.win4 = wt(4, "win", 0.62); Q.refund4 = wt(4, "refund", 0.7); Q.format = wt(4, "format", 0.95);
  Q.call = wt(5, "call", 0.1); Q.uid = wt(5, "unique", 0.35); Q.retry = wt(5, "retry", 0.65); Q.twice = wt(5, "twice", 0.95);
  Q.step2 = wt(6, "Step", 0.05); Q.cert = wt(6, "certification", 0.2); Q.version = wt(6, "version", 0.55); Q.tested6 = wt(6, "tested", 0.7); Q.block = wt(6, "block", 0.85);
  Q.snap = wt(7, "snapshot", 0.4); Q.livegames = wt(7, "Live", 0.6); Q.watching = wt(7, "watching", 0.95);
  Q.retest = wt(8, "re-tested", 0.15); Q.n15 = wt(8, "15", 0.5); Q.toofast = wt(8, "fast", 0.65); Q.ms = wt(8, "milliseconds", 0.95);
  Q.logs = wt(9, "logs", 0.25); Q.spint = wt(9, "spin", 0.4); Q.err = wt(9, "error", 0.55); Q.uptime = wt(9, "uptime", 0.75); Q.alerts = wt(9, "alerts", 0.95);
  Q.plan = wt(10, "Plan", 0.05); Q.timeout = wt(10, "times", 0.35); Q.mid = wt(10, "mid-round", 0.45); Q.settle = wt(10, "settle", 0.65); Q.refund10 = wt(10, "refund", 0.75); Q.vanish = wt(10, "vanish", 0.95);
  Q.recon = wt(11, "reconcile", 0.1); Q.wallet = wt(11, "wallet's", 0.35); Q.match = wt(11, "match", 0.55); Q.report = wt(11, "report", 0.75); Q.penny = wt(11, "penny", 0.95);
  Q.so = lines[12].t0; Q.past = wt(12, "past", 0.3); Q.watch12 = wt(12, "stopwatch", 0.4); Q.contracts = wt(12, "Contracts", 0.5); Q.tests = wt(12, "tests", 0.6); Q.livec = wt(12, "live", 0.7); Q.miss = wt(12, "miss", 0.95);
  Q.play = lines[13].t0; Q.lic = wt(13, "licensed", 0.3); Q.send = wt(13, "send", 0.55); Q.integ = wt(13, "integrates", 0.85);
  Q.last = lines[14].t0; Q.who = wt(14, "Who", 0.5); Q.timing = wt(14, "timing", 0.8); Q.end = lines[14].t1;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 7 && k !== 12 && k !== 13 && k !== 14) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "grains", { dur: 1.0 }); ev(Q.n197, "hit"); ev(Q.fast, "tick"); ev(Q.min, "lock"); ev(Q.s25, "stamp");
  ev(Q.gc, "pop"); ev(Q.stake, "tick"); ev(Q.manual, "snap"); ev(Q.watch, "stamp");
  ev(Q.pay, "grains", { dur: 0.8 }); ev(Q.amt, "hit"); ev(Q.games2, "pop"); ev(Q.sites, "chime");
  ev(Q.plug, "snap"); ev(Q.short, "drawer"); ev(Q.debt, "drain"); ev(Q.avoid, "tick");
  ev(Q.contract, "snap"); ev(Q.bet4, "tick"); ev(Q.win4, "tick"); ev(Q.refund4, "tick"); ev(Q.format, "lock");
  ev(Q.uid, "pop"); ev(Q.retry, "drawer"); ev(Q.twice, "lock");
  ev(Q.cert, "pop"); ev(Q.version, "tick"); ev(Q.tested6, "chime"); ev(Q.block, "stamp");
  ev(lines[7].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.snap, "hit"); ev(Q.livegames, "rise", { dur: 0.6 }); ev(Q.watching, "tick");
  ev(Q.retest, "pop"); ev(Q.n15, "grains", { dur: 0.9 }); ev(Q.toofast, "alert"); ev(Q.ms, "hit");
  ev(Q.logs, "pop"); ev(Q.spint, "tick"); ev(Q.err, "tick"); ev(Q.uptime, "tick"); ev(Q.alerts, "alarm", { dur: 0.6 });
  ev(Q.plan, "pop"); ev(Q.timeout, "alert"); ev(Q.settle, "snap"); ev(Q.refund10, "snap"); ev(Q.vanish, "drain");
  ev(Q.recon, "pop"); ev(Q.wallet, "tick"); ev(Q.match, "lock"); ev(Q.penny, "chime");
  ev(lines[12].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.contracts, "tick"); ev(Q.tests, "tick"); ev(Q.livec, "lock"); ev(Q.miss, "chime");
  ev(Q.play, "whoosh"); ev(Q.lic, "snap"); ev(Q.send, "pop");
  ev(Q.last, "whoosh"); ev(Q.timing, "chord");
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
  // ---------- story kit (slot stopwatch) ----------
  const gbp = (n, d = 0) => "£" + n.toLocaleString("en-GB", { minimumFractionDigits: d, maximumFractionDigits: d });
  // a reel symbol (simple shapes, no brand art)
  function sym(kind, cx, cy, s) {
    ctx.save(); ctx.translate(cx, cy);
    const col = C.pastel[kind % C.pastel.length];
    ctx.fillStyle = col; ctx.strokeStyle = C.t1; ctx.lineWidth = 3;
    if (kind % 4 === 0) { ctx.beginPath(); ctx.arc(0, 0, 34 * s, 0, 7); ctx.fill(); }
    else if (kind % 4 === 1) { ctx.beginPath(); ctx.moveTo(0, -38 * s); ctx.lineTo(34 * s, 0); ctx.lineTo(0, 38 * s); ctx.lineTo(-34 * s, 0); ctx.closePath(); ctx.fill(); }
    else if (kind % 4 === 2) { rr(-30 * s, -30 * s, 60 * s, 60 * s, 10 * s); ctx.fill(); }
    else { ctx.font = F.num(Math.round(70 * s)); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = C.acc; ctx.fillText("7", 0, 4); }
    ctx.restore();
  }
  // three spinning reels inside a card area; cycle = seconds per spin
  function reels(x, y, w, h, t, cycle, seed = 0) {
    const rw = (w - 40) / 3;
    for (let r = 0; r < 3; r++) {
      const rx = x + r * (rw + 20);
      rr(rx, y, rw, h, 18); ctx.fillStyle = C.s2; ctx.fill();
      ctx.save(); rr(rx, y, rw, h, 18); ctx.clip();
      const ph = (t % cycle) / cycle, spinning = ph < 0.62 + r * 0.1;
      const off = spinning ? (t * 9 + r * 0.37) % 1 : 0;
      const base = Math.floor(t / cycle) * 3 + r + seed;
      for (let i = -1; i <= 2; i++) sym(Math.floor(rnd(base + i * 1.7) * 4), rx + rw / 2, y + h / 2 + (i + off - 0.5) * 110 + 55 - 55, 1);
      ctx.restore();
    }
    ctx.save(); ctx.strokeStyle = "rgba(239,90,90,0.35)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 6, y + h / 2); ctx.lineTo(x + w + 6, y + h / 2); ctx.stroke(); ctx.restore();
  }
  // a small analogue clock face
  function clockIcon(cx, cy, r, t, col, a = 1) {
    ctx.save(); ctx.globalAlpha *= clamp(a);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.stroke();
    const an = t * 3 - Math.PI / 2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(an) * r * 0.75, cy + Math.sin(an) * r * 0.75); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - r * 0.5); ctx.stroke();
    ctx.restore();
  }
  // horizontal time bar (0..3 s)
  function timeBar(x, y, w, sec, col, lab, a = 1, max = 3) {
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x, y, w, 56, 28); ctx.fillStyle = "rgba(255,255,255,0.10)"; ctx.fill();
    rr(x, y, Math.max(56, w * clamp(sec / max)), 56, 28); ctx.fillStyle = col; ctx.fill();
    txt(lab, x, y - 16, F.ui(700, 30), C.n1);
    ctx.restore();
  }

  // ---------- scenes ----------
  const scenes = {
    // 0: hook — a slot spinning every 1.97 s vs the 2.5 s legal minimum
    0(t, S) {
      panel(110, 260, 860, 420, 30, 1, 1);
      label("online slot · spin timer", 150, 318, C.t3);
      chip("TIGER TEMPLE 88", 930, 306, C.t2, C.s3, 1, "left", 20);
      reels(150, 345, 780, 200, t, 1.97);
      // gap meter: fills to 1.97 s each spin, legal line at 2.5 s
      const ph = (t % 1.97);
      const mx = 150, mw = 780, sc = mw / 3;
      rr(mx, 585, mw, 40, 20); ctx.fillStyle = C.s3; ctx.fill();
      rr(mx, 585, Math.max(40, ph * sc), 40, 20); ctx.fillStyle = C.acc; ctx.fill();
      const lx = mx + 2.5 * sc;
      ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = C.red; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(lx, 570); ctx.lineTo(lx, 640); ctx.stroke(); ctx.restore();
      txt("2.5 s min", lx - 12, 662, F.mono(500, 24), C.red, "right");
      txt(ph.toFixed(2) + " s", mx + 10, 662, F.mono(500, 24), C.t2);
      // hero
      const hp = 1 + 0.04 * Math.sin(t * 5);
      ctx.save(); ctx.translate(340, 840); ctx.scale(hp, hp);
      glowText("1.97s", 0, 0, F.num(170), C.acc, C.accGlow, 1); ctx.restore();
      txt("between spins", 600, 790, F.ui(700, 38), C.n1);
      txt("on one UK slot", 600, 840, F.ui(500, 32), C.n2);
      // comparison bars
      timeBar(150, 960, 780, 1.97, C.acc, "This slot · 1.97 s", 1);
      timeBar(150, 1080, 780, 2.5, "rgba(255,255,255,0.85)", "Legal minimum · 2.5 s", 1);
      stamp("TOO FAST", 800, 952, C.red, seg(t, Q.s25 - 0.1, Q.s25 + 0.3), -0.1, 34);
      SRC("UK GAMBLING COMMISSION · IGAMING BUSINESS · JUN 2026", 540, 1215, 1, "center");
    },
    // 1: regulator finding — supplier timed spins by hand
    1(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(110, 260, 860, 430, 30, 1, 1);
      label("regulator finding · great britain", 150, 318, C.t3);
      kv(150, 345, 780, "Supplier", "Stakelogic BV", C.t1, pop(t, Q.supp - 0.2, 0.35));
      kv(150, 448, 780, "Runs games on", "other operators' sites", C.t1, pop(t, Q.stake, 0.35));
      const mk = pop(t, Q.manual - 0.2, 0.35);
      kv(150, 551, 780, "Spin-speed check", "manual stopwatch", C.red, mk, mk > 0.5 ? C.redDim : C.s2);
      ctx.restore();
      // a running hand stopwatch on the sky
      const sw = pop(t, Q.checked - 0.3, 0.45);
      const run = Math.max(0, t - Q.checked);
      stopwatch(300, 950, 150, (run % 2.5) / 2.5, (run % 2.5).toFixed(2), "BY HAND · EXAMPLE", clamp(sw));
      ctx.save(); ctx.globalAlpha = clamp(pop(t, Q.watch - 0.1, 0.4));
      txt("“open to significant", 520, 900, F.ui(700, 36), C.n1);
      txt("inaccuracy”", 520, 948, F.ui(700, 36), "#FFB23E");
      txt("the regulator on stopwatch timing", 520, 996, F.ui(500, 26), C.n2);
      ctx.restore();
      SRC("UKGC PUBLIC STATEMENT · IGAMING BUSINESS · JUN 2026", 540, 1215, clamp(p), "center");
    },
    // 2: £122,835 settlement + games live on UK casino sites
    2(t, S) {
      const k = inOut(seg(t, Q.pay - 0.1, Q.amt + 0.6));
      const mp = 0.35 + 0.65 * clamp(pop(t, S.t0 + 0.05, 0.4));
      glowText(k >= 1 ? "£122,835" : gbp(122835 * k), 540, 440, F.num(150), C.acc, C.accGlow, mp);
      txt("agreed settlement with the regulator", 540, 505, F.ui(600, 32), C.n1, "center", mp);
      // supplier -> sites
      const sp = pop(t, Q.games2 - 0.3, 0.4);
      node(110, 640, 380, 150, "box", "Supplier", "slot games", sp, { iconColor: C.blue });
      const names = ["Casino site", "Casino site", "Casino site"];
      names.forEach((n, i) => {
        const q = pop(t, Q.live2 - 0.2 + i * 0.15, 0.35);
        node(600, 590 + i * 170, 380, 140, "laptop", n, "UK · licensed", q, { iconScale: 0.45 });
        if (q > 0.5) { arrow(490, 715, 600, 660 + i * 170, clamp((q - 0.5) * 2), C.n3, 4); packet(495, 715, 595, 660 + i * 170, t, 0.8, C.acc, C.accGlow, 2); }
      });
      txt("operators not named", 290, 840, F.ui(500, 26), C.n2, "center", sp);
      SRC("UKGC · THELINES · JUN 2026", 540, 1215, mp, "center");
    },
    // 3: operational debt — shortcuts pile up when a provider is plugged in
    3(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      node(110, 270, 360, 140, "box", "New provider", "games API", p, { iconColor: C.blue, titlePx: 29 });
      node(610, 270, 360, 140, "server", "Your platform", "wallet · lobby", p, { titlePx: 29 });
      const plug = inOut(seg(t, Q.plug, Q.prov3 + 0.3));
      ctx.save(); ctx.strokeStyle = C.acc; ctx.lineWidth = 8; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(470, 340); ctx.lineTo(lerp(470, 610, plug), 340); ctx.stroke(); ctx.restore();
      if (plug >= 1) packet(475, 340, 605, 340, t, 1.2, C.acc, C.accGlow, 2);
      const cuts = ["no written spec", "untested build", "no alerts", "no daily check"];
      cuts.forEach((s, i) => {
        const q = pop(t, Q.short - 0.3 + i * 0.22, 0.35); if (q <= 0) return;
        const y = 500 + i * 118;
        ctx.save(); ctx.globalAlpha = clamp(q); ctx.translate(0, (1 - q) * -40);
        panel(110, y, 470, 96, 22, 1, 1);
        icon2("x", 160, y + 48, 0.8, C.red); txt(s, 200, y + 60, F.ui(700, 32), C.t1);
        ctx.restore();
      });
      // debt meter
      const d = inOut(seg(t, Q.short, Q.debt + 0.8)) * 0.85 + 0.03 * Math.sin(t * 3) * seg(t, Q.debt, Q.debt + 0.5);
      label("debt", 790, 500, C.n2, 1, "center");
      rr(720, 520, 140, 470, 30); ctx.fillStyle = "rgba(255,255,255,0.10)"; ctx.fill();
      rr(720, 520 + 470 * (1 - d), 140, 470 * d, 30); ctx.fillStyle = C.acc; ctx.save(); ctx.shadowColor = C.accGlow; ctx.shadowBlur = 30; ctx.fill(); ctx.restore();
      glowText(Math.round(d * 100) + "%", 790, 1060, F.num(64), C.acc, C.accGlow, clamp(p));
      txt("you pay it back later", 540, 1170, F.ui(700, 34), C.n1, "center", seg(t, Q.debt, Q.debt + 0.4));
    },
    // 4: step 1 — the API contract
    4(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(110, 260, 860, 640, 30, 1, 1);
      label("games api contract · v1 · example", 150, 318, C.t3);
      icon("pen", 900, 318, 0.4, C.t3);
      const rows = [["POST /bet", "round_id · amount · currency", Q.bet4], ["POST /win", "round_id · amount", Q.win4], ["POST /refund", "round_id · reason", Q.refund4]];
      rows.forEach(([a, b, at], i) => {
        const q = pop(t, at - 0.25, 0.35);
        const y = 350 + i * 160;
        ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * clamp(q);
        rr(150, y, 780, 130, 20); ctx.fillStyle = q > 0.5 ? C.accDim : C.s2; ctx.fill();
        txt(a, 185, y + 56, F.mono(500, 36), C.t1);
        txt(b, 185, y + 102, F.mono(400, 26), C.t2);
        if (q > 0.5) icon("check", 880, y + 65, 0.9, C.ok);
        ctx.restore();
      });
      ctx.restore();
      const fk = pop(t, Q.format - 0.3, 0.4);
      glowText("1 contract", 540, 1030, F.num(110), C.acc, C.accGlow, 0.3 + 0.7 * clamp(fk));
      txt("both sides sign the same format", 540, 1110, F.ui(600, 32), C.n1, "center", clamp(fk));
    },
    // 5: unique ID — a retried call is recognised and paid once
    5(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(110, 260, 860, 470, 30, 1, 1);
      label("provider → wallet · example", 150, 318, C.t3);
      const r1 = pop(t, Q.call - 0.2, 0.35), r2 = pop(t, Q.retry - 0.2, 0.35);
      evRow(150, 350, 780, "win  £20  id tx_8F3A", "200 OK", C.ok, r1);
      evRow(150, 440, 780, "retry", r2 > 0.5 ? "ignored" : "same id", C.acc, r2, r2 > 0.5 ? "DUPLICATE" : null, C.acc);
      const idk = pop(t, Q.uid - 0.2, 0.4);
      rr(150, 560, 780, 130, 22); ctx.fillStyle = C.s2; ctx.fill();
      txt("Wallet balance", 185, 640, F.ui(600, 32), C.t2);
      const bal = r1 > 0.5 ? 140 : 120;
      txt(gbp(bal, 2), 900, 642, F.num(52), bal > 120 ? C.ok : C.t1, "right");
      txt("example", 185, 676, F.mono(400, 22), C.t3, "left", idk);
      ctx.restore();
      const tw = pop(t, Q.twice - 0.3, 0.4);
      ctx.save(); ctx.translate(540, 900); const s = 1 + 0.03 * Math.sin(t * 4); ctx.scale(s, s);
      glowText("×1", 0, 0, F.num(170), C.acc, C.accGlow, 0.3 + 0.7 * clamp(tw)); ctx.restore();
      txt("same ID → paid once, not twice", 540, 1010, F.ui(700, 34), C.n1, "center", clamp(tw));
      txt("an “idempotency key”", 540, 1060, F.ui(500, 28), C.n2, "center", clamp(tw));
    },
    // 6: step 2 — certify and lock the exact tested version
    6(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      icon("shield", 540, 330, 0.9, C.acc);
      txt("certification", 540, 440, F.ui(700, 34), C.n1, "center");
      ctx.restore();
      const v1 = pop(t, Q.version - 0.3, 0.4), v2 = pop(t, Q.tested6, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(v1);
      panel(110, 500, 860, 190, 26, 1, 1, C.ok);
      txt("game build v2.3.1", 150, 570, F.mono(500, 36), C.t1);
      txt("9f3c…a71e · tested", 150, 630, F.mono(400, 26), C.t2);
      toggle(840, 595, 1, 1);
      chip("LIVE", 700, 595, "#FFFFFF", C.ok, 1, "left", 22);
      ctx.restore();
      ctx.save(); ctx.globalAlpha = clamp(v2);
      panel(110, 730, 860, 190, 26, 1, 1, C.red);
      txt("game build v2.3.2", 150, 800, F.mono(500, 36), C.t1);
      txt("4b0e…c912 · not tested", 150, 860, F.mono(400, 26), C.t2);
      toggle(840, 825, 1 - inOut(seg(t, Q.block - 0.1, Q.block + 0.3)), 1, true);
      ctx.restore();
      stamp("BLOCKED", 680, 795, C.red, seg(t, Q.block - 0.1, Q.block + 0.3), -0.08, 36);
      txt("versions and fingerprints are examples", 540, 1000, F.ui(500, 28), C.n2, "center", clamp(v1));
      const sc = (t * 0.7) % 1; ctx.fillStyle = "rgba(91,124,250,0.12)"; ctx.fillRect(130, 510 + sc * 400, 820, 6);
    },
    // 7: the turn — a test is a snapshot; live games keep running
    7(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(300, 560); ctx.rotate(-0.06);
      panel(-200, -230, 400, 470, 18, 1, 1);
      rr(-170, -200, 340, 300, 10); ctx.fillStyle = C.s3; ctx.fill();
      icon("check", 0, -50, 2.2, C.ok);
      txt("TESTED", 0, 170, F.mono(500, 36), C.t1, "center", 1, 4);
      ctx.restore();
      txt("snapshot", 300, 880, F.ui(700, 36), C.n1, "center", clamp(p));
      const lp = pop(t, Q.livegames - 0.3, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(lp);
      panel(560, 330, 420, 470, 22, 1, 1);
      label("live · every spin", 590, 385, C.t3);
      dot(930, 376, 9 + Math.sin(t * 6) * 2, C.red);
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) { const x = 590 + i * 9, y = 600 + Math.sin(i * 0.6 + t * 4) * 50 + Math.sin(i * 1.7 + t * 2.3) * 30; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.strokeStyle = C.blue; ctx.lineWidth = 5; ctx.stroke();
      txt("day " + (1 + Math.floor(t * 3) % 900), 590, 770, F.mono(500, 26), C.t2);
      ctx.restore();
      txt("live games", 770, 880, F.ui(700, 36), C.n1, "center", clamp(lp));
      glowText("≠", 530, 600, F.num(90), C.acc, C.accGlow, clamp(lp));
      txt("still need watching", 540, 1060, F.num(60), "#FFB23E", "center", seg(t, Q.watching - 0.3, Q.watching + 0.1));
    },
    // 8: re-test found 15 more games too fast
    8(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      for (let i = 0; i < 16; i++) {
        const c = i % 4, r = Math.floor(i / 4), x = 120 + c * 135, y = 270 + r * 135;
        const bad = i > 0 && t >= Q.n15 - 0.3 + i * 0.05;
        rr(x, y, 115, 115, 18); ctx.fillStyle = i === 0 ? C.acc : bad ? "#FFE3E3" : "rgba(255,255,255,0.95)"; ctx.fill();
        if (i === 0) txt("TT88", x + 57, y + 68, F.mono(500, 24), C.onAcc, "center");
        else { sym(i % 4, x + 57, y + 52, 0.55); if (bad) txt("FAST", x + 57, y + 100, F.mono(500, 20), C.red, "center"); }
      }
      ctx.restore();
      const hk = pop(t, Q.n15 - 0.1, 0.4);
      glowText("+15", 820, 470, F.num(170), C.acc, C.accGlow, 0.3 + 0.7 * clamp(hk));
      txt("more games", 820, 535, F.ui(700, 34), C.n1, "center", clamp(hk));
      txt("too fast", 820, 580, F.ui(700, 34), C.n1, "center", clamp(hk));
      const mk = pop(t, Q.ms - 0.4, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(mk);
      panel(110, 860, 860, 230, 26, 1, 1);
      txt("Short of 2.5 s by", 150, 930, F.ui(600, 32), C.t2);
      txt("0.001 – 0.675 s", 150, 1010, F.num(64), C.red);
      txt("many by 42 ms or less", 150, 1062, F.ui(500, 28), C.t2);
      ctx.restore();
      SRC("UKGC PUBLIC STATEMENT · IGAMING BUSINESS · JUN 2026", 540, 1215, clamp(p), "center");
    },
    // 9: monitoring — spin gaps from real logs, an alert below 2.5 s (values are examples)
    9(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(110, 260, 860, 560, 30, 1, 1);
      label("live monitor · example values", 150, 318, C.t3);
      const bx = 150, by = 700, bw = 780, maxS = 3.2, ys = 330 / maxS;
      const ty = by - 2.5 * ys;
      let alarm = false;
      for (let i = 0; i < 20; i++) {
        const n = Math.floor(t * 4) + i;
        let v = 2.55 + rnd(n * 1.3) * 0.5;
        if (n % 23 === 0 && t > Q.spint) { v = 2.1; if (i > 15) alarm = true; }
        const x = bx + i * 39, h = v * ys;
        rr(x, by - h, 28, h, 6); ctx.fillStyle = v < 2.5 ? C.red : C.pastel[0]; ctx.fill();
      }
      ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = C.red; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx, ty); ctx.lineTo(bx + bw, ty); ctx.stroke(); ctx.restore();
      txt("- - 2.5 s minimum", 930, 318, F.mono(500, 24), C.red, "right");
      txt("gap between spins", bx, by + 40, F.mono(400, 24), C.t3);
      txt("error rate 0.2%", bx, by + 84, F.ui(700, 28), C.t1, "left", seg(t, Q.err - 0.2, Q.err + 0.2));
      txt("uptime 99.9%", bx + bw, by + 84, F.ui(700, 28), C.t1, "right", seg(t, Q.uptime - 0.2, Q.uptime + 0.2));
      ctx.restore();
      const ak = seg(t, Q.alerts - 0.3, Q.alerts + 0.1);
      const on = ak > 0 && (alarm || Math.floor(t * 3) % 2 === 0);
      bell(240, 960, 1.1, on ? C.red : C.n2, clamp(p));
      ctx.save(); ctx.globalAlpha = clamp(ak);
      panel(340, 900, 630, 130, 24, 1, 1, C.red);
      txt("ALERT · spin gap under 2.5 s", 370, 955, F.ui(800, 32), C.red);
      txt("game paused · team paged · example", 370, 1000, F.mono(400, 24), C.t2);
      ctx.restore();
    },
    // 10: failure plan — a provider timeout mid-round must settle or refund
    10(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      node(110, 270, 380, 140, "wallet", "Bet placed", "£2 · example", p, { titlePx: 34 });
      const to = pop(t, Q.timeout - 0.3, 0.4);
      node(590, 270, 380, 140, "server", "Provider", "no reply…", to, { titlePx: 34, stroke: C.red });
      arrow(490, 340, 590, 340, clamp(to), C.n3, 4);
      if (to > 0.5) { clockIcon(900, 250, 34, t, C.red); stamp("TIMEOUT", 780, 445, C.red, seg(t, Q.timeout, Q.timeout + 0.3), -0.06, 32); }
      // round state
      const st = pop(t, Q.mid - 0.2, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(st);
      txt("round state: open", 540, 560, F.mono(500, 30), C.n1, "center");
      ctx.restore();
      const a1 = pop(t, Q.settle - 0.2, 0.4), a2 = pop(t, Q.refund10 - 0.2, 0.4), a3 = pop(t, Q.vanish - 0.3, 0.4);
      arrow(440, 590, 280, 670, clamp(a1), C.ok, 5); arrow(640, 590, 800, 670, clamp(a2), C.ok, 5);
      node(110, 680, 380, 140, "check", "Settle", "pay the result", a1, { iconColor: C.ok, titlePx: 36, stroke: C.ok });
      node(590, 680, 380, 140, "check", "Refund", "return the stake", a2, { iconColor: C.ok, titlePx: 36, stroke: C.ok });
      ctx.save(); ctx.globalAlpha = clamp(a3);
      panel(290, 900, 500, 120, 24, 1, 1);
      txt("Vanish", 540, 975, F.ui(800, 40), C.t3, "center");
      ctx.strokeStyle = C.red; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(420, 962); ctx.lineTo(660, 962); ctx.stroke();
      ctx.restore();
      txt("never an option", 540, 1100, F.ui(700, 34), C.n1, "center", clamp(a3));
      const pulse = 0.5 + 0.5 * Math.sin(t * 5); dot(540, 615, 8 + pulse * 3, C.acc, C.accGlow);
    },
    // 11: daily reconciliation — wallet totals match the provider report (example totals)
    11(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      const rows = [12.5, 40, 8.75, 120, 3.2];
      [["Your wallet", 110, Q.wallet], ["Provider report", 560, Q.report]].forEach(([ttl, x, at], j) => {
        const q = pop(t, (j ? at : S.t0) - 0.2, 0.4);
        ctx.save(); ctx.globalAlpha = clamp(j ? q : p);
        panel(x, 260, 410, 600, 26, 1, 1);
        label(ttl, x + 30, 315, C.t3);
        rows.forEach((v, i) => {
          const rk = seg(t, S.t0 + 0.2 + i * 0.18 + j * 0.5, S.t0 + 0.4 + i * 0.18 + j * 0.5);
          txt("round " + (101 + i), x + 30, 385 + i * 70, F.mono(400, 26), C.t2, "left", rk);
          txt(gbp(v, 2), x + 380, 385 + i * 70, F.mono(500, 28), C.t1, "right", rk);
        });
        ctx.fillStyle = C.s3; ctx.fillRect(x + 30, 735, 350, 3);
        txt("Total", x + 30, 800, F.ui(700, 32), C.t1);
        txt(gbp(184.45, 2), x + 380, 800, F.ui(800, 34), C.t1, "right");
        ctx.restore();
      });
      const mk = seg(t, Q.match - 0.2, Q.match + 0.3);
      glowText("=", 540, 590, F.num(100), C.acc, C.accGlow, mk);
      const pk = pop(t, Q.penny - 0.3, 0.4);
      ctx.save(); ctx.translate(540, 1050); const s = 1 + 0.03 * Math.sin(t * 4); ctx.scale(s, s);
      glowText("Δ £0.00", 0, 0, F.num(120), C.acc, C.accGlow, 0.3 + 0.7 * clamp(pk)); ctx.restore();
      txt("every day · example totals", 540, 1120, F.ui(600, 30), C.n2, "center", clamp(pk));
      stamp("MATCH", 540, 900, C.ok, seg(t, Q.penny - 0.2, Q.penny + 0.2), -0.06, 30);
    },
    // 12: verdict — the stopwatch missed it; contracts, tests and live checks catch it
    12(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      stopwatch(300, 520, 160, ((t * 0.5) % 1), "1.97s", "STOPWATCH", clamp(p));
      const xk = seg(t, Q.watch12 - 0.2, Q.watch12 + 0.2);
      if (xk > 0) { ctx.save(); ctx.globalAlpha = xk; ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(170, 390); ctx.lineTo(430, 650); ctx.stroke(); ctx.restore(); }
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(560, 340, 410, 380, 26, 1, 1, C.acc);
      label("checks", 590, 395, C.t3);
      [["contract", Q.contracts], ["tests", Q.tests], ["live checks", Q.livec]].forEach(([s, at], i) => {
        const q = seg(t, at - 0.2, at + 0.2);
        const y = 470 + i * 90;
        rr(590, y - 40, 350, 70, 16); ctx.fillStyle = q > 0.5 ? C.accDim : C.s2; ctx.fill();
        icon("check", 630, y - 5, 0.7, q > 0.5 ? C.ok : C.t3);
        txt(s, 670, y + 6, F.ui(700, 32), C.t1);
      });
      ctx.restore();
      const mk = seg(t, Q.miss - 0.4, Q.miss);
      txt("what eyes miss,", 540, 900, F.num(64), C.n1, "center", mk);
      txt("checks catch", 540, 980, F.num(64), "#FFB23E", "center", mk);
      const sc = (t * 0.8) % 1; ctx.fillStyle = "rgba(255,178,62,0.25)"; ctx.fillRect(580, 350 + sc * 360, 370, 4);
    },
    // 13: CTA — play on a licensed site; send to a friend who integrates casino games
    13(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(80, 260, 920, 600, 34, 1, 1, C.acc);
      label("before you spin", 540, 330, C.acc, 1, "center");
      const on = inOut(seg(t, Q.lic - 0.1, Q.lic + 0.5));
      rr(130, 380, 820, 130, 22); ctx.fillStyle = C.s2; ctx.fill();
      txt("Licensed site?", 170, 440, F.ui(800, 40), C.t1);
      txt(on > 0.5 ? "licence shown on the site" : "not checked yet", 170, 484, F.ui(500, 28), on > 0.5 ? C.ok : C.t3);
      ctx.save(); ctx.translate(860, 445); ctx.scale(1.3, 1.3); toggle(-42, 0, on, 1); ctx.restore();
      const sk = seg(t, Q.lic, Q.lic + 0.4);
      icon("check", 180, 610, 0.8, C.ok, sk); txt("find the licence in the site footer", 230, 624, F.ui(700, 32), C.t1, "left", sk);
      icon("check", 180, 710, 0.8, C.ok, sk); txt("set a deposit limit before you play", 230, 724, F.ui(600, 30), C.t2, "left", sk);
      txt("18+ · educational, not gambling advice", 540, 815, F.mono(400, 22), C.t3, "center");
      ctx.restore();
      bigChip("↗ SEND TO A FRIEND WHO INTEGRATES GAMES", 540, 1000, t, pop(t, Q.send - 0.15, 0.45), 30);
      const sp = pop(t, Q.integ - 0.3, 0.4);
      if (sp > 0) txt("contract · version lock · live alerts", 540, 1160, F.ui(700, 32), C.n1, "center", clamp(sp));
    },
    // 14: end card — takeaway + follow line (on screen only)
    14(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.5);
      ctx.save(); ctx.globalAlpha = clamp(p) * 0.95;
      glowText("1.97s", 540, 520 + Math.sin(t * 2) * 6, F.num(200), C.acc, C.accGlow, 1);
      ctx.restore();
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(80, 680, 920, 560, 36, 1, 1, C.acc);
      label("takeaway", 540, 750, C.acc, 1, "center");
      ["1.97 seconds.", "Who was timing it?"].forEach((s, i) => glowText(s, 540, 850 + i * 90, F.num(68), i ? C.acc : C.t1, null, seg(t, S.t0 + 0.1 + i * 0.3, S.t0 + 0.4 + i * 0.3)));
      ["contract", "tests", "alerts"].forEach((s, i) => { const on = Math.floor(t * 2) % 3 === i; chip(s, 540 + (i - 1) * 230, 1050, on ? C.onAcc : C.t2, on ? C.acc : C.s3, 1, "center", 24); });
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
