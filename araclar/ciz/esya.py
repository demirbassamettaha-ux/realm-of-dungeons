"""EŞYALAR: kullanıcının silah resimlerinden kesilir. python3 araclar/ciz/esya.py [tür…]
-> g/e_<tür>.webp + n (elde ve yerde görünen parçalar, parcalar.json içinde e_<kod>) ve g/s/e_<tür>.webp (çanta simgeleri, 5 sütun, kare 128)
Kod = tür harfi + sıra: k1..k12 kılıç, a asa, y yay, b balta, s kalkan, h hançer. Sırayı değiştirme, kayıtlarda durur."""
import sys, os, json, math, numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import kesim, paket
H, G, J = paket.H, paket.G, paket.J; Z = 2.4; B = 4
E, HA, SI = 'esyalar', 'hancerler', 'silahlar'
def sira(f, L): return [(f, q) for q in L]
# tür: (ön ek, kutular [x,y,en,boy], oyundaki boy, tutma yeri (alttan oran))
T = {
 'kilic': ('k', sira(E, [(190,16,70,238),(322,15,74,242),(455,19,70,238),(595,14,64,230),(724,13,72,242),(864,12,70,245),(1003,14,52,244),(1128,14,85,243),(1269,15,74,243),(1414,15,62,240)]) + sira(SI, [(156,340,98,248),(1279,77,93,498)]), 97, .13),
 'asa': ('a', sira(E, [(187,267,65,221),(331,270,64,218),(459,266,66,222),(600,270,63,218),(729,267,73,222),(872,267,53,221),(1006,268,79,220),(1142,266,77,223),(1280,268,70,221),(1422,270,66,218)]) + sira(SI, [(684,280,44,312)]), 122, .70),
 'yay': ('y', sira(E, [(172,474,98,182),(323,465,99,195),(465,477,83,180),(598,480,78,181),(726,476,107,184),(863,469,106,193),(1001,477,82,180),(1124,468,98,200),(1250,472,114,195),(1399,470,123,209)]), 88, .5),
 'balta': ('b', sira(E, [(167,670,90,166),(317,671,89,166),(459,660,75,171),(589,672,69,169),(718,670,72,165),(862,670,79,168),(1000,669,107,175),(1136,674,96,169),(1279,673,86,168),(1407,675,95,170)]) + sira(SI, [(1130,189,99,198)]), 107, .31),
 'kalkan': ('s', sira(E, [(155,850,131,141),(309,843,94,162),(442,842,101,159),(584,841,103,166),(713,843,114,160),(853,842,112,165),(1000,842,112,166),(1130,841,151,163),(1297,843,92,164),(1419,843,99,163)]) + sira(SI, [(1088,393,177,199)]), 64, .5),
 'hancer': ('h', sira(HA, [(86,15,183,473),(362,18,190,476),(657,17,170,475),(951,15,180,477),(1210,20,206,466),(82,494,182,504),(344,502,221,491),(692,488,145,507),(895,494,242,507),(1226,495,208,508)]) + sira(SI, [(424,369,46,224)]), 59, .22)}
MAVI = {'k10', 'a1', 'a3', 'a9', 'b5', 'a11'}
K = {f: cv2.cvtColor(cv2.imread(f'{H}/{f}.webp'), cv2.COLOR_BGR2RGB).astype(np.float32) / 255 for f in (E, HA, SI)}
def kes(tur, kod, f, q):
    x, y, w, h = q; p = 7; I = K[f]; pay = np.pad(I, ((p, p), (p, p), (0, 0)), 'edge')[y:y + h + 2 * p, x:x + w + 2 * p]; b = B if f != HA else 2
    im = cv2.resize(pay, None, fx=b, fy=b, interpolation=cv2.INTER_CUBIC).clip(0, 1); im = np.clip(im + .45 * (im - cv2.GaussianBlur(im, (0, 0), 1.1 * b)), 0, 1)  # büyütülen resim hafif keskinleşir
    ar = (im[..., :2] @ np.array([.5, .5], np.float32)) if kod in MAVI else im.max(2); kn = np.concatenate([ar[:b * 4].ravel(), ar[-b * 4:].ravel(), ar[:, :b * 3].ravel(), ar[:, -b * 3:].ravel()]); d = ar - np.median(kn); esik = .10 if kod in MAVI else .046 if tur == 'yay' else .062
    a = (cv2.GaussianBlur(d, (0, 0), .35 * b) > esik).astype(np.uint8); el = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(r) * 2 + 1,) * 2)
    if tur == 'yay':  # ince kiriş silinir, oyunda ayrıca çizilir
        c = cv2.morphologyEx(a, cv2.MORPH_OPEN, el(1.25 * b)); a = cv2.bitwise_and(a, cv2.dilate(c, el(.6 * b)))
    else: a = cv2.morphologyEx(a, cv2.MORPH_OPEN, el(.4 * b))
    a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, el((3.2 if tur in ('kilic', 'hancer', 'balta') else 5 if tur == 'kalkan' else 2.6 if tur == 'yay' else 1.2) * b)); n, e, st, _ = cv2.connectedComponentsWithStats(a); enb = st[1:, 4].max(); a = np.isin(e, [i for i in range(1, n) if st[i, 4] > enb * (.5 if tur in ('kalkan', 'kilic', 'hancer', 'balta') else .2)]).astype(np.uint8)
    lim = 1e9 if tur == 'kalkan' else (900 if tur in ('kilic', 'hancer', 'balta') else 60) * b * b; n, e, st, _ = cv2.connectedComponentsWithStats(1 - a, connectivity=4)
    for i in range(1, n):
        X, Y, W_, H_, al = st[i]
        if al < lim and X > 0 and Y > 0 and X + W_ < a.shape[1] and Y + H_ < a.shape[0] and (tur == 'kalkan' or ar[e == i].mean() - np.median(kn) > .02 or al < 12 * b * b): a[e == i] = 1
    m_ = cv2.GaussianBlur(a.astype(np.float32), (0, 0), .55 * b); a = np.clip((m_ - .42) / .34, 0, 1); return kesim.ton(im), a, b
def eksen(tur, a):  # (alt uç, üst uç): oyunda üst uç yukarı bakar
    ys, xs = np.nonzero(a > .5); y0, y1 = ys.min(), ys.max(); h = y1 - y0; orta = lambda s: np.array([xs[s].mean(), ys[s].mean()]); ust, alt = orta(ys < y0 + h * .035), orta(ys > y1 - h * .02)
    if tur in ('kilic', 'hancer') and (tur != 'kilic' or eksen.kod != 'k11'): return ust, alt
    if tur == 'kalkan': cx = (xs.min() + xs.max()) / 2; return np.array([cx, y1]), np.array([cx, y0])
    if tur == 'balta':  # sap doğrultusu: alt yarının orta çizgisi
        Y = np.arange(y0 + int(h * .45), y1 - int(h * .06)); X = np.array([xs[ys == v].mean() for v in Y]); k, c = np.polyfit(Y, X, 1); return np.array([k * y1 + c, y1]), np.array([k * y0 + c, y0])
    if tur == 'asa' or tur == 'kilic': return alt, orta(ys < y0 + h * .2) * [1, 0] + [0, y0]
    return alt, ust
def cevir(im, a, A, U, s, ters, pay=5):  # A -> (0,0), A->U yukarı; s = çıktı pikseli / kaynak pikseli
    dx, dy = U - A; t = math.atan2(dx, -dy); c, n = math.cos(t) * s, math.sin(t) * s; ys, xs = np.nonzero(a > .02); q = np.stack([(xs - A[0]) * c + (ys - A[1]) * n, -(xs - A[0]) * n + (ys - A[1]) * c]); x0, y0 = np.floor(q.min(1)) - pay; x1, y1 = np.ceil(q.max(1)) + pay; W, Y = int(x1 - x0), int(y1 - y0)
    M = np.float32([[c, n, -A[0] * c - A[1] * n - x0], [-n, c, A[0] * n - A[1] * c - y0]]); r = np.dstack([im * a[..., None], a]).astype(np.float32); r = cv2.GaussianBlur(r, (0, 0), max(.01, .40 / s)) if s < .8 else r; o = cv2.warpAffine(r, M, (W, Y), flags=cv2.INTER_CUBIC).clip(0, 1); o[..., :3] = np.minimum(o[..., :3], o[..., 3:])
    if ters: o = o[:, ::-1].copy(); x0 = -(x0 + W)
    return o, x0, y0
def simge(im, a, A, U, tur):  # silah çapraz durur, ucu sağ üstte
    if tur == 'yay': im, m_ = im.copy(), np.zeros(a.shape, np.float32); cv2.line(m_, tuple(int(v) for v in A), tuple(int(v) for v in U), 1., 5, cv2.LINE_AA); m_ *= .75 * (1 - a); im[:] = im * (1 - m_[..., None]) + m_[..., None] * np.array([.78, .74, .66]); a = np.maximum(a, m_)
    t = 0 if tur == 'kalkan' else math.radians(38); v = U - A; c, n = math.cos(-t), math.sin(-t); o, _, _ = cevir(im, a, A, A + np.array([v[0] * c - v[1] * n, v[0] * n + v[1] * c]), 1, tur == 'yay'); o = paket.kirp(o, .04); h, w = o.shape[:2]; s = 116 / max(h, w); o = cv2.resize(cv2.GaussianBlur(o, (0, 0), max(.01, .38 / s)) if s < .8 else o, (max(1, round(w * s)), max(1, round(h * s))), interpolation=cv2.INTER_CUBIC).clip(0, 1); k = np.zeros((128, 128, 4), np.float32); h, w = o.shape[:2]; k[(128 - h) // 2:][:h, (128 - w) // 2:][:, :w] = o; return k
def parcaEkle(R, kod, im, a, A, U, s, ters):  # elde ya da yerde görünen parça ve koyu kenarı
    o, x0, y0 = cevir(im, a, A, U, s, ters); al = o[..., 3]; n = kesim.kabartma(al, 10); c = o[..., :3] / np.maximum(al, .05)[..., None]; mx, mn = c.max(2), c.min(2); isi = np.where((mx - mn < .16) & (mx > .45), .16, .04); isi = np.where((mx > .62) & (mx - mn > .42), .8, isi); R.append({'ad': 'e_' + kod, 'c': o, 'n': np.dstack([n, isi]), 'x0': x0 / Z, 'y1': -y0 / Z, 'z': Z})
    k = cv2.dilate(al, np.ones((3, 3), np.uint8)); k = cv2.GaussianBlur(k, (0, 0), .7); k = k[:k.shape[0] // 2 * 2, :k.shape[1] // 2 * 2]; k = cv2.resize(k, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); R.append({'ad': f'e_{kod}_k', 'c': np.dstack([k] * 4), 'n': np.full((*k.shape, 3), .5, np.float32) * [1, 1, 0], 'x0': x0 / Z, 'y1': -y0 / Z, 'z': Z / 2})
def yazdir(P, on, tur, R, S, W):  # atlas, yer listesi ve çanta simgeleri
    for k in [k for k in P if k.startswith('e_' + on) and k[2 + len(on):].split('_')[0].isdigit()]: del P[k]
    Bo = paket.diz(R, W); C = np.zeros((Bo, W, 4), np.float32); N = np.full((Bo, W, 3), .5, np.float32); N[..., 2] = 0
    for q in R: h, w = q['c'].shape[:2]; y, x = q['y'], q['x']; C[y:y + h, x:x + w] = paket.duz(q['c'].astype(np.float32)); N[y:y + h, x:x + w] = q['n']; P[q['ad']] = ['e_' + tur, x, y, w, h, round(float(q['x0']), 2), round(float(q['y1']), 2), q['z']]
    paket.yaz('e_' + tur, C, 88); paket.yaz(f'e_{tur}n', N, 86); sat = math.ceil(len(S) / 5); k = np.zeros((sat * 128, 640, 4), np.float32)
    for i, o in enumerate(S): k[i // 5 * 128:][:128, i % 5 * 128:][:, :128] = o
    paket.yaz('s/e_' + tur, paket.duz(k), 86)
def kur(D, turler):
    P = D['p']; E_ = D.setdefault('esya', {})
    for tur in turler:
        on, L, boy, tut = T[tur]; R = []; S = []; TERS = tur != 'kalkan'
        for i, (f, q) in enumerate(L):
            kod = f'{on}{i + 1}'; eksen.kod = kod; im, a, b = kes(tur, kod, f, q); A, U = eksen(tur, a); uz = np.hypot(*(U - A)); s = boy * Z / uz; tut_ = .16 if kod == 'k11' else tut; T_ = A + (U - A) * tut_
            if tur == 'yay':  # tutma yeri yayın gövdesidir: eksene dik doğrultuda en dışta kalan yer
                u = (U - A) / uz; d = np.array([-u[1], u[0]]); ys, xs = np.nonzero(a > .5); g = (np.stack([xs, ys], 1) - T_); al = np.abs(g @ u) < uz * .05; r = g[al] @ d; k = np.sign(r[np.abs(r).argmax()]); r = r * k; T_ = T_ + d * k * (r.min() + r.max()) / 2
            parcaEkle(R, kod, im, a, T_, T_ + (U - A), s, TERS)
            if tur == 'yay':
                F = lambda p: (lambda v: [round(float(-(v[0] * math.cos(-t) - v[1] * math.sin(-t)) * s / Z), 1), round(float(-(v[0] * math.sin(-t) + v[1] * math.cos(-t)) * s / Z), 1)])(p - T_); dx, dy = U - A; t = math.atan2(dx, -dy); E_[kod] = F(U) + F(A)
            S.append(simge(im, a, A, U, tur))
        yazdir(P, on, tur, R, S, 768 if tur in ('kalkan', 'asa') else 640)
if __name__ == '__main__':
    D = json.load(open(J)); kur(D, sys.argv[1:] or list(T)); json.dump(D, open(J, 'w'), separators=(',', ':'))
