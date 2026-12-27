/* GÖREV: saf kural. p.gz = { a: {id: {n: sayı, t: [toplanan nesne]}}, b: {id: 1} } (a: süren, b: biten).
   Görev verisi gorevler.json: veren, don (ödülü veren kişi), on (önce bitmesi gerekenler), sv (en az seviye), hedef {tur, ne, adet}. */
const has = (o, k) => Object.hasOwn(o, k), tam = n => Number.isInteger(n) && n >= 0 && n < 1e5;
export const don = q => q.don || q.veren, adet = q => q.hedef.adet || 1;
/* '' yok/kapalı · 'var' alınabilir · 'aktif' · 'tamam' ödül bekliyor · 'bitti' */
export function durum(V, p, id) {
  const q = V[id]; if (!q) return ''; if (has(p.gz.b, id)) return 'bitti'; const e = has(p.gz.a, id) && p.gz.a[id]; if (e) return q.hedef.tur == 'konus' || e.n >= adet(q) ? 'tamam' : 'aktif';
  return p.sv >= (q.sv || 1) && (q.on || []).every(o => has(p.gz.b, o)) ? 'var' : '';
}
export const suren = (V, p) => Object.keys(p.gz.a).filter(i => V[i]);
/* kişinin elindeki işler: önce ödül, sonra yeni görev, sonra bekleyen */
export function kisiIs(V, p, kod) { const L = { tamam: [], var: [], aktif: [] }; for (const i in V) { const q = V[i], d = q.veren == kod || don(q) == kod ? durum(V, p, i) : ''; if (d == 'tamam' && don(q) == kod || d == 'var' && q.veren == kod || d == 'aktif') L[d].push(i); else if (d == 'tamam') L.aktif.push(i); } return L; }
/* sayım: tur 'oldur' | 'arena' | 'bul' | 'kesif' | 'sandik'; ne: soy, tür ya da yer kodu */
export function say(V, p, tur, neler, nesne) {
  const L = []; for (const i of suren(V, p)) { const q = V[i], h = q.hedef, e = p.gz.a[i]; if (h.tur != tur || e.n >= adet(q) || !neler.some(n => Array.isArray(h.ne) ? h.ne.includes(n) : h.ne == n)) continue; if (nesne != null) { if (e.t.includes(nesne)) continue; e.t.push(nesne); } e.n++; L.push(i); } return L;
}
/* kayıttan okuma: bilinmeyen görev ve bozuk sayı atılır; eski {no, hal, say} biçimi ilk üç göreve çevrilir */
export const ESKI = ['ana1', 'ana2', 'ana3'];
export function gorevOku(V, k) {
  const gz = { a: {}, b: {} }; if (!V) return gz; const g = k?.gz;
  if (g && typeof g == 'object') { for (const i of Array.isArray(g.b) ? g.b : []) if (typeof i == 'string' && has(V, i)) gz.b[i] = 1; for (const i in g.a || {}) if (has(V, i) && !gz.b[i] && tam(g.a[i]?.n)) gz.a[i] = { n: Math.min(adet(V[i]), g.a[i].n), t: (Array.isArray(g.a[i].t) ? g.a[i].t : []).filter(x => typeof x == 'string').slice(0, 40) }; return gz; }
  const e = k?.gorev; if (e && tam(e.no)) { for (let i = 0; i < Math.min(3, e.no); i++) if (V[ESKI[i]]) gz.b[ESKI[i]] = 1; const i = ESKI[e.no]; if (i && V[i] && (e.hal == 'aktif' || e.hal == 'tamam')) gz.a[i] = { n: Math.min(adet(V[i]), e.hal == 'tamam' ? adet(V[i]) : tam(e.say) ? e.say : 0), t: [] }; } return gz;
}
export const gorevYazK = p => ({ a: structuredClone(p.gz.a), b: Object.keys(p.gz.b) });
