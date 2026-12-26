/* AT: dört bacaklı iskelet. Yürüyüş, tırıs ve dörtnal aynı döngünün ayrı zamanlamalarıdır; hıza göre birbirine karışır. */
const { cos, sin, abs, min, max, hypot, atan2, acos, PI, exp } = Math, sin_ = (v, a, b) => v < a ? a : v > b ? b : v, kar = (a, b, u) => a + (b - a) * u;
const ON = { x: 49.8, y: 83.8, a: 44.1, b: 37.3, s: 1, u: 'ustkol', l: 'altkol' }, AR = { x: -61.7, y: 83.8, a: 46, b: 37, s: -1, u: 'ustbacak', l: 'altbacak' };
// [kemik, uzak mı, tırıs zamanı, dörtnal zamanı]
const BAC = [[AR, 1, 0, 0], [ON, 1, .5, .45], [AR, 0, .5, .12], [ON, 0, 1, .57]];
export class At {
  constructor(P) { this.P = {}; for (const k in P) if (k.startsWith('at_')) this.P[k.slice(3)] = P[k]; this.faz = 0; this.t = Math.random() * 9; this.kuy = 0; this.kuyV = 0; this.bas = 0; this.h = 0; this.hv = 1; this.yon = 1; this.adim = 0; this.sirt = 56; this.eg = 0; }
  guncelle(c, dt) {
    const v = c.vx * c.yon, h = abs(c.vx); this.t += dt; this.yon = c.yon; this.h += (h - this.h) * (1 - exp(-dt * 9)); const q = sin_((this.h - 240) / 240, 0, 1), g = kar(20 + 14 * min(1, this.h / 200), 50, q), d = kar(.55, .36, q), f = this.h * d / (2 * g); const once = this.faz;
    this.hv += ((c.yerde ? 1 : 0) - this.hv) * (1 - exp(-dt * 14)); this.faz += dt * f * (v < -5 ? -1 : 1) * (c.yerde ? 1 : .25); this.adim = c.yerde && h > 40 && (Math.floor(once * 2) != Math.floor(this.faz * 2)) ? 1 : 0; this.q = q; this.g = g; this.d = d;
    const hed = -min(1, this.h / 620) * .95 + (c.yerde ? 0 : -.2) + .10 * sin(this.t * 1.7) * (1 - q); this.kuyV += ((hed - this.kuy) * 60 - this.kuyV * 9) * min(dt, .03); this.kuy += this.kuyV * min(dt, .03);
    const e = c.yerde ? 0 : sin_(c.vy / 2600, -.22, .28); this.eg += (e - this.eg) * (1 - exp(-dt * 10));
  }
  ciz(Z, x, y, I, a = 1) {
    const P = this.P, Y = this.yon, q = this.q || 0, w = min(1, this.h / 60), F = this.faz * 2 * PI, dur = 1 - w, nef = sin(this.t * 1.6) * dur;
    const bob = w * (kar(abs(sin(F)) * 3, sin(F + 1.1) * 6, q)) + nef * .8, pit = w * q * sin(F + 2.2) * .055 + this.eg; this.sirt = 56 + bob; this.pit = pit;
    const cp = cos(pit), sp = sin(pit), G = (lx, ly) => [lx * cp - (ly - 84) * sp, 84 + lx * sp + (ly - 84) * cp + bob];
    const ic = I.c, C = Z.pak(ic[0], ic[1], ic[2], a), CK = Z.pak(ic[0] * .58, ic[1] * .58, ic[2] * .62, a), dis = Z.pak(.03, .025, .05, 1), DS = Z.pak(1, 1, 1, a), L = [];
    const ek = (ad, lx, ly, t, k) => L.push([ad, lx, ly, t, k]);
    for (const [K, uz, t0, t1] of BAC) {
      const [hx, hy] = G(K.x - uz * 5, K.y); let ph = this.faz + kar(t0, t1, q); ph -= Math.floor(ph); const d = this.d || .5, g = (this.g || 20); let fx, fy, bk = 0;
      if (ph < d) { fx = g * (1 - 2 * ph / d); fy = 0; } else { const u = (ph - d) / (1 - d), s = u * u * (3 - 2 * u); fx = -g + 2 * g * s; fy = sin(PI * u) * kar(13, K.s > 0 ? 34 : 26, q); bk = sin(PI * u); }
      fx *= w; fy *= w; const Hx = K.s > 0 ? 38 : -22, Hy = K.s > 0 ? 34 : 14; // havada ön ayaklar toplanır, arkalar geriye uzanır
      fx = kar(Hx, fx, this.hv); fy = kar(Hy, fy, this.hv); const X = K.x - uz * (w > .3 ? 5 : 14) + fx + (K.s > 0 ? 3 : 1), Yy = 3 + fy; let dx = X - hx, dy = Yy - hy, D = hypot(dx, dy); const m = K.a + K.b - .4; if (D > m) { dx *= m / D; dy *= m / D; D = m; }
      const A = atan2(dx, -dy), B = acos(sin_((K.a * K.a + D * D - K.b * K.b) / (2 * K.a * D), -1, 1)), t = A + B * K.s, kx = hx + sin(t) * K.a, ky = hy - cos(t) * K.a, t2 = atan2(hx + dx - kx, -(hy + dy - ky)); ek(K.l, kx, ky, t2, uz); ek(K.u, hx, hy, t, uz);
    }
    const kk = G(-68, 116.6), bb = G(49, 111.5), gg = G(0, 90.2); L.splice(4, 0, ['kuyruk', kk[0], kk[1], this.kuy + pit, 0]);
    ek('kafa', bb[0], bb[1], pit - .10 * w * q + w * sin(F + .6) * .045 + sin(this.t * .9) * .035 * dur - (dur > .9 && sin(this.t * .37) > .86 ? .12 : 0) + this.eg * .4, 0); ek('govde', gg[0], gg[1], pit, 0);
    const koy = (p, lx, ly, t, c) => { const s = sin(t), k = cos(t); Z.isikli(p, k * Y, s, -s * Y, k, x + lx * Y, y + ly, Y, I, 0, c); };
    const koyD = (p, lx, ly, t) => { const s = sin(t), k = cos(t); Z.isikli(p, k * Y, s, -s * Y, k, x + lx * Y, y + ly, Y, I, dis, DS); };
    for (const l of L) koyD(P[l[0] + '_k'], l[1], l[2], l[3]); for (const l of L) koy(P[l[0]], l[1], l[2], l[3], l[4] ? CK : C);
  }
}
