"""Oyun görsellerini kurar: python3 araclar/ciz/paket.py [kar] [kale] [kasaba]
kar  = karakterler (kesim.py)  -> g/kar.webp, g/karn.webp
kale = çevre (cevre.py)        -> g/dun*.webp, zemin, gökyüzü
kasaba = liman ve reis (kasaba.py) -> g/kas.webp, kzemin, kgok
Hepsi site/veri/parcalar.json içine yazar."""
import sys, os, json, numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__)); import kesim
KOK = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); H = KOK + '/araclar/kaynak'; G = KOK + '/site/g'; J = KOK + '/site/veri/parcalar.json'
def duz(c):  # çarpılı alfadan düz renge; saydam yerler komşu rengi alır (kenarda koyu çizgi kalmaz)
    a = c[..., 3:4]; rgb = np.where(a > .01, c[..., :3] / np.maximum(a, .01), 0); w = (a > .03).astype(np.float32)
    for r in (2, 5, 12): b = cv2.GaussianBlur(rgb * w, (0, 0), r); s = cv2.GaussianBlur(w, (0, 0), r)[..., None]; y = (w[..., 0] < .5) & (s[..., 0] > .002); rgb[y] = b[y] / s[y]; w[y] = 1
    return np.concatenate([rgb.clip(0, 1), a], 2)
def diz(L, W):  # en alçak yere yerleştirir (ufuk çizgisi); birkaç sıralama dener, en kısasını seçer
    en = None
    for f in (lambda q: -q[0], lambda q: -q[1], lambda q: -q[0] * q[1], lambda q: -max(q), lambda q: -q[0] * 2 - q[1], lambda q: -q[0] - q[1] * 2):
        u = np.zeros(W // 4 + 1, int); enb = 0; yer = {}
        for i in sorted(range(len(L)), key=lambda i: f(L[i]['c'].shape[:2])):
            h, w = L[i]['c'].shape[0] + 4, (L[i]['c'].shape[1] + 7) // 4; y, x = min((u[x:x + w].max(), x) for x in range(0, W // 4 - w + 1)); yer[i] = (x * 4 + 2, int(y) + 2); u[x:x + w] = y + h; enb = max(enb, int(y) + h)
        if en is None or enb < en[0]: en = (enb, yer)
    for i, (x, y) in en[1].items(): L[i]['x'], L[i]['y'] = x, y
    return (en[0] + 3) // 4 * 4
def yaz(ad, a, k=88):
    Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA' if a.shape[2] == 4 else 'RGB').save(f'{G}/{ad}.webp', quality=k, alpha_quality=95, method=6); print(ad, a.shape[1], 'x', a.shape[0], os.path.getsize(f'{G}/{ad}.webp') // 1024, 'KB')
def kar(P):
    L = []; dis = 2.4
    for ad, o, x0, y1, z in list(kesim.parcalar(H)) + [('sv_pelerin', kesim.pelerin(H), -16, 0, 3)]:
        a = o[..., 3]; n = kesim.kabartma(a, 20 if ad.startswith('gu') else 13); c = o[..., :3] / np.maximum(a, .05)[..., None]; mx, mn = c.max(2), c.min(2); b = np.where((mx - mn < .16) & (mx > .45), .16, .04) * (not ad.endswith(('kafa', 'pelerin')))
        if ad == 'is_kafa': b = np.where((c[..., 0] > .72) & (c[..., 1] < .38), .95, b)
        if ad == 'gu_kafa': b = np.where((c[..., 0] > .92) & (c[..., 1] > .62) & (c[..., 2] < .45), .95, b)
        if ad == 'sv_pelerin': n[:] = .5
        L.append({'ad': ad, 'c': o, 'n': np.dstack([n, b]), 'x0': x0, 'y1': y1, 'z': z})
        if ad == 'sv_pelerin': continue
        R = int(np.ceil(dis)); k = cv2.dilate(np.pad(a, 0), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * R + 1, 2 * R + 1))); k = cv2.GaussianBlur(k, (0, 0), .7); k = k[:k.shape[0] // 2 * 2, :k.shape[1] // 2 * 2]; k = cv2.resize(k, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); L.append({'ad': ad + '_k', 'c': np.dstack([k, k, k, k]), 'n': np.full((*k.shape, 3), .5, np.float32) * [1, 1, 0], 'x0': x0, 'y1': y1, 'z': z / 2})
    W = 2048; B = diz(L, W); S = np.zeros((B, W, 4), np.float32); N = np.full((B, W, 3), .5, np.float32); N[..., 2] = 0
    for k in [k for k in P if k[:3] in ('sv_', 'is_', 'gu_', 'at_')]: del P[k]
    for q in L: h, w = q['c'].shape[:2]; y, x = q['y'], q['x']; S[y:y + h, x:x + w] = duz(q['c']); N[y:y + h, x:x + w] = q['n']; P[q['ad']] = ['kar', x, y, w, h, round(float(q['x0']), 2), round(float(q['y1']), 2), q['z']]
    yaz('kar', S, 90); yaz('karn', N, 90)
def simge():  # arayüz simgeleri aynı çizimlerden
    Q = {a: o for a, o, *_ in kesim.parcalar(H, 6)}
    for ad, k, aci in (('s_yuz', 'sv_kafa', 0), ('s_vur', 'sv_kilic', -42), ('s_kalkan', 'sv_kalkan', 0)):
        o = Q[k]; h, w = o.shape[:2]; n = int(np.hypot(h, w)) + 30; M = cv2.getRotationMatrix2D((w / 2, h / 2), aci, 1); M[:, 2] += [(n - w) / 2, (n - h) / 2]; o = cv2.warpAffine(o, M, (n, n), flags=cv2.INTER_CUBIC).clip(0, 1)
        k = cv2.GaussianBlur(cv2.dilate(o[..., 3], cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))), (0, 0), 1.2); o = np.dstack([o[..., :3], np.maximum(o[..., 3], k)]); ys, xs = np.nonzero(o[..., 3] > .1); o = o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        im = Image.fromarray((duz(o).clip(0, 1) * 255).astype(np.uint8), 'RGBA'); im.thumbnail((176, 176), Image.LANCZOS); im.save(f'{G}/s/{ad}.webp', quality=92, method=6)
if __name__ == '__main__':
    A = sys.argv[1:] or ['kar', 'kale', 'kasaba']; D = json.load(open(J))
    if 'kar' in A: kar(D['p']); simge()
    if 'kale' in A: import cevre; cevre.kur(D, H, yaz, duz, diz)
    if 'kasaba' in A: import kasaba; kasaba.kur(D, H, yaz, duz, diz, G)
    json.dump(D, open(J, 'w'), separators=(',', ':'))
