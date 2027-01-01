"""Kokoro TTS: one WAV per script line + the full voiceover.

usage: python tts.py <lines.json> <out_dir> [voice] [speed]
lines.json = ["line 1", "line 2", ...] (plain text, no *markers*)
Writes out_dir/line_XX.wav, out_dir/voiceover.wav, out_dir/layout.json ({sr, lines:[{t0,t1}]}).
"""
import json
import os
import sys

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

MODELS = os.path.expanduser("~/.local/share/reel-tools/models")
import re

import os as _os
LEAD = float(_os.environ.get("TTS_LEAD", 0.5))   # seconds before the first line
GAP = float(_os.environ.get("TTS_GAP", 0.5))     # between lines
TAIL = float(_os.environ.get("TTS_TAIL", 1.5))   # after the last line (end card)
SENT_GAP = 0.24                      # breath between sentences inside a line

lines_path, out_dir = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else "am_michael"
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
os.makedirs(out_dir, exist_ok=True)

raw = json.load(open(lines_path))
# entries: "text" or {"text": ..., "pause": extra seconds of silence before this line}
lines = [r["text"] if isinstance(r, dict) else r for r in raw]
pauses = [r.get("pause", 0) if isinstance(r, dict) else 0 for r in raw]
import onnxruntime as _rt
_o = _rt.SessionOptions(); _o.intra_op_num_threads = int(_os.environ.get("TTS_THREADS", 1)); _o.inter_op_num_threads = 1   # one thread each: several episodes record at once
k = Kokoro.from_session(_rt.InferenceSession(f"{MODELS}/kokoro-v1.0.onnx", _o, providers=["CPUExecutionProvider"]), f"{MODELS}/voices-v1.0.bin")

# Inline pronunciation override, for words the model blurs: "[Stake Cash](/stˈeɪkʰ kʰˈæʃ/)"
# The bracketed text is shown nowhere; its phonemes (between the slashes) are spoken as written, with no pause.
PH = re.compile(r"\[([^\]]+)\]\(/([^/]+)/\)")


def speak(sent):
    if not PH.search(sent):
        return k.create(sent, voice=voice, speed=speed, lang="en-us")
    out, last = [], 0
    for m in PH.finditer(sent):
        if sent[last:m.start()].strip():
            out.append(k.tokenizer.phonemize(sent[last:m.start()], "en-us"))
        out.append(m.group(2))
        last = m.end()
    if sent[last:].strip():
        out.append(k.tokenizer.phonemize(sent[last:], "en-us"))
    return k.create(" ".join(o.strip() for o in out), voice=voice, speed=speed, is_phonemes=True)


parts, layout, t, sr = [], [], LEAD, 24000
for i, text in enumerate(lines):
    t += pauses[i]
    wavf, key = f"{out_dir}/line_{i:02d}.wav", f"{out_dir}/line_{i:02d}.txt"   # unchanged lines are reused, so a fix only re-records its own line
    if os.path.exists(wavf) and os.path.exists(key) and open(key).read() == f"{voice}|{speed}|{text}":
        audio, sr = sf.read(wavf, dtype="float32"); d = len(audio) / sr; layout.append({"t0": round(t, 3), "t1": round(t + d, 3)}); parts.append((t, audio)); t += d + GAP; continue
    pieces = []
    for sent in [s for s in re.split(r"(?<=[.?!:])\s+", text) if s.strip()]:
        a, sr = speak(sent)
        idx = np.where(np.abs(a) > 0.01)[0]  # trim near-silence so timing is tight
        if len(idx):
            a = a[max(0, idx[0] - int(0.03 * sr)): idx[-1] + int(0.08 * sr)]
        if pieces:
            pieces.append(np.zeros(int(SENT_GAP * sr), dtype=np.float32))
        pieces.append(a.astype(np.float32))
    audio = np.concatenate(pieces)
    sf.write(f"{out_dir}/line_{i:02d}.wav", audio, sr)
    open(key, "w").write(f"{voice}|{speed}|{text}")
    d = len(audio) / sr
    layout.append({"t0": round(t, 3), "t1": round(t + d, 3)})
    parts.append((t, audio))
    t += d + GAP
    print(f"line {i:02d}: {d:5.2f}s", flush=True)

total = layout[-1]["t1"] + TAIL
mix = np.zeros(int(total * sr) + 1, dtype=np.float32)
for t0, a in parts:
    s = int(t0 * sr)
    mix[s:s + len(a)] += a
peak = np.max(np.abs(mix)) or 1.0
mix = mix / peak * 0.89
sf.write(f"{out_dir}/voiceover.wav", mix, sr)
json.dump({"sr": sr, "voice": voice, "speed": speed, "dur": total, "lines": layout}, open(f"{out_dir}/layout.json", "w"), indent=1)
print(f"total {total:.2f}s -> {out_dir}/voiceover.wav")
