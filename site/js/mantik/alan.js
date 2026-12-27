/* Bölge geometrisi. zemin: soldan sağa nokta dizileri; aynı x'te iki nokta dik duvardır. platform: alttan geçilen basamaklar.
   Uzun haritada arama kısa kalsın diye zemin, platform ve duvarlar 256 birimlik sütunlara dağıtılır. oda: zindan odaları, [x0, x1] dışına çıkılmaz. */
const SUT = 256;
export function alanKur(b) {
  const par = [], duvar = [];
  for (const L of b.zemin) for (let i = 1; i < L.length; i++) { const [x0, y0] = L[i - 1], [x1, y1] = L[i]; if (x1 - x0 < 1) duvar.push({ x: x0, y0: Math.min(y0, y1), y1: Math.max(y0, y1), s: y1 > y0 ? 1 : -1 }); else par.push({ x0, y0, x1, y1, e: (y1 - y0) / (x1 - x0) }); }
  const plat = (b.platform || []).map(p => ({ x0: p.x - p.en / 2, x1: p.x + p.en / 2, y0: p.y, y1: p.y, e: 0, tek: true }));
  let e0 = 1e9, e1 = -1e9; for (const p of par) { e0 = Math.min(e0, p.x0); e1 = Math.max(e1, p.x1); } const n = Math.ceil((e1 - e0) / SUT) + 1, sut = L => { const S = Array.from({ length: n }, () => []); for (const p of L) { const a = Math.max(0, Math.floor(((p.x0 ?? p.x) - e0) / SUT)), z = Math.min(n - 1, Math.floor(((p.x1 ?? p.x) - e0) / SUT)); for (let i = a; i <= z; i++) S[i].push(p); } return S; }, SP = sut(par), SL = sut(plat), SD = sut(duvar), BOS = [];
  const ix = x => Math.floor((x - e0) / SUT), ara = (S, x0, x1) => { const r = []; for (let i = Math.max(0, ix(x0)), z = Math.min(n - 1, ix(x1)); i <= z; i++) for (const p of S[i]) if (!r.includes(p)) r.push(p); return r; };
  const yer = x => { let y = -1e9; for (const p of SP[ix(x)] || BOS) if (x >= p.x0 && x <= p.x1) { const q = p.y0 + (x - p.x0) * p.e; if (q > y) y = q; } return y; };
  // ayağın altındaki en yüksek zemin (üst sınırdan aşağıda)
  const alt = (x, ust, tekGec) => { let en = null, y = -1e9; const i = ix(x); for (const L of [SP[i] || BOS, SL[i] || BOS]) for (const p of L) if (x >= p.x0 && x <= p.x1 && !(p.tek && tekGec)) { const q = p.y0 + (x - p.x0) * p.e; if (q <= ust && q > y) { y = q; en = p; } } return en && { y, p: en }; };
  const oda = (b.oda || []).map(o => ({ ...o })), odaBul = x => { for (const o of oda) if (x >= o.x0 && x <= o.x1) return o; return null; };
  return { par, duvar, plat, yer, alt, oda, odaBul, parAra: (a, z) => ara(SP, a, z), platAra: (a, z) => ara(SL, a, z), duvarAra: (a, z) => ara(SD, a, z), duvarS: x => SD[ix(x)] || BOS, x0: b.sinir[0], x1: b.sinir[1] };
}
const G = 2150, DUS = 1150;
/* Gövdeyi bir adım yürütür: önce yatay (duvar), sonra dikey (zemin). c.y ayak yüksekliğidir. engel: [x0, x1] dışına çıkılmaz (arena ya da oda) */
export function yurut(A, c, dt, engel) {
  let nx = c.x + c.vx * dt; const yon = Math.sign(c.vx); c.duvarda = 0;
  if (yon) for (let i = 0; i < 2; i++) { const L = A.duvarS(c.x + (i ? yon * 128 : -yon * 128)); for (const d of L) { const k = d.x - d.s * c.en; if (yon == d.s && (d.x - c.x) * d.s > 0 && (nx - k) * d.s > 0 && c.y < d.y1 - 10 && c.y + c.boy > d.y0) { nx = k; c.vx = 0; c.duvarda = d.s; } } }
  let x0 = A.x0, x1 = A.x1; if (engel) { x0 = Math.max(x0, engel[0]); x1 = Math.min(x1, engel[1]); }
  if (nx < x0 + c.en) { nx = x0 + c.en; c.duvarda = -1; } if (nx > x1 - c.en) { nx = x1 - c.en; c.duvarda = 1; }
  const dx = Math.abs(nx - c.x); c.x = nx;
  if (c.yerde) {
    const z = A.alt(c.x, c.y + 10 + dx * 1.3, c.birak > 0);
    if (z && z.y >= c.y - 12 - dx * 1.3) { c.y = z.y; c.vy = 0; c.zem = z.p; return 0; }
    c.yerde = false; c.havada = 0;
  }
  const oy = c.y; c.vy = Math.max(-DUS, c.vy - G * (c.cekim ?? 1) * dt); c.y += c.vy * dt; c.havada += dt;
  if (c.vy <= 0) { const z = A.alt(c.x, oy + 4 + dx * 1.2, c.birak > 0); if (z && c.y <= z.y) { const h = -c.vy; c.y = z.y; c.vy = 0; c.yerde = true; c.zem = z.p; return h; } }
  return 0;
}
