/* YETENEK AĞACI: saf veri işi. Oyuncunun sınıf verisi kopyalanır, seçtiği yetenekler kopyayı değiştirir; dövüş kodu yalnız p.s okur.
   Etki: [yol, işlem, değer]. İşlem: '%' kademe başına yüzde, '+' kademe başına ekle, '=' değeri koy, 'r' kademeye göre listeden seç. Yolda '*' hepsi demektir. */
export const DUGUM = 12, puanTop = sv => sv - 1, harcanan = L => L.reduce((a, b) => a + b, 0), sifirBedel = L => harcanan(L) * 10;
export const dugumBul = (Y, sinif, i) => Y?.agac[sinif]?.[i >> 2]?.dugum[i & 3], dalPuan = (L, i) => { const b = i >> 2 << 2; return L[b] + L[b + 1] + L[b + 2] + L[b + 3]; };
/* alınabilir mi: '' evet, 'dolu' | 'kilit' | 'puan' */
export function yetDurum(Y, p, i) { const q = dugumBul(Y, p.sinif, i), L = p.yet; if (!q) return 'kilit'; return L[i] >= q.en ? 'dolu' : dalPuan(L, i) < Y.gerek[i & 3] ? 'kilit' : puanTop(p.sv) - harcanan(L) < 1 ? 'puan' : ''; }
/* kayıttan gelen liste: bozuk ya da seviyeyi aşan seçim sıfırlanır */
export function yetOku(Y, sinif, sv, L) {
  const bos = Array(DUGUM).fill(0); if (!Y || !Array.isArray(L) || L.length != DUGUM || L.some((v, i) => !Number.isInteger(v) || v < 0 || v > dugumBul(Y, sinif, i).en) || harcanan(L) > puanTop(sv)) return bos;
  for (let b = 0; b < DUGUM; b += 4) { let t = 0; for (let j = 0; j < 4; j++) { if (L[b + j] && t < Y.gerek[j]) return bos; t += L[b + j]; } } return L.slice();
}
function uygula(o, yol, i, op, v, r) {
  const k = yol[i]; if (k == '*') { for (const a in o) uygula(o, [...yol.slice(0, i), a, ...yol.slice(i + 1)], i, op, v, r); return; }
  if (i < yol.length - 1) { if (o[k] && typeof o[k] == 'object') uygula(o[k], yol, i + 1, op, v, r); return; }
  if (op == '=') o[k] = v; else if (op == 'r') o[k] = v[r - 1]; else if (op == '+') o[k] = (o[k] || 0) + v * r;
  else if (k == 'kutu') { if (o.kutu) { const u = 1 + v * r / 100; o.kutu[0] *= u; o.kutu[2] *= u; } } else if (o[k] != null) o[k] *= 1 + v * r / 100;
}
export function sinifYap(veri, sinif, L) {
  const s = structuredClone(veri.siniflar[sinif]), Y = veri.yetenekler; s.ek = {}; if (!Y) return s;
  // önce yüzdeler ve ekler, sonra yeni konan vuruşlar: sıra sonucu değiştirmesin
  for (const son of [0, 1]) L.forEach((r, i) => { if (r) for (const [yol, op, v] of dugumBul(Y, sinif, i).et) if ((op == '=' || op == 'r') == !!son) uygula(s, yol.split('.'), 0, op, structuredClone(v), r); }); return s;
}
