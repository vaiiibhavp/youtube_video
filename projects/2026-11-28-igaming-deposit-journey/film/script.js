// Voiceover lines (our wording). *word* = keyword (accent colour in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 6) and before the verdict (line 9).
window.LINES = [
  "You tap *deposit.* Behind that one button, a typical casino platform runs *five stops* before your balance moves.",
  "Stop one: the *cashier.* It knows who you are, and where. In Britain, age and identity must be *verified* before anyone can gamble.",
  "It also filters payment methods by market. Since April 2020, British operators can't take *credit cards,* not even loaded through an e-wallet.",
  "Stop two: payment *orchestration.* It routes your money to the best provider for your method, and if one fails, it *retries* another.",
  "Stop three: *fraud checks.* Device, location, payment pattern. A risky deposit gets *blocked,* or held for a human to review.",
  "Your bank may add *strong authentication.* Two of three: something you know, something you have, something you *are.*",
  "Approved? Stop four: the *wallet.* It writes one ledger entry with a unique ID, so a retry never credits you *twice.*",
  "Stop five: the *game.* With a seamless wallet, the studio never holds your money. It asks the operator to *debit* each bet, and *credit* each win.",
  "If a round fails halfway, a *rollback* reverses that bet, using the same transaction ID.",
  "So deposit isn't one button. It's a *chain* of checks, and the wallet is the one *source of truth.*"
];
window.PAUSE_BEFORE = { 6: 1.0, 9: 1.0 };
window.WORDS = null;
window.SAY = [
  [/April 2020/g, "April twenty twenty"],
  [/e-wallet/g, "e wallet"],
  [/\bID\b/g, "I D"]
];
