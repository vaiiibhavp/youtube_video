// Voiceover lines (our wording). *word* = keyword (accent colour in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 7) and before the verdict (line 12).
window.LINES = [
  "*1.97 seconds.* That's how fast one slot spun in Britain. The legal minimum is 2.5 seconds.",
  "Britain's Gambling Commission says the supplier, Stakelogic, checked spin speed with a manual *stopwatch.*",
  "It agreed to pay £122,835. And its games were live on British casino *sites.*",
  "Plug in a new game provider, and its shortcuts become your *debt.* Here's how to avoid that.",
  "Step one: a written API *contract.* Every bet, win and refund gets a fixed format.",
  "Every call carries a unique ID, so a retry never pays *twice.*",
  "Step two: certification. Record exactly which game *version* was tested, and block any other.",
  "But a test is a snapshot. Live games still need *watching.*",
  "When Stakelogic re-tested its British games, 15 more were too fast. Some by just *milliseconds.*",
  "So measure from real logs: spin times, error rates and provider uptime, with *alerts.*",
  "Plan for failure. If a provider times out mid-round, the bet must settle or refund, never just *vanish.*",
  "And reconcile daily. Your wallet's totals should match the provider's report, to the *penny.*",
  "So 1.97 seconds got past a stopwatch. Contracts, tests and live checks catch what eyes *miss.*",
  "Play slots online? Use a licensed site, and *send* this to a friend who integrates casino games.",
  "1.97 seconds. Who was *timing* it?"
];
window.PAUSE_BEFORE = { 7: 1.0, 12: 1.0 };
window.WORDS = null;
window.SAY = [
  [/1\.97 seconds/g, "one point nine seven seconds"],
  [/2\.5 seconds/g, "two and a half seconds"],
  [/£122,835/g, "a hundred and twenty-two thousand, eight hundred and thirty-five pounds"],
  [/Stakelogic/g, "Stake-logic"],
  [/\bAPI\b/g, "A P I"],
  [/unique ID/g, "unique I D"],
  [/\b15\b/g, "fifteen"],
  [/re-tested/g, "retested"],
  [/mid-round/g, "mid round"]
];
