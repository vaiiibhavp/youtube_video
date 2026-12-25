// iGaming Fraud Files, episode 9: match-fixing. Sources: ../FACTS.md
// Each entry: [id, text]. *word* = keyword (red in captions), max one per caption chunk.
const S = [
  ["i1", "Some matches are decided before the *kick-off.* And sometimes, the betting data knows *first.*"],
  ["i2", "In 2025, a watchdog run by betting companies raised 300 *alerts* about suspicious bets. And 54 matches were proven *corrupt,* with the help of its *data.*"],
  ["i3", "Those are two very different *numbers.* An alert is a question. Proof can take *years.*"],
  ["i4", "So in this video, how does a fix really *work?* Who do they *ask?* And how can a few strange bets expose a secret that only a handful of people *know?*"],
  ["a1", "First, forget the *movies.* Fixers don't usually go for the biggest *stars.*"],
  ["a2", "They look for players who earn *little.* Small leagues. Small tournaments. Matches that almost nobody is *watching.*"],
  ["a3", "And nobody has to lose the whole *match.* Sometimes the deal is smaller. How many goals. One bad *set.* One extra *corner.*"],
  ["a4", "That's easier to *sell.* A player can tell themselves the result was *real.* But somebody already knew, and somebody already *bet.*"],
  ["a5", "In tennis, most of the alerts in 2025 came from the lower *levels.* That's where the prize money can barely cover the *travel.*"],
  ["b1", "Here's a real *case.* In May 2026, a court in Hong Kong sent three men to *prison.* Two football players, and a betting *agent.*"],
  ["b2", "The first attempt had *failed.* One of the players offered his teammates money, to lose by a bigger *score.* They said *no.* And they reported it to their *club.*"],
  ["b3", "The next season, at another club, it *worked.* The three men bet on more than 30 *matches,* where the outcome was already *arranged.*"],
  ["b4", "The longest sentence was 17 *months.* And how much did they *bet?* Tens of thousands of Hong Kong *dollars.* Not *millions.*"],
  ["b5", "That's the sad part of match *fixing.* A whole career, for very little *money.*"],
  ["c1", "So how does betting data *notice?* Start with a normal *match.*"],
  ["c2", "Every price tells a *story.* If a team is likely to lose, the price says *so.* And when there's news, like an injury, the price *moves.*"],
  ["c3", "Now imagine the price moves, and there is no *news.* Nobody is injured. The weather is *fine.* But somebody, somewhere, is very *sure.*"],
  ["c6", "Think of a crowded *street.* Everybody is walking one way. And one person is running in the other *direction.* You don't know why. But you *look.*"],
  ["c4", "That's the first warning. Money that knows something the world *doesn't.*"],
  ["c5", "But one company only sees its own *customers.* So betting companies share what they *see.* One strange bet is nothing. The same strange bet, at five companies, is an *alert.*"],
  ["c7", "And computers watch this all day *long.* Thousands of matches. Hundreds of betting sites. Every little price *change.* No human could keep *up.*"],
  ["d1", "So what are they looking *for?* Five *things.*"],
  ["d2", "One. A small match, with big *money.* Far more than a game like that should ever *see.*"],
  ["d3", "Two. New *accounts.* Opened this week. And the very first bet is the biggest one *allowed.*"],
  ["d4", "Three. They all want the same strange *thing.* Not, who will *win.* But, lose by three goals or *more.*"],
  ["d5", "Four. The bets come from one *place.* Same town. Same hour. Sometimes, the same *shop.*"],
  ["d6", "And five. No *fear.* Normal people stop when the price gets *worse.* These accounts just keep *betting.*"],
  ["d7", "One of these, on its own, means *little.* But three of them together, on a match that nobody else is watching? Then somebody picks up the *phone.*"],
  ["e1", "But an alert is not a *crime.* Sometimes a lot of people simply have the same good *idea.*"],
  ["e2", "Another company watched more than a million sports events in *2025.* It marked 1,116 matches as *suspicious.* More than 99 percent of everything looked *clean.*"],
  ["e3", "And the data can't convict *anyone.* It can only say, look *here.* Then people do the slow *work.* Phones. Bank accounts. *Witnesses.*"],
  ["e4", "That's why naming a player because of a strange price is *dangerous.* A false rumor can end a *career* too."],
  ["e5", "Players already get angry *messages,* from people who lost a *bet,* after a completely honest *mistake.* A wrong accusation makes that much *worse.*"],
  ["f1", "So what *stops* it? Three *things.*"],
  ["f2", "Pay players *properly,* and on time. Someone who can pay the rent is harder to *buy.*"],
  ["f3", "Make it easy to *report.* In Hong Kong, two players said no, and told their *club.* No computer can do *that.*"],
  ["f4", "And if you run a betting site, be *brave.* Lower the limit. Close the market. Send the *alert,* even if it costs you *business.*"],
  ["f5", "And keep the *evidence.* Who bet, when, from where, and on which *phone.* When the police finally ask, it may be two years *later.*"],
  ["g1", "And what if you *bet?* Be very careful with anyone who sells a fixed *match.*"],
  ["g2", "Think about *it.* If they really knew the result, why would they need your fifty *dollars?* Usually, it's just a *scam.* And if it's real, it's a *crime.*"],
  ["h1", "So, can the data really know *first?* Yes. Because a secret like this is only worth money, if someone *bets* on it. And the moment they bet, it isn't a secret *anymore.*"],
  ["z1", "Next episode, money *laundering.* Dirty money walks into a casino. And it walks out with a *receipt.*"],
  ["z2", "What's the strangest result you've ever *seen?* Tell me in the *comments.* And subscribe for episode *ten.*"],
  ["z3", "The match hasn't started. Somebody already *knows.*"]
];
window.IDS = S.map((x) => x[0]);
window.LINES = S.map((x) => x[1]);
window.WORDS = null;
window.SAY = [[/\b300 /g, "three hundred "], [/\b54\b/g, "fifty-four"], [/\b30 /g, "thirty "], [/\b17 /g, "seventeen "], [/1,116/g, "one thousand one hundred and sixteen"], [/\b99 percent\b/g, "ninety-nine percent"], [/\b2025\b/g, "twenty twenty-five"], [/\b2026\b/g, "twenty twenty-six"]];
window.PAUSE_BEFORE = Object.fromEntries([["a1", 1.0], ["b1", 1.2], ["c1", 1.0], ["d1", 1.0], ["e1", 0.8], ["f1", 1.0], ["g1", 0.8], ["h1", 1.0], ["z1", 1.0]].map(([id, s]) => [window.IDS.indexOf(id), s]));
