/* GİRDİ: klavye, dokunmatik ve oyun kolu tek sayıya (tuş maskesi) iner; mantık yalnız bunu görür. */
import { SOL, SAG, YUK, ASA, ZIPLA, VUR, ATIL, KALKAN, OZEL, ETKI, IKSIR, GUC1, GUC2 } from './mantik/dunya.js?v=9cbb7a2afb';
// [ad, görünen ad, tuş biti, varsayılan iki tuş] · Fare0 sol, Fare1 orta, Fare2 sağ
export const EYLEM = [['sol', 'Sola git', SOL, 'KeyA', 'ArrowLeft'], ['sag', 'Sağa git', SAG, 'KeyD', 'ArrowRight'], ['yuk', 'Yukarı', YUK, 'KeyW', 'ArrowUp'], ['asa', 'Aşağı', ASA, 'KeyS', 'ArrowDown'], ['zipla', 'Zıpla', ZIPLA, 'Space', 'KeyC'], ['vur', 'Vur', VUR, 'Fare0', 'KeyJ'], ['atil', 'Atıl', ATIL, 'ShiftLeft', 'KeyK'], ['kalkan', 'Savunma', KALKAN, 'Fare2', 'KeyL'], ['ozel', 'Özel güç', OZEL, 'KeyF', 'KeyU'], ['etki', 'Konuş / Gir / Bin', ETKI, 'KeyE', 'KeyG'], ['g1', 'Birinci beceri', GUC1, 'KeyR', 'Digit1'], ['g2', 'İkinci beceri', GUC2, 'KeyT', 'Digit2'], ['iksir', 'İksir iç', IKSIR, 'KeyQ', 'Digit3']];
export const varsayilan = () => Object.fromEntries(EYLEM.map(e => [e[0], [e[3], e[4]]]));
export const gecerli = t => !!t && EYLEM.every(([a]) => Array.isArray(t[a]) && t[a].length == 2 && t[a].every(k => typeof k == 'string')); // bozuk kayıt varsayılana döner
let harita = null; navigator.keyboard?.getLayoutMap?.().then(m => harita = m).catch(() => { });
const OZ = { Fare0: 'Sol tık', Fare1: 'Orta tık', Fare2: 'Sağ tık', Fare3: 'Fare yan 1', Fare4: 'Fare yan 2', Space: 'Boşluk', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', ShiftLeft: 'Sol Shift', ShiftRight: 'Sağ Shift', ControlLeft: 'Sol Ctrl', ControlRight: 'Sağ Ctrl', AltLeft: 'Alt', AltRight: 'AltGr', Backspace: 'Silme', CapsLock: 'Caps Lock' };
export const tusAdi = k => OZ[k] || harita?.get(k)?.toLocaleUpperCase('tr') || k.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Sayı ');
const KOL = [[0, ZIPLA], [2, VUR], [1, ATIL], [3, ETKI], [5, OZEL], [4, KALKAN], [6, KALKAN], [7, ATIL], [12, YUK], [13, ASA], [14, SOL], [15, SAG], [10, GUC1], [11, GUC2], [8, IKSIR]];
export function girdiKur(kok, { mola, dokunVar }) {
  let KL = {}, klv = 0, dok = 0, kisa = 0, dokZ = -1e9; const par = new Map(); const cub = kok.querySelector('.cubuk'), top = cub.querySelector('i'); let cid = null, cx = 0, cy = 0, yonM = 0, kolE = 0;
  const G = { ac: true, tuslar(t) { KL = {}; klv = 0; for (const [a, , b] of EYLEM) for (const k of t[a]) KL[k] = b; }, dokun: matchMedia('(pointer:coarse)').matches, sifir() { klv = dok = yonM = kisa = 0; par.clear(); cid = null; cub.classList.remove('tut'); top.style.transform = ''; kok.querySelectorAll('.bas').forEach(e => e.classList.remove('bas')); } };
  addEventListener('keydown', e => { if (e.code == 'Escape' || e.code == 'KeyP' && !KL.KeyP) { if (!e.repeat) mola(); return; } const k = KL[e.code]; if (!k || !G.ac) return; e.preventDefault(); if (!e.repeat) { klv |= k; kisa |= k; } if (G.dokun) { G.dokun = false; dokunVar(false); } });
  addEventListener('keyup', e => { const k = KL[e.code]; if (k) klv &= ~k; }); addEventListener('blur', () => G.sifir());
  // fare: dokunuşun ardından tarayıcının ürettiği sahte tıklama sayılmaz
  const dokundu = () => { dokZ = performance.now(); }; for (const t of ['touchstart', 'touchend', 'touchcancel']) addEventListener(t, dokundu, { passive: true, capture: true });
  addEventListener('mousedown', e => { const k = KL['Fare' + e.button]; if (!G.ac || performance.now() - dokZ < 1000 || e.target.closest?.('button')) return; e.preventDefault(); if (k) { klv |= k; kisa |= k; } if (G.dokun) { G.dokun = false; dokunVar(false); } });
  addEventListener('mouseup', e => { if (e.button > 2) e.preventDefault(); klv &= ~(KL['Fare' + e.button] || 0); }); addEventListener('contextmenu', e => e.preventDefault());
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
  G.kisa = k => { if (G.ac) kisa |= k; };
  // fizik adımı başına okunur; kısa dokunuş en az bir adım basılı sayılır
  G.oku = () => {
    let m = klv | dok | yonM; for (const g of navigator.getGamepads?.() || []) if (g?.connected && g.buttons.length > 9) { let k = 0; for (const [b, t] of KOL) if (g.buttons[b]?.pressed) k |= t; const [x = 0, y = 0] = g.axes; if (x < -.35) k |= SOL; if (x > .35) k |= SAG; if (y < -.55) k |= YUK; if (y > .55) k |= ASA; if (g.buttons[9]?.pressed) { if (!(kolE & 1)) mola(); kolE = 1; } else kolE = 0; m |= k; }
    m |= kisa; kisa = 0; return G.ac ? m : 0;
  };
  return G;
}
