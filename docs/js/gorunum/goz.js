/* KANATLI GÖZ: gövde ve esneyen iki kanat. Kukla ile aynı arayüzü sunar, oynanışa karışmaz. Ölünce CesetGoz olarak yuvarlanır. */
import { omurga, esnekCiz, yay } from './esnek.js?v=9cbb7a2afb';
const OLC = .5; // görüntü boyu: parçalar ve bütün uzaklıklar bununla çarpılır
const { cos, sin, max, min, exp, abs, PI } = Math;
export class Goz {
  constructor(tur, P) { this.tur = tur; this.i = { golge: 46 * OLC }; this.P = {}; for (const k in P) if (k.startsWith('ey_')) { const q = P[k]; this.P[k.slice(3)] = { ...q, x0: q.x0 * OLC, x1: q.x1 * OLC, y0: q.y0 * OLC, y1: q.y1 * OLC }; } this.p = new Float32Array(1); this.izL = []; this.parla = this.kizar = 0; this.yon = 1; this.sx = 1; this.don = 0; this.faz = Math.random() * 6; this.a = 0; this.cirp = 1; this.adim = 0; this.kiz = 0; this.Ye = [0, 0]; this.Yb = [0, 0]; this.Yd = [0, 0]; this.O = { X: [], Y: [] }; this.O2 = { X: [], Y: [] }; }
  sarsil(yon, guc) { this.Yd[1] += yon * this.yon * 5 * min(3, guc); }
  guncelle(c, dt) {
    const g = c.don > 0 ? 0 : dt, s = c.hal == 'saldir' && c.sal, dus = c.hal == 'savrul' || c.hal == 'sersem' || c.hal == 'olu', dal = s && s.ad == 'dalma' && c.t > s.ileri[0] && c.t < s.ileri[1], kur = s && s.ad == 'dalma' && c.t <= s.ileri[0]; const once = this.faz;
    if (c.yon != this.yon) { this.yon = c.yon; this.don = 1; this.a *= -1; this.Ye[0] *= -1; this.Yd[0] *= -1; } this.don = max(0, this.don - g / .2); { const v = -cos(PI * (1 - this.don)); this.sx = this.don > 0 ? (v < 0 ? min(-.25, v) : max(.25, v)) : 1; }
    this.faz += g * (dus ? 4 : dal ? 3 : kur ? 13 : 8.5 + max(0, c.vy) * .03 + abs(c.vx) * .008); this.kanat = Math.floor(once / (2 * PI)) != Math.floor(this.faz / (2 * PI)) && !dus ? 1 : 0; this.cirp += ((dus ? .15 : dal ? .22 : 1) - this.cirp) * (1 - exp(-g * 9));
    const hed = dus ? (c.yerde ? .5 : this.a + 5 * g) : s && s.isin ? (c.aci || 0) * .55 : dal ? -.5 : kur ? .35 : c.vx * c.yon * -.0013; if (dus && !c.yerde) { this.a = hed; this.Ye = [this.a, 0]; } else this.a = yay(this.Ye, hed, 11, .55, g); if (!dus && abs(this.a) > PI) { this.a %= PI; this.Ye[0] = this.a; } yay(this.Yd, 0, 15, .35, g); yay(this.Yb, dal ? .55 : cos(this.faz - .9) * this.cirp, 26, .5, g);
    this.kiz += ((s && s.isin && c.t < s.vur[1] ? min(1, c.t / (s.vur[0] - .1)) : 0) - this.kiz) * (1 - exp(-dt * 14)); this.parla = max(0, this.parla - dt * 7); this.kizar = max(0, this.kizar - dt * 2.2);
  }
  izNokta() { return [0, 0, 0, 0, 0]; }
  ciz(Z, x, y, I, o = {}) {
    const P = this.P, sx = this.yon * this.sx, yon = sx < 0 ? -1 : 1, t = this.a + this.Yd[0], s0 = sin(this.faz), b = o.kanat ? 0 : (37 - cos(this.faz + .5) * 5.5 * this.cirp) * OLC, X = x, Yy = y + b, al = o.a ?? 1, tit = this.kiz > .3 ? sin(this.faz * 9) * this.kiz * 1.6 : 0, ct = cos(t), st = sin(t), ic = I.c, C = Z.pak(ic[0], ic[1], ic[2], al), CK = Z.pak(ic[0] * .72, ic[1] * .72, ic[2] * .76, al), dis = Z.pak(.03, .025, .05, 1), DS = Z.pak(1, 1, 1, al);
    const par = this.parla > .02 ? Z.pak(1, .93, .82, this.parla * .55) : this.kizar > .02 ? Z.pak(.9, .12, .05, this.kizar * .4) : 0, k = this.cirp;
    // kanat: kök kasla iner kalkar, uç havanın direnciyle geride kalır; aşağı vuruşta geniş, yukarıda toplanır
    const kok = o.kanat ? o.kanat[0] : s0 * .62 * k - (1 - k) * .75, uc = o.kanat ? o.kanat[1] : (this.Yb[0] * -.55) * (.3 + .7 * k) + kok, en = .84 + .16 * cos(this.faz) * k, W = (ad, lx, ly, yan) => { const p = P[ad], kn = yan < 0 ? [p.x0, p.x0 * .62, p.x0 * .3, 0, p.x1] : [p.x0, 0, p.x1 * .3, p.x1 * .62, p.x1], r = [uc, (kok + uc) / 2 + (uc - kok) * .2, kok * .75 + uc * .25, kok, kok], A = (yan < 0 ? r : r.slice().reverse()).map(v => (yan < 0 ? -v : v) + t), B = omurga(1, kn, A, yan < 0 ? this.O : this.O2), wx = X + (lx * ct - ly * st) * sx + tit, wy = Yy + lx * st + ly * ct; return (q, c, e) => esnekCiz(Z, P[ad + q], B, wx, wy, sx * en, I, c, e); };
    const w1 = W('kanatO', -25 * OLC, 12 * OLC, -1), w2 = W('kanatA', 25 * OLC, 13 * OLC, 1), go = (q, c, e) => { const e2 = 1 + .025 * sin(this.faz * .5); Z.isikli(P['govde' + q], ct * sx * e2, st * e2, -st * sx / e2, ct / e2, X + tit, Yy, yon, I, e, c); };
    w1('_k', DS, dis); w2('_k', DS, dis); go('_k', DS, dis); w1('', CK, par); w2('', CK, par); go('', C, par); this.bas = [X + 5 * OLC * ct * sx + tit, Yy + 5 * OLC * st]; this.orta = b;
  }
}
// ölen göz: top gibi düşer, seker, yuvarlanır; kanatlar gövdenin arkasından sürüklenir
export class CesetGoz {
  constructor(k, x, y, A, { vx = 0, vy = 0, omur = 3.2 } = {}) { this.k = k; this.A = A; this.x = x; this.y = y + (k.orta || 37 * OLC); this.vx = vx; this.vy = vy + 60; this.a = k.a; this.w = -vx * k.yon / (40 * OLC) + 2; this.t = 0; this.omur = omur; this.uyku = this.carp = 0; this.K = [0, 0]; this.U = [0, 0]; k.sx = 1; k.kiz = 0; k.Yd = [0, 0]; }
  get saydam() { return max(0, min(1, (this.omur - this.t) / .7)); }
  adim(dt) { this.t += dt; if (this.uyku > .4) return; const r = 27 * OLC, k = this.k; for (let n = max(1, Math.ceil(dt * 120)), h = dt / n; n > 0; n--) { this.onY = this.y; this.vy -= 1700 * h; this.x += this.vx * h; this.y += this.vy * h; for (const d of this.A.duvar) if (this.y < d.y1 && (this.x + d.s * r - d.x) * d.s > 0 && (this.x - d.x) * d.s < 40) { this.x = d.x - d.s * r; this.vx *= -.4; } let z = this.A.yer(this.x), e = this.A.alt(this.x, z + 2, true)?.p.e || 0; for (const q of this.A.plat) if (this.x >= q.x0 && this.x <= q.x1 && q.y0 > z && this.onY >= q.y0 + r - 1.5) { z = q.y0; e = 0; } const yr = z + r; if (this.y < yr) { this.y = yr; if (this.vy < -170 && !this.carp) this.carp = -this.vy; this.vy = this.vy < -90 ? -this.vy * .38 : 0; this.vx -= e * 420 * h; const f = 1 - exp(-h * 14); this.w += (-this.vx * k.yon / r - this.w) * f; this.vx *= exp(-h * 3.2); } this.a += this.w * h; yay(this.K, max(-1.15, min(1.15, this.vy * .0016 - .45)), 9, .3, h); yay(this.U, this.K[0] + max(-.8, min(.8, this.vy * .0012)), 7, .3, h); } this.uyku = abs(this.vx) + abs(this.vy) < 14 ? this.uyku + dt : 0; }
  ciz(Z, I, dt) { const k = this.k; k.a = this.a; k.parla = max(0, k.parla - dt * 7); k.faz = 0; k.ciz(Z, this.x, this.y, I, { a: this.saydam, kanat: [this.K[0], this.U[0]] }); }
}
