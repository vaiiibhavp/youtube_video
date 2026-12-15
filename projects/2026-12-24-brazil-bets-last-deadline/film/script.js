// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 7) and before the verdict (line 11).
window.LINES = [
  "Brazil banned betting. Your balance had ten *days* to leave.",
  "In sixty seconds: five shutdown steps, where the money went, and the deadline that just *closed.*",
  "Step one. September 25th. A provisional measure bans fixed-odds betting nationwide, and no new *money* can go in.",
  "Step two. Players get until 11:59 PM on October 5th to *withdraw.*",
  "Step three. October 6th. Every licensed site and app goes *dark.*",
  "Step four. Operators report what's left in each account, by taxpayer number. Banks pay it *back,* preferably to the account it came from.",
  "Step five. Whatever the banks can't return goes to *Caixa,* the state bank.",
  "But the operators weren't done. December 15th was their last day to pay what they owe and file their final *data.*",
  "Miss it, and paused penalty cases restart. Owners and directors can be held *liable.*",
  "Meanwhile, the government says 87,692 sites and 183 apps were *blocked* between September 25th and December 7th.",
  "And the ban isn't final. If Congress doesn't vote on the measure by early March, it *lapses.*",
  "Ten days to get your money out. Whether the ban stays is still *open.*",
  "Had a balance on a Brazilian betting site? Check the account you deposited from. Should Congress keep the ban? Tell me *below.*",
  "Ten days. Then the money had to *leave.*"
];
window.PAUSE_BEFORE = { 7: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/September 25th/g, "September twenty-fifth"],
  [/October 5th/g, "October fifth"],
  [/October 6th/g, "October sixth"],
  [/December 15th/g, "December fifteenth"],
  [/December 7th/g, "December seventh"],
  [/11:59 PM/g, "eleven fifty-nine P M"],
  [/87,692/g, "eighty-seven thousand, six hundred and ninety-two"],
  [/183/g, "one hundred and eighty-three"],
  [/fixed-odds/g, "fixed odds"],
  [/Caixa/g, "[Caixa](/kˈaɪʃə/)"]
];
