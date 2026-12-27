/* YETENEK EKRANI: üç dal, dal başına dört yetenek. Yatayda dallar satır, dikeyde sütundur. */
import { dugumBul, dalPuan, harcanan, puanTop, sifirBedel, yetDurum, DUGUM } from './mantik/yetenek.js?v=88d7f38e45';
export function yetEkran({ $, SURUM, ONEK, veri, ben, komut, geri, tik }) {
  let i = 0, emin = 0, T = []; const Y = () => veri().yetenekler;
  const simge = (e, n) => { e.style.backgroundImage = `url(g/s/yet_${ONEK[ben().sinif]}.webp${SURUM})`; e.style.backgroundPosition = `${(n & 3) / 3 * 100}% ${(n >> 2) / 2 * 100}%`; };
  const puan = () => puanTop(ben().sv) - harcanan(ben().yet), yeni = (t, c, y) => { const e = document.createElement(t); if (c) e.className = c; if (y != null) e.textContent = y; return e; };
  const kademe = (e, n, en) => { e.replaceChildren(...Array.from({ length: en }, (_, j) => yeni('i', j < n ? 'dol' : ''))); };
  function kur() {
    T = []; $('yetA').replaceChildren(...Y().agac[ben().sinif].map((d, b) => { const k = yeni('section', 'dal'); k.append(yeni('h3', '', d.ad)); d.dugum.forEach((q, j) => { const n = b * 4 + j, e = yeni('button', 'dug' + (j == 3 ? ' usta' : '')), s = yeni('i', 'sim'), g = yeni('span', 'kad'); e.dataset.n = n; simge(s, n); e.append(s, g, yeni('span', 'ad', q.ad)); T.push(e); k.append(e); }); return k; }));
  }
  function ciz() {
    const p = ben(), L = p.yet, kalan = puan(); $('yetP').textContent = kalan ? `${kalan} yetenek puanın var` : 'Puanın yok, seviye atlayınca kazanırsın'; $('yetP').classList.toggle('var', kalan > 0);
    T.forEach((e, n) => { const q = dugumBul(Y(), p.sinif, n), d = yetDurum(Y(), p, n); e.classList.toggle('kilit', d == 'kilit'); e.classList.toggle('acik', L[n] > 0); e.classList.toggle('dolu', d == 'dolu'); e.classList.toggle('al', d == ''); e.setAttribute('aria-pressed', n == i); e.tabIndex = n == i ? 0 : -1; e.setAttribute('aria-label', `${q.ad}, ${L[n]} / ${q.en}`); kademe(e.querySelector('.kad'), L[n], q.en); });
    const q = dugumBul(Y(), p.sinif, i), d = yetDurum(Y(), p, i); simge($('yetSi'), i); $('yetSi').className = 'sim' + (d == 'kilit' ? ' kilit' : ''); $('yetAd').textContent = q.ad; $('yetK').textContent = `${Y().agac[p.sinif][i >> 2].ad} · Kademe ${L[i]} / ${q.en}`; $('yetY').textContent = q.yazi;
    const ek = Y().gerek[i & 3] - dalPuan(L, i); $('yetN').textContent = d == 'dolu' ? 'Bu yeteneği sonuna kadar öğrendin.' : d == 'kilit' ? `Önce bu dala ${ek} puan daha ver.` : d == 'puan' ? 'Bunun için yeni bir yetenek puanı gerek.' : '';
    $('yetAl').disabled = d != ''; $('yetAl').textContent = d == 'dolu' ? 'Tamam' : d == 'kilit' ? 'Kilitli' : L[i] ? 'Yükselt' : 'Öğren';
    const h = harcanan(L), b = sifirBedel(L); $('yetS').classList.toggle('yok', !h); $('yetS').disabled = p.altin < b; $('yetS').textContent = p.altin < b ? `Sıfırlamak ${b} altın ister, sende ${p.altin} var` : emin ? `Emin misin? ${b} altın gider` : `Puanları geri al (${b} altın)`;
  }
  const sec = (n, odak) => { if (n < 0 || n >= DUGUM) return; if (n != i) tik(); i = n; emin = 0; ciz(); if (odak) T[i].focus(); };
  const al = () => { if (yetDurum(Y(), ben(), i) !== '') return; komut({ t: 'yetAl', n: i }); const e = T[i]; e.classList.remove('oldu'); void e.offsetWidth; e.classList.add('oldu'); emin = 0; ciz(); };
  $('yetA').onclick = e => { const b = e.target.closest('button'); if (b) sec(+b.dataset.n); }; $('yetAl').onclick = al; $('yetGeri').onclick = geri;
  $('yetS').onclick = () => { if (!emin) { emin = 1; tik(); const n = i; setTimeout(() => { if (emin && n == i) { emin = 0; ciz(); } }, 3500); ciz(); return; } emin = 0; komut({ t: 'yetSifir' }); ciz(); };
  return {
    puan, simge, ac() { kur(); emin = 0; const n = T.findIndex((_, j) => yetDurum(Y(), ben(), j) === ''); i = n < 0 ? 0 : n; ciz(); },
    tus(e) { // yönler: yatayda sağ sol kademe, yukarı aşağı dal; dikeyde tersi
      if (e.code == 'Escape' || e.code == 'KeyY') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) geri(); return; }
      const dik = innerHeight > innerWidth, y = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[e.code];
      if (y) { e.preventDefault(); const k = (i & 3) + (dik ? y[1] : y[0]), d = (i >> 2) + (dik ? y[0] : y[1]); if (k >= 0 && k < 4 && d >= 0 && d < 3) sec(d * 4 + k, 1); } else if (e.code == 'Enter' && !e.repeat && !/^yet[GS]/.test(document.activeElement?.id)) { e.preventDefault(); al(); }
    },
  };
}
