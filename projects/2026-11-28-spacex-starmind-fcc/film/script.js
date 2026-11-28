// Voiceover lines — split into beats. *word* = keyword (yellow block in captions), max 1 per caption chunk.
// PAUSE_BEFORE: extra silence (s) before a line — the hard stops before the turn and the verdict.
window.LINES = [
  "One *million* satellites. That's what the FCC just cleared SpaceX to put in orbit.",
  "Not for internet. These are meant to be *data centers:* computers in space that run AI.",
  "The FCC approved it on November 25, and called it the *first* approval of its kind in U.S. history.",
  "For scale, SpaceX's Starlink network has about *11,000* satellites today.",
  "This one could be roughly *ninety times* bigger.",
  "The plan stacks them in shells from *500* to 1,002 kilometers up, powered by the *sun,* and linked by laser.",
  "But this license comes with a *clock.*",
  "One satellite by 2033. Ten percent by 2035. Half by 2038. Every last one by *2040,*",
  "or the authorization becomes *void.*",
  "SpaceX also wanted to park old satellites above *600* kilometers in disposal orbits, instead of burning them up. The FCC put that on *hold.*",
  "Amazon, Viasat and the American Astronomical Society asked the FCC to block the plan.",
  "All three were *denied.*",
  "SpaceX has said launches could begin in *2027,* on Starship.",
  "So the permission is real. The million satellites *aren't,* yet. The first deadline to watch? *2033.*"
];
window.PAUSE_BEFORE = { 6: 1.0, 13: 1.0 };
// How the voice should say things the captions show as symbols/brands/numbers.
window.SAY = [
  [/\bFCC\b/g, "F C C"],
  [/\bAI\b/g, "A.I."],
  [/U\.S\./g, "U S"],
  [/November 25/g, "November twenty-fifth"],
  [/11,000/g, "eleven thousand"],
  [/1,002/g, "one thousand and two"],
  [/\b500\b/g, "five hundred"],
  [/\b600\b/g, "six hundred"],
  [/2033/g, "twenty thirty-three"],
  [/2035/g, "twenty thirty-five"],
  [/2038/g, "twenty thirty-eight"],
  [/2040/g, "twenty forty"],
  [/2027/g, "twenty twenty-seven"],
  [/Viasat/g, "Vy-a-sat"],
  [/Starlink/g, "Star-link"]
];
window.WORDS = null;
