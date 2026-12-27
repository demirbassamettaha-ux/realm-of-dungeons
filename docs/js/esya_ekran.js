/* ÇANTA EKRANI: solda takılı eşyalar, ortada çanta, sağda seçilen eşya. Dikeyde alt alta. İstekler D.komut'tan geçer. */
import { esyaBul, esyaGuc, yerGuc, YER, GIYIM, esyaYer, takDurum, satis, gelisBedel, ozYazi, CANTA, GELIS } from './mantik/esya.js?v=9cbb7a2afb';
import { guc, ucuz } from './mantik/dunya.js?v=9cbb7a2afb';
const SUTUN = 5;
export function esyaEkran({ $, SURUM, ONEK, veri, ben, dunya, komut, geri, tik }) {
  const bedel = e => Math.round(gelisBedel(V(), e) * ucuz(dunya(), ben())); // demircinin yanında ucuzdur
  let sec = null, L = [], T = [], emin = '', zaman = 0; const V = () => veri().esyalar, yeni = (t, c, y) => { const e = document.createElement(t); if (c) e.className = c; if (y != null) e.textContent = y; return e; };
  const yer = kod => { const tur = V().esya[kod].tur, i = +kod.slice(1) - 1, n = Object.values(V().esya).filter(q => q.tur == tur).length; return [tur, i % SUTUN, i / SUTUN | 0, Math.ceil(n / SUTUN)]; };
  const simge = (e, kod) => { const [tur, x, y, s] = yer(kod); e.style.background = `url(g/s/e_${tur}.webp${SURUM}) ${x / (SUTUN - 1) * 100}% ${s > 1 ? y / (s - 1) * 100 : 0}%/${SUTUN * 100}% ${s * 100}% no-repeat`; };
  const bosMu = y => !V().sinif[ben().sinif].basla[y], basSimge = (e, y) => { const V_ = V().sinif[ben().sinif]; e.classList.toggle('golge', bosMu(y)); if (bosMu(y)) return simge(e, { zirh: { a: 'z3', h: 'z6', c: 'z13' }[V_.kumas], eldiven: V_.kumas == 'a' ? 'g3' : 'g6', cizme: V_.kumas == 'a' ? 'c4' : 'c6' }[y]); e.style.background = `url(g/s/${ONEK[ben().sinif]}_${y == 'yan' && V_.yan == 'kalkan' ? 'sav' : 'vur'}.webp${SURUM}) center/78% 78% no-repeat`; e.style.backgroundSize = 'auto 80%'; };
  const kap = {}; // tuş takımındaki resim için tek eşyanın adresi
  const adres = async kod => { if (kap[kod]) return kap[kod]; const [tur, x, y] = yer(kod), im = new Image(); im.src = `g/s/e_${tur}.webp${SURUM}`; await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 128; c.getContext('2d').drawImage(im, x * 128, y * 128, 128, 128, 0, 0, 128, 128); return kap[kod] = c.toDataURL(); };
  const N = e => V().nadir[esyaBul(V(), e).n], takYer = e => { const p = ben(), Y = esyaYer(V(), p.sinif, esyaBul(V(), e).tur); return Y.find(y => !p.takili[y]) || Y.sort((a, b) => yerGuc(V(), p.takili[a], a) - yerGuc(V(), p.takili[b], b))[0]; }, fark = e => { const y = takYer(e); return y ? esyaGuc(V(), e) - yerGuc(V(), ben().takili[y], y) : 0; };
  const adet = () => ben().canta.reduce((a, e) => a + (e.y ? 1 : 0), 0), sirala = () => { L = ben().canta.slice().sort((a, b) => esyaBul(V(), b).n - esyaBul(V(), a).n || esyaGuc(V(), b) - esyaGuc(V(), a)); };
  const kutu = (b, e) => { const i = b.firstElementChild; b.style.setProperty('--n', e ? N(e).renk : '#5a4a3c'); b.classList.toggle('bos', !e); b.dataset.n = e ? esyaBul(V(), e).n : 0; i.style.background = ''; i.classList.remove('golge'); if (e) simge(i, e.k); b.children[1].textContent = e && e.g ? '+' + e.g : ''; b.classList.toggle('yeni', !!e?.y); };
  function kur() {
    T = Array.from({ length: CANTA }, (_, n) => { const b = yeni('button', 'esy'); b.dataset.i = n; b.append(yeni('i'), yeni('b'), yeni('u')); return b; }); $('cnG').replaceChildren(...T); const p = ben(), S = V().sinif[p.sinif]; $('cnB').src = `g/s/${ONEK[p.sinif]}_boy.webp${SURUM}`;
    $('cnY').replaceChildren(...YER.filter(y => S[y]).map(y => { const b = yeni('button', 'esy tak' + (GIYIM.includes(y) ? ' giy' : '')); b.dataset.y = y; b.append(yeni('i'), yeni('b'), yeni('u')); return b; }));
  }
  function ciz() {
    const p = ben(), v = V(), S = v.sinif[p.sinif]; L = L.filter(e => p.canta.includes(e)); for (const e of p.canta) if (!L.includes(e)) L.push(e); if (sec?.e && !L.includes(sec.e)) sec = null; if (!sec) sec = L.length ? { e: L[Math.min(L.length - 1, sec0)] } : { y: 'silah' };
    $('cnS').textContent = `${L.length} / ${CANTA}`; $('cnA').textContent = p.altin;
    T.forEach((b, n) => { const e = L[n], d = e && takDurum(v, p, e); kutu(b, e); b.disabled = !e; b.classList.toggle('kilitli', !!d); b.children[2].textContent = e && !d && fark(e) > 0 ? '▲' : ''; b.setAttribute('aria-pressed', !!e && sec.e == e); b.setAttribute('aria-label', e ? `${esyaBul(v, e).ad}, ${N(e).ad}` : 'Boş'); });
    for (const b of $('cnY').children) { const y = b.dataset.y, e = p.takili[y]; kutu(b, e); if (!e) basSimge(b.firstElementChild, y); b.setAttribute('aria-pressed', sec.y == y); b.setAttribute('aria-label', e ? esyaBul(v, e).ad : S.basla[y] || `${v.tur[S[y]]}: boş`); }
    const E = p.s.ek, sat = [['Can', p.canEn], ['Hasar', '%' + Math.round(100 * guc(p.sv) * E.silah)], ['Kritik', '%' + Math.round(100 * (.12 + (E.kritik || 0)))]]; sat.splice(2, 0, ['Zırh', '%' + Math.round(100 * (1 - (E.azalt || 1)))]); $('cnD').replaceChildren(...sat.flatMap(([a, b]) => [yeni('dt', '', a), yeni('dd', '', b)]));
    // seçilen eşya
    const e = sec.e || p.takili[sec.y], tk = !!sec.y, G = $('esG'), O = $('esO'); $('esR').className = 'sim esim'; $('esR').style.setProperty('--n', e ? N(e).renk : '#5a4a3c'); $('esAd').style.color = e ? N(e).renk : ''; $('esK2').textContent = ''; $('esS').classList.remove('golge');
    if (!e) { basSimge($('esS'), sec.y); const bos = bosMu(sec.y); $('esAd').textContent = bos ? v.tur[S[sec.y]] : S.basla[sec.y]; $('esK').textContent = bos ? 'Bu yer boş' : 'Başlangıç eşyan'; G.textContent = bos ? '' : 'Güç 13'; O.replaceChildren(); $('esY').textContent = bos ? 'Düşmanlardan düşer, sandıklardan çıkar, tüccarlarda satılır.' : 'İlk günden beri yanında. Daha iyisini bulunca değiştirirsin.'; $('esY').hidden = false; }
    else {
      const B = esyaBul(v, e), f = tk ? 0 : fark(e), d = takDurum(v, p, e); simge($('esS'), e.k); $('esAd').textContent = B.ad + (e.g ? ` +${e.g}` : ''); $('esK').textContent = `${N(e).ad} ${v.tur[B.tur].toLocaleLowerCase('tr')} · Seviye ${e.sv}`;
      G.replaceChildren(`Güç ${esyaGuc(v, e)}`); if (f && !d) G.append(yeni('span', f > 0 ? 'iyi' : 'kotu', f > 0 ? ` ▲ ${f}` : ` ▼ ${-f}`)); if (d == 'seviye') $('esK2').textContent = `Takmak için seviye ${e.sv} olmalısın.`;
      O.replaceChildren(...ozYazi(v, e).map(t => yeni('li', '', t))); if (B.guc) { const q = yeni('li', 'ozg'); q.append(yeni('b', '', v.guc[B.guc].ad + ': '), v.guc[B.guc].yazi); O.append(q); } $('esY').textContent = B.yazi; $('esY').hidden = O.children.length > 3;
    }
    const tb = $('esTak'), gb = $('esGel'), sb = $('esSat'); tb.textContent = tk ? 'Çıkar' : 'Tak'; tb.disabled = !e || (tk ? L.length >= CANTA : !!takDurum(v, p, e)); gb.disabled = !e || e.g >= GELIS || p.altin < bedel(e); gb.replaceChildren(!e ? 'Geliştir' : e.g >= GELIS ? 'En üst' : 'Geliştir', ...e && e.g < GELIS ? [yeni('small', 'para', bedel(e))] : []);
    sb.disabled = !e || tk; const pah = e && !tk && (esyaBul(v, e).n > 1 || e.g); sb.replaceChildren(emin == 'sat' ? 'Emin misin?' : 'Sat', ...e && !tk && emin != 'sat' ? [yeni('small', 'para', satis(v, e))] : []); sb.dataset.sor = pah ? 1 : '';
    const U = L.filter(q => esyaBul(v, q).n < 2 && !q.g), u = U.reduce((a, q) => a + satis(v, q), 0); $('cnT').classList.toggle('yok', U.length < 2); $('cnT').textContent = emin == 'toplu' ? `Emin misin? ${U.length} eşya gider` : `Sıradan ve Seyrek olanları sat (${u} altın)`;
  }
  let sec0 = 0; const secT = (s, odak) => { if (s.e != sec?.e || s.y != sec?.y) tik(); sec = s; if (s.e) sec0 = L.indexOf(s.e); emin = ''; ciz(); if (odak) (s.e ? T[sec0] : $('cnY').querySelector(`[data-y=${s.y}]`))?.focus(); };
  const sor = (a, f) => { if (emin == a) { emin = ''; clearTimeout(zaman); f(); } else { emin = a; tik(); clearTimeout(zaman); zaman = setTimeout(() => { emin = ''; ciz(); }, 3500); } ciz(); };
  const n = () => ben().canta.indexOf(sec.e), parla = b => { if (!b) return; b.classList.remove('oldu'); void b.offsetWidth; b.classList.add('oldu'); };
  const tak = () => { if ($('esTak').disabled) return; if (sec.y) { const e = ben().takili[sec.y]; komut({ t: 'cikar', y: sec.y }); sec = { e }; } else { const y = takYer(sec.e); komut({ t: 'tak', n: n(), y }); sec = { y }; ciz(); parla($('cnY').querySelector(`[data-y=${y}]`)); return; } ciz(); };
  $('cnG').onclick = $('cnY').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.y) secT({ y: b.dataset.y }); else if (L[b.dataset.i]) secT({ e: L[b.dataset.i] }); }; $('cnG').ondblclick = e => { if (e.target.closest('.esy') && sec.e) tak(); };
  $('esTak').onclick = tak; $('esGel').onclick = () => { komut(sec.y ? { t: 'gelistir', y: sec.y } : { t: 'gelistir', n: n() }); emin = ''; ciz(); parla($('esR')); };
  $('esSat').onclick = () => { const f = () => { komut({ t: 'sat', n: n() }); ciz(); }; if ($('esSat').dataset.sor) sor('sat', f); else f(); }; $('cnT').onclick = () => sor('toplu', () => { komut({ t: 'topluSat' }); }); $('cnGeri').onclick = geri;
  return {
    simge, adres, adet, fark, ad: e => [esyaBul(V(), e).ad, `${N(e).ad} ${V().tur[esyaBul(V(), e).tur].toLocaleLowerCase('tr')}`, N(e).renk], iyi: () => ben().canta.some(e => e.y && !takDurum(V(), ben(), e) && fark(e) > 0),
    ac() { sirala(); emin = ''; sec0 = 0; const y = L.find(e => e.y); sec = y ? { e: y } : null; kur(); ciz(); },
    kapat() { clearTimeout(zaman); if (adet()) komut({ t: 'goruldu' }); },
    tus(e) {
      if (e.code == 'Escape' || e.code == 'KeyI') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) geri(); return; }
      const y = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[e.code], W = 6, Y = [...$('cnY').children].map(b => b.dataset.y);
      if (y) {
        e.preventDefault(); const dik = innerHeight > innerWidth; if (sec.y) { const j = Y.indexOf(sec.y) + y[0], c = dik ? y[1] > 0 : y[0] > 0 && !Y[j]; if (c && L.length) secT({ e: L[0] }, 1); else if (Y[j]) secT({ y: Y[j] }, 1); return; }
        const i = L.indexOf(sec.e), x = i % W + y[0], r = (i / W | 0) + y[1]; if (dik ? r < 0 : x < 0) secT({ y: Y[dik ? 0 : Y.length - 1] }, 1); else if (x >= 0 && x < W && r >= 0 && L[r * W + x]) secT({ e: L[r * W + x] }, 1);
      } else if (e.code == 'Enter' && !e.repeat && !document.activeElement?.classList.contains('bt')) { e.preventDefault(); tak(); }
    },
  };
}
