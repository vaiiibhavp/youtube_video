// Voiceover lines (our wording). *word* = keyword (yellow block in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 6) and before the verdict (line 11).
window.LINES = [
  "Attacks on gaming and gambling sites rose *76%* in 2025, according to LexisNexis Risk Solutions.",
  "Across all industries, *login* attacks, where fraudsters try to take over accounts, jumped 216%.",
  "So checking your ID once, at signup, is *not enough.* Here's why.",
  "First: *account takeover.* Your ID was verified. But someone else now has your password.",
  "Second: *synthetic identities.* Real details mixed with fake ones. LexisNexis says more than one in ten frauds now involves one.",
  "Third: *deepfakes.* Britain's Gambling Commission warns of AI-made documents, deepfake videos and face swaps used to beat ID checks.",
  "That's why UK money laundering rules don't treat checks as a gate. Casinos must keep *monitoring.*",
  "Your transactions should fit what they know about you, and your records must stay *up to date.*",
  "Since February 2025, net deposits over £150 in 30 days trigger a quick financial *vulnerability* check, like a search for bankruptcy records.",
  "But re-checking every player, every time, just adds friction. The rules say checks should match the *risk.*",
  "Same phone, same pattern? Let them play. New device, new payout account? Then *check again.*",
  "So with attack rates up 76%, one check at the door can't guard your *account.*",
  "If you play, switch on *two-step login* where it's offered, and never reuse your casino password.",
  "Verified once. Attacked at every *login.*"
];
window.PAUSE_BEFORE = { 6: 1.0, 11: 1.0 };
// How the voice should say things the captions show as symbols/brands/numbers.
window.SAY = [
  [/76%/g, "seventy-six percent"],
  [/216%/g, "two hundred and sixteen percent"],
  [/February 2025/g, "February twenty twenty-five"],
  [/in 2025/g, "in twenty twenty-five"],
  [/£150/g, "a hundred and fifty pounds"],
  [/\b30 days\b/g, "thirty days"],
  [/LexisNexis/g, "Lexis Nexis"],
  [/AI-made/g, "A I made"],
  [/\bUK\b/g, "U K"],
  [/\bID\b/g, "I D"],
  [/re-checking/g, "re checking"],
  [/two-step/g, "two step"]
];
window.WORDS = null;
