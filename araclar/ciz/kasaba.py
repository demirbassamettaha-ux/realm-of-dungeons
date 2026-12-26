"""Kasaba: liman.webp ve reis.webp resimlerinden bina, ağaç, kaya, iskele, zemin, arka plan ve reisi keser. Koordinatlar kaynak pikselidir."""
import numpy as np, cv2
from PIL import Image
from cevre import orgu, sar
Z = 1.25  # atlas: birim başına piksel
def d(x0, y0, x1, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
# ad: kutu, dayanak (x, y), birim/piksel, içi dolu çokgenler, dış sınır, alevler, sönük ışıklar (kapı, pencere)
P = {
 'konak': ((1470,10,1920,350), (1640,338), 2.25, [[(1492,220),(1505,202),(1598,64),(1690,85),(1800,118),(1802,200),(1790,292),(1715,300),(1682,338),(1504,338),(1504,222)]], [(1470,232),(1590,40),(1625,10),(1700,30),(1700,78),(1745,82),(1806,118),(1806,300),(1720,312),(1690,345),(1480,345),(1498,240)], [], [(1612,255,330,.8),(1560,250,200,.5)]),
 'kulube': ((700,375,930,503), (812,492), 2.6, [[(722,410),(750,392),(880,392),(908,425),(908,490),(750,494),(718,470)]], None, [(727,452)], [(825,470,260,.7)]),
 'atolye': ((1372,325,1575,498), (1470,487), 2.7, [[(1384,370),(1410,360),(1570,368),(1566,484),(1392,488),(1392,395)],[(1410,340),(1520,330),(1522,366),(1410,366)]], None, [], [(1420,440,220,.45)]),
 'kulubecik': ((1838,345,1962,500), (1900,491), 2.7, [[(1846,372),(1855,358),(1942,354),(1958,372),(1948,380),(1950,490),(1850,490),(1850,380)]], None, [], []),
 'ambar': ((545,405,662,512), (603,505), 2.7, [[(554,444),(652,444),(652,502),(560,506)]], None, [], []),
 'fici_kume': ((1003,430,1157,566), (1075,557), 2.3, [[(1012,502),(1070,494),(1135,494),(1150,520),(1150,552),(1080,560),(1012,550)]], None, [(1077,460)], []),
 'gozcu': ((735,150,950,365), (815,350), 2.7, [[(752,183),(798,162),(838,182),(836,215),(828,222),(836,310),(870,300),(870,250),(878,234),(936,288),(936,318),(948,322),(948,362),(738,362),(740,318),(762,310),(766,225),(756,215)],[(836,262),(872,235),(880,235),(938,290),(938,362),(836,362)]], [(745,150),(850,150),(848,250),(876,228),(892,236),(950,300),(950,365),(735,365)], [], [(870,320,200,.35)]),
 'kaya1': ((1525,540,1860,728), (1690,700), 2.3, [], None, [], []), 'kaya2': ((1598,690,1965,793), (1780,785), 1.9, [], None, [], []), 'kaya3': ((1175,555,1278,690), (1226,622), 2.4, [], None, [], []),
 'fici_masa': ((1545,500,1692,588), (1575,583), 2.4, [], [(1545,520),(1610,520),(1612,588),(1545,588)], [], []),
 'cam1': ('koyu', (626,218,714,366), (672,350), 3.4, [(671,218),(690,262),(706,318),(700,346),(690,366),(650,366),(626,345),(640,290),(655,250)]),
 'cam3': ('koyu', (1866,0,1975,147), (1919,138), 3.6, [(1919,0),(1938,40),(1950,78),(1975,96),(1972,112),(1955,130),(1930,136),(1928,147),(1908,147),(1905,136),(1872,118),(1880,75),(1900,30)]),
}
def kur(D, H, yaz, duz, diz, G):
    im = cv2.imread(H + '/b_liman.webp')[..., ::-1].astype(np.float32) / 255; L = []; p = D['p']; D.setdefault('alev', {}); D.setdefault('isik', {}); lum = cv2.GaussianBlur(im, (0, 0), 1.2) @ np.float32([.3, .5, .2])
    for k in [k for k, v in p.items() if v[0] == 'kas']: del p[k]
    def ekle(ad, r, a, A, x0, y0, U, k=4, z=Z):  # kaynağın k katı büyütülmüş kesit -> atlas
        s = z * U / k; o = np.dstack([r * a[..., None], a]); o = cv2.GaussianBlur(o, (0, 0), .42 / s) if s < .8 else o; w, h = max(2, round(o.shape[1] * s)), max(2, round(o.shape[0] * s)); o = cv2.resize(o, (w, h), interpolation=cv2.INTER_CUBIC).clip(0, 1); o[..., :3] = np.minimum(o[..., :3], o[..., 3:])
        L.append({'ad': ad, 'c': np.pad(o, ((3, 3), (3, 3), (0, 0))), 'x0': (x0 - A[0]) * U - 3 / z, 'y1': (A[1] - y0) * U + 3 / z, 'z': z})
    def cok(cs, x0, y0, sh, yum=1.6):
        m = np.zeros(sh, np.uint8); [cv2.fillPoly(m, [np.int32([((x - x0) * 4, (y - y0) * 4) for x, y in c])], 255) for c in cs]; return cv2.GaussianBlur(m, (0, 0), yum).astype(np.float32) / 255
    for ad, v in P.items():
        if v[0] == 'koyu':
            _, (x0, y0, x1, y1), A, U, c = v; q = im[y0*4:y1*4, x0*4:x1*4]; l = lum[y0*4:y1*4, x0*4:x1*4]; h = len(q); es = .40 if ad != 'cam3' else .42; a = np.clip((es - l) / .07, 0, 1) * cok([c], x0, y0, l.shape); alt = np.clip((h - np.arange(h)) / 50, 0, 1)[:, None]; ekle(ad, q, a * alt, A, x0, y0, U); continue
        (x0, y0, x1, y1), A, U, ic, dis, al, isk = v; q = im[y0*4:y1*4, x0*4:x1*4]; a = cv2.imread(f'{H}/a_{ad}.png', 0).astype(np.float32) / 255; a = cv2.resize(a, (q.shape[1], q.shape[0]), interpolation=cv2.INTER_CUBIC); a = np.clip((a - .35) / .4, 0, 1)
        if ic: a = np.maximum(a, cok(ic, x0, y0, a.shape))
        if dis: a = a * cok([dis], x0, y0, a.shape)
        if ad == 'gozcu': l = lum[y0*4:y1*4, x0*4:x1*4]; g = np.clip((.50 - l) / .08, 0, 1); g[66*4:] = 1; g[:, 100*4:135*4] = np.minimum(g[:, 100*4:135*4], np.clip((.46 - l[:, 100*4:135*4]) / .06, 0, 1)); a = a * g  # kulenin içinden gök görünür
        ekle(ad, q, a, A, x0, y0, U)
        if al: D['alev'][ad] = [[round((x - A[0]) * U, 1), round((A[1] - y) * U, 1)] for x, y in al]
        if isk: D['isik'][ad] = [[round((x - A[0]) * U, 1), round((A[1] - y) * U, 1), r, g] for x, y, r, g in isk]
    # iskele: güverte ve altındaki kazıklar; kayalık kıyıya bağlanır
    x0, y0, x1, y1 = 322, 500, 775, 646; q = im[y0*4:y1*4, x0*4:x1*4]; h = len(q); a = cok([[(322,518),(455,511),(553,507),(560,498),(570,507),(640,511),(660,511),(700,512),(775,514),(775,646),(322,646)]], x0, y0, q.shape[:2]) * np.clip((h - np.arange(h)) / 110, 0, 1)[:, None]; a[:, :3] = 1 * a[:, 3:4]; ekle('iskele', q, a, (322, 526), x0, y0, 2.6)
    # reis: dört duruş
    r = cv2.imread(H + '/b_reis.webp')[..., ::-1].astype(np.float32) / 255; r = cv2.resize(r, None, fx=.75, fy=.75, interpolation=cv2.INTER_AREA)
    for ad, (bx0, by0, bx1, by1), ay in (('r_isaret', (520,628,770,1000), 667), ('r_oku', (765,625,950,1000), 822), ('r_kol', (955,625,1118,1000), 1022), ('r_ac', (1125,630,1368,1000), 1215)):
        q = r[(by0-620)*3:(by1-620)*3, (bx0-515)*3:(bx1-515)*3]; a = cv2.imread(f'{H}/a_{ad}.png', 0).astype(np.float32) / 255; a = cv2.resize(a, (q.shape[1], q.shape[0]), interpolation=cv2.INTER_CUBIC); a = np.clip((a - .3) / .45, 0, 1)
        if ad == 'r_ac': a[(800-by0)*3:, (1303-bx0)*3:] = 0
        k = np.pad(a, 6); k = cv2.GaussianBlur(cv2.dilate(k, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))), (0, 0), 1.2); q = np.pad(q * a[..., None], ((6, 6), (6, 6), (0, 0))); q = q + np.float32([.03, .025, .05]) * np.maximum(k - np.pad(a, 6), 0)[..., None]; a = np.maximum(k, np.pad(a, 6)); ekle(ad, q / np.maximum(a, .01)[..., None], a, (ay, 990), bx0 - 2, by0 - 2, 1 / 2.3, 3, 2.7)
    q = cv2.imread(H + '/reis.webp')[608:752, 1360:1504, ::-1].astype(np.float32) / 255; m = np.zeros((576, 576), np.uint8); cv2.fillPoly(m, [np.int32([(290, 14), (548, 284), (290, 556), (30, 284)])], 255); m = cv2.resize(m, (144, 144), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; ekle('unlem', q, m, (72, 72), 0, 0, .42, 1, 2.38)
    W = 2048; h = diz(L, W); T = np.zeros((h, W, 4), np.float32)
    for q in L: y, x = q['c'].shape[:2]; T[q['y']:q['y'] + y, q['x']:q['x'] + x] = duz(q['c']); p[q['ad']] = ['kas', q['x'], q['y'], x, y, round(q['x0'], 2), round(q['y1'], 2), q['z']]
    yaz('kas', T, 87)
    # taş döşeme: reisin durduğu yükselti
    r = cv2.imread(H + '/reis.webp')[904:1022, 0:492]; m = np.zeros(r.shape[:2], np.uint8); m[:14, 134:234] = 255; r = cv2.inpaint(r, m, 5, cv2.INPAINT_TELEA); r = r[..., ::-1].astype(np.float32) / 255; r = cv2.resize(r, None, fx=1.3, fy=1.3, interpolation=cv2.INTER_CUBIC).clip(0, 1); r = np.hstack([r, r[:, ::-1]]); h = len(r); a = np.clip((h - np.arange(h)) / (h * .2), 0, 1)[:, None]; k = 1.04; yaz('kzemin_ust', np.dstack([(r * 1.12).clip(0, 1), np.broadcast_to(a, r.shape[:2])]), 90); D['doku']['kzemin_ust'] = {'en': r.shape[1] / 1.3 * .82, 'boy': h / 1.3 * .82, 'ust': 12}
    N = 640; s = im[572*4:716*4, 1540*4:1830*4]; s = cv2.resize(s, None, fx=.62, fy=.62, interpolation=cv2.INTER_AREA); q = orgu(s, N + 60, 170, 56)[:N + 60, :N + 60]; q = sar(sar(q, 60, 0), 60, 1); yaz('kzemin_ic', q * [.62, .60, .68], 84); D['doku']['kzemin_ic'] = {'en': N / 1.35, 'boy': N / 1.35}
    g = cv2.resize(im[:640*4, :1440*4], (2048, 910), interpolation=cv2.INTER_AREA); yaz('kgok', g, 86); D['doku']['kgok'] = {'en': 1440 * 1.42, 'boy': 640 * 1.42, 'yer': (640 - 478) * 1.42}
    r = cv2.imread(H + '/reis.webp')[..., ::-1].astype(np.float32) / 255
    for ad, (x0, y0, x1, y1) in {'y_sakin': (1345,18,1508,190), 'y_kizgin': (1345,205,1508,380), 'y_dusun': (1345,395,1508,575)}.items():
        a = cv2.imread(f'{H}/a_{ad}.png', 0).astype(np.float32) / 255; a = np.clip((a - .25) / .5, 0, 1); o = np.dstack([r[y0:y1, x0:x1], a]); Image.fromarray((o.clip(0, 1) * 255).astype(np.uint8), 'RGBA').save(f'{G}/s/{ad}.webp', quality=90, method=6)
