// Voiceover lines — the user's script, split into beats. *word* = keyword (yellow block in captions).
// PAUSE_BEFORE: extra silence (s) before a line — the hard stops before the turn and the verdict.
window.LINES = [
  "Provably fair does not automatically mean the advertised *RTP* is correct.",
  "Here's why that distinction *matters.*",
  "In 2025, independent reviews by *ProvablyFair.org* raised questions about the payout math in two named games:",
  "500 Casino's *Towers* and Gamdom's *Crash.*",
  "In the Towers review, the site reported that the game was presented with a fixed *5% house edge,*",
  "while its analysis found that the edge *increased* as players climbed the rows, reaching substantially higher levels.",
  "The report said 500 Casino later refunded about *$1.74 million* to affected players.",
  "In its review of Gamdom Crash, ProvablyFair.org questioned whether the game's published formula consistently delivered the advertised *99% RTP,* particularly at higher multipliers.",
  "These are specific findings reported by the auditor, so it's important to distinguish them from a general claim about *every* provably fair game.",
  "Now, the technical point: provably fair systems typically let a player check that a result came from the published *server seed,* player seed, and round counter.",
  "That verifies the random outcome wasn't secretly *changed* after the bet.",
  "But it doesn't necessarily verify the next step: whether the game's *payout code* converted that outcome correctly, or whether the full payout distribution matches the advertised RTP.",
  "That requires a *separate audit* of the formula, the payout table, edge cases, and long-run expected returns.",
  "And as AI tools make it easier to generate games and tune their settings, that separation matters *even more.*",
  "Verify the random result. Independently audit the *payout logic.* They are *two different checks.*"
];
window.PAUSE_BEFORE = { 9: 1.0, 14: 1.0 };
// How the voice should say things the captions show as symbols/brands.
window.SAY = [
  [/ProvablyFair\.org/g, "Provably Fair dot org"],
  [/\bRTP\b/g, "R T P"],
  [/\bAI\b/g, "A I"],
  [/In 2025/g, "In twenty twenty-five"],
  [/500 Casino/g, "Five Hundred Casino"],
  [/5% house edge/g, "five percent house edge"],
  [/99%/g, "ninety-nine percent"],
  [/\$1\.74 million/g, "one point seven four million dollars"],
  [/Gamdom/g, "Gam-dom"]
];
window.WORDS = null;
