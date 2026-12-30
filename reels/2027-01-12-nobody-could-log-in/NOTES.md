# NOTES: 2027-01-12-nobody-could-log-in

**Title idea:** "Every balance moved. Nobody could log in." Four places a platform move breaks, and how to keep a way back.

**Market: n/a (tech explainer)**. Proof point: Great Britain (TSB bank, 2018 migration, fined 2022), one line.

**File:** `reels/2027-01-12-nobody-could-log-in/2027-01-12-nobody-could-log-in.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **topic-sheet day** (the last scheduled reel, 11 Jan, was news). **Please mark row 18 Done** ("Why platform migrations fail, and how to reduce the risk"). The next scheduled run is a news day; **row 18 is the last row on the sheet**, so the sheet day after that (the run after next) needs new topics; without them, use a news story. This reel is dated 12 Jan 2027 because the dates up to 11 Jan are taken (this run fired 30 Dec, 22:31 UTC = 31 Dec in the schedule's time zone).

**Overlap check:** 1 Jan covered many brands on one core, 4 Jan supplier keys, 10 Jan testing a supplier. None covers moving from one platform to another.

**Style:** `templates/paper-cut` v2, no character. The scheduled prompt still says light-window; CLAUDE.md is the source of truth, as on earlier runs. New props: `loginPhone`, `g4` (map, copy, login, platform icons).

**Setup:** `sh setup.sh` ran cleanly. The v2 kit was carried over from the 10 Jan project. Frames were rendered in 4 frame-aligned parts at once with `CPU_RASTER=1`, then joined with the same colour and loudness settings as `build.sh`.

**Music:** synthesised score in `tools/mix.py`, D minor at 84 BPM, bed -30.1 dBFS RMS after ducking (~8 dB under the voice). A careful walk, uneasy on the login and the failed platform, low and tense on the turn, F-major lift on the parallel run, the slices and the CTA, one resolving chord on the end card. 0.5 s fade-in; 0.7 s silence before the turn and the verdict.

## Script (our own wording)
1. Every balance *moved.* And nobody could log *in.*
2. Here are the four places a platform move *breaks,* and what to build before you *switch.*
3. First, the *map.* Every field on the old platform needs a match on the *new* one. Say status three meant self *excluded.* On the new side, three means *active.* Now a blocked player can *deposit.*
4. Second, the *copy.* Players keep betting while it *runs.* So the moment it ends, it's already out of *date.* Every new change has to *follow* it across.
5. Third, the *login.* Passwords are stored *scrambled.* If the new platform can't check that same *scramble,* everyone needs a *reset.*
6. Fourth, the new platform *itself.* In 2018, TSB, a British bank, moved its data *successfully.* But the new platform started *failing* right away. Regulators fined it 48.65 million *pounds.*
7. *(1 s pause: the turn)* So you just switch *back,* right? Here's the *trap.* Players have already bet on the *new* platform. The old one has never *seen* those bets. Go back, and they *vanish.*
8. The fix. Run both *together.* The old one stays in *charge.* The new one gets a copy of the same *traffic.* Then compare every *balance.* If one is off, don't *switch.*
9. Next, move players in *slices.* One percent. Then ten. Then *everyone.* And copy every new bet *back* to the old platform, so the way home stays *open.*
10. *(1 s pause: the verdict)* So the balances were the easy *part.* The hard part is keeping a way *back.*
11. Planning a move? *Save* this for the planning meeting. Which of the four would break *yours?* Tell me *below.*
12. Every balance moved. Everyone locked *out.*

Voice: **am_michael** at 1.05x, gap 0.5 s, tail 1.0 s. SAY rules: "TSB" as letters; "2018" and "48.65" spelled out.

**Voice check (asr.py "heard"):** every line heard correctly.

### Hook check
- **Candidates:**
  1. *Failure moment:* "Every balance moved. And nobody could log in." <- **chosen**
  2. *Counter-intuitive truth:* "Your rollback plan dies at the first new bet."
  3. *Shock number:* "The data moved perfectly. The fine was 48.65 million pounds."
- **Chosen:** #1. First sentence 3 words, ends at **1.1 s**; the whole hook is 8 words and ends at **2.9 s**.
- **Lines 1-2:** "Every balance moved. And nobody could log in." / "Here are the four places a platform move breaks, and what to build before you switch." The promise ends at **8.3 s**.
- **Frame 0:** headline "EVERY BALANCE MOVED. / NOBODY COULD LOG IN.", balances already sliding from the old platform to the new one, a balance list ticking off and a login form being filled in.

### Ending check
- **Verdict** (15 words): "So the balances were the easy part. The hard part is keeping a way back." Calls back to the hook, no new facts.
- **CTA** (19 words): save it for the planning meeting, plus "Which of the four would break yours? Tell me below." On screen: a four-row checklist, a SAVE THIS chip and a "WHICH WOULD BREAK YOURS?" chip.
- **Loop line** (6 words): "Every balance moved. Everyone locked out." Flows back into the hook.
- **End card:** a "LOCKED OUT / KEEP A WAY BACK" seal and "Follow for one of these every day".

## Sources
See `projects/2027-01-12-nobody-could-log-in/FACTS.md`. FCA, Bank of England, IT Pro, AWS (DMS docs, Database Blog, Prescriptive Guidance, Cognito), OWASP, Microsoft, CockroachDB, Redgate, iGB, Track360, Symphony Solutions, Atlaslive.

## Claims to double-check
- **The hook is an example,** not one real case, and is labelled "example" on screen. TSB's customers had wider problems than logins.
- **TSB's fine** was for risk management and governance failures around the migration, not for the outage alone. The voice says only "Regulators fined it"; the post copy gives the reason.
- **"Everyone needs a reset"** is simplified. A site can also move passwords one login at a time while the old store stays reachable.
- **Players keep betting while the copy runs** describes a site that stays open. Some operators close for a few hours instead.
- **Several iGaming migration sources are vendor pages.** They back method, not figures.
- **Status codes, balances, bet numbers and 1% / 10% / 100%** are examples.

## Review
- **Stills, two passes** (50 frames, then 20 with 20 spot checks between). Fixes: a stamp covering the balance list, the 2018 seal touching the headline, an unlabelled chart replaced by TSB's four named services, a pale TRAP stamp, the percentage jumping ahead of the grid, an empty moment at the start of the copy scene, and "PASSWORDS DON'T TRAVEL" (too strong) changed to "SAME SCRAMBLE?".
- **Render:** **102.5 s** (about 1.1 s after the last word); **-15.6 LUFS**; **no black frames**; no still stretch over 1 s; 3,076 frames. Frames around the three joins match. Whisper recovers **262 words** on the final mix and 262 on the voice alone.
- **Contact sheet and cover:** reviewed. The hook is inside the 3:4 crop and reads at 120 px wide.
- **Publish dry runs:** the Instagram and YouTube secrets aren't set in this session, so both scripts stop before checking anything. Checked by hand: IG line 1 95 chars, 5 hashtags; YT title 38 chars, no angle brackets; X post 245 chars. **The publish workflow's secrets were also empty in its 30 Dec run, so the 11:07 IST run will skip this reel unless they are added** (Settings -> Secrets and variables -> Actions).
