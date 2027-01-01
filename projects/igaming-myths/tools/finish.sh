#!/bin/sh
# finish.sh NN : music + mix, join the parts, captions, thumbnail, contact sheet, post copy -> longform/<name>/
set -e; cd "$(dirname "$0")/.."; n=$1; e=$(echo $n | sed 's/^0//'); ROOT=$(cd ../.. && pwd); NAME=2027-01-01-igaming-myths-ep$n; D=$ROOT/longform/$NAME; mkdir -p $D
PY="$HOME/.local/share/reel-tools/.venv/bin/python"; FF=$($PY -c 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'); export CPU_RASTER=1
node tools/events.mjs $e eps/$n/events.json; $PY -I tools/mix.py eps/$n/events.json voice/$n/v/voiceover.wav voice/$n/mix.wav
ls out/$n/p[0-9][0-9][0-9].mp4 | sed "s#.*/#file '#; s#\$#'#" > out/$n/list.txt
$FF -y -loglevel error -f concat -safe 0 -i out/$n/list.txt -i voice/$n/mix.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-14:TP=-1.0:LRA=11,aresample=48000" -c:a aac -b:a 192k -shortest -movflags +faststart $D/$NAME.mp4
node tools/thumb.mjs $e $D/thumbnail.png; node tools/copy.mjs $e $D; $FF -y -loglevel error -i $D/$NAME.mp4 -vf "fps=1/14,scale=384:-1,tile=5x5:padding=6" -frames:v 1 -q:v 4 $D/contact-sheet.jpg; echo FINISHED $n
