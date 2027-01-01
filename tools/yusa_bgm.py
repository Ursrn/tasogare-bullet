#!/usr/bin/env python3
"""遊佐 玄との戦いの曲（ロック、168拍、32小節）。弦をひずませた2本の刻みと、歌うリードギターを計算で作る。
使い方: python3 tools/yusa_bgm.py 出力.wav（numpy がいる）→ ffmpeg -i 出力.wav -c:a libmp3lame -b:a 112k audio/yusa.mp3
曲は輪のようにつながる。前後に0.25秒ずつ余白を付けるので、js/music.js と同じ所で繰り返せる"""
import sys, wave
import numpy as np

SR, OUT, BPM, BARS = 96000, 32000, 168, 32
ST = 60 / BPM / 4; N = int(round(BARS * 16 * ST * OUT)) * 3; rng = np.random.default_rng(7)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
buf = lambda: np.zeros(N, np.float32)

def put(b, step, x, late=0.0):
    i = int((step * ST + late) * SR) % N; n = len(x)
    if i + n <= N: b[i:i + n] += x
    else: k = N - i; b[i:] += x[:k]; b[:n - k] += x[k:]

def eq(x, *bands, lo=None, hi=None, order=4):
    """周波数ごとの大きさだけを変える。bands: (中心, 幅オクターブ, dB)"""
    f = np.fft.rfftfreq(len(x), 1 / SR); f[0] = 1; g = np.ones_like(f)
    for c, w, d in bands: g *= 10 ** (d / 20 * np.exp(-(np.log2(f / c) / w) ** 2))
    if lo: g /= np.sqrt(1 + (lo / f) ** (2 * order))
    if hi: g /= np.sqrt(1 + (f / hi) ** (2 * order))
    return np.fft.irfft(np.fft.rfft(x) * g, len(x)).astype(np.float32)

def string(m, steps, mute=0, pick=.13, harm=26, bend=0.0, vib=0.0, slide=None, rel=.02, sus=1.0, squeal=0):
    """弦1本。倍音を足して作る。bend: 始まりの音の低さ（半音）、vib: 揺れの深さ（半音）、squeal: 人工倍音"""
    d = steps * ST; n = int((d + rel) * SR); t = np.arange(n) / SR; p = np.full(n, float(m))
    if bend: p -= bend * np.clip(1 - t / .11, 0, 1) ** 1.5
    if slide is not None: p += (slide - m) * np.clip((t - d * .6) / (d * .4), 0, 1)
    if vib: p += vib * np.sin(2 * np.pi * 5.9 * np.maximum(0, t - .16)) * np.clip((t - .16) / .25, 0, 1)
    ph = 2 * np.pi * np.cumsum(hz(p)) / SR + rng.uniform(0, 6.28); f0 = hz(m); x = np.zeros(n)
    for k in range(1, harm + 1):
        if f0 * k > 11000: break
        a = np.sin(np.pi * k * pick) / k ** (1.05 if not mute else 1.5)
        if squeal: a *= 2.6 if k in (5, 6, 7) else .25
        dec = (16 + 5 * k) if mute else (.5 + .16 * k) / sus
        x += a * np.exp(-t * dec) * np.sin(k * ph * (1 + 2e-5 * k * k) if k < 9 else k * ph)
    x *= np.clip(t / .0015, 0, 1) * np.clip((d + rel - t) / rel, 0, 1)
    q = int(.006 * SR); x[:q] += rng.normal(0, .35 if not mute else .22, q) * np.linspace(1, 0, q)  # 弦をはじく音
    return x.astype(np.float32)

# ---- 譜面。(刻み, 根音からの半音, 長さ, 手で押さえる) ----
E = 40
RA = [(0, 0, 2, 0), (2, 0, 1, 1), (3, 0, 1, 1), (4, 3, 2, 0), (6, 0, 1, 1), (7, 0, 1, 1), (8, 5, 2, 0), (10, 0, 1, 1), (11, 6, 1, 0), (12, 5, 2, 0), (14, 3, 2, 0)]
RB = [(0, 0, 2, 0), (2, 0, 1, 1), (3, 0, 1, 1), (4, 3, 2, 0), (6, 0, 1, 1), (7, 0, 1, 1), (8, 10, 3, 0), (11, 7, 3, 0), (14, 8, 2, 0)]
RC = [(0, 0, 1, 1), (1, 0, 1, 1), (2, 0, 1, 1), (3, 12, 1, 0), (4, 0, 1, 1), (5, 0, 1, 1), (6, 10, 2, 0), (8, 0, 1, 1), (9, 0, 1, 1), (10, 7, 2, 0), (12, 8, 2, 0), (14, 11, 2, 0)]
HT = [(0, 0, 3, 0), (3, 0, 1, 1), (4, 0, 1, 1), (6, 0, 1, 1), (7, 1, 3, 0), (10, 0, 1, 1), (11, 0, 1, 1), (12, 3, 2, 0), (14, 1, 2, 0)]
rhy = []
for b in range(8): rhy += [(b * 16 + s, E + d, l, m) for s, d, l, m in (RC if b % 4 == 3 else RB if b % 2 else RA)]
CH_B = [48, 50, 47, 40, 48, 50, 43, 47]
for b, r in enumerate(CH_B): rhy += [((8 + b) * 16 + s, r, l, m) for s, l, m in [(0, 3, 0), (3, 1, 1), (4, 1, 1), (5, 1, 1), (6, 2, 0), (8, 2, 1), (10, 2, 0), (12, 1, 1), (13, 1, 1), (14, 2, 0)]]
for b, r in enumerate([40, 40, 43, 45, 40, 40, 48, 47]): rhy += [((16 + b) * 16 + s, r + d, l, m) for s, d, l, m in HT]
CH_D = [45, 50, 43, 48, 45, 47, 40, 47]
for b, r in enumerate(CH_D): rhy += [((24 + b) * 16 + s, r, l, m) for s, l, m in ([(0, 4, 0), (4, 1, 1), (5, 1, 1), (6, 2, 0), (8, 2, 1), (10, 1, 1), (11, 1, 1), (12, 4, 0)] if b < 6 else [(0, 6, 0), (6, 6, 0), (12, 4, 0)] if b == 6 else [(s, 1, 1) for s in range(8)] + [(8, 2, 0), (10, 2, 0), (12, 4, 0)])]

# リード。(刻み, 音, 長さ, 持ち上げ, 揺れ)
lead = [(56, 76, 1), (57, 79, 1), (58, 81, 1), (59, 82, 1), (60, 83, 3, 1, .3)]
lead += [(64 + s, *q) for s, *q in [(0, 88, 6, 2, .35), (6, 86, 2), (8, 83, 2), (10, 86, 2), (12, 82, 1), (13, 81, 1), (14, 79, 2), (16, 81, 3, 2), (19, 79, 1), (20, 76, 6, 0, .35), (28, 74, 1), (29, 76, 1), (30, 79, 2), (32, 81, 3, 1), (35, 82, 1), (36, 83, 4, 1, .3), (40, 86, 3, 2), (43, 83, 3), (46, 81, 2), (48, 79, 1), (49, 81, 1), (50, 82, 1), (51, 83, 1), (52, 86, 1), (53, 83, 1), (54, 86, 1), (55, 88, 1), (56, 91, 8, 2, .45)]]
tune = [(0, 76, 3), (3, 79, 3), (6, 83, 2), (8, 81, 4, 2), (12, 79, 4, 0, .25), (16, 78, 3), (19, 81, 3), (22, 86, 6, 2, .35), (28, 83, 2), (30, 81, 2), (32, 83, 6, 1, .35), (38, 81, 2), (40, 78, 4), (44, 74, 4), (48, 76, 10, 2, .4), (58, 79, 2), (60, 81, 2), (62, 83, 2), (64, 84, 6, 1, .35), (70, 83, 2), (72, 79, 4), (76, 76, 4), (80, 86, 6, 2, .35), (86, 88, 2), (88, 86, 4), (92, 81, 4), (96, 83, 3), (99, 86, 3), (102, 91, 6, 1, .4), (108, 90, 2), (110, 88, 2), (112, 87, 8, 1, .5), (120, 83, 2), (122, 84, 1), (123, 86, 1), (124, 87, 1), (125, 90, 1), (126, 93, 1), (127, 95, 1)]
lead += [(128 + s, *q) for s, *q in tune]
# 中休み：低い刻みに、短い合いの手で答える
lick = [[(4, 88, 4, 2, .4), (9, 86, 1), (10, 83, 1), (11, 82, 1), (12, 81, 1), (13, 79, 1), (14, 76, 2)], [(20, 76, 1), (21, 79, 1), (22, 81, 1), (23, 82, 1), (24, 83, 2), (26, 86, 2), (28, 88, 4, 2, .5)], [(36, 91, 3, 2), (39, 88, 1), (40, 86, 3, 0, .3), (44, 83, 2), (46, 86, 2)], [(48, 84, 2), (50, 81, 2), (52, 88, 8, 2, .5)]]
for p, hi in ((256, 0), (320, 0)): lead += [(p + s, *q) for g in lick for s, *q in g if p == 256 or s < 32]
lead += [(320 + s, *q) for s, *q in [(32, 84, 2), (34, 88, 2), (36, 91, 4, 1, .3), (40, 88, 2), (42, 84, 2), (44, 79, 4), (48, 83, 2), (50, 87, 2), (52, 90, 4, 1, .4)]] + [(376 + i, n, 1) for i, n in enumerate([83, 84, 87, 88, 90, 93, 95, 96])]
duo = list((s, *q) for s, *q in lead if 128 <= s < 256 and (s < 176 or s >= 192))
# 最後の8小節：五度ずつ巡る和音を、2本で駆け上がる
TR = [[69, 72, 76, 81, 84, 88], [69, 74, 78, 81, 86, 90], [71, 74, 79, 83, 86, 91], [72, 76, 79, 84, 88, 91], [72, 78, 81, 84, 90, 93]]; UP = [0, 1, 2, 3, 4, 5, 4, 3, 2, 3, 4, 5, 4, 3, 2, 1]; run = []
for b, c in enumerate(TR): run += [(384 + b * 16 + i, c[j], 1) for i, j in enumerate(UP)]
run += [(464 + i, n, 1) for i, n in enumerate([95, 93, 90, 87, 93, 90, 87, 84, 90, 87, 84, 83, 87, 88, 90, 93])]
lead += run + [(480, 95, 4, 1, .4), (484, 91, 3), (487, 90, 1), (488, 88, 12, 2, .55)] + [(500 + i, n, 1) for i, n in enumerate([76, 79, 81, 82, 83, 86, 87, 88, 90, 91, 93, 95])]
SC = [0, 2, 3, 5, 7, 9, 10] # ハモリは、ト長調の中で3度下
G = [n for n in range(50, 110) if (n - 4) % 12 in (0, 2, 3, 5, 7, 8, 10)]
def under(n):
    k = min(range(len(G)), key=lambda i: abs(G[i] - n)); return G[k - 2]
def low(c, j): return c[j - 1] if j else c[2] - 12
harm = [(s, under(n), *q) for s, n, *q in duo if s >= 192 or s < 176]
for b, c in enumerate(TR): harm += [(384 + b * 16 + i, low(c, j), 1) for i, j in enumerate(UP)]
harm += [(480, 91, 4, 1, .4), (484, 88, 3), (487, 87, 1), (488, 83, 12, 2, .5)]

def amp(x, drive, bias=.12):
    x = eq(x, (900, 1.1, 5), lo=130, order=2); x = x / (np.sqrt(np.mean(x ** 2)) * 4 + 1e-9); y = np.tanh(drive * x + bias) - np.tanh(bias); return np.tanh(1.6 * y)
def cab(x, bright=0): return eq(x, (115, .6, 4), (380, .8, -1), (2600, .8, 5 + bright), (4200, .5, 2), lo=75, hi=5200 + 500 * bright, order=3)

def guitars():
    side = []
    for k in (0, 1):
        b = buf()
        for s, r, l, m in rhy:
            dt = rng.normal(0, .0025) + (.006 if k else 0); cents = (.05 if k else -.04) + rng.normal(0, .015)
            for iv, v in ((0, 1), (7, .85), (12, .6)):
                if m and iv == 12: continue
                put(b, s, v * string(r + iv + cents, l * (.8 if m else .97), m, pick=.11 if k else .15), max(0, dt))
        side.append(cab(amp(b, 9 if k else 11), -1 if k else 0))
    def solo(L, det, pan):
        b = buf()
        for q in L:
            s, n, l, bd, v = (*q, 0, 0)[:5] if len(q) < 5 else q; put(b, s, string(n + det, l * .99, bend=bd, vib=v, sus=3, pick=.2, rel=.012), max(0, rng.normal(.002, .002)))
        return eq(amp(b, 12, .2), (1100, .9, 4), (2800, .6, 4), lo=180, hi=5600, order=3)
    squ = buf()
    for s in (16 * 17 + 14, 16 * 21 + 14, 16 * 7 + 14): put(squ, s, string(64, 3, squeal=1, vib=.8, sus=2, rel=.08))
    return side, solo(lead, 0, 0) + .5 * cab(amp(squ, 9), 2), solo(harm, .06, 0)

def rhythm():
    bass, kick, sn, hat, cr = buf(), buf(), buf(), buf(), buf()
    for s, r, l, m in rhy:
        n = r - 12 if r >= 40 else r; n += 12 if n < 28 else 0; x = string(n, l * .95, 0, pick=.2, harm=14); put(bass, s, x)
    t = np.arange(int(.32 * SR)) / SR; K = np.sin(2 * np.pi * (52 * t + 9 * (1 - np.exp(-t * 38)) / 2.4)) * np.exp(-t * 13) + .5 * np.exp(-t * 420) * rng.normal(0, 1, len(t))
    t = np.arange(int(.34 * SR)) / SR; w = rng.normal(0, 1, len(t)); S = .9 * np.sin(2 * np.pi * (195 * t + 1.2 * (1 - np.exp(-t * 60)))) * np.exp(-t * 24) + .75 * w * np.exp(-t * 19) + .22 * w * np.exp(-t * 8)
    def metal(d, dec, seed):
        q = np.arange(int(d * SR)) / SR; r = np.random.default_rng(seed); x = sum(np.sign(np.sin(2 * np.pi * f * q + r.uniform(0, 6))) for f in (3170, 4130, 5290, 6420, 7810, 9230)) * .12 + r.normal(0, .8, len(q)); return (x * np.exp(-q * dec)).astype(np.float32)
    HC, HO, CR, RI = metal(.07, 60, 1), metal(.3, 11, 2), metal(2.4, 2.1, 3), metal(.5, 7, 4)
    def tom(f): q = np.arange(int(.3 * SR)) / SR; return (np.sin(2 * np.pi * (f * q + .9 * (1 - np.exp(-q * 30)))) * np.exp(-q * 10)).astype(np.float32)
    for b in range(BARS):
        o, half, solo, fill = b * 16, 16 <= b < 24, b >= 24, b % 8 == 7
        if half: ks = [0, 3, 7, 10, 11]; ss = [8]
        elif solo: ks = list(range(0, 16, 1)) if b in (29, 31) else [0, 2, 3, 6, 7, 8, 10, 11, 14, 15]; ss = [4, 12]
        elif b >= 8: ks = [0, 3, 6, 8, 10, 11, 14]; ss = [4, 12]
        else: ks = [0, 2, 3, 6, 7, 10, 11, 14] if b > 1 else [0, 2, 3, 8, 10, 11]; ss = [4, 12]
        for s in ks: put(kick, o + s, K.astype(np.float32) * (1 if s % 4 == 0 else .82))
        for s in ss: put(sn, o + s, S.astype(np.float32))
        if fill:
            for i, s in enumerate(range(8, 16)): put(sn, o + s, (S * (.35 + .07 * i)).astype(np.float32)) if s % 4 < 2 else put(kick, o + s, tom([190, 160, 130, 105][(s // 2) % 4]) * .9)
        elif b % 4 == 3: [put(sn, o + s, (S * v).astype(np.float32)) for s, v in ((14, .5), (15, .6))]
        for s in range(0, 16, 4 if half or solo else 2): put(hat, o + s, (RI * .9 if half or solo or b >= 8 else HO * .8 if s % 8 == 6 else HC) * (1 if s % 4 == 0 else .7))
        if b % 4 == 0 or b in (6, 22, 30): put(cr, o, CR)
        if solo and b % 2: put(cr, o + 8, CR * .6)
    bass = eq(np.tanh(3 * eq(bass, lo=38, hi=2500)) , (90, .8, 4), (900, .8, 3), hi=3200); return bass, eq(kick, (60, .5, 4), (350, .7, -5), (3500, .8, 4), lo=35), eq(sn, (200, .5, 3), (4500, 1, 4), lo=120), eq(hat, lo=5500), eq(cr, lo=3200)

def space(x, sec, seed):
    q = np.arange(int(sec * 2 * SR)) / SR; h = np.zeros(N, np.float32); r = np.random.default_rng(seed); i = r.normal(0, 1, len(q)) * np.exp(-q * 6.9 / sec) * np.clip(q / .004, 0, 1); h[:len(i)] = i / np.sqrt(np.sum(i ** 2)); return np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(h), N).astype(np.float32)
lvl = lambda x, db: x * (10 ** (db / 20) / (np.sqrt(np.mean(x[np.abs(x) > 1e-3 * np.max(np.abs(x))] ** 2)) + 1e-9))

def main(path):
    (gl, gr), ld, hm = guitars(); bass, kick, sn, hat, cr = rhythm()
    gl, gr = lvl(gl, -19), lvl(gr, -19); ld, hm = lvl(ld, -16.5), lvl(hm, -19.5); bass = lvl(bass, -19.5); kick *= .34 / np.max(np.abs(kick)) * 1.5; sn *= .5 / np.max(np.abs(sn)); hat *= .1 / np.max(np.abs(hat)); cr *= .17 / np.max(np.abs(cr))
    d = int(3 * ST * SR); e1, e2 = np.roll(ld, d) * .2, np.roll(ld, 2 * d) * .11; wet = ld * .5 + hm * .4 + sn * .55; mid = bass + kick + sn
    duck = 1 - .22 * np.clip(np.abs(ld) / .18, 0, 1); duck = eq(duck, hi=6, order=1) # 主役が鳴る間、刻みを少し下げる
    i = int(56 * ST * SR); duck[:i] *= 1.45 # 主役が入るまでは、刻みを前に出す
    L = mid + (gl * .95 + gr * .22) * duck + ld * .78 + hm * .3 + hat * 1.1 + cr * .8 + e1 * 1.2 + e2 * .3 + space(wet, 1.1, 1) * .17
    R = mid + (gr * .95 + gl * .22) * duck + ld * .78 + hm * 1 + hat * .7 + cr * 1.1 + e1 * .3 + e2 * 1.2 + space(wet, 1.1, 2) * .17
    o = np.stack([L, R]); o = o / np.percentile(np.abs(o), 99.9) * .95; o = np.tanh(o * .9)
    o = np.stack([eq(x, (330, .8, 3), (1100, .8, -3.5), (5200, 1, 4), (9500, .7, 5), hi=14500, order=8)[::3] for x in o]); m = OUT // 4; o = np.concatenate([o[:, -m:], o, o[:, :m]], 1); o = o / np.max(np.abs(o)) * .5
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(OUT); w.writeframes((o.T * 32767).astype('<i2').tobytes())
if __name__ == '__main__': main(sys.argv[1])
