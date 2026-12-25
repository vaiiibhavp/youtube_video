// iGaming Fraud Files, episode 2: "Can a deepfake pass a casino ID check?" Sources: ../FACTS.md
// Each entry: [id, text]. *word* = keyword (red in captions), max one per caption chunk.
const S = [
  // ---- Cold open ----
  ["i1", "A man joins a video call to prove who he is. On screen, he's wearing someone else's *face.*"],
  ["i2", "Then the software *lags.* For about one second, the mask disappears. And the camera records his real *face.*"],
  ["i3", "That's how Spanish police say they caught a suspect in Murcia, after 38 attempts, using more than 30 real *identities.*"],
  ["i4", "He's a suspect. There's no verdict *yet.*"],
  ["i5", "But it raises a big question. Can a deepfake pass a casino's ID *check?* The honest answer is, *sometimes.*"],
  ["i6", "I'll show you the three checks every fake has to beat, where they break, and what catches them *anyway.*"],
  // ---- Why bother ----
  ["w1", "But why would anyone fake their way into a *casino?*"],
  ["w2", "Because an account in someone else's name is *useful.* It can claim the bonus again and again. It can move stolen *money.* And when it all goes wrong, the trail leads to the *victim.*"],
  // ---- The three checks ----
  ["a1", "When you open a betting account, the platform needs to answer three *questions.*"],
  ["a2", "First. Is this document *real?* You photograph your passport or your ID card, and software looks for signs of *editing.*"],
  ["a3", "Second. Is it the same *person?* You take a selfie, and the system compares it with the photo on the *document.*"],
  ["a4", "Third. Is there a live human in front of the *camera?* That's called a liveness *check.* Turn your head. Blink. Move closer."],
  ["a5", "Three simple questions. And criminals have an answer for every *one.*"],
  // ---- The document ----
  ["b1", "Let's start with the *document.* A fake ID used to need a printer, and some real *skill.*"],
  ["b2", "Then came a website called *OnlyFake.* It sold ID images made with AI, for around *$15* each."],
  ["b3", "In 2024, reporters at 404 Media used one of them to pass the ID check at a crypto *exchange.*"],
  ["b4", "The man who ran it has pleaded *guilty* in New York. Prosecutors say it produced about 10,000 fake *documents.*"],
  ["b5", "So why did it *work?* Because many checks only ever see a *picture.* And a picture can be *made.*"],
  // ---- The face ----
  ["c1", "Next, the *face.* Holding a printed photo up to the camera is the *old* way. Good systems usually spot *that.*"],
  ["c2", "A swapped face is much *harder.* The criminal moves his own head, and the software paints another person on *top.* So it can blink, and turn, on *command.*"],
  ["c3", "And don't rely on your own *eyes.* A company called iProov tested 2,000 people with real and fake pictures and *videos.*"],
  ["c4", "Only one person in a thousand got every answer *right.* iProov sells these checks, so keep that in *mind.*"],
  ["c5", "That's why software looks for clues we *miss.* Odd edges. Strange light. Skin that's a little too *smooth.*"],
  // ---- Around the camera ----
  ["d1", "But the sneakiest attack doesn't fool the camera at all. It goes *around* it."],
  ["d2", "It's called an injection *attack.* The criminal swaps the camera feed for a fake *one,* before it ever reaches the *app.*"],
  ["d3", "The system thinks it's watching a live person on a *phone.* But nobody is standing in front of any *camera.*"],
  ["d4", "And a normal liveness test can miss *it,* because it was built to judge what's in front of the *lens.*"],
  ["d5", "So there are now two kinds of *test.* One for fakes in front of the camera. And one for fakes that go *around* it. If you buy these checks, ask for *both.*"],
  // ---- Does it work? ----
  ["e1", "So, does this work in real *life?*"],
  ["e2", "In 2025, police in Hong Kong arrested eight *people.* Police say they took lost identity cards, changed the photos with *AI,* and applied for 44 bank *accounts.*"],
  ["e3", "30 of them were *approved.*"],
  ["e4", "Those were *banks.* But Britain's gambling regulator says it's seeing more of these attempts, and better ones, against gambling companies *too.*"],
  // ---- What catches it ----
  ["f1", "So how do you catch a perfect *face?* You stop looking only at the *face.*"],
  ["f2", "One. Read the *chip.* Many passports have one, and it's signed by the government that *issued* it. That's far harder to fake than a *picture.*"],
  ["f3", "Two. Check the *camera.* Is this a real phone, or software pretending to be *one?*"],
  ["f4", "Three. Check the *device.* Has the same phone already opened five other accounts this *week?*"],
  ["f5", "Four. Ask for a *surprise.* A random movement, or a flash of coloured light on the skin. A video made in advance can't *react.*"],
  ["f6", "And five. Keep checking after day *one.* New device, new card, sudden withdrawal? Ask *again.*"],
  ["f7", "There's one more thing to get *right.* Real people fail these checks *too.* Bad light. An old photo. A cracked *camera.*"],
  ["f8", "So a good system doesn't just say *no.* It offers another way. A second try, the passport chip, or a human *reviewer.*"],
  // ---- Verdict ----
  ["g1", "So, can a deepfake pass a casino's ID *check?* If there's only one check, *yes.* It can."],
  ["g2", "But five checks that share what they *see?* That's a very different *fight.*"],
  ["g3", "And if you're a player, protect your ID *photos.* Never send your passport and a selfie to a site you don't *trust.*"],
  ["g4", "If your card is lost or stolen, report it the same *day.* In Hong Kong, lost cards were the way *in.*"],
  // ---- Next ----
  ["z1", "Next episode, the welcome *bonus.* How one person becomes fifty new players, and what gives them *away.*"],
  ["z2", "Would you spot a *deepfake?* Tell me yes or no in the *comments.* And subscribe for episode *three.*"],
  ["z3", "One second. One *slip.* Sometimes, that's all it *takes.*"]
];
window.IDS = S.map((x) => x[0]);
window.LINES = S.map((x) => x[1]);
window.WORDS = null;
window.SAY = [
  [/\bID\b/g, "I.D."], [/\bAI\b/g, "A.I."], [/iProov/g, "I-Proove"], [/404 Media/g, "four oh four Media"], [/OnlyFake/g, "Only Fake"],
  [/\b38\b/g, "thirty-eight"], [/2,000/g, "two thousand"], [/10,000/g, "ten thousand"], [/\*?\$15\*?/g, "fifteen dollars"],
  [/In 2024/g, "In twenty twenty-four"], [/In 2025/g, "In twenty twenty-five"], [/\b44\b/g, "forty-four"], [/^30 of them/g, "Thirty of them"], [/\b30\b/g, "thirty"]
];
window.PAUSE_BEFORE = Object.fromEntries([["w1", 1], ["a1", 1], ["b1", 1], ["c1", 1], ["d1", 1], ["e1", 1.2], ["f1", 1], ["f7", 0.6], ["g1", 1.2], ["g3", 0.5], ["z1", 1]].map(([id, s]) => [window.IDS.indexOf(id), s]));
