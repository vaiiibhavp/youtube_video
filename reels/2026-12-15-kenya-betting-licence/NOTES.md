# NOTES — 2026-12-15-kenya-betting-licence

**Title idea:** "KSh 50 million. Still no vote." Kenya's new online betting licence fee, the Senate committee that wants all six 2026 gambling rules scrapped, and why nothing changes before February.

**Market: Africa (Kenya)**

**File:** `reels/2026-12-15-kenya-betting-licence/2026-12-15-kenya-betting-licence.mp4` (see "Checks" below for duration, loudness and black frames). The contact sheet is `contact-sheet.jpg`, and the cover is `cover.png` + `cover-grid-3x4.png`. The post copy is in `POSTS.md`.

**Topic source:** a **news day** (scheduled run, 9 Dec). The last *scheduled* reel (12 Dec, slot-stopwatch) was a topic-sheet day (row 7), and its notes said the next run is a news day. 13 and 14 Dec were creator-requested and didn't change the rotation. **No topic-sheet row to mark Done today. The next sheet day is still row 8** ("Why account takeover is a growing risk for operators"). The story is from the last 48 hours: iGaming AFRIKA (8 and 9 Dec) and focusgn (7 Dec, updated 8 Dec) report that the Senate ended its 2026 sittings without voting. It's dated 15 Dec because 8–14 Dec are taken.

**Market choice:** the last three reels were US (14 Dec, Stake.US), US (13 Dec, card rips) and UK/generic (12 Dec, slot stopwatch, held). So today had to be non-US. I searched Brazil (SPA/Ministério da Fazenda: wind-down rules for licensed bets, a 15 Dec settlement deadline under Portaria SPA/MF nº 3.005; no single fresh 48-hour event with a primary text I could confirm) and Africa (Nigeria: no dated regulator news this week; South Africa: nothing new since the proposed 20% online GGR tax; Kenya: the Senate annulment story, with primary documents on parliament.go.ke). I picked Kenya.

**Style:** `templates/paper-cut` with the creator's Lottie host. The scheduled-task prompt still says "light-window (default style)", but `CLAUDE.md` (the source of truth, updated after the 14 Dec reel) makes paper-cut the creator's chosen default from 10 Dec, and this reel is dated 15 Dec. If you want this one in light-window instead, say so. The craft (one hero prop per line, two-word paper-strip captions, red seals, step badges, stamps, the "?" on the question line, surprise ticks on the big facts) is copied from the 14 Dec reel. The story is new.

**Setup:** `sh setup.sh` ran clean (exit 0). No fixes were needed.

## Script (155 words, our own wording; a little under the ~170-word guide, but the reel runs 72 s and each line carries one fact)
1. KSh 50 million. That's the fee for an online betting *licence* in Kenya.
2. Online bookmakers must also prove KSh 100 million in *capital.*
3. Those figures come from Kenya's new gambling rules, published in *June.*
4. Operators say the fees work like a tax, and could lock smaller firms *out.*
5. Now a Senate committee wants all six rules *scrapped.*
6. Licensing, advertising, foreign operators, even the national *lottery.*
7. *(1 s pause: the turn)* Here's the twist. The Senate never *voted.*
8. Its last sitting of 2026 ended on December 3, with no *decision.*
9. Sittings resume February 8. Until then, the rules stay in *force.*
10. And a Senate vote isn't final. The National Assembly gets 21 days to *weigh in.*
11. The government says the rules protect young *Kenyans.*
12. *(1 s pause: the verdict)* So the KSh 50 million rule survives 2026. February decides if it *lasts.*
13. Betting in Kenya? Check your site holds a Kenyan licence, and *send* this to a friend who bets.
14. KSh 50 million. Still no *vote.*

The voice is am_fenrir at 0.95×, TTS_LEAD 0.25. SAY rules: "KSh 50 million." at a sentence end is read "Fifty million Kenyan shillings." (with a phoneme override `[shillings](/ʃˈɪliŋz/)`), "KSh 50 million" mid-sentence is read "fifty million shillings", "KSh 100 million" is "a hundred million shillings", and also "twenty twenty-six", "December third", "February eighth" and "twenty-one days".

**Voice check (asr.py "heard"):**
- The first take heard "50 million shellings" in the hook and the loop line. Adding "Kenyan" fixed the loop line. The hook needed the phoneme override with a tense "i" (`ʃˈɪliŋz`). The first override (`ʃˈɪlɪŋz`) changed nothing. Now every line is heard correctly ("50 million Kenyan shillings", "100 million shillings", "December 3rd", "Feb. 8", "21 days", "Kenyans").

### Hook check
- **Candidates:**
  1. *Shock number:* "KSh 50 million. That's the fee for an online betting licence in Kenya." ← **chosen**
  2. *Curiosity gap:* "Six betting rules. A Senate committee wants them all gone."
  3. *Sharp question:* "Will Kenya scrap its new betting rules? Not this year."
- **Chosen:** #1. Its first sentence is "KSh 50 million." (3 words, spoken "Fifty million Kenyan shillings."), which ends at about **1.9 s**. The next word starts at 2.23 s. The full hook line ends at 4.9 s. It opens the loop "who pays that, and is it staying?", which the turn ("the Senate never voted") and the verdict ("survives 2026, February decides") answer.
- **Frame 0:** the headline "KSH 50 MILLION / FOR A BETTING LICENCE." and a licence certificate with a red "KSH 50M · LICENCE FEE" seal and "KSh 50,000,000". Banknotes start dropping in at 0 s, and the host pops in with surprise ticks at 0.15 s.

### Ending check
- **Verdict** (line 12, after a 1 s pause, 12 words): "So the KSh 50 million rule survives 2026. February decides if it lasts." It calls back to the hook's number and adds no new facts. It's accurate, because the rules stay in force until the Senate returns. On screen, the licence card swings on its pin and gets a green check, and a "FEB 2027" calendar page sways next to a pulsing "?".
- **CTA** (line 13, 18 words): the action is "check your site holds a Kenyan licence". The engagement ask is "send this to a friend who bets". The card has two green checks and the 18+ line, with the chip "↗ SEND TO A FRIEND WHO BETS". The host's "?" pops on "Betting in Kenya?".
- **Loop line** (line 14, 5 words): "KSh 50 million. Still no vote." It flows back into "KSh 50 million. That's the fee…".
- End card: a "KSH 50M · STILL NO VOTE" seal plus "Follow for one of these every day", on terracotta. TTS_TAIL is 1.0.

## Sources
See `projects/2026-12-15-kenya-betting-licence/FACTS.md` (11 claims, each with ≥ 2 sources). Primary: the Kenya Senate Order Paper of 1 Dec 2026 (parliament.go.ke) and the Gambling Control (Licensing) Regulations, 2026, Legal Notice 111 (Parliament library PDF: Second Schedule fees, Third Schedule capital). Trade and national press: iGaming Business (3 Dec, 9 Nov), iGaming AFRIKA (8 and 9 Dec), focusgn (7 Dec) and Kenyans.co.ke (4 Nov).

## Claims to double-check before posting
- **Vote status** comes from trade press (focusgn, iGaming AFRIKA), not from a Senate Votes and Proceedings record. Earlier iGB coverage (3 Dec) said the motion was carried to the afternoon sitting on 2 Dec. If the Senate did vote on 2 or 3 Dec, the turn is wrong. Both later reports (7 and 9 Dec) say it didn't.
- **Court status:** the reel only says "subject to High Court orders". Reports from August disagree on whether the higher fees and capital rules are currently suspended, so the reel doesn't say.
- "Operators say the fees work like a tax" is AGOK's position, and the screen attributes it to AGOK.
- The government line is a paraphrase of Mudavadi (iGB, iGaming AFRIKA), not a quote.
- "Published in June": the licensing rules were published on 29 June. The lottery rules followed on 2 July.

## Review
- **Stills review (one pass):** I moved the "ONLINE BETTING" stamp off the licence's subtitle (scene 0), narrowed the six Legal Notice papers so each "LN 11x" label reads (scene 2), and moved the verdict's check mark off the licence text (scene 11). Every scene has a hero prop and a SOURCE strip under each factual number. The captions sit at y 1215, above the host, and the right 110 px of the lower half is clear.

## Checks
- **Duration:** 71.9 s (1080×1920, 30 fps). The last word starts at 70.4 s and ends at about 70.7 s, so the tail is about 1.2 s (TTS_TAIL 1.0).
- **Loudness:** −15.5 LUFS integrated (ebur128).
- **Black frames:** none (`blackdetect` d=0.1, pix_th=0.1).
- **Whisper (small.en):** 162 words from the final mix and 158 from the voice alone, so the music bed doesn't mask the voice.
- **Contact sheet:** every scene is live, with captions above the host and no clipped text.
- **Cover:** "KSH 50 MILLION / STILL NO VOTE" with a KSh 50M seal (LN 111, FACTS #1), chips "KSh 100M capital · Senate panel · Feb 8" and the Lottie host. The headline, stat and tagline sit inside the 3:4 crop.
- **Publish dry runs:** not run here, because the IG/YT secrets aren't set in this session. The Actions workflow dry-runs before posting.
