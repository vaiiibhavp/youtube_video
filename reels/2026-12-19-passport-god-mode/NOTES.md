# NOTES: 2026-12-19-passport-god-mode

**Title idea:** "Any password worked." How a researcher says he got into six countries' immigration systems: a login decided in the browser, open APIs, leaky responses and a one-request super admin. Plus the names in his (unverified, redacted) images.

**Market: Africa (Nigeria; also Ethiopia, Zambia and Ghana, with Fiji and Sri Lanka)**

**Topic source:** **requested by the creator** (12 Dec 2026), who shared an @ezsnippet reel as a pointer. The script, framing and visuals are our own; we don't copy that reel. This is not a topic-sheet row, so the rotation is unchanged: the next scheduled run is a topic-sheet day (row 9). It's dated 19 Dec because 8–18 Dec are taken.

**Creator's brief (12 Dec):** name everyone in the report, drop the betting angle, explain technically how he got access, and use the real images from the post.
- **Names: done.** These ten each appear in at least two outlets: Prince Harry, Meghan, Prince Edward, Bill Gates, Sam Altman, Emmanuel Macron, Narendra Modi, Tony Blair, Boris Johnson and Angelina Jolie. They're voiced as "redacted images that appear to show…", followed by "Outlets couldn't verify the images", because that's what the sources say. Only Altman's is confirmed (OpenAI says it has since been replaced). Names found in a single source or only in page summaries are left out (e.g. Steinmeier, Kamala Harris).
- **Technical walkthrough: done.** Four flaws, in the order he describes them:
  1. The login's pass/fail check ran in the browser (Nigeria).
  2. Open APIs (Zambia passport search by name).
  3. Responses that leaked their own verification codes (Fiji).
  4. One request created a super admin (Ghana).
  Then what he says he could do (approve or deny visas, change fees) and the scale.
- **Real images: not used.** They're identity documents of real people taken from a breach. Re-publishing them, even redacted, spreads the very data the story is about, and no outlet has verified them. The frames also belong to another creator. Every document on screen is a generic paper illustration (no crest, photo or data) with a name label and "not independently verified".

**Status: NOT marked ready to publish.** It names ten real people next to leaked-document illustrations, so the creator should approve it first (as with the 17 Dec reel). To publish, add `READY-TO-PUBLISH` (the checks are below), or ask.

**Style:** `templates/paper-cut` with the Lottie host as the only character. No faces, flags or logos.

## Script (our wording, 20 lines, 119 s)
1. Any password *worked.*
2. On the login page guarding Nigeria's *passports.*
3. Here's exactly how one researcher got into six countries' border *systems.*
4. Eaton Zveare searched the web for an admin login, and found Nigeria's passport back *office.*
5. Flaw one. The *browser* decided. The pass or fail check ran in code on his own screen.
6. He says he swapped the failure path for the success path. Now every password *passed.*
7. Flaw two. Open *APIs.* The data pipes behind a website, answering anyone who asked.
8. In Zambia, a passport search by name needed no login at *all.*
9. Flaw three. Leaky *answers.* In Fiji, he says, the system sent back the very codes meant to verify users.
10. Flaw four. In Ghana, he says, one request created a super admin *account.*
11. Inside, he says he could approve or deny visas, and change visa *fees.*
12. Nigeria alone: 2.47 million domestic passport *applications.* Ethiopia: 1.3 million e-visa applications.
13. *(1 s pause: the turn)* Then he published *proof.* Redacted images that appear to show famous passports and visa applications.
14. Prince Harry. Meghan. Prince Edward. Bill Gates. And Sam *Altman.*
15. Emmanuel Macron. Narendra Modi. Tony Blair. Boris Johnson. And Angelina *Jolie.*
16. Outlets couldn't verify the *images.* OpenAI said Altman's passport has since been replaced.
17. He says he reported the flaws starting December 2025, and all are now *fixed.* Nigeria confirmed a breach. Britain is investigating.
18. *(1 s pause: the verdict)* So nobody cracked the *passports.* The doors around them were never locked.
19. Build login systems? Make every check on the *server.* And send this to the developer on your team.
20. One login page. Any *password.*

**Voice:** am_fenrir at 0.95×, TTS_GAP 0.65. SAY rules: Zveare (/zvˈɪɹ/), the figures, December 2025, "A P I's", I D and OpenAI.

**Voice check (asr.py "heard"):**
- Every line was heard correctly. Zveare comes out as "Zveer" or "Zvere", and Emmanuel as "Immanuel" (same sound).
- An earlier take heard "Any password, accepted" as "and he password", so I rewrote it as "Now every password passed".

### Hook check
- **Candidates:**
  1. *Curiosity gap:* "Any password worked." ← **chosen** (3 words, ends at **1.11 s**)
  2. *Shock number:* "2.47 million passport applications, behind one broken login."
  3. *Names:* "Sam Altman's passport, exposed by an African border system." (rejected: it leads with a person rather than the mechanism)
- **Promise:** "Here's exactly how one researcher got into six countries' border systems." It ends at about **9.6 s**.
- **Frame 0:** headline "ANY PASSWORD / WORKED.", an admin login card that types random passwords and turns green "✓ LOGGED IN" every time, and an "ANY PASSWORD" seal.

### Ending check
- **Verdict** (13 words): "So nobody cracked the passports. The doors around them were never locked." It answers the hook. On screen, a door keeps swinging open over a passport, next to an open padlock marked "NEVER LOCKED".
- **CTA** (17 words): the action is "make every check on the server", for builders. The ask is "send this to the developer on your team". The chip reads "↗ SEND TO YOUR DEVELOPER", and the host shows his "?" on the question.
- **Loop:** "One login page. Any password." flows back into "Any password worked."

## Review
- **Stills (one per scene), one fix pass:**
  - The timeline dates were illegible at that size, so I redrew them as plain Anton text.
  - The name labels were enlarged.
  - Each document's type now follows the outlets: Macron and Modi are visa applications, the rest passports.

## Checks
- **Duration:** 119.3 s (1080×1920, 30 fps). The last word ends at about 118.3 s, so the tail is about 1 s.
- **Loudness:** −15.4 LUFS integrated.
- **Black frames:** none.
- **Whisper (small.en):** 258 words from the final mix and 258 from the voice alone.
- **Contact sheet:** every scene is live.
- **Cover:** "ANY / PASSWORD / WORKED" (the last line on the red block), with a "6" seal ("countries' immigration systems exposed, per researcher Eaton Zveare") and its source. It sits inside the 3:4 crop and reads at 120 px.
- **Publish dry runs:** not run. The IG/YT secrets aren't set in this session, and the reel isn't marked ready.
