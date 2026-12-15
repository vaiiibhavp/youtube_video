// Voiceover lines (our wording, second person: the viewer is the hacker). *word* = keyword, max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 11) and before the verdict (line 15).
window.LINES = [
  "You're a hacker. You've got a quarter second to beat this *slot.*",
  "Here's how you read its *mind,* how you get caught, and why they can't patch it.",
  "Two thousand nine. Russia bans almost all *gambling.* Slot machines are reportedly dumped at bargain prices.",
  "You get your hands on a few, in a workshop in St. *Petersburg.*",
  "You unscrew the back panel, and find the *flaw.*",
  "Step one. These machines can't be truly random. They run a *formula,* churning out numbers nonstop.",
  "Step two. The numbers follow a *pattern.* Find your place in it, and the next spin stops being a surprise.",
  "Step three. You send players into casinos. They sit at older machines, phones held close, *filming* spin after spin.",
  "Step four. The footage reaches you. You work out where the machine is in its *pattern.*",
  "Then you send the signal. Their phone buzzes a quarter second *early,* just enough time for a thumb to move.",
  "Press. Payout. Press. *Payout.*",
  "June twenty fourteen. A casino in St. Louis notices its machines paying out more than they take *in.*",
  "Security pulls the footage. There's your player, phone held strangely close to the *screen.*",
  "Your crew gets *arrested* in Missouri. Two years later, more are caught in Singapore.",
  "But your trick lives inside the *machines.* Reports said there was no easy fix.",
  "You never beat luck. You beat *math,* with a quarter second to spare.",
  "Send this to the friend who thinks slots are pure luck. Would you have spotted the *phone?* Tell me below.",
  "All you needed was a quarter *second.*"
];
window.PAUSE_BEFORE = { 11: 1.0, 15: 1.0 };
window.WORDS = null;
window.SAY = [
  [/\bSt\. /g, "Saint "],
  [/nonstop/g, "non-stop"]
];
