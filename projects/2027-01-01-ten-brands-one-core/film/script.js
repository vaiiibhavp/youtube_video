// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 7) and before the verdict (line 10).
window.LINES = [
  "One platform, ten casino brands. Share the wrong part, and it breaks the *rules.*",
  "Three layers to share or split, and the one flag that *breaks.*",
  "Layer one, the shared *core.* Player accounts, the wallet that holds balances, payments, and the game hub. Build them once. Every brand plugs *in.*",
  "Layer two, the *brand.* Logo, colours, domain, welcome offer. That's config, not code. A new brand is a new theme on the same *core.*",
  "Layer three, the *market.* Each licence sets its own rules. In Britain, an online slot spin is capped at five pounds, or two for under twenty-fives.",
  "In Germany the default is one euro, and the caps changed this July. So limits live in a rules table per market, never in game *code.*",
  "The wallet spans both. Share the *engine.* Keep a separate ledger, the money record, for each licence, so every market reports its own *players.*",
  "Here's where it breaks. A player self-excludes on brand A. If that flag lives inside brand A, sister brand B still lets them *play.*",
  "The fix: protection lives in the shared core, tied to the person, not the brand. Every brand checks it, along with the market's national *register.*",
  "Same for limits. A deposit limit set on one brand follows the player to every *other.*",
  "So ten brands, one machine. Rules per market. Protection follows the *player.*",
  "Running more than one brand? Save this for your next platform review. Which layer hurts most on yours? Tell me *below.*",
  "Ten brands. One *machine.*"
];
window.PAUSE_BEFORE = { 7: 1.0, 10: 1.0 };
window.WORDS = null;
window.SAY = [
  [/\bunder twenty-fives\b/g, "under twenty fives"]
];
