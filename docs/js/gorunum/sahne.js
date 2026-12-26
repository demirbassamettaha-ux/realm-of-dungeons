/* SAHNE: bölgeyi, karakterleri ve efektleri çizer. Mantığı yalnız okur; olay listesini görüntü, sarsıntı ve sese çevirir. */
import { cizici } from '../cizici.js?v=62e0e1e75c';
import { Kukla } from './kukla.js?v=62e0e1e75c';
import { Efekt, efektDokusu, yaziDokusu, ara } from './efekt.js?v=62e0e1e75c';
const { max, min, abs, sin, cos, floor, ceil, PI, exp, hypot, sign } = Math, sin_ = (v, a, b) => v < a ? a : v > b ? b : v;
const resim = u => new Promise((r, h) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => 0) : Promise.resolve()).then(() => r(i)); i.onerror = () => h(Error(u)); i.src = u; });
const TEL = matchMedia('(pointer:coarse)').matches;
const SIS = [.235, .25, .36];

export async function sahneKur(tuval, veri, bolge, SES, ilerle = () => { }) {
  const Z = cizici(tuval); if (!Z) return null;
  const AD = ['kar', 'karn', 'dun0', 'dun1', 'zemin_ust', 'zemin_ic', 'gok', 'dag', 'sis', 'alev', 'duman']; let n = 0; const R = Object.fromEntries(await Promise.all(AD.map(async a => { const i = await resim(`g/${a}.webp${new URL(import.meta.url).search}`); ilerle(++n / AD.length); return [a, i]; })));
  const T = {}; for (const a of ['kar', 'dun0', 'dun1', 'zemin_ust', 'zemin_ic', 'gok', 'dag', 'sis', 'alev']) T[a] = Z.doku(R[a], { tekrar: /zemin|dag|sis/.test(a), mip: /dun|zemin|kar$/.test(a) }); T.kar.n = Z.doku(R.karn, { duz: 1, mip: 1 }).t;
  const P = {}; for (const k in veri.parca.p) { const [d, x, y, w, h, x0, y1, z] = veri.parca.p[k], t = T[d]; P[k] = { d: t, u0: x / t.w, v0: y / t.h, u1: (x + w) / t.w, v1: (y + h) / t.h, x0, x1: x0 + w / z, y1, y0: y1 - h / z }; }
  const ef = efektDokusu(R.duman), yz = yaziDokusu(), efT = Z.doku(ef.c), yzT = Z.doku(yz.c, { mip: 1 }), E = new Efekt(Z, efT, ef.D, yzT, yz.G); if (TEL) E.enCok = 150;
  const S = { Z, E, T, P, kam: { x: bolge.dogus, y: 200, boy: 660, en: 1170, sar: 0, yak: 0 }, kuk: new Map(), zaman: 0, sev: 2, olcek: 1, ar: 1, ben: 0, cizim: 0 };
  let D = null, isikT = null, A = null; const isiklar = [], alevler = [];
  // nesneler: yer yüksekliği ve ışık kaynakları baştan bulunur
  const nes = { arka: [], on: [], yakin: [] }, kats = [];
  S.bagla = dunya => {
    D = dunya; A = D.A; S.D = D; for (const k in nes) nes[k].length = 0; isiklar.length = alevler.length = kats.length = 0; S.kuk.clear();
    for (const q of bolge.nesne) { const p = P[q.ad], s = q.s || 1, y = (q.y ?? (q.k == 'yakin' ? 0 : A.yer(q.x))) + (q.dy || 0), o = { p, x: q.x, y, s, sx: q.ters ? -s : s, r: max(-p.x0, p.x1) * s, ad: q.ad }; nes[q.k || 'arka'].push(o);
      if (q.ad == 'mesale') { isiklar.push({ x: q.x, y: y + 118, r: 300, g: 1, f: q.x }); alevler.push({ x: q.x, y: y + 98, b: 1, f: q.x }); } if (q.ad == 'sunak') { isiklar.push({ x: q.x, y: y + 100, r: 340, g: 1.05, f: q.x }); alevler.push({ x: q.x, y: y + 74, b: 1.25, f: q.x * 3, sunak: 1 }); } if (q.ad == 'kandil') isiklar.push({ x: q.x, y: y - 92, r: 210, g: .75, f: q.x }); if (q.ad == 'kapi') isiklar.push({ x: q.x, y: y + 316, r: 130, g: .5, f: q.x }); }
    for (const p of bolge.platform) nes.arka.push({ p: P[p.tur], x: p.x, y: p.y, s: 1, sx: 1, r: 110, plat: 1 });
    for (const k of bolge.arka) kats.push({ ...k, L: k.nesne.map(([ad, x, s, t]) => ({ p: P[ad], x, s, sx: t ? -s : s, r: max(-P[ad].x0, P[ad].x1) * s })) });
  };
  S.boyut = () => { // yüzey boyu: telefonda sınırlı, yavaşsa ölçek iner
    const w = innerWidth, h = innerHeight, dpr = devicePixelRatio || 1, kisa = min(w, h) * dpr, hed = [540, 640, TEL ? 720 : 1080, TEL ? 900 : 1440][S.sev], o = min(1, hed / kisa) * dpr * S.olcek; const W = max(2, floor(w * o)), H = max(2, floor(h * o));
    if (tuval.width != W || tuval.height != H) { tuval.width = W; tuval.height = H; } S.ar = w / h; const boy = S.ar < 1.15 ? 780 / S.ar * 1.0 : 640; S.kam.boyH = min(boy, 1500); S.kam.boy = S.kam.boyH; S.kam.en = S.kam.boy * S.ar;
    const lw = S.sev > 1 ? 160 : 112, lh = max(24, floor(lw / S.ar)); if (!isikT || isikT.w != lw || isikT.h != lh) { if (isikT) Z.sil(isikT); isikT = Z.hedef(lw, lh); }
  };
  S.dunyadan = (x, y) => [(x - S.kx) / S.ken * innerWidth, innerHeight - (y - S.ky) / S.kboy * innerHeight];
  const kukla = c => { let k = S.kuk.get(c.id); if (!k) { k = new Kukla(c.oyuncu ? c.sinif : c.tur, P); k.yon = c.yon; S.kuk.set(c.id, k); } return k; };

  /* ---- ışık ---- */
  const kirp = (f, h) => .88 + .08 * sin(S.zaman * 9 + f) + .06 * sin(S.zaman * 23.7 + f * 2.1), IK = { c: [0, 0, 0], lx: 0, ly: 0, m: 0 };
  const ani = []; // vuruş parlamaları: kısa süreli ışık
  const isikBul = (x, y) => { let r = 0, g = 0, b = 0, lx = 0, ly = 0; const ek = (q, R0, G0, B0) => { const dx = q.x - x, dy = q.y - y, d = hypot(dx, dy); if (d > q.r * 1.25) return; const u = 1 - d / (q.r * 1.25), w = u * u * q.g * (q.sab ? 1 : kirp(q.f)); r += R0 * w; g += G0 * w; b += B0 * w; const n = max(d, 40); lx += dx / n * w; ly += dy / n * w; }; for (const q of isiklar) ek(q, 1.5, .78, .32); for (const q of ani) ek(q, q.R[0], q.R[1], q.R[2]); const n = hypot(lx, ly) || 1; IK.lx = lx / n * .85; IK.ly = ly / n * .85; IK.m = Z.pak(min(1, r), min(1, g), min(1, b), 1); const o = min(.35, r * .22); IK.c[0] = .40 + o; IK.c[1] = .41 + o * .6; IK.c[2] = .54 + o * .3; return IK; };

  /* ---- olaylar ---- */
  const sars = (g) => { S.kam.sar = min(1, max(S.kam.sar, g)); };
  const ses = (ad, x, o) => SES.cal(ad, sin_((x - S.kam.x) / (S.kam.en * .6), -1, 1), o);
  const parilti = (x, y, r, R, s) => { ani.push({ x, y, r, g: 1, R, t: 0, s, sab: 1, f: 0 }); };
  const KEMIK = [.78, .72, .58], KAN = [.42, .10, .12], TOPRAK = [.30, .23, .20], KOR = [1, .55, .18], AY = [.7, .82, 1];
  S.olay = o => {
    const c = o.c, d = o.d;
    switch (o.t) {
      case 'vurus': { const k = kukla(d), ke = d.tur == 'iskelet', g = o.guc; k.parla = 1; E.parla(o.x, o.y, 70 + g * 26, [1, .9, .7], .11, 'yildiz'); E.parla(o.x, o.y, 90 + g * 34, [.8, .5, .25], .15); E.kivilcim(o.x, o.y, o.yon, 5 + g * 3, ke ? [1, .9, .66] : [1, .62, .3]); E.kirik(o.x, o.y, 2 + g * 2, o.yon, ke ? KEMIK : KAN); if (!ke) E.duman(o.x, o.y, 2, { r: [.30, .05, .07], b: .7, say: .7 }); parilti(o.x, o.y, 170 + g * 30, [1, .7, .4], .14); E.yaz(d.x, d.y + d.boy + 6, o.hasar, o.kr ? [1, .62, .16] : [1, .97, .90], o.kr ? 1.35 : .9 + min(.3, g * .07)); if (c == S.benO) { sars(.10 + g * .085 + (o.kr ? .1 : 0)); if (g > 2) S.kam.yak = max(S.kam.yak, .5); } ses(ke ? 'kemik' : 'et', o.x, { guc: g }); if (g > 2 || o.kr) ses('agir', o.x, { v: .6 }); break; }
      case 'yara': { const k = kukla(c); k.parla = 1; k.kizar = 1; E.parla(o.x, o.y, 120, [1, .35, .2], .14, 'yildiz'); E.kivilcim(o.x, o.y, o.yon, 8, [1, .5, .3]); E.duman(o.x, o.y, 3, { r: [.32, .05, .06], b: .7, say: .7 }); E.yaz(c.x, c.y + 150, o.hasar, [1, .30, .22], 1.05); if (c == S.benO) { sars(.3 + o.guc * .12); S.yaraT = 1; } ses('yara', o.x, { guc: o.guc }); break; }
      case 'savustur': E.parla(o.x, o.y, 230, [1, .92, .7], .2, 'yildiz'); E.halka(o.x, o.y, 210, [1, .85, .55], .32); E.kivilcim(o.x, o.y, c.yon, 26, [1, .86, .5], 1.25); parilti(o.x, o.y, 420, [1, .85, .6], .3); E.yaz(c.x, c.y + 164, 'Savuşturma!', [1, .84, .42], 1); sars(.42); S.kam.yak = 1; ses('savustur', o.x); break;
      case 'blok': E.parla(o.x, o.y, 100, [1, .8, .5], .12, 'yildiz'); E.kivilcim(o.x, o.y, c.yon, 12, [1, .8, .45]); parilti(o.x, o.y, 220, [1, .8, .5], .15); kukla(c).geri = 1; sars(.22); ses('blok', o.x); break;
      case 'kirildi': E.halka(o.x, o.y, 170, [1, .5, .3], .3); E.kivilcim(o.x, o.y, 1, 18); E.yaz(c.x, c.y + 164, 'Kalkan kırıldı', [1, .4, .28], .95); sars(.5); ses('kirik', o.x); break;
      case 'salla': ses('salla', c.x, { guc: o.ad == 'v3' ? 2 : 1 }); if (c.yerde && o.ad[0] == 'v') E.duman(c.x - c.yon * 14, c.y, 2, { vx: -c.yon * 50, b: .7, say: .35 }); break;
      case 'savur': ses('salla', d.x, { guc: d.tur == 'gulyabani' ? 3 : 1.4 }); break;
      case 'zipla': E.duman(c.x, c.y, o.ikinci ? 4 : 3, { b: .75, say: .4 }); if (o.ikinci) E.halka(c.x, c.y + 6, 90, [.5, .55, .7], .25, .35); ses('zipla', c.x); break;
      case 'in': if (o.h > 300) { E.duman(c.x, c.y, min(7, o.h / 130), { en: 24, b: .8, say: .45 }); ses('in', c.x, { v: min(1, o.h / 800) }); } break;
      case 'atil': E.duman(c.x - c.yon * 10, c.y, 5, { vx: -c.yon * 130, b: .9, say: .45 }); ses('atil', c.x); break;
      case 'kalkan': ses('kalkan', c.x); break;
      case 'dalisBas': ses('salla', c.x, { guc: 2 }); break;
      case 'carp': case 'ez': { const X = o.x, b = o.t == 'ez' ? 1.25 : 1; E.halka(X, o.y + 8, 330 * b, [.9, .68, .45], .34, .3); E.duman(X, o.y, 12, { en: 90 * b, b: 1.25, yuk: 1.6 }); E.kirik(X, o.y + 8, 12, 0, TOPRAK, 1.15); E.kivilcim(X, o.y + 10, 1, 8); E.kivilcim(X, o.y + 10, -1, 8); parilti(X, o.y + 30, 260, [1, .7, .4], .2); sars(o.t == 'ez' ? .55 : .42); ses('patla', X, { v: .8 }); break; }
      case 'ozel': E.halka(c.x, c.y + 70, 260, [1, .6, .25], .4); parilti(c.x, c.y + 150, 460, [1, .6, .25], .5); S.kam.yak = 1; ses('ozel', c.x); break;
      case 'patla': for (const q of [760, 520, 300]) E.halka(o.x, o.y + 10, q, [1, .56, .2], .3 + q * .0004, .26); E.parla(o.x, o.y + 40, 430, [.55, .30, .11], .22); E.duman(o.x, o.y, 18, { en: 210, b: 1.6, yuk: 2.2 }); E.kirik(o.x, o.y + 10, 24, 0, TOPRAK, 1.5); for (let i = 0; i < 26; i++) E.ekle({ d: 'nokta', x: o.x + ara(-260, 260), y: o.y + ara(0, 20), vx: ara(-60, 60), vy: ara(200, 640), g: 320, s: ara(.5, 1.1), b0: ara(8, 18), b1: 2, r: KOR, ek: 1, sur: 1.4 }); parilti(o.x, o.y + 60, 700, [.9, .48, .2], .5); sars(1); ses('patla', o.x, { v: 1.2 }); ses('agir', o.x); break;
      case 'uyan': if (d.tur == 'iskelet') { E.duman(d.x, d.y, 8, { en: 26, r: TOPRAK, b: .9 }); E.kirik(d.x, d.y + 6, 10, 0, TOPRAK, .8); ses('dogus', d.x); } else { ses('kukre', d.x); S.kukT = .55; } break;
      case 'uyari': { const k = kukla(d), b = k.bas || [d.x, d.y + 110], kr = o.s.kirici || o.s.ad == 'hucum'; E.parla(b[0], b[1] + 6, kr ? 170 : 90, kr ? [1, .22, .1] : [1, .85, .55], .3, 'yildiz'); ses(kr ? 'uyari2' : 'uyari', d.x); if (o.s.ad == 'hucum') ses('kukre', d.x, { v: .6, hiz: 1.25 }); break; }
      case 'duvar': E.duman(o.x, o.y, 8, { b: 1.2 }); E.kirik(o.x, o.y, 12, -d.yon, [.45, .46, .52]); E.yaz(d.x, d.y + d.boy + 10, 'Sersem', [1, .84, .42], .95); sars(.5); ses('patla', o.x, { v: .7 }); break;
      case 'oldu': if (d.tur == 'iskelet') { E.kirik(d.x, d.y + 60, 14, o.yon, KEMIK, 1.1); ses('dagil', d.x); } else { E.duman(d.x, d.y + 60, 8, { r: [.26, .06, .09], b: 1.4, yuk: 1.6 }); ses('kukre', d.x, { v: .8, hiz: .72 }); } S.kam.yak = max(S.kam.yak, .7); break;
      case 'dustu': E.duman(d.x, d.y, 4, { en: 30, b: .9 }); ses('in', d.x, { v: .7 }); break;
      case 'kor': E.parla(o.x, o.y, 60, KOR, .2); ses('kor', o.x); break;
      case 'sunak': E.halka(o.x, A.yer(o.x) + 90, 260, KOR, .6); ses('sunak', o.x); break;
      case 'diril': S.kam.x = c.x; S.kam.kx = c.x; S.kam.y = c.y + 150; E.halka(c.x, c.y + 60, 240, KOR, .6); ses('sunak', c.x); break;
      case 'oyuncuOldu': sars(.7); ses('oldum', c.x); break;
      case 'arenaBas': ses('kapan', S.kam.x); sars(.5); break; case 'dalga': ses('uyari2', S.kam.x); break; case 'arenaBitti': ses('zafer', S.kam.x); break;
    }
  };

  /* ---- çizim ---- */
  const W1 = Z.pak(1, 1, 1, 1), kapan = [];
  const nesCiz = (L, x0, x1, c, e = 0) => { for (const o of L) if (o.x + o.r > x0 && o.x - o.r < x1) Z.parca(o.p, o.x, o.y, 0, o.sx, o.s, c, e); };
  const isikNokta = (x, y, b, h, r, g, bb) => { const q = ef.D.isik; Z.kutu(efT, x - b, y - h, b * 2, h * 2, q.u0, q.v1, q.u1, q.v0, Z.pak(r, g, bb, 0)); };
  const sisBant = (y, h, par, hiz, a, r = SIS) => { const K = S, u = (K.kx * par + S.zaman * hiz) / 1500; Z.kutu(T.sis, K.kx, y, K.ken, h, u, 1, u + K.ken / 1500, 0, Z.pak(r[0] * a, r[1] * a, r[2] * a, a)); };
  function zemin(x0, x1) { // iç dolgu ve üst kenar şeridi
    const ic = veri.parca.doku.zemin_ic, us = veri.parca.doku.zemin_ust, ad = 64, alt = S.ky - 10;
    const c = d => { const k = max(.10, .60 - d * .0016); return Z.pak(k, k, k * 1.04, 1); };
    const sut = (a, ya, b, yb) => { const z = [0, 90, 230, 520]; for (let i = 0; i < 3; i++) { const u0 = a / ic.en, u1 = b / ic.en, A0 = ya - 14 - z[i], A1 = ya - 14 - z[i + 1], B0 = yb - 14 - z[i], B1 = yb - 14 - z[i + 1]; if (max(A0, B0) < alt) break; Z.dort(T.zemin_ic, a, A1, u0, -A1 / ic.boy, c(z[i + 1]), b, B1, u1, -B1 / ic.boy, c(z[i + 1]), b, B0, u1, -B0 / ic.boy, c(z[i]), a, A0, u0, -A0 / ic.boy, c(z[i])); } if (min(ya, yb) - 534 > alt) { const k = Z.pak(.10, .10, .11, 1), q = ef.D.beyaz; Z.kutu(efT, a, alt, b - a, min(ya, yb) - 533 - alt, q.u0, q.v0, q.u1, q.v1, Z.pak(.012, .011, .014, 1)); } };
    const L = []; for (const p of A.par) { if (p.x1 < x0 || p.x0 > x1) continue; let a = max(p.x0, floor(x0 / ad) * ad); while (a < min(p.x1, x1)) { const b = min(p.x1, (floor(a / ad + 1e-6) + 1) * ad); L.push([a, p.y0 + (a - p.x0) * p.e, b, p.y0 + (b - p.x0) * p.e]); a = b; } }
    for (const q of L) sut(...q);
    // dik duvarlar: yan yatmış taş kenar
    for (const d of A.duvar) { if (d.x < x0 - 60 || d.x > x1 + 60) continue; const s = d.s, g = 46, vv = 1 - g / us.boy * 1; Z.dort(T.zemin_ust, d.x - s * 7, d.y0 - 30, (d.y0 - 30) / us.en, .30, Z.pak(.42, .42, .5, 1), d.x - s * 7, d.y1 - 2, (d.y1 - 2) / us.en, .30, Z.pak(.72, .72, .82, 1), d.x + s * g, d.y1 - 2, (d.y1 - 2) / us.en, .95, Z.pak(.6, .6, .7, 1), d.x + s * g, d.y0 - 30, (d.y0 - 30) / us.en, .95, Z.pak(.3, .3, .36, 1)); }
    const y1 = us.ust, y0 = us.ust - us.boy, k = Z.pak(.92, .92, 1, 1); for (const [a, ya, b, yb] of L) Z.dort(T.zemin_ust, a, ya + y0, a / us.en, 1, k, b, yb + y0, b / us.en, 1, k, b, yb + y1, b / us.en, 0, k, a, ya + y1, a / us.en, 0, k);
  }
  const alev = (x, y, b, f, a = 1) => { const k = floor(S.zaman * 22 + f) % 32, u = (k % 16) / 16, v = floor(k / 16) / 2, w = 52 * b, h = 104 * b; Z.kutu(T.alev, x - w / 2, y, w, h, u + .002, v + .5, u + .0605, v, Z.pak(a, a, a, a * .55)); };
  const cubuk = (x, y, w, u, g, r) => { const q = ef.D.beyaz, k = (X, Y, W, H, c) => Z.kutu(efT, X, Y, W, H, q.u0, q.v0, q.u1, q.v1, c); k(x - w / 2 - 2.5, y - 2.5, w + 5, 11, Z.pak(.05, .04, .06, 1)); k(x - w / 2, y, w, 6, Z.pak(.20, .14, .16, 1)); if (g > u) k(x - w / 2, y, w * g, 6, Z.pak(.95, .85, .62, 1)); k(x - w / 2, y, w * u, 6, Z.pak(...r, 1)); k(x - w / 2, y + 3.6, w * u, 2, Z.pak(min(1, r[0] * 1.3), r[1] * 1.6, r[2] * 1.6, 1)); };

  S.ciz = (alfa, dt) => {
    S.zaman += dt; const K = S.kam, ben = S.benO = D.oyuncular[S.ben], t = S.zaman; Z.sifirla();
    const ix = c => c.ox0 == null ? c.x : c.ox0 + (c.x - c.ox0) * alfa, iy = c => c.oy0 == null ? c.y : c.oy0 + (c.y - c.oy0) * alfa;
    // kamera
    const bx = ix(ben), by = iy(ben), eng = D.engel; K.on = (K.on || 0) + ((ben.yon * 85 + ben.vx * .16) - (K.on || 0)) * (1 - exp(-dt * 2.2)); let hx = bx + K.on; const y0 = by + 128 + (K.boyH - 640) * .16; K.kx = K.kx ?? hx; K.kx += (hx - K.kx) * (1 - exp(-dt * 7)); K.x = K.kx; const fy = y0 - K.y; K.y += fy * (1 - exp(-dt * (abs(fy) > 120 || ben.yerde ? 5.5 : 2.4)));
    K.yak = max(0, K.yak - dt * 3); K.sar = max(0, K.sar - dt * 2.4); S.kukT = max(0, (S.kukT || 0) - dt); if (S.kukT > 0 && S.kukT < .3) sars(.3);
    const z = 1 - K.yak * K.yak * .035, en = K.en * z, boy = K.boy * z, sa = S.sarsiKapa ? 0 : K.sar * K.sar, sx = (sin(t * 71) + sin(t * 113 + 2)) * 9 * sa, sy = (sin(t * 83 + 1) + sin(t * 127)) * 9 * sa;
    let x0 = K.x - en / 2; const L0 = A.x0 - 90, L1 = A.x1 + 90; if (eng) { const e0 = eng[0] - 120, e1 = eng[1] + 120; if (e1 - e0 > en) x0 = sin_(x0, e0, e1 - en); else x0 = (e0 + e1 - en) / 2; K.eg = min(1, (K.eg || 0) + dt * 1.2); } x0 = sin_(x0, L0, L1 - en); K.gx = K.gx == null || abs(K.gx - x0) > 700 ? x0 : eng || K.eg > 0 ? K.gx + (x0 - K.gx) * (1 - exp(-dt * 6)) : x0; if (!eng) K.eg = max(0, (K.eg || 0) - dt); x0 = K.gx + sx; let ya = K.y - boy * .46 + sy; const x1 = x0 + en; S.kx = x0; S.ky = ya; S.ken = en; S.kboy = boy;
    // kuklalar
    for (const c of D.oyuncular) { const k = kukla(c); k.guncelle(c, dt, alfa); if (k.adim && c.hal == 'serbest') { ses('adim', c.x); if (S.sev > 0) E.duman(c.x - c.yon * 6, c.y, 1, { b: .5, say: .25 }); } izGuncelle(c, k, ix(c), iy(c), dt); }
    for (const c of D.dusmanlar) { if (c.x < x0 - 300 || c.x > x1 + 300) continue; const k = kukla(c); k.guncelle(c, dt, alfa); if (k.adim && c.tur == 'gulyabani') { ses('adim2', c.x); if (c.hal == 'saldir') { sars(.16); E.duman(c.x, c.y, 2, { b: 1 }); } } izGuncelle(c, k, ix(c), iy(c), dt); }
    if (S.kuk.size > 40) { const v = new Set([...D.oyuncular, ...D.dusmanlar].map(c => c.id)); for (const i of S.kuk.keys()) if (!v.has(i)) S.kuk.delete(i); }
    // ortam: kor uçuşları
    if (S.sev > 0) for (const a of alevler) if (a.x > x0 - 50 && a.x < x1 + 50 && Math.random() < dt * (S.sev > 1 ? 7 : 3)) E.ekle({ d: 'nokta', x: a.x + ara(-14, 14), y: a.y + ara(30, 60), vx: ara(-14, 26), vy: ara(40, 120), g: -40, s: ara(.7, 1.7), b0: ara(3, 6), b1: 1, r: KOR, ek: 1, a: 0 });
    E.guncelle(dt, A.yer); for (let i = ani.length - 1; i >= 0; i--) { const q = ani[i]; q.t += dt; q.g = 1 - q.t / q.s; if (q.g <= 0) ani.splice(i, 1); }

    /* 0) ışık haritası: küçük tuvalde, kare başında (ortada hedef değiştirmek telefonda pahalı) */
    Z.gir(isikT, .40, .41, .50); Z.kamera(x0, ya, en, boy); { const q = ef.D.beyaz, kr = Z.pak(0, 0, 0, .42), s = 0; Z.dort(efT, x0, ya, q.u0, q.v0, kr, x1, ya, q.u1, q.v0, kr, x1, ya + boy * .30, q.u1, q.v1, s, x0, ya + boy * .30, q.u0, q.v1, s); for (const [a, b] of [[x0, x0 + en * .2], [x1, x1 - en * .2]]) Z.dort(efT, a, ya, q.u0, q.v0, kr, b, ya, q.u1, q.v0, s, b, ya + boy, q.u1, q.v1, s, a, ya + boy, q.u0, q.v1, kr); }
    for (const q of isiklar) if (q.x > x0 - q.r * 1.3 && q.x < x1 + q.r * 1.3) { const k = q.g * kirp(q.f), r = q.r * (1 + .02 * sin(t * 13 + q.f)); isikNokta(q.x, q.y - 14, r * 1.35, r * 1.2, .62 * k, .34 * k, .13 * k); } for (const q of ani) isikNokta(q.x, q.y, q.r, q.r, .55 * q.R[0] * q.g, .55 * q.R[1] * q.g, .55 * q.R[2] * q.g);
    { isikNokta(bx, by + 70, 230, 200, .07, .075, .10); }
    /* 1) gökyüzü ve uzak katlar */
    Z.gir(null, .05, .06, .1); Z.karisim(0); Z.kamera(0, 0, 1, 1); { const a = S.ar / (16 / 9), u = min(1, a), v = min(1, 1 / a), o = (1 - u) * (.35 + .45 * x0 / (A.x1 - A.x0)), w = (1 - v) * .3; Z.kutu(T.gok, 0, 0, 1, 1, o, w + v, o + u, w, W1); }
    Z.kamera(x0, ya, en, boy); const uf = ya + boy * .30;
    { const p = .05, s = 1.15, u = (x0 * p) / (2048 * s), h = 512 * s, y = uf - 130 + (120 - ya) * .03; Z.kutu(T.dag, x0, y, en, h, u, 1, u + en / (2048 * s), 0, W1); }
    { const p = P.kale, X = x0 + en * .5 + (2500 - (x0 + en / 2)) * .085, Y = uf + 40 + (120 - ya) * .05, q = Z.pak(SIS[0] * .95, SIS[1] * .95, SIS[2] * 1.0, .60); Z.parca(p, X, Y, 0, .8, .8, W1, q); for (const [a, b, r] of [[26, 210, 0], [26, 150, 1], [-40, 130, 2]]) isikNokta(X + a, Y + b, 40, 40, .20, .11, .04); }
    sisBant(uf - 60, 260, .08, 6, .8);
    kats.forEach((k, i) => { const kay = x0 * (1 - k.par), yy = ya * (1 - k.par * .8) + k.taban * .5 + (K.boyH - 640) * .1 + (i ? -20 : 40), a = x0 * k.par - 60, b = a + en + 120, e = Z.pak(SIS[0], SIS[1], SIS[2], k.sis), c = Z.pak(...k.renk, 1); Z.kamera(x0 - kay, ya - yy, en, boy); nesCiz(k.L, a, b, c, e); { const q = ef.D.beyaz, h = i ? 160 : 200; const R = SIS.map(v => v * (i ? .62 : .86)), C1 = Z.pak(...R, 1), um = (q.u0 + q.u1) / 2, vm = (q.v0 + q.v1) / 2, y1 = i ? 34 : 60; Z.kutu(efT, a, -h * 2, b - a, h * 2 - 14, um, vm, um, vm, C1); Z.dort(efT, a, -14, um, vm, C1, b, -14, um, vm, C1, b, y1, um, vm, 0, a, y1, um, vm, 0); } Z.kamera(x0, ya, en, boy); if (S.sev > 0 || !i) sisBant(yy - (i ? 70 : 90), i ? 200 : 250, k.par * .8, 11 + i * 9, i ? .55 : .85); });

    /* 2) oyun alanı */
    const son = min(x1, 1e9); nesCiz(nes.arka, x0, son, W1);
    for (const c of D.dusmanlar) if (c.hal == 'dogus' || c.tur == 'iskelet' && c.hal == 'uyku') if (c.hal == 'dogus' && c.t < 1) karakter(c, ix(c), iy(c)); // toprağın arkasından çıkar
    zemin(x0, x1);
    // gölgeler
    const gol = (c, r) => { const X = ix(c), Y = iy(c), g = A.alt(X, Y + 8, false); if (!g) return; const h = Y - g.y, k = max(0, 1 - h / 320) * .62; if (k <= 0) return; const q = ef.D.isik, w = r * (1 + h * .001); Z.kutu(efT, X - w * 1.35, g.y - w * .26 - 3, w * 2.7, w * .52, q.u0, q.v1, q.u1, q.v0, Z.pak(0, 0, 0, k)); };
    for (const c of D.dusmanlar) if (c.hal != 'uyku' || c.tur != 'iskelet') if (c.hal != 'dogus' || c.tur != 'iskelet') gol(c, kukla(c).i.golge * (c.hal == 'olu' ? max(0, 1 - c.t / c.s.olumSure) : 1)); for (const c of D.oyuncular) gol(c, 36);

    /* 3) ışık haritası sahneye çarpılır */
    Z.kamera(0, 0, 1, 1); Z.karisim(1); Z.kutu(isikT, 0, 0, 1, 1, 0, 0, 1, 1, W1); Z.karisim(0); Z.kamera(x0, ya, en, boy);

    /* 4) alevler ve parıltılar */
    for (const a of alevler) if (a.x > x0 - 60 && a.x < x1 + 60) { alev(a.x - 9 * a.b, a.y - 2, a.b * .82, a.f + 9); alev(a.x + 10 * a.b, a.y - 2, a.b * .72, a.f + 19); alev(a.x, a.y - 4, a.b, a.f); } for (const q of isiklar) if (q.x > x0 - 200 && q.x < x1 + 200) { const k = kirp(q.f) * q.g; isikNokta(q.x, q.y, 120, 120, .36 * k, .17 * k, .05 * k); isikNokta(q.x, q.y, 250, 210, .09 * k, .045 * k, .015 * k); }
    if (S.sev > 0) sisBant(ya + boy * .02 + (120 - ya) * .2, 230, .9, 16, .26);

    /* 5) karakterler */
    Z.ayIsigi([.62, .70, .92], [.34, .44, .72]);
    for (const c of D.dusmanlar) if (!(c.hal == 'dogus' && c.t < 1) && !(c.hal == 'uyku' && c.tur == 'iskelet')) karakter(c, ix(c), iy(c));
    for (const c of D.oyuncular) { const k = kukla(c), X = ix(c), Y = iy(c), I = isikBul(X, Y + 70), ya_ = c.korunma > 0 && c.hal == 'serbest' && c.can > 0 && c.korunma < 1.9 && floor(t * 16) % 2 ? .62 : 1; k.geri = max(0, (k.geri || 0) - dt * 6); const xx = X - c.yon * k.geri * 7; k.pelerin(Z, xx, Y, c.don > 0 ? 0 : dt, I, 60 * sin(t * .7) - 40, true, ya_); k.ciz(Z, xx, Y, I, { kalkan: c.hal == 'kalkan' || c.hal == 'atil', a: ya_ });
      if (c.hal == 'ozel') { const u = c.t < .42 ? c.t / .42 : max(0, 1 - (c.t - .42) * 2), n = k.izNokta(k.p, xx, Y); isikNokta(n[2], n[3], 130 * u, 130 * u, .5 * u, .25 * u, .08 * u); isikNokta((n[0] + n[2]) / 2, (n[1] + n[3]) / 2, 60 * u, 80 * u, .6 * u, .36 * u, .15 * u); } else if (c.enerji >= 100) { const n = k.izNokta(k.p, xx, Y), u = .5 + .15 * sin(t * 6); isikNokta((n[0] + n[2]) / 2, (n[1] + n[3]) / 2, 62, 62, .5 * u, .24 * u, .07 * u); } }
    for (const k of S.kuk.values()) if (k.izL.length > 1) E.iz(k.izL, k.tur == 'savasci' ? (k.ozelIz ? [1, .55, .2] : [.80, .88, 1]) : k.tur == 'iskelet' ? [.95, .72, .5] : [.95, .55, .5], k.tur == 'savasci' ? .95 : .7);
    for (const q of D.korlar) { const u = .8 + .2 * sin(t * 12 + q.id); isikNokta(q.x, q.y, 34, 34, .7 * u, .33 * u, .08 * u); const n = ef.D.nokta; Z.kutu(efT, q.x - 8, q.y - 8, 16, 16, n.u0, n.v1, n.u1, n.v0, Z.pak(1, .82, .5, .3)); }
    E.ciz(x0, x1);
    // arena sisi
    if (D.arena) { const a = D.arena, u = S.engU = sin_((S.engU || 0) + (D.engel ? dt * 1.6 : -dt * 1.2), 0, 1); if (u > 0) for (const [X, s] of [[a.x0, -1], [a.x1, 1]]) { const Y = A.yer(X); for (let i = 0; i < 7; i++) { const q = ef.D[i % 2 ? 'duman1' : 'duman0'], w = 150 + 30 * sin(t * .8 + i), y = Y + i * 72 - 20, ww = X + s * 46 + sin(t * .9 + i * 1.7) * 16; E.dort(q, ww, y, w, w, t * .25 * (i % 2 ? 1 : -1) + i, Z.pak(.20 * u, .23 * u, .34 * u, .62 * u)); } isikNokta(X + s * 20, Y + 150, 60, 330, .10 * u, .14 * u, .24 * u); } }
    // can çubukları
    for (const c of D.dusmanlar) if (c.hal != 'olu' && c.hal != 'uyku' && c.can < c.canEn) { const k = kukla(c); k.g = k.g == null ? 1 : max(c.can / c.canEn, k.g - (c.vurT > 0 ? 0 : dt * .9)); cubuk(ix(c), iy(c) + c.boy + (c.tur == 'gulyabani' ? 26 : 34), c.tur == 'gulyabani' ? 96 : 62, c.can / c.canEn, k.g, [.74, .13, .12]); if (c.hal == 'sersem') for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.09, b = k.bas; if (b) E.dort(ef.D.yildiz, b[0] + cos(a) * 26, b[1] + 34 + sin(a) * 7, 22, 22, a, Z.pak(1, .85, .4, 0)); } }
    for (const c of D.oyuncular) if (c.dayan < c.s.kalkan.dayan - 1 && c.can > 0) cubuk(ix(c), iy(c) + 162, 58, c.dayan / c.s.kalkan.dayan, 0, [.55, .62, .74]);
    E.yazilar();

    /* 6) öndeki süsler */
    const on = Z.pak(.46, .47, .56, 1); nesCiz(nes.on, x0, x1, on);
    if (S.sev > 0) { const p = 1.35, kay = x0 * (p - 1); Z.kamera(x0 + kay, ya * 1.12, en, boy); nesCiz(nes.yakin, x0 + kay, x1 + kay, Z.pak(.045, .045, .07, 1)); Z.kamera(x0, ya, en, boy); }
    if (S.yaraT > 0) { S.yaraT = max(0, S.yaraT - dt * 2.4); } const caz = ben.can / ben.canEn < .3 && ben.can > 0 ? .3 + .12 * sin(t * 5) : 0, kr = max(S.yaraT * .5, caz); if (kr > .01) { Z.kamera(0, 0, 1, 1); const q = ef.D.beyaz, a = Z.pak(.5 * kr, .03 * kr, .03 * kr, kr), s = 0; for (const [X, Y] of [[0, .22], [1, .78]]) Z.dort(efT, X, 0, q.u0, q.v0, a, Y, 0, q.u1, q.v0, s, Y, 1, q.u1, q.v1, s, X, 1, q.u0, q.v1, a); }
    Z.yolla(); S.cizim = Z.cagri;
  };
  function karakter(c, X, Y) { const k = kukla(c), I = isikBul(X, Y + c.boy * .5), a = c.hal == 'olu' ? 1 - sin_((c.t - c.s.olumSure + .45) / .45, 0, 1) : 1, tr = c.hal == 'uyku' ? 1.5 * sin(S.zaman * 3) : c.don > 0 ? sin(S.zaman * 90) * 3 : 0; k.ciz(Z, X + tr, Y, I, { a }); if (c.hal != 'olu' && k.bas) { const b = k.bas; if (c.tur == 'iskelet') isikNokta(b[0], b[1] + 2, 20, 16, .16, .24, .28); else isikNokta(b[0] + 6 * c.yon, b[1] + 6, 26, 22, .5, .24, .06); } }
  // kılıç izi: vuruş anında ara duruşlar da hesaplanır, kavis pürüzsüz olur
  function izGuncelle(c, k, X, Y, dt) {
    const L = k.izL; for (const q of L) q[4] += dt; while (L.length && L[0][4] > .17) L.shift(); let v = false; k.ozelIz = c.hal == 'ozel' || c.hal == 'dalisHava';
    if (c.oyuncu) { const s = c.s.saldiri[c.hal]; v = s && c.t > s.vur[0] - .05 && c.t < s.vur[1] + .07 || c.hal == 'dalisHava' && c.t > .1; } else if (c.hal == 'saldir') { const s = c.sal; v = c.t > s.vur[0] - .06 && c.t < s.vur[1] + .05 && s.ad != 'hucum'; }
    if (v && c.don <= 0) { if (!k.onceP) k.onceP = Float32Array.from(k.p); const b = k.onceP, a = k.araP || (k.araP = new Float32Array(b.length)), n = 4; for (let i = 1; i <= n; i++) { const u = i / n; for (let j = 0; j < a.length; j++) a[j] = b[j] + (k.p[j] - b[j]) * u; const q = k.izNokta(a, X + (k.oX == null ? 0 : (k.oX - X) * (1 - u)), Y + (k.oY == null ? 0 : (k.oY - Y) * (1 - u))); q[4] = dt * (1 - u); L.push(q); } while (L.length > 44) L.shift(); }
    (k.onceP || (k.onceP = new Float32Array(k.p.length))).set(k.p); k.oX = X; k.oY = Y;
  }
  return S;
}
