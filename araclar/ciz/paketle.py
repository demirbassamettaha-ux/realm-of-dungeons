"""Ham parçaları oyuna koyar: python3 araclar/ciz/paketle.py <ham klasör>
Yarıya indirir, iç ve dış çizgileri ekler, atlaslara dizer: site/g/*.webp ve site/veri/parcalar.json"""
import sys, json, glob, os
import numpy as np
from PIL import Image, ImageFilter
HAM = sys.argv[1]; KOK = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../site')); G = KOK + '/g'
os.makedirs(G + '/s', exist_ok=True); os.makedirs(KOK + '/veri', exist_ok=True)
DV = {'mesale': 150}

def oku(ad):
    j = json.load(open(f'{HAM}/{ad}.json')); r = np.fromfile(f'{HAM}/{ad}.raw', np.uint8).reshape(3, j['H'], j['W'], 4)[:, ::-1].astype(np.float32) / 255
    c, n, d = r[0].copy(), r[1].copy(), r[2]; al = c[..., 3] > .5
    b = np.round(d[..., 1] * 255); f = d[..., 0]; z = (np.where(f > .5, b - 1, b) + f) / 255 * 2 * j.get('d', 150); z = np.where(al, z, 1e4)
    # iç çizgi: önde duran parçanın arkasındaki kenar koyulaşır
    koyu = np.zeros_like(z); t = 3
    for dx, dy in [(t, 0), (-t, 0), (0, t), (0, -t), (2, 2), (-2, 2), (2, -2), (-2, -2)]:
        k = np.roll(z, (dy, dx), (0, 1)); koyu += np.clip((z - k - 3.) / 5., 0, 1) * al * (k < 9e3)
    c[..., :3] *= (1 - np.clip(koyu / 3.2, 0, 1) * (.42 if j['pis'] else .62))[..., None]
    return j, c, n

def kucult(a, ol=2):  # alfayla çarpılı ortalama
    H, W = a.shape[0] // ol * ol, a.shape[1] // ol * ol; a = a[:H, :W]
    return a.reshape(H // ol, ol, W // ol, ol, a.shape[2]).mean((1, 3))

def duz(c):  # çarpılı alfadan düz renge, boşluklara komşu rengi taşır
    a = c[..., 3:4]; rgb = np.where(a > .004, c[..., :3] / np.maximum(a, .004), 0); dol = (a[..., 0] > .02)
    for _ in range(6):
        if dol.all(): break
        t = np.zeros_like(rgb); s = np.zeros(dol.shape, np.float32)
        for dx, dy in [(1, 0), (-1, 0), (0, 1), (0, -1)]:
            m = np.roll(dol, (dy, dx), (0, 1)); t += np.roll(rgb, (dy, dx), (0, 1)) * m[..., None]; s += m
        y = (~dol) & (s > 0); rgb[y] = t[y] / s[y][:, None]; dol |= y
    return np.concatenate([rgb, a], 2)

def genis(al, r):  # yumuşak genişletilmiş gölge (dış çizgi)
    im = Image.fromarray((al * 255).astype(np.uint8)); R = int(np.ceil(r)); y, x = np.mgrid[-R:R + 1, -R:R + 1]; o = np.zeros(al.shape, np.float32); a = np.asarray(im, np.float32) / 255
    for yy, xx in zip(y.ravel(), x.ravel()):
        q = np.hypot(xx, yy)
        if q <= r: o = np.maximum(o, np.roll(a, (yy, xx), (0, 1)))
    return o

def diz(L, W, HM):  # raf dizilimi; sayfa listesi döner
    L = sorted(L, key=lambda q: -q['c'].shape[0]); S = []
    for q in L:
        h, w = q['c'].shape[0] + 4, q['c'].shape[1] + 4
        for i, s in enumerate(S + [None]):
            if s is None: s = {'r': [], 'y': 0}; S.append(s)
            ok = None
            for r in s['r']:
                for sut in r['s']:  # raftaki sütunların altına da koyar
                    if sut['w'] >= w and sut['y'] + h <= r['y'] + r['h']: ok = (sut['x'], sut['y']); sut['y'] += h; break
                if ok: break
                if h <= r['h'] and r['x'] + w <= W: ok = (r['x'], r['y']); r['s'].append({'x': r['x'], 'w': w, 'y': r['y'] + h}); r['x'] += w; break
            if not ok and s['y'] + h <= HM: s['r'].append({'y': s['y'], 'h': h, 'x': w, 's': [{'x': 0, 'w': w, 'y': s['y'] + h}]}); ok = (0, s['y']); s['y'] += h
            if ok: q['s'], q['x'], q['y'] = i, ok[0] + 2, ok[1] + 2; break
    return [s['y'] for s in S]

def yaz(ad, a, **k):
    Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA' if a.shape[2] == 4 else 'RGB').save(f'{G}/{ad}.webp', method=6, **k)
    print(ad, a.shape[1], 'x', a.shape[0], os.path.getsize(f'{G}/{ad}.webp') // 1024, 'KB')

par = {}; kar = []; dun = []
for f in sorted(glob.glob(HAM + '/*.json')):
    ad = os.path.basename(f)[:-5]; j, c, n = oku(ad); g = j['g']; k = j['k']; z = j['z']
    if g == 'kar':
        p = 8; c = np.pad(c, ((p, p), (p, p), (0, 0))); n = np.pad(n, ((p, p), (p, p), (0, 0))); n[..., 0] = np.where(n[..., 3] < .5, .5, n[..., 0]); n[..., 1] = np.where(n[..., 3] < .5, .5, n[..., 1])
        ko = genis(kucult(c)[..., 3], 3.2); ko = np.concatenate([np.ones((*ko.shape, 3), np.float32), ko[..., None]], 2)
        nn = kucult(np.concatenate([n[..., :3] * n[..., 3:4], n[..., 3:4]], 2)); m = p / (2 * z)
        kar.append({'ad': ad, 'c': kucult(c), 'n': duz(nn), 'k': [k[0] - m, k[3] + m], 'z': z})
        ko = kucult(ko[:ko.shape[0] // 2 * 2, :ko.shape[1] // 2 * 2]); kar.append({'ad': ad + '_k', 'c': ko, 'n': np.full((*ko.shape[:2], 4), .5, np.float32), 'k': [k[0] - m, k[3] + m], 'z': z / 2})
    elif g == 'dun':
        p = 6; c = np.pad(c, ((p, p), (p, p), (0, 0))); q = kucult(c); o = genis(q[..., 3], 1.6) * .9; a = q[..., 3]; q[..., :3] += np.array([.035, .035, .06]) * ((1 - a) * o)[..., None]; q[..., 3] = a + (1 - a) * o
        if ad == 'kale': H_, W_ = q.shape[:2]; yy = np.arange(H_)[:, None] / H_; xx = np.arange(W_)[None] / W_; q = q * (np.clip((1 - yy) / .13, 0, 1) ** 1.3 * np.maximum(np.clip((.86 - yy) / .02, 0, 1), np.clip(np.minimum(xx, 1 - xx) / .12, 0, 1)))[..., None]  # tepenin kenarı sise karışır
        m = p / (2 * z); dun.append({'ad': ad, 'c': q, 'k': [k[0] - m, k[3] + m], 'z': z})
    elif g == 'sim':
        q = kucult(c); p = 8; q = np.pad(q, ((p, p), (p, p), (0, 0))); o = genis(q[..., 3], 4.); a = q[..., 3]; q[..., :3] += np.array([.05, .04, .06]) * ((1 - a) * o)[..., None]; q[..., 3] = a + (1 - a) * o
        im = Image.fromarray((np.clip(duz(q), 0, 1) * 255).astype(np.uint8), 'RGBA'); im.thumbnail((176, 176), Image.LANCZOS); im.save(f'{G}/s/{ad}.webp', quality=90, method=6)
    else:  # yer dokuları: baştaki pay sondakiyle karışır, dikiş görünmez
        t = int(j['tek'] * z * 2); q = kucult(np.concatenate([c, n], 2) * 1.)[..., :4]; t //= 2; gec = np.linspace(0, 1, t)[None, :, None]; w = q.shape[1] - t; s = q[:, :w].copy(); s[:, :t] = q[:, :t] * gec + q[:, w:] * (1 - gec); q = s
        if g == 'zemi':
            h = q.shape[0] - t; gec = gec.transpose(1, 0, 2); s = q[:h].copy(); s[:t] = q[:t] * gec + q[h:] * (1 - gec); q = s; im = Image.fromarray((np.clip(q[..., :3], 0, 1) * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS); im.save(f'{G}/{ad}.webp', quality=84, method=6)
            par[ad] = {'en': w / z, 'boy': h / z}
        else:
            H_ = q.shape[0]; q = q * np.clip((H_ - np.arange(H_)) / (H_ * .38), 0, 1)[:, None, None]  # altı içteki toprağa karışır
            yaz(ad, duz(q), quality=88, alpha_quality=95); par[ad] = {'en': w / z, 'boy': q.shape[0] / z, 'ust': k[3]}
P = {}
for ad, L, W, HM in [('kar', kar, 2048, 2048), ('dun', dun, 2048, 2048)]:
    B = diz(L, W, HM); S = [np.zeros((max((h + 3) // 4 * 4, 4), W, 4), np.float32) for h in B]; N = np.full((S[0].shape[0], W, 3), .5, np.float32); N[..., 2] = 0
    for q in L:
        h, w = q['c'].shape[:2]; S[q['s']][q['y']:q['y'] + h, q['x']:q['x'] + w] = duz(q['c']); P[q['ad']] = [ad + (str(q['s']) if ad == 'dun' else ''), q['x'], q['y'], w, h, round(q['k'][0], 2), round(q['k'][1], 2), q['z']]
        if ad == 'kar': N[q['y']:q['y'] + h, q['x']:q['x'] + w] = q['n'][..., :3]
    for i, s in enumerate(S): yaz(ad + (str(i) if ad == 'dun' else ''), s, quality=88, alpha_quality=95)
    if ad == 'kar': yaz('karn', N, quality=93)
for f in glob.glob(HAM + '/arka_*.bin'):
    ad = os.path.basename(f)[5:-4]; W, H = map(int, open(f[:-3] + 'txt').read().split()); a = np.fromfile(f, np.uint8).reshape(H, W, 4)[::-1].astype(np.float32) / 255
    if ad == 'gok': yaz(ad, a[..., :3], quality=90)
    else: yaz(ad, duz(a), quality=85)
json.dump({'boy': {'kar': None}, 'doku': par, 'p': P}, open(KOK + '/veri/parcalar.json', 'w'), separators=(',', ':'))
