# NOTES: 2026-12-26-green-dashboard-stuck-players

**Title idea:** "Every server green. Players still can't deposit." A practical guide to iGaming platform observability: five player-journey signals (login success, deposit conversion by provider, game launch errors per studio, settlement delays, provider availability), the alerting mistake (CPU and memory alerts), and two fixes (journey targets / SLO alerts, and trace IDs).

**Market: n/a (tech explainer)**

**File:** `reels/2026-12-26-green-dashboard-stuck-players/2026-12-26-green-dashboard-stuck-players.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **topic-sheet day**. The last scheduled reel (24 Dec, Brazil) was a news day, and the 25 Dec white-label reel was creator-requested (its notes say the next scheduled run is a sheet day, row 11). **Please mark row 11 Done** ("A practical guide to platform observability"). The next sheet day is row 12 ("The trade-offs in casino aggregation versus direct integrations"); the next scheduled run is a news day. It's dated 26 Dec because 8–25 Dec are taken (this run fired 16 Dec, 22:31 UTC).

**Style:** `templates/paper-cut` with the creator's Lottie host, as `CLAUDE.md` says (the default since 10 Dec). The scheduled-task prompt still says light-window; I followed CLAUDE.md as the source of truth, as the 14–25 Dec runs did. The craft and paper kit are copied from the 22 Dec reel (also a topic-sheet explainer): two-word paper-strip captions with one red keyword, red seals, step badges, stamps, surprise ticks, the "?" on question lines. The story and every scene are new. Following the topic-sheet rules, the reel is one diagram that builds: a five-box player journey (LOGIN → DEPOSIT → LAUNCH → SETTLE → PROVIDERS, step badges 1–5) shown greyed with "?" in the promise and lit one box at a time, with request chips flowing over it; then a login success-rate line that drops, a deposit funnel split by PSP A/B/C, an aggregator fanning out to studios, a payout packet travelling to the wallet with a pending counter, a test-player probe looping out to providers beyond "YOUR PLATFORM", CPU/memory gauges green beside failing deposits, a target line with an on-call page, and a trace chip travelling CASHIER → ORCHESTRATION → PSP C → WALLET above a span waterfall. **No other characters:** the player is a phone labelled PLAYER APP, the probe is a box labelled TEST PLAYER, on-call is a phone.

**Setup:** `sh setup.sh` ran cleanly (exit 0); nothing to fix.

## Script (~230 words, our own wording)
1. Every server is green. Players still can't *deposit.*
2. In sixty seconds: five signals that catch it, and the alert most teams get *wrong.*
3. Signal one. Login *success.* Not whether login is up, but how many logins actually work. A sharp drop can mean a bug, or a bot *attack.*
4. Signal two. Deposit *conversion.* Of the players who start a deposit, how many finish? Split it by payment provider, so one bad route stands *out.*
5. Signal three. Game launch *errors.* The aggregator, the hub that connects game studios, has to open every game. Count failed launches per *studio.*
6. Signal four. Settlement *delays.* After each round, the payout must reach the wallet, the player's balance service. Watch how long that takes, and what's still *pending.*
7. Signal five. Provider *availability.* Payment, game and identity providers sit outside your walls. Test them like a player would, around the *clock.*
8. *(1 s pause: the turn)* Here's the mistake. Alerts on CPU and *memory.* The servers look fine, while one provider quietly fails *deposits.*
9. The fix. Alert on what players *feel.* Set a target for each journey, and page someone when it *slips.*
10. Then follow one failed deposit with a trace ID, one tag that travels through every *system.*
11. *(1 s pause: the verdict)* So a green dashboard proves nothing. Watch the player's journey, not just the *servers.*
12. Running a platform? Save this for your next dashboard review. Which signal breaks most for you? Tell me *below.*
13. Every server green. Players still *stuck.*

The voice is am_fenrir at 1.0× with `TTS_LEAD` 0.0. SAY rules: "CPU" is read as "C P U" and "trace ID" as "trace I D".

**Voice check (asr.py "heard"):** every line was heard correctly. The first take said "the win must reach the wallet", which Whisper heard as "the wind"; I changed it to "the payout must reach the wallet" and regenerated, and it's now heard correctly. Numbers come back as digits ("60 seconds", "Signal 2"), as expected.

### Hook check
- **Candidates:**
  1. *Failure moment / counter-intuitive:* "Every server is green. Players still can't deposit." ← **chosen**
  2. *Direct "you":* "Your dashboard says fine. Your players say otherwise."
  3. *Curiosity gap:* "One payment provider can fail quietly behind a perfect dashboard."
- **Chosen:** #1. The first sentence is 4 words and ends at **1.06 s**; the whole hook line (8 words) ends at **2.68 s**. It opens a loop (how can everything be green while deposits fail?), which the turn answers (alerts watch CPU and memory, not the journey) and the verdict closes.
- **Lines 1–2:** "Every server is green. Players still can't deposit." / "In sixty seconds: five signals that catch it, and the alert most teams get wrong." The promise ends at **8.42 s** (≤ 10 s). By 10 s the viewer has seen the five greyed "?" journey boxes pop in with step badges, request chips flowing over them, and the red dashed "THE ALERT most teams get wrong" box with a shaking bell and a WRONG stamp.
- **Frame 0:** the headline "EVERY SERVER GREEN. / PLAYERS STUCK." over a SERVER DASHBOARD of five server boxes with blinking lights (green ticks land within the first second), and a PLAYER APP phone with a spinning DEPOSIT loader; on "deposit" (~2.4 s) it flips to "Deposit failed.", a STUCK stamp lands and surprise ticks appear on the host.

### Ending check
- **Verdict** (line 11, after a 1 s pause, 14 words): "So a green dashboard proves nothing. Watch the player's journey, not just the servers." It calls back to the hook's image (green servers), adds no new facts or jargon, and tells platform people what to do. On screen the journey row and servers are live, request chips flow, "green ≠ players OK" turns into "watch the journey", the boxes outline green and a tick lands.
- **CTA** (line 12, 19 words): the action is "Save this for your next dashboard review" (for people who build or run platforms, per the topic-sheet rule). The ask is "Which signal breaks most for you? Tell me below." On screen, a "YOUR NEXT DASHBOARD REVIEW" checklist (the 5 signals + journey alerts + trace IDs), a yellow "SAVE THIS" chip with a bookmark, a "WHICH SIGNAL BREAKS MOST?" chip and the 18+ line. The host shows "?" on "how many finish?", "Running a platform?" and "Which signal…?".
- **Loop line** (line 13, 5 words): "Every server green. Players still stuck." It flows back into "Every server is green."
- **End card:** a "WATCH THE JOURNEY / NOT JUST SERVERS" seal, green server boxes beside a blinking "STUCK?" chip, and "Follow for one of these every day", on terracotta.

## Sources
See `projects/2026-12-26-green-dashboard-stuck-players/FACTS.md`. It's a mechanism explainer: Google SRE book (Monitoring Distributed Systems, Service Level Objectives), Google SRE workbook (Alerting on SLOs), AWS CloudWatch Synthetics, Datadog Synthetics and security rules, OpenTelemetry (Traces), W3C Trace Context, Sportradar RGS wallet integration docs, Track360 (single wallet), SOFTSWISS (game aggregator), Stripe, Razorpay and Recurly (payment success rates). Every step is backed by at least two of them, with exact quotes. There are no sourced figures; every number on screen is labelled "example".

## Claims to double-check before posting
- None are factual claims about a company, market or event. "A sharp drop can mean a bug, or a bot attack" is hedged ("can") and matches Stripe and Datadog guidance on login-failure spikes.
- "Alerts on CPU and memory" is framed as a common mistake, not a statistic. Google SRE says to page on symptoms and use cause-oriented signals (like CPU) for debugging.
- PSP A/B/C and Studio A/B/C are generic placeholders.

## Review
- **Stills review (one pass):** in the turn, the "no alert" label sat below the PSP C panel in grey on rose, so it now sits inside the panel in ink ("no alert fired"). The end-card seal's "NOT JUST SERVERS" overflowed its yellow band, so the seal now shrinks its small label to fit. I dropped an emoji from the CTA chip (no emoji font in the renderer).
- **Contact-sheet fix (re-rendered):** the first full render showed panels sitting empty for 1–2 s at the start of six scenes (login chart, deposit bars, settlement clock/pending, test player, the turn's gauges and PSP C panel, fix 1's chart, fix 2's trace). Their props now appear at scene start and light up on their words. The verdict's "green ≠ players OK" became "green, but stuck" (the ≠ glyph isn't in Anton).
- The promise frame at ~4 s still lands just before the five journey boxes pop in (on "five", ~5 s), so the stage shows only the flowing request chips for about 1.5 s. Every scene has a hero prop, captions sit at y 1215 above the host, every number is labelled "example", and the right 110 px of the lower half is clear.

## Checks
- **Duration:** 97.1 s (1080×1920, 30 fps, AAC audio). The last word ends at 95.93 s, so the tail is 1.2 s (TTS_TAIL 1.0).
- **Loudness:** −15.6 LUFS integrated (ebur128).
- **Black frames:** none (`blackdetect` d=0.1, pix_th=0.1).
- **Whisper (small.en):** 237 words from the final mix and 237 from the voice alone.
- **Contact sheet:** reviewed after the re-render; every scene is live.
- **Cover:** the hook "SERVERS / ALL GREEN. / PLAYERS / STUCK" (the last line yellow on a red block), the "OBSERVABILITY" kicker and the Lottie host. No numbers, so no source line. The whole hook sits inside the 3:4 crop and is readable at 120 px wide.
- **Publish dry runs:** both scripts stop at the missing IG/YT secrets in this session (expected; the Actions workflow dry-runs again before posting). Parsers checked by hand: Instagram caption block found (1,014 characters, line 1 = 100), YouTube title 52 characters, description 875 characters, no `<` or `>`. X main post 275 characters.
- **Build note:** my first full render was cut off by my own background time limit in this session (not a pipeline error); the rerun completed normally.
- **Marked ready:** yes (`READY-TO-PUBLISH`).
