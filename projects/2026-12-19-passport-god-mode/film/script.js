// Voiceover lines (our own wording; the reel the creator shared was only the topic pointer). *word* = keyword (red), max one per caption chunk.
// A technical walkthrough of how the researcher got in, then who appears in his (unverified, redacted) images.
// PAUSE_BEFORE: 1 s before the turn ("Then he published proof") and before the verdict.
window.LINES = [
  "Any password *worked.*",
  "On the login page guarding Nigeria's *passports.*",
  "Here's exactly how one researcher got into six countries' border *systems.*",
  "Eaton Zveare searched the web for an admin login, and found Nigeria's passport back *office.*",
  "Flaw one. The *browser* decided. The pass or fail check ran in code on his own screen.",
  "He says he swapped the failure path for the success path. Now every password *passed.*",
  "Flaw two. Open *APIs.* The data pipes behind a website, answering anyone who asked.",
  "In Zambia, a passport search by name needed no login at *all.*",
  "Flaw three. Leaky *answers.* In Fiji, he says, the system sent back the very codes meant to verify users.",
  "Flaw four. In Ghana, he says, one request created a super admin *account.*",
  "Inside, he says he could approve or deny visas, and change visa *fees.*",
  "Nigeria alone: 2.47 million domestic passport *applications.* Ethiopia: 1.3 million e-visa applications.",
  "Then he published *proof.* Redacted images that appear to show famous passports and visa applications.",
  "Prince Harry. Meghan. Prince Edward. Bill Gates. And Sam *Altman.*",
  "Emmanuel Macron. Narendra Modi. Tony Blair. Boris Johnson. And Angelina *Jolie.*",
  "Outlets couldn't verify the *images.* OpenAI said Altman's passport has since been replaced.",
  "He says he reported the flaws starting December 2025, and all are now *fixed.* Nigeria confirmed a breach. Britain is investigating.",
  "So nobody cracked the *passports.* The doors around them were never locked.",
  "Build login systems? Make every check on the *server.* And send this to the developer on your team.",
  "One login page. Any *password.*"
];
window.PAUSE_BEFORE = { 12: 1.0, 17: 1.0 };
window.WORDS = null;
window.SAY = [
  [/Zveare/g, "[Zveare](/zvˈɪɹ/)"],
  [/2\.47 million/g, "two point four seven million"],
  [/1\.3 million/g, "one point three million"],
  [/December 2025/g, "December twenty twenty-five"],
  [/\bAPIs\b/g, "A P I's"],
  [/OpenAI/g, "Open [AI](/ˌeɪˈaɪ/)"],
  [/e-visa/g, "e visa"],
  [/\bID\b/g, "I D"],
  [/travellers/g, "travelers"]
];
