"""CANLILAR: tek resimden bükülen ağ (iskelet + ağırlık). Kullanıcının kisiler1, kisiler2 ve dusmanlar resimlerindeki kişi ve
yaratıklar kesilir (maske a_n_*, a_d_* ISNet ile), üstüne kare ağ örülür, her düğüm maske içinden en kısa yola göre kemiklere bağlanır.
python3 araclar/ciz/canli.py [ad…] -> g/c_<ad>.webp + n, veri/canli/<ad>.json
Eklemler, 520 (kişi) ya da 400 (yaratık) piksel boyuna getirilmiş kesitin pikselidir; ox kesitin mozaikteki kaymasıdır."""
import sys, os, json, numpy as np, cv2
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import paket, kesim
from PIL import Image
from cevre import gercek
K1 = dict(koylk=(1,72,76,248,506),koyl=(1,306,80,470,506),asker=(1,490,30,690,506),demir=(1,742,76,925,506),tuccar=(1,978,76,1200,506),sifa=(1,1256,84,1436,512),rahip=(1,22,572,296,1006),buyu=(1,300,584,508,1008),okcu=(1,530,592,756,1010),soylu=(1,748,592,956,1010),suclu=(1,1036,594,1226,1010),korucu=(1,1250,590,1488,1012),koyl2=(2,72,74,276,594),koylk2=(2,334,96,512,594),komut=(2,618,76,868,596),demir2=(2,926,72,1182,594),sifa2=(2,1290,94,1520,594))
K2 = dict(iskelet=(314,70,502,372),zombi=(603,64,824,372),ork=(906,70,1144,374),iblis=(1206,56,1460,374),orumcek=(0,608,270,856),kurt=(310,592,537,848),ogre=(610,582,866,862),karasov=(926,566,1144,850),lic=(1246,580,1416,850))
def iki(b, n, p, sL, eL, hL, sR, eR, hR, kL, dL, aL, kR, dR, aR, uL=None, uR=None):  # iki ayaklı: L resimde solda (silah eli), R sağda
    k = [('kok', -1, p, ((p[0] + n[0]) / 2, p[1] * .7 + n[1] * .3)), ('govde', 0, p, n), ('bas', 1, n, (b[0] * 1.35 - n[0] * .35, b[1] * 1.35 - n[1] * .35))]
    if sL: k += [('kolS', 1, sL, eL), ('onS', len(k), eL, uL or hL)]
    if sR: i = len(k); k += [('kolG', 1, sR, eR), ('onG', i, eR, uR or hR)]
    if kL: i = len(k); k += [('butS', 0, kL, dL), ('balS', i, dL, aL), ('butG', 0, kR, dR), ('balG', i + 2, dR, aR)]
    return k
_ = None
# ad: (kaymaX, oyundaki boy, kemikler, öndeki kat çokgeni, öndeki katın kemikleri, silinen çokgenler, göz/ışık noktaları [x,y,rgb])
C = {
 'iskelet': (0, 158, iki((160,45),(155,88),(133,185),(88,80),(58,145),(33,222),(178,90),(185,140),(207,205),(110,195),(98,275),(72,360),(152,200),(183,285),(195,362),(90,275)), [(0,190),(60,190),(62,228),(140,292),(134,312),(112,304),(48,250),(0,232)], ['onS'], [], [(153,38,1,.2,.1),(172,42,1,.2,.1)]),
 'zombi': (249, 160, iki((410,45),(405,85),(387,180),(345,90),(322,150),(290,215),(448,95),(470,155),(505,220),(362,195),(335,275),(312,365),(410,195),(440,275),(455,365)), _, _, [], []),
 'ork': (536, 184, iki((735,45),(722,90),(712,200),(640,95),(592,160),(600,240),(790,110),(795,180),(815,240),(680,215),(640,290),(618,370),(745,215),(770,300),(785,365),(655,310)), [(540,150),(622,150),(626,200),(640,236),(704,280),(696,322),(668,368),(578,326),(598,268),(540,240)], ['onS'], [], []),
 'iblis': (849, 200, iki((1035,85),(1025,120),(1008,215),(940,120),(890,195),(905,285),(1085,125),(1115,210),(1135,300),(975,225),(950,290),(935,375),(1040,225),(1060,300),(1085,370)), _, _, [], [(1028,88,1,.75,.1),(1050,90,1,.75,.1)]),
 'ogre': (355, 236, iki((572,50),(560,90),(560,230),(470,90),(415,170),(405,265),(640,120),(660,200),(680,290),(500,250),(480,310),(470,365),(610,250),(615,320),(620,365),(520,325)), [(355,232),(440,226),(452,250),(560,300),(586,330),(576,390),(520,396),(430,356),(355,300)], ['onS'], [], []),
 'karasov': (721, 196, iki((903,65),(895,105),(885,215),(830,95),(790,170),(800,245),(945,100),(965,180),(985,260),(850,230),(830,310),(808,375),(920,230),(930,310),(945,375),(930,290)), [(728,214),(826,214),(830,236),(1030,306),(1026,332),(1000,330),(812,268),(728,262)], ['onS'], [], [(893,62,.4,.65,1),(912,64,.4,.65,1)]),
 'lic': (1028, 182, iki((1158,60),(1152,110),(1150,205),(1100,115),(1075,165),(1065,195),(1200,120),(1235,190),(1248,250),(1120,240),(1105,310),(1090,380),(1180,240),(1185,310),(1200,380)), _, _, [], [(1064,172,.7,.35,1),(1152,60,.8,.4,1),(1168,60,.8,.4,1)]),
 'kurt': (0, 116, [('kok',-1,(75,165),(150,150)),('govde',0,(150,150),(200,125)),('bas',1,(205,130),(285,170)),('cene',2,(270,210),(300,265)),('kuyruk',0,(68,130),(38,130)),('arS',0,(70,205),(42,270)),('arS2',5,(42,270),(38,335)),('arG',0,(115,230),(125,285)),('arG2',7,(125,285),(132,330)),('onS',1,(150,235),(155,310)),('onS2',9,(155,310),(165,375)),('onG',1,(225,250),(275,300)),('onG2',11,(275,300),(315,365))], _, _, [], [(262,155,1,.25,.12)]),
 'orumcek': (1168, 128, [('kok',-1,(1400,205),(1400,150)),('govde',0,(1385,150),(1355,85)),('bas',0,(1400,170),(1412,190)),('b1',0,(1310,130),(1268,35)),('b1a',3,(1268,35),(1212,108)),('b2',0,(1325,180),(1248,105)),('b2a',5,(1248,105),(1182,310)),('b3',0,(1350,215),(1305,185)),('b3a',7,(1305,185),(1290,378)),('b4',0,(1450,185),(1535,165)),('b4a',9,(1535,165),(1580,315)),('b5',0,(1450,220),(1512,215)),('b5a',11,(1512,215),(1548,378))], _, _, [[(1470,0),(1603,0),(1603,140),(1500,140)]], [(1393,160,1,.2,.1),(1425,162,1,.2,.1)]),
 'suclu': (1122, 156, iki((1243,60),(1240,110),(1238,235),(1170,135),(1155,215),(1160,290),(1305,140),(1318,220),(1328,290),(1210,260),(1200,380),(1190,485),(1265,260),(1290,380),(1305,485),(1152,345)), _, _, [], []),
 'korucu': (1359, 168, iki((1528,60),(1520,105),(1505,235),(1440,130),(1425,220),(1437,290),(1590,135),(1600,215),(1622,280),(1475,260),(1455,390),(1450,490),(1540,260),(1565,385),(1575,480),(1590,390)), [(1371,250),(1381,239),(1402,252),(1419,260),(1423,249),(1444,247),(1460,265),(1459,280),(1499,300),(1532,318),(1582,342),(1601,353),(1611,352),(1616,331),(1638,337),(1639,348),(1626,360),(1637,373),(1634,385),(1616,381),(1605,400),(1603,427),(1599,441),(1572,431),(1556,414),(1542,385),(1566,394),(1582,390),(1593,367),(1574,357),(1502,321),(1456,295),(1444,297),(1420,283),(1417,273),(1396,264)], ['onS'], [], []),
 'okcu': (583, 160, iki((748,70),(745,115),(725,235),(672,150),(655,235),(665,280),(785,150),(810,215),(840,265),(695,260),(680,385),(675,490),(745,260),(745,385),(760,480)), _, _, [], []),
 'asker': (406, 160, iki((520,95),(520,130),(525,245),(455,160),(440,190),(446,215),(583,165),(592,235),(602,290),(495,265),(485,365),(475,480),(550,265),(555,380),(570,485),(455,420)), _, _, [], []),
 'komut': (390, 170, iki((526,40),(525,85),(525,215),(450,110),(410,180),(485,215),(590,120),(605,200),(615,265),(490,230),(475,340),(470,480),(560,230),(580,350),(585,480)), _, _, [[(618,300),(640,300),(640,470),(590,470),(596,350)],[(505,395),(540,395),(540,480),(505,480)]], []),
 'koylk': (0, 146, iki((113,45),(112,90),(118,190),_,_,_,_,_,_,(100,260),(88,350),(75,490),(135,260),(142,350),(140,490)), _, _, [], []),
 'koyl': (206, 154, iki((310,45),(312,90),(312,220),_,_,_,_,_,_,(285,290),(268,385),(258,480),(340,290),(350,390),(365,480)), _, _, [], []),
 'demir': (624, 160, iki((725,45),(728,85),(738,225),_,_,_,_,_,_,(700,330),(695,400),(690,485),(775,330),(785,400),(800,485)), _, _, [], []),
 'tuccar': (845, 156, iki((990,50),(990,95),(990,215),(930,120),(915,180),(885,155),(1045,130),(1065,215),(1078,265),(965,260),(950,370),(940,480),(1020,260),(1035,370),(1050,480)), _, _, [], []),
 'sifa': (1113, 148, iki((1240,50),(1240,95),(1235,185),_,_,_,(1275,130),(1300,165),(1303,120),(1215,260),(1205,370),(1205,490),(1260,260),(1270,370),(1270,490)), _, _, [[(1296,170),(1303,170),(1303,440),(1290,440)]], [(1303,122,.35,.7,1)]),
 'rahip': (0, 166, iki((168,75),(165,120),(165,230),(110,150),(75,190),(52,185),(225,160),(255,205),(290,200),(140,270),(125,380),(100,495),(195,270),(200,380),(210,495),(42,430)), _, _, [], []),
 'buyu': (328, 168, iki((478,80),(478,130),(490,235),(415,150),(385,180),(365,175),(530,170),(555,220),(550,205),(470,270),(440,380),(410,490),(520,270),(530,380),(540,490),(385,430)), _, _, [], [(356,38,.35,.65,1)]),
 'soylu': (864, 152, iki((1015,45),(1013,85),(1025,200),_,_,_,_,_,_,(990,260),(970,370),(985,490),(1050,260),(1065,370),(1050,490)), _, _, [], []),
 'koyl2': (0, 158, iki((92,50),(95,90),(90,215),_,_,_,_,_,_,(65,330),(50,390),(40,490),(115,330),(125,390),(140,490)), _, _, [], []),
 'koylk2': (204, 146, iki((300,45),(305,85),(300,180),_,_,_,_,_,_,(280,260),(270,370),(275,490),(325,260),(335,370),(330,490)), _, _, [], []),
 'demir2': (640, 162, iki((790,45),(790,85),(785,210),(720,130),(690,140),(700,60),(860,130),(870,195),(850,270),(745,330),(740,400),(735,490),(820,330),(835,400),(850,490)), _, _, [], []),
 'sifa2': (895, 150, iki((995,45),(995,90),(1000,215),(945,125),(930,190),(917,265),(1040,120),(1065,185),(1095,180),(975,260),(960,370),(945,490),(1025,260),(1030,370),(1045,490)), _, _, [], [(1100,150,.35,.7,1)])}
UC = {'iskelet': ((62,228),(140,308)), 'ork': ((640,262),(690,310)), 'ogre': ((440,280),(578,370)), 'karasov': ((812,240),(1032,322)), 'korucu': ((1480,310),(1648,400)), 'suclu': ((1158,300),(1152,345)), 'asker': ((446,215),(430,8)), 'zombi': ((300,205),(290,238)), 'iblis': ((900,270),(905,318)), 'lic': ((1070,185),(1062,165)), 'demir2': ((700,60),(645,75)), 'komut': ((420,190),(430,215))}  # silahın dibi ve ucu: vuruş izi oradan geçer
KOYU = {'asker': 1.1, 'karasov': 1.35, 'lic': 1.25}
def cokgen(cs, sh, ox, s): m = np.zeros(sh, np.uint8); [cv2.fillPoly(m, [np.int32([((x - ox) * s, y * s) for x, y in c])], 255) for c in cs]; return m
def kur(ad):
    ox, boy, kem, on, onk, sil, goz = C[ad]; dus = ad in K2; H = paket.H
    if dus: x0, y0, x1, y1 = K2[ad]; im = cv2.imread(H + '/b_dusmanlar.webp'); a = cv2.imread(f'{H}/a_d_{ad}.png', 0); M = 400; oy = 0
    else:
        r, x0, y0, x1, y1 = K1[ad]; im = cv2.imread(f'{H}/b_kisiler{r}.webp'); a = cv2.imread(f'{H}/a_n_{ad}.png', 0); M = 520
        if r == 2: y0, y1 = y0 - 60, y1 - 60
    im = im[y0*3:y1*3, x0*3:x1*3, ::-1].astype(np.float32) / 255; h, w = im.shape[:2]; a = cv2.resize(a, (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
    a = np.clip((a - .40) / .38, 0, 1); 
    if dus: im = gercek(im); l = (im @ np.float32([.3, .55, .15]))[..., None]; im = (l + (im - l) * .92) * np.float32([1, .98, .96])
    im = kesim.ton(im) * KOYU.get(ad, 1); im = im.clip(0, 1); s = h / M  # mozaik pikselinden b pikseline
    if ad == 'asker': t = np.zeros(a.shape, np.uint8); cv2.fillPoly(t, [np.int32([((x - ox) * s, y * s) for x, y in [(430,8),(434,34),(441,62),(446,175),(438,175),(434,64),(423,36)]])], 255); a = np.maximum(a, cv2.GaussianBlur(t, (0, 0), 1.2) / 255.)
    if sil: a = a * (1 - cv2.GaussianBlur(cokgen(sil, a.shape, ox, s), (0, 0), 3) / 255.)
    n, e, st, _c = cv2.connectedComponentsWithStats((a > .4).astype(np.uint8)); kal = np.isin(e, [i for i in range(1, n) if st[i, 4] > st[1:, 4].max() * .03]).astype(np.uint8); a = a * cv2.dilate(kal, np.ones((5, 5), np.uint8)); ys, xs = np.nonzero(a > .4); yb, yt = ys.max(), ys.min()
    govde_ust = yt if ad not in ('asker', 'rahip', 'buyu') else int((kem[2][3][1] - 26) * s); U = boy / (yb - govde_ust)  # sopa ve mızrak boyu şişirmez
    Z = 2.2 if boy < 175 else 2.0; f = Z * U; kat = []
    if on: m = cokgen([on], a.shape, ox, s); ic_ = m; m = cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5), np.uint8)), (0, 0), 1.5) / 255.; ark = a * (1 - m); ic = cv2.morphologyEx((a > .5).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); govm = cokgen([[(b[2][0] + d, b[2][1]) for d in (0,)] + [(b[3][0], b[3][1])] for b in kem], a.shape, ox, s)
    if on:  # öndeki kolun ve silahın arkasında kalan gövde doldurulur
        kc = 4; kn = m > .02; ds = lambda q: cv2.resize(q, (w // kc, h // kc), interpolation=cv2.INTER_AREA); A2 = ds((a * (m < .02)).astype(np.float32)); G2 = np.zeros(A2.shape, np.uint8); [cv2.line(G2, (int((b[2][0] - ox) * s / kc), int(b[2][1] * s / kc)), (int((b[3][0] - ox) * s / kc), int(b[3][1] * s / kc)), 1, int((41 if ad == 'korucu' else 26) * s / kc * (1.0 if b[0][:3] in ('but', 'bal') else 1.4))) for b in kem if b[0] in ('kok', 'butS', 'butG', 'balS', 'balG')]; dol = (ds(m.astype(np.float32)) > .02) & (G2 > 0) & (ds(a.astype(np.float32)) > .5)
        g3 = lambda q: cv2.GaussianBlur(q, (0, 0), 14); q3 = ds(im); w3 = (A2 > .9) * (q3.max(2) < .55) * 1.; w3 = w3.astype(np.float32); ip = np.dstack([g3(q3[..., c] * w3) / (g3(w3) + 1e-4) for c in range(3)]) * .72; ip = cv2.resize(ip.astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC); da = cv2.resize(cv2.GaussianBlur(dol.astype(np.float32), (0, 0), .8), (w, h), interpolation=cv2.INTER_CUBIC); aD = np.clip(da * 1.6 - .3, 0, 1) * (m > .02); Kd = {b[0]: b for b in kem}; GN = {'iskelet': 30, 'ork': 66, 'ogre': 92, 'karasov': 50, 'korucu': 60}.get(ad, 50); lc = np.zeros_like(im); la = np.zeros_like(a)
        for sg in ('bal', 'but'):  # örtülen bacak, öbür bacağın aynı parçasından tamamlanır
            q = lambda k, i: np.float32([(Kd[sg + k][i][0] - ox) * s, Kd[sg + k][i][1] * s]); g0, g1, s0, s1 = q('G', 2), q('G', 3), q('S', 2), q('S', 3); dg, ds_ = g1 - g0, s1 - s0; an = np.arctan2(ds_[1], ds_[0]) - np.arctan2(dg[1], dg[0]); ol = np.clip(np.hypot(*ds_) / np.hypot(*dg), .85, 1.15); R_ = ol * np.float32([[np.cos(an), -np.sin(an)], [np.sin(an), np.cos(an)]]); Mx = np.hstack([R_, (s0 - R_ @ g0)[:, None]])
            tp = np.zeros(a.shape, np.uint8); u1 = g1 + dg / np.hypot(*dg) * (34 * s if sg == 'bal' else 0); cv2.line(tp, tuple(int(v) for v in g0), tuple(int(v) for v in u1), 255, int(GN * s))
            if sg == 'bal': cv2.ellipse(tp, (int(g1[0] + 14 * s), int(g1[1] + 14 * s)), (int(GN * .75 * s), int(26 * s)), 0, 0, 360, 255, -1)
            sa = a * (tp > 0) * (m < .02); wa = cv2.warpAffine(sa, Mx, (w, h), flags=cv2.INTER_LINEAR); wc = cv2.warpAffine(im * sa[..., None], Mx, (w, h), flags=cv2.INTER_LINEAR); lc = lc * (1 - wa[..., None]) + wc; la = la * (1 - wa) + wa
        ip = ip * (1 - la[..., None]) + lc * .9; aD = np.maximum(aD * (0 if ad in ('ogre', 'ork', 'iskelet') else 1), la * (m > .02)); im1 = im * (1 - m[..., None]) + ip * m[..., None]; kat = [(im1, np.maximum(a * (1 - m), aD)), (im, a * m)]
    else: kat = [(im, a)]
    def tem(q): n_, e_, st_, _ = cv2.connectedComponentsWithStats((q > .4).astype(np.uint8)); return q * cv2.dilate(np.isin(e_, [i for i in range(1, n_) if st_[i, 4] > st_[1:, 4].max() * .02]).astype(np.uint8), np.ones((5, 5), np.uint8))
    kat = [(q, tem(al)) for q, al in kat]
    names = [k[0] for k in kem]; J = lambda q: ((q[0] - ox) * s * f, q[1] * s * f)  # çıktı pikseli
    cxp = ((kem[0][2][0]) - ox) * s * f if ad != 'kurt' else (175 - ox) * s * f; ybp = yb * f; dun = lambda x, y: (round((x - cxp) / Z, 1), round((ybp - y) / Z, 1))
    P = []; 
    for kt, (q, al) in enumerate(kat):
        o = np.dstack([q * al[..., None], al]).astype(np.float32); o = cv2.GaussianBlur(o, (0, 0), .40 / f) if f < .85 else o; o = cv2.resize(o, (round(w * f), round(h * f)), interpolation=cv2.INTER_CUBIC).clip(0, 1); o[..., :3] = np.minimum(o[..., :3], o[..., 3:]); yy, xx = np.nonzero(o[..., 3] > .02); X, Y = max(0, xx.min() - 3), max(0, yy.min() - 3); P.append({'c': np.pad(o[Y:yy.max() + 4, X:xx.max() + 4], ((2, 2), (2, 2), (0, 0))), 'X': X - 2, 'Y': Y - 2, 'k': kt})
    W = 512 if max(p['c'].shape[1] for p in P) < 500 else 640; hh = paket.diz(P, W); S = np.zeros((hh, W, 4), np.float32); Nn = np.full((hh, W, 3), .5, np.float32); Nn[..., 2] = 0; V = []; Q = []; son = []
    for p in P:
        c = p['c']; H_, W_ = c.shape[:2]; y, x = p['y'], p['x']; al = c[..., 3]; S[y:y + H_, x:x + W_] = paket.duz(c); rgb = c[..., :3] / np.maximum(al, .05)[..., None]; n = kesim.kabartma(al, 12); lu = cv2.GaussianBlur(rgb.mean(2) * al, (0, 0), 1.6); gy, gx = np.gradient(lu); n[..., 0] = np.clip(n[..., 0] - gx * 1.6, 0, 1); n[..., 1] = np.clip(n[..., 1] + gy * 1.6, 0, 1); mx, mn = rgb.max(2), rgb.min(2); par = np.where((mx - mn < .14) & (mx > .5), .14, .03); Nn[y:y + H_, x:x + W_] = np.dstack([n, par])
        # ağ: karesi çıktı pikselinde; düğüm ağırlığı maske içindeki yola göre
        ka = 15 if ad != 'orumcek' else 11; nx, ny = int(np.ceil((W_ - 4) / ka)), int(np.ceil((H_ - 4) / ka)); gx_ = np.linspace(1, W_ - 1, nx + 1); gy_ = np.linspace(1, H_ - 1, ny + 1); dolu = np.zeros((ny, nx), bool)
        for i in range(ny):
            for j in range(nx): dolu[i, j] = al[int(gy_[i]):int(gy_[i + 1]) + 1, int(gx_[j]):int(gx_[j + 1]) + 1].max() > .04
        kc = 4; ms = cv2.resize(al, (W_ // kc + 1, H_ // kc + 1), interpolation=cv2.INTER_AREA) > .10; mh, mw = ms.shape; idx = np.arange(mh * mw).reshape(mh, mw); E = []; Wt = []
        for dy, dx, d in ((0, 1, 1), (1, 0, 1), (1, 1, 1.414), (1, -1, 1.414)):
            a0 = idx[:mh - dy, max(0, -dx):mw - max(0, dx)]; b0 = idx[dy:, max(0, dx):mw - max(0, -dx)]; mm = np.where(ms.ravel()[a0] & ms.ravel()[b0], 1, 9.) * d; E += [np.stack([a0.ravel(), b0.ravel()])]; Wt += [mm.ravel()]
        E = np.hstack(E); Wt = np.hstack(Wt); g = coo_matrix((np.r_[Wt, Wt], (np.r_[E[0], E[1]], np.r_[E[1], E[0]])), shape=(mh * mw,) * 2).tocsr(); ki = [names.index(k) for k in onk] if p['k'] and onk else [i for i in range(len(kem)) if not (on and kem[i][0] in (onk or []) and ad not in ('asker', 'rahip', 'buyu', 'iskelet', 'ogre', 'karasov', 'korucu', 'ork'))]; Dk = []
        for i in ki:
            (ax, ay), (bx, by) = J(kem[i][2]), J(kem[i][3]); t = np.linspace(0, 1, 24); px = ((ax + (bx - ax) * t - p['X']) / kc).round().astype(int).clip(0, mw - 1); py = ((ay + (by - ay) * t - p['Y']) / kc).round().astype(int).clip(0, mh - 1); src = np.unique(idx[py, px]); d = dijkstra(g, indices=src, min_only=True); dd = d.reshape(mh, mw); kal_ = {'govde': 6, 'kok': 4, 'bas': 4}.get(kem[i][0], 1) * (Z * boy / 420 / 1); Dk.append(np.maximum(dd - kal_, .5))
        ek = {}
        def dug(i, j):
            if (i, j) in ek: return ek[i, j]
            X, Y = gx_[j], gy_[i]; my, mx_ = min(mh - 1, int(Y / kc)), min(mw - 1, int(X / kc)); d = np.array([q[my, mx_] for q in Dk]); wv = 1 / (d + .8) ** 3.2; o_ = np.argsort(-wv)[:3]; wv = wv[o_] / wv[o_].sum(); wv = np.where(wv < .06, 0, wv); wv = wv / wv.sum(); vx, vy = dun(p['X'] + X, p['Y'] + Y); r = [vx, vy, round((x + X) / W, 4), round((y + Y) / hh, 4)]
            for o1, w1 in zip(o_, wv): r += [int(ki[o1]), round(float(w1), 2)]
            while len(r) < 10: r += [0, 0]
            V.append(r); ek[i, j] = len(V) - 1; return ek[i, j]
        for i in range(ny):
            for j in range(nx):
                if dolu[i, j]: Q.append([dug(i + 1, j), dug(i + 1, j + 1), dug(i, j + 1), dug(i, j)])
        son.append(len(Q))
    paket.yaz('c_' + ad, S, 86); paket.yaz('c_' + ad + 'n', Nn, 84); T = lambda q: dun(*J(q)); os.makedirs(paket.KOK + '/site/veri/canli', exist_ok=True)
    json.dump({'d': 'c_' + ad, 'boy': boy, 'kemik': [[k[0], k[1], *T(k[2]), *T(k[3])] for k in kem], 'v': [z for v in V for z in v], 'q': [z for q in Q for z in q], 'on': son[0] if len(son) > 1 else 0, 'uc': [*T(UC[ad][0]), *T(UC[ad][1])] if ad in UC else None, 'goz': [[*T(g[:2]), *g[2:]] for g in goz]}, open(f'{paket.KOK}/site/veri/canli/{ad}.json', 'w'), separators=(',', ':')); print(ad, len(V), 'düğüm', len(Q), 'kare')
def yuz(ad):  # konuşma penceresindeki yarım boy resim
    if ad in K2: return
    ox, _b, kem, *_r = C[ad]; r, x0, y0, x1, y1 = K1[ad]; im = cv2.imread(f'{paket.H}/b_kisiler{r}.webp'); a = cv2.imread(f'{paket.H}/a_n_{ad}.png', 0); y0, y1 = (y0 - 60, y1 - 60) if r == 2 else (y0, y1); im = im[y0*3:y1*3, x0*3:x1*3, ::-1].astype(np.float32) / 255; h, w = im.shape[:2]; a = np.clip((cv2.resize(a, (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255 - .4) / .38, 0, 1); s = h / 520; cx, cy = (kem[2][2][0] - ox) * s, kem[2][2][1] * s; bas = cy - max(0, (kem[2][3][1])) * s; g = max(150 * s, 1); X0, Y0 = int(cx - g * .5), int(max(0, cy - 105 * s)); W = int(g); H = int(g * 172 / 164)
    o = np.zeros((H, W, 4), np.float32); im = kesim.ton(im); sx0, sy0 = max(0, X0), Y0; c = np.dstack([im * a[..., None], a])[sy0:sy0 + H, sx0:X0 + W]; o[:c.shape[0], sx0 - X0:sx0 - X0 + c.shape[1]] = c; o *= np.clip((H - 1 - np.arange(H)) / (H * .16), 0, 1)[:, None, None]; o = cv2.resize(cv2.GaussianBlur(o, (0, 0), .8), (164, 172), interpolation=cv2.INTER_AREA); Image.fromarray((paket.duz(o) * 255).clip(0, 255).astype(np.uint8)).save(f'{paket.KOK}/site/g/s/y_{ad}.webp', quality=86)
if __name__ == '__main__':
    for ad in sys.argv[1:] or C: kur(ad); yuz(ad)
