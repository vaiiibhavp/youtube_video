// Voiceover lines (our wording). *word* = keyword (accent colour in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 5) and before the verdict (line 10).
window.LINES = [
  "*€5 million.* A four-year ban. Spain just hit Kalshi with both.",
  "On December 4, Spain's gambling regulator published 17 final sanctions worth over *€47 million.*",
  "Kalshi is a prediction market. You buy yes-or-no *contracts* on real events, like who wins a game.",
  "So Spain asked one question. Is that *gambling?*",
  "Inspectors gathered evidence in March. The case opened in April. Kalshi filed no *response.*",
  "Spain's answer: yes. Gambling without a Spanish *licence.*",
  "Ten of the 17 cases were unlicensed gambling. Those alone came to *€45.75 million.*",
  "Licensed brands were fined too, about €1.56 million, for advertising and player-protection *failures.*",
  "Kalshi must stop in Spain immediately, and can't get a licence for four *years.*",
  "It can still appeal. And rival Polymarket isn't on this final *list.*",
  "So in Spain, a prediction contract counts as a *bet.* No licence cost Kalshi €5 million.",
  "Betting on an app? Check it's licensed where you live, and *send* this to a friend who trades predictions.",
  "€5 million. Was it a *bet?*"
];
window.PAUSE_BEFORE = { 5: 1.0, 10: 1.0 };
window.WORDS = null;
window.SAY = [
  [/€5 million/g, "five million euros"],
  [/€47 million/g, "forty-seven million euros"],
  [/€45\.75 million/g, "forty-five point seven five million euros"],
  [/€1\.56 million/g, "one point five six million euros"],
  [/December 4/g, "December fourth"],
  [/\b17\b/g, "seventeen"],
  [/Kalshi/g, "Kahl-shee"],
  [/Polymarket/g, "Polly-market"],
  [/yes-or-no/g, "yes or no"],
  [/four-year/g, "four year"]
];
