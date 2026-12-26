/* ESNEK PARÇA ve EĞRİ: tek parça resmi (yele, kuyruk, etek, at bacağı) ek yeri göstermeden büker; hareket karelerini hızı kesilmeyen eğriye çevirir. */
const { cos, sin, min, max, abs } = Math;
/* Süreklilik: kareler arasında hız kopmaz, değer karelerin dışına taşmaz (Fritsch-Carlson). dongu: son kare ilkine bağlanır (0..1). */
export function egim(T, V, dongu = false) {
  const n = T.length, m = new Float32Array(n), d = i => (V[i + 1] - V[i]) / (T[i + 1] - T[i] || 1e-6);
  const ara = (a, b, h0, h1) => a * b <= 0 ? 0 : (h0 + h1) * 3 / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b);
  for (let i = 1; i < n - 1; i++) m[i] = ara(d(i - 1), d(i), T[i] - T[i - 1], T[i + 1] - T[i]);
  if (dongu) m[0] = m[n - 1] = ara(d(n - 2), d(0), T[n - 1] - T[n - 2], T[1] - T[0]); return m;
}
export const hermit = (a, b, ma, mb, h, u) => { const q = u * u, k = q * u; return a * (2 * k - 3 * q + 1) + ma * h * (k - 2 * q + u) + b * (3 * q - 2 * k) + mb * h * (k - q); };
// egri([[t,değer],...]) → t'nin fonksiyonu
export function egri(L, dongu = false) {
  const T = L.map(q => q[0]), V = L.map(q => q[1]), M = egim(T, V, dongu), n = T.length;
  return t => { if (dongu) t -= Math.floor(t); if (t <= T[0]) return V[0]; if (t >= T[n - 1]) return V[n - 1]; let i = 1; while (T[i] < t) i++; const h = T[i] - T[i - 1]; return hermit(V[i - 1], V[i], M[i - 1], M[i], h, (t - T[i - 1]) / h); };
}
/* Omurga: K = parçanın ekseni boyunca duraklar (küçükten büyüğe, içinde 0 olmalı), A = her durağın mutlak açısı (radyan). yan: eksen x ise 1, y ise 0.
   0 noktası (eklem) yerinde kalır, iki yana doğru açılar toplanır. */
export function omurga(yan, K, A, o = { X: [], Y: [] }) {
  const n = K.length, s = K.indexOf(0); o.yan = yan; o.K = K; o.A = A; o.X[s] = o.Y[s] = 0;
  for (const y of [1, -1]) for (let i = s + y; i >= 0 && i < n; i += y) { const a = (A[i] + A[i - y]) / 2, d = K[i] - K[i - y]; o.X[i] = o.X[i - y] + (yan ? cos(a) : -sin(a)) * d; o.Y[i] = o.Y[i - y] + (yan ? sin(a) : cos(a)) * d; } return o;
}
export function uzerinde(B, x, y, r = []) { // omurgaya bağlı bir noktanın büküldükten sonraki yeri; r[2] oradaki açı
  const K = B.K, u = B.yan ? x : y, v = B.yan ? y : x; let i = 1; while (i < K.length - 1 && K[i] < u) i++; const q = (u - K[i - 1]) / (K[i] - K[i - 1]), a = B.A[i - 1] + (B.A[i] - B.A[i - 1]) * q, c = cos(a), s = sin(a); r[0] = B.X[i - 1] + (B.X[i] - B.X[i - 1]) * q + (B.yan ? -s : c) * v; r[1] = B.Y[i - 1] + (B.Y[i] - B.Y[i - 1]) * q + (B.yan ? c : s) * v; r[2] = a; return r;
}
const V = new Float32Array(16);
// (x,y) eklemin dünyadaki yeri, sx: bakış yönü × daralma (dönerken -1..1)
export function esnekCiz(Z, p, B, x, y, sx, I, c, parla = 0) {
  const { K, A, X, Y, yan } = B, n = K.length, yon = sx < 0 ? -1 : 1, W = p.x1 - p.x0, H = p.y1 - p.y0, dv = p.v1 - p.v0, du = p.u1 - p.u0;
  const e0 = yan ? p.x0 : p.y0, e1 = yan ? p.x1 : p.y1; // uç duraklar resmin kenarına kadar uzar
  const kose = (j, i, u, v) => { const k = cos(A[i]), s = sin(A[i]), d = u - K[i]; const w = v * (B.en ? B.en[i] : 1) + (B.kay ? B.kay[i] : 0), lx = X[i] + (yan ? k * d - s * w : -s * d + k * w), ly = Y[i] + (yan ? s * d + k * w : k * d + s * w); V[j] = x + lx * sx; V[j + 1] = y + ly; const px = yan ? u : v, py = yan ? v : u; V[j + 2] = p.u0 + (px - p.x0) / W * du; V[j + 3] = p.v0 + (p.y1 - py) / H * dv; };
  for (let i = 1; i < n; i++) { const a = i == 1 ? e0 : K[i - 1], b = i == n - 1 ? e1 : K[i], m = (A[i] + A[i - 1]) / 2, v0 = yan ? p.y0 : p.x0, v1 = yan ? p.y1 : p.x1; kose(0, i - 1, a, v0); kose(4, i - 1, a, v1); kose(8, i, b, v1); kose(12, i, b, v0); Z.isikli4(p.d, V, cos(m), sin(m) * yon, yon, I, c, parla); }
}
/* Yay: ikinci dereceden takip. w hız (rad/sn), z sönüm (1 = taşmasız). s = [değer, hız] */
export function yay(s, hed, w, z, dt) { if (dt <= 0) return s[0]; const n = max(1, Math.ceil(dt * w / .45)), h = dt / n; for (let i = 0; i < n; i++) { s[1] += ((hed - s[0]) * w * w - s[1] * 2 * z * w) * h; s[0] += s[1] * h; } return s[0]; }
/* Taban yuvarlanması: ayak topuğa basarken topuğun, kalkarken parmağın çevresinde döner. Bileğin yerini verir. */
export function taban(X, Y, a, h, par, top, r) { const c = cos(a), s = sin(a); if (a < 0) { r[0] = X + par - par * c - h * s; r[1] = Y - par * s + h * c; } else { r[0] = X - top + top * c - h * s; r[1] = Y + top * s + h * c; } return r; }
export { min, max, abs };
