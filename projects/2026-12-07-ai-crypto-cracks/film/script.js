// Voiceover lines (our wording). *word* = keyword (accent colour in captions), max one per caption chunk.
// PAUSE_BEFORE: 1 s silence before the turn (line 3) and before the verdict (line 9).
window.LINES = [
  "AI just found cracks in the maths behind the internet's *padlock.*",
  "On December 5, OpenAI and Anthropic said unreleased models found *weaknesses* in some of the cryptography that protects the internet.",
  "The flaws were always there, in the *maths* itself. They reported them to the US government, and won't publish how.",
  "But they say it's not an immediate *threat,* and the new post-quantum standards aren't affected.",
  "So why the rush? Because encrypted traffic can be *recorded* today, and cracked later.",
  "Cloudflare moved its deadline to go fully post-quantum from 2029 to *2027.*",
  "It says 73% of human connections to its network already use post-quantum *encryption.*",
  "And both AI labs are moving their own systems in the first half of *2027.*",
  "The catch: those connections still prove who's who with old *certificates.* Replacing them could take years.",
  "So your padlock isn't broken today, they say. But the *locks* are changing early.",
  "Updated Chrome and Firefox already use post-quantum keys. Turn on *auto-updates,* and send this to the friend who never updates.",
  "Cracks in the maths. New *locks* coming."
];
window.PAUSE_BEFORE = { 3: 1.0, 9: 1.0 };
window.WORDS = null;
window.SAY = [
  [/December 5/g, "December fifth"],
  [/OpenAI/g, "Open A I"],
  [/\bUS\b/g, "U S"],
  [/post-quantum/g, "post quantum"],
  [/from 2029 to 2027/g, "from twenty twenty-nine to twenty twenty-seven"],
  [/2027/g, "twenty twenty-seven"],
  [/73%/g, "seventy-three percent"],
  [/auto-updates/g, "auto updates"],
  [/who's who/g, "who is who"],
  [/maths/g, "math"]
];
