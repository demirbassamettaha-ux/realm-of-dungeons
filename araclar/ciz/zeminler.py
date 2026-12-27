"""ZEMİNLER: her bölgenin yürünen üst şeridi ve toprağın içi. Dokular döngülüdür; çim ve toprak orman resminden örülür,
kaya, kar, kum, buz, lav ve taş duvar yükseklik haritasından ışıklandırılır. python3 araclar/ciz/zeminler.py [ad…]"""
import sys, os, json, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import paket
from cevre import orgu, sar
from manzara import gur, sm
from orman import ton, B
K = lambda *c: np.float32(c)
def kr(m, a, b): m = m[..., None]; return a * (1 - m) + b * m
def fb(h, w, k, r, okt=6, d=.5):  # w boyunca ve h boyunca döngülü
    o = np.zeros((h, w), np.float32); a = 1; t = 0
    for _ in range(okt):
        kx, ky = max(2, k), max(2, round(k * h / w))
        if kx > w // 2 or ky > h // 2: break
        g = np.pad(r.rand(ky, kx).astype(np.float32), 3, 'wrap'); s = cv2.resize(g, (round((kx + 6) * w / kx), round((ky + 6) * h / ky)), interpolation=cv2.INTER_CUBIC); x, y = round(3 * w / kx), round(3 * h / ky); o += a * (s[y:y + h, x:x + w] * 2 - 1); t += a; a *= d; k *= 2
    return o / t
def hucre(h, w, n, r, bas=1.0):  # döngülü hücreler: (en yakın, ikinci, kimlik); bas = yassılık
    P = np.stack([r.rand(n) * w, r.rand(n) * h], 1); f1 = np.full((h, w), 1e9, np.float32); f2 = f1.copy(); kim = np.zeros((h, w), int); y, x = np.mgrid[0:h, 0:w].astype(np.float32); wx, wy = fb(h, w, 14, r, 4) * 16, fb(h, w, 14, r, 4) * 12
    for i, (a, b) in enumerate(P):
        dx = np.abs(x + wx - a) % w; dx = np.minimum(dx, w - dx); dy = np.abs(y + wy - b) % h; dy = np.minimum(dy, h - dy) * bas; d = np.sqrt(dx * dx + dy * dy); m = d < f1; f2 = np.where(m, f1, np.minimum(f2, d)); kim = np.where(m, i, kim); f1 = np.minimum(f1, d)
    return f1, f2, kim
def isik(H, C, g=1.0, yon=(-.45, -.75), par=0, pur=1):  # yükseklikten kabartma ışığı (kenarlarda döner)
    if pur: r_ = np.random.RandomState(9); h_, w_ = H.shape; q_ = fb(h_, w_, 110, r_, 4, .75); ca_ = np.abs(fb(h_, w_, 13, r_, 6, .6)); ca_ = sm(-ca_, -.022, -.002) * sm(fb(h_, w_, 6, r_, 3), .0, .25); H = H + (q_ * 3.4 - ca_ * 3.2) * pur; C = C * (1 + q_ * .34 * pur - ca_ * .4 * pur)[..., None] * (1 + fb(h_, w_, 9, r_, 5)[..., None] * K(.22, .16, .06) * pur)
    P = np.pad(H, 8, 'wrap'); P = cv2.GaussianBlur(P, (0, 0), .7); gy, gx = np.gradient(P); gx, gy = gx[8:-8, 8:-8] * g, gy[8:-8, 8:-8] * g; L = np.sqrt(gx * gx + gy * gy + 1); n = (gx * yon[0] * -1 * -1 + gy * yon[1] * -1 * -1) / L; i = np.clip(.62 / L + n * -1 * -.62, 0, 1.6)
    Q = np.pad(H, 60, 'wrap'); ao = np.clip(1 + (Q - cv2.GaussianBlur(Q, (0, 0), 9))[60:-60, 60:-60] * .10 * g, .35, 1.25); o = C * (.30 + .95 * i)[..., None] * ao[..., None]
    return (o + par * np.clip(i - .95, 0, 1)[..., None]).astype(np.float32)
def orman_dok():
    im = cv2.imread(paket.H + '/b_orman.webp')[..., ::-1].astype(np.float32) / 255; al = lambda x0, y0, x1, y1, s: cv2.resize(ton(im[y0*B:y1*B, x0*B:x1*B]), None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    y = al(1040, 770, 1480, 905, .62); l = y.max(2, keepdims=True); y = y * np.minimum(1, .34 / np.maximum(l, .01)) ** .75; return al(975, 852, 1105, 938, .62), y, al(160, 700, 440, 850, .8)
N, HS = 1600, 200
def yama(d, h, t): q = np.hstack([sar(orgu(d, 860, 110 if d.shape[0] < 170 else 150, 40, t)[:h, :860], 60, 1)] * 2)[:, :N]; return q
def renkle(q, c, doy=.5, k=1.0): l = (q @ K(.3, .55, .15))[..., None]; return (l + (q - l) * doy) * K(*c) * k
def uclar(r, n, boy, kal, taban=46):  # çim ya da yosun uçları
    X = np.arange(N); uc = np.full(N, float(taban))
    for _ in range(n):
        c, b, g, = r.randint(N), r.uniform(*boy), r.uniform(*kal); d = (X - c + N / 2) % N - N / 2; t = np.clip(1 - np.abs(d) / g, 0, 1); uc = np.minimum(uc, np.where(t > 0, taban + 2 - b * t ** .8, taban))
    return uc
def bitir(ad, o, uc, en=1.7, yum=1.6):
    Y = np.arange(HS)[:, None]; a = np.clip((Y - uc[None]) / yum, 0, 1) * np.clip((HS - Y) / 60, 0, 1); paket.yaz(ad + 'zemin_ust', np.dstack([o.clip(0, 1), a.astype(np.float32)]), 86); return {ad + 'zemin_ust': {'en': N / en, 'boy': HS / en, 'ust': 27 * 1.7 / en}}
def icyaz(ad, q, en=1.5): paket.yaz(ad + 'zemin_ic', q, 80); return {ad + 'zemin_ic': {'en': q.shape[1] / en, 'boy': q.shape[0] / en}}
Y_ = np.arange(HS)[:, None].astype(np.float32); X_ = np.arange(N)[None].astype(np.float32)
def dalga(r, y0, g): return y0 + fb(8, N, 9, r, 5)[0] * g
def kaya_h(h, w, r, n, bas=1.3): a, b, k = hucre(h, w, n, r, bas); q = np.clip((b - a + 7 * fb(h, w, 70, r, 4, .7)) / 13, 0, 1); rn = r.rand(n)[k]; return np.sqrt(q) * 9 + rn * 6 + fb(h, w, 30, r, 6) * 5, q, rn
def ic_kaya(r, c0, c1, n=34, yosun=None):
    h, q, rn = kaya_h(640, 640, r, n); C = kr(np.clip(rn * .7 + fb(640, 640, 20, r) * .6 + .1, 0, 1), K(*c0), K(*c1)) * (.35 + .65 * sm(q, .02, .3))[..., None]; return isik(h, C, .55)
def ic_toprak(r, q0, c, n=16):
    q = orgu(q0, 700, 170, 56)[:700, :700]; q = sar(sar(q, 60, 0), 60, 1); return renkle(q, c, .7)
def duvar(h, w, r, sy=5, sx=6, c0=(.24, .23, .23), c1=(.40, .38, .36), der=5, yosun=.0):  # örme taş duvar, döngülü
    H = np.zeros((h, w), np.float32); R = np.zeros((h, w), np.float32); G2 = fb(h, w, 60, r, 4, .7); bh = h / sy; wx, wy = fb(h, w, 18, r, 4) * 3, fb(h, w, 18, r, 4) * 2.5; y, x = np.mgrid[0:h, 0:w].astype(np.float32); Y, X = (y + wy) % h, (x + wx) % w; s = np.minimum((Y // bh).astype(int), sy - 1); iy = Y - s * bh
    for i in range(sy):
        k = np.cumsum(r.uniform(.6, 1.5, sx)); k = k / k[-1] * w; of = r.rand() * w; XX = (X + of) % w; j = np.searchsorted(k, XX.ravel()).reshape(XX.shape).clip(0, sx - 1); a = np.concatenate([[0], k])[j]; b = k[j]; dx = np.minimum(XX - a, b - XX); dy = np.minimum(iy, bh - iy); d = np.minimum(dx, dy); d = np.where((dx < 9) & (dy < 9), 9 - np.hypot(9 - dx, 9 - dy), d); m = s == i; H[m] = np.clip((d[m] - 1.6 + 2.4 * G2[m]) / 4.2, 0, 1) ** .7 * der * (1 + r.rand(sx)[j][m] * .8); R[m] = r.rand(sx)[j][m]
    g = fb(h, w, 26, r, 6); H = H + g * 3.2 - sm(np.abs(fb(h, w, 8, r, 5)), .02, .0) * 0; C = kr(np.clip(R * .8 + g * .5 + .1, 0, 1), K(*c0), K(*c1)) * (.30 + .70 * sm(H, .5, 4))[..., None]
    if yosun: m = sm(fb(h, w, 7, r, 6) + (H < 3) * .12, .30 - yosun, .55 - yosun); C = kr(m * .8, C, K(.13, .17, .06)); H = H + m * fb(h, w, 90, r, 3) * 6
    return isik(H, C, .62), H
def U(ad):
    r = np.random.RandomState(sum(map(ord, ad)) * 7); cim, yol, ic = orman_dok(); g = fb(HS, N, 40, r, 6); o = {}
    if ad == 'cayir':
        c = renkle(yama(cim, HS, 5), (1.06, 1.12, .72), .9, 1.0); y = renkle(yama(yol, HS, 11), (1.22, 1.08, .88), .8, 1.12); k = np.clip((Y_ - dalga(r, 92, 26)) / 26, 0, 1); q = kr(k, c, y); q *= (1.2 - .3 * np.clip((Y_ - 60) / 140, 0, 1))[..., None]; o |= bitir(ad, q, uclar(r, 900, (6, 30), (1.8, 4.2))); o |= icyaz(ad, ic_toprak(r, ic, (.72, .60, .46)))
    if ad == 'savas':
        y = renkle(yama(yol, HS, 7), (1.0, .88, .80), .45, .95); kul = isik(fb(HS, N, 60, r, 6) * 9, np.ones((HS, N, 3), np.float32) * K(.33, .30, .29), .5); q = kr(sm(g + fb(HS, N, 7, r, 4), -.02, .3) * .8, y, kul); q *= (1.12 - .35 * np.clip((Y_ - 60) / 140, 0, 1))[..., None]; o |= bitir(ad, q, np.minimum(uclar(r, 130, (4, 17), (1.2, 2.6)), dalga(r, 45, 8))); o |= icyaz(ad, ic_toprak(r, ic, (.55, .47, .42)))
    if ad == 'bat':
        c = renkle(yama(cim, HS, 9), (.78, .95, .52), .8, .78); y = renkle(yama(yol, HS, 13), (.62, .66, .50), .6, .72); isl = sm(g + fb(HS, N, 9, r, 4) * .8, .02, .22) * sm(Y_, 70, 90); q = kr(np.clip((Y_ - dalga(r, 70, 30)) / 22, 0, 1), c, y); q = kr(isl * .55, q, K(.30, .36, .31) * (.8 + .6 * fb(HS, N, 12, r, 3)[..., None])); q *= (1.12 - .35 * np.clip((Y_ - 60) / 140, 0, 1))[..., None]; o |= bitir(ad, q, uclar(r, 520, (8, 44), (1.5, 3.4))); o |= icyaz(ad, ic_toprak(r, ic, (.40, .42, .30)))
    if ad in ('dag', 'magara'):
        h, qq, rn = kaya_h(HS, N, r, 150, 1.6); c0, c1 = ((.20, .20, .21), (.42, .41, .40)) if ad == 'dag' else ((.13, .125, .14), (.31, .29, .29)); C = kr(np.clip(rn * .7 + g * .5 + .15, 0, 1), K(*c0), K(*c1)) * (.35 + .65 * sm(qq, .02, .3))[..., None]; q = isik(h, C, .6); toz = renkle(yama(yol, HS, 3), (.95, .92, .88) if ad == 'dag' else (.62, .58, .58), .4, .95); q = kr(sm(g + fb(HS, N, 11, r, 4) * .9, -.08, .2) * sm(-np.abs(Y_ - 78), -34, -8) * .85, q, toz)
        if ad == 'dag': m = sm(fb(HS, N, 14, r, 5), .10, .3) * sm(-Y_, -96, -60); q = kr(m, q, renkle(yama(cim, HS, 5), (1, .95, .7), .7))
        q *= (1.25 - .45 * np.clip((Y_ - 60) / 140, 0, 1))[..., None]; o |= bitir(ad, q, np.minimum(dalga(r, 42, 14), uclar(r, 150, (3, 16), (1.4, 3)) if ad == 'dag' else 60)); o |= icyaz(ad, ic_kaya(r, *((c0, c1) if ad == 'dag' else ((.10, .095, .11), (.24, .22, .225)))))
    if ad in ('karl', 'buz'):
        h, qq, rn = kaya_h(HS, N, r, 120, 1.6); taban = isik(h, kr(np.clip(rn + g * .5, 0, 1), *((K(.17, .19, .23), K(.36, .38, .42)) if ad == 'karl' else (K(.13, .24, .33), K(.34, .52, .62)))), .55, par=.6 if ad == 'buz' else 0); kh = fb(HS, N, 16, r, 6) * 14 + fb(HS, N, 120, r, 3) * 2.2; ks = isik(kh, np.ones((HS, N, 3), np.float32) * K(.80, .86, .95), .55, pur=.3); ks = ks * (1.10 - .22 * np.clip((Y_ - 40) / 70, 0, 1))[..., None]; kal = dalga(r, 108 if ad == 'karl' else 80, 34) + 7 * np.abs(fb(8, N, 60, r, 3)[0]) * 3; q = kr(np.clip((Y_ - kal) / 7, 0, 1), ks, taban * (.55 + .45 * np.clip((Y_ - kal) / 26, 0, 1))[..., None]); q *= (1.05 - .3 * np.clip((Y_ - 90) / 110, 0, 1))[..., None]; o |= bitir(ad, q, dalga(r, 41, 13), yum=2.4)
        o |= icyaz(ad, ic_kaya(r, (.12, .14, .18), (.29, .32, .38)) if ad == 'karl' else isik(kaya_h(640, 640, r, 26)[0], kr(sm(fb(640, 640, 8, r), -.4, .4), K(.07, .16, .24), K(.20, .38, .50)), .5, par=.35))
    if ad in ('col', 'kumt'):
        w = fb(HS, N, 12, r, 5); h = np.sin((Y_ * .42 + w * 26 + X_ * 2 * np.pi * 14 / N)) * 2.1 * sm(Y_, 52, 90) + fb(HS, N, 90, r, 4) * 2.4 + w * 9; q = isik(h, kr(sm(w, -.4, .4), K(.52, .39, .26), K(.68, .53, .37)), .5, pur=.22); q *= (1.18 - .38 * np.clip((Y_ - 50) / 150, 0, 1))[..., None]; o |= bitir(ad, q, dalga(r, 42, 11), yum=2.4); y, x = np.mgrid[0:640, 0:640].astype(np.float32); w = fb(640, 640, 5, r, 6); k = np.sin(y * 2 * np.pi * 7 / 640 + w * 3.2) * .5 + .5; o |= icyaz(ad, isik(k * 9 + fb(640, 640, 40, r, 5) * 7, kr(k, K(.30, .18, .11), K(.50, .33, .20)), .5))
    if ad == 'lanet':
        a, b, k = hucre(HS, N, 170, r, 1.5); ca = np.clip((b - a) / 9, 0, 1); h = np.sqrt(ca) * 8 + g * 5; q = isik(h, kr(np.clip(r.rand(170)[k] + g * .4, 0, 1), K(.10, .095, .10), K(.27, .25, .25)), .6); koz = sm(-ca, -.24, -.02) * sm(fb(HS, N, 10, r, 4), .02, .28) * sm(Y_, 64, 100); q = q * (1.25 - .45 * np.clip((Y_ - 60) / 140, 0, 1))[..., None]; q = q + koz[..., None] * K(1.0, .34, .07) + cv2.GaussianBlur(koz, (0, 0), 6)[..., None] * K(.45, .10, .02); o |= bitir(ad, q, dalga(r, 42, 13)); a, b, k = hucre(640, 640, 40, r, 1.2); ca = np.clip((b - a) / 10, 0, 1); q = isik(np.sqrt(ca) * 8 + fb(640, 640, 30, r) * 6, kr(r.rand(40)[k], K(.075, .07, .08), K(.18, .165, .17)), .55); koz = sm(-ca, -.2, -.02) * sm(fb(640, 640, 5, r, 4), .05, .3); o |= icyaz(ad, q + koz[..., None] * K(.9, .28, .05) + cv2.GaussianBlur(koz, (0, 0), 7)[..., None] * K(.35, .07, .01))
    if ad in ('tas', 'tapinak'):  # döşeme taşları: üstte derzli iri kapak taşı, altında örme duvar
        ren = ((.23, .22, .23), (.41, .39, .38)) if ad == 'tas' else ((.25, .26, .21), (.45, .44, .36)); yo = 0 if ad == 'tas' else .16; q, h = duvar(HS, N, r, 4, 17 if ad == 'tas' else 11, *ren, 5, yo); cap, _ = duvar(52, N, r, 1, 13 if ad == 'tas' else 9, tuple(v * 1.25 for v in ren[0]), tuple(v * 1.25 for v in ren[1]), 6, yo * .6); q = q * .82; q[40:92] = cap * 1.1; q[92:104] *= np.linspace(.35, 1, 12)[:, None, None]; q *= (1.1 - .35 * np.clip((Y_ - 90) / 110, 0, 1))[..., None]; o |= bitir(ad, q, np.maximum(41, dalga(r, 41, 6)) if ad == 'tas' else np.minimum(np.maximum(40, dalga(r, 41, 8)), uclar(r, 120, (3, 14), (1.4, 3)))); w, _ = duvar(640, 640, r, 7, 6, tuple(v * .62 for v in ren[0]), tuple(v * .66 for v in ren[1]), 5, yo); o |= icyaz(ad, w)
    return o
if __name__ == '__main__':
    for ad in sys.argv[1:] or ['cayir', 'savas', 'bat', 'dag', 'karl', 'col', 'lanet', 'magara', 'buz', 'tas', 'tapinak']: d = U(ad); D = json.load(open(paket.J)); D['doku'].update({k: {a: round(b, 2) for a, b in v.items()} for k, v in d.items()}); json.dump(D, open(paket.J, 'w'), separators=(',', ':'))
