// lottie-mini: a tiny Canvas 2D renderer for simple Lottie files (our own code, no third-party player).
// Supports: shape layers (ty 4) with groups (gr), paths (sh), rectangles (rc), ellipses (el), fills (fl), strokes (st),
// group transforms (tr); layer transforms (anchor, position incl. split, scale, rotation, opacity) with parenting;
// keyframes with cubic-bezier easing (numbers, arrays and path morphs); text layers (ty 5) drawn as plain text.
// Usage: const L = LottieMini(json); L.draw(ctx, frame, { hide: ["Background"], font: "700 36px Fredoka", pre: (ctx, branchName, layer) => {} });
(function () {
  function bez(x1, y1, x2, y2) {
    // returns f(x) -> y for a CSS-style cubic bezier
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = (t) => ((ax * t + bx) * t + cx) * t, sy = (t) => ((ay * t + by) * t + cy) * t, dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
    return (x) => {
      let t = x;
      for (let i = 0; i < 8; i++) { const e = sx(t) - x, d = dx(t); if (Math.abs(e) < 1e-5 || Math.abs(d) < 1e-6) break; t -= e / d; }
      t = Math.max(0, Math.min(1, t));
      return sy(t);
    };
  }
  const first = (v) => (Array.isArray(v) ? v[0] : v);
  function lerpVal(a, b, k) {
    if (typeof a === "number") return a + (b - a) * k;
    if (Array.isArray(a)) return a.map((x, i) => lerpVal(x, b[i], k));
    if (a && a.v) return { c: a.c, v: lerpVal(a.v, b.v, k), i: lerpVal(a.i, b.i, k), o: lerpVal(a.o, b.o, k) };   // path
    return a;
  }
  function value(prop, f) {
    if (!prop) return undefined;
    if (!prop.a) return prop.k;
    const K = prop.k;
    if (f <= K[0].t) return K[0].s;
    for (let n = 0; n < K.length - 1; n++) {
      const A = K[n], B = K[n + 1];
      if (f < B.t) {
        const s = A.s, e = A.e !== undefined ? A.e : B.s;
        if (A.h) return s;
        let k = (f - A.t) / (B.t - A.t);
        if (A.o && A.i) k = bez(first(A.o.x), first(A.o.y), first(A.i.x), first(A.i.y))(k);
        return lerpVal(s, e, k);
      }
    }
    const L = K[K.length - 1];
    return L.s !== undefined ? L.s : K[K.length - 2].e;
  }
  const num = (v) => (Array.isArray(v) ? v[0] : v);
  function applyTransform(ctx, ks, f) {
    if (!ks) return 1;
    let p;
    if (ks.p && ks.p.s) p = [value(ks.p.x, f), value(ks.p.y, f)];
    else p = value(ks.p, f) || [0, 0];
    const a = value(ks.a, f) || [0, 0], s = value(ks.s, f) || [100, 100];
    const r = num(value(ks.r, f) || 0), o = num(value(ks.o, f));
    ctx.translate(p[0], p[1]);
    if (r) ctx.rotate((r * Math.PI) / 180);
    ctx.scale(s[0] / 100, s[1] / 100);
    ctx.translate(-a[0], -a[1]);
    return o === undefined ? 1 : o / 100;
  }
  function pathFrom(ctx, sh) {
    const v = sh.v, I = sh.i, O = sh.o;
    if (!v || !v.length) return;
    ctx.moveTo(v[0][0], v[0][1]);
    for (let n = 1; n < v.length; n++) ctx.bezierCurveTo(v[n - 1][0] + O[n - 1][0], v[n - 1][1] + O[n - 1][1], v[n][0] + I[n][0], v[n][1] + I[n][1], v[n][0], v[n][1]);
    if (sh.c) { const m = v.length - 1; ctx.bezierCurveTo(v[m][0] + O[m][0], v[m][1] + O[m][1], v[0][0] + I[0][0], v[0][1] + I[0][1], v[0][0], v[0][1]); ctx.closePath(); }
  }
  function addShape(ctx, it, f) {
    if (it.ty === "sh") pathFrom(ctx, value(it.ks, f));
    else if (it.ty === "rc") {
      const p = value(it.p, f), s = value(it.s, f), r = num(value(it.r, f) || 0);
      ctx.roundRect(p[0] - s[0] / 2, p[1] - s[1] / 2, s[0], s[1], Math.min(r, s[0] / 2, s[1] / 2));
    } else if (it.ty === "el") {
      const p = value(it.p, f), s = value(it.s, f);
      ctx.ellipse(p[0], p[1], s[0] / 2, s[1] / 2, 0, 0, Math.PI * 2);
    }
  }
  const rgba = (c, o = 1) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${(c[3] === undefined ? 1 : c[3]) * o})`;
  function drawItems(ctx, items, f) {
    const tr = items.find((x) => x.ty === "tr");
    ctx.save();
    const op = tr ? applyTransform(ctx, tr, f) : 1;
    ctx.globalAlpha *= op;
    // first item in the list is on top, so draw from the end
    for (let n = items.length - 1; n >= 0; n--) {
      const it = items[n];
      if (it.hd) continue;
      if (it.ty === "gr") drawItems(ctx, it.it, f);
      else if (it.ty === "fl" || it.ty === "st") {
        ctx.beginPath();
        for (let m = 0; m < n; m++) if (["sh", "rc", "el"].includes(items[m].ty) && !items[m].hd) addShape(ctx, items[m], f);
        const o = num(value(it.o, f)) / 100;
        if (it.ty === "fl") { ctx.fillStyle = rgba(value(it.c, f), o); ctx.fill(it.r === 2 ? "evenodd" : "nonzero"); }
        else { ctx.strokeStyle = rgba(value(it.c, f), o); ctx.lineWidth = num(value(it.w, f)); ctx.lineCap = ["butt", "butt", "round", "square"][it.lc || 2]; ctx.lineJoin = ["miter", "miter", "round", "bevel"][it.lj || 2]; ctx.stroke(); }
      }
    }
    ctx.restore();
  }
  window.LottieMini = function (json) {
    const byInd = {};
    json.layers.forEach((l) => (byInd[l.ind] = l));
    // the layer's branch: the ancestor just below the top-most one (e.g. "face", "Hair", "body"), for per-part transforms
    function branch(l) {
      let c = l, p = byInd[l.parent];
      if (!p) return l.nm;
      while (p && p.parent && byInd[p.parent]) { c = p; p = byInd[p.parent]; }
      return c.nm;
    }
    function chain(ctx, l, f) {
      if (l.parent && byInd[l.parent]) chain(ctx, byInd[l.parent], f);
      applyTransform(ctx, l.ks, f);   // parent opacity does not inherit in Lottie
    }
    return {
      w: json.w, h: json.h, fr: json.fr, ip: json.ip, op: json.op,
      draw(ctx, f, opts = {}) {
        const hide = opts.hide || [];
        for (let n = json.layers.length - 1; n >= 0; n--) {
          const l = json.layers[n];
          if (l.hd || hide.includes(l.nm) || f < l.ip || f >= l.op) continue;
          if (l.ty !== 4 && l.ty !== 5) continue;
          ctx.save();
          if (opts.pre) opts.pre(ctx, branch(l), l);   // extra per-part transform in comp space (host3d: head turn, blink)
          if (l.parent && byInd[l.parent]) chain(ctx, byInd[l.parent], f);
          const o = applyTransform(ctx, l.ks, f);
          ctx.globalAlpha *= o;
          if (l.ty === 4) drawItems(ctx, l.shapes, f);
          else {
            const d = l.t.d.k[0].s;
            ctx.fillStyle = rgba(d.fc || [0, 0, 0]);
            ctx.font = opts.font || `700 ${d.s}px sans-serif`;
            ctx.textAlign = ["left", "right", "center"][d.j || 0];
            ctx.fillText(d.t, 0, 0);
          }
          ctx.restore();
        }
      }
    };
  };
})();
