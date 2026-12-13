// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 8) and before the verdict (line 12).
window.LINES = [
  "Austria opens by closing *first.*",
  "In sixty seconds: how its online casinos open, in three dates, two player rules and one nine-month *gap.*",
  "Today, one company holds Austria's only online licence: the state lottery's site, *win2day.*",
  "On December ninth, the lower house of parliament voted to end that *monopoly.*",
  "Date one. By the end of twenty twenty-six, every unlicensed site must *stop.* Keep going, and you wait eighteen months for a licence.",
  "Date two. From January first, twenty twenty-seven, licences can be granted. And there's no *cap* on how many.",
  "Date three. October first, twenty twenty-seven. The first new licences go *live.*",
  "So what do players get? Rule one. One central *register.* Block yourself once, and you're blocked at casinos, slot halls and gambling sites.",
  "Rule two. One deposit *limit* that counts across every site, not one per site. Regulators can also block illegal sites and their payments.",
  "But here's the catch. For about nine months, only *win2day* stays legal online.",
  "Industry groups warn that gap could push players to *offshore* sites.",
  "So Austria opens by closing first. The test: will players *wait* nine months?",
  "Playing in Austria? Check your site is licensed before New Year. Would you wait nine months? Tell me *below.*",
  "An opening that starts with *shutdowns.*"
];
window.PAUSE_BEFORE = { 9: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/win2day/g, "[win two day](/wˈɪn tˈuː dˈeɪ/)"],
  [/licence/g, "license"],
  [/offshore/g, "off-shore"]
];
