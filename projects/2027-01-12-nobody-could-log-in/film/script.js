// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 6) and before the verdict (line 9).
window.LINES = [
  "Every balance *moved.* And nobody could log *in.*",
  "Here are the four places a platform move *breaks,* and what to build before you *switch.*",
  "First, the *map.* Every field on the old platform needs a match on the *new* one. Say status three meant self *excluded.* On the new side, three means *active.* Now a blocked player can *deposit.*",
  "Second, the *copy.* Players keep betting while it *runs.* So the moment it ends, it's already out of *date.* Every new change has to *follow* it across.",
  "Third, the *login.* Passwords are stored *scrambled.* If the new platform can't check that same *scramble,* everyone needs a *reset.*",
  "Fourth, the new platform *itself.* In 2018, TSB, a British bank, moved its data *successfully.* But the new platform started *failing* right away. Regulators fined it 48.65 million *pounds.*",
  "So you just switch *back,* right? Here's the *trap.* Players have already bet on the *new* platform. The old one has never *seen* those bets. Go back, and they *vanish.*",
  "The fix. Run both *together.* The old one stays in *charge.* The new one gets a copy of the same *traffic.* Then compare every *balance.* If one is off, don't *switch.*",
  "Next, move players in *slices.* One percent. Then ten. Then *everyone.* And copy every new bet *back* to the old platform, so the way home stays *open.*",
  "So the balances were the easy *part.* The hard part is keeping a way *back.*",
  "Planning a move? *Save* this for the planning meeting. Which of the four would break *yours?* Tell me *below.*",
  "Every balance moved. Everyone locked *out.*"
];
window.PAUSE_BEFORE = { 6: 1.0, 9: 1.0 };
window.WORDS = null;
window.SAY = [
  [/\bTSB\b/g, "T S B"],
  [/\b2018\b/g, "twenty eighteen"],
  [/48\.65/g, "forty-eight point six five"]
];
