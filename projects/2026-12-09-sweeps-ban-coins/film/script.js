// Voiceover lines (our wording). *word* = keyword (accent colour in captions), max one per caption chunk.
// PAUSE_BEFORE: 1 s silence before the turn (line 3) and before the verdict (line 10).
window.LINES = [
  "A sweeps ban isn't your real *deadline.* Yours can come sooner.",
  "Oklahoma's sweeps casino ban took effect November 1. Baba Casino took its last redemption requests on October *20.*",
  "After that, coins left in Oklahoma accounts couldn't be played or *redeemed.*",
  "And every site sets its *own* rules.",
  "Modo let players redeem until November 1. Stake.us said players could still redeem *afterwards.*",
  "Exits usually come in steps. Coin sales stop first, then play, then *redemptions.*",
  "California went the same way. Its ban took effect January 1, and sites like Modo set a December 31 *cutoff.*",
  "But a deadline only helps if you can cash out. Most sites need you to verify your *ID* first.",
  "And that can take *days.* Many also set a minimum, often 50 to 100 coins.",
  "Miss the cutoff, or sit under the minimum, and the balance can be *forfeited.*",
  "So the law sets one date. Your *site* sets the one that counts.",
  "Playing sweeps in a state debating a ban? Verify your ID now, and *send* this to the friend with coins sitting there.",
  "The ban isn't your *deadline.*"
];
window.PAUSE_BEFORE = { 3: 1.0, 10: 1.0 };
window.WORDS = null;
window.SAY = [
  [/November 1\b/g, "November first"],
  [/October 20/g, "October twentieth"],
  [/January 1\b/g, "January first"],
  [/December 31/g, "December thirty-first"],
  [/50 to 100/g, "fifty to a hundred"],
  [/Stake\.us/g, "Stake dot U S"],
  [/\bID\b/g, "I D"],
  [/Modo/g, "Mo-doe"]
];
