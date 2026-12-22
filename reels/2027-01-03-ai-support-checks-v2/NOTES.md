# NOTES: 2027-01-03-ai-support-checks-v2

**What this is:** the 2027-01-03 AI support agents reel, rendered again with the **paper-cut v2 look** the creator asked for on 22 Dec 2026 ("improve the characters, animation and style; make the character look a little 3D"). Same script, voice, facts and post copy as v1 (`reels/2027-01-03-ai-support-checks/`, already published on 22 Dec). This version is a preview of the new look, so it is **not marked READY-TO-PUBLISH**: posting it would publish the same reel twice.

**Market: n/a (tech explainer)**. Facts: `projects/2027-01-03-ai-support-checks-v2/FACTS.md` (same as v1).

## What changed from v1
**Host (a little 3D), `film/host3d.js`:** it moves, lights and shades the creator's own Lottie layers and never redraws him.
- Per-part depth on head turns: the nose and glasses shift more than the face and hair, so the head reads as round.
- Head roll and nod around the neck, body breathing, eye glances toward each new scene, and blinks (the Eyes layer squashes).
- A brow raise on surprises and questions, a lean-in on the turn and a nod on the verdict.
- A viseme mouth while talking: closed, open with teeth, wide with tongue.
- Lighting: a key light from the top-left with sphere shading on the head, a chin shadow, a warm rim light, glints on the glasses and hair, and a wide depth shadow plus a contact shadow.
- `film/lottie-mini.js` gained a `pre` hook (a per-part transform) to make this possible.

**Motion:**
- A slow 4% camera push-in through every scene.
- A camera-pan slide between scenes on the same paper colour, and a stamp-in from 118% on colour changes.
- Word-by-word headlines.
- Props grow in from 60% and squash as they land (`arrive()`).
- 23 faint "waiting" placeholders were removed, so scenes open with their hero element and later elements appear on their word.

**Paper:** fibres, tape on notes and panels, a warm soft-light grade and a soft vignette.

**Cover:** the same lit host, with a slight head turn toward the hook.

**Music:** tempo 96 → 90 BPM (CLAUDE.md 9b: 80–95), same A-minor pad + mallet + pulse, bed ≈ −30 dBFS.

## Review
- **Stills, two passes.** Pass 1 found two problems with the rim light: it read as a grey outline, and the body was too dark. It also found that the fibres looked like stray hairs and that frame 0's agents were faint. The fixes: a thinner, warmer, 45% rim light; lighter body shading; shorter, fainter fibres; inactive boxes at 72% instead of 50%; and the GOOD AGENT is lit from frame 0. In pass 2, the slide transition, the word-by-word headline, the teeth in the mouth and the lit face all checked out.
- **Render (`build.sh`):** finished cleanly. Duration **95.8 s**; loudness **−15.2 LUFS**; **no black frames**; music bed −30.1 dBFS; Whisper recovers **229 words** on the final mix vs 232 on the voice alone (1.3%, within the 3% bar). Rendering is slower with the lighting: about 1.15 s per frame, so a full render took about 47 min (v1: about 0.7 s per frame).
- **Contact sheet and cover:** reviewed. The lit host reads clearly at tile size; the cover hook is inside the 3:4 crop.
