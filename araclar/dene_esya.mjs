// Eşya kurallarını ekransız dener: node araclar/dene_esya.mjs
import fs from 'fs'; import assert from 'assert'; import { dunyaKur, kayitYap } from '../site/js/mantik/dunya.js'; import { esyaYap, esyaOku, esyaGuc, satis, gelisBedel, takDurum, CANTA, GELIS, YER } from '../site/js/mantik/esya.js';
const K = new URL('../site/veri/', import.meta.url).pathname, j = a => JSON.parse(fs.readFileSync(K + a + '.json')), veri = { siniflar: j('siniflar'), dusmanlar: j('dusmanlar'), gorevler: j('gorevler'), yetenekler: j('yetenekler'), esyalar: j('esyalar') }, V = veri.esyalar, B = j('bolge/karaorman'), P = j('parcalar');
let t = 5; const R = () => (t = (t * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, SN = Object.keys(veri.siniflar);
// veri: her eşyanın resmi, adı, sözü var; adlar tek
const ad = new Set(); for (const [k, e] of Object.entries(V.esya)) { assert(P.p['e_' + k] && P.p[`e_${k}_k`] && P.p['e_' + k][0] == 'e_' + e.tur, k); assert(e.ad && e.yazi && V.nadir[e.n] && !ad.has(e.ad), k); ad.add(e.ad); if (e.n > 2) assert(V.guc[e.guc], k); if (e.tur == 'yay') assert(P.esya[k]?.length == 4, k); }
// üretilen her eşya kayıttan aynen geri okunur; sınıfa uygundur
const say = {}; for (const s of SN) for (let i = 0; i < 3000; i++) { const e = esyaYap(V, R, s, 1 + i % 40, V.dus[Object.keys(V.dus)[i % 5]][1]), z = JSON.parse(JSON.stringify(e)); assert.deepEqual(esyaOku(V, z), e); assert(YER.some(y => V.sinif[s][y] == V.esya[e.k].tur) && takDurum(V, { sinif: s, sv: 99 }, e) == ''); assert.equal(e.o.length, V.nadir[V.esya[e.k].n].oz); if (i % 5 == 0) say[V.esya[e.k].n] = (say[V.esya[e.k].n] || 0) + 1; }
console.log('goblinden düşen nadirlikler', say);
for (const k of [null, 5, {}, { k: 'yok', sv: 1, g: 0, o: [] }, { k: 'k1', sv: 0, g: 0, o: [] }, { k: 'k1', sv: 1, g: 9, o: [] }, { k: 'k3', sv: 1, g: 0, o: [['kritik', 90]] }, { k: 'constructor', sv: 1, g: 0, o: [] }, { k: 'k5', sv: 9, g: 0, o: [['kritik', 3], ['kritik', 3]] }]) assert.equal(esyaOku(V, k), null);
// eski kayıt (eşyasız) açılır ve gücü değişmez
for (const s of SN) { const D = dunyaKur(B, veri, 1), a = D.oyuncuEkle(s, undefined, { sv: 4, altin: 9 }); assert.deepEqual([a.canta, a.takili], [[], { silah: null, yan: null, zirh: null, eldiven: null, cizme: null }]); assert.equal(a.s.ek.silah, 1); }
// tak, çıkar, sat, geliştir, toplu sat, dolu çanta, kayıt
for (const s of SN) {
  const D = dunyaKur(B, veri, 3), L = Array.from({ length: 12 }, (_, i) => esyaYap(V, R, s, 5, [i % 5 == 0 ? 1 : 0, i % 5 == 1 ? 1 : 0, i % 5 == 2 ? 1 : 0, i % 5 == 3 ? 1 : 0, i % 5 == 4 ? 1 : 0])), p = D.oyuncuEkle(s, undefined, { sv: 6, altin: 1000, canta: L }), c0 = p.canEn, d0 = p.s.ek.silah;
  for (let i = 0; i < 12; i++) if (V.esya[p.canta[i].k].n == 4) { const e = p.canta[i]; assert.equal(takDurum(V, p, e), ''); D.komut(p, { t: 'tak', n: i }); assert(Object.values(p.takili).includes(e)); break; }
  assert.equal(p.canta.length, 11); const y = YER.find(y => p.takili[y]), e = p.takili[y]; assert(p.s.ek.silah > d0 || p.s.ek.azalt < 1);
  const g0 = esyaGuc(V, e), b = gelisBedel(V, e), al = p.altin = 5000; D.komut(p, { t: 'gelistir', y }); assert.equal(p.altin, al - b); assert(esyaGuc(V, e) > g0); for (let i = 0; i < 9; i++) { p.altin = 5000; D.komut(p, { t: 'gelistir', y }); } assert.equal(e.g, GELIS); assert.equal(p.altin, 5000);
  const k = JSON.parse(JSON.stringify(kayitYap(p, 'orman'))), D2 = dunyaKur(B, veri, 4), q = D2.oyuncuEkle(k.sinif, undefined, k); assert.deepEqual(q.takili, p.takili); assert.deepEqual(q.canta, p.canta); assert.equal(q.canEn, p.canEn);
  const n = p.canta.length, f = satis(V, p.canta[0]), a1 = p.altin; D.komut(p, { t: 'sat', n: 0 }); assert.equal(p.altin, a1 + f); assert.equal(p.canta.length, n - 1); D.komut(p, { t: 'sat', n: 99 }); D.komut(p, { t: 'tak', n: -1 }); assert.equal(p.canta.length, n - 1);
  D.komut(p, { t: 'topluSat' }); assert(p.canta.every(e => V.esya[e.k].n > 1)); D.komut(p, { t: 'cikar', y }); assert.equal(p.takili[y], null); assert.equal(p.s.ek.silah, 1); assert.equal(p.canEn, c0);
  const yk = esyaYap(V, R, s, 9, [1]); p.canta.push(yk); D.komut(p, { t: 'tak', n: p.canta.length - 1 }); assert(p.canta.includes(yk), 'seviyesi yetmeyen takılmaz'); const ya = SN.find(z => V.sinif[z].silah != V.sinif[s].silah), yb = esyaYap(V, R, ya, 1, [1]); if (takDurum(V, p, yb) == 'sinif') { p.canta.push(yb); D.komut(p, { t: 'tak', n: p.canta.length - 1 }); assert(p.canta.includes(yb), 'başka sınıfın silahı takılmaz'); }
  while (p.canta.length < CANTA) p.canta.push(esyaYap(V, R, s, 1, [1])); D.korlar.push({ id: 9999, tur: 'esya', sahip: p.id, e: esyaYap(V, R, s, 1, [1]), x: p.x, y: p.y + 12, vx: 0, vy: 0, t: 1 }); D.adim([0]); assert(D.olay.some(o => o.t == 'cantaDolu') && p.canta.length == CANTA); p.canta.pop(); D.adim([0]); assert.equal(p.canta.length, CANTA); assert(!D.korlar.length);
}
// görev ödülü eşya da verir
{ const D = dunyaKur(j('bolge/dunya'), veri, 2), p = D.oyuncuEkle('barbar', 2560, { sv: 5, gz: { a: { ana3: { n: 1, t: [] } }, b: ['ana1', 'ana2'] } }); D.komut(p, { t: 'gorevVer', id: 'ana3' }); assert.equal(p.canta.length, 1); assert.ok(V.esya[p.canta[0].k].n >= 1); }
console.log('eşya denemesi geçti:', Object.keys(V.esya).length, 'eşya,', SN.length, 'sınıf');
