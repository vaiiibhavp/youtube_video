# 2026-11-28 — FCC clears SpaceX's 1-million-satellite "Starmind" data centers

**File:** `reels/2026-11-28-spacex-starmind-fcc/2026-11-28-spacex-starmind-fcc.mp4` is 1080×1920 at 30 fps and 84.9 s long. Loudness is about −14.4 LUFS integrated, and `blackdetect` found no black frames. The contact sheet is `contact-sheet.jpg`.

## Title ideas
- "The FCC just approved 1,000,000 satellites"
- "Data centers in orbit: the permit is real, the satellites aren't (yet)"

## Script (as voiced)
1. One million satellites. That's what the FCC just cleared SpaceX to put in orbit.
2. Not for internet. These are meant to be data centers: computers in space that run AI.
3. The FCC approved it on November 25, and called it the first approval of its kind in U.S. history.
4. For scale, SpaceX's Starlink network has about 11,000 satellites today.
5. This one could be roughly ninety times bigger.
6. The plan stacks them in shells from 500 to 1,002 kilometers up, powered by the sun, and linked by laser.
7. *(1 s pause)* But this license comes with a clock.
8. One satellite by 2033. Ten percent by 2035. Half by 2038. Every last one by 2040,
9. or the authorization becomes void.
10. SpaceX also wanted to park old satellites above 600 kilometers in disposal orbits, instead of burning them up. The FCC put that on hold.
11. Amazon, Viasat and the American Astronomical Society asked the FCC to block the plan.
12. All three were denied.
13. SpaceX has said launches could begin in 2027, on Starship.
14. *(1 s pause)* So the permission is real. The million satellites aren't, yet. The first deadline to watch? 2033.

The script is 183 words. The voice is Kokoro am_fenrir at 1.0×.

## Suggested post caption
The FCC just gave SpaceX the go-ahead for up to 1,000,000 satellites. They're meant to be AI data centers in orbit, not internet. That's roughly 90× today's Starlink fleet. But the permit runs on a clock: 1 satellite by 2033, 10% by 2035, half by 2038, all by 2040, or it's void. 🛰️⏱️

#spacex #ai #datacenters #fcc #satellites #space #starlink #technews

## Sources
- FCC order DA 26-1273 (Nov 25, 2026): https://docs.fcc.gov/public/attachments/DA-26-1273A1.pdf
- FCC news release: https://docs.fcc.gov/public/attachments/DOC-427572A1.pdf
- Space.com: https://www.space.com/space-exploration/launches-spacecraft/green-light-for-starmind-spacex-gets-approval-to-deploy-1-million-ai-satellites
- Gizmodo: https://gizmodo.com/feds-approve-spacexs-ai-data-center-satellites-all-1-million-of-them-2000845526
- Engadget: https://www.engadget.com/2329071/spacex-gets-fcc-approval-to-deploy-1-million-satellites-for-its-ai-orbital-data-center/
- CNN: https://www.cnn.com/2026/11/26/business/spacex-satellites-space-data-centers-intl

`projects/2026-11-28-spacex-starmind-fcc/FACTS.md` logs every claim with its exact quoted wording.

## Claims to double-check before posting
- **"Roughly ninety times" is my own arithmetic** (1,000,000 ÷ ~11,000 ≈ 91), and the screen shows the working. Gizmodo uses a different comparison ("roughly 50 times" the satellites in Earth orbit), so viewers may see other multiples quoted.
- **The approval was announced on Nov 25,** three days before today. That is slightly outside the strict 48-hour window. Coverage (CNN, Engadget) ran through Nov 26–27, and it was the clearest, best-sourced story available today.
- **"Linked by laser"**: the FCC order says "optical links" or "optical inter-satellite links". "Laser" is the plain-English gloss.
- **"Amazon"**: the petitioner on record is Kuiper Systems LLC, which the FCC calls "(Amazon Leo)". The on-screen card says so.
- **The 2027 / Starship launch target** is SpaceX's own plan, as reported by Space.com and Engadget. It is not an FCC condition, and the screen says so.
- **"None in orbit yet"** on the verdict card is inferred, because first launches are targeted for 2027. Confirm that nothing has launched before posting.
- **This is a Bureau-level grant** ("granted in part / deferred in part"). Check whether anyone has asked for full-Commission review or reconsideration since.

## Labelled illustrations on screen
The satellite and data-center drawings, the dot-field, the rocket, and the orbital-shell diagram (marked "altitude not to scale") are all illustrations. No logos or real imagery are used.

## Style choice
I used **Caption News** (`templates/caption-news`). This is a numbers story: 1,000,000 against 11,000, four dated milestones, and three denied petitions. That suits Caption News's slammed captions with one yellow keyword, the ledger cards and the SOURCE tags on every figure. I also looked at "Satellite Briefing" and "Scale Zoom Explainer". The scale comparison (an 11,000-per-square grid) borrows the scale-zoom idea, but the news-caption format fits a regulatory decision better. The presenter bust is 384 px, 20% of the frame height.

## Setup / pipeline notes
- `sh setup.sh` completed cleanly on this machine. Chromium and the Whisper `small.en` model both downloaded, so the Parakeet fallback wasn't needed and no setup fixes were made.
- `faster_whisper.transcribe()` fails when passed a file path here (PyAV version mismatch: `metadata_errors` kwarg). `asr.py` passes numpy arrays, so the pipeline is unaffected. Pass arrays in ad-hoc checks.
- Voice check: line 10 originally merged two sentences, and Whisper dropped its second half, so I split it. "crunching A.I. work" was misread, so I reworded it to "computers in space that run AI". After the fixes, every name and number was heard correctly. Whisper recovered 182 words from both the final mix and the voice alone.
- Stills review fixed overlapping labels on the scale scene, the 10% bar label, and the stamp positions. A second small pass after the first render filled two scene openings that held a near-empty card for about 2 s.
