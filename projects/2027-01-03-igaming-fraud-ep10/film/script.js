// iGaming Fraud Files, episode 10: money laundering. Sources: ../FACTS.md. Detection only: no methods beyond what regulators publish.
// Each entry: [id, text]. *word* = keyword (red in captions), max one per caption chunk.
const S = [
  // ---- Cold open ----
  ["i1", "Seventeen *customers.* Together, they put 152 million Australian dollars into their betting *accounts.*"],
  ["i2", "The company knew some of them were high *risk.* It kept taking their bets *anyway.* In some cases, for *years.*"],
  ["i3", "In December 2026, a court ordered that company to pay 185 million *dollars.* Not because it stole *anything.* Because it didn't watch closely *enough.*"],
  ["i4", "So what does dirty money look like, inside a betting *account?* How does it try to come out *clean?* And what's the one question that stops *it?* Let's follow the *money.*"],
  // ---- The story ----
  ["a1", "First, what is money *laundering?* It means making money from crime look like *honest* money."],
  ["a2", "Say a criminal has a bag full of *cash.* They can't just put it in a bank, and buy a *house.* Somebody will ask where it came *from.*"],
  ["a3", "So they need a *story.* I sold my *business.* I had a very good *year.* Or maybe, I got *lucky* at a casino."],
  ["a4", "And that's why gambling matters *here.* A big win is one of the few normal reasons to suddenly have a lot of *money.*"],
  // ---- In, around, out ----
  ["b1", "The idea has three *steps.* Money goes *in.* It moves *around.* And it comes *out,* with a better story."],
  ["b2", "Canada's financial intelligence agency studied reports about gambling sites, from 2016 to *2023.* It says that very little gambling before a withdrawal is a common *method.*"],
  ["b3", "Think about what that *means.* This player doesn't want to *win.* This player doesn't even want to *play.* They want a *receipt.*"],
  ["b4", "And losing a little is *fine.* For them, a small loss is just the price of the *story.*"],
  ["b5", "So good teams don't only watch the player who loses *everything.* They watch the one who puts in a lot, and barely *plays.*"],
  // ---- Sometimes it's just spent ----
  ["c1", "But sometimes, nobody tries to clean *anything.* They just *spend* it."],
  ["c2", "In Britain, a convicted fraudster gambled more than 629,000 pounds of stolen *money,* with one online *operator.*"],
  ["c3", "The regulator said the company didn't ask enough about where the money came *from.* So it gave all of it back to the *victims.* And it paid 990,000 pounds *more.*"],
  ["c4", "And remember who that money belonged *to.* Every one of those pounds had been taken from somebody *else.*"],
  ["c5", "That was back in *2019.* You might think every betting company learned the *lesson.*"],
  // ---- Five warning signs ----
  ["d1", "So what are the warning *signs?* Here are *five.*"],
  ["d2", "One. Money that doesn't *fit.* The account says student. The deposits say *millionaire.*"],
  ["d3", "Two. Almost no *play.* A large deposit, a little safe *gambling,* and then straight back *out.*"],
  ["d4", "Three. Going in *circles.* The same money leaves, and then it comes back to the same site, again and *again.*"],
  ["d5", "Four. Other people's *names.* Britain's regulator says that criminal groups look for students, and vulnerable people, to open accounts for *them.*"],
  ["d6", "And five. Many small *pieces.* Instead of one big payment, there are lots of little *ones.* Each one is too small to look *strange.*"],
  ["d7", "One of these signs can be *innocent.* Three of them together need an *answer.*"],
  ["d8", "And that's the job of a fraud *team.* Not to accuse. To notice, to ask, and to write it *down.* And if the answer is bad, to tell the *authorities.*"],
  // ---- Why it wasn't stopped ----
  ["e1", "Now, back to those seventeen *customers.* What went *wrong?*"],
  ["e2", "The company could see the *risk.* The judge said that in some cases it carried on for months, or years, even when a customer had suspected criminal *links.*"],
  ["e5", "The judge also said that more than 11 billion dollars went into that company's accounts, while its checks had *problems.* That doesn't mean it was dirty *money.* It means nobody could be *sure.*"],
  ["e3", "Those seventeen accounts brought in about 57 million dollars of *revenue.* And that's the real *problem.* The customer you should question is often your *best* customer."],
  ["e4", "So here's a simple *rule.* The person who earns money from a player should never be the person who decides if that money is *clean.*"],
  // ---- The question ----
  ["f1", "And here's the question that changes *everything.* Where did this money come *from?*"],
  ["f2", "An honest player can usually *answer.* This is my *salary.* I sold my *house.* My grandmother left me some *money.*"],
  ["f3", "Yes, it feels a little *rude.* And sometimes, a good customer gets *annoyed.* So ask early, explain *why,* and only ask when the money doesn't *fit.*"],
  ["f4", "And if the answer makes *sense?* Then say thank *you.* And don't ask the same question again next *week.*"],
  // ---- Your side ----
  ["g1", "And what about *you?* If a site asks for proof of your *income,* it isn't calling you a *criminal.* In many countries, the law says it has to *check.*"],
  ["g2", "Just make sure you're on the real *site.* Log in yourself, and upload it *there.* Never send documents through a link in a *message.*"],
  ["g3", "And if somebody offers to pay you, to move money through your *account,* say *no.* It isn't a *favour.* It makes you part of the *crime.*"],
  // ---- Verdict ----
  ["h1", "So, how does dirty money come out *clean?* Only when nobody asks where it came *from.*"],
  // ---- Next ----
  ["z1", "Next is the *last* episode. A partner sends the casino thousands of new *players.* The casino pays for every *one.* And none of them are *real.*"],
  ["z2", "What would you *say,* if a site asked where your money came from? Tell me in the *comments.* And subscribe for the *final* episode."],
  ["z3", "A hundred and fifty-two million *dollars.* Where did it come *from?*"]
];
window.IDS = S.map((x) => x[0]);
window.LINES = S.map((x) => x[1]);
window.WORDS = null;
window.SAY = [
  [/\b11 billion\b/g, "eleven billion"], [/\b2019\b/g, "twenty nineteen"],
  [/\b152 million\b/g, "a hundred and fifty-two million"], [/\b185 million\b/g, "a hundred and eighty-five million"], [/\b57 million\b/g, "fifty-seven million"],
  [/629,000/g, "six hundred and twenty-nine thousand"], [/990,000/g, "nine hundred and ninety thousand"],
  [/\b2016\b/g, "twenty sixteen"], [/\b2023\b/g, "twenty twenty-three"], [/\b2026\b/g, "twenty twenty-six"]
];
window.PAUSE_BEFORE = Object.fromEntries([["a1", 1], ["b1", 1], ["c1", 1], ["d1", 1], ["e1", 1.2], ["f1", 1], ["g1", 0.8], ["h1", 1], ["z1", 1]].map(([id, s]) => [window.IDS.indexOf(id), s]));
