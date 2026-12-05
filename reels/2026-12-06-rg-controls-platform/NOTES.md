# NOTES — 2026-12-06-rg-controls-platform

**Title idea:** "One sign-up. Every site locked." How British gambling platforms actually enforce self-exclusion, deposit limits and harm signals, in 85 seconds.

**File:** `reels/2026-12-06-rg-controls-platform/2026-12-06-rg-controls-platform.mp4`. It is 1080×1920 at 30 fps and 84.4 s long. The last word ends at 83.2 s, so the tail is 1.2 s. Integrated loudness is −15.5 LUFS, and `blackdetect` found no black frames. Whisper (small.en) recovered 193 words from the final mix and 194 from the voice alone. The contact sheet is `contact-sheet.jpg`, and the cover is `cover.png` + `cover-grid-3x4.png`. The post copy is in `POSTS.md`.

**Topic source:** a **topic-sheet day**, row 5 ("Building responsible gambling controls into the platform: limits, self-exclusion, behavioral signals, audit trails, and how these controls interact across brands and markets"). 5 Dec was news (the CFTC rule), so 6 Dec takes the sheet, as the 5 Dec notes planned. It's anchored on Great Britain's rules (GAMSTOP, RTS 12 financial limits, SR 3.4.3 customer interaction), with the July 2026 GAMSTOP figure as the hook. **Please mark row 5 Done** in the sheet; this session can only read it. The next sheet day (8 Dec) should take row 6 ("What 'real time' means in iGaming analytics").

## Script (about 200 words, our own wording)
1. Over 600,000 people have locked themselves out of online *gambling.* One sign-up covers every British site.
2. The scheme is *GAMSTOP.* Since 2020, every online operator licensed in Britain has had to join it.
3. *(1 s pause: the turn)* But a lock is only as strong as the *platform* behind it. So what does the code actually do?
4. Check one: *self-exclusion.* Sites check GAMSTOP at sign-up, at every log-in, and check every player every 24 hours.
5. Check two: *limits.* Since October 2025, British sites must prompt you to set one before your first deposit.
6. Lowering a limit works *immediately.* Raising it waits at least 24 hours, and you confirm again.
7. And from the end of September, a deposit limit counts only what you pay in. Hit it, and the *cashier* says no.
8. Check three: *signals.* Operators must watch spend, time and patterns, and flag risk for a person to act on.
9. Build it once: one player record and one *audit trail,* shared by every brand.
10. *(1 s pause: the verdict)* So 600,000 locks hold only because every site *checks* them, every day.
11. Gambling online? Set a deposit *limit* before you play, and send this to a friend who bets.
12. One sign-up. Every site *locked.*

The voice is Kokoro am_fenrir at 0.95×. The SAY rules cover "600,000" ("six hundred thousand"), GAMSTOP ("Gam Stop"), "twenty twenty", "October twenty twenty-five", "twenty-four hours", and "sign up"/"log in" (said without hyphens).

**Voice check (asr.py "heard" lines):** every line was heard as written. Whisper writes GAMSTOP as "Gamestop"/"game stop", which is the correct sound. "600,000" is heard as "600 ,000". No regeneration was needed. Whisper matched 16–22 script words per line on the voice alone, and all 12 lines were heard as written.

### Hook check
- **Candidates:**
  1. *Shock number:* "Over 600,000 people have locked themselves out of online gambling." ← **chosen**
  2. *Direct "you" stake:* "Raising your betting limit now takes at least 24 hours."
  3. *Curiosity gap:* "One sign-up locks you out of every British gambling site."
- **Chosen:** #1. It has 10 words and the biggest verified number (614,738 on GAMSTOP Online, July 2026, rounded down to "over 600,000"). The stake is the viewer's own safety and money. The number is spoken by **2.0 s**, and the sentence ends at 5.2 s. It opens the loop "how does one sign-up stop every site?", which lines 3–9 answer and the verdict closes.
- **Frame 0:** the headline "600,000 people / locked out." and a huge amber counter rolling up from 598,000 to 614,738 (motion from the first frame), above a 3×3 grid of illustrative site cards that lock one by one on "One sign-up". The scene 0 headline is drawn at full opacity from frame 0.

### Ending check
- **Verdict:** "So 600,000 locks hold only because every site checks them, every day." It has 12 words, follows a 1 s pause, calls back to the hook's number and lock, and tells the viewer that the protection depends on the platform's checks. ✓
- **CTA:** "Gambling online? Set a deposit limit before you play, and send this to a friend who bets." It has 17 words, one concrete action (set a limit) and one engagement ask (send). On screen there's a "Deposit limit" toggle card plus a pulsing "↗ SEND TO A FRIEND WHO BETS" chip. ✓
- **Loop line:** "One sign-up. Every site locked." It has 6 words and echoes the hook, so the replay flows into "Over 600,000 people…". ✓
- **No new facts or numbers** in the ending, no unexplained jargon, no claims about named companies, no "thanks for watching" and no voiced follow. ✓
- **Picture:** the verdict scene keeps moving (rotating 24 h ring, glowing padlock, a bobbing chip). The end card shows the takeaway plus "Follow for one of these every day" (on screen only). The video ends 1.2 s after the last word (`TTS_TAIL=1.0`). ✓

## Sources (details and quotes in `projects/2026-12-06-rg-controls-platform/FACTS.md`)
- GAMSTOP H1 2026 data (16 Jul 2026): https://www.gamstop.co.uk/corporate/blog/biannual-data-2026 + GamblingNews (16 Jul 2026)
- Gambling Commission, "New rules empowering consumers…" (4 Feb 2025) and RTS 12 financial limits
- Gambling Commission, implementation extension for deposit limits (26 May 2026)
- CMS Law-Now (GAMSTOP mandatory 2020; consumer-led tools; customer interaction), Popplestone Allen (GAMSTOP checks), Bird & Bird (deposit limits, Oct 2025), iGaming Business (8 Oct 2025)

## Claims to double-check
- **614,738** is GAMSTOP's July 2026 figure for people "currently on Gamstop Online". The script says "over 600,000", and the screen and cover give the date. A newer figure (e.g. a January 2027 release) would supersede it.
- **"Every British site"** means every online operator licensed in Great Britain (SR code 3.5.5). Northern Ireland is outside GB licensing, but GAMSTOP describes itself as UK-wide. The caption says "Great Britain".
- **"From the end of September"**: phase two of the deposit-limit change was extended from 30 June to the end of September 2026 (the Commission's notice of 26 May 2026). It's already in force by today.
- **Decreases "immediately"**: this is RTS 12D's current wording ("unless systems/technical failures prevent it").
- **"One player record and one audit trail shared by every brand"** is design advice, labelled on screen as "a design pattern, not a quoted rule".
- **Dropped:** older cumulative and active-exclusion figures, the 2018 launch date, and the under-25 share.

## Style
I used **Night Glow** (`templates/night-glow`). CLAUDE.md makes it the creator's default "from 2026-12-06", and this is the first reel dated 6 Dec. The scheduled prompt still says light-window, but it also says CLAUDE.md is the source of truth, so I followed CLAUDE.md. Light Window remains available if the creator prefers it. The look is a navy night sky with white UI cards floating on it, huge amber hero numbers (614,738 · 2020 · 24h · 31 OCT 2025 · 24 h · 30 SEP 2026 · 600,000+), 1-2-3 step dots and a dawn shift for the verdict, CTA and end card. Scenes: a locking site grid, a GAMSTOP hub-and-spoke diagram, the "promise vs platform" turn, three checkpoint cards plus a scanning player table, a sign-up form with a limit prompt, a lower/raise split with a running countdown, a cashier hitting the limit, a risk dashboard flagging to human review, and brands feeding one player record and a scrolling audit trail. No brand logos are drawn, and GAMSTOP appears only as text.

- **Setup:** `sh setup.sh` completed cleanly with no fixes needed.
- **Stills review (one pass):** I rebuilt the scene 1 hub-and-spoke (operators now ring the hub evenly instead of hanging below it and overlapping the label), removed the arrow that collided with "the promise" on the turn scene, and moved the "NO" stamp off the cashier button.
- **Contact-sheet fix (after the first full render):** scene 1's right half was empty for about 4 s before "operator", and scene 4's form had an empty gap until "prompt". The operator ring and the limit-prompt box now enter dimmed at the scene start and light up on their words. The reel was then rebuilt with `build.sh`.

## Needs your attention
- **Topic sheet:** mark **row 5** ("Building responsible gambling controls into the platform") **Done**. The next sheet day should take row 6.
- **Style switch:** this is the first night-glow reel. The scheduled prompt still names light-window. You may want to update the stored prompt so the two agree.
- **Publish dry runs:** both stopped before checking anything because the secrets aren't set in this build environment. Instagram said "IG_USER_ID and IG_ACCESS_TOKEN must be set", and YouTube said "YT_CLIENT_ID, YT_CLIENT_SECRET and YT_REFRESH_TOKEN must be set". I checked the POSTS.md fields offline against the publishers' own limits: the IG caption is 921 characters with 5 hashtags, and the YT title is 52 characters, with no `<` or `>` in the title or description. The 05:37 UTC GitHub Actions run does its own dry run before posting.
