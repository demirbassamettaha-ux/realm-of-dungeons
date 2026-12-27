"""NESNELER: kullanıcının iki nesne resminden (nesne1, nesne2; b_* 3 kat büyütülmüş) ağaç, çadır, araba, kule, heykel… keser.
python3 araclar/ciz/nesneler.py -> g/ndoga, g/nkoy, g/nharp. Alevler resimden silinir, oyunda canlı alev yanar (alev listesi)."""
import sys, os, json, numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import paket
from orman import ton
B = 3; Z = 1.6
# ad: (atlas, resim, kutu, oyundaki boy, silinen kutular, alevler [x,y], ışıklar [x,y,yarıçap,güç])
P = {
 'ncam': ('doga', 1, (10,4,186,302), 640, [(118,284,190,302),(40,288,88,302)], [], []), 'ncam2': ('doga', 1, (142,14,250,326), 600, [(142,14,158,120),(142,250,176,326),(142,296,214,326)], [], []), 'nagac': ('doga', 1, (240,10,514,345), 600, [(414,268,514,345)], [], []),
 'ncam3': ('doga', 1, (754,22,846,272), 540, [], [], []), 'ncam4': ('doga', 1, (842,8,964,242), 580, [], [], []), 'ncam5': ('doga', 1, (942,14,1038,306), 600, [(942,232,972,306)], [], []), 'ncams': ('doga', 1, (714,142,776,272), 280, [], [], []),
 'ncamk': ('doga', 1, (474,222,556,336), 210, [(474,222,512,262)], [], []), 'nolu': ('doga', 1, (510,15,728,356), 560, [(510,215,552,356),(702,140,728,356),(676,255,728,356)], [], []), 'nkaya1': ('doga', 1, (672,260,924,360), 170, [], [], []), 'nkaya2': ('doga', 1, (672,232,996,360), 230, [(672,232,812,262)], [], []),
 'nkemer': ('harp', 1, (1015,30,1425,360), 540, [], [], []), 'nsancak': ('harp', 1, (1412,18,1550,350), 420, [(1412,170,1425,350)], [], []), 'nfener': ('koy', 1, (1562,45,1660,358), 330, [], [], [(1629,134,250,.55)]),
 'nkule': ('harp', 1, (22,284,238,570), 600, [(100,284,238,300)], [], []), 'naraba': ('koy', 1, (235,386,520,560), 215, [], [], []), 'ncardak': ('koy', 1, (524,378,832,562), 270, [], [], []),
 'notag': ('harp', 1, (832,345,1168,570), 340, [(832,345,984,363),(1000,345,1168,363),(1150,363,1168,500)], [], []), 'ntezgah': ('koy', 1, (1152,372,1472,566), 280, [], [], [(1310,465,230,.35)]), 'nkafes': ('harp', 1, (1488,366,1648,578), 350, [], [], []),
 'nkazik': ('harp', 1, (14,578,190,710), 175, [], [], []), 'ncit1': ('koy', 1, (202,567,352,684), 150, [], [], []), 'ncit2': ('koy', 1, (356,584,528,686), 128, [], [], []), 'ncapraz': ('harp', 1, (536,572,724,702), 155, [], [], []),
 'nsur1': ('koy', 1, (712,586,938,726), 200, [], [], []), 'nsur2': ('koy', 1, (942,588,1130,720), 190, [(1010,708,1040,720)], [], []), 'nfici': ('koy', 1, (1134,600,1268,740), 170, [], [], []), 'nip1': ('koy', 1, (1282,580,1413,752), 240, [], [], []), 'nip2': ('koy', 1, (1416,575,1662,752), 240, [], [], []),
 'ntabela': ('koy', 1, (22,714,136,926), 220, [], [], []), 'nmangal': ('koy', 1, (142,782,244,918), 150, [], [(192,790)], []), 'nmesale': ('harp', 1, (254,733,324,910), 215, [], [(285,741)], []), 'nfener2': ('koy', 1, (328,686,423,910), 240, [], [], [(402,772,230,.5)]),
 'nkuyu': ('koy', 1, (425,702,622,900), 235, [], [], []), 'nbank': ('koy', 1, (620,775,750,870), 88, [], [], []), 'nmasa': ('koy', 1, (758,757,946,890), 118, [], [], []), 'nates': ('koy', 1, (946,708,1112,888), 200, [], [(1026,842)], []),
 'nors': ('koy', 1, (1115,762,1216,872), 98, [], [], []), 'nbile': ('koy', 1, (1215,765,1310,858), 88, [], [], []), 'nsivri': ('harp', 1, (1318,770,1426,852), 78, [], [], []), 'nkasa': ('koy', 1, (1434,784,1512,850), 66, [], [], []), 'ncuval': ('koy', 1, (1520,778,1582,856), 66, [], [], []),
 'nkutuk': ('koy', 1, (1232,872,1300,918), 36, [], [], []), 'nkalkan': ('harp', 1, (1408,856,1460,927), 62, [], [], []), 'nkafa': ('harp', 1, (1610,886,1653,925), 27, [], [], []), 'nsandik': ('harp', 1, (1315,860,1381,917), 66, [], [], []),
 'nheykel': ('harp', 2, (12,34,274,560), 470, [], [], []), 'ndarag': ('harp', 2, (272,50,464,550), 420, [], [], []), 'nsancak2': ('harp', 2, (466,30,634,548), 430, [], [], []), 'nocak': ('harp', 2, (624,226,830,548), 270, [], [(712,250)], []),
 'nsurk': ('harp', 2, (800,168,1082,540), 300, [], [], []), 'ndikit': ('harp', 2, (1072,46,1318,536), 400, [(1262,46,1318,470)], [], [(1170,230,260,.0)]), 'nkazan': ('harp', 2, (1262,70,1536,536), 270, [(1262,440,1312,536)], [(1399,470)], []),
 'nkemer2': ('harp', 2, (0,562,390,970), 430, [(322,562,390,905),(0,562,136,582)], [], []), 'nkervan': ('koy', 2, (322,588,676,950), 300, [], [], []), 'nkafes2': ('harp', 2, (682,586,828,944), 230, [], [], []), 'nmancinik': ('harp', 2, (836,560,1245,952), 370, [], [], []), 'nfener3': ('koy', 2, (1240,575,1532,962), 320, [], [], [(1265,665,240,.5)])}
LU = {'nagac', 'nolu', 'nkemer', 'nkemer2', 'nates', 'nkazan', 'nip2', 'nip1', 'nfener', 'ncardak', 'notag', 'nmesale', 'nsur1', 'ncit2', 'ncit1'}  # maskenin atladığı yerler parlaklıktan tamamlanır
def zemin(im):  # resmin düz koyu fonu: pürüzsüz yerlerden ikinci derece yüzey
    k = 12; l = cv2.resize(im.max(2), (im.shape[1] // k, im.shape[0] // k), interpolation=cv2.INTER_AREA); f = cv2.resize(im.max(2) ** 2, l.shape[::-1], interpolation=cv2.INTER_AREA); s = np.sqrt(np.maximum(f - l * l, 0)); h, w = l.shape; y, x = np.mgrid[0:h, 0:w]; x = x / w - .5; y = y / h - .5; T = np.stack([np.ones_like(x), x, y, x * x, y * y, x * y, x ** 3, y ** 3], -1); m = (s < .006) & (l < .16)
    for _ in range(4): c = np.linalg.lstsq(T[m], l[m], rcond=None)[0]; r = l - T @ c; m = (s < .006) & (np.abs(r) < .02)
    return cv2.resize((T @ c).astype(np.float32), im.shape[1::-1], interpolation=cv2.INTER_CUBIC)
def kes(im, bg, ad, kut, sil, al):
    x0, y0, x1, y1 = kut; q = im[y0*B:y1*B, x0*B:x1*B].copy(); h, w = q.shape[:2]; a = cv2.resize(cv2.imread(f'{paket.H}/a_{ad}.png', 0), (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255; a = np.clip((a - .42) / .36, 0, 1); el = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2)
    if ad in LU:
        d = cv2.GaussianBlur(q.max(2), (0, 0), 1.0) - bg[y0*B:y1*B, x0*B:x1*B]; agac = ad in ('nagac', 'nolu'); t = (d > (.05 if agac else .032 if ad in ('nates', 'nkazan', 'nkemer2') else .06)).astype(np.uint8); t = cv2.morphologyEx(t, cv2.MORPH_CLOSE, el(3 if agac else 4)); n, e, st, _ = cv2.connectedComponentsWithStats(t); t = np.isin(e, [i for i in range(1, n) if st[i, 4] > 420]).astype(np.uint8)
        if ad in ('nkemer', 'nkemer2', 'nsur1', 'nates', 'nkazan'): 
            n, e, st, _ = cv2.connectedComponentsWithStats(1 - t, connectivity=4)
            for i in range(1, n):
                if st[i, 4] < (900 if ad in ('nates', 'nkazan') else 5200): t[e == i] = 1
        a = np.maximum(a, np.clip((cv2.GaussianBlur(t.astype(np.float32), (0, 0), 1.4) - .4) / .4, 0, 1))
    for bx in sil: a[max(0, (bx[1]-y0)*B):(bx[3]-y0)*B, max(0, (bx[0]-x0)*B):(bx[2]-x0)*B] = 0
    n, e, st, _ = cv2.connectedComponentsWithStats((a > .3).astype(np.uint8)); enb = st[1:, 4].max(); a = a * cv2.dilate(np.isin(e, [i for i in range(1, n) if st[i, 4] > max(enb * .006, 160)]).astype(np.uint8), np.ones((5, 5), np.uint8))
    a = a * np.clip((h - 1 - np.arange(h)) / 9, 0, 1)[:, None]
    if ad.startswith(('ncam', 'nkaya')): x = np.arange(w); a = a * np.clip(np.minimum(x, w - 1 - x) / 26, 0, 1)[None] ** .7; a = a * (1 - .0 * a)
    return ton(q * 1.05), a
def kur(D):
    IM = {i: cv2.imread(f'{paket.H}/b_nesne{i}.webp')[..., ::-1].astype(np.float32) / 255 for i in (1, 2)}; BG = {i: zemin(v) for i, v in IM.items()}; p = D['p']; A = {}
    for k in [k for k, v in p.items() if v[0] in ('ndoga', 'nkoy', 'nharp')]: del p[k]; D['alev'].pop(k, None); D['isik'].pop(k, None)
    for ad, (at, i, kut, boy, sil, al, isk) in P.items():
        q, a = kes(IM[i], BG[i], ad, kut, sil, al); ys, xs = np.nonzero(a > .3); y1_, xa, xb = ys.max(), xs.min(), xs.max(); U = boy / (y1_ - ys.min()); s = Z * U; z = Z
        if ad in ('nocak', 'nmangal', 'nmesale', 'nates', 'nkazan'):  # resimdeki alev gider
            hs = q; al_ = ((hs[..., 0] > .75) & (hs[..., 0] - hs[..., 2] > .42)).astype(np.float32); al_ = cv2.GaussianBlur(cv2.dilate(al_, np.ones((5, 5))), (0, 0), 2); 
            if ad in ('nocak', 'nmangal', 'nmesale'): top = np.clip((np.arange(len(a)) - 0) / 14, 0, 1)[:, None]; a = a * top
        o = np.dstack([q * a[..., None], a]).astype(np.float32); o = cv2.GaussianBlur(o, (0, 0), .40 / s) if s < .85 else o; h, w = o.shape[:2]; w2, h2 = max(2, round(w * s)), max(2, round(h * s)); o = cv2.resize(o, (w2, h2), interpolation=cv2.INTER_CUBIC).clip(0, 1); o[..., :3] = np.minimum(o[..., :3], o[..., 3:]); m = o[..., 3] > .02; yy, xx = np.nonzero(m); o = o[yy.min():yy.max() + 1, xx.min():xx.max() + 1]
        cx = (xa + xb) / 2; X0 = xx.min() / z - cx * U; Y1 = (y1_ * U) - yy.min() / z; A.setdefault('n' + at, []).append({'ad': ad, 'c': np.pad(o, ((3, 3), (3, 3), (0, 0))), 'x0': X0 - 3 / z, 'y1': Y1 + 3 / z, 'z': z}); f = lambda x, y: [round(((x - kut[0]) * B - cx) * U, 1), round((y1_ - (y - kut[1]) * B) * U, 1)]
        if al: D['alev'][ad] = [f(*v) for v in al]
        if isk: D['isik'][ad] = [[*f(x, y), r, g] for x, y, r, g in isk if g]
    for at, L in A.items():
        W = 2048; h = paket.diz(L, W); T = np.zeros((h, W, 4), np.float32)
        for q in L: y, x = q['c'].shape[:2]; T[q['y']:q['y'] + y, q['x']:q['x'] + x] = paket.duz(q['c']); p[q['ad']] = [at, q['x'], q['y'], x, y, round(float(q['x0']), 2), round(float(q['y1']), 2), q['z']]
        paket.yaz(at, T, 84)
if __name__ == '__main__': D = json.load(open(paket.J)); kur(D); json.dump(D, open(paket.J, 'w'), separators=(',', ':'))
