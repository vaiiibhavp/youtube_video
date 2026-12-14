// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 6) and before the verdict (line 11).
window.LINES = [
  "To survive kickoff, switch features *off.*",
  "In sixty seconds: four defences for match-day spikes, and one retry *trap.*",
  "Defence one. Capacity *planning.* Load-test past the expected peak, and add servers before kickoff.",
  "Defence two. A *queue.* Extra requests wait in line, so busy services work at a steady pace.",
  "Defence three. Graceful *degradation.* Switch off extras like recommendations, so bets and deposits keep the power.",
  "Defence four. Wall off the *money.* Payments and game rounds get their own capacity, so a busy lobby can't starve them.",
  "Here's the trap. *Retries.* A request times out, the app tries again, and again. The spike feeds itself.",
  "And a blindly retried deposit can charge a player *twice.*",
  "The fix. Wait longer before each retry, and add random *jitter,* so retries spread out.",
  "And give each payment an idempotency key, a unique request ID. Send it twice, and it's charged *once.*",
  "Still breaking? Incident *response.* One named commander, a written playbook, and a status message for players.",
  "So big matches aren't survived by servers alone. They're survived by knowing what switches *off.*",
  "Running a platform? Save this before your next big fixture. What would you switch off first? Tell me *below.*",
  "The secret is an off *switch.*"
];
window.PAUSE_BEFORE = { 6: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/defences/g, "defenses"],
  [/Defence/g, "Defense"],
  [/idempotency/g, "[idempotency](/ˌaɪdəmpˈoʊtənsi/)"],
  [/Load-test/g, "Load test"],
  [/match-day/g, "match day"]
];
