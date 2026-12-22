// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 6) and before the verdict (line 11).
window.LINES = [
  "Four suppliers hold keys to your casino. An attacker needs *one.*",
  "Here's what each key opens, where the chain breaks, and the fix that keeps one break *small.*",
  "Key one, the *platform* provider. It runs player accounts, plus the wallet, which holds balances. One hole here can reach every brand on *it.*",
  "Key two, the game *studio.* Every spin messages your wallet: take the bet, pay the win. A stolen key could fake a *win.*",
  "Key three, the *payment* vendor. It tells your cashier that a deposit landed. Fake that message, and balances fill with money that isn't *there.*",
  "Key four, the *identity* provider. It checks passports and selfies. You can reset a leaked password. You can't reset a *face.*",
  "Here's where it breaks. In 2025, a researcher reported a hole in one supplier's casino software. Data on over 800,000 players, across three brands, was reportedly within *reach.*",
  "Nobody had to break into each brand. Same software, same *hole.*",
  "The fix starts with smaller *keys.* Each supplier gets its own. It opens only what they need, and it *expires.*",
  "Next, trust no message by itself. Check the signature, the sender's *seal.* Then confirm the money with a second *lookup.*",
  "And practise the off *switch.* Cut one studio, and the rest of the lobby keeps *running.*",
  "So you can't guard every supplier. But you choose how much each key *opens.*",
  "Running a platform? Save this for your next supplier review. Which key worries you most? Tell me *below.*",
  "Four keys. One is *enough.*"
];
window.PAUSE_BEFORE = { 6: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/\b800,000\b/g, "eight hundred thousand"],
  [/\bIn 2025\b/g, "In twenty twenty-five"]
];
