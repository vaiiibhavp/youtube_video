# NOTES: 2026-12-12-algorithm-watches-you

**What:** a 10-minute YouTube video (1920×1080, 30 fps), "The Algorithm That Watches You Gamble", built from the creator's script of 12 Dec 2026. It's in the reels' paper-cut look with the creator's Lottie host: cream torn paper (dark paper for the cold open and "the dark side", rose for the hard parts, terracotta for the end card), Anton titles, two-word paper-strip captions with one red keyword, red seals, step badges, stamps and 12 fps boil. The host sits bottom right; the stage is on the left.

**Market:** n/a (tech explainer; the regulatory proof points are Britain, the Netherlands and New Jersey).

**Files:**
- `2026-12-12-algorithm-watches-you.mp4`
- `thumbnail.png` (1280×720)
- `contact-sheet.jpg`
- `POSTS.md` (title, description with chapters, sources, tags)
- Project code: `projects/2026-12-12-algorithm-watches-you/` (`film/film.js` scenes, `film/script.js` voice lines, `film/facts.js` on-screen sourced text, `FACTS.md`, `cover/thumb.html`).

**Not published.** This folder is outside `reels/`, has no `READY-TO-PUBLISH`, and `tools/publish_youtube.mjs` only uploads Shorts, so the daily workflow won't touch it. Upload it by hand, or ask me to add a long-form upload path.

## Script changes after fact-checking (details in FACTS.md)
The creator's notes asked for every claim to be checked against its source. These lines changed:
1. **Regulators:** the draft said UKGC, KSA and US states began requiring machine learning in 2026. **No regulator requires ML.** It's now: Britain has required automated checks since 2022 (SR 3.4.3), the Netherlands obliges operators to monitor and analyse play, New Jersey codified risk triggers in Oct 2026, and "none of them demands machine learning".
2. **Mindway "nuggets":** dropped. The only source couldn't be read or corroborated. Replaced by "many small behavioural markers", using Sportradar's published list.
3. **GameScanner:** "almost 16 million, 70+ jurisdictions" → "Mindway says … about 16.5 million players a month, in 73 jurisdictions" (company figures).
4. **Models:** "gradient-boosted trees" → "tree-based models: random forests, or gradient boosting".
5. **GLI:** now the exact quote, dated March 2026.
6. **Lawsuits:** "July 2026" → June 2026 (Miller v. DraftKings, filed 24 Jun). The March case is the Philadelphia microbetting suit. Both are voiced as allegations, not findings.
7. **Governance:** "about 70% … fewer than 5%" → "nearly a third have none … just 2%" (the report's own wording). 58.1% is voiced as "58%".
8. **SOFTSWISS:** voiced "as reported by iGaming Business" (one publisher).
9. **AI agents:** "assistants like FanDuel's AceAI help build bets; early agents that trade for you have appeared, mostly on crypto prediction markets".

## Visual changes from the production notes (house rules)
- **No other characters** (CLAUDE.md): the Lottie host is the only figure. Alex appears as a profile card with a grey placeholder circle, a phone and data.
  - The psychologists' row is labelled profile cards.
  - "Robot hand vs human hand" became an "AI AGENT" box and a "PLAYER" phone both reaching for a "PLACE BET" button.
  - The split-face thumbnail became the host next to a 0.87 gauge.
- **No logos:** regulators, vendors and casinos are text labels ("SITE A", "GameScanner · Mindway AI").
- **Labels:** "ILLUSTRATION · Alex is fictional" sits on every Alex scene, and rule thresholds and pop-up texts are labelled "example".
- **End screen:** the "add a local helpline" placeholder is filled with the UK National Gambling Helpline (0808 8020 133) and US 1-800-GAMBLER.

## Voice
am_fenrir at 0.95×, 1,417 words, 602 s. SAY rules:
- £ amounts, 0.87, 412, 16.5 million, years and percentages are spelled out.
- AI uses a phoneme override.
- GLI, UNLV and KPMG are spelled as letters; SOFTSWISS is read as a word.
- There's 1.2 s of silence before each act.

**Voice check (asr.py "heard"):** all 102 lines were heard as written. The low matches are formatting ("2am", "16 .5", "trade -off") or near-homophones ("bettor"/"better", "Bettor Sense"/"BetterSense", "slice of you"/"slice of view", "loss chasing"/"lost chasing").

## Review
- **Stills (one per scene, 37 scenes), one fix pass:**
  - Agenda card text overflowed its badge.
  - The six signal cards overlapped.
  - The gauge collided with the intervention ladder, and the example card sat on the "hard stop" block.
  - The GameScanner seal label overflowed.
  - The illustration tag sat on the phone.

## Checks
- **Video:** 10:02 (602.2 s), 1920×1080, 30 fps, H.264 at about 1.05 Mbps (two-pass) plus AAC 128 kbps. The file is 86 MB, kept under GitHub's 100 MB limit, so it's a little softer than the reels. If YouTube quality matters, re-encode the lossless chunks at a higher bitrate (see below) and upload that file instead of committing it.
- **Loudness:** −15.5 LUFS integrated.
- **Black frames:** none (`blackdetect` d=0.1, pix_th=0.1).
- **Whisper (small.en):** 1,400 words from the final mix against 1,417 in the script.
- **Contact sheet:** one frame every 30 s. Every scene is live.
- **Known nit:** the "Governance is behind" scene shows only its headline for about 3 s before the stat cards pop on "nearly a third". The host and captions keep moving.

## How it was rendered
- `film/film.js` is the paper-cut renderer re-laid for 16:9. `tools/render.mjs`, `stills.mjs` and `events.mjs` use a 1920×1080 viewport.
- `tools/render_video.mjs` renders video-only chunks. Four were run in parallel (about 79 min), then concatenated. The mix was loudness-normalised once over the whole film, and the result was encoded with a pc→tv range fix.
- `tools/thumb.mjs` renders `cover/thumb.html` to the 1280×720 thumbnail.
- To re-render: run TTS/ASR/mouth/events/mix as in `build.sh`, then `node tools/render_video.mjs film out/partN.mp4 30 <from> <to>` for each chunk.
