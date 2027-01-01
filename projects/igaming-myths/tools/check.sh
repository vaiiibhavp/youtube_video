#!/bin/sh
# check.sh NN : size, duration, loudness, black frames, frozen picture, words in the final mix against the voice alone
cd "$(dirname "$0")/.."; n=$1; N=2027-01-01-igaming-myths-ep$n; M=../../longform/$N/$N.mp4; PY="$HOME/.local/share/reel-tools/.venv/bin/python"; FF=$($PY -c 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'); T=out/$n
I=$($FF -hide_banner -i $M 2>&1 | grep -oE "Duration: [0-9:.]+|[0-9]{3,4}x[0-9]{3,4}|[0-9]+ fps" | tr '\n' ' '); L=$($FF -hide_banner -i $M -af ebur128 -vn -f null - 2>&1 | grep "I:" | tail -1 | tr -s ' ')
B=$($FF -hide_banner -i $M -vf "blackdetect=d=0.1:pix_th=0.1,scale=960:-1,freezedetect=n=0.0002:d=1" -an -f null - 2>&1 | grep -oE "black_start:[0-9.]+|freeze_start: [0-9.]+" | tr '\n' ' ')
$FF -y -loglevel error -i $M -vn -ac 1 -ar 16000 $T/mix16.wav; $FF -y -loglevel error -i voice/$n/v/voiceover.wav -ac 1 -ar 16000 $T/vo16.wav
W=$($PY -I -c "
import sys,soundfile as sf
from faster_whisper import WhisperModel
m=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=1)
for f in sys.argv[1:]:
    s,_=m.transcribe(sf.read(f,dtype='float32')[0],language='en'); print(len(' '.join(x.text for x in s).split()),end=' ')" $T/mix16.wav $T/vo16.wav)
echo "ep$n | $I| $(( $(stat -c %s $M) / 1000000 )) MB |$L | black/freeze: ${B:-none} | words mix/voice: $W"
