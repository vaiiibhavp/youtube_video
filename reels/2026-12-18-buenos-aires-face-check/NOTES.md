# NOTES: 2026-12-18-buenos-aires-face-check

**Title idea:** "Every cash-out: your face." Buenos Aires province's new online betting law: four checks it puts inside every betting app (a live face scan, a session timer, money rules, a welcome-bonus ban), and the missing piece: it isn't in force yet.

**Market: Latin America (Argentina, Buenos Aires province)**

**File:** `reels/2026-12-18-buenos-aires-face-check/2026-12-18-buenos-aires-face-check.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **news day**. The last scheduled reel (16 Dec, account takeover) was a topic-sheet day (row 8). The 17 Dec reel was creator-requested and didn't change the rotation. **No sheet row to mark Done today. The next sheet day is still row 9** ("AI in iGaming: useful applications beyond chatbots"). The story is from the last 48 hours: the provincial Senate voted on Thursday 10 Dec 2026, and coverage runs 10–11 Dec. It's dated 18 Dec because 8–17 Dec are taken.

**Market choice:** the last three reels were US (17 Dec, RIPS), Europe (16 Dec) and Africa (15 Dec, Kenya), so I looked at Latin America first. Peru (Mincetur's 1% per-bet ISC directive, in force since 24 Nov) is more than 48 hours old. Brazil's market is shut under MP 1.394. Chile has only proposals. Buenos Aires province had a final vote on 10 Dec, so I picked it. It isn't UK-anchored.

**Style:** `templates/paper-cut` with the creator's Lottie host, as `CLAUDE.md` says (the default from 10 Dec). The scheduled-task prompt still says light-window; I followed CLAUDE.md as the source of truth, as the 14–17 Dec runs did. The craft (one hero prop per line, two-word paper-strip captions, red seals, step badges 1–4, stamps, crosses, the "?" on the question line, surprise ticks) is copied from the 16 Dec reel. The story and every scene are new. No extra characters: the face is shown only as a face-ID icon (corner brackets with dots), never as a person.

**Setup:** `sh setup.sh` ran clean (exit 0). No fixes were needed.

## Script (~165 words, our own wording)
1. Every cash-out will need your *face.*
2. Buenos Aires province just made it *law.*
3. Four checks go into every betting app. And one piece is still *missing.*
4. Check one. A face scan with a liveness *test.* Proof it's a real face, not a photo.
5. It runs at sign-up, at login, and before every *withdrawal.*
6. Check two. A session *timer.* After 60 minutes of continuous play, the app logs you out.
7. Live betting gets up to 180 *minutes.*
8. Check three. The *money.* No credit cards, and no accounts linked to social benefits.
9. Check four. Welcome *bonuses* are banned.
10. *(1 s pause: the turn)* Here's the catch. None of it is live *yet.*
11. The governor still has to sign it, and it must be published in the official *gazette.*
12. Then the rules must spell out how the face check actually *works.*
13. *(1 s pause: the verdict)* So your face becomes the password. The rulebook for it isn't written *yet.*
14. Bet in Buenos Aires? Expect a face check once this starts. *Send* this to a friend who bets.
15. Every cash-out. Your *face.*

The voice is am_fenrir at 0.95×. SAY rules: "cash-out" is read "cash out", "sign-up" is read "sign up", the minute figures are spelled out, and "Buenos Aires" has a phoneme override (`/bwˈeɪnəs ˈaɪɹiz/`).

**Voice check (asr.py "heard"):** every line was heard correctly on the first take ("Buenos Aires", "liveness test", "60 minutes", "180 minutes", "official Gazette"). No fixes were needed.

### Hook check
- **Candidates:**
  1. *Direct "you" stake:* "Every cash-out will need your face." ← **chosen**
  2. *Shock number:* "60 minutes of play, then the app logs you out."
  3. *Curiosity gap:* "Want your winnings in Buenos Aires? Show your face first."
- **Chosen:** #1, 6 words, ending at **1.73 s**. Line 2 ("Buenos Aires province just made it law.") gives the context. The promise (line 3: "Four checks go into every betting app. And one piece is still missing.") ends at **9.23 s**. The loop it opens is "what's missing?", which the turn answers (not live yet: the signature, the gazette, the rules).
- **Frame 0:** the headline "EVERY CASH-OUT. / YOUR FACE.", a phone withdraw screen with a face-ID frame whose red scan line sweeps from 0 s, a red "FACE · EVERY CASH-OUT" seal and the host. By 10 s the four check cards (greyed) and the dashed "? ONE MISSING PIECE" box are on screen.

### Ending check
- **Verdict** (line 13, after a 1 s pause, 13 words): "So your face becomes the password. The rulebook for it isn't written yet." It calls back to the face hook, adds no new facts, and tells the viewer what it means (the check is coming, its details aren't set). On screen, a face-ID icon slides into a swaying padlock marked "PASSWORD", next to a "RULEBOOK" whose blank page keeps flipping, with a "NOT YET" stamp.
- **CTA** (line 14, 17 words): the action is "expect a face check once this starts" (for players in the province), and the ask is "send this to a friend who bets". The card shows the action and the 18+ line, with the chip "↗ SEND TO A FRIEND WHO BETS". The host shows his "?" on the question.
- **Loop line** (line 15, 4 words): "Every cash-out. Your face." It flows straight back into "Every cash-out will need your face."
- **End card:** a "FACE · EVERY CASH-OUT" seal plus "Follow for one of these every day", on terracotta.

## Sources
See `projects/2026-12-18-buenos-aires-face-check/FACTS.md` (11 claims, each with ≥ 2 sources, with the Spanish wording and an English translation). Outlets: Noticias Argentinas (the national wire agency), El Comercio, A24, Presente Noticias, InfoPlatense, elDiarioAR, ID Tech Wire, Focus Gaming News and SoloAzar.

## Claims to double-check before posting
- **No official legislature page.** The provincial Senate site (senado.gba.gob.ar) doesn't resolve from this cloud session's network, so the facts rest on two or more independent news and trade outlets each, not a primary text. If you want a primary source, add `senado.gba.gob.ar` to the environment's allowed domains.
- **Status:** passed by the Senate, but not promulgated. Every line about the rules is in future tense, and the turn says it isn't live. If Kicillof signs before the post goes out, it's still accurate ("once this starts").
- **The vote:** 45 of the 46 senators present voted yes in the **general** vote. Some articles passed by majority only, so the screen says "45/46 VOTED YES" with "senators present".
- **The 1-hour lockout** (screen only, scene 6) comes from Focus Gaming News's read of the Deputies' text plus SoloAzar. The Senate passed that text unchanged (InfoPlatense, ID Tech).

## Review
- **Stills review (one pass):** in the timer scene, the "minutes of play" label overlapped the big 60, so I moved it into a strip under the dial. On the payment cards, the "SOCIAL BENEFIT ACCT" label ran under the cross, so I shortened it to "SOCIAL BENEFIT" and moved and shrank the crosses. Every scene has a hero prop and a SOURCE strip under each factual number. The captions sit at y 1215, above the host, and the right 110 px of the lower half is clear.

## Checks
- **Duration:** 68.6 s (1080×1920, 30 fps). The last word ends at 67.29 s, so the tail is 1.3 s (TTS_TAIL 1.0).
- **Loudness:** −15.6 LUFS integrated (ebur128).
- **Black frames:** none (`blackdetect` d=0.1, pix_th=0.1).
- **Whisper (small.en):** 170 words from the final mix and 171 from the voice alone.
- **Contact sheet:** every scene is live, with no empty stage. One sampled frame catches the live-betting counter mid-count (177 of 180), which is expected.
- **Cover:** the hook "EVERY / CASH-OUT: / YOUR FACE" (the last line yellow on a red block), with a 45/46 seal ("Buenos Aires senators present voted yes, 10 Dec 2026", FACTS #2, attributed) and the Lottie host. The whole hook sits inside the 3:4 crop and is still readable at 120 px wide.
- **Publish dry runs:** both scripts stop because the IG/YT secrets aren't set in this session. They're set in GitHub Actions, which dry-runs before posting. Captions were checked locally: X main post 245 characters, Instagram line 1 under 125, YouTube title 53 characters, no `<` or `>`, and the 18+ line on all three.
