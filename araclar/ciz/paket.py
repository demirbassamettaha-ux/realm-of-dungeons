"""Oyun görsellerini kurar: python3 araclar/ciz/paket.py [kar] [sinif] [simge] [kasaba] [orman]
kar  = karakterler (kesim.py)  -> g/kar.webp, g/karn.webp
sinif = okçu, büyücü, suikastçı, barbar, paladin -> g/k_<kod>.webp, k_<kod>n.webp ve seçim resimleri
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
def atlas(P, ad_, PC, PEL, on, W):  # bir karakter kümesini renk + kabartma dokusuna dizer
    L = []; dis = 1.6
    for ad, o, x0, y1, z in list(kesim.parcalar(H, P=PC)) + [(k, kesim.pelerin(H, *v), -16, 0, 3) for k, v in PEL.items()]:
        a = o[..., 3]; n = kesim.kabartma(a, 20 if ad.startswith(('gk', 'ey')) else 13); c = o[..., :3] / np.maximum(a, .05)[..., None]; mx, mn = c.max(2), c.min(2); b = np.where((mx - mn < .16) & (mx > .45), .16, .04) * (not ad.endswith(('kafa', 'pelerin')))
        if ad.endswith('pelerin'): n[:] = .5
        if ad == 'ey_govde': b = np.where((c[..., 0] > .9) & (c[..., 0] - c[..., 2] > .35), .9, b)
        if ad == 'bu_kilic': b = np.where((c[..., 2] > .6) & (c[..., 2] - c[..., 0] > .25), .9, b)
        L.append({'ad': ad, 'c': o, 'n': np.dstack([n, b]), 'x0': x0, 'y1': y1, 'z': z})
        if ad.endswith('pelerin'): continue
        R = int(np.ceil(dis)); k = cv2.dilate(np.pad(a, 0), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * R + 1, 2 * R + 1))); k = cv2.GaussianBlur(k, (0, 0), .7); k = k[:k.shape[0] // 2 * 2, :k.shape[1] // 2 * 2]; k = cv2.resize(k, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); L.append({'ad': ad + '_k', 'c': np.dstack([k, k, k, k]), 'n': np.full((*k.shape, 3), .5, np.float32) * [1, 1, 0], 'x0': x0, 'y1': y1, 'z': z / 2})
    if 'iz_' in on: o = np.ones((34, 5, 4), np.float32) * [.62, .57, .48, 1]; o[:, [0, -1]] = 0; L.append({'ad': 'iz_ip', 'c': o.astype(np.float32), 'n': np.full((34, 5, 3), .5, np.float32) * [1, 1, 0], 'x0': -.8, 'y1': 10, 'z': 3.4})  # yay kirişi
    B = diz(L, W); S = np.zeros((B, W, 4), np.float32); N = np.full((B, W, 3), .5, np.float32); N[..., 2] = 0
    for k in [k for k in P if k[:3] in on]: del P[k]
    for q in L: h, w = q['c'].shape[:2]; y, x = q['y'], q['x']; S[y:y + h, x:x + w] = duz(q['c']); N[y:y + h, x:x + w] = q['n']; P[q['ad']] = [ad_, x, y, w, h, round(float(q['x0']), 2), round(float(q['y1']), 2), q['z']]
    yaz(ad_, S, 90); yaz(ad_ + 'n', N, 90)
def kar(P): atlas(P, 'kar', kesim.P, {k: v for k, v in kesim.PEL.items() if k[:2] in ('sv', 'gk')}, ('sv_', 'is_', 'gu_', 'at_', 'go_', 'gm_', 'ok_', 'gk_', 'ey_'), 2048)
def sinif(P):  # her oynanır sınıf ayrı dokudur, yalnız seçilince yüklenir
    for k, v in kesim.SINIF.items(): atlas(P, 'k_' + k, {f'{k}_{a}': q for a, q in v.items()}, {f'{k}_pelerin': kesim.PEL[f'{k}_pelerin']}, (k + '_',), 768)
def kirp(o, t=.1): ys, xs = np.nonzero(o[..., 3] > t); return o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
def cevir(o, aci): h, w = o.shape[:2]; n = int(np.hypot(h, w)) + 30; M = cv2.getRotationMatrix2D((w / 2, h / 2), aci, 1); M[:, 2] += [(n - w) / 2, (n - h) / 2]; return cv2.warpAffine(o, M, (n, n), flags=cv2.INTER_CUBIC).clip(0, 1)
def simge():  # arayüz simgeleri ve sınıf seçme resimleri aynı çizimlerden: s = savaşçı, ötekiler sınıf öneki
    Q = {a: o for a, o, *_ in kesim.parcalar(H, 6, P={a: kesim.P[a] for a in ('sv_kafa', 'sv_kilic', 'sv_kalkan')})}; Q = {('s', 'kafa'): Q['sv_kafa'], ('s', 'kilic'): Q['sv_kilic'], ('s', 'sav'): Q['sv_kalkan']}
    for k, v in kesim.SINIF.items():
        for a, o, *_ in kesim.parcalar(H, 6, P={a: q for a, q in v.items() if a in ('kafa', 'kilic', 'kalkan', 'sirt', 'kalkan')}): Q[k, a] = o
    Q['iz', 'kilic'] = Q['iz', 'kalkan']; Q['iz', 'sav'] = Q['iz', 'sirt']; Q['pa', 'sav'] = Q['pa', 'kalkan']; a = kirp(Q['bu', 'kilic']); Q['bu', 'sav'] = a[:int(a.shape[0] * .24)]
    a = kirp(Q['su', 'kafa']).copy(); a[..., :3] *= [.42, .34, .5]; Q['su', 'sav'] = a; im, a, b = kesim.ac(H, 'kf'); Q['ba', 'sav'] = np.dstack([kesim.ton(im) * a[..., None], a]).astype(np.float32)
    a = kirp(cevir(Q['su', 'kilic'], -38)); n = max(a.shape[:2]); t = np.zeros((n, n, 4), np.float32); t[(n - a.shape[0]) // 2:][:a.shape[0], (n - a.shape[1]) // 2:][:, :a.shape[1]] = a; u = t[:, ::-1]; Q['su', 'kilic'] = t + u * (1 - t[..., 3:])
    for (k, a), o in Q.items():
        if a not in ('kafa', 'kilic', 'sav'): continue
        o = cevir(o, {'kilic': 0 if k == 'su' else -42, 'sav': -30 if k in ('bu', 'iz') else 0}.get(a, 0)); r = max(kirp(o).shape[:2]) / 40
        g = cv2.GaussianBlur(cv2.dilate(o[..., 3], cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(r) * 2 + 1,) * 2)), (0, 0), 1.2); o = kirp(np.dstack([o[..., :3], np.maximum(o[..., 3], g)]))
        im = Image.fromarray((duz(o).clip(0, 1) * 255).astype(np.uint8), 'RGBA'); im.thumbnail((176, 176), Image.LANCZOS); im.save(f"{G}/s/{k}_{ {'kafa': 'yuz', 'kilic': 'vur'}.get(a, a)}.webp", quality=92, method=6)
    for k in ('kn', 'iz', 'bu', 'su', 'ba', 'pa'):  # tam boy: komşu resimden sızan kırıntılar atılır, en büyük parça kalır
        im, a, b = kesim.ac(H, k); a = np.clip((a - .28) / .45, 0, 1).astype(np.float32); n, e, st, _ = cv2.connectedComponentsWithStats((a > .3).astype(np.uint8)); m = (e == 1 + st[1:, 4].argmax()).astype(np.uint8); a = a * cv2.dilate(m, np.ones((5, 5), np.uint8))
        o = kirp(np.dstack([kesim.ton(im) * a[..., None], a]).astype(np.float32)); im = Image.fromarray((duz(o).clip(0, 1) * 255).astype(np.uint8), 'RGBA'); im.thumbnail((520, 520), Image.LANCZOS); im.save(f"{G}/s/{'s' if k == 'kn' else k}_boy.webp", quality=88, method=6)
if __name__ == '__main__':
    A = sys.argv[1:] or ['kar', 'sinif', 'kasaba', 'orman']; D = json.load(open(J))
    if 'kar' in A: kar(D['p'])
    if 'sinif' in A: sinif(D['p'])
    if 'sinif' in A or 'simge' in A: simge()
    if 'kasaba' in A: import kasaba; kasaba.kur(D, H, yaz, duz, diz, G)
    if 'orman' in A: import orman; orman.kur(D, H, yaz, duz, diz, G)
    json.dump(D, open(J, 'w'), separators=(',', ':'))
