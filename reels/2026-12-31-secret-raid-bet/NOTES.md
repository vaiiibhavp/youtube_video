# NOTES: 2026-12-31-secret-raid-bet

**Title idea:** "He bet on a secret raid. Five charges. One stuck." The first prediction-market insider-trading verdict: a US Special Forces soldier's Polymarket bets on the January 2026 Maduro raid, the five charges, and why a Manhattan jury convicted only on wire fraud (18 Dec 2026).

**Market: US (New York federal court; prediction markets)**

**File:** `reels/2026-12-31-secret-raid-bet/2026-12-31-secret-raid-bet.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **news day**. The last scheduled reel (30 Dec, aggregation) was a topic-sheet day (row 12), so the rotation goes to news. **No sheet row to mark Done today.** The next scheduled run is a sheet day: row 13 ("How to build a multi-brand, multi-jurisdiction platform"). It's dated 31 Dec because 8–30 Dec are taken (this run fired 19 Dec, 22:31 UTC). The 2026-12-19 longform project doesn't affect the rotation.

**Why this story:** the verdict came on 18 Dec 2026 and is covered by CNBC, Reuters, AP, Al Jazeera and iGaming Business (all 18–19 Dec). It's reported as the first prosecuted insider-trading case on a prediction market, and it has a clear mechanism to draw (secret → bets → payout → flag → five charges → one sticks, and why).

**Market choice:** the last three reels were n/a (30 Dec, tech explainer), n/a (29 Dec, creator request) and Australia (28 Dec, creator request); the last market-tagged scheduled reel was the US (27 Dec). Africa and Latin America were due, so I looked there first: nothing in Nigeria, Kenya, South Africa or Ghana from the last 48 hours met the two-source bar (search results were mid-2026 background). Morocco's planned cut in the tax on foreign online winnings (to 20% by 2031) had conflicting details across outlets (28% first step, 2% levy). Brazil's "may refund licence fees" follow-up (17–18 Dec) was covered by the 24 Dec reel's story and is still a proposal. The US verdict was clearly the strongest, best-sourced story of the day. Not UK-anchored.

**Private individuals:** the defendant is a named party in a public federal trial covered by national outlets, so this isn't a private-individual story in the CLAUDE.md sense. Even so, the video and post copy don't name him ("a United States Special Forces soldier"); the case and the mechanism are the subject. His defense is given a line (public news, didn't think it was illegal), and prosecutors' claims are attributed ("prosecutors say").

**Style:** `templates/paper-cut` with the creator's Lottie host, as `CLAUDE.md` says (the default since 10 Dec). The scheduled-task prompt still says light-window; I followed CLAUDE.md as the source of truth, as the 14–30 Dec runs did. Kit and helpers are copied from the 27 Dec reel (paper cards, two-word paper-strip captions with one red keyword, red seals, step badges, stamps, surprise ticks, "?" on question lines); the story and every scene are new. Two props build across the reel: a three-step board (THE SECRET → THE BETS → THE PAYOUT) and five numbered charge cards (shown as "?" in the promise, filled in one per spoken charge, then four stamped NOT GUILTY and WIRE FRAUD stamped GUILTY). **No other characters:** the soldier is an ID card with a grey placeholder circle, prosecutors are a courthouse, Polymarket is a plain text panel (no logo), the jury is a box of empty seats, and the warship is an object.

**Setup:** `sh setup.sh` ran cleanly; nothing to fix.

## Script (239 words, our own wording)
1. He bet on a secret raid. Then won over *$400,000.*
2. A jury heard five charges. Here's why only one *stuck.*
3. Step one. The secret. Prosecutors say a United States Special Forces soldier got classified *briefings* on a mission to capture Venezuela's Nicolás Maduro.
4. Step two. The bets. Between December 27th and January 2nd, he put more than $30,000 on *Polymarket,* mostly on Maduro being out by the end of January.
5. Step three. The payout. On January 3rd, his unit captured Maduro in Caracas. The bets paid out more than *$400,000.*
6. Polymarket flagged the trades and cooperated with the *investigation.*
7. He testified he didn't think it was illegal. His lawyers said he bet on public news, not *secrets.*
8. Prosecutors brought five charges. Using secret information. Stealing it. Commodities fraud. A money charge. And wire *fraud.*
9. *(1 s pause: the turn)* But the jury convicted him on just *one,* the wire fraud count.
10. Some jurors said the other four hit a legal question. Could New York try trades placed from a warship off *Venezuela?*
11. Prosecutors said yes: the money moved through firms in New York. For wire fraud, that was *enough.*
12. Wire fraud carries up to 20 years. Sentencing is set for June *25th.*
13. *(1 s pause: the verdict)* So four charges failed, but one wire was enough. Trading on secrets can still be *fraud.*
14. Trade on prediction apps? Polymarket says it reports suspicious trades. Send this to the friend who trades on *news.*
15. One secret raid. One charge that *stuck.*

Voice: **am_michael** at 1.0×, `TTS_LEAD=0.0`, `TTS_GAP=0.6`, `TTS_TAIL=1.0`. SAY rules: money and dates spelled out; "Maduro" uses the phoneme override `[Maduro](/mədˈʊɹoʊ/)`.

**Voice check (asr.py "heard"):** the first take had "Maduro" heard as "Majuro" (fixed with the phoneme override) and line 9 "...on just one. Wire fraud." heard as "Why are fraud?" (a phoneme override didn't help; reworded to "on just one, the wire fraud count", heard correctly). The first draft's hook sentence ran to 5.5 s and the promise ended at 12.4 s, so both were cut (see Hook check). Final take: every line heard correctly ("The bets" in line 4 comes back as "the bet").

**Sourcing change during the build:** line 11 first said "A juror said the transaction only had to cross through New York." That juror remark is in Reuters only (AP paraphrases the jurors on the venue question but not this), so I replaced it with what AP and Reuters both support: prosecutors argued New York could try the case because the money moved through firms there, and the wire fraud conviction shows it was enough for that count.

### Hook check
- **Candidates:**
  1. *Shock number / curiosity:* "He bet on a secret raid. Then won over $400,000." ← **chosen**
  2. *Myth vs fact:* "You think insider trading needs a stock. It doesn't."
  3. *Sharp question:* "Can you bet on a secret you're part of? A jury just answered."
- **Chosen:** #1. The first sentence ("He bet on a secret raid.") is 6 words and ends at about **1.5–2.0 s**; the hook line ends at about 4.9 s with the biggest verified number. It opens the loop (what happened to him?), which the turn (guilty on one of five) and the venue/wire answer close.
- **Lines 1–2:** "He bet on a secret raid. Then won over $400,000." / "A jury heard five charges. Here's why only one stuck." The promise ends at **8.8 s** (≤ 10 s). By then the viewer has seen the CLASSIFIED mission folder feeding a bet on a prediction-market phone, the "$400,000+" payout card, then five numbered "?" charge cards, a jury box, a red dashed outline around card 5 and "only one stuck".
- **Frame 0:** headline "HE BET ON A SECRET RAID. / WON OVER $400,000." over the CLASSIFIED folder, an arrow with a moving packet into a phone market screen ("Maduro out by end of January? YES/NO", labelled illustration) and a black "PAID OUT $400,000+" card that pops in over the first 0.6 s, with its SOURCE strip.

### Ending check
- **Verdict** (line 13, after a 1 s pause, 16 words): "So four charges failed, but one wire was enough. Trading on secrets can still be fraud." It answers the hook's loop, calls back to the secret, and says what it means (insider bets can still be prosecuted as fraud). No new facts. On screen: SECRETS folder → packet → a pulsing FRAUD card, four crossed charge chips and "1 wire = enough", with packets still moving.
- **CTA** (line 14, 18 words): the action is aimed at viewers who use prediction apps ("Polymarket says it reports suspicious trades", sourced), and the ask is "Send this to the friend who trades on news." On screen: a phone with example trades and a red flag, "suspicious trades get reported", a yellow "↗ SEND TO A FRIEND" chip, a "who trades on news" bubble and the 18+ line. The host shows "?" on "Trade on prediction apps?" and on the warship question.
- **Loop line** (line 15, 7 words): "One secret raid. One charge that stuck." It flows back into "He bet on a secret raid."
- **End card:** a red "1 RAID / 1 CHARGE STUCK" seal, a WIRE FRAUD card and "Follow for one of these every day", on terracotta.

## Sources
See `projects/2026-12-31-secret-raid-bet/FACTS.md`: CNBC, Reuters (via Yahoo), AP (via WEAU and Yahoo), Al Jazeera and iGaming Business, all 18–19 Dec 2026. Each claim has at least two of them; conflicting details (number of bets, exact stake) were dropped or reduced to what all agree on ("more than $30,000").

## Claims to double-check before posting
- "His unit captured Maduro" (Reuters, Al Jazeera) — the script doesn't say he took part in the raid himself.
- "Polymarket flagged the trades" is AP's wording; Reuters/Al Jazeera say it cooperated with the probe.
- Sentencing date "June 25" (Reuters, Al Jazeera); the year (2027) is implied, so the script says only "June 25th".
- The jurors' reasoning is attributed to "some jurors" (AP, Reuters), and prosecutors' venue argument to prosecutors (AP).
- The case could still be appealed; the video doesn't say anything about that.

## Review
- **Stills review (one pass, before the full render):** the hook's payout counter showed in-between values (e.g. "$120,000") in the first second, which isn't a sourced figure, so it now shows "$400,000+" from frame 0 and pops in scale instead; the CAPTURED stamp covered the calendar's "3" (moved below it); FLAGGED covered the trade rows (moved above the prosecutors' courthouse); NOT GUILTY / GUILTY stamps were unreadable over the charge text (card text now fades under NOT GUILTY, GUILTY moved below the card); the "NEWS" title was black-on-black (now plain ink); the "prosecutors say" chip covered the folder tab (moved up).
- **Render:** `sh build.sh` finished cleanly (frames 1,598 s).
- **Checks:** 111.9 s (1080×1920, 30 fps), last word at 110.7 s (tail 1.2 s); loudness −15.6 LUFS integrated; no black frames (`blackdetect d=0.1 pix_th=0.1`); Whisper (small.en) hears 242 words on the final mix and 242 on the voice alone.
- **Contact sheet:** reviewed. A few tiles land on a scene's 0.3 s entrance or on panels waiting for their spoken word (half opacity), so they look faint; the scenes themselves are full (checked in stills).
- **Cover:** `cover.png` and `cover-grid-3x4.png` reviewed: the hook "HE BET ON / A SECRET / RAID. WON / $400,000+" (last line yellow on a red block) sits inside the 3:4 crop and reads at 120 px wide. Source line: CNBC, Reuters, Al Jazeera.
- **Publish dry runs:** the IG/YT secrets aren't set in this build session, so both dry runs stop at the secrets check (`publish_instagram: IG_USER_ID and IG_ACCESS_TOKEN must be set`, same for YouTube). Instagram line 1 is 122 characters; the YouTube title is 59 characters and the description has no `<` or `>`. The real dry run happens in the Actions workflow before it posts.
