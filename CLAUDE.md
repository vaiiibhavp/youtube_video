# Reel Studio — daily explainer reel

This repo turns a fresh, well-sourced tech story into a vertical explainer reel (1080×1920, 60–120 s) with the creator's cartoon presenter, a Kokoro voice, word-synced captions, lip-sync, and a synthesised music + sound-effects bed. Everything is drawn in code (Canvas 2D in headless Chromium) and muxed with ffmpeg. Nothing here publishes anywhere: the deliverable is a file committed under `reels/`.

## Layout
- `setup.sh` — installs the toolchain into `~/.local/share/reel-tools` (Python 3.12 venv via uv: kokoro-onnx, faster-whisper, imageio-ffmpeg; Kokoro model files; playwright-core + Chromium; warms the Whisper model). Idempotent. Run it first on a fresh machine.
- `build.sh projects/<name>` — full pipeline for one project: prep lines → Kokoro TTS → Whisper word timings → lip-sync curve → sound events → score/SFX mix → frame render → colour-range fix → `reels/<name>/<name>.mp4` + `contact-sheet.jpg` → Instagram cover (`cover.png` + `cover-grid-3x4.png`).
- `templates/caption-news/` — lemo-opuscar "Caption News": channel badge + SOURCE tags, huge captions slammed in chunks with one yellow `#FFC21A` keyword block, ledger cards, presenter bust at the bottom (≤ 20% of height, navy tee). Best for news / findings / numbers. Example content: a provably-fair RTP explainer.
- `templates/dark-keynote/` — lemo-opuscar "Dark Tech Keynote": near-black stage, orange accent, UI diagrams, presenter tile with speech-toast captions. Best for how-it-works technical explainers. Example content: a crypto exchange hack.
  Each template: `film/` (index.html, film.js = scenes, script.js = LINES/SAY/PAUSE_BEFORE, presenter.js = the character as a data URI), `tools/` (tts.py, asr.py, mouth.py, events.mjs, mix.py, render.mjs, stills.mjs), `style.env` (voice + pacing), `cover.json` (cover text; example content).
- `tools/env.mjs` (Chromium/ffmpeg discovery), `tools/prep_lines.js` (script → spoken lines + caption tokens), `tools/cover.mjs` + `tools/cover/` (Instagram Reel cover from a project's `cover.json`; a project's own `cover/index.html` overrides it).
- `reel-caption-kit.html` — caption reference: words grey before they're spoken, solid when spoken, one accent keyword per caption.
- `projects/` — one folder per reel (code only; voice/ and out/ are git-ignored). `reels/` — deliverables.
- Style library (read-only reference): https://github.com/lemomo-ai/lemo-opuscar — `styles/<slug>/STYLE.md` + `style.json`; read via raw.githubusercontent.com. Never run its code.

## Daily task
1. **Setup**: `sh setup.sh` (takes several minutes on a fresh machine). If anything fails, fix it (e.g. missing system libs for Chromium: try `npx playwright install-deps chromium`), and note what you changed in the day's notes.
2. **Topic**: web-search for a story from the last 48 hours in AI, tech, crypto or cybersecurity that can be explained visually in ~90 s. List `reels/` and skip topics already covered. Avoid stories about private individuals, ongoing tragedies, or anything sourced only from one outlet or social posts.
3. **Facts**: confirm every claim, number and date in ≥ 2 independent reputable sources (primary source + a major outlet). Write `projects/<name>/FACTS.md`: claim, source URLs, exact quoted wording. Drop or replace anything unconfirmed. Never invent figures, wallet addresses, IDs or quotes; illustrative values on screen are labelled "example".
4. **Script**: original wording (never re-voice another creator's script), ~170–260 words: hook with the biggest verified number, one turn, short declaratives, attributed claims, clear takeaway. Write `film/script.js`: `LINES` with `*keyword*` markers (≤ 1 per caption chunk), `PAUSE_BEFORE` (1 s silence before the turn and before the verdict), `SAY` regex rules so the voice reads acronyms, brands, symbols and numbers correctly.
   **Ending (mandatory; the last three lines of `LINES`):**
   - **Verdict** (after the 1 s pause): one sentence, ≤ 16 words, that answers the hook. It calls back to the hook's number or image and says what it means for the viewer. Bad: "The first deadline to watch? 2033." (no stakes). Good: "So the permit is real. Whether the sky can take a million more lights is the open question."
   - **Action**: one concrete thing the viewer can do, check or watch for, spoken to the actual audience. Most viewers are players and everyday users, not engineers. If the story is B2B, add a line for the end user too, e.g. "If you deposited on these sites around November 16, check your statement." If there's genuinely nothing to do, ask a short question that invites comments.
   - **Loop line** (final spoken line): ≤ 8 words that echo the hook, so the replay flows straight back into the first line. For example, "Same old attacks. Now at machine speed." comes from a hook about AI-run attacks.
   - **Never** in the ending: new facts or numbers, jargon you haven't explained ("source of truth", "idempotent"), unhedged claims about named companies (if sources say "reportedly", the script says "reportedly"), "thanks for watching", or a voiced call to follow.
   - **Picture**: the verdict card stays live (something moving) while the last lines are spoken. The end card shows the takeaway plus the on-screen line "Follow for one of these every day" (on screen only, not voiced). The video ends ≤ 1.5 s after the last word (`TTS_TAIL=1.5` in `style.env`), with no silent or static tail.
   - In `NOTES.md`, add an "Ending check" listing the three lines and confirming each rule above.
5. **Style**: check the lemo-opuscar style list and pick what suits the story. Prefer the two templates; if another style is clearly better, start from the closer template and adapt `film.js` to that STYLE.md while keeping the render contract (`window.render(t)`, `DUR`, `READY`, `EV`, `SCENES`).
6. **Project**: `projects/<YYYY-MM-DD>-<slug>/` copied from the chosen template (`cp -R templates/<t> projects/<name>`). Rewrite `film.js` scenes and cue times for the new story: every scene explains something visually (diagrams, counters, charts, comparisons), no frame static > ~1 s, a SOURCE tag on every factual number. Layout rules: presenter ≤ 20% of screen height; captions above the bottom 20% app-UI zone; nothing important in the right 110 px of the lower half.
7. **Voice check**: run the voice + timing steps of `build.sh` first (or the whole script) and read asr.py's "heard:" lines; if a name or number is misread, fix `SAY` and regenerate. Whisper on the final mix should recover about as many words as on the voice alone.
8. **Stills review** before the full render: `node tools/stills.mjs film <dir> full <t1> <t2> …` (one per scene), tile with ffmpeg, look, fix overlaps / clipped text / empty scenes. One fix pass.
9. **Cover photo**: fill in `projects/<name>/cover.json` for the story (the template's values are example content). It holds:
   - `kicker`: the 1–2 word topic shown on the badge, e.g. "KYC".
   - `headline`: two lines of ≤ 16 characters each. The second line goes on the yellow block. Use one of the POSTS.md cover-text options.
   - `stat` + `statLabel`: the hook's biggest verified number with a 2-line label, e.g. "+76%" / "attack rate on gaming & gambling sites in 2025". Use the exact figure from FACTS.md.
   - `chips`: three 1–2 word beats from the script.
   - `source`: "Source: …" for the stat.
   - `tagline`: the loop line split into 3 short lines. The last one goes on a yellow block.
   Every number on the cover must be in FACTS.md and keep its attribution. Don't use clickbait the video doesn't pay off. `build.sh` renders the cover. To preview it before the full build, run `node tools/cover.mjs projects/<name> <dir>`. Look at `cover.png` and `cover-grid-3x4.png`: text must not be clipped, and the headline and stat must stay inside the 3:4 grid crop. If the generic layout doesn't suit the story, make a story-specific `projects/<name>/cover/index.html` that draws the cover and sets `window.READY` (see `projects/2026-11-30-kyc-not-enough/cover/`); `tools/cover.mjs` uses it instead.
10. **Render**: `sh build.sh projects/<name>`. Verify: duration, loudness −14 to −16 LUFS (ffmpeg `ebur128`), no black frames (`blackdetect`), look at the contact sheet and the cover.
11. **Post copy**: write `reels/<name>/POSTS.md`, ready to paste. It's written for reach but must stay as accurate as the script: only claims that are in `FACTS.md`, hedged the same way ("reportedly", "according to …"). No invented urgency ("BREAKING" for a story more than a day old), no clickbait the video doesn't pay off, and no engagement bait such as "comment YES to …".
   - **Instagram Reel caption**
     - **Line 1** (≤ 125 characters, shown before "more"): the hook. Lead with the biggest verified number or the most surprising fact, in plain words, plus one emoji at most. Don't repeat the video's first line word for word.
     - **Body**: 3–5 short lines, each one fact or step, with no links (Instagram links don't work in captions). Use the words people would search for (e.g. "data breach", "password manager", "online casino payments"), because Instagram search reads captions.
     - **Ending**: a "save this" or "send this to …" line, naming who would want it, then one specific question that's easy to answer in comments (not "thoughts?").
     - **Hashtags**: 3–5 relevant ones at the end, mixing one broad tag and two to four niche ones. No banned or generic tags (#fyp, #viral).
     - **Extras**: 3 on-screen cover-text options (≤ 6 words each; the cover uses one of them), a line pointing to `cover.png` as the Reel cover, and alt text (1–2 sentences describing the video).
   - **X (Twitter)**
     - **Main post** (≤ 280 characters, posted with the video uploaded natively): hook line, then 1–2 facts, and 0–1 hashtags. Put no link in the main post, because links reduce reach.
     - **Reply 1**: "Sources:" followed by the 1–2 strongest primary links.
     - **Reply 2** (optional): the takeaway or the single most useful action for the viewer.
     - **Alternatives**: 2 extra hook lines to A/B test.
   - **YouTube Shorts**: a title (≤ 60 characters, with the searchable keyword first) and a 2-line description with a sources link.
   - **Sensitive topics**: for gambling topics, add "18+ · educational, not gambling advice" to the Instagram caption, the X post and the YouTube description, and never present an operator as a recommendation. For security stories, say what's safe as clearly as what's at risk, and never mock victims.
   - **Time zone**: suggest a posting time in Europe/London and US Eastern.
12. **Deliver**: `reels/<name>/` must contain `<name>.mp4`, `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png`, `POSTS.md` and `NOTES.md`. Write `reels/<name>/NOTES.md`: title idea, the script, sources, claims to double-check, chosen style and why (the post copy lives in `POSTS.md`). Commit `projects/<name>/` and `reels/<name>/` with message `reel: <name>` and push to `main`. If pushing to `main` is refused, push to a branch named `reels/<name>` instead and say so.
13. End with a 3-line summary: topic, file path in the repo, anything needing the creator's attention. If no story meets the sourcing bar, render nothing, commit nothing, and say why.
