// iGaming Fraud Files, episode 7: collusion and chip dumping. Sources: ../FACTS.md
// Each entry: [id, text]. *word* = keyword (red in captions), max one per caption chunk.
const S = [
  ["i1", "38 poker accounts. One secret *team.* And everybody else at the table was paying for *it.*"],
  ["i2", "It happened online, in *2010.* The website said the team made 494,000 *dollars.* It closed the accounts, and paid 2.1 million dollars back to *players.*"],
  ["i3", "Here's the strange *part.* Nobody hacked anything. Nobody touched the *deck.* On the screen, every single move was *allowed.*"],
  ["i4", "So in this video, how do people cheat at poker using only their *friends?* How can losing on purpose make you *money?* And the five signs that give a secret team *away.*"],
  ["a1", "Let's start with a normal *table.* Six players. Everyone plays for *themselves.*"],
  ["a2", "That's the whole deal in *poker.* You're not playing against the house. You're playing against each *other.*"],
  ["a3", "The website just takes a small part of the *money* on the table. So it only works if the game is *fair.*"],
  ["a5", "That's different from a slot *machine.* If someone cheats a slot, the casino loses. If someone cheats at poker, *you* lose."],
  ["a4", "Now change one *thing.* Three of those six players are *friends.* And they're all on the same phone *call.*"],
  ["b1", "What can a secret team *do?* More than you'd *think.*"],
  ["b2", "First, they share *secrets.* You know one hand, your own. They know *three.* So they know much better what's still in the *deck.*"],
  ["b3", "Second, they squeeze *you.* One friend raises. You stay in. Then the other friend raises *again.* Now you pay more, or you give *up.*"],
  ["b4", "Poker players have a name for *that.* A *whipsaw.* And it came up in the 2010 case *too.*"],
  ["b5", "And third, they go easy on each *other.* No big fights between friends. That's called soft *play.*"],
  ["b7", "None of this needs special *software.* A group chat is *enough.* Three phones, in three kitchens, in three different *cities.*"],
  ["b6", "Each move, on its own, looks like ordinary *poker.* And that's what makes it so hard to *see.*"],
  ["c1", "But there's another *move.* And this one looks *crazy.* It's called chip *dumping.*"],
  ["c2", "It means you lose on *purpose.* You push in all your money, with a terrible hand. And your friend *wins* it."],
  ["c3", "Why would anyone do *that?* Two reasons. The first is to help a *teammate.* Now your friend has a big pile of chips, and can push everyone else *around.*"],
  ["c4", "The second reason is *darker.* It moves money from one account to another, and makes it look like a *game.*"],
  ["c5", "Canada's financial intelligence agency has warned about exactly *this.* A stolen credit card pays into one *account.* Then that account loses, on purpose, to a *partner.*"],
  ["c6", "On paper, nobody sent anybody any *money.* Somebody just had a very bad *night.*"],
  ["d1", "And it isn't only *online.* In the summer of 2025, it was one of the biggest arguments in *poker.*"],
  ["d2", "Two players were left in a huge tournament in Las *Vegas.* One of them had about nine times more *chips.*"],
  ["d3", "Then that lead just melted *away.* And viewers noticed *something.* The player who was behind had an extra bonus waiting, worth a million *dollars.* But only for a *win.*"],
  ["d4", "The organizers *investigated.* They named no *winner.* They gave the bracelet to *nobody,* and split the rest of the prize *money.* What was agreed, if anything, was never made *public.*"],
  ["e1", "So how do you catch a team that never breaks a rule on the *screen?* You look for five *signs.*"],
  ["e2", "One. They're always *together.* Same tables, same times, night after *night.* Chance doesn't do *that.*"],
  ["e3", "Two. They never hurt each *other.* They fight hard against strangers. Then they go quiet when a friend is *in.*"],
  ["e4", "Three. The impossible *choice.* A good player suddenly does something terrible. And it always helps the same *person.*"],
  ["e5", "Four. The money flows one *way.* In an honest game, luck goes back and *forth.* Here, one account always loses, and the same account always *wins.*"],
  ["e6", "And five. The *links.* Same home internet. Same device. Same bank *account.* The boring details that friends *forget.*"],
  ["e7", "And it's not *rare.* In the last three months of 2019, one big website counted 2,848 cases of *collusion* in tournaments. It said it found about 80 percent of them *itself.*"],
  ["e8", "And remember the 2010 *case.* The website paid back far more than the team ever *made.* Because if players think the game is fixed, they *leave.*"],
  ["f1", "But hold *on.* Friends do play at the same *table.* Couples. Brothers. People from the same poker *club.*"],
  ["f2", "That's not *cheating.* So one strange hand proves *nothing.* You need hundreds of hands, and the same *pattern.*"],
  ["f3", "And the winner may not even *know.* Sometimes, a bad player is just a bad *player.*"],
  ["f4", "So good teams hold the *money* first. They read the history. And only then, they *decide.*"],
  ["g1", "And what if you *play?* Three easy *rules.*"],
  ["g2", "Never tell anyone your hand, not even as a *joke.* If two players keep squeezing you, change *tables.* And report *it.* In that 2019 count, the rest of the cases came from *players.*"],
  ["h1", "So, can a team beat a table without breaking a *rule?* For a *while.* Friends can hide their words. They can't hide their *money.*"],
  ["z1", "Next episode, the player who never *sleeps.* Thousands of hands. No breaks. No *mistakes.* And maybe, no *person.*"],
  ["z2", "Have you ever felt that two players were working *together?* Tell me what gave them away, in the *comments.* And subscribe for episode *eight.*"],
  ["z3", "One table. One secret *team.*"]
];
window.IDS = S.map((x) => x[0]);
window.LINES = S.map((x) => x[1]);
window.WORDS = null;
window.SAY = [[/\b38\b/g, "thirty-eight"], [/494,000/g, "four hundred and ninety-four thousand"], [/\b2\.1 million\b/g, "two point one million"], [/\b2010\b/g, "twenty ten"], [/\b2025\b/g, "twenty twenty-five"], [/\b2019\b/g, "twenty nineteen"], [/2,848/g, "two thousand eight hundred and forty-eight"], [/\b80 percent\b/g, "eighty percent"]];
window.PAUSE_BEFORE = Object.fromEntries([["a1", 1.0], ["b1", 1.0], ["c1", 1.0], ["d1", 1.2], ["e1", 1.0], ["f1", 0.8], ["g1", 1.0], ["h1", 1.0], ["z1", 1.0]].map(([id, s]) => [window.IDS.indexOf(id), s]));
