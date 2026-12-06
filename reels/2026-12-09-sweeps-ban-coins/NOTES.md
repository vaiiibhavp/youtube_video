# NOTES — 2026-12-09-sweeps-ban-coins

**Title idea:** "The ban isn't your deadline." What happens to your Sweeps Coins when a US state bans sweepstakes casinos, from the player's side, in 77 seconds.

**File:** `reels/2026-12-09-sweeps-ban-coins/2026-12-09-sweeps-ban-coins.mp4`. It is 1080×1920 at 30 fps and 77.3 s long. The last word ends at 76.1 s, so the tail is 1.3 s. Integrated loudness is −15.4 LUFS, and `blackdetect` found no black frames. Whisper (small.en) recovered 185 words from the final mix and 184 from the voice alone. The contact sheet is `contact-sheet.jpg`, and the cover is `cover.png` + `cover-grid-3x4.png`. The post copy is in `POSTS.md`.

**Topic source:** requested by the creator in this session (US sweepstakes topics, #7: "What happens to your coins when a state bans sweeps", from the player's point of view). It's anchored on the Oklahoma ban (in force 1 Nov 2026) and California's (1 Jan 2026), with operator cutoffs reported by Sweepsy, LCB, Deadspin, Casino.com and PlayUSA. Dated 9 Dec because 6–8 Dec are already taken.

## Script (about 180 words, our own wording)
1. A sweeps ban isn't your real *deadline.* Yours can come sooner.
2. Oklahoma's sweeps casino ban took effect November 1. Baba Casino took its last redemption requests on October *20.*
3. After that, coins left in Oklahoma accounts couldn't be played or *redeemed.*
4. *(1 s pause: the turn)* And every site sets its *own* rules.
5. Modo let players redeem until November 1. Stake.us said players could still redeem *afterwards.*
6. Exits usually come in steps. Coin sales stop first, then play, then *redemptions.*
7. California went the same way. Its ban took effect January 1, and sites like Modo set a December 31 *cutoff.*
8. But a deadline only helps if you can cash out. Most sites need you to verify your *ID* first.
9. And that can take *days.* Many also set a minimum, often 50 to 100 coins.
10. Miss the cutoff, or sit under the minimum, and the balance can be *forfeited.*
11. *(1 s pause: the verdict)* So the law sets one date. Your *site* sets the one that counts.
12. Playing sweeps in a state debating a ban? Verify your ID now, and *send* this to the friend with coins sitting there.
13. The ban isn't your *deadline.*

The voice is Kokoro am_fenrir at 0.95×. SAY rules: the dates read as ordinals ("November first", "October twentieth"…), "fifty to a hundred", "Stake dot U S", "I D", and "Mo-doe".

**Voice check (asr.py "heard" lines):** one regeneration. The first take's "ban date" was heard as "Band-Aid"/"band date", and "ban started" as "Band started". I reworded the hook to "A sweeps ban isn't your real deadline", the loop line to "The ban isn't your deadline", and used "ban took effect". In the final take every line is heard as written (Whisper matched 5/5 to 22/22 words per line).

### Hook check
- **Candidates:**
  1. *Direct "you" stake / myth vs fact:* "A sweeps ban isn't your real deadline. Yours can come sooner." ← **chosen**
  2. *Shock number:* "Oklahoma's sweeps ban started November 1. One site's cutoff was 12 days earlier."
  3. *Sharp question:* "Sitting on Sweeps Coins in a state debating a ban? Your clock started already."
- **Chosen:** #1. The first sentence has 7 words and ends at about 2.5 s. The stake is the viewer's own coins. It opens the loop "how much sooner?", which line 2 answers (Oct 20 vs Nov 1) and the verdict closes.
- **Frame 0:** the headline "A ban isn't your / real deadline.", an example wallet "1,250 Sweeps Coins" with a red "redeem by ? · 00:59" countdown ticking, a timeline with the "BAN · NOV 1" flag, and a pulsing amber "your deadline: ?" (motion from the first frame). On "deadline" a cutoff flag appears; on "sooner" it slides back to Oct 20, and the hero becomes "12 days sooner".

### Ending check
- **Verdict** (line 11, after a 1 s pause, 13 words): "So the law sets one date. Your site sets the one that counts." It answers the hook, with no new facts. On screen, a clock ring keeps turning around "your site · OCT 20 (example cutoff)" next to "the law · NOV 1".
- **CTA** (line 12, 21 words): the action is "Verify your ID now" (for sweeps players in states debating bans), plus the share ask "send this to the friend with coins sitting there". The card toggles on "Verify your ID now / Find your site's cutoff / Know the minimum", with the chip "↗ SEND TO THE FRIEND WITH COINS SITTING THERE" and the 18+ line.
- **Loop line** (line 13, 5 words): "The ban isn't your deadline." It flows back into "A sweeps ban isn't your real deadline…".
- End card: the takeaway plus "Follow for one of these every day". TTS_TAIL = 1.0 s.

## Sources
See `projects/2026-12-09-sweeps-ban-coins/FACTS.md` (8 claims, each with ≥ 2 sources). Main ones: LCB (1 Nov 2026), Sweepsy (14 Oct 2026, quoting Baba's T&C), Deadspin (3 Nov 2026), Gambling.com and Action Network (Oklahoma SB 1589), Casino.com (Modo, California), Sweepsy (WOW Vegas, California), PlayUSA (Win Zone forfeiture, 7 Oct 2026), GamblingSitesUSA (phased exits), Casino.org and TheLines (ID verification), and Deadspin, Next.io and Win.gg (minimums).

## Claims to double-check before posting
- Mostly trade, affiliate and news sites, not regulators. Every operator detail traces to the operator's own email or T&C as quoted by two outlets (Baba, Modo, Stake.us, WOW Vegas). Stake.us's post-ban redemption is attributed ("said").
- "12 days sooner" = Baba's 20 Oct request cutoff vs the 1 Nov ban. It's one site, labelled "one Oklahoma site's cutoff".
- Minimums differ by site ("often 50 to 100"). Forfeiture is hedged ("can be forfeited").
- **Left out (unconfirmed):** the NY–VGW settlement's reported one-year redemption window for players without notice (not in the AG press release, and the settlement PDF couldn't be read). Worth a follow-up reel if confirmed.
- The Oklahoma outline is a simplified drawing, labelled "illustrative".

## Style
`templates/night-glow` (the default). Same kit as the 8 Dec reel, with new scenes: a ban-vs-cutoff timeline, an Oklahoma outline locking, a frozen wallet with Play/Redeem locking and "NOT REDEEMABLE", three sites with spinning dates, a three-cutoff timeline, three exit steps, California's calendar flip, an ID-verification screen, a minimum meter, a forfeited balance with a cutoff clock, and a law-vs-site verdict.

## Review
- **Stills review (one pass):** I moved the countdown chip off the wallet label, enlarged the wallet and pushed the timeline down, and added a frame-0 "your deadline: ?" hero so the lower stage isn't empty. I also narrowed the Baba/Modo flags so they no longer touch.
- **Contact-sheet fix (after the first full render):** scene 8's right half was empty for about 2.5 s before "minimum". The meter now enters dimmed at the scene start and lights up on the word. The reel was then rebuilt with `build.sh`.
- **Cover:** "The ban isn't / your deadline" with the "12 days" stat (one site's cutoff vs the Oklahoma ban; Sweepsy, LCB). Headline and stat sit inside the 3:4 crop.

## Needs your attention
- **Auto-publish:** marked `READY-TO-PUBLISH`, so the 05:37 UTC Actions run on **9 Dec** posts it (00:37 ET, which is early for a US audience; posting by hand in the US afternoon may reach more people). Delete the file to hold it.
- **Publish dry runs:** not run here (no IG/YT secrets in this environment). Offline checks of POSTS.md: the IG caption is 801 characters (line 1 is 99) with 5 hashtags; the X post is 254 characters; the YT title is 45 characters; there's no `<` or `>`.
