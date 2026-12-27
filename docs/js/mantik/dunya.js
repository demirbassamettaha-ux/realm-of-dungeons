/* OYUN MANTIĞI: ekran, ses ve ağ bilmez; ileride olduğu gibi sunucuya taşınabilir. Saniyede 60 sabit adım.
   Dışarıya yalnız durum (oyuncular, dusmanlar, korlar) ve olay listesi verir. */
import { alanKur, yurut } from './alan.js?v=88d7f38e45';
import { rasgele } from './rasgele.js?v=88d7f38e45';
import { sinifYap, yetOku, yetDurum, harcanan, sifirBedel, DUGUM } from './yetenek.js?v=88d7f38e45';
import { gorevOku, gorevYazK, say as gorevSayV, durum as gorevDurum, adet as gorevAdet } from './gorev.js?v=88d7f38e45';
import { esyaYap, esyaIsle, cantaOku, takiliOku, takDurum, esyaBul, esyaYer, satis, gelisBedel, CANTA, GELIS, YER } from './esya.js?v=88d7f38e45';
export const DT = 1 / 60, SOL = 1, SAG = 2, YUK = 4, ASA = 8, ZIPLA = 16, VUR = 32, ATIL = 64, KALKAN = 128, OZEL = 256, ETKI = 512, IKSIR = 1024, GUC1 = 2048, GUC2 = 4096;
export const IKSIRMAX = 5, iksirFiyat = sv => 12 + 3 * sv;
/* seviye: gereken deneyim ve her seviyenin gücü */
export const xpGerek = sv => Math.round(50 * sv ** 1.35 / 5) * 5, guc = sv => 1 + .07 * (sv - 1), canSv = (s, sv) => Math.round((s.can + 12 * (sv - 1)) * (1 + (s.ek?.canK || 0)));
const { max, min, abs, sign } = Math, sin_ = (v, a, b) => v < a ? a : v > b ? b : v, yakla = (v, h, d) => v < h ? min(h, v + d) : max(h, v - d);

export function dunyaKur(bolge, veri, tohum = 1) {
  const A = alanKur(bolge), R = rasgele(tohum);
  const D = { A, R, bolge, veri, zaman: 0, kimlik: 1, oyuncular: [], dusmanlar: [], mermiler: [], gecik: [], korlar: [], olay: [], engel: null, arena: null, arenalar: [bolge.arena || []].flat().map(a => ({ hal: 'bekle', d: 0, t: 0, ...a })), say: { olen: 0 } };
  D.arena = D.arenalar.length == 1 ? D.arenalar[0] : null; D.uzun = A.x1 - A.x0 > 9000; D.bolum = x => { const L = bolge.bolum; if (!L) return null; let i = 0; while (i < L.length - 1 && x > L[i].x1) i++; return L[i]; };
  D.yuva = bolge.dusman.map(q => ({ ...q, bos: 99, d: null, sv: q.sv || seviye(D, q.x) })).sort((a, b) => a.x - b.x); // düşmanlar oyuncu yaklaşınca doğar
  D.kisiler = (bolge.kisi || []).map(q => ({ ...q, evX: q.x, y: q.y ?? A.yer(q.x), id: D.kimlik++, vx: 0, t: 0, hal: 'serbest', yerde: true, istek: 0, gezT: 1 + D.R() * 4 })); D.kapilar = (bolge.kapi || []).map(k => ({ ...k, y: k.y ?? A.yer(k.x) }));
  D.etk = (bolge.etk || []).map(q => ({ ...q, y: q.y ?? A.yer(q.x) }));
  D.atlar = (bolge.at || []).map(x => ({ id: D.kimlik++, x, y: A.yer(x), vx: 0, vy: 0, yon: 1, en: 40, boy: 150, yerde: true, havada: 0, birak: 0, cekim: 1, t: 0, sahip: null }));
  D.adim = g => adim(D, g); D.oyuncuEkle = (s, x, k) => oyuncuEkle(D, s, x, k); D.komut = (p, k) => komut(D, p, k);
  return D;
}
const seviye = (D, x) => { const b = D.bolum(x); if (!b?.sv) return D.bolge.sv || 1; const u = sin_((x - b.x0) / (b.x1 - b.x0), 0, 1); return Math.round(b.sv[0] + (b.sv[1] - b.sv[0]) * u); };
const olay = (D, t, o) => D.olay.push({ t, ...o });
function yuvaDoldur(D, y) { y.d = dusmanEkle(D, y.tur, y.x, y.yon || (y.x % 2 < 1 ? -1 : 1), false, y.sv); if (y.y != null) y.d.y = y.y; y.d.yuva = y; y.bos = 0; }
function oyuncuEkle(D, sinif, x = D.bolge.dogus, k = {}) {
  const yet = yetOku(D.veri.yetenekler, sinif, k.sv || 1, k.yet), V = D.veri.esyalar, canta = cantaOku(V, k.canta), takili = takiliOku(V, sinif, k.sv || 1, k.takili), s = esyaIsle(V, sinifYap(D.veri, sinif, yet), takili, sinif);
  const p = { yet, canta, takili, sonB: 0, id: D.kimlik++, oyuncu: 1, sinif, s, x, y: D.A.yer(x), vx: 0, vy: 0, yon: 1, en: s.en, boy: s.boy, yerde: true, havada: 0, birak: 0, cekim: 1, can: s.can, canEn: s.can, enerji: 0, dayan: s.kalkan?.dayan || 0, savB: 0, tK: 0, keskin: 0, ofke: 0, nis: 0, hal: 'serbest', t: 0, don: 0, tus: 0, tV: 0, tZ: 0, tA: 0, tO: 0, atilB: 0, havaAtil: 1, zipHak: 1, korunma: 0, vurulan: new Set(), kombo: 0, komboT: 0, donus: x, ittir: 0, at: null, tE: 0, yakin: null, sv: k.sv || 1, xp: k.xp || 0, altin: k.altin || 0, gz: gorevOku(D.veri.gorevler, k), acik: new Set((Array.isArray(k.acik) ? k.acik : []).filter(q => typeof q == 'string').slice(0, 400)), kesif: new Set((Array.isArray(k.kesif) ? k.kesif : []).filter(q => typeof q == 'string').slice(0, 200)), iksir: Number.isInteger(k.iksir) ? sin_(k.iksir, 0, IKSIRMAX) : 2, iksB: 0, gB: [0, 0], tI: 0, tG: [0, 0], oda: D.A.odaBul(x), izle: typeof k.izle == 'string' ? k.izle : '' };
  p.canEn = canSv(s, p.sv); p.can = sin_(k.can || p.canEn, 1, p.canEn); p.enerji = k.enerji || 0; if (k.binek) { const a = { ...atYap(D, p.x), sahip: p.id }; D.atlar.push(a); p.at = a; hal(p, 'bin'); }
  D.oyuncular.push(p); return p;
}
// düşmanın gücü bulunduğu yerin seviyesine göre artar; aynı tür ve seviye tek kopyayı paylaşır
const TS = new WeakMap(); function turYap(D, tur, sv) {
  let M = TS.get(D.veri.dusmanlar); if (!M) TS.set(D.veri.dusmanlar, M = {}); const k = tur + sv; if (M[k]) return M[k]; const s = D.veri.dusmanlar[tur], n = sv - 1; if (!n) return M[k] = s;
  const h = 1 + .075 * n; return M[k] = { ...s, can: Math.round(s.can * (1 + .135 * n)), zirh: s.zirh * (1 + .11 * n), xp: Math.round(s.xp * (1 + .17 * n)), altin: s.altin?.map(a => a * (1 + .07 * n)), saldiri: s.saldiri.map(q => ({ ...q, hasar: Math.round(q.hasar * h) })) };
}
function dusmanEkle(D, tur, x, yon, ayik, sv = seviye(D, x)) {
  const s = turYap(D, tur, sv);
  const d = { id: D.kimlik++, tur, s, x, y: D.A.yer(x), vx: 0, vy: 0, yon, en: s.en, boy: s.boy, yerde: true, havada: 0, birak: 0, cekim: 1, can: s.can, canEn: s.can, hal: ayik ? 'dogus' : 'bos', t: 0, don: 0, zirh: 0, zirhT: 0, bekle: D.R.ara(.3, .9), sal: null, vurulan: new Set(), evX: x, gez: 0, dusunT: 0, istek: 0, arena: !!ayik, sv, oda: D.A.odaBul(x) };
  if (ayik) { d.y += s.ucar ? 420 : 560 + D.R() * 160; d.yerde = false; } else if (s.ucar) d.y += s.ucar; D.dusmanlar.push(d); return d;
}
const atYap = (D, x) => ({ id: D.kimlik++, x, y: D.A.yer(x), vx: 0, vy: 0, yon: 1, en: 40, boy: 150, yerde: true, havada: 0, birak: 0, cekim: 1, t: 0, sahip: null });
const hal = (c, h) => { c.hal = h; c.t = 0; c.vurulan.clear(); };
const kutuda = (c, k, h) => { const x0 = c.yon > 0 ? c.x + k[0] : c.x - k[0] - k[2], y0 = c.y + k[1]; return h.x + h.en > x0 && h.x - h.en < x0 + k[2] && h.y + h.boy > y0 && h.y < y0 + k[3]; };

function adim(D, girdiler) {
  D.olay.length = 0; D.zaman += DT;
  D.oyuncular.forEach((p, i) => oyuncuAdim(D, p, girdiler[i] | 0));
  for (const d of D.dusmanlar) dusmanAdim(D, d);
  // düşmanlar iç içe geçmez
  const L = D.dusmanlar; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.hal == 'olu' || b.hal == 'olu' || abs(a.y - b.y) > 60) continue; const u = (a.en + b.en) * 1.15 - abs(a.x - b.x); if (u > 0) { const q = min(u * .5, 1.6) * (a.x < b.x ? -1 : 1); if (!a.duvarda) a.x += q; if (!b.duvarda) b.x -= q; } }
  for (let i = L.length - 1; i >= 0; i--) if (L[i].hal == 'olu' && L[i].t > L[i].s.olumSure) { const y = L[i].yuva; if (y) { y.d = null; y.bos = 0; } L.splice(i, 1); }
  yuvaAdim(D); kisiAdim(D); kesifAdim(D);
  yanAdim(D); gecikAdim(D); mermiAdim(D); atAdim(D); korAdim(D); arenaAdim(D);
}

// uzaktaki düşman uyutulur, yaklaşınca doğar: uzun haritada yalnız oyuncunun çevresi çalışır
function yuvaAdim(D) {
  D.yuT = (D.yuT || 0) + 1; if (D.yuT % 12 != 1) return; const T = DT * 12;
  for (const y of D.yuva) { let u = 1e9; for (const p of D.oyuncular) u = min(u, abs(p.x - y.x)); if (!y.d) { if (y.bos < 99) y.bos += T; if (u < 1700 && !D.engel && (y.bos >= 99 || y.bos > (y.sure || 45) && u > 900)) yuvaDoldur(D, y); } else if (u > 2500 && abs(y.d.x - y.x) < 1500 && y.d.hal != 'olu' && !D.oyuncular.some(p => abs(p.x - y.d.x) < 1500)) { const i = D.dusmanlar.indexOf(y.d); if (i >= 0) D.dusmanlar.splice(i, 1); y.d = null; y.bos = 99; } }
}
// gezen halk: bekler, yürür; oyuncu yaklaşınca durur
function kisiAdim(D) {
  for (const c of D.kisiler) { if (!c.gezer) continue; let u = 1e9; for (const p of D.oyuncular) u = min(u, abs(p.x - c.x)); if (u > 1800) continue; c.t += DT; c.gezT -= DT; if (u < 170) { c.istek = 0; c.gezT = max(c.gezT, .8); } else if (c.gezT <= 0) { const yol = c.gezer; c.istek = c.istek ? 0 : c.x > c.evX + yol * .6 ? -1 : c.x < c.evX - yol * .6 ? 1 : D.R() < .5 ? -1 : 1; c.gezT = c.istek ? D.R.ara(2, 5) : D.R.ara(2, 7); }
    if (c.istek && abs(c.x + c.istek * 4 - c.evX) > c.gezer) c.istek *= -1; if (c.istek) c.yon = c.istek; c.vx = yakla(c.vx, c.istek * (c.hizi || 62), 260 * DT); c.x += c.vx * DT; c.y = D.A.yer(c.x); }
}
// yeni yer keşfi
function kesifAdim(D) { if (D.yuT % 12 != 5) return; for (const p of D.oyuncular) { p.oda = D.A.odaBul(p.x); const b = D.bolum(p.x); if (b && p.bolK != b.kod) { p.bolK = b.kod; const yeni = !p.kesif.has('b_' + b.kod); p.kesif.add('b_' + b.kod); olay(D, 'bolum', { c: p, b, yeni }); } const y = D.bolge.yer?.find(y => p.x >= y.x0 && p.x <= y.x1); if (!y) p.yerK = null; else { if (p.yerK != y.kod) { p.yerK = y.kod; const yeni = !p.kesif.has(y.kod); p.kesif.add(y.kod); olay(D, 'yer', { c: p, q: y, yeni }); if (yeni && y.xp) xpVer(D, p, y.xp); } gorevSay(D, p, 'kesif', y.kod); } } }

/* ---- oyuncu ---- */
function oyuncuAdim(D, p, tus) {
  const S = p.s, yeni = tus & ~p.tus; p.tus = tus;
  p.tV = yeni & VUR ? .20 : max(0, p.tV - DT); p.tZ = yeni & ZIPLA ? .13 : max(0, p.tZ - DT); p.tA = yeni & ATIL ? .16 : max(0, p.tA - DT); p.tO = yeni & OZEL ? .2 : max(0, p.tO - DT); p.tK = yeni & KALKAN ? .18 : max(0, p.tK - DT); p.savB = max(0, p.savB - DT); p.keskin = max(0, p.keskin - DT); p.ofke = max(0, p.ofke - DT); p.sonB = max(0, p.sonB - DT); p.tE = yeni & ETKI ? .15 : max(0, p.tE - DT); p.tI = yeni & IKSIR ? .3 : max(0, p.tI - DT); p.iksB = max(0, p.iksB - DT); for (let i = 0; i < 2; i++) { p.tG[i] = yeni & (i ? GUC2 : GUC1) ? .22 : max(0, p.tG[i] - DT); p.gB[i] = max(0, p.gB[i] - DT); }
  if (p.tI > 0 && p.iksir > 0 && p.iksB <= 0 && p.can > 0 && p.can < p.canEn) { p.iksir--; p.iksB = 8; p.tI = 0; p.can = min(p.canEn, p.can + p.canEn * .45); olay(D, 'sifa', { c: p, n: Math.round(p.canEn * .45), iksir: 1 }); }
  p.korunma = max(0, p.korunma - DT); p.komboT = max(0, p.komboT - DT); if (!p.komboT) p.kombo = 0;
  if (p.don > 0) { p.don -= DT; return; }
  { const z = D.A.yer(p.x); if (p.y < z - 500) { p.y = z; p.vy = 0; p.yerde = true; } } // dünyadan düşmeye karşı güvenlik
  yakinBul(D, p); if (p.tE > 0 && p.can > 0 && etki(D, p)) p.tE = 0;
  p.t += DT; p.birak = max(0, p.birak - DT); p.atilB = max(0, p.atilB - DT); p.cekim = 1;
  if (S.kalkan && p.hal != 'kalkan') p.dayan = min(S.kalkan.dayan, p.dayan + S.kalkan.dolum * DT);
  const yatay = (tus & SAG ? 1 : 0) - (tus & SOL ? 1 : 0), sal = S.saldiri[p.hal];
  const zipla = () => { if (p.tZ <= 0) return false; if (tus & ASA && p.yerde && p.zem?.tek) { p.birak = .22; p.yerde = false; p.vy = -60; p.havada = .2; p.tZ = 0; return true; } if (p.yerde || p.havada < .09 && p.vy <= 0 || p.zipHak > 0) { const ikinci = !(p.yerde || p.havada < .09 && p.vy <= 0); if (ikinci) p.zipHak--; p.vy = S.zipla * (ikinci ? .88 : 1); p.yerde = false; p.havada = .1; p.tZ = 0; p.zipKes = 1; hal(p, 'serbest'); olay(D, 'zipla', { c: p, ikinci }); return true; } return false; };
  const atil = () => { if (p.tA <= 0 || p.atilB > 0 || !p.yerde && !p.havaAtil) return false; if (!p.yerde) p.havaAtil = 0; if (yatay) p.yon = yatay; p.tA = 0; p.atilB = S.atil.bekle; p.korunma = max(p.korunma, S.atil.dokunulmaz); hal(p, 'atil'); olay(D, 'atil', { c: p }); const B = S.ek.atilPatla; if (B) { olay(D, B.olay, { c: p, x: p.x, y: p.y, r: B.r }); alanVur(D, p, p.x, p.y + 50, B.r, B); } return true; };
  const saldir = ad => { if (yatay) p.yon = yatay; p.tV = 0; hal(p, ad); const s = S.saldiri[ad]; if (p.yerde) { const on = D.dusmanlar.some(d => d.hal != 'olu' && (d.x - p.x) * p.yon > -10 && abs(d.x - p.x) < 62 + d.en && abs(d.y - p.y) < 90); p.vx = on ? p.yon * min(30, s.ileri) : p.yon * s.ileri; } if (s.mermi) p.nis = nisan(D, p, s.mermi); p.atti = 0; olay(D, 'salla', { c: p, ad }); return true; };
  const ozel = () => { if (p.tO <= 0 || p.enerji < 100 || !p.yerde) return false; p.enerji = 0; p.tO = 0; p.vx = 0; p.patla = p.atti = 0; hal(p, 'ozel'); p.korunma = max(p.korunma, S.saldiri.ozel.koru || 1.2); olay(D, 'ozel', { c: p }); return true; };
  // beceriler: her sınıfın bekleme süreli iki hareketi
  const guc_ = () => { for (let i = 0; i < 2; i++) { const ad = i ? 'g2' : 'g1', s = S.saldiri[ad]; if (p.tG[i] <= 0 || p.gB[i] > 0 || !s || !p.yerde && !s.hava || p.sv < (s.sv || 1)) continue; p.tG[i] = 0; p.gB[i] = s.bekle * (1 - (S.ek.gucHiz || 0)); saldir(ad); p.vurulan.clear(); if (s.koru) p.korunma = max(p.korunma, s.koru); if (s.zipla) { p.vy = s.zipla; p.yerde = false; p.havada = .1; } if (s.can) { const n = Math.round(p.canEn * s.can); canVer(p, n); olay(D, 'sifa', { c: p, n, az: 1 }); } if (s.ofke) p.ofke = max(p.ofke, s.ofke); olay(D, 'beceri', { c: p, i, s }); return true; } return false; };
  const asagi = () => { p.tV = 0; if (S.saldiri.asagi) { saldir('asagi'); p.vy = 330; } else { hal(p, 'dalisHava'); p.vy = 180; olay(D, 'dalisBas', { c: p }); } return true; };
  const savun = () => { // sınıfın savunması: kalkan ve küre basılı tutulur, ötekiler tek hareket
    const V = S.savun; if (V.tur == 'kalkan') { if (!(tus & KALKAN) || !p.yerde) return false; hal(p, 'kalkan'); olay(D, 'kalkan', { c: p }); return true; }
    if (p.tK <= 0 || p.savB > 0 || V.tur != 'golge' && !p.yerde) return false; p.tK = 0; p.savB = V.bekle; p.korunma = max(p.korunma, V.koru); if (yatay && V.tur != 'geri') p.yon = yatay; const x0 = p.x, y0 = p.y;
    if (V.tur == 'geri') { saldir('geri'); p.vx = -p.yon * V.hiz; p.vy = V.zipla; p.yerde = false; p.havada = .1; } else if (V.tur == 'golge') { golgeAdim(D, p, V); hal(p, 'golge'); p.vx = 0; p.vy = 0; p.keskin = V.keskin; olay(D, 'golge', { c: p, x0, y0, x: p.x, y: p.y }); }
    else { p.ofke = V.ofke; saldir('kukre'); p.vx = 0; for (const m of D.mermiler) if (m.dost == null && !m.sap && abs(m.x - p.x) < 260 && abs(m.y - p.y) < 200) { m.dost = p.id; m.vx *= -1; m.t = 0; } } return true;
  };
  const bas = () => { // yeni bir eylem seçer
    if (ozel() || guc_() || atil() || zipla()) return true;
    if (p.tV > 0) { if (p.yerde) return saldir(tus & YUK ? 'yukari' : 'v1'); if (tus & ASA) return asagi(); return saldir('h1'); }
    return false;
  };
  const sur = (h, k = 1) => { const a = p.yerde ? S.ivme : S.havaIvme; p.vx = yakla(p.vx, h * S.hiz, a * k * DT); };

  switch (p.hal) {
    case 'serbest':
      if (yatay) p.yon = yatay; sur(yatay);
      if (p.zipKes && p.vy > 0 && !(tus & ZIPLA)) { p.vy *= .52; p.zipKes = 0; }
      if (!bas()) savun();
      break;
    case 'bin': { // at üstünde: hızlı, tek zıplama; vurunca ya da atılınca iner
      const B = S.binek; if (yatay) p.yon = yatay; p.vx = yakla(p.vx, yatay * B.hiz, (p.yerde ? yatay && sign(p.vx) != -yatay ? B.ivme : B.ivme * 1.7 : B.ivme * .5) * DT);
      if (p.zipKes && p.vy > 0 && !(tus & ZIPLA)) { p.vy *= .6; p.zipKes = 0; }
      if (p.tZ > 0 && p.yerde) { p.vy = B.zipla; p.yerde = false; p.havada = .1; p.tZ = 0; p.zipKes = 1; olay(D, 'atZipla', { c: p }); }
      if (p.tV > 0 || p.tA > 0) { in_(D, p); p.tV = min(p.tV, .1); } break;
    }
    case 'kalkan': // bas() dönmeye izin verir
      sur(yatay * .28); if (yatay && p.t > .25) p.yon = yatay;
      if (!bas() && !(tus & KALKAN) && p.t > .2) hal(p, 'serbest'); if (!p.yerde) hal(p, 'serbest');
      break;
    case 'atil': {
      const u = p.t / S.atil.sure; p.vx = p.yon * S.atil.hiz * (u < .7 ? 1 : 1 - (u - .7) * 2.2); p.cekim = 0; if (!p.yerde) p.vy = 0;
      const V = S.saldiri.atilV; if (V && u < .85) for (const d of D.dusmanlar) if (d.hal != 'olu' && !p.vurulan.has(d.id) && kutuda(p, V.kutu, d)) { p.vurulan.add(d.id); dusmanVur(D, p, d, V, 'ok', p.yon); }
      if (u >= 1) { hal(p, 'serbest'); p.vx = p.yon * S.hiz * (yatay ? 1 : .4); } else if (u > .55 && p.tV > 0) bas(); else if (u > .4 && p.tZ > 0) zipla();
      break;
    }
    case 'golge': p.cekim = 0; p.vx = p.vy = 0; if (p.t > .16) { hal(p, 'serbest'); bas(); } break;
    case 'dalisHava':
      if (p.t > .14) { p.vy = -1250; p.vx = 0; p.cekim = 0; } else p.vx *= .8; break;
    case 'darbe': p.vx = yakla(p.vx, 0, 900 * DT); if (p.t > .32) hal(p, 'serbest'); break;
    case 'kirik': p.vx = yakla(p.vx, 0, 900 * DT); if (p.t > .95) { p.dayan = S.kalkan.dayan * .6; hal(p, 'serbest'); } break;
    case 'savrul': if (p.yerde && p.t > .12) { p.vx = yakla(p.vx, 0, 1300 * DT); if (p.t > .75) { hal(p, 'kalk'); p.korunma = 1.0; } } break;
    case 'kalk': p.vx = 0; if (p.t > .30) hal(p, 'serbest'); break;
    case 'olu': p.vx = yakla(p.vx, 0, 900 * DT); if (p.t > 2.6) { p.x = p.donus; p.y = D.A.yer(p.x); p.can = p.canEn; p.enerji = 0; p.vx = p.vy = 0; p.yerde = true; p.yon = 1; p.korunma = 2; hal(p, 'kalk'); p.oda = D.A.odaBul(p.x); if (D.arena && D.arena.hal == 'savas') arenaBirak(D); olay(D, 'diril', { c: p }); } break;
    default: if (sal) {
      if (sal.kay && p.t >= sal.kay[0] && p.t <= sal.kay[1]) { p.vx = p.yon * sal.kay[2]; } else if (sal.yuru) { if (yatay) p.yon = yatay; p.vx = yakla(p.vx, yatay * S.hiz * sal.yuru, 2600 * DT); } else if (p.yerde) p.vx = yakla(p.vx, 0, (p.t < .12 ? 500 : 1500) * DT); else { sur(yatay * .75, p.hal == 'geri' && !yatay ? .3 : .6); p.cekim = p.t < sal.vur[1] + .06 && p.vy < 120 ? .42 : 1; }
      if ((p.hal[0] == 'h' || p.hal == 'asagi' || p.hal == 'geri' && p.t > .15) && p.yerde) { hal(p, 'serbest'); break; }
      if (sal.tekrar && p.t >= sal.vur[0] && p.t <= sal.vur[1]) { const n = Math.floor((p.t - sal.vur[0]) / sal.tekrar); if (n >= p.atti) { if (!p.atti) artEkle(D, p, sal); p.atti = n + 1; p.vurulan.clear(); if (sal.golge) golgeVur(D, p, sal); else olay(D, 'tur', { c: p }); } }
      if (sal.cek && p.t >= sal.vur[0] && p.t <= sal.vur[1]) for (const d of D.dusmanlar) { const x = p.x - d.x; if (d.hal != 'olu' && !d.s.bey && abs(x) < sal.cek && abs(x) > 60 && abs(d.y - p.y) < 160) d.vx = yakla(d.vx, sign(x) * 330, 2600 * DT); } // girdap içine çeker
      if (!p.atti && !sal.tekrar && p.t >= sal.vur[0]) { p.atti = 1; ozelVur(D, p, sal); }
      if (sal.kutu && p.t >= sal.vur[0] && p.t <= sal.vur[1] + DT) for (const d of D.dusmanlar) if (d.hal != 'olu' && !p.vurulan.has(d.id) && kutuda(p, sal.kutu, d)) { p.vurulan.add(d.id); dusmanVur(D, p, d, sal, p.hal); }
      if (p.hal == 'ozel' && p.t >= sal.vur[0] && !p.patla) { p.patla = 1; if (sal.patla !== 0) olay(D, 'patla', { c: p, x: p.x, y: p.y }); } if (p.hal != 'ozel') p.patla = 0;
      if (p.t >= sal.zincir) { // zincirleme ya da iptal
        if (ozel() || guc_() || atil() || zipla()) break;
        if (p.tV > 0) { if (p.yerde && tus & YUK && p.hal != 'yukari') { saldir('yukari'); break; } if (!p.yerde && tus & ASA && p.hal != 'asagi') { asagi(); break; } if (sal.sonra && (sal.sonra[0] == 'h') == !p.yerde) { saldir(sal.sonra); break; } saldir(p.yerde ? 'v1' : 'h1'); break; }
        if (savun()) break;
      } else if (p.tA > 0 && p.t < sal.vur[0] * .8 && p.hal != 'ozel' && atil()) break; else if (p.tK > 0 && S.savun.tur != 'kalkan' && p.t < sal.vur[0] * .8 && p.hal != 'ozel' && savun()) break;
      if (p.t >= sal.sure) hal(p, 'serbest');
    }
  }
  const od = p.oda && D.A.oda.length ? [p.oda.x0, p.oda.x1] : null, h = yurut(D.A, p, DT, D.engel || od);
  if (h > 0) { p.havaAtil = 1; p.zipHak = 1; if (p.hal == 'dalisHava') { hal(p, 'dalis'); olay(D, 'carp', { c: p, x: p.x, y: p.y }); } else olay(D, 'in', { c: p, h }); } if (p.yerde) { p.zipHak = 1; p.havaAtil = 1; }
  for (const q of D.bolge.sunak) if (abs(p.x - q) < 90 && p.yerde && p.donus != q) { p.donus = q; p.kesif.add('kor' + q); olay(D, 'sunak', { x: q, c: p }); }
  if (D.bolge.sunak.some(q => abs(p.x - q) < 80) && p.can < p.canEn && p.can > 0) { p.can = min(p.canEn, p.can + 26 * DT); p.sifa = 1; } else p.sifa = 0;
}
function oyuncuVur(D, d, p, s, m) { // m: mermi; vuran uzaktaysa ona dokunulmaz
  if (p.korunma > 0 || p.hal == 'olu') return;
  if (p.at) in_(D, p);
  const yon = m ? sign(m.vx) : sign(p.x - d.x) || d.yon, vx = m ? m.x : d.x, S = p.s.kalkan, on = p.yon == -yon || S?.her;
  if (p.hal == 'kalkan' && on) {
    if (p.t <= S.savustur) { p.don = .12; if (!m) { d.don = .16; hal(d, 'sersem'); d.vx = yon * -120; } enerjiVer(p, 26); p.korunma = .35; p.dayan = min(S.dayan, p.dayan + 40); olay(D, 'savustur', { x: m ? p.x + p.yon * 34 : (p.x + vx) / 2 + p.yon * 6, y: p.y + 84, c: p, d }); const B = p.s.ek.savDalga; if (p.s.ek.savCan) { canVer(p, p.canEn * p.s.ek.savCan); olay(D, 'yan', { d: p, tur: 'isik' }); } if (B) { olay(D, B.olay, { c: p, d: p, x: p.x + p.yon * 40, y: p.y }); alanVur(D, p, p.x, p.y + 50, B.r, B); } return 'sek'; }
    if (m && p.s.ek.ayna && !s.kirici) { olay(D, 'blok', { x: p.x + yon * -34, y: p.y + 76, c: p, d }); return 'sek'; }
    if (!s.kirici) { p.can = max(1, p.can - s.hasar * S.sizan); p.dayan -= S.bedel * s.guc * .8; p.vx = yon * (120 + s.guc * 60); p.don = .05; if (!m) d.don = .05; olay(D, 'blok', { x: p.x + p.yon * 34, y: p.y + 76, c: p, d }); if (!m && d.hal != 'olu') { if (p.s.ek.ayna) { d.yavas = max(d.yavas || 0, p.s.ek.ayna); olay(D, 'buz', { c: p, x: d.x, y: d.y, r: 70 }); } if (p.s.ek.diken) { olay(D, 'yan', { d, tur: 'isik' }); incit(D, p, d, Math.round(p.s.ek.diken * guc(p.sv)), 'isik'); } } if (p.dayan <= 0) { p.dayan = 0; hal(p, 'kirik'); olay(D, 'kirildi', { c: p, x: p.x, y: p.y + 80 }); } return; }
  }
  const h = Math.round(s.hasar * D.R.ara(.9, 1.1) * (p.s.ek.azalt || 1)); p.can -= h; enerjiVer(p, 6); p.don = s.don; if (!m) d.don = s.don * .8; p.yon = -yon; p.vx = yon * s.itme[0];
  olay(D, 'yara', { c: p, d, x: p.x, y: p.y + 74, hasar: h, yon, guc: s.guc });
  const N = p.s.ek.sonNefes; if (p.can <= 0 && N && p.sonB <= 0) { p.can = Math.round(p.canEn * N.can); p.sonB = N.bekle; p.korunma = 1.8; if (N.ofke) p.ofke = N.ofke; hal(p, 'darbe'); olay(D, 'direnc', { c: p, isik: !N.ofke }); return; }
  if (p.can <= 0) { p.can = 0; p.vy = 330; p.yerde = false; hal(p, 'olu'); olay(D, 'oyuncuOldu', { c: p }); return; }
  if (s.itme[1] > 200) { p.vy = s.itme[1]; p.yerde = false; hal(p, 'savrul'); p.korunma = .5; } else { hal(p, 'darbe'); p.korunma = .55; }
}
/* ---- sınıfların uzak vuruşları ---- */
// nişan yardımı: önündeki en yakın düşmanın yüksekliğine döner (sınırlı açı)
function nisan(D, p, M) {
  if (M.sabit) return 0; let h = null, u = M.uzak || 640; const y0 = p.y + M.y; for (const d of D.dusmanlar) { const x = (d.x - p.x) * p.yon; if (d.hal == 'olu' || x < 20 || x > u) continue; const a = Math.atan2(d.y + d.boy * .55 - y0, max(30, x - M.x)); if (abs(a) < .75) { u = x; h = a; } } return h == null ? 0 : sin_(h + (M.cekim ?? 300) * u * .5 / (M.hiz * M.hiz), -.7, .7);
}
const mermiYap = (D, p, s, x, y, a, yon = p.yon) => { const M = s.mermi; D.mermiler.push({ id: D.kimlik++, x, y, vx: yon * Math.cos(a) * M.hiz, vy: Math.sin(a) * M.hiz, t: 0, s, d: null, dost: p.id, tur: M.tur || 'ok', del: M.del || 0, cekim: M.cekim ?? 300, omur: M.omur || 1.1, alev: M.alev || s.yak?.tur == 'ates', gecti: [] }); };
// dibine giren ya da ayak altında kalan düşman ıskalanmasın: vuruş onun gövdesinden başlar
function cikis(D, p, M) { let h = null, u = M.x + 75; for (const d of D.dusmanlar) { const x = (d.x - p.x) * p.yon; if (d.hal != 'olu' && x > -d.en && x < u && abs(d.y - p.y) < 120) { u = x; h = d; } } const y = p.y + M.y; return h ? [p.x + p.yon * max(8, min(M.x, u - 8)), sin_(y, h.y + 8, max(h.y + 10, h.y + h.boy - 8)), 1] : [p.x + p.yon * M.x, y, 0]; }
function artEkle(D, p, s) { for (const q of s.art || []) D.gecik.push({ t: q.t, tur: 'art', p: p.id, x: p.x + p.yon * q.x, y: p.y, yon: p.yon, q }); }
function ozelVur(D, p, s) {
  artEkle(D, p, s); if (s.dalga) { const M = s.dalga.mermi; for (const a of M.aci || [0]) mermiYap(D, p, s.dalga, p.x + p.yon * M.x, p.y + M.y, a * Math.PI / 180); olay(D, 'dalga', { c: p, x: p.x + p.yon * M.x, y: p.y + M.y, tur: M.tur }); }
  if (s.mermi) { const M = s.mermi, [x, y, dib] = cikis(D, p, M); if (dib) p.nis = 0; for (const a of M.aci || [0]) mermiYap(D, p, s, x, y, p.nis + a * Math.PI / 180); olay(D, 'atis', { c: p, x, y, s, yon: p.yon }); }
  if (s.yer) olay(D, 'ez', { d: p, x: p.x + p.yon * s.yer, y: p.y }); if (s.sutun) olay(D, 'sutun', { c: p, x: p.x + p.yon * s.sutun, y: D.A.yer(p.x + p.yon * s.sutun) });
  if (s.sersem) olay(D, 'nara', { c: p });
  if (s.yagmur) { const Y = s.yagmur, x = p.x + p.yon * Y.x; for (let i = 0; i < Y.n; i++) D.gecik.push({ t: Y.bas + i * Y.ara, tur: 'ok', p: p.id, x: x + D.R.ara(-Y.en, Y.en), yon: p.yon, s: Y.s }); olay(D, 'yagmur', { c: p, x, y: p.y }); }
  if (s.yildirim) for (let i = 0; i < s.yildirim.n; i++) D.gecik.push({ t: i * s.yildirim.ara, tur: 'yildirim', p: p.id, i, x: p.x, yon: p.yon, s });
  if (s.sifa) sifaVer(D, p.x, 340, s.sifa);
}
function sifaVer(D, x, r, u, az) { for (const q of D.oyuncular) if (q.hal != 'olu' && abs(q.x - x) < r) { const n = Math.round(min(q.canEn - q.can, q.canEn * u)); if (az && n < 1) continue; q.can += n; olay(D, 'sifa', { c: q, n, az }); } }
const enerjiVer = (p, n) => { p.enerji = min(100, p.enerji + n * (1 + (p.s.ek.enerji || 0))); };
const canVer = (p, n) => { if (p.hal != 'olu') p.can = min(p.canEn, p.can + n); };
function alanVur(D, p, x, y, r, s, bas = 0) { for (const d of D.dusmanlar) if (d.hal != 'olu' && abs(d.x - x) < r + d.en && y > d.y - r && y < d.y + d.boy + r) dusmanVur(D, p, d, s, 'ok', sign(d.x - x) || bas || p.yon); }
function gecikAdim(D) { // zamanı gelince düşen oklar ve yıldırımlar
  for (let i = D.gecik.length - 1; i >= 0; i--) {
    const g = D.gecik[i]; if (g.tur == 'patla') { const S = g.s.sutun, y = D.A.yer(g.x); if (!g.uy) { g.uy = 1; g.yy = y; olay(D, 'isaret', { x: g.x, y, r: S.r, s: g.t, tur: S.tur }); } g.t -= DT; if (g.t > 0) continue; D.gecik.splice(i, 1); if (g.d.hal == 'olu') continue; olay(D, 'patlak', { x: g.x, y: y + 20, r: S.r, tur: S.tur }); for (const p of D.oyuncular) if (abs(p.x - g.x) < S.r * .8 + p.en && p.y < y + S.r * 1.3) oyuncuVur(D, { ...g.d, x: g.x }, p, g.s); continue; } g.t -= DT; if (g.t > 0) continue; D.gecik.splice(i, 1); const p = D.oyuncular.find(q => q.id == g.p); if (!p || p.hal == 'olu') continue;
    if (g.tur == 'ok') { const y = D.A.yer(g.x) + 620; mermiYap(D, p, g.s, g.x - g.yon * 150, y, -1.33, g.yon); continue; }
    if (g.tur == 'art') { // ardından gelen etki: artçı, yarık, ışık sütunu, kutsal toprak
      const q = g.q, x = q.takip ? p.x : g.x, y = D.A.yer(x); if (x < D.A.x0 || x > D.A.x1 || !q.takip && y > g.y + 90) continue; olay(D, q.olay, { c: p, d: p, x, y, r: q.r }); alanVur(D, p, x, y + 40, q.r, q.s, g.yon); if (q.sifa) sifaVer(D, x, q.r, q.sifa, 1); continue;
    }
    const Y = g.s.yildirim, L = D.dusmanlar.filter(d => d.hal != 'olu' && abs(d.x - p.x) < Y.uzak && abs(d.y - p.y) < 420).sort((a, b) => (a.yil || 0) - (b.yil || 0) || abs(a.x - p.x) - abs(b.x - p.x)), h = L[0], x = h ? h.x : p.x + (g.i % 2 ? -1 : 1) * (110 + g.i * 46); if (h) h.yil = D.zaman; const y = h ? h.y : D.A.yer(x); olay(D, 'yildirim', { x, y, c: p }); alanVur(D, p, x, y + 40, Y.r, g.s);
  }
}
/* ---- gölge adımı: önündeki düşmanın arkasına, yoksa ileri ---- */
const ucar_ = (D, x, y) => { const e = D.engel || [D.A.x0, D.A.x1]; return x > e[0] + 30 && x < e[1] - 30 && D.A.yer(x) < y + 70; };
function golgeAdim(D, p, V) {
  let h = null, u = V.uzak; for (const d of D.dusmanlar) { const x = (d.x - p.x) * p.yon; if (d.hal != 'olu' && x > -60 && abs(x) < u && abs(d.y - p.y) < 170) { u = abs(x); h = d; } }
  if (h) { for (const y of [p.yon, -p.yon]) { const x = h.x + y * (h.en + 34); if (ucar_(D, x, h.y)) { p.x = x; p.y = max(D.A.yer(x), h.s.ucar ? h.y - 30 : h.y); p.yon = -y; p.yerde = false; p.havada = .1; return; } } }
  for (let i = 0; i < V.ileri / 12; i++) { const x = p.x + p.yon * 12; if (!ucar_(D, x, p.y - 30)) break; p.x = x; p.y = max(p.y, D.A.yer(x)); }
}
function golgeVur(D, p, s) { // özel güç: düşmandan düşmana sıçrar
  const L = D.dusmanlar.filter(d => d.hal != 'olu' && abs(d.x - p.x) < s.golge && abs(d.y - p.y) < 260).sort((a, b) => (a.gol || 0) - (b.gol || 0) || abs(a.x - p.x) - abs(b.x - p.x)), d = L[0], x0 = p.x, y0 = p.y; if (!d) { p.yon *= -1; olay(D, 'golge', { c: p, x0, y0, x: p.x, y: p.y, vur: 1 }); return; }
  d.gol = D.zaman; const y = p.atti % 2 ? 1 : -1, x = d.x + y * (d.en + 30); if (ucar_(D, x, d.y)) { p.x = x; p.yon = -y; } else p.yon = sign(d.x - p.x) || p.yon; p.y = max(D.A.yer(p.x), d.s.ucar ? d.y - 30 : d.y); p.yerde = false; p.havada = .1; p.vx = p.vy = 0; olay(D, 'golge', { c: p, x0, y0, x: p.x, y: p.y, vur: 1 }); dusmanVur(D, p, d, s, 'ozel', p.yon);
}
function dusmanVur(D, p, d, s, ad, yn) {
  const E = p.s.ek, zar = D.R() < .12 + (E.kritik || 0), kes = p.keskin > 0 && ad != 'ozel', kr = zar || kes, z = d.hal == 'sersem' ? 1.5 : 1, h = Math.round(s.hasar * guc(p.sv) * (E.silah || 1) * D.R.ara(.9, 1.1) * (kes ? 2.2 : kr ? 1.6 : 1) * (p.ofke > 0 ? 1.25 : 1) * (d.can < d.canEn / 3 ? 1 + (E.infaz || 0) : 1) * z), yon = yn ? yn : ad == 'ozel' || ad == 'dalis' || ad == 'kukre' ? sign(d.x - p.x) || p.yon : p.yon, A = d.s.agirlik;
  if (kes) p.keskin = 0; d.can -= h; d.don = s.don + (kr ? .03 : 0); if (ad != 'ok') p.don = max(p.don, s.don * (p.vurulan.size > 1 ? .4 : 1)); p.kombo++; p.komboT = 2.4; if (ad != 'ozel' && !s.oz) enerjiVer(p, 4 + s.guc * 1.5); if (E.emme) canVer(p, h * E.emme); if (kr && E.krCan) canVer(p, p.canEn * E.krCan);
  if (!p.yerde && ad[0] == 'h' && ad != 'ozel') p.vy = max(p.vy, 190);
  olay(D, 'vurus', { d, c: p, x: d.x - yon * d.en * .4, y: sin_(ad == 'ok' ? d.y + d.boy * .6 : p.y + (ad == 'yukari' ? 100 : 74), d.y + 24, d.y + d.boy - 14), yon, guc: s.guc, hasar: h, kr, ad });
  if (s.yak) { d.yan = { ...s.yak, t: s.yak.sure, k: .5, p: p.id }; } if (s.yavas) d.yavas = max(d.yavas || 0, s.yavas); if (!s.ikincil && d.can > 0) for (const g of E.vur) if (D.R() < g.sans) silahGucu(D, p, d, g);
  d.vurT = .22; if (d.can <= 0) { oldur(D, p, d, yon, s); return; }
  // zırhlı düşman birikmiş hasar taşınca sarsılır
  d.zirh += h * (s.guc > 2 ? 1.4 : 1) * (1 + (E.zirhK || 0)); d.zirhT = 1.8;
  if (d.zirh < d.s.zirh && d.hal != 'sersem') { d.vx += yon * s.itme[0] * A * .4; return; }
  d.zirh = 0; const sers = d.hal == 'sersem' && d.t < 1.1 && s.guc < 3; d.yon = -yon; d.vx = yon * s.itme[0] * (d.s.zirh ? .7 : 1);
  const kal = s.itme[1] * (d.s.zirh ? A : 1) * (d.yerde ? 1 : .8);
  if (kal > 60 && (s.itme[1] > 100 || !d.yerde)) { d.vy = max(kal, d.yerde ? 0 : 240); d.yerde = false; hal(d, 'savrul'); } else if (!d.yerde) { d.vy = max(d.vy, 230); hal(d, 'savrul'); } else if (s.sersem && !d.s.bey) { hal(d, 'sersem'); } else if (!sers) { hal(d, 'darbe'); d.sers = s.sers; }
}

function oldur(D, p, d, yon, s) {
  const A = d.s.agirlik; d.can = 0; d.yan = null; d.vx = yon * max(220, s.itme[0]) * (.5 + A * .5); d.vy = max(200, s.itme[1] * .8) * (.4 + A * .6); d.yerde = false; hal(d, 'olu'); D.say.olen++; const n = d.s.kor; for (let i = 0; i < n; i++) D.korlar.push({ id: D.kimlik++, x: d.x, y: d.y + 50, vx: D.R.ara(-170, 170), vy: D.R.ara(240, 520), t: 0 }); for (let i = d.s.altin ? Math.round(D.R.ara(...d.s.altin)) : 0; i > 0; i--) D.korlar.push({ id: D.kimlik++, tur: 'altin', x: d.x, y: d.y + 50, vx: D.R.ara(-210, 210), vy: D.R.ara(280, 600), t: 0 }); olay(D, 'oldu', { d, yon }); esyaDus(D, d); for (const q of D.oyuncular) if (q == p || abs(q.x - d.x) < 1600) { xpVer(D, q, d.s.xp || 0); gorevSay(D, q, 'oldur', d.s.soy || d.tur, d.tur); }
  const E = p.s.ek; if (E.oldurCan) canVer(p, p.canEn * E.oldurCan); if (E.oldurTaze) { p.savB = 0; p.keskin = max(p.keskin, E.oldurTaze); } if (E.oldurSimsek) sicrat(D, p, d, E.oldurSimsek, { hasar: 26, itme: [160, 160], don: .03, sers: .4, guc: 2, oz: 1 }, 1);
}
// sarsmayan hasar: yanma, zehir, kanama, yakan kalkan
function incit(D, p, d, h, tur) { d.can -= h; d.vurT = .22; olay(D, 'yanma', { d, hasar: h, tur }); if (d.can <= 0) oldur(D, p, d, sign(d.x - p.x) || 1, { itme: [120, 200] }); }
// özel silahların gücü: yakar, yavaşlatır, sıçrar ya da can verir
function silahGucu(D, p, d, g) {
  if (g.yak) { if (!d.yan) olay(D, 'yan', { d, tur: g.yak.tur }); d.yan = { ...g.yak, hasar: g.yak.hasar * g.u, t: g.yak.sure, k: .5, p: p.id }; } else if (g.yavas) { d.yavas = max(d.yavas || 0, g.yavas * g.u); olay(D, 'buz', { c: p, x: d.x, y: d.y, r: 60 }); }
  else if (g.sicra) sicrat(D, p, d, g.sicra, { hasar: 9 * g.u, itme: [80, 60], don: .02, sers: .2, guc: 1, oz: 1, ikincil: 1 }, 1); else if (g.can) { canVer(p, p.canEn * g.can * g.u); olay(D, 'yan', { d: p, tur: 'isik' }); }
}
/* ---- eşya: düşme, çanta, takma ---- */
function esyaDus(D, d) { // herkes kendi ganimetini görür
  const V = D.veri.esyalar, q = V?.dus[d.s.dus || d.tur]; if (!q) return; for (const p of D.oyuncular) if (abs(p.x - d.x) < 1600) for (let i = d.s.bey ? 2 : 1; i > 0; i--) if (D.R() < q[0]) { const e = esyaYap(V, D.R, p.sinif, max(1, min(p.sv + 1, d.sv + 2) + Math.floor(D.R() * 3) - 1), q[1]); D.korlar.push({ id: D.kimlik++, tur: 'esya', sahip: p.id, e, x: d.x, y: d.y + 50, vx: D.R.ara(-120, 120), vy: D.R.ara(380, 560), t: 0 }); olay(D, 'esyaDustu', { c: p, x: d.x, y: d.y, e }); }
}
function esyaAl(D, p, e) { if (p.canta.length >= CANTA) return false; p.canta.push(e); olay(D, 'esyaAl', { c: p, e }); return true; }
// demircinin yanında geliştirme beşte bir ucuzdur
export const ucuz = (D, p) => D.kisiler.some(k => k.is?.includes('demirci') && abs(k.x - p.x) < 260) ? .8 : 1;
function esyaKomut(D, p, k) {
  const V = D.veri.esyalar, i = k.n | 0, e = p.canta[i]; if (!V) return;
  if (k.t == 'tak') { if (!e || takDurum(V, p, e)) return; const Y = esyaYer(V, p.sinif, esyaBul(V, e).tur), y = Y.includes(k.y) ? k.y : Y.find(a => !p.takili[a]) || Y[0], o = p.takili[y]; if (o) p.canta[i] = o; else p.canta.splice(i, 1); delete e.y; p.takili[y] = e; yetKur(D, p); olay(D, 'tak', { c: p, y }); }
  else if (k.t == 'cikar') { const o = YER.includes(k.y) && p.takili[k.y]; if (!o || p.canta.length >= CANTA) return; p.takili[k.y] = null; p.canta.push(o); yetKur(D, p); olay(D, 'tak', { c: p, y: k.y }); }
  else if (k.t == 'sat') { if (!e) return; const n = satis(V, e); p.canta.splice(i, 1); p.altin += n; olay(D, 'satis', { c: p, n, adet: 1 }); }
  else if (k.t == 'topluSat') { let n = 0, a = 0; p.canta = p.canta.filter(q => esyaBul(V, q).n > 1 || q.g > 0 || (n += satis(V, q), a++, false)); if (a) { p.altin += n; olay(D, 'satis', { c: p, n, adet: a }); } }
  else if (k.t == 'gelistir') { const q = YER.includes(k.y) ? p.takili[k.y] : e; if (!q || q.g >= GELIS) return; const b = Math.round(gelisBedel(V, q) * ucuz(D, p)); if (p.altin < b) return; p.altin -= b; q.g++; if (k.y) yetKur(D, p); olay(D, 'gelisti', { c: p, e: q }); }
  else if (k.t == 'goruldu') for (const q of p.canta) delete q.y;
}
function yanAdim(D) { for (const d of [...D.dusmanlar]) { const y = d.yan; if (!y || d.hal == 'olu') continue; y.t -= DT; y.k -= DT; if (y.k <= 0) { y.k += .5; const p = D.oyuncular.find(q => q.id == y.p); if (p) incit(D, p, d, Math.max(1, Math.round(y.hasar * guc(p.sv) * (p.s.saldiri.v1.hasar / D.veri.siniflar[p.sinif].saldiri.v1.hasar || 1))), y.tur); } if (y.t <= 0) d.yan = null; } }
// şimşek düşmandan düşmana sıçrar
function sicrat(D, p, d0, n, s, tam) { const gec = new Set([d0.id]); let a = d0; const v = { ...s, hasar: s.hasar * (tam ? 1 : .6), mermi: null, sicra: 0 }; while (n-- > 0) { let h = null, u = 290; for (const d of D.dusmanlar) { const q = Math.hypot(d.x - a.x, d.y - a.y); if (d.hal != 'olu' && !gec.has(d.id) && q < u) { u = q; h = d; } } if (!h) return; gec.add(h.id); olay(D, 'simsek', { c: p, x0: a.x, y0: a.y + a.boy * .55, x: h.x, y: h.y + h.boy * .55 }); dusmanVur(D, p, h, v, 'ok', sign(h.x - a.x) || 1); a = h; } }
function guduml(D, m) { let h = null, u = 440; const yn = sign(m.vx); for (const d of D.dusmanlar) { const x = (d.x - m.x) * yn, q = Math.hypot(d.x - m.x, d.y - m.y); if (d.hal != 'olu' && x > 0 && q < u) { u = q; h = d; } } if (!h) return; const hz = Math.hypot(m.vx, m.vy), a = Math.atan2(m.vy, m.vx * yn), b = Math.atan2(h.y + h.boy * .55 - m.y, (h.x - m.x) * yn), c = a + sin_(b - a, -m.s.mermi.gudum * DT, m.s.mermi.gudum * DT); m.vx = Math.cos(c) * hz * yn; m.vy = Math.sin(c) * hz; }

/* ---- düşman ---- */
function dusmanAdim(D, d) {
  if (d.don > 0) { d.don -= DT; return; }
  const S = d.s; d.t += DT; d.cekim = 1; d.yavas = max(0, (d.yavas || 0) - DT); const yv = d.yavas > 0 ? S.bey ? .72 : .45 : 1; d.vurT = max(0, (d.vurT || 0) - DT); d.zirhT -= DT; if (d.zirhT <= 0) d.zirh = max(0, d.zirh - 40 * DT);
  let h = null, u = 1e9; for (const p of D.oyuncular) if (p.hal != 'olu' && (d.arena || !D.engel)) { const q = abs(p.x - d.x) + abs(p.y - d.y) * .6; if (q < u) { u = q; h = p; } }
  const dx = h ? h.x - d.x : 0, dy = h ? h.y - d.y : 0, uz = abs(dx);
  switch (d.hal) {
    case 'dogus': d.vx = 0; d.yon = sign(dx) || d.yon; if (d.yerde || S.ucar) { hal(d, S.uyan || 'takip'); if (S.uyan) olay(D, 'uyan', { d }); } break; // pusudan aşağı atlar
    case 'kukre': d.vx = 0; if (d.t > S.dogusSure) hal(d, 'takip'); break;
    case 'bos': // oyuncu yok: evin çevresinde gezer
      d.gez -= DT; if (d.gez <= 0) { d.gez = D.R.ara(1.2, 3); d.istek = D.R() < .45 ? 0 : sign(d.evX + D.R.ara(-150, 150) - d.x); } if (d.istek) d.yon = d.istek; d.vx = yakla(d.vx, d.istek * S.hiz * .45, 600 * DT); if (d.duvarda) d.istek = -d.duvarda; if (S.ucar) d.vy = yakla(d.vy, sin_((D.A.yer(d.x) + S.ucar + 18 * Math.sin(d.t * 1.7) - d.y) * 3, -120, 120), 500 * DT);
      if (h && u < S.gor && abs(d.x - d.evX) < 620 && (!h.oda || h.oda == d.oda)) { hal(d, 'takip'); olay(D, 'farket', { d }); } break;
    case 'takip': {
      if (!h || !d.arena && (u > S.gor * 2.1 || abs(d.x - d.evX) > 900)) { hal(d, 'bos'); d.gez = 0; break; }
      if (S.cagir && d.can / d.canEn < S.cagir[d.cag || 0]) { d.cag = (d.cag || 0) + 1; hal(d, 'kukre'); olay(D, 'uyan', { d }); const od = d.oda, [a, b] = D.engel || [max(d.x - 500, od ? od.x0 : D.A.x0), min(d.x + 500, od ? od.x1 : D.A.x1)]; for (const x of [a + 160, b - 160]) { const L = S.cagirT || ['goblin', 'okcu']; dusmanEkle(D, L[d.cag > 1 && x > a + 200 ? 1 : 0], x, x < d.x ? 1 : -1, true, d.sv); } break; } // adamlarını çağırır
      d.bekle -= DT * yv; if (uz > 14) d.yon = sign(dx);
      const saldiran = D.dusmanlar.filter(q => q != d && q.hal == 'saldir').length, izin = saldiran < 2;
      // yakındaysa menzile girer, sırası değilse mesafesini korur
      const hed = S.mesafe ? S.mesafe + d.id % 3 * 30 : izin && d.bekle < .35 ? S.saldiri[0].uzak * .72 : 175 + d.id % 3 * 34; let ist = 0; if (uz > hed + 12) ist = 1; else if (uz < hed - (S.mesafe ? 150 : 46)) ist = S.mesafe ? -.85 : -.6;
      if (abs(dy) > 120 && uz < 60) ist = 0;
      // uçurumdan atlamaz
      const on = D.A.yer(d.x + d.yon * sign(ist) * 40); if (ist && d.yerde && !S.ucar && abs(on - d.y) > 95 && !d.zem?.tek) ist = 0; if (S.ucar && h) d.vy = yakla(d.vy, sin_((h.y + S.ucar + 26 * Math.sin(D.zaman * 1.9 + d.id) - d.y) * 3, -230, 230), 900 * DT);
      d.istek = ist; d.vx = yakla(d.vx, ist * d.yon * S.hiz * yv, 700 * DT);
      if (d.duvarda && d.yerde && !S.ucar && ist > 0) { d.vy = 620; d.yerde = false; d.vx = d.yon * S.hiz * 1.6; }
      if (d.bekle <= 0 && izin && d.yerde && abs(dy) < (S.dy || 110)) { const L = S.saldiri.filter(s => uz >= s.yakin && uz <= s.uzak); if (L.length) { let t = 0; for (const s of L) t += s.agir; let r = D.R() * t; d.sal = L[L.length - 1]; for (const s of L) if ((r -= s.agir) < 0) { d.sal = s; break; } hal(d, 'saldir'); d.vx = 0; olay(D, 'uyari', { d, s: d.sal }); } }
      break;
    }
    case 'saldir': {
      const s = d.sal, [a, b, v] = s.ileri; if (s.zip && !d.zp && d.t >= a) { d.zp = 1; d.vy = s.zip; d.yerde = false; } if (s.cagir && !d.savur && d.t >= s.vur[0]) { d.savur = 1; const od = D.engel || (d.oda ? [d.oda.x0, d.oda.x1] : [d.x - 400, d.x + 400]); for (let i = 0; i < s.cagir.length; i++) { if (D.dusmanlar.filter(q => q.cagiran == d.id && q.hal != 'olu').length > 2) break; const x = sin_(d.x + (i % 2 ? -1 : 1) * (130 + i * 40), od[0] + 60, od[1] - 60), y = dusmanEkle(D, s.cagir[i], x, sign(dx) || 1, true, d.sv); y.y = D.A.yer(x); y.yerde = true; y.cagiran = d.id; y.arena = d.arena; olay(D, 'cagirdi', { d: y, x, y: y.y }); } } if (s.sutun && !d.savur && d.t >= s.vur[0] - .55) { d.savur = 1; if (h) for (let i = 0; i < (s.sutun.n || 1); i++) D.gecik.push({ t: .55 + i * (s.sutun.ara || .3), tur: 'patla', d, s, x: h.x + (i ? D.R.ara(-160, 160) : h.vx * .25), uy: 0 }); } if (d.t < (s.mermi || s.isin ? s.vur[0] - .22 : a * .8) && uz > 10) d.yon = sign(dx); d.vx = d.t >= a && d.t <= b ? d.yon * v : yakla(d.vx, 0, 1500 * DT);
      if (S.ucar) { if (s.ad == 'dalma') { if (d.t < a) { d.vy = 90; d.hedY = h ? h.y + 40 : d.y; } else if (d.t <= b) d.vy = sin_((d.hedY - d.y) * 9, -420, 300); else d.vy = yakla(d.vy, 160, 900 * DT); } else d.vy = yakla(d.vy, 0, 700 * DT); }
      if (s.isin) { // gözün ışını: önce nişan alır, sonra kilitlenir
        const gy = d.y + d.boy * .5; if (h && d.t < s.vur[0] - .22) d.aci = sin_(Math.atan2(h.y + 66 - gy, max(30, uz)), -1.05, .6); if (!d.savur && d.t >= s.vur[0]) { d.savur = 1; const k = Math.cos(d.aci), e = Math.sin(d.aci); let q = 40; while (q < s.isin && gy + e * q > D.A.yer(d.x + d.yon * k * q)) q += 14; d.isU = q; olay(D, 'ates', { d, s, x: d.x, y: gy }); }
        if (d.t >= s.vur[0] && d.t <= s.vur[1]) for (const p of D.oyuncular) { const f = (p.x - d.x) * d.yon, m = Math.tan(d.aci); if (!d.vurulan.has(p.id) && f > -p.en && f - p.en < d.isU * Math.cos(d.aci)) { const y0 = gy + m * max(0, f - p.en), y1 = gy + m * max(0, f + p.en); if (max(y0, y1) > p.y - 8 && min(y0, y1) < p.y + p.boy + 4) { d.vurulan.add(p.id); oyuncuVur(D, d, p, s); if (d.hal != 'saldir') return; } } }
      } else if (s.mermi) { if (!d.savur && d.t >= s.vur[0]) { d.savur = 1; const M = s.mermi, x = d.x + d.yon * M.x, y = d.y + M.y, a = h ? sin_(Math.atan2(h.y + 78 - y + (M.cekim === 0 ? 0 : uz * uz * .00022), max(40, uz)), -.7, .7) : 0; for (const ac of M.aci || [0]) { const q = a * (M.duz ?? 1) + ac * Math.PI / 180; D.mermiler.push({ id: D.kimlik++, x, y, vx: d.yon * Math.cos(q) * M.hiz, vy: Math.sin(q) * M.hiz, t: 0, s, d, dost: null, tur: M.tur, cekim: M.cekim, omur: M.omur }); } olay(D, 'ates', { d, s, x, y }); } }
      else if (!d.savur && d.t >= s.vur[0] - .06) { d.savur = 1; olay(D, 'savur', { d, s }); }
      if (!s.isin && !s.mermi && !s.sutun && !s.cagir && d.t >= s.vur[0] && d.t <= s.vur[1]) { for (const p of D.oyuncular) if (!d.vurulan.has(p.id) && kutuda(d, s.kutu, p)) { d.vurulan.add(p.id); oyuncuVur(D, d, p, s); if (d.hal != 'saldir') return; if (s.tekVur) d.t = max(d.t, s.vur[1]); } if (s.ad == 'ez' && !d.ez) { d.ez = 1; olay(D, 'ez', { d, x: d.x + d.yon * 96, y: d.y }); } }
      if (d.duvarda && s.ad == 'hucum' && d.t < b && d.t > a + .05) { hal(d, 'sersem'); d.vx = -d.yon * 160; olay(D, 'duvar', { d, x: d.x + d.yon * d.en, y: d.y + 60 }); d.savur = 0; break; }
      if (d.t >= s.sure) { hal(d, 'takip'); d.bekle = D.R.ara(...S.bekle); } if (d.hal != 'saldir') d.savur = d.ez = d.zp = 0; break;
    }
    case 'darbe': d.savur = d.ez = 0; d.vx = yakla(d.vx, 0, 700 * DT); if (d.t > d.sers) { hal(d, 'takip'); d.bekle = max(d.bekle, D.R.ara(.1, .5)); } break;
    case 'sersem': d.savur = d.ez = 0; d.vx = yakla(d.vx, 0, 600 * DT); if (d.t > 1.5) { hal(d, 'takip'); d.bekle = .3; } break;
    case 'savrul': d.savur = d.ez = 0; d.cekim = .82; if (d.yerde && d.t > .1) { d.vx = yakla(d.vx, 0, 1200 * DT); if (d.t > .95) hal(d, 'kalk'); } break;
    case 'kalk': d.vx = 0; if (d.t > .42) { hal(d, 'takip'); d.bekle = D.R.ara(.15, .6); } break;
    case 'olu': if (d.yerde) d.vx = yakla(d.vx, 0, 900 * DT); break;
  }
  if (S.ucar && (d.hal == 'bos' || d.hal == 'takip' || d.hal == 'saldir' || d.hal == 'darbe')) { // uçar: yere ve duvara takılmaz
    if (d.hal == 'darbe') d.vy = yakla(d.vy, 0, 900 * DT); const e = d.arena && D.engel || (d.oda ? [d.oda.x0, d.oda.x1] : [D.A.x0, D.A.x1]), x = d.x + d.vx * DT; d.x = sin_(x, e[0] + d.en, e[1] - d.en); d.duvarda = x == d.x ? 0 : sign(x - d.x); d.y = max(D.A.yer(d.x) + 10, d.y + d.vy * DT); d.yerde = true; d.havada = 0; return;
  }
  const hz = yurut(D.A, d, DT, d.arena && D.engel || (d.oda ? [d.oda.x0, d.oda.x1] : null)); if (hz > 160) olay(D, 'dustu', { d, h: hz });
}

/* ---- oklar: kalkan tutar, savuşturulursa geri uçar ---- */
const SEKEN = { hasar: 30, itme: [260, 0], don: .06, guc: 2, sers: .5 };
function mermiAdim(D) {
  for (let i = D.mermiler.length - 1; i >= 0; i--) {
    const m = D.mermiler[i]; m.t += DT; if (m.sap) { if (m.t > 1.6) D.mermiler.splice(i, 1); continue; } m.vy -= (m.cekim ?? 300) * DT; if (m.dost != null && !m.d && m.s.mermi?.gudum) guduml(D, m); m.x += m.vx * DT; m.y += m.vy * DT; let git = m.t > (m.omur || 3); const p = m.dost != null && D.oyuncular.find(q => q.id == m.dost), alan = m.s.mermi?.alan && m.d == null, pat = () => { olay(D, 'patlak', { x: m.x, y: m.y, r: alan ? m.s.mermi.alan : 0, tur: m.tur }); if (alan && p) alanVur(D, p, m.x, m.y, m.s.mermi.alan, m.s, sign(m.vx)); };
    if (m.y <= D.A.yer(m.x) + 3) { if (m.tur && m.tur != 'ok' && m.tur != 'hancer') { if (m.tur != 'dalga') pat(); D.mermiler.splice(i, 1); continue; } m.sap = 1; m.t = 0; olay(D, 'saplan', { x: m.x, y: m.y }); continue; }
    if (m.dost == null) { for (const p of D.oyuncular) if (p.hal != 'olu' && p.korunma <= 0 && abs(p.x - m.x) < p.en + 9 && m.y > p.y && m.y < p.y + p.boy + 8) { if (oyuncuVur(D, m.d, p, m.s, m) == 'sek') { m.dost = p.id; m.vx *= -1.15; m.vy = 60; m.t = 0; } else git = true; break; } }
    else if (p) for (const d of D.dusmanlar) if (d.hal != 'olu' && abs(d.x - m.x) < d.en + (m.tur == 'ates' ? 20 : 10) && m.y > d.y - 6 && m.y < d.y + d.boy + 6 && !m.gecti?.includes(d.id)) {
      if (alan) { pat(); git = true; break; } dusmanVur(D, p, d, m.d ? SEKEN : m.s, 'ok', sign(m.vx)); if (!m.d && m.s.sicra) sicrat(D, p, d, m.s.sicra, m.s); if (m.tur && m.tur != 'ok') olay(D, 'patlak', { x: m.x, y: m.y, r: 0, tur: m.tur }); if (m.del-- > 0) m.gecti.push(d.id); else { git = true; break; }
    }
    if (git && m.tur && m.tur != 'ok' && m.t > m.omur) olay(D, 'sondu', { x: m.x, y: m.y, tur: m.tur });
    if (git) D.mermiler.splice(i, 1);
  }
}

/* ---- etkileşim: kişi, kapı, at ---- */
function yakinBul(D, p) {
  p.yakin = null; if (p.hal == 'olu' || !p.yerde || D.engel) return; const k = D.kisiler.find(q => !q.dilsiz && abs(q.x - p.x) < 120 && abs(q.y - p.y) < 90); if (k) { p.yakin = { t: 'kisi', q: k }; return; }
  const e = D.etk.find(q => abs(q.x - p.x) < 85 && abs(q.y - p.y) < 80 && etkVar(D, p, q)); if (e) { p.yakin = { t: 'nesne', q: e }; return; }
  const g = D.kapilar.find(q => abs(q.x - p.x) < (q.en || 85) && abs(q.y - p.y) < 80 && (!q.gizli || p.kesif.has('g_' + D.bolge.kod + q.x) || abs(q.x - p.x) < 60)); if (g) { p.yakin = { t: 'kapi', q: g }; return; }
  if (p.at) { p.yakin = { t: 'in' }; return; } const a = D.atlar.find(q => !q.sahip && abs(q.x - p.x) < 105 && abs(q.y - p.y) < 60); if (a) p.yakin = { t: 'at', q: a };
}
/* yerdeki nesne: sandık, görev eşyası, savaş sancağı. gorev varsa yalnız o görev sürerken görünür */
export function etkVar(D, p, q) { if (q.t == 'sancak') { const a = D.arenalar.find(x => x.kod == q.arena); return a && a.hal != 'savas' && (a.hal != 'bitti' || D.zaman - a.son > 90); } if (q.gorev) { const e = p.gz.a[q.gorev]; return !!e && !e.t.includes(q.id) && e.n < gorevAdet(D.veri.gorevler[q.gorev]); } return !p.acik.has(q.id); }
function etki(D, p) {
  const y = p.yakin; if (!y) return false;
  if (y.t == 'kisi') { p.vx = 0; y.q.istek = 0; y.q.vx = 0; olay(D, 'konus', { c: p, k: y.q }); }
  else if (y.t == 'at') { y.q.sahip = p.id; p.at = y.q; p.x = y.q.x; p.yon = y.q.yon; p.vx = 0; hal(p, 'bin'); olay(D, 'bin', { c: p }); }
  else if (y.t == 'kapi') { if (y.q.gizli) p.kesif.add('g_' + D.bolge.kod + y.q.x); p.vx = 0; olay(D, y.q.hedef == D.bolge.kod ? 'gecit' : 'gec', { c: p, k: y.q }); }
  else if (y.t == 'nesne') nesneAl(D, p, y.q);
  else in_(D, p); return true;
}
function nesneAl(D, p, q) {
  if (!etkVar(D, p, q)) return; if (q.t == 'sancak') { const a = D.arenalar.find(x => x.kod == q.arena); a.hal = 'bekle'; a.cagri = 1; olay(D, 'sancak', { c: p, q }); return; }
  if (q.gorev) { olay(D, 'bulundu', { c: p, q }); gorevSay(D, p, 'bul', q.gorev, null, q.id); return; }
  if (q.grup == 'boss') D.etk.splice(D.etk.indexOf(q), 1); else p.acik.add(q.id); olay(D, 'sandik', { c: p, q }); const V = D.veri.esyalar, n = q.n || 0, sv = max(1, min(p.sv + 1, seviye(D, q.x) + 2)); for (let i = Math.round((8 + sv * 3) * (1 + n * .7) / 3); i > 0; i--) D.korlar.push({ id: D.kimlik++, tur: 'altin', deg: 3, x: q.x, y: q.y + 40, vx: D.R.ara(-190, 190), vy: D.R.ara(320, 620), t: 0 });
  if (V) for (let i = n > 1 ? 2 : 1; i > 0; i--) { const e = esyaYap(V, D.R, p.sinif, sv, [[40, 40, 17, 3, 0], [10, 40, 38, 11, 1], [0, 12, 50, 30, 8]][min(2, n)]); D.korlar.push({ id: D.kimlik++, tur: 'esya', sahip: p.id, e, x: q.x, y: q.y + 50, vx: D.R.ara(-120, 120), vy: D.R.ara(420, 560), t: 0 }); olay(D, 'esyaDustu', { c: p, x: q.x, y: q.y, e }); }
  if (p.iksir < IKSIRMAX) { p.iksir++; olay(D, 'iksirAl', { c: p }); } gorevSay(D, p, 'sandik', q.grup || 'sandik', D.bolge.kod);
}
function in_(D, p) { const a = p.at; if (!a) return; a.sahip = null; a.x = p.x; a.y = p.y; a.vx = p.vx * .5; a.vy = p.vy; a.yerde = p.yerde; a.yon = p.yon; p.at = null; p.vy = 330; p.vx *= .4; p.yerde = false; p.havada = .1; hal(p, 'serbest'); olay(D, 'inis', { c: p }); }
function atAdim(D) { for (const a of D.atlar) { a.t += DT; const p = a.sahip && D.oyuncular.find(q => q.id == a.sahip); if (p) { a.x = p.x; a.y = p.y; a.vx = p.vx; a.vy = p.vy; a.yon = p.yon; a.yerde = p.yerde; } else { a.sahip = null; a.vx = yakla(a.vx, 0, 700 * DT); yurut(D.A, a, DT, null); } } }

/* ---- deneyim ve görev ---- */
function xpVer(D, p, n) { if (!n) return; p.xp += n; olay(D, 'xp', { c: p, n }); while (p.xp >= xpGerek(p.sv)) { p.xp -= xpGerek(p.sv); p.sv++; p.canEn = canSv(p.s, p.sv); p.can = p.hal == 'olu' ? p.can : p.canEn; olay(D, 'seviye', { c: p, sv: p.sv }); } }
function gorevSay(D, p, tur, ne, ne2, nesne) { const V = D.veri.gorevler; if (!V) return; for (const id of gorevSayV(V, p, tur, ne2 ? [ne, ne2] : [ne], nesne)) olay(D, 'gorev', { c: p, id, tamam: gorevDurum(V, p, id) == 'tamam' }); }
function yetKur(D, p) { const u = p.can / p.canEn; p.s = esyaIsle(D.veri.esyalar, sinifYap(D.veri, p.sinif, p.yet), p.takili, p.sinif); p.canEn = canSv(p.s, p.sv); if (p.hal != 'olu') p.can = max(1, Math.round(p.canEn * u)); p.dayan = min(p.dayan, p.s.kalkan?.dayan || 0); }
function komut(D, p, k) { // arayüzden gelen istekler: ağda da aynı yoldan geçer
  if (k.t == 'yetAl') { const i = k.n | 0; if (yetDurum(D.veri.yetenekler, p, i) !== '') return; p.yet[i]++; yetKur(D, p); olay(D, 'yetenek', { c: p, n: i }); return; }
  if (k.t == 'yetSifir') { const b = sifirBedel(p.yet); if (!harcanan(p.yet) || p.altin < b) return; p.altin -= b; p.yet = Array(DUGUM).fill(0); yetKur(D, p); olay(D, 'yetenek', { c: p, n: -1 }); return; }
  if (['tak', 'cikar', 'sat', 'topluSat', 'gelistir', 'goruldu'].includes(k.t)) return esyaKomut(D, p, k);
  const V = D.veri.gorevler, G = V?.[k.id], d = G && gorevDurum(V, p, k.id);
  if (k.t == 'gorevAl') { if (d == 'var') { p.gz.a[k.id] = { n: G.hedef.tur == 'sandik' && p.acik.has('s_' + G.hedef.ne) ? 1 : 0, t: [] }; p.yerK = null; olay(D, 'gorevAldi', { c: p, id: k.id }); if (G.hedef.tur == 'arena') for (const a of D.arenalar) if (a.gorev == k.id && a.hal == 'bitti') a.hal = 'bekle'; } }
  else if (k.t == 'gorevBirak') { if (d == 'aktif' || d == 'tamam') { delete p.gz.a[k.id]; olay(D, 'gorevAldi', { c: p, id: k.id }); } }
  else if (k.t == 'gorevVer') { if (d != 'tamam') return; delete p.gz.a[k.id]; p.gz.b[k.id] = 1; const O = G.odul, E = D.veri.esyalar; p.altin += O.altin || 0; if (O.iksir) p.iksir = min(IKSIRMAX, p.iksir + O.iksir); if (O.esya && E) { const e = esyaYap(E, D.R, p.sinif, p.sv, O.esya); if (!esyaAl(D, p, e)) p.altin += satis(E, e); } olay(D, 'gorevBitti', { c: p, id: k.id }); xpVer(D, p, O.xp); }
  else if (k.t == 'iksirAl') { const b = iksirFiyat(p.sv); if (p.iksir < IKSIRMAX && p.altin >= b) { p.altin -= b; p.iksir++; olay(D, 'satis', { c: p, n: -b, adet: 1 }); } }
  else if (k.t == 'iyiles') { const b = k.bedava ? 0 : 5 + p.sv; if (p.altin >= b && p.can < p.canEn && p.hal != 'olu') { p.altin -= b; p.can = p.canEn; olay(D, 'sifa', { c: p, n: p.canEn }); } }
  else if (k.t == 'satinAl') { const L = dukkan(D, p, k.kisi), e = L[k.n | 0]; if (!e || e.alindi || p.canta.length >= CANTA) return; const b = fiyat(D.veri.esyalar, e); if (p.altin < b) return; p.altin -= b; (p.aldi ||= new Set()).add(k.kisi + (k.n | 0) + '/' + p.sv); const { alindi, ...q } = e; esyaAl(D, p, q); olay(D, 'satis', { c: p, n: -b, adet: 1 }); }
  else if (k.t == 'git') { if (p.hal == 'olu' || D.engel || !p.kesif.has('kor' + k.x) || !D.bolge.sunak.includes(k.x)) return; if (p.at) in_(D, p); isinla(D, p, k.x); p.donus = k.x; olay(D, 'isin', { c: p }); }
  else if (k.t == 'kor') { if (p.hal == 'olu') return; if (p.at) in_(D, p); if (D.arena?.hal == 'savas') arenaBirak(D); isinla(D, p, p.donus); p.can = p.canEn; olay(D, 'isin', { c: p }); } // son kor ateşine döner
  else if (k.t == 'izle') p.izle = typeof k.id == 'string' ? k.id : '';
  else if (k.t == 'gecit') { const q = D.kapilar.find(q => q.hedef == D.bolge.kod && q.x == k.x); if (!q || p.hal == 'olu' || abs(p.x - q.x) > 140) return; if (p.at) in_(D, p); isinla(D, p, q.gx); p.yon = q.gyon || 1; olay(D, 'isin', { c: p }); }
}
function isinla(D, p, x) { p.x = x; p.y = D.A.yer(x); p.ox0 = x; p.oy0 = p.y; p.vx = p.vy = 0; p.yerde = true; p.oda = D.A.odaBul(x); p.korunma = max(p.korunma, 1.2); p.yakin = null; hal(p, 'serbest'); D.mermiler.length = 0; }
/* tüccarın malı: kişiye ve seviyeye göre sabit, her seviyede yenilenir */
export const fiyat = (V, e) => Math.round(satis(V, e) * 3.2);
export function dukkan(D, p, kisi) { const V = D.veri.esyalar, k = D.kisiler.find(q => q.kod == kisi); if (!V || !k?.is?.includes('tuccar')) return []; let h = p.sv * 7919 + p.sinif.length * 31; for (const c of kisi + p.sinif) h = (h * 33 + c.charCodeAt(0)) >>> 0; const R = rasgele(h); return Array.from({ length: 6 }, (_, i) => { const e = esyaYap(V, R, p.sinif, max(1, p.sv + (i > 3 ? 0 : i % 2 ? 0 : -1)), i < 3 ? [40, 45, 15, 0, 0] : i < 5 ? [0, 45, 48, 7, 0] : [0, 0, 62, 34, 4]); return p.aldi?.has(kisi + i + '/' + p.sv) ? { ...e, alindi: 1 } : e; }); }
export const kayitYap = (p, bolge) => ({ v: 1, sinif: p.sinif, sv: p.sv, xp: p.xp, altin: p.altin, gz: gorevYazK(p), acik: [...p.acik], kesif: [...p.kesif], iksir: p.iksir, izle: p.izle, yet: [...p.yet], canta: structuredClone(p.canta), takili: structuredClone(p.takili), bolge, x: Math.round(p.donus) });

/* ---- kor: ölen düşmandan düşen can ve öfke ---- */
function korAdim(D) {
  for (let i = D.korlar.length - 1; i >= 0; i--) {
    const k = D.korlar[i]; k.t += DT; let h = null, u = 1e9; for (const p of D.oyuncular) if (p.hal != 'olu' && (!k.sahip || k.sahip == p.id)) { const q = Math.hypot(p.x - k.x, p.y + 60 - k.y); if (q < u) { u = q; h = p; } }
    const es = k.tur == 'esya'; if (es ? k.t > 1.2 && u < 210 && h.canta.length < CANTA : k.t > .55 && u < 320) { const q = min(1, (k.t - (es ? 1.2 : .55)) * 1.6) * 900; k.vx = yakla(k.vx, (h.x - k.x) / u * q, 3800 * DT); k.vy = yakla(k.vy, (h.y + 60 - k.y) / u * q, 3800 * DT); }
    else { k.vy -= 1300 * DT; const y = D.A.yer(k.x) + 12; if (k.y + k.vy * DT < y) { k.y = y; k.vy = abs(k.vy) * .45; k.vx *= .7; } }
    k.x += k.vx * DT; k.y += k.vy * DT;
    if (k.tur == 'esya') { if (h && k.t > .9 && abs(h.x - k.x) < 46 && abs(h.y - k.y) < 90) { if (esyaAl(D, h, k.e)) { D.korlar.splice(i, 1); continue; } if (!k.dolu) { k.dolu = 1; olay(D, 'cantaDolu', { c: h }); } } else k.dolu = 0; if (k.t > 120) D.korlar.splice(i, 1); continue; }
    if (u < 34 && k.t > .5 && k.tur == 'altin') { h.altin += k.deg || 1; olay(D, 'altin', { x: k.x, y: k.y, c: h }); D.korlar.splice(i, 1); } else if (u < 34 && k.t > .5) { h.can = min(h.canEn, h.can + 5 + (h.s.ek.korCan || 0)); enerjiVer(h, 3); olay(D, 'kor', { x: k.x, y: k.y, c: h }); D.korlar.splice(i, 1); } else if (k.t > 25) D.korlar.splice(i, 1);
  }
}

/* ---- arena: kapanan alanda dalga dalga düşman ---- */
const arenaBirak = D => { const a = D.arena; a.hal = 'bekle'; a.d = 0; D.engel = null; for (let i = D.dusmanlar.length - 1; i >= 0; i--) if (D.dusmanlar[i].arena) D.dusmanlar.splice(i, 1); D.mermiler.length = D.gecik.length = 0; olay(D, 'arenaBirak', {}); };
function arenaAdim(D) {
  let a = D.arena; if (!a || a.hal != 'savas') { // başlayacak alan: sancakla, görevle ya da (zindanda) içine girince
    for (const q of D.arenalar) { if (q.hal != 'bekle') continue; const p = D.oyuncular.find(p => p.x > q.x0 + (q.giris ?? 170) && p.x < q.x1 - (q.giris ?? 0) && p.hal != 'olu' && !p.at && (!q.cagri_ || q.cagri) && (!q.gorev || p.gz.a[q.gorev] && p.gz.a[q.gorev].n < 1)); if (!p) continue; q.hal = 'savas'; q.d = 0; q.t = 0; q.ara = .9; q.cagri = 0; D.arena = q; D.engel = [q.x0, q.x1]; for (let i = D.dusmanlar.length - 1; i >= 0; i--) { const d = D.dusmanlar[i]; if (d.x > q.x0 - 200 && d.x < q.x1 + 200) { if (d.yuva) { d.yuva.d = null; d.yuva.bos = 0; } D.dusmanlar.splice(i, 1); } } olay(D, 'arenaBas', { a: q }); return; } return; }
  a.t += DT; const kalan = D.dusmanlar.some(d => d.arena && d.hal != 'olu');
  if (a.ara > 0) { a.ara -= DT; if (a.ara <= 0) { for (const [tur, x] of a.dalga[a.d]) dusmanEkle(D, tur, x, x > (a.x0 + a.x1) / 2 ? -1 : 1, true, a.sv); a.d++; olay(D, 'dalga', { n: a.d, top: a.dalga.length }); } return; }
  if (!kalan) { if (a.d >= a.dalga.length) { a.hal = 'bitti'; a.son = D.zaman; D.engel = null; for (const p of D.oyuncular) { p.can = p.canEn; if (a.gizli) p.kesif.add(a.gizli); gorevSay(D, p, 'arena', a.kod || D.bolge.kod, D.bolge.kod); } olay(D, 'arenaBitti', { a }); if (a.sandik) D.etk.push({ t: 'sandik', id: 'boss' + D.kimlik++, x: a.sandik, y: D.A.yer(a.sandik), n: 2, ad: 'nsandik', grup: 'boss' }); } else a.ara = 1.3; }
}
