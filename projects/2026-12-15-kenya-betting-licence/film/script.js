// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 6) and before the verdict (line 11).
window.LINES = [
  "KSh 50 million. That's the fee for an online betting *licence* in Kenya.",
  "Online bookmakers must also prove KSh 100 million in *capital.*",
  "Those figures come from Kenya's new gambling rules, published in *June.*",
  "Operators say the fees work like a tax, and could lock smaller firms *out.*",
  "Now a Senate committee wants all six rules *scrapped.*",
  "Licensing, advertising, foreign operators, even the national *lottery.*",
  "Here's the twist. The Senate never *voted.*",
  "Its last sitting of 2026 ended on December 3, with no *decision.*",
  "Sittings resume February 8. Until then, the rules stay in *force.*",
  "And a Senate vote isn't final. The National Assembly gets 21 days to *weigh in.*",
  "The government says the rules protect young *Kenyans.*",
  "So the KSh 50 million rule survives 2026. February decides if it *lasts.*",
  "Betting in Kenya? Check your site holds a Kenyan licence, and *send* this to a friend who bets.",
  "KSh 50 million. Still no *vote.*"
];
window.PAUSE_BEFORE = { 6: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/KSh 50 million\./g, "Fifty million Kenyan [shillings](/ʃˈɪliŋz/)."],
  [/KSh 50 million/g, "fifty million shillings"],
  [/KSh 100 million/g, "a hundred million shillings"],
  [/\b2026\b/g, "twenty twenty-six"],
  [/December 3\b/g, "December third"],
  [/February 8\b/g, "February eighth"],
  [/\b21 days/g, "twenty-one days"]
];
