/* KUKLA: iskeleti hesaplar, parçaları ışıklı çizer, pelerini yürütür. Oynanışa karışmaz.
   Duruş üç kattan oluşur: 1) hâle göre hedef duruş, 2) hâl değişince eski duruş ile hızını sürdürüp eriten geçiş (atlama yok),
   3) yaylı ekler: baş, ön kol ve kılıç gövdeyi geriden izler; iniş, darbe, hızlanma ve eğim üstüne biner. */
import { ISKELET, DUR, IX, N, kare, dongu, ayak } from './hareket.js?v=88d7f38e45';
import { omurga, esnekCiz, yay, taban } from './esnek.js?v=88d7f38e45';
const R = Math.PI / 180, { cos, sin, abs, min, max, hypot, atan2, acos, PI, exp, sign } = Math, sinir = (v, a, b) => v < a ? a : v > b ? b : v, kar = (a, b, u) => a + (b - a) * u, yum = u => u * u * (3 - 2 * u);
const { kx, ky, gv, kf, uo, ao, si, ua, aa, ka, ox, oy, oa, ax, ay, ab, dn, yy, tw, hw } = IX;
const T1 = new Float32Array(N), ACI = [gv, kf, uo, ao, si, ua, aa, ka, oa, ab, dn], AY = [0, 0, 0];
const VURUS = new Set(['v1', 'v2', 'v3', 'yukari', 'h1', 'h2', 'dalis', 'dalisHava', 'ozel', 'atil', 'v4', 'asagi', 'geri', 'kukre', 'golge']), UZ = ['uo', 'ao', 'si', 'ua', 'aa', 'ka'], UZI = [uo, ao, si, ua, aa, ka],
  ANA = { kos: { uo: [-14, -12, -12, -25], ao: [44, 60, -8, -20], si: [-50, -54, 4, 9], ua: [18, 14, 9, 19], aa: [74, 80, 5, 12], ka: [4, 4, 4, 4] }, zip: { uo: [-44, 6, 50], ao: [22, 62, 98], si: [-58, -58, -30], ua: [40, 54, 66], aa: [86, 88, 108], ka: [4, 4, 4] }, rahat: { uo: -8, ao: 22, si: -122, ua: 8, aa: 50, ka: 4 }, at: { uo: [-30, -44], ao: [52, 46], si: [-34, -58], ka: 0 } };
export class Kukla {
  constructor(tur, P) {
    this.tur = tur; this.i = ISKELET[tur]; this.P = {}; for (const o of [this.i.yedek, this.i.on]) if (o) for (const k in P) if (k.startsWith(o)) this.P[k.slice(3)] = P[k];
    this.uc = this.i.uc; this.ip = [-8.6, 28, -8.8, -20, -9]; this.oz = { ...this.P };
    const k = this.i; this.L = k.but + k.baldir + k.bilek; this.p = Float32Array.from(DUR[tur]); this.b = Float32Array.from(this.p); this.bV = new Float32Array(N); this.fark = new Float32Array(N); this.farkV = new Float32Array(N);
    this.ad = ''; this.faz = Math.random(); this.nefes = Math.random() * 6; this.izL = []; this.J = {}; this.parla = this.kizar = 0; this.yon = 1; this.sx = 1; for (const a in ANA) this['_' + a] = { ...ANA[a], ...k[a] }; this.adim = 0; this.q = 0; this.hz = 0; this.eg = 0; this.yerdeydi = true; this.vy = 0; this.bekle = 0; this.takla = 0; this.dizT = 0; this.binT = 9;
    this.Y = { kf: [this.p[kf], 0], ao: [this.p[ao], 0], si: [this.p[si], 0], aa: [this.p[aa], 0], et: [0, 0], cok: [0, 0], dar: [0, 0], yal: [0, 0] }; this.D = {};
  }
  /* elindeki eşyalar: silah ve yan kod, yoksa sınıfın kendi silahı. E: esyalar.json, ip: yayların kiriş uçları */
  kusan(P, E, ip, silah, yan) {
    const S = this.P, O = this.oz, kn = a => E.esya[a], koy = (ad, kod) => { for (const u of ['', '_k']) { const q = kod ? P['e_' + kod + u] : O[(ad == 'kilicA' ? 'kilic' : ad) + u]; if (q) S[ad + u] = q; } };
    const ana = this.i.yay ? 'kalkan' : 'kilic'; koy(ana, silah); if (this.i.cift) koy('kilicA', yan); else if (this.i.kalkan && !this.i.yay) koy('kalkan', yan);
    const y = silah && S[ana].y1; this.uc = !silah || this.i.yay ? this.i.uc : [y * (kn(silah).tur == 'asa' ? .6 : .24), y - (kn(silah).tur == 'asa' ? 9 : 2)]; const q = silah && ip?.[silah]; this.ip = q ? [q[0], q[1], q[2], q[3], q[0]] : [-8.6, 28, -8.8, -20, -9];
    this.parilti = silah && kn(silah).isik || null; this.asa = silah ? kn(silah).tur == 'asa' : !!this.i.isik; this.izR = this.parilti && kn(silah).n > 3 ? this.parilti.map(v => .35 + v * .65) : null;
  }
  hareket(c) { return c.hal == 'saldir' ? c.sal.ad : c.hal == 'g1' || c.hal == 'g2' ? c.s.saldiri[c.hal].anim : c.hal; }
  // darbe: gövde vuruş yönüne yaylanır (düşman sarsılmasa da vuruşun ağırlığı görünür)
  sarsil(yon, guc) { this.Y.dar[1] += -yon * this.yon * (this.i.agir ? 90 : 170) * min(3, guc) * -1; }
  durus(c, t, o) {
    const ad = this.hareket(c), k = this.i, OL = k.olc, hiz = abs(c.vx), F = this.faz * 2 * PI, q = this.q;
    if (this.binek) return this.binis(c, o);
    if (ad == 'savrul' || ad == 'olu') { // havada savrulur, yere serilir
      if (c.yerde && t > .06) { kare(this.tur, 'savrul', t, o); return 'yatik'; } kare(this.tur, 'x', 0, o); const u = min(1, t / .5), s = sin(t * 13); o[dn] = 22 + 58 * u; o[gv] = 20 - 14 * u + s * 5; o[kf] = 26 + s * 8; o[ky] = -12 * OL * u; o[uo] = 118 + s * 22; o[ao] = 96 - s * 30; o[si] = -30 + s * 26; o[ua] = 98 - s * 24; o[aa] = 66 + s * 28; o[ox] = -10 * OL; o[oy] = (16 - 30 * u - s * 5) * OL; o[ax] = 13 * OL; o[ay] = (25 - 32 * u + s * 6) * OL; o[oa] = -26; o[ab] = 12; return 'savrulma';
    }
    if (kare(this.tur, ad, t, o)) { const M = c.oyuncu && c.s.saldiri[ad]?.mermi; if (M && !M.sabit && c.nis) { const u = c.nis / R * sinir(t / .08, 0, 1) * sinir((c.s.saldiri[ad].sure - t) / .12, 0, 1); if (k.yay) { o[ao] += u; o[ua] += u; o[aa] += u; o[ka] += u; } else { o[ao] += u * .5; o[si] += u; } o[gv] += u * .25; o[kf] += u * .4; } if (c.hal == 'ozel' && k.girdap && t > k.girdap[0] && t < k.girdap[1]) { const f = (t - k.girdap[0]) * 22, y0 = o[ky]; o[ox] = 15 * k.olc * cos(f); o[oy] = 6 * max(0, sin(f)); o[ax] = -15 * k.olc * cos(f); o[ay] = 6 * max(0, -sin(f)); o[ky] = y0 + 3 * sin(f * 2); } if (ad == 'hucum' && t > .68 && t < 1.42 || ad == 'kalkan' && hiz > 20) { const y0 = o[ky]; this.bacak(o, 1); o[ky] = y0 * .7 + o[ky] * .3; } return ad; }
    if (!c.yerde) { // sıçrayış: itiş, toplanma, yere uzanma
      const u = sinir(c.vy / 640, -1, 1), a = yum(max(0, u)), z = yum(max(0, -u)), m = 1 - a - z, K = (j, x, y, w) => { o[j] = a * x + m * y + z * w; }; K(gv, -13, -17, -5); K(kf, 5, -5, -15); o[ky] = 0; K(ox, -20 * OL, -13 * OL, -12 * OL); K(oy, 5 * OL, 19 * OL, 9 * OL); K(oa, -56, -42, -26); K(ax, 13 * OL, 15 * OL, 15 * OL); K(ay, 27 * OL, 28 * OL, 3 * OL); K(ab, -16, -10, 9); o[tw] = 0;
      if (k.ana) UZ.forEach((a, i) => K(UZI[i], ...this._zip[a])); else { K(uo, -30, 60, 110); K(ao, 30, 90, 140); K(si, k.agir ? -100 : -50, -50, 0); K(ua, 40, 70, 100); K(aa, 70, 90, 120); }
      if (this.takla > 0) { const w = 1 - this.takla, e = yum(w), g = sin(PI * w); o[dn] = -360 * e; o[gv] -= 26 * g; o[oy] += 15 * g * OL; o[ay] += 9 * g * OL; o[ox] += 10 * g * OL; o[ky] += 5 * g; } return this.takla > 0 ? 'takla' : 'hava';
    }
    if (hiz > 26) {
      const s = cos(F), g = cos(F - .55), ik = cos(2 * F - 1.1); this.bacak(o, 1); o[hw] = 4 * s; o[tw] = -(5 + 3 * q) * s; o[kx] = 2 * q;
      if (k.ana) { o[gv] = kar(-6, -20, q) + 1.8 * ik; o[kf] = kar(-2, -8, q) - 1.4 * ik; for (let i = 0; i < 6; i++) { const A = this._kos[UZ[i]]; o[UZI[i]] = kar(A[0], A[1], q) + kar(A[2], A[3], q) * (i == 0 || i == 3 ? s : g); } }
      else if (k.agir) { const h = kar(1, 1.5, q); o[gv] = -8 + 2.6 * ik - 5 * q; o[kf] = -2 - 3 * ik; o[uo] = -10 - 15 * h * s; o[ao] = 28 - 12 * h * g; o[si] = -104 + 6 * g; o[ua] = 10 + 21 * h * s; o[aa] = 40 + 17 * h * g; }
      else { const t = k.tok ? .6 : 1; o[gv] = kar(-10, -20, q) + 3 * ik; o[kf] = -3 - 5 * ik + 3 * s; o[uo] = 2 - 27 * t * s; o[ao] = 52 - 20 * t * g; o[si] = -48 + 11 * g; o[ua] = (k.kalkan ? 32 : 18) + 28 * t * s * (k.kalkan ? .5 : 1); o[aa] = (k.yay ? 60 : k.kalkan ? 80 : 56) + 18 * t * g; o[ky] += 1.6 * ik; }
      return 'kos';
    }
    // duruş: nefes, ağırlık değiştirme, bakınma
    const a = this.nefes, n = sin(a), w = k.agir ? 1.7 : 1, d = sin(a * .31), e = sin(a * .47 + 1); o[ky] += (n * 1.2 - 1.2) * w; o[gv] += n * 1.3 * w + d * 1.2; o[kx] += d * 2.2; o[uo] += n * 2.6 * w; o[ao] += sin(a - .5) * 3 * w; o[si] += sin(a - .9) * 2.4; o[ua] -= n * 2; o[aa] += sin(a - .5) * 2.4; o[kf] += e * 3 - n; o[tw] += n * .8;
    if (!k.ana && !k.agir) { o[ky] += 1.6 * abs(sin(a * 1.3)); o[kf] += sin(a * 1.7) * 4 + max(0, sin(a * .83) - .8) * 60; o[si] += sin(a * 1.3) * 5; }
    if (k.ana && this.bekle > 0) { const r = yum(this.bekle); for (let i = 0; i < 6; i++) o[UZI[i]] += (this._rahat[UZ[i]] + (i == 1 || i == 2 ? n * 1.7 : 0) - o[UZI[i]]) * r; o[gv] += (-2 + n * 1.2 - o[gv]) * r; o[ky] += (-1.5 + n * .8 - o[ky]) * r; o[ox] += (-10 * OL - o[ox]) * r; o[ax] += (11 * OL - o[ax]) * r; o[kf] += e * 5 * r; }
    return 'dur';
  }
  bacak(o, w) { const D = this.D, L = this.L, F = this.faz, q = this.q, kal = this.i.sal; ayak(F, q, D, L, kal, AY); o[ox] = AY[0]; o[oy] = AY[1]; o[oa] = AY[2]; ayak(F + .5, q, D, L, kal, AY); o[ax] = AY[0]; o[ay] = AY[1]; o[ab] = AY[2]; const s = cos(4 * PI * (F - D.d / 2)); o[ky] = L * kar(-.062 + .020 * s, -.072 - .044 * s, q); }
  // at üstünde: kalça eyerde, ayak üzengide, uzak el dizginde, kılıç omuza dayalı; atın her sıçrayışını bel ve kollar emer
  binis(c, o) {
    const b = this.binek, k = this.i, q = b.q, hv = 1 - b.hv, F = b.faz * 2 * PI, tr = b.w * (1 - q), n = sin(this.nefes) * (1 - b.w), kalk = 5.5 * tr * max(0, sin(F)) + 5 * hv + 2.5 * q * (1 + sin(F + 2.4)); kare(this.tur, 'x', 0, o);
    o[kx] = b.eyer[0] + 1 + 3 * q; o[ky] = b.eyer[1] + 9.5 - k.kalca + kalk; o[ox] = b.uz[0] - 1; o[oy] = b.uz[1] - 1; o[oa] = 9 + b.uz[2] / R - 4 * q; o[ax] = o[ox] + 3; o[ay] = o[oy]; o[ab] = o[oa];
    const g = -4 - 15 * q - 3 * tr - 13 * hv * sinir(b.vy / 500, -.4, 1) + n * 1.2, sal = q * sin(F + .9) * 4.5; o[gv] = g - sal + b.pit / R * .25; o[kf] = kar(-1, 5, q) + g * .35 + sal * .5 + 2 * sin(this.nefes * .4) * (1 - b.w); o[tw] = -3;
    const Q = this._at; o[uo] = kar(...Q.uo, q) + n * 2 + sal * 1.3; o[ao] = kar(...Q.ao, q) + sal * 2 + 5 * tr * sin(F); o[si] = kar(...Q.si, q) + n + sal * 1.5 - 4 * tr * sin(F); o[ua] = kar(16, 36, q) + b.bas * 40 - sal; o[aa] = kar(58, 72, q) + b.bas * 30 + sal; o[ka] = Q.ka; return 'bin';
  }
  guncelle(c, dt, alfa) {
    const don = c.don > 0, g = don ? 0 : dt, t = c.t + (don ? 0 : alfa / 60), k = this.i, ad0 = this.hareket(c); this.nefes += g * (k.agir ? 1.7 : c.hal == 'serbest' && c.can < c.canEn * .35 ? 4.4 : 2.3); this.t = t;
    // dönüş: iki yan arasında kısa bir burulma
    if (c.yon != this.yon) { this.yon = c.yon; const a = this.pa; if (a && !this.binek) { for (let i = 0; i < a.a.length; i++) { a.a[i] *= -1; a.w[i] *= -1; } a.ters = .4; } for (const i of [kx, ox, ax]) { this.fark[i] *= -1; this.farkV[i] *= -1; } this.hz *= -1; }
    // dönüş tek karede olur: genişliği daraltmak ya da çömeltmek karakteri küçülmüş gösteriyor; yumuşaklığı pelerin ve yaylar verir
    this.sx = 1; const gd = k.girdap && c.hal == 'ozel' ? sinir((t - k.girdap[0]) / .1, 0, 1) * sinir((k.girdap[1] - t) / .1, 0, 1) : 0; this.gir = gd; if (gd > 0) { const w = cos((t - k.girdap[0]) * 21); this.sx = sign(w || 1) * kar(1, max(.46, abs(w)), gd); if (gd < 1 && this.sx < 0) this.sx *= -1; } // kasırga: kendi çevresinde döner
    // yürüyüş döngüsü
    const hz = c.vx * c.yon, hiz = abs(hz), vl = hiz / this.L, qh = sinir((vl - 1.75) / 1.1, 0, 1); this.q += (yum(qh) - this.q) * (1 - exp(-g * 12)); dongu(this.L, max(hiz, 20), this.q, sinir((vl - 4.2) / 3, 0, 1), this.D); this.adim = 0;
    if (c.yerde && !this.binek) { const f0 = this.faz; if (hiz > 26) { this.faz += g * this.D.f * (hz < 0 ? -1 : 1); if (Math.floor(f0 * 2) != Math.floor(this.faz * 2)) this.adim = 1; } }
    // hızlanınca öne, durunca geriye yatar
    this.hz += (hz - this.hz) * (1 - exp(-g * 8)); const loco = c.hal == 'serbest' || c.hal == 'takip' || c.hal == 'bos', yal = c.yerde && loco && !this.binek ? sinir((hz - this.hz) / 300, -1, 1) : 0; yay(this.Y.yal, yal, 24, .8, g);
    // iniş: dizler çöker, yay geri iter
    if (c.yerde && !this.yerdeydi && !this.binek) this.Y.cok[1] += max(-420, this.vy * (k.agir ? .5 : .42)); this.yerdeydi = c.yerde; if (g > 0) this.vy = c.vy; yay(this.Y.cok, 0, k.agir ? 15 : 19, .62, g); if (this.Y.cok[0] < -this.L * .34) this.Y.cok[0] = -this.L * .34; yay(this.Y.dar, 0, 17, .5, g); this.takla = c.yerde ? 0 : max(0, this.takla - g / .40);
    const bos = c.hal == 'serbest' && hiz < 5 && c.yerde && !this.uyanik; this.bekleT = bos ? (this.bekleT || 0) + g : 0; this.bekle = sinir(this.bekle + (this.bekleT > 3.2 ? g * 1.3 : -g * 7), 0, 1);

    kare(this.tur, 'x', 0, T1); const ad = this.durus(c, t, T1); if (this.dizT > 0) { this.dizT = max(0, this.dizT - g / 1.1); const u = yum(min(1, this.dizT * 1.5)); kare(this.tur, 'diz', 0, DZ); for (let i = 0; i < N; i++) T1[i] += (DZ[i] - T1[i]) * u; }
    const b = this.b, anahtar = c.hal + ad, F = this.fark, V = this.farkV;
    if (anahtar != this.ad || c.t < this.sonT - .02) { // yeni hareket: eski duruş ve hızı farka yazılır, sonra erir
      const ilk = !this.ad; this.binDe = ad == 'bin'; if (!ilk) for (let i = 0; i < N; i++) { let f = b[i] - T1[i], kay = 0; if (ACI.includes(i)) { const e = i == dn ? 180 : 270; while (f > e) { f -= 360; kay -= 360; } while (f < -e) { f += 360; kay += 360; } } F[i] = f; V[i] = sinir(this.bV[i] * .5, -1400, 1400); const Yk = i == kf ? 'kf' : i == ao ? 'ao' : i == si ? 'si' : i == aa ? 'aa' : 0; if (Yk) this.Y[Yk][0] += kay; }
      if ((ad == 'bin') != (this.adSon == 'bin') && !ilk) { this.binT = 0; if (this.sonX != null && abs(this.sonX - c.x) < 170) F[kx] += (this.sonX - c.x) * c.yon; } this.ad = anahtar; this.adSon = ad;
    } this.sonT = c.t; this.sonX = c.x; this.binT += g;
    const sal = VURUS.has(ad) || c.hal == 'saldir', w = this.binT < .6 ? 11 : ad == 'darbe' || ad == 'kirik' || ad == 'sersem' || ad == 'savrulma' ? 60 : sal ? (k.ana ? 62 : 26) : ad == 'yatik' ? 34 : ad == 'takla' ? 40 : k.agir ? 12 : 19, e = exp(-w * g);
    if (g > 0) for (let i = 0; i < N; i++) { const j = V[i] + F[i] * w; F[i] = (F[i] + j * g) * e; V[i] = (V[i] - j * w * g) * e; const y = T1[i] + F[i]; this.bV[i] = (y - b[i]) / g; b[i] = y; }
    const p = this.p; p.set(b);
    // geriden gelen parçalar
    const Y = this.Y, hw_ = sal ? 85 : ad == 'yatik' ? 40 : k.agir ? 20 : 27, z = sal ? .85 : .62; p[kf] = yay(Y.kf, b[kf], hw_ * .8, z, g); p[ao] = yay(Y.ao, b[ao], hw_ * 1.25, z, g); p[si] = yay(Y.si, b[si], hw_, z, g); p[aa] = yay(Y.aa, b[aa], hw_, z, g); if (don) { p[kf] = Y.kf[0]; p[ao] = Y.ao[0]; p[si] = Y.si[0]; p[aa] = Y.aa[0]; }
    // üstüne binenler
    const co = Y.cok[0], da = sinir(Y.dar[0], -26, 26), ya = Y.yal[0]; if (!this.binek) { p[ky] += co; p[gv] += co * .5 - da - ya * 11; p[kf] += -co * .4 - da * 1.3 + ya * 5; p[uo] -= co * .7 + da * 1.2; p[ua] -= co * .9 - da; p[kx] += -da * .35; if (ya < 0 && ad == 'dur') { p[ax] -= ya * 12 * k.olc * .7; p[ab] -= ya * 16; p[ky] += ya * 9; } }
    if (this.binT < .5) { const u = sin(PI * this.binT / .5); p[ky] += (ad == 'bin' ? 22 : 6) * u; p[oy] += (ad == 'bin' ? 14 : 8) * u; }
    if (ad == 'dur' || ad == 'kalkan') { for (const [x, h] of [[ox, oy], [ax, ay]]) p[h] += min(8, abs(this.farkV[x]) * .035); } // ayak yerini değiştirirken sürünmez, kalkar
    const eg = c.yerde && !this.binek && c.zem && ad != 'yatik' ? sinir(c.zem.e || 0, -.7, .7) * c.yon : 0; this.eg += (eg - this.eg) * (1 - exp(-g * 14)); if (abs(this.eg) > .01) { const d = Math.atan(this.eg) / R; p[oy] += p[ox] * this.eg; p[ay] += p[ax] * this.eg; p[oa] += d; p[ab] += d; p[ky] -= abs(this.eg) * 9; p[gv] -= this.eg * 7; }
    this.parla = max(0, this.parla - dt * 7); this.kizar = max(0, this.kizar - dt * 2.2);
    // etek: hız, düşüş ve öne gelen diz iter
    const h = -sinir(hz / 400, -1, 1) * 24 + sinir(-c.vy / 700, -1, 1) * 26 - (this.binek ? 0 : ya * 14); yay(Y.et, h, 10.5, .42, g);
  }
  // eklem yerleri (sağa bakan yerel ölçüde)
  eklem(p, J) {
    if (this.ceset) return this.J; const k = this.i, H = k.kalca + p[ky], g = p[gv] * R, cg = cos(g), sg = sin(g), hx = p[kx], hy = H + p[yy], Q = (q, a, d = 0) => { const X = q[0] + d; a[0] = hx + X * cg - q[1] * sg; a[1] = hy + X * sg + q[1] * cg; return a; };
    J.hx = hx; J.hy = hy; J.b = Q(k.boyun, J.b || []); J.oO = Q(k.omuzO, J.oO || [], p[tw]); J.oA = Q(k.omuzA, J.oA || [], -p[tw]); if (k.pelerin) J.pl = Q(k.pelerin, J.pl || []); if (k.etek) J.et = Q(k.etek, J.et || []);
    const m2 = k.kol + k.onkol - .3, tut = (S, r, w, d) => { if (w <= .01) return; const s = p[si] * R, h = J.kO, tx = h[2] - sin(s) * d, ty = h[3] + cos(s) * d, X = kar(r[2], tx, w) - S[0], Y = kar(r[3], ty, w) - S[1], L = min(m2, max(9, hypot(X, Y))), A = atan2(X, -Y), B = A - acos(sinir((k.kol * k.kol + L * L - k.onkol * k.onkol) / (2 * k.kol * L), -1, 1)), tx2 = sin(A) * L, ty2 = -cos(A) * L; r[0] = S[0] + sin(B) * k.kol; r[1] = S[1] - cos(B) * k.kol; r[2] = S[0] + tx2; r[3] = S[1] + ty2; r[4] = B; r[5] = atan2(r[2] - r[0], -(r[3] - r[1])); };
    const kol = (o, u, a, r) => { const A = p[u] * R, B = p[a] * R; r[0] = o[0] + sin(A) * k.kol; r[1] = o[1] - cos(A) * k.kol; r[2] = r[0] + sin(B) * k.onkol; r[3] = r[1] - cos(B) * k.onkol; r[4] = A; r[5] = B; return r; };
    J.kO = kol(J.oO, uo, ao, J.kO || []); J.kA = kol(J.oA, ua, aa, J.kA || []); if (k.ikiel) tut(J.oA, J.kA, sinir(1 - p[ka] / 100, 0, 1), k.ikiel);
    const bac = (q, X, Y, A, r, d) => { // iki kemikli bacak
      const x0 = hx + q[0] + d, y0 = hy + q[1], fa = p[A] * R; taban(p[X], p[Y] + p[yy], fa, k.bilek, k.bilek, k.bilek * .6, AY); let x1 = AY[0], y1 = AY[1], dx = x1 - x0, dy = y1 - y0, d_ = hypot(dx, dy), m = k.but + k.baldir - .4; if (d_ > m) { x1 = x0 + dx * m / d_; y1 = y0 + dy * m / d_; dx = x1 - x0; dy = y1 - y0; d_ = m; } d_ = max(d_, 12);
      const a = atan2(dx, -dy), b = acos(max(-1, min(1, (k.but * k.but + d_ * d_ - k.baldir * k.baldir) / (2 * k.but * d_)))), t = a + b, zx = x0 + sin(t) * k.but, zy = y0 - cos(t) * k.but; r[0] = x0; r[1] = y0; r[2] = t; r[3] = zx; r[4] = zy; r[5] = atan2(x1 - zx, -(y1 - zy)); r[6] = x1; r[7] = y1; r[8] = fa; return r;
    };
    J.lO = bac(k.bacakO, ox, oy, oa, J.lO || [], p[hw]); J.lA = bac(k.bacakA, ax, ay, ab, J.lA || [], -p[hw]); return J;
  }
  // yerel noktayı dünyaya taşır (gövde dönüşü kalçanın çevresinde)
  dunya(lx, ly, x, y, p, a) { const d = p[dn] * R, hx = p[kx], hy = this.i.kalca + p[ky] + p[yy], u = lx - hx, v = ly - hy, c = cos(d), s = sin(d); a[0] = x + this.yon * this.sx * (hx + u * c - v * s); a[1] = y + (hy + u * s + v * c); return a; }
  izNokta(p, x, y, uz) { // silahın iki ucu
    const J = this.eklem(p, this.J2 || (this.J2 = {})), k = this.i, h = uz ? J.kA : J.kO, s = k.silah ? p[uz ? ka : si] * R : h[5], dx = k.silah ? -sin(s) : sin(s), dy = k.silah ? cos(s) : -cos(s), a = this.dunya(h[2] + dx * this.uc[0], h[3] + dy * this.uc[0], x, y, p, []), b = this.dunya(h[2] + dx * this.uc[1], h[3] + dy * this.uc[1], x, y, p, []); return [a[0], a[1], b[0], b[1], 0];
  }
  renk(Z, I, q, a) { return Z.pak(I.c[0] * q, I.c[1] * q, I.c[2] * q, a); }
  // tek parça (yere düşen silah): x,y dünyada, açı kameraya göre
  tek(Z, ad, x, y, aci, yon, I, a) { const P = this.P, c = cos(aci), s = sin(aci); if (!P[ad]) return; Z.isikli(P[ad + '_k'], c * yon, s, -s * yon, c, x, y, yon, I, Z.pak(.03, .025, .05, 1), Z.pak(1, 1, 1, a)); Z.isikli(P[ad], c * yon, s, -s * yon, c, x, y, yon, I, 0, this.renk(Z, I, 1, a)); }
  ciz(Z, x, y, I, o = {}) {
    const k = this.i, P = this.P, p = this.p, J = this.eklem(p, this.J), Yn = this.yon * this.sx, yon = sign(Yn), d = p[dn] * R, hx = p[kx], hy = k.kalca + p[ky] + p[yy], cd = cos(d), sd = sin(d), sy = o.a ?? 1;
    const ic = I.c, parla = this.parla > .02 ? Z.pak(1, .93, .82, this.parla * .55) : this.kizar > .02 ? Z.pak(.9, .12, .05, this.kizar * .4) : 0, koyu = o.koyu ?? .62;
    const cc = (q) => Z.pak(ic[0] * q, ic[1] * q, ic[2] * q, sy), C = cc(1), CK = cc(koyu), dis = Z.pak(.03, .025, .05, 1), DS = Z.pak(1, 1, 1, sy);
    const L = this.liste || (this.liste = []); L.length = 0; const ek = (ad, lx, ly, a, uz, sx = 1) => { const q = P[ad]; if (q) L.push(q, P[ad + '_k'], lx, ly, a, uz, sx); };
    const koy = (q, lx, ly, a, c, e, sx) => { const u = lx - hx, v = ly - hy, X = x + (hx + u * cd - v * sd) * Yn, Y = y + hy + u * sd + v * cd; if (typeof a == 'object') { esnekCiz(Z, q, a, X, Y, Yn, I, c, e); return; } const t = a + d, ct = cos(t), st = sin(t); Z.isikli(q, ct * Yn * sx, st * sx, -st * Yn, ct, X, Y, yon, I, e, c); };
    const g = p[gv] * R, kO = J.kO, kA = J.kA, gu = o.kalkan, bin = o.bin;
    const uzKol = () => { if (k.cift && !o.silahsiz) ek(P.kilicA ? 'kilicA' : 'kilic', kA[2], kA[3], p[ka] * R, 1); ek(P.ustkolA ? 'ustkolA' : 'ustkol', J.oA[0], J.oA[1], kA[4], 1); ek(P.altkolA ? 'altkolA' : 'altkol', kA[0], kA[1], kA[5], 1); };
    const klk = u => { if (k.yay && !o.silahsiz) { ek('kalkan', kA[2], kA[3], p[ka] * R, 0); this.yayI = L.length - 7; } else if (k.kalkan && !o.silahsiz) ek('kalkan', kA[2] + 3, kA[3] + 3, g * .3 + p[ka] * R, u, gu ? .62 : .84); };
    // sıra: uzak kol, uzak bacak, yakın bacak, gövde, etek, baş, (kalkan), yakın kol. Atta kalkan sırtta, uzak bacak atın arkasında
    if (bin && k.kalkan) { const c = cos(g), s = sin(g), y = k.yay ? 17 : 27; ek('kalkan', hx - y * c - 20 * s, hy - y * s + 20 * c, g + (k.yay ? -.5 : .16), 1, .9); }
    if (!gu) { uzKol(); if (!bin) klk(.5); }
    const lA = J.lA, lO = J.lO; if (!bin) { ek('ayak', lA[6], lA[7], lA[8], 1); ek('altbacak', lA[3], lA[4], lA[5], 1); ek('ustbacak', lA[0], lA[1], lA[2], 1); }
    const et = () => { if (!k.etek || !P.etek) return; const q = P.etek, y0 = q.y0, s = this.Y.et[0] * R * .75, b = bin ? .55 : g * .4 + d + max(0, sin(lO[2]) * .30, sin(lA[2]) * .22) * (k.cuppe ? .45 : 1) * (this.ceset ? 0 : 1), B = this.etB || (this.etB = { o: { X: [], Y: [] }, K: [y0, y0 * .68, y0 * .36, 0, max(.5, q.y1)], A: [0, 0, 0, 0, 0] }), A = B.A; if (k.cuppe) { B.en = B.en || [1, 1, 1, 1, 1]; B.kay = B.kay || [0, 0, 0, 0, 0]; } if (bin) { A[0] = -.30; A[1] = -.05; A[2] = .35; A[3] = A[4] = b; } else { A[0] = b + s * 1.25; A[1] = b + s * .95; A[2] = b + s * .5; A[3] = A[4] = b; } omurga(0, B.K, A, B.o); if (k.cuppe) for (let i = 0; i < 3; i++) { // cüppe adıma göre açılır: diz ve ayak kumaşın içinde kalır
      const u = B.K[i] / y0, w = 19 + 17 * u, X = J.et[0] + B.o.X[i], Y = J.et[1] + B.o.Y[i]; let f = w * .86, r = -w * .86; if (!bin) for (const l of [lO, lA]) for (const [ax_, ay_, bx, by, e] of [[l[0], l[1], l[3], l[4], 9], [l[3], l[4], l[6], l[7], 7]]) { const lo = min(ay_, by) - 9, hi = max(ay_, by) + 9; if (Y < lo || Y > hi) continue; const v = sinir((Y - ay_) / ((by - ay_) || 1), 0, 1), x = ax_ + (bx - ax_) * v - X; f = max(f, x + e); r = min(r, x - e); } B.en[i] = min(1.8, (f - r) / (2 * w)); B.kay[i] = (f + r) / 2; }
      ek('etek', J.et[0], J.et[1], B.o, 0); };
    this.yayI = bin ? -1 : this.yayI ?? -1; if (bin) et(); ek('ayak', lO[6], lO[7], lO[8], 0); ek('altbacak', lO[3], lO[4], lO[5], 0); ek('ustbacak', lO[0], lO[1], lO[2], 0); if (!bin) et();
    ek('sirt', hx, hy, g, .9); ek('govde', hx, hy, g, 0); ek('kafa', J.b[0], J.b[1], p[kf] * R, 0);
    if (gu) { uzKol(); klk(0); }
    const yk = L.length; if (k.silah && !o.silahsiz) ek('kilic', kO[2], kO[3], p[si] * R, 0); ek('altkol', kO[0], kO[1], kO[5], 0); ek('ustkol', J.oO[0], J.oO[1], kO[4], 0); if (k.omuzluk) ek('omuz', J.oO[0], J.oO[1] + 2, g + (kO[4] - g) * .35, 0);
    for (let i = 0; i < L.length; i += 7) koy(L[i + 1], L[i + 2], L[i + 3], L[i + 4], DS, dis, L[i + 6]);
    for (let i = 0; i < L.length; i += 7) { if (i == yk) { const yr = Z.pak(1, 1, 1, sy * .55); for (let j = yk; j < L.length; j += 7) koy(L[j + 1], L[j + 2], L[j + 3], L[j + 4], yr, dis, L[j + 6]); } koy(L[i], L[i + 2], L[i + 3], L[i + 4], L[i + 5] == 1 ? CK : C, parla, L[i + 6]); if (i == this.yayI && !bin && P.ip) this.kiris(Z, x, y, C, I, kA, kO); }
    this.el = this.dunya(kO[2], kO[3], x, y, p, this.el || []); this.bas = this.dunya(J.b[0] + 12, J.b[1] + 16, x, y, p, this.bas || []);
  }
  // yay kirişi: gerilmişken iki ucu yakın ele bağlanır, bırakılınca düzelir
  kiris(Z, x, y, C, I, kA, kO) {
    const p = this.p, a = p[ka] * R, c = cos(a), s = sin(a), u = (X, Y) => this.dunya(kA[2] + X * c - Y * s, kA[3] + X * s + Y * c, x, y, p, []), q0 = this.ip, A = u(q0[0], q0[1]), B = u(q0[2], q0[3]), g = this.gerik || 0, d = u(q0[4], 4), e = this.dunya(kO[2], kO[3], x, y, p, []), M = [d[0] + (e[0] - d[0]) * g, d[1] + (e[1] - d[1]) * g], q = this.P.ip, yn = this.yon;
    for (const E of [A, B]) { const dx = E[0] - M[0], dy = E[1] - M[1], L = hypot(dx, dy) || 1; Z.isikli(q, dy / L, -dx / L, dx / 10, dy / 10, M[0], M[1], yn, I, 0, C); } this.kirisM = M;
  }
  /* pelerin: ipe dizili parçalar. zem: altına inemeyeceği yükseklik (yer ya da atın sağrısı); oraya değen kumaş yatar */
  pelerin(Z, x, y, dt, I, ruzgar, ciz = true, sy = 1, zem = y + 3) {
    const k = this.i; if (!k.pelerin) return; const p = this.p; this.eklem(p, this.J); const b = this.dunya(this.J.pl[0], this.J.pl[1], x, y, p, []), n = 7, l = 15.5 * (k.pelBoy || 1), kat = k.pelEn || 1, q = this.pl || (this.pl = []); let a = this.pa; if (!a || hypot(q[0] - b[0], q[1] - b[1]) > 170) { a = this.pa = { a: Array(n).fill(.25), w: Array(n).fill(0), x: b[0], y: b[1], vx: 0, vy: 0, t: 0, ters: 0 }; }
    // her dilim öncekinin açısını yayla izler (0 = aşağı, artı = geriye): dalga uca akar, kumaş katlanmaz
    if (dt > 0) { const kz = min(dt, .033), e = 1 - exp(-kz * 24); a.vx += ((b[0] - a.x) / dt - a.vx) * e; a.vy += ((b[1] - a.y) / dt - a.vy) * e; a.x = b[0]; a.y = b[1]; a.ters = max(0, a.ters - kz); const ile = a.vx * this.yon + 70 - ruzgar * this.yon * .5, hiz = min(1, hypot(a.vx, a.vy) / 420), dev = this.ceset ? 1.4 : min(.9, abs(p[dn]) / 80) + a.ters * 4; a.t += kz * (3 + hiz * 11);
      let ust = min(1.5, max(.10 - dev, atan2(ile * 1.15, max(70, 430 + a.vy * .75)))); for (let i = 1; i < n; i++) { const hd = ust + sin(a.t - i * .95) * (.05 + .13 * hiz) * (.4 + i / n), k = i == 1 ? 480 : 820; a.w[i] += ((hd - a.a[i]) * k - a.w[i] * 27) * kz; let g = a.a[i] + a.w[i] * kz; if (i > 1) g = min(ust + .34, max(ust - .34, g)); a.a[i] = g = min(1.8, max(-.02 - dev, g)); ust = g; } }
    q[0] = b[0]; q[1] = b[1]; for (let i = 1; i < n; i++) { const c = i * 4; let dx = -sin(a.a[i]) * l * this.yon, ny = q[c - 3] - cos(a.a[i]) * l; if (ny < zem) { const h = sinir(q[c - 3] - zem, 0, l); ny = q[c - 3] - h; dx = (dx > 0 ? 1 : -1) * Math.sqrt(l * l - h * h) * .92; } q[c] = q[c - 4] + dx; q[c + 1] = ny; }
    if (!ciz) return; const t = this.P.pelerin, du = t.u1 - t.u0, dv = t.v1 - t.v0; const kn = []; for (let i = 0; i < n; i++) { const a = max(0, i - 1) * 4, c = min(n - 1, i + 1) * 4, dx = q[c] - q[a], dy = q[c + 1] - q[a + 1], d = hypot(dx, dy) || 1, w = (13 + i * 2.4) * kat; kn.push(q[i * 4] - dy / d * w, q[i * 4 + 1] + dx / d * w, q[i * 4] + dy / d * w, q[i * 4 + 1] - dx / d * w); }
    const V = [], c = Z.pak(I.c[0] * .66, I.c[1] * .66, I.c[2] * .72, sy); const e = 2.4; for (let i = 0; i < n - 1; i++) { const a = i * 4, v0 = t.v0 + dv * (.045 + .95 * i / (n - 1)), v1 = t.v0 + dv * (.045 + .95 * (i + 1) / (n - 1)), z = (o, s) => { const m = q[(o >> 2) * 4], mm = q[(o >> 2) * 4 + 1], X = kn[o + s * 2], Y = kn[o + s * 2 + 1], u = hypot(X - m, Y - mm) || 1; return [X + (X - m) / u * e, Y + (Y - mm) / u * e]; }; const A = z(a, 0), B = z(a, 1), C = z(a + 4, 1), D = z(a + 4, 0); V.length = 0; V.push(A[0], A[1], t.u0 + du * .01, v0, B[0], B[1], t.u1 - du * .01, v0, C[0], C[1], t.u1 - du * .01, v1, D[0], D[1], t.u0 + du * .01, v1); Z.isikli4(t.d, V, 1, 0, 1, I, c, 0); }
  }
}
const DZ = new Float32Array(N);
