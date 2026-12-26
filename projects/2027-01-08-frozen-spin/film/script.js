// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 7) and before the verdict (line 12).
window.LINES = [
  "The slot froze mid-spin. The server may already know the *result.*",
  "Three ways a spin breaks, who gets the money, and a ghost bet that fools *wallets.*",
  "First, a normal spin. The game server asks the wallet for your *stake.* It draws the *result.* Then it sends the *win.* All under one round *ID.*",
  "The reels on your phone are just the *show.* So if your signal drops after the draw, the result *stands.*",
  "Break one. The spin dies before the *draw.* No result exists. So your stake goes *back.*",
  "Break two. It stops halfway, in a bonus or a blackjack hand. A good server saved every *step.* You come back, and finish from the same *spot.*",
  "Break three. The wallet's reply gets *lost.* Did it take the stake? The game server can't *tell.* So it can send a *rollback.* That's an undo for one bet.",
  "Now meet the *ghost.* The bet wasn't dead, just late. The undo gets there *first,* and finds nothing to cancel. Then the old bet lands, and can take the *money.*",
  "Now the player paid for a game that never *happened.* No spin. No win. And no undo on the *way.*",
  "Fix one. Save every undo, even for a bet you've never *seen.* When the ghost shows up, *refuse* it.",
  "Fix two. Give every money move its own *ID.* If the same one comes twice, send the same answer, and move the money *once.*",
  "Fix three. Hunt for rounds left *open.* Every round has to end. Either it's settled, or it's *refunded.*",
  "So a frozen screen isn't a lost bet. The server's *record* decides who gets *paid.*",
  "Run a wallet? *Save* this, and test it. Send the undo first, then the bet. Does yours *refuse?* Tell me *below.*",
  "Screen frozen? Ask the *server.*"
];
window.PAUSE_BEFORE = { 7: 1.0, 12: 1.0 };
window.WORDS = null;
window.SAY = [
  [/\bID\b/g, "I D"],
  [/mid-spin/g, "mid spin"],
  [/stake goes back/g, "[stake](/stˈeɪkʰ/) goes back"],
  [/^Fix two\./, "[Fix two](/fˈɪks tˈuː/)."]
];
