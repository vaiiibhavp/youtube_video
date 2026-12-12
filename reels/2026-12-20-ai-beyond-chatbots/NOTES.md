# NOTES: 2026-12-20-ai-beyond-chatbots

**Title idea:** "iGaming's best AI never talks." Four AI jobs behind the screen (fraud triage, support drafts, player segments, forecasting), where they break (model drift), and the two-loop fix (human review + monitoring).

**Market: n/a (tech explainer)**

**File:** `reels/2026-12-20-ai-beyond-chatbots/2026-12-20-ai-beyond-chatbots.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **topic-sheet day**. The last scheduled reel (18 Dec, Buenos Aires) was a news day, and the 17 and 19 Dec reels were creator-requested, so they didn't change the rotation. Their notes say the next sheet day is row 9. **Please mark row 9 Done** ("AI in iGaming: useful applications beyond chatbots"). The next sheet day is row 10 ("How to make an iGaming platform resilient during peak traffic"). It's dated 20 Dec because 8–19 Dec are taken. The 4 Dec long-form video (light-window, ~9 min, AI agents) overlaps this row. This reel is a 85 s paper-cut explainer with a different spine: the four jobs the row lists, model drift, and the two fixes it asks for (human review + model monitoring).

**Style:** `templates/paper-cut` with the creator's Lottie host, as `CLAUDE.md` says (the default since 10 Dec). The scheduled-task prompt still says light-window. I followed CLAUDE.md as the source of truth, as the 14–19 Dec runs did. The craft is copied from the 16 Dec reel: two-word paper-strip captions, red seals, step badges, stamps, surprise ticks, and the "?" on the question lines. The story and every scene are new. Following the topic-sheet rules, every scene is part of one machine diagram that builds up: the event bus with event chips flowing, four job boxes (step badges 1–4) that light up one at a time, then the drift chart, the review desk, the monitor and the whole loop. **No other characters:** analysts, agents and reviewers are labels on desks and cards. Players are account cards with IDs.

**Setup:** `sh setup.sh` ran clean (exit 0). No fixes were needed.

## Script (~185 words, our own wording)
1. iGaming's best AI never *talks.*
2. Here are four jobs it does behind the screen, and where it quietly *breaks.*
3. It all runs on the event bus, the platform's live activity *feed.*
4. Job one. Fraud *triage.* A model scores each withdrawal, so analysts check the riskiest first.
5. Job two. Support *drafts.* It reads the ticket and account history, then drafts a reply an agent approves.
6. Job three. Player *segments.* It groups players by how they play, so offers fit real behaviour.
7. Job four. *Forecasting.* It predicts traffic and payments, so the team adds servers before the big match.
8. *(1 s pause: the turn)* Here's where it breaks. Models *drift.* Players change, fraudsters adapt, and old patterns stop matching.
9. A drifting fraud model can start flagging honest players, and nobody *notices.*
10. The fix is two loops. Human *review.* The model ranks, and a person decides on money and accounts.
11. Then *monitoring.* Track its scores and false alarms every day, and retrain when they shift.
12. *(1 s pause: the verdict)* So the best AI here never talks. It ranks, and a human *decides.*
13. Building one? Save this for your next model review. Which job would you automate first? Tell me *below.*
14. The machine that never *talks.*

The voice is am_fenrir at 0.95×. SAY rules: "iGaming" is read "eye gaming", "AI" gets a phoneme override (/ˌeɪˈaɪ/), and "behaviour" is spelled "behavior" for Kokoro. I lowered `TTS_LEAD` from 0.25 to 0.1 so the hook lands inside 2 s.

**Voice check (asr.py "heard"):** every line was heard correctly. The first draft's hook ("The most useful AI in iGaming never talks.") ended at 2.81 s, so I shortened it to "iGaming's best AI never talks." It now ends at 1.96 s.

### Hook check
- **Candidates:**
  1. *Counter-intuitive truth:* "iGaming's best AI never talks." ← **chosen**
  2. *Failure moment:* "One drifting model can freeze honest players' withdrawals."
  3. *Hidden machine:* "One tap on Withdraw, and a model has already scored it."
- **Chosen:** #1, 5 words, ending at **1.96 s**. It opens a loop: if not chatbots, then what? The four jobs answer that, and the turn (drift) and fix (it ranks, a human decides) pay it off.
- **Promise:** line 2, "Here are four jobs it does behind the screen, and where it quietly breaks.", ends at **6.95 s** (≤ 10 s). By 10 s the viewer has seen the four job boxes (1–4, greyed) and the red dashed "WHERE IT BREAKS + the engineering fix" slot, and the event bus is running.
- **Frame 0:** the headline "IGAMING'S BEST AI / NEVER TALKS." over an "AI CHATBOT: Hi! How can I help?" bubble with typing dots, next to an "AI MODELS" server rack with blinking lights, and event chips already sliding along the bus. The bubble is crossed out on "talks" (about 1.6 s), with surprise ticks on the host.

### Ending check
- **Verdict** (line 12, after a 1 s pause, 13 words): "So the best AI here never talks. It ranks, and a human decides." It calls back to the hook and adds no new facts or jargon. On screen, the whole machine stays live: the bus flows, packets ride from "AI MODEL: RANKS" to "PERSON: DECIDES" (a check lands on "decides"), and a green monitor/retrain loop runs underneath.
- **CTA** (line 13, 18 words): the action is "Save this for your next model review" (for people who build platforms, per the topic-sheet rule). The ask is "Which job would you automate first? Tell me below." On screen, a "YOUR NEXT MODEL REVIEW" checklist card (the four jobs + human review + drift monitoring), a yellow "SAVE THIS" chip with a bookmark, and a "WHICH JOB WOULD YOU AUTOMATE FIRST?" chip. The host shows "?" on both question lines.
- **Loop line** (line 14, 5 words): "The machine that never talks." It flows back into "iGaming's best AI never talks."
- **End card:** an "IT RANKS. / A HUMAN DECIDES" seal, the bus still moving, and "Follow for one of these every day", on terracotta.

## Sources
See `projects/2026-12-20-ai-beyond-chatbots/FACTS.md`. It's a mechanism explainer with **no sourced figures**. Every number on screen is labelled "example". The references are the Apache Kafka intro (event streaming), Stripe Radar (risk score + review queue), Intercom Copilot and Microsoft Dynamics 365 Copilot (drafted replies), BigQuery ML k-means and ARIMA_PLUS (segmentation, forecasting), Vertex AI Model Monitoring and AWS SageMaker Model Monitor (skew/drift, baselines, alerts), and EU AI Act Art. 14 (human oversight, automation bias).

## Claims to double-check before posting
- "A drifting fraud model **can** start flagging honest players, and nobody notices": this is hedged and generic. It's the reason model-quality monitoring exists, not a claim about any operator.
- "Fraud triage scores each withdrawal": the Stripe reference is about card payments. The pattern (score, then a review queue ordered by risk) is the same, and the reel doesn't name a vendor.
- No operators, vendors or brands appear on screen.

## Review
- **Stills review (one pass):** the panel header bands were drawn over their own titles, so I redrew them as a single top-rounded band. I also fixed the "AI MODELS LISTEN HERE" box, which ignored its pop-in. Overlaps fixed: the "DRAFT" stamp with the AI-draft header, "example" with the "live tables" label and the "NOBODY NOTICES" stamp, "BIG MATCH" and "forecast" with the chart header, and the "RETRAIN" stamp with "scores: tracked". Every scene has a hero prop, the captions sit at y 1215 above the host, and the right 110 px of the lower half is clear. There are no factual numbers, so there are no SOURCE strips. Every illustrative value carries an "example" tag.

## Checks
- **Duration:** 85.2 s (1080×1920, 30 fps). The last word ends at 83.86 s, so the tail is 1.31 s (TTS_TAIL 1.0).
- **Loudness:** −15.5 LUFS integrated (ebur128).
- **Black frames:** none (`blackdetect` d=0.1, pix_th=0.1).
- **Whisper (small.en):** 193 words from the final mix and 193 from the voice alone.
- **Contact sheet:** every scene is live. Two sampled frames land mid-entrance (the "Job 2" headline popping in, and the paper wipe into the rose turn). That's expected.
- **Cover:** the hook "IGAMING'S / BEST AI / NEVER TALKS" (the last line yellow on a red block), the badge, the "AI IN IGAMING" kicker and the Lottie host. There's no number on the cover, so it needs no source. The whole hook sits inside the 3:4 crop and is readable at 120 px wide.
- **Publish dry runs:** not run here, because the IG/YT secrets aren't set in this session (both scripts exit asking for them). The Actions workflow dry-runs before posting.
