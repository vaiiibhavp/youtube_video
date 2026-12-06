# NOTES — 2026-12-07-ai-crypto-cracks

**Title idea:** "AI found cracks in the padlock." What OpenAI and Anthropic's cryptography statement means for the padlock in your browser, in 80 seconds.

**File:** `reels/2026-12-07-ai-crypto-cracks/2026-12-07-ai-crypto-cracks.mp4`. It is 1080×1920 at 30 fps and 79.5 s long. The last word ends at 78.3 s, so the tail is 1.3 s. Integrated loudness is −15.5 LUFS, and `blackdetect` found no black frames. Whisper (small.en) recovered 184 words from the final mix and 184 from the voice alone. The contact sheet is `contact-sheet.jpg`, and the cover is `cover.png` + `cover-grid-3x4.png`. The post copy is in `POSTS.md`.

**Topic source:** a **news day**. 5 Dec was news (CFTC) and 6 Dec was the topic sheet (row 5), so 7 Dec is news. The story is from the last 48 hours: OpenAI and Anthropic's joint statement (5 Dec 2026), Cloudflare's "Project Quantum Leap" deadline change (3 Dec 2026), and the NSA/CISA/ONCD joint statement (2 Dec 2026). Not covered in `reels/` before. No topic-sheet row to mark Done today; the next sheet day (8 Dec) should take **row 6** ("What 'real time' means in iGaming analytics").

**Why dated 7 Dec:** this run fired at 11:12 UTC on 6 Dec, after the 6 Dec reel was already built and published (Instagram + YouTube). This reel is the next one in the queue, so it is named for 7 Dec and the 05:37 UTC publish run on 7 Dec picks it up.

## Script (about 185 words, our own wording)
1. AI just found cracks in the maths behind the internet's *padlock.*
2. On December 5, OpenAI and Anthropic said unreleased models found *weaknesses* in some of the cryptography that protects the internet.
3. The flaws were always there, in the *maths* itself. They reported them to the US government, and won't publish how.
4. *(1 s pause: the turn)* But they say it's not an immediate *threat,* and the new post-quantum standards aren't affected.
5. So why the rush? Because encrypted traffic can be *recorded* today, and cracked later.
6. Cloudflare moved its deadline to go fully post-quantum from 2029 to *2027.*
7. It says 73% of human connections to its network already use post-quantum *encryption.*
8. And both AI labs are moving their own systems in the first half of *2027.*
9. The catch: those connections still prove who's who with old *certificates.* Replacing them could take years.
10. *(1 s pause: the verdict)* So your padlock isn't broken today, they say. But the *locks* are changing early.
11. Updated Chrome and Firefox already use post-quantum keys. Turn on *auto-updates,* and send this to the friend who never updates.
12. Cracks in the maths. New *locks* coming.

The voice is Kokoro am_fenrir at 0.95×. SAY rules: "December fifth", "Open A I", "U S", "post quantum", the years spelled out, "seventy-three percent", "auto updates", "who is who", and "maths" read as "math" (the American voice stumbles on "maths"; captions keep "maths").

**Voice check (asr.py "heard" lines):** two regenerations. A rule reading "AI" as "A I" was heard as "I just found…", and "Ay Eye" was heard as "II". "A.I." split the hook into two sentences ("Aide I,"). I tested five spellings of the hook line with Whisper: plain "AI" is heard correctly, so the rule was removed. In the final take every line is heard as written ("AI just found cracks in the math behind the internet's padlock.", "both AI labs", "2029 to 2027", "73 %").

### Hook check
- **Candidates:**
  1. *Curiosity gap / shock fact:* "AI just found cracks in the maths behind the internet's padlock." ← **chosen**
  2. *Direct "you" stake:* "The padlock in your browser is getting new locks, early."
  3. *Sharp question with stakes:* "Can AI break your bank's padlock? Two labs say they found cracks."
- **Chosen:** #1. 11 words. It carries the most surprising fact (AI models found weaknesses in internet cryptography) and implies the stake (the padlock on your bank, shopping and casino logins). "cracks" is spoken at 1.6 s, and the sentence ends at 4.1 s. It opens the loop "is my padlock broken?", which the turn (not an immediate threat) and the verdict (not broken today; locks changing early) answer.
- **Frame 0:** the headline "AI found cracks / in the padlock." at full opacity, a white address-bar card with a padlock (example URL), and a huge glowing amber padlock with maths formulas drifting either side (motion from the first frame). The padlock cracks on "cracks" (1.6 s).

### Ending check
- **Verdict** (line 10, after a 1 s pause, 15 words): "So your padlock isn't broken today, they say. But the locks are changing early." It answers the hook's padlock and keeps the attribution ("they say"). No new facts. On screen, the clock ring keeps turning while the cracked padlock slides out and a new amber one slides in.
- **CTA** (line 11, 19 words): action "Turn on auto-updates" (backed by claim 10: updated Chrome 131+ and Firefox 132+ use post-quantum key exchange by default) + share ask "send this to the friend who never updates". The CTA card shows a settings toggle switching on, Chrome/Firefox ticks, and the chip "↗ SEND TO THE FRIEND WHO NEVER UPDATES".
- **Loop line** (line 12, 7 words): "Cracks in the maths. New locks coming." It flows back into "AI just found cracks in the maths…".
- End card: the takeaway plus "Follow for one of these every day". TTS_TAIL = 1.0 s.

## Sources
See `projects/2026-12-07-ai-crypto-cracks/FACTS.md` (each claim has ≥ 2 sources, with quotes). Main ones:
- Anthropic & OpenAI joint statement, 5 Dec 2026: https://www.anthropic.com/news/joint-statement-cryptography
- Engadget, 5 Dec 2026: https://www.engadget.com/2337128/openai-and-anthropic-confirm-their-models-found-weaknesses-in-the-internets-encryption/
- Bloomberg, 5 Dec 2026: https://www.bloomberg.com/news/articles/2026-12-05/anthropic-openai-to-finish-post-quantum-migration-by-june-2027
- Cloudflare, "Project Quantum Leap", 3 Dec 2026: https://blog.cloudflare.com/project-quantum-leap/
- Gizmodo, 3 Dec 2026, and PostQuantum.com (Cloudflare's 2029 → 2027 and 73%)
- NSA/CISA/ONCD joint statement, 2 Dec 2026: https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities
- Cloudflare PQC browser support docs + Google Security Blog (Chrome/Firefox defaults)

## Claims to double-check before posting
- The labs have **not** named the affected algorithms. The script says "some of the cryptography" and the screen says "algorithms: not named". Don't add "RSA" or "elliptic curve" in comments: that came from the Cloudflare CEO's X post, which he later softened.
- "Not an immediate threat" is the labs' and the US agencies' assessment, so it's always attributed ("they say").
- The 73% figure is Cloudflare's own figure for *human/browser* connections to *its* network, not the whole internet.
- Bloomberg's headline says "June 2027"; the statement says "first half of 2027". The reel uses "first half of 2027".
- On-screen formulas, the bank URL, the recorded "card/pass" rows and the progress bars are labelled as examples/illustrative.

## Style
`templates/night-glow` (CLAUDE.md's default from 2026-12-06, the creator's chosen look). The scheduled prompt still says light-window; CLAUDE.md is the source of truth and was updated more recently, so night-glow was used, as in the 6 Dec reel. Stage built from the 6 Dec reel's night-glow kit, with new scenes: cracking padlock, two-lab statement with a typed quote, redacted findings card, threat gauge, record-now/crack-later diagram, a 2029 → 2027 timeline, a 10×10 grid filling to 73%, H1 2027 month strip, the encryption vs identity lanes, a padlock swap for the verdict, and a settings card for the CTA.

## Setup / fixes
- `sh setup.sh` ran clean (Chromium headless shell downloaded; no fixes needed).

## Review
- **Stills review (one pass):** I moved the "NOT PUBLISHED" stamp off the redaction rows (scene 2), removed an "old maths" chip that clipped the certificate lane, moved the certificate text left so it no longer overflows the card, and moved the "illustrative" note off the progress-bar label (scene 8).
- **Contact sheet and cover:** every sampled frame has a live scene with captions in place and no clipped text. The cover (`cover.png`) uses the night-glow look with "AI found cracks / in the padlock" and the 73% stat (Cloudflare, Dec 2026). Headline and stat sit inside the 3:4 grid crop.

## Needs your attention
- **Topic sheet:** nothing to mark today (news day). The next sheet day (8 Dec) should take **row 6**.
- **Style:** the scheduled prompt still names light-window, while CLAUDE.md (night-glow, from 6 Dec) was followed. You may want to update the stored prompt.
- **Schedule:** this run fired at 11:12 UTC on 6 Dec, after the 6 Dec reel had already been published, so this reel is dated 7 Dec and goes out at 05:37 UTC on 7 Dec.
- **Publish dry runs:** both stopped before checking anything, because the secrets aren't set in this build environment ("IG_USER_ID and IG_ACCESS_TOKEN must be set" / "YT_CLIENT_ID, YT_CLIENT_SECRET and YT_REFRESH_TOKEN must be set"). Offline checks of POSTS.md: the IG caption is 906 characters (line 1 is 123) with 5 hashtags; the X post is 279 characters; the YT title is 57 characters; there's no `<` or `>` in the file. The GitHub Actions run does its own dry run before posting.
