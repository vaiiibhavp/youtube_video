# NOTES: 2027-01-05-death-bets-ban

**Title idea:** "Congress voted to ban betting on death. Three kinds of bets could still slip through." The DEATH BETS Act (S. 4035): the two tests a contract must pass, and what the bill doesn't clearly stop (the "leave office" grey area, offshore sites, sports).

**Market: US (federal; prediction markets)**

**File:** `reels/2027-01-05-death-bets-ban/2027-01-05-death-bets-ban.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **news day** (the last scheduled reel, 4 Jan, was sheet row 14). **No sheet row to mark Done today.** The next scheduled run is a sheet day: **row 15** ("How to reduce failed deposits without weakening fraud controls"). It's dated 5 Jan 2027 because 8 Dec–4 Jan are taken (this run fired 23 Dec, 22:31 UTC = 24 Dec in the schedule's time zone).

**Why this story:** the House passed the bill on Monday 21 Dec, about 48 hours before this run. The full bill text is public, and the two tests are easy to draw.

**Market choice:** the last market-tagged reel was Latin America (2 Jan, Argentina). Searches for Africa and for Colombia, Mexico, Peru and Chile found only older background pieces. Not UK-anchored. Also considered: the AI hacking wave (Artex/NemesIIS), skipped because yesterday's reel was cybersecurity, and the IDScan.net licence breach, an older story.

**Overlap check:** the 31 Dec reel covered one insider-trading trial. This one is about which contracts can exist, and doesn't use that case.

**Style:** `templates/paper-cut` v2 with the creator's Lottie host, as CLAUDE.md says. The scheduled prompt still says light-window; CLAUDE.md is the source of truth, as on earlier runs. One prop runs through the reel: a paper yes-or-no contract. New props: `ticket`, `gate`, `belt`, `door`, `building`, `waves`, `ball`, `gavel`, `pen`, `label`. **No other characters:** nobody is drawn, and Iran's leader appears only as text.

**Setup:** `sh setup.sh` ran cleanly. The frame render was split into 4 frame-aligned parts run at the same time, then joined, with the same filters and settings as `build.sh`.

**Music:** synthesised score in `tools/mix.py`, D minor colour at 86 BPM, bed −29.9 dBFS RMS after ducking (~8 dB under the voice). Steady on the two tests, light major on the basics and sports, low and tense on the grey area and the payout row, one resolving chord on the end card. 0.7 s silence before the turn and the verdict.

## Script (our own wording)
1. Congress just voted to ban betting on *death.*
2. Two tests decide which bets go. But three kinds of bets could still slip *through.*
3. First, the basics. A prediction market sells yes-or-no contracts on the *news.* Guess right, and each one pays a *dollar.*
4. Test one, the *words.* A contract that expressly mentions war, terrorism, assassination, or a United States military operation can't be *listed.*
5. Test two, the *outcome.* If it would mainly be decided by someone's death, it can't be listed *either.*
6. *(1 s pause: the turn)* Now the grey *area.* This year, a market asked if Iran's supreme leader would leave office. It drew over $54 million in *trades.*
7. Then he was killed. Under Kalshi's rules, nobody profits from a death. So traders who said yes didn't get the full *payout.* Some *sued.*
8. Was that a death bet, or a politics bet? The bill judges it on the day it's *listed.* So questions like that could still get *through.*
9. Next, offshore *sites.* The ban only covers exchanges registered in the United States. Polymarket's international site *isn't.*
10. And *sports.* The bill doesn't touch those contracts. That fight stays in the *courts.*
11. One more thing. It isn't law *yet.* As of December 23rd, the bill was waiting for the president's *signature.*
12. *(1 s pause: the verdict)* So bets that name war would go. Bets where death is only a maybe could *stay.*
13. Trading on a prediction app? Read how it settles before you buy, and *send* this to the friend who trades the *news.*
14. No more bets on death. *Almost.*

Voice: **am_michael** at 1.0×, gap 0.6 s, tail 1.0 s. SAY rules: "$54 million" and "December 23rd" spelled out, "Kalshi" as "Kahl-shee".

**Voice check (asr.py "heard"):** two rewrites. "Yes bets" was heard as "yes, Betts", so it became "traders who said yes". "Hint at death" was heard as "hinted death", so it became "where death is only a maybe". All lines are now heard correctly except the brand name ("Khalshi": Whisper doesn't know it).

### Hook check
- **Candidates:**
  1. *Surprising fact:* "Congress just voted to ban betting on death." ← **chosen**
  2. *Shock number:* "$54 million was riding on one leader's exit. Then he was killed."
  3. *Sharp question:* "Can you still bet on a war? Soon, maybe not."
- **Chosen:** #1. 8 words, ends at **2.54 s** (a little past the 2 s target; the key word lands at 2.3 s).
- **Lines 1–2:** "Congress just voted to ban betting on death." / "Two tests decide which bets go. But three kinds of bets could still slip through." The promise ends at **8.07 s**.
- **Frame 0:** headline "CONGRESS VOTED TO BAN / BETTING ON DEATH." over a domed building, with a "Will a leader die this year?" contract (labelled example) already moving.

### Ending check
- **Verdict** (16 words): "So bets that name war would go. Bets where death is only a maybe could stay." Answers the hook, no new facts, hedged ("would", "could").
- **CTA** (22 words): read how it settles before you buy, plus send it to the friend who trades the news. On screen: a 4-point checklist and a "↗ SEND TO A FRIEND" chip.
- **Loop line** (6 words): "No more bets on death. Almost." Flows back into the hook.
- **End card:** a "NO DEATH BETS / ALMOST" seal and "Follow for one of these every day".

## Sources
See `projects/2027-01-05-death-bets-ban/FACTS.md`. Primary: the bill text on govinfo.gov. Others: NPR, Fox Business/Reuters, Latin Times, 24/7 Wall St., The Center Square, Casino.org, Gadget Review, Gizmodo.

## Claims to double-check
- **Status can change any hour.** No report of a signing or veto was found on 23 Dec. The script gives the date, so the video stays true if it's signed, but the captions would need one extra line.
- **"Could still get through"** for leave-office questions is a reading of the bill's words ("principally", "at the time of listing"), backed by one outlet's analysis (Gadget Review). It isn't a ruling, so it's hedged everywhere.
- **"More than $54 million":** NPR, Fox Business and Latin Times. One crypto outlet says $36M.
- **Payout:** Kalshi settled at the last price before the death and refunded fees (shown on screen). Later reports say it covered more of traders' losses. The payout bar says "not to scale".
- **Sports:** the bill's text and sponsors say it changes nothing. Gambling groups fear its silence could help prediction markets in court; that's in the YouTube description.
- **Cut:** "becomes law automatically after ten days", because the outcome differs if Congress adjourns first.

## Review
- **Stills, two passes** (42 frames each, three per scene). Pass 1 fixes: stamps hid the contract text (now solid labels over the buttons), calendar numbers were black on black, some late props never appeared because the timing helper returned a tiny non-zero value, the magnifier missed the word "war", and a few props sat too close to the headline. Pass 2: small nudges to three labels, re-checked in stills.
- **Render:** **103.9 s** (about 1 s after the last word); **−15.5 LUFS**; **no black frames**; 3,118 frames. Frames around the three joins match. Whisper recovers **251 words** on the final mix and 251 on the voice alone.
- **Contact sheet and cover:** reviewed. The cover hook "Congress / voted to ban / death bets" is inside the 3:4 crop and reads at 120 px wide.
- **Publish dry runs:** the Instagram and YouTube secrets aren't set in this session, so both scripts stop before checking anything. Checked by hand: IG line 1 97 chars, 5 hashtags; YT title 52 chars, no angle brackets; X post 245 chars. The real dry run happens in the 11:07 IST workflow.
