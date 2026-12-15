# NOTES: 2026-12-24-brazil-bets-last-deadline

**Title idea:** "Brazil banned betting. Your balance had ten days." How Brazil switched off its licensed betting market in five steps (ban + deposit freeze, the 23:59 withdrawal cut-off, sites offline, bank refunds by CPF, Caixa for leftovers), the operators' final 15 Dec 2026 deadline, the government's blocking count, and the open question: Congress has to vote on the ban by early March or it lapses.

**Market: Latin America (Brazil)**

**File:** `reels/2026-12-24-brazil-bets-last-deadline/2026-12-24-brazil-bets-last-deadline.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **news day**. The last scheduled reel (22 Dec, peak traffic) was a topic-sheet day (row 10), and the 23 Dec reel was creator-requested, so the rotation goes to news. **No sheet row to mark Done today.** The next sheet day is row 11 ("A practical guide to platform observability"). It's dated 24 Dec because 8–23 Dec are taken (this run fired 15 Dec, 22:31 UTC).

**Why this story:** 15 Dec 2026 is the last day under Portaria SPA/MF nº 3.005 for the operators whose licences MP 1.394 extinguished (BNLData and Focus GN, 14 Dec). The government's latest blocking figures came out on 11 Dec, and on 15 Dec a senator pushed for a vote before the measure lapses. Earlier reels mentioned MP 1.394 only in passing (the 16 Dec reel dropped a Brazil angle because of it). No reel has explained the shutdown itself.

**Market choice:** the last three reels were US (23 Dec, Missouri), n/a (22 Dec, tech explainer) and Europe (21 Dec, Austria). I skipped the US because it was the previous reel. Latin America and Africa were both due. Brazil had the freshest story with official sources (DOU, Fazenda, Secom). South Africa's R1.8 trillion turnover item was a festive-season warning rather than a mechanism, and I found no December regulator news for Nigeria or Ghana. Not UK-anchored.

**Style:** `templates/paper-cut` with the creator's Lottie host, as `CLAUDE.md` says (the default since 10 Dec). The scheduled-task prompt still says light-window; I followed CLAUDE.md as the source of truth, as the 14–22 Dec runs did. The craft and paper kit are copied from the 22 Dec reel: two-word paper-strip captions with one red keyword, red seals, step badges, stamps, surprise ticks, the "?" on question lines. The story and every scene are new. One prop builds across the reel: the five-step row (25 SEP → 5 OCT → 6 OCT → BANKS → CAIXA), shown greyed with "?" in the promise and lit one box at a time. Money is shown as R$ coins flowing between a betting wallet, banks and Caixa. **No other characters:** the player is a phone labelled PLAYER APP, sites are generic cards ("site A", labelled example), and owners/directors are letter tiles.

**Setup:** `sh setup.sh` ran cleanly; nothing to fix.

## Script (~200 words, our own wording)
1. Brazil banned betting. Your balance had ten *days* to leave.
2. In sixty seconds: five shutdown steps, where the money went, and the deadline that just *closed.*
3. Step one. September 25th. A provisional measure bans fixed-odds betting nationwide, and no new *money* can go in.
4. Step two. Players get until 11:59 PM on October 5th to *withdraw.*
5. Step three. October 6th. Every licensed site and app goes *dark.*
6. Step four. Operators report what's left in each account, by taxpayer number. Banks pay it *back,* preferably to the account it came from.
7. Step five. Whatever the banks can't return goes to *Caixa,* the state bank.
8. *(1 s pause: the turn)* But the operators weren't done. December 15th was their last day to pay what they owe and file their final *data.*
9. Miss it, and paused penalty cases restart. Owners and directors can be held *liable.*
10. Meanwhile, the government says 87,692 sites and 183 apps were *blocked* between September 25th and December 7th.
11. And the ban isn't final. If Congress doesn't vote on the measure by early March, it *lapses.*
12. *(1 s pause: the verdict)* Ten days to get your money out. Whether the ban stays is still *open.*
13. Had a balance on a Brazilian betting site? Check the account you deposited from. Should Congress keep the ban? Tell me *below.*
14. Ten days. Then the money had to *leave.*

SAY rules: dates and numbers are spelled out for Kokoro ("September twenty-fifth", "eleven fifty-nine P M", "eighty-seven thousand, six hundred and ninety-two"), "fixed-odds" is unhyphenated, and Caixa uses the phoneme override `/kˈaɪʃə/`.

**Voice check (asr.py "heard"):** every line was heard correctly. Whisper writes Caixa as "Kaisha" (the Portuguese sound, as intended) and numbers as digits. In line 12 it wrote "the band stays"; the audio says "ban", and Whisper put a "b" from "ban stays" on the end. Kept.

### Hook check
- **Candidates:**
  1. *Direct "you" stake:* "Brazil banned betting. Your balance had ten days to leave." ← **chosen**
  2. *Shock number:* "Brazil blocked 87,692 betting sites in ten weeks." (Weaker: it's a government count and it isn't about the viewer's money.)
  3. *Curiosity gap:* "Brazil switched off a whole betting market. Here's where the money went."
- **Chosen:** #1. "Brazil banned betting." (3 words) ends at **0.98 s**, and the full hook (10 words) ends at **3.14 s**. It names the money at stake (your balance) and opens a loop: where did it go, and is the ban permanent? Steps 2–5 answer the first question, and lines 10–11 answer the second.
- **Promise:** line 2, "In sixty seconds: five shutdown steps, where the money went, and the deadline that just closed.", ends at **9.47 s** (≤ 10 s). By 10 s the viewer has seen the five greyed step boxes, the "money trail" card (wallet → bank → ?) and a 15 DEC calendar page stamped CLOSED.
- **Frame 0:** the headline "BRAZIL BANNED BETTING. / 10 DAYS TO GET OUT." over a PLAYER APP phone with an R$ 250 balance (example), a red "10 DAYS LEFT" countdown and a BANK box. R$ coins are already flying from the phone to the bank. On "banned" a BANNED stamp slams onto the balance, and on "days" the countdown starts ticking down.

### Ending check
- **Verdict** (line 12, after a 1 s pause, 13 words): "Ten days to get your money out. Whether the ban stays is still open." It calls back to the hook's ten days and says what it means for the viewer: the money window is over, and the ban isn't settled. No new facts. On screen: the 10-day countdown cycling and a "THE BAN STAYS?" card with a tipping scale, then an OPEN stamp.
- **CTA** (line 13, 21 words): the action is "Had a balance on a Brazilian betting site? Check the account you deposited from." It follows from the mechanism (refunds go back preferably to the source account). The ask is "Should Congress keep the ban? Tell me below.", an easy yes/no. On screen: an "IF YOU HAD A BALANCE" card with the check item and an example refund line, a chat-bubble chip "SHOULD CONGRESS KEEP THE BAN?" and "18+ · educational, not gambling advice". The host shows "?" on both question lines.
- **Loop line** (line 14, 7 words): "Ten days. Then the money had to leave." It flows back into "Brazil banned betting. Your balance had ten days to leave."
- **End card:** a "10 DAYS / MONEY OUT" seal, coins drifting, and "Follow for one of these every day", on terracotta.

## Sources
See `projects/2026-12-24-brazil-bets-last-deadline/FACTS.md`. Primary: Ministério da Fazenda (SPA) MP 1.394 explainer page, Portaria SPA/MF nº 3.005 in the DOU, and Secom (gov.br). Second sources: iGaming Times, BNLData, Focus Gaming News, Agência Brasil (via Correio do Estado), Gazeta do Povo, TV Sim Brasil, A Crítica.

## Claims to double-check before posting
- **"by early March":** outlets give 4 March (TV Sim, Focus GN, citing the Congress record) or 5 March 2027 (g1's count). The script says "early March" on purpose.
- **The 87,692 / 183 figures** are the government's own count of sites and apps taken down. The script attributes them ("the government says"). iGaming Business Brasil has questioned how the count is made.
- **"Banks pay it back, preferably to the account it came from":** Fazenda says operators send banks each CPF's balance and the account the deposits came from. iGaming Times says "preferably".
- If Congress votes on MP 1.394 before this posts, line 11 ("the ban isn't final") needs a check.

## Review
- **Stills review (one pass):** in the promise, the CLOSED stamp covered the "15" on the calendar, so I moved it below the page. In step 1, the "fixed-odds bets" label sat on the document's ruled lines and read as struck through, so it moved under the document. In step 2, coins covered the wallet balance, so their path now starts at the wallet's edge. In the blocking scene, the red crosses hid the site tiles, so they are smaller. In the penalty scene, the "culpability" quote touched the LIABLE stamp. On the end card, the seal label overflowed, so it's shorter ("MONEY OUT"). Every factual scene has a SOURCE strip. Illustrative balances and the CPF list are labelled "example". The right 110 px of the lower half is clear.

## Checks
- **Duration:** 91.67 s (1080×1920, 30 fps). The last word ends at 90.67 s, so the tail is 1.0 s (TTS_TAIL 1.0).
- **Loudness:** −15.5 LUFS integrated (ebur128).
- **Black frames:** none (`blackdetect` d=0.1, pix_th=0.1).
- **Whisper (small.en):** 218 words from the final mix and 218 from the voice alone.
- **Contact sheet:** every scene is live. A few sampled frames land mid-entrance (the promise before its step boxes pop, step 1 before the document, the blocking counter at 38,032 on its way to 87,692). That's expected.
- **Cover:** the hook "Bets banned. / Your money: / 10 days" (the last line yellow on a red paper block), the "BRAZIL BAN" kicker, the source line and the Lottie host. The whole hook sits inside the 3:4 crop and is readable at 120 px wide.
- **Publish dry runs:** not run here, because no IG_* or YT_* keys are set in this session (they live in the GitHub Actions secrets). The Instagram caption and the YouTube title/description parse with the scripts' own patterns (caption 916 characters, title 49).
- **Marked ready:** yes. Every check above passed, so `READY-TO-PUBLISH` is written. The GitHub Actions publish run at 05:37 UTC (11:07 IST) will post it.
