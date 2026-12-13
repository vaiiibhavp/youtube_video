# Paper Cut — style notes

An original cut-paper, stop-motion explainer style with our own paper host. It's modelled on the *feel* of a reference Short the creator shared on 2026-12-09 (a paper-craft explainer with a paper-cutout presenter). It doesn't copy that channel's character, name, wording or assets.

## What was decoded from the reference (from YouTube's still frames; the video itself couldn't be downloaded here)
- **Medium:** everything looks like cut paper. Flat colour shapes have a soft drop shadow and visible paper grain, and the angular silhouettes look hand-cut.
- **Backgrounds:** paper sheets.
  1. Warm cream with torn, darker side strips.
  2. Dusty rose paper torn across, over a cream sheet.
  3. A terracotta radial glow with dark brown edges (used for the punch/ending).
- **Presenter:** a waist-up paper cutout at the bottom of the frame. He reacts with poses (pointing, open palm, hands clasped) and orange-red "surprise" tick marks around his head.
- **Captions:** each word sits on its own slightly tilted off-white paper strip and pops in when spoken. The keyword is in orange-red.
- **Titles:** heavy condensed all-caps text, with a white line and a yellow line, thick black outline and drop shadow.
- **Props:** phone mockups, small paper starbursts, photo cards fanned out.

## Decoded from the full reference video (48.6 s, 97 frames at 2 fps, uploaded by the creator on 2026-12-09)
- **Background:** one cream paper sheet with torn grey side strips for almost the whole video. A rose wash rises behind the emotional line, and grey torn sheets wipe across between sections. A terracotta glow is used for the end card.
- **Host:** always bottom centre, waist up. Poses swap (not tween) every 1–3 s, and red tick bursts appear on most phrases. He slides to the bottom right when a big phone visual needs room.
- **Captions:** **two words at a time**, each word on its own paper strip, one red word per pair, sitting just above the host's head.
- **Visuals:** one hero element at the top per line (cards, a browser, a phone). It pops in with a small overshoot and keeps a slight stop-motion jitter. Red numbered step badges sit top-left of the element, with a red seal sticker for a key number and letter tiles that spell a word one tile at a time.

## Our version (what `film/film.js` draws)
| Element | Ours |
|---|---|
| Host | The creator's **Lottie character** (`film/host.js`, "Man Confused", LottieFiles; blue background layer removed), played by our own renderer `film/lottie-mini.js` (no third-party player). Frames 0–100 play its "?" pop on question lines (`QUESTION`), and frames 100–580 loop otherwise. On top: lip-sync from `window.MOUTH`, a blink every 3.4 s, breathing bob, 12 fps boil, paper grain, drop shadow, surprise ticks (`SURPRISE`). |
| Captions | Two words per chunk on paper strips; keyword in red `#D9472B`. |
| Props | `seal()` red sticker, `stepBadge()`, `coin()`, `tile()` letter tiles with a red X, `doc()` lawsuit papers, `phone()`, `pcard()`, `stamp()`, `pin()`, `spark()`, `cross()`. |
| Motion | Stage content drops in with back-out easing (0.3 s); props boil at 12 fps; the background sheet slides away when the colour changes. |
| Colours | Cream `#E7E1D6`, side strips `#CBC3B6`, card `#FAF6EE`, rose `#C98385`, terracotta `#C86A4C` → `#2A140F`, red `#D9472B`, title yellow `#FFD21F`, ink `#1E1A18`. |
| Fonts | Anton (titles), Fredoka 500–700 (captions, cards). |
| Layout | Badge + kicker y 40–110; headline y 150–330; stage y 350–1080; captions y ~1215; host from y ~1380 to the bottom, centred. |

## Per reel
Edit `KICKER`, `HEAD` (one per scene), `BGS`, `SCN`, cue times `Q`, `EV`, `SURPRISE`, `QUESTION` and `scenes`. The example content is the 2026-12-14 Stake.US reel. To swap the character, replace `film/host.js` with another simple shape-layer Lottie (no images, masks or expressions), and update `EYES`, `MOUTHP`, `HEADC`, `FOOT` and `HSKIN` in `film.js`.
