/* İskelet ölçüleri ve hareketler. Açılar derece ve dünyaya göredir: kol/bacak 0 = aşağı, 90 = ileri, 180 = yukarı;
   kılıç (si) 0 = yukarı, -90 = ileri, -180 = aşağı, 90 = geri. Ayaklar (ox,oy yakın · ax,ay uzak) yere göre konumdur, diz kendi hesaplanır.
   tw/hw: omuz ve kalçanın çapraz dönmesi (artı = yakın taraf öne). Her saldırı: hazırlık → vuruş → savrulup toparlanma. */
import { egim, hermit, egri } from './esnek.js?v=665f7112e2';
export const ALAN = ['kx', 'ky', 'gv', 'kf', 'uo', 'ao', 'si', 'ua', 'aa', 'ka', 'ox', 'oy', 'oa', 'ax', 'ay', 'ab', 'dn', 'yy', 'tw', 'hw'];
const N = ALAN.length, IX = Object.fromEntries(ALAN.map((a, i) => [a, i]));
export const ISKELET = {
  savasci: { on: 'sv_', kalca: 84, but: 39, baldir: 36.5, bilek: 11, olc: 1.62, boyun: [1, 45], omuzO: [-20, 38], omuzA: [17, 40], bacakO: [-9, -1], bacakA: [9, -1], kol: 25, onkol: 23.6, silah: 'kilic', uc: [18, 83], kalkan: 1, pelerin: [-10, 44], omuzluk: 1, etek: [6, 3], golge: 42, ana: 1, sal: 1 },
  goblin: { on: 'go_', kalca: 50, but: 23, baldir: 16.5, bilek: 12.5, olc: 1.05, boyun: [9, 32], omuzO: [-16, 33], omuzA: [23, 28], bacakO: [-9, -4], bacakA: [10, -4], kol: 18.5, onkol: 23, silah: 'kilic', uc: [18, 56], omuzluk: 1, etek: [3, 2], golge: 34, sal: .8 },
  komutan: { on: 'gk_', kalca: 88, but: 40.5, baldir: 35, bilek: 14, olc: 1.7, boyun: [22, 47], omuzO: [-20, 45], omuzA: [30, 38], bacakO: [-14, -4], bacakA: [15, -4], kol: 33, onkol: 37, silah: 'kilic', uc: [26, 122], pelerin: [-16, 52], pelEn: 1.45, pelBoy: 1.12, omuzluk: 1, etek: [1, 6], golge: 72, agir: 1, sal: 1.2 },
};
ISKELET.gurzcu = { ...ISKELET.goblin, on: 'gm_', yedek: 'go_', kalkan: 1, uc: [36, 62], boyun: [6, 34], omuzO: [-18, 32], omuzA: [22, 30], tok: 1 };
ISKELET.okcu = { ...ISKELET.goblin, on: 'ok_', yedek: 'go_', kalkan: 1, silah: null, yay: 1, boyun: [3, 44], omuzO: [-15, 39], omuzA: [16, 40], etek: [0, 2], uc: [8, 20] };
const S0 = { kx: 0, kf: 0, ka: 0, oy: 0, oa: 0, ay: 0, ab: 0, dn: 0, yy: 0, tw: 0, hw: 0 };
const D = {
  savasci: { ...S0, ky: -4, gv: -6, kf: -2, uo: -20, ao: 46, si: -48, ua: 22, aa: 74, ka: 4, ox: -15, ax: 16, tw: -2 },
  goblin: { ...S0, ky: -6, gv: -5, uo: 2, ao: 48, si: -42, ua: 26, aa: 66, ox: -14, ax: 16 },
  komutan: { ...S0, ky: -6, gv: -4, uo: -14, ao: 28, si: -102, ua: 22, aa: 52, ox: -19, ax: 19 },
};
D.gurzcu = { ...D.goblin, ua: 40, aa: 84 }; D.okcu = { ...D.goblin, gv: -1, uo: -14, ao: 40, ua: 34, aa: 60 };
// [süre(sn), değişenler] · boş alan önceki kareden sürer, null = duruş
const YATIK = { dn: 88, ky: -39, gv: 0, kf: 8, uo: 62, ao: 38, si: -120, ua: 50, aa: 30, ox: -4, oy: -41, ax: 4, ay: -31, oa: 20, ab: 10, kx: 0, tw: 0, hw: 0 };
const DIZ = { dn: 0, ky: -27, gv: -32, kf: -30, uo: 26, ao: 34, si: -176, ua: 30, aa: 60, ox: -22, oy: 0, oa: -52, ax: 16, ay: 0, ab: 0, kx: 0 }; // tek diz üstünde, kılıca dayanır
const H = {
  savasci: {
    // çapraz iniş
    v1: [[0, { uo: 138, ao: 204, si: 60, gv: 7, kx: -6, ky: -4, tw: -7, hw: -2, ua: 58, aa: 86, ax: 20, ay: 5, ab: 10, ox: -18, kf: 2 }], [.055, { uo: 168, ao: 234, si: 94, gv: 12, kx: -7, tw: -11, ay: 8, ax: 28 }], [.11, { uo: 118, ao: 124, si: -42, gv: -9, kx: 7, tw: 2, ax: 37, ay: 0, ab: 0 }], [.16, { uo: 60, ao: 44, si: -128, gv: -26, kx: 14, tw: 10, hw: 4, ky: -9, ua: -18, aa: 28, ox: -24, oa: -28, kf: -6 }], [.215, { uo: 32, ao: 14, si: -164, gv: -31, kx: 16, tw: 12, ky: -11 }], [.29, { uo: 14, ao: 22, si: -140, gv: -22, kx: 9, tw: 5, ua: 4, aa: 54, ky: -8 }], [.38, null]],
    // aşağıdan ters kesiş
    v2: [[0, { uo: 14, ao: -14, si: -192, gv: -25, kx: 7, ky: -10, tw: 6, ax: 32, ox: -22, ua: 40, aa: 72, kf: -4 }], [.055, { uo: -24, ao: -56, si: -236, gv: -30, kx: 4, ky: -14, tw: -11, hw: -3, ua: 60, aa: 92 }], [.11, { uo: 42, ao: 40, si: -128, gv: -12, kx: 13, ky: -8, tw: 1 }], [.165, { uo: 118, ao: 138, si: -14, gv: 7, kx: 17, ky: -2, tw: 11, hw: 3, ua: -36, aa: 10, ax: 36, oa: -26, kf: 4 }], [.225, { uo: 142, ao: 182, si: 40, gv: 13, tw: 12 }], [.31, { uo: 78, ao: 120, si: 2, gv: 4, kx: 7, tw: 4, ua: -4, aa: 44 }], [.40, null]],
    // sıçrayıp iki elle indirme
    v3: [[0, { uo: 118, ao: 160, si: 14, gv: 4, kx: -8, ky: -13, tw: -6, ax: 18, ox: -16 }], [.08, { uo: 170, ao: 222, si: 86, gv: 14, kx: -9, ky: -4, tw: -12, ax: 22, ay: 13, ab: 14, ua: 92, aa: 118, kf: 6 }], [.15, { uo: 190, ao: 250, si: 124, gv: 20, kx: -1, ky: 8, ax: 34, ay: 21, ab: 10, oa: -34, oy: 4 }], [.20, { uo: 124, ao: 126, si: -42, gv: -8, ky: 1, kx: 15, ax: 47, ay: 6, tw: 1, oy: 0 }], [.25, { uo: 60, ao: 42, si: -136, gv: -38, kf: -14, kx: 27, ky: -18, ax: 50, ay: 0, ab: 0, ox: -30, oa: -44, ua: -48, aa: -16, tw: 13, hw: 5 }], [.31, { uo: 42, ao: 20, si: -160, gv: -45, ky: -22 }], [.43, { uo: 46, ao: 32, si: -148, gv: -40, ky: -19, ua: -20, aa: 14 }], [.58, null]],
    // yukarı kaldırış
    yukari: [[0, { uo: -4, ao: -26, si: -204, gv: -28, ky: -19, kx: 2, tw: -4, ax: 22, ox: -20, ua: 44, aa: 78 }], [.065, { uo: -36, ao: -64, si: -244, gv: -35, ky: -26, tw: -12, kf: -8 }], [.125, { uo: 42, ao: 46, si: -128, gv: -10, ky: -11, kx: 9, tw: 0 }], [.185, { uo: 150, ao: 170, si: -2, gv: 13, kf: 16, ky: 5, kx: 12, tw: 11, ua: -30, aa: 12, ox: -15, oa: -46 }], [.26, { uo: 174, ao: 208, si: 46, gv: 19, ky: 6, kf: 20 }], [.37, { uo: 118, ao: 150, si: 10, gv: 6, ky: -7, oa: 0, ua: 6, aa: 54, tw: 3 }], [.50, null]],
    h1: [[0, { uo: 150, ao: 216, si: 78, gv: 8, tw: -8, ox: -14, oy: 16, ax: 16, ay: 26, oa: -34, ab: -14, ua: 52, aa: 82 }], [.05, { uo: 176, ao: 242, si: 106, gv: 14, tw: -12 }], [.10, { uo: 118, ao: 122, si: -46, gv: -6, tw: 0 }], [.15, { uo: 58, ao: 42, si: -134, gv: -30, tw: 11, ax: 27, ay: 20, ox: -29, oy: 19, oa: -54, ua: -24, aa: 18 }], [.215, { uo: 32, ao: 12, si: -168, gv: -35 }], [.34, { uo: 14, ao: 32, si: -112, gv: -16, tw: 3, ua: 20, aa: 60 }]],
    h2: [[0, { uo: 60, ao: 36, si: -146, gv: -18, ox: -8, oy: 26, ax: 10, ay: 30, oa: -40, ab: -20, dn: 12, tw: -8, ua: 40, aa: 60 }], [.05, { uo: 90, ao: 88, si: -92, dn: -14, tw: 8 }], [.12, { dn: -170, ua: -70, aa: -40, oy: 32, ay: 35 }], [.19, { dn: -318 }], [.27, { dn: -372, uo: 70, ao: 66, si: -118, oy: 22, ay: 26 }], [.38, { dn: -360, uo: 20, ao: 36, si: -92, ua: 20, aa: 60, tw: 0 }]],
    dalisHava: [[0, { uo: 140, ao: 176, si: -132, gv: 8, oy: 24, ay: 32, ox: -12, ax: 14, oa: -30, ab: -16, ky: 2 }], [.10, { uo: 158, ao: 150, si: -176, ua: 150, aa: 132, gv: 14, kf: -14, oy: 34, ay: 40, ox: -16 }], [.17, { uo: 74, ao: 24, si: -181, ua: 72, aa: 28, gv: -14, kf: -22, oy: 30, ay: 36, ox: -18, ax: 13, oa: -56, ab: -24 }], [9, {}]],
    dalis: [[0, { uo: 50, ao: 10, si: -174, ua: 58, aa: 30, gv: -38, kf: -20, ky: -29, ox: -28, ax: 30, oa: -48 }], [.07, { gv: -43, ky: -32 }], [.20, { gv: -36, ky: -27 }], [.30, { uo: 30, ao: 28, si: -146, gv: -20, ky: -14 }], [.42, null]],
    atil: [[0, { gv: -30, ky: -14, ox: -30, ax: 24, kf: -8 }], [.05, { gv: -50, kf: -20, ky: -19, kx: 9, ox: -44, oy: 6, oa: -64, ax: 30, ay: 7, ab: 12, uo: -58, ao: 34, si: -70, ua: 72, aa: 104, ka: 10, tw: -8 }], [.20, { gv: -46, ky: -16 }], [.30, { gv: -18, ky: -8, uo: -26, ao: 44, si: -56, ua: 40, aa: 84, ox: -20, oy: 0, oa: -20, ax: 28, ay: 0, ab: 4, tw: 0, kx: 4 }]],
    kalkan: [[0, { ua: 56, aa: 90, ky: -10 }], [.05, { ky: -12, gv: -15, kf: -6, kx: 3, ua: 62, aa: 101, ka: 6, uo: -46, ao: 30, si: -34, ox: -20, ax: 20, tw: -6 }], [.13, { ua: 57, aa: 97, ky: -11 }], [9, {}]],
    darbe: [[0, { gv: 16, kf: 20, kx: -7, ky: -7, uo: -30, ao: 26, si: -30, ua: -20, aa: 24, ox: -22, ax: 14, tw: -6 }], [.07, { gv: 27, kf: 30, kx: -13, ky: -10, uo: -44, ao: 14, si: -16, ua: -48, aa: 2, ax: 10, ay: 5, ab: 14, tw: -9 }], [.18, { gv: 10, kf: 4, kx: -8, uo: -30, ao: 30, si: -34, ua: 0, aa: 46, ax: 14, ay: 0, ab: 0, tw: -4 }], [.32, null]],
    kirik: [[0, { gv: 20, kf: 24, kx: -8, uo: -40, ao: -10, si: -110, ua: -50, aa: -20, ky: -8 }], [.10, { gv: 30, kf: 32, kx: -15, ua: -76, aa: -44, ax: 6, ay: 7, ab: 16 }], [.32, { gv: -30, kf: -32, kx: -6, ky: -18, uo: 12, ao: 14, si: -174, ua: 8, aa: 18, ax: 18, ay: 0, ab: 0 }], [.55, { gv: -26, kf: -24, ky: -15 }], [.75, { gv: -31, kf: -33, ky: -18 }], [.95, null]],
    ozel: [[0, { ky: -8, gv: -12 }], [.12, { uo: 120, ao: 150, si: -20, gv: -14, kf: -10, ky: -16, ua: 90, aa: 130, tw: -4 }], [.24, { uo: 176, ao: 184, si: 4, gv: 8, kf: 18, ky: 5, ua: 154, aa: 176, tw: 0, oa: -30, ab: -20 }], [.35, { uo: 186, ao: 204, si: 24, gv: 13, kf: 22, ky: 8, kx: -4 }], [.40, { uo: 120, ao: 96, si: -110, gv: -14, kf: -6, ky: -8 }], [.44, { uo: 58, ao: 14, si: -177, gv: -40, kf: -22, ky: -31, kx: 4, ox: -30, ax: 32, ua: 62, aa: 26, oa: -50, ab: 0 }], [.50, { gv: -45, ky: -34 }], [.62, { gv: -40, ky: -30 }], [.88, { gv: -39, ky: -29 }], [.98, { uo: 34, ao: 34, si: -140, gv: -22, ky: -16 }], [1.12, null]],
  },
  goblin: {
    kes: [[0, { ky: -8 }], [.14, { ky: -13, gv: -13, kx: 3, uo: 40, ao: 80, si: -30, kf: -4, tw: 4 }], [.31, { uo: 162, ao: 216, si: 78, gv: 14, kf: 6, kx: -9, ky: -3, tw: -9, ua: 74, aa: 98, ax: 12, ay: 4, ab: 8 }], [.42, { uo: 178, ao: 236, si: 104, gv: 20, kf: 10, kx: -11, ky: 0, tw: -12, ax: 24, ay: 14, ab: 18 }], [.48, { uo: 120, ao: 126, si: -40, gv: -4, kx: 8, tw: 0, ax: 38, ay: 4 }], [.535, { uo: 56, ao: 40, si: -132, gv: -31, kf: -14, kx: 19, ky: -15, ax: 41, ay: 0, ab: 0, ox: -28, oa: -36, tw: 11, ua: -38, aa: -8 }], [.61, { uo: 32, ao: 14, si: -166, gv: -37, ky: -18, kf: -18 }], [.76, { uo: 34, ao: 28, si: -148, gv: -29, ky: -14, ua: -6, aa: 30 }], [.98, null]],
    sapla: [[0, {}], [.18, { ky: -12, gv: -14, kx: 4, uo: 20, ao: 70, si: -70 }], [.38, { uo: -72, ao: 46, si: -86, gv: 9, kf: 0, kx: -14, ky: -16, tw: -12, ua: 80, aa: 94, ox: -24, ax: 12 }], [.50, { uo: -84, ao: 38, si: -84, gv: 13, kx: -18, ky: -19, tw: -14 }], [.575, { uo: 82, ao: 90, si: -91, gv: -30, kx: 23, ky: -12, ax: 46, ay: 4, ox: -34, oa: -56, tw: 13, hw: 5, ua: -52, aa: -30, kf: -4 }], [.68, { uo: 90, ao: 93, si: -90, gv: -35, kx: 27, ay: 0, ky: -14 }], [.82, { uo: 52, ao: 74, si: -94, gv: -22, kx: 14, ua: -10, aa: 20, tw: 5, oa: -20 }], [1.10, null]],
    ok: [[0, {}], [.15, { uo: -40, ao: 168, gv: 2, kf: 4, tw: -5, ua: 50, aa: 70 }], [.32, { ua: 86, aa: 91, uo: 46, ao: 98, gv: -5, ax: 24, ox: -18, ky: -8, tw: 5, kf: 0 }], [.64, { ua: 90, aa: 91, uo: -60, ao: 92, gv: 5, ax: 26, ox: -22, kf: 2, tw: -10 }], [.92, { uo: -64, ao: 91, gv: 6, tw: -11 }], [.965, { uo: -96, ao: 24, gv: 11, ua: 86, aa: 84, kf: -2 }], [1.08, { uo: -84, ao: -6, gv: 4, ua: 78, aa: 78 }], [1.22, { uo: -44, ao: 24, gv: -2, tw: -4 }], [1.4, null]],
    darbe: [[0, { gv: 18, kf: 24, kx: -7, ky: -8, uo: -24, ao: 20, si: -20, ua: -20, aa: 20, ox: -20, ax: 10, tw: -6 }], [.08, { gv: 32, kf: 40, kx: -14, uo: -48, ao: -4, si: 10, ua: -58, aa: -14, ax: 6, ay: 6, ab: 18, tw: -10 }], [.21, { gv: 8, kf: -8, kx: -8, uo: -20, ao: 30, si: -30, ua: 4, aa: 44, ax: 12, ay: 0, ab: 0 }], [.36, null]],
    sersem: [[0, { gv: 24, kf: 30, kx: -10, uo: -60, ao: -40, si: 30, ua: -40, aa: 0 }], [.12, { gv: 34, kf: 44, kx: -18, uo: -90, ao: -66, si: 60, ua: -70, aa: -30, ax: 2, ay: 8, ab: 18 }], [.36, { gv: -16, kf: -30, kx: -6, ky: -14, uo: 0, ao: 8, si: -168, ua: 4, aa: 10, ax: 16, ay: 0, ab: 0 }], [.62, { gv: -4, kf: -8, kx: 2, uo: -10, ao: -2, ua: 12, aa: 24 }], [.90, { gv: -20, kf: -34, kx: -7, uo: 6, ao: 14 }], [1.18, { gv: -6, kf: -12, kx: 1 }], [1.34, { gv: -16, kf: -28 }], [1.5, null]],
  },
  komutan: {
    savur: [[0, {}], [.18, { gv: -14, ky: -14, kx: 6, uo: 30, ao: 70, si: -80, tw: 5, kf: -4 }], [.40, { uo: 142, ao: 200, si: 60, gv: 12, kf: 8, kx: -13, ky: -4, tw: -12, ua: 64, aa: 86, ax: 24 }], [.55, { uo: 158, ao: 222, si: 90, gv: 18, kf: 12, kx: -18, tw: -16, ax: 32, ay: 9, ab: 12 }], [.61, { uo: 112, ao: 118, si: -48, gv: -4, kx: 8, ax: 44, ay: 0, ab: 0, tw: 0 }], [.67, { uo: 62, ao: 54, si: -114, gv: -28, kf: -12, kx: 26, ky: -16, ax: 46, ox: -34, oa: -36, ua: -36, aa: 0, tw: 14 }], [.78, { uo: 30, ao: 16, si: -164, gv: -35, ky: -20, kx: 28 }], [.95, { uo: 28, ao: 24, si: -146, gv: -27, ky: -16, ua: -6, aa: 26 }], [1.20, null]],
    ters: [[0, { uo: 10, ao: 0, si: -170, gv: -20, kx: 4, ky: -12, tw: 6 }], [.28, { uo: -36, ao: -50, si: -228, gv: -30, kf: -10, ua: 64, aa: 96, ky: -20, tw: -14, kx: -3 }], [.36, { uo: 40, ao: 44, si: -128, gv: -10, kx: 10, ky: -10, tw: 0, ax: 40 }], [.435, { uo: 122, ao: 142, si: -12, gv: 10, kx: 22, ua: -36, aa: 6, ax: 43, ky: -3, tw: 14, kf: 8, oa: -30 }], [.55, { uo: 150, ao: 190, si: 46, gv: 17, tw: 15 }], [.72, { uo: 90, ao: 120, si: -20, gv: 4, kx: 8, ky: -9, ua: 0, aa: 34, tw: 4, oa: 0 }], [.95, null]],
    ez: [[0, {}], [.20, { gv: -18, ky: -20, uo: 40, ao: 60, si: -90, ua: 60, aa: 80, kf: -8 }], [.46, { uo: 162, ao: 194, si: 34, ua: 150, aa: 174, gv: 12, kf: 16, ky: 1, kx: -8 }], [.72, { uo: 180, ao: 226, si: 98, ua: 170, aa: 200, gv: 21, kf: 24, ky: 4, kx: -15, ax: 24, oa: -14 }], [.82, { gv: 23, ky: 7, ax: 32, ay: 14, ab: 12 }], [.89, { uo: 116, ao: 108, si: -70, ua: 110, aa: 100, gv: -10, kx: 10, ky: 0, ax: 44, ay: 2 }], [.94, { uo: 54, ao: 30, si: -146, ua: 56, aa: 26, gv: -41, kf: -12, ky: -25, kx: 27, ax: 46, ay: 0, ab: 0, ox: -34, oa: -46 }], [1.02, { gv: -47, ky: -29, uo: 48, ao: 22, si: -154 }], [1.26, { gv: -41, ky: -24 }], [1.60, null]],
    hucum: [[0, {}], [.30, { gv: -16, ky: -18, kf: -4, uo: -56, ao: 14, si: -72, ua: 54, aa: 94, kx: -10, tw: -10 }], [.45, { kx: -15, oy: 7, oa: -20 }], [.55, { oy: 0, oa: 0, ox: -26 }], [.66, { kx: -20, ky: -24, uo: -68, tw: -14 }], [.75, { gv: -36, ky: -10, kf: 2, kx: 14, uo: 56, ao: 86, si: -92, tw: 6 }], [1.42, {}], [1.56, { gv: 8, kx: -14, ky: -14, uo: 34, ao: 50, si: -118, ua: 70, aa: 80, ax: 34, ab: 14, ox: -18 }], [1.90, null]],
    darbe: [[0, { gv: 12, kf: 16, kx: -6, uo: -34, ao: 8, si: -80, ua: -4, aa: 26 }], [.10, { gv: 22, kf: 28, kx: -13, uo: -46, ao: -4, si: -64, ua: -24, aa: 8, tw: -8 }], [.24, { gv: 4, kf: -4, kx: -7, uo: -24, ao: 20, si: -98, ua: 10, aa: 40 }], [.4, null]],
    sersem: [[0, { gv: 20, kf: 24, kx: -12, uo: -50, ao: -30, si: 10, ua: -40, aa: -10 }], [.14, { gv: 27, kf: 34, kx: -20, ax: 8, ay: 9, ab: 16 }], [.42, { gv: -25, kf: -32, ky: -29, kx: -4, uo: 14, ao: 12, si: -168, ua: 30, aa: 24, ax: 20, ay: 0, ab: 0 }], [.72, { gv: -16, kf: -14, ky: -24 }], [1.02, { gv: -26, kf: -32, ky: -29 }], [1.25, { gv: -18, kf: -18, ky: -22 }], [1.5, null]],
    kukre: [[0, { gv: -20, kf: -20, ky: -22, uo: 20, ao: 20, si: -150, ua: 50, aa: 30 }], [.28, { gv: -30, kf: -30, ky: -31, uo: 6, ao: 10, ua: 40, aa: 50, tw: 4 }], [.50, { gv: 14, kf: 24, ky: 0, uo: 146, ao: 166, si: -4, ua: -54, aa: -14, tw: -8 }], [.62, { gv: 20, kf: 32, uo: 160, ao: 176, si: 8, ua: -62, aa: -20 }], [1.02, { gv: 18, kf: 29, uo: 156, ao: 172, si: 2 }], [1.3, null]],
  },
};
H.komutan.savrul = 0; H.gurzcu = H.okcu = H.goblin;
for (const k of ['savasci', 'goblin', 'komutan']) { // yerde yatma ve kalkma ortak
  const b = k == 'komutan' ? { ...YATIK, dn: 72, ky: -22 } : YATIK, s = k == 'savasci' ? .72 : 1;
  H[k].savrul = [[0, b], [9, {}]]; H[k].diz = [[0, DIZ], [9, {}]];
  H[k].kalk = [[0, { ...b, ky: b.ky + 2 }], [.13 * s, { dn: 46, ky: -36, gv: -34, kf: -20, ox: -18, oy: -8, ax: 16, ay: -10, uo: -30, ao: 10, si: -150, ua: 40, aa: 60 }], [.26 * s, { ...DIZ, ky: -25, gv: -36 }], [.42 * s, null]];
}
// başta bir kez sayıya ve eğriye çevrilir; boy ölçüleri iskelete göre büyür
const G = {}, DUR = {}, OLC = ['ky', 'ox', 'oy', 'ax', 'ay'];
for (const k in H) {
  const olc = ISKELET[k].olc, kat = ALAN.map(a => OLC.includes(a) ? olc : 1), du = DUR[k] = Float32Array.from(ALAN, (a, i) => D[k][a] * kat[i]); G[k] = {};
  for (const ad in H[k]) {
    let o = Float32Array.from(du); const T = [], V = [];
    for (const [t, d] of H[k][ad]) { if (d) { o = Float32Array.from(o); for (const a in d) o[IX[a]] = d[a] * kat[IX[a]]; } else { const dn = o[IX.dn]; o = Float32Array.from(du); o[IX.dn] = Math.round(dn / 360) * 360; } T.push(t); V.push(o); }
    const M = V.map(() => new Float32Array(N)); for (let j = 0; j < N; j++) egim(T, V.map(v => v[j])).forEach((m, i) => M[i][j] = m); G[k][ad] = { T, V, M };
  }
}
export function kare(tur, ad, t, o) { // hareketin t anındaki duruşu
  const g = G[tur][ad]; if (!g) { o.set(DUR[tur]); return false; } const { T, V, M } = g, n = T.length; if (t <= T[0]) { o.set(V[0]); return true; } if (t >= T[n - 1]) { o.set(V[n - 1]); return true; }
  let i = 1; while (T[i] < t) i++; const h = T[i] - T[i - 1], u = (t - T[i - 1]) / h, A = V[i - 1], B = V[i], P = M[i - 1], Q = M[i]; for (let j = 0; j < N; j++) o[j] = hermit(A[j], B[j], P[j], Q[j], h, u); return true;
}
/* ---- yürüyüş ve koşu: faz 0 = topuğun yere değdiği an. Basan ayak yerle birlikte tam hızda geri gider, ayak kaymaz. ---- */
const kar = (a, b, u) => a + (b - a) * u;
const YUR = { basAci: egri([[0, 18], [.16, 0], [.60, 0], [1, -40]]), y: egri([[0, 0], [.14, .055], [.34, .105], [.62, .05], [.86, .055], [1, 0]]), aci: egri([[0, -40], [.12, -46], [.42, -16], [.66, 6], [.9, 21], [1, 18]]) };
const KOS = { basAci: egri([[0, 9], [.18, 0], [.45, 0], [1, -52]]), y: egri([[0, 0], [.16, .17], [.40, .37], [.64, .27], [.86, .08], [1, 0]]), aci: egri([[0, -52], [.18, -82], [.42, -62], [.68, -14], [.9, 12], [1, 9]]) };
export function dongu(L, v, q, hizli, r = {}) { // L bacak boyu, v hız, q 0 yürüyüş .. 1 koşu: adım boyu ve saniyedeki döngü
  const vl = v / L; r.d = kar(.61, kar(.37, .30, hizli), q); r.S = L * Math.min(.80 + .10 * hizli, .28 + .34 * vl); r.f = v * r.d / r.S; return r;
}
export function ayak(faz, q, c, L, kal, r) { // r = [x, y, açı]
  const u = faz - Math.floor(faz), fr = kar(.50, .43, q); if (u < c.d) { const s = u / c.d; r[0] = c.S * (fr - s); r[1] = 0; r[2] = kar(YUR.basAci(s), KOS.basAci(s), q); return r; }
  const s = (u - c.d) / (1 - c.d), m = -(1 - c.d) / c.d * .62; r[0] = c.S * (fr - 1 + hermit(0, 1, m, m, 1, s)); r[1] = L * kal * kar(YUR.y(s), KOS.y(s), q); r[2] = kar(YUR.aci(s), KOS.aci(s), q); return r;
}
export { DUR, IX, N };
