# NOTES: 2027-01-07-nigeria-tax-not-licence

**Title idea:** "Tax paid. Still not legal?" Nigeria's state gaming regulators say a tax record isn't a gaming licence. Who decides, the one certificate that covers many states, and how to check a site.

**Market: Africa (Nigeria)**

**File:** `reels/2027-01-07-nigeria-tax-not-licence/2027-01-07-nigeria-tax-not-licence.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **news day** (the last scheduled reel, 6 Jan, was sheet row 15). **No sheet row to mark Done today.** The next scheduled run is a sheet day: **row 16** ("What happens when a game round is interrupted?"). It's dated 7 Jan 2027 because the dates up to 6 Jan are taken (this run fired 25 Dec, 22:31 UTC = 26 Dec in the schedule's time zone).

**Why this story:** iGB reported it on 24 Dec. The notice itself is from 16 Dec, so the script gives that date. New tax rules start on 1 Jan, which makes the tax-versus-licence point timely.

**Market choice:** the last market-tagged reels were US (5 Jan) and Latin America (2 Jan). Africa was last covered on 19 Dec. Not UK-anchored. Also considered: Brazil suing Meta and TikTok over betting ads (filed 18 Dec, Latin America more recent), and the 23 Dec Minnesota order on Kalshi and Polymarket (US again).

**Style:** `templates/paper-cut` v2 with the creator's Lottie host, as CLAUDE.md says. The scheduled prompt still says light-window; CLAUDE.md is the source of truth, as on earlier runs. Two props run through the reel: a tax receipt and a gaming licence. New props: `receipt`, `licence`, `stateGrid`, `betPhone`, `locPin`, `car`, `neq`. **No other characters.**

**Setup:** `sh setup.sh` ran cleanly. Frames were rendered in 4 parallel parts with `CPU_RASTER=1` (an existing switch in `tools/env.mjs`), which was about 7 times faster per frame here; two frames compared with the default path looked the same apart from paper grain. The parts were joined with the same colour and loudness settings as `build.sh`.

**Music:** synthesised score in `tools/mix.py`, E minor at 90 BPM, bed −30.1 dBFS RMS after ducking (~8 dB under the voice). A curious walk, low and tense on the catch and the Abuja dispute, G-major lifts on the car, the shortcut and the check, one resolving chord on the end card. 0.7 s silence before the turn and the verdict.

## Script (our own wording)
1. Paying tax doesn't make a betting site *legal.*
2. Not in Nigeria. Here's who decides, the permit that opens many states, and how to check your *site.*
3. On December 16th, Nigeria's state gaming regulators put out a *notice.* Twenty-three states are named on *it.*
4. The message is short. Tax registration is not a gaming *licence.*
5. Think of a car. Paying road tax doesn't give you a driving licence. One is money you *owe.* The other is *permission.*
6. So who gives permission? After a Supreme Court ruling in 2024, each *state* decides. Nigeria has thirty-six of *them.*
7. *(1 s pause: the turn)* But here's the *catch.* A website doesn't stop at a state *line.* The same app can open in Lagos, Oyo, and *Kaduna.*
8. So the regulators look at the *player.* Serve people in a state, and you need that state's approval. Even from *offshore.*
9. There is a *shortcut.* One certificate can cover every state in the regulators' *group.* But no state outside it. And each state still sets its own *levy.*
10. And the capital, *Abuja?* Its own regulator says online sites can choose who licenses *them.* Would every state accept that? Lagos says *no.*
11. Meanwhile, the tax side is *growing.* From January 1st, big foreign betting sites are due to pay tax on what they earn in *Nigeria.* That's a bill, not a *permit.*
12. *(1 s pause: the verdict)* So a tax receipt shows a site paid. Only a licence covering your state makes it *legal.*
13. Betting in Lagos? Search the site on the state's *register,* and check the expiry date. Then *send* this to a friend who bets *online.*
14. Paid its taxes? That's not a *licence.*

Voice: **am_michael** at 1.0×, gap 0.6 s, tail 1.0 s. SAY rules: dates and 2024 in words, "Kaduna" and "Oyo" spelled in phonemes.

**Voice check (asr.py "heard"):** line 2 was shortened so the promise ends inside 10 s. "Kaduna" (heard as "Kajuna") and "Oyo" (heard as "Aayo") were fixed with phoneme overrides. Everything is now heard correctly, apart from US spelling of "licence", "tax site" for "tax side", and "Lagas" for "Lagos" once in line 10 (heard as "Lagos" elsewhere).

### Hook check
- **Candidates:**
  1. *Myth vs fact:* "Paying tax doesn't make a betting site legal." ← **chosen**
  2. *Direct "you" stake:* "Your betting site pays tax. It may still be illegal where you live."
  3. *Curiosity gap:* "One country. Thirty-six different answers to: is this betting site legal?"
- **Chosen:** #1. 8 words, ends at **2.46 s** (a little past the 2 s target).
- **Lines 1–2:** "Paying tax doesn't make a betting site legal." / "Not in Nigeria. Here's who decides, the permit that opens many states, and how to check your site." The promise ends at **9.6 s**.
- **Frame 0:** headline "TAX PAID. / STILL NOT LEGAL?", a tax receipt printing out, a betting phone, and an empty licence slot being searched.

### Ending check
- **Verdict** (17 words over two sentences, one over the guide): "So a tax receipt shows a site paid. Only a licence covering your state makes it legal." Answers the hook, no new facts.
- **CTA** (24 words): check the Lagos register and expiry date, plus send it to a friend who bets online. On screen: the register checklist and a "↗ SEND TO A FRIEND" chip.
- **Loop line** (7 words): "Paid its taxes? That's not a licence." Flows back into the hook.
- **End card:** a "NOT A LICENCE" seal and "Follow for one of these every day".

## Sources
See `projects/2027-01-07-nigeria-tax-not-licence/FACTS.md`. Lagos State Lotteries and Gaming Authority, Nigeria's Finance Ministry, iGB, Techeconomy, SoloAzar, ThisDay, Legal 500, Focus Gaming News.

## Claims to double-check
- **This is the state regulators' position.** Abuja's regulator disagrees on who can license online sites; line 10 shows both sides. The verdict says "a licence covering your state" and doesn't say who must issue it.
- **Abuja notice:** the original (Vanguard) blocked our reader, so it's quoted from iGB and Focus Gaming News. They date it 9 and 10 November, so the screen says "Nov 2026". This dispute isn't settled; line 10 was rewritten to say Lagos disagrees.
- **1 January tax:** the Finance Ministry gives the date, but on 17 Dec EY said official publication wasn't confirmed. The script says "due to".
- **Group membership:** sources say 22 to 24 states, so the reel gives no number for the group. "23" is only the states named on the notice.
- **Not used:** the 11% levy and ₦100m licence fee, and Stake.com's listing in Lagos.

## Review
- **Stills, two passes** (42 frames, then 30 different ones), plus 10 spot checks. Pass 1 fixes: text too close to the notice's header, a map pin over a label, certificate lines through the text, a Capitol-style dome for Abuja (now a plain building), and thin first seconds in three scenes. Pass 2 fixes: "0 states named" flashed before the count, a car-scene slot said "gaming licence", and the certificate text was clipped.
- **Line 10 was rewritten and the voice redone** after a late fact check: Lagos does answer the Abuja question, and says no.
- **Render:** **108.6 s** (about 1 s after the last word); **−15.5 LUFS**; **no black frames**; 3,257 frames (about 4 minutes). Frames around the three joins match. Whisper recovers **266 words** on the final mix and 266 on the voice alone.
- **Contact sheet and cover:** reviewed. The cover hook "Tax paid. / Still not / legal?" is inside the 3:4 crop and reads at 120 px wide.
- **Publish dry runs:** the Instagram and YouTube secrets aren't set in this session, so both scripts stop before checking anything. Checked by hand: IG line 1 86 chars, 5 hashtags; YT title 49 chars, no angle brackets; X post 206 chars. The real dry run happens in the 11:07 IST workflow.
