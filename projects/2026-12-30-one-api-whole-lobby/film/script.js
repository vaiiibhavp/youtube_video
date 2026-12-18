// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 7) and before the verdict (line 10).
window.LINES = [
  "One hub fills your casino lobby. It also takes a cut of your game *revenue.*",
  "Hub or direct? Four trade-offs, one place it breaks, and the *fix.*",
  "First, the plumbing. An aggregator is one hub. Build its API once, and it routes game launches, bets and wins to many *studios.* Direct means one connection per *studio.*",
  "Trade-off one. *Speed.* Through the hub, new studios arrive already connected, often certified for your market. Direct, every studio is its own build, contract and *certification.*",
  "Trade-off two. *Upkeep.* Every direct connection keeps changing. New versions, outages, fixes. Ten studios means ten connections to keep *alive.*",
  "Trade-off three. *Money.* The studio takes its revenue share either way. The aggregator adds its own margin on top. Going direct cuts out the *middleman.*",
  "Trade-off four. Control and *data.* A hub passes on the features and data it chooses to support. Direct, you get the studio's own tools, down to each game *round.*",
  "Here's where it breaks. One hub carries your whole lobby. If it goes down, every game behind it goes down *too.*",
  "The fix is both. Use the hub for breadth and the long tail. Go direct for the few studios that earn the *most.*",
  "Then put your own game layer in front, so a studio can move from hub to direct without touching the *lobby.*",
  "So one hub buys you speed. Going direct buys margin, control and *data.*",
  "Building a lobby? Save this for your next provider review. Hub or direct, which do you run? Tell me *below.*",
  "One hub. Your whole *lobby.*"
];
window.PAUSE_BEFORE = { 7: 1.0, 10: 1.0 };
window.WORDS = null;
window.SAY = [
  [/\bAPI\b/g, "[API](/ˈeɪ pˈiː ˈaɪ/)"]
];
