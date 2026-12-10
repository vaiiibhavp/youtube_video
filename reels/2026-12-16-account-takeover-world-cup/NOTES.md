# NOTES: 2026-12-16-account-takeover-world-cup

**Title idea:** "Stolen logins, up 115%." Why account takeover is a growing risk for betting operators: leaked passwords, credential stuffing, and dormant verified accounts that wake up on a new device and cash out.

**Market: Europe (pan-European, SEON operator data; the worked credential-stuffing example is a US federal case)**

**File:** `reels/2026-12-16-account-takeover-world-cup/2026-12-16-account-takeover-world-cup.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **topic-sheet day**. The last reel (15 Dec, Kenya) was a news day, and its notes said the next sheet day is row 8. **Please mark row 8 Done** ("Why account takeover is a growing risk for operators"). The next sheet day is row 9 ("AI in iGaming: useful applications beyond chatbots"). It's dated 16 Dec because 8–15 Dec are taken.

**Market choice:** the last three reels were Africa (15 Dec, Kenya), US (14 Dec) and US (13 Dec), so I looked at LatAm and Europe first.
- **Brazil (dropped):** Portaria SPA/MF nº 722/2024 has an ideal account-takeover checklist: re-login after 30 minutes idle, multifactor authentication every 7 days, and a face check to reset a password or unlock a blocked account. **But MP 1.394 (25 Sep 2026) banned bets in Brazil**, so a "Brazilian betting site must re-check you" hook would describe a market that's shut. Details are in FACTS.md.
- **Peru:** no confirmed authentication rule.
- **Europe (picked):** SEON's World Cup report (17 Aug 2026): credential-stuffing campaigns at European betting sites were up 115%, confirmed by InGame, SecurityBrief and The Paypers.
- **US:** used only as the worked example (the 2022 betting-site credential-stuffing case: about 60,000 accounts, about $600,000 from roughly 1,600). It's not UK-anchored, so it stays within the 1-in-4 UK cap.

**Style:** `templates/paper-cut` with the creator's Lottie host, as `CLAUDE.md` says (the default from 10 Dec). The scheduled-task prompt still says light-window. I followed CLAUDE.md as the source of truth, as the 14 and 15 Dec runs did. Say if you want light-window back. The craft (one hero prop per line, two-word paper-strip captions, red seals, step badges, A-T-O letter tiles, stamps, surprise ticks) is copied from the 15 Dec reel. The story is new.

**Setup:** `sh setup.sh` ran clean (exit 0). No fixes were needed.

## Script (176 words, our own wording)
1. 115%. That's the jump in stolen-password *logins* at European betting sites.
2. SEON, a fraud firm, caught it during the World *Cup.*
3. The goal is account *takeover.* Log in as you, then cash out.
4. It starts with passwords leaked in other data *breaches.*
5. Bots replay them on betting logins. That's credential *stuffing.*
6. In one United States case, a group got into about 60,000 betting *accounts.*
7. Prosecutors say they took about $600,000 from roughly *1,600.*
8. *(1 s pause: the turn)* Here's the twist. Attackers want accounts that are already *verified.*
9. On dormant accounts that passed checks months earlier, SEON saw 83% more identity *mismatches.*
10. They wake up on a new device, and go straight for a big *withdrawal.*
11. The average blocked withdrawal more than doubled, from $202 to *$436.*
12. That's why operators re-check at risky moments. A new device, an old account, a first big *cash-out.*
13. *(1 s pause: the verdict)* So a stolen password opens the door. The cash-out is where it must *close.*
14. Use a different password on every betting app, and *send* this to the friend who reuses one.
15. 115% more logins. Not all of them *yours.*

The voice is am_fenrir at 0.95×. SAY rules: 115% is read "a hundred and fifteen percent", SEON uses the phoneme override `/sˈiːɒn/`, and 60,000, $600,000, 1,600, 83%, $202 and $436 are spelled out. "cash-out" is read "cash out".

**Voice check (asr.py "heard"):** every line is heard correctly. Whisper writes SEON as "Sion", which is the right sound. In the first take, "fraud firm SEON caught" was heard as "see uncaught", so I reworded it to "SEON, a fraud firm, caught it…". Line 12's "an old account, a first" is heard as "and old account of first", which is a minor transcription slip.

### Hook check
- **Candidates:**
  1. *Shock number:* "115%. That's the jump in stolen-password logins at European betting sites." ← **chosen**
  2. *Direct "you" stake:* "Your verified betting account is exactly what hackers want."
  3. *Curiosity gap:* "60,000 betting accounts, opened with passwords stolen somewhere else."
- **Chosen:** #1. Its first sentence is "115%." (one word, spoken "a hundred and fifteen percent"), which ends at **1.96 s**. The full first line is 12 words. It opens the question "whose logins, and what do they want?", which the turn (verified accounts) and the payoff (new device, big withdrawal) answer.
- **Frame 0:** the headline "+115% / STOLEN-PASSWORD LOGINS." and a "+115% STOLEN LOGINS" seal over a login card. Example login strips stream in from frame 0, the button flips between "wrong password" and "logged in", and the host pops in with surprise ticks at 0.15 s.

### Ending check
- **Verdict** (line 13, after a 1 s pause, 15 words): "So a stolen password opens the door. The cash-out is where it must close." It calls back to the hook's stolen passwords and adds no new facts. On screen, the "LOGIN" door swings open under a "stolen password" tag, while a padlock marked "CASH-OUT" swings on its pin and snaps shut with a check.
- **CTA** (line 14, 17 words): the action is "a different password on every betting app". The engagement ask is "send this to the friend who reuses one". The card shows example per-app passwords and the 18+ line, with the chip "↗ SEND TO THE FRIEND WHO REUSES ONE".
- **Loop line** (line 15, 8 words): "115% more logins. Not all of them yours." It flows back into "115%. That's the jump…".
- End card: a "+115% · NOT ALL YOURS" seal plus "Follow for one of these every day", on terracotta. The tail after the last word is 1.35 s.

## Sources
See `projects/2026-12-16-account-takeover-world-cup/FACTS.md` (8 claims, each with ≥ 2 sources). Primary: SEON's release of 17 Aug 2026 and the US Attorney SDNY releases. Outlets: InGame, SecurityBrief, The Paypers, Help Net Security and Security Affairs.

## Claims to double-check before posting
- **SEON is a vendor measuring its own customers' blocked traffic.** The voice says "SEON, a fraud firm, caught it", and the screen says "blocked attempts, 46-day window". Nobody has independently replicated the 115% figure. The outlets report SEON's numbers.
- **The 83% is network-wide (global), not European.** The voice says "SEON saw 83%…" without "Europe".
- The US case: the DOJ doesn't name the betting site. Press links it to DraftKings, but the reel doesn't name it.
- "Operators re-check at risky moments" is our explanation of risk-based authentication, labelled "example signals" on screen. It isn't a quoted rule.

## Review
- **Stills review (one pass):** I lowered the $202/$436 bars so the "$436" label no longer touches the headline (scene 10), and moved the "$600,000" counter and its "about" label apart and down (scene 6). Every scene has a hero prop and a SOURCE strip under each factual number. The captions sit at y 1215, above the host, and the right 110 px of the lower half is clear.

## Checks
- **Duration:** 84.2 s (1080×1920, 30 fps). The last word ends at 82.88 s, so the tail is 1.35 s (TTS_TAIL 1.0).
- **Loudness:** −15.5 LUFS integrated (ebur128).
- **Black frames:** none (`blackdetect` d=0.1, pix_th=0.1).
- **Whisper (small.en):** 185 words from the final mix and 185 from the voice alone.
- **Contact sheet:** every scene is live. One sampled frame (about 36 s) lands on the 0.35 s paper wipe into the rose "twist" scene, so its stage is still popping in. That's expected.
- **Cover:** "STOLEN LOGINS / UP 115%" with a +115% seal (FACTS #1, attributed to SEON with "blocked attempts"), chips "Leaked passwords · Verified accounts · Cash-out" and the Lottie host. Everything sits inside the 3:4 crop.
- **Publish dry runs:** not run here, because the IG/YT secrets aren't set in this session (both scripts exit asking for them). The Actions workflow dry-runs before posting.
