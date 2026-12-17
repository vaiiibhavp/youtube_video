// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 7) and before the verdict (line 11).
window.LINES = [
  "Nebraska voted no on betting apps. Now it's suing three of *them.*",
  "In sixty seconds: one vote, three lawsuits, and the two words this whole fight is *about.*",
  "Step one. November. Voters rejected two ballot measures for online sports betting, by nearly ten *points.*",
  "In Nebraska, a sports bet is legal only in person, at a licensed racetrack, and only from age *twenty-one.*",
  "Step two. December 11th. The attorney general sues *Kalshi,* a prediction market app.",
  "These apps sell yes or no contracts. In the state's example, a forty-cent Yes pays one *dollar* if it happens.",
  "The state says that's sports betting, open to users as young as *eighteen,* even on Nebraska college games.",
  "Then the twist. Two more apps, OG.com and Underdog, sued the state *first.*",
  "In federal court, they call these *event contracts,* regulated by the CFTC, the federal futures regulator. So, they argue, state gambling law can't apply.",
  "Two days later, the state sued them *back,* over sports, elections and entertainment awards.",
  "Contracts on interest rates or commodity prices? The state isn't *challenging* those.",
  "So voters said no. Whether a sports contract is a bet is now up to the *judges.*",
  "Using a prediction app? Check its rules for your state. Bet or derivative? Tell me *below.*",
  "Nebraska voted no. Now it's in *court.*"
];
window.PAUSE_BEFORE = { 7: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/OG\.com/g, "O G dot com"],
  [/CFTC/g, "C F T C"],
  [/December 11th/g, "December eleventh"],
  [/forty-cent/g, "forty cent"],
  [/twenty-one/g, "twenty one"]
];
