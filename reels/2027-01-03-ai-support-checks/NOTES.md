# NOTES: 2027-01-03-ai-support-checks

**Title idea:** "Where's my withdrawal? A good AI agent checks. A bad one guesses." Why every iGaming operator should run an AI support agent: the four parts that make one worth running (front door, identity, read-only tools, handoff), where it breaks (answering from memory; the Air Canada tribunal case), the fix (live tool calls; no data, no answer) and the one rule (stop selling, open the responsible gambling tools).

**Market: n/a (tech explainer)**. Proof point: Canada (Air Canada tribunal, 2024).

**File:** `reels/2027-01-03-ai-support-checks/2027-01-03-ai-support-checks.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** **requested by the creator** (22 Dec 2026): "Why Every iGaming Operator Should Be Using an AI Support Agent". Not a sheet row, so the rotation is unchanged: the next scheduled run is still a sheet day, row 14. Dated 3 Jan 2027 because 8 Dec–2 Jan are taken. **Not marked READY-TO-PUBLISH:** like earlier creator-requested reels, it waits for the creator's approval.

**Overlap check:** the 4 Dec long-form (AI agents in iGaming, 9 min) and the 20 Dec reel (AI behind the screen) touch AI support. This reel is only about the support agent's anatomy and guardrails, in 95 s. It reuses one verified proof point from 4 Dec (Air Canada) and drops the Klarna figures.

**Style:** `templates/paper-cut` with the creator's Lottie host, kit copied from the 2 Jan reel. One architecture builds up: the player's question with a GOOD AGENT (checks the CASHIER ✓) vs BAD AGENT ("probably sent?" ✗ GUESSED) → the agent + five boxes (CHAT, IDENTITY, TOOLS, HANDOFF, red THE RULE) → a support-chat phone switching EN/ES/PT greetings, a 24/7 clock and language tiles → a SESSION TOKEN key unlocking only "THIS PLAYER" (other accounts locked) → read-only CASHIER / WALLET / KYC with "looks up, never moves money" → a help article crossed out and the chat reply "waiting on one document", upload, PENDING → PROCESSING → DISPUTE / COMPLAINT / NOT SURE routing to a SUPPORT TEAM box with the CHAT LOG flying over → (rose) BOT + memory cloud + "REFUND RULE?" stamped INVENTED, a Canadian tribunal card and a "C$812 ordered to pay" seal → LIVE TOOL CALL ✓ vs "NO DATA? no answer" → handoff → a "losing control" message, the bonus card crossed out (NO OFFERS) and a RESPONSIBLE GAMBLING panel with toggles → (rose) the whole machine with a green shield, "CHECKS BEFORE IT SPEAKS" → CTA checklist → end card. **No other characters:** the agent, the bot and the support team are boxes (a headset glyph, no person); players are account cards with grey placeholder circles.

**Music:** the paper-cut synthesised score (A minor: pad + mallet motif + low pulse; tense pulse on the turn, a lift after the fix, one chord on the end card). Bed −30.0 dBFS RMS after ducking (mix.py print), ducked ~8 dB under the voice, with a 0.7 s freeze before the turn and the verdict.

## Script (~215 words, our own wording)
1. Where's my withdrawal? A good AI agent *checks.* A bad one *guesses.*
2. Four parts make one worth running, and one rule it must never *break.*
3. Part one, the front *door.* Chat inside the app, at any hour, in the player's own *language.*
4. Part two, *identity.* The agent only sees the logged-in player's account, through their session token, the login *pass.*
5. Part three, the *tools.* Read-only lookups into the cashier, the wallet that holds balances, and the KYC check that verifies *ID.*
6. So instead of a help article, it says: your withdrawal is waiting on one document. Upload it, and it *moves.*
7. Part four, the *handoff.* Disputes, complaints, and anything it's unsure about go to a human, with the whole chat *attached.*
8. *(1 s pause: the turn)* Here's where it breaks. A bot answering from memory can invent a *rule.* In Canada, a tribunal made Air Canada pay for its chatbot's wrong refund *advice.*
9. The fix: every answer about money comes from a live tool call. No data, no answer. It hands off *instead.*
10. And the rule it never breaks: if a player says they're losing control, it stops selling and opens the responsible gambling *tools.*
11. *(1 s pause: the verdict)* So every operator should run one, as long as it checks before it *speaks.*
12. Running support? Save this for your next chatbot review. Which question would you hand it first? Tell me *below.*
13. A good agent *checks.*

Voice: **am_michael** at 1.0×. SAY rule: "KYC" → "K Y C". Terms explained on first use: session token ("the login pass"), wallet ("holds balances"), KYC check ("verifies ID").

**Voice check (asr.py "heard"):** take 1 heard "safe for gambling" for "safer gambling" → changed to "responsible gambling", heard correctly. The promise was "Four parts make a support agent worth running…" (ended 10.48 s) → "Four parts make one worth running…" (ends **9.76 s**). Whisper's "read -only", "logged in" and "hand at first" are spacing / near-misses of correct audio.

### Hook check
- **Candidates:**
  1. *Failure moment:* "Where's my withdrawal? A good AI agent checks. A bad one guesses." ← **chosen**
  2. *Hidden machine:* "One chat message wakes up three systems behind your casino."
  3. *Myth vs fact:* "You think a chatbot cuts support costs. A guessing one costs more."
- **Chosen:** #1. The first sentence ("Where's my withdrawal?", 3 words) ends at **1.0 s**; the hook line ends 4.7 s. It opens the loop "what does checking take?", which the four parts and the fix answer.
- **Lines 1–2:** as above; the promise ends at **9.76 s**. By then the viewer has seen the GOOD/BAD agents and the five boxes light up, with THE RULE in red.
- **Frame 0:** headline "WHERE'S MY WITHDRAWAL? / CHECK, OR GUESS?", the question bubble, the GOOD AGENT → CASHIER link with a moving packet, and the BAD AGENT with a "probably sent?" thought.

### Ending check
- **Verdict** (line 11, 13 words): "So every operator should run one, as long as it checks before it speaks." Answers the title and calls back to "checks / guesses". On screen the whole machine stays live with a hopping green shield.
- **CTA** (line 12, 19 words): action "Save this for your next chatbot review" (for people who run platforms); ask "Which question would you hand it first? Tell me below." On screen: a 5-point checklist, a SAVE THIS chip, a "💬 WHICH QUESTION FIRST?" chip and the 18+ line. The host shows "?" on all three questions.
- **Loop line** (line 13, 4 words): "A good agent checks." Flows back into "Where's my withdrawal?"
- **End card:** a "CHECKS / BEFORE IT SPEAKS" seal and "Follow for one of these every day", on terracotta.

## Claims to double-check
- "made Air Canada pay for its chatbot's wrong refund advice": the chatbot said a bereavement fare could be claimed after travel; the tribunal awarded C$812.02 in total (damages, interest and fees). On screen: "C$812 · ordered to pay".
- "Every operator should run one" is the creator's framing (an opinion), hedged in the verdict with "as long as it checks before it speaks".
- The responsible gambling stop is presented as a design rule, not a legal requirement.

## Review
- **Stills review (two passes, before the full render):** 14 stills. Pass 1 fixes: frame 0 was too faint (the question bubble faded in from 0, the agents sat at 40%) → the bubble is solid from frame 0 and both agents start at 60–75%; the player's bubbles in the fix and verdict scenes were drawn off-screen to the left (right-aligned bubble anchor) → moved on-screen; in the handoff scene the CHAT LOG landed on the SUPPORT TEAM box → the desk moved down and the log lands above it. Pass 2: re-rendered those four stills, all clean. Headlines fit in two lines; nothing in the right 110 px of the lower half.
- **Cover:** "AI support: / check, / don't guess" (last line yellow on red), no stat. The hook is inside the 3:4 crop and reads at 120 px wide.
- **Render (`build.sh`):** finished cleanly. Duration **95.8 s** (last word 94.5 s, 1.0 s tail); loudness **−15.2 LUFS**; **no black frames**; Whisper (small.en) recovers **232 words** on the final mix and 232 on the voice alone.
- **Contact sheet:** reviewed. Tiles that land on a scene's first moment look faint (panels wait for their word); the scenes themselves are full.
- **Not marked READY-TO-PUBLISH** (creator-requested): approve it and I'll add READY-TO-PUBLISH, or post it by hand.
