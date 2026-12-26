/* KANATLI GÖZ: gövde ve iki kanat. Kukla ile aynı arayüzü sunar, oynanışa karışmaz. */
const { cos, sin, max, min, exp, PI } = Math;
export class Goz {
  constructor(tur, P) { this.tur = tur; this.i = { golge: 46 }; this.P = {}; for (const k in P) if (k.startsWith('ey_')) this.P[k.slice(3)] = P[k]; this.p = new Float32Array(1); this.izL = []; this.parla = this.kizar = 0; this.yon = 1; this.faz = Math.random() * 6; this.a = 0; this.cirp = 1; this.adim = 0; this.sar = 0; this.kiz = 0; }
  guncelle(c, dt) {
    const g = c.don > 0 ? 0 : dt, s = c.hal == 'saldir' && c.sal, dus = c.hal == 'savrul' || c.hal == 'sersem' || c.hal == 'olu', dal = s && s.ad == 'dalma' && c.t > s.ileri[0] && c.t < s.ileri[1]; const once = this.faz; this.yon = c.yon;
    this.faz += g * (dus ? 3 : dal ? 2 : 9 + max(0, c.vy) * .035); this.kanat = Math.floor(once / (2 * PI)) != Math.floor(this.faz / (2 * PI)) && !dus ? 1 : 0; const e = 1 - exp(-g * 9); this.cirp += ((dus ? .15 : dal ? .3 : 1) - this.cirp) * e;
    const hed = c.hal == 'olu' && !c.yerde ? this.a + 9 * g : dus ? (c.yerde ? .5 : this.a + 5 * g) : s && s.isin ? (c.aci || 0) * .55 : c.vx * c.yon * -.0009; this.a += (hed - this.a) * (dus && !c.yerde ? 1 : e); if (!dus && Math.abs(this.a) > PI) this.a %= PI;
    this.kiz += ((s && s.isin && c.t < s.vur[1] ? min(1, c.t / (s.vur[0] - .1)) : 0) - this.kiz) * (1 - exp(-dt * 14)); this.parla = max(0, this.parla - dt * 7); this.kizar = max(0, this.kizar - dt * 2.2);
  }
  izNokta() { return [0, 0, 0, 0, 0]; }
  ciz(Z, x, y, I, o = {}) {
    const P = this.P, Y = this.yon, t = this.a, s0 = sin(this.faz), b = 37 - s0 * 4 * this.cirp, X = x, Yy = y + b, al = o.a ?? 1, tit = this.kiz > .3 ? sin(this.faz * 9) * this.kiz * 1.6 : 0, ct = cos(t), st = sin(t), ic = I.c, C = Z.pak(ic[0], ic[1], ic[2], al), CK = Z.pak(ic[0] * .72, ic[1] * .72, ic[2] * .76, al), dis = Z.pak(.03, .025, .05, 1), DS = Z.pak(1, 1, 1, al);
    const par = this.parla > .02 ? Z.pak(1, .93, .82, this.parla * .55) : this.kizar > .02 ? Z.pak(.9, .12, .05, this.kizar * .4) : 0;
    const koy = (q, lx, ly, a, sx, c, e) => { const w = a + t, k = cos(w), s = sin(w); Z.isikli(q, k * Y * sx, s * sx, -s * Y, k, X + (lx * ct - ly * st) * Y + tit, Yy + lx * st + ly * ct, Y, I, e, c); };
    const k = this.cirp, d = s0 * .55 * k - (1 - k) * .75, sx = .82 + .18 * cos(this.faz) * k, L = [['kanatO', -25, 12, -d, sx, CK], ['kanatA', 25, 13, d, sx, CK], ['govde', 0, 0, 0, 1, C]];
    for (const [ad, lx, ly, a, w] of L) koy(P[ad + '_k'], lx, ly, a, w, DS, dis); for (const [ad, lx, ly, a, w, c] of L) koy(P[ad], lx, ly, a, w, c, par);
    this.bas = [X + (5 * ct) * Y + tit, Yy + 5 * st];
  }
}
