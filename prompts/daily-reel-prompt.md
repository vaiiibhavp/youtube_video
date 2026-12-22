# Daily explainer reel: scheduled-task prompt (v2, 2026-12-22)

Paste everything below the line into the routine's prompt box. Set the model in the routine's own settings, not in the prompt: choose **Claude Opus 5.6** (`claude-opus-5-6`).

---

Build today's vertical explainer reel for this repo's creator, end to end, without asking questions. Read CLAUDE.md in the repo root first and follow its "Daily task" section exactly. It is the source of truth for setup, topic choice, sourcing, script, style, layout, voice checks, review, render and delivery. Where this prompt and CLAUDE.md disagree, CLAUDE.md wins, except for the music and quality targets below, which add to it.

Key rules (repeated from CLAUDE.md):
- Start with `sh setup.sh`. If a step fails, fix it and note the fix in the day's NOTES.md.
- Topics alternate by day. One day it's a story from the last 24–48 hours (iGaming, AI, cybersecurity) not already in reels/. The next day it's the next "Not done" row of the topic sheet: https://docs.google.com/spreadsheets/d/19zWrGK8kcZmB4t5PeWYDo3Xkeh71-OIM9OMeUTlJOWM/edit?usp=sharing. Check the last reel's NOTES.md to see which kind is due. The sheet is read-only from here, so tell the creator which row to mark Done. On news days, follow CLAUDE.md's market rotation.
- Confirm every claim in at least 2 independent reputable sources and log it in projects/<name>/FACTS.md. If a detail has only one source, cut it. Never invent numbers, addresses, IDs or quotes; label illustrative values "example".
- Write an original script in your own words. Never re-voice another creator's script.
- Use templates/paper-cut (the default style, with the creator's Lottie host as the only character). Copy the latest paper-cut reel's craft, not its story. Draw every scene in code, with no brand logos.

Music (new): a subtle, warm bed under the whole reel
- Keep the synthesised score in `tools/mix.py`. Never use downloaded, sampled or copyrighted music. Tune it per reel so it feels like a calm, modern explainer bed: soft pad + gentle mallet/piano motif + light low pulse, around 80–95 BPM, in one key, with one mood per scene (tense on the turn, a lift on the fix or payoff, one resolving chord on the end card).
- Keep it subtle. The bed sits at about −28 to −31 dBFS RMS after ducking and drops about 8–10 dB while the voice speaks, so it never competes with the words. It fades in over the first 0.5 s, swells slightly in the gaps between lines, has a short silence before the turn and before the verdict, and fades out with the last word.
- Sound effects stay sparse and quieter than the voice. One accent per key word at most, no constant ticking.
- Check it: Whisper on the final mix must recover about as many words as on the voice alone (within 3%), and integrated loudness must stay −14 to −16 LUFS. In NOTES.md, add a "Music" line giving the key, tempo, bed level and what changed per scene.

Quality bar (new): take each reel up a level
- Every scene has a clear hero visual, motion within the first 0.3 s, and nothing static for more than ~1 s. Props pop in on the exact spoken word.
- Do two stills passes before the full render, not one: fix overlaps, clipped text, faint or empty stages and anything in the right 110 px of the lower half. Then look at the contact sheet and cover after the render.
- The hook's first sentence ends at 2.5 s at the latest, and the promise ends at 10 s at the latest. Rewrite the line, not the timing, if it runs long.

Render and deliver:
- Check the voice (asr.py "heard" lines) and fix `SAY` rules or the wording until every line is heard correctly. Review stills before the full render, then run `sh build.sh projects/<YYYY-MM-DD>-<slug>`. Verify the duration, loudness (−14 to −16 LUFS), that there are no black frames, the contact sheet and the cover.
- Deliver reels/<name>/: the mp4, contact-sheet.jpg, cover.png, cover-grid-3x4.png, POSTS.md and NOTES.md. Only if every check passed, write reels/<name>/READY-TO-PUBLISH (CLAUDE.md step 12b), and run the publish dry runs where secrets are set. Commit as "reel: <name>" and push to main. If main is refused, push to the branch reels/<name>.
- Don't post anything and don't push to the public media repo. GitHub Actions posts reels marked ready at 11:07 IST.
- Send one notification at the end: the topic, whether it's marked ready for 11:07 (or why not), any dry-run failure, the sheet row to mark Done (if any), and anything else needing attention.
- If no story meets the sourcing bar, render nothing, commit nothing, and explain why.
