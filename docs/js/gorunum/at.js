/* AT: yürüyüş (dört vuruş), tırıs (çapraz çiftler) ve dörtnal (arka-arka-ön-ön, sonra havada asılı an) hıza göre birbirine karışır.
   Bacak üç parça bükülür (diz, bilek, toynak), sırt ve boyun esner, kuyruk halka halka savrulur. Binici eyer ve üzengi yerini buradan alır. */
import { egri, hermit, omurga, uzerinde, esnekCiz, yay, taban } from './esnek.js?v=665f7112e2';
const { cos, sin, abs, min, max, hypot, atan2, acos, PI, exp } = Math, sin_ = (v, a, b) => v < a ? a : v > b ? b : v, kar = (a, b, u) => a + (b - a) * u, yum = u => u * u * (3 - 2 * u), R = PI / 180;
const GX = 90.2; // gövde ekleminin yerden yüksekliği
// ayak bileği (fy) alt parçanın içindedir; tx toynağın orta yeri, b: diz-bilek boyu, e: o kemiğin resimdeki eğikliği
const ON = { on: 1, x: 49.8, y: 83.8, a: 44.1, b: 26.4, e: .18, s: 1, fx: 4.7, fy: -26, h: 15.3, u: 'ustkol', l: 'altkol' }, AR = { on: 0, x: -61.7, y: 83.8, a: 46, b: 25.4, e: -.01, s: -1, fx: -.3, fy: -25.4, h: 15, u: 'ustbacak', l: 'altbacak' };
// [kemik, uzak mı, yürüyüş, tırıs, dörtnal basış zamanı]
const BAC = [[AR, 1, 0, 0, 0], [ON, 1, .25, .5, .43], [AR, 0, .5, .5, .13], [ON, 0, .75, 1, .57]];
// havadaki yol: [yükseklik (bacak boyu), toynak açısı]
const Y_ = { yur: egri([[0, 0], [.2, .06], [.45, .11], [.75, .06], [1, 0]]), on: egri([[0, 0], [.14, .13], [.38, .40], [.62, .38], [.85, .13], [1, 0]]), ar: egri([[0, 0], [.16, .13], [.42, .30], [.68, .22], [.88, .07], [1, 0]]) };
const A_ = { bas: egri([[0, 6], [.2, 0], [.55, 0], [1, -42]]), yur: egri([[0, -42], [.25, -62], [.6, -22], [.88, 9], [1, 6]]), on: egri([[0, -42], [.2, -98], [.48, -104], [.74, -44], [.92, 10], [1, 6]]), ar: egri([[0, -42], [.2, -82], [.5, -62], [.8, -8], [.93, 9], [1, 6]]) };
const AY = [0, 0], GK = [-80, -52, -26, 0, 26, 52, 82], BK = [-23, 0, 13, 26, 40, 58, 78];
export class At {
  constructor(P) {
    this.P = {}; for (const k in P) if (k.startsWith('at_')) this.P[k.slice(3)] = P[k]; this.faz = 0; this.t = Math.random() * 9; this.h = 0; this.hv = 1; this.yon = 0; this.sx = 1; this.don = 0; this.adim = 0; this.q = 0; this.w = 0; this.yurT = 1; this.d = .6; this.S = 40; this.vy = 0; this.yav = 0; this.eyer = [4, 121]; this.uz = [1, 60, 0]; this.pit = 0; this.bas = 0; this.yerdeydi = true;
    this.Yb = [0, 0]; this.Yc = [0, 0]; this.Yi = [0, 0]; this.Yy = [0, 0]; this.kuy = [0, 1, 2, 3, 4].map(() => [0, 0]); const o = () => ({ X: [], Y: [] }); this.oG = o(); this.oB = o(); this.oK = o(); this.oL = BAC.map(o); this.G = [0, 0, 0]; this.otla = 0;
  }
  guncelle(c, dt) {
    const h = abs(c.vx); this.t += dt; if (c.yon != this.yon) { if (this.yon) { this.don = 1; this.yav *= -1; } this.yon = c.yon; } const v = c.vx * c.yon; this.don = max(0, this.don - dt / .24); const s = -cos(PI * (1 - this.don)); this.sx = this.don > 0 ? (s < 0 ? min(-.36, s) : max(.36, s)) : 1;
    this.h += (h - this.h) * (1 - exp(-dt * 10)); const H = this.h, tr = yum(sin_((H - 90) / 110, 0, 1)), q = yum(sin_((H - 270) / 170, 0, 1)); this.w = min(1, H / 50); this.q = q; this.tr = tr; this.d = kar(kar(.63, .46, tr), .29, q); this.S = kar(kar(20 + min(36, H * .4), 62, tr), 86, q);
    const f0 = this.faz; this.hv += ((c.yerde ? 1 : 0) - this.hv) * (1 - exp(-dt * (c.yerde ? 18 : 11))); if (h > 12) this.faz += dt * h * this.d / this.S * (v < 0 ? -1 : 1) * (c.yerde ? 1 : .12); this.adim = c.yerde && h > 30 && Math.floor(f0 * (q > .5 ? 3 : 2)) != Math.floor(this.faz * (q > .5 ? 3 : 2)) ? 1 : 0; this.vy = c.vy;
    // hızlanınca önü kalkar, durunca kalçasına çöker
    this.yav += (v - this.yav) * (1 - exp(-dt * 4.5)); yay(this.Yi, c.yerde ? sin_((v - this.yav) / 380, -1, 1) : 0, 13, .75, dt); if (c.yerde && !this.yerdeydi) this.Yc[1] += max(-260, this.sonVy * .34); this.yerdeydi = c.yerde; this.sonVy = c.vy; yay(this.Yc, 0, 13, .55, dt); yay(this.Yb, c.yerde ? 0 : sin_(c.vy / 2300, -.20, .30), 13, .8, dt);
    const bos = H < 10 && !c.can && !c.sahip; this.otla += ((bos && sin(this.t * .33) > .35 ? 1 : 0) - this.otla) * (1 - exp(-dt * 1.6)); // boştayken ara sıra başını indirir
    // kuyruk: her halka öncekini izler
    let ust = -min(1.05, H / 560) - (c.yerde ? 0 : .25) - this.Yi[0] * .3 + .10 * sin(this.t * 1.3) * (1 - this.w) + (sin(this.t * .71) > .93 ? .5 * sin(this.t * 9) : 0); this.kuy.forEach((k, i) => { yay(k, ust + sin(this.t * (2 + 9 * q) - i * 1.1) * (.03 + .07 * this.w) * (1 + i * .4), 11 - i * 1.1, .42, dt); ust = k[0] * 1.02; }); if (dt > 0) this.kur();
  }
  // gövde, sırt ve boyun duruşu
  kur() {
    const w = this.w, q = this.q, tr = this.tr * (1 - q), yu = (1 - this.tr) * (1 - q), F = this.faz * 2 * PI, dur = 1 - w, nef = sin(this.t * 1.5) * dur, h = this.hv, i = this.Yi[0], ag = sin(this.t * .37) * dur;
    this.bob = h * w * (yu * 1.6 * cos(2 * F + .4) + tr * 4.4 * -cos(2 * F - 2 * PI * this.d) + q * (7.5 * cos(F - 5.84) - 4)) + nef * .7 + this.Yc[0] - (i < 0 ? -i * 5 : i * 2) - 1.2 * w; const pit = this.pit = h * w * (yu * .012 * sin(2 * F) + tr * .014 * sin(2 * F + 1) + q * .082 * sin(F + .55)) + this.Yb[0] + (i > 0 ? i * .055 : -i * .075) + ag * .006;
    const bk = q * w * h * .065 * cos(F - 5.6) + (1 - h) * .05 * (this.vy > 0 ? -1 : 1) - ag * .006; omurga(1, GK, GK.map(k => pit - bk * k / 60), this.oG); // artı: sırt kamburlaşır (arka ayaklar öne toplanınca)
    const b = -pit * .75 + q * (-.17 + .10 * sin(F - .9)) - tr * .03 + yu * w * .05 * sin(2 * F + .9) + nef * .012 + sin(this.t * .53) * .03 * dur - (1 - h) * .10 * sin_(this.vy / 600, -1, 1) - i * .10 - this.otla * .42 + this.Yc[0] * -.006, u = b + q * (.10 + .07 * sin(F - 1.6)) + yu * w * .04 * sin(2 * F + .2) + sin(this.t * .9 + 1) * .035 * dur + max(0, -i) * -.12 + this.otla * .16; this.bas = b; const k = GK && BK.map((x, j) => kar(b * .55 + pit, u + pit, yum(sin_((x + 6) / 52, 0, 1)))); omurga(1, BK, k, this.oB); this.ba = k;
    const G = (x, y, r = []) => { uzerinde(this.oG, x, y - GX, r); r[1] += GX + this.bob; return r; }; this.G_ = G; G(4, 121, this.eyer); G(1, 60, this.uz);
  }
  ciz(Z, x, y, I, a = 1) {
    if (!this.G_) this.kur(); const P = this.P, sx = this.yon * this.sx, yon = sx < 0 ? -1 : 1, G = this.G_, q = this.q, w = this.w, h = this.hv, ic = I.c, C = Z.pak(ic[0], ic[1], ic[2], a), CK = Z.pak(ic[0] * .58, ic[1] * .58, ic[2] * .62, a), dis = Z.pak(.03, .025, .05, 1), DS = Z.pak(1, 1, 1, a), L = this.liste || (this.liste = []); L.length = 0;
    const cik = max(0, this.vy) / 700, in_ = sin_(-this.vy / 600, 0, 1), fren = max(0, -this.Yi[0]);
    BAC.forEach(([K, uz, t0, t1, t2], no) => {
      const kok = G(K.x - uz * 5, K.y); let ph = this.faz + kar(kar(t0, t1, this.tr), t2, q); ph -= Math.floor(ph); const d = this.d, S = this.S, fr = K.on ? .52 : .56; let fx, fy, ac, kay;
      if (ph < d) { const s = ph / d; fx = S * (fr - s); fy = 0; ac = A_.bas(s); } else { const s = (ph - d) / (1 - d), m = -(1 - d) / d * .55; fx = S * (fr - 1 + hermit(0, 1, m, m, 1, s)); const y = K.on ? Y_.on(s) : Y_.ar(s), n = K.on ? A_.on(s) : A_.ar(s), g = max(q, this.tr * .55); fy = 84 * kar(Y_.yur(s), y, g); ac = kar(A_.yur(s), n, g); }
      const dx0 = w > .3 ? 5 : uz ? 13 : 0; fx = fx * w - uz * kar(13, 5, w) + (K.on ? 2 : -1); fy *= w; ac *= w; if (!K.on && !uz && w < .1 && !this.Yi[1]) { const r = yum(sin_((sin(this.t * .21 + 2) - .3) * 3, 0, 1)) * (1 - w * 10); fx += 7 * r; fy += 2 * r; ac -= 34 * r; } // arka ayağını dinlendirir
      fx += fren * (K.on ? 13 : 15); // dururken ayaklar öne dayanır
      const c1 = min(1, cik), hx = K.on ? kar(kar(30, 34, c1), 40, in_) - uz * 9 : kar(kar(-20, -40, c1), -4, in_) - uz * 8, hy = K.on ? kar(kar(34, 46, c1), 9, in_) + uz * 5 : kar(kar(18, 5, c1), 30, in_) + uz * 4, ha = K.on ? kar(kar(-96, -118, c1), 6, in_) : kar(kar(-70, -62, c1), -66, in_); fx = kar(hx, fx, h); fy = kar(hy, fy, h); ac = kar(ha, ac, h) * R;
      kay = fx * .13 * w; const X0 = kok[0] + kay, Y0 = kok[1] + (K.on ? abs(fx) * -.02 : 0); taban(K.x - (K.on ? 0 : 0) + fx, fy + 1, ac, K.h, 8, 8, AY); let dx = AY[0] - X0, dy = AY[1] - Y0, D = hypot(dx, dy); const m = K.a + K.b - .3; if (D > m) { dx *= m / D; dy *= m / D; D = m; } D = max(D, 24);
      const A = atan2(dx, -dy), B = acos(sin_((K.a * K.a + D * D - K.b * K.b) / (2 * K.a * D), -1, 1)), t = A + B * K.s, zx = X0 + sin(t) * K.a, zy = Y0 - cos(t) * K.a, t3 = atan2(X0 + dx - zx, -(Y0 + dy - zy)) - K.e;
      const p = P[K.l], f = K.fy, kv = [p.y0, f - 5, f - 1, f + 4, f + 9, f * .3, 0, p.y1], av = [ac, ac, kar(t3, ac, .75), kar(t3, ac, .3), t3, t3, t3, t3], o = omurga(0, kv, av, this.oL[no]); L.push([K.l, zx, zy, o, uz], [K.u, X0, Y0, t, uz]);
    });
    const kk = G(-68, 116.6), bb = G(49, 111.5), kp = P.kuyruk, ka = this.kuy, ky = [kp.y0, kp.y0 * .76, kp.y0 * .52, kp.y0 * .28, 0, kp.y1]; L.splice(4, 0, ['kuyruk', kk[0], kk[1], omurga(0, ky, [ka[4][0], ka[3][0], ka[2][0], ka[1][0], ka[0][0], ka[0][0]].map(v => v + this.pit), this.oK), 0]);
    L.push(['kafa', bb[0], bb[1], this.oB, 0], ['govde', this.oG.X[3], GX + this.bob, this.oG, 0]);
    const koy = (p, lx, ly, t, c, e) => { if (typeof t == 'object') { esnekCiz(Z, p, t, x + lx * sx, y + ly, sx, I, c, e); return; } const s = sin(t), k = cos(t); Z.isikli(p, k * sx, s, -s * sx, k, x + lx * sx, y + ly, yon, I, e, c); };
    for (const l of L) koy(P[l[0] + '_k'], l[1], l[2], l[3], DS, dis); for (const l of L) koy(P[l[0]], l[1], l[2], l[3], l[4] ? CK : C, 0);
  }
}
