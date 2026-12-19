// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 8) and before the verdict (line 12).
window.LINES = [
  "He bet on a secret raid. Then won over *$400,000.*",
  "A jury heard five charges. Here's why only one *stuck.*",
  "Step one. The secret. Prosecutors say a United States Special Forces soldier got classified *briefings* on a mission to capture Venezuela's Nicolás Maduro.",
  "Step two. The bets. Between December 27th and January 2nd, he put more than $30,000 on *Polymarket,* mostly on Maduro being out by the end of January.",
  "Step three. The payout. On January 3rd, his unit captured Maduro in Caracas. The bets paid out more than *$400,000.*",
  "Polymarket flagged the trades and cooperated with the *investigation.*",
  "He testified he didn't think it was illegal. His lawyers said he bet on public news, not *secrets.*",
  "Prosecutors brought five charges. Using secret information. Stealing it. Commodities fraud. A money charge. And wire *fraud.*",
  "But the jury convicted him on just *one,* the wire fraud count.",
  "Some jurors said the other four hit a legal question. Could New York try trades placed from a warship off *Venezuela?*",
  "Prosecutors said yes: the money moved through firms in New York. For wire fraud, that was *enough.*",
  "Wire fraud carries up to 20 years. Sentencing is set for June *25th.*",
  "So four charges failed, but one wire was enough. Trading on secrets can still be *fraud.*",
  "Trade on prediction apps? Polymarket says it reports suspicious trades. Send this to the friend who trades on *news.*",
  "One secret raid. One charge that *stuck.*"
];
window.PAUSE_BEFORE = { 8: 1.0, 12: 1.0 };
window.WORDS = null;
window.SAY = [
  [/\$400,000/g, "four hundred thousand dollars"],
  [/\$30,000/g, "thirty thousand dollars"],
  [/December 27th/g, "December twenty seventh"],
  [/January 2nd/g, "January second"],
  [/January 3rd/g, "January third"],
  [/June 25th/g, "June twenty fifth"],
  [/20 years/g, "twenty years"],
  [/Nicolás/g, "Nicolas"],
  [/Maduro/g, "[Maduro](/mədˈʊɹoʊ/)"]
];
