// Voiceover lines (our wording). *word* = keyword (accent colour in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 7) and before the verdict (line 12).
window.LINES = [
  "A $1 card pack. New York's gambling regulator says it's *gambling.*",
  "Digital card rips are booming across the US. You pay, a pack opens on your screen, and a real card is *yours.*",
  "PrizePicks launched packs in October, from $1 to $2,500. Its top card is valued at over *$8 million.*",
  "So is it gambling? US law usually checks three things. A prize, *chance,* and payment.",
  "Payment: you buy the pack with real *money.*",
  "Chance: you don't choose the card. The pull is *random.*",
  "Prize: a typical $1 pack holds a card worth 30 cents to *$20,* PrizePicks says.",
  "Then there's the buyback. Don't want the card? Sell it back *instantly.*",
  "PrizePicks pays 100% of its own market price, straight into your app *balance.*",
  "Pay, get a random result, cash out in seconds. New York's regulator calls it gambling masquerading as harmless *entertainment.*",
  "Platforms disagree. They say you're buying real collectibles, not *bets.*",
  "No US court has ruled yet. A New York lawmaker plans a bill to ban rips in the *state.*",
  "So a $1 pack ticks all three boxes. The buyback makes it look like a *bet.*",
  "Ripping packs? Set a monthly limit before you start, and *send* this to the friend who chases grails.",
  "A $1 pack. Or a *bet?*"
];
window.PAUSE_BEFORE = { 7: 1.0, 12: 1.0 };
window.WORDS = null;
window.SAY = [
  [/\$1 to \$2,500/g, "one dollar to twenty-five hundred dollars"],
  [/\$8 million/g, "eight million dollars"],
  [/\$20,/g, "twenty dollars,"],
  [/\$1 /g, "one dollar "],
  [/100%/g, "a hundred percent"],
  [/PrizePicks/g, "Prize Picks"],
  [/\bUS\b/g, "U.S."],
  [/30 cents/g, "thirty cents"]
];
