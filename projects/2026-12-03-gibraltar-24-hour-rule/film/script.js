// Voiceover lines (our wording). *word* = keyword (accent colour in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 5) and before the verdict (line 9).
window.LINES = [
  "Want a higher deposit limit at a Gibraltar-licensed casino? From now on, you wait *24 hours.*",
  "That's one rule in Gibraltar's first *safer gambling* code, published on December 2. It took effect the same day.",
  "It starts at signup. Players must be offered a *deposit limit* by their first deposit, and the default can't be unlimited.",
  "Limits now move fast one way only. Lower one, and it applies *promptly.* Raise or remove one, and the clock starts.",
  "Breaks get rules too. Time-outs run from a day to six weeks, and *self-exclusion* lasts six months or more.",
  "Here's the turn. Passing money-laundering checks doesn't prove play is *safe.* Rich players with clean money can still be at risk of harm.",
  "So *VIP* status can't be automatic. A senior safer gambling lead has to approve it, with an audit trail.",
  "And if a limit tool fails, and someone plays past their limit, the operator must tell the *regulator.*",
  "For platform teams, this is product work: *defaults,* timers, approvals and alerts.",
  "So that 24-hour wait is the point: fast to slow down, *slow* to speed up.",
  "Playing on a Gibraltar-licensed site? Set your *limit* at signup. Lowering it is quick.",
  "Lower it now. Raise it *tomorrow.*"
];
window.PAUSE_BEFORE = { 5: 1.0, 9: 1.0 };
window.WORDS = null;
window.SAY = [
  [/24-hour/g, "twenty-four hour"],
  [/24 hours/g, "twenty-four hours"],
  [/December 2\b/g, "December second"],
  [/VIP/g, "vee eye pee"],
  [/Gibraltar-licensed/g, "Gibraltar licensed"]
];
