// Voiceover lines (our wording). *word* = keyword (accent colour in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 4) and before the verdict (line 9).
window.LINES = [
  "Five kinds of sports bet are now on a US regulator's *likely no* list. Betting on a player's injury is one.",
  "On December 4, the US CFTC approved a final rule on *event contracts:* yes-or-no trades on prediction markets like Kalshi.",
  "Congress flagged five *activities:* terrorism, assassination, war, gaming, and anything unlawful.",
  "The rule counts sports as *gaming.* So a sports contract can be reviewed, and blocked if it's against the public interest.",
  "But most won't be. Final scores, wins and season stats are *unlikely* to be blocked, if the platform polices manipulation.",
  "The likely no list: player *injuries,* referee calls, single moments in a game, fights, and youth sports.",
  "Why? Money on an injury could reward *harm.* One-off moments are easier to rig. And youth sports involve *minors.*",
  "Kalshi's lawyer called the rule a *game changer* in its fight with states. California sued Kalshi two days earlier.",
  "The casino industry's trade group *objected.* The rule takes effect 60 days after it's published.",
  "So five sports bets face a likely *no.* Who regulates the rest is still in court.",
  "Using a prediction app? Read exactly what a contract *settles on,* and check your state's rules.",
  "Five kinds of bet. *One likely no.*"
];
window.PAUSE_BEFORE = { 4: 1.0, 9: 1.0 };
window.WORDS = null;
window.SAY = [
  [/\bCFTC\b/g, "C.F.T.C."],
  [/\bUS\b/g, "U.S."],
  [/Kalshi's/g, "Kahl-shee's"],
  [/Kalshi/g, "Kahl-shee"],
  [/December 4/g, "December fourth"],
  [/\b60\b/g, "sixty"],
  [/yes-or-no/g, "yes or no"],
  [/One-off/g, "One off"]
];
