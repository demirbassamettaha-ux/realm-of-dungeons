"""ZİNDAN GİRİŞLERİ: kullanıcının kaya, kiriş ve taş resimlerinden kurulan mağara ağızları. python3 araclar/ciz/girisler.py -> g/giris.webp"""
import sys, os, json, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import paket
from PIL import Image
G = paket.KOK + '/site/g/'; Z = 1.6; R = np.random.default_rng(5)
D = json.load(open(paket.KOK + '/site/veri/parcalar.json')); AT = {}
D['p'].update({k: v for k, v in json.load(open(paket.KOK + '/araclar/kaynak/isaret_yer.json')).items()})  # asıl atlaslardaki yerleri
def parca(ad):
    d, x, y, w, h, *_k, z = D['p'][ad]
    if d not in AT: AT[d] = np.array(Image.open(G + d + '.webp').convert('RGBA')).astype(np.float32) / 255
    q = AT[d][y:y + h, x:x + w].copy(); q[..., :3] *= q[..., 3:]; return q, z
def koy(T, ad, cx, cy, s=1, a=0, ters=0, isik=1.0):  # cx, cy: dünya birimi (sol üst köşeden)
    q, z = parca(ad); q = q[:, ::-1] if ters else q; h, w = q.shape[:2]; k = s * Z / z; c, n = np.cos(a) * k, np.sin(a) * k; M = np.float32([[c, -n, cx * Z - c * w / 2 + n * h / 2], [n, c, cy * Z - n * w / 2 - c * h / 2]]); o = cv2.warpAffine(cv2.GaussianBlur(q, (0, 0), max(.01, .42 / k)) if k < .8 else q, M, T.shape[1::-1], flags=cv2.INTER_LINEAR); o[..., :3] *= isik; T[:] = T * (1 - o[..., 3:]) + o
def agiz(T, cx, y1, w, h, r=(.010, .010, .016)):  # karanlık ağız
    H, W = T.shape[:2]; y, x = np.mgrid[0:H, 0:W] / Z; u = (x - cx) / (w / 2); v = (y1 - y) / h; d = np.where(v < .5, np.abs(u), np.hypot(u, (v - .5) * 2)); a = np.clip((1.06 - d) / .1, 0, 1) * (y < y1 + 6); a = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 2)[..., None]; k = (np.clip(1 - v, 0, 1) ** 2 * .05)[..., None]; T[:] = T * (1 - a) + np.dstack([np.ones_like(a) * (np.float32(r) + k * np.float32([.9, .8, .8])), np.ones_like(a)]) * a
def karla(T, kal=26, g=1.0):  # yukarı bakan yüzeylere kar yağar
    a = T[..., 3]; l = cv2.GaussianBlur(T[..., :3].mean(2), (0, 0), 1.2); gy = cv2.Sobel(cv2.GaussianBlur(l, (0, 0), 3), cv2.CV_32F, 0, 1); ust = np.clip(1 - np.cumsum(a > .5, 0) / (kal * Z + kal * .55 * Z * np.sin(np.arange(a.shape[1]) / 23) ** 2), 0, 1) ** .7
    m = np.clip(ust * 1.7 + np.clip(-gy * 5 + l * 1.6 - .42, 0, 1) * .75 * g, 0, 1) * (l > .03) * a; kr = np.float32([.80, .88, .98]) * (.72 + l[..., None] * .7); T[..., :3] = T[..., :3] * (1 - m[..., None]) + (kr * a[..., None]).clip(0, 1) * m[..., None]
def karli(ad):  # karlı ağaç ve kaya
    q, z = parca(ad); a = q[..., 3]; al = cv2.GaussianBlur(a, (0, 0), 1); l = q[..., :3].max(2) / np.maximum(a, .05); l2 = cv2.GaussianBlur(l * a, (0, 0), 2.2) / np.maximum(cv2.GaussianBlur(a, (0, 0), 2.2), .05); dik = np.clip(cv2.GaussianBlur(np.roll(al, 5, 0) * 1. - np.roll(al, -5, 0), (0, 0), 1.2) * -1.4, 0, 1); par = np.clip((l2 - .30) / .20, 0, 1); m = np.clip(par * .85 + dik * .7, 0, 1) * a; m *= np.clip((q.shape[0] - np.arange(q.shape[0])) / (.12 * q.shape[0]), .25, 1)[:, None]; kr = np.float32([.82, .90, 1.0]) * (.62 + .55 * l2[..., None]); o = q.copy(); o[..., :3] = q[..., :3] * (1 - m[..., None]) * np.float32([.8, .9, 1.05]) + (kr * a[..., None]).clip(0, 1) * m[..., None]; return o
def magara(kiris=0, renk=None, kar=0):
    T = np.zeros((int(560 * Z), int(900 * Z), 4), np.float32); cx, y1 = 450, 540
    for x, y, s, a, t in [(330, 150, 1.05, -.28, 0), (590, 150, 1.05, .3, 1), (455, 105, .95, .02, 0), (175, 290, 1.0, -.62, 1), (735, 290, 1.0, .62, 0), (120, 420, .95, -.5, 0), (785, 420, .95, .5, 1), (260, 250, .95, -.5, 1), (650, 250, .95, .5, 0), (455, 190, 1.05, 0, 1)]: koy(T, 'nkaya1', x, y, s, a, t, .58)
    agiz(T, cx, y1, 350, 335)
    for x, y, s, a, t in [(262, 330, .86, -1.12, 1), (648, 330, .86, 1.12, 0), (330, 215, .8, -.62, 0), (578, 215, .8, .62, 1), (452, 172, .84, .02, 0), (215, 470, .78, -.95, 0), (692, 470, .78, .95, 1), (150, 400, .7, -.5, 1), (762, 400, .7, .5, 0)]: koy(T, 'nkaya1', x, y, s, a, t, .95)
    koy(T, 'nkaya1', 140, 500, .68, 0, 0); koy(T, 'nkaya1', 772, 503, .66, 0, 1)
    if kiris:
        for t in (0, 1):
            q, z = parca('nkafes'); w = q.shape[1]; q = q.copy(); q[int(q.shape[0] * .16):, int(w * .56):] = 0; D['p']['_k'] = [f'_{t}', 0, 0, q.shape[1], q.shape[0], 0, 0, z]; AT[f'_{t}'] = np.dstack([q[..., :3] / np.maximum(q[..., 3:], .01), q[..., 3]]); koy(T, '_k', 412 if not t else 488, 372, .98, 0, t)
    if renk is not None: l = T[..., :3].mean(2, keepdims=True); T[..., :3] = (l * .55 + T[..., :3] * .45) * np.float32(renk)
    if kar: karla(T)
    T *= np.clip((T.shape[0] - np.arange(T.shape[0])) / (26 * Z), 0, 1)[:, None, None]; return T
def yazat(at, L, W):  # L: ad -> (resim, x0, y1, ölçek)
    P = []
    for ad, (q, x0, y1, z) in L.items(): yy, xx = np.nonzero(q[..., 3] > .01); X, Y = xx.min(), yy.min(); c = q[Y:yy.max() + 1, X:xx.max() + 1]; P.append({'c': np.pad(c, ((2, 2), (2, 2), (0, 0))), 'ad': ad, 'x0': x0 + (X - 2) / z, 'y1': y1 - (Y - 2) / z, 'z': z})
    W = max(W, max(p['c'].shape[1] for p in P) + 12); W = (W + 3) // 4 * 4; hh = paket.diz(P, W); S = np.zeros((hh, W, 4), np.float32)
    for k in [k for k, v in YD['p'].items() if v[0] == at]: del YD['p'][k]
    for p in P: h, w = p['c'].shape[:2]; S[p['y']:p['y'] + h, p['x']:p['x'] + w] = paket.duz(p['c']); YD['p'][p['ad']] = [at, p['x'], p['y'], w, h, round(float(p['x0']), 1), round(float(p['y1']), 1), p['z']]
    paket.yaz(at, S, 84)
if __name__ == '__main__':
    YD = json.load(open(paket.KOK + '/site/veri/parcalar.json')); T0 = np.zeros((int(330 * Z), int(230 * Z), 4), np.float32); agiz(T0, 115, 326, 200, 310); g = lambda q: (q, -q.shape[1] / 2 / Z, q.shape[0] / Z - 14, Z)
    yazat('gir1', {'girmagara': g(magara()), 'karanlik': g(T0)}, 256); yazat('gir2', {'girmaden': g(magara(1))}, 256); yazat('gir3', {'girbuz': g(magara(0, (.92, 1.04, 1.22), 1))}, 256); yazat('gir4', {'girkum': g(magara(0, (1.38, 1.08, .74)))}, 256)
    yazat('nkarli', {'k' + ad: (karli(ad), D['p'][ad][5], D['p'][ad][6], D['p'][ad][7]) for ad in ('ncam', 'ncam3', 'ncam4', 'ncams', 'nkaya1', 'nagac', 'ntabela', 'nkuyu')}, 2048)
    yazat('isaret', {ad: (parca(ad)[0], *D['p'][ad][5:8]) for ad in ('unlem', 'sandik', 'nsandik', 'nsancak')}, 512)  # her bölgede gereken parçalar tek küçük dokuda
    json.dump(YD, open(paket.KOK + '/site/veri/parcalar.json', 'w'), separators=(',', ':'))
