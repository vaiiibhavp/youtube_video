#!/usr/bin/env python3
"""Bake audio-synced lip-sync, blinks, eye movement, brows and head motion into the portrait Lottie rig.

usage:  python3 lipsync.py rig_template.json rig_geometry.json voice.(wav|mp3|m4a) output.json [--shirt 1f3a93] [--fps 30]
needs:  numpy (and ffmpeg on PATH for non-WAV audio)

The rig template is edited by layer name, so a template you've recoloured or tweaked keeps its changes.
"""
import json, sys, subprocess, wave, argparse, math, copy
import numpy as np

# ---------------- audio ----------------
def load_audio(path, sr=16000):
    if path.lower().endswith('.wav'):
        try:
            with wave.open(path) as w:
                n, ch, sw, fr = w.getnframes(), w.getnchannels(), w.getsampwidth(), w.getframerate()
                raw = w.readframes(n)
            if sw == 2:
                x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
                x = x.reshape(-1, ch).mean(1)
                if fr != sr:
                    t = np.arange(0, len(x)/fr, 1/sr); x = np.interp(t, np.arange(len(x))/fr, x)
                return x.astype(np.float32)
        except wave.Error:
            pass
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(out, np.int16).astype(np.float32) / 32768

def analyse(x, sr=16000, hop=0.01, win=0.025):
    """Per-10ms features -> mouth shape params + speech activity."""
    h, wl = int(sr*hop), int(sr*win); n = max(1, (len(x)-wl)//h + 1)
    frames = np.lib.stride_tricks.as_strided(np.pad(x, (0, wl)), (n, wl), (x.strides[0]*h, x.strides[0])).copy()
    frames *= np.hanning(wl)
    rms = np.sqrt((frames**2).mean(1) + 1e-10); db = 20*np.log10(rms)
    zcr = (np.abs(np.diff(np.sign(frames), axis=1)) > 0).mean(1)
    spec = np.abs(np.fft.rfft(frames, 512, axis=1))**2; f = np.fft.rfftfreq(512, 1/sr)
    band = lambda a, b: spec[:, (f >= a) & (f < b)].sum(1) + 1e-10
    e_low, e_f1, e_f2, e_hi = band(80, 300), band(300, 1000), band(1000, 2800), band(3500, 8000)
    tot = e_low + e_f1 + e_f2 + e_hi
    hi_ratio = e_hi / tot
    front = np.log(e_f2 / e_f1)            # high = spread vowels (ee/eh), low = rounded (oo/oh)
    peak = np.percentile(db, 97); floor = np.percentile(db, 10)
    thr = max(floor + 0.35*(peak-floor), peak - 38)
    loud = np.clip((db - thr) / (peak - thr + 1e-6), 0, 1)
    speech = loud > 0.02
    # hangover: bridge tiny gaps (<80 ms) inside words
    s = speech.copy()
    for i in range(1, n-1):
        if not s[i]:
            j = i
            while j < n and not speech[j] and j - i < 8: j += 1
            if j < n and speech[j] and i > 0 and speech[i-1] and j - i < 8: s[i:j] = True
    speech = s
    fr = front[speech & (hi_ratio < 0.3)] if (speech & (hi_ratio < 0.3)).any() else front
    lo_t, hi_t = np.percentile(fr, 25), np.percentile(fr, 75)
    # viseme per 10ms (Preston Blair / Rhubarb-style shapes)
    vis = np.full(n, 'X', dtype='<U1')
    for i in range(n):
        if not speech[i]: continue
        L = loud[i]
        if hi_ratio[i] > 0.35 and zcr[i] > 0.25: vis[i] = 'B'          # s, t, sh, ch: teeth together
        elif L < 0.12: vis[i] = 'A'                                    # m/b/p closures, very quiet
        elif front[i] < lo_t: vis[i] = 'F' if L < 0.45 else 'E'        # oo/w  vs  oh/aw
        elif front[i] > hi_t: vis[i] = 'B' if L < 0.35 else 'C'        # ee  vs eh
        else: vis[i] = 'D' if L > 0.65 else 'C'                        # aa  vs eh
    # plosive closures: sharp dips inside speech -> brief closed mouth
    for i in range(3, n-3):
        if speech[i] and db[i] < min(db[i-3], db[i+3]) - 9: vis[i] = 'A'
    return dict(n=n, hop=hop, loud=loud, speech=speech, vis=vis, db=db)

MOUTHS = ['X', 'B', 'C', 'D', 'E', 'F', 'G']
SPRITE = {'X': 'X', 'A': 'X', 'B': 'B', 'C': 'C', 'D': 'D', 'E': 'E', 'F': 'F', 'G': 'G', 'H': 'C'}
OPEN = {'X': 0, 'G': 1, 'B': 1, 'F': 1, 'C': 2, 'E': 2, 'D': 3}
def sprite_track(vis):
    v = [SPRITE[x] for x in vis]
    out = list(v)
    for k in range(1, len(v)):                      # in-between frame on big jumps (e.g. closed -> wide)
        if v[k] != v[k-1] and abs(OPEN[v[k]] - OPEN[v[k-1]]) >= 2 and k+1 < len(v) and v[k+1] == v[k]:
            out[k] = 'C' if OPEN[v[k]] == 3 or OPEN[v[k-1]] == 3 else 'B'
    return out
# shape params: (jaw drop px, mouth width scale, teeth amount) - used for openness-driven motion
SHAPES = {'X': (0, 1.00, 0), 'A': (0, 0.98, 0), 'B': (2.2, 1.04, 1), 'C': (5.0, 1.03, 1), 'D': (8.5, 1.00, 1),
          'E': (5.5, 0.92, 0.7), 'F': (3.0, 0.84, 0.4), 'G': (1.5, 1.00, 1), 'H': (5.0, 1.00, 1)}

def to_frames(a, fps):
    """10 ms features -> per-video-frame values: viseme by majority vote, loudness by mean."""
    nf = int(math.ceil(a['n']*a['hop']*fps)); per = 1/(a['hop']*fps)
    vis, loud, speech = [], np.zeros(nf), np.zeros(nf, bool)
    for k in range(nf):
        i0, i1 = int(k*per), max(int(k*per)+1, int((k+1)*per))
        seg = a['vis'][i0:i1]
        if len(seg) == 0: vis.append('X'); continue
        u, c = np.unique(seg, return_counts=True)
        # closures are short but important: keep an A if it covers >=30% of the frame
        if 'A' in u and c[list(u).index('A')] >= 0.3*len(seg) and len(seg) > 1: vis.append('A')
        else: vis.append(u[np.argmax(c)])
        loud[k] = a['loud'][i0:i1].mean(); speech[k] = a['speech'][i0:i1].mean() > 0.4
    # remove 1-frame flickers between two equal neighbours
    for k in range(1, nf-1):
        if vis[k-1] == vis[k+1] != vis[k] and vis[k] != 'A': vis[k] = vis[k-1]
    return vis, loud, speech

# ---------------- motion design ----------------
def smooth(x, a_up=0.65, a_dn=0.5):
    y = np.zeros_like(x, dtype=float); v = x[0]
    for i, t in enumerate(x):
        v += (a_up if t > v else a_dn) * (t - v); y[i] = v
    return y

def motion(vis, loud, speech, fps, seed=7):
    rng = np.random.default_rng(seed); nf = len(vis); t = np.arange(nf)/fps
    d = np.array([SHAPES[v][0] for v in vis], float); w = np.array([SHAPES[v][1] for v in vis], float)
    th = np.array([SHAPES[v][2] for v in vis], float)
    d = d * np.where(d > 0, 0.65 + 0.55*np.clip(loud, 0, 1), 1)       # louder = wider open
    d, w, th = smooth(d, 0.7, 0.55), smooth(w, 0.6, 0.6), smooth(th, 0.6, 0.6)
    # pauses
    pauses = []; k = 0
    while k < nf:
        if not speech[k]:
            j = k
            while j < nf and not speech[j]: j += 1
            if j - k >= int(0.25*fps): pauses.append((k, j))
            k = j
        else: k += 1
    # blinks: at phrase pauses + natural 2.5-5 s rhythm, never closer than 1.2 s
    blinks = []; last = -999
    cand = [p[0] + int(0.06*fps) for p in pauses if p[0] > 0]
    nxt = rng.uniform(1.0, 2.5)*fps
    while nxt < nf: cand.append(int(nxt)); nxt += rng.uniform(2.6, 5.0)*fps
    for c in sorted(cand):
        if c - last >= 1.2*fps and c < nf - 6: blinks.append(c); last = c
    blink = np.ones(nf)
    prof = [0.55, 0.06, 0.03, 0.35, 0.8]          # eyelid scale over 5 frames (~170 ms)
    for b in blinks:
        for i, v in enumerate(prof):
            if b+i < nf: blink[b+i] = min(blink[b+i], v)
    blink = np.maximum(blink, 0.03)
    # gaze: mostly at camera, glances during pauses and every 1.5-4 s while talking
    gx, gy = np.zeros(nf), np.zeros(nf); k = int(rng.uniform(0.8, 1.6)*fps)
    while k < nf:
        dur = int(rng.uniform(0.35, 0.9)*fps)
        tx, ty = rng.choice([-1, 1])*rng.uniform(1.2, 2.6), rng.uniform(-0.9, 0.7)
        if rng.random() < 0.3: tx *= 0.4; ty = rng.choice([-1, 1])*rng.uniform(0.6, 1.1)
        gx[k:k+dur], gy[k:k+dur] = tx, ty
        k += dur + int(rng.uniform(1.5, 4.0)*fps)
    for p0, p1 in pauses:                          # look away briefly while thinking
        if p1 - p0 > 0.45*fps and rng.random() < 0.6:
            s0 = p0 + int(0.1*fps); s1 = min(p1, s0 + int(0.5*fps))
            gx[s0:s1], gy[s0:s1] = rng.choice([-1, 1])*rng.uniform(1.8, 2.8), rng.uniform(-1.0, -0.3)
    gx, gy = smooth(gx, 0.75, 0.75), smooth(gy, 0.75, 0.75)          # fast saccades
    # emphasis: loudness onsets in the top range -> brow raise + small nod
    env = smooth(loud, 0.4, 0.12); onset = np.r_[0, np.diff(env)]
    emph = []; last = -999
    for i in np.argsort(-onset):
        if onset[i] <= 0.02 or env[i] < 0.45: break
        if all(abs(i - e) > 1.6*fps for e in emph): emph.append(i)
        if len(emph) > nf/(1.6*fps): break
    brow, nod = np.zeros(nf), np.zeros(nf)
    for e in emph:
        for i in range(-2, int(0.7*fps)):
            if 0 <= e+i < nf:
                a = min(1, (i+3)/4) * (1 if i < 0.45*fps else max(0, 1-(i-0.45*fps)/(0.25*fps)))
                brow[e+i] = max(brow[e+i], 3.2*a)
                nod[e+i] = max(nod[e+i], math.sin(math.pi*min(1, max(0, (i+2)/(0.55*fps)))))
    brow = smooth(brow, 0.6, 0.35)
    # head: slow idle sway + speech-driven micro motion + nods
    talk = smooth(speech.astype(float), 0.1, 0.03)
    ph = rng.uniform(0, 6, 4)
    rot = 1.3*np.sin(2*np.pi*t/6.1 + ph[0]) + talk*(0.9*np.sin(2*np.pi*t/2.3 + ph[1]) + 0.5*np.sin(2*np.pi*t/1.1 + ph[2]))
    hx = 1.2*np.sin(2*np.pi*t/7.3 + ph[3])
    hy = 1.8*nod + 0.6*talk*env
    neck_r = 0.35*rot
    breath = 0.6*(1 - np.cos(2*np.pi*t/4.2))
    return dict(vis=sprite_track(vis), d=d, w=w, th=th, blink=blink, gx=gx, gy=gy, brow=brow, rot=rot, hx=hx, hy=hy, neck_r=neck_r, breath=breath,
                n_blinks=len(blinks), n_emph=len(emph))

# ---------------- keyframing ----------------
def compress(arrs, tol):
    """keep frames where linear interpolation between kept frames would miss by > tol (any channel)."""
    n = len(arrs[0]); keep = [0]
    for i in range(1, n-1):
        a = keep[-1]
        ok = True
        for arr, tl in zip(arrs, tol):
            for j in range(a+1, i+2):
                lin = arr[a] + (arr[i+1]-arr[a])*(j-a)/(i+1-a)
                if abs(arr[j] - lin) > tl: ok = False; break
            if not ok: break
        if not ok: keep.append(i)
    keep.append(n-1); return keep

LIN = {"i": {"x": [1], "y": [1]}, "o": {"x": [0], "y": [0]}}
def anim(frames, values):
    k = []
    for f, v in zip(frames, values):
        e = {"t": int(f), "s": v if isinstance(v, list) else [v]}; e.update(copy.deepcopy(LIN)); k.append(e)
    k[-1].pop("i"); k[-1].pop("o")
    return {"a": 1, "k": k}

def bake(lot, G, M, fps):
    nf = len(M['d']); lot = copy.deepcopy(lot); lot['fr'] = fps; lot['op'] = nf
    L = {l['nm']: l for l in lot['layers']}
    for l in lot['layers']: l['op'] = nf
    P = lambda nm: L[nm]['ks']['p']['k']
    # mouth: swap photoreal mouth shapes with hold keyframes (one visible per frame)
    vis = M['vis']
    for m in MOUTHS:
        keys, prev = [], None
        for f, v in enumerate(vis):
            on = 100 if v == m else 0
            if on != prev: keys.append({"t": f, "s": [on], "h": 1}); prev = on
        L[f'mouth_{m}']['ks']['o'] = {"a": 1, "k": keys} if len(keys) > 1 else {"a": 0, "k": keys[0]['s'][0]}
    # eyes
    kb = compress([M['blink']], [0.02])
    for side in ('left', 'right'):
        for nm in (f'eye_{side}', f'eye_matte_{side}'):
            L[nm]['ks']['s'] = anim(kb, [[100, 100*M['blink'][f], 100] for f in kb])
        kg = compress([M['gx'], M['gy']], [0.08, 0.08]); ip = P(f'iris_{side}')
        L[f'iris_{side}']['ks']['p'] = anim(kg, [[ip[0] + M['gx'][f], ip[1] + M['gy'][f], 0] for f in kg])
    kbw = compress([M['brow']], [0.1])
    for side in ('left', 'right'):
        bp = P(f'brow_{side}'); L[f'brow_{side}']['ks']['p'] = anim(kbw, [[bp[0], bp[1] - M['brow'][f], 0] for f in kbw])
    # head / neck / body
    kh = compress([M['rot'], M['hx'], M['hy']], [0.05, 0.1, 0.1]); hp = P('head')
    L['head']['ks']['r'] = anim(kh, [float(M['rot'][f]) for f in kh])
    L['head']['ks']['p'] = anim(kh, [[hp[0] + M['hx'][f]*0.3, hp[1] + M['hy'][f], 0] for f in kh])
    kn = compress([M['neck_r']], [0.04]); L['neck']['ks']['r'] = anim(kn, [float(M['neck_r'][f]) for f in kn])
    kbr = compress([M['breath']], [0.03])
    L['BODY']['ks']['s'] = anim(kbr, [[100 + 0.4*M['breath'][f], 100 + M['breath'][f], 100] for f in kbr])
    # hair follows head with slight lag
    lag = np.r_[np.zeros(3), M['rot'][:-3]] - M['rot']
    khr = compress([lag], [0.05]); L['hair']['ks']['r'] = anim(khr, [float(0.4*lag[f]) for f in khr])
    return lot

def set_shirt(lot, hexcol):
    h = hexcol.lstrip('#'); rgb = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    for l in lot['layers']:
        if l['nm'] == 'shirt_color':
            for it in l['shapes'][0]['it']:
                if it['ty'] == 'fl': it['c']['k'] = rgb + [1]
    return lot

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('template'); ap.add_argument('geometry'); ap.add_argument('audio'); ap.add_argument('out')
    ap.add_argument('--fps', type=int, default=30); ap.add_argument('--shirt'); ap.add_argument('--seed', type=int, default=7)
    a = ap.parse_args()
    lot = json.load(open(a.template)); G = json.load(open(a.geometry))
    x = load_audio(a.audio); A = analyse(x); vis, loud, speech = to_frames(A, a.fps)
    M = motion(vis, loud, speech, a.fps, a.seed)
    out = bake(lot, G, M, a.fps)
    if a.shirt: out = set_shirt(out, a.shirt)
    json.dump(out, open(a.out, 'w'), separators=(',', ':'))
    json.dump({"fps": a.fps, "visemes": ''.join(vis)}, open(a.out.rsplit('.', 1)[0] + '_visemes.json', 'w'))
    u, c = np.unique(vis, return_counts=True)
    print(f"{len(vis)} frames ({len(vis)/a.fps:.1f}s) | shapes {dict(zip(u.tolist(), c.tolist()))} | blinks {M['n_blinks']} | emphasis {M['n_emph']}")
