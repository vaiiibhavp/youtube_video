// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 7) and before the verdict (line 11).
window.LINES = [
  "iGaming's best AI never *talks.*",
  "Here are four jobs it does behind the screen, and where it quietly *breaks.*",
  "It all runs on the event bus, the platform's live activity *feed.*",
  "Job one. Fraud *triage.* A model scores each withdrawal, so analysts check the riskiest first.",
  "Job two. Support *drafts.* It reads the ticket and account history, then drafts a reply an agent approves.",
  "Job three. Player *segments.* It groups players by how they play, so offers fit real behaviour.",
  "Job four. *Forecasting.* It predicts traffic and payments, so the team adds servers before the big match.",
  "Here's where it breaks. Models *drift.* Players change, fraudsters adapt, and old patterns stop matching.",
  "A drifting fraud model can start flagging honest players, and nobody *notices.*",
  "The fix is two loops. Human *review.* The model ranks, and a person decides on money and accounts.",
  "Then *monitoring.* Track its scores and false alarms every day, and retrain when they shift.",
  "So the best AI here never talks. It ranks, and a human *decides.*",
  "Building one? Save this for your next model review. Which job would you automate first? Tell me *below.*",
  "The machine that never *talks.*"
];
window.PAUSE_BEFORE = { 7: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/iGaming/g, "eye gaming"],
  [/(?<!\[)\bAI\b(?!\])/g, "[AI](/ˌeɪˈaɪ/)"],
  [/behaviour/g, "behavior"]
];
