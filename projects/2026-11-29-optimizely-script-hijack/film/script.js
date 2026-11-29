// Voiceover lines (our wording). *word* = keyword (accent colour in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 5) and before the verdict (line 11).
window.LINES = [
  "One hijacked script. *178 organisations.* On November 16, their websites served malware to visitors.",
  "That list includes betting brands. Betsson. PokerStars. Tombola. *Betfred.*",
  "Those sites weren't hacked directly. The code rode in on *Optimizely,* a testing tool they load on their pages.",
  "Optimizely says an attacker exploited a flaw in its *signup flow.*",
  "Then the attacker wrote code into customers' *custom JavaScript.* Visitors got it straight from Optimizely's own servers.",
  "So what did that code *actually do?*",
  "First, it swapped crypto wallet addresses for the *attacker's own.*",
  "Second, it skimmed card numbers, expiry dates and *security codes* from payment forms.",
  "And some older *iPhones* were sent exploit kits, though there's no evidence any attack succeeded.",
  "Report URI checked 1,611 Optimizely scripts. *188* were infected.",
  "Optimizely says the vulnerability is fixed and the code is gone. By that evening, about *seven thousand dollars* in crypto had reached the attacker.",
  "The lesson: every third-party script runs with your site's power, even on a *cashier page.* Lock scripts down, and watch for *changes.*"
];
window.PAUSE_BEFORE = { 5: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/\b178\b/g, "one hundred and seventy-eight"],
  [/November 16/g, "November sixteenth"],
  [/Report URI/g, "Report U R I"],
  [/Tombola/g, "Tom-bola"],
  [/Betsson/g, "Bet-son"],
  [/Betfred/g, "Bet Fred"],
  [/PokerStars/g, "Poker Stars"],
  [/1,611/g, "sixteen hundred and eleven"],
  [/\b188\b/g, "a hundred and eighty-eight"],
  [/iPhones/g, "eye-phones"]
];
