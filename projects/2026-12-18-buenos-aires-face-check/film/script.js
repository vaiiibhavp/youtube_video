// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 9) and before the verdict (line 12).
window.LINES = [
  "Every cash-out will need your *face.*",
  "Buenos Aires province just made it *law.*",
  "Four checks go into every betting app. And one piece is still *missing.*",
  "Check one. A face scan with a liveness *test.* Proof it's a real face, not a photo.",
  "It runs at sign-up, at login, and before every *withdrawal.*",
  "Check two. A session *timer.* After 60 minutes of continuous play, the app logs you out.",
  "Live betting gets up to 180 *minutes.*",
  "Check three. The *money.* No credit cards, and no accounts linked to social benefits.",
  "Check four. Welcome *bonuses* are banned.",
  "Here's the catch. None of it is live *yet.*",
  "The governor still has to sign it, and it must be published in the official *gazette.*",
  "Then the rules must spell out how the face check actually *works.*",
  "So your face becomes the password. The rulebook for it isn't written *yet.*",
  "Bet in Buenos Aires? Expect a face check once this starts. *Send* this to a friend who bets.",
  "Every cash-out. Your *face.*"
];
window.PAUSE_BEFORE = { 9: 1.0, 12: 1.0 };
window.WORDS = null;
window.SAY = [
  [/cash-out/g, "cash out"],
  [/sign-up/g, "sign up"],
  [/60 minutes/g, "sixty minutes"],
  [/180 minutes/g, "a hundred and eighty minutes"],
  [/Buenos Aires/g, "[Buenos Aires](/bwˈeɪnəs ˈaɪɹiz/)"]
];
