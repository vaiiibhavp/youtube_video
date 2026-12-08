# FACTS — 2026-12-12-slot-stopwatch

Topic-sheet row 7: "How to integrate a new game provider without creating operational debt" (API contracts, certification, versioning, error handling, monitoring, settlement reconciliation). The explainer is anchored on one verified enforcement case. Everything else on screen (API calls, IDs, versions, fingerprints, monitor values, ledgers, totals) is general practice with **example** values, labelled "example" on screen.

## 1. Tiger Temple 88 ran with 1.97 s between spins; the minimum is 2.5 s (RTS 14D)
- UKGC news, 25 Jun 2026: https://www.gamblingcommission.gov.uk/news/article/stakelogic-bv-to-pay-gbp122-835-for-running-slots-too-fast. It reports that Stakelogic "reported that Tiger Temple 88 had operated with 1.97 seconds between spins" and cites "the minimum 2.5 second gap between spins".
- UKGC public statement: https://www.gamblingcommission.gov.uk/public-register/public-statement/detail/stakelogic-bv-public-statement. It says the game was non-compliant from 28 May 2025 to 30 May 2025.
- iGaming Business, 25 Jun 2026: https://igamingbusiness.com/legal-compliance/stakelogic-bv-penalty-slot-game-timing-breaches/. It reports "a 1.97-second gap between cycle starts, below the 2.5-second minimum under RTS 14D".
- TheLines: https://www.thelines.com/uk/legal-betting/stakelogic-fined-122835-for-making-their-slot-games-too-fast/. It says the game "ran with just 1.97 seconds between spins".

## 2. Stakelogic is a supplier that runs games on other operators' sites; it checked timing with a manual stopwatch
- UKGC news: Stakelogic BV "runs games on other operator's websites and apps". Director of Enforcement John Pierce: "it is unacceptable that Stakelogic were relying on a manual stopwatch to measure the speed of their games."
- UKGC public statement: "the errors arose due to the Licensee's practice of conducting timing checks with a manual stopwatch", which "is open to significant inaccuracy".
- iGaming Business: the Commission attributed the errors to the use of a "manual stopwatch", which is "open to significant inaccuracy".
- TheLines: Stakelogic used a "manual stopwatch".

## 3. It agreed to pay £122,835 (regulatory settlement, in lieu of a financial penalty)
- UKGC news (headline): "Stakelogic BV to pay £122,835 for running slots too fast". UKGC public statement: £122,835 "in lieu of a financial penalty".
- iGaming Business: "£122,835 (about $161,725)" settlement.

## 4. The games were live on British casino sites
- UKGC public statement: Tiger Temple 88 was offered to GB consumers "through sites operated by several licensed operators" (not named).
- TheLines: the games were "available at UK casinos and gaming sites".

## 5. Re-testing of the British portfolio found 15 more games too fast, short by 0.001–0.675 s, many by 42 ms or less (16 in total)
- UKGC news / public statement: the licensee re-tested its GB portfolio. It found 15 more games in breach, with shortfalls ranging "from 0.001 to 0.675 seconds", and "many of the games were 42 milliseconds or below the cycle requirements".
- iGaming Business: "an additional 15 games", with shortfalls of 0.001 to 0.675 seconds, "many were under 0.042 seconds below the limit".
- TheLines: "a further 15 slots". It says the majority came in "around 0.042 seconds faster than the regulated minimum speed".

## 6. Date: 25 June 2026
- UKGC news article date. iGaming Business, 25 Jun 2026.

## Not used (couldn't get ≥ 2 independent sources)
- The UK rule that new games must be tested by an approved test house before release appears only on Gambling Commission pages, so the script says only "record exactly which game version was tested". That's general practice, not a legal claim.
- The Petfre/Betfred £240,000 case (Oct 2025) was confirmed only by the UKGC page in this session, so it's left out.

## General concepts (no figures, no claims about named firms)
API contract (bet / win / refund formats), unique transaction IDs (idempotency), version locking after testing, live monitoring and alerts, timeout handling (settle or refund), and daily reconciliation of wallet totals against provider reports. Every on-screen value for these is labelled "example".
