# NOTES: 2027-01-02-argentina-no-credit-bets

**Title idea:** "Argentina banned credit card bets." Argentina's national online-betting law (Ley 27.834) took effect on 22 Dec 2026: five rules it puts on every online betting app (money: debit or funded wallet only, capped at the bank's ATM limit, no benefit accounts; a face check against the national ID registry at sign-up, every session and payout; no ads, shirt sponsors, influencers or welcome bonuses; sessions that close automatically; a national self-exclusion register), and the gap: the session limits aren't written yet (120 days for the rules). Plus enforcement (court-ordered blocking, the central bank stopping payments) and provinces only invited to adhere.

**Market: Latin America (Argentina, national law)**

**File:** `reels/2027-01-02-argentina-no-credit-bets/2027-01-02-argentina-no-credit-bets.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **news day**. The last scheduled reel (1 Jan, ten brands) was a topic-sheet day (row 13), so the rotation goes to news. **No sheet row to mark Done today.** The next scheduled run is a sheet day: **row 14** ("Cybersecurity across the iGaming supplier chain"). It's dated 2 Jan 2027 because 8 Dec–1 Jan are taken (this run fired 21 Dec, 22:31 UTC = 22 Dec in the schedule's time zone). The story is from the last 48 hours: published in the Boletín Oficial on Monday 21 Dec, in force Tuesday 22 Dec.

**Market choice:** the last three reels were n/a (1 Jan, tech explainer), US (31 Dec) and n/a (30 Dec). The last market-tagged reels were US (31 Dec, 27 Dec) and Latin America (24 Dec, Brazil), so I looked at Africa and Latin America. Africa: nothing from Kenya, Nigeria, South Africa or Ghana in the last 48 hours met the two-source bar (results were mid-2026 background). Latin America: Peru's 1% per-bet tax (in force since 24 Nov) is old; Brazil's 5,209-domain blocking request dates from September; Brazil's Portaria SPA/MF 3.715 (15 Feb 2027 deadline) is a follow-up to the 24 Dec reel. Argentina's national law, published 21 Dec and in force 22 Dec, is fresh, national, and fully checkable against the official gazette. Not UK-anchored. It's different from the 18 Dec reel (Buenos Aires *province's* law, not yet in force then): this is the national law, in force, and the angle is the money (credit-card ban, ATM-limit cap) plus the gap.

**Style:** `templates/paper-cut` with the creator's Lottie host (`film/host.js`), as `CLAUDE.md` says (the default since 10 Dec). The scheduled-task prompt still says light-window; I followed CLAUDE.md as the source of truth, as the 14 Dec–1 Jan runs did. Paper kit (strips, seals, stamps, step badges, captions, host lip-sync) copied from the 1 Jan reel; story and every scene are new: a cashier phone where a CREDIT card is crossed out and stamped BANNED → LEY 27.834 "IN FORCE" + five rule boxes (MONEY / FACE / ADS / CLOCK / REGISTER, step badges) + a dashed "+1 GAP" box → credit ✗ / debit ✓ / wallet ✓ and a per-day bar stopping at "your bank's ATM limit" → a benefits bank account blocked from a bet app → a phone face scan (grey placeholder circle) matched to a NATIONAL ID registry, with SIGN-UP / EVERY SESSION / PAYOUT checkpoints → a shirt sponsor, an influencer post and a welcome-bonus coupon each crossed out → a clock, a session bar, an auto-close switch and a "take a break?" reminder (example) → a self-exclusion register locking four sites → (rose) a rules page with blank "max session / break after / agency in charge" fields and a "120 DAYS" calendar → a court order stamping an unlicensed site BLOCKED and the central bank cutting the payment arrow → the national law sending envelopes to province tiles with "?" ("invited, not forced") → (rose) verdict: CARD BAN "LIVE" vs THE CLOCK "being written" with a moving pencil → CTA checklist + "SEND TO A FRIEND" chip → terracotta end card. **No other characters:** the person is an account card with a grey placeholder circle; the influencer is a phone post with a grey avatar circle.

**Setup:** `sh setup.sh` ran cleanly; nothing to fix.

## Script (~200 words, our own wording)
1. Argentina banned credit card *bets.*
2. A new national law is now in force. Five rules for every online betting app, and one big *gap.*
3. Rule one, the *money.* Debit cards or wallets with real funds only, capped each day at your bank's ATM *limit.*
4. And no bets from accounts set up to pay social *benefits.*
5. Rule two, your *face.* Apps must match it to the national ID registry at sign-up, at the start of every session, and before any *payout.*
6. Rule three, the *ads.* No shirt sponsors, no influencer posts, and no welcome *bonuses.*
7. Rule four, the *clock.* Sessions must close automatically, with reminders to take a *break.*
8. Rule five, a national self-exclusion *register.* Once you sign up, every platform must keep you *out.*
9. *(1 s pause: the turn)* Here's the gap. The law doesn't say how long a session can last. The government has a hundred and twenty days to write those *rules.*
10. Illegal sites? A judge can order them blocked, and the central bank must stop payments to *them.*
11. And the provinces are invited to sign up, not forced to.
12. *(1 s pause: the verdict)* So the card ban is real now. How strict the clock gets is still being *written.*
13. Betting in Argentina? Check which card your account uses, and *send* this to the friend who bets on every match.
14. No credit card. Not in *Argentina.*

Voice: **am_michael** at 1.0×, `TTS_LEAD=0.0`, `TTS_GAP=0.6`, `TTS_TAIL=1.0`. SAY rule: "ATM" → "A T M".

**Voice check (asr.py "heard"):** take 1 heard "batting" for "betting" in line 4 ("no betting from accounts") → rewritten "no bets from accounts", heard correctly. Hook rewrite for timing: "Argentina just banned credit cards from online betting." ended at 3.4 s → "Argentina banned credit card bets." ends **2.14 s** (with "online" moved into line 2). Line 8 was rewritten after fact-checking (see Claims), and re-voiced; all 14 lines are heard correctly (Whisper writes "120 days", "a TM limit", "self -exclusion": formatting only).

### Hook check
- **Candidates:**
  1. *Shock fact:* "Argentina banned credit card bets." ← **chosen**
  2. *Direct "you" stake:* "Bet online in Argentina? Your face is now the login."
  3. *Curiosity gap:* "One new law puts five checks on every Argentine betting app."
- **Chosen:** #1. 5 words; the first sentence ends at **2.14 s**. It opens a loop (what else changed, and what's missing?) that the five rules and the turn ("the law doesn't say how long a session can last") pay off.
- **Lines 1–2:** "Argentina banned credit card bets." / "A new national law is now in force. Five rules for every online betting app, and one big gap." The promise ends at **9.43 s** (≤ 10 s). By then the viewer has seen the credit card crossed out and stamped BANNED, the LEY 27.834 page stamped IN FORCE, the five rule boxes light up one by one, and the red dashed "+1 GAP" box.
- **Frame 0:** headline "ARGENTINA BANNED / CREDIT CARD BETS." over a cashier phone (credit card / debit card / wallet) with a blue CREDIT card already sliding toward it along a moving dashed arrow, and the SOURCE strip.

### Ending check
- **Verdict** (line 12, after a 1 s pause, 15 words): "So the card ban is real now. How strict the clock gets is still being written." It answers the hook (the ban is real) and the promise's gap (the clock). No new facts. On screen: CARD BAN card with a "LIVE" stamp and THE CLOCK card with a ticking clock and a pencil that keeps writing lines.
- **CTA** (line 13, 20 words): action "Check which card your account uses" (for players; credit cards are now barred); ask "send this to the friend who bets on every match". On screen: a "CHECK YOUR ACCOUNT" checklist (which card is saved? / credit card: not allowed / debit or wallet: daily cap), a yellow "↗ SEND TO A FRIEND" chip and the 18+ line. Host shows "?" on "Betting in Argentina?" (and on "Illegal sites?").
- **Loop line** (line 14, 6 words): "No credit card. Not in Argentina." Flows back into "Argentina banned credit card bets."
- **End card:** a red "NO CREDIT / NOT IN ARGENTINA" seal, a debit card, sparks and "Follow for one of these every day", on terracotta. The video ends 1.0 s after the last word.

## Sources
See `projects/2027-01-02-argentina-no-credit-bets/FACTS.md`. Primary: Ley 27.834 in the Boletín Oficial (21 Dec 2026, aviso 352069). Second sources: Diario Río Negro and El Argentino (both 21 Dec 2026); Alerta Digital, Sitio Andino and Derecho en Zapatillas for single points.

## Claims to double-check
- **Cut:** the first draft of line 8 said family members can ask to add someone and "a judge gets the case" if they refuse. The law (art. 27) says so, but no second outlet mentioned the judge, so it was replaced with "Once you sign up, every platform must keep you out" (art. 26; Alerta Digital, Derecho en Zapatillas).
- "Argentina banned credit card bets": the law bans credit cards on **online** gaming platforms (art. 31). The hook doesn't say "online"; line 2 and the kicker ("ARGENTINA · ONLINE BETTING") do.
- "The government has a hundred and twenty days to write those rules": art. 53 (from entry into force). The session limits are set by the "autoridad de aplicación", which the Executive still has to name (art. 7).
- "The law doesn't say how long a session can last": correct for the national law. (The separate Buenos Aires province law in the 18 Dec reel did set 60 / 180 minutes.)
- No English-language trade outlet had covered the law at build time; two Argentine newspapers are the second sources.
- The "Time spent: 1 h 12 min" reminder is labelled example; the province envelopes are an illustration, not a count.

## Review
- **Stills review (one pass, before the full render):** 15 stills, one per scene plus the hook's end. Fixes: the "120 days" calendar counted down (119, 118…), which implied a live countdown; it now shows a fixed "120 DAYS" (and its "example" tag was removed). In the illegal-sites scene the payment arrow pointed at empty space; it now runs wallet → CENTRAL BANK → the blocked site, and is cut with a red cross on "stop". After the line-8 rewrite, the register scene was redrawn (YOU → NATIONAL REGISTER → four sites turning red, "KEPT OUT") and re-checked in stills. Headlines fit in two lines; nothing in the right 110 px of the lower half.
- **Cover:** hook "Argentina: / no credit / card bets" (last line yellow on red) + a "120 days to write the rules" seal (art. 53; the label was shortened from "the session rules" to match the law's wording). The hook is inside the 3:4 crop and reads at 120 px wide.
- **Render (`build.sh`):** finished cleanly. Duration **90.8 s** (last word ~89.4 s, 1.0 s tail); loudness **−15.2 LUFS** integrated; **no black frames** (`blackdetect d=0.1 pix_th=0.1`); Whisper (small.en) recovers **218 words** on the final mix and 219 on the voice alone.
- **Contact sheet:** reviewed. Some tiles land on a scene's first moment, where panels wait for their spoken word at reduced opacity (promise, money, verdict's clock card), so they look faint; the scenes themselves are full (checked in stills).
- **Publish dry runs:** the IG/YT secrets aren't set in this build session, so both scripts stop before posting anything ("must be set"). Copy checked by hand against the parsers' rules: Instagram line 1 107 chars, 5 hashtags; YouTube title 58 chars, description has no `<` or `>`; X main post 276 chars. The real dry run happens in the 11:07 IST Actions workflow.
