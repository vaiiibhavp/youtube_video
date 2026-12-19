# NOTES: 2026-12-19-sweeps-launch-checklist

**What:** a YouTube video (1920×1080, 30 fps), "The Complete Checklist for Launching a Sweepstakes Casino in the USA", built from the creator's script of 19 Dec 2026. It uses the same paper-cut look and Lottie host as the 12 Dec long-form video. The background is cream torn paper, with rose for the hard truths and terracotta for the end card. The host sits bottom right and the stage is on the left. The video has Anton titles, two-word paper-strip captions with one red keyword, red seals and step badges, and a 12 fps boil.

**Market:** United States (sweepstakes casinos). This is a B2B checklist for people launching a platform.

**Files:**
- `2026-12-19-sweeps-launch-checklist.mp4`
- `thumbnail.png` (1280×720), plus two alternatives
- `contact-sheet.jpg`
- `POSTS.md` (title options, description with chapters, sources, tags)
- Project code: `projects/2026-12-19-sweeps-launch-checklist/`. The scenes are in `film/film.js` and the voice lines in `film/script.js`. On-screen source text is in `film/facts.js`. The project also has `FACTS.md` and the thumbnail in `cover/thumb.html`.

**Not published.** This folder is outside `reels/` and has no `READY-TO-PUBLISH`, so the daily workflow won't touch it.

## Script changes (details in FACTS.md)
- **KodeDice appears 3 times** in the voice-over, as the brief asked, and on screen as text (no logo):
  - Step 1, option two: "KodeDice, for example, offers a sweepstakes platform with legal support as part of the package."
  - Step 3: "A white-label platform, like KodeDice, can get you live much faster."
  - The closing: "…whether you build in-house or launch with a partner like KodeDice."
- **Maincard is removed.** I couldn't verify the claim about its legal-opinion offering, and the brief asked for KodeDice to be the recurring name. It's easy to add back if you want it.
- **One sourced proof point is added** to step 7: "California's ban took effect in January 2026. Oklahoma's followed in November." It has two or more sources each, and a SOURCE strip on screen.
- **"This is a practical guide, not legal advice" is added** to the intro, with an on-screen disclaimer at the end.
- **Tightened for voice.** All ten steps are kept, plus the seven provider questions, the go-live sign-offs, the five pillars and the closing. "Building alone" became "Building on your own" because Whisper heard it as "Building a loan".
- **Length:** 11:35. Timings follow the voice, not the script's 0:00–10:15 marks.

## Voice
- am_michael at 1.12×, with a 0.45 s gap between lines and 1.2 s of silence before each step.
- SAY rules:
  - KodeDice → "Code Dice".
  - AMOE, KYC, ACH, AML, CRM, VPN and SEO are spelled as letters.
  - API uses a phoneme override.
  - 2026 → "twenty twenty-six".
- **Voice check (asr.py "heard"):** all 129 lines were heard as written. The low matches are formatting ("go live", "white label", "10 steps") or letter strings ("a MOE" for A-M-O-E, "a ML" for A-M-L). "KodeDice" is heard as "Code Dice" every time.

## Visuals
- **Opener and track:** each step opens with a 1–10 track (earlier steps ticked), a red "STEP n OF 10" seal and the step name.
- **Diagrams by step:**
  - The lottery elements (prize + chance + consideration, with consideration struck out by a free entry).
  - A 50-state tile map (an example operate/block map, then California and Oklahoma in red, with a source strip).
  - The seven-question card.
  - An entity org chart.
  - Build vs white-label, and a 13-module platform stack.
  - Moving your data from provider A to provider B.
  - GC and SC coins, and the coin journey with a ledger.
  - The AMOE "genuine" card.
  - A game scorecard.
  - The two payment journeys and the 7-step redemption pipeline.
  - KYC with linked accounts.
  - Geolocation, per-state toggles and an editable exclusion list.
  - The policy documents and support chat.
  - Channel policy checks and affiliate tracking.
  - The 18-item test plan, the go-live sign-off sheet and a LAUNCH button.
  - The five pillars and the "outsource the tech, not the responsibility" card.
  - A terracotta end card with the 10 ticked steps and FOLLOW.
- **House rules:**
  - The Lottie host is the only character.
  - No logos.
  - Illustrative values are labelled "example": the GC/SC balances, the operate/block map, State X, ledger numbers and the star rating.

## Review
- **Stills, one per scene (46), one fix pass:**
  - The step openers drew dark text with a black outline, which was unreadable; they're now white.
  - Crossed-out cards used an X over the text; they now use a red strike-through.
  - The "assume nothing" stamp sat on the questions card.
  - The "live faster" clock overlapped its label.
  - The policy documents' titles overflowed.
  - The moving data strips ran into "provider B".
- **Contact sheet:** the "No players, no business" scene showed an empty stage for about 4 s before the channel cards appeared. The cards now show faintly from the scene start, with a "BEST PLATFORM ✓ PLAYERS: 0" card on the opening line. I re-rendered that 87 s span and spliced it in.

## Checks
- **Video:** 11:35 (695.4 s), 1920×1080, 30 fps. It's H.264 at about 1.0 Mbps (two-pass) with AAC 128 kbps. The file is 99 MB, so it stays under GitHub's 100 MB limit. If YouTube quality matters, re-encode `projects/…/out/video.mp4` (CRF 16) locally at a higher bitrate and upload that file. `out/` is git-ignored.
- **Loudness:** −15.4 LUFS integrated (two-pass loudnorm on the mix).
- **Black frames:** none (`blackdetect` d=0.1, pix_th=0.1).
- **Whisper (small.en):** 1,601 words heard on the final mix, against 1,570 script words. Spelled acronyms are counted as several words.

## How it was rendered
- `tools/render_video.mjs` renders video-only chunks. Software rendering here manages about 0.6 fps per process, so the film was cut into 8 chunks of 87 s, run 4 at a time (about 70 min per wave) and then concatenated.
- To re-render a span: `node tools/render_video.mjs film out/<name>.mp4 30 <from> <to>`.
