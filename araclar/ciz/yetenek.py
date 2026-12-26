"""YETENEK SİMGELERİ: kullanıcının verdiği resimlerden kesitler, üstüne etkinin işareti. python3 araclar/ciz/yetenek.py -> site/g/s/yet_<önek>.webp (4 x 3 kare)
Her satır: (resim, x, y, yarıçap [, dönme], işaretler). Yerler 1500 birim genişliğe göredir."""
import os, math, numpy as np, cv2
from PIL import Image
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); G = os.path.join(K, '..', 'site', 'g'); N = 128
R = {k: cv2.cvtColor(np.asarray(Image.open(f'{K}/kaynak/{a}.webp').convert('RGB')), cv2.COLOR_RGB2BGR).astype(np.float32)[..., ::-1] / 255 for k, a in dict(W='silahlar', C='siniflar', G='goblinler').items()}
ALEV = np.asarray(Image.open(f'{G}/alev.webp')).astype(np.float32) / 255
RENK = dict(ates=(1, .5, .15), kan=(.75, .04, .05), zehir=(.35, .95, .2), buz=(.55, .82, 1), simsek=(.5, .72, 1), isik=(1, .8, .38), celik=(1, .9, .72), kor=(1, .42, .12), golge=(.62, .4, .95), kizil=(1, .22, .16), can=(.45, .95, .4))
for x0, y0, x1, y1 in ((0, 0, 1500, 52),): R['W'][:int(y1 * 1.024), :] = np.where(R['W'][:int(y1 * 1.024), :] > .1, .03, R['W'][:int(y1 * 1.024), :])  # resmin üst yazıları
T = {
 's': [('W', 140, 690, 98, 0, ''), ('W', 68, 190, 92, 48, 'yay:celik'), ('W', 68, 500, 62, 40, 'kan'), ('W', 68, 190, 112, 48, 'yay2:kor'),
       ('C', 160, 190, 78, 0, ''), ('W', 196, 200, 98, 0, ''), ('W', 196, 195, 92, 24, 'cizgi:celik'), ('W', 196, 200, 104, 0, 'patla:isik'),
       ('C', 130, 588, 84, 0, 'ton:kizil'), ('W', 200, 378, 62, 0, ''), ('G', 170, 262, 50, 0, 'kan'), ('W', 200, 372, 72, 0, 'halka:kor')],
 'iz': [('W', 352, 705, 98, 0, ''), ('W', 470, 742, 46, 180, 'cizgi:celik'), ('W', 470, 742, 58, 0, 'alev:ates'), ('W', 443, 840, 104, 0, 'yay:isik'),
        ('C', 350, 440, 66, 0, 'cizgi:celik'), ('C', 368, 600, 92, 0, 'yay:can'), ('W', 443, 200, 82, 40, ''), ('W', 470, 742, 58, 180, 'patla:ates'),
        ('C', 392, 585, 62, 0, 'ton:isik'), ('W', 448, 160, 48, 180, 'yagmur:celik'), ('C', 400, 584, 46, 0, 'ton:kor'), ('W', 448, 160, 52, 180, 'yagmur:ates alev:ates')],
 'bu': [('W', 630, 668, 82, 0, ''), ('W', 563, 98, 58, 0, 'yay:simsek'), ('W', 630, 668, 100, 0, 'patla:simsek'), ('W', 563, 98, 60, 0, 'simsek2:simsek'),
        ('C', 650, 598, 78, 0, ''), ('W', 690, 305, 44, 0, 'ton:buz kar:buz'), ('C', 625, 420, 88, 0, 'ton:buz halka:buz'), ('W', 675, 175, 74, 0, 'cember:simsek'),
        ('C', 625, 580, 100, 0, 'ton:simsek simsek:simsek'), ('W', 690, 170, 60, 0, 'simsek2:simsek'), ('G', 1105, 200, 40, 0, 'ton:simsek simsek:simsek'), ('W', 630, 720, 112, 0, 'patla:simsek simsek3:simsek')],
 'su': [('W', 870, 690, 92, 0, ''), ('W', 800, 905, 70, 0, 'nisan:kizil'), ('W', 905, 225, 60, 0, 'ton:zehir damla:zehir'), ('W', 860, 180, 108, 0, 'cizgi:celik'),
        ('C', 812, 440, 66, 0, 'cizgi:golge'), ('C', 868, 592, 88, 0, 'ton:golge'), ('W', 880, 345, 58, 0, 'yay:celik'), ('C', 862, 120, 70, 0, 'golge ton:golge'),
        ('C', 892, 582, 48, 0, 'ton:buz'), ('W', 870, 690, 98, 90, 'yay:kizil yay2:kizil'), ('W', 820, 235, 56, 0, 'kan'), ('C', 868, 592, 92, 0, 'ton:kizil yay2:kizil')],
 'ba': [('C', 1110, 170, 72, 0, ''), ('W', 1168, 225, 62, 0, 'patla:celik'), ('W', 1085, 680, 92, 0, 'kan'), ('W', 1080, 125, 98, 180, 'yarik:kor'),
        ('C', 1052, 125, 52, 0, ''), ('C', 1140, 590, 74, 0, 'ton:kizil'), ('C', 1140, 590, 88, 0, 'patla:kizil'), ('W', 1145, 478, 52, 0, 'ton:isik'),
        ('W', 1145, 480, 92, 0, 'ton:kizil'), ('W', 1080, 125, 92, 0, 'yay:celik'), ('W', 1080, 125, 98, 60, 'girdap:kor'), ('W', 1080, 125, 104, 0, 'patla:kor')],
 'pa': [('W', 1402, 412, 66, 0, ''), ('W', 1402, 412, 70, 0, 'alev:isik'), ('W', 1385, 700, 96, 0, ''), ('W', 1402, 425, 82, 0, 'sutun:isik'),
        ('C', 1355, 165, 62, 0, ''), ('W', 1415, 238, 102, 0, ''), ('W', 1415, 238, 102, 0, 'alev:isik'), ('C', 1372, 572, 72, 0, 'hale:isik'),
        ('W', 1415, 212, 52, 0, ''), ('W', 1415, 212, 60, 0, 'ton:can arti:can'), ('W', 1398, 690, 48, 0, 'ton:kor kor:kor'), ('C', 1390, 440, 74, 0, 'ton:isik halka:isik')]}
Y, X = np.mgrid[0:N, 0:N].astype(np.float32); U = (X - N / 2 + .5) / (N / 2); V = (Y - N / 2 + .5) / (N / 2); D = np.hypot(U, V)
def isle(o, ad, r, rng):  # işaretler fırça darbesi gibi: ortası kalın, ucu sivri, kenarı pürüzlü
    n = N * 2; m = np.zeros((n, n), np.float32); c = n // 2; koyu = False
    def F(P, w, v=1., bas=.5):
        P = np.array(P, np.float32); t = np.linspace(0, 1, 26); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; d /= d[-1]; Q = np.stack([np.interp(t, d, P[:, i]) for i in (0, 1)], 1); T_ = np.gradient(Q, axis=0); T_ /= np.hypot(*T_.T)[:, None] + 1e-6; h = np.stack([-T_[:, 1], T_[:, 0]], 1)
        g = np.where(t < bas, t / max(bas, 1e-3), (1 - t) / max(1 - bas, 1e-3)).clip(0, 1) ** .75 * w / 2 * rng.uniform(.78, 1.18, 26); cv2.fillPoly(m, [np.int32(np.concatenate([Q + h * g[:, None], (Q - h * g[:, None])[::-1]]))], v, cv2.LINE_AA)
    yay = lambda x, y, R, a, b, w, e=1.: F([(x + math.cos(q) * R, y + math.sin(q) * R * e) for q in np.radians(np.linspace(a, b, 24))], w, 1, .7)
    if ad == 'yay':
        for R, w in ((.92, 26), (.76, 9)): yay(c * .8, c * 1.25, c * R, -112, 22, w)
    elif ad == 'yay2':
        for R, w in ((.92, 28), (.74, 10)): yay(c * 1.2, c * .75, c * R, 72, 205, w)
    elif ad in ('halka', 'halka2'):
        for k in (.6, .95) if ad == 'halka' else (.78,):
            for j in range(5): q = j * 72 + rng.uniform(0, 20); yay(c, c * 1.5, c * k, q, q + 58, 15, .34)
    elif ad == 'cember':
        for j in range(4): q = j * 90 + 12; yay(c, c, c * .84, q, q + 74, 17)
    elif ad in ('hale', 'patla'):
        for i in range(14): q = i * math.pi / 7 + rng.uniform(-.1, .1); a, b = .66, (1.12 if i % 2 else .9) * rng.uniform(.92, 1.08); F([(c + math.cos(q) * c * a, c + math.sin(q) * c * a), (c + math.cos(q) * c * b, c + math.sin(q) * c * b)], 19 if i % 2 else 11, 1 if ad == 'patla' else .5, .25)
    elif ad == 'nisan':
        for a in range(4): q = a * math.pi / 2 + .0; F([(c + math.cos(q) * c * .06, c + math.sin(q) * c * .06), (c + math.cos(q) * c * (.62 if a % 2 else .34), c + math.sin(q) * c * (.62 if a % 2 else .34))], 15, 1, .05)
    elif ad == 'cizgi':
        for i, y in enumerate((.42, .78, 1.2, 1.58)): F([(c * (.02 + .1 * (i % 2)), c * y), (c * (.7 + .14 * (i % 3)), c * y)], 13, .85, .75)
    elif ad == 'yagmur':
        for i in range(7): x = c * (.25 + .25 * i); y = c * (.1 + .5 * ((i * 5) % 3) / 2); F([(x + 22, y), (x - 14, y + c * .75)], 10, .85, .8)
    elif ad.startswith('simsek'):
        for j in range(int(ad[6:] or 1)):
            x = c * [1.55, .4, 1.0][j]; P = [(x, -6)]
            for i in range(1, 9): P.append((x + rng.uniform(-.17, .17) * c + (c - x) * i / 10, i * n / 9))
            F(P, 15, 1, .2); F([P[3], (P[3][0] + c * .22, P[3][1] + c * .16), (P[3][0] + c * .2, P[3][1] + c * .4)], 9, 1, .1); F([P[5], (P[5][0] - c * .2, P[5][1] + c * .2)], 8, 1, .1)
    elif ad == 'girdap':
        for j in range(3): F([(c + math.cos(q + j * 2.09) * c * (.25 + q * .2), c + math.sin(q + j * 2.09) * c * (.25 + q * .2) * .8) for q in np.linspace(0, 3.4, 30)], 19, 1, .6)
    elif ad == 'yarik': F([(0, c * 1.72), (c * .5, c * 1.55), (c * .75, c * 1.8), (c * 1.15, c * 1.52), (c * 1.45, c * 1.78), (c * 2, c * 1.55)], 24); F([(c * .75, c * 1.8), (c * .7, c * 2)], 12, 1, 0); F([(c * 1.15, c * 1.52), (c * 1.3, c * 1.25)], 11, 1, 0)
    elif ad == 'sutun': m[:] = np.repeat(np.clip(1 - np.abs(np.linspace(-1, 1, n)) / .42, 0, 1)[None], n, 0) ** 1.3 * .6
    elif ad == 'arti': F([(c * 1.5, c * 1.2), (c * 1.5, c * 1.86)], 26); F([(c * 1.17, c * 1.52), (c * 1.83, c * 1.52)], 26)
    elif ad in ('kor', 'kar'):
        for i in range(16): q = rng.uniform(0, 6.28); a = rng.uniform(.5, .95) * c; x, y, b = c + math.cos(q) * a, c + math.sin(q) * a, rng.uniform(7, 17); F([(x, y - b), (x + 2, y + b)], b * .8)
    elif ad in ('damla', 'kan'):
        koyu = ad == 'kan'
        for x, y, b in ((.42, 1.35, 15), (.85, 1.62, 21), (1.3, 1.42, 13), (1.55, 1.7, 10)): x, y = int(c * x), int(c * y); cv2.circle(m, (x, y), b, 1, -1, cv2.LINE_AA); cv2.fillPoly(m, [np.int32([(x - b * .92, y - b * .3), (x, y - b * 2.6), (x + b * .92, y - b * .3)])], 1, cv2.LINE_AA)
    m = cv2.resize(m, (N, N), interpolation=cv2.INTER_AREA)[..., None]; g = cv2.GaussianBlur(m, (0, 0), 4)[..., None]; r = np.array(r, np.float32)
    if koyu: gol = np.roll(m, (-3, -3), (0, 1)); return o * (1 - m) + m * (r * (.45 + .4 * (1 - gol)))
    ic = cv2.GaussianBlur(m, (0, 0), 1.6)[..., None] ** 2.2 * m; dok = cv2.GaussianBlur(rng.random((N, N, 1)).astype(np.float32), (0, 0), 1.3)[..., None]; dok = .8 + (dok - .5) * 1.6
    return o * (1 - .45 * np.clip(g * 1.2, 0, 1)) * (1 - .6 * m) + g * r * .28 + m * r * dok * (.62 + .1 * ic) + ic * .22
def kare(q, i):
    a, x, y, r, don, et = q; I = R[a]; k = I.shape[1] / 1500; M = cv2.getRotationMatrix2D((x * k, y * k), don, N / 2 / (r * k)); M[0, 2] += N / 2 - x * k; M[1, 2] += N / 2 - y * k; f = N / 2 / (r * k)
    o = cv2.warpAffine(I if f >= 1 else cv2.GaussianBlur(I, (0, 0), .45 / f), M, (N, N), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT).clip(0, 1); rng = np.random.default_rng(i + 7)
    o = np.clip((o - .03) * 1.32, 0, 1) ** .86; E = [e.split(':') for e in et.split()]
    for e in E:
        if e[0] == 'ton': r = np.array(RENK[e[1]], np.float32); l = (o @ np.array([.3, .59, .11], np.float32))[..., None]; o = o * .38 + .72 * (l * r * 1.25 + l ** 3 * .5)
        if e[0] == 'golge': o = o * .55
    zemin = np.array([.105, .085, .10], np.float32) * (1.5 - D[..., None]).clip(.3, 2); o = np.maximum(o, zemin * (1 + .6 * (1 - D[..., None]).clip(0, 1)))
    for e in E:
        if e[0] == 'alev':
            for cx, s, kk in ((.3, 1.0, 5), (.72, 1.15, 20), (.5, .8, 11)):
                A = ALEV[(kk // 16) * 128:(kk // 16) * 128 + 128, (kk % 16) * 64:(kk % 16) * 64 + 64]; h = int(N * .8 * s); w = h // 2; A = cv2.resize(A, (w, h)); x0 = int(N * cx - w / 2); y0 = N - h + 6; ya = np.zeros((N, N, 4), np.float32); a0, a1 = max(0, x0), min(N, x0 + w); ya[y0:N, a0:a1] = A[:N - y0, a0 - x0:a1 - x0]; o = o * (1 - .35 * ya[..., 3:]) + ya[..., :3] * ya[..., 3:] * (np.array([.86, .72, .7]) if e[1] == 'ates' else np.array([.9, .92, .8]))
        elif e[0] not in ('ton', 'golge'): o = isle(o, e[0], RENK.get(e[1] if len(e) > 1 else e[0]), rng)
    return np.clip(o * (1.12 - .5 * D[..., None] ** 3).clip(.25, 1.2), 0, 1)
for k, L in T.items():
    assert len(L) == 12; o = np.concatenate([np.concatenate([kare(q, r * 4 + i) for i, q in enumerate(L[r * 4:r * 4 + 4])], 1) for r in range(3)]); Image.fromarray((o * 255).astype(np.uint8)).save(f'{G}/s/yet_{k}.webp', quality=84, method=6)
print('yetenek simgeleri', sum(os.path.getsize(f'{G}/s/yet_{k}.webp') for k in T) // 1024, 'KB')
