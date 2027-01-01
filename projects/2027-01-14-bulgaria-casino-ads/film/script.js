// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 8) and before the verdict (line 11).
window.LINES = [
  "Bulgaria banned most casino *ads.* But it can't reach *Facebook.*",
  "Here's what's *gone,* what still gets *through,* and why your feed is the hard *part.*",
  "The new law started on January *first.* It lists fourteen *channels.* TV. *Websites.* Billboards. Even *buses.* And social *media.*",
  "Bonus offers by *text* are out. Influencer *posts* are out. A casino that breaks the rule faces 75 to 150 thousand *euros.* *Double,* if it does it again.",
  "Casinos have until the end of *February* to clean *up.*",
  "But there are *exceptions.* First, team *shirts.* Clubs can still wear a casino *sponsor.* Just not on kids' *kit.*",
  "Second, licensed *affiliates.* Those are sites paid to send *players.* They can name a *casino,* but they can't push a *bonus.*",
  "Third, the casino's own *building.* Signs can cover a fifth of the *front.* No *screens.* No moving *pictures.*",
  "Now, the hard *part.* The tax agency polices this *law.* Bulgaria's finance minister says it has written to Meta, again and *again,* about illegal gambling *ads.* Meta owns Facebook and *Instagram.* Still no *contact.*",
  "Google is *different.* It was sent 432 orders and decisions against illegal gambling *sites.* So that line *works.*",
  "So Bulgaria wants Europe to change the *rules.* Platforms would check which country your phone is *in.* If casino ads are banned *there,* the ad never *shows.* For now, it's only a *request.*",
  "So the billboards come *down.* Your feed depends on who picks *up.*",
  "Still see a casino ad in your *feed?* *Report* it in the app. Which would you ban *next,* shirts, or *affiliates?* Tell me *below.*",
  "Ads banned. Letters sent. Still no *answer.*"
];
window.PAUSE_BEFORE = { 8: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/75 to 150 thousand/g, "seventy-five to one hundred fifty thousand"],
  [/\b432\b/g, "four hundred thirty-two"],
  [/\bTV\b/g, "T V"]
];
