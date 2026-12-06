// Voiceover lines (our wording). *word* = keyword (accent colour in captions), max one per caption chunk.
// PAUSE_BEFORE: 1 s silence before the turn (line 2) and before the verdict (line 8).
window.LINES = [
  "You think casinos keep what players lose. In Britain, *40%* now goes to tax first.",
  "Remote gaming duty jumped from 21% to 40% in *April.* Flutter estimated a $320 million hit for 2026, before mitigation.",
  "But tax is the easy part. The *hard* part is everything after it.",
  "Start with gross gaming revenue: stakes minus winnings. It's the *headline* number.",
  "Then the deductions. *Bonuses.* Game providers take a share of what their games win. Payment fees. Affiliates.",
  "Each one sits in a different system, with its own *invoice,* format and timing.",
  "Even net revenue isn't one number. Every contract can define *NGR* differently.",
  "So a player can look profitable in one report, and *lose* money in another.",
  "So 40% tax is the number everyone sees. Real *profit* is what's left after every invoice.",
  "Work in iGaming? Ask finance for profit per player, after every *cost.* Send this to the colleague who only quotes GGR.",
  "Players lose. Casinos keep a *fraction.*"
];
window.PAUSE_BEFORE = { 2: 1.0, 8: 1.0 };
window.WORDS = null;
window.SAY = [
  [/from 21% to 40%/g, "from twenty-one percent to forty percent"],
  [/40%/g, "forty percent"],
  [/\$320 million/g, "three hundred and twenty million dollar"],
  [/for 2026/g, "for twenty twenty-six"],
  [/NGR/g, "N G R"],
  [/GGR/g, "G G R"],
  [/iGaming/g, "eye gaming"]
];
