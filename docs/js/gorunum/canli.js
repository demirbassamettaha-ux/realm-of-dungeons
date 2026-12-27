/* CANLI: tek resimden bükülen ağ (köylü, asker, haydut, iskelet, kurt, örümcek…). Kukla ile aynı arayüzü sunar, oynanışa karışmaz.
   Veri veri/canli/<ad>.json: kemik [ad, üst, x0,y0,x1,y1], v [x,y,u,v, kemik,ağırlık ×3], q dörtlüler. Açı derece, artı yön ileri/yukarı (saatin tersi). */
import { yay } from './esnek.js?v=88d7f38e45';
const R = Math.PI / 180, { cos, sin, abs, min, max, hypot, atan2, PI, exp, sign } = Math, sin_ = (v, a, b) => v < a ? a : v > b ? b : v, yum = u => (u = sin_(u, 0, 1)) * u * (3 - 2 * u), hiz_ = u => 1 - (1 - sin_(u, 0, 1)) ** 3;
export function model(j, P, d) { // yüklenen veriyi çizime hazırlar
  const n = j.v.length / 10, K = j.kemik, ad = {}; K.forEach((k, i) => ad[k[0]] = i); const m = { ...j, n, K, ad, V: Float32Array.from(j.v), Q: Uint16Array.from(j.q), doku: d, B: K.length }; let y0 = 1e9; for (let i = 0; i < n; i++) y0 = min(y0, m.V[i * 10 + 1]); m.y0 = y0; if (ad.kolS != null) ayir(m); return m;
}
/* kol ile gövde resimde üst üste durur: omuzdan uzakta her nokta ya kola ya gövdeye verilir. Araya kalan dörtlüler (M2) kol açılınca gövdede kalır, lastik gibi uzamaz. */
function ayir(m) {
  const V = m.V, K = m.K, kol = new Set(['kolS', 'onS', 'kolG', 'onG'].map(k => m.ad[k])), om = [K[m.ad.kolS], K[m.ad.kolG]].filter(Boolean), sab = new Int8Array(m.n).fill(-1); // sab: kol noktasının gövde kemiği
  const kq = T_[m.d.slice(2)]?.kalk; if (kq) for (let i = 0; i < m.n; i++) { const j = i * 10; if (((V[j] - kq[0]) / kq[2]) ** 2 + ((V[j + 1] - kq[1]) / kq[3]) ** 2 < 1) { V.fill(0, j + 4, j + 10); V[j + 4] = m.ad.onG; V[j + 5] = 1; } } // elindeki kalkan bütün durur
  for (let i = 0; i < m.n; i++) { const j = i * 10; let a = 0, g = 0; for (let q = j + 4; q < j + 10; q += 2) if (kol.has(V[q])) a += V[q + 1]; else g += V[q + 1]; if (a < .02 || g < .02 || om.some(k => hypot(V[j] - k[2], V[j + 1] - k[3]) < m.boy * .16)) continue; const al = a > .58, L = []; for (let q = j + 4; q < j + 10; q += 2) if (V[q + 1] && kol.has(V[q]) == al) L.push([V[q], V[q + 1] / (al ? a : g)]); for (let q = 0; q < 3; q++) { V[j + 4 + q * 2] = L[q]?.[0] || 0; V[j + 5 + q * 2] = L[q]?.[1] || 0; } }
  const Q = m.Q, M2 = m.M2 = new Uint8Array(Q.length / 4), kl = i => { let a = 0; for (let q = i * 10 + 4; q < i * 10 + 10; q += 2) if (kol.has(V[q])) a += V[q + 1]; return a; };
  for (let i = 0; i < Q.length; i += 4) { const w = [0, 1, 2, 3].map(q => kl(Q[i + q])); if (max(...w) < .5 || min(...w) > .5) continue; M2[i / 4] = 1; const g = Q[i + w.indexOf(min(...w))] * 10; let en = -1, u = 0; for (let q = g + 4; q < g + 10; q += 2) if (!kol.has(V[q]) && V[q + 1] > u) { u = V[q + 1]; en = V[q]; } for (let q = 0; q < 4; q++) if (w[q] > .5) sab[Q[i + q]] = en; } m.sab = sab;
}
// tür özellikleri: cup etek (adım küçük), bak resmin baktığı yön, hafif/ağır
const T_ = { iskelet: { iz: [.75, .78, .85], kalk: [31, 75.5, 16.5, 31.5] }, zombi: { pence: 1, agirlik: .8 }, ork: { agirlik: .7 }, iblis: { pence: 1, agir: 1 }, ogre: { agir: 1, kg: 2 }, karasov: { agir: 1, kg: 1, iz: [.45, .6, 1] }, lic: { cup: 1, bak: -1 }, kurt: { dort: 1 }, orumcek: { bacak: 1 }, korucu: { agirlik: .8 }, rahip: { cup: 1 }, buyu: { cup: 1 }, soylu: { cup: 1 }, koylk: { cup: 1 }, koylk2: { cup: 1 }, sifa: { cup: 1 }, sifa2: { cup: 1 }, tuccar: { cup: 1 }, demir: { cup: .5 } };
export class Canli {
  constructor(ad, M, olc = 1) {
    this.ad = ad; this.M = M; this.o = T_[ad] || {}; this.olc = olc; this.bak = this.o.bak || 1; const B = this.B = M.B; this.p = new Float32Array(B + 2); this.h = new Float32Array(B + 2); this.A = new Float32Array(B); this.PX = new Float32Array(B); this.PY = new Float32Array(B); this.X = new Float32Array(M.n * 2); this.V4 = new Float32Array(16);
    this.i = { golge: M.boy * olc * (this.o.dort ? .5 : this.o.bacak ? .62 : .3), agir: this.o.agir, iz: this.o.iz || [.9, .74, .55] }; this.izL = []; this.parla = this.kizar = 0; this.yon = 1; this.faz = Math.random() * 6; this.nef = Math.random() * 6; this.adim = 0; this.Yd = [0, 0]; this.Yb = [0, 0]; this.hz = 0; this.bas = null; this.eg = 0; this.jest = 0;
  }
  sarsil(yon, g) { this.Yd[1] += -yon * this.yon * (this.o.agir ? 70 : 150) * min(3, g); this.Yb[1] += -yon * this.yon * 120 * min(3, g); }
  /* duruş: h içine hedef açılar yazılır; dönüş yumuşatma hızı */
  hedef(c, dt) {
    const h = this.h, a = this.M.ad, o = this.o; h.fill(0); const k = (ad, v) => { const i = a[ad]; if (i != null) h[i + 2] += v; }, t = c.t || 0, hz = this.hz, nef = sin(this.nef), H = c.hal, boy = this.M.boy; let r = 13;
    if (o.dort) return this.kurt(c, k, h); if (o.bacak) return this.orumcek(c, k, h);
    k('govde', nef * .9); k('bas', -nef * .7 + sin(this.nef * .37) * 1.5); k('kolS', nef * 1.6); k('kolG', -nef * 1.5); h[1] += nef * .5;
    if (H == 'savrul' || H == 'olu') { const u = c.yerde && t > .05 ? 1 : min(1, t / .35); k('kok', 82 * u); k('bas', -14 * u); k('kolS', 38 * u + sin(t * 13) * 10 * (1 - u)); k('kolG', 46 * u); k('butS', 18 * u); k('balS', -34 * u); k('butG', 30 * u); k('balG', -46 * u); return 20; }
    if (H == 'dogus' || !c.yerde && H != 'saldir') { const u = sin_((c.vy || 0) / 500, -1, 1); k('govde', -8); k('kolS', -46 + u * 16); k('kolG', 44 - u * 16); k('butS', 24 + u * 10); k('balS', -46); k('butG', -8); k('balG', -36); k('bas', 6); return 14; }
    if (H == 'kukre') { const s = sin(t * 42) * 1.4, u = yum(t / .25) * yum((c.s.dogusSure - t) / .2); k('govde', (12 + s) * u); k('bas', (16 + s) * u); k('kolS', -52 * u); k('onS', -18 * u); k('kolG', 52 * u); k('onG', 26 * u); k('butS', -10 * u); k('butG', 10 * u); return 16; }
    if (H == 'sersem') { k('govde', -12 + sin(t * 4) * 5); k('bas', -20 + sin(t * 4 + 1) * 8); k('kolS', 12); k('kolG', -10); k('butS', -6); k('butG', 6); k('balG', -10); return 9; }
    if (H == 'darbe') { const u = max(0, 1 - t / .3); k('govde', 13 * u); k('bas', 10 * u); k('kolS', -20 * u); k('kolG', 24 * u); k('butG', 10 * u); return 22; }
    if (H == 'kalk') { const u = 1 - yum(t / .4); k('kok', 40 * u); k('govde', -30 * u); k('butS', 40 * u); k('balS', -70 * u); k('butG', 20 * u); k('balG', -60 * u); return 16; }
    // yürüyüş: adım bacağın hızına uyar
    if (hz > 12) { const F = this.faz, kos = min(1, hz / 210), G = (o.cup ? 26 - 14 * o.cup : 13 + 14 * kos) * min(1, hz / 60), s = sin(F), q = cos(F), g = c.vx * this.yon < 0 ? -1 : 1; k('butS', G * s * g); k('butG', -G * s * g); k('balS', -(6 + G * 1.5 * max(0, q * g))); k('balG', -(6 + G * 1.5 * max(0, -q * g))); k('kolS', -G * .7 * s * g); k('kolG', G * .75 * s * g); k('onS', 5 * kos); k('onG', 12 * kos); k('govde', -3 - 7 * kos + 1.6 * sin(F * 2)); k('kok', 0); k('bas', 3 + 4 * kos); r = 18; }
    if (o.pence && H != 'bos') { k('kolS', 26); k('onS', 22); k('kolG', 14); k('onG', 26); k('govde', -7); k('bas', 6); }
    if (H == 'saldir' && c.sal) { r = this.vurus(c, k, t); }
    if (this.jest > 0) { const u = this.jestG = min(1, this.jest * 4), w = sin(this.nef * 2.6); k('kolG', 34 * u + 9 * w * u); k('onG', 34 * u + 14 * sin(this.nef * 3.4) * u); k('bas', 4 * w * u); k('govde', 2 * u); }
    if (this.bakis) k('bas', this.bakis);
    return r;
  }
  vurus(c, k, t) {
    const s = c.sal, [v0, v1] = s.vur, ad = s.dur || s.ad, W = yum(t / (v0 - .1)), V = hiz_((t - v0 + .1) / .15), K = yum((t - v1 - .04) / max(.12, s.sure - v1 - .08)), kg = this.o.pence, gv = this.o.kg, M = (n, a, b) => { if (gv) { if (n == 'kolS' || n == 'onS') { a *= .26; b *= gv > 1 ? .45 : .62; } else if (gv > 1 && n == 'kolG') { a *= .6; b = abs(b); } else if (n == 'govde') { a *= 1.5; b *= 1.35; } } k(n, (a * W * (1 - V) + b * V) * (1 - K)); }; if (gv) { const h = this.h, e = (1 - K); h[0] += (-16 * W * (1 - V) + 26 * V) * e; k('kok', (5 * W * (1 - V) - 7 * V) * e); }
    if (s.mermi && !s.sut) { // yay ya da büyü
      if (ad == 'ok') { const u = W * (1 - K), c_ = V * (1 - K); k('kolG', 52 * u); k('onG', 12 * u); k('kolS', 62 * u - 16 * c_); k('onS', 74 * u - 60 * c_); k('govde', 5 * u - 7 * c_); k('bas', -2 * u); return 20; }
      M('kolS', this.bak < 0 ? -20 : -40, 78); M('onS', 20, 22); M('kolG', 24, -14); M('govde', 9, -10); M('bas', 5, -4); return 24;
    }
    if (ad == 'ez' || ad == 'yer') { if (kg) { M('kolS', 128, 20); M('kolG', 118, 8); M('onS', 30, 8); M('onG', 34, 8); } else { M('kolS', -165, 48); M('onS', -46, 22); M('kolG', 78, -22); } M('govde', 17, -30); M('bas', 9, 10); M('butS', -14, -22); M('butG', 12, 34); M('balG', -8, -28); M('balS', -4, -12); }
    else if (ad == 'sapla' || ad == 'hucum' || ad == 'atla') { M('kolS', -58, 74); M('onS', 44, 14); M('kolG', 34, -30); M('govde', 10, -22); M('bas', 0, 12); M('butS', 6, -34); M('butG', -4, 36); M('balG', 0, -26); if (ad == 'hucum' && t > v0 && t < v1) { const F = this.faz; k('butS', 26 * sin(F)); k('butG', -26 * sin(F)); k('balS', -30 * max(0, cos(F))); k('balG', -30 * max(0, -cos(F))); } }
    else if (ad == 'ters') { M('kolS', 82, -66); M('onS', 40, -22); M('kolG', -20, 40); M('govde', -14, 16); M('bas', 6, 0); M('butS', -20, 8); M('butG', 22, -4); }
    else if (ad == 'cagir') { M('kolS', 60, -70); M('kolG', 60, 100); M('onG', 20, 30); M('onS', 0, -20); M('govde', -10, 14); M('bas', -8, 16); }
    else if (kg) { M('kolS', 96, 4); M('onS', 40, -10); M('kolG', 40, 74); M('onG', 30, 20); M('govde', 12, -24); M('bas', 6, 10); M('butS', -6, -22); M('butG', 6, 28); M('balG', 0, -20); }
    else { M('kolS', -138, 58); M('onS', -38, 26); M('kolG', 42, -28); M('govde', 14, -21); M('bas', 2, 11); M('butS', 8, -24); M('butG', -8, 28); M('balG', 0, -20); }
    return 30;
  }
  kurt(c, k, h) {
    const t = c.t || 0, H = c.hal, hz = this.hz, F = this.faz, nef = sin(this.nef); k('govde', nef * 1.1); k('bas', -nef + sin(this.nef * .4) * 2.5); k('cene', nef * 1.2 + 5); k('kuyruk', sin(this.nef * .8) * 7);
    if (H == 'savrul' || H == 'olu') { const u = c.yerde ? 1 : min(1, t * 3); h[1] -= 26 * u; k('kok', 10 * u); k('bas', -26 * u); for (const [b, v] of [['arS', 50], ['arS2', -30], ['arG', 40], ['arG2', -20], ['onS', 50], ['onS2', -20], ['onG', 30], ['onG2', 20]]) k(b, v * u); return 16; }
    if (H == 'darbe' || H == 'sersem') { k('govde', 12); k('bas', 14); k('cene', -16); k('onS', 16); k('onG', 12); return 20; }
    if (!c.yerde) { for (const [b, v] of [['arS', -38], ['arS2', 10], ['arG', -30], ['arG2', 8], ['onS', 40], ['onS2', -26], ['onG', 46], ['onG2', -30]]) k(b, v); k('kok', 8); k('bas', -4); k('cene', -24); k('kuyruk', -16); return 16; }
    if (hz > 12) { const kos = min(1, hz / 240), G = 12 + 22 * kos, ka = kos > .55; const f = ka ? [0, .5, PI + .2, PI + .7] : [0, PI, PI * .5, PI * 1.5];[['arS', 'arS2'], ['arG', 'arG2'], ['onS', 'onS2'], ['onG', 'onG2']].forEach(([a, b], i) => { k(a, G * sin(F + f[i])); k(b, -(G * .9) * max(0, cos(F + f[i])) * (i < 2 ? -.5 : 1)); }); k('kok', ka ? 5 * sin(F + .6) : 1.2 * sin(F * 2)); k('govde', ka ? -6 * sin(F + .9) : 0); k('bas', ka ? 4 * sin(F + 1.8) - 5 : 2 * sin(F * 2)); h[1] += ka ? 5 * max(0, sin(F + 2.4)) : 0; k('kuyruk', -10 * kos + 6 * sin(F)); }
    if (H == 'kukre') { k('bas', 40); k('govde', 8); k('cene', -22 + 3 * sin(t * 30)); return 12; }
    if (H == 'saldir' && c.sal) { const s = c.sal, [v0, v1] = s.vur, W = yum(t / (v0 - .1)), V = hiz_((t - v0 + .1) / .12), K = yum((t - v1) / max(.12, s.sure - v1 - .06)), M = (n, a, b) => k(n, (a * W * (1 - V) + b * V) * (1 - K)); M('kok', -5, 5); M('govde', -8, 5); M('bas', 12, -12); M('cene', -30, 6); M('onS', 20, 26); M('onG', -14, 30); M('arS', 16, -18); M('arG', 12, -14); h[1] -= 9 * W * (1 - V); h[0] += (-12 * W * (1 - V) + 16 * V) * (1 - K); return 28; }
    return 16;
  }
  orumcek(c, k, h) {
    const t = c.t || 0, H = c.hal, hz = this.hz, F = this.faz, nef = sin(this.nef), S = [['b1', 'b1a', 1], ['b2', 'b2a', 1], ['b3', 'b3a', 1], ['b4', 'b4a', -1], ['b5', 'b5a', -1]]; k('govde', nef * 1.2); k('bas', -nef * 1.4); h[1] += nef * 1.4;
    if (H == 'savrul' || H == 'olu' || H == 'sersem') { const u = H == 'sersem' ? .4 : c.yerde ? 1 : min(1, t * 3); h[1] -= 34 * u; S.forEach(([a, b, y], i) => { k(a, y * (-34 - 6 * i) * u + sin(t * 22 + i) * 3); k(b, y * 48 * u); }); return 14; }
    if (H == 'darbe') { k('kok', 9); k('bas', 8); return 22; }
    if (hz > 10) { const G = 5 + 7 * min(1, hz / 200); S.forEach(([a, b, y], i) => { const f = F + (i % 2) * PI + i * .3; k(a, G * sin(f) - y * G * .9 * max(0, cos(f))); k(b, y * G * .8 * max(0, cos(f)) + G * .7 * sin(f)); }); k('kok', 1.6 * sin(F * 2)); }
    if (H == 'saldir' && c.sal) { const s = c.sal, [v0, v1] = s.vur, W = yum(t / (v0 - .1)), V = hiz_((t - v0 + .1) / .12), K = yum((t - v1) / max(.12, s.sure - v1 - .06)), M = (n, a, b) => k(n, (a * W * (1 - V) + b * V) * (1 - K)); M('kok', 13, -9); M('bas', 6, -12); M('b4', 34, -8); M('b4a', -22, 12); M('b5', 24, -4); M('b5a', -18, 6); M('b1', -8, 6); h[0] += (-14 * W * (1 - V) + 20 * V) * (1 - K); h[1] += (9 * W * (1 - V) - 6 * V) * (1 - K); return 28; }
    return 16;
  }
  guncelle(c, dt) {
    const g = c.don > 0 ? 0 : dt; if (c.yon != this.yon) { this.yon = c.yon; this.Yd[0] *= -1; this.Yd[1] *= -1; } this.nef += g * (this.o.agir ? 1.7 : 2.2); const boy = this.M.boy * this.olc, hz = abs(c.vx || 0); this.hz += (hz - this.hz) * (1 - exp(-g * 12)); this.jest = max(0, this.jest - g);
    const ad = this.o.bacak ? boy * .55 : this.o.dort ? boy * (this.hz > 130 ? 2.1 : 1.15) : boy * (this.o.cup ? .42 : .62 + .4 * min(1, this.hz / 210)), o = this.faz; if (c.yerde !== false) this.faz += hz * g / ad * PI; this.adim = hz > 40 && Math.floor(o / PI) != Math.floor(this.faz / PI) ? 1 : 0;
    const r = this.hedef(c, g), f = 1 - exp(-g * r); for (let i = 0; i < this.p.length; i++) this.p[i] += (this.h[i] - this.p[i]) * f; yay(this.Yd, 0, 13, .4, g); yay(this.Yb, 0, 10, .35, g); this.parla = max(0, this.parla - dt * 7); this.kizar = max(0, this.kizar - dt * 2.2); this.yk = c.yerde !== false && !['savrul', 'olu', 'dogus'].includes(c.hal); this.yat = (c.hal == 'savrul' || c.hal == 'olu') && c.yerde;
  }
  // iskelet: her kemiğin dünya açısı ve dayandığı nokta
  iskelet(p, A = this.A, X = this.PX, Y = this.PY) {
    const K = this.M.K, b = this.bak, a = this.M.ad; for (let i = 0; i < this.B; i++) { const k = K[i], u = k[1]; let g = p[i + 2] * b; if (i == a.govde) g += this.Yd[0] * b; if (i == a.bas) g += this.Yb[0] * b; if (u < 0) { A[i] = g * R; X[i] = k[2] + p[0] * b; Y[i] = k[3] + p[1]; } else { const q = K[u], c = cos(A[u]), s = sin(A[u]), dx = k[2] - q[2], dy = k[3] - q[3]; X[i] = X[u] + dx * c - dy * s; Y[i] = Y[u] + dx * s + dy * c; A[i] = A[u] + g * R; } }
    if (this.yk !== false) { let e = 1e9; const uc = this.M.dip || (this.M.dip = K.map((k, i) => K.some(q => q[1] == i) ? -1 : k[5] < this.M.boy * .22 ? i : -1).filter(i => i >= 0)); for (const i of uc) { const k = K[i], c = cos(A[i]), s = sin(A[i]), dx = k[4] - k[2], dy = k[5] - k[3], y = Y[i] + dx * s + dy * c - k[5]; if (y < e) e = y; } if (e < 1e8) for (let i = 0; i < this.B; i++) Y[i] -= e; } else if (this.yat) { let e = 1e9; for (let i = 0; i < this.B; i++) { const k = K[i], y = Y[i] + (k[4] - k[2]) * sin(A[i]) + (k[5] - k[3]) * cos(A[i]); e = min(e, y, Y[i]); } e -= this.M.boy * .07; for (let i = 0; i < this.B; i++) Y[i] -= e; }
  }
  nokta(i, x, y, X, Y) { const k = this.M.K[i], c = cos(this.A[i]), s = sin(this.A[i]), dx = x - k[2], dy = y - k[3], sx = this.yon * this.bak * this.olc; return [X + (this.PX[i] + dx * c - dy * s) * sx, Y + (this.PY[i] + dx * s + dy * c) * this.olc]; }
  izNokta(p, X, Y) { const u = this.M.uc; if (!u) return [X, Y, X, Y, 0]; this.iskelet(p); const i = this.M.ad.onS ?? 0, a = this.nokta(i, u[0], u[1], X, Y), b = this.nokta(i, u[2], u[3], X, Y); if (this.o.pence) { a[1] += 12; b[1] -= 12; } return [a[0], a[1], b[0], b[1], 0]; }
  ciz(Z, X, Y, I, o = {}) {
    const M = this.M, V = M.V, W = this.X, A = this.A, PX = this.PX, PY = this.PY, K = M.K, sx = this.yon * this.bak * this.olc, sy = this.olc; if (!this.ceset) this.iskelet(this.p); const n = M.n, C = this.C || (this.C = new Float32Array(this.B * 2)); for (let i = 0; i < this.B; i++) { C[i * 2] = cos(A[i]); C[i * 2 + 1] = sin(A[i]); }
    for (let i = 0; i < n; i++) { const j = i * 10, x = V[j], y = V[j + 1]; let a = 0, b = 0; for (let m = j + 4; m < j + 10; m += 2) { const w = V[m + 1]; if (!w) break; const e = V[m], k = K[e], dx = x - k[2], dy = y - k[3], c = C[e * 2], s = C[e * 2 + 1]; a += w * (PX[e] + dx * c - dy * s); b += w * (PY[e] + dx * s + dy * c); } W[i * 2] = X + a * sx; W[i * 2 + 1] = Y + b * sy; }
    const al = o.a ?? 1, ic = I.c, r = o.renk, c = Z.pak(min(1, ic[0] * 1.12 * (r ? r[0] : 1)) * al, min(1, ic[1] * 1.12 * (r ? r[1] : 1)) * al, min(1, ic[2] * 1.12 * (r ? r[2] : 1)) * al, al), pr = this.parla > .02 ? Z.pak(1, .93, .82, this.parla * .5) : this.kizar > .02 ? Z.pak(.9, .12, .05, this.kizar * .4) : 0, Q = M.Q, v = this.V4, yn = sign(sx), d = M.doku; for (let i = 0; i < Q.length; i += 4) { let ger = 0; if (M.M2?.[i / 4]) for (let q = 0; q < 4 && !ger; q++) { const e = Q[i + q], f = Q[i + (q + 1 & 3)]; ger = hypot(W[e * 2] - W[f * 2], W[e * 2 + 1] - W[f * 2 + 1]) > 1.5 * this.olc * hypot(V[e * 10] - V[f * 10], V[e * 10 + 1] - V[f * 10 + 1]) ? 1 : 0; } for (let q = 0; q < 4; q++) { const e = Q[i + q]; if (ger && M.sab[e] >= 0) { const f = M.sab[e], k = K[f], dx = V[e * 10] - k[2], dy = V[e * 10 + 1] - k[3]; v[q * 4] = X + (PX[f] + dx * C[f * 2] - dy * C[f * 2 + 1]) * sx; v[q * 4 + 1] = Y + (PY[f] + dx * C[f * 2 + 1] + dy * C[f * 2]) * sy; } else { v[q * 4] = W[e * 2]; v[q * 4 + 1] = W[e * 2 + 1]; } v[q * 4 + 2] = V[e * 10 + 2]; v[q * 4 + 3] = V[e * 10 + 3]; } Z.isikli4(d, v, yn, 0, yn, I, c, pr); }
    const b = M.ad.bas; if (b != null) this.bas = this.nokta(b, K[b][4], K[b][5], X, Y);
  }
}
/* ragdoll: her kemik iki nokta; eklemler üst kemiğin çerçevesine bağlı kalır, açıları sınırlıdır */
const H = 1 / 120, SIN = { bas: 38, govde: 34, kolS: 120, kolG: 120, onS: 85, onG: 85, butS: 62, butG: 62, balS: 75, balG: 75 };
export class CesetCanli {
  constructor(k, x, y, A, { vx = 0, vy = 0, yon = 1, omur = 3.4 } = {}) {
    this.k = k; this.Al = A; this.t = 0; this.omur = omur; this.uyku = this.carp = this.kalan = 0; this.agir = k.o.agir ? 1 : 0; this.x = x; this.y = y; this.x0 = x; this.y0 = y; k.iskelet(k.p); k.ceset = 1; const K = k.M.K, n = k.B, s = this.s = k.olc, yn = this.yn = k.yon * k.bak, boy = k.M.boy * s; this.n = n; const X = this.X = [], Y = this.Y = [], P = this.P = [], Q = this.Q = [];
    this.r = []; for (let i = 0; i < n; i++) { const q = K[i], c = cos(k.A[i]), u = sin(k.A[i]), dx = q[4] - q[2], dy = q[5] - q[3]; X.push(k.PX[i] * s, (k.PX[i] + dx * c - dy * u) * s); Y.push(k.PY[i] * s, (k.PY[i] + dx * u + dy * c) * s); const r = boy * (q[0] == 'govde' || q[0] == 'kok' ? .085 : q[0] == 'bas' ? .07 : .04); this.r.push(r, r); }
    for (let i = 0; i < n * 2; i++) { const h = min(1.3, max(0, Y[i] / boy)), z = () => (Math.random() - .5) * 90; P.push(X[i] - (vx * yn * (.2 + 1.3 * h) + z()) * H); Q.push(Y[i] - (vy * (.6 + .5 * h) + z()) * H); }
    this.L = K.map(q => hypot(q[4] - q[2], q[5] - q[3]) * s); this.a0 = K.map(q => atan2(q[5] - q[3], q[4] - q[2]));
    this.B = K.map((q, i) => { if (q[1] < 0) return null; const u = K[q[1]]; return [q[1], hypot(q[2] - u[2], q[3] - u[3]) * s, hypot(q[2] - u[4], q[3] - u[5]) * s, (SIN[q[0]] || 48) * R]; });
  }
  get saydam() { return sin_((this.omur - this.t) / .7, 0, 1); }
  aci(i) { return atan2(this.Y[i * 2 + 1] - this.Y[i * 2], this.X[i * 2 + 1] - this.X[i * 2]) - this.a0[i]; }
  dt1() {
    const { X, Y, P, Q, n, r, L, B, Al, yn } = this, bag = (a, b, l, wa = .5) => { const dx = X[b] - X[a], dy = Y[b] - Y[a], d = hypot(dx, dy) || 1e-3, q = (d - l) / d; X[a] += dx * q * wa; Y[a] += dy * q * wa; X[b] -= dx * q * (1 - wa); Y[b] -= dy * q * (1 - wa); };
    for (let i = 0; i < n * 2; i++) { const vx = (X[i] - P[i]) * .997, vy = (Y[i] - Q[i]) * .997; P[i] = X[i]; Q[i] = Y[i]; X[i] += vx; Y[i] += vy - 2000 * H * H; }
    for (let t = 0; t < 6; t++) { for (let i = 0; i < n; i++) { bag(i * 2, i * 2 + 1, L[i]); const b = B[i]; if (!b) continue; const u = b[0]; bag(u * 2, i * 2, b[1], .3); bag(u * 2 + 1, i * 2, b[2], .3); let f = this.aci(i) - this.aci(u); f -= Math.round(f / (2 * PI)) * 2 * PI; const e = f > b[3] ? b[3] - f : f < -b[3] ? -b[3] - f : 0; if (e) { const c = cos(e * .35), s = sin(e * .35), dx = X[i * 2 + 1] - X[i * 2], dy = Y[i * 2 + 1] - Y[i * 2]; X[i * 2 + 1] = X[i * 2] + dx * c - dy * s; Y[i * 2 + 1] = Y[i * 2] + dx * s + dy * c; } }
      for (let i = 0; i < n * 2; i++) { const z = this.z[i] + r[i]; if (Y[i] < z) { if (!t) { const v = (Q[i] - Y[i]) / H; if (v > 170 && !this.carp && i < 4) this.carp = v; P[i] += (X[i] - P[i]) * .16; } Y[i] = z; } } }
    let enc = 0; for (let i = 0; i < n * 2; i++) { const v = hypot(X[i] - P[i], Y[i] - Q[i]), e = 1000 * H; if (v > e) { P[i] = X[i] - (X[i] - P[i]) * e / v; Q[i] = Y[i] - (Y[i] - Q[i]) * e / v; } enc = max(enc, v); } this.uyku = enc / H < 24 ? this.uyku + H : 0;
  }
  adim(dt) {
    this.t += dt; if (this.uyku > .35) return; this.z ||= []; const A = this.Al; for (let i = 0; i < this.n * 2; i++) { const x = this.x0 + this.X[i] * this.yn; let z = A.yer(x); const y = this.y0 + this.Q[i]; for (const q of A.plat) if (x >= q.x0 && x <= q.x1 && q.y0 > z && y >= q.y0 - 4) z = q.y0; this.z[i] = z - this.y0; }
    this.kalan += min(dt, .05); while (this.kalan >= H) { this.dt1(); this.kalan -= H; } this.x = this.x0 + (this.X[0] + this.X[1]) / 2 * this.yn; this.y = this.y0 + (this.Y[0] + this.Y[1]) / 2 - 20;
  }
  ciz(Z, I, dt) { const k = this.k, s = this.s; for (let i = 0; i < this.n; i++) { k.A[i] = this.aci(i); k.PX[i] = this.X[i * 2] / s; k.PY[i] = this.Y[i * 2] / s; } k.parla = max(0, k.parla - dt * 7); k.ciz(Z, this.x0, this.y0, I, { a: this.saydam, renk: k.renk }); }
}
