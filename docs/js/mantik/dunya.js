/* OYUN MANTIĞI: ekran, ses ve ağ bilmez; ileride olduğu gibi sunucuya taşınabilir. Saniyede 60 sabit adım.
   Dışarıya yalnız durum (oyuncular, dusmanlar, korlar) ve olay listesi verir. */
import { alanKur, yurut } from './alan.js?v=1bb13fe11b';
import { rasgele } from './rasgele.js?v=1bb13fe11b';
export const DT = 1 / 60, SOL = 1, SAG = 2, YUK = 4, ASA = 8, ZIPLA = 16, VUR = 32, ATIL = 64, KALKAN = 128, OZEL = 256, ETKI = 512;
/* seviye: gereken deneyim ve her seviyenin gücü */
export const xpGerek = sv => Math.round(50 * sv ** 1.35 / 5) * 5, guc = sv => 1 + .07 * (sv - 1), canSv = (s, sv) => s.can + 12 * (sv - 1);
const { max, min, abs, sign } = Math, sin_ = (v, a, b) => v < a ? a : v > b ? b : v, yakla = (v, h, d) => v < h ? min(h, v + d) : max(h, v - d);

export function dunyaKur(bolge, veri, tohum = 1) {
  const A = alanKur(bolge), R = rasgele(tohum);
  const D = { A, R, bolge, veri, zaman: 0, kimlik: 1, oyuncular: [], dusmanlar: [], mermiler: [], korlar: [], olay: [], engel: null, arena: bolge.arena ? { hal: 'bekle', d: 0, t: 0, ...bolge.arena } : null, say: { olen: 0 } };
  D.yuva = bolge.dusman.map(q => ({ ...q, bos: 0, d: null }));
  for (const y of D.yuva) yuvaDoldur(D, y);
  D.kisiler = (bolge.kisi || []).map(q => ({ ...q, y: A.yer(q.x), id: D.kimlik++ })); D.kapilar = bolge.kapi || [];
  D.atlar = (bolge.at || []).map(x => ({ id: D.kimlik++, x, y: A.yer(x), vx: 0, vy: 0, yon: 1, en: 40, boy: 150, yerde: true, havada: 0, birak: 0, cekim: 1, t: 0, sahip: null }));
  D.adim = g => adim(D, g); D.oyuncuEkle = (s, x, k) => oyuncuEkle(D, s, x, k); D.komut = (p, k) => komut(D, p, k);
  return D;
}
const olay = (D, t, o) => D.olay.push({ t, ...o });
function yuvaDoldur(D, y) { y.d = dusmanEkle(D, y.tur, y.x, y.yon || -1); y.d.yuva = y; y.bos = 0; }
function oyuncuEkle(D, sinif, x = D.bolge.dogus, k = {}) {
  const s = D.veri.siniflar[sinif];
  const p = { id: D.kimlik++, oyuncu: 1, sinif, s, x, y: D.A.yer(x), vx: 0, vy: 0, yon: 1, en: s.en, boy: s.boy, yerde: true, havada: 0, birak: 0, cekim: 1, can: s.can, canEn: s.can, enerji: 0, dayan: s.kalkan.dayan, hal: 'serbest', t: 0, don: 0, tus: 0, tV: 0, tZ: 0, tA: 0, tO: 0, atilB: 0, havaAtil: 1, zipHak: 1, korunma: 0, vurulan: new Set(), kombo: 0, komboT: 0, donus: x, ittir: 0, at: null, tE: 0, yakin: null, sv: k.sv || 1, xp: k.xp || 0, altin: k.altin || 0, gorev: { no: 0, hal: 'yok', say: 0, ...k.gorev } };
  p.canEn = canSv(s, p.sv); p.can = sin_(k.can || p.canEn, 1, p.canEn); p.enerji = k.enerji || 0; if (k.binek) { const a = { ...atYap(D, p.x), sahip: p.id }; D.atlar.push(a); p.at = a; hal(p, 'bin'); }
  D.oyuncular.push(p); return p;
}
function dusmanEkle(D, tur, x, yon, ayik) {
  const s = D.veri.dusmanlar[tur];
  const d = { id: D.kimlik++, tur, s, x, y: D.A.yer(x), vx: 0, vy: 0, yon, en: s.en, boy: s.boy, yerde: true, havada: 0, birak: 0, cekim: 1, can: s.can, canEn: s.can, hal: ayik ? 'dogus' : 'bos', t: 0, don: 0, zirh: 0, zirhT: 0, bekle: D.R.ara(.3, .9), sal: null, vurulan: new Set(), evX: x, gez: 0, dusunT: 0, istek: 0, arena: !!ayik };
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
  for (const y of D.yuva) if (!y.d) { y.bos += DT; if (y.bos > 22 && !D.oyuncular.some(p => abs(p.x - y.x) < 1000)) yuvaDoldur(D, y); }
  mermiAdim(D); atAdim(D); korAdim(D); arenaAdim(D);
}

/* ---- oyuncu ---- */
function oyuncuAdim(D, p, tus) {
  const S = p.s, yeni = tus & ~p.tus; p.tus = tus;
  p.tV = yeni & VUR ? .20 : max(0, p.tV - DT); p.tZ = yeni & ZIPLA ? .13 : max(0, p.tZ - DT); p.tA = yeni & ATIL ? .16 : max(0, p.tA - DT); p.tO = yeni & OZEL ? .2 : max(0, p.tO - DT); p.tE = yeni & ETKI ? .15 : max(0, p.tE - DT);
  p.korunma = max(0, p.korunma - DT); p.komboT = max(0, p.komboT - DT); if (!p.komboT) p.kombo = 0;
  if (p.don > 0) { p.don -= DT; return; }
  { const z = D.A.yer(p.x); if (p.y < z - 500) { p.y = z; p.vy = 0; p.yerde = true; } } // dünyadan düşmeye karşı güvenlik
  yakinBul(D, p); if (p.tE > 0 && p.can > 0 && etki(D, p)) p.tE = 0;
  p.t += DT; p.birak = max(0, p.birak - DT); p.atilB = max(0, p.atilB - DT); p.cekim = 1;
  if (p.hal != 'kalkan') p.dayan = min(S.kalkan.dayan, p.dayan + S.kalkan.dolum * DT);
  const yatay = (tus & SAG ? 1 : 0) - (tus & SOL ? 1 : 0), sal = S.saldiri[p.hal];
  const zipla = () => { if (p.tZ <= 0) return false; if (tus & ASA && p.yerde && p.zem?.tek) { p.birak = .22; p.yerde = false; p.vy = -60; p.havada = .2; p.tZ = 0; return true; } if (p.yerde || p.havada < .09 && p.vy <= 0 || p.zipHak > 0) { const ikinci = !(p.yerde || p.havada < .09 && p.vy <= 0); if (ikinci) p.zipHak--; p.vy = S.zipla * (ikinci ? .88 : 1); p.yerde = false; p.havada = .1; p.tZ = 0; p.zipKes = 1; hal(p, 'serbest'); olay(D, 'zipla', { c: p, ikinci }); return true; } return false; };
  const atil = () => { if (p.tA <= 0 || p.atilB > 0 || !p.yerde && !p.havaAtil) return false; if (!p.yerde) p.havaAtil = 0; if (yatay) p.yon = yatay; p.tA = 0; p.atilB = S.atil.bekle; p.korunma = max(p.korunma, S.atil.dokunulmaz); hal(p, 'atil'); olay(D, 'atil', { c: p }); return true; };
  const saldir = ad => { if (yatay) p.yon = yatay; p.tV = 0; hal(p, ad); const s = S.saldiri[ad]; if (p.yerde) { const on = D.dusmanlar.some(d => d.hal != 'olu' && (d.x - p.x) * p.yon > -10 && abs(d.x - p.x) < 62 + d.en && abs(d.y - p.y) < 90); p.vx = on ? p.yon * 30 : p.yon * s.ileri; } olay(D, 'salla', { c: p, ad }); return true; };
  const ozel = () => { if (p.tO <= 0 || p.enerji < 100 || !p.yerde) return false; p.enerji = 0; p.tO = 0; p.vx = 0; p.patla = 0; hal(p, 'ozel'); p.korunma = 1.2; olay(D, 'ozel', { c: p }); return true; };
  const bas = () => { // yeni bir eylem seçer
    if (ozel() || atil() || zipla()) return true;
    if (p.tV > 0) { if (p.yerde) return saldir(tus & YUK ? 'yukari' : 'v1'); if (tus & ASA) { p.tV = 0; hal(p, 'dalisHava'); p.vy = 180; olay(D, 'dalisBas', { c: p }); return true; } return saldir('h1'); }
    return false;
  };
  const sur = (h, k = 1) => { const a = p.yerde ? S.ivme : S.havaIvme; p.vx = yakla(p.vx, h * S.hiz, a * k * DT); };

  switch (p.hal) {
    case 'serbest':
      if (yatay) p.yon = yatay; sur(yatay);
      if (p.zipKes && p.vy > 0 && !(tus & ZIPLA)) { p.vy *= .52; p.zipKes = 0; }
      if (!bas() && tus & KALKAN && p.yerde) { hal(p, 'kalkan'); olay(D, 'kalkan', { c: p }); }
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
      if (u >= 1) { hal(p, 'serbest'); p.vx = p.yon * S.hiz * (yatay ? 1 : .4); } else if (u > .55 && p.tV > 0) bas(); else if (u > .4 && p.tZ > 0) zipla();
      break;
    }
    case 'dalisHava':
      if (p.t > .14) { p.vy = -1250; p.vx = 0; p.cekim = 0; } else p.vx *= .8; break;
    case 'darbe': p.vx = yakla(p.vx, 0, 900 * DT); if (p.t > .32) hal(p, 'serbest'); break;
    case 'kirik': p.vx = yakla(p.vx, 0, 900 * DT); if (p.t > .95) { p.dayan = S.kalkan.dayan * .6; hal(p, 'serbest'); } break;
    case 'savrul': if (p.yerde && p.t > .12) { p.vx = yakla(p.vx, 0, 1300 * DT); if (p.t > .75) { hal(p, 'kalk'); p.korunma = 1.0; } } break;
    case 'kalk': p.vx = 0; if (p.t > .30) hal(p, 'serbest'); break;
    case 'olu': p.vx = yakla(p.vx, 0, 900 * DT); if (p.t > 2.6) { p.x = p.donus; p.y = D.A.yer(p.x); p.can = p.canEn; p.enerji = 0; p.vx = p.vy = 0; p.yerde = true; p.yon = 1; p.korunma = 2; hal(p, 'kalk'); if (D.arena && D.arena.hal == 'savas') arenaBirak(D); olay(D, 'diril', { c: p }); } break;
    default: if (sal) {
      if (p.yerde) p.vx = yakla(p.vx, 0, (p.t < .12 ? 500 : 1500) * DT); else { sur(yatay * .75, .6); p.cekim = p.t < sal.vur[1] + .06 && p.vy < 120 ? .42 : 1; }
      if (p.hal[0] == 'h' && p.yerde) { hal(p, 'serbest'); break; }
      if (p.t >= sal.vur[0] && p.t <= sal.vur[1] + DT) for (const d of D.dusmanlar) if (d.hal != 'olu' && !p.vurulan.has(d.id) && kutuda(p, sal.kutu, d)) { p.vurulan.add(d.id); dusmanVur(D, p, d, sal, p.hal); }
      if (p.hal == 'ozel' && p.t >= sal.vur[0] && !p.patla) { p.patla = 1; olay(D, 'patla', { c: p, x: p.x, y: p.y }); } if (p.hal != 'ozel') p.patla = 0;
      if (p.t >= sal.zincir) { // zincirleme ya da iptal
        if (ozel() || atil() || zipla()) break;
        if (p.tV > 0) { if (p.yerde && tus & YUK && p.hal != 'yukari') { saldir('yukari'); break; } if (!p.yerde && tus & ASA) { p.tV = 0; hal(p, 'dalisHava'); p.vy = 180; olay(D, 'dalisBas', { c: p }); break; } if (sal.sonra && (sal.sonra[0] == 'h') == !p.yerde) { saldir(sal.sonra); break; } saldir(p.yerde ? 'v1' : 'h1'); break; }
        if (tus & KALKAN && p.yerde) { hal(p, 'kalkan'); olay(D, 'kalkan', { c: p }); break; }
      } else if (p.tA > 0 && p.t < sal.vur[0] * .8 && p.hal != 'ozel' && atil()) break;
      if (p.t >= sal.sure) hal(p, 'serbest');
    }
  }
  const h = yurut(D.A, p, DT, D.engel);
  if (h > 0) { p.havaAtil = 1; p.zipHak = 1; if (p.hal == 'dalisHava') { hal(p, 'dalis'); olay(D, 'carp', { c: p, x: p.x, y: p.y }); } else olay(D, 'in', { c: p, h }); } if (p.yerde) { p.zipHak = 1; p.havaAtil = 1; }
  if (p.x > p.donus) for (const q of D.bolge.sunak) if (abs(p.x - q) < 90 && p.yerde && p.donus != q) { p.donus = q; olay(D, 'sunak', { x: q, c: p }); }
  if (D.bolge.sunak.some(q => abs(p.x - q) < 80) && p.can < p.canEn && p.can > 0) { p.can = min(p.canEn, p.can + 26 * DT); p.sifa = 1; } else p.sifa = 0;
}
function oyuncuVur(D, d, p, s, m) { // m: mermi; vuran uzaktaysa ona dokunulmaz
  if (p.korunma > 0 || p.hal == 'olu') return;
  if (p.at) in_(D, p);
  const yon = m ? sign(m.vx) : sign(p.x - d.x) || d.yon, vx = m ? m.x : d.x, on = p.yon == -yon, S = p.s.kalkan;
  if (p.hal == 'kalkan' && on) {
    if (p.t <= S.savustur) { p.don = .12; if (!m) { d.don = .16; hal(d, 'sersem'); d.vx = yon * -120; } p.enerji = min(100, p.enerji + 26); p.korunma = .35; p.dayan = min(S.dayan, p.dayan + 40); olay(D, 'savustur', { x: m ? p.x + p.yon * 34 : (p.x + vx) / 2 + p.yon * 6, y: p.y + 84, c: p, d }); return 'sek'; }
    if (!s.kirici) { p.can = max(1, p.can - s.hasar * S.sizan); p.dayan -= S.bedel * s.guc * .8; p.vx = yon * (120 + s.guc * 60); p.don = .05; if (!m) d.don = .05; olay(D, 'blok', { x: p.x + p.yon * 34, y: p.y + 76, c: p, d }); if (p.dayan <= 0) { p.dayan = 0; hal(p, 'kirik'); olay(D, 'kirildi', { c: p, x: p.x, y: p.y + 80 }); } return; }
  }
  const h = Math.round(s.hasar * D.R.ara(.9, 1.1)); p.can -= h; p.enerji = min(100, p.enerji + 6); p.don = s.don; if (!m) d.don = s.don * .8; p.yon = -yon; p.vx = yon * s.itme[0];
  olay(D, 'yara', { c: p, d, x: p.x, y: p.y + 74, hasar: h, yon, guc: s.guc });
  if (p.can <= 0) { p.can = 0; p.vy = 330; p.yerde = false; hal(p, 'olu'); olay(D, 'oyuncuOldu', { c: p }); return; }
  if (s.itme[1] > 200) { p.vy = s.itme[1]; p.yerde = false; hal(p, 'savrul'); p.korunma = .5; } else { hal(p, 'darbe'); p.korunma = .55; }
}
function dusmanVur(D, p, d, s, ad) {
  const kr = D.R() < .12, z = d.hal == 'sersem' ? 1.5 : 1, h = Math.round(s.hasar * guc(p.sv) * D.R.ara(.9, 1.1) * (kr ? 1.6 : 1) * z), yon = ad == 'ozel' || ad == 'dalis' ? sign(d.x - p.x) || p.yon : p.yon, A = d.s.agirlik;
  d.can -= h; d.don = s.don + (kr ? .03 : 0); if (ad != 'ok') p.don = max(p.don, s.don * (p.vurulan.size > 1 ? .4 : 1)); p.kombo++; p.komboT = 2.4; if (ad != 'ozel') p.enerji = min(100, p.enerji + 4 + s.guc * 1.5);
  if (!p.yerde && ad[0] == 'h') p.vy = max(p.vy, 190);
  olay(D, 'vurus', { d, c: p, x: d.x - yon * d.en * .4, y: sin_(ad == 'ok' ? d.y + d.boy * .6 : p.y + (ad == 'yukari' ? 100 : 74), d.y + 24, d.y + d.boy - 14), yon, guc: s.guc, hasar: h, kr, ad });
  d.vurT = .22; if (d.can <= 0) { d.can = 0; d.vx = yon * max(220, s.itme[0]) * (.5 + A * .5); d.vy = max(200, s.itme[1] * .8) * (.4 + A * .6); d.yerde = false; hal(d, 'olu'); D.say.olen++; const n = d.s.kor; for (let i = 0; i < n; i++) D.korlar.push({ id: D.kimlik++, x: d.x, y: d.y + 50, vx: D.R.ara(-170, 170), vy: D.R.ara(240, 520), t: 0 }); for (let i = d.s.altin ? Math.round(D.R.ara(...d.s.altin)) : 0; i > 0; i--) D.korlar.push({ id: D.kimlik++, tur: 'altin', x: d.x, y: d.y + 50, vx: D.R.ara(-210, 210), vy: D.R.ara(280, 600), t: 0 }); olay(D, 'oldu', { d, yon }); for (const q of D.oyuncular) if (q == p || abs(q.x - d.x) < 1600) { xpVer(D, q, d.s.xp || 0); gorevSay(D, q, 'oldur', d.s.soy || d.tur); } return; }
  // zırhlı düşman birikmiş hasar taşınca sarsılır
  d.zirh += h * (s.guc > 2 ? 1.4 : 1); d.zirhT = 1.8;
  if (d.zirh < d.s.zirh && d.hal != 'sersem') { d.vx += yon * s.itme[0] * A * .4; return; }
  d.zirh = 0; const sers = d.hal == 'sersem' && d.t < 1.1 && s.guc < 3; d.yon = -yon; d.vx = yon * s.itme[0] * (d.s.zirh ? .7 : 1);
  const kal = s.itme[1] * (d.s.zirh ? A : 1) * (d.yerde ? 1 : .8);
  if (kal > 60 && (s.itme[1] > 100 || !d.yerde)) { d.vy = max(kal, d.yerde ? 0 : 240); d.yerde = false; hal(d, 'savrul'); } else if (!d.yerde) { d.vy = max(d.vy, 230); hal(d, 'savrul'); } else if (!sers) { hal(d, 'darbe'); d.sers = s.sers; }
}

/* ---- düşman ---- */
function dusmanAdim(D, d) {
  if (d.don > 0) { d.don -= DT; return; }
  const S = d.s; d.t += DT; d.cekim = 1; d.vurT = max(0, (d.vurT || 0) - DT); d.zirhT -= DT; if (d.zirhT <= 0) d.zirh = max(0, d.zirh - 40 * DT);
  let h = null, u = 1e9; for (const p of D.oyuncular) if (p.hal != 'olu' && (d.arena || !D.engel)) { const q = abs(p.x - d.x) + abs(p.y - d.y) * .6; if (q < u) { u = q; h = p; } }
  const dx = h ? h.x - d.x : 0, dy = h ? h.y - d.y : 0, uz = abs(dx);
  switch (d.hal) {
    case 'dogus': d.vx = 0; d.yon = sign(dx) || d.yon; if (d.yerde || S.ucar) { hal(d, S.uyan || 'takip'); if (S.uyan) olay(D, 'uyan', { d }); } break; // pusudan aşağı atlar
    case 'kukre': d.vx = 0; if (d.t > S.dogusSure) hal(d, 'takip'); break;
    case 'bos': // oyuncu yok: evin çevresinde gezer
      d.gez -= DT; if (d.gez <= 0) { d.gez = D.R.ara(1.2, 3); d.istek = D.R() < .45 ? 0 : sign(d.evX + D.R.ara(-150, 150) - d.x); } if (d.istek) d.yon = d.istek; d.vx = yakla(d.vx, d.istek * S.hiz * .45, 600 * DT); if (d.duvarda) d.istek = -d.duvarda; if (S.ucar) d.vy = yakla(d.vy, sin_((D.A.yer(d.x) + S.ucar + 18 * Math.sin(d.t * 1.7) - d.y) * 3, -120, 120), 500 * DT);
      if (h && u < S.gor && abs(d.x - d.evX) < 620) { hal(d, 'takip'); olay(D, 'farket', { d }); } break;
    case 'takip': {
      if (!h || !d.arena && (u > S.gor * 2.1 || abs(d.x - d.evX) > 900)) { hal(d, 'bos'); d.gez = 0; break; }
      if (S.cagir && d.can / d.canEn < S.cagir[d.cag || 0]) { d.cag = (d.cag || 0) + 1; hal(d, 'kukre'); olay(D, 'uyan', { d }); const [a, b] = D.engel || [d.x - 500, d.x + 500]; for (const x of [a + 160, b - 160]) dusmanEkle(D, d.cag > 1 && x > a + 200 ? 'okcu' : 'goblin', x, x < d.x ? 1 : -1, true); break; } // adamlarını çağırır
      d.bekle -= DT; if (uz > 14) d.yon = sign(dx);
      const saldiran = D.dusmanlar.filter(q => q != d && q.hal == 'saldir').length, izin = saldiran < 2;
      // yakındaysa menzile girer, sırası değilse mesafesini korur
      const hed = S.mesafe ? S.mesafe + d.id % 3 * 30 : izin && d.bekle < .35 ? S.saldiri[0].uzak * .72 : 175 + d.id % 3 * 34; let ist = 0; if (uz > hed + 12) ist = 1; else if (uz < hed - (S.mesafe ? 150 : 46)) ist = S.mesafe ? -.85 : -.6;
      if (abs(dy) > 120 && uz < 60) ist = 0;
      // uçurumdan atlamaz
      const on = D.A.yer(d.x + d.yon * sign(ist) * 40); if (ist && d.yerde && !S.ucar && abs(on - d.y) > 95 && !d.zem?.tek) ist = 0; if (S.ucar && h) d.vy = yakla(d.vy, sin_((h.y + S.ucar + 26 * Math.sin(D.zaman * 1.9 + d.id) - d.y) * 3, -230, 230), 900 * DT);
      d.istek = ist; d.vx = yakla(d.vx, ist * d.yon * S.hiz, 700 * DT);
      if (d.duvarda && d.yerde && !S.ucar && ist > 0) { d.vy = 620; d.yerde = false; d.vx = d.yon * S.hiz * 1.6; }
      if (d.bekle <= 0 && izin && d.yerde && abs(dy) < (S.dy || 110)) { const L = S.saldiri.filter(s => uz >= s.yakin && uz <= s.uzak); if (L.length) { let t = 0; for (const s of L) t += s.agir; let r = D.R() * t; d.sal = L[L.length - 1]; for (const s of L) if ((r -= s.agir) < 0) { d.sal = s; break; } hal(d, 'saldir'); d.vx = 0; olay(D, 'uyari', { d, s: d.sal }); } }
      break;
    }
    case 'saldir': {
      const s = d.sal, [a, b, v] = s.ileri; if (d.t < (s.mermi || s.isin ? s.vur[0] - .22 : a * .8) && uz > 10) d.yon = sign(dx); d.vx = d.t >= a && d.t <= b ? d.yon * v : yakla(d.vx, 0, 1500 * DT);
      if (S.ucar) { if (s.ad == 'dalma') { if (d.t < a) { d.vy = 90; d.hedY = h ? h.y + 40 : d.y; } else if (d.t <= b) d.vy = sin_((d.hedY - d.y) * 9, -420, 300); else d.vy = yakla(d.vy, 160, 900 * DT); } else d.vy = yakla(d.vy, 0, 700 * DT); }
      if (s.isin) { // gözün ışını: önce nişan alır, sonra kilitlenir
        const gy = d.y + d.boy * .5; if (h && d.t < s.vur[0] - .22) d.aci = sin_(Math.atan2(h.y + 66 - gy, max(30, uz)), -1.05, .6); if (!d.savur && d.t >= s.vur[0]) { d.savur = 1; const k = Math.cos(d.aci), e = Math.sin(d.aci); let q = 40; while (q < s.isin && gy + e * q > D.A.yer(d.x + d.yon * k * q)) q += 14; d.isU = q; olay(D, 'ates', { d, s, x: d.x, y: gy }); }
        if (d.t >= s.vur[0] && d.t <= s.vur[1]) for (const p of D.oyuncular) { const f = (p.x - d.x) * d.yon, m = Math.tan(d.aci); if (!d.vurulan.has(p.id) && f > -p.en && f - p.en < d.isU * Math.cos(d.aci)) { const y0 = gy + m * max(0, f - p.en), y1 = gy + m * max(0, f + p.en); if (max(y0, y1) > p.y - 8 && min(y0, y1) < p.y + p.boy + 4) { d.vurulan.add(p.id); oyuncuVur(D, d, p, s); if (d.hal != 'saldir') return; } } }
      } else if (s.mermi) { if (!d.savur && d.t >= s.vur[0]) { d.savur = 1; const M = s.mermi, x = d.x + d.yon * M.x, y = d.y + M.y, a = h ? sin_(Math.atan2(h.y + 78 - y + uz * uz * .00022, max(40, uz)), -.7, .7) : 0; D.mermiler.push({ id: D.kimlik++, x, y, vx: d.yon * Math.cos(a) * M.hiz, vy: Math.sin(a) * M.hiz, t: 0, s, d, dost: null }); olay(D, 'ates', { d, s, x, y }); } }
      else if (!d.savur && d.t >= s.vur[0] - .06) { d.savur = 1; olay(D, 'savur', { d, s }); }
      if (!s.isin && !s.mermi && d.t >= s.vur[0] && d.t <= s.vur[1]) { for (const p of D.oyuncular) if (!d.vurulan.has(p.id) && kutuda(d, s.kutu, p)) { d.vurulan.add(p.id); oyuncuVur(D, d, p, s); if (d.hal != 'saldir') return; if (s.tekVur) d.t = max(d.t, s.vur[1]); } if (s.ad == 'ez' && !d.ez) { d.ez = 1; olay(D, 'ez', { d, x: d.x + d.yon * 96, y: d.y }); } }
      if (d.duvarda && s.ad == 'hucum' && d.t < b && d.t > a + .05) { hal(d, 'sersem'); d.vx = -d.yon * 160; olay(D, 'duvar', { d, x: d.x + d.yon * d.en, y: d.y + 60 }); d.savur = 0; break; }
      if (d.t >= s.sure) { hal(d, 'takip'); d.bekle = D.R.ara(...S.bekle); } if (d.hal != 'saldir') d.savur = d.ez = 0; break;
    }
    case 'darbe': d.savur = d.ez = 0; d.vx = yakla(d.vx, 0, 700 * DT); if (d.t > d.sers) { hal(d, 'takip'); d.bekle = max(d.bekle, D.R.ara(.1, .5)); } break;
    case 'sersem': d.savur = d.ez = 0; d.vx = yakla(d.vx, 0, 600 * DT); if (d.t > 1.5) { hal(d, 'takip'); d.bekle = .3; } break;
    case 'savrul': d.savur = d.ez = 0; d.cekim = .82; if (d.yerde && d.t > .1) { d.vx = yakla(d.vx, 0, 1200 * DT); if (d.t > .95) hal(d, 'kalk'); } break;
    case 'kalk': d.vx = 0; if (d.t > .42) { hal(d, 'takip'); d.bekle = D.R.ara(.15, .6); } break;
    case 'olu': if (d.yerde) d.vx = yakla(d.vx, 0, 900 * DT); break;
  }
  if (S.ucar && (d.hal == 'bos' || d.hal == 'takip' || d.hal == 'saldir' || d.hal == 'darbe')) { // uçar: yere ve duvara takılmaz
    if (d.hal == 'darbe') d.vy = yakla(d.vy, 0, 900 * DT); const e = d.arena && D.engel || [D.A.x0, D.A.x1], x = d.x + d.vx * DT; d.x = sin_(x, e[0] + d.en, e[1] - d.en); d.duvarda = x == d.x ? 0 : sign(x - d.x); d.y = max(D.A.yer(d.x) + 10, d.y + d.vy * DT); d.yerde = true; d.havada = 0; return;
  }
  const hz = yurut(D.A, d, DT, d.arena ? D.engel : null); if (hz > 160) olay(D, 'dustu', { d, h: hz });
}

/* ---- oklar: kalkan tutar, savuşturulursa geri uçar ---- */
const SEKEN = { hasar: 30, itme: [260, 0], don: .06, guc: 2, sers: .5 };
function mermiAdim(D) {
  for (let i = D.mermiler.length - 1; i >= 0; i--) {
    const m = D.mermiler[i]; m.t += DT; if (m.sap) { if (m.t > 1.6) D.mermiler.splice(i, 1); continue; } m.vy -= 300 * DT; m.x += m.vx * DT; m.y += m.vy * DT; let git = m.t > 3;
    if (m.y <= D.A.yer(m.x) + 3) { m.sap = 1; m.t = 0; olay(D, 'saplan', { x: m.x, y: m.y }); continue; }
    if (m.dost == null) { for (const p of D.oyuncular) if (p.hal != 'olu' && p.korunma <= 0 && abs(p.x - m.x) < p.en + 9 && m.y > p.y && m.y < p.y + p.boy + 8) { if (oyuncuVur(D, m.d, p, m.s, m) == 'sek') { m.dost = p.id; m.vx *= -1.15; m.vy = 60; m.t = 0; } else git = true; break; } }
    else { const p = D.oyuncular.find(q => q.id == m.dost); if (p) for (const d of D.dusmanlar) if (d.hal != 'olu' && abs(d.x - m.x) < d.en + 10 && m.y > d.y && m.y < d.y + d.boy) { dusmanVur(D, p, d, SEKEN, 'ok'); git = true; break; } }
    if (git) D.mermiler.splice(i, 1);
  }
}

/* ---- etkileşim: kişi, kapı, at ---- */
function yakinBul(D, p) {
  p.yakin = null; if (p.hal == 'olu' || !p.yerde) return; const k = D.kisiler.find(q => abs(q.x - p.x) < 150 && abs(q.y - p.y) < 90); if (k) { p.yakin = { t: 'kisi', q: k }; return; }
  if (p.at) { p.yakin = { t: 'in' }; return; } const a = D.atlar.find(q => !q.sahip && abs(q.x - p.x) < 105 && abs(q.y - p.y) < 60); if (a) p.yakin = { t: 'at', q: a };
}
function etki(D, p) {
  const y = p.yakin; if (!y || p.hal != 'serbest' && p.hal != 'bin' && p.hal != 'kalkan') return false;
  if (y.t == 'kisi') { p.vx = 0; if (!p.at) p.yon = sign(y.q.x - p.x) || p.yon; olay(D, 'konus', { c: p, k: y.q }); }
  else if (y.t == 'at') { y.q.sahip = p.id; p.at = y.q; p.x = y.q.x; p.yon = y.q.yon; p.vx = 0; hal(p, 'bin'); olay(D, 'bin', { c: p }); }
  else in_(D, p); return true;
}
function in_(D, p) { const a = p.at; if (!a) return; a.sahip = null; a.x = p.x; a.y = p.y; a.vx = p.vx * .5; a.vy = p.vy; a.yerde = p.yerde; a.yon = p.yon; p.at = null; p.vy = 330; p.vx *= .4; p.yerde = false; p.havada = .1; hal(p, 'serbest'); olay(D, 'inis', { c: p }); }
function atAdim(D) { for (const a of D.atlar) { a.t += DT; const p = a.sahip && D.oyuncular.find(q => q.id == a.sahip); if (p) { a.x = p.x; a.y = p.y; a.vx = p.vx; a.vy = p.vy; a.yon = p.yon; a.yerde = p.yerde; } else { a.sahip = null; a.vx = yakla(a.vx, 0, 700 * DT); yurut(D.A, a, DT, null); } }
  for (const p of D.oyuncular) if (p.can > 0 && !D.engel) for (const k of D.kapilar) if (k.yon < 0 ? p.x < k.x : p.x > k.x) { if (!p.gecti) { p.gecti = 1; olay(D, 'gec', { c: p, k }); } } }

/* ---- deneyim ve görev ---- */
function xpVer(D, p, n) { if (!n) return; p.xp += n; olay(D, 'xp', { c: p, n }); while (p.xp >= xpGerek(p.sv)) { p.xp -= xpGerek(p.sv); p.sv++; p.canEn = canSv(p.s, p.sv); p.can = p.hal == 'olu' ? p.can : p.canEn; olay(D, 'seviye', { c: p, sv: p.sv }); } }
function gorevSay(D, p, tur, ne) { const g = p.gorev, G = D.veri.gorevler?.[g.no]; if (!G || g.hal != 'aktif' || G.hedef.tur != tur || G.hedef.ne != ne) return; g.say = min(G.hedef.adet, g.say + 1); if (g.say >= G.hedef.adet) g.hal = 'tamam'; olay(D, 'gorev', { c: p }); }
function komut(D, p, k) { // arayüzden gelen istekler: ağda da aynı yoldan geçer
  const g = p.gorev, G = D.veri.gorevler?.[g.no]; if (!G) return;
  if (k.t == 'gorevAl' && g.hal == 'yok') { g.hal = 'aktif'; g.say = 0; }
  else if (k.t == 'gorevVer' && g.hal == 'tamam') { p.altin += G.odul.altin; g.no++; g.hal = 'yok'; g.say = 0; xpVer(D, p, G.odul.xp); }
}
export const kayitYap = (p, bolge) => ({ v: 1, sinif: p.sinif, sv: p.sv, xp: p.xp, altin: p.altin, gorev: { ...p.gorev }, bolge });

/* ---- kor: ölen düşmandan düşen can ve öfke ---- */
function korAdim(D) {
  for (let i = D.korlar.length - 1; i >= 0; i--) {
    const k = D.korlar[i]; k.t += DT; let h = null, u = 1e9; for (const p of D.oyuncular) if (p.hal != 'olu') { const q = Math.hypot(p.x - k.x, p.y + 60 - k.y); if (q < u) { u = q; h = p; } }
    if (k.t > .55 && u < 320) { const q = min(1, (k.t - .55) * 1.6) * 900; k.vx = yakla(k.vx, (h.x - k.x) / u * q, 3800 * DT); k.vy = yakla(k.vy, (h.y + 60 - k.y) / u * q, 3800 * DT); }
    else { k.vy -= 1300 * DT; const y = D.A.yer(k.x) + 12; if (k.y + k.vy * DT < y) { k.y = y; k.vy = abs(k.vy) * .45; k.vx *= .7; } }
    k.x += k.vx * DT; k.y += k.vy * DT;
    if (u < 34 && k.t > .5 && k.tur == 'altin') { h.altin++; olay(D, 'altin', { x: k.x, y: k.y, c: h }); D.korlar.splice(i, 1); } else if (u < 34 && k.t > .5) { h.can = min(h.canEn, h.can + 5); h.enerji = min(100, h.enerji + 3); olay(D, 'kor', { x: k.x, y: k.y, c: h }); D.korlar.splice(i, 1); } else if (k.t > 25) D.korlar.splice(i, 1);
  }
}

/* ---- arena: kapanan alanda dalga dalga düşman ---- */
const arenaBirak = D => { const a = D.arena; a.hal = 'bekle'; a.d = 0; D.engel = null; for (let i = D.dusmanlar.length - 1; i >= 0; i--) if (D.dusmanlar[i].arena) D.dusmanlar.splice(i, 1); D.mermiler.length = 0; olay(D, 'arenaBirak', {}); };
function arenaAdim(D) {
  const a = D.arena; if (!a) return; a.t += DT;
  if (a.hal == 'bekle') { if (D.oyuncular.some(p => p.x > a.x0 + 170 && p.x < a.x1 && p.hal != 'olu')) { a.hal = 'savas'; a.d = 0; a.t = 0; a.ara = .9; D.engel = [a.x0, a.x1]; olay(D, 'arenaBas', { a }); } return; }
  if (a.hal != 'savas') return;
  const kalan = D.dusmanlar.some(d => d.arena && d.hal != 'olu');
  if (a.ara > 0) { a.ara -= DT; if (a.ara <= 0) { for (const [tur, x] of a.dalga[a.d]) dusmanEkle(D, tur, x, x > (a.x0 + a.x1) / 2 ? -1 : 1, true); a.d++; olay(D, 'dalga', { n: a.d, top: a.dalga.length }); } return; }
  if (!kalan) { if (a.d >= a.dalga.length) { a.hal = 'bitti'; D.engel = null; for (const p of D.oyuncular) { p.can = p.canEn; gorevSay(D, p, 'arena', D.bolge.kod); } olay(D, 'arenaBitti', { a }); } else a.ara = 1.3; }
}
