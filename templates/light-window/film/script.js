// Voiceover lines (our wording). *word* = keyword (accent colour in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 6) and before the verdict (line 9).
window.LINES = [
  "One casino. Three countries. Three different *checkouts.* In the Netherlands, *71%* of online purchases are paid with iDEAL. Credit cards? Just 8%.",
  "The law splits the map too. Britain banned *credit cards* for gambling in April 2020. Australia followed for online wagering in June 2024, crypto included.",
  "Germany sets a monthly *deposit limit,* normally up to 1,000 euros, shared across every licensed site.",
  "So the platform needs one *orchestration* layer: a single brain, talking to many payment providers.",
  "First, *rules.* It reads the player's market, hides what's banned there, and puts the local favourite first.",
  "Then, *routing.* Each payment goes to the provider most likely to approve it, by method, country and cost.",
  "But providers go down. When one *fails,* new payments shift to a backup that supports the same methods and rules.",
  "Last, *reconciliation.* Every day, match three records: your ledger, the provider's report, and the bank deposit.",
  "One bank line can bundle many deposits, minus fees and refunds. If the totals don't *match,* someone investigates.",
  "So three countries really means three *checkouts.* Local law decides what you can pay with.",
  "Travelling, and a payment option vanished? Check that country's *rules* before you blame the app.",
  "One checkout never fits every *market.*"
];
window.PAUSE_BEFORE = { 6: 1.0, 9: 1.0 };
window.WORDS = null;
window.SAY = [
  [/71%/g, "seventy-one percent"],
  [/8%/g, "eight percent"],
  [/iDEAL/g, "eye deal"],
  [/April 2020/g, "April twenty twenty"],
  [/June 2024/g, "June twenty twenty-four"],
  [/1,000 euros/g, "one thousand euros"]
];
