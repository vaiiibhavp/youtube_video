// Night Glow explainer (vertical 1080x1920). Pure Canvas 2D. No presenter. Default style from 2026-12-06. Story: AI-found cryptography weaknesses (2026-12-07).
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: badge (top-left) + 1-2-3 step dots (top-right) · kicker status pill (y 148-198) · two-line hero headline (y 210-350,
// line 1 white, line 2 amber with glow) · frameless stage: white UI cards float on the night sky (x 40-1040, y 350-1270;
// scenes draw in a 1080-wide stage, y 230-1290, scaled in) · white pastel-dot pills (y ~1318) · captions (y 1370-1510).
// Text drawn straight on the sky uses C.n1/C.n2/C.n3; text inside white cards uses C.t1/C.t2/C.t3. Sky shifts to dawn for the last 3 scenes.
// Per-reel content to edit: BRAND, KICKER, WIN_TITLE, HEAD, PILLS, cue times (Q), sound events (EV), scenes.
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
  const KICKER = "AI × ENCRYPTION";           // status pill under the badge
  const WIN_TITLE = "";
  // one two-line headline per scene (line 2 is the accent line); <= ~16 chars per line reads best
  const HEAD = [
    ["AI found cracks", "in the padlock."], ["5 December:", "two AI labs."], ["Always there.", "Not published."],
    ["No immediate", "threat, they say."], ["Record today.", "Crack later."], ["Cloudflare:", "2029 → 2027."],
    ["73% already", "post-quantum."], ["Both labs:", "first half 2027."], ["The catch:", "old certificates."],
    ["Not broken today.", "Locks changing."], ["Turn on", "auto-updates."], ["Cracks in the maths.", "New locks coming."]
  ];
  // pills under the stage: [text, style] with style "dot" | "dark" (amber, active) | "green" | "plain"
  const PILLS = [
    [["Joint statement · 5 Dec 2026", "dot"]],
    [["OpenAI", "plain"], ["Anthropic", "plain"], ["Unreleased models", "dark"]],
    [["Reported to US gov", "dot"], ["Methods withheld", "plain"]],
    [["The turn", "dot"], ["NIST PQC unaffected", "green"]],
    [["Record now", "dark"], ["Decrypt later", "plain"]],
    [["Fully post-quantum", "dot"], ["2 years early", "plain"]],
    [["Human connections", "dot"], ["Dec 2026", "plain"]],
    [["Own systems", "dot"], ["Critical first", "plain"]],
    [["Encryption ✓", "green"], ["Identity: classical", "dot"]],
    [["Verdict", "dot"]], [["Chrome 131+", "green"], ["Firefox 132+", "green"]],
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
  const SCN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };

  // ---------- cue times (shared by picture and sound) ----------
  const Q = {};
  Q.ai = wt(0, "AI", 0); Q.cracks = wt(0, "cracks", 0.3); Q.maths = wt(0, "maths", 0.6); Q.pad = wt(0, "padlock", 0.9);
  Q.dec = wt(1, "December", 0.05); Q.oa = wt(1, "OpenAI", 0.15); Q.an = wt(1, "Anthropic", 0.25); Q.unrel = wt(1, "unreleased", 0.35); Q.weak = wt(1, "weaknesses", 0.5); Q.crypto = wt(1, "cryptography", 0.7); Q.prot = wt(1, "protects", 0.85);
  Q.always = wt(2, "always", 0.1); Q.maths2 = wt(2, "maths", 0.3); Q.rep = wt(2, "reported", 0.5); Q.gov = wt(2, "government", 0.7); Q.pub = wt(2, "publish", 0.9);
  Q.but = lines[3].t0; Q.threat = wt(3, "threat", 0.4); Q.std = wt(3, "standards", 0.8); Q.aff = wt(3, "affected", 0.95);
  Q.why = wt(4, "why", 0.1); Q.rec = wt(4, "recorded", 0.5); Q.today = wt(4, "today", 0.7); Q.crk = wt(4, "cracked", 0.9);
  Q.cf = wt(5, "Cloudflare", 0); Q.dead = wt(5, "deadline", 0.3); Q.y29 = wt(5, "2029", 0.7); Q.y27 = wt(5, "2027", 0.9);
  Q.p73 = wt(6, "73%", 0.1); Q.human = wt(6, "human", 0.3); Q.net = wt(6, "network", 0.6); Q.enc = wt(6, "encryption", 0.9);
  Q.labs = wt(7, "labs", 0.2); Q.own = wt(7, "own", 0.45); Q.first = wt(7, "first", 0.7); Q.h27 = wt(7, "2027", 0.95);
  Q.catch = wt(8, "catch", 0.05); Q.prove = wt(8, "prove", 0.3); Q.cert = wt(8, "certificates", 0.5); Q.repl = wt(8, "Replacing", 0.7); Q.years = wt(8, "years", 0.95);
  Q.so = lines[9].t0; Q.pad9 = wt(9, "padlock", 0.15); Q.broken = wt(9, "broken", 0.25); Q.locks9 = wt(9, "locks", 0.7); Q.early = wt(9, "early", 0.95);
  Q.go = lines[10].t0; Q.chrome = wt(10, "Chrome", 0.1); Q.ff = wt(10, "Firefox", 0.2); Q.keys = wt(10, "keys", 0.4); Q.turn = wt(10, "Turn", 0.5); Q.auto = wt(10, "auto-updates", 0.6); Q.send = wt(10, "send", 0.75); Q.friend = wt(10, "friend", 0.9);
  Q.last = lines[11].t0; Q.new11 = wt(11, "New", 0.6); Q.lk11 = wt(11, "locks", 0.85); Q.end = lines[11].t1;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 3 && k !== 9 && k !== 10 && k !== 11) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 0.8 }); ev(Q.cracks, "hit"); ev(Q.cracks + 0.1, "grains", { dur: 0.8 }); ev(Q.pad, "lock");
  ev(Q.dec, "stamp"); ev(Q.oa, "pop"); ev(Q.an, "pop"); ev(Q.weak, "alert"); for (let i = 0; i < 8; i++) ev(Q.weak + 0.15 + i * 0.3, "tick", { a: 0.3 });
  ev(Q.maths2, "snap"); ev(Q.rep, "drawer"); ev(Q.gov, "chime"); ev(Q.pub, "stamp");
  ev(lines[3].t0 - 0.6, "freeze", { dur: 0.7 }); ev(Q.but, "hit"); ev(Q.threat, "drain"); ev(Q.std, "chime");
  ev(Q.rec, "drawer"); for (let i = 0; i < 5; i++) ev(Q.rec + 0.2 + i * 0.15, "tick"); ev(Q.crk, "alarm", { dur: 0.6 });
  ev(Q.cf, "pop"); ev(Q.y29, "tick"); ev(Q.y27, "hit"); ev(Q.y27 + 0.5, "stamp");
  ev(Q.p73, "grains", { dur: 1.0 }); ev(Q.p73 + 1.0, "chime");
  ev(Q.labs, "pop"); ev(Q.first, "rise", { dur: 0.6 }); ev(Q.h27, "lock");
  ev(Q.catch, "alert"); ev(Q.cert, "stamp"); ev(Q.years, "drain");
  ev(lines[9].t0 - 0.6, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.locks9, "lock");
  ev(Q.go, "whoosh"); ev(Q.chrome, "tick"); ev(Q.ff, "tick"); ev(Q.auto, "snap"); ev(Q.send, "pop");
  ev(Q.last, "whoosh"); ev(Q.lk11, "chord");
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
  // hero number straight on the sky: amber with glow
  function hero(s, x, y, px, a = 1, align = "center", color = "#FFB23E") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.font = F.num(px); ctx.textAlign = align; ctx.letterSpacing = "-2px";
    ctx.shadowColor = C.accGlow; ctx.shadowBlur = 34; ctx.fillStyle = color; ctx.fillText(s, x, y);
    ctx.restore();
  }
  const skyLabel = (s, x, y, a = 1, align = "center", px = 30) => txt(s, x, y, F.ui(600, px), C.n1, align, a);
  // padlock that closes (k 0 -> 1), drawn at scale s
  function padlock(cx, cy, s, k, color, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.lineWidth = 9; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineCap = "round";
    const lift = (1 - expOut(k)) * 22;
    ctx.beginPath(); ctx.arc(0, -22 - lift, 26, Math.PI, 0); ctx.lineTo(26, -22 - lift + (k > 0.6 ? 22 : 6)); ctx.moveTo(-26, -22 - lift); ctx.lineTo(-26, -2); ctx.stroke();
    rr(-40, -8, 80, 62, 12); ctx.fill();
    ctx.fillStyle = C.s1; ctx.beginPath(); ctx.arc(0, 16, 8, 0, 7); ctx.fill(); ctx.fillRect(-3, 18, 6, 18);
    ctx.restore();
  }
  // jagged cracks spreading from a point (k 0 -> 1)
  function cracks(cx, cy, r, k, seed, color, w = 5, n = 6) {
    if (k <= 0) return;
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineJoin = "round"; ctx.lineCap = "round";
    for (let i = 0; i < n; i++) {
      let a = (i / n) * 6.283 + rnd(seed + i) * 0.8, x = cx, y = cy;
      const steps = 8, L = r * (0.55 + 0.45 * rnd(seed + i * 3)), m = Math.ceil(steps * clamp(k));
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let j = 1; j <= m; j++) { a += (rnd(seed + i * 11 + j) - 0.5) * 1.0; x += Math.cos(a) * L / steps; y += Math.sin(a) * L / steps; ctx.lineTo(x, y); }
      ctx.stroke();
    }
    ctx.restore();
  }
  function button(s, cx, cy, w, h, fill, color, a = 1, px = 30) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); rr(cx - w / 2, cy - h / 2, w, h, h / 2); ctx.fillStyle = fill; ctx.fill();
    txt(s, cx, cy + px * 0.36, F.ui(700, px), color, "center"); ctx.restore();
  }
  function toggle(x, y, on, a = 1) {
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(x, y, 96, 52, 26); ctx.fillStyle = on > 0.5 ? C.ok : C.s4; ctx.fill();
    dot(x + 26 + 44 * inOut(on), y + 26, 20, "#fff"); ctx.restore();
  }
  function clockRing(cx, cy, r, t, k, color) {
    ctx.save(); ctx.lineWidth = 14; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.stroke();
    const a0 = -Math.PI / 2;
    ctx.beginPath(); ctx.arc(cx, cy, r, a0, a0 + Math.PI * 2 * clamp(k)); ctx.strokeStyle = color; ctx.shadowColor = C.accGlow; ctx.shadowBlur = 18; ctx.stroke();
    ctx.restore();
  }
  const GLYPHS = ["y² = x³ + ax + b", "c = mᵉ mod n", "n = p × q", "Q = k · G", "gᵃᵇ mod p", "e · d ≡ 1"];

  // ---------- scenes ----------
  const scenes = {
    // 0: hook — AI found cracks in the maths behind the internet's padlock
    0(t, S) {
      // address bar card (example)
      panel(90, 262, 900, 104, 26, 1);
      padlock(150, 316, 0.42, 1, t > Q.cracks ? C.red : C.ok);
      txt("https://your-bank.example", 200, 328, F.mono(500, 30), C.t1);
      txt("example", 950, 326, F.mono(400, 20), C.t3, "right");
      // drifting maths glyphs either side (illustrative)
      GLYPHS.forEach((s, i) => {
        const left = i % 2 === 0, x = left ? 230 : 850, y = 500 + Math.floor(i / 2) * 170 + Math.sin(t * 0.9 + i) * 14;
        const hit = t > Q.maths ? 0.95 : 0.55;
        txt(s, x + Math.cos(t * 0.6 + i) * 10, y, F.mono(500, 28), t > Q.maths ? "#FFB23E" : C.n2, "center", hit);
      });
      // the big padlock, cracking on "cracks"
      const sh = t > Q.cracks && t < Q.cracks + 0.45 ? Math.sin(t * 70) * 6 : 0;
      const glow = 0.5 + 0.5 * Math.sin(t * 3);
      ctx.save(); ctx.shadowColor = C.accGlow; ctx.shadowBlur = 30 + glow * 30;
      padlock(540 + sh, 690, 3.1, 1, C.acc, 1);
      ctx.restore();
      const ck = seg(t, Q.cracks - 0.05, Q.pad + 0.3);
      ctx.save(); rr(540 - 124 + sh, 690 - 25, 248, 192, 36); ctx.clip();
      cracks(540 + sh, 760, 170, ck, 4, C.stage, 6, 7);
      ctx.restore();
      cracks(540 + sh, 560, 90, seg(t, Q.maths - 0.1, Q.pad), 9, C.n1, 3, 4);
      const cp = pop(t, Q.pad - 0.2, 0.4);
      if (cp > 0) chip("found by unreleased AI models", 540, 1010, C.onAcc, C.acc, clamp(cp), "center", 30);
      txt("formulas shown are illustrative", 540, 1085, F.mono(400, 22), C.n3, "center", seg(t, 0.3, 0.8));
      SRC("ANTHROPIC & OPENAI · ENGADGET", 540, 1170, seg(t, 0.3, 0.9), "center");
    },
    // 1: 5 Dec joint statement from two labs
    1(t, S) {
      const lab = (name, x, at, i) => {
        const p = pop(t, S.t0 + 0.1 + i * 0.12, 0.4); if (p <= 0) return;
        const on = t > at;
        ctx.save(); ctx.globalAlpha = clamp(p) * (on ? 1 : 0.55);
        panel(x, 262, 400, 160, 26, 1, 1, on ? C.acc : null);
        txt(name, x + 200, 336, F.ui(800, 46), C.t1, "center");
        chip("unreleased model", x + 200, 386, C.t2, C.s3, t > Q.unrel ? 1 : 0.5, "center", 22);
        ctx.restore();
      };
      lab("OpenAI", 90, Q.oa, 0); lab("Anthropic", 590, Q.an, 1);
      const ak = seg(t, Q.unrel - 0.2, Q.weak);
      arrow(290, 430, 470, 520, ak, "rgba(255,178,62,0.85)", 5); arrow(790, 430, 610, 520, ak, "rgba(255,178,62,0.85)", 5);
      const sp = pop(t, Q.weak - 0.35, 0.45);
      if (sp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(sp); ctx.translate(0, (1 - sp) * 30);
        panel(100, 530, 880, 340, 30, 1, 1, C.acc);
        label("joint statement · quote", 140, 588, C.t3);
        const Lq = ["“found weaknesses in some", "of the cryptography that", "protects the internet”"];
        const all = Lq.join("|"), n = Math.floor(all.length * seg(t, Q.weak - 0.1, Q.prot + 0.6));
        let used = 0;
        Lq.forEach((s, i) => { const vis = s.slice(0, clamp(n - used, 0, s.length)); used += s.length + 1; txt(vis, 140, 660 + i * 64, F.ui(800, 44), i === 0 && vis.length > 7 ? C.t1 : C.t1); });
        // highlight "weaknesses"
        if (n > 18) { ctx.save(); ctx.font = F.ui(800, 44); const x0 = 140 + ctx.measureText("“found ").width, w = ctx.measureText("weaknesses").width; rr(x0 - 6, 672, w + 12, 8, 4); ctx.fillStyle = C.acc; ctx.fill(); ctx.restore(); }
        ctx.restore();
      }
      const dk = seg(t, Q.dec - 0.15, Q.dec + 0.5);
      hero(scramble("5 DEC 2026", dk, 5), 540, 1040, 110, clamp(dk * 2));
      SRC("ANTHROPIC & OPENAI · ENGADGET · BLOOMBERG", 540, 1170, seg(t, Q.oa, Q.oa + 0.4), "center");
    },
    // 2: the flaws were always in the maths; reported to the US government; methods not published
    2(t, S) {
      const lp = pop(t, S.t0 + 0.1, 0.4);
      if (lp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(lp) * (t > Q.maths2 - 0.2 ? 1 : 0.6);
        panel(90, 262, 420, 380, 28, 1, 1, t > Q.maths2 ? C.acc : null);
        label("the maths", 300, 320, C.t3, 1, "center");
        txt("n = p × q", 300, 440, F.num(62), C.t1, "center");
        txt("example formula", 300, 490, F.mono(400, 20), C.t3, "center");
        cracks(300, 420, 150, seg(t, Q.maths2 - 0.1, Q.maths2 + 0.5), 21, C.red, 4, 5);
        chip("flaw: always there", 300, 580, "#fff", C.red, seg(t, Q.always, Q.always + 0.3), "center", 24);
        ctx.restore();
      }
      const rp = pop(t, Q.rep - 0.3, 0.4);
      if (rp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(rp);
        panel(570, 262, 420, 380, 28, 1, 1, t > Q.gov ? C.ok : null);
        label("reported to", 780, 320, C.t3, 1, "center");
        const mk = inOut(seg(t, Q.rep, Q.gov));
        icon2("mail", lerp(640, 780, mk), lerp(500, 420, mk), 0.5, C.t1, 1 - seg(t, Q.gov, Q.gov + 0.3));
        txt("US government", 780, 440, F.ui(800, 40), C.t1, "center", seg(t, Q.gov - 0.2, Q.gov + 0.2));
        if (t > Q.gov) icon("check", 780, 530, 0.9, C.ok);
        ctx.restore();
      }
      const dp = pop(t, S.t0 + 0.3, 0.4);
      if (dp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(dp);
        panel(90, 690, 900, 380, 28, 1);
        label("the findings · access restricted", 130, 748, C.t3);
        [["Algorithms", 0.55, "not named"], ["Methods", 0.75, "withheld"], ["Timeline", 0.45, "withheld"]].forEach(([a, w, b], i) => {
          const y = 790 + i * 88, rk = seg(t, Q.rep + i * 0.25, Q.rep + 0.4 + i * 0.25);
          rr(130, y, 820, 70, 16); ctx.fillStyle = C.s2; ctx.fill();
          txt(a, 160, y + 46, F.ui(700, 30), C.t1);
          rr(380, y + 18, 380 * w * rk, 34, 6); ctx.fillStyle = C.t1; ctx.fill();
          txt(b, 930, y + 46, F.mono(500, 22), C.t2, "right", rk);
        });
        ctx.restore();
      }
      stamp("NOT PUBLISHED", 540, 1120, C.red, seg(t, Q.pub - 0.05, Q.pub + 0.25), -0.05, 44);
      SRC("JOINT STATEMENT · ENGADGET", 540, 1215, seg(t, Q.rep, Q.rep + 0.4), "center");
    },
    // 3: the turn — not an immediate threat; NIST post-quantum standards unaffected
    3(t, S) {
      const cx = 540, cy = 620, r = 250;
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      ctx.lineWidth = 46; ctx.lineCap = "butt";
      [[C.ok, 0, 0.34], [C.acc, 0.34, 0.67], [C.red, 0.67, 1]].forEach(([col, a, b]) => { ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI + a * Math.PI + 0.02, Math.PI + b * Math.PI - 0.02); ctx.strokeStyle = col; ctx.stroke(); });
      txt("LOW", cx - r, cy + 60, F.mono(500, 24), C.n2, "center"); txt("HIGH", cx + r, cy + 60, F.mono(500, 24), C.n2, "center");
      // needle: hovering at high, swings low on "threat"
      const sw = inOut(seg(t, Q.threat - 0.3, Q.threat + 0.5));
      const ang = Math.PI + lerp(0.86 + 0.03 * Math.sin(t * 9), 0.14 + 0.015 * Math.sin(t * 3), sw) * Math.PI;
      ctx.lineWidth = 10; ctx.lineCap = "round"; ctx.strokeStyle = C.n1;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * (r - 40), cy + Math.sin(ang) * (r - 40)); ctx.stroke();
      dot(cx, cy, 22, C.n1);
      ctx.restore();
      hero("Not immediate", 540, 770, 96, seg(t, Q.threat - 0.1, Q.threat + 0.3));
      skyLabel("threat to the public, the labs say", 540, 830, seg(t, Q.threat, Q.threat + 0.4), "center", 30);
      const np = pop(t, Q.std - 0.25, 0.4);
      if (np > 0) {
        ctx.save(); ctx.globalAlpha = clamp(np); panel(120, 890, 840, 150, 28, 1, 1, C.ok);
        icon("shield", 200, 965, 0.7, C.ok); txt("NIST post-quantum standards", 270, 952, F.ui(800, 36), C.t1);
        txt(t > Q.aff - 0.1 ? "not affected ✓" : "", 270, 1002, F.mono(500, 26), C.ok);
        ctx.restore();
      }
      SRC("JOINT STATEMENT · NSA / CISA / ONCD", 540, 1170, seg(t, Q.threat, Q.threat + 0.4), "center");
    },
    // 4: why rush — encrypted traffic recorded today, cracked later
    4(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 262, 260, 150, 24, 1); icon("laptop", 220, 325, 0.5, C.t1); txt("you", 220, 395, F.mono(500, 22), C.t2, "center");
      panel(730, 262, 260, 150, 24, 1); icon2("server", 860, 325, 0.5, C.t1); txt("website", 860, 395, F.mono(500, 22), C.t2, "center");
      ctx.restore();
      ctx.save(); ctx.setLineDash([10, 10]); ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(360, 337); ctx.lineTo(720, 337); ctx.stroke(); ctx.restore();
      packet(360, 337, 720, 337, t, 0.8, C.n1, null, 3);
      const rk = seg(t, Q.rec - 0.3, Q.rec + 0.2);
      if (rk > 0) {
        arrow(540, 345, 540, 500, rk, C.red, 5);
        if (t > Q.rec) packet(540, 345, 540, 500, t, 1.3, C.red, C.redGlow, 2);
        ctx.save(); ctx.globalAlpha = clamp(rk * 1.5);
        panel(190, 510, 700, 330, 28, 1, 1, C.red);
        label("recorded · encrypted copy", 230, 568, C.red);
        const rows = Math.min(5, Math.floor((t - Q.rec) / 0.18) + 1);
        const unlock = seg(t, Q.crk, Q.crk + 0.6);
        for (let i = 0; i < Math.max(0, rows); i++) {
          const y = 600 + i * 44;
          const s = unlock > (i + 1) / 6 ? ["GET /account", "card: •••• 4242", "pass: ••••••••", "balance: £•••", "session: ok"][i] : hexRow(i * 13 + 3, 24);
          txt(s, 230, y + 30, F.mono(500, 26), unlock > (i + 1) / 6 ? C.red : C.t2);
        }
        ctx.restore();
        icon(seg(t, Q.crk, Q.crk + 0.3) > 0.5 ? "unlock" : "lock", 820, 790, 0.9, unlock > 0 ? C.red : C.t1);
      }
      const tk = seg(t, Q.today - 0.1, Q.today + 0.3), lk = seg(t, Q.crk - 0.1, Q.crk + 0.3);
      hero("TODAY", 330, 980, 92, tk); hero("→", 540, 975, 80, lk); hero("LATER", 750, 980, 92, lk, "center", "#FF7A7A");
      txt("records shown are examples", 540, 1050, F.mono(400, 22), C.n3, "center", rk);
      SRC("CLOUDFLARE · NSA VIA ENGADGET", 540, 1170, seg(t, Q.rec, Q.rec + 0.4), "center");
    },
    // 5: Cloudflare moved "fully post-quantum" from 2029 to 2027
    5(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 262, 900, 190, 28, 1, 1, t > Q.y27 ? C.acc : null);
      icon("shield", 180, 357, 0.85, C.acc);
      txt("Cloudflare", 260, 345, F.ui(800, 52), C.t1);
      txt("goal: every product & internal system post-quantum", 260, 395, F.mono(400, 22), C.t2);
      ctx.restore();
      // timeline
      const yrs = ["2026", "2027", "2028", "2029"], x0 = 160, dx = 253, ty = 640;
      ctx.save(); ctx.globalAlpha = clamp(pop(t, S.t0 + 0.2, 0.4));
      ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, ty); ctx.lineTo(x0 + dx * 3, ty); ctx.stroke();
      yrs.forEach((y, i) => { dot(x0 + i * dx, ty, 12, C.n1); txt(y, x0 + i * dx, ty + 64, F.num(40), C.n1, "center"); });
      ctx.restore();
      const mv = inOut(seg(t, Q.y29 + 0.1, Q.y27 + 0.2));
      const fx = lerp(x0 + dx * 3, x0 + dx, mv);
      if (mv > 0.05) { ctx.save(); ctx.globalAlpha = 0.6; txt("old plan", x0 + dx * 3, ty - 120, F.mono(500, 22), C.n2, "center"); ctx.setLineDash([8, 8]); ctx.strokeStyle = C.n2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + dx * 3, ty - 100); ctx.lineTo(x0 + dx * 3, ty - 14); ctx.stroke(); ctx.restore(); }
      if (t > Q.dead - 0.3) {
        ctx.save(); ctx.strokeStyle = C.acc; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(fx, ty - 12); ctx.lineTo(fx, ty - 140); ctx.stroke();
        rr(fx, ty - 140, 120, 66, 10); ctx.fillStyle = C.acc; ctx.shadowColor = C.accGlow; ctx.shadowBlur = 20; ctx.fill(); ctx.shadowBlur = 0;
        txt("DONE", fx + 60, ty - 96, F.mono(500, 26), C.onAcc, "center"); ctx.restore();
        if (mv > 0 && mv < 1) arrow(x0 + dx * 3 - 20, ty + 120, fx + 20, ty + 120, mv, C.acc, 5);
      }
      const dk = seg(t, Q.y27 - 0.1, Q.y27 + 0.5);
      hero(dk > 0 ? scramble("2027", dk, 9) : "", 540, 940, 160, dk);
      skyLabel("two years earlier than planned", 540, 1010, dk, "center", 32);
      SRC("CLOUDFLARE BLOG · GIZMODO", 540, 1170, seg(t, Q.cf, Q.cf + 0.4), "center");
    },
    // 6: 73% of human connections to Cloudflare already post-quantum
    6(t, S) {
      const k = expOut(seg(t, Q.p73 - 0.15, Q.p73 + 1.1)), n = Math.round(73 * k);
      hero(n + "%", 540, 420, 170, 1);
      skyLabel("of human connections to Cloudflare", 540, 490, seg(t, Q.human - 0.2, Q.human + 0.3), "center", 32);
      const p = pop(t, S.t0 + 0.15, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(240, 540, 600, 560, 30, 1, 1, t > Q.enc ? C.acc : null);
      label("100 connections · each dot = 1%", 540, 594, C.t3, 1, "center");
      for (let i = 0; i < 100; i++) {
        const r = Math.floor(i / 10), c = i % 10, x = 315 + c * 50, y = 640 + r * 46;
        const on = i < n;
        dot(x, y, 16, on ? C.acc : C.s4, on && i === n - 1 ? C.accGlow : null);
      }
      ctx.restore();
      chip("already post-quantum encrypted", 540, 1140 - 20 + Math.sin(t * 2) * 3, C.onAcc, C.acc, seg(t, Q.enc - 0.2, Q.enc + 0.2), "center", 26);
      SRC("CLOUDFLARE · POSTQUANTUM.COM", 540, 1220, seg(t, Q.p73, Q.p73 + 0.4), "center");
    },
    // 7: both labs move their own systems in the first half of 2027
    7(t, S) {
      hero("H1 2027", 540, 400, 140, pop(t, S.t0 + 0.05, 0.4));
      const M = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN"], mk = seg(t, Q.first - 0.2, Q.h27 + 0.8);
      M.forEach((m, i) => {
        const x = 110 + i * 147, on = mk * 6 > i;
        ctx.save(); ctx.globalAlpha = clamp(pop(t, S.t0 + 0.15 + i * 0.05, 0.3));
        rr(x, 450, 130, 70, 16); ctx.fillStyle = on ? C.acc : "rgba(255,255,255,0.92)"; ctx.fill();
        txt(m, x + 65, 496, F.mono(500, 26), on ? C.onAcc : C.t1, "center"); ctx.restore();
      });
      ["OpenAI", "Anthropic"].forEach((s, i) => {
        const p = pop(t, Q.labs - 0.3 + i * 0.15, 0.4); if (p <= 0) return;
        const y = 580 + i * 190;
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(90, y, 900, 160, 26, 1, 1, t > Q.h27 ? C.acc : null);
        txt(s + " · own systems", 130, y + 60, F.ui(800, 36), C.t1);
        rr(130, y + 92, 820, 36, 18); ctx.fillStyle = C.s4; ctx.fill();
        const f = clamp(0.08 + 0.92 * seg(t, Q.own, Q.h27 + 0.8 + i * 0.2));
        rr(130, y + 92, 820 * f, 36, 18); ctx.fillStyle = C.acc; ctx.fill();
        txt("→ post-quantum", 940, y + 60, F.mono(500, 22), C.t2, "right");
        ctx.restore();
      });
      chip("critical systems finish earlier", 540, 1020, C.onAcc, C.acc, seg(t, Q.h27 - 0.2, Q.h27 + 0.2), "center", 28);
      txt("progress bars are illustrative", 540, 1090, F.mono(400, 22), C.n3, "center", seg(t, Q.own, Q.own + 0.4));
      SRC("JOINT STATEMENT · BLOOMBERG", 540, 1170, seg(t, Q.labs, Q.labs + 0.4), "center");
    },
    // 8: the catch — identity still checked with classical certificates; replacing them could take years
    8(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 262, 300, 130, 24, 1); icon("laptop", 165, 320, 0.4, C.t1); txt("browser", 290, 338, F.ui(700, 28), C.t1, "center");
      panel(690, 262, 300, 130, 24, 1); icon2("server", 765, 320, 0.4, C.t1); txt("website", 890, 338, F.ui(700, 28), C.t1, "center");
      ctx.restore();
      // lane 1: encryption (post-quantum)
      const l1 = pop(t, S.t0 + 0.2, 0.4);
      if (l1 > 0) {
        ctx.save(); ctx.globalAlpha = clamp(l1); panel(90, 430, 900, 120, 24, 1, 1, C.ok);
        txt("Encryption", 130, 485, F.ui(800, 32), C.t1); txt("post-quantum ✓", 130, 524, F.mono(500, 22), C.ok);
        packet(470, 490, 950, 490, t, 0.9, C.ok, null, 4); ctx.restore();
      }
      // lane 2: identity (classical certificates)
      const l2 = pop(t, Q.prove - 0.3, 0.4);
      if (l2 > 0) {
        const hot = t > Q.cert;
        ctx.save(); ctx.globalAlpha = clamp(l2); panel(90, 580, 900, 140, 24, 1, 1, hot ? C.red : null);
        txt("Identity check", 130, 640, F.ui(800, 32), C.t1); txt("who's who", 130, 680, F.mono(500, 22), C.t2);
        icon2("doc", 500, 650, 0.7, hot ? C.red : C.t1);
        txt(hot ? "⚠ classical certificate" : "certificate", 560, 662, F.ui(700, 28), hot ? C.red : C.t1);
        ctx.restore();
      }
      const rp = pop(t, Q.repl - 0.3, 0.4);
      if (rp > 0) {
        ctx.save(); ctx.globalAlpha = clamp(rp); panel(90, 760, 900, 150, 24, 1);
        label("replacing certificates across the internet", 130, 812, C.t3);
        rr(130, 840, 820, 36, 18); ctx.fillStyle = C.s4; ctx.fill();
        const f = 0.06 + 0.05 * seg(t, Q.repl, Q.repl + 4) + 0.01 * Math.sin(t * 4);
        rr(130, 840, 820 * f, 36, 18); ctx.fillStyle = C.acc; ctx.fill();
        txt("illustrative", 950, 900, F.mono(400, 20), C.t3, "right");
        ctx.restore();
      }
      hero("could take years", 540, 1040, 92, seg(t, Q.years - 0.4, Q.years));
      SRC("CLOUDFLARE BLOG · POSTQUANTUM.COM", 540, 1170, seg(t, Q.cert, Q.cert + 0.4), "center");
    },
    // 9: verdict (live) — padlock not broken today; locks changing early
    9(t, S) {
      const p = pop(t, S.t0 + 0.1, 0.5);
      clockRing(540, 560, 230, t, (t * 0.35) % 1, C.acc);
      const sw = inOut(seg(t, Q.locks9 - 0.2, Q.locks9 + 0.6));
      // old padlock (cracked) slides out, new one slides in
      ctx.save(); ctx.globalAlpha = clamp(p) * (1 - sw);
      padlock(540 - sw * 260, 580, 2.2, 1, C.n2);
      ctx.save(); rr(540 - sw * 260 - 88, 562, 176, 136, 26); ctx.clip(); cracks(540 - sw * 260, 610, 110, 1, 4, C.stage, 5, 6); ctx.restore();
      ctx.restore();
      if (sw > 0) { ctx.save(); ctx.shadowColor = C.accGlow; ctx.shadowBlur = 40; padlock(540 + (1 - sw) * 260, 580, 2.2, seg(t, Q.locks9 + 0.3, Q.locks9 + 0.9), C.acc, sw); ctx.restore(); }
      const bk = seg(t, Q.broken - 0.1, Q.broken + 0.3);
      hero(sw > 0.5 ? "New locks" : "Not broken", 540, 910, 120, Math.max(bk, sw));
      skyLabel(sw > 0.5 ? "changing early" : "today, the labs say", 540, 975, Math.max(bk, sw), "center", 34);
      chip("same padlock icon · new maths inside", 540, 1080 + Math.sin(t * 2) * 4, C.onAcc, C.acc, seg(t, Q.early - 0.3, Q.early), "center", 26);
    },
    // 10: CTA — turn on auto-updates; send to a friend
    10(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(0, (1 - p) * 40);
      panel(140, 262, 800, 560, 34, 1, 1, C.acc);
      label("settings · example", 540, 326, C.acc, 1, "center");
      icon("shield", 230, 420, 0.7, C.acc);
      txt("Automatic updates", 300, 418, F.ui(800, 40), C.t1);
      txt("browser & phone", 300, 458, F.mono(400, 22), C.t2);
      toggle(800, 400, seg(t, Q.auto - 0.1, Q.auto + 0.25));
      rr(190, 520, 700, 250, 22); ctx.fillStyle = C.s2; ctx.fill();
      label("post-quantum keys · on by default", 220, 566, C.t3);
      [["Chrome 131+", Q.chrome], ["Firefox 132+", Q.ff]].forEach(([s, at], i) => {
        const y = 630 + i * 80, on = t > at;
        txt(s, 230, y + 10, F.ui(700, 34), C.t1, "left", on ? 1 : 0.4);
        if (on) { chip("✓", 820, y, "#fff", C.ok, 1, "center", 26); }
      });
      ctx.restore();
      const sp = pop(t, Q.send - 0.15, 0.4);
      if (sp > 0) {
        const pulse = 1 + 0.04 * Math.sin(t * 6);
        ctx.save(); ctx.translate(540, 930); ctx.scale(pulse, pulse); chip("↗ SEND TO THE FRIEND WHO NEVER UPDATES", 0, 0, C.onAcc, C.acc, clamp(sp), "center", 28); ctx.restore();
      }
      SRC("CLOUDFLARE DOCS · GOOGLE SECURITY BLOG", 540, 1060, seg(t, Q.chrome, Q.chrome + 0.4), "center");
    },
    // 11: end card — takeaway + follow line (on screen only)
    11(t, S) {
      const p = pop(t, S.t0 + 0.05, 0.5);
      ctx.save(); ctx.globalAlpha = clamp(p);
      panel(90, 290, 900, 780, 36, 1, 1, C.acc);
      label("takeaway", 540, 366, C.acc, 1, "center");
      ["Cracks in the maths.", "New locks", "coming."].forEach((s, i) => glowText(s, 540, 480 + i * 90, F.num(72), i === 2 ? C.acc : C.t1, null, seg(t, S.t0 + 0.1 + i * 0.25, S.t0 + 0.4 + i * 0.25)));
      for (let i = 0; i < 5; i++) {
        const sw = seg(t, Q.new11 + i * 0.15, Q.new11 + 0.35 + i * 0.15), x = 260 + i * 140;
        padlock(x, 820, 0.62, 1, sw > 0.5 ? C.acc : C.t3);
        if (sw < 0.5) { ctx.save(); rr(x - 25, 815, 50, 38, 6); ctx.clip(); cracks(x, 832, 30, 1, i * 7 + 2, "#fff", 3, 4); ctx.restore(); }
      }
      txt("Follow for one of these every day", 540, 990, F.ui(600, 34), C.t1, "center", seg(t, S.t0 + 0.6, S.t0 + 1.0));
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
