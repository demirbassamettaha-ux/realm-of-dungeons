/* GİRDİ: klavye, dokunmatik ve oyun kolu tek sayıya (tuş maskesi) iner; mantık yalnız bunu görür. */
import { SOL, SAG, YUK, ASA, ZIPLA, VUR, ATIL, KALKAN, OZEL } from './mantik/dunya.js?v=62e0e1e75c';
const KL = { ArrowLeft: SOL, KeyA: SOL, ArrowRight: SAG, KeyD: SAG, ArrowUp: YUK, KeyW: YUK, ArrowDown: ASA, KeyS: ASA, Space: ZIPLA, KeyJ: VUR, KeyX: VUR, KeyK: ATIL, KeyC: ATIL, ShiftLeft: ATIL, KeyL: KALKAN, KeyV: KALKAN, KeyU: OZEL, KeyF: OZEL };
const KOL = [[0, ZIPLA], [2, VUR], [1, ATIL], [3, OZEL], [5, OZEL], [4, KALKAN], [6, KALKAN], [7, ATIL], [12, YUK], [13, ASA], [14, SOL], [15, SAG]];
export function girdiKur(kok, { mola, dokunVar }) {
  let klv = 0, dok = 0, kisa = 0; const par = new Map(); const cub = kok.querySelector('.cubuk'), top = cub.querySelector('i'); let cid = null, cx = 0, cy = 0, yonM = 0, kolE = 0;
  const G = { ac: true, dokun: matchMedia('(pointer:coarse)').matches, sifir() { klv = dok = yonM = kisa = 0; par.clear(); cid = null; cub.classList.remove('tut'); top.style.transform = ''; kok.querySelectorAll('.bas').forEach(e => e.classList.remove('bas')); } };
  addEventListener('keydown', e => { if (e.code == 'Escape' || e.code == 'KeyP') { if (!e.repeat) mola(); return; } const k = KL[e.code]; if (!k || !G.ac) return; e.preventDefault(); if (!e.repeat) { klv |= k; kisa |= k; } if (G.dokun) { G.dokun = false; dokunVar(false); } });
  addEventListener('keyup', e => { const k = KL[e.code]; if (k) klv &= ~k; }); addEventListener('blur', () => G.sifir());
  addEventListener('touchstart', () => { if (!G.dokun) { G.dokun = true; dokunVar(true); } }, { passive: true });
  // sol yarı: parmağın değdiği yerde beliren yön çubuğu
  const sol = kok.querySelector('.solalan'), R = () => cub.offsetWidth * .5;
  const cek = e => { const r = R(); let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy); if (d > r) { cx += dx * (1 - r / d); cy += dy * (1 - r / d); dx *= r / d; dy *= r / d; yerles(); } top.style.transform = `translate(${dx}px,${dy}px)`; yonM = (dx < -r * .26 ? SOL : dx > r * .26 ? SAG : 0) | (dy < -r * .55 ? YUK : dy > r * .58 ? ASA : 0); };
  const yerles = () => { const b = kok.getBoundingClientRect(); cub.style.left = cx - b.left + 'px'; cub.style.top = cy - b.top + 'px'; };
  sol.addEventListener('pointerdown', e => { if (cid != null || e.pointerType == 'mouse') return; e.preventDefault(); cid = e.pointerId; try { sol.setPointerCapture(cid); } catch { } cx = e.clientX; cy = e.clientY; yerles(); cub.classList.add('tut'); });
  sol.addEventListener('pointermove', e => { if (e.pointerId == cid) cek(e); });
  for (const t of ['pointerup', 'pointercancel']) sol.addEventListener(t, e => { if (e.pointerId != cid) return; cid = null; yonM = 0; top.style.transform = ''; cub.classList.remove('tut'); cub.style.left = cub.style.top = ''; });
  // sağ tuşlar: parmak kayınca öbür tuşa geçer
  const sag = kok.querySelector('.tuslar'), bul = e => { let en = 1e9, b = null; for (const q of sag.children) { const r = q.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) / r.width; if (d < en) { en = d; b = q; } } return en < .85 ? b : null; };
  const yaz = () => { dok = 0; const L = new Set(par.values()); for (const q of sag.children) { const a = L.has(q); q.classList.toggle('bas', a); if (a) dok |= +q.dataset.k; } };
  sag.addEventListener('pointerdown', e => { const b = bul(e); if (!b) return; e.preventDefault(); try { sag.setPointerCapture(e.pointerId); } catch { } par.set(e.pointerId, b); kisa |= +b.dataset.k; yaz(); });
  sag.addEventListener('pointermove', e => { if (!par.has(e.pointerId)) return; const b = bul(e); if (b && b != par.get(e.pointerId)) { par.set(e.pointerId, b); kisa |= +b.dataset.k; yaz(); } });
  for (const t of ['pointerup', 'pointercancel']) sag.addEventListener(t, e => { if (par.delete(e.pointerId)) yaz(); });
  kok.addEventListener('contextmenu', e => e.preventDefault());
  // fizik adımı başına okunur; kısa dokunuş en az bir adım basılı sayılır
  G.oku = () => {
    let m = klv | dok | yonM; for (const g of navigator.getGamepads?.() || []) if (g?.connected && g.buttons.length > 9) { let k = 0; for (const [b, t] of KOL) if (g.buttons[b]?.pressed) k |= t; const [x = 0, y = 0] = g.axes; if (x < -.35) k |= SOL; if (x > .35) k |= SAG; if (y < -.55) k |= YUK; if (y > .55) k |= ASA; if (g.buttons[9]?.pressed) { if (!(kolE & 1)) mola(); kolE = 1; } else kolE = 0; m |= k; }
    m |= kisa; kisa = 0; return G.ac ? m : 0;
  };
  return G;
}
