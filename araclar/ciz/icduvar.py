"""ZİNDAN ARKA DUVARLARI: döngülü iki kat. uz = arkadaki duvar, yk = önde duran, arası delik kat (sütun, sarkıt, kaya kemeri).
python3 araclar/ciz/icduvar.py [magara buz tas tapinak maden orumcek]"""
import sys, os, json, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import paket
from zeminler import fb, hucre, isik, duvar, kaya_h, kr, K, sm
W, HH = 2048, 1024
y, x = np.mgrid[0:HH, 0:W].astype(np.float32)
def dx(cx): d = np.abs(x - cx) % W; return np.minimum(d, W - d)
def kaya(r, c0, c1, n=260, par=0): h, q, rn = kaya_h(HH, W, r, n, .7); b = 1 - np.abs(fb(HH, W, 7, r, 7, .56)) * 2.2; b = b * .7 + fb(HH, W, 5, r, 6) * .6; return b * 52 + h * .55, isik(b * 52 + h * .55, kr(np.clip(rn * .6 + fb(HH, W, 24, r) * .5 + .2, 0, 1), K(*c0), K(*c1)) * (.72 + .28 * sm(q, .02, .3))[..., None], .42, par=par), b
def koy(ad, o, a=None):
    q = o if a is None else np.dstack([o, a.astype(np.float32)]); q = cv2.resize(q, (W * 3 // 4, HH * 3 // 4), interpolation=cv2.INTER_AREA).clip(0, 1); paket.yaz(ad, q, 80); return {ad: {'en': 1536, 'boy': 768}}
def magara(ad, r, c0, c1, hava, par=0):
    H, C, b = kaya(r, c0, c1, par=par); der = sm(fb(HH, W, 5, r, 5), -.05, .3); g = sm(y / HH, .1, .9); o = C * (.62 - .25 * der)[..., None] * (1.05 - .55 * np.abs(g - .45))[..., None]; par_ = np.exp(-((dx(W * .3) / 420) ** 2 + ((y - 470) / 260) ** 2)) + .8 * np.exp(-((dx(W * .78) / 330) ** 2 + ((y - 520) / 220) ** 2)); o = o * 1.0 + K(*hava) * (.16 + .42 * der * (1 - np.abs(g - .5)) + .62 * par_)[..., None]; d = koy(ad + 'duv_uz', o)
    # öndeki kat: tavandan sarkan, yerden çıkan kaya
    ust = np.zeros(W, np.float32); alt = np.zeros(W, np.float32); X = np.arange(W)
    for _ in range(46): c, w, b_ = r.randint(W), r.uniform(12, 46), r.uniform(60, 330) * r.rand() ** .5; q = np.abs(X - c); q = np.minimum(q, W - q); ust = np.maximum(ust, b_ * np.clip(1 - q / w, 0, 1) ** .82)
    for _ in range(30): c, w, b_ = r.randint(W), r.uniform(16, 60), r.uniform(40, 200) * r.rand() ** .5; q = np.abs(X - c); q = np.minimum(q, W - q); alt = np.maximum(alt, b_ * np.clip(1 - q / w, 0, 1) ** .85)
    n1, n2 = fb(8, W, 5, r, 6)[0], fb(8, W, 5, r, 6)[0]; ust += 96 + n1 * 120; alt += 150 + n2 * 110; m = np.zeros((HH, W), np.float32); m = np.maximum(m - 26, ust[None] - y); m = np.maximum(m, y - (HH - alt[None]))
    for _ in range(2): c = r.uniform(.1, .9) * W; w = r.uniform(46, 90); s = w * (1 + 2.6 * np.abs(y / HH - .5) ** 2 * 2) + fb(HH, W, 9, r, 5) * 60; m = np.maximum(m, s - dx(c))
    m = m + fb(HH, W, 22, r, 6, .5) * 26; n_, e_, st_, _c = cv2.connectedComponentsWithStats((m > 0).astype(np.uint8)); m = np.where(np.isin(e_, [i for i in range(1, n_) if st_[i, 1] < 4 or st_[i, 1] + st_[i, 3] > HH - 4]), m, -9.);  ke = np.clip(m / 34, 0, 1); H2 = H * .6 + np.sqrt(ke) * 34; C2 = isik(H2, C * 1.25 + .02, .40, par=par); a = np.clip(m / 2.4, 0, 1); return d | koy(ad + 'duv_yk', C2 * .72 * (.45 + .55 * ke)[..., None], a)
def kemer(H, C, D, cx, gen, yuk, tab, r, tas):  # duvara oyulmuş kemerli göz
    d = dx(cx); yy = tab - y; ust = yuk - gen; ic = np.where(yy < ust, gen - d, gen - np.hypot(d, yy - ust)); ic = np.where(yy < 0, -1, ic); hal = (ic > -34) & (ic <= 0) & (yy > -4); ac = np.arctan2(yy - ust, np.where(np.abs((x - cx + W / 2) % W - W / 2) < 1e-3, 1e-3, (x - cx + W / 2) % W - W / 2)); bol = np.where(yy < ust, yy / 44, ac * gen / 40); f = bol % 1; kenar = np.minimum(np.minimum(f, 1 - f) * 40, np.minimum(-ic, 34 + ic)); hh = 9 * np.clip(kenar / 5, 0, 1) + 4; H[hal] = hh[hal] + fb(HH, W, 60, r, 4)[hal] * 3; C[hal] = (tas * (.8 + .4 * r.rand(4096)[(np.floor(bol).astype(int) * 7 + int(cx)) % 4096])[..., None])[hal]; D[ic > 0] = np.minimum(D[ic > 0], .10 + .55 * np.exp(-ic[ic > 0] / 9)); return ic > 0
def tas(ad, r, c0, c1, yosun, hava, sutun, goz):
    C, H = duvar(HH, W, r, 15, 21, c0, c1, 5, yosun); taban = duvar.__globals__['kr'](np.zeros((HH, W), np.float32), K(*c1), K(*c1)); H = H.copy(); C0 = np.ones((HH, W, 3), np.float32) * K(*c0) * .5 + K(*c1) * .5; D = np.ones((HH, W), np.float32); ren = C.copy(); m = np.zeros((HH, W), bool); Hk = np.zeros_like(H); Ck = C0.copy(); hal = np.zeros((HH, W), bool)
    for cx, g, yk in goz: q0 = Hk.copy(); m |= kemer(Hk, Ck, D, cx, g, yk, HH - 190, r, K(*c1))
    hal = Hk > 0; ren[hal] = isik(Hk, Ck, .6)[hal]; uz = fb(HH, W, 6, r, 5); ren[m] = (ren * .16 + K(*hava) * (.20 + .5 * sm(uz, -.4, .5) * (1 - y / HH * .6))[..., None])[m]; ren = ren * np.where(m, 1, D)[..., None]; g = y / HH; ren = ren * (.88 - .5 * np.abs(g - .55))[..., None]; ren = ren * .8 + K(*hava) * .07; d = koy(ad + 'duv_uz', ren)
    # ön kat: sütunlar ve üst kiriş
    a = np.zeros((HH, W), np.float32); H2 = np.zeros((HH, W), np.float32); golge = np.ones((HH, W), np.float32); Cs, Hs = duvar(HH, W, r, 11, 26, tuple(v * 1.15 for v in c0), tuple(v * 1.15 for v in c1), 4, yosun)
    for cx, gen in sutun:
        d_ = dx(cx); b = np.where((y < 170) | (y > HH - 210), gen * 1.34, gen) + np.where((y > 150) & (y < 170) | (y > HH - 210) & (y < HH - 190), 12, 0); b = b + fb(HH, W, 60, r, 4) * 5; q = b - d_; m = q > 0; a = np.maximum(a, np.clip(q / 2, 0, 1)); H2 = np.where(m, np.sqrt(np.clip(1 - (d_ / np.maximum(b, 1)) ** 2, 0, 1)) * gen * .9, H2); s = ((x - cx + W / 2) % W - W / 2) / np.maximum(b, 1); golge = np.where(m, np.clip(1.05 - .75 * np.clip(s + .25, 0, 1.2) ** 1.4 - .3 * np.clip(-s - .55, 0, 1), .2, 1.1), golge)
    kir = 92 + fb(8, W, 30, r, 4)[0][None] * 6 - y; a = np.maximum(a, np.clip(kir / 2, 0, 1)); golge = np.where(kir > 0, .75, golge); o = Cs * golge[..., None] * 1.1; o = o * (1.0 - .35 * np.abs(g - .5))[..., None]; return d | koy(ad + 'duv_yk', o, a)
T = {'magara': lambda r: magara('magara', r, (.12, .115, .125), (.31, .29, .28), (.16, .20, .26)), 'buz': lambda r: magara('buz', r, (.10, .21, .30), (.34, .55, .66), (.20, .42, .56), .4), 'orumcek': lambda r: magara('orumcek', r, (.11, .12, .09), (.27, .28, .20), (.17, .23, .14)),
 'maden': lambda r: magara('maden', r, (.15, .115, .085), (.38, .29, .21), (.30, .20, .11)),
 'tas': lambda r: tas('tas', r, (.17, .16, .17), (.33, .31, .31), 0, (.14, .15, .21), [(300, 52), (1324, 52)], [(812, 150, 560), (1836, 150, 560)]),
 'tapinak': lambda r: tas('tapinak', r, (.18, .20, .15), (.38, .39, .29), .17, (.17, .27, .23), [(180, 66), (700, 46), (1240, 66), (1720, 46)], [(440, 112, 520), (980, 170, 620), (1480, 112, 520)]),
 'kumt': lambda r: tas('kumt', r, (.33, .23, .14), (.60, .45, .29), 0, (.42, .28, .15), [(260, 70), (1284, 70)], [(560, 96, 430), (770, 96, 430), (980, 96, 430), (1660, 190, 640)])}
if __name__ == '__main__':
    for ad in sys.argv[1:] or T: d = T[ad](np.random.RandomState(sum(map(ord, ad)) * 3)); D = json.load(open(paket.J)); D['doku'].update(d); json.dump(D, open(paket.J, 'w'), separators=(',', ':'))
