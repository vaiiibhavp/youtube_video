// NZ online casino cutoff — lemo-opuscar "Caption News", vertical 1080x1920. Pure Canvas 2D.
// Contract: window.render(t), DUR, READY, EV (sound events), SCENES.
// Layout: bug + source tag in the top safe area · graphics band y 200-1110 · caption card y 1150-1420 · presenter bust bottom-left (≤ 20% of height).
(function () {
  const W = 1080, H = 1920;
  const ctx = document.getElementById("c").getContext("2d");

  // ---------- palette (STYLE §4-5) ----------
  const C = {
    ground: "#0B0B0A", ledger: "#151512", sheet2: "#1C1C18", sheet3: "#24241F",
    ivory: "#F7F5EF", ink: "#0E0E0C", honey: "#FFC21A", honeyDim: "rgba(255,194,26,0.16)",
    red: "#FF4A3D", redDim: "rgba(255,74,61,0.16)", grey: "#8D8B83", dim: "#5E5C55",
    rule: "rgba(255,255,255,0.045)", border: "rgba(255,255,255,0.10)", upcoming: "#6E6C64"
  };
  const F = {
    cap: (px, w = 800) => `${w} ${px}px "Inter Tight", Inter, Arial, sans-serif`,
    ui: (w, px) => `${w} ${px}px Inter, Arial, sans-serif`,
    mono: (w, px) => `${w} ${px}px "JetBrains Mono", ui-monospace, Menlo, monospace`
  };

  // ---------- math ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const backOut = (x, s = 1.6) => { x = clamp(x); const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
  const eo = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const eio = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- timeline ----------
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
  let est = 0.5;
  lines.forEach((L, li) => {
    const real = window.WORDS && window.WORDS[li];
    if (real) { L.words.forEach((w, k) => { w.t0 = real[k].t0; w.t1 = real[k].t1; }); }
    else { est += (window.PAUSE_BEFORE || {})[li] || 0; L.words.forEach((w) => { w.t0 = est; est += 0.36; w.t1 = est - 0.03; }); est += 0.5; }
    L.t0 = L.words[0].t0; L.t1 = L.words[L.words.length - 1].t1; L.d = L.t1 - L.t0;
  });
  const DUR = window.VO_DUR || lines[lines.length - 1].t1 + 1.5;
  window.DUR = DUR;
  window.LINE_T = lines.map((l) => [l.t0, l.t1]);
  const wt = (i, word, frac = 0.5) => { const w = lines[i].words.find((x) => x.w.toLowerCase().replace(/[^a-z0-9$%.]/g, "").startsWith(word.toLowerCase())); return w ? w.t0 : lines[i].t0 + lines[i].d * frac; };

  // caption chunks: <= 4 words / 24 chars, break after punctuation; captions = groups of chunks shown together (<= 2 lines)
  lines.forEach((L) => {
    L.chunks = []; let cur = [];
    L.words.forEach((w, k) => {
      cur.push(w);
      const chars = cur.map((x) => x.w).join(" ").length;
      if (/[.,:?!]$/.test(w.w) || cur.length >= 4 || chars >= 20 || k === L.words.length - 1) { L.chunks.push(cur); cur = []; }
    });
  });
  window.CUES = () => lines.flatMap((l) => l.chunks.map((c, k) => ({ t0: c[0].t0, t1: k < l.chunks.length - 1 ? l.chunks[k + 1][0].t0 : l.t1 + 0.6, text: c.map((w) => w.w).join(" ") })));

  // ---------- scenes: which lines each covers ----------
  const SCN = [
    { id: "hook", from: 0 }, { id: "cutoff", from: 1 }, { id: "fine", from: 2 }, { id: "before", from: 3 },
    { id: "cap", from: 4 }, { id: "auction", from: 5 }, { id: "notlic", from: 7 }, { id: "players", from: 8 },
    { id: "rules", from: 9 }, { id: "verdict", from: 11 }
  ];
  SCN.forEach((s, n) => { s.t0 = n === 0 ? 0 : lines[s.from].t0 - 0.2; });
  SCN.forEach((s, n) => { s.t1 = n < SCN.length - 1 ? SCN[n + 1].t0 : DUR; });
  window.SCENES = SCN.map((s) => ({ k: s.id, t0: +s.t0.toFixed(3), t1: +s.t1.toFixed(3) }));

  // ---------- cue times ----------
  const Q = {
    n15: wt(0, "nz$15", 0.05), auc: wt(0, "auction", 0.4), per: wt(0, "per", 0.55), cas: wt(0, "casinos", 0.9),
    today: wt(1, "today", 0.15), dec: wt(1, "december", 0.3), never: wt(1, "never", 0.5), stop: wt(1, "stop", 0.65), plyr: wt(1, "players", 0.95),
    ser: wt(2, "serious", 0.1), comp: wt(2, "company", 0.5), n5: wt(2, "nz$5", 0.8),
    until: wt(3, "until", 0.05), lic: wt(3, "licence", 0.45), guar: wt(3, "guarantee", 0.7), safe: wt(3, "safety", 0.95),
    caps: wt(4, "caps", 0.2), c15: wt(4, "15", 0.35), op: wt(4, "operator", 0.65), three: wt(4, "three", 0.95),
    b32: wt(5, "32", 0.05), ten: wt(5, "ten", 0.4), price: wt(5, "price", 0.75), climb: wt(5, "climbing", 0.95),
    stopped: wt(6, "stopped", 0.05), s15: wt(6, "$15", 0.15), eleven: wt(6, "eleven", 0.45), right: wt(6, "right", 0.65), all15: wt(6, "15", 0.95),
    winning: wt(7, "winning", 0.1), notl: wt(7, "licence", 0.3), every: wt(7, "every", 0.45), checks: wt(7, "checks", 0.95),
    changes: wt(8, "changes", 0.15), playing: wt(8, "playing", 0.4), crime: wt(8, "crime", 0.6), targets: wt(8, "targets", 0.8), ops: wt(8, "operators", 0.95),
    applied: wt(9, "applied", 0.2), running: wt(9, "running", 0.45), adv: wt(9, "advertise", 0.95),
    until2: wt(10, "until", 0.05), y27: wt(10, "2027", 0.4), prot: wt(10, "protections", 0.75), yet: wt(10, "yet", 0.95),
    v15: wt(11, "$15", 0.1), seat: wt(11, "seat", 0.35), whether: wt(11, "whether", 0.45), safer: wt(11, "safer", 0.7), quest: wt(11, "question", 0.95),
    act: lines[12].t0, check: wt(12, "check", 0.4), staying: wt(12, "staying", 0.55), withdraw: wt(12, "withdraw", 0.7), bal: wt(12, "balance", 0.85),
    loop: lines[13].t0, last: wt(13, "each", 0.9)
  };

  // ---------- sound events ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  lines.forEach((L) => L.chunks.forEach((c) => ev(c[0].t0 - 0.04, "slam")));
  SCN.forEach((s, n) => { if (n) ev(s.t0, s.id === "players" ? "flash" : "whoosh"); });
  ev(0.1, "counter", { dur: 0.7 }); ev(Q.n15 + 0.35, "hit"); ev(Q.auc, "stamp"); ev(Q.cas, "pop");
  ev(Q.today, "stamp"); ev(Q.stop, "tick"); ev(Q.stop + 0.3, "tick"); ev(Q.stop + 0.6, "tick");
  ev(Q.ser, "rise", { dur: Q.n5 - Q.ser }); ev(Q.n5, "stamp");
  ev(Q.lic, "pop"); ev(Q.safe, "stamp");
  ev(Q.caps, "counter", { dur: Q.c15 - Q.caps + 0.3 }); ev(Q.op, "pop"); ev(Q.three, "stamp");
  ev(Q.b32, "pop"); ev(Q.ten, "rise", { dur: Q.stopped - Q.ten }); ev(Q.s15, "hit"); ev(Q.eleven, "chime"); ev(Q.all15, "stamp");
  ev(Q.notl, "stamp"); ev(Q.checks, "tick");
  ev(lines[8].t0 - 1.0, "silence", { dur: 0.75 }); ev(Q.crime, "chime"); ev(Q.ops, "stamp");
  ev(Q.running, "pop"); ev(Q.adv, "stamp"); ev(Q.y27, "chime"); ev(Q.yet, "stamp");
  ev(lines[11].t0 - 1.0, "silence", { dur: 0.75 }); ev(Q.v15, "hit"); ev(Q.whether, "pop"); ev(Q.staying, "chime"); ev(Q.bal, "pop"); ev(Q.last, "verdict");
  window.EV = EV.sort((a, b) => a.t - b.t);

  // ---------- images ----------
  let presenter = null, slots = null;
  const SHIRT = [36, 64, 107]; // navy tee
  const img = new Image();
  img.onload = () => {
    const oc = document.createElement("canvas"); oc.width = img.width; oc.height = img.height;
    const o = oc.getContext("2d"); o.drawImage(img, 0, 0);
    const d = o.getImageData(0, 0, oc.width, oc.height), p = d.data, w = oc.width, h = oc.height;
    const seen = new Uint8Array(w * h), stack = [];
    const isBg = (i) => p[i * 4] > 226 && p[i * 4 + 1] > 226 && p[i * 4 + 2] > 226;
    for (let x = 0; x < w; x++) stack.push(x);
    for (let y = 0; y < h; y++) { stack.push(y * w); stack.push(y * w + w - 1); }
    while (stack.length) {
      const i = stack.pop(); if (seen[i] || !isBg(i)) continue; seen[i] = 1;
      const x = i % w, y = (i / w) | 0;
      if (x > 0) stack.push(i - 1); if (x < w - 1) stack.push(i + 1); if (y > 0) stack.push(i - w); if (y < h - 1) stack.push(i + w);
    }
    const sy = h / 1264; // source scale
    for (let i = 0; i < w * h; i++) {
      if (seen[i]) { p[i * 4 + 3] = 0; continue; }
      const y = (i / w) | 0;
      if (y < 575 * sy) continue;
      const r = p[i * 4], g = p[i * 4 + 1], b = p[i * 4 + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (mx > 120 && mx - mn < 46 && b >= r - 6) { // white / lavender-grey shirt pixels (skin is warm and saturated)
        const L = (r + g + b) / 765; const k = Math.pow(L, 1.6);
        p[i * 4] = SHIRT[0] * (0.35 + k); p[i * 4 + 1] = SHIRT[1] * (0.35 + k); p[i * 4 + 2] = SHIRT[2] * (0.35 + k);
      }
    }
    o.putImageData(d, 0, 0); presenter = oc;
  };
  img.src = window.PRESENTER_SRC;
  if (window.SLOTS_SRC) { const s = new Image(); s.onload = () => (slots = s); s.src = window.SLOTS_SRC; }

  // ---------- kit ----------
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  function txt(s, x, y, font, color, align = "left", a = 1, track = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "alphabetic";
    if (track) ctx.letterSpacing = track + "px"; ctx.fillText(s, x, y); ctx.restore();
  }
  const label = (s, x, y, color = C.grey, a = 1, align = "left", px = 24) => txt(s.toUpperCase(), x, y, F.mono(500, px), color, align, a, 2);
  function block(s, x, y, font, a = 1, fill = C.honey, color = C.ink, wipe = 1, align = "left", padX = 16, padY = 10) {
    if (a <= 0) return 0;
    ctx.save(); ctx.globalAlpha *= a; ctx.font = font;
    const m = ctx.measureText(s), w = m.width + padX * 2, asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
    const x0 = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
    ctx.fillStyle = fill; ctx.fillRect(x0, y - asc - padY, w * eo(wipe), asc + desc + padY * 2);
    ctx.fillStyle = color; ctx.textAlign = "left"; ctx.fillText(s, x0 + padX, y);
    ctx.restore(); return w;
  }
  function ledger(x, y, w, h, a = 1, margin = true) {
    ctx.save(); ctx.globalAlpha *= a;
    ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    ctx.fillStyle = C.ledger; ctx.fillRect(x, y, w, h); ctx.shadowColor = "transparent";
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    for (let yy = y + 54; yy < y + h; yy += 54) { ctx.fillStyle = C.rule; ctx.fillRect(x, yy, w, 2); }
    if (margin) { ctx.fillStyle = "rgba(255,74,61,0.5)"; ctx.fillRect(x + 58, y, 2, h); ctx.fillRect(x + 66, y, 2, h); }
    ctx.restore(); ctx.restore();
  }
  const slideIn = (t, at) => (1 - eo(seg(t, at, at + 0.18))) * W; // card slides from the right in 0.18 s
  function streaks(t, at) {
    const k = seg(t, at, at + 0.22); if (k <= 0 || k >= 1) return;
    ctx.save(); ctx.globalAlpha = 1 - k;
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 3 ? "rgba(255,255,255,0.10)" : "rgba(255,194,26,0.35)"; ctx.fillRect(lerp(W, 0, k) + rnd(i) * 300, 240 + rnd(i + 3) * 820, 200 + rnd(i + 7) * 300, 3); }
    ctx.restore();
  }
  function sourceTag(text, t, at, a = 1) {
    const k = eo(seg(t, at, at + 0.2)); if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate((1 - k) * -40, 0);
    ctx.font = F.mono(700, 22); const w1 = ctx.measureText("SOURCE").width + 28;
    ctx.fillStyle = C.ivory; ctx.fillRect(56, 136, w1, 40); ctx.fillStyle = C.ink; ctx.fillText("SOURCE", 70, 164);
    ctx.font = F.mono(500, 22); const w2 = ctx.measureText(text).width + 28;
    ctx.fillStyle = "rgba(14,14,12,0.92)"; ctx.fillRect(56 + w1, 136, w2, 40); ctx.fillStyle = C.ivory; ctx.fillText(text, 70 + w1, 164);
    ctx.restore();
  }
  function num(s, x, y, px, color, align = "left") { // fixed-width digit cells so counters never jitter
    ctx.save(); ctx.font = F.cap(px, 900); ctx.fillStyle = color; ctx.textBaseline = "alphabetic";
    const cell = ctx.measureText("0").width;
    const widths = [...s].map((ch) => (/[0-9]/.test(ch) ? cell : ctx.measureText(ch).width));
    const total = widths.reduce((a, b) => a + b, 0);
    let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
    [...s].forEach((ch, i) => { ctx.textAlign = "center"; ctx.fillText(ch, cx + widths[i] / 2, y); cx += widths[i]; });
    ctx.restore(); return total;
  }
  function check(x, y, s, color, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = 7 * s; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(x - 20 * s, y); ctx.lineTo(x - 5 * s, y + 15 * s); ctx.lineTo(x + 22 * s, y - 16 * s); ctx.stroke(); ctx.restore(); }
  function cross(x, y, s, color, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = 7 * s; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x - 16 * s, y - 16 * s); ctx.lineTo(x + 16 * s, y + 16 * s); ctx.moveTo(x + 16 * s, y - 16 * s); ctx.lineTo(x - 16 * s, y + 16 * s); ctx.stroke(); ctx.restore(); }
  function stamp(s, x, y, t, at, color = C.red, rot = -0.08, px = 34) {
    const k = seg(t, at, at + 0.14); if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const sc = lerp(1.8, 1, eo(k)); ctx.scale(sc, sc); ctx.globalAlpha = k;
    ctx.font = F.cap(px, 900); const w = ctx.measureText(s).width + 36;
    ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, -px * 0.85, w, px * 1.5);
    ctx.fillStyle = color; ctx.textAlign = "center"; ctx.fillText(s, 0, px * 0.38); ctx.restore();
  }
  function panelRise(x, y, w, h, t, at, lit, title, sub, n, draw) {
    const k = eo(seg(t, at, at + 0.3)); if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 60);
    ctx.fillStyle = C.sheet2; ctx.fillRect(x, y, w, h);
    ctx.lineWidth = lit ? 4 : 2; ctx.strokeStyle = lit ? C.honey : C.border; ctx.strokeRect(x, y, w, h);
    if (n) { ctx.fillStyle = lit ? C.honey : C.dim; ctx.fillRect(x, y, 56, 56); txt(String(n), x + 28, y + 40, F.cap(34, 900), lit ? C.ink : C.ivory, "center"); }
    if (draw) draw(x, y, w, h);
    txt(title, x + 28, y + h - 64, F.cap(44, 800), lit ? C.honey : C.ivory);
    if (sub) txt(sub, x + 28, y + h - 26, F.mono(400, 22), C.grey);
    ctx.restore();
  }
  // generic game icons
  function towerIcon(cx, by, s, climb = 0, rows = 8) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < 3; c++) {
        const x = cx + (c - 1.5) * 46 * s, y = by - (r + 1) * 30 * s;
        ctx.fillStyle = r < climb ? "rgba(255,194,26,0.85)" : "rgba(255,255,255,0.10)";
        rr(x + 3, y + 3, 40 * s, 24 * s, 4); ctx.fill();
      }
    }
  }
  function crashIcon(x, y, w, h, k = 1) {
    ctx.save(); ctx.strokeStyle = C.honey; ctx.lineWidth = 6; ctx.beginPath();
    for (let i = 0; i <= 40 * k; i++) { const u = i / 40; const px = x + u * w, py = y + h - (Math.pow(1.09, u * 40) - 1) / (Math.pow(1.09, 40) - 1) * h; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke(); ctx.restore();
  }
  function slotTile(x, y, s, i) {
    if (slots) { ctx.save(); rr(x, y, s, s, s * 0.18); ctx.clip(); ctx.drawImage(slots, x, y, s, s); ctx.restore(); return; }
    rr(x, y, s, s, s * 0.18); ctx.fillStyle = "#14102a"; ctx.fill();
    for (let r = 0; r < 3; r++) { ctx.fillStyle = ["#ffcf3a", "#ff5a4e", "#8a6bff"][(i + r) % 3]; txt("7", x + s * (0.2 + r * 0.3), y + s * 0.66, F.cap(s * 0.42, 900), ctx.fillStyle, "center"); }
  }

  // ---------- bug, captions, presenter ----------
  const CAP = { x: 64, y: 1190, maxW: 952 };
  function captions(t) {
    let L = null;
    for (const l of lines) if (t >= l.t0 - 0.15 && t <= l.t1 + 0.7) L = l;
    if (!L) return;
    // a caption = up to 2 consecutive chunks stacked on two lines; the pair changes together
    let ci = -1;
    L.chunks.forEach((c, k) => { if (t >= c[0].t0 - 0.12) ci = k; });
    if (ci < 0) return;
    const first = ci - (ci % 2), pair = L.chunks.slice(first, first + 2);
    const lastPair = first + 2 >= L.chunks.length;
    const exit = lastPair ? seg(t, L.t1 + 0.45, L.t1 + 0.7) : 0;
    if (exit >= 1) return;
    ctx.save(); ctx.globalAlpha = 1 - exit;
    pair.forEach((ch, row) => {
      const at = ch[0].t0 - 0.12;
      if (t < at) return;
      const k = seg(t, at, at + 0.13), sc = lerp(1.3, 1, backOut(k));
      let px = 82; ctx.font = F.cap(px, 900);
      const space = () => ctx.measureText(" ").width;
      const width = () => ch.reduce((s, w, i) => s + ctx.measureText(w.w).width + (i ? space() : 0), 0);
      while (width() > CAP.maxW && px > 48) { px -= 2; ctx.font = F.cap(px, 900); }
      const y = CAP.y + 40 + row * 112;
      ctx.save(); ctx.globalAlpha *= clamp(k * 6); ctx.translate(CAP.x, y); ctx.scale(sc, sc);
      ctx.shadowColor = "rgba(0,0,0,0.7)"; ctx.shadowBlur = 20;
      let cx = 0;
      ch.forEach((w) => {
        const ww = ctx.measureText(w.w).width, on = t >= w.t0;
        if (w.key) { // yellow block wipes in behind the keyword when it is spoken
          const wk = seg(t, w.t0 - 0.06, w.t0 + 0.08);
          if (wk > 0) { ctx.shadowBlur = 0; ctx.fillStyle = C.honey; ctx.fillRect(cx - 10, -px * 0.82, (ww + 20) * eo(wk), px * 1.04); ctx.shadowBlur = 20; }
          ctx.fillStyle = wk > 0.5 ? C.ink : C.upcoming; if (wk > 0.5) ctx.shadowBlur = 0;
        } else ctx.fillStyle = on ? C.ivory : C.upcoming;
        ctx.fillText(w.w, cx, 0); ctx.shadowBlur = 20;
        cx += ww + space();
      });
      ctx.restore();
    });
    ctx.restore();
  }
  function mouthAt(t) {
    const M = window.MOUTH; if (!M) return 0;
    const f = t * (window.MOUTH_FPS || 30), i = Math.floor(f), k = f - i;
    const a = M[Math.min(M.length - 1, Math.max(0, i))] || 0, b = M[Math.min(M.length - 1, i + 1)] || 0;
    return a + (b - a) * k;
  }
  function drawMouth(o) { // source coords of the 848x1264 image
    o = clamp((o - 0.12) / 0.88);
    const Lx = 369 + o * 4, Ly = 465, Rx = 479 - o * 4, Ry = 458, topC = 460 - o * 3, apex = 480 + o * 17, botC = 2 * apex - (Ly + Ry) / 2;
    const shape = () => { ctx.beginPath(); ctx.moveTo(Lx, Ly); ctx.quadraticCurveTo(424, topC, Rx, Ry); ctx.quadraticCurveTo(426, botC, Lx, Ly); ctx.closePath(); };
    ctx.save(); ctx.filter = "blur(1.5px)"; ctx.beginPath(); ctx.ellipse(424, 470, 61, 16, -0.07, 0, Math.PI * 2); ctx.fillStyle = "#E0A880"; ctx.fill(); ctx.restore();
    shape(); ctx.fillStyle = "#3A1517"; ctx.fill();
    ctx.save(); shape(); ctx.clip();
    ctx.fillStyle = "#F3EFEA"; ctx.beginPath(); ctx.moveTo(Lx, Ly); ctx.quadraticCurveTo(424, topC, Rx, Ry); ctx.lineTo(Rx, Ry + 9); ctx.quadraticCurveTo(424, topC + 10, Lx, Ly + 9); ctx.closePath(); ctx.fill();
    if (o > 0.35) { ctx.fillStyle = "#B8545A"; ctx.beginPath(); ctx.ellipse(426, apex + 2, 30, 9 + o * 4, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    ctx.lineCap = "round"; ctx.strokeStyle = "#1B1110";
    ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(Lx - 4, Ly + 1); ctx.quadraticCurveTo(424, topC - 1, Rx + 4, Ry - 1); ctx.stroke();
    ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(Rx, Ry); ctx.quadraticCurveTo(426, botC, Lx, Ly); ctx.stroke();
  }
  // bust anchored to the bottom edge; visible height 384 px = 20% of the frame
  const BUST = { x: -10, h: 384, srcTop: 120, scale: 0.6 };
  function drawPresenter(t) {
    if (!presenter) return;
    const open = mouthAt(t), e = backOut(seg(t, 0.05, 0.45), 1.3);
    const s = BUST.scale, top = H - BUST.h + (1 - e) * 120;
    // warm light behind him
    const g = ctx.createRadialGradient(250, H - 160, 20, 250, H - 120, 420);
    g.addColorStop(0, "rgba(255,194,26,0.16)"); g.addColorStop(1, "rgba(255,194,26,0)");
    ctx.fillStyle = g; ctx.fillRect(0, H - 520, 700, 520);
    ctx.save(); ctx.beginPath(); ctx.rect(0, H - BUST.h - 20, W, BUST.h + 20); ctx.clip();
    const bob = Math.sin(t * 1.7) * 3 - open * 4;
    ctx.translate(BUST.x, top - BUST.srcTop * s + bob);
    ctx.translate(424 * s, 700 * s); ctx.rotate((Math.sin(t * 1.3) * 0.5 + open * 0.6) * Math.PI / 180); ctx.translate(-424 * s, -700 * s);
    ctx.scale(s, s);
    ctx.drawImage(presenter, 0, 0, 848, 1264);
    if (open > 0.12) drawMouth(open);
    ctx.restore();
  }
  function grade() {
    let g = ctx.createLinearGradient(0, 1080, 0, 1500); // caption gradient
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.6)");
    ctx.fillStyle = g; ctx.fillRect(0, 1080, W, 420);
    g = ctx.createLinearGradient(0, 0, 0, 220); g.addColorStop(0, "rgba(0,0,0,0.55)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 220);
  }
  // ---------- scene helpers ----------
  function person(x, y, s, color, a = 1, hood = false) { // simple silhouette, head + shoulders
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y - 40 * s, 30 * s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y + 34 * s, 56 * s, 42 * s, 0, Math.PI, 0); ctx.fill();
    if (hood) { ctx.strokeStyle = color; ctx.lineWidth = 10 * s; ctx.beginPath(); ctx.arc(x, y - 36 * s, 42 * s, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.fillStyle = C.ground; ctx.fillRect(x - 20 * s, y - 46 * s, 40 * s, 10 * s); }
    ctx.restore();
  }
  function idCard(x, y, w, h, a = 1, rows = null) {
    ctx.save(); ctx.globalAlpha *= a;
    rr(x, y, w, h, 18); ctx.fillStyle = C.sheet3; ctx.fill(); ctx.strokeStyle = C.border; ctx.lineWidth = 2; ctx.stroke();
    rr(x + 24, y + 24, w * 0.3, h - 48, 10); ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fill();
    person(x + 24 + w * 0.15, y + h * 0.55, w / 520, "rgba(247,245,239,0.45)");
    if (!rows) for (let i = 0; i < 3; i++) { ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fillRect(x + w * 0.38, y + 44 + i * 46, w * (0.5 - i * 0.08), 18); }
    ctx.restore();
  }
  function lockIcon(x, y, s, color, open = 0) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 9 * s; ctx.beginPath();
    ctx.arc(x, y - 18 * s - open * 18 * s, 24 * s, Math.PI, 0); ctx.stroke();
    rr(x - 36 * s, y - 18 * s, 72 * s, 58 * s, 8 * s); ctx.fillStyle = color; ctx.fill(); ctx.restore();
  }
  function counterBlock(str, x, y, px, lit, align = "left") {
    ctx.save(); ctx.font = F.cap(px, 900); const cell = ctx.measureText("0").width;
    const w = [...str].reduce((s, ch) => s + (/[0-9]/.test(ch) ? cell : ctx.measureText(ch).width), 0) + 48;
    const x0 = align === "center" ? x - w / 2 : x;
    ctx.fillStyle = lit ? C.honey : C.sheet3; ctx.fillRect(x0 - 10, y - px * 0.92, w, px * 1.18);
    ctx.restore(); num(str, x0 + 14, y, px, lit ? C.ink : C.ivory);
  }
  function orbitDot(cx, cy, r, t, sp = 1.4, color = C.honey) { const a = t * sp; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 14, 0, 7); ctx.fillStyle = color; ctx.fill(); }
  function bug() {
    ctx.save();
    ctx.font = F.cap(28, 900); const s1 = "NZ", s2 = "ONLINE CASINO LAW";
    const w1 = ctx.measureText(s1).width + 32; ctx.font = F.mono(700, 22); const w2 = ctx.measureText(s2).width + 28;
    ctx.fillStyle = C.honey; ctx.fillRect(56, 70, w1, 52); txt(s1, 72, 107, F.cap(28, 900), C.ink);
    ctx.fillStyle = C.ink; ctx.fillRect(56 + w1, 70, w2, 52); txt(s2, 70 + w1, 104, F.mono(700, 22), C.honey, "left", 1, 2);
    txt("18+ · EDUCATIONAL", 1024, 104, F.mono(500, 18), C.grey, "right", 0.8, 1);
    ctx.restore();
  }
  // ---------- scene helpers ----------
  function licenceDoc(x, y, w, h, a = 1, lit = true) { // generic licence certificate with a seal
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = lit ? C.ivory : C.sheet3; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = lit ? C.honey : C.border; ctx.lineWidth = 6; ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);
    const ink = lit ? C.ink : C.ivory;
    txt("LICENCE", x + w / 2, y + h * 0.26, F.cap(Math.round(w * 0.12), 900), ink, "center", 1, 3);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = lit ? "rgba(14,14,12,0.25)" : "rgba(255,255,255,0.15)"; ctx.fillRect(x + w * 0.15, y + h * (0.4 + i * 0.12), w * (0.7 - i * 0.12), Math.max(4, h * 0.035)); }
    ctx.beginPath(); ctx.arc(x + w * 0.78, y + h * 0.78, w * 0.09, 0, 7); ctx.fillStyle = C.honey; ctx.fill();
    ctx.restore();
  }
  function siteTile(x, y, w, h, title, a = 1) { // generic browser window, no brands
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = C.sheet2; ctx.fillRect(x, y, w, h); ctx.strokeStyle = C.border; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = C.sheet3; ctx.fillRect(x, y, w, 40);
    ["#FF4A3D", "#FFC21A", "#3FBF7F"].forEach((c, i) => { ctx.beginPath(); ctx.arc(x + 22 + i * 22, y + 20, 7, 0, 7); ctx.fillStyle = c; ctx.fill(); });
    txt(title, x + 90, y + 28, F.mono(500, 18), C.grey);
    for (let i = 0; i < 3; i++) { ctx.fillStyle = "rgba(255,194,26,0.55)"; rr(x + 24 + i * ((w - 48) / 3), y + 64, (w - 48) / 3 - 12, h - 92, 10); ctx.fill(); txt("7", x + 24 + i * ((w - 48) / 3) + ((w - 48) / 3 - 12) / 2, y + 64 + (h - 92) * 0.68, F.cap(Math.round((h - 92) * 0.5), 900), C.ink, "center"); }
    ctx.restore();
  }
  function seatIcon(x, y, s, color, a = 1) { // simple chair
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color;
    rr(x - 22 * s, y - 50 * s, 44 * s, 42 * s, 6 * s); ctx.fill();
    ctx.fillRect(x - 26 * s, y - 6 * s, 52 * s, 12 * s);
    ctx.fillRect(x - 24 * s, y + 6 * s, 7 * s, 30 * s); ctx.fillRect(x + 17 * s, y + 6 * s, 7 * s, 30 * s);
    ctx.restore();
  }
  function serverIcon(x, y, s, color) {
    ctx.save(); ctx.fillStyle = color;
    for (let i = 0; i < 3; i++) { rr(x - 70 * s, y - 80 * s + i * 56 * s, 140 * s, 46 * s, 8 * s); ctx.fill(); ctx.beginPath(); ctx.arc(x + 46 * s, y - 57 * s + i * 56 * s, 7 * s, 0, 7); ctx.fillStyle = C.ground; ctx.fill(); ctx.fillStyle = color; }
    ctx.restore();
  }
  function megaphone(x, y, s, color) {
    ctx.save(); ctx.fillStyle = color; ctx.beginPath();
    ctx.moveTo(x - 50 * s, y - 18 * s); ctx.lineTo(x + 30 * s, y - 50 * s); ctx.lineTo(x + 30 * s, y + 50 * s); ctx.lineTo(x - 50 * s, y + 18 * s); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 66 * s, y - 18 * s, 18 * s, 36 * s); ctx.fillRect(x - 44 * s, y + 18 * s, 14 * s, 34 * s);
    ctx.restore();
  }
  function shield(x, y, s, color, fill = false) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(x, y - 60 * s); ctx.lineTo(x + 50 * s, y - 40 * s); ctx.quadraticCurveTo(x + 50 * s, y + 30 * s, x, y + 60 * s); ctx.quadraticCurveTo(x - 50 * s, y + 30 * s, x - 50 * s, y - 40 * s); ctx.closePath();
    if (fill) { ctx.fillStyle = color; ctx.fill(); } else { ctx.strokeStyle = color; ctx.lineWidth = 7 * s; ctx.setLineDash([12 * s, 9 * s]); ctx.stroke(); }
    ctx.restore();
  }
  const seatGrid = (i, x0, y0, dx, dy, cols) => [x0 + (i % cols) * dx, y0 + Math.floor(i / cols) * dy];

  // ---------- scenes ----------
  const BAND = { x: 48, y: 206, w: 984, h: 900 };
  const S = {
    hook(t, sc) {
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, eo(seg(t, 0, 0.3)), false);
      label("online casino licence · auction price", 540, 300, C.grey, seg(t, 0.1, 0.4), "center");
      // counter races to 15,000,000 then holds and pulses
      const k = eio(seg(t, 0.1, Q.n15 + 0.35)), v = Math.round(15000000 * k);
      const p = k >= 1 ? 1 + 0.025 * Math.sin(t * 6) : 1;
      ctx.save(); ctx.translate(540, 440); ctx.scale(p, p);
      counterBlock("NZ$" + v.toLocaleString("en-US"), 0, 0, 104, k >= 1, "center"); ctx.restore();
      label("per licence", 540, 520, C.honey, seg(t, Q.per - 0.1, Q.per + 0.2), "center", 26);
      // licence certificate + gavel strike on "auction"
      const dk = backOut(seg(t, 0.4, 0.8));
      if (dk > 0) { ctx.save(); ctx.translate(400, 780); ctx.scale(dk, dk); ctx.rotate(-0.04); licenceDoc(-150, -170, 300, 340); ctx.restore(); }
      const g = seg(t, Q.auc - 0.25, Q.auc), ang = t < Q.auc ? lerp(-1.0, 0.25, eio(g)) : 0.25 - 0.08 * Math.exp(-(t - Q.auc) * 6) * Math.sin((t - Q.auc) * 30);
      ctx.save(); ctx.translate(800, 860); ctx.rotate(ang);
      ctx.fillStyle = "#8A5A2B"; ctx.fillRect(-8, -230, 16, 200); ctx.fillStyle = C.honey; rr(-70, -270, 140, 60, 12); ctx.fill(); ctx.restore();
      ctx.fillStyle = C.sheet3; ctx.fillRect(700, 870, 220, 30);
      if (t > Q.auc) { const r = seg(t, Q.auc, Q.auc + 0.4); ctx.save(); ctx.globalAlpha = 1 - r; ctx.strokeStyle = C.honey; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(700, 880, 40 + r * 120, 0, 7); ctx.stroke(); ctx.restore(); }
      label("price per licence, set at auction", 140, 1060, C.grey, seg(t, Q.cas - 0.2, Q.cas + 0.2), "left", 20);
      sourceTag("NZ Dept of Internal Affairs · RNZ · Oct 2026", t, 0.3);
    },
    cutoff(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      // calendar flips from 30 Nov to 1 Dec on "today"
      const fl = seg(t, Q.today - 0.15, Q.today + 0.15), after = t >= Q.today;
      ctx.save(); ctx.translate(290, 560); ctx.scale(1, after ? eo(seg(t, Q.today, Q.today + 0.15)) : 1 - eo(fl) * 0.95);
      ctx.fillStyle = C.ivory; ctx.fillRect(-180, -200, 360, 400); ctx.fillStyle = after ? C.red : C.dim; ctx.fillRect(-180, -200, 360, 100);
      txt(after ? "DEC 2026" : "NOV 2026", 0, -132, F.cap(48, 900), C.ivory, "center");
      txt(after ? "1" : "30", 0, 120, F.cap(220, 900), C.ink, "center");
      ctx.restore();
      if (after) block("FROM TODAY", 290, 850, F.cap(46, 900), 1, C.honey, C.ink, seg(t, Q.today, Q.today + 0.2), "center");
      // example sites that never applied go dark for New Zealand
      label("sites that never applied", 560, 330, C.grey, seg(t, Q.never - 0.2, Q.never + 0.1), "left", 20);
      for (let i = 0; i < 3; i++) {
        const y = 370 + i * 210, a = eo(seg(t, sc.t0 + 0.2 + i * 0.15, sc.t0 + 0.5 + i * 0.15));
        siteTile(560, y, 380, 180, "example-site-" + (i + 1), a);
        const off = seg(t, Q.stop + i * 0.3, Q.stop + 0.2 + i * 0.3);
        if (off > 0) { ctx.save(); ctx.globalAlpha = off; ctx.fillStyle = "rgba(11,11,10,0.86)"; ctx.fillRect(560, y + 40, 380, 140); txt("NOT AVAILABLE", 750, y + 108, F.cap(36, 900), C.red, "center"); txt("IN NEW ZEALAND", 750, y + 150, F.mono(700, 20), C.ivory, "center"); ctx.restore(); }
      }
      label("illustration · example sites", 560, 1040, C.dim, 1, "left", 18);
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("NZ Dept of Internal Affairs · Online Casino Gambling Act 2026", t, sc.t0 + 0.1);
    },
    fine(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h);
      txt("SERIOUS BREACHES", 120, 320, F.cap(56, 900), C.ivory);
      label("maximum penalty · per company", 120, 370, C.grey);
      // vertical penalty meter fills to the cap
      const k = eio(seg(t, Q.ser, Q.n5 + 0.2)), gx = 150, gy0 = 1020, gh = 560;
      ctx.fillStyle = C.sheet3; ctx.fillRect(gx, gy0 - gh, 120, gh);
      ctx.fillStyle = k >= 1 ? C.red : "rgba(255,74,61,0.6)"; ctx.fillRect(gx, gy0 - gh * k, 120, gh * k);
      for (let i = 1; i < 5; i++) { ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(gx - 16, gy0 - gh * i / 5, 16, 3); }
      ctx.save(); ctx.setLineDash([14, 10]); ctx.strokeStyle = C.ivory; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(gx - 30, gy0 - gh); ctx.lineTo(gx + 160, gy0 - gh); ctx.stroke(); ctx.restore();
      label("cap", gx + 180, gy0 - gh + 8, C.ivory, 1, "left", 20);
      const v = Math.round(5000000 * k);
      ctx.save(); ctx.globalAlpha = clamp(k * 4); counterBlock("NZ$" + v.toLocaleString("en-US"), 360, 640, 84, k >= 1); ctx.restore();
      label("up to", 370, 540, C.grey, clamp(k * 4), "left", 24);
      // company icon (building)
      ctx.fillStyle = C.sheet3; ctx.fillRect(560, 760, 220, 240); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { ctx.fillStyle = (r + c + Math.floor(t * 2)) % 5 ? "rgba(255,194,26,0.45)" : "rgba(255,255,255,0.08)"; ctx.fillRect(585 + c * 66, 785 + r * 52, 40, 30); }
      label("operator", 670, 1040, C.grey, seg(t, Q.comp - 0.2, Q.comp + 0.1), "center", 20);
      stamp("PENALTY", 760, 760, t, Q.n5, C.red, -0.08, 48);
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("NZ Dept of Internal Affairs · DLA Piper", t, sc.t0 + 0.1);
    },
    before(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      txt("UNTIL NOW", 120, 320, F.cap(56, 900), C.ivory);
      // overseas sites streaming bets into New Zealand (abstract boxes, no map)
      ctx.fillStyle = C.sheet2; ctx.fillRect(620, 400, 320, 300); ctx.strokeStyle = C.ivory; ctx.lineWidth = 3; ctx.strokeRect(620, 400, 320, 300);
      txt("NEW", 780, 530, F.cap(52, 900), C.ivory, "center"); txt("ZEALAND", 780, 590, F.cap(52, 900), C.ivory, "center");
      label("players", 780, 650, C.grey, 1, "center", 20);
      for (let i = 0; i < 5; i++) {
        const y = 400 + i * 66; ctx.fillStyle = C.sheet3; ctx.fillRect(120, y, 200, 50); label("overseas site", 220, y + 33, C.grey, 1, "center", 16);
        const ph = (t * 0.9 + rnd(i) * 2) % 1; ctx.fillStyle = "rgba(255,194,26,0.75)"; ctx.fillRect(lerp(330, 580, ph), y + 22, 40, 6);
      }
      // what was missing
      [["Local licence", Q.lic], ["Player-safety guarantee", Q.safe]].forEach(([s, at], i) => {
        const k = backOut(seg(t, at - 0.15, at + 0.1)); if (k <= 0) return;
        ctx.save(); ctx.globalAlpha = clamp(k * 2); ctx.translate(120, 780 + i * 130);
        ctx.fillStyle = C.sheet2; ctx.fillRect(0, 0, 820, 110); ctx.fillStyle = C.red; ctx.fillRect(0, 0, 12, 110);
        txt(s, 44, 72, F.cap(44, 900), C.ivory); cross(760, 55, 1.2 * k, C.red); ctx.restore();
      });
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("NZ Dept of Internal Affairs · Q&A, June 2026", t, sc.t0 + 0.1);
    },
    cap(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h);
      txt("THE NEW LAW", 120, 320, F.cap(56, 900), C.ivory);
      const n = Math.round(15 * eo(seg(t, Q.caps - 0.1, Q.c15 + 0.1)));
      txt(String(n), 960, 330, F.cap(110, 900), C.honey, "right"); label("licences max", 960, 370, C.grey, 1, "right", 20);
      // 15 seats, 5 x 3
      const grp = seg(t, Q.op - 0.1, Q.op + 0.3);
      for (let i = 0; i < 15; i++) {
        const [x, y] = seatGrid(i, 190, 520, 160, 170, 5); const k = backOut(seg(t, Q.caps + i * 0.06, Q.caps + 0.2 + i * 0.06)); if (k <= 0) continue;
        ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
        const inG = i < 3 && grp > 0;
        ctx.fillStyle = inG ? C.honeyDim : C.sheet2; ctx.fillRect(-64, -78, 128, 140);
        seatIcon(0, 0, 1.1, inG ? C.honey : C.ivory, 0.9); ctx.restore();
      }
      if (grp > 0) {
        ctx.save(); ctx.globalAlpha = grp; ctx.strokeStyle = C.honey; ctx.lineWidth = 5; ctx.strokeRect(116, 432, 468, 160);
        block("MAX 3 PER OPERATOR", 120, 412, F.mono(700, 24), 1, C.honey, C.ink, grp, "left", 12, 8); ctx.restore();
        // a 4th seat for the same operator is refused
        const r = backOut(seg(t, Q.three - 0.1, Q.three + 0.15));
        if (r > 0) { ctx.save(); ctx.translate(670, 520); ctx.scale(r, r); ctx.fillStyle = C.redDim; ctx.fillRect(-64, -78, 128, 140); seatIcon(0, 0, 1.1, C.red, 0.8); cross(0, -10, 2, C.red); ctx.restore(); label("4th? no", 670, 640, C.red, clamp(r), "center", 20); }
      }
      label("licences last 3 years", 120, 1060, C.dim, seg(t, Q.c15, Q.c15 + 0.3), "left", 20);
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("NZ Dept of Internal Affairs · DLA Piper · RNZ", t, sc.t0 + 0.1);
    },
    auction(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      label("ascending price auction", 120, 300, C.grey);
      // round counter 1 -> 10 between "32 bidders" and "stopped"
      const rk = seg(t, Q.b32 + 0.3, Q.stopped), round = Math.max(1, Math.min(10, 1 + Math.floor(rk * 10)));
      txt("ROUND", 120, 380, F.mono(700, 26), C.grey); num(String(round).padStart(2, "0") + "/10", 240, 384, 56, C.ivory);
      // 32 bidder dots, 8 x 4; they drop out round by round until 11 remain (dropout order illustrative)
      const order = [...Array(32).keys()].sort((a, b) => rnd(a + 40) - rnd(b + 40)), keep = new Set(order.slice(0, 11));
      const out = Math.round(21 * eo(rk)), gone = new Set(order.slice(11).slice(0, out));
      const won = t >= Q.eleven;
      for (let i = 0; i < 32; i++) {
        const k = backOut(seg(t, Q.b32 - 0.2 + i * 0.02, Q.b32 + i * 0.02)); if (k <= 0) continue;
        const x = 150 + (i % 8) * 56, y = 470 + Math.floor(i / 8) * 64, d = gone.has(i);
        ctx.beginPath(); ctx.arc(x, y, 20 * k, 0, 7);
        ctx.fillStyle = d ? "rgba(255,255,255,0.08)" : won && keep.has(i) ? C.honey : C.ivory; ctx.fill();
      }
      label(won ? "11 won the right to apply" : rk > 0 ? "bidders drop out" : "32 bidders", 120, 760, won ? C.honey : C.grey, 1, "left", 22);
      // price bar climbs; only the final price is labelled
      const pk = eio(seg(t, Q.ten, Q.stopped)), bx = 680, by0 = 760, bh = 400;
      ctx.fillStyle = C.sheet3; ctx.fillRect(bx, by0 - bh, 110, bh); ctx.fillStyle = pk >= 1 ? C.honey : "rgba(255,194,26,0.6)"; ctx.fillRect(bx, by0 - bh * pk, 110, bh * pk);
      label("price", bx + 55, by0 + 34, C.grey, 1, "center", 20);
      if (pk < 1 && pk > 0) { ctx.save(); ctx.translate(bx + 55, by0 - bh * pk - 30); ctx.fillStyle = C.honey; ctx.beginPath(); ctx.moveTo(-18, 10); ctx.lineTo(0, -12); ctx.lineTo(18, 10); ctx.fill(); ctx.restore(); }
      const fk = backOut(seg(t, Q.s15 - 0.1, Q.s15 + 0.15));
      if (fk > 0) { ctx.save(); ctx.translate(bx + 55, by0 - bh - 50); ctx.scale(fk, fk); block("NZ$15M", 0, 0, F.cap(56, 900), 1, C.honey, C.ink, 1, "center"); ctx.restore(); label("each", bx + 55, by0 - bh + 2 - 10, C.ink, 0, "center"); }
      // 15 seats fill as the 11 winners claim them
      const fill = Math.round(15 * eo(seg(t, Q.right - 0.2, Q.all15 + 0.2)));
      for (let i = 0; i < 15; i++) { const [x, y] = seatGrid(i, 150, 880, 82, 100, 10); seatIcon(x, y, 0.75, i < fill ? C.honey : "rgba(255,255,255,0.18)"); }
      label("15 licences", 950, 840, C.grey, seg(t, Q.right - 0.2, Q.right), "right", 20);
      label("dropout order illustrative · totals: 32 bidders, 10 rounds, 11 winners", 120, 1086, C.dim, 1, "left", 16);
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("NZ Dept of Internal Affairs · iGaming Business", t, sc.t0 + 0.1);
    },
    notlic(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h);
      // ticket: right to apply
      ctx.save(); ctx.translate(320, 420); ctx.rotate(-0.05);
      ctx.fillStyle = C.honey; ctx.fillRect(-200, -90, 400, 180); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(-200, 0, 26, 0, 7); ctx.arc(200, 0, 26, 0, 7); ctx.fill();
      txt("RIGHT TO", 0, -10, F.cap(50, 900), C.ink, "center"); txt("APPLY", 0, 50, F.cap(50, 900), C.ink, "center"); ctx.restore();
      // ≠ licence
      const nk = backOut(seg(t, Q.notl - 0.1, Q.notl + 0.15));
      if (nk > 0) { ctx.save(); ctx.translate(600, 420); ctx.scale(nk, nk); txt("≠", 0, 36, F.cap(120, 900), C.red, "center"); ctx.restore(); licenceDoc(690, 300, 210, 250, clamp(nk), false); }
      // pipeline: application -> regulator checks -> decision
      const steps = ["APPLICATION", "REGULATOR CHECKS", "DECISION"];
      steps.forEach((s, i) => {
        const at = Q.every - 0.3 + i * 0.45, k = eo(seg(t, at, at + 0.3)); if (k <= 0) return;
        const y = 660 + i * 130; ctx.save(); ctx.globalAlpha = k;
        ctx.fillStyle = C.sheet2; ctx.fillRect(120, y, 620, 100); ctx.strokeStyle = i === 1 ? C.honey : C.border; ctx.lineWidth = 3; ctx.strokeRect(120, y, 620, 100);
        txt(s, 160, y + 64, F.cap(40, 900), C.ivory);
        if (i < 2) { ctx.fillStyle = C.grey; ctx.fillRect(425, y + 100, 6, 30); }
        if (i === 1) { ctx.save(); ctx.translate(800, y + 50); ctx.rotate(t * 4); ctx.strokeStyle = C.honey; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 4.5); ctx.stroke(); ctx.restore(); }
        if (i === 2) txt("?", 800, y + 70, F.cap(70, 900), C.honey, "center");
        ctx.restore();
      });
      stamp("NOT A LICENCE YET", 540, 610, t, Q.notl + 0.25, C.red, -0.05, 40);
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("NZ Dept of Internal Affairs · RNZ", t, sc.t0 + 0.1);
    },
    players(t, sc) {
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      txt("WHAT CHANGES FOR YOU?", 540, 320, F.cap(56, 900), C.ivory, "center");
      // left: the player — not the offence
      const lk = eo(seg(t, Q.playing - 0.3, Q.playing + 0.1));
      ctx.save(); ctx.globalAlpha = lk; ctx.fillStyle = C.sheet2; ctx.fillRect(100, 400, 400, 520); ctx.strokeStyle = t > Q.crime ? "#3FBF7F" : C.border; ctx.lineWidth = 4; ctx.strokeRect(100, 400, 400, 520);
      person(300, 610, 2.0, C.ivory, 1); label("player", 300, 780, C.grey, 1, "center", 22);
      if (t > Q.crime) block("NOT THE CRIME", 300, 870, F.cap(38, 900), 1, "#3FBF7F", C.ink, seg(t, Q.crime, Q.crime + 0.2), "center");
      ctx.restore();
      // right: the operator — targeted
      const rk = eo(seg(t, Q.targets - 0.3, Q.targets + 0.1));
      ctx.save(); ctx.globalAlpha = rk; ctx.fillStyle = C.sheet2; ctx.fillRect(560, 400, 400, 520); ctx.strokeStyle = t > Q.ops ? C.red : C.border; ctx.lineWidth = 4; ctx.strokeRect(560, 400, 400, 520);
      serverIcon(760, 640, 1.2, C.ivory); label("operator", 760, 780, C.grey, 1, "center", 22);
      const ck = seg(t, Q.ops - 0.2, Q.ops + 0.2), cr = lerp(220, 120, eo(ck)) + 6 * Math.sin(t * 5);
      if (ck > 0) { ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(760, 600, cr, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(760 - cr - 30, 600); ctx.lineTo(760 - cr + 30, 600); ctx.moveTo(760 + cr - 30, 600); ctx.lineTo(760 + cr + 30, 600); ctx.moveTo(760, 600 - cr - 30); ctx.lineTo(760, 600 - cr + 30); ctx.stroke(); }
      if (t > Q.ops) block("TARGETED", 760, 870, F.cap(38, 900), 1, C.red, C.ivory, seg(t, Q.ops, Q.ops + 0.2), "center");
      ctx.restore();
      label("offence: enabling people in NZ to play", 540, 1000, C.grey, seg(t, Q.ops, Q.ops + 0.3), "center", 20);
      sourceTag("Online Casino Gambling Act 2026, s.9 · DIA", t, sc.t0 + 0.4);
      const fl = seg(t, sc.t0, sc.t0 + 0.08); if (fl < 1) { ctx.fillStyle = `rgba(255,255,255,${0.9 * (1 - fl)})`; ctx.fillRect(0, 0, W, H); }
    },
    rules(t, sc) {
      const sx = slideIn(t, sc.t0);
      ctx.save(); ctx.translate(sx, 0);
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      // top: applied sites keep running, but no ads
      siteTile(120, 290, 420, 220, "applied-site.example", 1);
      const live = t > Q.running; if (live) { ctx.beginPath(); ctx.arc(510, 310, 10 + 3 * Math.sin(t * 8), 0, 7); ctx.fillStyle = "#3FBF7F"; ctx.fill(); label("still running", 330, 550, "#3FBF7F", seg(t, Q.running, Q.running + 0.2), "center", 20); }
      const mk = eo(seg(t, sc.t0 + 0.3, sc.t0 + 0.7));
      ctx.save(); ctx.globalAlpha = mk; megaphone(760, 400, 1.6, C.ivory); ctx.restore();
      if (t > Q.adv) { const k = seg(t, Q.adv, Q.adv + 0.2); ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(760, 400, 120, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(760 - 85 * k, 400 + 85 * k); ctx.lineTo(760 + 85 * k, 400 - 85 * k); ctx.stroke(); ctx.restore(); label("no ads", 760, 560, C.red, k, "center", 22); }
      // bottom: timeline today -> early 2027 (licences + NZ player protections)
      const tk = eo(seg(t, sc.t0 + 0.5, sc.t0 + 0.9));
      if (tk > 0) {
        ctx.save(); ctx.globalAlpha = tk;
        const y = 820, x0 = 160, x1 = 820;
        ctx.fillStyle = "rgba(255,255,255,0.2)"; ctx.fillRect(x0, y - 4, x1 - x0, 8);
        ctx.beginPath(); ctx.arc(x0, y, 20, 0, 7); ctx.fillStyle = C.honey; ctx.fill(); label("today", x0, y + 60, C.honey, 1, "center", 22); label("1 dec 2026", x0, y + 90, C.grey, 1, "center", 18);
        const ek = backOut(seg(t, Q.y27 - 0.1, Q.y27 + 0.15));
        if (ek > 0) { ctx.save(); ctx.translate(x1, y); ctx.scale(ek, ek); ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fillStyle = C.ivory; ctx.fill(); ctx.restore(); label("early 2027", x1, y + 60, C.ivory, clamp(ek), "center", 22); label("licences expected", x1, y + 90, C.grey, clamp(ek), "center", 18); }
        const pk = seg(t, Q.prot - 0.2, Q.prot + 0.2);
        if (pk > 0) { ctx.save(); ctx.globalAlpha *= pk; shield(x1, y - 120, 0.9, "#3FBF7F", false); label("nz player protections", x1, y - 200, "#3FBF7F", 1, "center", 18); ctx.restore(); }
        // a dot travelling the gap
        const ph = (t * 0.5) % 1; ctx.beginPath(); ctx.arc(lerp(x0 + 30, x1 - 30, ph), y, 8, 0, 7); ctx.fillStyle = "rgba(255,194,26,0.7)"; ctx.fill();
        ctx.restore();
      }
      if (t > Q.yet) stamp("NOT YET", 490, 700, t, Q.yet, C.red, -0.06, 46);
      ctx.restore(); streaks(t, sc.t0);
      sourceTag("NZ Dept of Internal Affairs · iGaming Business", t, sc.t0 + 0.1);
    },
    verdict(t, sc) {
      ledger(BAND.x, BAND.y, BAND.w, BAND.h, 1, false);
      const endk = eo(seg(t, Q.loop - 0.3, Q.loop + 0.2)); // end card takes over on the loop line
      ctx.save(); ctx.globalAlpha = 1 - endk;
      // seat with a price tag vs a question mark on safer play
      const k1 = backOut(seg(t, sc.t0 + 0.2, sc.t0 + 0.45));
      if (k1 > 0) { ctx.save(); ctx.translate(300, 560); ctx.scale(k1, k1); ctx.fillStyle = C.sheet3; ctx.fillRect(-170, -230, 340, 380); seatIcon(0, 20, 3.2, C.ivory); ctx.restore(); }
      const pk = backOut(seg(t, Q.v15 - 0.1, Q.v15 + 0.15));
      if (pk > 0) { ctx.save(); ctx.translate(300, 300); ctx.rotate(-0.06 + 0.03 * Math.sin(t * 3)); ctx.scale(pk, pk); block("NZ$15M", 0, 0, F.cap(60, 900), 1, C.honey, C.ink, 1, "center"); ctx.restore(); }
      const qk = backOut(seg(t, Q.whether - 0.1, Q.whether + 0.2));
      if (qk > 0) {
        ctx.save(); ctx.translate(760, 520); ctx.rotate(0.08 * Math.sin(t * 2.4)); ctx.scale(qk, qk);
        txt("?", 0, 90, F.cap(300, 900), C.honey, "center"); ctx.restore();
        label("safer play", 760, 700, C.ivory, clamp(qk), "center", 26);
      }
      // action: is my site staying? -> withdraw
      const ak = eo(seg(t, Q.act - 0.2, Q.act + 0.2));
      if (ak > 0) {
        ctx.save(); ctx.globalAlpha *= ak; ctx.translate(0, (1 - ak) * 40);
        ctx.fillStyle = "rgba(14,14,12,0.95)"; ctx.fillRect(120, 780, 840, 300); ctx.strokeStyle = C.honey; ctx.lineWidth = 3; ctx.strokeRect(120, 780, 840, 300);
        txt("Is my site staying?", 160, 850, F.cap(44, 900), C.ivory);
        if (t > Q.staying) check(890, 836, 1, C.honey, seg(t, Q.staying, Q.staying + 0.2));
        txt("Leaving? Withdraw your balance", 160, 930, F.cap(40, 800), t > Q.withdraw ? C.honey : C.grey);
        // coins move from the site to the wallet
        ctx.fillStyle = C.sheet3; ctx.fillRect(160, 970, 150, 80); label("site", 235, 1018, C.grey, 1, "center", 18);
        ctx.fillStyle = C.sheet3; ctx.fillRect(700, 970, 150, 80); label("you", 775, 1018, C.grey, 1, "center", 18);
        if (t > Q.withdraw) for (let i = 0; i < 4; i++) { const ph = (t * 0.8 + i * 0.25) % 1; ctx.beginPath(); ctx.arc(lerp(320, 690, ph), 1010 - Math.sin(ph * Math.PI) * 30, 14, 0, 7); ctx.fillStyle = C.honey; ctx.fill(); }
        ctx.restore();
      }
      ctx.restore();
      // end card: takeaway + follow line, seats still lighting in turn
      if (endk > 0) {
        ctx.save(); ctx.globalAlpha = endk;
        ctx.fillStyle = C.ledger; ctx.fillRect(BAND.x, BAND.y, BAND.w, BAND.h);
        for (let i = 0; i < 15; i++) { const a = -Math.PI / 2 + (i / 15) * Math.PI * 2, on = Math.floor(t * 6) % 15 === i; seatIcon(540 + Math.cos(a) * 300, 545 + Math.sin(a) * 280 + 14, 0.55, on ? C.honey : "rgba(255,255,255,0.3)"); }
        txt("From today:", 540, 490, F.cap(46, 900), C.ivory, "center");
        block("NO APPLICATION,", 540, 565, F.cap(44, 900), 1, C.honey, C.ink, 1, "center");
        txt("no NZ players.", 540, 645, F.cap(46, 900), C.ivory, "center");
        label("licences expected early 2027", 540, 890, C.grey, 1, "center", 20);
        label("leaving site? withdraw your balance", 540, 924, C.grey, 1, "center", 20);
        rr(170, 960, 740, 96, 48); ctx.fillStyle = C.honey; ctx.fill();
        txt("Follow for one of these every day", 540, 1022, F.cap(38, 900), C.ink, "center");
        ctx.restore();
      }
    }
  };

  function render(time) {
    const t = clamp(time, 0, DUR);
    ctx.save();
    ctx.fillStyle = C.ground; ctx.fillRect(0, 0, W, H);
    let cur = SCN[0];
    for (const s of SCN) if (t >= s.t0) cur = s;
    S[cur.id](t, cur);
    grade();
    bug();
    drawPresenter(t);
    captions(t);
    ctx.restore();
  }
  window.render = render;

  const q = new URLSearchParams(location.search), hud = document.getElementById("hud");
  Promise.all([(document.fonts && document.fonts.ready) || Promise.resolve(), new Promise((r) => { const c = () => (presenter && (slots || !window.SLOTS_SRC) ? r() : setTimeout(c, 30)); c(); })]).then(() => {
    window.READY = true;
    if (q.has("t")) { render(parseFloat(q.get("t"))); return; }
    if (q.has("still")) return;
    const st = performance.now();
    const loop = () => { const tt = ((performance.now() - st) / 1000) % DUR; render(tt); if (hud) hud.textContent = tt.toFixed(1) + " / " + DUR.toFixed(1); requestAnimationFrame(loop); };
    loop();
  });
})();
