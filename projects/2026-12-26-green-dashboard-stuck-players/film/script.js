// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 7) and before the verdict (line 10).
window.LINES = [
  "Every server is green. Players still can't *deposit.*",
  "In sixty seconds: five signals that catch it, and the alert most teams get *wrong.*",
  "Signal one. Login *success.* Not whether login is up, but how many logins actually work. A sharp drop can mean a bug, or a bot *attack.*",
  "Signal two. Deposit *conversion.* Of the players who start a deposit, how many finish? Split it by payment provider, so one bad route stands *out.*",
  "Signal three. Game launch *errors.* The aggregator, the hub that connects game studios, has to open every game. Count failed launches per *studio.*",
  "Signal four. Settlement *delays.* After each round, the payout must reach the wallet, the player's balance service. Watch how long that takes, and what's still *pending.*",
  "Signal five. Provider *availability.* Payment, game and identity providers sit outside your walls. Test them like a player would, around the *clock.*",
  "Here's the mistake. Alerts on CPU and *memory.* The servers look fine, while one provider quietly fails *deposits.*",
  "The fix. Alert on what players *feel.* Set a target for each journey, and page someone when it *slips.*",
  "Then follow one failed deposit with a trace ID, one tag that travels through every *system.*",
  "So a green dashboard proves nothing. Watch the player's journey, not just the *servers.*",
  "Running a platform? Save this for your next dashboard review. Which signal breaks most for you? Tell me *below.*",
  "Every server green. Players still *stuck.*"
];
window.PAUSE_BEFORE = { 7: 1.0, 10: 1.0 };
window.WORDS = null;
window.SAY = [
  [/CPU/g, "C P U"],
  [/trace ID/g, "trace I D"]
];
