"""MANZARALAR: uzak dağ, çöl, bataklık, ova ve savaş alanı ufukları. Yükseklik haritası (sırtlı gürültü + aşınma) numpy ile
ışıklandırılıp uzaktan yakına boyanır; renk ve hava, kullanıcının orman ve liman resimlerindeki tona göre seçilir.
python3 araclar/ciz/manzara.py [ad…] -> g/<ad>gok.webp ve parcalar.json doku kaydı"""
import sys, os, json, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
W, HH = 2048, 735
def gur(n, k, r, uz=1):  # döngülü yumuşak gürültü, n x n, k hücre
    g = r.rand(max(2, k // uz), k).astype(np.float32); g = np.pad(g, 3, 'wrap'); s = cv2.resize(g, (int((k + 6) * n / k), int((g.shape[0]) * n * 1.0 / (g.shape[0] - 6))), interpolation=cv2.INTER_CUBIC); a = int(3 * n / k); b = int(3 * n / (g.shape[0] - 6)); return s[b:b + n, a:a + n] * 2 - 1
def fbm(n, k, okt, r, d=.5):
    o = np.zeros((n, n), np.float32); a = 1; t = 0
    for _ in range(okt):
        if k > n // 2: break
        o += a * gur(n, k, r); t += a; a *= d; k *= 2
    return o / t
def sirt(n, k, okt, r, d=.52, kes=2.0):  # sırtlı çok kesirli gürültü: keskin dağ sırtları
    o = np.zeros((n, n), np.float32); a = 1; w = 1; t = 0
    for _ in range(okt):
        if k > n // 2: break
        s = (1 - np.abs(gur(n, k, r))) ** kes; o += a * s * w; w = np.clip(s * 1.6, 0, 1); t += a; a *= d; k *= 2
    return o / t
def egri(h, wx, wy): n = h.shape[0]; y, x = np.mgrid[0:n, 0:n].astype(np.float32); return cv2.remap(h, (x + wx) % (n - 1), (y + wy) % (n - 1), cv2.INTER_LINEAR)
def bulut(r, w, h, az, kont, uz=3.2, k=5):  # yatayda uzayan bulut kümeleri: (yoğunluk, ışık alan kenar)
    n = 1024; f = fbm(n, k, 7, r, .55); f2 = fbm(n, k, 7, r, .55); f = egri(f, f2 * 70, f2 * 40); yk = int(n * min(1, h / w * uz)); q = cv2.resize(f[n // 5:n // 5 + yk] if n // 5 + yk < n else f[:yk], (w, h), interpolation=cv2.INTER_CUBIC); d = np.clip((q - az) * kont, 0, 1); d = d * d * (3 - 2 * d); return d, q
def ciz(ad, yuk, renk, *, kam=.35, ufuk=.60, odak=1.25, zson=9., zbas=.55, sis=(.6, .65, .72), sisg=.30, gokust=(.2, .25, .35), gokalt=(.7, .72, .75), gunes=(-.6, .55, -.35), bul=None, tohum=5, ek=None, kaydir=0, adim=2100, gol=1.0, yakin=None):
    r = np.random.RandomState(tohum); H = yuk(r); n = H.shape[0]; gy, gx = np.gradient(cv2.GaussianBlur(H, (0, 0), .6)); olc = 7.0 / n; nx, nz = -gx / olc, -gy / olc; L = np.sqrt(nx * nx + nz * nz + 1); S = np.float32(gunes); S = S / np.linalg.norm(S); isik = np.clip((nx * S[0] + S[1] + nz * S[2]) / L, 0, 1)
    # sırtların düşürdüğü gölge: güneşe doğru yürür
    sh = np.ones_like(H); sx, sz = S[0] / np.hypot(S[0], S[2]), S[2] / np.hypot(S[0], S[2]); eg = S[1] / np.hypot(S[0], S[2])
    for i in range(1, 46): d = i * 2.4; q = np.roll(H, (int(round(-sz * d)), int(round(-sx * d))), (0, 1)); sh = np.minimum(sh, np.clip(1 - (q - H - d * olc * eg) * 30, .0, 1))
    sh = cv2.GaussianBlur(sh, (0, 0), 1.2) * gol + 1 - gol; ao = np.clip(1 + (H - cv2.GaussianBlur(H, (0, 0), 14)) * 4.2, .45, 1.25); ao2 = np.clip(1 + (H - cv2.GaussianBlur(H, (0, 0), 3)) * 14, .6, 1.3)
    C = renk(H, 1 / L, isik, r) * ((isik * sh)[..., None] * np.float32([1.12, 1.03, .90]) * 1.0 + np.float32([.27, .32, .40]) * (ao * .9)[..., None]) * ao2[..., None]; C = C.astype(np.float32)
    ss = 1; w, h = W * ss, HH * ss; yy = np.arange(h)[:, None] / h; img = np.float32(gokust) * (1 - yy[..., None] / ufuk).clip(0, 1) ** .8 + np.float32(gokalt) * (1 - (1 - yy[..., None] / ufuk).clip(0, 1) ** .8); img = np.repeat(img, w, 1).astype(np.float32)
    if bul:
        for az, kont, isk, golg, uz, k, guc in bul:
            d, q = bulut(r, w, int(h * ufuk) + 60, az, kont, uz, k); y0 = cv2.GaussianBlur(q, (0, 0), 9); y0 = np.vstack([np.repeat(y0[:1], 14, 0), y0[:-14]]); ke = np.clip((q - y0) * 3.5 + .45, 0, 1)[..., None]; cb = np.float32(golg) * (1 - ke) + np.float32(isk) * ke; a = (d * guc * np.clip(1.15 - (np.arange(d.shape[0]) / d.shape[0]) ** 6, 0, 1)[:, None])[..., None]; img[:d.shape[0]] = img[:d.shape[0]] * (1 - a) + cb * a
    if ek: img = ek(img, r)
    X = (np.arange(w) - w / 2) / h; uf = int(h * ufuk); f = odak * h
    zs = np.geomspace(zson, zbas, adim); ybuf = np.full(w, h, int); satir = np.arange(h)[:, None]; SI = np.float32(sis)
    for z in zs:
        px = (X * z / odak * 1.0 * n / 7.0 + n / 2 + kaydir) % (n - 1); pz = np.full(w, (z * n / 7.0) % (n - 1), np.float32); hh = cv2.remap(H, px.astype(np.float32)[None], pz[None], cv2.INTER_LINEAR)[0]; cc = cv2.remap(C, px.astype(np.float32)[None], pz[None], cv2.INTER_LINEAR)[0]
        if yakin: hh = hh * sm(z, *yakin)
        y = uf - (hh - kam) / z * f; t = 1 - np.exp(-max(0, z - zbas) * sisg); cc = cc * (1 - t) + SI * t; yi = y.astype(int); a0 = max(0, yi.min()); en = min(h, int(yi.max()) + 26)
        if a0 >= h: continue
        m = np.clip(satir[a0:en] - y[None] + 1, 0, 1)[..., None].astype(np.float32); alt = np.clip((satir[a0:en] - y[None]) < 60, 0, 1)[..., None]; m = m * alt; img[a0:en] = img[a0:en] * (1 - m) + cc[None] * m
    g = cv2.GaussianBlur(img, (0, 0), 14); img = img * .93 + g * .10; img = img + (r.randn(h, w, 1) * .012).astype(np.float32); return img.clip(0, 1)
kar = lambda *c: np.float32(c)
def kr(m, a, b): m = m[..., None]; return a * (1 - m) + b * m
def sm(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
N = 1400
def dag_h(r): a = sirt(N, 5, 8, r); b = fbm(N, 4, 3, r); a = egri(a, b * 40, b * 30); y = np.linspace(0, 1, N)[:, None]; return (a * (.75 + .5 * b)).astype(np.float32) * 1.25 * (.25 + .95 * sm(y, .10, .5)) + .06 * b
def dag_r(k0, k1):
    def f(H, dz, i, r):
        g = fbm(N, 24, 6, r); kaya = kr(sm(g, -.3, .4), kar(.20, .205, .22), kar(.40, .39, .39)); ot = kr(sm(g, -.2, .3), kar(.10, .13, .08), kar(.22, .24, .13)); c = kr(sm(dz + g * .15, .50, .72) * sm(-H, -k0, -k0 + .25), kaya, ot); return kr(sm(dz + g * .22, .30, .52) * sm(H + g * .14, k0, k1), c, kar(.93, .96, 1.0))
    return f
def orman_r(c0, c1):  # ağaçlık yamaç
    def f(H, dz, i, r): g = fbm(N, 12, 6, r); t = (r.rand(N, N).astype(np.float32)); t = cv2.GaussianBlur(t, (0, 0), 1.0); t = (t - t.mean()) / t.std(); return kr(sm(g, -.3, .35), kar(*c0), kar(*c1)) * (1 + .22 * t[..., None])
    return f
def tepe_h(yk, k=4, agac=.02):
    def f(r): a = fbm(N, k, 5, r, .42); b = sirt(N, k, 5, r) * .4; t = cv2.GaussianBlur(r.rand(N, N).astype(np.float32), (0, 0), 1.5); t = (t - t.mean()) / t.std(); y = np.linspace(0, 1, N)[:, None]; g = sm(fbm(N, 10, 4, r), -.05, .12); return ((a * .5 + b + .22) * yk * (.35 + 1.0 * sm(y, .05, .8)) + t * agac * g).astype(np.float32)
    return f
def kum_h(r):
    y, x = np.mgrid[0:N, 0:N].astype(np.float32) / N; w = fbm(N, 3, 4, r); d = np.abs(((x * 3 + y * 5 + w * .9) % 1) - .3); d = np.where(((x * 3 + y * 5 + w * .9) % 1) < .3, 1 - d / .3, 1 - d / .7); d2 = (x * 9 - y * 7 + w * 2.2) % 1; d2 = np.where(d2 < .3, d2 / .3, (1 - d2) / .7); h = (d ** 1.4) * .20 + d2 * .045
    m = sirt(N, 5, 7, r); m = sm(fbm(N, 5, 3, r), .10, .22) * sm(y, .30, .5); mesa = np.minimum(1, m * 1.4) * (.75 + .22 * fbm(N, 14, 5, r)); tr = np.floor(mesa * 6) / 6; mesa = mesa * .55 + (tr + sm(mesa * 6 % 1, .6, 1) / 6) * .45; return (h + mesa * .85 * (.6 + .8 * y)).astype(np.float32)
def kum_r(H, dz, i, r):
    g = fbm(N, 30, 5, r); kat = np.sin(H * 70 + g * 3) * .5 + .5; kum = kr(sm(g, -.5, .5), kar(.62, .45, .28), kar(.78, .60, .40)); kaya = kr(kat.astype(np.float32), kar(.42, .24, .15), kar(.64, .41, .26)); return kr(sm(-dz, -.72, -.5), kum, kaya)
def lan_r(H, dz, i, r): g = fbm(N, 26, 6, r); c = sm(-np.abs(fbm(N, 9, 5, r)), -.035, -.004) * sm(-H, -.42, -.2); return kr(sm(g, -.3, .4), kar(.13, .12, .13), kar(.30, .27, .27)) * (1 - c[..., None]) + c[..., None] * kar(3.2, .85, .20)
def bat_h(r): a = fbm(N, 6, 5, r, .5); t = cv2.GaussianBlur(r.rand(N, N).astype(np.float32), (0, 0), 1.7); t = (t - t.mean()) / t.std(); g = sm(a, .0, .16); return (np.maximum(a, 0) * .20 + g * (.05 + .045 * t)).astype(np.float32)
def bat_r(H, dz, i, r): g = fbm(N, 20, 5, r); su = kar(.34, .38, .33) * (1.25 + .4 * g[..., None]); return kr(sm(H, .004, .03), su, kr(sm(g, -.3, .4), kar(.06, .085, .05), kar(.20, .22, .11)))
A = {
 # Kuzgun Çayırları: sabah, uzakta yumuşak tepeler ve koruluklar
 'cayir': dict(yuk=tepe_h(.55), renk=orman_r((.13, .18, .07), (.40, .38, .17)), kam=.52, ufuk=.56, sis=(.72, .70, .66), sisg=.26, gokust=(.33, .43, .55), gokalt=(.90, .80, .66), gunes=(.7, .50, .55), bul=[(.02, 2.4, (.98, .90, .78), (.55, .56, .60), 3.4, 4, .85)], tohum=11),
 'savas': dict(yuk=tepe_h(.42, 4, .008), renk=orman_r((.13, .11, .10), (.31, .25, .20)), kam=.42, ufuk=.58, sis=(.42, .33, .30), sisg=.36, gokust=(.15, .12, .14), gokalt=(.60, .41, .31), gunes=(.6, .4, .6), bul=[(-.12, 2.2, (.62, .43, .34), (.19, .16, .17), 3.0, 4, .95)], tohum=23),
 'bat': dict(yuk=bat_h, renk=bat_r, kam=.36, ufuk=.50, yakin=(1.7, 2.4), sis=(.42, .47, .39), sisg=.42, gokust=(.20, .25, .24), gokalt=(.56, .60, .48), gunes=(-.5, .5, .5), bul=[(-.15, 1.6, (.56, .60, .50), (.27, .32, .29), 2.6, 4, .8)], tohum=31),
 'dag': dict(yuk=dag_h, renk=dag_r(.62, .85), kam=.62, ufuk=.62, sis=(.56, .62, .70), sisg=.20, gokust=(.22, .31, .43), gokalt=(.78, .76, .72), gunes=(-.7, .5, .3), bul=[(.0, 2.2, (.92, .88, .82), (.45, .50, .57), 3.2, 4, .85)], tohum=42),
 'karl': dict(yuk=dag_h, renk=dag_r(.02, .22), kam=.60, ufuk=.60, sis=(.70, .77, .85), sisg=.22, gokust=(.36, .46, .58), gokalt=(.82, .86, .90), gunes=(.65, .45, .35), bul=[(-.08, 1.7, (.92, .94, .97), (.58, .65, .73), 3.0, 4, .9)], tohum=57),
 'col': dict(yuk=kum_h, renk=kum_r, kam=.52, ufuk=.54, sis=(.86, .70, .52), sisg=.24, gokust=(.42, .50, .56), gokalt=(.95, .80, .58), gunes=(-.7, .42, .35), bul=[(.12, 2.0, (.98, .90, .76), (.74, .64, .55), 5.0, 3, .55)], tohum=64),
 'lanet': dict(yuk=dag_h, renk=lan_r, kam=.60, ufuk=.62, sis=(.27, .16, .16), sisg=.30, gokust=(.07, .05, .08), gokalt=(.47, .20, .14), gunes=(.6, .35, .6), bul=[(-.15, 2.4, (.50, .23, .16), (.10, .08, .10), 2.8, 4, .95)], tohum=77)}
if __name__ == '__main__':
    import paket
    for ad in sys.argv[1:] or A: im = ciz(ad, **A[ad]); paket.yaz(ad + 'gok', im, 84); D = json.load(open(paket.J)); D['doku'][ad + 'gok'] = {'en': 2090, 'boy': 750, 'yer': 125}; json.dump(D, open(paket.J, 'w'), separators=(',', ':'))
