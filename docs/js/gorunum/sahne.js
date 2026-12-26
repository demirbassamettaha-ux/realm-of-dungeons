/* SAHNE: bölgeyi, karakterleri ve efektleri çizer. Mantığı yalnız okur; olay listesini görüntü, sarsıntı ve sese çevirir. */
import { cizici } from '../cizici.js?v=8f5ff6806d';
import { Kukla } from './kukla.js?v=8f5ff6806d';
import { ISKELET } from './hareket.js?v=8f5ff6806d';
import { Goz, CesetGoz } from './goz.js?v=8f5ff6806d';
import { Ceset } from './ceset.js?v=8f5ff6806d';
import { At } from './at.js?v=8f5ff6806d';
import { Efekt, efektDokusu, yaziDokusu, ara } from './efekt.js?v=8f5ff6806d';
const { max, min, abs, sin, cos, floor, ceil, PI, exp, hypot, sign } = Math, sin_ = (v, a, b) => v < a ? a : v > b ? b : v;
const resim = u => new Promise((r, h) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => 0) : Promise.resolve()).then(() => r(i)); i.onerror = () => h(Error(u)); i.src = u; });
const TEL = matchMedia('(pointer:coarse)').matches;
let SIS = [.185, .215, .355];

export async function sahneKur(tuval, veri, bolge, SES, ilerle = () => { }, sinif = 'savasci') {
  const Z = cizici(tuval); if (!Z) return null;
  const AD = ['kar', 'karn', 'sis', 'alev', 'duman']; let n = 0; const top = AD.length + 6, al = async a => { const i = await resim(`g/${a}.webp${new URL(import.meta.url).search}`); ilerle(min(1, ++n / top)); return [a, i]; }, R = Object.fromEntries(await Promise.all(AD.map(al)));
  const S0 = {}, T = {}; for (const a of ['kar', 'sis', 'alev']) T[a] = Z.doku(R[a], { tekrar: a == 'sis', mip: a == 'kar' }); T.kar.n = Z.doku(R.karn, { duz: 1, mip: 1 }).t;
  const P = {}, parcaKur = () => { for (const k in veri.parca.p) { const [d, x, y, w, h, x0, y1, z] = veri.parca.p[k], t = T[d]; if (!t) { delete P[k]; continue; } P[k] = { d: t, u0: x / t.w, v0: y / t.h, u1: (x + w) / t.w, v1: (y + h) / t.h, x0, x1: x0 + w / z, y1, y0: y1 - h / z }; } if (P.iskele) { const q = P.iskele, W = q.x1 - q.x0, H = q.y1 - q.y0, a = .7135, b = .7335, c = .108, e = .93; P.direk = { ...q, u0: q.u0 + (q.u1 - q.u0) * a, u1: q.u0 + (q.u1 - q.u0) * b, v0: q.v0 + (q.v1 - q.v0) * c, v1: q.v0 + (q.v1 - q.v0) * e, x0: -W * (b - a) / 2, x1: W * (b - a) / 2, y1: 14, y0: 14 - H * (e - c) }; } }; let gor = {}, yuklu = [];
  // bölgenin resimleri: yenisi yüklenince eskisi bellekten atılır
  const bolgeResim = async b => { const g = b.gor, L = [...new Set([...g.doku, g.ust, g.ic, g.gok])], yeni = await Promise.all(L.filter(a => !T[a]).map(al)); for (const a of yuklu) if (!L.includes(a)) { Z.sil(T[a]); delete T[a]; } for (const [a, i] of yeni) T[a] = Z.doku(i, { tekrar: /zemin/.test(a), mip: !/gok/.test(a) }); yuklu = L; bolge = b; gor = g; SIS = g.sis; parcaKur(); };
  // sınıfın resimleri yalnız o sınıf seçilince yüklenir ve bellekte kalır
  const RENK = { ok: [.78, .86, .62], buyu: [.42, .66, 1], ates: [.55, .74, 1] }, golgeR = [.16, .13, .20];
  S0.sinif = async kod => { const on = ISKELET[kod]?.on; if (!on || on == 'sv_') return; const a = 'k_' + on.slice(0, 2); if (T[a]) return; const [r, q] = await Promise.all([al(a), al(a + 'n')]); if (T[a]) return; const t = Z.doku(r[1], { mip: 1 }); t.n = Z.doku(q[1], { duz: 1, mip: 1 }).t; T[a] = t; parcaKur(); };
  await Promise.all([bolgeResim(bolge), S0.sinif(sinif)]);
  const ef = efektDokusu(R.duman), yz = yaziDokusu(), efT = Z.doku(ef.c), yzT = Z.doku(yz.c, { mip: 1 }), E = new Efekt(Z, efT, ef.D, yzT, yz.G); if (TEL) E.enCok = 150;
  const S = { ...S0, Z, E, T, P, kam: { x: bolge.dogus, y: 200, boy: 660, en: 1170, sar: 0, yak: 0 }, kuk: new Map(), zaman: 0, sev: 2, olcek: 1, ar: 1, ben: 0, cizim: 0 };
  let D = null, isikT = null, A = null; const cesetler = S.cesetler = []; const isiklar = [], alevler = [], zem = [], K0 = () => { S.kam.kx = S.kam.gx = null; S.kam.eg = 0; };
  // nesneler: yer yüksekliği ve ışık kaynakları baştan bulunur
  const nes = { arka: [], uz: [], on: [], yakin: [] }, kats = [];
  S.bolge = bolgeResim; S.isit = b => { for (const a of [...b.gor.doku, b.gor.ust, b.gor.ic, b.gor.gok]) if (!T[a]) fetch(`g/${a}.webp${new URL(import.meta.url).search}`).then(r => r.blob()).catch(() => 0); };
  S.bagla = dunya => {
    D = dunya; A = D.A; S.D = D; for (const k in nes) nes[k].length = 0; isiklar.length = alevler.length = kats.length = 0; S.kuk.clear(); S.engU = 0; cesetler.length = 0; ani.length = 0; zem.length = 0; E.L.length = E.Y.length = 0; K0();
    for (const q of bolge.nesne) { const sn = q.sunak, p = P[q.ad], s = sn ? 1.18 : q.s || 1, y = (q.y ?? (q.k == 'yakin' ? 0 : A.yer(q.x))) + (q.dy || 0), o = { p, x: q.x, y, s, sx: q.ters ? -s : s, r: max(-p.x0, p.x1) * s, ad: q.ad, c: q.renk && Z.pak(...q.renk, 1) }; nes[q.k || 'arka'].push(o);
      for (const [ax, ay] of veri.parca.alev[q.ad] || []) { const X = q.x + ax * (q.ters ? -s : s), Y = y + ay * s, tek = q.ad == 'mangal'; isiklar.push({ x: X, y: Y + 24, r: sn ? 340 : 280, g: sn ? 1 : tek ? .9 : .5, f: X }); alevler.push({ x: X, y: Y - 8, b: sn ? .95 : tek ? .78 : .66, f: X, sunak: sn }); }
      for (const [ax, ay, r, g] of veri.parca.isik?.[q.ad] || []) isiklar.push({ x: q.x + ax * (q.ters ? -s : s), y: y + ay * s, r: r * s, g, f: q.x + ax, sab: 1 }); }
    if (bolge.iskele && P.iskele) for (const [a, b] of bolge.iskele) { const p = P.iskele, w = p.x1 - p.x0 - 4; for (let x = b - w - p.x0, i = 0; x + w > a; x -= w, i++) zem.push({ p, x: i % 2 ? x + w + 2 * 0 : x, y: 0, s: 1, sx: i % 2 ? -1 : 1, r: w + 20 }); zem.push({ p: P.direk, x: b, y: 6, s: 1.5, sx: 1.5, r: 60 }); }
    for (const p of bolge.platform) if (p.tur) nes.arka.push({ p: P[p.tur], x: p.x, y: p.y, s: 1, sx: 1, r: 110, plat: 1 });
    for (const k of bolge.arka) kats.push({ ...k, L: k.nesne.map(([ad, x, s, t]) => ({ p: P[ad], x, y: 0, s, sx: t ? -s : s, r: max(-P[ad].x0, P[ad].x1) * s })) });
  };
  S.boyut = () => { // yüzey boyu: telefonda sınırlı, yavaşsa ölçek iner
    const w = innerWidth, h = innerHeight, dpr = devicePixelRatio || 1, kisa = min(w, h) * dpr, hed = [540, 640, TEL ? 720 : 1080, TEL ? 900 : 1440][S.sev], o = min(1, hed / kisa) * dpr * S.olcek; const W = max(2, floor(w * o)), H = max(2, floor(h * o));
    if (tuval.width != W || tuval.height != H) { tuval.width = W; tuval.height = H; } S.ar = w / h; const boy = S.ar < 1.15 ? 780 / S.ar * 1.0 : gor.boy || 640; S.kam.boyH = min(boy, 1500); S.kam.boy = S.kam.boyH; S.kam.en = S.kam.boy * S.ar;
    const lw = S.sev > 1 ? 160 : 112, lh = max(24, floor(lw / S.ar)); if (!isikT || isikT.w != lw || isikT.h != lh) { if (isikT) Z.sil(isikT); isikT = Z.hedef(lw, lh); }
  };
  S.dunyadan = (x, y) => [(x - S.kx) / S.ken * innerWidth, innerHeight - (y - S.ky) / S.kboy * innerHeight];
  const kukla = c => { let k = S.kuk.get(c.id); if (!k) { k = c.s.ucar ? new Goz(c.tur, P) : new Kukla(c.oyuncu ? c.sinif : c.tur, P); k.yon = c.yon; S.kuk.set(c.id, k); } return k; };

  /* ---- ışık ---- */
  const kirp = (f, h) => .88 + .08 * sin(S.zaman * 9 + f) + .06 * sin(S.zaman * 23.7 + f * 2.1), IK = { c: [0, 0, 0], lx: 0, ly: 0, m: 0 };
  const TON = [.64, .63, .72], ani = []; // vuruş parlamaları: kısa süreli ışık
  const isikBul = (x, y) => { let r = 0, g = 0, b = 0, lx = 0, ly = 0; const ek = (q, R0, G0, B0) => { const dx = q.x - x, dy = q.y - y, d = hypot(dx, dy); if (d > q.r * 1.25) return; const u = 1 - d / (q.r * 1.25), w = u * u * q.g * (q.sab ? 1 : kirp(q.f)); r += R0 * w; g += G0 * w; b += B0 * w; const n = max(d, 40); lx += dx / n * w; ly += dy / n * w; }; for (const q of isiklar) ek(q, 1.5, .78, .32); for (const q of ani) ek(q, q.R[0], q.R[1], q.R[2]); const n = hypot(lx, ly) || 1; IK.lx = lx / n * .85; IK.ly = ly / n * .85; IK.m = Z.pak(min(1, r), min(1, g), min(1, b), 1); const o = min(.35, r * .22); const t = gor.ton || TON; IK.c[0] = t[0] + o; IK.c[1] = t[1] + o * .6; IK.c[2] = t[2] + o * .3; return IK; };

  /* ---- olaylar ---- */
  const sars = (g) => { S.kam.sar = min(1, max(S.kam.sar, g)); };
  const ses = (ad, x, o) => SES.cal(ad, sin_((x - S.kam.x) / (S.kam.en * .6), -1, 1), o);
  const parilti = (x, y, r, R, s) => { ani.push({ x, y, r, g: 1, R, t: 0, s, sab: 1, f: 0 }); };
  const ozR = c => ISKELET[c.sinif]?.oz || ISKELET[c.sinif]?.isik || [1, .6, .25], sutunlar = [], yildirimlar = [], buyuTozu = (x, y, n, r, v, yuk = 0) => { for (let i = 0; i < n; i++) { const a = ara(0, 6.28), h = v * ara(.25, 1); E.ekle({ d: 'nokta', x: x + cos(a) * 8, y: y + sin(a) * 8, vx: cos(a) * h, vy: sin(a) * h + yuk * ara(.3, 1), g: yuk ? 120 : 60, s: ara(.25, .6), b0: ara(6, 13), b1: 1, r, ek: 1, sur: 2.6 }); } };
  const KAN = [.42, .10, .12], TOPRAK = [.30, .23, .20], KOR = [1, .55, .18], AY = [.7, .82, 1];
  S.olay = o => {
    const c = o.c, d = o.d;
    switch (o.t) {
      case 'vurus': { const k = kukla(d), g = o.guc; k.parla = 1; k.sarsil(o.yon, g * (o.kr ? 1.4 : 1)); E.parla(o.x, o.y, 70 + g * 26, [1, .9, .7], .11, 'yildiz'); E.parla(o.x, o.y, 90 + g * 34, [.8, .5, .25], .15); E.kivilcim(o.x, o.y, o.yon, 5 + g * 3, [1, .62, .3]); E.kirik(o.x, o.y, 2 + g * 2, o.yon, KAN); E.duman(o.x, o.y, 2, { r: [.30, .05, .07], b: .7, say: .7 }); parilti(o.x, o.y, 170 + g * 30, [1, .7, .4], .14); E.yaz(d.x, d.y + d.boy + 6, o.hasar, o.kr ? [1, .62, .16] : [1, .97, .90], o.kr ? 1.35 : .9 + min(.3, g * .07)); if (c == S.benO) { sars(.10 + g * .085 + (o.kr ? .1 : 0)); if (g > 2) S.kam.yak = max(S.kam.yak, .5); } ses('et', o.x, { guc: g }); if (g > 2 || o.kr) ses('agir', o.x, { v: .6 }); break; }
      case 'yara': { const k = kukla(c); k.parla = 1; k.kizar = 1; k.sarsil(o.yon, o.guc); E.parla(o.x, o.y, 120, [1, .35, .2], .14, 'yildiz'); E.kivilcim(o.x, o.y, o.yon, 8, [1, .5, .3]); E.duman(o.x, o.y, 3, { r: [.32, .05, .06], b: .7, say: .7 }); E.yaz(c.x, c.y + 150, o.hasar, [1, .30, .22], 1.05); if (c == S.benO) { sars(.3 + o.guc * .12); S.yaraT = 1; } ses('yara', o.x, { guc: o.guc }); break; }
      case 'savustur': E.parla(o.x, o.y, 230, [1, .92, .7], .2, 'yildiz'); E.halka(o.x, o.y, 210, [1, .85, .55], .32); E.kivilcim(o.x, o.y, c.yon, 26, [1, .86, .5], 1.25); parilti(o.x, o.y, 420, [1, .85, .6], .3); E.yaz(c.x, c.y + 164, 'Savuşturma!', [1, .84, .42], 1); sars(.42); S.kam.yak = 1; ses('savustur', o.x); break;
      case 'blok': E.parla(o.x, o.y, 100, [1, .8, .5], .12, 'yildiz'); E.kivilcim(o.x, o.y, c.yon, 12, [1, .8, .45]); parilti(o.x, o.y, 220, [1, .8, .5], .15); kukla(c).geri = 1; sars(.22); ses('blok', o.x); break;
      case 'kirildi': E.halka(o.x, o.y, 170, [1, .5, .3], .3); E.kivilcim(o.x, o.y, 1, 18); E.yaz(c.x, c.y + 164, c.s.kalkan.her ? 'Küre dağıldı' : 'Kalkan kırıldı', [1, .4, .28], .95); sars(.5); ses('kirik', o.x); break;
      case 'salla': { const sl = c.s.saldiri[o.ad], M = sl.mermi; if (o.ad == 'kukre') ses('kukre', c.x, { hiz: 1.05 }); else if (M) { if (M.tur && M.tur != 'ok') ses('buyu', c.x, { v: .6, hiz: 1.2 }); else ses('ger', c.x, { hiz: 1.6, v: .7 }); } else ses('salla', c.x, { guc: sl.guc > 2 ? 2 : 1, hiz: c.s.agirS }); if (c.yerde && o.ad[0] == 'v') E.duman(c.x - c.yon * 14, c.y, 2, { vx: -c.yon * 50, b: .7, say: .35 }); break; }
      case 'atis': { const M = o.s.mermi, r = RENK[M.tur || 'ok']; if (!M.tur || M.tur == 'ok') { ses('ok', o.x, { v: 1.2 }); E.parla(o.x, o.y, 60, [.5, .48, .36], .08); if (o.s.guc > 2) { E.halka(o.x, o.y, 110, [.8, .78, .6], .22); sars(.16); } } else { ses('buyu', o.x, { v: M.alan ? 1.3 : 1, hiz: M.alan ? .72 : 1 }); E.parla(o.x, o.y, M.alan ? 130 : 84, r.map(v => v * .7), .14, 'yildiz'); E.parla(o.x, o.y, M.alan ? 150 : 100, r.map(v => v * .55), .18); parilti(o.x, o.y, 300, r, .2); buyuTozu(o.x, o.y, M.alan ? 9 : 4, r, 150); if (M.alan) sars(.22); } break; }
      case 'patlak': { const r = RENK[o.tur]; if (o.r) { E.halka(o.x, o.y, o.r * 2.5, r, .34); E.halka(o.x, o.y, o.r * 1.6, [.85, .93, 1], .24); E.parla(o.x, o.y, o.r * 2.4, r, .2); E.parla(o.x, o.y, o.r * 2, [.8, .9, 1], .13, 'yildiz'); buyuTozu(o.x, o.y, 26, r, 380); E.duman(o.x, o.y - 20, 8, { en: 50, b: 1.1, r: [.22, .27, .38] }); parilti(o.x, o.y, 460, r, .34); sars(.38); ses('patla', o.x, { v: .8, hiz: 1.25 }); } else { E.parla(o.x, o.y, 110, r, .14); E.parla(o.x, o.y, 70, [.8, .9, 1], .09, 'yildiz'); buyuTozu(o.x, o.y, 9, r, 220); parilti(o.x, o.y, 220, r, .16); ses('cit', o.x); } break; }
      case 'sondu': buyuTozu(o.x, o.y, 6, RENK.buyu, 90); break;
      case 'sutun': E.halka(o.x, o.y + 8, 260, RENK.buyu, .34, .28); sutunlar.push({ x: o.x, y: o.y, t: 0, s: .42, w: 62, h: 230, r: RENK.buyu }); buyuTozu(o.x, o.y + 20, 22, RENK.buyu, 120, 460); E.kirik(o.x, o.y + 10, 10, 0, TOPRAK); parilti(o.x, o.y + 80, 380, RENK.buyu, .34); sars(.28); ses('buyu', o.x, { hiz: .7, v: 1.2 }); ses('patla', o.x, { v: .35, hiz: 1.4 }); break;
      case 'yagmur': E.parla(c.x + 20 * c.yon, c.y + 190, 130, [.9, .85, .6], .16, 'yildiz'); E.halka(c.x, c.y + 150, 150, [.9, .85, .6], .3); ses('ok', c.x, { v: 1.4 }); ses('salla', c.x, { guc: 2 }); sars(.25); break;
      case 'yildirim': { const L = [], ust = S.ky + S.kboy + 60; let x = o.x + ara(-90, 90), y = ust; const n = 9; for (let i = 0; i <= n; i++) { const u = i / n; L.push([x + (o.x - x) * u + (i && i < n ? ara(-34, 34) : 0), ust + (o.y - ust) * u]); } yildirimlar.push({ L, t: 0, d: L[3 + (Math.random() * 3 | 0)], a: ara(-1, 1) }); E.halka(o.x, o.y + 8, 210, RENK.buyu, .26, .3); E.parla(o.x, o.y + 30, 300, RENK.buyu, .16); E.parla(o.x, o.y + 30, 190, [.9, .95, 1], .1, 'yildiz'); buyuTozu(o.x, o.y + 20, 9, RENK.buyu, 320); E.kirik(o.x, o.y + 8, 4, 0, TOPRAK); parilti(o.x, o.y + 80, 620, [.6, .78, 1.1], .2); sars(.32); ses('yildirim', o.x, { hiz: ara(.85, 1.2) }); break; }
      case 'golge': { for (const [x, y] of [[o.x0, o.y0], [o.x, o.y]]) E.duman(x, y + (o.vur ? 30 : 56), o.vur ? 2 : 6, { en: o.vur ? 34 : 22, b: o.vur ? .85 : 1, r: golgeR, say: o.vur ? .45 : .62, yuk: 1.4 }); const dx = o.x - o.x0, dy = o.y - o.y0, L = hypot(dx, dy); if (L > 40) E.ekle({ d: 'kivilcim', x: (o.x0 + o.x) / 2, y: (o.y0 + o.y) / 2 + 66, vx: dx * .02, vy: dy * .02, g: 0, s: .2, b0: L * 1.15, b1: L, ince: 9 / L, yonlu: 1, r: [.9, .35, .3], ek: 1 }); if (o.vur) { const a = ara(-.7, .7); E.ekle({ d: 'kivilcim', x: o.x + c.yon * 34, y: o.y + 66, vx: cos(a) * 4 * c.yon, vy: sin(a) * 4, g: 0, s: .16, b0: 230, b1: 170, ince: .05, yonlu: 1, r: [1, .72, .62], ek: 1 }); } S.kuk.get(c.id)?.izL.splice(0); ses('golge', c.x, { v: o.vur ? .6 : 1 }); break; }
      case 'nara': for (const q of [420, 300, 180]) E.halka(c.x, c.y + 90, q, [1, .55, .3], .26 + q * .0006); E.halka(c.x, c.y + 8, 460, [.9, .55, .35], .4, .24); E.duman(c.x, c.y, 10, { en: 90, b: 1.1 }); parilti(c.x, c.y + 90, 420, [1, .45, .2], .4); sars(.5); break;
      case 'tur': E.halka(c.x, c.y + 70, 330, [.75, .62, .5], .26, .24); E.duman(c.x, c.y, 3, { en: 60, b: .9, say: .45 }); ses('salla', c.x, { guc: 2, hiz: .85 }); break;
      case 'sifa': E.yaz(c.x, c.y + 150, '+' + o.n, [.55, .95, .45], 1.05); sutunlar.push({ x: c.x, y: c.y, t: 0, s: 1, w: 110, h: 420, r: [1, .82, .45] }); buyuTozu(c.x, c.y + 10, 26, [1, .84, .48], 90, 300); parilti(c.x, c.y + 110, 560, [1, .85, .5], .8); ses('sunak', c.x); break;
      case 'savur': ses('salla', d.x, { guc: d.s.bey ? 3 : 1.4 }); break;
      case 'zipla': if (o.ikinci) kukla(c).takla = 1; E.duman(c.x, c.y, o.ikinci ? 4 : 3, { b: .75, say: .4 }); if (o.ikinci) E.halka(c.x, c.y + 6, 90, [.5, .55, .7], .25, .35); ses('zipla', c.x); break;
      case 'in': if (o.h > 300) { E.duman(c.x, c.y, min(7, o.h / 130), { en: 24, b: .8, say: .45 }); ses('in', c.x, { v: min(1, o.h / 800) }); } break;
      case 'atil': if (ISKELET[c.sinif].isik) buyuTozu(c.x, c.y + 60, 14, RENK.buyu, 160); E.duman(c.x - c.yon * 10, c.y, 5, { vx: -c.yon * 130, b: .9, say: .45 }); ses('atil', c.x); break;
      case 'kalkan': ses('kalkan', c.x); break;
      case 'dalisBas': ses('salla', c.x, { guc: 2 }); break;
      case 'carp': case 'ez': { const X = o.x, b = o.t == 'ez' ? 1.25 : 1; E.halka(X, o.y + 8, 330 * b, c && ISKELET[c.sinif]?.isik || [.9, .68, .45], .34, .3); E.duman(X, o.y, 12, { en: 90 * b, b: 1.25, yuk: 1.6 }); if (!(c && ISKELET[c.sinif]?.oz && o.t == 'ez')) E.kirik(X, o.y + 8, 12, 0, TOPRAK, 1.15); E.kivilcim(X, o.y + 10, 1, 8); E.kivilcim(X, o.y + 10, -1, 8); parilti(X, o.y + 30, 260, [1, .7, .4], .2); sars(o.t == 'ez' ? .55 : .42); ses('patla', X, { v: .8 }); break; }
      case 'ozel': { const r = ozR(c); E.halka(c.x, c.y + 70, 260, r, .4); parilti(c.x, c.y + 150, 460, r, .5); } S.kam.yak = 1; ses('ozel', c.x); break;
      case 'patla': for (const q of [760, 520, 300]) E.halka(o.x, o.y + 10, q, [1, .56, .2], .3 + q * .0004, .26); E.parla(o.x, o.y + 40, 430, [.55, .30, .11], .22); E.duman(o.x, o.y, 18, { en: 210, b: 1.6, yuk: 2.2 }); E.kirik(o.x, o.y + 10, 24, 0, TOPRAK, 1.5); for (let i = 0; i < 26; i++) E.ekle({ d: 'nokta', x: o.x + ara(-260, 260), y: o.y + ara(0, 20), vx: ara(-60, 60), vy: ara(200, 640), g: 320, s: ara(.5, 1.1), b0: ara(8, 18), b1: 2, r: KOR, ek: 1, sur: 1.4 }); parilti(o.x, o.y + 60, 700, [.9, .48, .2], .5); sars(1); ses('patla', o.x, { v: 1.2 }); ses('agir', o.x); break;
      case 'uyan': ses('kukre', d.x); S.kukT = .55; break;
      case 'farket': { const b = kukla(d).bas; if (d.s.ucar) ses('kanat', d.x); else ses('kikir', d.x, { hiz: d.tur == 'gurzcu' ? .82 : 1 }); E.yaz(d.x, d.y + d.boy + 18, '!', [1, .84, .42], 1.3); break; }
      case 'ates': if (o.s.isin) { const c0 = cos(d.aci) * d.yon, s0 = sin(d.aci), X = o.x + c0 * d.isU, Y = o.y + s0 * d.isU; ses('isin', o.x); sars(.25); parilti(o.x, o.y, 260, [1, .4, .2], .4); parilti(X, Y, 260, [1, .4, .2], .4); E.kivilcim(X, Y, -d.yon, 12, [1, .5, .25]); E.duman(X, Y, 4, { b: .9 }); } else { ses('ok', o.x); E.parla(o.x, o.y, 40, [.9, .8, .6], .1); } break;
      case 'saplan': E.kirik(o.x, o.y, 3, 0, TOPRAK, .5); ses('saplan', o.x); break;
      case 'uyari': { const k = kukla(d), b = k.bas || [d.x, d.y + 110], kr = o.s.kirici || o.s.ad == 'hucum' || o.s.isin; E.parla(b[0], b[1] + 6, kr ? 170 : 90, kr ? [1, .22, .1] : [1, .85, .55], .3, 'yildiz'); ses(kr ? 'uyari2' : 'uyari', d.x); if (o.s.ad == 'ok') ses('ger', d.x); if (o.s.ad == 'hucum') ses('kukre', d.x, { v: .6, hiz: 1.25 }); break; }
      case 'duvar': E.duman(o.x, o.y, 8, { b: 1.2 }); E.kirik(o.x, o.y, 12, -d.yon, [.45, .46, .52]); E.yaz(d.x, d.y + d.boy + 10, 'Sersem', [1, .84, .42], .95); sars(.5); ses('patla', o.x, { v: .7 }); break;
      case 'oldu': olum(d, o.yon); E.duman(d.x, d.y + 60, d.s.bey ? 16 : 7, { r: [.26, .06, .09], b: 1.3, yuk: 1.5 }); if (d.s.bey) { ses('kukre', d.x, { hiz: .7 }); sars(.8); for (let i = 0; i < 3; i++) E.halka(d.x, d.y + 90, 240 + i * 130, [1, .5, .25], .4 + i * .12); } else if (d.s.ucar) { E.kivilcim(d.x, d.y + 36, o.yon, 16, [1, .5, .25]); ses('kikir', d.x, { hiz: .6 }); } else ses('kikir', d.x, { hiz: .74 }); S.kam.yak = max(S.kam.yak, .7); break;
      case 'dustu': E.duman(d.x, d.y, d.s.bey ? 12 : 4, { en: d.s.bey ? 80 : 30, b: .9 }); if (d.s.bey) { sars(.7); E.halka(d.x, d.y + 8, 320, [.9, .68, .45], .34, .3); } ses('in', d.x, { v: .7 }); break;
      case 'kor': E.parla(o.x, o.y, 60, KOR, .2); ses('kor', o.x); break;
      case 'sunak': E.halka(o.x, A.yer(o.x) + 90, 260, KOR, .6); ses('sunak', o.x); break;
      case 'diril': { S.kuk.delete(c.id); const k = kukla(c); k.dizT = 1.1; for (const q of cesetler) if (q.kim == c.id) q.t = max(q.t, q.omur - .7); } S.kam.x = c.x; S.kam.kx = c.x; S.kam.y = c.y + 150; E.halka(c.x, c.y + 60, 240, KOR, .6); ses('sunak', c.x); break;
      case 'oyuncuOldu': olum(c, sign(c.vx) || -c.yon); sars(.7); ses('oldum', c.x); break;
      case 'bin': ses('atil', c.x); ses('kisne', c.x, { v: .8 }); E.duman(c.x, c.y, 5, { en: 50 }); break; case 'inis': ses('zipla', c.x); break; case 'atZipla': ses('zipla', c.x); E.duman(c.x, c.y, 5, { en: 60, b: .9 }); break;
      case 'altin': ses('altin', o.x); E.parla(o.x, o.y, 40, [1, .8, .3], .16); break; case 'seviye': E.halka(c.x, c.y + 70, 300, [1, .78, .35], .6); E.halka(c.x, c.y + 8, 260, [1, .7, .3], .5, .26); parilti(c.x, c.y + 100, 520, [1, .8, .45], .7); for (let i = 0; i < 24; i++) E.ekle({ d: 'nokta', x: c.x + ara(-50, 50), y: c.y + ara(0, 60), vx: ara(-30, 30), vy: ara(120, 420), g: 60, s: ara(.6, 1.3), b0: ara(6, 13), b1: 1, r: [1, .75, .3], ek: 1, a: 0 }); if (c == S.benO) S.kam.yak = 1; ses('seviye', c.x); break;
      case 'arenaBas': ses('kapan', S.kam.x); sars(.5); break; case 'dalga': ses('uyari2', S.kam.x); break; case 'arenaBitti': ses('zafer', S.kam.x); break;
    }
  };

  /* ---- çizim ---- */
  const W1 = Z.pak(1, 1, 1, 1), kapan = [];
  const nesCiz = (L, x0, x1, c, e = 0) => { for (const o of L) if (o.x + o.r > x0 && o.x - o.r < x1) Z.parca(o.p, o.x, o.y, 0, o.sx, o.s, o.c || c, e); };
  const isikNokta = (x, y, b, h, r, g, bb) => { const q = ef.D.isik; Z.kutu(efT, x - b, y - h, b * 2, h * 2, q.u0, q.v1, q.u1, q.v0, Z.pak(r, g, bb, 0)); };
  const sisBant = (y, h, par, hiz, a, r = SIS) => { const K = S, u = (K.kx * par + S.zaman * hiz) / 1500; Z.kutu(T.sis, K.kx, y, K.ken, h, u, 1, u + K.ken / 1500, 0, Z.pak(r[0] * a, r[1] * a, r[2] * a, a)); };
  function zemin(x0, x1) { // iç dolgu ve üst kenar şeridi
    const ic = veri.parca.doku[gor.ic], us = veri.parca.doku[gor.ust], TU = T[gor.ust], TI = T[gor.ic], ad = 64, alt = S.ky - 10;
    const c = d => { const k = max(.45, 1 - d * .0012); return Z.pak(k, k, k, 1); };
    const sut = (a, ya, b, yb) => { const z = [0, 90, 230, 520]; for (let i = 0; i < 3; i++) { const u0 = a / ic.en, u1 = b / ic.en, A0 = ya - 14 - z[i], A1 = ya - 14 - z[i + 1], B0 = yb - 14 - z[i], B1 = yb - 14 - z[i + 1]; if (max(A0, B0) < alt) break; Z.dort(TI, a, A1, u0, -A1 / ic.boy, c(z[i + 1]), b, B1, u1, -B1 / ic.boy, c(z[i + 1]), b, B0, u1, -B0 / ic.boy, c(z[i]), a, A0, u0, -A0 / ic.boy, c(z[i])); } if (max(ya, yb) - 534 > alt) { const k = Z.pak(.05, .04, .055, 1), q = ef.D.beyaz, u = (q.u0 + q.u1) / 2, v = (q.v0 + q.v1) / 2; Z.dort(efT, a, alt, u, v, k, b, alt, u, v, k, b, max(alt, yb - 533), u, v, k, a, max(alt, ya - 533), u, v, k); } };
    const L = [], uc = []; for (const p of A.par) { if (p.x1 < x0 - 60 || p.x0 > x1 + 60 || bolge.iskele?.some(q => p.x1 <= q[1] && p.x1 > q[0])) continue; let a = max(p.x0, floor(x0 / ad) * ad); while (a < min(p.x1, x1)) { const b = min(p.x1, (floor(a / ad + 1e-6) + 1) * ad); L.push([a, p.y0 + (a - p.x0) * p.e, b, p.y0 + (b - p.x0) * p.e]); a = b; } }
    for (const q of L) sut(...q);
    // köprü ve iskele ağzı: toprak dümdüz kesilmez, aşağı indikçe yayılan yumuşak bir şev olur
    for (const [a, b] of bolge.iskele || []) for (const [X_, s] of [[a, 1], [b, -1]]) { let X = X_; for (const p of A.par) for (const e of [p.x0, p.x1]) if (abs(e - X_) < 3) X = e; if (X < x0 - 260 || X > x1 + 260) continue; const Y = A.yer(X), D_ = [0, 60, 150, 300, 520]; for (let i = 0; i < 4; i++) { const g = d => 10 + d * .30 + 7 * sin(d * .07), h0 = D_[i], h1 = D_[i + 1], y0 = Y - 14 - h0, y1 = Y - 14 - h1, f = d => { const k = max(.45, 1 - d * .0012); return Z.pak(k, k, k, 1); }, u = x => x / ic.en, v = y => -y / ic.boy, W = 34; const m0 = X + s * g(h0), m1 = X + s * g(h1); Z.dort(TI, X, y1, u(X), v(y1), f(h1), m1, y1, u(m1), v(y1), f(h1), m0, y0, u(m0), v(y0), f(h0), X, y0, u(X), v(y0), f(h0)); Z.dort(TI, m1, y1, u(m1), v(y1), f(h1), m1 + s * W, y1, u(m1 + s * W), v(y1), 0, m0 + s * W, y0, u(m0 + s * W), v(y0), 0, m0, y0, u(m0), v(y0), f(h0)); } uc.push([X, Y, s]); }
    // dik duvarlar: yan yatmış taş kenar
    for (const d of A.duvar) { if (d.x < x0 - 60 || d.x > x1 + 60) continue; const s = d.s, g = 46, vv = 1 - g / us.boy * 1; Z.dort(TU, d.x - s * 7, d.y0 - 30, (d.y0 - 30) / us.en, .30, Z.pak(.42, .42, .5, 1), d.x - s * 7, d.y1 - 2, (d.y1 - 2) / us.en, .30, Z.pak(.72, .72, .82, 1), d.x + s * g, d.y1 - 2, (d.y1 - 2) / us.en, .95, Z.pak(.6, .6, .7, 1), d.x + s * g, d.y0 - 30, (d.y0 - 30) / us.en, .95, Z.pak(.3, .3, .36, 1)); }
    const y1 = us.ust, y0 = us.ust - us.boy, k = Z.pak(1, 1, 1, 1); for (const [a, ya, b, yb] of L) Z.dort(TU, a, ya + y0, a / us.en, .985, k, b, yb + y0, b / us.en, .985, k, b, yb + y1, b / us.en, .012, k, a, ya + y1, a / us.en, .012, k);
    for (const [X, Y, s] of uc) { const B = X + s * 46, u = X / us.en, w = B / us.en; Z.dort(TU, X, Y + y0, u, .985, k, B, Y + y0 - 8, w, .985, 0, B, Y + y1 - 8, w, .012, 0, X, Y + y1, u, .012, k); }
  }
  const alev = (x, y, b, f, a = 1) => { const k = floor(S.zaman * 22 + f) % 32, u = (k % 16) / 16, v = floor(k / 16) / 2, w = 52 * b, h = 104 * b; Z.kutu(T.alev, x - w / 2, y, w, h, u + .002, v + .5, u + .0605, v, Z.pak(a, a, a, a * .55)); };
  const cubuk = (x, y, w, u, g, r) => { const q = ef.D.beyaz, k = (X, Y, W, H, c) => Z.kutu(efT, X, Y, W, H, q.u0, q.v0, q.u1, q.v1, c); k(x - w / 2 - 2.5, y - 2.5, w + 5, 11, Z.pak(.05, .04, .06, 1)); k(x - w / 2, y, w, 6, Z.pak(.20, .14, .16, 1)); if (g > u) k(x - w / 2, y, w * g, 6, Z.pak(.95, .85, .62, 1)); k(x - w / 2, y, w * u, 6, Z.pak(...r, 1)); k(x - w / 2, y + 3.6, w * u, 2, Z.pak(min(1, r[0] * 1.3), r[1] * 1.6, r[2] * 1.6, 1)); };

  S.ciz = (alfa, dt) => {
    S.zaman += dt; const K = S.kam, ben = S.benO = D.oyuncular[S.ben], t = S.zaman; Z.sifirla();
    const ix = c => c.ox0 == null ? c.x : c.ox0 + (c.x - c.ox0) * alfa, iy = c => c.oy0 == null ? c.y : c.oy0 + (c.y - c.oy0) * alfa;
    // kamera
    const bx = ix(ben), by = iy(ben), eng = D.engel; K.on = (K.on || 0) + ((ben.yon * 85 + ben.vx * .16) - (K.on || 0)) * (1 - exp(-dt * 2.2)); let hx = bx + K.on + (S.baslik && S.ar > 1.15 ? 360 : 0); const y0 = by + 128 + (K.boyH - 640) * .16 - (S.konusan != null ? S.ar > 1.15 ? 125 : K.boyH * .25 : 0); K.kx = K.kx ?? hx; K.kx += (hx - K.kx) * (1 - exp(-dt * 7)); K.x = K.kx; const fy = y0 - K.y; K.y += fy * (1 - exp(-dt * (abs(fy) > 120 || ben.yerde ? 5.5 : 2.4)));
    K.yak = max(0, K.yak - dt * 3); K.sar = max(0, K.sar - dt * 2.4); S.kukT = max(0, (S.kukT || 0) - dt); if (S.kukT > 0 && S.kukT < .3) sars(.3);
    const z = 1 - K.yak * K.yak * .035, en = K.en * z, boy = K.boy * z, sa = S.sarsiKapa ? 0 : K.sar * K.sar, sx = (sin(t * 71) + sin(t * 113 + 2)) * 9 * sa, sy = (sin(t * 83 + 1) + sin(t * 127)) * 9 * sa;
    let x0 = K.x - en / 2; const L0 = A.x0 - 90, L1 = A.x1 + 90; if (eng) { const e0 = eng[0] - 120, e1 = eng[1] + 120; if (e1 - e0 > en) x0 = sin_(x0, e0, e1 - en); else x0 = (e0 + e1 - en) / 2; K.eg = min(1, (K.eg || 0) + dt * 1.2); } x0 = sin_(x0, L0, L1 - en); K.gx = K.gx == null || abs(K.gx - x0) > 700 ? x0 : eng || K.eg > 0 ? K.gx + (x0 - K.gx) * (1 - exp(-dt * 6)) : x0; if (!eng) K.eg = max(0, (K.eg || 0) - dt); x0 = K.gx + sx; let ya = K.y - boy * .46 + sy; const x1 = x0 + en; S.kx = x0; S.ky = ya; S.ken = en; S.kboy = boy;
    // kuklalar
    cesetAdim(dt); for (const c of D.oyuncular) { if (c.hal == 'olu') continue; const k = kukla(c); if (c.at) { const b = atK(c.at); if (!c.don || c.don <= 0) b.guncelle(c, dt); k.binek = b; } else k.binek = null; k.uyanik = c.can > 0 && D.dusmanlar.some(d => d.hal != 'olu' && abs(d.x - c.x) < 560); k.guncelle(c, dt, alfa); if (k.adim && c.hal == 'serbest') { ses('adim', c.x); if (S.sev > 0) E.duman(c.x - c.yon * 6, c.y, 1, { b: .5, say: .25 }); } izGuncelle(c, k, ix(c), iy(c), dt); }
    for (const c of D.dusmanlar) { if (c.hal == 'olu' || c.x < x0 - 300 || c.x > x1 + 300) continue; const k = kukla(c); k.guncelle(c, dt, alfa); if (k.kanat) ses('kanat', c.x, { v: .5 }); if (k.adim && c.s.bey) { ses('adim2', c.x); if (c.hal == 'saldir') { sars(.16); E.duman(c.x, c.y, 2, { b: 1 }); } } izGuncelle(c, k, ix(c), iy(c), dt); }
    if (S.kuk.size > 40) { const v = new Set([...D.oyuncular, ...D.dusmanlar].map(c => c.id)); for (const i of S.kuk.keys()) if (!v.has(i)) S.kuk.delete(i); }
    // ortam: kor uçuşları
    if (S.sev > 0) for (const a of alevler) if (a.x > x0 - 50 && a.x < x1 + 50 && Math.random() < dt * (S.sev > 1 ? 7 : 3)) E.ekle({ d: 'nokta', x: a.x + ara(-14, 14), y: a.y + ara(30, 60), vx: ara(-14, 26), vy: ara(40, 120), g: -40, s: ara(.7, 1.7), b0: ara(3, 6), b1: 1, r: KOR, ek: 1, a: 0 });
    E.guncelle(dt, A.yer); for (let i = ani.length - 1; i >= 0; i--) { const q = ani[i]; q.t += dt; q.g = 1 - q.t / q.s; if (q.g <= 0) ani.splice(i, 1); }

    /* 0) ışık haritası: küçük tuvalde, kare başında (ortada hedef değiştirmek telefonda pahalı) */
    Z.gir(isikT, ...(gor.isik || [.47, .47, .50])); Z.kamera(x0, ya, en, boy); { const q = ef.D.beyaz, kr = Z.pak(0, 0, 0, .42), s = 0; Z.dort(efT, x0, ya, q.u0, q.v0, kr, x1, ya, q.u1, q.v0, kr, x1, ya + boy * .30, q.u1, q.v1, s, x0, ya + boy * .30, q.u0, q.v1, s); for (const [a, b] of [[x0, x0 + en * .2], [x1, x1 - en * .2]]) Z.dort(efT, a, ya, q.u0, q.v0, kr, b, ya, q.u1, q.v0, s, b, ya + boy, q.u1, q.v1, s, a, ya + boy, q.u0, q.v1, kr); }
    for (const q of isiklar) if (q.x > x0 - q.r * 1.3 && q.x < x1 + q.r * 1.3) { const k = q.g * kirp(q.f), r = q.r * (1 + .02 * sin(t * 13 + q.f)); isikNokta(q.x, q.y - 14, r * 1.35, r * 1.2, .62 * k, .34 * k, .13 * k); } for (const q of ani) isikNokta(q.x, q.y, q.r, q.r, .55 * q.R[0] * q.g, .55 * q.R[1] * q.g, .55 * q.R[2] * q.g);
    { isikNokta(bx, by + 70, 230, 200, .07, .075, .10); }
    /* 1) gökyüzü ve uzak katlar */
    Z.gir(null, .05, .06, .1); Z.karisim(0); Z.kamera(x0, ya, en, boy);
    manzara(x0, ya, en, boy, t);
        kats.forEach((k, i) => { const kay = x0 * (1 - k.par), yy = k.yalin ? ya * (1 - k.par) * .5 - 60 : ya * (1 - k.par * .8) + k.taban * .5 + (K.boyH - 640) * .1 + (i ? -20 : 40), a = x0 * k.par - 60, b = a + en + 120, e = Z.pak(SIS[0], SIS[1], SIS[2], k.sis), c = Z.pak(...k.renk, 1); Z.kamera(x0 - kay, ya - yy, en, boy); nesCiz(k.L, a, b, c, e); if (k.yalin) { Z.kamera(x0, ya, en, boy); return; } { const q = ef.D.beyaz, h = i ? 160 : 200; const R = SIS.map(v => v * (i ? .50 : .74)), C1 = Z.pak(...R, 1), um = (q.u0 + q.u1) / 2, vm = (q.v0 + q.v1) / 2, y1 = i ? 34 : 60; Z.kutu(efT, a, -h * 2, b - a, h * 2 - 14, um, vm, um, vm, C1); Z.dort(efT, a, -14, um, vm, C1, b, -14, um, vm, C1, b, y1, um, vm, 0, a, y1, um, vm, 0); } Z.kamera(x0, ya, en, boy); if (S.sev > 0 || !i) sisBant(yy - (i ? 90 : 110), i ? 170 : 200, k.par * .8, 11 + i * 9, i ? .30 : .45); });

    /* 2) oyun alanı */
    const son = min(x1, 1e9); nesCiz(nes.arka, x0, son, W1);
    nesCiz(zem, x0, x1, W1); zemin(x0, x1); nesCiz(nes.uz, x0, x1, W1);
    // gölgeler
    const gol = (c, r) => { const X = c.k ? c.x : ix(c), Y = c.k ? c.y - 14 : iy(c), g = A.alt(X, Y + 8, false); if (!g) return; const h = Y - g.y, k = max(0, 1 - h / 320) * .62; if (k <= 0) return; const q = ef.D.isik, w = r * (1 + h * .001); Z.kutu(efT, X - w * 1.35, g.y - w * .26 - 3, w * 2.7, w * .52, q.u0, q.v1, q.u1, q.v0, Z.pak(0, 0, 0, k)); };
    for (const c of D.dusmanlar) if (c.hal != 'olu') gol(c, kukla(c).i.golge); for (const c of cesetler) gol(c, (c.k.i.golge * .5 + 24) * c.saydam); for (const c of D.oyuncular) if (c.hal != 'olu') gol(c, c.at ? 105 : 36); for (const c of D.atlar) if (!c.sahip) gol(c, 105); for (const c of D.kisiler) gol(c, 44);

    /* 3) ışık haritası sahneye çarpılır */
    Z.kamera(0, 0, 1, 1); Z.karisim(1); Z.kutu(isikT, 0, 0, 1, 1, 0, 0, 1, 1, W1); Z.karisim(0); Z.kamera(x0, ya, en, boy);

    /* 4) alevler ve parıltılar */
    for (const a of alevler) if (a.x > x0 - 60 && a.x < x1 + 60) { alev(a.x - 9 * a.b, a.y - 2, a.b * .82, a.f + 9); alev(a.x + 10 * a.b, a.y - 2, a.b * .72, a.f + 19); alev(a.x, a.y - 4, a.b, a.f); } for (const q of isiklar) if (q.x > x0 - 200 && q.x < x1 + 200) { const k = kirp(q.f) * q.g; isikNokta(q.x, q.y, 110, 110, .20 * k, .09 * k, .03 * k); isikNokta(q.x, q.y, 250, 210, .09 * k, .045 * k, .015 * k); }
    if (S.sev > 0) sisBant(ya + boy * .02 + (120 - ya) * .2, 230, .9, 16, .26);

    /* 5) karakterler */
    Z.ayIsigi(...(gor.ay || [[.62, .70, .92], [.34, .44, .72]])); kisiler(x0, x1, dt, ben); for (const c of D.atlar) if (!c.sahip && c.x > x0 - 200 && c.x < x1 + 200) { const k = atK(c); k.guncelle(c, dt); k.ciz(Z, ix(c), iy(c), isikBul(ix(c), iy(c) + 80)); }
    for (const q of cesetler) if (q.x > x0 - 220 && q.x < x1 + 220) q.ciz(Z, isikBul(q.x, q.y + 30), dt);
    for (const c of D.dusmanlar) if (c.hal != 'olu') karakter(c, ix(c), iy(c), dt); oklar(alfa);
    for (const c of D.oyuncular) { if (c.hal == 'olu') continue; const k = kukla(c), X = ix(c), Y = iy(c), I = isikBul(X, Y + 70); if (c.hal == 'golge' && c.t < .11) continue; const sl_ = c.s.saldiri[c.hal], yk = k.i.yay && (sl_?.mermi || sl_?.yagmur) ? sl_.vur[0] : 0; k.gerik = yk && c.t < yk ? sin_((c.t - yk * .12) / (yk * .5), 0, 1) : 0; const ya_ = c.korunma > 0 && c.hal == 'serbest' && c.can > 0 && c.korunma < 1.9 && floor(t * 16) % 2 ? .62 : 1; if (c.at) { const b = k.binek || atK(c.at); if (b.adim) { ses('nal', X); if (S.sev > 0 && abs(c.vx) > 300) E.duman(X - c.yon * 50, Y, 1, { vx: -c.yon * 60, b: .8, say: .3 }); } b.ciz(Z, X, Y, I, ya_); k.pelerin(Z, X, Y, dt, I, 60 * sin(t * .7) - 40, true, ya_, Y + b.eyer[1] - 6); k.ciz(Z, X, Y, I, { bin: 1, a: ya_ }); continue; } k.geri = max(0, (k.geri || 0) - dt * 6); const xx = X - c.yon * k.geri * 7; k.pelerin(Z, xx, Y, c.don > 0 ? 0 : dt, I, 60 * sin(t * .7) - 40, true, ya_); k.ciz(Z, xx, Y, I, { kalkan: k.i.kalkan && (c.hal == 'kalkan' || c.hal == 'atil' || k.i.yay && yk), a: ya_ }); if (k.gerik > .05 && k.kirisM) { const [mx, my] = k.kirisM, el = k.dunya(k.J.kA[2], k.J.kA[3] + 3, xx, Y, k.p, []), a = Math.atan2(el[1] - my, el[0] - mx); ok(mx + cos(a) * 30, my + sin(a) * 30, a, 1, 1); }
      const oR = ozR(c); if (c.s.kalkan?.her) { k.kure = sin_((k.kure || 0) + (c.hal == 'kalkan' ? dt * 7 : -dt * 6), 0, 1); if (k.kure > 0) { const u = k.kure * (.5 + .5 * c.dayan / c.s.kalkan.dayan), b = 176 * (.8 + .2 * k.kure) * (1 + .015 * sin(t * 9)), q = ef.D.halka; Z.kutu(efT, X - b / 2, Y + 70 - b / 2, b, b, q.u0, q.v1, q.u1, q.v0, Z.pak(.42 * u, .62 * u, .95 * u, 0)); isikNokta(X, Y + 70, b * .62, b * .62, .10 * u, .17 * u, .32 * u); isikNokta(X - 26, Y + 104, 34, 26, .25 * u, .32 * u, .42 * u); } }
      if (c.ofke > 0) { const u = min(1, c.ofke) * (.8 + .2 * sin(t * 13)); isikNokta(X, Y + 74, 84, 104, .19 * u, .05 * u, .02 * u); if (S.sev > 0 && Math.random() < dt * 16) E.ekle({ d: 'nokta', x: X + ara(-30, 30), y: Y + ara(10, 90), vx: ara(-20, 20), vy: ara(60, 180), g: -40, s: ara(.4, .8), b0: ara(5, 10), b1: 1, r: [1, .4, .15], ek: 1 }); }
      if (c.keskin > 0) { const u = min(1, c.keskin * 2), n = k.izNokta(k.p, xx, Y); isikNokta(n[2], n[3], 40 * u, 40 * u, .5 * u, .12 * u, .10 * u); }
      if (k.i.isik) { const n = k.izNokta(k.p, xx, Y), u = .22 + .05 * sin(t * 3); isikNokta(n[2], n[3], 46, 46, .45 * u, .68 * u, 1.0 * u); }
      if (c.hal == 'ozel') { const u = c.t < .42 ? c.t / .42 : max(0, 1 - (c.t - .42) * 2), n = k.izNokta(k.p, xx, Y); isikNokta(n[2], n[3], 130 * u, 130 * u, .5 * u * oR[0], .42 * u * oR[1], .32 * u * oR[2]); isikNokta((n[0] + n[2]) / 2, (n[1] + n[3]) / 2, 60 * u, 80 * u, .6 * u * oR[0], .6 * u * oR[1], .6 * u * oR[2]); } else if (c.enerji >= 100) { const n = k.izNokta(k.p, xx, Y), u = .5 + .15 * sin(t * 6); isikNokta((n[0] + n[2]) / 2, (n[1] + n[3]) / 2, 62, 62, .5 * u * oR[0], .4 * u * oR[1], .28 * u * oR[2]); } }
    for (const k of S.kuk.values()) if (k.izL.length > 1) E.iz(k.izL, k.i.ana ? (k.ozelIz && k.tur == 'savasci' ? [1, .55, .2] : k.i.iz) : [.95, .74, .55], k.i.ana ? .95 : .7);
    buyuCiz(dt);
    for (const q of D.korlar) if (q.tur == 'altin') { const e = abs(cos(t * 6 + q.id * 1.7)), n = ef.D.nokta, w = 2.5 + 5.5 * e, m = (n.u0 + n.u1) / 2, mv = (n.v0 + n.v1) / 2; Z.kutu(efT, q.x - w - 5, q.y - 13, w * 2 + 10, 26, n.u0, n.v1, n.u1, n.v0, Z.pak(.42, .25, .05, .55)); Z.kutu(efT, q.x - w, q.y - 8, w * 2, 16, n.u0, n.v1, n.u1, n.v0, Z.pak(1, .78, .28, 1)); isikNokta(q.x, q.y, 24, 24, .22 + .2 * e, .15 + .12 * e, .03); } else { const u = .8 + .2 * sin(t * 12 + q.id); isikNokta(q.x, q.y, 34, 34, .7 * u, .33 * u, .08 * u); const n = ef.D.nokta; Z.kutu(efT, q.x - 8, q.y - 8, 16, 16, n.u0, n.v1, n.u1, n.v0, Z.pak(1, .82, .5, .3)); }
    E.ciz(x0, x1);
    // arena sisi
    if (D.arena) { const a = D.arena, u = S.engU = sin_((S.engU || 0) + (D.engel ? dt * 1.6 : -dt * 1.2), 0, 1); if (u > 0) for (const [X, s] of [[a.x0, -1], [a.x1, 1]]) { const Y = A.yer(X); for (let i = 0; i < 7; i++) { const q = ef.D[i % 2 ? 'duman1' : 'duman0'], w = 150 + 30 * sin(t * .8 + i), y = Y + i * 72 - 20, ww = X + s * 46 + sin(t * .9 + i * 1.7) * 16; E.dort(q, ww, y, w, w, t * .25 * (i % 2 ? 1 : -1) + i, Z.pak(...SIS.map(v => v * .62 * u), .62 * u)); } isikNokta(X + s * 20, Y + 150, 60, 330, .10 * u, .12 * u, .16 * u); } }
    // can çubukları
    for (const c of D.dusmanlar) if (!c.s.bey && c.hal != 'olu' && c.can < c.canEn) { const k = kukla(c); k.g = k.g == null ? 1 : max(c.can / c.canEn, k.g - (c.vurT > 0 ? 0 : dt * .9)); cubuk(ix(c), iy(c) + c.boy + 26, 62, c.can / c.canEn, k.g, [.74, .13, .12]); if (c.hal == 'sersem') for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.09, b = k.bas; if (b) E.dort(ef.D.yildiz, b[0] + cos(a) * 26, b[1] + 34 + sin(a) * 7, 22, 22, a, Z.pak(1, .85, .4, 0)); } }
    for (const c of D.oyuncular) if (c.s.kalkan && c.dayan < c.s.kalkan.dayan - 1 && c.can > 0) cubuk(ix(c), iy(c) + 162, 58, c.dayan / c.s.kalkan.dayan, 0, [.55, .62, .74]);
    E.yazilar();

    /* 6) öndeki süsler */
    const on = Z.pak(.46, .47, .56, 1); nesCiz(nes.on, x0, x1, on);
    if (S.sev > 0) { const p = 1.35, kay = x0 * (p - 1); Z.kamera(x0 + kay, ya * 1.12, en, boy); nesCiz(nes.yakin, x0 + kay, x1 + kay, Z.pak(.045, .045, .07, 1)); Z.kamera(x0, ya, en, boy); }
    if (S.yaraT > 0) { S.yaraT = max(0, S.yaraT - dt * 2.4); } const caz = ben.can / ben.canEn < .3 && ben.can > 0 ? .3 + .12 * sin(t * 5) : 0, kr = max(S.yaraT * .5, caz); if (kr > .01) { Z.kamera(0, 0, 1, 1); const q = ef.D.beyaz, a = Z.pak(.5 * kr, .03 * kr, .03 * kr, kr), s = 0; for (const [X, Y] of [[0, .22], [1, .78]]) Z.dort(efT, X, 0, q.u0, q.v0, a, Y, 0, q.u1, q.v0, s, Y, 1, q.u1, q.v1, s, X, 1, q.u0, q.v1, a); }
    Z.yolla(); S.cizim = Z.cagri;
  };
  const atK = c => { let k = S.kuk.get(c.id); if (!k) { k = new At(P); k.izL = []; S.kuk.set(c.id, k); } return k; };
  /* ölen: kukla uzuvları serbest kalmış cesede dönüşür; mantık onu çoktan bırakmıştır */
  function olum(c, yon) {
    const k = S.kuk.get(c.id); if (!k || k.ceset) return; S.kuk.delete(c.id); k.izL.length = 0; const x = k.oX ?? c.x, y = k.oY ?? c.y, V = { vx: c.vx, vy: c.vy, yon, omur: c.oyuncu ? 9 : c.s.bey ? 5 : 3.4 }; if (abs(V.vx) < 120) V.vx = yon * 170; const q = c.s.ucar ? new CesetGoz(k, x, y, A, V) : new Ceset(k, x, y, A, V); q.kim = c.id; q.don = c.don; q.kar = c; cesetler.push(q);
    const en = TEL || S.sev < 2 ? 5 : 9; for (let i = 0; i < cesetler.length - en; i++) cesetler[i].t = max(cesetler[i].t, cesetler[i].omur - .5);
  }
  function cesetAdim(dt) { for (let i = cesetler.length - 1; i >= 0; i--) { const q = cesetler[i]; if (q.kar && q.kar.don > 0 && q.t < .3) continue; const c0 = q.carp; q.adim(dt); if (!c0 && q.carp) { const g = min(1, q.carp / 700); E.duman(q.x, q.y - 12, q.agir ? 9 : 4, { en: q.agir ? 70 : 34, b: .85 }); ses('in', q.x, { v: .35 + .5 * g }); if (q.agir) sars(.5); } if (q.t >= q.omur) cesetler.splice(i, 1); } }
  /* boyanmış manzara: bütün resim yavaş kayar, güneş ve deniz ışıldar */
  function manzara(x0, ya, en, boy, t) {
    const g = veri.parca.doku[gor.gok], o = max(1, en * 1.12 / g.en, boy * .84 / g.boy, S.ar < 1.15 ? (S.kam.boyH * 1.02 - 150) / (g.boy - g.yer) : 0), w = g.en * o, h = g.boy * o, u = sin_((x0 - A.x0 + 90) / max(1, A.x1 - A.x0 + 180 - en), 0, 1), X = x0 - (w - en) * u, y = -g.yer * o + (ya + 187) * .8, q = ef.D.beyaz, um = (q.u0 + q.u1) / 2, vm = (q.v0 + q.v1) / 2, a = Z.pak(.27, .25, .30, 1);
    if (ya + boy > y + h - 50) Z.dort(efT, x0, y + h * .6, um, vm, a, x0 + en, y + h * .6, um, vm, a, x0 + en, ya + boy, um, vm, a, x0, ya + boy, um, vm, a); if (ya < y + 60) Z.kutu(efT, x0, ya, en, y + 60 - ya, um, vm, um, vm, Z.pak(.16, .12, .12, 1)); Z.kutu(T[gor.gok], X, y, w, h, 0, 1, 1, 0, W1);
    if (ya + boy > y + h - 60) Z.dort(efT, x0, y + h - 90, um, vm, 0, x0 + en, y + h - 90, um, vm, 0, x0 + en, y + h, um, vm, a, x0, y + h, um, vm, a);
    if (gor.gunes) { const S0 = X + 348 * 1.42 * o, S1 = y + (640 - 345) * 1.42 * o; if (S0 > x0 - 400) { const n = .5 + .5 * sin(t * .7); isikNokta(S0, S1, 300, 220, .30 + .04 * n, .15 + .02 * n, .04); isikNokta(S0, S1, 90, 80, .5, .34, .14); if (S.sev > 0) for (let i = 0; i < 14; i++) { const f = i * 2.39, k = max(0, sin(t * (1.6 + i % 5 * .4) + f * 3)) ** 3, d = (i * .618) % 1, yy = S1 - 62 - d * 150, xx = S0 + sin(f * 5) * (26 + d * 95); isikNokta(xx, yy, 16 + 16 * d, 3 + 2 * d, .9 * k, .6 * k, .25 * k); } } }
  }
  /* kasaba halkı: duruşlar arasında yumuşak geçiş, nefes alma, görev işareti */
  function kisiler(x0, x1, dt, ben) {
    for (const c of D.kisiler) {
      if (c.x < x0 - 200 || c.x > x1 + 200) continue; const yakin = abs(ben.x - c.x) < 230, ko = S.konusan == c.id, d = ko ? S.konusDurus || 'r_ac' : yakin && (c.yk = (c.yk || 0) + dt) < 2.2 ? 'r_ac' : 'r_kol'; if (!yakin) c.yk = 0; if (d != c.dr) { c.er = c.dr; c.dr = d; c.g = c.er ? 0 : 1; } c.g = min(1, c.g + dt * 7); if (yakin || ko) c.yon = ben.x < c.x ? -1 : 1;
      const I = isikBul(c.x, c.y + 80), n = sin(S.zaman * 1.9), sy = 1 + n * .006, koy = (ad, a) => { const y = ad == 'r_isaret' ? -c.yon : c.yon, k = a * 1.16; Z.parca(P[ad], c.x, c.y - 2, 0, y * (1 - n * .003), sy, Z.pak(min(1, I.c[0] * 1.16) * a, min(1, I.c[1] * 1.16) * a, min(1, I.c[2] * 1.16) * a, a), 0); };
      if (c.g < 1) koy(c.er, 1); koy(c.dr, c.g);
      const G = veri.gorevler?.[ben.gorev.no]; if (!ko && G && ben.gorev.hal != 'aktif' && P.unlem) { const y = c.y + 206 + 5 * sin(S.zaman * 3), t = ben.gorev.hal == 'tamam' ? 1.12 + .08 * sin(S.zaman * 6) : 1; isikNokta(c.x, y, 70, 70, .30, .20, .05); Z.parca(P.unlem, c.x, y, 0, t, t, W1, 0); }
    }
  }
  function karakter(c, X, Y, dt) {
    const k = kukla(c), I = isikBul(X, Y + c.boy * .5), a = 1, xx = X + (c.don > 0 ? sin(S.zaman * 90) * 3 : 0), sl = c.hal == 'saldir' && c.sal; if (k.i.pelerin) k.pelerin(Z, xx, Y, c.don > 0 ? 0 : dt, I, 40 * sin(S.zaman * .8), true, a); k.ciz(Z, xx, Y, I, { a });
    if (sl && sl.ad == 'ok' && c.t > .3 && c.t < sl.vur[0]) { const u = min(1, (c.t - .3) / .35), n = k.dunya(k.J.kA[2] - 26 * u + 22, k.J.kA[3] + 1, xx, Y, k.p, []); ok(n[0], n[1], c.yon > 0 ? 0 : PI, 1); }
    if (c.s.ucar) { const [bx, by] = k.bas, u = k.kiz; isikNokta(bx, by, 46 + 30 * u, 46 + 30 * u, .42 + .5 * u, .13 + .10 * u, .05); if (sl && sl.isin) isin(c, sl, bx, by); } else if (k.bas && c.s.bey) isikNokta(k.bas[0] + 6 * c.yon, k.bas[1] + 4, 24, 20, .4, .16, .05);
  }
  // ışın: önce ince kızıl nişan çizgisi, sonra parlak huzme
  function isin(c, s, x, y) {
    const a = c.aci || 0, L = c.isU && c.t >= s.vur[0] ? c.isU : s.isin, dx = cos(a) * c.yon, dy = sin(a), b = ef.D.beyaz, g = ef.D.isik, ac = Math.atan2(dy, dx), k = (q, w, h, r, u, v) => E.dort(q, x + dx * w / 2, y + dy * w / 2, w, h, ac, Z.pak(r, u, v, 0));
    if (c.t < s.vur[0]) { const u = sin_((c.t - .3) / (s.vur[0] - .3), 0, 1); if (u > 0) k(b, L, 1.5 + u, .5 * u, .10 * u, .05 * u); }
    else if (c.t < s.vur[1] + .12) { const u = c.t < s.vur[1] ? min(1, (c.t - s.vur[0]) / .05) : 1 - (c.t - s.vur[1]) / .12, t = 1 + .18 * sin(S.zaman * 70); k(g, L * 1.12, 120 * u * t, .75 * u, .20 * u, .06 * u); k(b, L, 15 * u * t, .85 * u, .25 * u, .08 * u); k(b, L, 6 * u * t, .9 * u, .75 * u, .5 * u); const X = x + dx * L, Y = y + dy * L; isikNokta(X, Y, 80 * t, 60 * t, .9 * u, .4 * u, .15 * u); isikNokta(x, y, 60 * t, 60 * t, .9 * u, .4 * u, .15 * u); if (S.sev > 0 && Math.random() < .5) E.kivilcim(X, Y, -c.yon, 1, [1, .5, .25]); }
  }
  // büyü ışıkları: yıldırım çizgisi ve yerden yükselen ışık sütunu
  function buyuCiz(dt) {
    const b = ef.D.beyaz, g = ef.D.isik;
    for (let i = yildirimlar.length - 1; i >= 0; i--) { const q = yildirimlar[i]; q.t += dt; const u = max(0, 1 - q.t / .24); if (!u) { yildirimlar.splice(i, 1); continue; } const ti = u * (.75 + .25 * sin(q.t * 160)), cz = (A, B, w, k) => { const dx = B[0] - A[0], dy = B[1] - A[1], L = hypot(dx, dy), a = Math.atan2(dy, dx), x = (A[0] + B[0]) / 2, y = (A[1] + B[1]) / 2; E.dort(g, x, y, L * 1.5, 70 * w, a, Z.pak(.14 * ti * k, .26 * ti * k, .5 * ti * k, 0)); E.dort(b, x, y, L + 4, 7 * w * u, a, Z.pak(.38 * ti * k, .58 * ti * k, .95 * ti * k, 0)); E.dort(b, x, y, L + 2, 2.6 * w * u, a, Z.pak(.9 * ti * k, .95 * ti * k, ti * k, 0)); };
      for (let j = 1; j < q.L.length; j++) cz(q.L[j - 1], q.L[j], 1, 1); let p = q.d; for (let j = 0; j < 3; j++) { const n = [p[0] + q.a * (46 - j * 8) + 10 * sin(j * 9), p[1] - 44]; cz(p, n, .55, .6); p = n; } }
    for (let i = sutunlar.length - 1; i >= 0; i--) { const q = sutunlar[i]; q.t += dt; const u = q.t / q.s; if (u >= 1) { sutunlar.splice(i, 1); continue; } const a = min(1, u * 8) * (1 - u) ** 1.2, h = q.h * min(1, .4 + u * 5), w = q.w * (1 - u * .35); isikNokta(q.x, q.y + h * .42, w * 1.5, h * .8, .42 * a * q.r[0], .42 * a * q.r[1], .42 * a * q.r[2]); isikNokta(q.x, q.y + h * .40, w * .6, h * .72, .55 * a * q.r[0], .55 * a * q.r[1], .55 * a * q.r[2]); isikNokta(q.x, q.y + h * .36, w * .24, h * .62, .7 * a, .7 * a, .7 * a); isikNokta(q.x, q.y + 6, w * 2.1, 24, .5 * a * q.r[0], .5 * a * q.r[1], .5 * a * q.r[2]); }
  }
  function buyuTopu(m, x, y, dt) { const B = m.tur == 'ates' ? 1.9 : 1, r = RENK[m.tur], a = Math.atan2(m.vy, m.vx), c = cos(a), n = sin(a), ti = 1 + .10 * sin(S.zaman * 40 + m.id); E.dort(ef.D.isik, x - c * 34 * B, y - n * 34 * B, 130 * B, 30 * B, a, Z.pak(.32 * r[0], .32 * r[1], .32 * r[2], 0)); isikNokta(x, y, 46 * B * ti, 46 * B * ti, .55 * r[0], .55 * r[1], .55 * r[2]); isikNokta(x, y, 20 * B, 20 * B, .8 * r[0], .8 * r[1], .8 * r[2]); const q = ef.D.nokta, w = 8.5 * B * ti; Z.kutu(efT, x - w, y - w, w * 2, w * 2, q.u0, q.v1, q.u1, q.v0, Z.pak(.86, .94, 1, .5)); E.dort(ef.D.yildiz, x, y, 44 * B, 44 * B, S.zaman * 7 + m.id, Z.pak(.3 * r[0], .3 * r[1], .3 * r[2], 0)); if (S.sev > 0 && Math.random() < .5) E.ekle({ d: 'nokta', x: x + ara(-6, 6), y: y + ara(-6, 6), vx: ara(-30, 30), vy: ara(-30, 30), g: 0, s: ara(.2, .42), b0: ara(5, 10) * B, b1: 1, r, ek: 1 }); }
  // tek ok: gövde, demir uç, tüy
  function ok(x, y, a, al = 1, dost) {
    const b = ef.D.beyaz, q = ef.D.kivilcim, c = cos(a), n = sin(a), p = (d, w, h, r, g, m, t = b) => E.dort(t, x + c * d, y + n * d, w, h, a, Z.pak(r * al, g * al, m * al, al)); p(-8, 48, 4.4, .05, .04, .04); p(-8, 47, 2.4, .46, .33, .21); p(17, 16, 9, .62, .63, .68, q); const t = dost ? [.62, .66, .50] : [.42, .10, .10]; p(-28, 11, 8, ...t); p(-28, 11, 2, t[0] * .5, t[1] * .5, t[2] * .5);
  }
  function oklar(alfa) { for (const m of D.mermiler) { const x = m.ox0 == null ? m.x : m.ox0 + (m.x - m.ox0) * alfa, y = m.oy0 == null ? m.y : m.oy0 + (m.y - m.oy0) * alfa; if (m.tur && m.tur != 'ok' && !m.sap) { buyuTopu(m, x, y); continue; } if (!m.sap) { m.aci = Math.atan2(m.vy, m.vx); const w = m.dost ? 150 : 90, c = cos(m.aci), n = sin(m.aci); E.dort(ef.D.isik, x - c * w * .5, y - n * w * .5, w, 9, m.aci, m.dost ? Z.pak(.9, .65, .3, 0) : Z.pak(.34, .30, .26, 0)); } ok(x, y, m.aci || 0, m.sap ? sin_((1.6 - m.t) * 3, 0, 1) : 1, m.dost != null && !m.d); } }
  // kılıç izi: vuruş anında ara duruşlar da hesaplanır, kavis pürüzsüz olur
  function izGuncelle(c, k, X, Y, dt) {
    const L = k.izL; for (const q of L) q[4] += dt; while (L.length && L[0][4] > .17) L.shift(); let v = false; k.ozelIz = c.hal == 'ozel' || c.hal == 'dalisHava'; const uz = k.i.uzEl?.includes(c.hal);
    if (c.oyuncu) { const s = c.s.saldiri[c.hal]; v = s && !s.mermi && !s.yagmur && !s.yildirim && c.hal != 'kukre' && c.t > s.vur[0] - .05 && c.t < s.vur[1] + .07 || c.hal == 'dalisHava' && c.t > .1; } else if (c.hal == 'saldir') { const s = c.sal; v = c.t > s.vur[0] - .06 && c.t < s.vur[1] + .05 && s.ad != 'hucum' && !s.mermi && !c.s.ucar; }
    if (v && c.don <= 0) { if (!k.onceP) k.onceP = Float32Array.from(k.p); const b = k.onceP, a = k.araP || (k.araP = new Float32Array(b.length)), n = 4; for (let i = 1; i <= n; i++) { const u = i / n; for (let j = 0; j < a.length; j++) a[j] = b[j] + (k.p[j] - b[j]) * u; const q = k.izNokta(a, X + (k.oX == null ? 0 : (k.oX - X) * (1 - u)), Y + (k.oY == null ? 0 : (k.oY - Y) * (1 - u)), uz); q[4] = dt * (1 - u); L.push(q); } while (L.length > 44) L.shift(); }
    (k.onceP || (k.onceP = new Float32Array(k.p.length))).set(k.p); k.oX = X; k.oY = Y;
  }
  return S;
}
