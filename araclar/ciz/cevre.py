"""Doku örme yardımcıları: küçük bir kaynaktan dikişsiz büyük doku üretir."""
import numpy as np, cv2
def orgu(src, N, B=132, O=44, tohum=3):  # doku örme: kaynaktan bloklar seçip en az görünen yerden diker
    r = np.random.RandomState(tohum); n = int(np.ceil((N + O) / (B - O))) + 1; T = np.zeros((n * (B - O) + O,) * 2 + (3,), np.float32); H, W = src.shape[:2]
    def kes(e):  # dikey en ucuz dikiş
        E = e.copy()
        for i in range(1, len(E)): l = np.r_[1e9, E[i - 1][:-1]]; g = np.r_[E[i - 1][1:], 1e9]; E[i] += np.minimum(np.minimum(l, E[i - 1]), g)
        m = np.zeros(e.shape, np.float32); j = int(E[-1].argmin())
        for i in range(len(E) - 1, -1, -1):
            m[i, j:] = 1
            if i: a = max(0, j - 1); j = a + int(E[i - 1][a:j + 2].argmin())
        return m
    for a in range(n):
        for b in range(n):
            y, x = a * (B - O), b * (B - O); es = None
            for _ in range(140):
                sy, sx = r.randint(0, H - B), r.randint(0, W - B); q = src[sy:sy + B, sx:sx + B]; k = 0
                if b: k += ((q[:, :O] - T[y:y + B, x:x + O]) ** 2).sum()
                if a: k += ((q[:O] - T[y:y + O, x:x + B]) ** 2).sum()
                if es is None or k < es[0]: es = (k, q)
            q = es[1]; m = np.ones((B, B), np.float32)
            if b: m[:, :O] = np.minimum(m[:, :O], kes(((q[:, :O] - T[y:y + B, x:x + O]) ** 2).sum(2)))
            if a: m[:O] = np.minimum(m[:O], kes(((q[:O] - T[y:y + O, x:x + B]) ** 2).sum(2).T).T)
            m = cv2.GaussianBlur(m, (0, 0), 1)[..., None]; T[y:y + B, x:x + B] = q * m + T[y:y + B, x:x + B] * (1 - m)
    return T
def sar(q, t, e):  # baştaki t kadar payı sondakiyle karıştırır: dikişsiz döner
    q = np.moveaxis(q, e, 0); n = len(q) - t; g = np.linspace(0, 1, t).reshape(-1, *[1] * (q.ndim - 1)); s = q[:n].copy(); s[:t] = q[:t] * g + q[n:] * (1 - g); return np.moveaxis(s, 0, e)

def gercek(im, b=3):  # çizgi film gibi duran eski resimleri gerçekçi olanlara yaklaştırır: soluk renk, yumuşak parlaklık, ince doku
    l = (im @ np.float32([.3, .55, .15]))[..., None]; o = l + (im - l) * .66; o = o * (1 - .22 * np.clip((l - .55) / .4, 0, 1))
    g = l - cv2.GaussianBlur(l, (0, 0), 5 * b)[..., None]; r = np.random.RandomState(3); n = cv2.GaussianBlur(r.randn(*im.shape[:2]).astype(np.float32), (0, 0), .55 * b); n = n / n.std()
    return (o * (1 + g * .55) + n[..., None] * .034 * np.sqrt(np.clip(l, 0, 1))).clip(0, 1).astype(np.float32)
