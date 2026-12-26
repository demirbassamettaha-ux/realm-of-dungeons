"""Karakter resimlerinden kenar maskesi çıkarır (ISNet, model depoda değil): python3 maske_kisi.py <isnet.onnx> [ad,ad]  -> araclar/kaynak/a_<ad>.png"""
import onnxruntime as o, numpy as np, cv2, sys, os
sys.path.insert(0, os.path.dirname(__file__) + '/..'); from kesim import KAY
H = os.path.dirname(os.path.abspath(__file__)) + '/../../kaynak/'; s = o.InferenceSession(sys.argv[1]); n = s.get_inputs()[0].name
def m(im):
    h, w = im.shape[:2]; x = cv2.resize(im, (1024, 1024), interpolation=3).astype(np.float32) / 255 - .5; y = s.run(None, {n: x.transpose(2, 0, 1)[None]})[0][0, 0]; y = (y - y.min()) / (y.max() - y.min()); return cv2.resize(y, (w, h), interpolation=2)
for ad in (sys.argv[2].split(',') if len(sys.argv) > 2 else KAY):
    f, (x0, y0, x1, y1), _ = KAY[ad]; q = cv2.convertScaleAbs(cv2.imread(H + f + '.webp')[y0:y1, x0:x1], alpha=1.25); p = 14; a = m(cv2.cvtColor(cv2.copyMakeBorder(q, p, p, p, p, cv2.BORDER_REPLICATE), 4))[p:-p, p:-p]; cv2.imwrite(H + 'a_' + ad + '.png', (a.clip(0, 1) * 255).astype(np.uint8)); print(ad)
