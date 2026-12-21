// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 8) and before the verdict (line 11).
window.LINES = [
  "Argentina banned credit card *bets.*",
  "A new national law is now in force. Five rules for every online betting app, and one big *gap.*",
  "Rule one, the *money.* Debit cards or wallets with real funds only, capped each day at your bank's ATM *limit.*",
  "And no bets from accounts set up to pay social *benefits.*",
  "Rule two, your *face.* Apps must match it to the national ID registry at sign-up, at the start of every session, and before any *payout.*",
  "Rule three, the *ads.* No shirt sponsors, no influencer posts, and no welcome *bonuses.*",
  "Rule four, the *clock.* Sessions must close automatically, with reminders to take a *break.*",
  "Rule five, a national self-exclusion *register.* Once you sign up, every platform must keep you *out.*",
  "Here's the gap. The law doesn't say how long a session can last. The government has a hundred and twenty days to write those *rules.*",
  "Illegal sites? A judge can order them blocked, and the central bank must stop payments to *them.*",
  "And the provinces are invited to sign up, not forced to.",
  "So the card ban is real now. How strict the clock gets is still being *written.*",
  "Betting in Argentina? Check which card your account uses, and *send* this to the friend who bets on every match.",
  "No credit card. Not in *Argentina.*"
];
window.PAUSE_BEFORE = { 8: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/\bATM\b/g, "A T M"]
];
