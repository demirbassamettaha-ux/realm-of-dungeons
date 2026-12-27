/* HARİTA VE GÖREVLER: üstte dünyanın bölgeleri, altta görev defteri, sağda seçilenin ayrıntısı. Yol gösterme de buradadır. */
import { durum, suren, adet, don } from './mantik/gorev.js?v=9cbb7a2afb';
export function gorevEkran({ $, SURUM, veri, ben, dunya, bolge, komut, geri, tik, git, bildir }) {
  let sec = null, B = [], T = []; const V = () => veri().gorevler, H = () => veri().harita, yeni = (t, c, y) => { const e = document.createElement(t); if (c) e.className = c; if (y != null) e.textContent = y; return e; };
  const bolumK = x => H().bolum.find(b => x >= b.x0 && x < b.x1) || H().bolum[0], kapiX = b => H().kapi.find(k => k.hedef == b)?.x, dunyaX = y => y.b == 'dunya' ? y.x > 99999 ? 420 : y.x : kapiX(y.b), disX = () => bolge().kod == 'dunya' ? ben().x > 99999 ? ben().donus : ben().x : kapiX(bolge().kod), acik = b => ben().kesif.has('b_' + b.kod);
  /* izlenen görev: oyuncunun seçtiği, yoksa ana hikâye, yoksa ilk süren iş */
  function izlenen() { const p = ben(), L = suren(V(), p); return L.includes(p.izle) ? p.izle : L.find(i => V()[i].ana) || L[0] || null; }
  const yazi = (id, d = durum(V(), ben(), id)) => { const q = V()[id], h = q.hedef; return d == 'tamam' ? (h.tur == 'konus' ? h.yazi : `${q.dy.ad} ile konuş`) : d == 'var' ? `${q.vy.ad} sana iş verecek` : adet(q) > 1 ? `${h.yazi}: ${ben().gz.a[id]?.n || 0} / ${adet(q)}` : h.yazi; };
  // görevin gidilecek yeri; yerde toplanan şeylerde en yakındaki
  function yeri(id) {
    const q = V()[id], p = ben(), d = durum(V(), p, id); if (d == 'tamam') return q.dy; if (d == 'var') return q.vy; const y = q.hedef.yer, D = dunya();
    if (y.b == bolge().kod) { let u = 1e9, x = null; const bak = X => { const m = Math.abs(X - p.x) + (D.A.odaBul(X) == p.oda ? 0 : 5e4); if (m < u) { u = m; x = X; } }; if (q.hedef.tur == 'bul') { for (const e of D.etk) if (e.gorev == id && !p.gz.a[id].t.includes(e.id)) bak(e.x); } else if (q.hedef.tur == 'oldur') { const n = [q.hedef.ne].flat(); for (const c of D.dusmanlar) if (c.hal != 'olu' && n.some(k => k == c.s.soy || k == c.tur)) bak(c.x); if (u > 1500) x = Math.abs(p.x - y.x) < 700 ? x : null; } if (x != null) return { b: y.b, x }; }
    return y;
  }
  /* yön: başka bölgedeyse kapıya, başka odadaysa geçide götürür */
  function yol(y) {
    const D = dunya(), p = ben(), od = p.oda; if (!y) return null; const ic = x => od && x >= od.x0 && x <= od.x1, K = D.kapilar.filter(k => ic(k.x)); if (y.b == bolge().kod) { if (!od || ic(y.x)) return y.x; const h = D.A.odaBul(y.x), k = K.find(k => k.hedef == y.b && D.A.odaBul(k.gx) == h) || K.find(k => k.hedef == y.b && D.A.odaBul(k.gx) == D.A.oda[0]); return k ? k.x : null; }
    const k = K.find(k => k.hedef == y.b) || K.filter(k => bolge().kod != 'dunya' && k.hedef == 'dunya').sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0] || K.find(k => k.hedef == bolge().kod && D.A.odaBul(k.gx) == D.A.oda[0]); return k ? k.x : null;
  }
  // iş yoksa en yakın yeni göreve götürür
  function oneri() { const p = ben(); let u = 1e9, r = null; for (const i in V()) if (durum(V(), p, i) == 'var') { const m = Math.abs(V()[i].vy.x - disX()) * (V()[i].ana ? .25 : 1); if (m < u) { u = m; r = i; } } return r; }
  function goster() { const i = izlenen() || oneri(); if (!i) return { ad: 'Yolun açık', yazi: 'Bütün görevler bitti', u: null }; const x = yol(yeri(i)), u = x == null ? null : x - ben().x; return { id: i, ad: V()[i].ad, yazi: yazi(i), u, ana: V()[i].ana, tamam: durum(V(), ben(), i) != 'aktif' }; }

  /* ---- ekran ---- */
  const atesAd = x => { const y = H().yer.filter(y => Math.abs(y.x - x) < 1400).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; if (y) return y.ad; const b = bolumK(x), k = H().kapi.find(k => Math.abs(k.x - x) < 1900); return k ? k.ad + ' önü' : b.ad + (x < (b.x0 + b.x1) / 2 ? ', batı yolu' : ', doğu yolu'); };
  function kur() {
    B = H().bolum.map(b => { const e = yeni('button', 'hbol'); e.dataset.b = b.kod; const i = yeni('i'); i.style.backgroundImage = `url(g/s/h_${b.kod}.webp${SURUM})`; e.append(i, yeni('b', '', b.ad), yeni('span', 'hsv', b.sv[0] == b.sv[1] ? 'Sv ' + b.sv[0] : `Sv ${b.sv[0]}-${b.sv[1]}`)); return e; }); const s = yeni('div', 'hyol'); s.id = 'hYol'; $('hSer').replaceChildren(...B, s);
  }
  const yuzde = x => { const L = H().bolum; for (let i = 0; i < L.length; i++) if (x < L[i].x1) return (i + Math.max(0, Math.min(1, (x - L[i].x0) / (L[i].x1 - L[i].x0)))) / L.length * 100; return 100; };
  function ciz() {
    const p = ben(), v = V(), L = suren(v, p), iz = izlenen(); for (const e of B) { const b = H().bolum.find(q => q.kod == e.dataset.b); e.classList.toggle('kapali', !acik(b)); e.setAttribute('aria-pressed', sec?.b == b.kod); e.setAttribute('aria-label', acik(b) ? b.ad : 'Keşfedilmemiş bölge'); }
    const I = []; const nok = (x, c, ad) => { const n = yeni('i', 'hn ' + c); n.style.left = yuzde(x) + '%'; n.title = ad; I.push(n); }; for (const x of H().sunak) if (p.kesif.has('kor' + x)) nok(x, 'kor', atesAd(x)); for (const k of H().kapi) if (acik(bolumK(k.x))) nok(k.x, 'kap', k.ad); for (const i of L) { const y = yeri(i); nok(dunyaX(y), 'gor' + (i == iz ? ' iz' : ''), v[i].ad); } nok(disX(), 'ben', 'Buradasın'); $('hYol').replaceChildren(...I);
    const ny = Object.keys(v).filter(i => durum(v, p, i) == 'var' && acik(bolumK(v[i].vy.x))), bit = Object.keys(p.gz.b).length; T = []; const satir = i => { const d = durum(v, p, i), e = yeni('button', 'gsat' + (v[i].ana ? ' ana' : '') + (d == 'tamam' ? ' tamam' : '')); e.dataset.g = i; e.append(yeni('i'), yeni('strong', '', v[i].ad), yeni('span', '', yazi(i, d))); if (i == iz) e.classList.add('izli'); e.setAttribute('aria-pressed', sec?.g == i); T.push(e); return e; };
    const bas = (t, L) => L.length ? [yeni('h3', '', t), ...L.map(satir)] : []; L.sort((a, b) => (durum(v, p, b) == 'tamam') - (durum(v, p, a) == 'tamam') || (v[b].ana || 0) - (v[a].ana || 0)); $('gLis').replaceChildren(...bas('Süren görevler', L), ...bas('Seni bekleyenler', ny.sort((a, b) => (v[b].ana || 0) - (v[a].ana || 0))), ...L.length + ny.length ? [] : [yeni('p', '', 'Şu an iş yok. Yeni köyler bul, insanlarla konuş.')]); $('gSay').textContent = `${bit} / ${Object.keys(v).length} görev bitti`;
    detay();
  }
  function detay() {
    const p = ben(), v = V(), A = []; $('gBt').hidden = $('gBr').hidden = true; if (sec?.g && !['var', 'aktif', 'tamam'].includes(durum(v, p, sec.g))) sec = null; if (!sec) sec = { g: izlenen() || oneri() }; const d = sec.g && durum(v, p, sec.g);
    if (sec.g) {
      const q = v[sec.g], y = yeri(sec.g), O = q.odul; $('gAd2').textContent = q.ad; $('gYer').textContent = `${q.ana ? 'Ana hikâye' : 'Yan görev'} · ${y.b == 'dunya' ? bolumK(y.x).ad : H().kapi.find(k => k.hedef == y.b).ad}`; A.push(yeni('p', '', (d == 'var' ? `${q.vy.ad} seninle konuşmak istiyor.` : q.ver.map(a => a[1]).join(' ')))); if (d != 'var') A.push(yeni('p', 'ghed', yazi(sec.g, d))); const od = yeni('p', 'god', `Ödül: ${O.xp} deneyim, ${O.altin || 0} altın${O.iksir ? `, ${O.iksir} iksir` : ''}${O.esya ? ', bir eşya' : ''}`); A.push(od);
      if (d != 'var') { $('gBt').hidden = $('gBr').hidden = false; const iz = izlenen() == sec.g; $('gBt').textContent = iz ? 'Takip ediliyor' : 'Takip et'; $('gBt').disabled = iz; $('gBr').textContent = 'Bırak'; $('gBr').hidden = !!q.ana; }
    } else if (sec.b) {
      const b = H().bolum.find(q => q.kod == sec.b), ac = acik(b); $('gAd2').textContent = ac ? b.ad : 'Bilinmeyen topraklar'; $('gYer').textContent = b.sv[0] == b.sv[1] ? 'Güvenli yer' : `Önerilen seviye ${b.sv[0]}-${b.sv[1]}`; A.push(yeni('p', '', ac ? b.alt : 'Buraya henüz ayak basmadın. Ana yoldan sağa doğru yürü.')); if (ac) {
        const yr = H().yer.filter(y => y.x >= b.x0 && y.x < b.x1 && p.kesif.has(y.kod)).map(y => y.ad), zn = H().kapi.filter(k => k.x >= b.x0 && k.x < b.x1).map(k => `${k.ad} (${k.sv[0]}-${k.sv[1]})`); if (yr.length) A.push(yeni('p', '', 'Yerler: ' + yr.join(', '))); if (zn.length) A.push(yeni('p', '', 'Zindan: ' + zn.join(', ')));
        const at = H().sunak.filter(x => x >= b.x0 && x < b.x1 && p.kesif.has('kor' + x)); A.push(yeni('p', 'ghed', at.length ? bolge().kod == 'dunya' ? 'Kor ateşine git:' : 'Hızlı yolculuk için önce yüzeye çık.' : 'Burada henüz kor ateşi yakmadın.')); if (at.length && bolge().kod == 'dunya') { const g = yeni('div', 'gates'); for (const x of at) { const e = yeni('button', 'bt ik kc', atesAd(x)); e.onclick = () => { tik(); git(x); }; g.append(e); } A.push(g); }
      }
    } else { $('gAd2').textContent = 'Yolun açık'; $('gYer').textContent = ''; A.push(yeni('p', '', 'Bütün görevleri bitirdin. Krallık sana borçlu.')); }
    $('gDet').replaceChildren(...A);
  }
  const secT = s => { tik(); sec = s; ciz(); }; $('hSer').onclick = e => { const b = e.target.closest('.hbol'); if (b) secT({ b: b.dataset.b }); }; $('gLis').onclick = e => { const b = e.target.closest('.gsat'); if (b) { secT({ g: b.dataset.g }); if (innerHeight > innerWidth) $('gDet').scrollIntoView({ block: 'nearest' }); } };
  $('gBt').onclick = () => { komut({ t: 'izle', id: sec.g }); tik(); ciz(); }; let emin = 0; $('gBr').onclick = () => { tik(); if (!emin) { emin = 1; $('gBr').textContent = 'Emin misin?'; setTimeout(() => { emin = 0; if (!$('gBr').hidden) $('gBr').textContent = 'Bırak'; }, 3000); return; } emin = 0; komut({ t: 'gorevBirak', id: sec.g }); sec = null; ciz(); }; $('gGeri').onclick = geri;
  return {
    izlenen, goster, yazi, bolumK, atesAd, ac() { kur(); sec = null; ciz(); },
    tus(e) { if (e.code == 'Escape' || e.code == 'KeyM') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) geri(); return; } const y = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 }[e.code]; if (y && T.length) { e.preventDefault(); const i = Math.max(0, Math.min(T.length - 1, T.findIndex(t => t.dataset.g == sec?.g) + y)), g = T[i].dataset.g; secT({ g }); T.find(t => t.dataset.g == g)?.focus(); } },
  };
}
