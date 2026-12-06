// Voiceover lines (our wording). *word* = keyword (accent colour in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 5) and before the verdict (line 11).
window.LINES = [
  "*16 minutes.* That's how fast a new player went past a £2,500 loss limit.",
  "Britain's Gambling Commission says the operator, which runs Unibet's UK site, never flagged them as at *risk.* It was one failing behind a £10 million fine.",
  "That's a *real-time* problem. So what does real time actually mean?",
  "Every tap is an event. A deposit, a bet, a loss. Events flow into a *pipeline* that scores them.",
  "Latency is the gap between the bet and the *decision.* Seconds for some checks. A day for others.",
  "But fast data isn't enough. Someone has to *act* on it.",
  "In August, QuinnBet agreed to pay over £600,000. One customer placed about 4,800 bets in a day, then *7,000* the next.",
  "No one flagged it. The regulator found its reviews and suspensions were *manual,* not automated.",
  "So which decisions need real time? Loss limits, harm signs and fraud checks, while the player is still *playing.*",
  "Finance reports and marketing can usually wait for the *daily* batch.",
  "And the data has to be right. A duplicated or late event can fire the wrong *alert.*",
  "So 16 minutes was enough. Real time means the system acts before the *session* ends.",
  "Gamble online? Set a deposit limit before you start, and *send* this to a friend who builds betting apps.",
  "16 minutes. Did anyone *notice?*"
];
window.PAUSE_BEFORE = { 5: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/So 16 minutes was/g, "So, six-teen minutes was"],
  [/16 minutes/g, "Sixteen minutes"],
  [/£2,500/g, "two thousand five hundred pound"],
  [/£10 million/g, "ten million pound"],
  [/over £600,000/g, "over six hundred thousand pounds"],
  [/4,800/g, "four thousand eight hundred"],
  [/7,000/g, "seven thousand"],
  [/QuinnBet/g, "Quinn Bet"],
  [/Unibet's/g, "Yoony-bet's"],
  [/UK site/g, "U K site"]
];
