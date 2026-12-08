# NOTES — 2026-12-12-slot-stopwatch

**Title idea:** "1.97 seconds. Who was timing it?" A slot supplier checked spin speed with a manual stopwatch, and what that teaches about integrating a new game provider without building up operational debt, in about 99 seconds.

**File:** `reels/2026-12-12-slot-stopwatch/2026-12-12-slot-stopwatch.mp4`. It is 1080×1920 at 30 fps and 99.0 s long. The last word ends at 97.8 s, so the tail is 1.2 s. Integrated loudness is −15.7 LUFS, and `blackdetect` found no black frames. Whisper (small.en) recovered 216 words from the final mix and 216 from the voice alone. The contact sheet is `contact-sheet.jpg`, and the cover is `cover.png` + `cover-grid-3x4.png`. The post copy is in `POSTS.md`.

**Topic source:** a **topic-sheet day**. The last reel (11 Dec, Spain/Kalshi) was a news day, and its notes queued **row 7**: "How to integrate a new game provider without creating operational debt" (API contracts, certification, versioning, error handling, monitoring, settlement reconciliation). **Please mark row 7 Done** in the sheet; this session can only read it. The next sheet day should take **row 8** ("Why account takeover is a growing risk for operators"), and the next run is a news day. The reel is dated 12 Dec because 8–11 Dec are taken. The publish workflow still picks it up on 9 Dec, because the date is inside its window.

**Anchor story:** the UK Gambling Commission's 25 Jun 2026 settlement with Stakelogic BV. It isn't new news; it's used as the evidence for an evergreen explainer, like the 10 Dec reel.

**Style note:** the scheduled prompt says `templates/light-window`, but CLAUDE.md (the source of truth it points to) makes `templates/night-glow` the creator's default from 6 Dec, and every reel since uses it. I used night-glow. The drawing kit is reused from the 11 Dec reel; the scenes, cues, sound events and cover text are new.

**Setup:** `sh setup.sh` ran clean, with no fixes needed. One build note: my first `build.sh` run was killed by this session's own 10-minute background limit partway through rendering. A re-run with a longer limit completed (the render takes about 10 minutes). Nothing in the repo was changed for this.

## Script (213 words, our own wording)
1. *1.97 seconds.* That's how fast one slot spun in Britain. The legal minimum is 2.5 seconds.
2. Britain's Gambling Commission says the supplier, Stakelogic, checked spin speed with a manual *stopwatch.*
3. It agreed to pay £122,835. And its games were live on British casino *sites.*
4. Plug in a new game provider, and its shortcuts become your *debt.* Here's how to avoid that.
5. Step one: a written API *contract.* Every bet, win and refund gets a fixed format.
6. Every call carries a unique ID, so a retry never pays *twice.*
7. Step two: certification. Record exactly which game *version* was tested, and block any other.
8. *(1 s pause: the turn)* But a test is a snapshot. Live games still need *watching.*
9. When Stakelogic re-tested its British games, 15 more were too fast. Some by just *milliseconds.*
10. So measure from real logs: spin times, error rates and provider uptime, with *alerts.*
11. Plan for failure. If a provider times out mid-round, the bet must settle or refund, never just *vanish.*
12. And reconcile daily. Your wallet's totals should match the provider's report, to the *penny.*
13. *(1 s pause: the verdict)* So 1.97 seconds got past a stopwatch. Contracts, tests and live checks catch what eyes *miss.*
14. Play slots online? Use a licensed site, and *send* this to a friend who integrates casino games.
15. 1.97 seconds. Who was *timing* it?

The voice is Kokoro am_fenrir at 0.95×, with TTS_LEAD 0.4 s (down from 0.6) so the first sentence lands inside 2 s. SAY rules: "one point nine seven seconds", "two and a half seconds", the £ amount in words, "Stake-logic", "A P I", "I D", "fifteen".

**Voice check (asr.py "heard" lines):** one regeneration.
- In the first take, Whisper dropped "The legal minimum is two point five" from line 1, so I changed it to "two and a half seconds". It's now heard in full.
- "Bets, wins and refunds" was heard as "Bats wins…", so I reworded it to "Every bet, win and refund". It's now heard correctly.
- Stakelogic is heard as "stake logic" / "Steak Logic", which is how the company name sounds. Every number is heard as written (1.97, £122,835, 15).

### Hook check
- **Candidates:**
  1. *Shock number:* "1.97 seconds. That's how fast one slot spun in Britain. The legal minimum is 2.5 seconds." ← **chosen**
  2. *Curiosity gap:* "A manual stopwatch cost one slot supplier £122,835."
  3. *Myth vs fact:* "You think every licensed slot is checked live. 16 ran too fast."
- **Chosen:** #1. The first spoken sentence is "1.97 seconds." (2 words). It starts at 0.4 s and ends at 1.94 s, and the full hook ends at about 6.9 s. It opens the loop "how did nobody notice?", which line 2 answers (a manual stopwatch) and the turn generalises (a test is a snapshot; live games need watching). The verdict closes it ("1.97 seconds got past a stopwatch").
- **Frame 0:** the headline "1.97 seconds. / Legal minimum: 2.5." is fully visible, with a slot card already spinning, a spin-gap meter filling toward the dashed 2.5 s line, a huge amber "1.97s", 1.97 s vs 2.5 s comparison bars and the SOURCE tag.

### Ending check
- **Verdict** (line 13, after a 1 s pause, 16 words): "So 1.97 seconds got past a stopwatch. Contracts, tests and live checks catch what eyes miss." It calls back to the hook's number, adds no new facts, and says what fixes it. On screen, a running stopwatch reading "1.97s" is struck out while a checks card ticks "contract", "tests" and "live checks" in sync with the words, with a moving scan line.
- **CTA** (line 14, 17 words): the player action is "Use a licensed site". The engagement ask is "send this to a friend who integrates casino games". The card has a "Licensed site?" toggle switching on, two check items, the 18+ line and the chip "↗ SEND TO A FRIEND WHO INTEGRATES GAMES".
- **Loop line** (line 15, 6 words): "1.97 seconds. Who was timing it?" It flows straight back into "1.97 seconds. That's how fast…".
- End card: the takeaway "1.97 seconds. / Who was timing it?" plus "Follow for one of these every day". TTS_TAIL = 1.0 s (the real tail is 1.2 s).

## Sources
See `projects/2026-12-12-slot-stopwatch/FACTS.md` (6 claims, each with ≥ 2 sources):
- UK Gambling Commission news, 25 Jun 2026: https://www.gamblingcommission.gov.uk/news/article/stakelogic-bv-to-pay-gbp122-835-for-running-slots-too-fast
- UKGC public statement: https://www.gamblingcommission.gov.uk/public-register/public-statement/detail/stakelogic-bv-public-statement
- iGaming Business, 25 Jun 2026: https://igamingbusiness.com/legal-compliance/stakelogic-bv-penalty-slot-game-timing-breaches/
- TheLines: https://www.thelines.com/uk/legal-betting/stakelogic-fined-122835-for-making-their-slot-games-too-fast/

## Claims to double-check before posting
- "£122,835" is a settlement paid "in lieu of a financial penalty", not a fine. The script says "agreed to pay", and the posts say "agreed to pay" or "settlement".
- "Live on British casino sites": the UKGC says "several licensed operators" (not named); TheLines says "UK casinos and gaming sites". No operator is named in the video.
- "Many by 42 ms or less" comes from the UKGC ("42 milliseconds or below") and iGB ("under 0.042 seconds"). TheLines phrases it as "around 0.042 seconds" for the majority.
- The stopwatch reading in scene 2 is labelled "BY HAND · EXAMPLE". The API calls, transaction IDs, £20 win, wallet balance, build versions and fingerprints, monitor values (error rate 0.2%, uptime 99.9%), the £2 bet and the reconciliation ledger (£184.45) are all labelled examples.
- I deliberately left out the UK test-house pre-release rule. Only Gambling Commission pages confirmed it this session, so the script says only "record exactly which game version was tested".

## Style
`templates/night-glow` (the default). New scenes:
- a spinning three-reel slot with a 1.97 s gap meter and a dashed 2.5 s legal line, comparison bars and a TOO FAST stamp
- a regulator-finding card ("manual stopwatch") with a hand stopwatch and the quote "open to significant inaccuracy"
- a £122,835 counter, with the supplier feeding three unnamed licensed UK casino sites
- a debt meter filling as four shortcuts drop in
- an API contract card (POST /bet, /win, /refund)
- a duplicate retry ignored by its unique ID (×1)
- version lock: a tested build LIVE and an untested build BLOCKED
- a snapshot vs live chart (the turn)
- a 16-tile game grid with +15 TOO FAST and a 0.001–0.675 s card
- a live spin-gap monitor that fires an alert
- the timeout → settle / refund flow, with "vanish" struck out
- a wallet vs provider-report reconciliation with "Δ £0.00" and a MATCH stamp
- the stopwatch-vs-checks verdict, the licensed-site CTA, and the end card

## Review
- **Stills review (one pass):** I shrank node titles that overflowed their cards, stopped the DUPLICATE tag covering the retry row, moved the BLOCKED and MATCH stamps off text, moved the "≠" off the snapshot card, moved the monitor's 2.5 s label out from behind the bars, and labelled the hand-stopwatch reading as an example.
- **Contact sheet and cover:** every scene has a live visual with captions in place and no clipped text. The few sparse frames on the sheet are scene starts, where elements are still popping in. The cover uses "Slot too fast. / Timed by hand." with the 1.97s stat (UKGC, 25 Jun 2026), and the headline and stat sit inside the 3:4 grid crop.
- **Publish dry runs:** not run here, because the IG/YT secrets aren't set in this build environment (both scripts stop at the missing-secret check). The Actions workflow dry-runs before posting.
