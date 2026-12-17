"""Kokoro Hindi TTS: one WAV per line + voiceover.wav + film/timing.js (line start/end)."""
import json, os, re, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
proj = sys.argv[1]; voice = sys.argv[2] if len(sys.argv) > 2 else "hm_omega"; speed = float(sys.argv[3]) if len(sys.argv) > 3 else 1.05
M = os.path.expanduser("~/.local/share/reel-tools/models")
k = Kokoro(f"{M}/kokoro-v1.0.onnx", f"{M}/voices-v1.0.bin")
src = open(f"{proj}/film/script.js", encoding="utf8").read()
lines = json.loads(re.search(r"window\.LINES = (\[[\s\S]*?\]);", src).group(1))
out = f"{proj}/voice"; os.makedirs(out, exist_ok=True)
LEAD, GAP, SGAP, TAIL = 0.15, 0.45, 0.22, 1.1
parts, lay, t, sr = [], [], LEAD, 24000
for i, text in enumerate(lines):
    pcs = []
    for s in [x for x in re.split(r"(?<=[।?!])\s*", text) if x.strip()]:
        a, sr = k.create(s, voice=voice, speed=speed, lang="hi")
        idx = np.where(np.abs(a) > 0.01)[0]
        if len(idx): a = a[max(0, idx[0] - int(0.03 * sr)): idx[-1] + int(0.08 * sr)]
        if pcs: pcs.append(np.zeros(int(SGAP * sr), np.float32))
        pcs.append(a.astype(np.float32))
    a = np.concatenate(pcs); sf.write(f"{out}/line_{i:02d}.wav", a, sr)
    d = len(a) / sr; lay.append([round(t, 3), round(t + d, 3)]); parts.append((t, a)); t += d + GAP
    print(f"line {i:02d}: {d:5.2f}s")
dur = lay[-1][1] + TAIL
mix = np.zeros(int(dur * sr) + 1, np.float32)
for t0, a in parts: s = int(t0 * sr); mix[s:s + len(a)] += a
mix = mix / (np.max(np.abs(mix)) or 1) * 0.89
sf.write(f"{out}/voiceover.wav", mix, sr)
open(f"{proj}/film/timing.js", "w").write(f"window.LINE_T = {json.dumps(lay)};\nwindow.VO_DUR = {dur:.3f};\n")
print(f"total {dur:.2f}s")
