// host3d: draws the creator's Lottie host (film/host.js) with a 2.5D look. Our own code; it never redraws the character,
// it only moves, lights and shades the creator's own layers.
//   - per-part depth: on a head turn, the nose and glasses shift more than the face and hair, so the head reads as round
//   - head roll / nod around the neck, body breathing, eye glances and blinks (the Eyes layer squashes), brow raise
//   - viseme mouth while talking (closed / open with teeth / wide with tongue) in place of the drawn mouth
//   - lighting: key light from the top-left (sphere shading on the head, a soft gradient on the body), chin shadow,
//     a warm rim light on the top-left edge, glints on the glasses and the hair, paper grain
// Usage: const H = Host3D(LottieMini(window.HOST_LOTTIE), 2.75, grainCanvas); const cv = H.draw(frame, state);
// state: { talk 0..1, phase, roll (rad), yaw (px), nod (px), eyeX, eyeY (px), blink 0..1, brow (px), breathe, showQ }
(function () {
  window.Host3D = function (L, S, grain) {
    const W = Math.ceil(L.w * S), H = Math.ceil(L.h * S);
    const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; };
    const C1 = mk(), x = C1.getContext("2d"), R = mk(), xr = R.getContext("2d");
    const GR = grain ? x.createPattern(grain, "repeat") : null;
    const PIV = [193, 172];                                   // neck pivot (comp px)
    const DEPTH = { face: 0.35, Hair: 0.5, nose: 1.3, Eyes: 0.95, glasses: 1.15, eyebrows: 0.9, mouth: 0.85 };
    const LENS = [[174.4, 117], [212, 117]], MOUTH = [193.4, 145.5];
    function headXf(c, st, depth) {
      c.translate(PIV[0], PIV[1]); c.rotate(st.roll || 0); c.translate(-PIV[0], -PIV[1]);
      c.translate((st.yaw || 0) * depth, (st.nod || 0) * (0.6 + 0.4 * depth));
    }
    function mouth(c, st) {
      const a = Math.min(1, st.talk), ph = st.phase || 0;
      const w = 12.5 - 3.5 * a + 1.6 * Math.sin(ph), h = 2 + 10 * a * (0.75 + 0.25 * Math.cos(ph * 1.3));
      const [mx, my] = MOUTH;
      c.save(); c.translate(mx, my);
      c.beginPath(); c.moveTo(-w, -h * 0.25); c.quadraticCurveTo(0, -h * 0.55, w, -h * 0.25); c.quadraticCurveTo(w * 0.9, h, 0, h); c.quadraticCurveTo(-w * 0.9, h, -w, -h * 0.25); c.closePath();
      c.fillStyle = "#4A1A17"; c.fill();
      c.save(); c.clip();
      if (a > 0.22) { c.fillStyle = "#F7F1E8"; c.fillRect(-w, -h * 0.6, 2 * w, Math.min(3.2, h * 0.38) + h * 0.1); }
      if (a > 0.45) { c.fillStyle = "#C9605F"; c.beginPath(); c.ellipse(0, h * 0.95, w * 0.62, h * 0.42, 0, 0, 7); c.fill(); }
      c.restore();
      c.lineWidth = 1.2; c.strokeStyle = "rgba(60,25,20,0.55)"; c.stroke();
      c.restore();
    }
    return {
      w: W, h: H,
      draw(f, st) {
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.clearRect(0, 0, W, H);
        x.save(); x.scale(S, S);
        const talking = st.talk > 0.12;
        const hide = st.showQ ? [] : ["?"]; if (talking) hide.push("mouth");
        L.draw(x, f, {
          hide, font: "700 40px Fredoka",
          pre: (c, top) => {
            if (top === "body") { c.translate(193, L.h); c.scale(1 + (st.breathe || 0) * 0.4, 1 + (st.breathe || 0)); c.translate(-193, -L.h); return; }
            if (DEPTH[top] === undefined) return;
            headXf(c, st, DEPTH[top]);
            if (top === "Eyes") { c.translate(st.eyeX || 0, st.eyeY || 0); c.translate(193, 117); c.scale(1, 1 - 0.92 * (st.blink || 0)); c.translate(-193, -117); }
            if (top === "eyebrows") c.translate(0, -(st.brow || 0));
          }
        });
        if (talking) { x.save(); headXf(x, st, DEPTH.mouth); mouth(x, st); x.restore(); }
        // ---- lighting (only on the character's own pixels) ----
        x.globalCompositeOperation = "source-atop";
        x.save(); headXf(x, st, 0.4);
        let g = x.createRadialGradient(176, 86, 6, 190, 104, 96);
        g.addColorStop(0, "rgba(255,238,214,0.30)"); g.addColorStop(0.45, "rgba(255,238,214,0.0)"); g.addColorStop(0.8, "rgba(70,30,40,0.10)"); g.addColorStop(1, "rgba(50,20,40,0.34)");
        x.fillStyle = g; x.fillRect(90, 20, 210, 160);
        // chin shadow on the neck
        x.save(); x.translate(194, 168); x.scale(1, 0.22); g = x.createRadialGradient(0, 0, 2, 0, 0, 34); g.addColorStop(0, "rgba(60,22,22,0.42)"); g.addColorStop(1, "rgba(60,22,22,0)"); x.fillStyle = g; x.fillRect(-40, -40, 80, 80); x.restore();
        x.restore();
        g = x.createLinearGradient(120, 165, 270, L.h);
        g.addColorStop(0, "rgba(255,240,222,0.20)"); g.addColorStop(0.5, "rgba(255,240,222,0)"); g.addColorStop(1, "rgba(30,14,40,0.24)");
        x.fillStyle = g; x.fillRect(0, 168, L.w, L.h - 168);
        // glints: glasses + hair
        x.save(); headXf(x, st, DEPTH.glasses);
        LENS.forEach(([lx, ly]) => { x.save(); x.translate(lx - 6.5, ly - 6); x.rotate(-0.6); x.fillStyle = "rgba(255,255,255,0.75)"; x.beginPath(); x.ellipse(0, 0, 4.2, 1.5, 0, 0, 7); x.fill(); x.fillStyle = "rgba(255,255,255,0.45)"; x.beginPath(); x.ellipse(6.5, 2.5, 1.4, 1.0, 0, 0, 7); x.fill(); x.restore(); });
        x.restore();
        x.save(); headXf(x, st, DEPTH.Hair); x.translate(176, 64); x.rotate(-0.35); g = x.createRadialGradient(0, 0, 1, 0, 0, 18); g.addColorStop(0, "rgba(255,255,255,0.22)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.scale(1, 0.35); x.fillRect(-20, -60, 40, 120); x.restore();
        if (GR) { x.globalAlpha = 0.12; x.fillStyle = GR; x.fillRect(0, 0, L.w, L.h); x.globalAlpha = 1; }
        x.restore();
        // ---- rim light: the top-left edge of the silhouette ----
        xr.setTransform(1, 0, 0, 1, 0, 0); xr.globalCompositeOperation = "source-over"; xr.clearRect(0, 0, W, H);
        xr.drawImage(C1, 0, 0); xr.globalCompositeOperation = "destination-out"; xr.drawImage(C1, 3, 3);
        xr.globalCompositeOperation = "source-in"; xr.fillStyle = "rgba(255,226,190,0.55)"; xr.fillRect(0, 0, W, H);
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.globalAlpha = 0.45; x.drawImage(R, 0, 0); x.globalAlpha = 1;
        return C1;
      }
    };
  };
})();
