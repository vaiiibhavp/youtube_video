# FACTS: 2027-01-11-shuffle-short-on-clubs
Story: WPT Global says a bug in its tournament shuffle dealt clubs slightly less often than the other suits. Market: international online poker (Tobique licence, Canada). Checked 29 Dec 2026, ~22:45 UTC.

Sources
- **WPT Global, "Game Integrity Update", 29 Dec 2026** (primary, on X): https://x.com/wpt_global/status/2137865518161785248 . X wasn't opened directly; the full text is reproduced word for word by PokerNews and Gambling911.
- **PokerNews**, 29 Dec: https://www.pokernews.com/news/2026/12/wpt-global-shuffling-bug-clubs-dealt-less-often-53083.htm
- **PokerStrategy.com**, 29 Dec: https://www.pokerstrategy.com/news/world-of-poker/wpt-global-admits-mtt-shuffling-bug/
- **Somuchpoker**: https://somuchpoker.com/news/wpt-global-accounts-frozen-shuffle-bug
- **GlobalPokerSites**: https://globalpokersites.com/articles/wpt-global-freezes-9300-accounts-bots-shuffle-bug
- **Gambling911**, 29 Dec: https://gambling911.com/wpt-global-freezes-9300-accounts-suspected-of-using-ai-bots
- **GLI-19 v3.0**, Interactive Gaming Systems (test-lab standard): https://gaminglabs.com/wp-content/uploads/2024/06/GLI-19-Interactive-Gaming-Systems-v3.0.pdf
- **Shuffle maths**: Jeff Atwood, "The Danger of Naïveté": https://blog.codinghorror.com/the-danger-of-naivete/ ; Wikipedia, Fisher–Yates shuffle: https://en.wikipedia.org/wiki/Fisher%E2%80%93Yates_shuffle

| # | Claim in the reel | Sources and exact wording |
|---|---|---|
| 1 | The shuffle was broken; it dealt clubs slightly less often; tournaments only, cash games not affected; confirmed 29 December | **WPT Global** (via PokerNews, Gambling911): "we also identified a bug in our MTT shuffling algorithm (cash games are unaffected). This bug resulted in a certain suit (clubs) being dealt slightly less often than the other suits. This is a serious issue, and we take full responsibility for it." **PokerStrategy** same. "MTT" = multi-table tournament. |
| 2 | It says the bug is fixed and promises a full review | **WPT Global:** "The bug has been resolved, and a full review will be conducted to prevent issues like this in the future." **PokerNews**, **PokerStrategy** same. |
| 3 | It hasn't said what went wrong | The statement gives no cause. **Somuchpoker:** raised "questions about the nature and extent of the irregularity". **GlobalPokerSites:** "WPT Global does not say when the fault began, how many tournaments it touched, or how short 'slightly' is." |
| 4 | It plans to pay out about $600,000, for games against suspected bots, not the shuffle | **WPT Global:** "Roughly $600K will be redistributed to players who competed against these accounts at the same tables." Accounts "suspected of bot or AI-assisted play". **Somuchpoker:** "No separate compensation plan for the shuffling issue has been announced." **GlobalPokerSites:** "The $600,000 goes to people who played against frozen accounts." |
| 5 | 13 cards of each suit; about one card in four should be a club | Arithmetic (13/52). **Somuchpoker:** "A standard 52-card deck contains 13 cards of each suit. Under a uniform random shuffle, every card position has an equal probability". |
| 6 | An online shuffle has two parts; the numbers can be fine and the deck still uneven | **Somuchpoker:** "an RNG and the software that translates its output into a shuffled deck are distinct technical components". **GlobalPokerSites:** "A generator can turn out perfectly random numbers for a shuffle that then uses them badly". **Gambling911** same. General explanation: the script does not say this is what happened at WPT Global. |
| 7 | Classic bug: swap each of three cards with any position; 27 equal paths, six orders, 27 doesn't divide by 6 | **Atwood:** "The naïve shuffle results in 3^3 (27) possible deck combinations … there are really only 3! or 6 … 27 is not evenly divisible by six." **Wikipedia:** the same algorithm, with orders resulting from 4, 4, 4, 5, 5, 5 of the 27. |
| 8 | One card lands on top less than its fair share (8 of 27, fair share 9; the others 10 and 9) | Our own count of all 27 paths, matching the 4/4/4/5/5/5 split in Wikipedia. The third card in the starting order is on top 8 times. |
| 9 | The fix: once a card is placed, leave it alone; six paths, six orders, all equally likely | Fisher–Yates. **Atwood:** 3 × 2 × 1 choices for three cards. **Wikipedia:** "every permutation is equally likely". |
| 10 | If clubs fell from 25% to 24%, a player would need around 3,800 hands to be sure (**example**, not WPT Global's figure) | **GlobalPokerSites** table: "Clubs at 24% instead of 25% … 740 [room] … 3,800 [player]", "each measured at four standard errors. WPT Global has not published the real one." **Our check:** 16 × 0.25 × 0.75 / 0.01² ÷ 7 cards a hand × (45/51, no replacement) = 3,782. |
| 11 | The site can count every card | **GlobalPokerSites:** "It holds the records for every table it runs, and counting suits is about as basic as a shuffle check gets." WPT Global found the bug "during our review of the gameplay data". |
| 12 | On screen: lab standard GLI-19 tests outcomes "after scaling, shuffling, or other mapping" | **GLI-19 v3.0, 3.2.2:** "The independent test laboratory shall employ statistical tests to assess the outcomes produced by the RNG, after scaling, shuffling, or other mapping". 3.2.3: "All scaling, mapping, and shuffling algorithms used shall be unbiased". |

Left out: the 9,300 frozen accounts (a second story; suspected, not proven); analyst Vojtěch Červinka's figures about the seventh seat (unverified, says Somuchpoker); whether WPT Global's shuffle was covered by its lab certificate (unclear); any claim that players lost money because of the bug.
Illustrative on screen: the height of the suit stacks (labelled not to scale), the dice and random numbers, the hands dealt, 25% / 24%.
