// iGaming Fraud Files, episode 6: account takeover. Sources: ../FACTS.md
// Each entry: [id, text]. *word* = keyword (red in captions), max one per caption chunk.
const S = [
  // ---- Cold open ----
  ["i1", "Five dollars goes into your betting *account.* You didn't put it *there.*"],
  ["i2", "Then your password *changes.* And then, your whole balance is *gone.*"],
  ["i3", "In November 2022, this happened at a big American betting *site.* About 60,000 accounts were broken *into.* Roughly 1,600 were *emptied.* About $600,000 was *taken.*"],
  ["i4", "And here's the strange *part.* The company said it found no sign that the logins were stolen from *them.* So how did the thieves get *in?* Let's go through it, step by *step.* And I'll show you the setting that makes it much *harder.*"],
  // ---- The key ----
  ["a1", "It starts somewhere *else.* A shop. A game. An old *forum.* That website gets hacked, and its list of emails and passwords ends up *online.*"],
  ["a2", "Maybe you don't care about that old *shop.* But did you use the same password *anywhere* else?"],
  ["a3", "A lot of people *do.* Cloudflare looked at logins across the websites it protects, in late *2024.* 41 percent of the successful ones used a password that had already *leaked.*"],
  ["a4", "So a leaked password is like a spare *key.* It was made for one door. But it may open *ten.*"],
  ["a5", "And you may not find out for a long *time.* The shop that lost your password might not even know it *yet.*"],
  // ---- Every door ----
  ["b1", "So the attackers try *every* door. They take the list, and software types in each email and *password,* one after another."],
  ["b2", "It's called credential *stuffing.* It isn't clever *hacking.* It's just trying old keys, very *fast.*"],
  ["b3", "Cloudflare says 95 percent of login attempts with leaked passwords come from *software,* not from people."],
  ["b4", "Most of those keys *fail.* But when you have millions of them, even a tiny share means thousands of open *doors.*"],
  ["b5", "And it didn't stop in *2022.* The same betting company warned players about another wave, in September *2025.*"],
  // ---- Step by step ----
  ["c1", "So now they're *inside* your account. What happens *next?*"],
  ["c2", "Step *one.* They look at the balance. Is there any *money* here?"],
  ["c3", "Step *two.* They add a new way to get *paid.* A payment method that belongs to *them.*"],
  ["c4", "Step *three.* The five *dollars.* It's a test deposit, to prove the new method *works.* Prosecutors said the people who bought these accounts were given instructions to do exactly *that.*"],
  ["c5", "Step *four.* They take out everything that's *left.*"],
  ["c6", "And some players reported one more *step.* The thief turned on two-step *login.* But on the thief's own *phone.* So the real owner was locked *out.*"],
  ["c7", "Now think about what the *player* sees. Maybe one email, about five *dollars.* If you don't open it that evening, it may be too *late.*"],
  // ---- The business ----
  ["d1", "But what do you do with 60,000 stolen *accounts?* You *sell* them."],
  ["d5", "Even an empty account has a *price.* It can show your name, your address, your phone number, and part of your *card* number."],
  ["d2", "There are online shops for *this.* Not for shoes. For stolen *logins.* One of them was named after a cartoon *dog.*"],
  ["d3", "Three people went to *prison.* The last one was sentenced in June 2026. In one message, that person wrote that everyone knows they're committing *fraud.*"],
  ["d4", "And the company said it gave the players their money *back.*"],
  // ---- What the site can see ----
  ["e1", "So what can a betting site *see?* Put the steps in a *row.*"],
  ["e2", "A new phone. A new *city.* A new payment *method.* A tiny deposit. And then, a full *withdrawal.*"],
  ["e3", "Each one is *normal.* People buy phones. People change *banks.* But all five, in one *evening?* That's probably not the same *person.*"],
  ["e4", "So here's the first *fix.* When someone adds a new payment method, wait before any money goes *out.* And ask the owner, on the phone you already *know.*"],
  ["e5", "The second *fix.* Refuse passwords that have already *leaked.* America's standards institute says new passwords should be checked against those *lists.*"],
  ["e6", "And the third. Watch the front *door.* Thousands of failed logins in an hour are not forgetful *players.*"],
  ["e7", "And none of this has to bother you every *day.* These checks only wake up when something *changes.*"],
  // ---- Being fair ----
  ["f1", "But don't lock everybody *out.* A real player on holiday, with a new *phone,* just wants to *play.*"],
  ["f2", "So let them log *in.* Let them play. And guard the *exit.* When money leaves, to somewhere *new,* that's the moment to *ask.*"],
  ["f3", "For a real player, that's a small *delay.* For a thief, it's the end of the *plan.*"],
  // ---- Your side ----
  ["g1", "Now, your *side.* It takes about ten *minutes.*"],
  ["g2", "One. A different password for every *site.* You don't have to remember *them.* A password manager does that for *you.*"],
  ["g3", "Two. Turn on two-step *login,* before somebody else does. America's cyber security agency says people who use it are significantly less likely to get *hacked.*"],
  ["g5", "And find out if your password has already *leaked.* There are free websites that check *it.* If it's on a list, change it *today.*"],
  ["g4", "And three. If you see a small deposit you didn't *make,* or a payment method you didn't *add,* don't wait. Change the password, and contact the *site.*"],
  // ---- Verdict ----
  ["h1", "So, how did they get *in?* They didn't break the *lock.* They used a key that somebody left lying *around.*"],
  // ---- Next ----
  ["z1", "Next episode, the poker *table.* Six players sit *down.* Three of them are secretly on the same *team.*"],
  ["z2", "Be *honest.* How many websites share your *password?* Put the number in the comments. Not the *password.* And subscribe for episode *seven.*"],
  ["z3", "Five dollars you didn't *send.* Check your *account.*"]
];
window.IDS = S.map((x) => x[0]);
window.LINES = S.map((x) => x[1]);
window.WORDS = null;
window.SAY = [
  [/\$600,000/g, "six hundred thousand dollars"], [/60,000/g, "sixty thousand"], [/1,600/g, "sixteen hundred"], [/\b2022\b/g, "twenty twenty-two"], [/\b2024\b/g, "twenty twenty-four"], [/\b2026\b/g, "twenty twenty-six"],
  [/\b41 percent\b/g, "forty-one percent"], [/\b95 percent\b/g, "ninety-five percent"]
];
window.PAUSE_BEFORE = Object.fromEntries([["a1", 1], ["b1", 1], ["c1", 1.2], ["d1", 1], ["e1", 1], ["f1", 0.8], ["g1", 1], ["h1", 1], ["z1", 1]].map(([id, s]) => [window.IDS.indexOf(id), s]));
