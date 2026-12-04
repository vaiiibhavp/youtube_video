// Voiceover lines (our wording). *word* = keyword (accent colour in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 5) and before the verdict (line 9).
window.LINES = [
  "A £10 bonus with 50x wagering meant *£500* of play before you could cash out.",
  "In Britain, that's over. Since January 19, wagering is capped at *10x.* The same bonus now needs £100 of play, at most.",
  "Simpler offers help genuine players. But operators still face *bonus abuse:* one person, many accounts, the same offer again and again.",
  "So who's real? First, *linked accounts:* the same name, address or birthday hiding behind different emails.",
  "Then *devices.* Five new accounts on one phone in an hour is a pattern. So is one card *funding* them all.",
  "Here's the catch. On its own, every signal is *innocent.* Families share wifi. Flatmates share a laptop.",
  "So good platforms *score* signals together, and send the high scores to a person, not an automatic ban.",
  "Players have protection too. Since 2018, after action by the UK's competition watchdog, you can withdraw your own *deposit* without wagering it first.",
  "And any restriction must be *clear* up front. Vague terms can't be used to keep your money.",
  "Ten times is the ceiling. Catching cheats takes *data,* not vague terms.",
  "Claiming a bonus? Check the wagering number, and stick to *one account.*",
  "Ten pounds. Ten times. *Read the terms.*"
];
window.PAUSE_BEFORE = { 5: 1.0, 9: 1.0 };
window.WORDS = null;
window.SAY = [
  [/£10\b/g, "ten pound"],
  [/50x/g, "fifty times"],
  [/10x/g, "ten times"],
  [/£500/g, "five hundred pounds"],
  [/£100/g, "a hundred pounds"],
  [/January 19/g, "January nineteenth"],
  [/2018/g, "twenty eighteen"],
  [/UK's/g, "U.K.'s"],
  [/wifi/g, "wi-fi"]
];
