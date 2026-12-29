// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 5) and before the verdict (line 11).
window.LINES = [
  "This poker site's shuffle was *broken.* It dealt too few *clubs.*",
  "Here's how random numbers can still build an unfair *deck,* and why you'd almost never *notice.*",
  "The site is WPT *Global.* On December 29, it confirmed a *bug.* Its tournament shuffle dealt clubs slightly less often than other *suits.* Cash games weren't *affected.*",
  "A deck has thirteen cards of each *suit.* So over thousands of hands, about one card in *four* should be a club.",
  "An online shuffle has two *parts.* A random number *generator,* the digital dice. And the shuffle *code,* which turns those numbers into a deck.",
  "Here's the catch. The dice can be *perfect,* and the deck still comes out *uneven.*",
  "WPT Global hasn't said what went *wrong.* But here's a *classic* shuffle bug. Take three cards. Swap each one with any random *position.*",
  "That gives 27 equal *paths* into just six *orders.* 27 doesn't divide by *six.* So some orders come up too *often,* and one card lands on top less than its fair *share.*",
  "The *fix* is one small rule. Once a card is *placed,* leave it *alone.* Now it's six paths, six *orders.* Perfectly *fair.*",
  "Could you spot it at the *table?* Say clubs drop from 25 percent to *24.* You'd need around 3,800 *hands* to be sure. The site can count every *card.*",
  "WPT Global says the bug is *fixed,* and promises a full *review.* It also plans to pay out about 600,000 *dollars.* But that's for games against suspected *bots,* not for the *shuffle.*",
  "So random numbers don't make a deck *fair.* Someone has to count the *cards.*",
  "Play poker online? *Save* this, and ask your site who tests its *shuffle.* Would you have *noticed?* Tell me *below.*",
  "Too few clubs. One *broken* shuffle."
];
window.PAUSE_BEFORE = { 5: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/\bWPT\b/g, "W P T"],
  [/December 29/g, "December twenty-ninth"],
  [/\b27\b/g, "twenty-seven"],
  [/\b25 percent\b/g, "twenty-five percent"],
  [/\b24\b/g, "twenty-four"],
  [/3,800/g, "three thousand eight hundred"],
  [/600,000/g, "six hundred thousand"]
];
