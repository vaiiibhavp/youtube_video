# NOTES — 2026-12-10-real-time-rg-signals

**Title idea:** "16 minutes. No alert." What "real time" should mean in iGaming analytics, told through two UK enforcement cases, in about 94 seconds.

**File:** `reels/2026-12-10-real-time-rg-signals/2026-12-10-real-time-rg-signals.mp4`. It is 1080×1920 at 30 fps and 94.1 s long. The last word ends at 92.7 s, so the tail is 1.4 s. Integrated loudness is −15.6 LUFS, and `blackdetect` found no black frames. The contact sheet is `contact-sheet.jpg`, and the cover is `cover.png` + `cover-grid-3x4.png`. The post copy is in `POSTS.md`.

**Topic source:** a **topic-sheet day**, row 6 ("What 'real time' means in iGaming analytics": event pipelines, latency, data quality, and which decisions need real-time data versus daily reporting). The last scheduled reel was news (7 Dec; 8–9 Dec were creator requests), and the 7 Dec notes planned row 6 for the next sheet day. **Please mark row 6 Done** in the sheet (rows 1–5 are also covered by earlier reels but still show "Not done"); this session can only read it. The next sheet day should take **row 7** ("How to integrate a new game provider without creating operational debt"). It's dated 10 Dec because 6–9 Dec are taken.

**Style note:** the scheduled prompt says `templates/light-window`, but CLAUDE.md (the source of truth it points to) makes `templates/night-glow` the creator's default from 6 Dec, and the last four reels use it. I used night-glow.

## Script (221 words, our own wording)
1. *16 minutes.* That's how fast a new player went past a £2,500 loss limit.
2. Britain's Gambling Commission says the operator, which runs Unibet's UK site, never flagged them as at *risk.* It was one failing behind a £10 million fine.
3. That's a *real-time* problem. So what does real time actually mean?
4. Every tap is an event. A deposit, a bet, a loss. Events flow into a *pipeline* that scores them.
5. Latency is the gap between the bet and the *decision.* Seconds for some checks. A day for others.
6. *(1 s pause: the turn)* But fast data isn't enough. Someone has to *act* on it.
7. In August, QuinnBet agreed to pay over £600,000. One customer placed about 4,800 bets in a day, then *7,000* the next.
8. No one flagged it. The regulator found its reviews and suspensions were *manual,* not automated.
9. So which decisions need real time? Loss limits, harm signs and fraud checks, while the player is still *playing.*
10. Finance reports and marketing can usually wait for the *daily* batch.
11. And the data has to be right. A duplicated or late event can fire the wrong *alert.*
12. *(1 s pause: the verdict)* So 16 minutes was enough. Real time means the system acts before the *session* ends.
13. Gamble online? Set a deposit limit before you start, and *send* this to a friend who builds betting apps.
14. 16 minutes. Did anyone *notice?*

The voice is Kokoro am_fenrir at 0.95×. SAY rules: "Sixteen minutes", "two thousand five hundred pound", "ten million pound", "over six hundred thousand pounds", the bet counts in words, "Quinn Bet", "Yoony-bet's", "U K site".

**Voice check (asr.py "heard" lines):** one regeneration. In the first take, the verdict's "So 16 minutes" was heard as "So 60 minutes". A verdict-specific SAY rule ("So, six-teen minutes was") fixed it. Every line is now heard as written (numbers come back as digits, e.g. "2 ,500", "£10m"). Whisper (small.en) recovered 230 words from the final mix and 230 from the voice alone.

### Hook check
- **Candidates:**
  1. *Shock number:* "16 minutes. That's how fast a new player went past a £2,500 loss limit." ← **chosen**
  2. *Curiosity gap:* "4,800 bets in one day. Then 7,000. No alarm went off."
  3. *Sharp question:* "How fast should a casino notice you're losing? Faster than 16 minutes."
- **Chosen:** #1. The first spoken sentence is "16 minutes." (2 words). It ends at about 1.6 s, and the full hook line (14 words in two sentences) ends at about 6.4 s. The stake is a player's money and safety. It opens the loop "and nobody noticed?", which line 2 (never flagged) and the turn (data has to be acted on) answer, and the verdict closes ("16 minutes was enough").
- **Frame 0:** the headline "16 minutes. / No alert." is fully visible from the first frame (headline forced on for scene 0), with a stopwatch already racing from 00:00 toward 16:00, a losses bar filling toward the "£2,500 loss limit" marker, and the SOURCE tag.

### Ending check
- **Verdict** (line 12, after a 1 s pause, 14 words): "So 16 minutes was enough. Real time means the system acts before the session ends." It calls back to the hook's number, adds no new facts, and says what it means. On screen, a session bar keeps looping 00:00 → 16:00, with an "act here" marker early in it.
- **CTA** (line 13, 19 words): for players, the action is "Set a deposit limit before you start". The engagement ask is "send this to a friend who builds betting apps". The card flips a "Deposit limit" toggle on, with the chip "↗ SEND TO A FRIEND WHO BUILDS BETTING APPS" and the 18+ line.
- **Loop line** (line 14, 5 words): "16 minutes. Did anyone notice?" It flows straight back into "16 minutes. That's how fast…".
- End card: the takeaway "16 minutes. Did anyone notice?" plus "Follow for one of these every day". TTS_TAIL = 1.0 s.

## Sources
See `projects/2026-12-10-real-time-rg-signals/FACTS.md` (4 claims, each with ≥ 2 sources):
- UK Gambling Commission, £10m fine for Platinum Gaming (22 Oct 2025): https://www.gamblingcommission.gov.uk/news/article/gbp10m-fine-for-online-operator-platinum-gaming-limited, plus ITV News via STV (22 Oct 2025).
- UK Gambling Commission, QuinnBet public statement (20 Aug 2026): https://www.gamblingcommission.gov.uk/public-register/public-statement/detail/quinnbet-gibraltar-limited-public-statement, plus iGaming Business (20 Aug 2026).

## Claims to double-check before posting
- The 16-minute case is from October 2025 (not new news). It's used as the anchor for an evergreen explainer, and the video says "Britain's Gambling Commission says". The Commission's wording is "exceeded their £2,500 loss limit within 16 minutes of registering"; the script says "went past a £2,500 loss limit".
- Unibet is named only as the site Platinum Gaming operates (the regulator's own wording: "operates unibet.co.uk"). QuinnBet is named as in the regulator's statement. Both are findings, attributed to the regulator.
- "Over £600,000" is voiced for £609,104; the exact figure is on screen.
- The explainer parts (pipeline, latency, real-time vs daily, duplicate/late events) are general concepts with no figures. Every timing, score and timestamp on screen is labelled "example".

## Style
`templates/night-glow` (the default). New scenes: a racing stopwatch with a losses bar crossing a £2,500 limit, a regulator "case file" with a NOT FLAGGED stamp and a £10m hero, seconds-vs-tomorrow cards, an event → pipeline → risk-score flow with a scrolling event log, a bet → decision latency ruler, an alert waiting for a person ("ACT ON IT"), QuinnBet's day 1 / day 2 bet bars, a controls card with toggles switching off and a review queue piling up, a live-session panel with three "⚡ NOW" checks, a daily-batch box, an event stream with DUPLICATE / LATE rows firing a wrong alert, a looping-session verdict, the deposit-limit CTA, and the end card.

## Review
- **Stills review (one pass):** I forced the scene 0 headline on at frame 0 (it was fading in from blank), moved the NOT FLAGGED and NOT AUTOMATED stamps off the rows, made the £10m hero and the "next morning" card visible (dimmed) from the scene start, fixed chips that overflowed or covered timestamps (the kit's chip has no right alignment), and moved "data ≠ action" off the arrow.
- **Contact-sheet fix (after the first full render):** scene 6's bars were empty and dim for about 5 s before the numbers, and scene 8's rows were very dim before their words. The bars now show bets streaming in with "? bets", and the rows sit at 60% and light up on their words. The reel was then rebuilt with `build.sh`.
- **Cover:** "16 minutes. / No alert." with the "16 min" stat (UK Gambling Commission, Oct 2025). The headline and stat sit inside the 3:4 crop.

## Needs your attention
- **Instagram secrets are missing.** The Actions run at 14:39 UTC on 6 Dec logged "2026-12-09-sweeps-ban-coins instagram: skipped (IG secrets not set)". Earlier reels did post to Instagram, so `IG_USER_ID` / `IG_ACCESS_TOKEN` seem to have been removed or emptied. Until they're re-added, the 9 Dec and 10 Dec reels will post to **YouTube only**.
- **Auto-publish:** marked `READY-TO-PUBLISH`. The reel is dated 10 Dec, which is inside the workflow's window, so the **05:37 UTC Actions run on Monday 7 Dec** (11:07 IST, 05:37 London) posts it to YouTube, and to Instagram only if the IG secrets are back. Delete the file to hold it.
- **Publish dry runs:** not run here (no IG/YT secrets in this environment). Offline checks of POSTS.md: the IG caption is 946 characters (line 1 is 108) with 5 hashtags; the X post is 249 characters; the YT title is 55 characters; there's no `<` or `>`; the 18+ line is on all three.
