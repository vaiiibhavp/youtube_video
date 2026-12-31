# NOTES: 2027-01-13-coinbase-fake-deposits

**Title idea:** "The money never arrived. Coinbase paid out $87.5 million anyway." The fake-deposit trick, explained with a mailbox.

**Market: US (Coinbase, a US crypto exchange)**. A news day (the last scheduled reel, 12 Jan, was topic-sheet row 18). The previous news reels were Global (online poker), Chile and Nigeria; the last US one was 5 Jan.

**File:** `reels/2027-01-13-coinbase-fake-deposits/2027-01-13-coinbase-fake-deposits.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** Coinbase's incident report of 29 Dec 2026, covered 30 Dec. **No sheet row to mark Done today** (row 18 is still "Not done" in the sheet, as are all the others). The next scheduled run is a sheet day, but **the sheet has no unused rows left**: without new topics it will use a news story. This reel is dated 13 Jan 2027 because the dates up to 12 Jan are taken (this run fired 31 Dec, 22:31 UTC = 1 Jan in the schedule's time zone).

**Passed over:** Bittensor's 30 Dec exploit (no post-mortem yet, loss figures disagree), Australia's 1 Jan blocking rules (guidance dates from November), France's 1 Jan loss limits (implementing decree not found).

**Style:** `templates/paper-cut` v2, no character. The scheduled prompt still says light-window; CLAUDE.md is the source of truth, as on earlier runs. New prop: `mbox` (a numbered mailbox = a token account).

**Setup:** `sh setup.sh` ran cleanly. The v2 kit was carried over from the 12 Jan project. Frames were rendered in frame-aligned parts with `CPU_RASTER=1`, then joined with the same colour and loudness settings as `build.sh`.

**Music:** synthesised score in `tools/mix.py`, C minor at 88 BPM, bed -30.1 dBFS RMS after ducking (~8 dB under the voice). Curious walk through the trick, low and circling on the turn and the clock, E-flat major lift on the fix, the customers answer and the CTA, one resolving chord on the end card. 0.5 s fade-in; 0.7 s silence before the turn and the verdict.

## Script (our own wording)
1. The money never *arrived.* Coinbase paid out 87.5 million dollars *anyway.*
2. Here's the *trick,* the missing *check,* and whether customers lost *money.*
3. It happened on Christmas *Day.* Attackers tried 298 fake *deposits,* through 54 *accounts.* All on Solana, a popular *blockchain.*
4. On Solana, tokens sit in small *accounts.* Picture a numbered *mailbox,* with the owner's name on the *front.*
5. The attacker takes an empty *box,* and puts Coinbase's name on *it.* Then, in one single *transaction,* the box closes, reopens under the attacker's *name,* and real tokens drop *in.*
6. Coinbase's software saw tokens land in a box it *knew.* It checked the *number.* It didn't check the *name.* So it credited the *deposit.*
7. *(1 s pause)* But the tokens never left the *attacker.* So they could go round *again.* Security firm SlowMist says about 409,000 dollars was reused, over and *over.*
8. Coinbase's alarm caught it after eight *minutes.* The last fake credit came at minute *34.*
9. The *fix* is one question. Before you add the money, ask who owns the box *now.* Any site that takes Solana deposits needs that *check.* Crypto casinos *included.*
10. So did customers lose *money?* Coinbase says *no.* It lost its own company *cash.* Nobody broke into its *systems,* and the bug is *fixed.*
11. *(1 s pause)* So the blockchain worked *fine.* Coinbase checked the number, and not the *name.*
12. Know someone who keeps crypto on an *exchange?* *Send* them this. Eight minutes to the alarm. Fast, or *slow?* Tell me *below.*
13. The money never arrived. It still went *out.*

Voice: **am_michael** at 1.05x, gap 0.5 s, tail 1.0 s. SAY rules spell out the numbers and "Slow Mist".

**Voice check (asr.py "heard"):** every line heard correctly.

### Hook check
- **Candidates:**
  1. *Curiosity gap:* "The money never arrived. Coinbase paid out 87.5 million dollars anyway." <- **chosen**
  2. *Shock number:* "298 fake deposits just cost Coinbase 87.5 million dollars."
  3. *Direct "you" stake:* "Coinbase was hacked on Christmas Day. Was your money touched?"
- **Chosen:** #1. First sentence 4 words, ends at **1.4 s**; the whole hook is 11 words and ends at **5.4 s**.
- **Lines 1-2:** "The money never arrived. Coinbase paid out 87.5 million dollars anyway." / "Here's the trick, the missing check, and whether customers lost money." The promise ends at **9.8 s**.
- **Frame 0:** headline "THE MONEY NEVER CAME. / $87.5M WENT OUT.", a $0 "money in" card, and coins already falling out of Coinbase into a huge $87.5M.

### Ending check
- **Verdict** (two short sentences, 13 words): "So the blockchain worked fine. Coinbase checked the number, and not the name." Answers the hook, no new facts.
- **CTA** (22 words): send it to someone who keeps crypto on an exchange, plus "Eight minutes to the alarm. Fast, or slow? Tell me below." On screen: a ready-to-forward message, a SEND TO A FRIEND chip and FAST? / SLOW? chips.
- **Loop line** (8 words): "The money never arrived. It still went out."
- **End card:** a "$87.5M / READ THE NAME" seal and "Follow for one of these every day".

## Sources
See `projects/2027-01-13-coinbase-fake-deposits/FACTS.md`. Coinbase (via outlets quoting it), CoinDesk, Decrypt, CCN, FinanceFeeds, The Cryptonomist, BlockchainReporter, SlowMist (via ChainCatcher and TokenPost).

## Claims to double-check
- **Coinbase's own post was not read directly** (it blocks automated access). Its wording comes from several outlets that quote it and agree with each other. Worth opening once: https://www.coinbase.com/blog/update-on-our-december-25-2026-incident
- **$409,000** has one origin, SlowMist, and is attributed by name. SlowMist also gives a longer attack time (66 minutes) than Coinbase (34); the reel uses Coinbase's.
- **298 is the number tried,** not the number that worked. 42 were stopped before crediting.
- **"Not touched", "no break-in", "fixed"** are Coinbase's statements and are introduced as such.
- **Crypto casinos** are our own application of the lesson. No casino is reported as affected.
- **Box 77, the $1,000 balance and the loop count** are examples, labelled on screen.

## Review
- **Stills, two passes** (63 frames, then 24). Fixes: coins hiding the MONEY OUT label, labels touching their stamps in the customers list, the lens cutting through the name, an idle opening on the trick scene, an empty lower half at the start of the CTA.
- **Render:** the first render had a fault the stills didn't show: a missing canvas restore in scene 2 blanked the picture from about 6 s to 26 s. The freeze check caught it. Fixed, re-rendered, and all scenes now checked for the same fault.
- **Final file:** **104.4 s** (about 1.2 s after the last word); **-15.4 LUFS**; **no black frames**; no still stretch over 1 s; 3,132 frames. Frames around the new joins match. Whisper recovers **247 words** on the final mix and 247 on the voice alone.
- **Contact sheet and cover:** reviewed. The hook is inside the 3:4 crop and reads at 120 px wide.
- **Publish dry runs:** the Instagram and YouTube secrets aren't set in this session, so both scripts stop before checking anything. **The publish workflow's secrets were also empty in its 31 Dec runs, so the 11:07 IST run will skip this reel unless they are added** (Settings -> Secrets and variables -> Actions).
