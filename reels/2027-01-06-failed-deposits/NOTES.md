# NOTES: 2027-01-06-failed-deposits

**Title idea:** "Your deposit failed. The bank may never have seen it." The four places a deposit dies (cashier, your own risk engine, payment provider, bank), why a blind retry makes it worse, and the fixes that leave the fraud rules on.

**Market: n/a (tech explainer)**. No proof-point figure.

**File:** `reels/2027-01-06-failed-deposits/2027-01-06-failed-deposits.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **topic-sheet day** (the last scheduled reel, 5 Jan, was a news day). **Please mark row 15 Done** ("How to reduce failed deposits without weakening fraud controls"). Rows 1–14 still show "Not done" in the sheet too. The next scheduled run is a news day; the next sheet day is row 16 ("What happens when a game round is interrupted?"). It's dated 6 Jan 2027 because 8 Dec–5 Jan are taken (this run fired 24 Dec, 22:31 UTC = 25 Dec in the schedule's time zone).

**Overlap check:** 28 Nov walked through a deposit that works, 2 Dec covered local methods and routing by market, and 26 Dec covered monitoring. This one is about failures: who said no, and what to do next.

**Style:** `templates/paper-cut` v2 with the creator's Lottie host, as CLAUDE.md says. The scheduled prompt still says light-window; CLAUDE.md is the source of truth, as on earlier runs. One picture runs through the reel: a yellow deposit slip and the same four stops. New props: `glyph`, `stops`, `slipCard`, `bucket`, `finger`, `lens`, `field`. **No other characters.**

**Setup:** `sh setup.sh` ran cleanly. The frames were rendered in 4 frame-aligned parts at the same time, then joined, with the same colour and loudness settings as `build.sh`.

**Music:** synthesised score in `tools/mix.py`, A minor at 84 BPM, bed −30.0 dBFS RMS after ducking (~8 dB under the voice). Steady through the four stops, low and tense on the bucket and the blind retry, a major lift on the fixes, one resolving chord on the end card. 0.7 s silence before the turn and the verdict.

## Script (our own wording, 275 words)
1. Your deposit failed. The bank may *never* have seen it.
2. Four places a deposit dies, the retry that makes it worse, and a fix that keeps fraud *out.*
3. Place one, the *cashier.* A mistyped card number, or an expired date. Catch it while the player types, before anything is *sent.*
4. Place two, your own risk *engine.* It scores each deposit and blocks the risky ones. That no came from you, not the *bank.*
5. Place three, the payment *provider.* You send the deposit, and no answer comes back. That's a timeout. It isn't a no. It's a don't *know.*
6. Place four, the player's *bank.* Low funds means not *now.* A stolen card means *never.*
7. *(1 s pause)* Here's where it breaks. All four can land in one bucket, called *declined.* So the platform just tries *again.*
8. Retry a stolen card, and you can pay a *fee.* Retry a timeout blindly, and the player can pay *twice.*
9. Fix one. Give every failure a name and a *reason.* Then retry only what can *change.*
10. Fix two. After a timeout, resend with the same payment *ID.* The provider spots the repeat, and charges *once.* If it's down, send new deposits to a *backup.*
11. Fix three. If the bank asks for proof, don't show an error. Show the bank's *check,* like a fingerprint, then finish the *payment.*
12. And the fraud rules stay *on.* Find the good players each rule blocked, and tune that one *rule.*
13. *(1 s pause)* So don't loosen the checks. Find out who said no, and *why.*
14. Running a cashier? Save this for your next decline review. Where do most of your deposits die? Tell me *below.*
15. Deposit failed? Ask who said *no.*

Voice: **am_michael** at 1.0×, gap 0.6 s, tail 1.0 s. SAY rule: "ID" as "I D".

**Voice check (asr.py "heard"):** every line heard correctly on both takes. Take 2 only shortened line 2, so the promise ends inside 10 s.

### Hook check
- **Candidates:**
  1. *Curiosity gap:* "Your deposit failed. The bank may never have seen it." ← **chosen**
  2. *Counter-intuitive truth:* "Declined is one word for four different failures."
  3. *Failure moment:* "One timeout, one retry, and the player pays twice."
- **Chosen:** #1. First sentence 3 words, ends at **1.18 s**; the whole hook is 10 words and ends at **3.1 s**.
- **Lines 1–2:** "Your deposit failed. The bank may never have seen it." / "Four places a deposit dies, the retry that makes it worse, and a fix that keeps fraud out." The promise ends at **9.84 s**.
- **Frame 0:** headline "YOUR DEPOSIT FAILED. / DID THE BANK EVEN SEE IT?", a phone showing FAILED, and deposit slips falling through a hole before they reach the bank.

### Ending check
- **Verdict** (12 words): "So don't loosen the checks. Find out who said no, and why." Answers the hook, no new facts.
- **CTA** (20 words): save it for the next decline review, plus "Where do most of your deposits die? Tell me below." On screen: a 5-point checklist, a SAVE THIS chip and a "WHERE DO YOURS DIE?" chip.
- **Loop line** (6 words): "Deposit failed? Ask who said no." Flows back into the hook.
- **End card:** a "WHO SAID NO?" seal and "Follow for one of these every day".

## Sources
See `projects/2027-01-06-failed-deposits/FACTS.md`. Stripe, Adyen, PayPal, Checkout.com, Worldline and DZone.

## Claims to double-check
- **"You can pay a fee"** for retrying a stolen card: PayPal and Adyen both describe Visa's rule. Mastercard works differently (investigation rather than a per-try fee), so the script says "can" and names no network.
- **"Resend with the same payment ID"** only protects against a double charge at the same provider. The backup is for new deposits only, and the screen says so.
- **"Tune that one rule"** is standard fraud practice, but the source is one vendor (Stripe). No figure depends on it.
- **Not used:** Visa's cap on soft-decline retries (sources say 15 or 20 in 30 days).

## Review
- **Stills, two passes** (45 frames each, three per scene). Pass 1 fixes: the hole in the hook was hidden, labels overlapped on the card form, the BLOCKED stamp was hard to read, the first half of the risk scene was thin, and crosses covered box names. Pass 2 fixes: one overlapping label in the hook, the fraud-rule switches briefly showed OFF (they now start ON), and the cover hook was made bigger. Changed frames were checked again.
- **Render:** **109.1 s** (last word 107.9 s); **−15.6 LUFS**; **no black frames**; 3,272 frames (about 90 minutes to render). Frames around the three joins match. Whisper recovers **275 words** on the final mix and 275 on the voice alone. The script is 275 words, a little over the ~260 guide, but the length is inside 60–120 s.
- **Contact sheet and cover:** reviewed. The cover hook "Deposit / failed. / Who said / no?" is inside the 3:4 crop and reads at 120 px wide.
- **Publish dry runs:** the Instagram and YouTube secrets aren't set in this session, so nothing could be tested against the platforms. Checked by hand: IG line 1 66 chars, 5 hashtags; YT title 46 chars, no angle brackets; X post 237 chars. The real dry run happens in the 11:07 IST workflow.
