// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 6) and before the verdict (line 10).
window.LINES = [
  "The money never *arrived.* Coinbase paid out 87.5 million dollars *anyway.*",
  "Here's the *trick,* the missing *check,* and whether customers lost *money.*",
  "It happened on Christmas *Day.* Attackers tried 298 fake *deposits,* through 54 *accounts.* All on Solana, a popular *blockchain.*",
  "On Solana, tokens sit in small *accounts.* Picture a numbered *mailbox,* with the owner's name on the *front.*",
  "The attacker takes an empty *box,* and puts Coinbase's name on *it.* Then, in one single *transaction,* the box closes, reopens under the attacker's *name,* and real tokens drop *in.*",
  "Coinbase's software saw tokens land in a box it *knew.* It checked the *number.* It didn't check the *name.* So it credited the *deposit.*",
  "But the tokens never left the *attacker.* So they could go round *again.* Security firm SlowMist says about 409,000 dollars was reused, over and *over.*",
  "Coinbase's alarm caught it after eight *minutes.* The last fake credit came at minute *34.*",
  "The *fix* is one question. Before you add the money, ask who owns the box *now.* Any site that takes Solana deposits needs that *check.* Crypto casinos *included.*",
  "So did customers lose *money?* Coinbase says *no.* It lost its own company *cash.* Nobody broke into its *systems,* and the bug is *fixed.*",
  "So the blockchain worked *fine.* Coinbase checked the number, and not the *name.*",
  "Know someone who keeps crypto on an *exchange?* *Send* them this. Eight minutes to the alarm. Fast, or *slow?* Tell me *below.*",
  "The money never arrived. It still went *out.*"
];
window.PAUSE_BEFORE = { 6: 1.0, 10: 1.0 };
window.WORDS = null;
window.SAY = [
  [/87\.5 million/g, "eighty-seven point five million"],
  [/\b298\b/g, "two hundred ninety-eight"],
  [/\b54\b/g, "fifty-four"],
  [/409,000/g, "four hundred nine thousand"],
  [/\b34\b/g, "thirty-four"],
  [/SlowMist/g, "Slow Mist"]
];
