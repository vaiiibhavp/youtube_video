// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with the creator's Lottie host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1080): one machine diagram that builds up across the reel · paper-strip captions (y ~1215)
// · the host (the creator's Lottie character, bottom centre, from y ~1380 down). Backgrounds per scene: "cream", "rose" (turn + verdict), "terra" (end card).
// This reel: reducing failed deposits without weakening fraud controls (topic sheet row 15): four places a deposit dies, the bad retry, three fixes.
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
  const KICKER = "FAILED DEPOSITS";
  const HEAD = [
    ["YOUR DEPOSIT FAILED.", "DID THE BANK EVEN SEE IT?"], ["4 PLACES IT DIES.", "1 RETRY TO AVOID."], ["1: THE CASHIER", "CATCH TYPOS EARLY."],
    ["2: YOUR RISK ENGINE", "THAT NO WAS YOURS."], ["3: THE PROVIDER", "SILENCE ISN'T A NO."], ["4: THE BANK", "NOT NOW, OR NEVER?"],
    ["WHERE IT BREAKS:", "4 REASONS, 1 BUCKET."], ["THE BLIND RETRY", "COSTS REAL MONEY."], ["FIX 1:", "GIVE EACH NO A REASON."],
    ["FIX 2:", "SAME ID, ONE CHARGE."], ["FIX 3:", "SHOW THE BANK'S CHECK."], ["AND FRAUD RULES", "STAY ON."],
    ["DON'T LOOSEN CHECKS.", "ASK WHO SAID NO."], ["RUNNING A CASHIER?", "SAVE THIS."], ["DEPOSIT FAILED?", "ASK WHO SAID NO."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "rose", "rose", "cream", "cream", "cream", "cream", "rose", "cream", "terra"];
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
  [["never0", 0, "never"], ["dies1", 1, "dies"], ["retry1", 1, "retry"], ["fix1", 1, "fix"],
   ["typo2", 2, "mistyped"], ["exp2", 2, "expired"], ["catch2", 2, "Catch"], ["sent2", 2, "sent"],
   ["score3", 3, "scores"], ["block3", 3, "blocks"], ["you3", 3, "you,"], ["bank3", 3, "bank"],
   ["send4", 4, "send"], ["answer4", 4, "answer"], ["time4", 4, "timeout"], ["isnt4", 4, "isn't"], ["no4", 4, "no."], ["dont4", 4, "don't"],
   ["low5", 5, "Low"], ["now5", 5, "now"], ["stolen5", 5, "stolen"], ["never5", 5, "never"],
   ["bucket6", 6, "bucket"], ["decl6", 6, "declined"], ["tries6", 6, "tries"],
   ["fee7", 7, "fee"], ["time7", 7, "timeout"], ["player7", 7, "player"], ["twice7", 7, "twice"],
   ["reason8", 8, "reason"], ["retry8", 8, "retry"], ["change8", 8, "change"],
   ["time9", 9, "timeout"], ["resend9", 9, "resend"], ["id9", 9, "ID"], ["spots9", 9, "spots"], ["once9", 9, "once"], ["down9", 9, "down"], ["new9", 9, "new"], ["back9", 9, "backup"],
   ["proof10", 10, "proof"], ["err10", 10, "error"], ["check10", 10, "check"], ["finger10", 10, "fingerprint"], ["pay10", 10, "payment"],
   ["on11", 11, "on."], ["good11", 11, "good"], ["block11", 11, "blocked"], ["tune11", 11, "tune"],
   ["find12", 12, "Find"], ["why12", 12, "why"], ["save", 13, "Save"], ["where", 13, "Where"], ["no14", 14, "no."]].forEach((c) => cue(...c));

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 6 && k !== 12 && k !== 14) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "rise", { dur: 1.0 }); ev(Q.never0, "stamp");
  ev(Q.retry1, "pop"); ev(Q.fix1, "snap");
  ev(Q.typo2, "alert"); ev(Q.catch2, "pop"); ev(Q.sent2, "lock");
  ev(Q.block3, "stamp"); ev(Q.you3, "pop");
  ev(Q.send4, "pop"); ev(Q.time4, "alert"); ev(Q.dont4, "stamp");
  ev(Q.now5, "stamp"); ev(Q.never5, "stamp");
  ev(lines[6].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[6].t0, "hit"); ev(Q.bucket6, "drawer"); ev(Q.decl6, "stamp"); ev(Q.tries6, "alert");
  ev(Q.fee7, "stamp"); ev(Q.twice7, "stamp");
  ev(Q.reason8, "snap"); ev(Q.change8, "chime");
  ev(Q.id9, "lock"); ev(Q.once9, "chime"); ev(Q.down9, "alert"); ev(Q.back9, "snap");
  ev(Q.err10, "stamp"); ev(Q.finger10 + 0.3, "lock"); ev(Q.pay10, "chime");
  ev(Q.on11, "lock"); ev(Q.tune11, "chime");
  ev(lines[12].t0 - 0.7, "freeze", { dur: 0.7 }); ev(lines[12].t0, "hit"); ev(Q.why12, "chime");
  ev(Q.save, "snap"); ev(Q.where, "pop"); ev(Q.no14, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [Q.never0, Q.tries6, Q.twice7];   // red "surprise" ticks around the host's head
  const QUESTION = [[lines[13].t0 - 0.1, Q.save - 0.2], [Q.where - 0.1, lines[13].words.find((w) => w.w === "die?").t1 + 0.2], [lines[14].t0 - 0.1, lines[14].words[1].t1 + 0.2]];   // "Running a cashier?" / "Where do…?" / "Deposit failed?"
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
    title(big, 0, w * 0.28, Math.round(w * 0.42), C.ink, "center", 1, w * 0.9);
    if (flip > 0 && flip < 1) { ctx.save(); ctx.translate(0, -w * 0.27); ctx.scale(1, 1 - flip); rr(-w / 2, 0, w, w * 0.8, 10); pfill(C.card2, 0.6); ctx.restore(); }
    ctx.restore();
  }

  // ---------- props for this reel: the deposit's four stops ----------
  const STG = [["CASHIER", "deposit form"], ["RISK ENGINE", "fraud score"], ["PROVIDER", "carries it"], ["BANK", "card issuer"]];
  const GCOL = [C.blue, C.amber, C.teal, C.lilac];
  // one small paper icon per stop: 0 card, 1 dial, 2 two-way arrows, 3 bank front (about 100 px wide at s = 1)
  function glyph(i, cx, cy, s, t, a = 1, color = GCOL[i]) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.scale(s, s);
    if (i === 0) { ctx.rotate(-0.08); rr(-50, -32, 100, 64, 9); pfill(color, 0.6); rr(-38, -14, 20, 15, 3); pfill("#E8C46A", 0, 0.05); ctx.fillStyle = "rgba(255,255,255,0.65)"; for (let j = 0; j < 4; j++) ctx.fillRect(-38 + j * 20, 10, 15, 7); }
    if (i === 1) { ctx.beginPath(); ctx.arc(0, 18, 50, Math.PI, 2 * Math.PI); ctx.closePath(); pfill(color, 0.6); ctx.beginPath(); ctx.arc(0, 18, 28, Math.PI, 2 * Math.PI); ctx.closePath(); pfill(C.card, 0, 0.05);
      ctx.save(); ctx.translate(0, 16); ctx.rotate(0.5 * Math.sin(t * 2.4)); rr(-4, -46, 8, 48, 4); pfill(C.ink, 0.2, 0.04); ctx.restore(); }
    if (i === 2) { const d = 5 * Math.sin(t * 5); poly([[-46 + d, -26], [14 + d, -26], [14 + d, -40], [46 + d, -16], [14 + d, 8], [14 + d, -8], [-46 + d, -8]]); pfill(color, 0.6); poly([[46 - d, 12], [-14 - d, 12], [-14 - d, -2], [-46 - d, 22], [-14 - d, 46], [-14 - d, 30], [46 - d, 30]]); pfill(C.ink2, 0.5); }
    if (i === 3) { poly([[-54, -14], [0, -46], [54, -14]]); pfill(color, 0.6); [-38, -13, 13, 38].forEach((x) => { rr(x - 7, -10, 14, 40, 2); pfill(color, 0.3); }); rr(-54, 32, 108, 13, 3); pfill(color, 0.5); }
    ctx.restore();
  }
  // the four stops as a row; stops before `lit` are ticked, `lit` is outlined red, a deposit slip rides along and dies there
  const SX = [186, 422, 658, 894];
  function stops(t, y, lit, S, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.setLineDash([4, 16]); ctx.lineCap = "round"; ctx.lineWidth = 7; ctx.strokeStyle = C.ink2; ctx.beginPath(); ctx.moveTo(SX[0], y); ctx.lineTo(SX[3], y); ctx.stroke(); ctx.restore();
    STG.forEach(([h], i) => {
      const on = i === lit, done = i < lit;
      ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(...boil(t, 300 + i, on ? 2 : 0.8));
      rr(SX[i] - 105, y - 56, 210, 112, 14); pfill(on ? "#FFF7D6" : C.card, on ? 1 : 0.6);
      if (on) { ctx.lineWidth = 5; ctx.strokeStyle = C.red; rr(SX[i] - 105, y - 56, 210, 112, 14); ctx.stroke(); }
      glyph(i, SX[i] + 4, y - 14, 0.62, t, 1, on || done ? GCOL[i] : C.creamDk);
      txt(h, SX[i] + 2, y + 43, F.ui(700, 23), on || done ? C.ink : C.ink3, "center");
      ctx.restore();
      stepBadge(i + 1, SX[i] - 98, y - 52, on || done, a);
      if (done) check(SX[i] + 84, y - 44, 0.42, C.green, a);
    });
    const k = inOut(seg(t, S.t0 + 0.35, S.t0 + 1.0)), x0 = lit ? SX[lit - 1] : 40;
    if (k > 0 && k < 1) slipCard(lerp(x0, SX[lit], k), y - 6, 0.5, "", t, -0.06, 1);
  }
  // the deposit itself: a yellow ticket; state "" | "bad" | "ok"
  function slipCard(cx, cy, s, state, t, rot = 0, a = 1, sub = "€50", head = "DEPOSIT") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-110, -58); ctx.lineTo(110, -58); ctx.lineTo(110, -14); ctx.arc(110, 0, 14, -Math.PI / 2, Math.PI / 2, true); ctx.lineTo(110, 58); ctx.lineTo(-110, 58); ctx.lineTo(-110, 14); ctx.arc(-110, 0, 14, Math.PI / 2, -Math.PI / 2, true); ctx.closePath();
    pfill(state === "bad" ? "#F6B8A8" : state === "ok" ? "#BFE3CC" : C.yellow, 1);
    txt(head, 0, -18, F.ui(700, 28), C.ink2, "center"); txt(sub, 0, 38, F.title(50), state === "bad" ? C.red : C.ink, "center");
    ctx.restore();
  }
  // a paper bucket with a label
  function bucket(cx, cy, w, h, label, t, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); arrive(a, cx, cy); ctx.translate(cx, cy); ctx.translate(...boil(t, 640, 1.5));
    poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w * 0.4, h / 2], [-w * 0.4, h / 2]]); pfill(C.red, 1.3, 0.12);
    rr(-w / 2 - 18, -h / 2 - 20, w + 36, 44, 16); pfill("#A93320", 0.8);
    title(label, 0, h * 0.18, 96, "#FFFFFF", "center", 1, w * 0.76);
    ctx.restore();
  }
  // a fingerprint drawn as arcs; k 0..1 = recognised
  function finger(cx, cy, s, t, k = 0, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s); ctx.lineCap = "round"; ctx.lineWidth = 7; ctx.strokeStyle = k > 0.5 ? C.green : C.ink2;
    for (let i = 0; i < 5; i++) { const r = 12 + i * 13; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 1.25, 0, Math.PI * (0.86 - i * 0.03) + (i % 2) * 0.35, Math.PI * (2.2 + i * 0.02) - (i % 2) * 0.2); ctx.stroke(); }
    if (k < 0.5) { ctx.fillStyle = "rgba(217,71,43,0.6)"; ctx.fillRect(-78, -82 + ((t * 1.2) % 1) * 164, 156, 6); }
    ctx.restore();
  }
  // a magnifying glass
  function lens(cx, cy, r, rot = 0.7, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.save(); ctx.rotate(rot); rr(r - 2, -13, r * 1.05, 26, 12); pfill(C.ink, 1); ctx.restore();
    ctx.shadowColor = "rgba(45,22,10,0.35)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 6; ctx.lineWidth = 16; ctx.strokeStyle = C.red; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.shadowColor = "transparent"; ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fill(); ctx.restore();
  }
  // a form field
  function field(x, y, w, label, val, bad, t, a = 1, caret = false) {
    if (a <= 0) return;
    txt(label, x, y - 50, F.ui(700, 26), C.ink2, "left", a);
    ctx.save(); ctx.globalAlpha *= clamp(a); rr(x, y - 36, w, 78, 12); pfill(bad ? "#FBE0D8" : "#FFFFFF", 0.3, 0.05); ctx.lineWidth = bad ? 6 : 3; ctx.strokeStyle = bad ? C.red : C.creamDk; ctx.stroke(); ctx.restore();
    txt(val, x + 24, y + 17, F.ui(700, 40), bad ? C.red : C.ink, "left", a);
    if (caret && Math.floor(t * 4) % 2) { ctx.fillStyle = C.ink; ctx.fillRect(x + 30 + measure(val, F.ui(700, 40)), y - 18, 4, 42); }
  }

  // a message slip that rides a straight line, k = 0..1
  function slip(s, x0, y0, x1, y1, k, bg = C.card, ink = C.ink, px = 30) {
    if (k <= 0 || k >= 1) return;
    const e = inOut(k); chip(s, lerp(x0, x1, e), lerp(y0, y1, e) - 16 * Math.sin(k * Math.PI), clamp(Math.sin(k * Math.PI) * 5), bg, ink, -0.03, px);
  }
  // big balance card with a value that can turn red
  function balance(cx, cy, w, head, val, t, a = 1, bad = 0, sub = "") {
    if (a <= 0) return;
    ctx.save(); ctx.translate(...boil(t, 620 + cx, bad > 0.5 ? 5 : 1.2)); panel(cx, cy, w, 220, head, 0.01, a, bad > 0.5 ? C.red : C.ink, bad > 0.5 ? "#FBE0D8" : C.card);
    title(val, cx, cy + 62, 78, bad > 0.5 ? C.red : C.yellow, "center", a, w - 50);
    if (sub) txt(sub, cx, cy + 96, F.ui(700, 22), C.ink2, "center", a);
    ctx.restore();
  }
  function lock(cx, cy, s, color = C.green, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink2; ctx.beginPath(); ctx.arc(0, -12, 20, Math.PI, 2 * Math.PI); ctx.stroke();
    rr(-32, -12, 64, 50, 9); pfill(color, 0.6, 0.06); ctx.beginPath(); ctx.arc(0, 10, 7, 0, 7); ctx.fillStyle = "#FFFFFF"; ctx.fill();
    ctx.restore();
  }
  // a jagged hole torn in paper
  function hole(cx, cy, r, t, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(clamp(a, 0, 1.15), clamp(a, 0, 1.15)); ctx.beginPath();
    for (let i = 0; i < 18; i++) { const an = i / 18 * Math.PI * 2, q = r * (i % 2 ? 1 : 0.72) * (0.92 + 0.12 * rnd(i * 5.1)); ctx.lineTo(Math.cos(an) * q, Math.sin(an) * q * 0.8); }
    ctx.closePath(); pfill("#1B1210", 0.4, 0.05); ctx.lineWidth = 5; ctx.strokeStyle = (Math.floor(t * 6) % 2) ? C.red : "#F0795F"; ctx.stroke(); ctx.restore();
  }

  // ---------- scenes (one per voice line) ----------
  const LOSS = [["CASHIER", "wrong number", "FIX IT", C.blue], ["RISK ENGINE", "too risky", "REVIEW", C.amber], ["PROVIDER", "no answer", "SAME ID", C.teal], ["BANK", "low funds", "LATER", C.green], ["BANK", "stolen card", "NEVER", C.red]];
  const scenes = [
    // 0: hook — deposits leave the phone, fall through a break in the path; the bank's in-tray is empty
    (t, S) => {
      const nk = seg(t, Q.never0 - 0.1, Q.never0 + 0.2);
      arrow(400, 560, 520, 560, t, 1, C.red, false); ctx.save(); ctx.globalAlpha = 0.45; arrow(610, 560, 690, 560, t, 1, C.ink2, false); ctx.restore();
      hole(565, 575, 118, t, 1); chip("lost on the way", 610, 1040, 1, C.ink, C.yellow, -0.03, 34);
      for (let i = 0; i < 3; i++) { const p = (t * 0.55 + 0.3 + i / 3) % 1, a = clamp(Math.sin(p * Math.PI) * 4);
        const x = p < 0.45 ? lerp(330, 560, p / 0.45) : 565 + (i - 1) * 26 * (p - 0.45), y = p < 0.45 ? 545 : 545 + Math.pow((p - 0.45) / 0.55, 2) * 440;
        slipCard(x, y, 0.62, p < 0.45 ? "" : "bad", t, p < 0.45 ? -0.04 : (p - 0.45) * (i % 2 ? 2 : -2), a); }
      ctx.save(); ctx.translate(...boil(t, 11, 2)); phone(235, 690, 330, 600, -0.02, 1, (w, h) => {
        txt("CASHIER", 0, -h / 2 + 84, F.title(40), C.ink, "center"); rr(-w / 2 + 26, -h / 2 + 110, w - 52, 96, 14); pfill("#FFFFFF", 0.3, 0.05); txt("€50", 0, -h / 2 + 178, F.title(60), C.ink, "center");
        rr(-w / 2 + 20, -10, w - 40, 150, 16); pfill(C.red, 0.6); title("FAILED", 0, 92, 74, "#FFFFFF", "center", 1, w - 70);
        cross(0, 208, 34 + 3 * Math.sin(t * 8), 1); }); ctx.restore();
      ctx.save(); ctx.translate(...boil(t, 12, 1.5)); panel(845, 590, 300, 400, "THE BANK", 0.012, 1, C.ink); glyph(3, 845, 530, 2, t, 1);
      txt("deposits seen", 845, 655, F.ui(700, 28), C.ink2, "center"); title(nk > 0 ? "0" : "?", 845, 768, 100, nk > 0 ? C.red : C.yellow, "center"); ctx.restore();
      if (nk > 0) stamp("NEVER ARRIVED?", 800, 900, C.red, nk, -0.06, 54);
      exampleTag(235, 1030, 1);
    },
    // 1: promise — four places, the retry, the fix
    (t, S) => {
      const a = pop(t, S.t0 + 0.02, 0.3), rk = pop(t, Q.retry1 - 0.2, 0.3), fk = pop(t, Q.fix1 - 0.2, 0.3);
      ctx.save(); ctx.translate(...boil(t, 21, 1.4)); panel(540, 530, 880, 300, "4 PLACES A DEPOSIT DIES", -0.008, a, C.ink); ctx.restore();
      STG.forEach(([h], i) => { const k = pop(t, S.t0 + 0.1 + i * 0.13, 0.3), x = 225 + i * 210; glyph(i, x, 535 + 5 * Math.sin(t * 4 + i), 1.35, t, k); txt(h, x, 640, F.ui(700, 26), C.ink, "center", k); cross(x + 58, 480, 22, seg(t, Q.dies1 - 0.1 + i * 0.08, Q.dies1 + 0.15 + i * 0.08)); });
      if (rk <= 0) for (let i = 0; i < 3; i++) { const p = (t * 0.7 + i / 3) % 1; slipCard(250 + i * 290, 760 + p * 280, 0.8, "bad", t, (i - 1) * 0.2 * p, a * Math.sin(p * Math.PI)); }
      ctx.save(); ctx.translate(...boil(t, 22, 1.4)); pcard(540, 795, 880, 165, 0.01, C.card, 18, rk); ctx.restore();
      loopArrow(200, 795, 46, t, C.red, rk, 4); title("THE RETRY THAT", 620, 787, 56, "#FFFFFF", "center", rk, 600); title("MAKES IT WORSE", 620, 855, 56, "#F0795F", "center", rk, 600);
      ctx.save(); ctx.translate(...boil(t, 23, 1.4)); pcard(540, 1000, 880, 165, -0.01, C.card, 18, fk); ctx.restore();
      lock(200, 1000, 1.25, C.green, fk); title("THE FIX THAT", 620, 992, 56, "#FFFFFF", "center", fk, 600); title("KEEPS FRAUD OUT", 620, 1060, 56, "#7FD3A2", "center", fk, 600);
    },
    // 2: place one — the cashier form: typo + expired date caught while typing; nothing is sent
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), full = "4000 1234 5678 9O1", bad = t > Q.typo2, ex = t > Q.exp2, ck = pop(t, Q.catch2 - 0.15, 0.3), sk = pop(t, Q.sent2 - 0.15, 0.3);
      stops(t, 440, 0, S, a);
      ctx.save(); ctx.translate(...boil(t, 31, 1.2)); panel(540, 800, 880, 550, "CASHIER · DEPOSIT €50", 0, a, C.ink); ctx.restore();
      const n = Math.floor(clamp((t - S.t0) / Math.max(0.5, Q.typo2 + 0.3 - S.t0)) * full.length);
      field(150, 685, 560, "CARD NUMBER", full.slice(0, Math.max(3, n)), bad, t, a, !bad);
      field(150, 835, 300, "EXPIRY", ex ? "03 / 24" : t > Q.typo2 + 0.5 ? "03 /" : "MM / YY", ex, t, a, bad && !ex);
      field(510, 835, 200, "CODE", "• • •", false, t, a);
      cross(765, 688, 26, seg(t, Q.typo2, Q.typo2 + 0.25)); cross(478, 838, 20, seg(t, Q.exp2, Q.exp2 + 0.25));
      if (ck > 0) { strip("Check the number", 780, 612, 32, "#FFFFFF", C.red, 0.03, ck, F.ui(700, 32)); strip("Card expired", 845, 838, 32, "#FFFFFF", C.red, -0.03, ck, F.ui(700, 32)); lens(600, 690, 58 + 3 * Math.sin(t * 6), 0.7, ck); }
      ctx.save(); ctx.translate(540, 980); rr(-380, -44, 760, 88, 44); ctx.globalAlpha = clamp(a); pfill(sk > 0 ? C.ink3 : C.green, 0.8); txt(sk > 0 ? "NOT SENT YET" : "SEND DEPOSIT", 0, 14, F.title(44), "#FFFFFF", "center"); ctx.restore();
      lock(270, 978, 0.85, C.red, sk); exampleTag(905, 1062, a);
    },
    // 3: place two — the risk engine scores deposits; one is blocked; that no came from you
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), bk = seg(t, Q.block3 - 0.1, Q.block3 + 0.25), yk = pop(t, Q.you3 - 0.2, 0.3), nk = pop(t, Q.bank3 - 0.3, 0.3);
      stops(t, 440, 1, S, a);
      const hi = t > Q.block3 - 0.35, sc = hi ? 91 : [12, 27, 18, 33][Math.floor((t - S.t0) * 1.6) % 4], ang = lerp(-1.35, 1.35, sc / 100) + 0.03 * Math.sin(t * 14);
      ctx.save(); ctx.translate(...boil(t, 41, hi ? 4 : 1.2)); panel(300, 705, 400, 350, "RISK SCORE", -0.01, a, hi ? C.red : C.ink, hi ? "#FBE0D8" : C.card);
      ctx.lineWidth = 34; [[C.green, 1, 1.4], [C.amber, 1.4, 1.7], [C.red, 1.7, 2]].forEach(([c, p, q]) => { ctx.save(); ctx.globalAlpha = clamp(a); ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(300, 780, 118, Math.PI * p, Math.PI * q); ctx.stroke(); ctx.restore(); });
      ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(300, 780); ctx.rotate(ang); rr(-6, -112, 12, 116, 6); pfill(C.ink, 0.4); ctx.restore(); title(String(sc), 300, 852, 76, hi ? C.red : C.yellow, "center", a); ctx.restore();
      // slips pass a gate; the risky one stops
      ctx.save(); ctx.translate(...boil(t, 42, 1.2)); pcard(755, 705, 440, 350, 0.008, C.card2, 16, a); ctx.restore();
      [["12", 0], ["27", 1]].forEach(([s, i]) => { const p = ((t - S.t0) * 0.6 + i * 0.5) % 1; slipCard(lerp(600, 910, p), 610, 0.62, "ok", t, 0, a * clamp(Math.sin(p * Math.PI) * 4), s, "SCORE"); });
      slipCard(lerp(600, 755, inOut(seg(t, Q.score3, Q.block3))), 775, 1.05, bk > 0 ? "bad" : "", t, bk * 0.05, a, bk > 0 ? "91" : "...", "SCORE");
      if (bk > 0) strip("BLOCKED", 770, 835, 62, "#FFFFFF", C.red, -0.08, bk, F.title(62));
      if (yk > 0) { ctx.save(); ctx.translate(...boil(t, 43, 1.4)); pcard(300, 990, 400, 160, -0.015, C.red, 18, yk); title("YOU SAID NO", 300, 1013, 62, "#FFFFFF", "center", yk, 350); ctx.restore(); } else { ctx.save(); ctx.translate(...boil(t, 45, 1.4)); pcard(540, 985, 860, 150, -0.008, C.card, 18, a); glyph(1, 215, 985, 0.95, t, a); title("YOUR OWN FRAUD CHECK", 600, 1008, 62, C.yellow, "center", a, 640); ctx.restore(); }
      if (nk > 0) { ctx.save(); ctx.translate(...boil(t, 44, 1.4)); pcard(755, 990, 440, 160, 0.015, C.card, 18, nk); glyph(3, 610, 990, 0.95, t, nk); txt("never", 800, 982, F.title(44), C.ink, "center", nk); txt("asked", 800, 1034, F.title(44), C.ink, "center", nk); ctx.restore(); }
      exampleTag(940, 535, a);
    },
    // 4: place three — request goes out, no answer comes back: timeout = don't know
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), tk = seg(t, Q.time4 - 0.1, Q.time4 + 0.2), nk = pop(t, Q.isnt4 - 0.15, 0.3), dk = pop(t, Q.dont4 - 0.15, 0.3), out = t > Q.answer4;
      stops(t, 440, 2, S, a);
      svc(225, 660, 290, 170, "YOUR PLATFORM", "", "on", t, a, 51); svc(855, 660, 290, 170, "PROVIDER", out ? "silent" : "", out ? "hot" : "on", t, a, 52);
      arrow(385, 615, 695, 615, t, a, C.green, !out, 1.5); arrow(695, 715, 385, 715, t, a * 0.8, out ? C.red : C.ink3, false);
      const sp = clamp((t - S.t0) / 0.01) * (((t - S.t0) * 0.55) % 1); if (t < Q.send4 - 0.1) slipCard(lerp(400, 680, sp), 612, 0.6, "", t, -0.04, clamp(Math.sin(sp * Math.PI) * 5));
      const mk = seg(t, Q.send4 - 0.1, Q.answer4 - 0.1); if (mk > 0 && mk < 1) slipCard(lerp(390, 690, inOut(mk)), 612, 0.78, "", t, -0.04, 1);
      if (out) { for (let i = 0; i < 3; i++) title("?", 460 + i * 80, 738 + 8 * Math.sin(t * 6 + i), 62, C.red, "center", pop(t, Q.answer4 + i * 0.12, 0.25)); }
      if (nk <= 0) { clock(tk > 0 ? 300 : 540, 920, 105, t, a, tk > 0 ? C.red : C.ink, 5); if (tk > 0) stamp("TIMEOUT", 690, 925, C.red, tk, -0.05, 120); else txt("waiting for an answer...", 540, 1072, F.ui(700, 34), C.ink2, "center", a); }
      if (nk > 0) { ctx.save(); ctx.translate(...boil(t, 53, 1.4)); pcard(dk > 0 ? 265 : 540, 940, 340, 210, -0.02, C.card, 18, nk); title("NO", dk > 0 ? 265 : 540, 982, 120, "#FFFFFF", "center", nk); cross(dk > 0 ? 265 : 540, 940, 84, seg(t, Q.no4 - 0.05, Q.no4 + 0.2)); ctx.restore(); }
      if (dk > 0) { ctx.save(); ctx.translate(...boil(t, 54, 2)); pcard(720, 940, 520, 210, 0.015, C.yellow, 18, dk); title("DON'T KNOW", 720, 978, 104, "#FFFFFF", "center", dk, 470); ctx.restore(); }
    },
    // 5: place four — the bank: not now (low funds) vs never (stolen card)
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), lk = pop(t, Q.low5 - 0.2, 0.3), sk = pop(t, Q.stolen5 - 0.2, 0.3), nk = seg(t, Q.now5 - 0.1, Q.now5 + 0.2), vk = seg(t, Q.never5 - 0.1, Q.never5 + 0.2);
      stops(t, 440, 3, S, a);
      if (lk <= 0) { glyph(3, 540, 790, 4, t, a); const p = ((t - S.t0) * 0.6) % 1; slipCard(lerp(110, 330, p), 800, 0.9, "", t, -0.03, clamp(Math.sin(p * Math.PI) * 4)); strip("THE CARD ISSUER", 540, 1045, 44, C.ink, C.card, 0.01, a, F.title(44)); return; }
      ctx.save(); ctx.translate(...boil(t, 61, 1.3)); panel(300, 800, 410, 500, "LOW FUNDS", -0.012, lk, C.amber); ctx.restore();
      [0, 1].forEach((i) => coin(245 + i * 100, 700 + 5 * Math.sin(t * 5 + i), 44, "€", C.yellow, C.ink, lk)); txt("not enough today", 300, 795, F.ui(700, 32), C.ink2, "center", lk);
      clock(300, 862, 42, t, lk, C.amber, 3); if (nk > 0) stamp("NOT NOW", 300, 985, "#B86F12", nk, -0.05, 72);
      if (sk > 0) { ctx.save(); ctx.translate(...boil(t, 62, 1.3)); panel(780, 800, 410, 500, "STOLEN CARD", 0.012, sk, C.red, "#FBE0D8"); ctx.restore(); payCard(780, 745, 290, -0.06, "STOLEN", t, sk, C.ink2); cross(780, 750, 78, seg(t, Q.stolen5 + 0.25, Q.stolen5 + 0.5)); if (vk > 0) stamp("NEVER", 780, 965, C.red, vk, 0.05, 104); }
      else { glyph(3, 780, 800, 2.6, t, a); }
    },
    // 6: the turn — four different failures fall into one bucket called DECLINED; the platform just tries again
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), dk = seg(t, Q.bucket6 - 0.5, Q.bucket6 + 0.3), rk = pop(t, Q.tries6 - 0.2, 0.3);
      const L = [["TYPO", C.blue], ["TOO RISKY", C.amber], ["NO ANSWER", C.teal], ["BANK SAID NO", C.lilac]];
      L.forEach(([s, c], i) => { const k = pop(t, S.t0 + 0.05 + i * 0.12, 0.3), f = seg(t, Q.bucket6 - 0.5 + i * 0.13, Q.bucket6 + 0.1 + i * 0.13), x = lerp(225 + i * 210, 420 + i * 80, f), y = lerp(460 + 8 * Math.sin(t * 4 + i), 790, f * f);
        if (f >= 1) return; ctx.save(); ctx.translate(x, y); ctx.rotate((i - 1.5) * 0.04 + f * (i % 2 ? 0.7 : -0.7)); pcard(0, 0, 198, 170, 0, C.card, 14, k); glyph(i, 0, -18, 0.95, t, k); txt(s, 0, 66, F.ui(700, 25), C.ink, "center", k); ctx.restore(); });
      if (dk < 1) [0, 1, 2, 3].forEach((i) => arrow(225 + i * 210, 580, 400 + i * 93, 730, t + i * 0.2, a * (1 - dk), C.ink, false));
      bucket(540, 895, 640, 290, t > Q.decl6 - 0.1 ? "DECLINED" : "ONE BUCKET", t, a);
      if (dk >= 1) { ctx.save(); ctx.translate(...boil(t, 71, 2)); if (rk > 0) { loopArrow(540, 545, 150, t, C.ink, rk, 3.4); title("TRY", 540, 545, 78, "#FFFFFF", "center", rk); title("AGAIN", 540, 622, 78, C.yellow, "center", rk); } else { title("WHICH NO", 540, 520, 100, "#FFFFFF", "center", pop(t, Q.bucket6 + 0.35, 0.25)); title("WAS IT?", 540, 630, 100, C.yellow, "center", pop(t, Q.bucket6 + 0.45, 0.25)); } ctx.restore(); }
    },
    // 7: two bad retries — stolen card = fee; blind timeout retry = charged twice
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), fk = pop(t, Q.fee7 - 0.2, 0.3), tk = pop(t, Q.time7 - 0.25, 0.3), w2 = seg(t, Q.player7, Q.twice7), xk = pop(t, Q.twice7 - 0.15, 0.35);
      ctx.save(); ctx.translate(...boil(t, 81, 1.4)); panel(540, 520, 880, 300, "RETRY A STOLEN CARD", -0.008, a, C.ink); ctx.restore();
      const hop = Math.abs(Math.sin((t - S.t0) * 5)) * 16; payCard(260, 545 - hop, 250, -0.06, "STOLEN", t, a, C.ink2); loopArrow(485, 540, 48, t, C.red, a, 5);
      if (fk > 0) { seal(745, 535, 112, "FEE", "CARD NETWORK", t, fk, 84); } else { [0, 1, 2].forEach((i) => cross(640 + i * 105, 540, 32, ((t - S.t0) * 3 > i + 1) ? 1 : 0)); }
      SRC("PayPal · Adyen", 540, 692, a);
      if (tk <= 0) { clock(540, 870, 105, t, a, C.ink, 5); strip("AND A TIMEOUT?", 540, 1035, 56, C.ink, C.card, -0.012, a, F.title(56)); return; }
      ctx.save(); ctx.translate(...boil(t, 82, 1.4)); panel(540, 890, 880, 330, "RETRY A TIMEOUT, BLINDLY", 0.008, tk, C.ink); ctx.restore();
      clock(215, 905, 74, t, tk, C.red, 5); arrow(310, 905, 420, 905, t, tk, C.red, true, 1.8);
      txt("PLAYER'S STATEMENT", 600, 822, F.ui(700, 26), C.ink2, "center", tk);
      [0, 1].forEach((i) => { const k = i ? pop(t, lerp(Q.player7, Q.twice7, 0.35), 0.3) : tk; pcard(600, 880 + i * 95, 330, 78, i ? 0.015 : -0.01, i ? "#F6B8A8" : "#FFFFFF", 10, k); txt("Casino", 455, 893 + i * 95, F.ui(700, 30), C.ink, "left", k); txt("−€50", 745, 893 + i * 95, F.title(40), C.red, "right", k); });
      if (xk > 0) seal(890, 945, 86, "×2", "", t, xk, 90); exampleTag(890, 795, tk);
    },
    // 8: fix one — every failure gets a name, a reason and a next step
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35);
      ctx.save(); ctx.translate(...boil(t, 91, 1.1)); panel(540, 725, 900, 700, "WHO SAID NO → WHY → WHAT NEXT", 0, a, C.ink); ctx.restore();
      LOSS.forEach(([who, why, next, col], i) => {
        const y = 500 + i * 122, k = pop(t, S.t0 + 0.12 + i * 0.1, 0.3), rk = pop(t, Q.reason8 - 0.3 + i * 0.1, 0.25), nk = pop(t, Q.retry8 - 0.1 + i * 0.14, 0.25), g = Math.min(i, 3), can = i !== 4;
        pcard(540, y, 850, 104, 0, "#FFFFFF", 12, k, 0.5); glyph(g, 178, y, 0.72, t + i, k); txt(who, 245, y + 13, F.title(36), C.ink, "left", k);
        if (rk > 0) chip(why, 560, y, rk, "#FFF7D6", C.ink, (i % 2 ? 1 : -1) * 0.015, 32);
        if (nk > 0) { const hot = t > Q.change8 && can && i !== 1; ctx.save(); ctx.translate(835, y); const s = 1 + (hot ? 0.05 * Math.sin(t * 9 + i) : 0); ctx.scale(s, s); strip(next, 0, 0, 40, "#FFFFFF", col, 0, nk, F.title(40)); ctx.restore(); }
      });
      if (t < Q.reason8 - 0.3) lens(560 + 40 * Math.sin(t * 3), 740 + 200 * Math.sin((t - S.t0) * 1.7 - 1), 74, 0.7, a);
    },
    // 9: fix two — same ID on the resend: the provider charges once; a backup takes new deposits
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), r = seg(t, Q.resend9 - 0.1, Q.spots9 - 0.1), ik = pop(t, Q.id9 - 0.2, 0.3), sk = pop(t, Q.spots9 - 0.15, 0.3), ok = pop(t, Q.once9 - 0.2, 0.35), down = t > Q.down9, bk = pop(t, Q.new9 - 0.2, 0.3);
      svc(225, 500, 290, 190, "YOUR PLATFORM", "", "on", t, a, 101); svc(855, 500, 290, 190, "PROVIDER", down ? "down" : "", down ? "hot" : "on", t, a, 102);
      if (down) cross(965, 560, 38, seg(t, Q.down9, Q.down9 + 0.25));
      // first try: dies halfway; second try, same ID: arrives
      arrow(385, 455, 695, 455, t, a, C.ink3, false); txt("1st try", 540, 395, F.ui(700, 28), C.ink2, "center", a);
      const p1 = ((t - S.t0) * 0.7) % 1; if (t < Q.resend9 - 0.1) slipCard(lerp(400, 560, p1), 455, 0.6, p1 > 0.75 ? "bad" : "", t, -0.03, a * clamp(Math.sin(p1 * Math.PI) * 4), "#A17"); else cross(620, 455, 24, 1);
      if (t > Q.time9 - 0.1 && t < Q.resend9) stamp("TIMEOUT", 540, 545, C.red, seg(t, Q.time9 - 0.1, Q.time9 + 0.15), -0.05, 48);
      if (r > 0) { arrow(385, 560, 695, 560, t, 1, C.green, r >= 1 && !down, 1.5); txt("resend", 540, 612, F.ui(700, 28), C.green, "center", 1); if (r < 1) slipCard(lerp(400, 690, inOut(r)), 556, 0.66, "", t, -0.03, 1, "#A17"); }
      if (bk > 0) {
        ctx.save(); ctx.translate(...boil(t, 104, 1.4)); svc(780, 900, 420, 190, "BACKUP PROVIDER", "ready", "on", t, bk, 103); ctx.restore();
        arrow(255, 610, 555, 850, t, bk, C.green, true, 1.6); for (let i = 0; i < 2; i++) { const p = (t * 0.7 + i * 0.5) % 1; slipCard(lerp(260, 560, p), lerp(630, 860, p), 0.6, "", t, 0.2, bk * clamp(Math.sin(p * Math.PI) * 4), "#B0" + (i + 1)); }
        strip("NEW DEPOSITS ONLY", 540, 1060, 52, "#FFFFFF", C.green, -0.012, pop(t, Q.back9 - 0.15, 0.3), F.title(52));
        exampleTag(200, 930, bk); return;
      }
      ctx.save(); ctx.translate(...boil(t, 105, 1.2)); panel(540, 860, 880, 360, "PROVIDER'S RECORD", 0, a, C.ink); ctx.restore();
      const rows = [["#A17   €50", "1st try", 1], ["#A17   €50", "repeat, skipped", sk]]; rows.forEach(([s, u, k], i) => { const y = 800 + i * 110; pcard(395, y, 540, 88, 0, i ? C.card2 : "#FFFFFF", 12, a * k, 0.5); if (k > 0) { txt(s, 150, y + 14, F.title(40), i ? C.ink3 : C.ink, "left", a * k); txt(u, 645, y + 12, F.ui(700, 28), i ? C.red : C.ink2, "right", a * k); } });
      if (ik > 0 && sk <= 0) { ctx.save(); ctx.translate(395, 910); ctx.rotate(-0.02); strip("SAME ID", 0, 0, 58, "#FFFFFF", C.red, 0, ik, F.title(58)); ctx.restore(); }
      if (ok > 0) seal(815, 870, 128, "1×", "CHARGED ONCE", t, ok, 104); else { ctx.save(); ctx.globalAlpha = clamp(a); loopArrow(815, 860, 62, t, r > 0 ? C.green : C.ink3, 1, 3); ctx.restore(); }
      exampleTag(925, 1052, a);
    },
    // 10: fix three — the bank asks for proof: show the check, don't show an error
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), xk = seg(t, Q.err10 - 0.1, Q.err10 + 0.2), ck = pop(t, Q.check10 - 0.35, 0.3), fk = seg(t, Q.finger10 + 0.3, Q.finger10 + 0.5), pk = pop(t, Q.pay10 - 0.25, 0.3), moved = ck > 0;
      ctx.save(); ctx.translate(...boil(t, 111, 1.4)); panel(280, 510, 400, 290, "THE BANK", -0.012, a, C.ink); glyph(3, 190, 535, 1.35, t, a); txt("Prove", 345, 520, F.title(46), C.ink, "center", a); txt("it's you", 345, 575, F.title(46), C.red, "center", a); ctx.restore();
      arrow(490, 520, 610, 520, t, a, C.ink2, true, 1.6);
      ctx.save(); ctx.translate(...boil(t, 112, 1.4)); pcard(280, 850, 400, 260, 0.012, "#FBE0D8", 18, a); txt("ERROR", 280, 855, F.title(92), C.red, "center", a); txt("payment failed", 280, 915, F.ui(700, 32), C.ink2, "center", a); cross(280, 850, 100, xk); ctx.restore();
      strip(moved ? "SHOW THIS INSTEAD →" : "DON'T SHOW THIS", 280, 1030, 38, "#FFFFFF", moved ? C.green : C.red, -0.015, moved ? 1 : xk, F.title(38));
      phone(790, 715, 380, 700, 0.015, a, (w, h) => {
        if (!moved) { txt("CASHIER", 0, -h / 2 + 100, F.title(44), C.ink, "center"); loopArrow(0, -30, 60, t, C.ink3, 1, 4); txt("one moment...", 0, 90, F.ui(700, 32), C.ink2, "center"); return; }
        rr(-w / 2, -h / 2, w, 130, 0); pfill(C.lilac, 0, 0.06); txt("YOUR BANK", 0, -h / 2 + 102, F.title(44), C.ink, "center");
        txt("Confirm €50", 0, -h / 2 + 195, F.ui(700, 38), C.ink, "center"); finger(0, 5, 1.35, t, fk, ck);
        if (pk > 0) { rr(-w / 2 + 20, h / 2 - 190, w - 40, 130, 18); pfill(C.green, 0.6); title("PAID ✓", 0, h / 2 - 100, 68, "#FFFFFF", "center", pk); } else txt(fk > 0.5 ? "it's a match" : "touch to confirm", 0, h / 2 - 130, F.ui(700, 32), fk > 0.5 ? C.green : C.ink2, "center");
      });
      exampleTag(790, 1086, a);
    },
    // 11: the fraud rules stay on; one rule blocks too many good players, tune only that one
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), gk = Q.good11, tk = seg(t, Q.tune11 - 0.1, Q.tune11 + 0.6), N = [1, 2, 9, 1], hi = t > Q.block11;
      ctx.save(); ctx.translate(...boil(t, 121, 1.1)); panel(540, 725, 900, 700, "FRAUD RULES · ALL ON", 0, a, C.green); ctx.restore();
      txt("good players blocked", 765, 470, F.ui(700, 28), C.ink2, "center", pop(t, gk - 0.2, 0.3));
      ["NEW DEVICE", "MANY CARDS", "BIG DEPOSIT", "ODD LOCATION"].forEach((s, i) => {
        const y = 550 + i * 142, on = 1, focus = i === 2 && hi, n = i === 2 ? Math.round(lerp(9, 2, inOut(tk))) : N[i];
        pcard(540, y, 850, 118, 0, focus ? "#FFF7D6" : "#FFFFFF", 12, a, focus ? 1.2 : 0.5); if (focus) { ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = C.red; rr(115, y - 59, 850, 118, 12); ctx.stroke(); ctx.restore(); }
        toggle(205, y, "", on, a, 130); txt(s, 295, y + 14, F.title(38), C.ink, "left", a);
        for (let j = 0; j < n; j++) { const k = pop(t, gk - 0.1 + j * 0.05, 0.2); if (k > 0) { ctx.save(); ctx.globalAlpha = clamp(k); rr(588 + j * 40, y - 24, 32, 48, 7); pfill(i === 2 ? C.red : C.ink3, 0.3); ctx.restore(); } }
      });
      if (tk > 0) { ctx.save(); ctx.translate(815, 834); ctx.rotate(0.03); strip(tk >= 1 ? "TUNED ✓" : "TUNING...", 0, 0, 42, "#FFFFFF", C.green, 0, clamp(tk * 3), F.title(42)); ctx.restore(); }
      lock(905, 398, 0.8, C.yellow, a); exampleTag(180, 1066, a);
    },
    // 12: verdict — the four stops again with a lens going from no to why
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.35), p = seg(t, S.t0 + 0.6, S.t1 - 0.3), wk = pop(t, Q.why12 - 0.2, 0.3), A = ["TYPO", "TOO RISKY", "NO ANSWER", "NOT NOW / NEVER"];
      const lx = lerp(300, 780, 0.5 - 0.5 * Math.cos(p * Math.PI * 2)), ly = p < 0.5 ? 535 : 800; const LX = lerp(300, 780, inOut(clamp(p < 0.5 ? p * 2 : 2 - p * 2)));
      STG.forEach(([h], i) => { const x = 300 + (i % 2) * 480, y = 500 + Math.floor(i / 2) * 285, k = pop(t, S.t0 + 0.05 + i * 0.07, 0.3); ctx.save(); ctx.translate(...boil(t, 131 + i, 1.4)); pcard(x, y, 440, 255, (i % 2 ? 1 : -1) * 0.01, C.card, 18, k); glyph(i, x, y - 58, 1.3, t, k); txt(h, x, y + 48, F.title(42), C.ink, "center", k); ctx.restore();
        const ak = pop(t, Q.find12 - 0.1 + i * 0.16, 0.25); if (ak > 0) strip(A[i], x, y + 95, 36, "#FFFFFF", C.red, 0, ak, F.title(36)); stepBadge(i + 1, x - 200, y - 105, true, k); });
      lens(LX + 145, lerp(470, 755, inOut(seg(t, Q.find12, Q.why12))), 88, 0.7, a);
      if (wk > 0) strip("WHO SAID NO, AND WHY?", 540, 1050, 66, C.ink, C.yellow, -0.015, wk, F.title(66)); else { lock(395, 1042, 0.9, C.green, a); txt("checks stay on", 445, 1058, F.ui(700, 38), C.ink, "left", a); }
    },
    // 13: CTA — decline review checklist + save chip + comment chip
    (t, S) => {
      const a = pop(t, S.t0 + 0.05, 0.4);
      panel(540, 640, 860, 520, "YOUR NEXT DECLINE REVIEW", -0.015, a, C.ink);
      ["Is every failure given a reason?", "Card typos caught in the form?", "Same ID when you resend?", "Stolen cards never retried?", "Each fraud rule's misses counted?"].forEach((s, i) => {
        const y = 484 + i * 90; stepBadge(i + 1, 180, y - 10, true, a); txt(s, 230, y, F.ui(700, 34), C.ink, "left", a); check(900, y - 10, 0.42, C.green, seg(t, S.t0 + 0.5 + i * 0.3, S.t0 + 0.8 + i * 0.3));
      });
      const sk = pop(t, Q.save - 0.2, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(sk); ctx.translate(290, 962); ctx.rotate(-0.03); rr(-170, -48, 340, 96, 48); pfill(C.yellow, 1); bookmark(-110, 0, 1.2); txt("SAVE THIS", 25, 13, F.ui(700, 36), C.ink, "center"); ctx.restore();
      const wk = pop(t, Q.where - 0.2, 0.4), s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7);
      ctx.save(); ctx.globalAlpha = clamp(wk); ctx.translate(560, 1078); ctx.rotate(0.012); ctx.scale(s, s); rr(-340, -44, 680, 88, 44); pfill(C.card, 1); txt("💬 WHERE DO YOURS DIE?", 0, 13, F.ui(700, 38), C.red, "center"); ctx.restore();
      txt("18+ · educational, not gambling advice", 725, 975, F.ui(600, 24), C.ink2, "center", a);
    },
    // 14: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.4), e = seg(t, Q.no14 - 0.2, Q.no14 + 0.1);
      [0, 1, 2, 3].forEach((i) => { const x = 225 + i * 210, k = pop(t, S.t0 + 0.05 + i * 0.07, 0.3); pcard(x, 450 + 7 * Math.sin(t * 4 + i), 165, 150, (i - 1.5) * 0.04, C.card, 16, k); glyph(i, x, 450 + 7 * Math.sin(t * 4 + i), 1.05, t, k); });
      lens(225 + 210 * (1.5 + 1.5 * Math.sin((t - S.t0) * 1.8 - 1.2)), 450, 78, 0.7, p);
      seal(540, 775, 205, "WHO SAID", t > Q.no14 - 0.2 ? "NO?" : "...", t, p, 84);
      spark(230, 720, 40, t, C.yellow, p); spark(850, 870, 32, t, C.yellow, p);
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
