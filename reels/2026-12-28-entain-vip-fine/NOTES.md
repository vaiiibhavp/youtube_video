# NOTES: 2026-12-28-entain-vip-fine

**Title idea:** "A$57M in. Then a fine of A$185M." How chasing high-risk revenue backfired on Entain (Ladbrokes, Neds) in Australia: A$11B+ through loosely checked deposit channels, 17 high-risk customers worth ≈ A$57M in estimated revenue, a charged customer reported to AUSTRAC and then made an affiliate (almost A$650K in commissions), and a A$185M penalty plus A$7.35M costs.

**Market: Australia (creator request)**. Australia isn't in the rotation list; this was the creator's own topic and brief (18 Dec 2026), so the rotation is unchanged. Not UK-anchored.

**File:** `reels/2026-12-28-entain-vip-fine/2026-12-28-entain-vip-fine.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`. Dated 28 Dec because 8–27 Dec are taken.

**Topic source:** **requested by the creator** (pasted brief, 18 Dec 2026). Not a sheet row and not a scheduled news day. **Not marked READY-TO-PUBLISH**: as with the 23 and 25 Dec creator-requested reels, the creator approves before it's posted. The next scheduled run's rotation: topic-sheet day, row 12.

**Changes from the brief (sourcing):** dropped two details I couldn't confirm in two sources: the affiliate logging into referred players' accounts (one outlet only; not in AUSTRAC's release), and a Brendan Thomas quote about affiliates/partners (no such quote found). "VIP" isn't used in the voice-over; the sources say "high-risk customers". All other figures in the brief are confirmed (FACTS.md).

**Style:** `templates/paper-cut` with the creator's Lottie host (CLAUDE.md default). Kit and helpers copied from the 27 Dec reel; story and scenes new. One prop builds across the reel: a four-step board (MONEY IN → 17 RISKY → AFFILIATE → THE FINE), greyed with "?" in the promise and lit one box at a time. **No other characters:** customers and the affiliate are account cards with grey placeholder circles; AUSTRAC, Entain and the court are panels/courthouses; no logos (Ladbrokes and Neds appear as plain text).

**Setup:** toolchain already installed this session (setup.sh ran cleanly on 17 Dec).

## Script (~240 words, our own wording)
1. The fine was over triple the revenue. A$185 million, against A$57 *million.*
2. In sixty seconds: the money, the affiliate, and the *math.*
3. Entain runs the Ladbrokes and Neds betting brands in Australia. The financial crime watchdog, AUSTRAC, took it to *court.*
4. Step one: the money. From 2019 to mid-2024, more than A$11 billion came in through its deposit *channels,* while its anti-money laundering program had gaps.
5. Over twenty ways to deposit, including cash paid by QR code at newsagents, without proper checks on *who* paid.
6. Step two: seventeen high-risk *customers.* They deposited over A$152 million, withdrew over A$105 million, and turned over about A$580 *million.*
7. And the estimated revenue Entain made from them? About A$57 *million.*
8. *(1 s pause: the turn)* Then the worst case. Entain knew one customer was charged over a shooting, a robbery and gang *membership.*
9. It even warned AUSTRAC he might be betting with crime money. Then it made him an *affiliate.*
10. His job: bring in new players. His commissions: almost A$650,000.
11. The court found Entain kept some risky customers for months or years, despite knowing the *risks.*
12. *(1 s pause: the verdict)* So about A$57 million in revenue, then a A$185 million *fine.* More than three times over.
13. Asked where your deposit money comes from? This is why. Should affiliates face the same checks? Tell me *below.*
14. A$57 million in. Then came the *fine.*

SAY rules: amounts spelled out ("fifty-seven million dollars", "a hundred and eighty-five million"), AUSTRAC → "Oss-trak", years spoken, QR → "Q R", and Entain with a phoneme override (`/ɛntˈeɪn/`). Voice am_fenrir at 1.05×, TTS_GAP 0.6.

**Voice check (asr.py "heard"):** all numbers and words heard correctly. Whisper writes Entain as "Intane"/"in Tain" (it doesn't know the brand; the audio says en-TAIN) and AUSTRAC as "Ostrak" (the right sound). Fixes made: the first hook took 3.9 s for its first sentence and the promise ended at 15 s, so lines 1–2 were rewritten; "Entain's" at the start of a line was heard as "contains", so line 7 was reworded.

### Hook check
- **Candidates:**
  1. *Shock number:* "The fine was over triple the revenue. A$185 million, against A$57 million." ← **chosen**
  2. *Curiosity gap:* "They reported a customer to the regulator. Then hired him as an affiliate."
  3. *Shock number (long):* "Seventeen risky customers made Entain about A$57 million. The fine? A$185 million." (first sentence ended at 3.9 s: too slow)
- **Chosen:** #1. First sentence 7 words, ends at **1.66 s**. It opens the loop "how can a fine be three times the revenue?", which the steps and the verdict pay off.
- **Lines 1–2:** "The fine was over triple the revenue. A$185 million, against A$57 million." / "In sixty seconds: the money, the affiliate, and the math." Promise ends at **9.30 s**. By then the viewer has seen the revenue and fine stacks grow, a "3X+" seal, the four greyed "?" steps, and the three cards (A$, ?, 3X).
- **Frame 0:** headline "THE FINE: OVER 3X / THE REVENUE.", two labelled stacks (A$57M revenue, A$185M fine) already on screen and growing in the first second.

### Ending check
- **Verdict** (after 1 s pause): "So about A$57 million in revenue, then a A$185 million fine. More than three times over." (16 words) Calls back to the hook numbers; scales tip toward the fine and wobble while spoken.
- **CTA** (19 words): "Asked where your deposit money comes from? This is why. Should affiliates face the same checks? Tell me below." For players (end users); on screen a source-of-funds phone prompt (labelled example), a "THIS IS WHY" chip and a "SAME CHECKS FOR AFFILIATES?" bubble.
- **Loop line** (7 words): "A$57 million in. Then came the fine." Echoes the hook.
- No new facts in the ending.

## Sources
See `projects/2026-12-28-entain-vip-fine/FACTS.md`: AUSTRAC's statement and the judgment as quoted by AML Intelligence, Gaming Intelligence, Gaming.net, Icon Era and Truth Technologies. AUSTRAC's own page refused automated access, so the AUSTRAC release is cited but was read via those outlets.

## Claims to double-check
- AUSTRAC's release was not readable from here; its wording is taken from AML Intelligence and Gaming Intelligence, which quote it directly.
- "More than three times" is arithmetic (185 ÷ 57 ≈ 3.2), not a regulator's phrase.
- The verdict compares the penalty with the 17 customers' estimated gross revenue. The penalty covers all the admitted contraventions, not only those customers, so the verdict is worded as a comparison ("A$57 million in revenue, then a A$185 million fine"), not as cause and effect.

## Stills review (one fix pass)
Fixed: the "×" glyph doesn't exist in Anton (now "3X"); scene 7's charge strips overlapped (now stacked); "Entain knew" moved clear of the strips; a bell moved out of the right 110 px; a missing `bell` helper added.

## Contact sheet review
The first full render showed the A$11B and A$650K counters reading "A$0B+" / "A$0K" before they counted up; both now show the real figure (faint until spoken) and pop on the word. The verdict was also reworded before the final render ("led to" → "then"), so it compares rather than implies cause and effect. Re-rendered.

## Render checks
- Duration 99.77 s (last word ≈ 98.6 s). Loudness −15.5 LUFS integrated. blackdetect: none.
- Whisper on the final mix: 223 words; voice alone: 223.
- Stills, contact sheet and cover (`cover.png`, `cover-grid-3x4.png`, readable at 120 px) reviewed.
- **Not marked READY-TO-PUBLISH**, pending the creator's approval (creator-requested topic).
