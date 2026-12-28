# NOTES: 2027-01-10-six-supplier-tests

**Title idea:** "43 minutes offline. Promise kept." Six tests to run on a supplier before you sign, and the sum a demo won't show.

**Market: n/a (tech explainer)**. The figures are uptime arithmetic, not market data.

**File:** `reels/2027-01-10-six-supplier-tests/2027-01-10-six-supplier-tests.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **topic-sheet day** (the last scheduled reel, 9 Jan, was news). **Please mark row 17 Done** ("How to evaluate a third-party iGaming integration"). Rows 1–16 still show "Not done" in the sheet too. The next scheduled run is a news day; the next sheet day is row 18 ("Why platform migrations fail, and how to reduce the risk"). It's dated 10 Jan 2027 because the dates up to 9 Jan are taken (this run fired 28 Dec, 22:32 UTC = 29 Dec in the schedule's time zone).

**Overlap check:** 26 Dec covered monitoring your own platform, 30 Dec hub versus direct, 4 Jan supplier security. This one is about testing a supplier before you sign, and about stacked uptime.

**Style:** `templates/paper-cut` v2, no character. The scheduled prompt still says light-window; CLAUDE.md is the source of truth, as on earlier runs. New props: `dial`, `rack`, `envelope`, `keyg`, `glyph`.

**Setup:** `sh setup.sh` ran cleanly. Frames were rendered in 4 frame-aligned parts at once, then joined with the same colour and loudness settings as `build.sh`. In the final check, Whisper couldn't open audio files directly (a PyAV version mismatch), so it was given decoded audio instead.

**Music:** synthesised score in `tools/mix.py`, A minor at 88 BPM, bed −30.2 dBFS RMS after ducking (~8 dB under the voice). A steady checklist walk, low and tense when one supplier fails, a C-major lift on the fix, one resolving chord on the end card. 0.5 s fade-in; 0.7 s silence before the turn and the verdict.

## Script (our own wording)
1. 43 minutes offline a *month.* And your supplier kept its *promise.*
2. Six tests before you sign, and why five good suppliers still mean *hours* offline.
3. Test one. *Uptime.* 99.9 percent sounds perfect. Over thirty days, it still allows 43 *minutes* down. Ask for the outage *history.* If they miss the target, you usually get a bill credit, not your lost *bets.*
4. Test two. The *API,* how their system talks to yours. In their test copy, send the same bet *twice.* Money should move *once.*
5. Test three. *Visibility.* Break a call on purpose. Can you see where it failed, and *why?* One trace ID should follow it through both *systems.*
6. Test four. Your *data.* Export yesterday's rounds and payments. Do they match your own *ledger?* And can you take it all if you *leave?*
7. Test five. *Security.* Are their messages signed, so nobody can fake a *win?* Can you swap a stolen key without going *offline?*
8. Test six. *Support.* Call the emergency line on a Saturday *night.* Time how long an engineer takes to *answer.*
9. *(1 s pause: the turn)* All six passed? Now the part a demo won't *show.* Say a deposit needs five suppliers, each at 99.9. If one goes down, the deposit *fails.*
10. Those five small gaps stack *up.* Together, they allow about three and a half *hours* down. Every *month.*
11. The fix. Put a time limit on every *call.* Keep a *backup* for anything that stops money. If one supplier dies, hide that *button,* not the whole *site.*
12. *(1 s pause: the verdict)* So 99.9 isn't a guarantee. It's 43 minutes a month you have to *plan* for.
13. Picking a supplier? *Save* this for the next demo. Which test would yours *fail?* Tell me *below.*
14. 43 minutes. And the *promise* was kept.

Voice: **am_michael** at 1.05×, gap 0.5 s, tail 1.0 s (at 1.0× the reel ran past 120 s). SAY rules: "43", "99.9" and "ID" spelled out, "API" in phonemes.

**Voice check (asr.py "heard"):** every line heard correctly ("Are their" comes back as "are there", the same sound).

### Hook check
- **Candidates:**
  1. *Shock number:* "43 minutes offline a month. And your supplier kept its promise." ← **chosen**
  2. *Counter-intuitive truth:* "The demo worked. That's the one test that proves nothing."
  3. *Failure moment:* "Five good suppliers. One failed deposit. Nobody broke a promise."
- **Chosen:** #1. First sentence 5 words, ends at **1.82 s**; the whole hook is 11 words and ends at **3.84 s**. (The first take, "every month", ended at 2.2 s, so it was shortened.)
- **Lines 1–2:** "43 minutes offline a month. And your supplier kept its promise." / "Six tests before you sign, and why five good suppliers still mean hours offline." The promise ends at **9.59 s**.
- **Frame 0:** headline "43 MINUTES OFFLINE. / PROMISE KEPT.", an hour dial already filling with red (43 by 1.15 s), two offline servers, and a "99.9% UPTIME" promise card.

### Ending check
- **Verdict** (15 words, in two short sentences): "So 99.9 isn't a guarantee. It's 43 minutes a month you have to plan for." Answers the hook, no new facts.
- **CTA** (17 words): save it for the next demo, plus "Which test would yours fail? Tell me below." On screen: a six-row scorecard, a SAVE THIS chip and a "WHICH TEST WOULD YOURS FAIL?" chip.
- **Loop line** (7 words): "43 minutes. And the promise was kept." Flows back into the hook.
- **End card:** a "43 MIN / PROMISE KEPT" seal and "Follow for one of these every day".

## Sources
See `projects/2027-01-10-six-supplier-tests/FACTS.md`. Google SRE book, Microsoft Azure Well-Architected, AWS Reliability Pillar, AWS and Google Cloud SLAs, Stripe, W3C Trace Context, and supplier checklists from Mail & Guardian (partner content), FintechSpecs, Track360, Fluid Payments and Alternative Payments.

## Claims to double-check
- **"About three and a half hours"** is our own sum, not a quoted figure: five suppliers at 99.9% allow 3.59 hours in a 30-day month. It's the most the promises allow if failures are independent, so the script says "allow", and the screen says "example" and "our sum".
- **"You usually get a bill credit"** rests on cloud provider contracts (AWS, Google Cloud) and one iGaming supplier guide. Individual iGaming contracts may differ, hence "usually".
- **Several checklist sources are vendor blogs.** They back advice, not figures.
- **On-screen outage months, bets and the call timer** are examples.

## Review
- **Stills, two passes** (55 frames, then 24), plus 5 spot checks. Pass 1 fixes: the KEPT stamp covered "UPTIME", the phone hid "Saturday", the broken payment link turned green too early, small crosses looked like dots, "about" was missing next to 3½. Pass 2 fixes: a short empty moment in the turn, and supplier boxes arriving sooner.
- **Render:** **117.1 s** (1.25 s after the last word); **−15.7 LUFS**; **no black frames**; no still stretch over 1 s; 3,512 frames. Frames around the three joins match. Whisper recovers **284 words** on the final mix and 284 on the voice alone. The script is over the ~260-word guide, but the length is inside 60–120 s.
- **Contact sheet and cover:** reviewed. The cover hook "43 minutes / offline. / Promise / kept." is inside the 3:4 crop and reads at 120 px wide.
- **Publish dry runs:** the Instagram and YouTube secrets aren't set in this session, so both scripts stop before checking anything. Checked by hand: IG line 1 82 chars, 5 hashtags; YT title 48 chars, no angle brackets; X post 240 chars. **The publish workflow's Instagram and YouTube secrets were also empty in its 27 and 28 Dec runs, so the 11:07 IST run will skip this reel unless they are added** (Settings → Secrets and variables → Actions). Recent reels were posted by hand on request.
