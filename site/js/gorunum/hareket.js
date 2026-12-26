/* İskelet ölçüleri ve hareketler. Açılar derece ve dünyaya göredir: kol/bacak 0 = aşağı, 90 = ileri, 180 = yukarı;
   kılıç (si) 0 = yukarı, -90 = ileri, -180 = aşağı, 90 = geri. Ayaklar (ox,oy yakın · ax,ay uzak) yere göre konumdur, diz kendi hesaplanır. */
export const ALAN = ['kx', 'ky', 'gv', 'kf', 'uo', 'ao', 'si', 'ua', 'aa', 'ka', 'ox', 'oy', 'oa', 'ax', 'ay', 'ab', 'dn', 'yy'];
const N = ALAN.length, IX = Object.fromEntries(ALAN.map((a, i) => [a, i]));
export const ISKELET = {
  savasci: { on: 'sv_', kalca: 74, but: 35, baldir: 31.8, bilek: 11, olc: 1.5, boyun: [-3, 50], omuzO: [-21, 43], omuzA: [15, 42], bacakO: [-9, -3], bacakA: [10, -3], kol: 26.8, onkol: 28.6, silah: 'kilic', uc: [26, 76], kalkan: 1, pelerin: [-12, 47], omuzluk: 1, etek: [7, 1], golge: 40, on3: [2, -4] },
  iskelet: { on: 'is_', kalca: 60, but: 30.3, baldir: 25.8, bilek: 8.5, olc: 1.27, boyun: [5, 48], omuzO: [-15, 45], omuzA: [17, 41], bacakO: [-8, -3], bacakA: [9, -3], kol: 25.6, onkol: 30, silah: 'kilic', uc: [20, 70], kalkan: 1, golge: 34 },
  gulyabani: { on: 'gu_', kalca: 80, but: 35.5, baldir: 34, bilek: 16, olc: 1.45, boyun: [13, 52], omuzO: [-30, 54], omuzA: [36, 47], bacakO: [-13, -4], bacakA: [17, -4], kol: 42, onkol: 38, pence: 24, uc: [8, 34], etek: [5, -3], golge: 70 },
};
const D = {
  savasci: { kx: 0, ky: -4, gv: -7, kf: -2, uo: -22, ao: 42, si: -52, ua: 28, aa: 78, ka: 4, ox: -17, oy: 0, oa: 0, ax: 17, ay: 0, ab: 0, dn: 0, yy: 0 },
  iskelet: { kx: 0, ky: -7, gv: -15, kf: -8, uo: 4, ao: 34, si: -38, ua: 26, aa: 62, ka: 0, ox: -15, oy: 0, oa: 0, ax: 15, ay: 0, ab: 0, dn: 0, yy: 0 },
  gulyabani: { kx: 0, ky: -8, gv: -26, kf: -6, uo: 12, ao: 34, si: 0, ua: 30, aa: 52, ka: 0, ox: -22, oy: 0, oa: 0, ax: 22, ay: 0, ab: 0, dn: 0, yy: 0 },
};
// [süre(sn), değişenler, geçiş] geçiş: 1 yumuşak, 2 hızlı başlar, 3 hızlanır
const YATIK = { dn: 88, ky: -39, gv: 0, kf: 8, uo: 60, ao: 40, si: -120, ua: 50, aa: 30, ox: -4, oy: -41, ax: 4, ay: -31, oa: 20, ab: 10 }; // yatarken bacak gövdenin devamında uzanır
const H = {
  savasci: {
    v1: [[0, { uo: 150, ao: 200, si: 45, gv: 5, kx: -5, ua: 52, aa: 74, ax: 20 }], [.07, { uo: 172, ao: 226, si: 86, gv: 9 }], [.17, { uo: 62, ao: 54, si: -116, gv: -24, kx: 13, ax: 36, ox: -22, ua: -12, aa: 28, oa: -18 }, 2], [.26, { uo: 38, ao: 30, si: -150, gv: -25 }], [.38, null]],
    v2: [[0, { uo: 20, ao: 0, si: -178, gv: -22, kx: 9, ax: 32, ox: -20 }], [.08, { uo: -14, ao: -44, si: -224, gv: -26, ua: 60, aa: 90 }], [.18, { uo: 112, ao: 132, si: -18, gv: 3, kx: 14, ua: -30, aa: 10, ax: 34 }, 2], [.28, { uo: 136, ao: 168, si: 34, gv: 8 }], [.40, null]],
    v3: [[0, { uo: 140, ao: 178, si: 30, gv: 8, kx: -8, ky: -2 }], [.15, { uo: 186, ao: 238, si: 126, gv: 16, ky: 5, ax: 24, ay: 15, ab: 14, ua: 80, aa: 100 }], [.25, { uo: 64, ao: 50, si: -128, gv: -36, kf: -10, kx: 24, ky: -15, ax: 48, ay: 0, ab: 0, ox: -30, oa: -28, ua: -40, aa: -10 }, 2], [.42, { uo: 54, ao: 40, si: -137, gv: -38, ky: -16 }], [.58, null]],
    yukari: [[0, { uo: 0, ao: -20, si: -196, gv: -26, ky: -15 }], [.09, { uo: -26, ao: -52, si: -234, gv: -32, ky: -21, ax: 26, ox: -22 }], [.21, { uo: 152, ao: 170, si: 2, gv: 12, kf: 12, ky: 5, ua: -20, aa: 20, ox: -14, oa: -20 }, 2], [.34, { uo: 170, ao: 194, si: 28, gv: 14 }], [.50, null]],
    h1: [[0, { uo: 160, ao: 215, si: 74, gv: 6, ox: -14, oy: 14, ax: 16, ay: 22, oa: -24, ab: -10 }], [.06, { uo: 176, ao: 232, si: 98, gv: 10 }], [.16, { uo: 62, ao: 48, si: -128, gv: -26, ax: 24, ox: -26, oa: -40 }, 2], [.34, { uo: 30, ao: 30, si: -120, gv: -14 }]],
    h2: [[0, { uo: 60, ao: 40, si: -128, gv: -10, ox: -10, oy: 24, ax: 10, ay: 28, dn: 0 }], [.06, { uo: 96, ao: 92, si: -92, dn: -20 }], [.22, { dn: -300, ua: -60, aa: -30 }, 0], [.30, { dn: -360 }, 2], [.38, { dn: -360, uo: 40, ao: 40, si: -80 }]],
    dalisHava: [[0, { uo: 150, ao: 172, si: -140, oy: 20, ay: 26, ox: -10, ax: 12 }], [.13, { uo: 76, ao: 26, si: -180, ua: 70, aa: 30, gv: -10, ky: 0, oy: 26, ay: 32, ox: -12, ax: 14, oa: -30, ab: -20 }]],
    dalis: [[0, { uo: 52, ao: 14, si: -172, ua: 60, aa: 34, gv: -32, kf: -12, ky: -25, ox: -27, ax: 30, oa: -20 }], [.22, {}], [.42, null]],
    atil: [[0, { gv: -30, ky: -12, ox: -30, ax: 24 }], [.06, { gv: -44, kf: -14, ky: -15, kx: 8, ox: -42, oy: 5, oa: -46, ax: 30, ay: 8, ab: 10, uo: -66, ao: -48, si: 98, ua: 66, aa: 96, ka: 10 }, 2], [.22, {}], [.30, { gv: -20, ky: -8, uo: -40, ao: 0, si: 40, ox: -24, oy: 0, ax: 26, ay: 0 }]],
    kalkan: [[0, { ua: 60, aa: 90 }], [.05, { ky: -11, gv: -14, kf: -6, kx: 2, ua: 58, aa: 98, ka: 6, uo: -48, ao: 24, si: -24, ox: -22, ax: 22 }, 2], [9, {}]],
    darbe: [[0, { gv: 20, kf: 16, kx: -9, ky: -8, uo: -34, ao: 20, si: -20, ua: -34, aa: 10, ox: -24, ax: 12 }], [.14, { gv: 14 }], [.32, null]],
    kirik: [[0, { gv: 24, kf: 18, kx: -10, uo: -40, ao: -10, si: -150, ua: -60, aa: -30 }], [.3, { gv: -28, kf: -26, ky: -12, uo: 10, ao: 14, si: -172, ua: 10, aa: 20 }], [.75, { gv: -30 }], [.95, null]],
    savrul: [[0, { dn: 30, gv: 14, kf: 10, uo: 100, ao: 80, si: -60, ua: 90, aa: 60, oy: 16, ay: 22 }], [.24, { ...YATIK, ky: -20, dn: 76 }], [.42, YATIK], [9, {}]],
    olu: [[0, { dn: 24, gv: 14, kf: 14, uo: 100, ao: 90, si: -40, ua: 90, aa: 70, oy: 10, ay: 14 }], [.34, { ...YATIK, ky: -20, dn: 74 }], [.55, { ...YATIK, uo: 110, ao: 96, si: -88, ky: -40, dn: 90 }], [9, {}]],
    kalk: [[0, YATIK], [.18, { dn: 20, ky: -26, gv: -30, ox: -18, oy: 0, ax: 18, ay: 0, oa: 0, ab: 0, uo: 20, ao: 20, si: -160 }], [.30, null]],
    ozel: [[0, {}], [.14, { uo: 176, ao: 182, si: 2, gv: 5, kf: 12, ky: 3, ua: 150, aa: 172 }], [.33, { uo: 184, ao: 196, si: 18, gv: 9, ky: 6 }], [.42, { uo: 60, ao: 18, si: -176, gv: -36, kf: -16, ky: -27, ox: -30, ax: 32, ua: 64, aa: 30, oa: -24 }, 3], [.92, {}], [1.12, null]],
  },
  iskelet: {
    kes: [[0, {}], [.30, { uo: 168, ao: 214, si: 74, gv: 8, kf: 0, kx: -7, ua: 70, aa: 90 }], [.44, { uo: 176, ao: 226, si: 92, gv: 12 }], [.54, { uo: 58, ao: 46, si: -126, gv: -38, kf: -16, kx: 16, ky: -12, ax: 38, ox: -24, ua: -30, aa: 0 }, 2], [.76, { uo: 44, ao: 32, si: -146, gv: -40 }], [.98, null]],
    sapla: [[0, {}], [.36, { uo: -70, ao: 44, si: -84, gv: 2, kx: -12, ky: -12, ua: 74, aa: 86 }], [.50, { uo: -78, ao: 40, si: -86, gv: 6 }], [.60, { uo: 84, ao: 90, si: -92, gv: -34, kx: 20, ax: 44, ox: -30, oa: -30, ua: -40, aa: -20 }, 2], [.82, {}], [1.10, null]],
    darbe: [[0, { gv: 22, kf: 26, kx: -10, uo: -30, ao: 10, si: -10, ua: -40, aa: 0, ox: -22, ax: 8 }], [.18, { gv: 12, kf: 6 }], [.36, null]],
    sersem: [[0, { gv: 26, kf: 30, kx: -12, uo: -80, ao: -60, si: 60, ua: -40, aa: 0 }], [.3, { gv: -20, kf: -30, ky: -14, uo: 0, ao: 8, si: -168, ua: 4, aa: 10 }], [.8, { gv: -14, kf: -20 }], [1.3, { gv: -20, kf: -30 }], [1.5, null]],
    savrul: [[0, { dn: 34, gv: 16, kf: 20, uo: 110, ao: 80, si: -40, ua: 100, aa: 60, oy: 18, ay: 24 }], [.26, { ...YATIK, ky: -20, dn: 72 }], [.5, YATIK], [9, {}]],
    kalk: [[0, YATIK], [.24, { dn: 20, ky: -28, gv: -36, ox: -18, oy: 0, ax: 18, ay: 0, oa: 0, ab: 0, uo: 20, ao: 20, si: -150 }], [.42, null]],
    dogus: [[0, { yy: -128, gv: -34, kf: -30, uo: 165, ao: 178, si: 0, ua: 158, aa: 172, ky: -18 }], [.45, { yy: -78, uo: 150, ao: 120 }], [.85, { yy: -8, gv: -44, uo: 40, ao: 20, si: -120, ua: 50, aa: 20 }], [1.0, { yy: 0 }], [1.15, null]],
  },
  gulyabani: {
    pence: [[0, {}], [.34, { uo: 190, ao: 232, gv: -6, kf: 6, kx: -12, ua: 50, aa: 60 }], [.56, { uo: 202, ao: 248, gv: 0, kx: -16 }], [.68, { uo: 62, ao: 48, gv: -52, kf: -10, kx: 26, ky: -16, ax: 46, ox: -34, ua: -10, aa: 20 }, 2], [.92, { uo: 30, ao: 20, gv: -54 }], [1.20, null]],
    ez: [[0, {}], [.40, { uo: 166, ao: 186, ua: 158, aa: 180, gv: 4, kf: 18, ky: 0, kx: -8 }], [.84, { uo: 178, ao: 204, ua: 170, aa: 196, gv: 14, kf: 24, ky: 3, kx: -14 }], [.94, { uo: 50, ao: 16, ua: 58, aa: 24, gv: -66, kf: -4, ky: -20, kx: 24, ax: 44, ox: -34 }, 3], [1.26, {}], [1.60, null]],
    hucum: [[0, {}], [.30, { gv: -52, ky: -18, kf: -14, uo: -30, ao: 6, ua: -10, aa: 26, kx: -10 }], [.66, { kx: -18, ky: -22 }], [.74, { gv: -62, ky: -10, kf: -6, kx: 14 }, 2], [1.42, {}], [1.60, { gv: -30, kx: -8, uo: 40, ua: 60 }], [1.90, null]],
    darbe: [[0, { gv: 4, kf: 20, kx: -10, uo: -30, ao: 0, ua: -10, aa: 20 }], [.2, { gv: -6 }], [.4, null]],
    sersem: [[0, { gv: 6, kf: 30, kx: -14, uo: -50, ao: -30, ua: -40, aa: -10 }], [.35, { gv: -52, kf: -40, ky: -24, uo: 20, ao: 16, ua: 30, aa: 24 }], [.8, { kf: -26 }], [1.2, { kf: -40 }], [1.5, null]],
    savrul: [[0, { gv: 10, kf: 26, dn: 20, uo: 80, ao: 60, ua: 90, aa: 70, oy: 10, ay: 14 }], [.4, { ...YATIK, dn: 70, ky: -20 }], [9, {}]],
    kalk: [[0, { ...YATIK, dn: 70, ky: -20 }], [.42, null]],
    kukre: [[0, { gv: -58, kf: -44, ky: -30, uo: 40, ao: 20, ua: 50, aa: 30 }], [.30, { gv: -58, ky: -30 }], [.55, { gv: 12, kf: 36, ky: 0, uo: -60, ao: -20, ua: -40, aa: 10 }], [1.05, { gv: 16, kf: 42 }], [1.3, null]],
  },
};
H.iskelet.olu = [[0, { ...H.iskelet.savrul[0][1] }], [.3, { ...YATIK, ky: -20, dn: 74 }], [.5, { ...YATIK, kf: 40 }], [9, {}]];
H.gulyabani.olu = [[0, { gv: 10, kf: 30, kx: -8, uo: -40, ao: -10, ua: -30, aa: 10 }], [.4, { dn: 40, ky: -20, oy: 6, ay: 10 }], [.75, { ...YATIK, dn: 84, ky: -26, uo: 70, ao: 60 }], [9, {}]];
// başta bir kez sayıya çevrilir: boş alan önceki kareden sürer, null = duruş
const G = {}, DUR = {};
for (const k in H) {
  const du = DUR[k] = Float32Array.from(ALAN, a => D[k][a]); G[k] = {};
  for (const ad in H[k]) { let o = Float32Array.from(du); G[k][ad] = H[k][ad].map(([t, d, e = 1]) => { if (d) { o = Float32Array.from(o); for (const a in d) o[IX[a]] = d[a]; } else { const dn = o[IX.dn]; o = Float32Array.from(du); o[IX.dn] = Math.round(dn / 360) * 360; } return { t, o, e }; }); }
}
const EG = [u => u, u => u * u * (3 - 2 * u), u => 1 - (1 - u) ** 3, u => u * u * u];
export function kare(tur, ad, t, o) { // hareketin t anındaki duruşu
  const L = G[tur][ad]; if (!L) { o.set(DUR[tur]); return false; } let i = 1; while (i < L.length - 1 && L[i].t < t) i++; const A = L[i - 1], B = L[i], u = EG[B.e](Math.min(1, Math.max(0, (t - A.t) / (B.t - A.t || 1)))); for (let j = 0; j < N; j++) o[j] = A.o[j] + (B.o[j] - A.o[j]) * u; return true;
}
export { DUR, IX, N };
