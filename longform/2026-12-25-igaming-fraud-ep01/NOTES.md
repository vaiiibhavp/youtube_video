# NOTES: 2026-12-25-igaming-fraud-ep01

**What:** iGaming Fraud Files, episode 1: ten kinds of fraud, each with how it works and the clue that gives it away. YouTube long-form, 1920×1080, 30 fps. The later episodes each take one fraud (plan in `projects/2026-12-25-igaming-fraud-ep01/SCRIPT.md`).

**Not published.** There's no `READY-TO-PUBLISH`, and the daily workflow only looks in `reels/`.

**Files:** `2026-12-25-igaming-fraud-ep01.mp4`, `thumbnail.png`, `thumbnail-alt-3000-fake-players.png`, `contact-sheet.jpg`, `POSTS.md` (title options, description, chapters, sources). Code: `projects/2026-12-25-igaming-fraud-ep01/`.

## Voice
- **`am_michael` at 1.06×**, 0.45 s between lines, 1 s before each fraud. The creator asked for their own cloned voice; it wasn't in the repo or on the build machine, so this is the stock voice.
- **To swap the voice:** put the new line recordings in place of `voice/<voice>/line_XX.wav`, run `asr.py`, `mouth.py`, `events.mjs` and `mix.py`, then render. Every scene is timed from the spoken words.
- Whisper heard every line correctly after three fixes: "betting" has a phoneme override, "AI-made documents" became "documents made by AI", and "isn't proof" became "is not proof".

## Changes from the reviewed script
- The script was shortened slightly for voice; the order, cases and figures are unchanged.
- "Most of these don't happen alone" became "These frauds can work together" (no source for "most").
- "Rob" in the title became "get robbed", so it doesn't read like a how-to.
- On screen, the 300 alerts and the 54 corrupted matches are kept apart, because the 54 aren't necessarily part of the 300.

## Look
Paper-cut, landscape, with the v2 kit from the reels: lit host (`host3d.js`), slides, camera push-in, word-by-word headlines. Each fraud has a numbered case file and icon that return in the turn and the end card. The host is the only character.

## Music
Synthesised score, A minor, 84 BPM, bed −30.0 dBFS RMS after ducking.

## Render speed
`CPU_RASTER=1` (added to `tools/env.mjs`, off by default) turns off the software GPU. In a test, one frame took about 80 ms instead of about 550 ms. The daily reels could use it too.

## Check before publishing
- **Opening case:** charged, not convicted, when checked on 25 Dec 2026. Look for a plea or verdict on the day you publish.
- A few sources were seen in search results, not opened; they're marked in `FACTS.md`.

## Checks
CHECKS
