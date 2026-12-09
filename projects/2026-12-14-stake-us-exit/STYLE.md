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

## Our version (what `film/film.js` draws)
| Element | Ours |
|---|---|
| Host | Original character: dark-brown swoop hair, round black glasses, teal shirt with an amber lanyard + ID badge (channel colour), small wedge nose, rosy cheeks. Drawn in code with poses `idle/open/point/clasp/shrug`, lip-sync from `window.MOUTH`, a blink every 3.4 s, head tilt, breathing bob and surprise ticks (`SURPRISE` times). |
| Motion | Stop-motion "boil": props and host jitter at 12 fps (`boil()`), cards pop in with back-out easing, poses blend over 0.35 s, and the background sheet slides away (paper wipe) when the colour changes. |
| Colours | Cream `#E7E1D6`, side strips `#CBC3B6`, paper card `#FAF6EE`, rose `#C98385`, terracotta `#C86A4C` → `#2A140F`, red keyword `#D9472B`, title yellow `#FFD21F`, ink `#1E1A18`, host teal `#2E8B86`, lanyard amber `#F2A23A`. |
| Fonts | Anton (titles), Fredoka 500–700 (captions, cards). |
| Layout | Badge + kicker strip y 40–110; headline y 150–330; stage y 350–1070; captions y ~1130 (2 rows max); host from y ~1240 to the bottom, left of centre. Keep the right 110 px of the lower half free. |

## Per reel
Edit `BRAND`, `KICKER`, `HEAD` (one per scene), `BGS` (cream/rose/terra per scene), `POSES`, `SURPRISE`, `SCN` (which line starts each scene), cue times `Q`, sound events `EV` and `scenes`. The example content is the 2026-12-13 card-rips reel.
