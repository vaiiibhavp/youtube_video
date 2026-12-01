#!/bin/sh
# Build one reel project end to end.
#   sh build.sh projects/<YYYY-MM-DD-slug>
# Reads <project>/style.env (VOICE, SPEED, TTS_LEAD, TTS_GAP, TTS_TAIL).
# Output: reels/<project-name>/<project-name>.mp4 (+ contact-sheet.jpg, cover.png, cover-grid-3x4.png)
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
P="$(cd "$1" && pwd)"; NAME="$(basename "$P")"
TOOLS="${REEL_TOOLS:-$HOME/.local/share/reel-tools}"
PY="$TOOLS/.venv/bin/python"
FF="${FFMPEG:-$($PY -c 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())')}"
set -a; . "$P/style.env"; set +a
cd "$P"
node "$ROOT/tools/prep_lines.js" "$P" > /dev/null
$PY -I tools/tts.py voice/lines.json voice/$VOICE $VOICE $SPEED
$PY -I tools/asr.py voice/$VOICE voice/tokens.json film/words.js
$PY -I tools/mouth.py voice/$VOICE/voiceover.wav film/mouth.js 30
node tools/events.mjs film film/events.json
$PY -I tools/mix.py film/events.json voice/$VOICE/voiceover.wav voice/mix.wav
mkdir -p out "$ROOT/reels/$NAME"
node tools/render.mjs film voice/mix.wav out/raw.mp4 30
$FF -y -loglevel error -i out/raw.mp4 -vf "scale=in_range=pc:out_range=tv,format=yuv420p" -c:v libx264 -crf 18 \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart "$ROOT/reels/$NAME/$NAME.mp4"
rm -f out/raw.mp4
$FF -y -loglevel error -i "$ROOT/reels/$NAME/$NAME.mp4" -vf "fps=1/8,scale=270:-1,tile=7x2:padding=6:color=black" -frames:v 1 "$ROOT/reels/$NAME/contact-sheet.jpg"
node "$ROOT/tools/cover.mjs" "$P" "$ROOT/reels/$NAME"
echo "done: reels/$NAME/$NAME.mp4"
