"""Caption News score + foley, ducked under the voice. numpy only.

usage: python mix.py <events.json> <voiceover.wav> <out mix.wav>
Score (STYLE §7): 120 BPM pulse — kick on the beat, hats on off-beats, eighth-note bass,
sixteenth-note marimba ostinato; brass stab on the big number; hard stops into silence
before the turn and the verdict; the verdict lands on a major chord with bells.
Foley: a slam per caption chunk, counter rattle, whooshes into cards, a flash on the turn, stamps, pops.
"""
import json
import sys

import numpy as np
import soundfile as sf

SR = 48000
ev_path, vo_path, out_path = sys.argv[1:4]
data = json.load(open(ev_path))
DUR = data["dur"]
N = int(DUR * SR) + SR
rng = np.random.default_rng(11)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lowpass(x, k):
    if k <= 1:
        return x
    c = np.cumsum(np.insert(x, 0, 0.0))
    y = (c[k:] - c[:-k]) / k
    return np.concatenate([np.full(k - 1, y[0] if len(y) else 0.0), y])


def env(n, a, d):
    tt = np.arange(n) / SR
    e = np.exp(-tt / d)
    na = max(1, int(a * SR))
    e[:na] *= np.linspace(0, 1, na)
    return e


def place(buf, x, t, gain=1.0):
    s = int(t * SR)
    if s >= len(buf) or s + len(x) <= 0:
        return
    if s < 0:
        x, s = x[-s:], 0
    e = min(len(buf), s + len(x))
    buf[s:e] += gain * x[: e - s]


noise = lambda n: rng.uniform(-1, 1, n)


def mallet(m, dur=0.6, amp=1.0, bright=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; f = hz(m)
    s = np.sin(2 * np.pi * f * tt) + 0.22 * bright * np.sin(2 * np.pi * f * 3.93 * tt) * np.exp(-tt / 0.06)
    return amp * s * env(n, 0.003, 0.22)


def kick():
    n = int(0.3 * SR); tt = np.arange(n) / SR
    f = 50 + 90 * np.exp(-tt / 0.035)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.12)


def hat():
    n = int(0.05 * SR); x = noise(n)
    return (x - lowpass(x, 3)) * env(n, 0.001, 0.012)


def bass(m, dur):
    n = int(dur * SR); tt = np.arange(n) / SR; f = hz(m)
    saw = 2 * ((f * tt) % 1) - 1
    return lowpass(saw, 30) * env(n, 0.005, dur * 0.7)


def bell(m, dur=2.5, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; f = hz(m)
    s = np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt / 0.6) + 0.25 * np.sin(2 * np.pi * f * 5.4 * tt) * np.exp(-tt / 0.3)
    return amp * s * env(n, 0.002, 0.9)


def brass(ms, dur=0.45):
    n = int(dur * SR); tt = np.arange(n) / SR; y = np.zeros(n)
    for m in ms:
        f = hz(m); y += lowpass(2 * ((f * tt) % 1) - 1, 6)
    return y / len(ms) * env(n, 0.01, 0.16)


# ---------------- music: 120 BPM, A minor (Am - F - C - G), stops on silences ----------------
music = np.zeros(N)
BEAT = 0.5
prog = [(45, [57, 60, 64]), (41, [57, 60, 65]), (48, [55, 60, 64]), (43, [55, 59, 62])]
ost = [0, 2, 1, 2, 0, 2, 1, 3]
silences = [(e["t"], e["t"] + e.get("dur", 0.7)) for e in data["events"] if e["type"] == "silence"]
verdict_t = next((e["t"] for e in data["events"] if e["type"] == "verdict"), DUR)
in_sil = lambda t: any(a - 0.02 <= t < b for a, b in silences)
t, beat = 0.0, 0
while t < DUR - 0.5:
    bar = beat // 4
    root, chord = prog[bar % 4]
    post_verdict = t >= verdict_t
    if not in_sil(t) and not post_verdict:
        place(music, kick(), t, 0.55)
        place(music, hat(), t + BEAT / 2, 0.22)
        place(music, bass(root - 12 + 12, BEAT * 0.45), t, 0.30)
        place(music, bass(root - 12 + 12, BEAT * 0.45), t + BEAT / 2, 0.22)
        for s in range(4):  # sixteenth marimba ostinato
            tt = t + s * BEAT / 4
            if not in_sil(tt):
                place(music, mallet(chord[ost[(beat * 4 + s) % 8] % 3] + 12, 0.35, 0.09), tt)
        if beat % 2 == 1:  # vibraphone-ish off-beat chord
            for m in chord:
                place(music, mallet(m, 0.5, 0.035, 0.4), t + BEAT / 2)
    t += BEAT
    beat += 1
# verdict: major chord with bells, then let it ring
for m in (48, 60, 64, 67, 72):
    place(music, bell(m, 4.0, 0.12), verdict_t)
for m in (76, 79, 84):
    place(music, bell(m, 3.0, 0.06), verdict_t + 0.25)
# hard stops: digital silence
for a, b in silences:
    s, e = int(a * SR), int(b * SR)
    music[s:e] = 0

# ---------------- foley ----------------
sfx = np.zeros(N)


def s_tick(a=0.5):
    n = int(0.03 * SR); tt = np.arange(n) / SR
    return a * (0.6 * np.sin(2 * np.pi * 3200 * tt) + 0.4 * noise(n)) * np.exp(-tt / 0.006)


def s_slam():
    n = int(0.16 * SR); tt = np.arange(n) / SR
    thump = np.sin(2 * np.pi * (70 + 60 * np.exp(-tt / 0.02)) * tt) * np.exp(-tt / 0.05)
    y = 0.35 * thump; c = s_tick(0.35); y[: len(c)] += c
    return y


def s_whoosh(d=0.35):
    n = int(d * SR); tt = np.arange(n) / SR; x = noise(n)
    y = lowpass(x, 30) * (1 - tt / d) + (x - lowpass(x, 5)) * (tt / d) * 0.5
    return 0.3 * y * np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 2


def s_hit():
    n = int(1.2 * SR); tt = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(40 + 50 * np.exp(-tt / 0.3)) / SR) * np.exp(-tt / 0.4)
    return 0.6 * boom + 0.25 * brass([57, 64, 69], 1.2)[:n]


def s_stamp():
    n = int(0.22 * SR); tt = np.arange(n) / SR
    return 0.5 * np.sin(2 * np.pi * 85 * tt) * np.exp(-tt / 0.05) + 0.25 * lowpass(noise(n), 5) * np.exp(-tt / 0.025)


def s_pop():
    n = int(0.1 * SR); tt = np.arange(n) / SR
    return 0.3 * np.sin(2 * np.pi * np.cumsum(1100 - 500 * tt / tt[-1]) / SR) * np.exp(-tt / 0.03)


def s_counter(d):
    n = int(d * SR); y = np.zeros(n)
    for k in range(int(d / 0.045)):
        c = s_tick(0.25); s = int(k * 0.045 * SR); y[s:s + len(c)] += c[: max(0, min(len(c), n - s))]
    return y


def s_flash():  # camera-shutter style burst on the turn
    n = int(0.25 * SR); tt = np.arange(n) / SR
    x = noise(n); return 0.45 * (x - lowpass(x, 4)) * np.exp(-tt / 0.04)


def s_chime():
    return mallet(76, 1.0, 0.3) + mallet(83, 1.0, 0.2)


def s_grains(d):
    n = int(d * SR); y = np.zeros(n)
    for _ in range(int(d * 22)):
        g = s_tick(rng.uniform(0.06, 0.18)); s = rng.integers(0, max(1, n - len(g))); y[s:s + len(g)] += g
    return y


def s_rise(d):
    n = int(d * SR); tt = np.arange(n) / SR
    return 0.08 * np.sin(2 * np.pi * np.cumsum(180 * 2 ** (tt / d)) / SR) * (tt / d) ** 2 + 0.6 * s_whoosh(d) * (tt / d)


FX = {"slam": s_slam, "whoosh": s_whoosh, "hit": s_hit, "stamp": s_stamp, "pop": s_pop, "tick": lambda: s_tick(0.4),
      "flash": s_flash, "chime": s_chime, "brass": lambda: brass([57, 64, 69, 76], 0.5)}
for e in data["events"]:
    ty, t, d = e["type"], e["t"], e.get("dur", 0.5)
    if ty in ("silence", "verdict"):
        continue
    if ty == "counter":
        place(sfx, s_counter(d), t); continue
    if ty == "grains":
        place(sfx, s_grains(d), t); continue
    if ty == "rise":
        place(sfx, s_rise(d), t); continue
    f = FX.get(ty)
    if f:
        place(sfx, f(), t - 0.1 if ty == "whoosh" else t, 0.6 if ty == "slam" else 1.0)
for a, b in silences:  # the silence is total: only the voice (if any) remains
    sfx[int(a * SR):int(b * SR)] = 0

# ---------------- voice + ducking ----------------
vo, vsr = sf.read(vo_path, dtype="float32")
if vo.ndim > 1:
    vo = vo.mean(axis=1)
if vsr != SR:
    vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
voice = np.zeros(N); voice[: min(N, len(vo))] = vo[:N]
# light compression on the voice (brisk news read)
pk = np.max(np.abs(voice)) + 1e-9; voice = voice / pk
voice = np.sign(voice) * (1 - np.exp(-2.2 * np.abs(voice))) / (1 - np.exp(-2.2))
rms = np.sqrt(lowpass(voice ** 2, int(0.05 * SR)))
envv = np.clip(rms / (np.percentile(rms[rms > 1e-4], 90) + 1e-9), 0, 1)
duck = np.zeros(N); y = 0.0
for i in range(0, N, 240):
    v = envv[i]; y = y + (v - y) * (0.6 if v > y else 0.04); duck[i:i + 240] = y
voice *= 0.89
sfx = sfx / (np.max(np.abs(sfx)) + 1e-9) * 0.34
music = music / (np.sqrt(np.mean(music[music != 0] ** 2)) + 1e-9) * 10 ** (-24 / 20)
mix = voice + music * (1 - 0.45 * duck) + sfx * (1 - 0.3 * duck)
mix = mix[: int(DUR * SR)]
fade = int(0.4 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.89
sf.write(out_path, mix.astype(np.float32), SR)
print(f"mix {len(mix)/SR:.2f}s · silences {[(round(a,2), round(b,2)) for a, b in silences]} · verdict {verdict_t:.2f}s -> {out_path}")
