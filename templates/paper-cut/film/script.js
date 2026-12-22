// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 7) and before the verdict (line 10).
window.LINES = [
  "Where's my withdrawal? A good AI agent *checks.* A bad one *guesses.*",
  "Four parts make one worth running, and one rule it must never *break.*",
  "Part one, the front *door.* Chat inside the app, at any hour, in the player's own *language.*",
  "Part two, *identity.* The agent only sees the logged-in player's account, through their session token, the login *pass.*",
  "Part three, the *tools.* Read-only lookups into the cashier, the wallet that holds balances, and the KYC check that verifies *ID.*",
  "So instead of a help article, it says: your withdrawal is waiting on one document. Upload it, and it *moves.*",
  "Part four, the *handoff.* Disputes, complaints, and anything it's unsure about go to a human, with the whole chat *attached.*",
  "Here's where it breaks. A bot answering from memory can invent a *rule.* In Canada, a tribunal made Air Canada pay for its chatbot's wrong refund *advice.*",
  "The fix: every answer about money comes from a live tool call. No data, no answer. It hands off *instead.*",
  "And the rule it never breaks: if a player says they're losing control, it stops selling and opens the responsible gambling *tools.*",
  "So every operator should run one, as long as it checks before it *speaks.*",
  "Running support? Save this for your next chatbot review. Which question would you hand it first? Tell me *below.*",
  "A good agent *checks.*"
];
window.PAUSE_BEFORE = { 7: 1.0, 10: 1.0 };
window.WORDS = null;
window.SAY = [
  [/\bKYC\b/g, "K Y C"]
];
