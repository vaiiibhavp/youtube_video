# FACTS: 2027-01-03-ai-support-checks

Creator-requested topic (22 Dec 2026): "Why Every iGaming Operator Should Be Using an AI Support Agent". It's a tech explainer: the reel teaches how a safe support agent is built (front door, identity, read-only tools, handoff, grounding in live data, a responsible-gambling stop). Explaining how these systems work is explanation, not a claim; it's checked against the references below. Only one real-world figure is used (Air Canada), and it was already verified for the 2026-12-04 reel.

## Claims (script / screen → sources)

| # | Claim | Sources | Wording in sources |
|---|---|---|---|
| 1 | "In Canada, a tribunal made Air Canada pay for its chatbot's wrong refund advice." (2024; on screen: "TRIBUNAL · CANADA · 2024", "C$812 ordered to pay") | CBC News, 15 Feb 2024: https://www.cbc.ca/news/canada/british-columbia/air-canada-chatbot-lawsuit-1.7116416 · CBS News: https://www.cbsnews.com/news/aircanada-chatbot-discount-customer/ · Ars Technica: https://arstechnica.com/tech-policy/2024/02/air-canada-must-honor-refund-policy-invented-by-airlines-chatbot/ · American Bar Association, Business Law Today (Feb 2024) | CBC: "Rivers ordered Air Canada to pay Jake Moffatt $812 to cover the difference between the airline's bereavement rates and the $1,630.36 they paid for full-price tickets". CBS: "The airline owes Moffatt $812 (CAD) in damages and tribunal court fees". (The $812 is damages $650.88 + interest $36.14 + fees $125; the on-screen label says "ordered to pay", not "damages".) |

## Mechanism references (explanation, checked against standards)
- **Least privilege / read-only tools, human approval for high-impact actions:** OWASP Top 10 for LLM Applications 2025, LLM06 "Excessive Agency": https://genai.owasp.org/llmrisk/llm062025-excessive-agency/ ("excessive functionality; excessive permissions; excessive autonomy"; "Utilise human-in-the-loop control to require a human to approve high-impact actions"). On screen: the SOURCE strip on the read-only tools scene.
- **Grounding answers in live data (tool calls, not model memory):** the same failure the Air Canada case shows (the bot stated a policy that its own policy page contradicted; CBC, Ars Technica). Tool calling is the standard mechanism in LLM APIs (e.g. Anthropic tool use docs, https://docs.claude.com/en/docs/agents-and-tools/tool-use/overview).
- **Session token scoping:** standard web session management (OWASP Session Management Cheat Sheet, https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html): the token identifies the logged-in user, so the agent's lookups are scoped to that account.
- **Responsible-gambling stop:** a design rule, not a legal claim. Responsible-gambling tools (deposit limits, time-outs, self-exclusion) are standard in licensed markets; the 2026-12-04 FACTS lists Entain ARC and UKGC references. The script doesn't say a regulator requires this exact behaviour.

## Labelled "example" / illustrative on screen
- Language greetings (EN/ES/PT/FR/DE), the "waiting on one document: proof of address" reply, the PENDING → PROCESSING status, the "I think I'm losing control" message and the "BONUS: 50 free spins" card. "GOOD AGENT / BAD AGENT", "probably sent?" and the "REFUND RULE? INVENTED" note are illustrations, not quotes.

## Not used
- Klarna's 2.3 million chats / 700 agents (company claim, 2024), which was used on 4 Dec; left out so the reel teaches the mechanism instead of a vendor figure.
