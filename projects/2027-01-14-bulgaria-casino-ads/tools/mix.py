"""Synthesised keynote score + UI sound effects, ducked under the voiceover. numpy only.

usage: python mix.py <events.json> <voiceover.wav> <out mix.wav>
events.json comes from tools/events.mjs: {dur, scenes:[{k,t0,t1}], events:[{t,type,dur?}]}
Score: C-minor tuned mallets + pad + low pulse, one mood per scene (drain = tense pulse,
freeze = digital silence, refill = major lift, ending = subtractive to one chord).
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
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR


TR = 5  # whole score up a fourth: A minor -> D minor


def hz(m):  # midi -> Hz
    return 440.0 * 2 ** ((m + TR - 69) / 12)


def lowpass(x, k):  # crude moving-average low-pass, k samples
    if k <= 1:
        return x
    c = np.cumsum(np.insert(x, 0, 0.0))
    y = (c[k:] - c[:-k]) / k
    return np.concatenate([np.full(k - 1, y[0] if len(y) else 0.0), y])


def env(n, a, d):  # attack (s) then exponential decay time-constant d (s)
    tt = np.arange(n) / SR
    e = np.exp(-tt / d)
    na = max(1, int(a * SR))
    e[:na] *= np.linspace(0, 1, na)
    return e


def mallet(m, dur=1.2, amp=1.0, bright=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; f = hz(m)
    s = np.sin(2 * np.pi * f * tt) + 0.22 * bright * np.sin(2 * np.pi * f * 3.93 * tt) * np.exp(-tt / 0.08) + 0.06 * bright * np.sin(2 * np.pi * f * 9.2 * tt) * np.exp(-tt / 0.03)
    return amp * s * env(n, 0.004, 0.32)


def pad(ms, dur, amp=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR; s = np.zeros(n)
    for m in ms:
        for det in (-0.003, 0.0, 0.003):
            s += np.sin(2 * np.pi * hz(m) * (1 + det) * tt + rng.uniform(0, 6.28))
    s /= 3 * len(ms)
    a = np.minimum(1, tt / 1.2) * np.minimum(1, (dur - tt) / 1.0).clip(0, 1)
    return amp * s * a * (0.85 + 0.15 * np.sin(2 * np.pi * 0.2 * tt))


def place(buf, x, t, gain=1.0):
    s = int(t * SR)
    if s >= len(buf) or s + len(x) <= 0:
        return
    if s < 0:
        x, s = x[-s:], 0
    e = min(len(buf), s + len(x))
    buf[s:e] += gain * x[: e - s]


# ---------------- music ----------------
music = np.zeros(N)
BEAT = 60 / 90
S16 = BEAT / 4
AM = [57, 60, 62, 64, 67, 69, 72]                 # A minor pentatonic
moods = {  # Bulgaria's casino-ad ban, written in A minor and sung a fourth up (TR): D minor, 90 BPM. Brisk checklist walk through the ban,
    # lighter F-major steps on the three exceptions, low and patient on the unanswered letters, a lift on Google and the proposal, one resolving chord on the end card
    0: dict(pad=[45, 52, 57], pat=[3, None, 4, None, 2, None, 1, None], oct=0, pulse=True, bright=0.8),
    1: dict(pad=[41, 48, 57], pat=[0, None, 2, None, 3, None, 4, None], oct=0, pulse=True, bright=0.8),
    2: dict(pad=[45, 52, 60], pat=[1, None, 2, None, 3, None, 2, None], oct=0, pulse=True, bright=0.8),
    3: dict(pad=[38, 45, 53], pat=[2, None, 1, None, 2, None, 0, None], oct=0, pulse=True, bright=0.7),
    4: dict(pad=[40, 47, 55], pat=[4, None, 3, None, 2, None, None, None], oct=0, pulse=True, bright=0.8),
    5: dict(pad=[48, 55, 60], pat=[0, None, 2, None, 4, None, 2, None], oct=0, pulse=True, bright=0.8, major=True),
    6: dict(pad=[41, 48, 57], pat=[1, None, 3, None, 4, None, 3, None], oct=0, pulse=True, bright=0.8, major=True),
    7: dict(pad=[43, 50, 59], pat=[2, None, 4, None, 3, None, 1, None], oct=0, pulse=True, bright=0.8, major=True),
    8: dict(pad=[33, 40, 48], pat=[0, None, None, 1, 0, None, None, None], oct=-12, pulse=True, bright=0.6),
    9: dict(pad=[48, 55, 60, 64], pat=[0, None, 3, None, 4, None, 5, None], oct=0, pulse=True, bright=0.8, major=True),
    10: dict(pad=[41, 48, 57, 60], pat=[2, None, 3, None, 5, None, 4, None], oct=0, pulse=True, bright=0.8, major=True),
    11: dict(pad=[45, 52, 57, 60], pat=[2, None, 1, None, 3, None, None, None], oct=0, pulse=False, bright=0.8),
    12: dict(pad=[48, 55, 60, 64], pat=[0, None, 2, None, 4, None, 5, None], oct=0, pulse=True, bright=0.8, major=True),
    13: dict(pad=[45, 52, 57, 60], pat=[3, None, None, None, None, None, None, None], oct=0, pulse=False, bright=0.8),
}
CMAJ = [60, 62, 64, 67, 69, 72, 74]
for sc in data["scenes"]:
    k, t0, t1 = sc["k"], sc["t0"], sc["t1"]
    md = moods.get(k, moods[0])
    place(music, pad([m for m in md["pad"]], t1 - t0 + 0.8), t0, 0.16)
    scale = CMAJ if md.get("major") else AM
    t, step = t0 + 0.05, 0
    while t < t1 - 0.05:
        frac = (t - t0) / max(0.01, t1 - t0)
        pat = md["pat"]
        if md.get("additive"):
            pat = pat[: 1 + int(frac * len(pat))]
        if md.get("subtract"):
            keep = max(1, int((1 - frac) * len(pat)))
            pat = pat[:keep]
        note = pat[step % len(pat)] if pat else None
        if note is not None:
            place(music, mallet(scale[note % len(scale)] + md["oct"], 1.0, 0.11, md["bright"]), t)
        if md["pulse"] and step % 4 == 0:
            n = int(0.35 * SR); tt = np.arange(n) / SR
            place(music, 0.12 * np.sin(2 * np.pi * 73.42 * tt) * env(n, 0.01, 0.12), t)
        div = S16 * 2
        if md.get("accel"):
            div = S16 * (2 if frac < 0.4 else 1)   # divide the beat as the drain speeds up
        t += div
        step += 1

# ---------------- sound effects ----------------
sfx = np.zeros(N)
noise = lambda n: rng.uniform(-1, 1, n)


def s_tick(a=0.5):
    n = int(0.03 * SR); tt = np.arange(n) / SR
    return a * (0.6 * np.sin(2 * np.pi * 3200 * tt) + 0.4 * noise(n)) * np.exp(-tt / 0.006)


def s_pop():
    n = int(0.12 * SR); tt = np.arange(n) / SR
    f = 900 - 300 * tt / tt[-1]
    y = 0.35 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.04)
    tk = s_tick(0.25); y[: len(tk)] += tk
    return y


def s_whoosh(d=0.45):
    n = int(d * SR); tt = np.arange(n) / SR
    x = noise(n)
    lo = lowpass(x, 40); hi = x - lowpass(x, 6)
    mixk = tt / d
    y = lo * (1 - mixk) + hi * mixk * 0.6
    e = np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 2
    return 0.32 * y * e


def s_hit():
    n = int(1.4 * SR); tt = np.arange(n) / SR
    f = 72 * np.exp(-tt / 0.5) + 40
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.45)
    click = lowpass(noise(n), 8) * np.exp(-tt / 0.02)
    chord = sum(mallet(m, 1.4, 0.5, 1.0) for m in (57, 64, 69, 76))
    return 0.55 * boom + 0.25 * click + 0.18 * chord[:n]


def s_grains(d):
    n = int(d * SR); y = np.zeros(n)
    for _ in range(int(d * 38)):
        g = s_tick(rng.uniform(0.08, 0.22)); s = rng.integers(0, max(1, n - len(g)))
        y[s:s + len(g)] += g
    return y


def s_alert():
    n = int(0.32 * SR); tt = np.arange(n) / SR
    f = np.where(tt < 0.14, 880, 1175)
    return 0.12 * np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * lowpass(np.ones(n), 1) * np.exp(-((tt % 0.14) / 0.08)) * 0.8


def s_alarm(d):
    n = int(d * SR); tt = np.arange(n) / SR
    f = 110 + 30 * tt / d
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 4 * tt)) ** 2
    a = np.minimum(1, tt / 1.0) * np.minimum(1, (d - tt) / 0.6).clip(0, 1)
    return 0.10 * y * a


def s_stamp():
    n = int(0.22 * SR); tt = np.arange(n) / SR
    return 0.5 * np.sin(2 * np.pi * 85 * tt) * np.exp(-tt / 0.05) + 0.25 * lowpass(noise(n), 5) * np.exp(-tt / 0.025)


def s_drawer():
    n = int(0.4 * SR); tt = np.arange(n) / SR
    y = 0.12 * lowpass(noise(n), 12) * np.sin(np.pi * tt / 0.4)
    tk = s_tick(0.4); y[-len(tk):] += tk     # click as it lands
    return y


def s_snap():
    return mallet(76, 0.8, 0.35, 1.0) + np.pad(s_tick(0.35), (0, int(0.8 * SR) - len(s_tick(0.35))))


def s_drain():
    n = int(1.1 * SR); tt = np.arange(n) / SR
    f = 600 * np.exp(-tt / 0.4) + 120
    return 0.16 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / 1.1) + 0.6 * s_whoosh(1.1)


def s_chime():
    return mallet(76, 1.2, 0.3) + mallet(83, 1.2, 0.22)


def s_lock():
    a = s_tick(0.35); y = np.zeros(int(0.08 * SR)); y[: len(a)] += a; y[int(0.04 * SR): int(0.04 * SR) + len(a)] += a * 0.8
    return y


def s_rise(d):
    n = int(d * SR); tt = np.arange(n) / SR
    f = 220 * 2 ** (tt / d)
    return 0.08 * np.sin(2 * np.pi * np.cumsum(f) / SR) * (tt / d) ** 2 + 0.3 * s_whoosh(d) * (tt / d)


def s_chord():
    return sum(mallet(m, 3.5, 0.4, 0.8) for m in (45, 57, 64, 71, 72)) + pad([45, 52, 57, 64], 3.5, 0.5)


freeze = []
for e in data["events"]:
    ty, t = e["type"], e["t"]
    d = e.get("dur", 0.5)
    fx = {"tick": lambda: s_tick(0.45), "pop": s_pop, "whoosh": s_whoosh, "hit": s_hit, "alert": s_alert,
          "stamp": s_stamp, "drawer": s_drawer, "snap": s_snap, "drain": s_drain, "chime": s_chime,
          "lock": s_lock, "chord": s_chord,
          "grains": lambda: s_grains(d), "alarm": lambda: s_alarm(d), "rise": lambda: s_rise(d)}.get(ty)
    if ty == "freeze":
        freeze.append((t, t + d))
        continue
    if fx is None:
        continue
    place(sfx, fx(), t - 0.12 if ty == "whoosh" else t)   # whoosh starts just before the cut

# freeze: digital silence on music and sfx
for a, b in freeze:
    s, e = int(a * SR), int(b * SR)
    music[s:e] = 0
    sfx[s:e] *= 0
    fade = int(0.03 * SR)
    music[max(0, s - fade):s] *= np.linspace(1, 0, min(fade, s))
    music[e:e + fade] *= np.linspace(0, 1, len(music[e:e + fade]))

# ---------------- voice + ducking ----------------
vo, vsr = sf.read(vo_path, dtype="float32")
if vo.ndim > 1:
    vo = vo.mean(axis=1)
if vsr != SR:
    vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
voice = np.zeros(N); voice[: min(N, len(vo))] = vo[:N]
win = int(0.05 * SR)
rms = np.sqrt(lowpass(voice ** 2, win))
envv = np.clip(rms / (np.percentile(rms[rms > 1e-4], 90) + 1e-9), 0, 1)
duck = np.zeros(N); y = 0.0
step = 240
for i in range(0, N, step):  # attack fast, release ~300 ms
    v = envv[i]; y = y + (v - y) * (0.6 if v > y else 0.04)
    duck[i:i + step] = y
music_g = 1 - 0.62 * duck       # ≈ -8 dB under voice
sfx_g = 1 - 0.35 * duck         # ≈ -4 dB under voice

voice = voice / (np.max(np.abs(voice)) + 1e-9) * 0.89                 # voice peak ≈ -1 dBFS
sfx = sfx / (np.max(np.abs(sfx)) + 1e-9) * 0.36                         # sfx peak ≈ -9 dBFS
music = music / (np.sqrt(np.mean(music ** 2)) + 1e-9) * 10 ** (-27 / 20)  # music bed ≈ -27 dBFS rms
fi = int(0.5 * SR); music[:fi] *= np.linspace(0, 1, fi)
mix = voice + music * music_g + sfx * sfx_g
mix = mix[: int(DUR * SR)]
fade = int(0.5 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
peak = np.max(np.abs(mix)); mix = mix / peak * 0.89
sf.write(out_path, mix.astype(np.float32), SR)
print(f"mix {len(mix)/SR:.2f}s  music rms {20*np.log10(np.sqrt(np.mean((music*music_g)**2))+1e-9):.1f} dBFS  "
      f"sfx peak {20*np.log10(np.max(np.abs(sfx))+1e-9):.1f} dBFS  freeze {freeze} -> {out_path}")
