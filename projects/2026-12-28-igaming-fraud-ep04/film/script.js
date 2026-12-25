// iGaming Fraud Files, episode 4: stolen cards. Sources: ../FACTS.md
// Each entry: [id, text]. *word* = keyword (red in captions), max one per caption chunk.
const S = [
  // ---- Cold open ----
  ["i1", "Nine *minutes.* That's how long it took thieves to go after leaked payment *details.*"],
  ["i2", "It was a test, by America's Federal Trade Commission, in 2017. They invented a hundred *people,* gave each one a way to pay, and posted it all *online.* Twice."],
  ["i3", "The first time, it took an hour and a *half.* The second time, nine *minutes.* In total, more than 1,200 *attempts.*"],
  ["i4", "So what happens to a stolen card number after *that?* Let's follow one. From the leak, to the test, to the casino *cashier.* And you'll see the five places it gets *caught.*"],
  // ---- The leak ----
  ["a1", "First, how does a card number get *stolen?*"],
  ["a2", "Often, nobody touches your *card.* Criminals hide a few lines of code on a normal online *shop.* You type in your number, and a copy goes to *them.*"],
  ["a3", "One security company counted more than 10,500 of these infections in *2025.* It says they likely exposed more than 23 million *payments.*"],
  ["a4", "Then the numbers go up for *sale.* The same company counted more than 142 million stolen card *records,* on dark web markets, in a single *year.*"],
  // ---- The test ----
  ["b1", "But a list of stolen numbers has a *problem.* Many of them are already *dead.*"],
  ["b2", "The bank has blocked them, or they've *expired.* So the thief has to find out which ones still *work.*"],
  ["b3", "It's called card *testing.* You make a tiny payment, and see if it goes *through.* In that government test, most of the charges they tried were under ten *dollars.*"],
  ["b4", "Why so *small?* Because most people don't look twice at one dollar on their *statement.*"],
  ["b5", "And nobody does this by *hand.* Software tries one number after *another.* Visa says attacks like this lead to more than a billion dollars in fraud every *year.*"],
  ["b6", "It's even a *business.* That same security company says testing services checked at least 27 million *cards* in 2025."],
  // ---- Why a casino ----
  ["c1", "Now the thief has a number that *works.* So why take it to a betting *site?*"],
  ["c2", "Because a stolen number is not *money.* If you buy a television with it, you still have to ship it, and *sell* it."],
  ["c3", "But a betting account has two *doors.* Money goes in from a *card.* And money comes out to a bank *account.*"],
  ["c4", "If those two doors belong to different *people,* a stolen number just became *cash.*"],
  // ---- A real case ----
  ["d1", "And this is not a *theory.* Officials in Connecticut say it happened there, in the summer of *2024.*"],
  ["d2", "People were promised easy *money.* All they needed was a betting *account.* Officials say they were given a credit card, and told to make a large *deposit.*"],
  ["d3", "The cards were linked to stolen *identities.* They played a little. They took the money *out.* And they passed most of it *on.*"],
  ["d4", "Court papers describe more than $190,000 in about six *weeks.* And at least 20 people were *charged.*"],
  ["d5", "Many of them had simply lent their *account* to someone else. The promise was easy money. The result was an *arrest.*"],
  // ---- Five places it gets caught ----
  ["e1", "So where does a stolen card get *caught?* There are five good *places.*"],
  ["e2", "One. *Speed.* A normal player uses one or two *cards.* A thief may try ten, in a few *minutes.* So limit the number of tries, and the test slows *down.*"],
  ["e3", "Two. The *name.* Does the name on the card match the name on the *account?* If it doesn't, stop, and *ask.*"],
  ["e4", "Three. The bank's own *check.* That's the message on your phone, asking if it's really *you.* The thief has your number. But usually, not your *phone.*"],
  ["e8", "That's why some thieves *call* you. They pretend to be the bank, and ask you to read out a *code.* Your bank will never ask for *that.* So never share *it.*"],
  ["e5", "European officials found that card fraud was 17 times *higher,* when the money went outside the region, where that check often isn't *used.*"],
  ["e6", "Four. The way they *play.* A big deposit. Two tiny *bets.* Then straight to the *exit.* Real players don't usually do that."],
  ["e7", "And five. The way *out.* Pay the money back to the same card it came *from.* Britain's regulator strongly *recommends* it. Then there's no second *door.*"],
  // ---- Being fair ----
  ["f1", "But every extra check has a *cost.* A new phone. A trip *abroad.* A husband and wife sharing one *card.* Honest people can look *strange* too."],
  ["f2", "So don't check everyone the same *way.* Small deposit, known phone? Let it *through.* New account, third card, big amount? Now *ask.*"],
  ["f3", "Because there's a real person at the other *end.* They open their banking app, and see a payment to a casino they've never *visited.* The bank can reverse it. And the casino can lose the *money.*"],
  // ---- What you can do ----
  ["g1", "So, what can you *do?* Three things. They take five *minutes.*"],
  ["g2", "Turn on payment *alerts.* Never ignore a small charge you don't *know.* And if you see one, call your bank, and block the *card.*"],
  ["g3", "And if anyone hands you a card, and asks to use your betting *account,* walk *away.*"],
  // ---- Verdict ----
  ["h1", "So, nine minutes is all a thief needs to *start.* But a stolen number is only worth something, if somebody lets the money back *out.*"],
  // ---- Next ----
  ["z1", "Next episode, *chargebacks.* This time the card is real. The player is *real.* But the story isn't *true.*"],
  ["z2", "Have you ever found a payment you didn't *make?* Tell me how much it was, in the *comments.* And subscribe for episode *five.*"],
  ["z3", "Your card number leaks. And the clock *starts.*"]
];
window.IDS = S.map((x) => x[0]);
window.LINES = S.map((x) => x[1]);
window.WORDS = null;
window.SAY = [
  [/in 2017/gi, "in twenty seventeen"], [/\b2024\b/g, "twenty twenty-four"], [/\b2025\b/g, "twenty twenty-five"],
  [/1,200/g, "twelve hundred"], [/10,500/g, "ten thousand five hundred"], [/\b23 million\b/g, "twenty-three million"], [/\b27 million\b/g, "twenty-seven million"], [/\b142 million\b/g, "one hundred and forty-two million"],
  [/\$190,000/g, "a hundred and ninety thousand dollars"], [/\b20 people\b/g, "twenty people"], [/\b17 times\b/g, "seventeen times"]
];
window.PAUSE_BEFORE = Object.fromEntries([["a1", 1], ["b1", 1], ["c1", 1], ["d1", 1.2], ["e1", 1], ["f1", 0.8], ["g1", 1], ["h1", 1], ["z1", 1]].map(([id, s]) => [window.IDS.indexOf(id), s]));
