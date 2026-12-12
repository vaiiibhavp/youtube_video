// Paper Cut explainer (vertical 1080x1920). Pure Canvas 2D. A cut-paper, stop-motion collage look with an original paper host.
// Contract: window.render(t), window.DUR, window.READY, window.EV (sound events for tools/mix.py), window.SCENES.
// Layout: paper badge + kicker strip (y 40-110) · two-line Anton headline (y 150-330; line 1 white, line 2 yellow, black outline)
// · stage (y 350-1070): paper cards, phones and notes with soft drop shadows and paper grain · paper-strip captions (y 1110-1250)
// · the host (the creator's Lottie character, bottom centre, from y ~1250 down). Backgrounds per scene: "cream" (torn side strips),
// "rose" (rose paper over a torn cream sheet), "terra" (terracotta glow, dark edges).
// This reel: "God Mode at the Border" (Eaton Zveare, Black Hat Europe, 10 Dec 2026): how four access-control flaws exposed six countries' immigration systems, and who appears in his redacted (unverified) images. Passports are drawn as generic paper cards, never the real images.
(function () {
  const W = 1080, H = 1920;
  const cv = document.getElementById("c");
  const ctx = cv.getContext("2d");
  // ---------- palette: paper ----------
  const C = {
    cream: "#E7E1D6", creamDk: "#CBC3B6", card: "#FAF6EE", card2: "#F1EBDF", ink: "#1E1A18", ink2: "#5B534C", ink3: "#958B80",
    rose: "#C98385", roseDk: "#B56E71", terra: "#C86A4C", terraDk: "#2A140F",
    red: "#D9472B", yellow: "#FFD21F", amber: "#F2A23A", green: "#3E9B6A", blue: "#6E8FE8", lilac: "#B9A3F0",
    // host
    skin: "#E8B48A", skinDk: "#D39A6F", hair: "#3A2620", hairDk: "#2A1B16", shirt: "#2E8B86", shirtDk: "#22706C", tee: "#F4F1EA",
    pants: "#3B3F4A", eye: "#FBF8F2", pupil: "#1A1717", mouth: "#5A1E1A", glasses: "#1E1B1A", cheek: "rgba(225,110,95,0.22)"
  };
  const F = {
    title: (px) => `400 ${px}px Anton, "Bebas Neue", Impact, sans-serif`,
    ui: (w, px) => `${w} ${px}px Fredoka, Inter, "Helvetica Neue", Arial, sans-serif`
  };
  // ---------- per-reel framing content (edit for each story) ----------
  const BRAND = "Inside iGaming Tech";
  const KICKER = "CYBERSECURITY · BORDERS";
  // one headline per scene (index = position in SCN)
  const HEAD = [
    ["ANY PASSWORD", "WORKED."], ["NIGERIA'S PASSPORT", "BACK OFFICE."], ["4 FLAWS.", "6 COUNTRIES."], ["STEP 0:", "A WEB SEARCH."],
    ["FLAW 1:", "THE BROWSER DECIDED."], ["FAIL → SUCCESS.", "EVERY PASSWORD PASSED."], ["FLAW 2:", "OPEN APIS."], ["ZAMBIA:", "SEARCH BY NAME."],
    ["FLAW 3:", "LEAKY ANSWERS."], ["FLAW 4:", "ONE REQUEST, SUPER ADMIN."], ["APPROVE. DENY.", "CHANGE THE FEE."], ["2.47 MILLION", "PASSPORT APPLICATIONS."],
    ["THEN HE", "PUBLISHED PROOF."], ["IMAGES APPEAR", "TO SHOW…"], ["AND IN", "HIS POST, ALSO…"], ["IMAGES:", "NOT VERIFIED."],
    ["REPORTED. FIXED.", "NIGERIA CONFIRMS."], ["NOBODY CRACKED", "THE PASSPORTS."], ["CHECK ON THE SERVER.", "ALWAYS."], ["ONE LOGIN PAGE.", "ANY PASSWORD."]
  ];
  const BGS = ["cream", "cream", "cream", "cream", "cream", "cream", "cream", "cream", "cream", "cream", "cream", "cream", "rose", "cream", "cream", "cream", "cream", "rose", "cream", "terra"];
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
  const SCN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
  const sceneStart = (k) => (k === 0 ? 0 : lines[k].t0 - 0.3);
  const sceneEnd = (k) => { const n = SCN.indexOf(k); return n < SCN.length - 1 ? sceneStart(SCN[n + 1]) : DUR; };

  // ---------- cue times (shared by picture and sound) ----------
  const Q = {};
  Q.worked = wt(0, "worked", 0.9); Q.nigeria = wt(1, "Nigeria's", 0.6); Q.pass1 = wt(1, "passports", 0.9);
  Q.how = lines[2].t0; Q.six = wt(2, "six", 0.6); Q.sys = wt(2, "systems", 0.95);
  Q.searched = wt(3, "searched", 0.2); Q.admin = wt(3, "admin", 0.5); Q.found = wt(3, "found", 0.7); Q.office = wt(3, "office", 0.95);
  Q.f1 = lines[4].t0; Q.browser = wt(4, "browser", 0.25); Q.screen = wt(4, "screen", 0.95);
  Q.swapped = wt(5, "swapped", 0.2); Q.success = wt(5, "success", 0.6); Q.passed = wt(5, "passed", 0.95);
  Q.f2 = lines[6].t0; Q.apis = wt(6, "APIs", 0.2); Q.pipes = wt(6, "pipes", 0.5); Q.anyone = wt(6, "anyone", 0.85);
  Q.zambia = lines[7].t0; Q.byname = wt(7, "name", 0.5); Q.nologin = wt(7, "login", 0.85);
  Q.f3 = lines[8].t0; Q.leaky = wt(8, "Leaky", 0.2); Q.fiji = wt(8, "Fiji", 0.4); Q.codes = wt(8, "codes", 0.75);
  Q.f4 = lines[9].t0; Q.ghana = wt(9, "Ghana", 0.3); Q.request = wt(9, "request", 0.6); Q.superadmin = wt(9, "super", 0.85);
  Q.inside = lines[10].t0; Q.approve = wt(10, "approve", 0.4); Q.deny = wt(10, "deny", 0.55); Q.fees = wt(10, "fees", 0.95);
  Q.ng = lines[11].t0; Q.m247 = wt(11, "2.47", 0.3); Q.eth = wt(11, "Ethiopia", 0.6); Q.m13 = wt(11, "1.3", 0.75);
  Q.proof = wt(12, "proof", 0.2); Q.redacted = wt(12, "Redacted", 0.4);
  const NAMES_A = [["PRINCE HARRY", "Harry"], ["MEGHAN", "Meghan"], ["PRINCE EDWARD", "Edward"], ["BILL GATES", "Gates"], ["SAM ALTMAN", "Altman"]];
  const NAMES_B = [["EMMANUEL MACRON", "Macron"], ["NARENDRA MODI", "Modi"], ["TONY BLAIR", "Blair"], ["BORIS JOHNSON", "Johnson"], ["ANGELINA JOLIE", "Jolie"]];
  NAMES_A.forEach((n) => (n[2] = wt(13, n[1], 0.5))); NAMES_B.forEach((n) => (n[2] = wt(14, n[1], 0.5)));
  Q.verify = wt(15, "verify", 0.2); Q.openai = wt(15, "OpenAI", 0.5); Q.replaced = wt(15, "replaced", 0.95);
  Q.reported = wt(16, "reported", 0.15); Q.fixed = wt(16, "fixed", 0.5); Q.breach = wt(16, "breach", 0.75); Q.britain = wt(16, "Britain", 0.85);
  Q.so = lines[17].t0; Q.cracked = wt(17, "cracked", 0.3); Q.doors = wt(17, "doors", 0.6); Q.locked = wt(17, "locked", 0.95);
  Q.build = lines[18].t0; Q.server = wt(18, "server", 0.45); Q.send = wt(18, "send", 0.7);
  Q.last = lines[19].t0; Q.any = wt(19, "Any", 0.6);

  // ---------- sound events for the mix ----------
  const EV = [];
  const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
  SCN.forEach((k) => { if (k && k !== 12 && k !== 17 && k !== 18 && k !== 19) ev(sceneStart(k), "whoosh"); });
  ev(0.05, "grains", { dur: 0.6 }); ev(0.2, "tick"); ev(0.5, "tick"); ev(Q.worked, "lock"); ev(Q.pass1, "pop");
  ev(Q.six, "tick"); ev(Q.six + 0.3, "tick"); ev(Q.sys, "pop");
  ev(Q.searched, "tick"); ev(Q.admin, "tick"); ev(Q.found, "hit");
  ev(Q.browser, "alert"); ev(Q.screen, "pop");
  ev(Q.swapped, "snap"); ev(Q.passed, "lock");
  ev(Q.apis, "drawer"); ev(Q.anyone, "pop");
  ev(Q.byname, "tick"); ev(Q.nologin, "stamp");
  ev(Q.leaky, "drain"); ev(Q.codes, "alert");
  ev(Q.request, "snap"); ev(Q.superadmin, "stamp");
  ev(Q.approve, "stamp"); ev(Q.deny, "stamp"); ev(Q.fees, "pop");
  ev(Q.m247 - 0.4, "grains", { dur: 1.0 }); ev(Q.m247, "hit"); ev(Q.m13, "pop");
  ev(lines[12].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.proof, "hit"); ev(Q.redacted, "stamp");
  NAMES_A.concat(NAMES_B).forEach((n) => ev(n[2], "pop"));
  ev(Q.verify, "stamp"); ev(Q.replaced, "pop");
  ev(Q.reported, "tick"); ev(Q.fixed, "chime"); ev(Q.breach, "alert");
  ev(lines[17].t0 - 0.7, "freeze", { dur: 0.7 }); ev(Q.so, "hit"); ev(Q.doors, "drawer"); ev(Q.locked, "lock");
  ev(Q.build, "whoosh"); ev(Q.server, "snap"); ev(Q.send, "pop");
  ev(Q.last, "whoosh"); ev(Q.any, "chord");
  window.EV = EV.sort((a, b) => a.t - b.t);
  window.SCENES = SCN.map((k) => ({ k, t0: +sceneStart(k).toFixed(3), t1: +sceneEnd(k).toFixed(3) }));

  const SURPRISE = [0.15, Q.passed, Q.superadmin, Q.m247, NAMES_A[4][2], Q.breach];   // red "surprise" ticks around the host's head
  const QUESTION = [[lines[18].t0, lines[18].t0 + 1.4]];   // "Build login systems?"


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

  // ---------- extra props for this story ----------
  // a face-ID glyph (an icon, not a character): four corner brackets, two eye dots, a nose line, a smile arc; scan = 0..1 sweeps a line
  function faceIcon(cx, cy, s, color = C.ink, a = 1, scan = -1, lw = 9) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round";
    const r = s, c = s * 0.38;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([dx, dy]) => {
      ctx.beginPath(); ctx.moveTo(dx * r, dy * (r - c)); ctx.lineTo(dx * r, dy * r); ctx.lineTo(dx * (r - c), dy * r); ctx.stroke();
    });
    [-1, 1].forEach((dx) => { ctx.beginPath(); ctx.moveTo(dx * s * 0.32, -s * 0.3); ctx.lineTo(dx * s * 0.32, -s * 0.14); ctx.stroke(); });
    ctx.beginPath(); ctx.moveTo(0, -s * 0.22); ctx.lineTo(0, s * 0.08); ctx.lineTo(-s * 0.08, s * 0.08); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.36, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
    if (scan >= 0) {
      const y = lerp(-r * 0.9, r * 0.9, scan);
      ctx.strokeStyle = C.red; ctx.lineWidth = lw * 0.8; ctx.globalAlpha *= 0.9;
      ctx.beginPath(); ctx.moveTo(-r * 1.05, y); ctx.lineTo(r * 1.05, y); ctx.stroke();
    }
    ctx.restore();
  }
  // a padlock; open 0..1 (shackle lifts)
  function padlock(cx, cy, s, open, color = C.amber, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.save(); ctx.translate(open * 34, -open * 34); ctx.lineWidth = 22; ctx.strokeStyle = "#8A8F98"; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(0, -40, 52, Math.PI, 0); ctx.lineTo(52, open > 0.5 ? -40 : 0); ctx.moveTo(-52, -40); ctx.lineTo(-52, 0); ctx.stroke(); ctx.restore();
    rr(-80, -10, 160, 130, 18); pfill(color, 1);
    ctx.beginPath(); ctx.arc(0, 40, 16, 0, 7); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillRect(-6, 40, 12, 36);
    ctx.restore();
  }
  // a timer dial: mins shown as a red wedge out of full (minutes per turn)
  function dial(cx, cy, r, mins, full, a = 1, label = "") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); pfill(C.card, 1);
    const k = clamp(mins / full);
    if (k > 0) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.86, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.closePath(); pfill(C.red, 0, 0.08); }
    for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; ctx.save(); ctx.rotate(an); ctx.fillStyle = C.ink; ctx.fillRect(-3, -r * 0.97, 6, r * 0.12); ctx.restore(); }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.42, 0, 7); pfill(C.card, 0.4, 0.05);
    title(String(Math.round(mins)), 0, r * 0.1, r * 0.36, C.ink, "center", 1, r * 0.8);
    txt(label || "min", 0, r * 0.3, F.ui(700, Math.round(r * 0.11)), C.ink2, "center");
    ctx.restore();
  }
  // a bank card (generic, no brand)
  function bankCard(cx, cy, w, rot, label, color, a = 1) {
    if (a <= 0) return;
    const h = w * 0.63;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 22); pfill(color, 1);
    rr(-w / 2 + 30, -h / 2 + 60, w * 0.16, w * 0.12, 8); pfill(C.yellow, 0.3, 0.06);
    txt("•••• 0000", -w / 2 + 30, h * 0.12, F.ui(600, Math.round(w * 0.065)), "rgba(255,255,255,0.9)");
    txt(label, -w / 2 + 30, h / 2 - 30, F.ui(700, Math.round(w * 0.06)), "#FFFFFF");
    ctx.restore();
  }
  // a gift box with a ribbon and a tag
  function gift(cx, cy, s, t, a = 1, openK = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    rr(-150, -60, 300, 210, 12); pfill(C.blue, 1);
    ctx.save(); ctx.translate(0, -openK * 40); ctx.rotate(-openK * 0.2); rr(-170, -110, 340, 60, 10); pfill(C.lilac, 1); ctx.restore();
    ctx.fillStyle = C.yellow; ctx.fillRect(-20, -60, 40, 210);
    ctx.beginPath(); ctx.ellipse(-36, -126 - openK * 40, 36, 20, -0.4, 0, 7); pfill(C.yellow, 0.4);
    ctx.beginPath(); ctx.ellipse(36, -126 - openK * 40, 36, 20, 0.4, 0, 7); pfill(C.yellow, 0.4);
    ctx.restore();
  }
  // an on/off switch; on 0..1
  function toggle(cx, cy, w, on, a = 1, label = "") {
    if (a <= 0) return;
    const h = w * 0.48;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    rr(-w / 2, -h / 2, w, h, h / 2); pfill(on > 0.5 ? C.green : C.ink3, 1);
    const x = lerp(-w / 2 + h / 2, w / 2 - h / 2, on);
    ctx.beginPath(); ctx.arc(x, 0, h * 0.42, 0, 7); pfill(C.card, 0.7);
    if (label) txt(label, 0, h / 2 + 64, F.title(52), C.ink, "center");
    ctx.restore();
  }
  // a node in a flow (paper box with a label, optional face icon + check)
  function node(cx, cy, w, h, label, a, done, color = C.card) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    pcard(cx, cy, w, h, 0, color, 16, 1);
    faceIcon(cx, cy - h * 0.12, h * 0.22, done > 0 ? C.green : C.ink2, 1, -1, 7);
    txt(label, cx, cy + h * 0.38, F.ui(700, 28), C.ink, "center");
    ctx.restore();
    check(cx + w * 0.38, cy - h * 0.38, 0.6, C.green, done);
  }
  // arrow from x0 to x1 at y with a moving packet
  function arrow(x0, x1, y, t, a = 1, packet = true) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1 - 14, y); ctx.stroke();
    poly([[x1, y], [x1 - 22, y - 14], [x1 - 22, y + 14]]); ctx.fillStyle = C.ink; ctx.fill();
    if (packet) { const ph = (t * 1.2) % 1; ctx.beginPath(); ctx.arc(lerp(x0, x1 - 20, ph), y, 11, 0, 7); pfill(C.red, 0.3, 0.05); }
    ctx.restore();
  }

  // ---------- props for this story ----------
  // a login card; pw = dots shown; state 0 idle, 1 fail (red), 2 ok (green)
  function loginCard(cx, cy, w, rot, a = 1, opt = {}) {
    if (a <= 0) return;
    const h = w * 0.82;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 20); pfill(C.card, 1);
    txt(opt.title || "ADMIN LOGIN", 0, -h / 2 + 64, F.title(Math.round(w * 0.085)), C.ink, "center");
    const fx = -w / 2 + 36, fw = w - 72;
    rr(fx, -h / 2 + 100, fw, 70, 12); pfill("#FFFFFF", 0.3, 0.04);
    txt(opt.user || "admin", fx + 20, -h / 2 + 146, F.ui(600, Math.round(w * 0.05)), C.ink2);
    rr(fx, -h / 2 + 190, fw, 70, 12); pfill("#FFFFFF", 0.3, 0.04);
    txt(opt.pwText || "•".repeat(opt.pw == null ? 10 : opt.pw), fx + 20, -h / 2 + 240, F.ui(700, Math.round(w * 0.06)), C.ink);
    const bc = opt.state === 1 ? C.red : opt.state === 2 ? C.green : C.ink;
    rr(fx, h / 2 - 110, fw, 76, 38); pfill(bc, 0.6, 0.06);
    txt(opt.state === 1 ? "✗ WRONG PASSWORD" : opt.state === 2 ? "✓ LOGGED IN" : "LOG IN", 0, h / 2 - 60, F.ui(700, Math.round(w * 0.055)), "#FFFFFF", "center");
    ctx.restore();
  }
  // dark code card with monospaced lines; hl = index of highlighted line, strike = index struck through
  function codeCard(cx, cy, w, h, rows, a = 1, hl = -1, rot = 0, px = 30, strike = -1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 16); pfill("#2E3440", 1, 0.06);
    [C.red, C.amber, C.green].forEach((c, i) => { ctx.beginPath(); ctx.arc(-w / 2 + 28 + i * 26, -h / 2 + 26, 8, 0, 7); ctx.fillStyle = c; ctx.fill(); });
    rows.forEach((s, i) => {
      const y = -h / 2 + 80 + i * px * 1.45;
      if (i === hl) { rr(-w / 2 + 14, y - px * 0.95, w - 28, px * 1.3, 6); ctx.fillStyle = "rgba(217,71,43,0.35)"; ctx.fill(); }
      txt(s, -w / 2 + 30, y, `600 ${px}px "Courier New", ui-monospace, monospace`, i === hl ? "#FFD9CF" : "#D8E6D0", "left");
      if (i === strike) { ctx.fillStyle = C.red; ctx.fillRect(-w / 2 + 26, y - px * 0.35, measure(s, `600 ${px}px "Courier New", monospace`) + 10, 5); }
    });
    ctx.restore();
  }
  function server(cx, cy, w, h, label, t, a = 1, color = "#9AA6B2") {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy);
    rr(-w / 2, -h / 2, w, h, 14); pfill(color, 1);
    for (let i = 0; i < 3; i++) { rr(-w / 2 + 16, -h / 2 + 16 + i * (h - 70) / 3, w - 32, (h - 70) / 3 - 8, 6); pfill("#7D8894", 0, 0.05);
      ctx.beginPath(); ctx.arc(w / 2 - 34, -h / 2 + 16 + i * (h - 70) / 3 + ((h - 70) / 3 - 8) / 2, 6, 0, 7); ctx.fillStyle = (Math.floor(t * 6) + i) % 3 ? C.green : C.yellow; ctx.fill(); }
    txt(label, 0, h / 2 - 18, F.ui(700, 26), "#FFFFFF", "center");
    ctx.restore();
  }
  // a generic paper passport/document (no crest, no photo, no data): redaction bars + a name strip below
  function passDoc(cx, cy, w, rot, a = 1, name = "", kind = "PASSPORT", seed = 0) {
    if (a <= 0) return;
    const h = w * 1.36;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.rotate(rot);
    rr(-w / 2, -h / 2, w, h, 12); pfill(kind === "PASSPORT" ? "#4A2B3A" : "#2F4A6B", 1);
    rr(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 8); ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,210,31,0.6)"; ctx.stroke();
    txt(kind, 0, -h / 2 + w * 0.22, F.title(Math.round(w * 0.13)), "#E9D38A", "center");
    ctx.fillStyle = "#141010"; for (let i = 0; i < 4; i++) ctx.fillRect(-w / 2 + 22, -h / 2 + w * 0.38 + i * w * 0.17, (w - 44) * (0.55 + 0.45 * rnd(seed + i)), w * 0.09);
    txt("REDACTED", 0, h / 2 - w * 0.1, F.ui(700, Math.round(w * 0.08)), "#E9D38A", "center");
    ctx.restore();
    if (name) strip(name, cx, cy + h / 2 + 30, 28, C.ink, C.card, rot * 0.5, a, F.ui(700, 28));
  }
  function searchBar(cx, cy, w, s, a = 1, cursor = true, t = 0) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    rr(cx - w / 2, cy - 42, w, 84, 42); pfill("#FFFFFF", 1, 0.04);
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink2; ctx.beginPath(); ctx.arc(cx - w / 2 + 50, cy - 4, 16, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx - w / 2 + 62, cy + 8); ctx.lineTo(cx - w / 2 + 74, cy + 20); ctx.stroke();
    txt(s + (cursor && Math.floor(t * 3) % 2 ? "|" : ""), cx - w / 2 + 96, cy + 12, F.ui(600, 34), C.ink, "left");
    ctx.restore();
  }
  const SRC_ZV = "Eaton Zveare, Black Hat Europe (10 Dec 2026) · The Record · CNBC";
  const SRC_AP = "AP · Al Jazeera · Premium Times (11–12 Dec 2026)";
  const COUNTRIES = ["NIGERIA", "ETHIOPIA", "FIJI", "SRI LANKA", "ZAMBIA", "GHANA"];
  const FLAWS = ["BROWSER DECIDES", "OPEN APIS", "LEAKY ANSWERS", "1-REQUEST ADMIN"];
  function namesScene(list, lineIdx) {
    return (t, S) => {
      list.forEach(([nm, , at], i) => {
        const k = pop(t, at - 0.25, 0.35), x = 220 + (i % 3) * 320 + (i >= 3 ? 160 : 0), y = i < 3 ? 560 : 890;
        ctx.save(); ctx.translate(...boil(t, 140 + lineIdx * 10 + i, 2));
        passDoc(x, y - 60, 170, (rnd(i * 3 + lineIdx) - 0.5) * 0.12, k, nm, (lineIdx === 14 && i < 2) ? "VISA" : "PASSPORT", i * 7 + lineIdx);
        ctx.restore();
      });
      strip("redacted images in his post · not independently verified", 540, 1060, 22, C.ink2, C.card, -0.01, pop(t, S.t0, 0.4), F.ui(600, 22));
    };
  }

  // ---------- scenes (one per voice line) ----------
  const scenes = [
    // 0: hook — any password logs in
    (t, S) => {
      const n = Math.floor(t * 1.6), ph = (t * 1.6) % 1;
      const pws = ["••••", "••••••••••", "•", "•••••••", "•••••••••••••"];
      ctx.save(); ctx.translate(...boil(t, 1, 2));
      loginCard(420, 680, 520, -0.03, 1, { pw: null, pwText: pws[n % pws.length].slice(0, Math.ceil(pws[n % pws.length].length * clamp(ph * 2))), state: ph > 0.6 ? 2 : 0 });
      ctx.restore();
      seal(830, 500, 125, "ANY", "PASSWORD", t, 1, 80);
      strip("any password → ✓", 830, 700, 32, "#FFFFFF", C.green, 0.03, 1, F.ui(700, 32));
      SRC(SRC_ZV, 540, 1060);
    },
    // 1: Nigeria's passport back office
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      ctx.save(); ctx.translate(...boil(t, 11, 2));
      rr(150, 470, 780, 520, 18); ctx.globalAlpha = clamp(p); pfill("#D8A85B", 1);
      rr(150, 430, 300, 70, 14); pfill("#D8A85B", 0.5);
      txt("BACK OFFICE · PASSPORTS", 300, 478, F.ui(700, 26), C.ink, "center");
      ctx.globalAlpha = 1;
      for (let i = 0; i < 4; i++) passDoc(640 + i * 60, 720 - i * 8, 150, (i - 1.5) * 0.1, pop(t, S.t0 + 0.3 + i * 0.15, 0.3), "", "PASSPORT", i);
      loginCard(370, 740, 380, -0.05, pop(t, S.t0 + 0.15, 0.35), { state: 2, pw: 6 });
      ctx.restore();
      pin(370, 560);
      strip("example illustration", 820, 1010, 22, C.ink2, C.card, 0.02, p, F.ui(600, 22));
    },
    // 2: the promise — 4 flaws, 6 countries
    (t, S) => {
      FLAWS.forEach((s, i) => {
        const k = pop(t, S.t0 + 0.1 + i * 0.25, 0.3), x = 300 + (i % 2) * 480, y = 470 + Math.floor(i / 2) * 150;
        ctx.save(); ctx.translate(...boil(t, 21 + i, 2));
        pcard(x, y, 430, 120, (rnd(i * 5) - 0.5) * 0.05, C.card, 14, k); stepBadge(i + 1, x - 175, y, false, k);
        txt(s, x + 25, y + 12, F.ui(700, 32), C.ink3, "center", k);
        ctx.restore();
      });
      COUNTRIES.forEach((c, i) => strip(c, 200 + (i % 3) * 340, 830 + Math.floor(i / 3) * 80, 30, "#FFFFFF", C.red, (rnd(i * 9) - 0.5) * 0.1, pop(t, Q.six - 0.2 + i * 0.12, 0.3), F.ui(700, 30)));
    },
    // 3: step 0 — a web search
    (t, S) => {
      const q = "backoffice admin login", n = Math.floor(q.length * seg(t, Q.searched - 0.2, Q.admin + 0.5));
      searchBar(540, 470, 880, q.slice(0, n), pop(t, S.t0 + 0.05, 0.35), true, t);
      const r = pop(t, Q.found - 0.3, 0.35);
      ctx.save(); ctx.translate(...boil(t, 31, 2));
      pcard(540, 700, 880, 260, 0.01, C.card, 14, r);
      txt("Passport Back Office · Admin Login", 150, 650, F.ui(700, 34), C.blue, "left", r);
      txt("https://… (search result · example)", 150, 695, F.ui(500, 24), C.green, "left", r);
      ctx.fillStyle = C.creamDk; ctx.globalAlpha = clamp(r); for (let i = 0; i < 2; i++) ctx.fillRect(150, 730 + i * 30, 640 - i * 160, 12); ctx.globalAlpha = 1;
      ctx.restore();
      stamp("FOUND", 840, 830, C.red, seg(t, Q.office - 0.25, Q.office + 0.1), -0.08, 60);
      SRC("The Record · CNBC (11 Dec 2026)", 540, 1060, pop(t, S.t0, 0.4));
    },
    // 4: flaw 1 — the browser decided
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      stepBadge(1, 110, 420, true, p);
      phone(300, 680, 300, 520, -0.03, p, (w, h) => {
        txt("HIS SCREEN", 0, -h / 2 + 70, F.ui(700, 24), C.ink2, "center");
        rr(-w / 2 + 20, -h / 2 + 100, w - 40, 240, 14); pfill("#2E3440", 0, 0.05);
        ["if (ok)", "  success()", "else", "  fail()"].forEach((s, i) => txt(s, -w / 2 + 34, -h / 2 + 150 + i * 50, '600 26px "Courier New", monospace', i === 0 ? C.yellow : "#D8E6D0"));
        txt("the check lives here", 0, h / 2 - 60, F.ui(700, 22), C.red, "center");
      });
      server(800, 640, 260, 330, "THEIR SERVER", t, pop(t, S.t0 + 0.3, 0.35));
      arrow(470, 650, 640, t, p);
      strip("should decide here", 800, 860, 28, C.ink, C.note, 0.02, pop(t, Q.screen - 0.4, 0.35), F.ui(700, 28));
      cross(800, 640, 110, seg(t, Q.screen - 0.1, Q.screen + 0.3));
      SRC(SRC_ZV, 540, 1060, p);
    },
    // 5: swap fail for success — every password passed
    (t, S) => {
      const sw = seg(t, Q.swapped - 0.1, Q.success + 0.2);
      codeCard(540, 560, 760, 300, ["if (ok)  success()", sw > 0.5 ? "else     success()" : "else     fail()"], pop(t, S.t0 + 0.05, 0.35), sw > 0.5 ? 1 : -1, -0.01, 40);
      strip("his write-up: failure path → success path", 540, 760, 26, C.ink, C.note, 0.01, pop(t, Q.swapped, 0.35), F.ui(700, 26));
      const ph = (t * 1.8) % 1, tries = ["•••", "••••••", "•", "••••••••••"];
      ctx.save(); ctx.translate(...boil(t, 51, 2));
      loginCard(540, 930, 380, 0.03, pop(t, Q.success - 0.3, 0.35), { pwText: tries[Math.floor(t * 1.8) % 4], state: ph > 0.5 ? 2 : 0 });
      ctx.restore();
    },
    // 6: flaw 2 — open APIs
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      stepBadge(2, 110, 420, true, p);
      server(780, 650, 280, 360, "PASSPORT DATA", t, p);
      ctx.save(); ctx.translate(...boil(t, 61, 2)); pcard(260, 520, 300, 130, -0.04, C.card, 14, pop(t, Q.anyone - 0.6, 0.35));
      txt("ANYONE", 260, 520, F.title(48), C.ink, "center", pop(t, Q.anyone - 0.6, 0.35)); txt("no key, no login", 260, 560, F.ui(600, 22), C.ink2, "center", pop(t, Q.anyone - 0.6, 0.35)); ctx.restore();
      arrow(420, 620, 560, t, pop(t, Q.pipes - 0.2, 0.35));
      for (let i = 0; i < 3; i++) { const ph = (t * 0.7 + i / 3) % 1; strip('{ "passport": "████" }', lerp(620, 300, ph), 760 + i * 60, 22, "#D8E6D0", "#2E3440", 0, clamp(Math.sin(ph * Math.PI) * 1.5) * pop(t, Q.anyone - 0.3, 0.35), '600 22px "Courier New", monospace'); }
      strip("API = the data pipe behind a website", 540, 975, 28, C.ink, C.note, -0.01, pop(t, Q.pipes - 0.2, 0.35), F.ui(700, 28));
      SRC("Al Jazeera · The Record · AP", 540, 1060, p);
    },
    // 7: Zambia — search by name, no login
    (t, S) => {
      const q = "name: example", n = Math.floor(q.length * seg(t, S.t0 + 0.2, Q.byname + 0.2));
      searchBar(540, 450, 760, q.slice(0, n), pop(t, S.t0 + 0.05, 0.35), true, t);
      for (let i = 0; i < 4; i++) { const k = pop(t, Q.byname + 0.2 + i * 0.15, 0.3); ctx.save(); ctx.translate(...boil(t, 71 + i, 1.5)); pcard(540, 580 + i * 92, 760, 76, 0, C.card, 10, k);
        txt("passport no.", 200, 590 + i * 92, F.ui(600, 26), C.ink2, "left", k); ctx.globalAlpha = clamp(k); ctx.fillStyle = C.ink; ctx.fillRect(390, 568 + i * 92, 300, 30); ctx.restore(); }
      stamp("NO LOGIN", 820, 900, C.red, seg(t, Q.nologin - 0.25, Q.nologin + 0.1), -0.08, 64);
      SRC("The Record (11 Dec 2026) · Zveare write-up", 540, 1060, pop(t, S.t0, 0.4));
    },
    // 8: flaw 3 — leaky answers (Fiji)
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      stepBadge(3, 110, 420, true, p);
      phone(300, 680, 280, 480, -0.03, p, (w, h) => {
        txt("Enter the code", 0, -h / 2 + 100, F.ui(700, 26), C.ink, "center");
        txt("we sent you", 0, -h / 2 + 134, F.ui(600, 22), C.ink2, "center");
        for (let i = 0; i < 6; i++) { rr(-w / 2 + 24 + i * ((w - 48) / 6), -h / 2 + 170, (w - 48) / 6 - 8, 56, 8); pfill("#FFFFFF", 0.2, 0.03); }
      });
      const k = pop(t, Q.codes - 0.6, 0.35);
      codeCard(770, 640, 420, 300, ["HTTP 200", "{", '  "code": "481920"', "}"], k, seg(t, Q.codes - 0.2, Q.codes) > 0.5 ? 2 : -1, 0.03, 28);
      strip("server response · example values", 770, 830, 22, C.ink2, C.card, 0.02, k, F.ui(600, 22));
      strip("the answer was in the reply", 540, 960, 34, "#FFFFFF", C.red, -0.01, pop(t, Q.codes - 0.1, 0.35), F.ui(700, 34));
      SRC("Eaton Zveare write-up (Fiji ImmiHub) · IBTimes", 540, 1060, p);
    },
    // 9: flaw 4 — one request creates a super admin (Ghana)
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      stepBadge(4, 110, 420, true, p);
      codeCard(540, 540, 860, 230, ["POST /users", '{ "role": "SUPER_ADMIN" }'], pop(t, Q.request - 0.4, 0.35), -1, -0.01, 36);
      strip("one request · example", 830, 410, 22, C.ink2, C.note, 0.03, pop(t, Q.request - 0.4, 0.35), F.ui(600, 22));
      arrow(540, 540, 700, t, 0);
      const k = pop(t, Q.superadmin - 0.3, 0.35);
      ctx.save(); ctx.translate(...boil(t, 91, 2)); pcard(540, 820, 560, 170, 0.02, C.note, 16, k);
      title("SUPER ADMIN ✓", 540, 845, 70, C.red, "center", k); ctx.restore();
      SRC("Eaton Zveare write-up (Ghana eCIMS, since replaced) · Al Jazeera", 540, 1060, p);
    },
    // 10: inside — approve, deny, change the fee
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.35);
      ctx.save(); ctx.translate(...boil(t, 101, 2)); doc(400, 690, 440, 540, -0.03, "VISA APPLICATION", p); txt("example", 400, 900, F.ui(600, 24), C.ink3, "center", p); ctx.restore();
      const cyc = Math.floor((t - Q.approve) * 1.2);
      if (t > Q.approve - 0.2) stamp(cyc % 2 ? "DENIED" : "APPROVED", 400, 700, cyc % 2 ? C.red : C.green, seg(t, Q.approve - 0.2 + cyc / 1.2, Q.approve + cyc / 1.2), -0.12, 60);
      const f = pop(t, Q.fees - 0.4, 0.35);
      ctx.save(); ctx.translate(820, 560); ctx.rotate(0.12 + Math.sin(t * 2) * 0.04); rr(-120, -70, 240, 140, 14); ctx.globalAlpha = clamp(f); pfill(C.yellow, 1);
      txt("VISA FEE", 0, -14, F.ui(700, 28), C.ink, "center"); txt("$ ??? · example", 0, 34, F.ui(700, 26), C.red, "center"); ctx.restore();
      strip("he says he could", 820, 760, 28, C.ink, C.card, 0.02, p, F.ui(700, 28));
      SRC("CNBC · Al Jazeera · The Record", 540, 1060, p);
    },
    // 11: scale — 2.47M Nigeria, 1.3M Ethiopia
    (t, S) => {
      const g = expOut(seg(t, Q.ng, Q.m247 + 0.5));
      title((2.47 * g).toFixed(2) + "M", 380, 640, 150, C.yellow, "center", g > 0.02 ? 1 : 0);
      txt("Nigeria · domestic passport applications", 380, 710, F.ui(700, 28), C.ink, "center", pop(t, S.t0, 0.4));
      const k = pop(t, Q.eth - 0.2, 0.35), g2 = expOut(seg(t, Q.eth, Q.m13 + 0.5));
      ctx.save(); ctx.translate(...boil(t, 111, 2)); pcard(800, 860, 420, 220, 0.04, C.card, 16, k);
      title((1.3 * g2).toFixed(1) + "M", 800, 880, 100, C.red, "center", k); txt("Ethiopia · e-visa applications", 800, 935, F.ui(700, 24), C.ink2, "center", k); ctx.restore();
      SRC(SRC_ZV + " · Al Jazeera", 540, 1060, pop(t, S.t0, 0.4));
    },
    // 12: the turn — then he published proof
    (t, S) => {
      for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(...boil(t, 121 + i, 2)); passDoc(300 + i * 120, 680 - Math.abs(i - 2) * 20, 200, (i - 2) * 0.12, pop(t, S.t0 + 0.2 + i * 0.12, 0.3), "", i % 2 ? "VISA" : "PASSPORT", i); ctx.restore(); }
      stamp("REDACTED", 540, 700, C.red, seg(t, Q.redacted - 0.25, Q.redacted + 0.1), -0.1, 80);
      strip("generic illustration · not the real images", 540, 980, 24, C.ink2, C.card, 0, pop(t, S.t0 + 0.4, 0.35), F.ui(600, 24));
    },
    // 13: names, part 1
    namesScene(NAMES_A, 13),
    // 14: names, part 2
    namesScene(NAMES_B, 14),
    // 15: not verified; OpenAI says Altman's passport replaced
    (t, S) => {
      for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(...boil(t, 151 + i, 2)); passDoc(300 + i * 130, 620, 190, (i - 1) * 0.1, 1, "", "PASSPORT", i + 3); ctx.restore(); }
      stamp("NOT VERIFIED", 430, 640, C.red, seg(t, Q.verify - 0.25, Q.verify + 0.1), -0.1, 58);
      const k = pop(t, Q.openai - 0.3, 0.35);
      ctx.save(); ctx.translate(...boil(t, 155, 2)); pcard(800, 800, 440, 240, 0.03, C.note, 16, k);
      txt("OpenAI:", 800, 740, F.ui(700, 30), C.red, "center", k); txt("Altman's passport", 800, 790, F.ui(700, 32), C.ink, "center", k); txt("has since been replaced", 800, 835, F.ui(700, 32), C.ink, "center", k); ctx.restore();
      check(980, 690, 0.8, C.green, seg(t, Q.replaced - 0.1, Q.replaced + 0.3));
      SRC("AP · CNBC · Al Jazeera · Reuters via Fox News", 540, 1060, pop(t, S.t0, 0.4));
    },
    // 16: reported, fixed; Nigeria confirms, UK investigating
    (t, S) => {
      const steps = [["DEC 2025", "reported", Q.reported], ["2026", "fixed, he says", Q.fixed], ["10 DEC 2026", "Black Hat talk", Q.fixed + 0.5]];
      steps.forEach(([d, s, at], i) => { const k = pop(t, at - 0.2, 0.35), x = 220 + i * 320; ctx.save(); ctx.translate(...boil(t, 161 + i, 2)); pcard(x, 500, 270, 140, (i - 1) * 0.03, C.card, 14, k); txt(d, x, 505, F.title(42), C.ink, "center", k); txt(s, x, 545, F.ui(700, 24), C.ink2, "center", k); ctx.restore(); if (i < 2) arrow(x + 140, x + 180, 500, t, k, false); });
      check(540, 610, 0.8, C.green, seg(t, Q.fixed, Q.fixed + 0.3));
      const a = pop(t, Q.breach - 0.4, 0.35), b = pop(t, Q.britain - 0.3, 0.35);
      ctx.save(); ctx.translate(...boil(t, 165, 2));
      pcard(330, 820, 420, 170, -0.03, C.note, 14, a); txt("NIGERIA", 330, 800, F.title(44), C.ink, "center", a); txt("confirmed a breach", 330, 845, F.ui(700, 28), C.red, "center", a);
      pcard(770, 820, 420, 170, 0.03, C.card, 14, b); txt("UNITED KINGDOM", 770, 800, F.title(40), C.ink, "center", b); txt("urgently investigating", 770, 845, F.ui(700, 28), C.ink2, "center", b);
      ctx.restore();
      SRC(SRC_AP, 540, 1060, pop(t, S.t0, 0.4));
    },
    // 17: verdict — nobody cracked the passports; the doors were never locked (keeps moving)
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.4), sw = 0.35 + 0.25 * Math.sin(t * 2.2);
      ctx.save(); ctx.translate(...boil(t, 171, 2));
      rr(200, 420, 420, 560, 12); ctx.globalAlpha = clamp(p); pfill("#7A5A48", 1);
      passDoc(410, 700, 200, 0, 1, "", "PASSPORT", 9);
      ctx.save(); ctx.translate(215, 435); ctx.scale(1 - sw, 1); rr(0, 0, 390, 530, 8); pfill("#B98A6C", 0.8); ctx.restore();
      ctx.restore();
      padlock(830, 640, 1.2, 0.9 + 0.1 * Math.sin(t * 3), C.amber, p);
      txt("NEVER LOCKED", 830, 830, F.title(52), C.red, "center", pop(t, Q.locked - 0.3, 0.35));
      strip("the door: the login", 410, 1010, 28, C.ink, C.card, -0.02, pop(t, Q.doors - 0.2, 0.35), F.ui(700, 28));
    },
    // 18: CTA — check on the server; send to your developer
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.4);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(...boil(t, 181, 2));
      pcard(540, 590, 860, 360, -0.02, C.card);
      txt("FOR BUILDERS", 540, 460, F.ui(700, 30), C.red, "center");
      cross(210, 545, 30, 1); txt("browser decides who's in", 260, 560, F.ui(700, 38), C.ink3, "left");
      const k = seg(t, Q.server - 0.2, Q.server + 0.3);
      check(210, 650, 0.8, C.green, k); txt("server decides, every request", 260, 665, F.ui(700, 38), C.ink, "left", 0.4 + 0.6 * k);
      ctx.restore();
      const sk = pop(t, Q.send - 0.2, 0.45);
      ctx.save(); ctx.globalAlpha = clamp(sk); ctx.translate(520, 905); ctx.rotate(-0.02); const s = 1 + 0.03 * Math.sin(Math.floor(t * 12) * 0.7); ctx.scale(s, s);
      rr(-380, -60, 760, 120, 60); pfill(C.yellow, 1); txt("↗ SEND TO YOUR DEVELOPER", 0, 13, F.ui(700, 40), C.ink, "center"); ctx.restore();
    },
    // 19: end card
    (t, S) => {
      const p = pop(t, S.t0 + 0.05, 0.45);
      seal(540, 620, 200, "ANY", "PASSWORD", t, p, 130);
      spark(260, 470, 40, t, C.yellow, p); spark(820, 820, 30, t, C.yellow, p);
      strip("Follow for one of these every day", 540, 960, 40, C.ink, C.card, -0.015, seg(t, S.t0 + 0.4, S.t0 + 0.8), F.ui(700, 40));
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
