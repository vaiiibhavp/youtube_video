// Voiceover lines (our wording). *word* = keyword (red in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 7) and before the verdict (line 11).
window.LINES = [
  "The fine was over triple the revenue. A$185 million, against A$57 *million.*",
  "In sixty seconds: the money, the affiliate, and the *math.*",
  "Entain runs the Ladbrokes and Neds betting brands in Australia. The financial crime watchdog, AUSTRAC, took it to *court.*",
  "Step one: the money. From 2019 to mid-2024, more than A$11 billion came in through its deposit *channels,* while its anti-money laundering program had gaps.",
  "Over twenty ways to deposit, including cash paid by QR code at newsagents, without proper checks on *who* paid.",
  "Step two: seventeen high-risk *customers.* They deposited over A$152 million, withdrew over A$105 million, and turned over about A$580 *million.*",
  "And the estimated revenue Entain made from them? About A$57 *million.*",
  "Then the worst case. Entain knew one customer was charged over a shooting, a robbery and gang *membership.*",
  "It even warned AUSTRAC he might be betting with crime money. Then it made him an *affiliate.*",
  "His job: bring in new players. His commissions: almost A$650,000.",
  "The court found Entain kept some risky customers for months or years, despite knowing the *risks.*",
  "So about A$57 million in revenue, then a A$185 million *fine.* More than three times over.",
  "Asked where your deposit money comes from? This is why. Should affiliates face the same checks? Tell me *below.*",
  "A$57 million in. Then came the *fine.*"
];
window.PAUSE_BEFORE = { 7: 1.0, 11: 1.0 };
window.WORDS = null;
window.SAY = [
  [/A\$57 million/g, "fifty-seven million dollars"],
  [/a A\$185 million/g, "a hundred and eighty-five million dollar"],
  [/A\$185 million/g, "a hundred and eighty-five million"],
  [/A\$11 billion/g, "eleven billion dollars"],
  [/A\$152 million/g, "a hundred and fifty-two million dollars"],
  [/A\$105 million/g, "a hundred and five million"],
  [/A\$580 million/g, "five hundred and eighty million"],
  [/A\$650,000/g, "six hundred and fifty thousand dollars"],
  [/A\$185/g, "a hundred and eighty-five million"],
  [/AUSTRAC/g, "Oss-trak"],
  [/mid-2024/g, "mid twenty twenty-four"],
  [/2019/g, "twenty nineteen"],
  [/QR/g, "Q R"],
  [/Entain's/g, "[Entain's](/ɛntˈeɪnz/)"],
  [/Entain(?!'s)/g, "[Entain](/ɛntˈeɪn/)"]
];
