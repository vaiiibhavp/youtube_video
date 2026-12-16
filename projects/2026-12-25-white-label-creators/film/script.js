// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 6) and before the verdict (line 11).
window.LINES = [
  "Casinos pay a fortune for players. Streamers already have *them.*",
  "In sixty seconds: four problems with referral links, and how a white label *fixes* them.",
  "Problem one. You don't own the *player.* Viewers sign up through your link, and the casino keeps the account, the data and the long-term value.",
  "Problem two. Your channel carries the *risk.* In 2022, Twitch banned streams of slots, roulette and dice from unlicensed sites.",
  "Problem three. Your name, their *service.* When withdrawals are slow, chat blames you, not the operator.",
  "Problem four. Building your own casino means a licence, payments, identity checks and game deals. That's *months* of work.",
  "The fix is a *white label:* your brand, on a platform that's already built.",
  "The provider runs the *machine:* the game aggregator, the cashier, payments, KYC, risk and support.",
  "You run the *brand:* the site, the community and the promotions.",
  "Players sign up on your site, in your colours. You keep the relationship, and earn a share of the *revenue,* not a one-off fee.",
  "But it's not a way around the *rules.* Many markets want each brand licensed, ads have their own rules, and your audience must be adults.",
  "Casinos buy players. You already have them. A white label lets you own the *business,* not just the link.",
  "Creator or streamer? Save this before your next casino deal. Affiliate link or your own brand? Tell me *below.*",
  "They pay for players. You already *have* them."
];
window.PAUSE_BEFORE = { 6: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/In 2022/g, "In twenty twenty-two"],
  [/KYC/g, "K Y C"],
  [/licence/g, "license"],
  [/colours/g, "colors"]
];
