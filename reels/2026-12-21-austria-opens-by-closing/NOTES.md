# NOTES: 2026-12-21-austria-opens-by-closing

**Title idea:** "Austria opens by closing first." Austria's online casino reform in three dates (31 Dec 2026 stop, 1 Jan 2027 licences, 1 Oct 2027 live), two player rules (one exclusion register, one cross-site deposit limit) and the nine-month gap where only win2day is legal online.

**Market: Europe (Austria)**

**File:** `reels/2026-12-21-austria-opens-by-closing/2026-12-21-austria-opens-by-closing.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **news day**. The last scheduled reel (20 Dec) was a topic-sheet day (row 9), so today is news. **No sheet row to mark Done today.** The next sheet day is row 10 ("How to make an iGaming platform resilient during peak traffic"). It's dated 21 Dec because 8–20 Dec are taken.

**Freshness:** the Nationalrat voted on Wed 9 Dec 2026, and coverage ran 9–11 Dec (ORF/APA on 9 Dec, iGB and CasinoBeats on 10 Dec, DLA Piper and casinos.com on 11 Dec). That's about 2.5 days before this run (13 Dec, 22:31 UTC), so it's just outside the strict 48-hour window. I picked it anyway because nothing fresher met the sourcing bar in a rotation-due market. The 11–13 Dec items I found were Stake.us halting US sign-ups (already covered on 14 Dec), Georgia's proposed tighter rules (one outlet, proposal stage) and Cameroon's 5% winnings tax (Africa, which was two reels ago). The story is still live: the 31 Dec cut-off is 18 days away, and the Bundesrat takes up the bill on 17 Dec (per iGB).

**Market choice:** the last three reels were n/a (20 Dec, tech explainer), Africa (19 Dec, Nigeria) and Latin America (18 Dec, Argentina), so I looked at the US and Europe. The US candidates were already covered (Stake.us) or past their deadline (D.C. shelved its bill on 2 Dec). Austria isn't UK-anchored. The UK cap (≤ 1 in 4) is untouched.

**Style:** `templates/paper-cut` with the creator's Lottie host, as `CLAUDE.md` says (the default since 10 Dec). The scheduled-task prompt still says light-window. I followed CLAUDE.md as the source of truth, as the 14–20 Dec runs did. The craft is copied from the 20 Dec reel: two-word paper-strip captions with one red keyword, red seals, step badges (the three dates), stamps ("FIRST", "PASSED"), surprise ticks, and the "?" on question lines. The story and every scene are new. One prop builds across the reel: the three-date timeline, introduced at frame 0 and lit pin by pin. It returns in the turn (the gap bracket and month dots), the verdict and the end card. **No other characters:** players are a phone labelled PLAYER, and operators are generic site cards ("site A", "licensed B", all labelled example).

**Setup:** `sh setup.sh` ran clean (exit 0). No fixes were needed.

## Script (~200 words, our own wording)
1. Austria opens by closing *first.*
2. In sixty seconds: how its online casinos open, in three dates, two player rules and one nine-month *gap.*
3. Today, one company holds Austria's only online licence: the state lottery's site, *win2day.*
4. On December ninth, the lower house of parliament voted to end that *monopoly.*
5. Date one. By the end of twenty twenty-six, every unlicensed site must *stop.* Keep going, and you wait eighteen months for a licence.
6. Date two. From January first, twenty twenty-seven, licences can be granted. And there's no *cap* on how many.
7. Date three. October first, twenty twenty-seven. The first new licences go *live.*
8. So what do players get? Rule one. One central *register.* Block yourself once, and you're blocked at casinos, slot halls and gambling sites.
9. Rule two. One deposit *limit* that counts across every site, not one per site. Regulators can also block illegal sites and their payments.
10. *(1 s pause: the turn)* But here's the catch. For about nine months, only *win2day* stays legal online.
11. Industry groups warn that gap could push players to *offshore* sites.
12. *(1 s pause: the verdict)* So Austria opens by closing first. The test: will players *wait* nine months?
13. Playing in Austria? Check your site is licensed before New Year. Would you wait nine months? Tell me *below.*
14. An opening that starts with *shutdowns.*

The voice is am_fenrir at **1.0×** (up from 0.95) and `TTS_LEAD` is 0.05, so the hook lands inside 2 s. SAY rules: win2day gets a phoneme override `[win two day](/wˈɪn tˈuː dˈeɪ/)`, because the first try, /wˈɪn tə dˈeɪ/, was heard as "win today". "licence" is spelled "license" for Kokoro, and "offshore" is hyphenated.

**Voice check (asr.py "heard"):** every line was heard correctly after the win2day fix. Whisper writes numbers as digits ("2026", "18 months"), which is expected. Three hook drafts were too slow ("Austria will open online casinos by shutting them first." 3.42 s, "Austria's casino opening starts with shutdowns." 2.74 s, "Austria opens online casinos by closing." 2.41 s), so I cut it to five words.

### Hook check
- **Candidates:**
  1. *Curiosity gap / paradox:* "Austria opens by closing first." ← **chosen**
  2. *Direct "you" stake:* "In Austria, your deposit limit will follow you to every site."
  3. *Shock number:* "One online licence for a whole country. Soon there's no cap."
- **Chosen:** #1, 5 words, ending at **1.69 s**. It opens a loop (how do you open by closing?), which the three dates pay off. The turn (the nine-month gap) and the verdict ("will players wait?") close it.
- **Promise:** line 2, "In sixty seconds: how its online casinos open, in three dates, two player rules and one nine-month gap.", ends at **9.40 s** (≤ 10 s). By 10 s the viewer has seen the three date pins pop in, two greyed "RULE 1 ?" and "RULE 2 ?" cards, and the red "≈ 9 MONTHS" bracket.
- **Frame 0:** the headline "AUSTRIA OPENS / BY CLOSING FIRST." over a swinging green "OPEN" sign, with the timeline below and a yellow dot already moving along it. The sign flips to "CLOSED" on "closing" (about 1.2 s), and a red "FIRST" stamp lands on "first", with surprise ticks on the host.

### Ending check
- **Verdict** (line 12, after a 1 s pause, 13 words): "So Austria opens by closing first. The test: will players wait nine months?" It calls back to the hook and the nine-month figure from the turn, and adds no new facts or jargon. It's a question with stakes for players. On screen, the CLOSED sign keeps swinging, a clock's hand ticks, and a dot runs across the gap on the timeline, followed by "WAIT?".
- **CTA** (line 13, 19 words): the action is "Check your site is licensed before New Year" (for players, per the news-day rule). The ask is "Would you wait nine months? Tell me below." On screen, a "BEFORE NEW YEAR" checklist (open the licence page, look for an Austrian licence, no licence means it must stop by 31 Dec), a yellow "CHECK THE LICENCE" chip, a "WOULD YOU WAIT 9 MONTHS?" chip, and the 18+ line. The host shows "?" on both question lines.
- **Loop line** (line 14, 6 words): "An opening that starts with shutdowns." It flows back into "Austria opens by closing first."
- **End card:** a "SHUT, THEN OPEN / 31 DEC → 1 OCT" seal, the timeline with a moving dot, and "Follow for one of these every day", on terracotta.

## Sources
See `projects/2026-12-21-austria-opens-by-closing/FACTS.md`. The primary source is the Austrian Parliament's Parlamentskorrespondenz Nr. 1210 (9 Dec 2026). The others are ORF, heute.at, vienna.at (APA), iGB, DLA Piper, CasinoBeats and casinos.com. Every voiced claim has ≥ 2 sources.

## Claims to double-check before posting
- **The Bundesrat** still has to take up the bill (iGB says 17 Dec, "usually a formality"). If it stalls, the dates could move. Every post says "lower house".
- **"Only win2day stays legal online" for about nine months**: ORF/APA say other providers can operate legally only "from autumn". Strictly, the gap runs 1 Jan → 1 Oct 2027. The script says "about nine months".
- **The industry warning** is attributed and hedged ("warn … could"). It's the ÖVWG president in iGB plus the betting association in ORF (June).
- I dropped the deposit-limit amounts, the €5 stake and the 90/15-minute break (the sources conflict on whether they apply to online play or machines), the 70% illegal-share figure and the €467m revenue estimate (one source each).

## Review
- **Stills review (one pass):** in "the catch" scene, the timeline labels collided with the gap bracket and month dots, so I moved the bracket and dots below the line. In the verdict, "WAIT?" touched the "9 MONTHS" bracket label, so I moved the clock and "WAIT?" up. In the end card, the seal's date label overflowed, so I shortened it to "31 DEC → 1 OCT". Every scene has a hero prop, the captions sit at y 1215 above the host, there's a SOURCE strip under every factual figure, and the right 110 px of the lower half is clear.

## Checks
- **Duration:** 90.7 s (1080×1920, 30 fps). The last word ends at 89.57 s, so the tail is 1.09 s (TTS_TAIL 1.0).
- **Loudness:** −15.6 LUFS integrated (ebur128).
- **Black frames:** none (`blackdetect` d=0.1, pix_th=0.1).
- **Whisper (small.en):** 212 words from the final mix and 211 from the voice alone.
- **Contact sheet:** every scene is live. A few sampled frames land mid-entrance (the promise scene before its date pins pop, and the "18" and licence stack still building). That's expected.
- **Cover:** the hook "AUSTRIA / OPENS BY / CLOSING" (the last line yellow on a red block), the "ONLINE CASINOS" kicker, a "9 / MONTH GAP · 1 JAN–1 OCT 2027" seal with "Source: Austrian Parliament · iGB", and the Lottie host. The 9 months is derived from the two sourced dates (FACTS #13). The whole hook sits inside the 3:4 crop and is readable at 120 px wide.
- **Publish dry runs:** not run here, because the IG/YT secrets aren't set in this session (both scripts exit asking for them). The Actions workflow dry-runs before posting.
