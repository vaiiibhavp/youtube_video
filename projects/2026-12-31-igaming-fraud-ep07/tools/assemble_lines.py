"""Build voiceover.wav + layout.json from ready-made line recordings (e.g. the creator's own or cloned voice).

usage: python assemble_lines.py <voice/lines.json> <wav_dir with line_XX.wav> <out_dir>
Same output as tts.py, so asr.py / mouth.py / events.mjs / mix.py work unchanged. Env: TTS_LEAD, TTS_GAP, TTS_TAIL.
Each line is trimmed, long inner pauses are capped at 0.45 s, and levels are evened out.
"""
import json, os, sys
import numpy as np, soundfile as sf
src, wd, out = sys.argv[1:4]
LEAD, GAP, TAIL = (float(os.environ.get(k, d)) for k, d in (("TTS_LEAD", 0.2), ("TTS_GAP", 0.45), ("TTS_TAIL", 1.4)))
os.makedirs(out, exist_ok=True)
raw = json.load(open(src)); parts, layout, t, sr = [], [], LEAD, 24000


def clean(a):
    w = int(0.02 * sr); n = len(a) // w
    rms = np.sqrt((a[: n * w].reshape(n, w) ** 2).mean(1)); th = max(0.004, 0.03 * np.percentile(rms, 95)); loud = rms > th
    idx = np.where(loud)[0]
    if not len(idx): return a
    lo, hi = max(0, idx[0] - 2), min(n, idx[-1] + 6); keep, run = [], 0
    for i in range(lo, hi):
        run = 0 if loud[i] else run + 1
        if run <= int(0.45 / 0.02): keep.append(a[i * w:(i + 1) * w])
    a = np.concatenate(keep); f = int(0.008 * sr); a[:f] *= np.linspace(0, 1, f); a[-4 * f:] *= np.linspace(1, 0, 4 * f)
    v = np.sqrt((a[np.abs(a) > 0.01] ** 2).mean()); a = a * (0.11 / v)
    return np.clip(a, -0.95, 0.95) if np.abs(a).max() < 1.1 else a / np.abs(a).max() * 0.95


for i, r in enumerate(raw):
    a, s = sf.read(f"{wd}/line_{i:02d}.wav", dtype="float32"); assert s == sr, s
    a = clean(a if a.ndim == 1 else a.mean(1)); t += r.get("pause", 0); d = len(a) / sr
    sf.write(f"{out}/line_{i:02d}.wav", a, sr); layout.append({"t0": round(t, 3), "t1": round(t + d, 3)}); parts.append((t, a)); t += d + GAP
total = layout[-1]["t1"] + TAIL; mix = np.zeros(int(total * sr) + 1, dtype=np.float32)
for t0, a in parts: k = int(t0 * sr); mix[k:k + len(a)] += a
sf.write(f"{out}/voiceover.wav", mix / np.abs(mix).max() * 0.89, sr)
json.dump({"sr": sr, "voice": os.path.basename(out), "speed": 1, "dur": total, "lines": layout}, open(f"{out}/layout.json", "w"), indent=1)
print(f"total {total:.2f}s -> {out}/voiceover.wav")
