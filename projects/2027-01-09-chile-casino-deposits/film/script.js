// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 7) and before the verdict (line 11).
window.LINES = [
  "Chile cut off casino *deposits.* Not just the website. The *money.*",
  "Here's how a bank spots a *bet,* how one slips *through,* and what happens to your *balance.*",
  "First, the old way. In September, Chile told internet providers to block 42 gambling *sites.* Three weeks later, 37 *more.*",
  "Because a blocked site can come back under a new *name.* So the new law also goes after the *payment.*",
  "It was published on December 24, and the payment ban started that *day.* Banks, card issuers and payment companies can't move money to fund *bets* on sites Chile hasn't *authorised.*",
  "A foreign licence isn't *enough.* What Chilean law already allows, like its two big *lotteries,* can *stay.*",
  "So how can a bank spot a *bet?* A card payment carries a four-digit code for the *shop.* 7995 means *gambling.* The bank reads it, and says *no.*",
  "But a code is only a *label.* If the site is filed under a different *one,* the bank just sees a normal *shop.*",
  "And the law only reaches payment firms working in *Chile.* The head of Chilean football, where clubs wear betting *logos,* warned that people could use international *cards.*",
  "Still, it moved *fast.* Betano, one of the biggest sites there, stopped the same *day.* A payment company called ProntoPaga said it would cut off betting sites *too.*",
  "Now the *gap.* What about money already in your *account?* The law doesn't *say.* Betano says its open bets were settled, voided or *refunded.* Money still inside? Ask the site *now.*",
  "So cutting the money hits harder than blocking a *website.* But only if the label is *honest.*",
  "Got money on a betting site in *Chile?* Save your balance and *receipts,* then ask for a *withdrawal.* Send this to a friend *there.*",
  "First the website. Now the *money.*"
];
window.PAUSE_BEFORE = { 7: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/\b7995\b/g, "seven nine nine five"],
  [/\b42\b/g, "forty-two"],
  [/\b37\b/g, "thirty-seven"],
  [/December 24\b/g, "December twenty-fourth"],
  [/ProntoPaga/g, "[ProntoPaga](/pɹˈɑntoʊ pˈɑɡə/)"],
  [/betting(?= site in)/g, "[betting](/bˈɛtʰɪŋ/)"],
  [/^Chile cut off/, "[Chile](/tʃˈɪleɪ/) [cut off](/kʌt ˈɔf/)"],
  [/Betano/g, "[Betano](/bɛtˈɑnoʊ/)"]
];
