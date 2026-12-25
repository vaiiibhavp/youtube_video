// iGaming Fraud Files, episode 8: poker bots. Sources: ../FACTS.md. The voice says "robot": the cloned voice slurs "bots".
// Each entry: [id, text]. *word* = keyword (red in captions), max one per caption chunk.
const S = [
  // ---- Cold open ----
  ["i1", "The player across from you never gets *tired.* Never gets angry. And never *sleeps.*"],
  ["i2", "That's because it isn't a *person.* It's a *robot,* playing online poker for real *money.*"],
  ["i3", "In 2023, one poker site took action against 161 *accounts,* for using robots, or software that tells you what to *play.* It says it paid back more than $360,000, to about 4,000 *players.*"],
  ["i4", "So how good are these *machines?* Who runs *them?* And how does a site catch a player that was built to look *human?* Let's find *out.*"],
  // ---- The machine ----
  ["a1", "First, the *machine.* Can a computer really beat good poker *players?*"],
  ["a2", "*Yes.* In 2019, researchers built one called *Pluribus.* It played six-player poker against top professionals, for 10,000 *hands.* And it *won.*"],
  ["a3", "And the surprising part is the *price.* Training it took eight *days.* The researchers said the computer time would cost less than $150."],
  ["a4", "That was a research *project.* Nobody was *cheated.* But it proved that it could be *done.*"],
  // ---- The farm ----
  ["b1", "And some people had already turned it into a *business.*"],
  ["b2", "In 2024, Bloomberg told the story of a group from *Siberia.* It started with a few *students,* who liked games and *math.*"],
  ["b3", "It grew into a real *company,* with a hiring team. Partners rented offices and *computers.* The company supplied the *brain.* It worked like a fast food *franchise.*"],
  ["b4", "And the *accounts?* They needed hundreds of real people to open *them.* So on paper, every player was *human.*"],
  ["b5", "Internal emails, reported by Bloomberg, put the income at about ten million *dollars* a year."],
  ["b6", "That's a lot of money, taken a few dollars at a *time.* And most of the people who lost it probably never *knew.*"],
  // ---- Hiding ----
  ["c1", "But a robot that wins too much gets *noticed.* So they taught it to *hide.*"],
  ["c2", "It moved the mouse like a *person.* It waited a different time before each *decision.* It could even *chat.*"],
  ["c3", "And it only won a *little.* Never too *much.* The best robot isn't the one that plays perfectly. It's the one nobody *reports.*"],
  ["c4", "So you don't lose to a *genius.* You lose a little, every night, to somebody very *patient.*"],
  // ---- Catching it ----
  ["d1", "So how do you catch a machine that's pretending to be *you?* You look for the things that are hard to *fake.*"],
  ["d2", "One. The *hours.* People stop to eat, and sleep, and go to *work.* An account that plays the same hours every day, and never has a bad *night,* stands *out.*"],
  ["d3", "Two. The *rhythm.* People answer easy questions fast, and hard ones *slowly.* A machine may take the same time for *both.*"],
  ["d4", "Three. The *choices.* In one evening, anyone can look *lucky.* But if two accounts make the same choices for a hundred thousand hands, they probably share one *brain.*"],
  ["d5", "Four. The *computer.* Ten new accounts. The same kind of *machine.* The same internet *address.* And all of them were opened in the same *month.*"],
  ["d6", "And five. Just *ask.* Send a small puzzle in the middle of a *game.* A person solves it in two *seconds.* A machine often just *stops.*"],
  ["d9", "There's a second kind of cheating *too.* A real person sits there, but software tells them the best *move.* It's called real-time *assistance.* The hands look human. The choices *don't.*"],
  ["d7", "No single sign is *proof.* So good teams add them *up.*"],
  ["d10", "The same hours? *Interesting.* The same hours, rhythm, choices, and computer? Now it's time to freeze the *account.*"],
  ["d8", "And most of this happens before anyone *complains.* In 2020, PokerStars said that 95 percent of the robots it catches are found by its own *team.* Only 5 percent come from player *reports.*"],
  // ---- The strange part ----
  ["e1", "But here's the strange *part.* Sometimes, the robots work for the *house.*"],
  ["e2", "PokerNews reported that the same group started a second *company.* It sold robots to poker *operators,* to fill empty *tables.* And they looked like real *players.*"],
  ["e3", "So ask your site one *question.* Do you ever put your own robots at the *table?* A good site will answer that in *writing.*"],
  // ---- When one is caught ----
  ["f1", "And what happens when one gets *caught?* The account is *closed.* The money is *frozen.* And a good site gives it back to the players who *lost.*"],
  ["f2", "Another site, CoinPoker, says it banned 98 linked *accounts,* and returned more than $156,000 to 1,360 *players.* That's about $115 each, on *average.*"],
  ["f5", "Some players say these refunds are too *small,* or too *late.* That's fair. The longer a robot plays, the harder it is to pay everybody *back.*"],
  ["f3", "But be *careful.* Slow, quiet, patient players exist *too.* So a good team checks before it *bans.* And it lets people *explain.*"],
  // ---- Your side ----
  ["g1", "So what can you *do?* Here are *three* things."],
  ["g2", "Play where the site publishes its *numbers.* How many accounts it *closed.* And how much money it gave *back.*"],
  ["g3", "If a player never chats, never stops, and always takes the same *time,* report *it.* It costs you *nothing.*"],
  ["g4", "And never rent out your *account.* Somebody has to open the accounts for these *farms.* If your name is on one, you could lose your *money* too."],
  // ---- Verdict ----
  ["h1", "So, can a robot look *human?* For one evening, *yes.* But it's very hard to act human for a million *hands.*"],
  // ---- Next ----
  ["z1", "Next episode, a football *match.* The result was decided before the *kick-off.* And the betting data knew it *first.*"],
  ["z2", "Do you think you've ever played against a *robot?* Yes, or *no?* Tell me in the *comments.* And subscribe for episode *nine.*"],
  ["z3", "The player across from you. When did it last *sleep?*"]
];
window.IDS = S.map((x) => x[0]);
window.LINES = S.map((x) => x[1]);
window.WORDS = null;
window.SAY = [
  [/\$360,000/g, "three hundred and sixty thousand dollars"], [/\$156,000/g, "a hundred and fifty-six thousand dollars"], [/\$150\b/g, "a hundred and fifty dollars"], [/\$115\b/g, "a hundred and fifteen dollars"],
  [/\b161\b/g, "a hundred and sixty-one"], [/10,000/g, "ten thousand"], [/4,000/g, "four thousand"], [/1,360/g, "thirteen hundred and sixty"], [/\b98\b/g, "ninety-eight"], [/\b95 percent\b/g, "ninety-five percent"], [/\b5 percent\b/g, "five percent"],
  [/\b2019\b/g, "twenty nineteen"], [/\b2020\b/g, "twenty twenty"], [/\b2023\b/g, "twenty twenty-three"], [/\b2024\b/g, "twenty twenty-four"]
];
window.PAUSE_BEFORE = Object.fromEntries([["a1", 1], ["b1", 1], ["c1", 1], ["d1", 1], ["e1", 1.2], ["f1", 0.8], ["g1", 1], ["h1", 1], ["z1", 1]].map(([id, s]) => [window.IDS.indexOf(id), s]));
