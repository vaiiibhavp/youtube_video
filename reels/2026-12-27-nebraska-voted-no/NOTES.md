# NOTES: 2026-12-27-nebraska-voted-no

**Title idea:** "Nebraska voted no on betting apps. Now it's suing three of them." Nebraska's November vote against online sports betting, the attorney general's three state lawsuits in under a week (Kalshi on 11 Dec; OG.com and Underdog on 16 Dec), the twist that OG.com and Underdog sued the state first in federal court (14 Dec), and the two words at the centre of it: "event contracts".

**Market: US (Nebraska)**

**File:** `reels/2026-12-27-nebraska-voted-no/2026-12-27-nebraska-voted-no.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **news day**. The last scheduled reel (26 Dec, observability) was a topic-sheet day (row 11), so the rotation goes to news. **No sheet row to mark Done today.** The next scheduled run is a sheet day: row 12 ("The trade-offs in casino aggregation versus direct integrations"). It's dated 27 Dec because 8–26 Dec are taken (this run fired 17 Dec, 22:31 UTC).

**Why this story:** the AG's second release came out on 16 Dec 2026 and trade/TV coverage followed on 16–17 Dec, inside the 48-hour window. Earlier reels covered the CFTC and sports contracts (5 Dec) and Spain fining Kalshi (11 Dec), but none covered a state suing apps right after its own voters rejected online betting, or the apps suing the state first.

**Market choice:** the last three reels were n/a (26 Dec, tech explainer), n/a (25 Dec, creator request) and Latin America (24 Dec, Brazil). The previous market-tagged reel before that was the US (23 Dec), four reels back. I looked at Africa first (due since 19 Dec): South Africa's private member's gambling bill (IOL, 14 Dec) was a proposal by one MP, more than 48 hours old, with IOL blocked for checking, and the WSB cyberattack was 8–9 Dec. Nothing fresh in Nigeria, Kenya or Ghana met the two-source bar. Nebraska had a primary source (two AG releases) plus TV and trade coverage. Not UK-anchored.

**Style:** `templates/paper-cut` with the creator's Lottie host, as `CLAUDE.md` says (the default since 10 Dec). The scheduled-task prompt still says light-window; I followed CLAUDE.md as the source of truth, as the 14–26 Dec runs did. The kit (paper cards, two-word paper-strip captions with one red keyword, red seals, step badges, stamps, letter tiles, surprise ticks, "?" on question lines) is copied from the 26 Dec reel, and every scene is new. One prop builds across the reel: a four-box case timeline (NOV → DEC 11 → DEC 14 → DEC 16), shown greyed with "?" in the promise and lit one box at a time. **No other characters:** the AG is a "STATE OF NEBRASKA / Attorney General" card, apps are plain cards with their names in text (no logos), and courts are paper courthouses labelled STATE / FEDERAL.

**Setup:** `sh setup.sh` ran cleanly (exit 0); nothing to fix.

## Script (~200 words, our own wording)
1. Nebraska voted no on betting apps. Now it's suing three of *them.*
2. In sixty seconds: one vote, three lawsuits, and the two words this whole fight is *about.*
3. Step one. November. Voters rejected two ballot measures for online sports betting, by nearly ten *points.*
4. In Nebraska, a sports bet is legal only in person, at a licensed racetrack, and only from age *twenty-one.*
5. Step two. December 11th. The attorney general sues *Kalshi,* a prediction market app.
6. These apps sell yes or no contracts. In the state's example, a forty-cent Yes pays one *dollar* if it happens.
7. The state says that's sports betting, open to users as young as *eighteen,* even on Nebraska college games.
8. *(1 s pause: the turn)* Then the twist. Two more apps, OG.com and Underdog, sued the state *first.*
9. In federal court, they call these *event contracts,* regulated by the CFTC, the federal futures regulator. So, they argue, state gambling law can't apply.
10. Two days later, the state sued them *back,* over sports, elections and entertainment awards.
11. Contracts on interest rates or commodity prices? The state isn't *challenging* those.
12. *(1 s pause: the verdict)* So voters said no. Whether a sports contract is a bet is now up to the *judges.*
13. Using a prediction app? Check its rules for your state. Bet or derivative? Tell me *below.*
14. Nebraska voted no. Now it's in *court.*

SAY rules: "OG.com" → "O G dot com", "CFTC" → "C F T C", "December 11th" → "December eleventh", hyphens dropped in "forty-cent" and "twenty-one".

**Voice check (asr.py "heard"):** every line was heard correctly (Whisper writes numbers as digits and "OG .com"). The first take of the verdict, "So the vote was no", was heard as "the vote was **now**", so I changed it to "So voters said no" and regenerated; now heard correctly.

### Hook check
- **Candidates:**
  1. *Shock number / curiosity:* "Nebraska voted no on betting apps. Now it's suing three of them." ← **chosen**
  2. *Direct "you":* "If you're 18 in Nebraska, these apps let you trade on games. The state says that's illegal."
  3. *Curiosity gap:* "Two betting apps sued a state before it could sue them."
- **Chosen:** #1. The first sentence is 6 words and ends at **1.76 s**; the full hook line (12 words) ends at 3.28 s. It opens a loop (how can apps operate after a no vote, and who wins?), which the turn (the apps sued first, calling them event contracts) and the verdict (judges decide whether a sports contract is a bet) close.
- **Lines 1–2:** "Nebraska voted no on betting apps. Now it's suing three of them." / "In sixty seconds: one vote, three lawsuits, and the two words this whole fight is about." The promise ends at **9.11 s** (≤ 10 s). By then the viewer has seen the four-box timeline pop in greyed with "?", seals "1 VOTE" and "3 LAWSUITS", a dashed "2 WORDS ? ?" box, and STATE vs FEDERAL courthouses.
- **Frame 0:** headline "NEBRASKA VOTED NO. / NOW IT'S SUING 3 APPS.", an official ballot "ONLINE SPORTS BETTING?" with the NO tick drawing in during the first 0.6 s, three app cards (KALSHI, OG.COM, UNDERDOG) popping in, then "VOTED NO" and three "SUED" stamps on the words.

### Ending check
- **Verdict** (after a 1 s pause, 16 words): "So voters said no. Whether a sports contract is a bet is now up to the judges." Calls back to the hook's vote and says what's open; the scales swing between BET? and DERIVATIVE? while it's spoken.
- **CTA** (16 words): "Using a prediction app? Check its rules for your state. Bet or derivative? Tell me below." One action (check the app's state rules), one easy comment ask. On screen: an APP RULES phone checklist, a "CHECK YOUR STATE" chip and a "BET OR DERIVATIVE?" speech-bubble chip.
- **Loop line** (7 words): "Nebraska voted no. Now it's in court." Echoes "Nebraska voted no…" so the replay flows into line 1.
- No new facts in the ending; "derivative" is set up in line 9 ("federal futures regulator"); claims about companies are attributed ("they argue", "the state says").

## Sources
See `projects/2026-12-27-nebraska-voted-no/FACTS.md`. Primary: Nebraska Attorney General releases of 11 and 16 Dec 2026. Second sources: Gaming Intelligence, Gaming.net, WRAL/Optimist, KLKN-TV, Defirate, WOWT.

## Claims to double-check
- "Nearly ten points" is from the AG and Gaming.net; WOWT's 55–45 / 54.5–45.5 figures are unofficial returns, so no percentages appear on screen.
- "Three lawsuits" counts the state's suits (Kalshi, OG.com, Underdog). The apps' two federal suits are mentioned separately ("sued the state first").
- The companies' preemption argument comes from trade coverage of their complaints (Gaming.net, WRAL); I didn't read the federal complaints themselves.
- The Kalshi suit's court (Lancaster County District Court) is from the AG release and Defirate; the 16 Dec suits' court is named only by WRAL and Gaming.net, so the script just says "the state sued them back".

## Stills review (one fix pass)
Fixed: SOURCE strip overlapping "Lancaster County" (scene 4); verdict scales too small (scene 11, scaled up, extra courthouse removed); "what it settles on" clipped in the CTA phone (now "how it settles"); hook app cards faint at frame 0 (min opacity raised); a `xmark` helper was missing (scene 10 crashed); removed a wall-clock jitter from the ballot so renders are deterministic.

## Contact sheet review
The first full render's contact sheet showed several scenes with a near-empty stage for about a second at their start (props waited for their spoken word). Fixed by showing those props faintly from the scene start (scenes 1, 3, 4, 8, 9, 12) and re-rendered. The first contact-sheet tile (4.0 s) lands on the 0.3 s paper-wipe into scene 1, so it looks empty; the scene itself is full (checked in stills at 4.4 s).

## Render checks
- Duration 92.27 s (last word 91.0 s, tail ~1.3 s). Loudness −15.5 LUFS integrated. blackdetect: none.
- Whisper on the final mix: 219 words; on the voice alone: 218.
- Publish dry runs: not possible in this session (no IG/YT secrets set); the GitHub Actions publish workflow dry-runs before posting.
