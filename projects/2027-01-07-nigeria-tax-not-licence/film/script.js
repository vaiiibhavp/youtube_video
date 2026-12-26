// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 6) and before the verdict (line 11).
window.LINES = [
  "Paying tax doesn't make a betting site *legal.*",
  "Not in Nigeria. Here's who decides, the permit that opens many states, and how to check your *site.*",
  "On December 16th, Nigeria's state gaming regulators put out a *notice.* Twenty-three states are named on *it.*",
  "The message is short. Tax registration is not a gaming *licence.*",
  "Think of a car. Paying road tax doesn't give you a driving licence. One is money you *owe.* The other is *permission.*",
  "So who gives permission? After a Supreme Court ruling in 2024, each *state* decides. Nigeria has thirty-six of *them.*",
  "But here's the *catch.* A website doesn't stop at a state *line.* The same app can open in Lagos, Oyo, and *Kaduna.*",
  "So the regulators look at the *player.* Serve people in a state, and you need that state's approval. Even from *offshore.*",
  "There is a *shortcut.* One certificate can cover every state in the regulators' *group.* But no state outside it. And each state still sets its own *levy.*",
  "And the capital, *Abuja?* Its own regulator says online sites can choose who licenses *them.* Would every state accept that? Lagos says *no.*",
  "Meanwhile, the tax side is *growing.* From January 1st, big foreign betting sites are due to pay tax on what they earn in *Nigeria.* That's a bill, not a *permit.*",
  "So a tax receipt shows a site paid. Only a licence covering your state makes it *legal.*",
  "Betting in Lagos? Search the site on the state's *register,* and check the expiry date. Then *send* this to a friend who bets *online.*",
  "Paid its taxes? That's not a *licence.*"
];
window.PAUSE_BEFORE = { 6: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/\bDecember 16th\b/g, "December sixteenth"],
  [/\bJanuary 1st\b/g, "January first"],
  [/\bOyo\b/g, "[Oyo](/ˈoʊjoʊ/)"],
  [/\bKaduna\b/g, "[Kaduna](/kədˈunə/)"],
  [/\bin 2024\b/g, "in twenty twenty-four"]
];
