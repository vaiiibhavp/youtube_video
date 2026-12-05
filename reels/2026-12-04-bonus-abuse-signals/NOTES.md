# 2026-12-04 — Bonus abuse as a data and platform problem

**File:** `reels/2026-12-04-bonus-abuse-signals/2026-12-04-bonus-abuse-signals.mp4`. It is 1080×1920 at 30 fps and 1:27.6 (87.57 s) long. The last word ends at 86.3 s, so the tail is 1.3 s. Integrated loudness is −15.5 LUFS, and `blackdetect` found no black frames. The contact sheet is `contact-sheet.jpg`, and the cover is `cover.png` + `cover-grid-3x4.png`. The post copy is in `POSTS.md`.

**Topic source:** the creator's topic sheet, row 4 ("Bonus abuse as a data and platform problem"). This is a **topic-sheet day**: 2 Dec was the sheet (row 3), 3 Dec was news, so 4 Dec takes the sheet. (The earlier 4 Dec long-form AI-agents video was a creator-requested piece and didn't use a daily slot.) **The sheet's Status column wasn't updated and no video link was added**: this session has no Google Sheets connector and the sheet is only readable through its public CSV export. See "Needs your attention".

## Title ideas
- "Bonus abuse: how casinos spot it without punishing you"
- "£10 bonus, £500 of play. Not any more."

## Script (as voiced)
1. A £10 bonus with 50x wagering meant £500 of play before you could cash out.
2. In Britain, that's over. Since January 19, wagering is capped at 10x. The same bonus now needs £100 of play, at most.
3. Simpler offers help genuine players. But operators still face bonus abuse: one person, many accounts, the same offer again and again.
4. So who's real? First, linked accounts: the same name, address or birthday hiding behind different emails.
5. Then devices. Five new accounts on one phone in an hour is a pattern. So is one card funding them all.
6. *(1 s pause)* Here's the catch. On its own, every signal is innocent. Families share wifi. Flatmates share a laptop.
7. So good platforms score signals together, and send the high scores to a person, not an automatic ban.
8. Players have protection too. Since 2018, after action by the UK's competition watchdog, you can withdraw your own deposit without wagering it first.
9. And any restriction must be clear up front. Vague terms can't be used to keep your money.
10. *(1 s pause)* Ten times is the ceiling. Catching cheats takes data, not vague terms.
11. Claiming a bonus? Check the wagering number, and stick to one account.
12. Ten pounds. Ten times. Read the terms.

~190 words.

## Ending check
- **Verdict** (line 10, after a 1 s pause): "Ten times is the ceiling. Catching cheats takes data, not vague terms." 12 words. Calls back to the hook's wagering number and says what it means for the viewer (abuse checks can't be an excuse to keep their money). No new facts.
- **Action** (line 11): "Claiming a bonus? Check the wagering number, and stick to one account." Spoken to players, concrete. The story is B2B-ish, and this line is the end-user line.
- **Loop line** (line 12): "Ten pounds. Ten times. Read the terms." 7 words; replays into "A £10 bonus with 50x wagering…".
- No new numbers, no unexplained jargon, no named company in the ending, no "thanks for watching", no voiced follow call.
- Picture: the verdict card stays live (bars bumping a pulsing 10× ceiling, data packets flowing into a node); the end card shows the takeaway, four cycling chips and "Follow for one of these every day" on screen only. `TTS_TAIL=1.0`.

## Sources (details and quotes in `projects/2026-12-04-bonus-abuse-signals/FACTS.md`)
- UK Gambling Commission, "Gambling promotions to be safer and simpler" (26 Mar 2025, in force 19 Jan 2026): https://www.gamblingcommission.gov.uk/news/article/gambling-promotions-to-be-safer-and-simpler
- Wiggin LLP, "Gambling promotions face new regulations" (27 Mar 2025): https://wiggin.co.uk/?p=24416
- Bird & Bird: https://mediawrites.twobirds.com/post/102k6s4/gambling-commission-introduces-new-rules-on-consumer-promotional-offers
- CMA press release (1 Feb 2018): https://www.gov.uk/government/news/gambling-sector-told-to-raise-its-game-after-cma-action
- CMA do's and don'ts for firms (Aug 2018): https://www.gov.uk/government/publications/online-gambling-promotions-dos-and-donts/online-gambling-promotions-dos-and-donts-for-online-gambling-firms
- Gambling Commission, "Online firms told to take immediate action against unfair terms" (1 Feb 2018): https://www.gamblingcommission.gov.uk/news/article/online-firms-told-to-take-immediate-action-against-unfair-terms-and
- Racing Post (Feb 2018): https://www.racingpost.com/news/bookmakers-warned-cma-will-take-action-against-unfair-online-promotions/317886

## Claims to double-check
- **"Since 2018 … you can withdraw your own deposit without wagering it first."** The 2018 undertakings were given by named firms (Ladbrokes, William Hill, PT Entertainment, later others); the CMA and the Gambling Commission said all operators must follow them. The script says "after action by the UK's competition watchdog", which matches. If you want to be stricter, it could say "UK regulators expect".
- **Date wording:** the script says "Since January 19" (2026 is implied, and 19.01.2026 is on screen). Bird & Bird's older note says 19 Dec 2025, the original date before the regulator moved it.
- The 10× cap applies to Great Britain–licensed operators only.
- **Illustrative content:** names, addresses, birthdays, emails, the card ending 4821, "five accounts in one hour", risk weights/score, £20/£10 balances, the bonus terms and the "vague term" quote are all examples and are labelled on screen.
- Dropped: vendor statistics on bonus abuse share of fraud (Sumsub 63.8%) — single vendor source.

## Style
`templates/light-window` (the default look; no presenter). It suits a step-by-step explainer: a bonus calculator, a linked-accounts table, device/card panels, a risk gauge and a balance screen all read well inside the browser-window card. Built from the template with the 3 Dec project's helpers (clock/stamp/SRCX kit).

## Setup notes
`sh setup.sh` ran cleanly on this machine; no fixes needed.

## Voice check
asr.py heard every line correctly ("£10" → "10-pound", "50x" → "50 times", "£500" → "500 pounds"). One near-miss: line 7's last word "ban" was transcribed as "band"; on listening that's Whisper's guess on a short final word. Whisper (small.en) recovers 208 words on the final mix against 206 on the voice alone.

## Review passes
- Stills pass: moved the device timer off the phone icon, moved the linked-account dashed lines off the values, and moved the "SINCE 2018" stamp off a label.
- After the first full render, the contact sheet showed two near-empty moments (scene 2 before "bonus abuse", scene 8 before the terms appear). Scene 2 now opens on a "simpler offer · example" card and a genuine-player icon, and the scene 8 terms start appearing as the line begins. The reel was then rebuilt with `build.sh`.

## Needs your attention
- **Topic sheet:** mark row 4 ("Bonus abuse as a data and platform problem") **Done** and add this video's link yourself; this session can't write to Google Sheets. Rows 1–3 also still need Done + links. The next sheet day (6 Dec) should take row 5 ("Building responsible gambling controls into the platform"); see the 3 Dec note about avoiding overlap with the Gibraltar reel.
