// iGaming Fraud Files, episode 11: affiliate fraud, and the series finale. Sources: ../FACTS.md
// Each entry: [id, text]. *word* = keyword (red in captions), max one per caption chunk.
const S = [
  ["i1", "28 million dollars in *commission.* And then, the FBI at the *door.*"],
  ["i2", "He was the top marketing partner of *eBay.* The company said he was taking credit for sales he had nothing to do *with.* He pleaded guilty to *fraud,* and got five months in *prison.*"],
  ["i3", "That's not a casino *story.* But the same idea works on casinos *too.* It's called affiliate *fraud.* And it's the last one on our *list.*"],
  ["i4", "So first, how the partner business *works,* four ways to cheat it, and how to *stop* them. And then, the one thing that all ten frauds have in *common.*"],
  ["a1", "So, what's an *affiliate?* Think of a website that compares *casinos.* Or a channel that gives betting *tips.*"],
  ["a2", "You click their *link.* You open an account. And the casino pays them a *reward.*"],
  ["a3", "There are two common *deals.* A fixed price for every new *player.* Or a share of what that player *loses,* for months or *years.*"],
  ["a4", "And plenty of these partners are *honest.* They do real work. They write, they film, they *compare.*"],
  ["a5", "But look at what the casino is really paying *for.* Not a person. A line in a *database.* And a line can be *faked.*"],
  ["a6", "And the money can be *big.* In Ontario, Canada, one partner used offers that weren't *allowed.* It brought in 377 new accounts, and more than 127,000 Canadian dollars in *commission.*"],
  ["b1", "So here are the four *ways.* Number one. Fake *players.*"],
  ["b2", "The partner opens the accounts *alone,* or pays strangers a few coins to do *it.* Each one deposits the *minimum,* and never comes *back.* The casino pays for fifty customers, and gets *nobody.*"],
  ["b7", "And in the monthly report, that partner looks like a *star.* Fifty new accounts. Fifty deposits. Everybody in the office is *happy.* Until someone checks who actually *played.*"],
  ["b3", "Number two. Stealing the *credit.* That's the eBay *case.* Hidden code left a partner's *tag* on people's computers. If they bought something later, that partner got *paid.*"],
  ["b4", "Those people were never *sent* by anyone. Somebody just put a name on *them.*"],
  ["b5", "Number three. Standing at your own front *door.* You search for a casino you already *know.* The first link looks right. But it goes through a partner, who gets paid for a customer who was coming *anyway.*"],
  ["b8", "It's like paying a stranger for bringing you a guest, who was already ringing the *bell.*"],
  ["b6", "And number four. The false *promise.* This one hurts real *people.*"],
  ["c1", "In 2017, Britain's advertising watchdog looked at a story about a man called *William.*"],
  ["c2", "His wife was *sick.* He had sold the *house.* He was more than 130,000 pounds in *debt.* And then, he found an online *casino.*"],
  ["c3", "It looked like *news.* It wasn't. It was an *advert,* made by a partner. Almost the same story was used for four different gambling *companies.*"],
  ["c4", "One company fired the *partner.* But the watchdog said something *bigger.* You benefit from the advert. So you're *responsible* for it."],
  ["c5", "That's the part many companies *forget.* You can pay someone else to find your *customers.* You can't pay someone else to take the *blame.*"],
  ["d1", "So how do you catch a bad *partner?* Follow the *players.*"],
  ["d2", "One. Do they *stay?* Real players come back. Fake ones disappear, right after you *pay.*"],
  ["d3", "Two. Do they look like *twins?* Same device. Same deposit. Same hour of the *night.*"],
  ["d4", "Three. Are the numbers too *good?* If every single visitor signs up, those aren't *visitors.*"],
  ["d5", "Four. Where did they really come *from?* Ask to see the page. Click the *link.* If a partner won't show you, that's your *answer.*"],
  ["d6", "And the best fix is *simple.* Don't pay on day *one.* Wait a month. Then pay for the players who are still *there.*"],
  ["d7", "But be *fair.* A good partner can have a bad *week.* Talk first. And write the rules down before you *start.*"],
  ["r1", "And that was number *ten.* So let's put them all on one *wall.*"],
  ["r2", "Fake identities. Bonus *abuse.* Stolen credit cards. False *chargebacks.* Stolen *accounts.*"],
  ["r3", "Secret teams at the *table.* Players that aren't *people.* Fixed *matches.* Dirty *money.* And partners who sell you *nobody.*"],
  ["r4", "Ten different *frauds.* But look closely, and they all do the same *thing.*"],
  ["r6", "They hide a *connection.* Fifty accounts, one phone. One deposit, two different *people.* Three friends, one *table.*"],
  ["r5", "One person pretends to be *many.* Or many people pretend to be *strangers.* And every time, it's the connection that gives them *away.*"],
  ["r7", "That's why good fraud teams don't stare at one *screen.* They draw lines. From account to account. From device to *device.* And slowly, the wall starts to make *sense.*"],
  ["r8", "But remember, most players are *honest.* Every check you add lands on them *too.* So the goal isn't to suspect *everybody.* It's to look closer, at the right *moment.*"],
  ["g1", "And if you're a *player?* Use your own name. Protect your own *account.* And never lend *either.*"],
  ["h1", "So that's the answer to the whole *series.* Don't look at one player. Look at what *connects* them."],
  ["z1", "That was the last of the *ten.* But fraud doesn't *stop.* So what should we open up *next?* Payments? Crypto casinos? Or what really happens inside a slot *machine?*"],
  ["z2", "Tell me in the *comments.* And subscribe, so you don't miss what comes *next.*"],
  ["z3", "Ten frauds. One *wall.* Case *closed.*"]
];
window.IDS = S.map((x) => x[0]);
window.LINES = S.map((x) => x[1]);
window.WORDS = null;
window.SAY = [[/^28 million/g, "twenty-eight million"], [/\b2017\b/g, "twenty seventeen"], [/130,000/g, "a hundred and thirty thousand"], [/\bFBI\b/g, "F B I"], [/\beBay\b/g, "ebay"], [/\b377\b/g, "three hundred and seventy-seven"], [/127,000/g, "a hundred and twenty-seven thousand"]];
window.PAUSE_BEFORE = Object.fromEntries([["a1", 1.0], ["b1", 1.0], ["c1", 1.2], ["d1", 1.0], ["r1", 1.2], ["g1", 0.8], ["h1", 1.0], ["z1", 1.0]].map(([id, s]) => [window.IDS.indexOf(id), s]));
