// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 7) and before the verdict (line 11).
window.LINES = [
  "Ten dollars or ten thousand. Same offer? Your bonus budget *leaks.*",
  "In sixty seconds: four systems, and the one check teams *skip.*",
  "Step one. The event stream. Every deposit, bet and login lands as an *event,* linked to the player.",
  "Step two. The player profile, one record per player. Deposit size, how often they play, which games, and how much bonus they *use.*",
  "Step three. Segments. Rules or a model sort players into groups: new, casual, high value, bonus *hunter.*",
  "Step four. The offer engine. It picks an offer per segment, with a cost cap and wagering rules *attached.*",
  "So the ten-dollar player gets a small, low-cost reload. The high-value player might get a personal host instead of a *bonus.*",
  "Here's where it breaks. A big deposit doesn't always mean a happy *customer.* It can mean someone chasing losses, or money from an unknown *source.*",
  "So the offer engine needs gates: a responsible gambling check and a source-of-funds check, before any VIP *offer.*",
  "Skip them, and you get cases like Entain, ordered to *pay* A$185 million in Australia.",
  "Then prove it works. Hold back a small control group, and compare what each offer really *earns.*",
  "Ten dollars or ten thousand, the right offer fits the player, not one *template.*",
  "Running CRM or bonuses? Save this for your next offer review. Which segment costs you most? Tell me *below.*",
  "Ten dollars or ten thousand. Same *offer?*"
];
window.PAUSE_BEFORE = { 7: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/A\$185 million/g, "a hundred and eighty-five million dollars"],
  [/Entain/g, "[Entain](/ɛntˈeɪn/)"],
  [/VIP/g, "V I P"],
  [/CRM/g, "C R M"],
  [/ten-dollar/g, "ten dollar"],
  [/low-cost/g, "low cost"],
  [/source-of-funds/g, "source of funds"]
];
