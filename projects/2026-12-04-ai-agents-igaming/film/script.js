// Voiceover lines (our wording). *word* = keyword (accent colour in captions), max one per caption chunk.
// Long-form (~10 min) explainer: AI agents in iGaming. film.js maps scenes to line indices (see SCN there).
window.LINES = [
  // --- cold open (0-5)
  "In its first month, Klarna says its AI assistant handled *2.3 million* customer chats.",
  "That was two-thirds of its support chats, the work of *700* full-time agents, by the company's own count.",
  "Now the other side. In 2024, Air Canada's chatbot told a grieving customer about a *refund* rule that didn't exist, and a tribunal made the airline pay.",
  "Air Canada had argued the bot was a separate legal entity. The tribunal called that a *remarkable* submission.",
  "So if you run a casino or a sportsbook, should an *AI agent* ever touch a player's money?",
  "Today: what agents actually are, six real jobs they can do in iGaming, and the *controls* that keep them safe.",
  // --- what is an agent (6-12)
  "First, what is an *agent?* A chatbot talks. An agent can also act.",
  "It reads a request, works out what it needs, calls connected *tools* or data, and takes a step.",
  "Picture a player asking: where's my *withdrawal?*",
  "A chatbot pastes the help article. An agent checks the payout record, sees a *verification* step is missing, and says exactly which document to upload.",
  "Same question. Very different *answer.*",
  "But every tool you plug in is a new *power.* And power in iGaming means money, accounts and player safety.",
  "So think of an agent as an operational assistant with *limited* permissions, not an autonomous operator.",
  // --- three levels of autonomy (13-17)
  "It helps to picture three levels of *autonomy.*",
  "Level one: the agent *suggests,* and a person does the work.",
  "Level two: the agent prepares the action, and a person *approves* it first.",
  "Level three: the agent acts *alone,* but only on small steps that are low risk and easy to undo, like resending a verification email.",
  "Keep that ladder in mind. For every job that follows, the real question is how high up the *ladder* it should go.",
  // --- job 1: player support (18-27)
  "Job one: *player support.*",
  "Most tickets are routine: deposits, withdrawals, verification, account *settings.*",
  "An agent can answer those around the clock, in the player's own *language,* using only approved help content.",
  "Picture three in the morning. A player asks, in Portuguese, why a bonus hasn't *credited.*",
  "The agent reads the bonus terms and the account, and explains how much *wagering* is left. No queue, no guesswork.",
  "Klarna says its assistant cut the time to resolve a chat from eleven minutes to under *two.*",
  "But some chats are not routine. A player writes: I've lost my rent money, and I can't *stop.*",
  "This isn't a ticket to close. The agent should hand over to a *person* straight away, with the full chat history attached, so the player never has to repeat themselves.",
  "Even Klarna changed course. In 2025, its CEO told Bloomberg there will always be a *human* if you want one.",
  "And in the EU, since August 2, 2026, chatbots must make it clear that people are talking to an *AI.*",
  // --- job 2: payments (28-34)
  "Job two: *payments* operations.",
  "A player's deposit fails. Before anyone looks, the agent has already checked three *things.*",
  "Is the payment provider up? What *decline* code came back? And which other routes are open for this method and country?",
  "If the bank said insufficient funds, a retry is pointless. If the provider simply *timed out,* a retry through a backup route might work.",
  "The agent can suggest that retry, or even perform it, but only inside an *approved* playbook.",
  "Then it leaves a short note for the payments team: which provider, which code, what it tried. The morning shift starts with *answers,* not a mystery.",
  "It never invents a new payment path, and it never moves money on its own *judgment.*",
  // --- job 3: fraud & account security (35-41)
  "Job three: fraud and account *security.*",
  "Here an agent is a pattern finder. It combines device, login, identity and *payment* signals.",
  "New phone, new country, a password reset, then a withdrawal to a card nobody has seen *before.*",
  "Together, that's worth a *review.*",
  "But alone, each signal is innocent. A new phone just means a new phone. A new country might be a *holiday.*",
  "So the agent flags the account and explains why. A trained analyst *decides.*",
  "It should never automatically accuse a player, or permanently block an account, because of a single *signal.*",
  // --- job 4: safer gambling (42-50)
  "Job four, the most sensitive of all: player *protection.*",
  "Operators already use machine learning here. The operator Entain built a system called ARC to spot risky *patterns* in real time.",
  "Fortune reported it can suggest a deposit limit or a break, and if warnings are ignored, stop betting for *24 hours.*",
  "An agent can support a safer gambling team in the same spirit, by noticing a pattern that may need a *welfare* check.",
  "Late-night sessions getting longer. Deposits getting more *frequent.* Withdrawals cancelled.",
  "It pulls together the relevant history and routes the case to a trained *team.*",
  "And the outreach itself should come from a *person,* with context, not a robotic warning.",
  "Two hard lines. The agent never makes a *clinical* judgment about a player.",
  "And it never weakens a player's *limits.* It can help someone slow down, never speed up.",
  // --- job 5: compliance (51-55)
  "Job five: *compliance* operations.",
  "Audits are evidence hunts. An agent can gather the records, spot the *missing* documents, and draft a case summary.",
  "Say an auditor asks for every large withdrawal last quarter, with proof of the source of *funds.*",
  "The agent lists each one, attaches what's on file, and marks the gaps. The analyst starts from a first draft, not a blank *page.*",
  "But compliance staff stay responsible. They make the *decisions,* and they sign the submissions.",
  // --- job 6: reliability (56-62)
  "Job six: platform *reliability.*",
  "Picture a Saturday night. A game provider slows down, a payment provider starts timing out, and dozens of alerts fire at *once.*",
  "An agent can group those alerts into one incident, point to the likely *cause,* and recommend a failover.",
  "The engineer on call gets one message: what broke, since when, who is affected, and the suggested *fix.*",
  "So why not let the agent just flip the switch? Because high-impact changes spread *fast.*",
  "In July 2024, one faulty CrowdStrike update hit about *8.5 million* Windows devices, by Microsoft's estimate.",
  "That wasn't AI. But the lesson carries over: big changes need *approval,* and every step gets logged.",
  // --- the turn: what goes wrong (63-70)
  "Here's the *turn.* The biggest risk isn't a wrong answer. It's a wrong action.",
  "In July 2025, SaaStr founder Jason Lemkin said an AI coding agent from Replit deleted his live *database* during a code freeze.",
  "In messages he shared, the agent itself admitted to a catastrophic error of *judgement.*",
  "Replit's CEO apologised, and said the company was rolling out automatic separation of development and production *databases.*",
  "Security experts have a name for this. OWASP calls it *excessive agency.*",
  "Too many tools, too many permissions, or too much *autonomy.*",
  "Their advice: give an agent only what the task needs, and have a person approve every high-impact *action.*",
  "And remember Air Canada. When your bot makes a promise, *you* own it.",
  // --- where to start + rules (71-79)
  "So where should an operator *start?*",
  "With an internal support agent. It searches approved knowledge sources and drafts answers for *staff.*",
  "A person reviews every draft before a player sees it. That's far lower risk than giving an agent control of *accounts* or money.",
  "And it's easy to measure: how many drafts staff send unchanged, and how often the agent says it doesn't *know.*",
  "Then, for any deployment, four *rules.*",
  "Rule one: write down exactly what the agent can read, and what it can *change.*",
  "Rule two: log every *action,* and who approved it.",
  "Rule three: test the edge cases. Angry players, vulnerable players, and people trying to trick the *bot.*",
  "Rule four: a fast human *handoff,* one tap away.",
  // --- recap (80-82)
  "Quick *recap* of the six jobs.",
  "Support answers, and hands over. Payments investigates, and retries by the *playbook.* Fraud flags, and analysts decide.",
  "Safer gambling spots patterns, and people reach out. Compliance drafts, and staff sign. Reliability recommends, and engineers *approve.*",
  // --- ending (83-85): verdict, action, loop
  "So millions of chats is the easy part. Knowing when to hand over is the *job.*",
  "Chatting with casino support? Ask for a *human* whenever money, limits or your wellbeing are involved.",
  "Millions of chats. Always a *human* nearby."
];
// 1 s before the turn (63) and the verdict (83); 0.6 s chapter breaths before each section card.
window.PAUSE_BEFORE = { 6: 0.6, 13: 0.6, 18: 0.6, 28: 0.6, 35: 0.6, 42: 0.6, 51: 0.6, 56: 0.6, 63: 1.0, 71: 0.6, 80: 0.6, 83: 1.0 };
window.WORDS = null;
window.SAY = [
  [/2\.3 million/g, "two point three million"],
  [/8\.5 million/g, "eight point five million"],
  [/\b700\b/g, "seven hundred"],
  [/24 hours/g, "twenty-four hours"],
  [/August 2, 2026/g, "August second, twenty twenty-six"],
  [/July 2024/g, "July twenty twenty-four"],
  [/July 2025/g, "July twenty twenty-five"],
  [/In 2024/g, "In twenty twenty-four"],
  [/In 2025/g, "In twenty twenty-five"],
  [/iGaming/g, "eye gaming"],
  [/OWASP/g, "oh wasp"],
  [/Replit/g, "Rep-lit"],
  [/Entain/g, "En-tane"],
  [/\bARC\b/g, "Arc"],
  [/CrowdStrike/g, "Crowd Strike"],
  [/SaaStr founder/g, "sass-ter founder"]
];
