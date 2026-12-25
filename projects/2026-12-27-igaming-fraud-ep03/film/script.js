// iGaming Fraud Files, episode 3: the welcome bonus (bonus abuse). Sources: ../FACTS.md
// Each entry: [id, text]. *word* = keyword (red in captions), max one per caption chunk.
const S = [
  // ---- Cold open ----
  ["i1", "Five men in Tennessee found a way to get paid for signing *up.* Again, and again, and *again.*"],
  ["i2", "They bought strangers' personal details *online.* Birthdays. Bank details. Social Security *numbers.* Then they opened betting accounts, and claimed the welcome *bonus* each time."],
  ["i3", "All five pleaded *guilty.* The last one was sentenced in January 2026. The longest sentence was 36 *months.*"],
  ["i4", "So a free bet can end in *prison.* In this video, you'll see how one person becomes fifty *players,* why it's so hard to see, and what finally gives them *away.*"],
  // ---- Why bonuses exist ----
  ["a1", "First, why do casinos give money away at *all?*"],
  ["a2", "Because a new customer is *valuable.* So the company pays to win *one.* You put in 50, and you play with *100.*"],
  ["a3", "It adds up *fast.* In one American state, Pennsylvania, online sportsbooks spent about $281 million on *promotions* in 2025."],
  ["a4", "But that only works if every new customer is really *new.* And that's the gap the abusers go *for.*"],
  ["a5", "And somebody pays for every fake *customer.* When the abuse gets too expensive, companies cut their offers. So honest players get *less.*"],
  // ---- How one becomes fifty ----
  ["b1", "So how does one person become *fifty?* They need three *things.*"],
  ["b2", "First, *names.* Some people buy stolen ones, like the men in Tennessee. Others borrow from friends and family, or pay people to hand over their *details.*"],
  ["b3", "The industry has a funny word for *it.* It's called *gnoming.* Like the little gnomes in the garden."],
  ["b4", "Second, phone *numbers.* Most sites send you a code by *text.* So criminals rent numbers by the *thousand.*"],
  ["b5", "In 2025, Europol helped shut down one of those *services.* Police seized 40,000 active SIM *cards.* Europol says it was used to create more than 49 million online *accounts.*"],
  ["b6", "And third, a way to collect the *money.* Every account wins a little. And it all flows back to the same *place.*"],
  ["b7", "Doing all this by hand is *slow.* The same form, the same bonus, fifty *times.* So the bigger groups let software fill in the *forms.*"],
  // ---- The maths ----
  ["c1", "Now let's do the *math.* These numbers are only an *example.*"],
  ["c2", "One bonus is worth *50.* That's not a fortune. But do it with fifty accounts, and it's *2,500.*"],
  ["c3", "Some go further, and take away the *luck.* One account bets on the home team. Another takes the away team. A third takes the *draw.* So one of them always *wins.*"],
  ["c4", "The company thinks it has three happy *customers.* It has one person, betting against *himself.*"],
  ["c5", "That's why most bonuses come with a *rule.* You have to bet the money several times before you can take it *home.*"],
  ["c6", "It slows them *down.* But it doesn't stop someone who has every side of the match *covered.*"],
  // ---- The line ----
  ["d1", "Now, an important *line.* Using a bonus well isn't *fraud.*"],
  ["d2", "One person. One account. Your own name, and you follow the *rules.* That's just a smart *customer.*"],
  ["d3", "It crosses the line when you use someone else's *identity,* or pretend to be many *people.* And with stolen details, it's a *crime.*"],
  // ---- Why it's hard ----
  ["e1", "So why don't companies just *block* them?"],
  ["e2", "Because each account, on its own, looks *normal.* A real name. A real birthday. A phone number that *works.* A small deposit, and a few *bets.*"],
  ["e3", "One account tells you *nothing.* You have to look at what connects *them.*"],
  // ---- Five signs ----
  ["f1", "Here are five signs that fifty players are really *one.*"],
  ["f2", "One. The same *device.* New name, new email, same *phone.*"],
  ["f3", "Two. The same *rhythm.* They sign up, claim the bonus, place a bet, and cash *out.* Every account, in the same order, at the same *speed.*"],
  ["f4", "Three. *Mirror* bets. Two accounts on opposite sides of the same match, only minutes *apart.*"],
  ["f5", "Four. The same way *out.* Different names, but the money lands in one *wallet.*"],
  ["f6", "And five. They *vanish.* Once the bonus is gone, nobody logs in *again.*"],
  ["f7", "Now put all five *together.* You're not looking at fifty players anymore. You're looking at one person, wearing fifty *names.*"],
  // ---- Being fair ----
  ["g1", "But here's the hard *part.* Some honest people look just like *this.*"],
  ["g2", "Two brothers sharing one *laptop.* Students in the same building, on the same *Wi-Fi.* Block them, and you lose real *customers.*"],
  ["g3", "So good teams don't act on one *sign.* They add them *up.* One sign? Do nothing. Two? Take a closer *look.* Four or five? Hold the bonus, and *ask.*"],
  ["g4", "And part of the fix is in the offer *itself.* Pay the bonus in small *steps.* Keep the rules short and clear. Then there's less to *steal.*"],
  ["g5", "And timing *matters.* The best moment to stop this is before the bonus is paid *out.* Once the money is gone, it's very hard to get *back.*"],
  // ---- Warning + verdict ----
  ["h1", "And if someone offers you *cash* to open a betting account in your name, say *no.*"],
  ["h2", "It sounds like easy *money.* But your name is on everything that happens *next.* Britain's gambling regulator calls these mule *accounts,* and says criminals use them to hide where money came *from.*"],
  ["h3", "So, can one person become fifty *players?* Yes. For a *while.* But fifty players who move as one, leave one very clear *trail.*"],
  // ---- Next ----
  ["z1", "Next episode, stolen credit *cards.* What happens in the first few minutes after your card number *leaks.*"],
  ["z2", "What's the strangest bonus you've ever been *offered?* Tell me in the *comments.* And subscribe for episode *four.*"],
  ["z3", "Some free bets end in *prison.*"]
];
window.IDS = S.map((x) => x[0]);
window.LINES = S.map((x) => x[1]);
window.WORDS = null;
window.SAY = [
  [/\$281 million/g, "two hundred and eighty-one million dollars"], [/January 2026/g, "January twenty twenty-six"], [/in 2025/gi, "in twenty twenty-five"],
  [/40,000/g, "forty thousand"], [/\b49 million\b/g, "forty-nine million"], [/2,500/g, "two thousand five hundred"], [/\b36\b/g, "thirty-six"], [/\b50\b/g, "fifty"], [/\b100\b/g, "a hundred"], [/gnoming/g, "gnoaming"], [/\bSIM\b/g, "sim"]
];
window.PAUSE_BEFORE = Object.fromEntries([["a1", 1], ["b1", 1], ["c1", 1], ["d1", 1], ["e1", 1.2], ["f1", 1], ["g1", 0.8], ["h1", 1], ["h3", 0.8], ["z1", 1]].map(([id, s]) => [window.IDS.indexOf(id), s]));
