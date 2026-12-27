/* HAVA: kar, yağmur, yaprak, kum, kül, ateş böceği, toz. Durum tutmaz; her tanenin yeri zamandan hesaplanır, ekranın dışına çıkan öbür yandan girer. */
const { sin, floor, abs } = Math, kes = x => x - floor(x), hs = (i, k) => kes(sin(i * 127.1 + k * 311.7) * 43758.5453);
//      tane, hız x, hız y, boy (en az, en çok), yalpa, renk, ekleme, biçim
const T = {
  kar: { n: 110, vx: -46, vy: -92, b: [3, 9], yl: 26, r: [.86, .92, 1], a: .75, d: 'nokta' }, yaprak: { n: 16, vx: -58, vy: -44, b: [7, 12], yl: 46, r: [.42, .36, .16], a: .8, d: 'kivilcim', don: 1 }, sari: { n: 12, vx: -40, vy: -36, b: [7, 11], yl: 50, r: [.46, .42, .20], a: .7, d: 'kivilcim', don: 1 },
  kum: { n: 80, vx: -430, vy: -16, b: [26, 70], yl: 12, r: [.86, .66, .42], a: .20, d: 'isik', ince: .09 }, kul: { n: 46, vx: -26, vy: 22, b: [3, 7], yl: 30, r: [1, .42, .16], a: .8, d: 'nokta', ek: 1, yan: 1 }, toz: { n: 26, vx: -10, vy: 7, b: [3, 7], yl: 24, r: [.55, .50, .40], a: .35, d: 'nokta', ek: 1, yan: 1 },
  bocek: { n: 22, vx: 6, vy: 5, b: [7, 12], yl: 60, r: [.62, 1, .35], a: .8, d: 'nokta', ek: 1, yan: 1 }, yagmur: { n: 120, vx: -210, vy: -980, b: [44, 66], yl: 0, r: [.62, .72, .86], a: .24, d: 'isik', ince: .045, egik: 1 }, buz: { n: 26, vx: -8, vy: -12, b: [5, 10], yl: 20, r: [.6, .85, 1], a: .6, d: 'yildiz', ek: 1, yan: 1 },
};
export function havaKur(Z, tex, D, tel) {
  return { ciz(ad, guc, x0, y0, en, boy, t, sev) {
    const o = T[ad]; if (!o || sev < 1 || guc <= 0) return; const q = D[o.d] || D.nokta, n = floor(o.n * (sev < 2 || tel ? .55 : 1)), W = en + 160, H = boy + 160;
    for (let i = 0; i < n; i++) {
      const der = .55 + .75 * hs(i, 1), X = kes(hs(i, 2) + (o.vx * t * der - x0 * der) / W) * W + x0 - 80 + o.yl * sin(t * (.7 + hs(i, 3)) + i), Y = kes(hs(i, 4) + (o.vy * t * der - y0 * der) / H) * H + y0 - 80 + o.yl * .4 * sin(t * (.9 + hs(i, 5)) + i * 2), b = (o.b[0] + (o.b[1] - o.b[0]) * hs(i, 6)) * der, a = o.a * guc * (o.yan ? .5 + .5 * sin(t * (1.1 + hs(i, 7) * 2) + i * 5) : 1), c = Z.pak(o.r[0] * a, o.r[1] * a, o.r[2] * a, o.ek ? 0 : a);
      if (o.egik) { const dx = o.vx / o.vy * b, h = b, w = 1.6; Z.dort(tex, X, Y, q.u0, q.v1, c, X + w, Y, q.u1, q.v1, c, X + w - dx * -1, Y + h, q.u1, q.v0, c, X - dx * -1, Y + h, q.u0, q.v0, c); continue; }
      const h = o.ince ? b * o.ince : o.don ? b * abs(sin(t * 3 * (.5 + hs(i, 8)) + i)) + 2 : b; Z.kutu(tex, X - b / 2, Y - h / 2, b, h, q.u0, q.v1, q.u1, q.v0, c);
    }
  } };
}
