/* KUKLA: iskeleti hesaplar, parçaları ışıklı çizer, pelerini ve kılıç izini yürütür. Oynanışa karışmaz. */
import { ISKELET, DUR, IX, N, kare } from './hareket.js?v=1532489a3a';
const R = Math.PI / 180, { cos, sin, abs, min, max, hypot, atan2, acos, PI } = Math;
const { kx, ky, gv, kf, uo, ao, si, ua, aa, ka, ox, oy, oa, ax, ay, ab, dn, yy } = IX;
const T1 = new Float32Array(N), OLC = [ky, ox, oy, ax, ay];
export class Kukla {
  constructor(tur, P) {
    this.tur = tur; this.i = ISKELET[tur]; this.P = {}; const o = this.i.on; for (const k in P) if (k.startsWith(o)) this.P[k.slice(3)] = P[k];
    this.p = Float32Array.from(DUR[tur]); this.once = Float32Array.from(this.p); this.gec = 1; this.ad = ''; this.faz = Math.random() * 6; this.nefes = Math.random() * 6; this.izL = []; this.J = {}; this.parla = 0; this.yon = 1; this.sark = 0; this.sarkV = 0; this.adim = 0;
  }
  // hangi hareket: mantıktaki hâlden
  hareket(c) { if (c.hal == 'saldir') return c.sal.ad; if (c.hal == 'uyku') return 'kukre'; return c.hal; }
  durus(c, t, dt, o) {
    const ad = this.hareket(c), k = this.i, var_ = kare(this.tur, ad, c.hal == 'uyku' ? .1 : t, o);
    if (var_) { if (ad == 'hucum' && t > .68 && t < 1.42) this.kos(o, 1.25, 40, 18); if (ad == 'savrul' && c.yerde && this.tur == 'gulyabani') { } return ad; }
    const v = c.vx * c.yon, hiz = abs(c.vx);
    if (c.at) { const q = min(1, hiz / 600), s = sin(this.faz * 1.0); o[gv] = -5 - 15 * q + s * 2 * q; o[kf] = 4 * q; o[kx] = -4; o[ky] = 0; o[ox] = o[ax] = 9 - 4 * q; o[oy] = o[ay] = 2; o[oa] = o[ab] = 6; o[uo] = 34 + 8 * q; o[ao] = 76; o[ua] = 40 + 8 * q; o[aa] = 80; return 'bin'; }
    if (!c.yerde) { // havada
      const y = max(-1, min(1, c.vy / 600)); o[gv] = -10 + y * 4; o[ky] = 1; o[ox] = -15; o[oy] = 10 + y * 4; o[oa] = -30; o[ax] = 15; o[ay] = 20 + y * 8; o[ab] = -12;
      if (this.tur == 'savasci') { o[uo] = -48 + y * 20; o[ao] = 10 - y * 10; o[si] = y > 0 ? 40 : -20; o[ua] = 50 - y * 40; o[aa] = 84 - y * 26; } return y > 0 ? 'cik' : 'in';
    }
    if (hiz > 26) {
      if (this.tur == 'savasci') { const q = min(1, hiz / 260); if (c.hal == 'serbest') { o[gv] = -7 - 13 * q; o[kf] = -4; o[uo] = -40 * q - 14; o[ao] = -18; o[si] = 78; o[ua] = 30; o[aa] = 84; this.kos(o, q, 35, 24, v); const s = sin(this.faz); o[uo] += s * 16 * q; o[ao] += s * 14 * q; o[si] += s * 7; o[ua] -= s * 14 * q; o[aa] -= s * 8 * q; } }
      else if (this.tur == 'iskelet') { this.kos(o, .8, 24, 11, v); const s = sin(this.faz); o[uo] += s * 9; o[ao] += s * 8; o[ua] -= s * 12; o[kf] += s * 5; o[gv] += abs(s) * 4; }
      else { this.kos(o, .8, 27, 13, v); const s = sin(this.faz); o[uo] += s * 20; o[ao] += s * 16; o[ua] -= s * 20; o[aa] -= s * 15; o[kf] += s * 4; }
      return 'kos';
    }
    const n = sin(this.nefes), w = this.tur == 'gulyabani' ? 1.8 : 1; o[ky] += n * 1.3 * w; o[gv] += n * 1.2 * w; o[uo] += n * 2.4 * w; o[ao] += n * 3 * w; o[ua] -= n * 1.8; o[aa] += n * 2; o[kf] += sin(this.nefes * .5) * 2.4; if (this.tur == 'iskelet') { o[kf] += sin(this.nefes * 1.7) * 3; o[si] += n * 5; }
    return 'dur';
  }
  kos(o, q, gen, kal, v = 1) { // ayak döngüsü: yerdeki ayak geri kayar, havadaki öne uzanır
    const f = this.faz; for (const [X, Y, A, b] of [[ox, oy, oa, 0], [ax, ay, ab, PI]]) { const c = cos(f + b), s = sin(f + b); o[X] = 2 + c * gen * q; o[Y] = max(0, -s) * kal * q; o[A] = s < 0 ? -34 * q * max(0, -c * .7 + .4) : c > .6 ? 12 * q : c < -.6 ? -22 * q : 0; }
    o[ky] += -4 * q + abs(sin(f)) * 5 * q; o[kx] = 1;
  }
  guncelle(c, dt, alfa) {
    const don = c.don > 0, g = don ? 0 : dt, t = c.t + (don ? 0 : alfa / 60); this.nefes += g * (this.tur == 'gulyabani' ? 1.9 : 2.5);
    const hz = c.vx * c.yon; if (c.yerde || c.hal == 'saldir') { const once = this.faz; this.faz += g * (c.hal == 'saldir' ? 17 : hz / ((this.tur == 'savasci' ? 78 : 50) * this.i.olc) * PI * (this.tur == 'savasci' ? 1 : 1.15)); this.adim = Math.floor(once / PI) != Math.floor(this.faz / PI) && abs(hz) > 26 ? 1 : 0; } else this.adim = 0;
    const ad = this.durus(c, t, g, T1); for (const i of OLC) T1[i] *= this.i.olc; // hareketler kısa bacağa göre yazıldı, boya göre büyür
    const anahtar = c.hal + ad; if (anahtar != this.ad || c.t < this.sonT - .02) { this.once.set(this.p); this.gec = 0; this.ad = anahtar; const f = T1[si] - this.once[si]; if (abs(f) > 200) this.once[si] += Math.round(f / 360) * 360; const e = T1[dn] - this.once[dn]; if (abs(e) > 200) this.once[dn] += Math.round(e / 360) * 360; } this.sonT = c.t;
    const sure = c.hal == 'saldir' || c.hal == 'serbest' || c.hal == 'takip' ? .10 : .045; this.gec = min(1, this.gec + g / sure); const q = this.gec * this.gec * (3 - 2 * this.gec);
    for (let i = 0; i < N; i++) this.p[i] = this.once[i] + (T1[i] - this.once[i]) * q;
    this.yon = c.yon; this.parla = max(0, this.parla - dt * 7); this.kizar = max(0, (this.kizar || 0) - dt * 2.2);
    // etek ve sorguç sallanması
    const h = -max(-1, min(1, c.vx * c.yon / 400)) * 30 + max(-1, min(1, -c.vy / 700)) * 22; this.sarkV += ((h - this.sark) * 90 - this.sarkV * 11) * min(g, .03); this.sark += this.sarkV * min(g, .03);
  }
  // eklem yerleri (sağa bakan yerel ölçüde)
  eklem(p, J) {
    const k = this.i, H = k.kalca + p[ky], g = p[gv] * R, cg = cos(g), sg = sin(g), hx = p[kx], hy = H + p[yy], Q = (q, a) => { a[0] = hx + q[0] * cg - q[1] * sg; a[1] = hy + q[0] * sg + q[1] * cg; return a; };
    J.hx = hx; J.hy = hy; J.b = Q(k.boyun, J.b || []); J.oO = Q(k.omuzO, J.oO || []); J.oA = Q(k.omuzA, J.oA || []); if (k.pelerin) J.pl = Q(k.pelerin, J.pl || []); if (k.etek) J.et = Q(k.etek, J.et || []);
    const bas = k.pence && abs(p[dn]) < 6, kol = (o, u, a, r) => { let A = p[u] * R, B = p[a] * R;
      if (bas) { const c1 = (o[1] - 16) / k.kol, y1 = o[1] - Math.min(cos(A), max(-1, c1)) * k.kol, c2 = (y1 - 5) / (k.onkol + k.pence); if (cos(A) > c1) A = acos(max(-1, c1)) * (sin(A) < 0 ? -1 : 1); if (cos(B) > c2) B = acos(max(-1, Math.min(1, c2))) * (sin(B) < -.2 ? -1 : 1); } // uzun pençe yere girmez
      r[0] = o[0] + sin(A) * k.kol; r[1] = o[1] - cos(A) * k.kol; r[2] = r[0] + sin(B) * k.onkol; r[3] = r[1] - cos(B) * k.onkol; r[4] = A; r[5] = B; return r; };
    J.kO = kol(J.oO, uo, ao, J.kO || []); J.kA = kol(J.oA, ua, aa, J.kA || []);
    const bac = (q, X, Y, A, r) => { // iki kemikli bacak
      const x0 = hx + q[0], y0 = hy + q[1], fa = p[A] * R; let x1 = p[X] + sin(fa) * k.bilek * .6, y1 = p[Y] + k.bilek + p[yy], dx = x1 - x0, dy = y1 - y0, d = hypot(dx, dy), m = k.but + k.baldir - .5; if (d > m) { x1 = x0 + dx * m / d; y1 = y0 + dy * m / d; dx = x1 - x0; dy = y1 - y0; d = m; } d = max(d, 12);
      const a = atan2(dx, -dy), b = acos(max(-1, min(1, (k.but * k.but + d * d - k.baldir * k.baldir) / (2 * k.but * d)))), t = a + b, zx = x0 + sin(t) * k.but, zy = y0 - cos(t) * k.but; r[0] = x0; r[1] = y0; r[2] = t; r[3] = zx; r[4] = zy; r[5] = atan2(x1 - zx, -(y1 - zy)); r[6] = x1; r[7] = y1; r[8] = fa; return r;
    };
    J.lO = bac(k.bacakO, ox, oy, oa, J.lO || []); J.lA = bac(k.bacakA, ax, ay, ab, J.lA || []); return J;
  }
  // yerel noktayı dünyaya taşır (gövde dönüşü kalçanın çevresinde)
  dunya(lx, ly, x, y, p, a) { const S = this.i.olcek || 1, d = p[dn] * R, hx = p[kx], hy = this.i.kalca + p[ky] + p[yy], u = lx - hx, v = ly - hy, c = cos(d), s = sin(d); a[0] = x + this.yon * (hx + u * c - v * s) * S; a[1] = y + (hy + u * s + v * c) * S; return a; }
  izNokta(p, x, y) { // silahın iki ucu
    const J = this.eklem(p, this.J2 || (this.J2 = {})), k = this.i, h = J.kO, s = k.silah ? p[si] * R : h[5], dx = k.silah ? -sin(s) : sin(s), dy = k.silah ? cos(s) : -cos(s), a = this.dunya(h[2] + dx * k.uc[0], h[3] + dy * k.uc[0], x, y, p, []), b = this.dunya(h[2] + dx * k.uc[1], h[3] + dy * k.uc[1], x, y, p, []); return [a[0], a[1], b[0], b[1], 0];
  }
  ciz(Z, x, y, I, o = {}) {
    const k = this.i, P = this.P, p = this.p, J = this.eklem(p, this.J), Yn = this.yon, S = (k.olcek || 1) * (o.s || 1), d = p[dn] * R, hx = p[kx], hy = k.kalca + p[ky] + p[yy], cd = cos(d), sd = sin(d), sy = o.a ?? 1;
    const ic = I.c, parla = this.parla > .02 ? Z.pak(1, .93, .82, this.parla * .55) : this.kizar > .02 ? Z.pak(.9, .12, .05, this.kizar * .4) : 0, koyu = o.koyu ?? .62;
    const cc = (q) => Z.pak(ic[0] * q, ic[1] * q, ic[2] * q, sy), C = cc(1), CK = cc(koyu), dis = Z.pak(.03, .025, .05, 1), DS = Z.pak(1, 1, 1, sy);
    const L = []; const ek = (ad, lx, ly, a, uz, sx = 1) => { const q = P[ad]; if (q) L.push(q, P[ad + '_k'], lx, ly, a, uz, sx); };
    const koy = (q, lx, ly, a, c, e, sx) => { const u = lx - hx, v = ly - hy, X = hx + u * cd - v * sd, Y = hy + u * sd + v * cd, t = a + d, ct = cos(t) * S, st = sin(t) * S; Z.isikli(q, ct * Yn * sx, st * sx, -st * Yn, ct, x + X * S * Yn, y + Y * S, Yn, I, e, c); };
    const g = p[gv] * R, A = (r, i) => p[i] * R, kO = J.kO, kA = J.kA, gu = o.kalkan;
    // sıra: uzak kol, uzak bacak, yakın bacak, gövde, etek, baş, (kalkan), yakın kol
    const uzKol = () => { ek(P.ustkolA ? 'ustkolA' : 'ustkol', J.oA[0], J.oA[1], kA[4], 1); ek(P.altkolA ? 'altkolA' : 'altkol', kA[0], kA[1], kA[5], 1); };
    const klk = u => { if (k.kalkan) ek('kalkan', kA[2] + 3, kA[3] + 3, g * .3 + p[ka] * R, u, gu ? .62 : .84); };
    if (!gu) { uzKol(); klk(.5); }
    const lA = J.lA, lO = J.lO; ek('ayak', lA[6], lA[7], lA[8], 1); ek('altbacak', lA[3], lA[4], lA[5], 1); ek('ustbacak', lA[0], lA[1], lA[2], 1);
    if (o.bin) L.length = 0; // atta uzak bacak ve kol görünmez
    ek('ayak', lO[6], lO[7], lO[8], 0); ek('altbacak', lO[3], lO[4], lO[5], 0); ek('ustbacak', lO[0], lO[1], lO[2], 0);
    if (k.etek) ek('etek', J.et[0], J.et[1], g * .4 + this.sark * R * .8, 0);
    if (this.tur != 'gulyabani') { ek('govde', hx, hy, g, 0); ek('kafa', J.b[0], J.b[1], p[kf] * R, 0); } else { ek('govde', hx, hy, g, 0); ek('kafa', J.b[0], J.b[1], p[kf] * R, 0); }
    if (gu) { uzKol(); klk(0); }
    const yk = L.length; if (k.silah && !o.bin) ek('kilic', kO[2], kO[3], p[si] * R, 0); ek('altkol', kO[0], kO[1], kO[5], 0); ek('ustkol', J.oO[0], J.oO[1], kO[4], 0); if (k.omuzluk) ek('omuz', J.oO[0], J.oO[1] + 2, g + (kO[4] - g) * .35, 0);
    for (let i = 0; i < L.length; i += 7) koy(L[i + 1], L[i + 2], L[i + 3], L[i + 4], DS, dis, L[i + 6]);
    for (let i = 0; i < L.length; i += 7) { if (i == yk) { const yr = Z.pak(1, 1, 1, sy * .55); for (let j = yk; j < L.length; j += 7) koy(L[j + 1], L[j + 2], L[j + 3], L[j + 4], yr, dis, L[j + 6]); } koy(L[i], L[i + 2], L[i + 3], L[i + 4], L[i + 5] == 1 ? CK : C, parla, L[i + 6]); }
    this.el = this.dunya(kO[2], kO[3], x, y, p, this.el || []); this.bas = this.dunya(J.b[0] + 12, J.b[1] + (this.tur == 'gulyabani' ? 4 : 19), x, y, p, this.bas || []);
  }
  /* pelerin: ipe dizili noktalar (Verlet) */
  pelerin(Z, x, y, dt, I, ruzgar, ciz = true, sy = 1) {
    const k = this.i; if (!k.pelerin) return; const p = this.p; this.eklem(p, this.J); const b = this.dunya(this.J.pl[0], this.J.pl[1], x, y, p, []), n = 7, l = 15.5, q = this.pl || (this.pl = []); let a = this.pa; if (!a || hypot(q[0] - b[0], q[1] - b[1]) > 160) { a = this.pa = { a: Array(n).fill(.25), w: Array(n).fill(0), x: b[0], y: b[1], vx: 0, vy: 0, t: 0 }; }
    // her dilim öncekinin açısını yayla izler (0 = aşağı, artı = geriye): dalga uca akar, kumaş katlanmaz
    if (dt > 0) { const kz = min(dt, .033), e = 1 - Math.exp(-kz * 24); a.vx += ((b[0] - a.x) / dt - a.vx) * e; a.vy += ((b[1] - a.y) / dt - a.vy) * e; a.x = b[0]; a.y = b[1]; const ile = a.vx * this.yon + 70 - ruzgar * this.yon * .5, hiz = min(1, hypot(a.vx, a.vy) / 420), dev = min(.9, abs(p[dn]) / 80); a.t += kz * (3 + hiz * 11);
      let ust = min(1.5, max(.10 - dev, Math.atan2(ile * 1.15, max(70, 430 + a.vy * .75)))); for (let i = 1; i < n; i++) { const hd = ust + sin(a.t - i * .95) * (.05 + .13 * hiz) * (.4 + i / n), k = i == 1 ? 480 : 820; a.w[i] += ((hd - a.a[i]) * k - a.w[i] * 27) * kz; let g = a.a[i] + a.w[i] * kz; if (i > 1) g = min(ust + .3, max(ust - .3, g)); a.a[i] = g = min(1.8, max(-.02 - dev, g)); ust = g; } }
    q[0] = b[0]; q[1] = b[1]; for (let i = 1; i < n; i++) { const c = i * 4; q[c] = q[c - 4] - sin(a.a[i]) * l * this.yon; q[c + 1] = max(y + 3, q[c - 3] - cos(a.a[i]) * l); }
    if (!ciz) return; const t = this.P.pelerin, du = t.u1 - t.u0, dv = t.v1 - t.v0; const kn = []; for (let i = 0; i < n; i++) { const a = max(0, i - 1) * 4, c = min(n - 1, i + 1) * 4, dx = q[c] - q[a], dy = q[c + 1] - q[a + 1], d = hypot(dx, dy) || 1, w = 13 + i * 2.4; kn.push(q[i * 4] - dy / d * w, q[i * 4 + 1] + dx / d * w, q[i * 4] + dy / d * w, q[i * 4 + 1] - dx / d * w); }
    const V = [], c = Z.pak(I.c[0] * .66, I.c[1] * .66, I.c[2] * .72, sy); for (const [e, g_] of [[2.6, Z.pak(.03, .025, .05, 1)], [0, 0]]) for (let i = 0; i < n - 1; i++) { const a = i * 4, v0 = t.v0 + dv * (.045 + .93 * i / (n - 1)), v1 = t.v0 + dv * (.045 + .93 * (i + 1) / (n - 1)), z = (o, s) => { const m = q[(o >> 2) * 4], mm = q[(o >> 2) * 4 + 1], X = kn[o + s * 2], Y = kn[o + s * 2 + 1], u = hypot(X - m, Y - mm) || 1; return [X + (X - m) / u * e, Y + (Y - mm) / u * e]; }; const A = z(a, 0), B = z(a, 1), C = z(a + 4, 1), D = z(a + 4, 0), sg = this.yon; V.length = 0; V.push(A[0], A[1], t.u0 + du * .06, v0, B[0], B[1], t.u1 - du * .06, v0, C[0], C[1], t.u1 - du * .06, v1, D[0], D[1], t.u0 + du * .06, v1); Z.isikli4(t.d, V, 1, 0, 1, I, c, g_); }
  }
}
