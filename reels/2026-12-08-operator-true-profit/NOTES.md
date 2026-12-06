# NOTES — 2026-12-08-operator-true-profit

**Title idea:** "Players lose. Who keeps it?" Why online casino operators struggle to see their real profit, in 75 seconds.

**File:** `reels/2026-12-08-operator-true-profit/2026-12-08-operator-true-profit.mp4`. It is 1080×1920 at 30 fps and 74.4 s long. The last word ends at 73.1 s, so the tail is 1.3 s. Integrated loudness is −15.7 LUFS, and `blackdetect` found no black frames. Whisper (small.en) recovered 165 words from the final mix and 165 from the voice alone. The contact sheet is `contact-sheet.jpg`, and the cover is `cover.png` + `cover-grid-3x4.png`. The post copy is in `POSTS.md`.

**Topic source:** requested directly by the creator in this session: "Why operators struggle to understand their actual profitability". It's an evergreen explainer, anchored on the one hard, recent number (GB Remote Gaming Duty 21% → 40% from 1 April 2026, plus Flutter's own estimate of the hit). If this is a row in the topic sheet, **mark that row Done** (this session can't read the sheet). It's dated 8 Dec because 6 Dec and 7 Dec are already taken.

## Script (about 170 words, our own wording)
1. You think casinos keep what players lose. In Britain, *40%* now goes to tax first.
2. Remote gaming duty jumped from 21% to 40% in *April.* Flutter estimated a $320 million hit for 2026, before mitigation.
3. *(1 s pause: the turn)* But tax is the easy part. The *hard* part is everything after it.
4. Start with gross gaming revenue: stakes minus winnings. It's the *headline* number.
5. Then the deductions. *Bonuses.* Game providers take a share of what their games win. Payment fees. Affiliates.
6. Each one sits in a different system, with its own *invoice,* format and timing.
7. Even net revenue isn't one number. Every contract can define *NGR* differently.
8. So a player can look profitable in one report, and *lose* money in another.
9. *(1 s pause: the verdict)* So 40% tax is the number everyone sees. Real *profit* is what's left after every invoice.
10. Work in iGaming? Ask finance for profit per player, after every *cost.* Send this to the colleague who only quotes GGR.
11. Players lose. Casinos keep a *fraction.*

The voice is Kokoro am_fenrir at 0.95×. SAY rules: the percentages spelled out, "three hundred and twenty million dollar", "twenty twenty-six", "N G R", "G G R", and "eye gaming".

**Voice check (asr.py "heard" lines):** every line was heard as written on the first take (15/15, 20/20, 13/13 … 6/6 script words matched). No regeneration was needed.

### Hook check
- **Candidates:**
  1. *Myth vs fact:* "You think casinos keep what players lose. In Britain, 40% now goes to tax first." ← **chosen**
  2. *Shock number:* "Online casino tax in Britain just jumped from 21% to 40%."
  3. *Curiosity gap:* "A casino can grow revenue and still lose money on a player."
- **Chosen:** #1. The first sentence has 7 words and ends at about 2.6 s. "40%", the biggest verified number, is spoken at about 4 s. It opens the loop "so what do they really keep?", which the waterfall (scene 4) and the verdict answer.
- **Frame 0:** the headline "What players lose / isn't profit.", a huge amber "£100" (labelled "what players lose · example"), and a white card with the amber revenue bar while coins drop into it (motion from the first frame). On "40%" the tax slice breaks off and falls away in red.

### Ending check
- **Verdict** (line 9, after a 1 s pause, 16 words): "So 40% tax is the number everyone sees. Real profit is what's left after every invoice." It calls back to the hook's 40%, with no new facts. On screen, the example waterfall's "left" column pulses and glows while "40%" and "profit?" sit under it.
- **CTA** (line 10, 21 words): the action is "Ask finance for profit per player, after every cost" (for iGaming staff, the main audience for a B2B topic), plus the share ask "Send this to the colleague who only quotes GGR". The CTA card ticks off the five costs, with the chip "↗ SEND TO THE COLLEAGUE WHO QUOTES GGR" and the 18+ line.
- **Loop line** (line 11, 5 words): "Players lose. Casinos keep a fraction." It echoes "You think casinos keep what players lose."
- End card: the takeaway, a bar shrinking from £100 to £20 (example), and "Follow for one of these every day". TTS_TAIL = 1.0 s.

## Sources
See `projects/2026-12-08-operator-true-profit/FACTS.md`. Main ones: GOV.UK "Gambling duty changes"; CMS, KPMG and Avalara on the 40% rate; HMRC/GOV.UK and the Gambling Commission on GGY (stakes minus winnings); Flutter's 26 Nov 2025 statement (GlobeNewswire) with RTÉ and Hargreaves Lansdown; Track360, Blask, Scaleo and Webopedia on cost types and varying NGR definitions; COGconnected (27 Nov 2026) on provider invoices in many formats, reconciled after the fact.

## Claims to double-check before posting
- The cost-stack sources (Track360, Blask, Scaleo, COGconnected) are trade or vendor sites, not regulators. That's why the script names the cost **types** only, and every amount on the waterfall (£100 → £20) and in the spreadsheet, contract and player scenes is labelled "example".
- Flutter's $320m is its own pre-mitigation estimate of the adjusted EBITDA impact for 2026 (Nov 2025). It is not an actual reported result.
- The 40% applies to Remote Gaming Duty (online casino, slots, instant-win). Remote betting moves to 25% only from April 2027. The script says "online casino" and "remote gaming", not betting.
- 18+ and "educational, not gambling advice" are on screen (CTA scene), in the IG caption, on X and in the YouTube description. No operator is presented as a recommendation; Flutter appears only as the source of an estimate.

## Style
`templates/night-glow` (the default). Built from the same kit as the 7 Dec reel, with new scenes: a revenue bar losing its 40% tax slice, a 21% → 40% bar chart with Flutter's estimate, a P&L with unknown rows, the GGR equation, an example cost waterfall, four invoices feeding a mismatched spreadsheet, two contracts giving two NGRs, one player with two answers, a live verdict waterfall, and a CTA checklist.

## Review
- **Stills review (one pass):** I moved the "APRIL 2026" chip off the 40% bar label and shortened the card label. I narrowed the P&L card so the big "?" no longer overlaps it, and moved the Tax-row tick off "−£40". I moved the "DON'T MATCH" stamp off the source tag and enlarged the contract formulas.
- **Contact-sheet fix (after the first full render):** scene 6's contract cards sat dim and still for about 2.5 s before "contract". They now enter brighter, bob, run a scan line, and show a pulsing "£ ?" until each NGR lands. The reel was then rebuilt with `build.sh`.
- **Cover:** "Players lose. / Who keeps it?" with the 40% stat (GOV.UK). Headline and stat sit inside the 3:4 crop.

## Needs your attention
- **Auto-publish:** this reel is marked `READY-TO-PUBLISH`, so the 05:37 UTC (11:07 IST) Actions run on **8 Dec** posts it. Delete that file if you want to hold it.
- **Topic sheet:** if this topic is a sheet row, mark it Done.
- **Publish dry runs:** both stopped before checking anything, because the IG/YT secrets aren't set in this environment. Offline checks of POSTS.md: the IG caption is 791 characters (line 1 is 122) with 5 hashtags; the X post is 280 characters; the YT title is 55 characters; there's no `<` or `>` in the file.
