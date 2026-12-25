// iGaming Fraud Files, episode 1: the 10 frauds (landscape long-form). Reviewed draft: ../SCRIPT.md; sources: ../FACTS.md.
// Each entry: [id, text]. *word* = keyword (red in captions), max one per caption chunk.
const S = [
  // ---- Cold open ----
  ["i1", "Three thousand stolen *identities.* Three million dollars. And no hacking needed."],
  ["i2", "Just a welcome *bonus.*"],
  ["i3", "That's what prosecutors in the United States say two men pulled off, opening betting accounts in other people's *names.*"],
  ["i4", "They're charged, not *convicted.*"],
  ["i5", "And that's just one kind of fraud. There are *ten* you need to know."],
  ["i6", "You'll see how each one works, and the *clue* that gives it away."],
  ["i7", "Stay for the end, because the biggest mistake is treating them as ten separate *problems.*"],
  // ---- 1 identities ----
  ["a1", "Number one. The fake *player.*"],
  ["a2", "Some fraudsters use a real person's stolen *details.*"],
  ["a3", "Others build a synthetic identity. A real detail here, an invented name there, stitched into someone who doesn't *exist.*"],
  ["a4", "And now there are documents made by AI, and face swaps too. Britain's regulator has warned about exactly *that.*"],
  ["a5", "The clue? The person looks new, but the *device* doesn't. One phone keeps signing up as different people."],
  ["a6", "This is the master *key.* Nearly every fraud on this list gets easier with an account in someone else's name."],
  // ---- 2 bonus abuse ----
  ["b1", "Number two. *Bonus* abuse."],
  ["b2", "A welcome bonus is meant for one new player. So one person becomes *fifty* new players."],
  ["b3", "Every account claims the offer, and the winnings flow back to the same *place.*"],
  ["b4", "No single account looks wrong. That's the *trick.*"],
  ["b5", "The clue is in the *links.* The same device, the same card, the same bets, minutes apart."],
  ["b6", "But be careful. A family sharing one Wi-Fi network can look like a fraud *ring.*"],
  ["b7", "Good systems weigh several signals before they *block* anyone."],
  // ---- 3 stolen cards ----
  ["c1", "Number three. *Stolen* cards."],
  ["c2", "A criminal buys a list of stolen card numbers. But which ones still *work?*"],
  ["c3", "So they test them, with small payments, one after another. It's called card *testing.*"],
  ["c4", "A card that goes through can fund an account. Then they try to withdraw the balance somewhere *clean.*"],
  ["c5", "The clue is *speed.* Lots of cards, small amounts, plenty of declines, all from one place."],
  ["c6", "No normal player tries nine cards in four *minutes.*"],
  // ---- 4 chargebacks ----
  ["d1", "Number four. And this time, the card isn't *stolen.*"],
  ["d2", "A real customer deposits, plays, and loses. Then they call the bank and say, that wasn't *me.*"],
  ["d3", "The bank can reverse the payment. The casino can lose the money, and pay a *fee* on top."],
  ["d4", "The industry calls it *friendly* fraud. Visa also calls it first-party misuse."],
  ["d5", "Some of those claims are genuine. So the clue is in the *evidence.*"],
  ["d6", "Same device, same address, same login as the last twenty sessions? That's hard to argue *with.*"],
  // ---- 5 account takeover ----
  ["e1", "Number five. Why create an account, when you can *steal* one?"],
  ["e2", "People reuse passwords. So attackers take logins leaked from one website, and let bots try them on *another.*"],
  ["e3", "That's credential *stuffing.*"],
  ["e4", "In November 2022, a group got into about 60,000 accounts at one betting *website.*"],
  ["e5", "Prosecutors say around $600,000 was taken, from roughly 1,600 of *them.*"],
  ["e6", "The clue is a sudden change of *habits.* New device, new payment method, then a withdrawal straight away."],
  ["e7", "If you're a player, use a password you don't use anywhere *else.* And turn on two-step login."],
  // ---- 6 collusion ----
  ["f1", "Number six moves to the *poker* table."],
  ["f2", "Here you're not playing the house. You're playing each *other.*"],
  ["f3", "So what if three of the players are secretly one *team?* They share their cards, and squeeze everyone else."],
  ["f4", "There's a second version, called chip *dumping.* One player loses to another on purpose."],
  ["f5", "It looks like bad luck. Really, it's a money *transfer.*"],
  ["f6", "The clue is in the *history.* Nobody folds winning hands to the same person, night after night."],
  // ---- 7 bots ----
  ["g1", "Number seven. The player who never *sleeps.*"],
  ["g2", "Bots can play poker around the *clock.*"],
  ["g3", "Other cheats use live software that tells a real person the best move. It's called real-time *assistance.*"],
  ["g4", "In 2023, the poker site 888poker took action against 161 *accounts* for this."],
  ["g5", "It says it refunded more than $360,000, to about four thousand *players.*"],
  ["g6", "The clue is *rhythm.* People hesitate. They get tired, and they make mistakes. Bots are too consistent."],
  // ---- 8 match-fixing ----
  ["h1", "Number eight isn't in the casino at all. It's on the *pitch.*"],
  ["h2", "Somebody knows the result, or one small part of it, before it happens. So they *bet* on it."],
  ["h3", "In 2025, the betting industry's integrity body, IBIA, reported 300 suspicious betting *alerts.* Up 29% in a year."],
  ["h4", "An alert is not *proof.* But its data did help prove that 54 matches were corrupted."],
  ["h5", "The clue is money that knows too *much.* Big bets, on a small match, from accounts that never cared about it before."],
  // ---- 9 laundering ----
  ["j1", "Number nine. The player who doesn't care about *winning.*"],
  ["j2", "They have money they can't explain. So they deposit it, play a little, and *withdraw.*"],
  ["j3", "Now it looks like casino *winnings.*"],
  ["j4", "And sometimes, stolen money is simply *spent.*"],
  ["j5", "In Britain, a convicted fraudster put more than £600,000 of stolen money through one online *operator.*"],
  ["j6", "The operator returned it to the victims, and paid nearly a million more in a *settlement.*"],
  ["j7", "The clue is money that doesn't fit the *player.* Large deposits, very little play, and no clear answer to one question."],
  ["j8", "Where did this come *from?*"],
  // ---- 10 affiliates ----
  ["k1", "And number ten happens before a player even signs *up.*"],
  ["k2", "Casinos pay partners, called *affiliates,* to send them new players."],
  ["k3", "So some send fake ones. Bots that register, deposit the minimum, and never come *back.*"],
  ["k4", "Others steal the *credit.* They quietly drop a tracking cookie in your browser, and get paid for a customer they never sent."],
  ["k5", "That's cookie *stuffing.*"],
  ["k6", "The famous case isn't a casino. It's *eBay.* It paid one affiliate more than $28 million in commissions."],
  ["k7", "He was later sentenced to prison for wire *fraud.*"],
  ["k8", "The clue? The traffic is huge, and the players *vanish.*"],
  // ---- The turn ----
  ["t1", "So that's ten frauds. Now here's the *mistake.*"],
  ["t2", "These frauds can work *together.*"],
  ["t3", "Picture one *ring.* It opens accounts with stolen identities. That's number one."],
  ["t4", "It funds them with stolen cards. *Three.* It claims every bonus. Two."],
  ["t5", "It dumps the chips into one account. *Six.* And it cashes out. Nine."],
  ["t6", "Five frauds. One *team.*"],
  ["t7", "If the identity check, the payments team and the poker team never compare notes, each of them sees one small, slightly odd *thing.*"],
  ["t8", "And lets it *through.*"],
  // ---- The fix ----
  ["x1", "So the fix isn't ten tools. It's one shared *picture.*"],
  ["x2", "One. Link *everything.* Accounts, devices, cards, and withdrawals."],
  ["x3", "Two. Score the risk at every *step.* Not only at signup."],
  ["x4", "Three. Match the response to the *risk.* Good players pass straight through. Unclear ones get one more check. Only the worst get stopped."],
  ["x5", "And four. Let a person review the hard *cases.* Because blocking an honest player is a failure too."],
  // ---- Verdict + next ----
  ["z1", "The fraudsters already work as a *team.* The defence has to as well."],
  ["z2", "This is episode one. From here, every fraud on this list gets its own *video.*"],
  ["z3", "Next up, the fake player. And whether a deepfake can really pass a casino's ID *check.*"],
  ["z4", "Which of the ten do you want after that? Tell me the number in the *comments.*"],
  ["z5", "And subscribe, so you don't miss your *number.*"],
  ["z6", "Ten frauds. Ten *clues.* Now you know where to look."]
];
window.IDS = S.map((x) => x[0]);
window.LINES = S.map((x) => x[1]);
window.WORDS = null;
window.SAY = [
  [/888poker/g, "triple eight poker"], [/\bIBIA\b/g, "I B I A"], [/\bID\b/g, "I D"], [/\bAI\b/g, "A I"], [/\bbetting\b/g, "[betting](/bˈɛtɪŋ/)"], [/\bWi-Fi\b/g, "wifi"], [/\beBay\b/g, "e-bay"],
  [/November 2022/g, "November twenty twenty-two"], [/In 2023/g, "In twenty twenty-three"], [/In 2025/g, "In twenty twenty-five"],
  [/\b60,000/g, "sixty thousand"], [/\$600,000/g, "six hundred thousand dollars"], [/1,600/g, "sixteen hundred"], [/\$360,000/g, "three hundred and sixty thousand dollars"],
  [/£600,000/g, "six hundred thousand pounds"], [/\$28 million/g, "twenty-eight million dollars"], [/\b161\b/g, "one hundred and sixty-one"], [/29%/g, "twenty-nine percent"], [/\b300\b/g, "three hundred"], [/\b54\b/g, "fifty-four"]
];
// silence before each fraud, the turn (1.3 s), the fix and the verdict
window.PAUSE_BEFORE = Object.fromEntries([["a1", 1], ["b1", 1], ["c1", 1], ["d1", 1], ["e1", 1], ["f1", 1], ["g1", 1], ["h1", 1], ["j1", 1], ["k1", 1], ["t1", 1.3], ["x1", 1], ["z1", 1.2]].map(([id, s]) => [window.IDS.indexOf(id), s]));
