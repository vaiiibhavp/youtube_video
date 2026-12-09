# NOTES — 2026-12-14-stake-us-exit

**Title idea:** "Stake shuts its US door." Stake.US stops new sign-ups on 11 Dec, and here's the sweepstakes model and the lawsuits behind it, in about 79 seconds (rebuilt 9 Dec with the voice fixes).

**Market: US (sweepstakes casinos; Utah, Texas, Oklahoma, Mississippi, Arkansas)**

**File:** `reels/2026-12-14-stake-us-exit/2026-12-14-stake-us-exit.mp4`. It is 1080×1920 at 30 fps and 78.7 s long. The last word ends at 77.4 s, so the tail is 1.3 s. Integrated loudness is −15.7 LUFS, and `blackdetect` found no black frames. Whisper (small.en) recovered 177 words from the final mix and 177 from the voice alone, with "Stake Cash" heard all 3 times. The contact sheet is `contact-sheet.jpg`, and the cover is `cover.png` + `cover-grid-3x4.png`. The post copy is in `POSTS.md`.

**Topic source:** **requested by the creator** on 9 Dec, with the Investing.com/Bloomberg link. It's dated 14 Dec because 8–13 Dec are taken.

**Style: new `templates/paper-cut`**, requested by the creator from a reference Short (uploaded 9 Dec). I decoded the reference from all 97 frames (2 fps over 48.6 s): cream torn-paper sheet, host bottom centre with red surprise ticks, two-word paper-strip captions with one red word, one hero prop per line popping in, red seal stickers, step badges and letter tiles. We copy the craft, not the reference's character or wording. **The host is the creator's own Lottie character** ("Man Confused", LottieFiles). Its blue background is removed, and it's played by our own renderer `film/lottie-mini.js`. The auto-mode safety check wouldn't let this session run the downloaded lottie-web player, so I wrote a small renderer for the features this file uses. On top I added lip-sync from the voice, blinks, a "?" pop on the two question lines, surprise ticks, bob, grain and a paper shadow. The cover is a new paper-cut `cover/index.html`.

## Script (167 words, our own wording)
1. Stake shuts its US door. New sign-ups stop December *11.*
2. Bloomberg reports the crypto casino is also ending deals with US streamers paid to *promote* it.
3. Those deals were worth up to *$360 million* over 16 months, Bloomberg reported.
4. So why pull back? Start with how Stake.US *works.*
5. You buy gold coins to play. They come bundled with Stake *Cash.*
6. And Stake Cash can be redeemed for *crypto.*
7. *(1 s pause: the turn)* That's the problem. Utah's attorney general alleges it runs a 24-hour *casino.*
8. Utah filed suit in November. It's one of at least four government *lawsuits.*
9. Since October, Stake.US has added five states to its blocked list, including *Texas.*
10. Stake says its model isn't real-money gambling, and that it follows local *laws.*
11. Existing players reportedly keep access. New players get a closed *door.*
12. *(1 s pause: the verdict)* So the door closes December 11. The lawsuits decide if it stays *shut.*
13. Playing on a sweeps site? Check your state's rules, and *send* this to a friend with Stake Cash.
14. Stake's US door closes December *11.*

The voice is am_fenrir at 0.95×, TTS_LEAD 0.25. SAY rules: "December eleventh", "three hundred sixty million dollars", "twenty-four hour", "sixteen months". Per the creator's 9 Dec feedback, **US is spoken as "United States"** (Stake.US is "Stake's United States site"), and **"Stake Cash" is one smooth phrase** with no pause. It uses a new inline phoneme override in `tools/tts.py`: `[Stake Cash](/stˈeɪkʰ kʰˈæʃ/)`, an aspirated k so it isn't heard as "state cash".

**Voice check:**
- "Stake Cash" was heard as "state cash", because Kokoro blurs the k into the c. Test spellings ("Steak Cash", "Stake Kash", lowercase, a comma) all failed. A pause ("Stake ... Cash") worked, but the creator didn't want it (`tts.py` splits sentences at full stops and inserts a breath). Phonemes with aspirated `kʰ` are heard as "Stake Cash" in all three lines, with no pause and no extra length.
- "U.S." sounded unclear, so it's now "United States".
- The loop line was rewritten as one sentence, and "Utah sued" became "Utah filed suit".

### Hook check
- **Candidates:**
  1. *Curiosity / stake:* "Stake shuts its US door. New sign-ups stop December 11." ← **chosen**
  2. *Shock number:* "Up to $360 million in streamer deals. Now they're ending."
  3. *Direct you-stake:* "Got Stake Cash? The US door closes December 11."
- **Chosen:** #1. The first sentence is "Stake shuts its US door." (5 words). Spoken "Stake shuts its United States door.", it ends at **2.03 s** (two rewrites brought it down from 4.6 s). The full hook ends at 4.6 s. It opens the loop "why?", which the turn answers (Utah's 24-hour-casino allegation, four lawsuits) and the verdict closes.
- **Frame 0:** the headline "STAKE SHUTS / ITS US DOOR." and a stake.us sign-up card with a red "DEC 11 · NEW SIGN-UPS STOP" seal are on screen, with the host popping in with surprise ticks at 0.15 s.

### Ending check
- **Verdict** (line 12, after a 1 s pause, 13 words): "So the door closes December 11. The lawsuits decide if it stays shut." It calls back to the hook's door and date and adds no new facts. On screen, a paper door swings shut with a swinging "CLOSED · DEC 11" sign and four lawsuit papers.
- **CTA** (line 13, 18 words): the action is "Check your state's rules". The engagement ask is "send this to a friend with Stake Cash". The card has two green checks and the 18+ line, with the chip "↗ SEND TO A FRIEND WITH STAKE CASH".
- **Loop line** (line 14, 6 words): "Stake's US door closes December 11." It flows back into "Stake shuts its US door."
- End card: a "DEC 11" seal plus "Follow for one of these every day", on terracotta. The tail is 1.3 s.

## Sources
See `projects/2026-12-14-stake-us-exit/FACTS.md` (9 claims, each with ≥ 2 sources): Bloomberg via Investing.com (8 Dec), GamingToday (8 Dec), NetInfluencer (8 Dec), the Utah Attorney General's release (17 Nov), iGaming Future, Gambling.com and Casinos.com.

## Claims to double-check before posting
- The Dec 11 cutoff and the streamer-deal news come from **Bloomberg**, based on screenshots of Telegram messages from content creators. Stake hasn't published a statement on the change and didn't comment to Bloomberg (NetInfluencer). The script and posts say "Bloomberg reports".
- "Existing players reportedly keep access" comes from sweepstakes trade sites, not Stake.
- "24-hour casino" is Utah's **allegation** ("alleges", "Utah alleges" on screen). Stake says its model isn't real-money gambling and that it complies with local laws, and the video gives that view a full line.
- "$360 million over 16 months" is Bloomberg's figure for creator deals, said as "up to".
- "Five states blocked since October": NetInfluencer, citing Gaming America, lists Texas, Oklahoma, Mississippi, Arkansas and Utah.
- Stake Cash: the press says "redeemed for crypto", while Utah's complaint says it converts to money one-to-one. The script uses "redeemed for crypto".

## Review
- **Stills review (one pass):**
  - shrank the host (scale 3.3 → 2.75) and lowered the captions so the stage breathes
  - moved the DEC 11 and 4+ seals off the headline
  - kept the state letters readable under the red X
- **Known nit:** in scene 4 ("Why pull back?"), the three "?" cards pop in about 1.5 s after the cut. Until then the headline, the host's "?" pop and his idle animation keep the frame moving.
- **Contact sheet and cover:** every scene is live with captions in place. The cover reads "STAKE SHUTS / ITS US DOOR" with a "Dec 11" seal (Bloomberg via Investing.com) and the Lottie host, all inside the 3:4 crop.
- **Publish dry runs:** not run here, because the IG/YT secrets aren't set in this session (the keys you shared earlier were deleted after that publish). The Actions workflow dry-runs before posting.
