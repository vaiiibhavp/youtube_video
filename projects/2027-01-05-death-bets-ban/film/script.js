// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 5) and before the verdict (line 11).
window.LINES = [
  "Congress just voted to ban betting on *death.*",
  "Two tests decide which bets go. But three kinds of bets could still slip *through.*",
  "First, the basics. A prediction market sells yes-or-no contracts on the *news.* Guess right, and each one pays a *dollar.*",
  "Test one, the *words.* A contract that expressly mentions war, terrorism, assassination, or a United States military operation can't be *listed.*",
  "Test two, the *outcome.* If it would mainly be decided by someone's death, it can't be listed *either.*",
  "Now the grey *area.* This year, a market asked if Iran's supreme leader would leave office. It drew over $54 million in *trades.*",
  "Then he was killed. Under Kalshi's rules, nobody profits from a death. So traders who said yes didn't get the full *payout.* Some *sued.*",
  "Was that a death bet, or a politics bet? The bill judges it on the day it's *listed.* So questions like that could still get *through.*",
  "Next, offshore *sites.* The ban only covers exchanges registered in the United States. Polymarket's international site *isn't.*",
  "And *sports.* The bill doesn't touch those contracts. That fight stays in the *courts.*",
  "One more thing. It isn't law *yet.* As of December 23rd, the bill was waiting for the president's *signature.*",
  "So bets that name war would go. Bets where death is only a maybe could *stay.*",
  "Trading on a prediction app? Read how it settles before you buy, and *send* this to the friend who trades the *news.*",
  "No more bets on death. *Almost.*"
];
window.PAUSE_BEFORE = { 5: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/Kalshi's rules/g, "Kahl-shee's rules"],
  [/\$54 million/g, "fifty-four million dollars"],
  [/\bDecember 23rd\b/g, "December twenty-third"]
];
