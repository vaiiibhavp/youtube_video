# Talking portrait – Lottie rig + lip-sync kit

## Files
- `rig_template.json` – the Lottie rig, at rest (no animation). Open it in LottieFiles / Lottie Creator, or use it as the base for lip-sync.
- `rig_geometry.json` – pivot points and positions that `lipsync.py` needs. Keep it next to the template.
- `lipsync.py` – turns a voice recording into a synced Lottie (mouth shapes, blinks, eye movement, brows, head motion).
- `make_preview.py` – builds an HTML page that plays the Lottie together with the audio.

## Make a talking animation from audio
Needs Python 3 with numpy, plus ffmpeg for MP3/M4A (WAV works without it).

    python3 lipsync.py rig_template.json rig_geometry.json voice.mp3 talking.json --shirt 1f3a93
    python3 make_preview.py talking.json voice.mp3 preview.html

- `--shirt` sets the shirt colour (hex). Leave it out to keep the template's colour.
- `--seed 3` changes the random blink and glance timing. The mouth timing doesn't change.
- `--fps 30` is the default. 25 and 60 also work.
- The Lottie length always matches the audio length. Start both at the same moment, or put the audio on the same timeline in your editor.

## Changing the shirt
Everything from the neck down is one piece, parented to the `BODY` null layer (neck, forearms and shirt).
- **Colour:** edit the fill named **Shirt Color** in the `shirt_color` layer. That's the only value to change.
  - In code (lottie-web / Android / iOS), the key path is `shirt_color › Shirt › Shirt Color`.
  - With the script, use `--shirt <hex>`.
- **Different shirt or design:** replace the `shirt_photo` image asset with your own artwork (same size and position as `shirt_matte`), then un-hide that layer. To keep a pattern recolourable, replace `shirt_shadow` / `shirt_highlight` instead.

## Layers
Body: `BODY` (null, breathing) › `neck`, `arms_skin`, `shirt_matte`, `shirt_color`, `shirt_shadow`, `shirt_highlight`, `shirt_photo` (hidden).

Head: `neck` › `head` › `hair`, `brow_left/right`, `eye_left/right` (blink = scale Y), `iris_left/right` (gaze = position, clipped by `eye_matte_*`), and the mouth shapes `mouth_X…G`. Only one mouth shape is visible at a time:

| shape | sounds |
|---|---|
| X | rest, M, B, P |
| B | S, T, K, EE (teeth close) |
| C | EH, AE, L |
| D | AA (wide open) |
| E | OH, AW (rounded) |
| F | OO, W (puckered) |
| G | F, V |

To hand-animate, key each `mouth_*` layer's opacity with hold keyframes (100 on, 0 off).
