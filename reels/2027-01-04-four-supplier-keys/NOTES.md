# NOTES: 2027-01-04-four-supplier-keys

**Title idea:** "Four suppliers hold keys to your casino. An attacker needs one." What each supplier's access opens (platform, game studio, payment vendor, identity provider), where the chain breaks (one hole in shared software reaches every brand on it), and the fix (small keys that expire, a seal check plus a second lookup, a tested off switch).

**Market: n/a (tech explainer)**. Proof point: Germany (2025).

**File:** `reels/2027-01-04-four-supplier-keys/2027-01-04-four-supplier-keys.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **topic-sheet day** (the last scheduled reel, 2 Jan Argentina, was a news day). **Please mark row 14 Done** ("Cybersecurity across the iGaming supplier chain"). The next scheduled run is a news day; the next sheet day is row 15 ("How to reduce failed deposits without weakening fraud controls"). It's dated 4 Jan 2027 because 8 Dec–3 Jan are taken (this run fired 22 Dec, 22:31 UTC).

**Overlap check:** the 29 Nov reel covered one incident (a hijacked third-party script). This one is about the access every supplier holds, and doesn't reuse that case.

**Style:** `templates/paper-cut` v2 with the creator's Lottie host, as CLAUDE.md says. The scheduled prompt still says light-window; CLAUDE.md is the source of truth, as on earlier runs. One picture runs through the reel: four paper keys. The hook's casino box with four suppliers returns in the verdict with smaller keys and the red one boxed in. New props: `keyG`, `casino`, `keyRow`, `slip`, `balance`, `lock`, `hole`. **No other characters:** the attacker is a labelled box; the selfie and face cards use a grey placeholder circle.

**Setup:** `sh setup.sh` ran cleanly. The frame render was split into 4 frame-aligned parts run at the same time, then joined, with the same steps and settings as `build.sh` (30 min instead of a much longer single pass). The frames around each join were checked. Whisper's own audio loader fails here (`metadata_errors` error from its audio library), so the final word count was run on decoded samples instead; `asr.py` isn't affected.

**Music:** synthesised score in `tools/mix.py`, A minor at 90 BPM, bed −30.1 dBFS RMS after ducking (~8 dB under the voice). Steady motif under the four keys, low tense pulse on the turn and "same hole", C-major lift on the three fixes, one resolving chord on the end card. 0.7 s silence before the turn and the verdict.

## Script (our own wording)
1. Four suppliers hold keys to your casino. An attacker needs *one.*
2. Here's what each key opens, where the chain breaks, and the fix that keeps one break *small.*
3. Key one, the *platform* provider. It runs player accounts, plus the wallet, which holds balances. One hole here can reach every brand on *it.*
4. Key two, the game *studio.* Every spin messages your wallet: take the bet, pay the win. A stolen key could fake a *win.*
5. Key three, the *payment* vendor. It tells your cashier that a deposit landed. Fake that message, and balances fill with money that isn't *there.*
6. Key four, the *identity* provider. It checks passports and selfies. You can reset a leaked password. You can't reset a *face.*
7. *(1 s pause)* Here's where it breaks. In 2025, a researcher reported a hole in one supplier's casino software. Data on over 800,000 players, across three brands, was reportedly within *reach.*
8. Nobody had to break into each brand. Same software, same *hole.*
9. The fix starts with smaller *keys.* Each supplier gets its own. It opens only what they need, and it *expires.*
10. Next, trust no message by itself. Check the signature, the sender's *seal.* Then confirm the money with a second *lookup.*
11. And practise the off *switch.* Cut one studio, and the rest of the lobby keeps *running.*
12. *(1 s pause)* So you can't guard every supplier. But you choose how much each key *opens.*
13. Running a platform? Save this for your next supplier review. Which key worries you most? Tell me *below.*
14. Four keys. One is *enough.*

Voice: **am_michael** at 1.0×, gap 0.6 s, tail 1.0 s. SAY rules: "800,000" and "In 2025" are spelled out.

**Voice check (asr.py "heard"):** take 1 heard "accounts in the wallet", so line 3 became "player accounts, plus the wallet". Every line is now heard correctly ("same whole" for "same hole" is the same sound; "practice" is US spelling).

### Hook check
- **Candidates:**
  1. *Hidden machine:* "Four suppliers hold keys to your casino. An attacker needs one." ← **chosen**
  2. *Failure moment:* "One supplier's bug, and three casino brands are exposed."
  3. *Myth vs fact:* "You think your casino is locked. Your suppliers have keys."
- **Chosen:** #1. First sentence 7 words, ends at **2.36 s** (slightly past the 2 s target, inside the 2.5 s limit in prompt v3).
- **Lines 1–2:** "Four suppliers hold keys to your casino. An attacker needs one." / "Here's what each key opens, where the chain breaks, and the fix that keeps one break small." The promise ends at **9.81 s**.
- **Frame 0:** headline "4 SUPPLIERS HOLD KEYS / TO YOUR CASINO." over the casino box, with four suppliers and four moving keys.

### Ending check
- **Verdict** (14 words): "So you can't guard every supplier. But you choose how much each key opens." Answers the hook, no new facts.
- **CTA** (18 words): save it for the next supplier review, plus "Which key worries you most? Tell me below." On screen: a 5-point checklist, a SAVE THIS chip and a "WHICH KEY WORRIES YOU?" chip.
- **Loop line** (5 words): "Four keys. One is enough." Flows back into the hook.
- **End card:** a "4 KEYS / ONE IS ENOUGH" seal and "Follow for one of these every day".

## Sources
See `projects/2027-01-04-four-supplier-keys/FACTS.md`. Case: heise online and iGaming Business (March 2025). Mechanism: OWASP, NCSC, Stripe webhook docs, a seamless-wallet callback spec.

## Claims to double-check
- "Data on over 800,000 players … reportedly within reach" is the researcher's figure, not confirmed by the operator. It's hedged everywhere and never called stolen. No company is named in the reel or the captions (the linked articles name them).
- **Cut:** that the three brands went offline because of the hole; the sources conflict.
- "Four suppliers" means the four supplier types in the sheet row, not a statistic. Amounts on screen are examples.

## Review
- **Stills, two passes.** Pass 1 fixes: empty lower halves while later props waited for their word (promise, studio, payments, identity, gate), a wrong example sum (€5,009 → €5,014), the red crosses reading as clovers at small size, the 800,000+ number overflowing its card, a chip crossed by an arrow and a faint verdict stamp. Headlines for keys 2 and 3 were reworded so they don't suggest that studios or payment vendors commit fraud. Pass 2: clean after one more fix that made the new props appear.
- **Render:** **105.6 s** (last word 104.3 s); **−15.7 LUFS**; **no black frames**; 3,167 frames. Whisper recovers **252 words** on the final mix and 252 on the voice alone.
- **Contact sheet and cover:** reviewed. The cover hook "4 suppliers / hold your / casino keys" is inside the 3:4 crop and reads at 120 px wide.
- **Publish dry runs:** the Instagram and YouTube secrets aren't set in this session, so both scripts stop before checking anything. Checked by hand: IG line 1 80 chars, 5 hashtags; YT title 45 chars, no angle brackets; X post 227 chars. The real dry run happens in the 11:07 IST workflow.
