/* EŞYA: saf veri işi. Eşya = {k: kod, sv: seviye, g: geliştirme, o: [[özellik, değer]…], y: 1 (yeni)}. Nadirliği ve gücü esyalar.json'daki koddan gelir.
   Takılan eşya oyuncunun sınıf kopyasına (p.s) işlenir; dövüş kodu yalnız p.s okur. Takılı yeri boşsa sınıfın kendi başlangıç silahı eldedir. */
export const CANTA = 30, GELIS = 5, YER = ['silah', 'yan', 'zirh', 'eldiven', 'cizme'], GIYIM = ['zirh', 'eldiven', 'cizme'];
const { max, min, round } = Math, tam = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
export const esyaBul = (V, e) => V.esya[e.k], esyaYer = (V, sinif, tur) => YER.filter(y => V.sinif[sinif][y] == tur);
/* güç: seviye, nadirlik ve geliştirme; 13 = başlangıç silahı */
export const esyaGuc = (V, e) => e ? round((10 + 3 * e.sv) * V.nadir[esyaBul(V, e).n].kat * (1 + .08 * e.g)) : 13;
export const satis = (V, e) => round((4 + 2 * e.sv) * V.nadir[esyaBul(V, e).n].fiyat * (1 + .3 * e.g)), gelisBedel = (V, e) => round((10 + 5 * e.sv) * V.nadir[esyaBul(V, e).n].gelis * (1 + .6 * e.g));
const havuz = (V, tur) => V.ozellik[tur] || V.ozellik.silah;
/* giyim ağır (a), hafif (h) ya da cüppe (c) olur; her sınıf kendi türünü giyer */
const uyar = (V, sinif, B) => !B.kim || B.kim.includes(V.sinif[sinif].kumas);
/* takılı yerdeki güç: silahta başlangıç eşyası vardır, giyim yeri ise boştur */
export const yerGuc = (V, e, y) => e || !GIYIM.includes(y) ? esyaGuc(V, e) : 0;
/* rastgele eşya: nadirlik ağırlıkla seçilir, sonra o nadirlikte sınıfın takabildiği bir eşya */
export function esyaYap(V, R, sinif, sv, ag) {
  let t = 0; for (const a of ag) t += a; let r = R() * t, n = 0; while (n < ag.length - 1 && (r -= ag[n]) >= 0) n++;
  const turler = [...new Set(YER.map(y => V.sinif[sinif][y]).filter(Boolean))], tur = turler[min(turler.length - 1, R() * turler.length | 0)]; let L = []; for (; !L.length && n >= 0; n--) L = Object.keys(V.esya).filter(k => V.esya[k].tur == tur && V.esya[k].n == n && uyar(V, sinif, V.esya[k]));
  const k = L[min(L.length - 1, R() * L.length | 0)], o = [], H = Object.keys(havuz(V, tur)); for (let i = V.nadir[V.esya[k].n].oz; i > 0 && H.length; i--) { const a = H.splice(min(H.length - 1, R() * H.length | 0), 1)[0], [x, y] = havuz(V, tur)[a].ar; o.push([a, round((x + (y - x) * R()) * (1 + .03 * (sv - 1)))]); }
  return { k, sv, g: 0, o, y: 1 };
}
/* kayıttan gelen eşya: tanınmayan ya da sınırı aşan atılır */
export function esyaOku(V, e) {
  const B = e && typeof e == 'object' && typeof e.k == 'string' && Object.hasOwn(V.esya, e.k) && V.esya[e.k]; if (!B || !tam(e.sv, 1, 99) || !tam(e.g, 0, GELIS) || !Array.isArray(e.o) || e.o.length > V.nadir[B.n].oz) return null;
  const H = havuz(V, B.tur), g = new Set(); for (const q of e.o) { if (!Array.isArray(q) || !Object.hasOwn(H, q[0]) || g.has(q[0]) || !tam(q[1], 1, round(H[q[0]].ar[1] * (1 + .03 * (e.sv - 1))))) return null; g.add(q[0]); }
  return { k: e.k, sv: e.sv, g: e.g, o: e.o.map(q => [q[0], q[1]]), ...e.y ? { y: 1 } : {} };
}
export const cantaOku = (V, L) => V && Array.isArray(L) ? L.map(e => esyaOku(V, e)).filter(Boolean).slice(0, CANTA) : [];
export function takiliOku(V, sinif, sv, T) { const r = Object.fromEntries(YER.map(y => [y, null])); if (V && T) for (const y of YER) { const e = esyaOku(V, T[y]); if (e && e.sv <= sv && V.sinif[sinif][y] == esyaBul(V, e).tur && uyar(V, sinif, esyaBul(V, e))) r[y] = e; } return r; }
/* takılabilir mi: '' evet, 'sinif' | 'seviye' */
export const takDurum = (V, p, e) => !esyaYer(V, p.sinif, esyaBul(V, e).tur).length || !uyar(V, p.sinif, esyaBul(V, e)) ? 'sinif' : e.sv > p.sv ? 'seviye' : '';
/* takılı eşyaları sınıf kopyasına işler */
export function esyaIsle(V, s, takili, sinif) {
  const E = s.ek; E.silah = 1; E.azalt = 1; E.vur = []; if (!V) return s;
  for (const y of YER) {
    const e = takili[y], tur = V.sinif[sinif][y]; if (!e) continue; const B = esyaBul(V, e), f = esyaGuc(V, e) - 13;
    if (y == 'zirh') { E.azalt /= 1 + esyaGuc(V, e) / 460; E.canK = (E.canK || 0) + esyaGuc(V, e) / 1500; } else if (y == 'eldiven') E.silah += esyaGuc(V, e) / 900; else if (y == 'cizme') { E.azalt /= 1 + esyaGuc(V, e) / 1100; s.hiz *= 1.03; } else if (tur == 'kalkan') { E.azalt /= 1 + max(0, f) / 170; if (s.kalkan) s.kalkan.dayan *= 1 + max(0, f) / 260; } else E.silah += f / (y == 'yan' ? 260 : V.sinif[sinif].yan == tur ? 210 : 150);
    for (const [a, v] of e.o) { const q = havuz(V, tur)[a]; if (q.hiz) s.hiz *= 1 + v / 100; else if (q.kalkan) { if (s.kalkan) s.kalkan[q.kalkan] *= 1 + v / 100; } else E[q.ek] = (E[q.ek] || 0) + v * q.k; }
    const G = B.guc && V.guc[B.guc]; if (G) { const u = B.n > 3 ? 1.5 : 1; if (G.sans) E.vur.push({ ...G, tur: B.guc, sans: G.sans * u * (GIYIM.includes(y) ? .45 : 1), u }); if (G.ek) for (const k in G.ek) if (typeof G.ek[k] == 'number') E[k] = (E[k] || 0) + G.ek[k] * u; else E[k] = E[k] || structuredClone(G.ek[k]); }
  }
  return s;
}
/* karşılaştırma ve yazı için: güç ve özellik satırları */
export const ozYazi = (V, e) => e.o.map(([a, v]) => havuz(V, esyaBul(V, e).tur)[a].yazi.replace('#', v));
