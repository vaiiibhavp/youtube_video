#!/bin/sh
# voice.sh NN : script -> voice/NN (Kokoro) -> word timings eps/NN/words.js
set -e; cd "$(dirname "$0")/.."; n=$1; PY="$HOME/.local/share/reel-tools/.venv/bin/python"; set -a; . ./style.env; set +a; mkdir -p voice/$n
node -e 'const fs=require("fs");global.window={};eval(fs.readFileSync("eps/'$n'/script.js","utf8"));const L=window.LINES;fs.writeFileSync("voice/'$n'/lines.json",JSON.stringify(L.map((s,i)=>{let x=s.replace(/\*/g,"");for(const[a,b]of window.SAY)x=x.replace(a,b);return{text:x,pause:window.PAUSE_BEFORE[i]||0}})));fs.writeFileSync("voice/'$n'/tokens.json",JSON.stringify(L.map(s=>s.split(/\s+/))))'
OMP_NUM_THREADS=2 $PY -I tools/tts.py voice/$n/lines.json voice/$n/v $VOICE $SPEED
OMP_NUM_THREADS=2 $PY -I tools/asr.py voice/$n/v voice/$n/tokens.json eps/$n/words.js
echo VOICE-OK
