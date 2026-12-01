// Voiceover lines (our wording). *word* = keyword (yellow block in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 8) and before the verdict (line 11).
window.LINES = [
  "*NZ$15 million.* That's the auction price, per licence, for New Zealand's online casinos.",
  "And from *today,* December 1, sites that never applied must stop taking New Zealand players.",
  "Serious breaches can cost a company up to *NZ$5 million.*",
  "Until now, this market had no local licence, and no guarantee of player *safety.*",
  "The new law caps it at *15 licences.* No operator can hold more than three.",
  "32 bidders fought it out over ten rounds, as the *price* kept climbing.",
  "It stopped at $15 million each. Eleven companies won the right to apply for all *15.*",
  "But winning isn't a *licence.* Every applicant still has to pass the regulator's checks.",
  "So what changes for you? Playing isn't the crime. The law targets the *operators.*",
  "Sites that applied can keep running for now, but they can't *advertise.*",
  "And until licences arrive in early 2027, New Zealand's player protections don't apply *yet.*",
  "So $15 million buys a seat. Whether it buys safer play is the open *question.*",
  "If you play in New Zealand, check your site is staying, and withdraw your balance if it's *not.*",
  "Fifteen seats, at $15 million *each.*"
];
window.PAUSE_BEFORE = { 8: 1.0, 11: 1.0 };
// How the voice should say things the captions show as symbols/brands/numbers.
window.SAY = [
  [/NZ\$15 million/g, "Fifteen million New Zealand dollars"],
  [/NZ\$5 million/g, "five million New Zealand dollars"],
  [/\$15 million/g, "fifteen million dollars"],
  [/December 1\b/g, "December first"],
  [/15 licences/g, "fifteen licences"],
  [/^32 bidders/g, "Thirty-two bidders"],
  [/all 15/g, "all fifteen"],
  [/early 2027/g, "early twenty twenty-seven"],
];
window.WORDS = null;
