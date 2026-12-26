# NOTES: 2027-01-08-frozen-spin

**Title idea:** "Slot froze mid-spin. Who gets the money?" Three ways a game round breaks, the ghost bet that fools wallets, and three fixes.

**Market: n/a (tech explainer)**. No proof-point figure. Rules quoted on screen: GB RTS 10 and the GLI-19 test-lab standard.

**File:** `reels/2027-01-08-frozen-spin/2027-01-08-frozen-spin.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **topic-sheet day** (the last scheduled reel, 7 Jan, was news). **Please mark row 16 Done** ("What happens when a game round is interrupted?"). Rows 1–15 still show "Not done" in the sheet too. The next scheduled run is a news day; the next sheet day is row 17 ("How to evaluate a third-party iGaming integration"). It's dated 8 Jan 2027 because the dates up to 7 Jan are taken (this run fired 26 Dec, 22:31 UTC = 27 Dec in the schedule's time zone).

**Overlap check:** 6 Jan covered a deposit that times out (payment provider side). This one is about a game round: who holds the result, resuming a hand, and an undo that overtakes its own bet.

**Style:** `templates/paper-cut` v2, **no character** (the first scheduled reel since that change). The scheduled prompt still says light-window; CLAUDE.md is the source of truth, as on earlier runs. Scenes are drawn for the full stage height. New props: `reels`, `slip`, `wallet`, `gserver`, `record`, `wifi`, `pcardFace`, `lens`, `slotPhone`. The "ghost bet" is a dashed, see-through bet slip, not a figure.

**Setup:** `sh setup.sh` ran cleanly. Frames were rendered in 4 frame-aligned parts at once with `CPU_RASTER=1` (under 3 minutes), then joined with the same colour and loudness settings as `build.sh`.

**Music:** synthesised score in `tools/mix.py`, A minor at 86 BPM, bed −29.8 dBFS RMS after ducking (~8 dB under the voice). A steady walk through the three breaks, low and tense on the ghost bet, C-major lifts on the fixes, one resolving chord on the end card. 0.5 s fade-in; 0.7 s silence before the turn and the verdict.

## Script (our own wording, 298 words)
1. The slot froze mid-spin. The server may already know the *result.*
2. Three ways a spin breaks, who gets the money, and a ghost bet that fools *wallets.*
3. First, a normal spin. The game server asks the wallet for your *stake.* It draws the *result.* Then it sends the *win.* All under one round *ID.*
4. The reels on your phone are just the *show.* So if your signal drops after the draw, the result *stands.*
5. Break one. The spin dies before the *draw.* No result exists. So your stake goes *back.*
6. Break two. It stops halfway, in a bonus or a blackjack hand. A good server saved every *step.* You come back, and finish from the same *spot.*
7. Break three. The wallet's reply gets *lost.* Did it take the stake? The game server can't *tell.* So it can send a *rollback.* That's an undo for one bet.
8. *(1 s pause: the turn)* Now meet the *ghost.* The bet wasn't dead, just late. The undo gets there *first,* and finds nothing to cancel. Then the old bet lands, and can take the *money.*
9. Now the player paid for a game that never *happened.* No spin. No win. And no undo on the *way.*
10. Fix one. Save every undo, even for a bet you've never *seen.* When the ghost shows up, *refuse* it.
11. Fix two. Give every money move its own *ID.* If the same one comes twice, send the same answer, and move the money *once.*
12. Fix three. Hunt for rounds left *open.* Every round has to end. Either it's settled, or it's *refunded.*
13. *(1 s pause: the verdict)* So a frozen screen isn't a lost bet. The server's *record* decides who gets *paid.*
14. Run a wallet? *Save* this, and test it. Send the undo first, then the bet. Does yours *refuse?* Tell me *below.*
15. Screen frozen? Ask the *server.*

Voice: **am_michael** at 1.0×, gap 0.6 s, tail 1.0 s. SAY rules: "ID" as "I D", "stake" and "Fix two" spelled in phonemes.

**Voice check (asr.py "heard"):** line 2 was shortened so the promise ends inside 10 s, and "Fix two" (first heard as "VIX 2") was fixed. Everything is now heard correctly; "stake" in line 5 comes back as "steak", which sounds the same.

### Hook check
- **Candidates:**
  1. *Curiosity gap:* "The slot froze mid-spin. The server may already know the result." ← **chosen**
  2. *Failure moment:* "One late message, and you pay for a game that never happened."
  3. *Counter-intuitive truth:* "The reels are fake. The result is already on a server."
- **Chosen:** #1. First sentence 4 words, ends at **1.85 s**; the whole hook is 11 words and ends at **3.9 s**.
- **Lines 1–2:** "The slot froze mid-spin. The server may already know the result." / "Three ways a spin breaks, who gets the money, and a ghost bet that fools wallets." The promise ends at **9.66 s**.
- **Frame 0:** headline "SLOT FROZE MID-SPIN. / DID YOU WIN?", a phone with spinning reels, the game server, and a record card reading "RESULT ?". The reels freeze at 0.4 s.

### Ending check
- **Verdict** (15 words): "So a frozen screen isn't a lost bet. The server's record decides who gets paid." Answers the hook, no new facts.
- **CTA** (22 words): save it and run the undo-first test, plus "Does yours refuse? Tell me below." On screen: a three-step test card, a SAVE THIS chip and a "DOES YOUR WALLET REFUSE?" chip.
- **Loop line** (5 words): "Screen frozen? Ask the server." Flows back into the hook.
- **End card:** an "ASK THE SERVER" seal and "Follow for one of these every day".

## Sources
See `projects/2027-01-08-frozen-spin/FACTS.md`. GB Gambling Commission (RTS 10), GLI-19 v3.0, BlueOcean Gaming, OHS Gaming, Stripe, and open wallet docs and code.

## Claims to double-check
- **The ghost bet** is backed by one vendor guide (OHS Gaming) and two independent open-source wallets, not by a regulator. The name is ours; engineers call the saved undo a "tombstone".
- **"The game server can send a rollback":** some providers retry the bet instead, so the script says "can".
- **"Finish from the same spot":** the standards allow exceptions in the game rules (some live tables stand your hand), so the script says "a good server".
- **Not used:** vendor timeout and retry windows, which differ.

## Review
- **Stills, two passes** (58 frames, then 35), plus 15 re-checks. Pass 1 fixes: empty lower halves in three scenes, stamps covering text, a badge over the server's name. Pass 2 fixes: the late bet hid the wallet's name, red stamps unreadable on the reels, step badges tucked behind cards.
- **Render:** **116.2 s** (1.3 s after the last word); **−15.6 LUFS**; **no black frames**; no still stretch over 1 s; 3,485 frames. Frames around the three joins match. Whisper recovers **298 words** on the final mix and 299 on the voice alone. The script is over the ~260-word guide, but the length is inside 60–120 s.
- **Contact sheet and cover:** reviewed. The cover hook "Slot froze / mid-spin. / Who gets / the money?" is inside the 3:4 crop and reads at 120 px wide.
- **Publish dry runs:** the Instagram and YouTube secrets aren't set in this session, so both scripts stop before checking anything. Checked by hand: IG line 1 66 chars, 5 hashtags; YT title 47 chars, no angle brackets; X post 244 chars. The real dry run happens in the 11:07 IST workflow.
