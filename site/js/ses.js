/* SES: bütün sesler ve müzik burada üretilir, ses dosyası yoktur. */
const { sin, exp, random, PI, max, min, tanh } = Math; let ac, ana, muz, sfx, B = {}, muzK = null, savK = null, hazir = null; const T = {}, AY = { ses: .8, muzik: .55 };
const uret = (sn, f) => { const n = ac.sampleRate, b = ac.createBuffer(1, n * sn | 0, n), d = b.getChannelData(0); const st = {}; let tepe = .001; for (let i = 0; i < d.length; i++) { d[i] = f(i / n, st, 1 / n); tepe = max(tepe, Math.abs(d[i])); } for (let i = 0; i < d.length; i++) d[i] *= .9 / tepe * min(1, (d.length - i) / 200); return b; };
const gur = () => random() * 2 - 1;
// durumlu süzgeç: alçak/bant geçiren
const suz = (s, k, x, fc, q, dt) => { const o = s[k] || (s[k] = [0, 0]), f = min(1.2, 2 * sin(PI * min(fc, 9000) * dt)); o[0] += f * o[1]; const h = x - o[0] - q * o[1]; o[1] += f * h; return o; };
const ton = (s, k, f, dt) => { s[k] = (s[k] || 0) + f * dt; return sin(2 * PI * s[k]); };
const cinla = (t, L, h) => { let v = 0; for (const [f, a, d] of L) v += sin(2 * PI * f * h * t) * a * exp(-t * d); return v; };
const TARIF = {
  salla: [.26, (t, s, d) => { const u = t / .26, e = sin(PI * u) ** 1.6; return suz(s, 'a', gur(), 500 + 2300 * sin(PI * min(1, u * 1.2)), .45, d)[1] * e; }],
  et: [.26, (t, s, d) => suz(s, 'a', gur(), 900 * exp(-t * 14) + 160, .8, d)[0] * exp(-t * 17) * 1.4 + ton(s, 'b', 150 * exp(-t * 16) + 52, d) * exp(-t * 15) + gur() * exp(-t * 130) * .7],
  agir: [.55, (t, s, d) => tanh((ton(s, 'b', 95 * exp(-t * 7) + 34, d) * exp(-t * 6.5) + suz(s, 'a', gur(), 320, .7, d)[0] * exp(-t * 11)) * 2.2)],
  zipla: [.18, (t, s, d) => suz(s, 'a', gur(), 380 + 900 * t / .18, .5, d)[1] * sin(PI * t / .18)],
  in: [.2, (t, s, d) => suz(s, 'a', gur(), 420, .8, d)[0] * exp(-t * 26) + ton(s, 'b', 85 * exp(-t * 12) + 40, d) * exp(-t * 20) * .7 + sin(t * 9100) * exp(-t * 60) * .08],
  adim: [.13, (t, s, d) => suz(s, 'a', gur(), 700, .7, d)[0] * exp(-t * 46) + sin(t * 14500) * exp(-t * 70) * .10 + sin(t * 420) * exp(-t * 50) * .5],
  adim2: [.3, (t, s, d) => ton(s, 'b', 70 * exp(-t * 8) + 30, d) * exp(-t * 14) + suz(s, 'a', gur(), 240, .8, d)[0] * exp(-t * 18)],
  atil: [.3, (t, s, d) => suz(s, 'a', gur(), 1500 - 3600 * t, .4, d)[1] * sin(PI * min(1, t / .3)) ** .7],
  kalkan: [.2, (t, s, d) => cinla(t, [[430, .5, 26], [977, .4, 34], [1720, .25, 44]], 1) + suz(s, 'a', gur(), 900, .6, d)[1] * exp(-t * 34) * .8],
  yara: [.3, (t, s, d) => suz(s, 'a', gur(), 620, .7, d)[0] * exp(-t * 14) * 1.5 + ton(s, 'b', 120 * exp(-t * 10) + 45, d) * exp(-t * 11) + cinla(t, [[610, .3, 22], [1330, .2, 30]], 1)],
  blok: [.45, (t, s, d) => cinla(t, [[523, .6, 12], [1187, .5, 15], [2130, .4, 21], [3410, .25, 28]], 1) + gur() * exp(-t * 70) + ton(s, 'b', 110 * exp(-t * 12) + 50, d) * exp(-t * 15)],
  savustur: [1.1, (t, s, d) => cinla(t, [[1245, .6, 4.6], [1868, .5, 5.5], [2790, .45, 7], [4180, .3, 9], [5600, .18, 12]], 1) + gur() * exp(-t * 90) * .9 + ton(s, 'b', 90 * exp(-t * 9) + 45, d) * exp(-t * 9) * .7],
  kirik: [.6, (t, s, d) => cinla(t, [[311, .6, 9], [742, .5, 11], [1290, .4, 14]], 1) + suz(s, 'a', gur(), 1400, .4, d)[1] * exp(-t * 12)],
  kukre: [1.15, (t, s, d) => { const u = t / 1.15, e = min(1, t * 9) * (1 - u) ** .8, f = 78 + 46 * sin(PI * min(1, u * 1.5)) + 7 * sin(t * 61), x = tanh((ton(s, 'f', f, d) + ton(s, 'g', f * 1.51, d) * .6 + gur() * .8) * 2.4); return tanh((suz(s, 'a', x, 620 + 380 * sin(u * 3), .3, d)[1] * 1.3 + suz(s, 'b', x, 210, .4, d)[0]) * 1.4) * e; }],
  uyari: [.3, (t, s, d) => cinla(t, [[1760, .5, 15], [2637, .4, 18]], 1) * min(1, t * 60)],
  uyari2: [.6, (t, s, d) => (ton(s, 'a', 92, d) + ton(s, 'b', 139, d) * .8 + ton(s, 'c', 185.5, d) * .5) * min(1, t * 22) * exp(-t * 5) + suz(s, 'n', gur(), 420, .3, d)[1] * exp(-t * 9)],
  patla: [.95, (t, s, d) => tanh((suz(s, 'a', gur(), 1100 * exp(-t * 6) + 80, .7, d)[0] * exp(-t * 4.6) * 2 + ton(s, 'b', 78 * exp(-t * 5) + 28, d) * exp(-t * 4)) * 2)],
  ozel: [.6, (t, s, d) => (ton(s, 'a', 110 + 420 * t * t, d) * .5 + ton(s, 'b', 165 + 640 * t * t, d) * .35 + suz(s, 'n', gur(), 400 + 3600 * t, .3, d)[1] * .9) * min(1, t * 4) * min(1, (.6 - t) * 20)],
  kor: [.35, (t) => cinla(t, [[988, .5, 13], [1481, .4, 15], [1976, .2, 18]], 1 + min(t, .06) * 2)],
  sunak: [2, (t) => cinla(t, [[293.7, .5, 2], [440, .4, 2.2], [587.3, .35, 2.6], [880, .2, 3.4]], 1) * min(1, t * 9)],
  oldum: [1.6, (t, s, d) => (ton(s, 'a', 146 - 40 * t, d) + ton(s, 'b', 174 - 50 * t, d) * .7) * exp(-t * 2.2) * min(1, t * 20) + ton(s, 'c', 60 * exp(-t * 3) + 30, d) * exp(-t * 3)],
  kapan: [1.2, (t, s, d) => tanh((suz(s, 'a', gur(), 260, .4, d)[0] * exp(-t * 3) * 2 + ton(s, 'b', 62, d) * exp(-t * 2.6) + cinla(t, [[233, .3, 4], [349, .25, 5]], 1)) * 1.5)],
  zafer: [2.6, (t) => { let v = 0; [[0, 293.7], [.18, 349.2], [.36, 440], [.62, 587.3]].forEach(([b, f]) => { const u = t - b; if (u > 0) v += cinla(u, [[f, .5, 1.8], [f * 2, .22, 3], [f * 3, .1, 4.4]], 1) * min(1, u * 40); }); return v; }],
  nal: [.12, (t, s, d) => sin(t * 2900) * exp(-t * 85) * .5 + ton(s, 'b', 180 * exp(-t * 26) + 70, d) * exp(-t * 34) + suz(s, 'a', gur(), 1100, .5, d)[1] * exp(-t * 60) * .7],
  kisne: [1.05, (t, s, d) => { const u = t / 1.05, f = 620 + 520 * sin(PI * min(1, u * 1.7)) - 330 * u + 62 * sin(t * 2 * PI * (13 - 4 * u)), x = tanh((ton(s, 'f', f, d) + ton(s, 'g', f * 2.01, d) * .5 + gur() * .5) * 1.6); return suz(s, 'a', x, 1500 - 500 * u, .5, d)[1] * min(1, t * 12) * (1 - u) ** .9 * (.7 + .3 * sin(t * 82)); }],
  altin: [.3, (t) => cinla(t, [[2093, .5, 16], [3136, .45, 18], [4720, .25, 26]], 1)],
  seviye: [2.2, (t) => { let v = 0; [[0, 392], [.10, 493.9], [.20, 587.3], [.32, 784]].forEach(([b, f]) => { const u = t - b; if (u > 0) v += cinla(u, [[f, .5, 2.2], [f * 2, .28, 3.4], [f * 3, .12, 5]], 1) * min(1, u * 60); }); return v; }],
  kikir: [.55, (t, s, d) => { const h = t * 8.2 % 1, e = exp(-h * 3.4) * min(1, h * 14) * (1 - t / .55) ** .6, f = 330 - 190 * h - 90 * t, x = tanh((ton(s, 'f', f, d) + ton(s, 'g', f * 1.98, d) * .5 + gur() * .55) * 2.2); return (suz(s, 'a', x, 1150 + 500 * sin(t * 31), .35, d)[1] + suz(s, 'b', x, 480, .5, d)[0] * .5) * e; }],
  ok: [.28, (t, s, d) => suz(s, 'a', gur(), 2600 * exp(-t * 9) + 500, .4, d)[1] * exp(-t * 15) * 1.2 + ton(s, 'b', 210 * exp(-t * 9) + 90, d) * exp(-t * 24)],
  ger: [.6, (t, s, d) => suz(s, 'a', gur() * (sin(t * (150 + 260 * t)) > .75 ? 3 : .12), 820 + 700 * t, .22, d)[1] * sin(PI * min(1, t / .6))],
  saplan: [.18, (t, s, d) => ton(s, 'b', 190 * exp(-t * 20) + 80, d) * exp(-t * 32) + suz(s, 'a', gur(), 1300, .5, d)[1] * exp(-t * 60)],
  isin: [.75, (t, s, d) => tanh((ton(s, 'a', 210 - 130 * t, d) + ton(s, 'b', 317 - 190 * t, d) * .8 + suz(s, 'n', gur(), 1700 - 1500 * t, .25, d)[1] * 1.6) * 1.6) * min(1, t * 40) * min(1, (.75 - t) * 5)],
  kanat: [.24, (t, s, d) => suz(s, 'a', gur(), 210 + 420 * sin(PI * t / .24), .6, d)[0] * sin(PI * t / .24) ** 1.5],
  buyu: [.42, (t, s, d) => { const e = min(1, t * 30) * exp(-t * 8.5); return (cinla(t, [[523 * (1 + t * .5), .3, 7], [784 * (1 + t * .4), .22, 9], [1318, .12, 13]], 1) + suz(s, 'n', gur(), 900 + 2600 * exp(-t * 8), .25, d)[1] * .9 * e + ton(s, 'b', 180 * exp(-t * 7) + 60, d) * e * .6); }],
  cit: [.22, (t, s, d) => suz(s, 'n', gur(), 2400 * exp(-t * 12) + 500, .4, d)[1] * exp(-t * 20) + cinla(t, [[1568, .25, 26], [2349, .16, 32]], 1) + ton(s, 'b', 150 * exp(-t * 18) + 60, d) * exp(-t * 22) * .6],
  yildirim: [.7, (t, s, d) => tanh((gur() * exp(-t * 48) * 1.6 + suz(s, 'n', gur() * (sin(t * 210) > -.3 ? 1 : .25), 3200 * exp(-t * 7) + 240, .4, d)[1] * exp(-t * 8) * 1.8 + ton(s, 'b', 84 * exp(-t * 4) + 32, d) * exp(-t * 5)) * 1.6)],
  golge: [.3, (t, s, d) => suz(s, 'a', gur(), 380 + 2100 * (t / .3) ** 2, .35, d)[1] * sin(PI * min(1, t / .3)) * 1.1 + ton(s, 'b', 90 + 60 * t, d) * exp(-t * 14) * .5],
  tik: [.07, (t, s, d) => sin(t * 5200) * exp(-t * 80) + sin(t * 2100) * exp(-t * 60) * .6],
};
const GUC = { buyu: .34, cit: .4, yildirim: .6, golge: .42, kikir: .42, ok: .45, ger: .16, saplan: .3, isin: .55, kanat: .3, salla: .26, et: .62, agir: .75, zipla: .22, in: .38, adim: .13, adim2: .5, atil: .32, kalkan: .24, yara: .7, blok: .6, savustur: .55, kirik: .6, kukre: .62, uyari: .22, uyari2: .45, patla: .8, ozel: .5, kor: .22, sunak: .4, oldum: .6, kapan: .6, zafer: .45, tik: .2, nal: .2, kisne: .22, altin: .2, seviye: .45 };

/* Bölge havaları. kay: yarım ses kaydırma, hiz: ezginin çalgısı, ak: akor sırası, ez: ezgi [saniye, derece], ruz: rüzgâr, dolgu: yaylıların gücü, kes: parlaklık, or: ortam sesleri, yan: yankı */
const M_ = [0, 2, 3, 5, 7, 8, 10], DER = n => 293.66 * 2 ** ((M_[(n % 7 + 7) % 7] + 12 * Math.floor(n / 7)) / 12); // re minör dizisi
const HAVA = {
  liman: { kay: 0, cal: 'can', ez: [[1, 7], [3.5, 9], [5, 8], [9, 7], [11.5, 5], [13, 6], [17, 7], [19, 10], [21, 9], [25, 8], [27.5, 6], [29, 4]], ruz: .35, or: ['dalga', 'marti'] },
  cayir: { kay: 5, cal: 'kaval', ak: [0, 6, 5, 6], ez: [[0, 4], [1.5, 5], [2, 6], [3, 7], [6, 6], [7, 4], [8, 5], [9.5, 6], [10, 5], [11, 3], [14, 4], [16, 7], [17.5, 8], [18, 9], [19, 7], [22, 6], [24, 5], [25.5, 4], [26, 3], [27, 4]], ruz: .25, dolgu: .75, or: ['kus', 'kus'] },
  orman: { kay: -2, cal: 'arp', ez: [[0, 0], [1, 4], [2, 7], [4, 9], [6, 8], [8, 2], [9, 5], [10, 9], [13, 7], [16, 3], [17, 7], [18, 10], [20, 9], [24, 4], [25, 8], [26, 11], [29, 8]], ruz: .5, or: ['kus', 'baykus'] },
  savas: { kay: -3, cal: 'boru', ak: [0, 5, 3, 0], ez: [[1, 0], [4, 2], [5, 4], [9, 3], [13, 2], [17, 0], [20, 5], [22, 4], [25, 1], [28, 0]], ruz: .75, davul: .5, or: ['karga'] },
  bataklik: { kay: -4, cal: 'can', ak: [0, 1, 0, 5], ez: [[2, 7], [3, 8], [6, 7], [11, 5], [12, 8], [18, 11], [19, 10], [22, 7], [27, 1]], ruz: .2, kes: .7, or: ['kurbaga', 'kurbaga', 'damla'] },
  dag: { kay: 2, cal: 'boru', ak: [0, 6, 3, 4], ez: [[0, 0], [2, 4], [6, 5], [8, 6], [10, 4], [16, 3], [18, 7], [22, 6], [24, 4], [28, 1]], ruz: .8, davul: .35, or: ['karga'] },
  kar: { kay: 7, cal: 'cam', ak: [0, 5, 2, 6], dolgu: .7, ez: [[0, 7], [1, 9], [2, 11], [6, 14], [8, 12], [9, 9], [12, 7], [16, 9], [17, 11], [18, 13], [22, 11], [24, 10], [27, 8], [29, 6]], ruz: 1.1, or: [] },
  col: { kay: -1, cal: 'kaval', ak: [0, 0, 1, 0], ez: [[0, 0], [.7, 1], [1.4, 2], [2, 1], [3, 0], [6, 4], [6.6, 5], [7.2, 4], [8, 3], [10, 1], [12, 0], [16, 7], [16.7, 8], [17.4, 7], [18, 5], [20, 4], [24, 2], [24.7, 1], [25.4, 2], [26, 1], [27, 0]], ruz: .55, davul: .25, or: [] },
  lanet: { kay: -3, cal: 'boru', ak: [0, 1, 6, 1], ez: [[1, 0], [5, 1], [9, 0], [13, 5], [17, 4], [21, 1], [27, 0]], ruz: .8, kes: .8, davul: .45, or: ['gur', 'karga'] },
  magara: { kay: -5, cal: 'cam', dolgu: .6, kes: .6, ez: [[3, 7], [4, 11], [12, 9], [19, 12], [21, 8], [28, 7]], ruz: .5, yan: .5, or: ['damla', 'damla', 'damla'] },
  karaorman: { kay: -3, cal: 'arp', ak: [0, 1, 5, 4], ez: [[0, 0], [1, 3], [2, 4], [6, 1], [8, 0], [9, 4], [10, 5], [16, 7], [17, 5], [18, 4], [24, 1], [25, 3], [26, 1]], ruz: .6, davul: .35, or: ['baykus', 'karga'] },
  mahzen: { kay: -4, cal: 'koro', ak: [0, 5, 3, 4], ez: [[0, 0], [4, 2], [8, 5], [12, 4], [16, 3], [20, 2], [24, 1], [28, -1]], ruz: .35, yan: .55, or: ['damla', 'gur'] },
  maden: { kay: -2, cal: 'can', ak: [0, 0, 3, 5], kes: .7, ez: [[0, 0], [2, 0], [3, 2], [8, 0], [10, 0], [11, 3], [16, 3], [18, 5], [24, 4], [26, 2]], ruz: .3, davul: .6, yan: .45, or: ['orsu', 'damla'] },
  buz: { kay: 3, cal: 'cam', dolgu: .55, ak: [0, 2, 5, 1], ez: [[1, 9], [2, 13], [8, 11], [9, 14], [16, 12], [17, 16], [24, 8], [25, 11]], ruz: .7, yan: .55, or: ['damla'] },
  tapinak: { kay: -1, cal: 'koro', ak: [0, 1, 0, 6], ez: [[0, 0], [3, 1], [5, 2], [8, 1], [13, 0], [16, 4], [19, 5], [21, 4], [24, 1], [28, 0]], ruz: .35, davul: .3, yan: .5, or: ['gur'] },
  kale: { kay: -4, cal: 'koro', ak: [0, 1, 5, 4], kes: .9, ez: [[0, 0], [4, 1], [6, 0], [8, 5], [12, 4], [16, 5], [20, 7], [22, 5], [24, 4], [28, 1]], ruz: .5, davul: .6, yan: .55, or: ['gur'] },
};
/* ortam: tek tek duyulan küçük sesler, döngünün içine serpilir */
const ORTAM = {
  dalga: [4.5, .30, 5, (t, s, d) => { const u = t / 4.5; return suz(s, 'a', gur(), 240 + 900 * sin(PI * u) ** 2, .6, d)[0] * sin(PI * u) ** 2; }],
  marti: [.7, .035, 3, (t, s, d) => ton(s, 'a', 1500 + 500 * sin(PI * min(1, t * 3)) - 700 * t, d) * sin(PI * t / .7) * (.6 + .4 * sin(t * 160))],
  kus: [.5, .030, 6, (t, s, d) => { const h = t * 9 % 1; return ton(s, 'a', 2900 + 900 * sin(h * 6) - 500 * t, d) * sin(PI * h) * (1 - t / .5); }],
  baykus: [1.3, .06, 2, (t, s, d) => { const u = t < .3 ? t / .3 : t > .55 ? (t - .55) / .75 : 0; return ton(s, 'a', 390 - 30 * u, d) * sin(PI * min(1, u)) ** .8; }],
  karga: [.5, .05, 2, (t, s, d) => { const h = t / .5; return suz(s, 'a', tanh((ton(s, 'f', 540 - 160 * h, d) + gur() * .5) * 3), 1300, .35, d)[1] * sin(PI * h); }],
  kurbaga: [.4, .05, 5, (t, s, d) => (sin(t * 2 * PI * 38) > .2 ? 1 : .1) * ton(s, 'a', 210 + 60 * t, d) * sin(PI * t / .4)],
  damla: [.5, .08, 4, (t, s, d) => ton(s, 'a', 900 + 1500 * min(.12, t), d) * exp(-t * 16) * min(1, t * 200)],
  gur: [5, .30, 2, (t, s, d) => { const u = t / 5; return suz(s, 'a', gur(), 90 + 60 * sin(u * 9), .3, d)[0] * sin(PI * u) ** 1.4; }],
  orsu: [1.2, .05, 4, t => cinla(t, [[1130, .5, 5], [1810, .4, 7], [2950, .25, 10]], 1)],
};
/* Müzik: 32 saniyelik döngü, çevrimdışı hazırlanır. sav=true davullu dövüş katmanı. */
async function parca(sav, h = HAVA.liman) {
  const sn = 32, H = 32000, o = new OfflineAudioContext(2, (sn + 4) * H, H), g = o.createGain(); g.connect(o.destination); const yan = o.createConvolver(), ir = o.createBuffer(2, H * 2.6, H); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = gur() * (1 - i / d.length) ** 3.2; } yan.buffer = ir; const yg = o.createGain(); yg.gain.value = .32; yan.connect(yg); yg.connect(g);
  const nota = (f, t, s, v, tip = 'sawtooth', kes = 700, at = .8, det = 0, pan = 0) => { const q = o.createOscillator(), a = o.createGain(), l = o.createBiquadFilter(), p = o.createStereoPanner(); q.type = tip; q.frequency.value = f; q.detune.value = det; l.type = 'lowpass'; l.frequency.value = kes; p.pan.value = pan; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + at); a.gain.setValueAtTime(v, max(t + at, t + s - .9)); a.gain.linearRampToValueAtTime(0, t + s + .5); q.connect(l); l.connect(a); a.connect(p); p.connect(g); p.connect(yan); q.start(t); q.stop(t + s + .6); };
  const vur = (t, f, s, v, gurultu = 0) => { const q = o.createOscillator(), a = o.createGain(); q.frequency.setValueAtTime(f * 1.9, t); q.frequency.exponentialRampToValueAtTime(f, t + .07); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.001, t + s); q.connect(a); a.connect(g); a.connect(yan); q.start(t); q.stop(t + s); if (gurultu) { const b = o.createBuffer(1, H * .2, H), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = gur() * exp(-i / H * 30); const n = o.createBufferSource(), z = o.createBiquadFilter(), m = o.createGain(); n.buffer = b; z.type = 'bandpass'; z.frequency.value = gurultu; m.gain.value = v * .5; n.connect(z); z.connect(m); m.connect(g); m.connect(yan); n.start(t); } };
  // re minör: Re, Si♭, Sol, La
  const kf = 2 ** ((h.kay || 0) / 12), KES = h.kes || 1, dolgu = h.dolgu || 1;
  const AK = [[73.42, 110, 146.83, 174.61], [58.27, 116.54, 146.83, 174.61], [49, 98, 146.83, 196], [55, 110, 138.59, 164.81]];
  if (!sav) {
    for (let b = 0; b < 4; b++) { const t = b * 8, kk = h.ak ? h.ak[b] : [0, 5, 3, 4][b], A4 = h.ak ? [DER(kk) / 4, DER(kk + 4) / 4, DER(kk) / 2, DER(kk + 2) / 2] : AK[b]; A4.forEach((f, i) => { f *= kf; nota(f, t, 8, (i ? .035 : .075) * dolgu, 'sawtooth', (i ? 520 : 240) * KES, 1.8, -7, -.4 + i * .2); nota(f, t, 8, (i ? .03 : .05) * dolgu, 'sawtooth', (i ? 560 : 240) * KES, 2.2, 8, .4 - i * .2); }); nota(A4[2] * 2 * kf, t + 1, 6.4, .016, 'triangle', 1400 * KES, 2.4, 4, .3); }
    // ezgi: her havanın kendi çalgısı var
    const vuru = (f, t, v, s, tip = 'sine') => { const q = o.createOscillator(), a = o.createGain(); q.type = tip; q.frequency.value = f; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + .015); a.gain.exponentialRampToValueAtTime(.0008, t + s); q.connect(a); a.connect(g); a.connect(yan); q.start(t); q.stop(t + s + .05); };
    h.ez.forEach(([t, n], i) => { const f = DER(n) * kf, son = (h.ez[i + 1]?.[0] ?? 32) - t, c = h.cal; if (c == 'can') { vuru(f, t, .055, 3.4); nota(f / 2, t, 1.6, .012, 'triangle', 900, .3); } else if (c == 'cam') { vuru(f, t, .04, 4.2); vuru(f * 2.76, t, .010, 1.6); vuru(f * 2, t + .02, .012, 3); } else if (c == 'arp') { vuru(f, t, .06, 2.4, 'triangle'); vuru(f * 2, t, .018, 1.1); vuru(f / 2, t + .02, .03, 2.6, 'triangle'); }
      else if (c == 'kaval') { const u = min(son, 3.4), q = o.createOscillator(), w = o.createOscillator(), wg = o.createGain(), a = o.createGain(); q.type = 'triangle'; q.frequency.value = f * 1; w.frequency.value = 5.1; wg.gain.setValueAtTime(0, t); wg.gain.linearRampToValueAtTime(f * .009, t + min(1, u * .7)); w.connect(wg); wg.connect(q.frequency); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.042, t + .09); a.gain.setValueAtTime(.036, t + max(.1, u - .2)); a.gain.linearRampToValueAtTime(0, t + u + .06); q.connect(a); a.connect(g); a.connect(yan); q.start(t); w.start(t); q.stop(t + u + .1); w.stop(t + u + .1); }
      else if (c == 'boru') { const u = min(son, 3.6); nota(f / 2, t, u, .05, 'sawtooth', 620 * KES, .14, 0, -.15); nota(f / 2, t, u, .035, 'sawtooth', 520 * KES, .2, 9, .2); nota(f / 4, t, u, .04, 'triangle', 500, .2); } else { const u = min(son, 4.4); for (const [k, d, pn] of [[.5, -8, -.4], [.5, 7, .4], [1, 4, .1], [.25, 0, 0]]) nota(f * k, t, u, k == 1 ? .010 : .026, 'sawtooth', 640 * KES, .7, d, pn); } });
    if (h.davul) for (let i = 0; i < 16; i++) { vur(i * 2, 44, .9, h.davul * .55); if (i % 4 == 3) { vur(i * 2 + 1, 52, .6, h.davul * .35); vur(i * 2 + 1.5, 52, .6, h.davul * .3); } }
    for (const ad of h.or || []) { const [sn1, v, n, f] = ORTAM[ad], b = o.createBuffer(1, sn1 * H, H), d = b.getChannelData(0), st = {}; let tepe = .001; for (let i = 0; i < d.length; i++) { d[i] = f(i / H, st, 1 / H); tepe = max(tepe, Math.abs(d[i])); } for (let i = 0; i < d.length; i++) d[i] *= min(1, (d.length - i) / 300) / tepe; for (let i = 0; i < n; i++) { const q = o.createBufferSource(), a = o.createGain(), pn = o.createStereoPanner(); q.buffer = b; q.playbackRate.value = .85 + random() * .35; a.gain.value = v * (.45 + random() * .55); pn.pan.value = gur() * .8; q.connect(a); a.connect(pn); pn.connect(g); pn.connect(yan); q.start((i + random() * .8) * 32 / n); } }
    { const b = o.createBuffer(1, sn * H, H), d = b.getChannelData(0); let l = 0, m = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length * PI * 2, f = max(.0025, .012 + .009 * sin(u * 3) + .005 * sin(u * 7 + 1)); l += (gur() - l) * f; m += (l - m) * .4; d[i] = m * (.9 + .5 * sin(u * 2 + 2)); } const n = o.createBufferSource(), a = o.createGain(); n.buffer = b; a.gain.value = .9 * (h.ruz ?? .5); n.connect(a); a.connect(g); n.start(0); }
  } else {
    const v = 32 / 64; for (let i = 0; i < 64; i++) { const t = i * v, k = i % 8; if (k == 0 || k == 3 || k == 6) vur(t, 46, .6, .55); if (k == 4) vur(t, 62, .4, .42, 900); if (i % 16 > 11) vur(t + v / 2, 78, .25, .24, 1500); vur(t, 170, .08, .05, 3800); const a = AK[(i / 16) | 0]; for (let j = 0; j < 2; j++) nota(a[0] * (j && k % 4 == 3 ? 3 : 2), t + j * v / 2, .12, .075, 'sawtooth', 520, .012, j * 6); if (k == 0) nota(a[2], t, 3.6, .03, 'sawtooth', 900, .06, 5, .3); }
  }
  const r = await o.startRendering(), c = ac.createBuffer(2, sn * H, H); for (let k = 0; k < 2; k++) { const s = r.getChannelData(k), d = c.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = s[i] + (i < 4 * H ? s[i + sn * H] : 0); } return c; // kuyruğu başa ekler: dikişsiz döner
}
const dongu = (b, v) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; g.gain.value = v; s.connect(g); g.connect(muz); s.start(); g.src = s; return g; };
/* bölge müziği: istenen hava hazırlanır, eskisi kısılırken yenisi açılır; son üç hava bellekte kalır */
let hava = 'liman', calan = '', kavga = false, yanG = null, is_ = 0; const HB = new Map();
async function havaCal() {
  if (!ac || !savK || is_ || hava == calan) return; is_ = 1; const k = hava; try { let b = HB.get(k); if (!b) { b = await parca(false, HAVA[k]); if (HB.size > 2) HB.delete(HB.keys().next().value); } else HB.delete(k); HB.set(k, b);
    const t = ac.currentTime, e = muzK; muzK = dongu(b, 0); muzK.gain.setTargetAtTime(kavga ? .55 : .9, t, 1.1); if (e) { e.gain.cancelScheduledValues(t); e.gain.setTargetAtTime(0, t, .8); e.src.stop(t + 6); setTimeout(() => e.disconnect(), 6500); } calan = k; savK.src.playbackRate.setTargetAtTime(2 ** (((HAVA[k].kay || 0) + 12) % 12 > 6 ? (((HAVA[k].kay || 0) + 12) % 12 - 12) / 12 : ((HAVA[k].kay || 0) + 12) % 12 / 12), t, .5);
  } catch (e) { console.warn('müzik', e); calan = k; } is_ = 0; if (hava != calan) havaCal(); }
function yanki(v) { if (!ac) return; if (!yanG && v) { const n = ac.sampleRate, L = n * 1.3 | 0, b = ac.createBuffer(2, L, n), c = ac.createConvolver(); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let l = 0; for (let i = 0; i < L; i++) { l += (gur() - l) * .45; d[i] = l * (1 - i / L) ** 2.6; } } c.buffer = b; yanG = ac.createGain(); yanG.gain.value = 0; yanG.giris = c; c.connect(yanG); yanG.connect(ana); yanG.bagli = 0; } if (!yanG) return; if (v && !yanG.bagli) { sfx.connect(yanG.giris); yanG.bagli = 1; } else if (!v && yanG.bagli) { sfx.disconnect(yanG.giris); yanG.bagli = 0; } yanG.gain.value = v; }
export const SES = {
  olcum: () => Object.fromEntries(Object.entries(B).map(([k, b]) => { const d = b.getChannelData(0); let s = 0; for (const v of d) s += v * v; return [k, +(Math.sqrt(s / d.length) * GUC[k]).toFixed(3)]; })),
  ac() { // ilk dokunuşta açılır (tarayıcı kuralı)
    if (ac) { if (ac.state == 'suspended') ac.resume(); return hazir; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C({ latencyHint: 'interactive' });
    ana = ac.createDynamicsCompressor(); ana.threshold.value = -14; ana.ratio.value = 5; ana.connect(ac.destination); sfx = ac.createGain(); muz = ac.createGain(); sfx.connect(ana); muz.connect(ana); SES.ayar();
    return hazir = (async () => { for (const k in TARIF) { B[k] = uret(...TARIF[k]); await new Promise(r => setTimeout(r)); } savK = dongu(await parca(true), 0); await havaCal(); yanki(HAVA[hava].yan || 0); })().catch(e => console.warn('ses', e));
  },
  ayar(o) { Object.assign(AY, o || {}); if (ac) { sfx.gain.value = AY.ses; muz.gain.value = AY.muzik; } },
  cal(ad, pan = 0, o = {}) { pan = pan || 0; if (!ac || !B[ad] || AY.ses <= 0 || ac.state != 'running') return; const t = ac.currentTime; if (t - (T[ad] || 0) < .035) return; T[ad] = t; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = B[ad]; s.playbackRate.value = (o.hiz || 1) * (.93 + random() * .14) / (o.guc > 1 && ad == 'salla' ? 1 + (o.guc - 1) * .22 : 1); g.gain.value = GUC[ad] * (o.v ?? 1) * (o.guc && ad != 'salla' ? .8 + o.guc * .1 : 1) * (Math.abs(pan) >= 1 ? .5 : 1); s.connect(g); if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan * .7; g.connect(p); p.connect(sfx); } else g.connect(sfx); s.start(); },
  savas(a) { kavga = !!a; if (savK && muzK) { const t = ac.currentTime; savK.gain.setTargetAtTime(a ? .85 : 0, t, a ? .5 : 1.4); muzK.gain.setTargetAtTime(a ? .55 : .9, t, 1); } },
  bolge(k) { if (!HAVA[k]) return; hava = k; yanki(HAVA[k].yan || 0); havaCal(); }, havalar: Object.keys(HAVA), calan: () => calan,
  async dinle(k) { const b = await parca(false, HAVA[k]), d = b.getChannelData(0); let s = 0, t = 0; for (const v of d) { s += v * v; t = max(t, Math.abs(v)); } return [Math.sqrt(s / d.length), t, b]; }, // deneme için
  sus(a) { if (ac) a ? ac.suspend() : ac.resume(); },
};
