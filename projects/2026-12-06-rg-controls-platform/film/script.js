// Voiceover lines (our wording). *word* = keyword (accent colour in captions), max one per caption chunk.
// PAUSE_BEFORE: 1 s silence before the turn (line 2) and before the verdict (line 9).
window.LINES = [
  "Over 600,000 people have locked themselves out of online *gambling.* One sign-up covers every British site.",
  "The scheme is *GAMSTOP.* Since 2020, every online operator licensed in Britain has had to join it.",
  "But a lock is only as strong as the *platform* behind it. So what does the code actually do?",
  "Check one: *self-exclusion.* Sites check GAMSTOP at sign-up, at every log-in, and check every player every 24 hours.",
  "Check two: *limits.* Since October 2025, British sites must prompt you to set one before your first deposit.",
  "Lowering a limit works *immediately.* Raising it waits at least 24 hours, and you confirm again.",
  "And from the end of September, a deposit limit counts only what you pay in. Hit it, and the *cashier* says no.",
  "Check three: *signals.* Operators must watch spend, time and patterns, and flag risk for a person to act on.",
  "Build it once: one player record and one *audit trail,* shared by every brand.",
  "So 600,000 locks hold only because every site *checks* them, every day.",
  "Gambling online? Set a deposit *limit* before you play, and send this to a friend who bets.",
  "One sign-up. Every site *locked.*"
];
window.PAUSE_BEFORE = { 2: 1.0, 9: 1.0 };
window.WORDS = null;
window.SAY = [
  [/600,000/g, "six hundred thousand"],
  [/GAMSTOP/g, "Gam Stop"],
  [/Since 2020/g, "Since twenty twenty"],
  [/October 2025/g, "October twenty twenty-five"],
  [/24 hours/g, "twenty-four hours"],
  [/sign-up/g, "sign up"],
  [/log-in/g, "log in"]
];
