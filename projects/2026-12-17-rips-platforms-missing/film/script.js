// Voiceover lines (the creator's own post, reworded for voice). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 9) and before the verdict (line 10).
window.LINES = [
  "More features won't *win.*",
  "Here are five things I think rips platforms are still *missing.*",
  "Everyone is shipping leaderboards, tournaments, rewards and virtual *coins.*",
  "But are we building what players actually *want?*",
  "One. Real social *competition.* Challenge friends, run private contests, build communities.",
  "Two. Personalized *rewards.* Based on how you play, not the same daily bonus for everyone.",
  "Three. Creator-led *gaming.* Give creators tools to host competitions and bring their audience in.",
  "Four. Meaningful *progression.* Something to work toward beyond collecting coins.",
  "Five. Better social *discovery.* Games, challenges, friends and communities matched to what you enjoy.",
  "Notice the pattern? Each one is a reason to come *back.*",
  "So the next winners won't have more features. They'll have more reasons to *return.*",
  "Building a rips platform? Save this list, and tell me one feature you wish yours *had.*",
  "Reasons to return. Not more *features.*"
];
window.PAUSE_BEFORE = { 9: 1.0, 10: 1.0 };
window.WORDS = null;
window.SAY = [
  [/Creator-led/g, "Creator led"]
];
