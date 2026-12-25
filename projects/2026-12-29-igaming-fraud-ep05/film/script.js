// iGaming Fraud Files, episode 5: chargebacks and "friendly" fraud. Sources: ../FACTS.md
// Each entry: [id, text]. *word* = keyword (red in captions), max one per caption chunk.
const S = [
  // ---- Cold open (the 500 story is an example, labelled on screen) ----
  ["i1", "A player loses 500 on *Friday.* On Monday, they call the bank, and say, it wasn't *me.*"],
  ["i2", "The bank gives the money *back.* The casino loses *it.* And the player keeps quiet about *Friday.*"],
  ["i3", "But sometimes, it really wasn't *them.* And from the outside, both phone calls sound exactly the *same.*"],
  ["i4", "In this video, you'll see how a payment gets *reversed,* why honest people and liars look alike, and the five pieces of *evidence* that can tell them *apart.*"],
  // ---- What it is ----
  ["a1", "First, what is a *chargeback?*"],
  ["a2", "It's a safety net for card *payments.* If someone steals your number, or a shop never sends your *order,* your bank can pull the money *back.*"],
  ["a3", "And that's a good *thing.* Without it, you'd be alone against every thief, and every fake *shop.*"],
  ["a5", "It's the reason people feel safe paying *online.* If something goes wrong, your bank stands between you and the *shop.*"],
  ["a4", "Around the world, there were an estimated 261 million chargebacks in *2025.* That number comes from a study paid for by *Mastercard.*"],
  // ---- How it travels ----
  ["b1", "So let's follow *one.* You tell your bank, I didn't make this *payment.*"],
  ["b2", "Your bank tells the card *network.* The network tells the casino's *bank.* And that bank takes the money back out of the casino's *account.*"],
  ["b6", "So one phone call passes through three other *companies,* before anyone at the casino even hears about *it.*"],
  ["b3", "Now the casino has a *choice.* Accept it. Or fight it, with *proof.* And the clock is already *running.*"],
  ["b4", "If it loses, it can lose the deposit, any winnings it already paid *out,* and often a fee on *top.*"],
  ["b5", "And if a company gets too many of *these,* the card networks step *in.* That can mean fines. In the worst case, no more card *payments.*"],
  // ---- Friendly fraud ----
  ["c1", "The industry has a strange name for a false *claim.* It's called *friendly* fraud."],
  ["c2", "Friendly, because it comes from a real *customer.* Real name. Real card. Real *phone.* Nothing was stolen."],
  ["c3", "Visa calls it first-party *misuse.* And it doesn't always start with a *lie.*"],
  ["c4", "Sometimes it's a *mistake.* You don't recognize the name on your *statement.* The website is called one thing, and the payment says *another.*"],
  ["c5", "Sometimes it's *family.* Someone at home used your saved card, and never told *you.*"],
  ["c6", "And sometimes, yes, it's a *lie.* In one company's survey, 16 percent of people admitted to a false fraud *claim,* on something they were happy *with.*"],
  ["c7", "That's about one person in *six.* And those are only the ones who *admitted* it."],
  ["c8", "Why do people do *it?* Because it's easy. A few taps in a banking *app,* and the money is back. It doesn't feel like *stealing.* But somebody still *pays.*"],
  // ---- But many are true ----
  ["d1", "But be *careful.* A lot of these phone calls are completely *true.*"],
  ["d2", "In Britain alone, there were 3.2 million cases of fraud with stolen card *details,* in 2025. The losses came to more than 420 million *pounds.*"],
  ["d3", "Those people also call the bank and say, it wasn't *me.* And they're *right.*"],
  ["d4", "So a casino can't treat every customer like a *liar.* It needs *evidence.*"],
  // ---- Five pieces of evidence ----
  ["e1", "So what counts as *evidence?* Five things."],
  ["e2", "One. The *device.* Was it the same phone this player uses every *day?*"],
  ["e3", "Two. The *place.* Same city. Same home internet. Same time of *night.* A thief usually comes from somewhere *else.*"],
  ["e4", "Three. The *login.* Did they use their own password, or their *fingerprint?* And did the bank's own check say *yes?*"],
  ["e5", "Four. The *play.* Did they bet on their usual team, the way they always *do?* A thief doesn't know your *habits.*"],
  ["e6", "And five. The *history.* This is the strongest *one.*"],
  ["e7", "Under Visa's rules, a company can point to two older payments on the same card, that nobody *disputed.* If the device or the internet address matches, plus one more *detail,* the loss moves to the customer's *bank.*"],
  ["e8", "In plain words. You paid us twice before, from this same phone, and you never *complained.* So this one was probably you *too.*"],
  ["e9", "But even that isn't *perfect.* A son or a daughter at home can use the same phone, and the same *internet.* Evidence shows what probably *happened.* It can't read *minds.*"],
  ["k1", "That's why you never look at just one *piece.* A new phone, on its own, means *nothing.* A new phone, a new city, and a strange *bet?* Now it looks like a real *theft.*"],
  // ---- Stop it before it starts ----
  ["f1", "But the best chargeback is the one that never *happens.*"],
  ["f2", "Put a clear name on the *statement.* Send a message after every *deposit.* And make it easy to reach a real *person.*"],
  ["f3", "Because a customer who gets help from you, doesn't need to call the *bank.*"],
  ["f4", "And look at who is *asking.* Someone who disputes every deposit after a bad night may not be a *criminal.* They may be in *trouble.* So offer limits, a break, and real *help.*"],
  // ---- If you are the player ----
  ["g1", "And what if you're the *player?*"],
  ["g2", "If it really wasn't you, call your bank *today.* That's what the system is *for.*"],
  ["g3", "But if it was you, don't say it *wasn't.* A false claim can be *fraud.* The casino can close your account, and come after you for the *money.*"],
  // ---- Verdict ----
  ["h1", "So, can you tell the truth from a *lie?* Not from the *words.* It wasn't me sounds the same both *ways.* The evidence *doesn't.*"],
  // ---- Next ----
  ["z1", "Next episode, account *takeover.* This time, it really wasn't *you.* Someone else is already inside your *account.*"],
  ["z2", "Have you ever seen a strange name on your bank *statement?* Tell me what it said, in the *comments.* And subscribe for episode *six.*"],
  ["z3", "It wasn't *me.* Or was *it?*"]
];
window.IDS = S.map((x) => x[0]);
window.LINES = S.map((x) => x[1]);
window.WORDS = null;
window.SAY = [
  [/\b500\b/g, "five hundred"], [/\b2025\b/g, "twenty twenty-five"], [/\b261 million\b/g, "two hundred and sixty-one million"],
  [/\b16 percent\b/g, "sixteen percent"], [/\b3\.2 million\b/g, "three point two million"], [/\b420 million\b/g, "four hundred and twenty million"]
];
window.PAUSE_BEFORE = Object.fromEntries([["a1", 1], ["b1", 0.8], ["c1", 1], ["d1", 1.2], ["e1", 1], ["f1", 1], ["g1", 0.8], ["h1", 1], ["z1", 1]].map(([id, s]) => [window.IDS.indexOf(id), s]));
