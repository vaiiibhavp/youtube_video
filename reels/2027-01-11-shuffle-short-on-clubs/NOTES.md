# NOTES: 2027-01-11-shuffle-short-on-clubs

**Title idea:** "This poker site's shuffle was broken." How random numbers can still make an uneven deck.

**Market: Global (international online poker site; Tobique licence, Canada)**. A news day (the last scheduled reel was topic-sheet row 17). The previous news reels were Chile and Nigeria.

**File:** `reels/2027-01-11-shuffle-short-on-clubs/2027-01-11-shuffle-short-on-clubs.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Why this story:** WPT Global published its statement on 29 Dec 2026, the day of this run. PokerNews and Gambling911 carry the full text; PokerStrategy, Somuchpoker and GlobalPokerSites cover it. Also considered: the Coinbase Christmas Day exploit (the cause isn't published, and the loss is only a tracker estimate), France's loss limits from 1 January (its decree wasn't found) and the Citrix cloud breach.

**Next run:** a topic-sheet day, row 18 ("Why platform migrations fail, and how to reduce the risk"). Row 17 should be marked Done. This reel is dated 11 Jan 2027 because the dates up to 10 Jan are taken (this run fired 29 Dec, 22:31 UTC = 30 Dec in the schedule's time zone).

**Style:** `templates/paper-cut` v2, no character. The scheduled prompt still says light-window; CLAUDE.md is the source of truth, as on earlier runs. New props: `die`, `suitStack`, `order`, `lock`, `deck`.

**Setup:** `sh setup.sh` ran cleanly. The v2 kit was carried over from the 10 Jan project. Frames were rendered in 4 frame-aligned parts at once with `CPU_RASTER=1`, then joined with the same colour and loudness settings as `build.sh`.

**Music:** synthesised score in `tools/mix.py`, E minor at 86 BPM, bed -30.2 dBFS RMS after ducking (~8 dB under the voice). Curious card-table walk, low and tense on the turn and the biased shuffle, G-major lift on the fix and the CTA, one resolving chord on the end card. 0.5 s fade-in; 0.7 s silence before the turn and the verdict.

## Script (our own wording)
1. This poker site's shuffle was *broken.* It dealt too few *clubs.*
2. Here's how random numbers can still build an unfair *deck,* and why you'd almost never *notice.*
3. The site is WPT *Global.* On December 29, it confirmed a *bug.* Its tournament shuffle dealt clubs slightly less often than other *suits.* Cash games weren't *affected.*
4. A deck has thirteen cards of each *suit.* So over thousands of hands, about one card in *four* should be a club.
5. An online shuffle has two *parts.* A random number *generator,* the digital dice. And the shuffle *code,* which turns those numbers into a deck.
6. *(1 s pause: the turn)* Here's the catch. The dice can be *perfect,* and the deck still comes out *uneven.*
7. WPT Global hasn't said what went *wrong.* But here's a *classic* shuffle bug. Take three cards. Swap each one with any random *position.*
8. That gives 27 equal *paths* into just six *orders.* 27 doesn't divide by *six.* So some orders come up too *often,* and one card lands on top less than its fair *share.*
9. The *fix* is one small rule. Once a card is *placed,* leave it *alone.* Now it's six paths, six *orders.* Perfectly *fair.*
10. Could you spot it at the *table?* Say clubs drop from 25 percent to *24.* You'd need around 3,800 *hands* to be sure. The site can count every *card.*
11. WPT Global says the bug is *fixed,* and promises a full *review.* It also plans to pay out about 600,000 *dollars.* But that's for games against suspected *bots,* not for the *shuffle.*
12. *(1 s pause: the verdict)* So random numbers don't make a deck *fair.* Someone has to count the *cards.*
13. Play poker online? *Save* this, and ask your site who tests its *shuffle.* Would you have *noticed?* Tell me *below.*
14. Too few clubs. One *broken* shuffle.

Voice: **am_michael** at 1.05x, gap 0.5 s, tail 1.0 s. SAY rules: "WPT" as letters; dates and numbers spelled out.

**Voice check (asr.py "heard"):** names and numbers are all correct. Small slips: "shuffle dealt" heard as "shuffled delt", "six paths" as "six path", "Too few" as "Two few" (same sound). One line was reworded after "said a bug" came back as "set a bug".

### Hook check
- **Candidates:**
  1. *Shock fact:* "This poker site's shuffle was broken. It dealt too few clubs." <- **chosen**
  2. *Counter-intuitive truth:* "Random numbers don't make a fair deck."
  3. *Direct stake:* "Could you tell if your poker deck was missing clubs?"
- **Chosen:** #1. First sentence 6 words, ends at about **2.1 s**, just past the 2 s target; the whole hook is 11 words and ends before **4 s**.
- **Lines 1-2:** "This poker site's shuffle was broken. It dealt too few clubs." / "Here's how random numbers can still build an unfair deck, and why you'd almost never notice." The promise ends at about **9.5 s**.
- **Frame 0:** headline "BROKEN SHUFFLE. / TOO FEW CLUBS.", four suit stacks already growing, with clubs visibly short, and cards streaming underneath.

### Ending check
- **Verdict** (14 words): "So random numbers don't make a deck fair. Someone has to count the cards." Answers the hook, no new facts.
- **CTA** (20 words): save it and ask your site who tests its shuffle, plus "Would you have noticed? Tell me below." On screen: the question as a chat message, a SAVE THIS chip and a "WOULD YOU HAVE NOTICED?" chip.
- **Loop line** (6 words): "Too few clubs. One broken shuffle." Flows back into the hook.
- **End card:** a "TOO FEW (club) / COUNT THE CARDS" seal and "Follow for one of these every day".

## Sources
See `projects/2027-01-11-shuffle-short-on-clubs/FACTS.md`. WPT Global's statement (via PokerNews and Gambling911), PokerStrategy, Somuchpoker, GlobalPokerSites, GLI-19 v3.0, Coding Horror, Wikipedia.

## Claims to double-check
- **The cause is not known.** WPT Global hasn't published it. The three-card shuffle is a textbook example; the voice and the screen both say so.
- **"Around 3,800 hands"** is an example (clubs at 24% instead of 25%), from GlobalPokerSites and our own calculation. WPT Global hasn't given the real gap, only "slightly".
- **"Not for the shuffle":** no shuffle payout had been announced on 29 Dec. Check for an update before posting.
- **WPT Global's X post** wasn't opened directly; its text comes from outlets that quote it in full.
- **Suit stacks in the hook** exaggerate the gap; the screen says "not to scale".

## Review
- **Stills, two passes** (64 frames, then 24). Pass 1 fixes: "WPT GLOBAL" cut by its card header, the $600,000 title over a source strip, a muddy cross-fade, a stamp covering the question mark, counts hidden by coins, and an unsupported "DEALING AGAIN" label replaced with a quote.
- **Render:** **115.3 s** (about 1 s after the last word); **-15.6 LUFS**; **no black frames**; no still stretch over 1 s; 3,458 frames. Frames around the three joins match. Whisper recovers **291 words** on the final mix and 291 on the voice alone. The script (293 words) is over the ~260-word guide, but the length is inside 60-120 s.
- **Contact sheet and cover:** reviewed. The hook is inside the 3:4 crop and reads at 120 px wide.
- **Publish dry runs:** the Instagram and YouTube secrets aren't set in this session, so both scripts stop before checking anything. Checked by hand: IG line 1 107 chars, 5 hashtags; YT title 45 chars, no angle brackets; X post 278 chars. **The publish workflow's secrets were also empty in its 29 Dec run, so the 11:07 IST run will skip this reel unless they are added** (Settings -> Secrets and variables -> Actions).
