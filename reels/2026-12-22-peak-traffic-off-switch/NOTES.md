# NOTES: 2026-12-22-peak-traffic-off-switch

**Title idea:** "To survive kickoff, switch features off." How an iGaming platform survives a big-match traffic spike: four defences (capacity planning, a queue, graceful degradation, walled-off money paths), the retry trap (retry storms and double-charged deposits), two fixes (backoff + jitter, idempotency keys) and incident response.

**Market: n/a (tech explainer)**

**File:** `reels/2026-12-22-peak-traffic-off-switch/2026-12-22-peak-traffic-off-switch.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **topic-sheet day**. The last scheduled reel (21 Dec, Austria) was a news day and its notes say the next sheet day is row 10. **Please mark row 10 Done** ("How to make an iGaming platform resilient during peak traffic"). The next sheet day is row 11 ("A practical guide to platform observability"). It's dated 22 Dec because 8–21 Dec are taken (this run fired 14 Dec, 22:31 UTC).

**Style:** `templates/paper-cut` with the creator's Lottie host, as `CLAUDE.md` says (the default since 10 Dec). The scheduled-task prompt still says light-window; I followed CLAUDE.md as the source of truth, as the 14–21 Dec runs did. The craft and paper kit are copied from the 20 Dec reel (also a topic-sheet explainer): two-word paper-strip captions with one red keyword, red seals, step badges, stamps, surprise ticks, the "?" on question lines. The story and every scene are new. Following the topic-sheet rules, the reel is one machine diagram: request chips flowing in, the four defence boxes (step badges 1–4) that light up one at a time, the queue tray, feature switches, the bulkhead wall between lobby and money paths, then the retry storm, the double charge, the jitter timeline, the idempotency-key check, the incident board, and the whole machine live in the verdict. **No other characters:** players are a phone labelled PLAYER APP and a PLAYER statement; the incident commander is a seal with "1" and a label.

**Setup:** `sh setup.sh` ran clean (exit 0). No fixes were needed.

## Script (~205 words, our own wording)
1. To survive kickoff, switch features *off.*
2. In sixty seconds: four defences for match-day spikes, and one retry *trap.*
3. Defence one. Capacity *planning.* Load-test past the expected peak, and add servers before kickoff.
4. Defence two. A *queue.* Extra requests wait in line, so busy services work at a steady pace.
5. Defence three. Graceful *degradation.* Switch off extras like recommendations, so bets and deposits keep the power.
6. Defence four. Wall off the *money.* Payments and game rounds get their own capacity, so a busy lobby can't starve them.
7. *(1 s pause: the turn)* Here's the trap. *Retries.* A request times out, the app tries again, and again. The spike feeds itself.
8. And a blindly retried deposit can charge a player *twice.*
9. The fix. Wait longer before each retry, and add random *jitter,* so retries spread out.
10. And give each payment an idempotency key, a unique request ID. Send it twice, and it's charged *once.*
11. Still breaking? Incident *response.* One named commander, a written playbook, and a status message for players.
12. *(1 s pause: the verdict)* So big matches aren't survived by servers alone. They're survived by knowing what switches *off.*
13. Running a platform? Save this before your next big fixture. What would you switch off first? Tell me *below.*
14. The secret is an off *switch.*

The voice is am_fenrir at 1.0× with `TTS_LEAD` 0.0 (hook inside 2 s). SAY rules: "defence(s)" is spelled "defense(s)" for Kokoro (the screen keeps British "DEFENCE"), "idempotency" gets a phoneme override `/ˌaɪdəmpˈoʊtənsi/`, and "Load-test" / "match-day" lose their hyphens.

**Voice check (asr.py "heard"):** every line was heard correctly except that Whisper writes "idempotency" as "item potency" (it's a rare word; the audio says "eye-dem-POH-ten-see", which is the standard pronunciation) and "past the peak" as "pass the peak". Numbers come back as digits ("60 seconds"), as expected. The first hook draft ("To survive the big match, switch features off.") ended at 2.27 s, so I cut it to "To survive kickoff, switch features off."

### Hook check
- **Candidates:**
  1. *Counter-intuitive truth:* "To survive kickoff, switch features off." ← **chosen**
  2. *Failure moment:* "One timeout at kickoff, and your retries become the attack."
  3. *Hidden machine:* "At kickoff, every player knocks on the same door at once."
- **Chosen:** #1, 6 words, ending at **1.98 s**. It opens a loop (why would switching things off help?), which defence 3 (graceful degradation) answers, and the verdict closes it ("knowing what switches off").
- **Promise:** line 2, "In sixty seconds: four defences for match-day spikes, and one retry trap.", ends at **7.34 s** (≤ 10 s). By 10 s the viewer has seen the four greyed "?" defence boxes with step badges pop in one by one, request chips flowing, and the red dashed "THE RETRY TRAP + the engineering fix" box.
- **Frame 0:** the headline "TO SURVIVE KICKOFF, / SWITCH FEATURES OFF." over a match-day traffic chart that is already drawing (it spikes at ~1 s with a KICKOFF tag), a FEATURES panel of four ON switches, and red-hot servers. On "off" (~1.8 s) "recs" and "leaders" flip OFF, an OFF stamp lands, the servers cool down, and surprise ticks appear on the host.

### Ending check
- **Verdict** (line 12, after a 1 s pause, 15 words): "So big matches aren't survived by servers alone. They're survived by knowing what switches off." It calls back to the hook ("switch features off"), adds no new facts or jargon, and tells platform people what matters. On screen, the whole machine runs live: chips flow into the queue, the EXTRAS switch flips OFF on "off", BETS + PAYMENTS sit inside a green "MONEY: WALLED OFF" frame, the servers blink, and an OFF stamp lands.
- **CTA** (line 13, 19 words): the action is "Save this before your next big fixture" (for people who build or run platforms, per the topic-sheet rule). The ask is "What would you switch off first? Tell me below." On screen, a "BEFORE YOUR NEXT BIG FIXTURE" checklist (the 4 defences + backoff/jitter, idempotency keys, a named incident commander), a yellow "SAVE THIS" chip with a bookmark, a "WHAT WOULD YOU SWITCH OFF FIRST?" chip and the 18+ line. The host shows "?" on both question lines (and on "Still breaking?").
- **Loop line** (line 14, 6 words): "The secret is an off switch." It flows back into "To survive kickoff, switch features off."
- **End card:** an "OFF SWITCH / SURVIVE THE SPIKE" seal, a flicking "extras" switch, and "Follow for one of these every day", on terracotta.

## Sources
See `projects/2026-12-22-peak-traffic-off-switch/FACTS.md`. It's a mechanism explainer: Google SRE book (Addressing Cascading Failures, Handling Overload, Managing Incidents), AWS Builders' Library (Timeouts, retries and backoff with jitter), Azure Architecture Center (Queue-Based Load Leveling, Bulkhead), Stripe (Idempotent requests) and Cloudflare (Waiting Room). Every step is backed by at least two of them, with exact quotes. There are no sourced figures; every number on screen is labelled "example".

## Claims to double-check before posting
- None are factual claims about a company, market or event. "A blindly retried deposit **can** charge a player twice" is hedged and matches AWS ("APIs with side effects aren't safe to retry unless they provide idempotency"), Stripe and Azure.
- "Wall off the money" is the bulkhead pattern explained in plain words; the script doesn't use the term, the posts do.

## Review
- **Stills review (one pass):** frame 0's chart started nearly empty, so it now starts 45 % drawn. The hook's OFF stamp sat on a server box, so I moved it below. In capacity planning, the "test past the peak" strip covered the panel header, so I moved it under the panel. In the queue scene, the arriving chips and the chips in the queue tray overlapped, so I cut the number of chips, spaced them out and used short labels. In the promise and verdict, the request chips overlapped, so there are fewer and they're evenly spaced. In incident response, the commander seal touched its label, so I moved them apart. Every scene has a hero prop, the captions sit at y 1215 above the host, every number is labelled "example", and the right 110 px of the lower half is clear.

## Checks
- **Duration:** 88.9 s (1080×1920, 30 fps, AAC audio). The last word ends at 87.55 s, so the tail is 1.32 s (TTS_TAIL 1.0).
- **Loudness:** −15.7 LUFS integrated (ebur128).
- **Black frames:** none (`blackdetect` d=0.1, pix_th=0.1).
- **Whisper (small.en):** 206 words from the final mix and 206 from the voice alone.
- **Contact sheet:** every scene is live. A few sampled frames land mid-entrance (the promise before its defence boxes pop, the jitter timeline just starting, the incident cards before "commander"). That's expected.
- **Cover:** the hook "BIG MATCH? / SWITCH / THINGS OFF" (the last line yellow on a red block), the "PEAK TRAFFIC" kicker and the Lottie host. No numbers, so no source line. The whole hook sits inside the 3:4 crop and is readable at 120 px wide.
- **Publish dry runs:** the first Instagram dry run caught a caption-heading typo in POSTS.md (`**Caption:**` instead of `**Caption**`), which I fixed. Both scripts now get past parsing and stop only because the IG/YT secrets aren't set in this session. I also checked the YouTube parser by hand: title 57 characters, description 943 characters, no `<` or `>`. The Actions workflow dry-runs again before posting.
- **Marked ready:** yes (`READY-TO-PUBLISH`).
