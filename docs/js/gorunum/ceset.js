/* CESET: ölen karakterin uzuvları serbest kalır. Noktalar Verlet ile yürür, kemikler boylarını korur, eklemler insan gibi bükülür;
   yere, basamağa ve duvara çarpar. Silah ve kalkan elden çıkar. Yalnız görüntüdür: oyun mantığını ve ağı etkilemez. */
import { IX } from './hareket.js?v=9cbb7a2afb';
const { cos, sin, abs, min, max, hypot, atan2, PI, sign, sqrt } = Math, R = PI / 180, { kx, ky, gv, kf, dn, yy, tw, hw } = IX, H = 1 / 120, CEK = 2000;
const KA = [2, 3], OM = [0, 1], BS = [12], sar = (a, m) => { a -= m; return a - Math.round(a / (2 * PI)) * 2 * PI + m; };
// nokta sırası: 0 1 omuz (yakın, uzak) · 2 3 kalça · 4 5 dirsek, el (yakın) · 6 7 (uzak) · 8 9 diz, bilek (yakın) · 10 11 (uzak) · 12 baş
export class Ceset {
  constructor(k, x, y, A, { vx = 0, vy = 0, yon = 1, guc = 1, omur = 3.4 } = {}) {
    k.sx = 1; const J = k.eklem(k.p, k.J), i = k.i, p = k.p, olc = k.L / 86, W = (a, b) => k.dunya(a, b, x, y, p, []), kb = p[kf] * R, bh = 15 * (i.agir ? 1.7 : i.ana ? 1 : 1.05); this.bh = bh; this.k = k; this.A = A; this.Yn = k.yon; this.t = 0; this.omur = omur; this.kalan = 0; this.uyku = 0; this.agir = i.agir ? 1 : 0; this.carp = 0; this.carpY = 0;
    const N = [W(...J.oO), W(...J.oA), W(J.lO[0], J.lO[1]), W(J.lA[0], J.lA[1]), W(J.kO[0], J.kO[1]), W(J.kO[2], J.kO[3]), W(J.kA[0], J.kA[1]), W(J.kA[2], J.kA[3]), W(J.lO[3], J.lO[4]), W(J.lO[6], J.lO[7]), W(J.lA[3], J.lA[4]), W(J.lA[6], J.lA[7]), W(J.b[0] - sin(kb) * bh, J.b[1] + cos(kb) * bh)];
    this.r = [11, 11, 11, 11, 6, 5, 6, 5, 8, 9, 8, 9, 12].map(q => q * olc * (i.agir ? .95 : 1)); this.m = [.55, .55, .5, .5, 1, 1.3, 1, 1.3, .8, 1, .8, 1, .8];
    const d = (a, b) => hypot(a[0] - b[0], a[1] - b[1]), T = [i.omuzO, i.omuzA, i.bacakO, i.bacakA], C = this.C = []; for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) C.push([a, b, d(T[a], T[b]), 1]);
    C.push([0, 4, i.kol, 1], [4, 5, i.onkol, 1], [1, 6, i.kol, 1], [6, 7, i.onkol, 1], [2, 8, i.but, 1], [8, 9, i.baldir, 1], [3, 10, i.but, 1], [10, 11, i.baldir, 1]); const bas = [i.boyun[0], i.boyun[1] + bh]; C.push([0, 12, d(i.omuzO, bas), .5], [1, 12, d(i.omuzA, bas), .5]);
    this.g0 = atan2(-((T[0][0] + T[1][0]) - (T[2][0] + T[3][0])), (T[0][1] + T[1][1]) - (T[2][1] + T[3][1]));
    // eklem sınırları: [üst baş, üst uç (yoksa gövde), eklem, alt uç, en az, en çok, ilk andaki en az, en çok] · ilk yarım saniye bacaklar hâlâ taşır: ceset olduğu yere çökmez, devrilir
    this.S = [[0, 4, 4, 5, 0, 2.5, 0, 2.5], [1, 6, 6, 7, 0, 2.5, 0, 2.5], [2, 8, 8, 9, -2.2, 0, -.55, 0], [3, 10, 10, 11, -2.2, 0, -.55, 0], [2, -1, 2, 8, -.5, 1.75, -.5, .7], [3, -1, 3, 10, -.5, 1.75, -.5, .7], [0, -1, 0, 4, -1.4, 3.1, -1.4, 3.1], [1, -1, 1, 6, -1.4, 3.1, -1.4, 3.1], [-1, -1, -1, 12, -.6, .7, -.6, .7]];
    // hız: darbe gövdenin üstünü daha çok iter, bacaklar geride kalır; ele ve ayağa küçük savrulma
    const n0 = N.length, tab = y, boy = (i.kalca + i.boyun[1] + 20), V = N.map((q, j) => { const h = min(1.3, max(0, (q[1] - tab) / boy)), s = (Math.random() - .5) * 2; return [vx * (.15 + 1.35 * h) + s * 60 * this.m[j] * olc, vy * (.65 + .55 * h) + (Math.random() - .5) * 110 * olc]; });
    // elden çıkan silah ve kalkan
    this.esya = []; const kop = (ad, el, a, b, vs, r) => { const e = N[el], u = W(...a), v = W(...b), j = N.length; N.push(u, v); const L = hypot(u[0] - v[0], u[1] - v[1]), don = (Math.random() < .5 ? -1 : 1) * (4 + Math.random() * 7); const w = V[el]; V.push([w[0] * .8 + vs, w[1] * .7 + 120], [w[0] * .8 + vs - don * (v[1] - u[1]), w[1] * .7 + 120 + don * (v[0] - u[0])]); this.r.push(r, r); this.m.push(1, 1); C.push([j, j + 1, L, 1]); this.esya.push({ ad, j, r: 0 }); };
    const kO = J.kO, kA = J.kA, s = p[IX.si] * R; if (i.silah) kop('kilic', 5, [kO[2], kO[3]], [kO[2] - sin(s) * k.uc[1] * .96, kO[3] + cos(s) * k.uc[1] * .96], yon * 70, 3.5); if (i.cift) { const s = p[IX.ka] * R; kop(k.P.kilicA ? 'kilicA' : 'kilic', 7, [kA[2], kA[3]], [kA[2] - sin(s) * k.uc[1] * .96, kA[3] + cos(s) * k.uc[1] * .96], yon * 90, 3.5); } if (i.kalkan && k.P.kalkan) { const h = (k.P.kalkan.y1 - k.P.kalkan.y0) * .5 * .84, a = p[gv] * R * .3; kop('kalkan', 7, [kA[2] + 3 + sin(a) * h, kA[3] + 3 - cos(a) * h], [kA[2] + 3 - sin(a) * h, kA[3] + 3 + cos(a) * h], this.Yn * 90, 5); }
    this.X = N.map(q => q[0]); this.Y = N.map(q => q[1]); this.PX = N.map((q, j) => q[0] - V[j][0] * H); this.PY = N.map((q, j) => q[1] - V[j][1] * H); this.n0 = n0; this.zem = Array(N.length).fill(-1e9); this.yerT = Array(N.length).fill(0);
    this.bas0(); k.ceset = true; k.don = 0; this.yerlestir();
  }
  aci(a, b) { return atan2((this.X[b] - this.X[a]) * this.Yn, this.Y[a] - this.Y[b]); }
  govde() { const { X, Y } = this, dx = (X[0] + X[1] - X[2] - X[3]) * this.Yn, dy = Y[0] + Y[1] - Y[2] - Y[3]; return atan2(-dx, dy) - this.g0; }
  // eklemin gövdeye/üst kemiğe göre açısı
  bag(q) { const G = this.govde(); if (q[3] == 12) { const b = this.boyunX(G); return sar(atan2(-(this.X[12] - b[0]) * this.Yn, this.Y[12] - b[1]) - G, 0); } return sar(this.aci(q[2], q[3]) - (q[1] < 0 ? G : this.aci(q[0], q[1])), (q[4] + q[5]) / 2); }
  bas0() { for (const q of this.S) { const r = this.bag(q); q[6] = min(q[6], r); q[7] = max(q[7], r); } }
  /* sınır aşılınca düzeltme, eklemin iki yanına ters yönde ve kütleye göre paylaştırılır: toplam hız ve dönme korunur, ceset kendiliğinden fırlamaz */
  sinirla(q) {
    const { X, Y, m, Yn } = this, u = min(1, this.t / .7), w = u * u * (3 - 2 * u), lo = q[6] + (q[4] - q[6]) * w, hi = q[7] + (q[5] - q[7]) * w, r = this.bag(q), c = r < lo ? lo - r : r > hi ? hi - r : 0; if (!c) return;
    const P = this.pay || (this.pay = []), g = (i, x, y) => P.push(i, x, y); P.length = 0; // açının noktalara göre türevi
    const kem = (A, B, s) => { let ax = 0, ay = 0, bx = 0, by = 0; for (const i of A) { ax += X[i] / A.length; ay += Y[i] / A.length; } for (const i of B) { bx += X[i] / B.length; by += Y[i] / B.length; } const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, gx = -dy * Yn / L * s, gy = dx * Yn / L * s; for (const i of B) g(i, gx / B.length, gy / B.length); for (const i of A) g(i, -gx / A.length, -gy / A.length); };
    if (q[3] == 12) kem(OM, BS, 1); else kem([q[2]], [q[3]], 1); if (q[1] < 0) kem(KA, OM, -1); else kem([q[0]], [q[1]], -1);
    const T = this.top || (this.top = new Float64Array(26)); T.fill(0); for (let i = 0; i < P.length; i += 3) { T[P[i] * 2] += P[i + 1]; T[P[i] * 2 + 1] += P[i + 2]; } let t = 0; for (let i = 0; i < 13; i++) t += m[i] * (T[i * 2] ** 2 + T[i * 2 + 1] ** 2); const l = max(-.35, min(.35, c)) / (t || 1) * .5; for (let i = 0; i < 13; i++) if (T[i * 2] || T[i * 2 + 1]) { X[i] += m[i] * l * T[i * 2]; Y[i] += m[i] * l * T[i * 2 + 1]; }
  }
  dt1() {
    const { X, Y, PX, PY, C, r, m, A } = this, n = X.length, son = .9975;
    for (let i = 0; i < n; i++) { const vx = (X[i] - PX[i]) * son, vy = (Y[i] - PY[i]) * son; PX[i] = X[i]; PY[i] = Y[i]; X[i] += vx; Y[i] += vy - CEK * H * H; let z = A.yer(X[i]); for (const q of A.plat) if (X[i] >= q.x0 && X[i] <= q.x1 && q.y0 > z && PY[i] >= q.y0 + r[i] - 1.5 && (i >= this.n0 || this.y > q.y0)) z = q.y0; this.zem[i] = z; }
    // eklem sürtünmesi: komşu noktaların hızları birbirine yaklaşır, kollar kırbaç gibi savrulmaz
    for (let c = 6; c < 14; c++) { const [a, b] = C[c], f = .035, dx = ((X[b] - PX[b]) - (X[a] - PX[a])) * f, dy = ((Y[b] - PY[b]) - (Y[a] - PY[a])) * f; PX[b] += dx; PY[b] += dy; PX[a] -= dx * .4; PY[a] -= dy * .4; }
    for (let t = 0; t < 7; t++) {
      for (const [a, b, L, s] of C) { let dx = X[b] - X[a], dy = Y[b] - Y[a]; const d = hypot(dx, dy) || 1e-3, w = m[a] + m[b], q = (d - L) / d / w * s; dx *= q; dy *= q; X[a] += dx * m[a]; Y[a] += dy * m[a]; X[b] -= dx * m[b]; Y[b] -= dy * m[b]; }
      for (const q of this.S) this.sinirla(q);
      for (let i = 0; i < n; i++) if (Y[i] < this.zem[i] + r[i]) Y[i] = this.zem[i] + r[i];
    }
    let enc = 0; for (let i = 0; i < n; i++) {
      for (const d of A.duvar) if (Y[i] < d.y1 - 6 && Y[i] > d.y0 - 30 && (X[i] + d.s * r[i] - d.x) * d.s > 0 && (X[i] - d.x) * d.s < 40) { X[i] = d.x - d.s * r[i]; PX[i] = X[i] + (X[i] - PX[i]) * .3; }
      if (Y[i] <= this.zem[i] + r[i] + .3) { const vy = PY[i] - Y[i]; if (!this.yerT[i]) { if (vy > 0) PY[i] = Y[i] - vy * .22; if (i < 4 && vy / H > 170 && !this.carp) { this.carp = vy / H; } } PX[i] += (X[i] - PX[i]) * (i >= this.n0 ? .10 : i < 4 ? .13 : .2); this.yerT[i] = 1; } else this.yerT[i] = 0;
      { const v = hypot(X[i] - PX[i], Y[i] - PY[i]), e = 1100 * H; if (v > e) { PX[i] = X[i] - (X[i] - PX[i]) * e / v; PY[i] = Y[i] - (Y[i] - PY[i]) * e / v; } }
      enc = max(enc, abs(X[i] - PX[i]) + abs(Y[i] - PY[i]));
    }
    this.uyku = enc / H < 26 ? this.uyku + H : 0;
  }
  boyunX(G) { const i = this.k.i, { X, Y } = this, mx = (X[0] + X[1]) / 2, my = (Y[0] + Y[1]) / 2, a = i.boyun[0] - (i.omuzO[0] + i.omuzA[0]) / 2, b = i.boyun[1] - (i.omuzO[1] + i.omuzA[1]) / 2, c = cos(G), s = sin(G); return [mx + (a * c - b * s) * this.Yn, my + a * s + b * c]; }
  adim(dt) { this.t += dt; if (this.uyku > .35) return; this.kalan += min(dt, .05); while (this.kalan >= H) { this.dt1(); this.kalan -= H; } this.yerlestir(); }
  // noktalardan kuklanın eklemlerine: çizim aynı parçaları kullanır
  yerlestir() {
    const { X, Y, Yn, k } = this, i = k.i, p = k.p, J = k.J, G = this.govde(), c = cos(G), s = sin(G), mx = (i.bacakO[0] + i.bacakA[0]) / 2, my = (i.bacakO[1] + i.bacakA[1]) / 2; this.x = (X[2] + X[3]) / 2 - (mx * c - my * s) * Yn; this.y = (Y[2] + Y[3]) / 2 - (mx * s + my * c);
    p[kx] = p[yy] = p[dn] = p[tw] = p[hw] = 0; p[ky] = -i.kalca; p[gv] = G / R; const Q = (q, a) => { a[0] = q[0] * c - q[1] * s; a[1] = q[0] * s + q[1] * c; return a; }, L = j => [(X[j] - this.x) * Yn, Y[j] - this.y]; J.hx = J.hy = 0; Q(i.boyun, J.b); Q(i.omuzO, J.oO); Q(i.omuzA, J.oA); if (i.pelerin) Q(i.pelerin, J.pl); if (i.etek) Q(i.etek, J.et);
    const bs = L(12); p[kf] = atan2(-(bs[0] - J.b[0]), bs[1] - J.b[1]) / R; const kol = (r, o, a, b) => { const d = L(a), e = L(b); r[0] = d[0]; r[1] = d[1]; r[2] = e[0]; r[3] = e[1]; r[4] = atan2(d[0] - o[0], o[1] - d[1]); r[5] = atan2(e[0] - d[0], d[1] - e[1]); }, bac = (r, a, b, f) => { const h = L(a), d = L(b), e = L(f); r[0] = h[0]; r[1] = h[1]; r[2] = atan2(d[0] - h[0], h[1] - d[1]); r[3] = d[0]; r[4] = d[1]; r[5] = atan2(e[0] - d[0], d[1] - e[1]); r[6] = e[0]; r[7] = e[1]; r[8] = r[5] - .12; };
    kol(J.kO, J.oO, 4, 5); kol(J.kA, J.oA, 6, 7); bac(J.lO, 2, 8, 9); bac(J.lA, 3, 10, 11);
  }
  get saydam() { return max(0, min(1, (this.omur - this.t) / .7)); }
  ciz(Z, I, dt) {
    const k = this.k, a = this.saydam, { X, Y } = this; k.parla = max(0, k.parla - dt * 7); k.kizar = max(0, k.kizar - dt * 2); const E = q => { const j = q.j, dx = X[j + 1] - X[j], dy = Y[j + 1] - Y[j], an = atan2(-dx, dy); if (q.ad == 'kilic') k.tek(Z, 'kilic', X[j], Y[j], an, this.Yn, I, a); else k.tek(Z, 'kalkan', X[j] + dx / 2, Y[j] + dy / 2, an, this.Yn, I, a); };
    k.Y.et[0] += (0 - k.Y.et[0]) * min(1, dt * 5); const kl = this.esya.find(q => q.ad == 'kalkan'); if (kl) E(kl); k.pelerin(Z, this.x, this.y, dt, I, 0, true, a, (this.zem[2] > -1e8 ? min(this.zem[2], this.zem[0]) : this.y - 60) + 4); k.ciz(Z, this.x, this.y, I, { a, silahsiz: 1 }); for (const q of this.esya) if (q.ad == 'kilic') E(q);
  }
}
