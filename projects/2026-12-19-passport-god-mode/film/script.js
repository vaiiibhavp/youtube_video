// Voiceover lines (our own wording; the reel the creator shared was only the topic pointer). *word* = keyword (red), max one per caption chunk.
// PAUSE_BEFORE: 1 s before the turn (line 10) and before the verdict (line 16).
window.LINES = [
  "Any password *worked.*",
  "On the login page guarding Nigeria's *passports.*",
  "Two mistakes opened six *borders.* Here's how, and why your apps should care.",
  "Security researcher Eaton Zveare found it with a web search for an admin login *page.*",
  "Mistake one. The login check ran in the *browser.* He says changing that code turned a failed login into a success.",
  "Mistake two. Some APIs, the back doors apps use to fetch data, needed no login at *all.*",
  "Six countries. Nigeria, Ethiopia, Fiji, Sri Lanka, Zambia and *Ghana.*",
  "In Nigeria alone, 2.47 million domestic passport *applications.* In Ethiopia, 1.3 million e-visa applications.",
  "He says he could approve or deny visas, and even change visa *fees.*",
  "Here's the twist. He says he reported the flaws starting in December 2025, and all are now *fixed.*",
  "Then he published redacted images of famous passports, to show the risk is *real.*",
  "OpenAI confirmed Sam Altman's was one of them. Outlets couldn't verify the *others.*",
  "Nigeria confirmed a breach. Britain says it's urgently *investigating.*",
  "Why this matters for betting and banking apps. A passport scan is how they check who you *are.*",
  "Identity vendors now warn a real document alone isn't proof anymore. That's why more checks add a live *face.*",
  "So the passport was never the weak *point.* The login page was.",
  "Uploaded your passport to an app? Be wary of messages quoting your *details.* And send this to a friend who travels.",
  "One login page. Any *password.*"
];
window.PAUSE_BEFORE = { 9: 1.0, 15: 1.0 };
window.WORDS = null;
window.SAY = [
  [/Zveare/g, "[Zveare](/zvˈɪɹ/)"],
  [/2\.47 million/g, "two point four seven million"],
  [/1\.3 million/g, "one point three million"],
  [/December 2025/g, "December twenty twenty-five"],
  [/\bAPIs\b/g, "A P I's"],
  [/OpenAI/g, "Open [AI](/ˌeɪˈaɪ/)"],
  [/e-visa/g, "e visa"]
];
