// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 6) and before the verdict (line 11).
window.LINES = [
  "Stake shuts its US door. New sign-ups stop December *11.*",
  "Bloomberg reports the crypto casino is also ending deals with US streamers paid to *promote* it.",
  "Those deals were worth up to *$360 million* over 16 months, Bloomberg reported.",
  "So why pull back? Start with how Stake.US *works.*",
  "You buy gold coins to play. They come bundled with Stake *Cash.*",
  "And Stake Cash can be redeemed for *crypto.*",
  "That's the problem. Utah's attorney general alleges it runs a 24-hour *casino.*",
  "Utah filed suit in November. It's one of at least four government *lawsuits.*",
  "Since October, Stake.US has added five states to its blocked list, including *Texas.*",
  "Stake says its model isn't real-money gambling, and that it follows local *laws.*",
  "Existing players reportedly keep access. New players get a closed *door.*",
  "So the door closes December 11. The lawsuits decide if it stays *shut.*",
  "Playing on a sweeps site? Check your state's rules, and *send* this to a friend with Stake Cash.",
  "Stake's US door closes December *11.*"
];
window.PAUSE_BEFORE = { 6: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/December 11/g, "December eleventh"],
  [/\$360 million/g, "three hundred sixty million dollars"],
  [/Stake\.US/g, "Stake's United States site"],
  [/\bUS\b/g, "United States"],
  [/24-hour/g, "twenty-four hour"],
  [/\b16 months/g, "sixteen months"],
  [/real-money/g, "real money"],
  [/Stake Cash/g, "[Stake Cash](/stˈeɪkʰ kʰˈæʃ/)"]   // phonemes: a crisp k, so it isn't heard as "state cash"
];
