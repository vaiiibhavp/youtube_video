// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 6) and before the verdict (line 12).
window.LINES = [
  "Your deposit failed. The bank may *never* have seen it.",
  "Four places a deposit dies, the retry that makes it worse, and a fix that keeps fraud *out.*",
  "Place one, the *cashier.* A mistyped card number, or an expired date. Catch it while the player types, before anything is *sent.*",
  "Place two, your own risk *engine.* It scores each deposit and blocks the risky ones. That no came from you, not the *bank.*",
  "Place three, the payment *provider.* You send the deposit, and no answer comes back. That's a timeout. It isn't a no. It's a don't *know.*",
  "Place four, the player's *bank.* Low funds means not *now.* A stolen card means *never.*",
  "Here's where it breaks. All four can land in one bucket, called *declined.* So the platform just tries *again.*",
  "Retry a stolen card, and you can pay a *fee.* Retry a timeout blindly, and the player can pay *twice.*",
  "Fix one. Give every failure a name and a *reason.* Then retry only what can *change.*",
  "Fix two. After a timeout, resend with the same payment *ID.* The provider spots the repeat, and charges *once.* If it's down, send new deposits to a *backup.*",
  "Fix three. If the bank asks for proof, don't show an error. Show the bank's *check,* like a fingerprint, then finish the *payment.*",
  "And the fraud rules stay *on.* Find the good players each rule blocked, and tune that one *rule.*",
  "So don't loosen the checks. Find out who said no, and *why.*",
  "Running a cashier? Save this for your next decline review. Where do most of your deposits die? Tell me *below.*",
  "Deposit failed? Ask who said *no.*"
];
window.PAUSE_BEFORE = { 6: 1.0, 12: 1.0 };
window.WORDS = null;
window.SAY = [
  [/\bID\b/g, "I D"]
];
