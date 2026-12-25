# NOTES: 2026-12-25-igaming-fraud-ep01

**What:** iGaming Fraud Files, episode 1: ten kinds of fraud, each with how it works and the clue that gives it away. YouTube long-form, 1920×1080, 30 fps. The later episodes each take one fraud (plan in `projects/2026-12-25-igaming-fraud-ep01/SCRIPT.md`).

**Published 25 Dec 2026** at the creator's request: YouTube https://www.youtube.com/watch?v=hWYM1fS9om8 and Instagram https://www.instagram.com/reel/DhXZaCIBUX3/. The opening case was re-checked the same day: still charged, no plea or verdict found.

**Files:** `2026-12-25-igaming-fraud-ep01.mp4`, `thumbnail.png`, `thumbnail-alt-3000-fake-players.png`, `contact-sheet.jpg`, `POSTS.md` (title options, description, chapters, sources). Code: `projects/2026-12-25-igaming-fraud-ep01/`.

## Voice
- **The creator's own cloned voice** (their request and their sample, 25 Dec 2026), made with Chatterbox running on the build machine. The sample and the line recordings are **not in this repo** (`voice/` is git-ignored).
- To rebuild: make one `line_XX.wav` per line, then run `tools/assemble_lines.py`, `mouth.py`, `asr.py`, `events.mjs` and `mix.py`. Every scene is timed from the spoken words.
- 31 lines were recorded in up to three takes and the clearest was kept. The whole read was slowed by 6% without changing the pitch. Gap between lines 0.4 s, and 1 s before each fraud.
- Whisper still hears "bots" as "boats" in a few places (accent); the captions show the word.
- The clone was made from a sample under 10 seconds long. A clean 30–60 s recording should sound more natural.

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
7:10 (430.1 s), 1920×1080, 30 fps, 90 MB. Loudness −15.4 LUFS, peak −0.7 dBFS. No black frames. Two stills passes on all 65 scenes (with the earlier voice timing), and the contact sheet of the final video was reviewed. Whisper hears 1160 words on the final mix (script: 1,161).
