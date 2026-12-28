// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 8) and before the verdict (line 11).
window.LINES = [
  "43 minutes offline a *month.* And your supplier kept its *promise.*",
  "Six tests before you sign, and why five good suppliers still mean *hours* offline.",
  "Test one. *Uptime.* 99.9 percent sounds perfect. Over thirty days, it still allows 43 *minutes* down. Ask for the outage *history.* If they miss the target, you usually get a bill credit, not your lost *bets.*",
  "Test two. The *API,* how their system talks to yours. In their test copy, send the same bet *twice.* Money should move *once.*",
  "Test three. *Visibility.* Break a call on purpose. Can you see where it failed, and *why?* One trace ID should follow it through both *systems.*",
  "Test four. Your *data.* Export yesterday's rounds and payments. Do they match your own *ledger?* And can you take it all if you *leave?*",
  "Test five. *Security.* Are their messages signed, so nobody can fake a *win?* Can you swap a stolen key without going *offline?*",
  "Test six. *Support.* Call the emergency line on a Saturday *night.* Time how long an engineer takes to *answer.*",
  "All six passed? Now the part a demo won't *show.* Say a deposit needs five suppliers, each at 99.9. If one goes down, the deposit *fails.*",
  "Those five small gaps stack *up.* Together, they allow about three and a half *hours* down. Every *month.*",
  "The fix. Put a time limit on every *call.* Keep a *backup* for anything that stops money. If one supplier dies, hide that *button,* not the whole *site.*",
  "So 99.9 isn't a guarantee. It's 43 minutes a month you have to *plan* for.",
  "Picking a supplier? *Save* this for the next demo. Which test would yours *fail?* Tell me *below.*",
  "43 minutes. And the *promise* was kept."
];
window.PAUSE_BEFORE = { 8: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/\b43\b/g, "forty-three"],
  [/99\.9/g, "ninety-nine point nine"],
  [/\bAPI\b/g, "[API](/ˈeɪ pˈiː ˈaɪ/)"],
  [/\bID\b/g, "I D"]
];
