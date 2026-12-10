// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 7) and before the verdict (line 12).
window.LINES = [
  "115%. That's the jump in stolen-password *logins* at European betting sites.",
  "SEON, a fraud firm, caught it during the World *Cup.*",
  "The goal is account *takeover.* Log in as you, then cash out.",
  "It starts with passwords leaked in other data *breaches.*",
  "Bots replay them on betting logins. That's credential *stuffing.*",
  "In one United States case, a group got into about 60,000 betting *accounts.*",
  "Prosecutors say they took about $600,000 from roughly *1,600.*",
  "Here's the twist. Attackers want accounts that are already *verified.*",
  "On dormant accounts that passed checks months earlier, SEON saw 83% more identity *mismatches.*",
  "They wake up on a new device, and go straight for a big *withdrawal.*",
  "The average blocked withdrawal more than doubled, from $202 to *$436.*",
  "That's why operators re-check at risky moments. A new device, an old account, a first big *cash-out.*",
  "So a stolen password opens the door. The cash-out is where it must *close.*",
  "Use a different password on every betting app, and *send* this to the friend who reuses one.",
  "115% more logins. Not all of them *yours.*"
];
window.PAUSE_BEFORE = { 7: 1.0, 12: 1.0 };
window.WORDS = null;
window.SAY = [
  [/^115%\./g, "A hundred and fifteen percent."],
  [/115% more logins\./g, "A hundred and fifteen percent more logins."],
  [/\bSEON\b/g, "[Seon](/sˈiːɒn/)"],
  [/60,000/g, "sixty thousand"],
  [/\$600,000/g, "six hundred thousand dollars"],
  [/1,600/g, "sixteen hundred"],
  [/83%/g, "eighty-three percent"],
  [/\$202/g, "two hundred and two dollars"],
  [/\$436/g, "four hundred and thirty-six dollars"],
  [/cash-out/g, "cash out"]
];
