/* ANA: yükleme, döngü, göstergeler, ayarlar. Kayıt anahtarları "rod-" ile başlar (adres Tosla Arena ile ortak). */
import { dunyaKur, DT, ETKI, kayitYap, xpGerek } from './mantik/dunya.js?v=0beb30cf5c';
import { sahneKur } from './gorunum/sahne.js?v=0beb30cf5c';
import { girdiKur, EYLEM, varsayilan, gecerli, tusAdi } from './girdi.js?v=0beb30cf5c';
import { yetEkran } from './yetenek_ekran.js?v=0beb30cf5c';
import { esyaEkran } from './esya_ekran.js?v=0beb30cf5c';
import { SES } from './ses.js?v=0beb30cf5c';
const SURUM = new URL(import.meta.url).search, $ = i => document.getElementById(i), json = u => fetch(u + SURUM).then(r => { if (!r.ok) throw Error(u); return r.json(); }), TEL = matchMedia('(pointer:coarse)').matches;
const A = Object.assign({ ses: 80, muzik: 55, gr: -1, sarsinti: 1, fps: 0, olcek: 1 }, (() => { try { return JSON.parse(localStorage.getItem('rod-ayar')) || {}; } catch { return {}; } })());
const sakla = () => { try { localStorage.setItem('rod-ayar', JSON.stringify(A)); } catch { } };
let D, S, G, oyun = 'yukle', acc = 0, son = 0, ben, bolge, veri, konus = null;
let HUD = {}; const yaz = (e, k, v) => { if (HUD[k] !== v) { HUD[k] = v; return true; } return false; };

/* yayında yeni sürüm varsa başlık ekranında bir kez kendini yeniler */
async function guncelMi() { if (!SURUM) return; try { const y = (await (await fetch('surum.txt', { cache: 'no-store' })).text()).trim(); if (/^[0-9a-f]{10}$/.test(y) && y != SURUM.slice(3) && sessionStorage.getItem('rod-yenile') != y && oyun == 'baslik') { sessionStorage.setItem('rod-yenile', y); location.replace(location.pathname + '?y=' + y); } } catch { } }
guncelMi();
async function basla() {
  const K = kayitOku(), [siniflar, dusmanlar, parca, gorevler, yetenekler, esyalar, b0] = await Promise.all(['siniflar', 'dusmanlar', 'parcalar', 'gorevler', 'yetenekler', 'esyalar', 'bolge/' + (K?.bolge || 'kasaba')].map(a => json(`veri/${a}.json`))); bolge = b0;
  await Promise.all([document.fonts.load('700 40px "Grenze Gotisch"', 'Şğı0'), document.fonts.load('700 20px Grenze', 'Şğı0')]).catch(() => { });
  veri = { siniflar, dusmanlar, parca, gorevler, yetenekler, esyalar };
  S = await sahneKur($('oyun'), veri, bolge, SES, u => $('dolum').style.transform = `scaleX(${u})`, K?.sinif);
  if (!S) { $('yukYazi').textContent = 'Bu tarayıcıda WebGL2 yok. Tarayıcını güncelle ya da Chrome ile aç.'; return; }
  await esyaIsit(K); dunyaAc(K || {}); baslikYaz(K);
  G = girdiKur($('hud'), { mola: () => oyun == 'oyun' ? mola(true) : oyun == 'mola' && mola(false), dokunVar: v => document.body.classList.toggle('dok', v) }); document.body.classList.toggle('dok', G.dokun); G.ac = false; tusKur();
  S.sev = A.gr >= 0 ? A.gr : TEL ? 1 : 2; S.olcek = A.gr >= 0 ? 1 : A.olcek; S.sarsiKapa = !A.sarsinti; S.boyut(); addEventListener('resize', () => S.boyut()); ayarKur();
  $('yukle').classList.add('git'); oyun = 'baslik'; S.baslik = true; document.body.dataset.ekran = oyun;
  window.ROD = { D: () => D, S, G, A, SES, adim: n => { for (let i = 0; i < n; i++) fizik(); }, durdur: v => { durdu = v; }, cizdir: dt => S.ciz(1, dt) }; // deneme kapısı
  requestAnimationFrame(don);
}
let durdu = false;
/* ---- kayıt, bölge geçişi ---- */
// her kahramanın kendi kaydı vardır (rod-kayit-<sınıf>); rod-kayit en son oynananı tutar
const KAYIT = 'rod-kayit', ONEK = { savasci: 's', nisanci: 'iz', buyucu: 'bu', suikastci: 'su', barbar: 'ba', paladin: 'pa' };
function kayitOku(kod) { try { let k = JSON.parse(localStorage.getItem(kod ? KAYIT + '-' + kod : KAYIT)); if (kod && !k) { const s = kayitOku(); k = s?.sinif == kod ? s : null; } if (!k) return null; if (k.bolge == 'kale') k.bolge = 'orman'; if (!ONEK[k.sinif]) k.sinif = 'savasci'; return k.v == 1 && k.sv > 0 && /^[a-z]+$/.test(k.bolge) && (!kod || k.sinif == kod) ? k : null; } catch { return null; } }
function kaydet() { if (!ben || !oynandi) return; try { const k = JSON.stringify(kayitYap(ben, bolge.kod)); localStorage.setItem(KAYIT, k); localStorage.setItem(KAYIT + '-' + ben.sinif, k); } catch { } }
let oynandi = false; // bu açılışta gerçekten oynanan kahraman var mı; yoksa kayıt yazılmaz
setInterval(kaydet, 15000);
function dunyaAc(k, x) { D = dunyaKur(bolge, veri, Date.now() >>> 0); ben = D.oyuncuEkle(k.sinif || 'savasci', x, k); S.bagla(D); S.boyut(); HUD = {}; canG = 1; hudSinif(); }
function hudSinif() { YET.simge($('yetTi'), 11); const o = `g/s/${ONEK[ben.sinif]}_`, s = ben.s; $('hYuz').src = o + 'yuz.webp' + SURUM; $('hVur').src = o + 'vur.webp' + SURUM; $('hSav').src = o + 'sav.webp' + SURUM; $('hSav').alt = s.savun.ad; $('yardS').textContent = `${s.savun.ad}: ${s.savun.yazi}`; $('tKal').style.setProperty('--f', 1); $('oldun').classList.remove('var'); }
function baslikYaz(K) { $('basla').textContent = K ? 'Devam et' : 'Başla'; $('kayitY').textContent = K ? `${veri.siniflar[K.sinif].ad} · Seviye ${K.sv} · ${K.altin} altın` : ''; $('kahrT').hidden = !K; }
let gecT = false;
async function gec(k) {
  if (gecT) return; gecT = true; const p = $('perde'); p.classList.add('var'); $('perdeY').textContent = k.ad; const t0 = performance.now(), eski = { ...kayitYap(ben), can: ben.can, enerji: ben.enerji, binek: !!ben.at };
  try { const b = await json(`veri/bolge/${k.hedef}.json`); await new Promise(r => setTimeout(r, Math.max(0, 380 - performance.now() + t0))); durdu = true; await S.bolge(b); bolge = b; eski.binek = eski.binek && !!b.at; dunyaAc(eski, k.gx); ben.yon = k.gyon || 1; SES.savas(false); kaydet(); }
  catch (e) { console.error(e); ben.x += k.yon * -80; ben.gecti = 0; bildir('Yol kapalı', 'Bağlantını kontrol edip tekrar dene'); }
  durdu = false; acc = 0; gorevYaz(); setTimeout(() => { p.classList.remove('var'); gecT = false; if (bolge.kod == k.hedef) { bildir(bolge.ad, bolge.alt, 3.2); isit(); } }, 220);
}
const esyaIsit = K => Promise.all(['silah', 'yan'].map(y => K?.takili?.[y]?.k).filter(k => Object.hasOwn(veri.esyalar.esya, k || '')).map(k => S.esya(veri.esyalar.esya[k].tur)));
const isit = () => setTimeout(() => { const s = veri.esyalar.sinif[ben.sinif]; for (const t of [s.silah, s.yan]) if (t) S.esya(t); for (const k of bolge.kapi || []) json(`veri/bolge/${k.hedef}.json`).then(b => S.isit(b)).catch(() => { }); }, 4000);

/* ---- görev ve konuşma ---- */
const gorevNe = () => veri.gorevler[ben.gorev.no];
function gorevYaz(s) { const g = ben.gorev, q = gorevNe(); $('gorev').textContent = s || (!q ? bolge.ipucu2 || 'Kapının ardı yakında açılacak' : g.hal == 'yok' ? 'Reis Halvar ile konuş' : g.hal == 'tamam' ? `${q.ad}: Reis Halvar'a dön` : q.hedef.adet > 1 ? `${q.hedef.yazi}: ${g.say} / ${q.hedef.adet}` : q.hedef.yazi); }
const DURUS = { sakin: 'r_ac', dusun: 'r_oku', kizgin: 'r_isaret' };
function konusAc(k) {
  const g = ben.gorev, q = gorevNe(), L = !q ? [['dusun', 'Kapının ardına inmek için hazırlanıyoruz. Dinlen, yakında sana yine iş düşecek.']] : g.hal == 'yok' ? q.ver : g.hal == 'tamam' ? q.bitir : [q.bekle];
  konus = { k, L, i: 0, n: 0, t: 0, mod: !q ? '' : g.hal, q }; S.konusan = k.id; G.ac = false; G.sifir(); $('konusAd').textContent = k.ad; $('konus').classList.add('var'); konusYaz();
}
function konusYaz() {
  const c = konus, [yuz, y] = c.L[c.i], sonu = c.i == c.L.length - 1; $('konusYuz').src = `g/s/y_${yuz}.webp${SURUM}`; S.konusDurus = DURUS[yuz]; c.n = 0; c.y = y; $('konusY').textContent = ''; $('konusG').textContent = y; $('konusB').hidden = true;
  $('konusOdul').innerHTML = ''; const od = sonu && c.q && c.mod != 'aktif' && c.mod; if (od) { const o = c.q.odul, e = document.createElement('p'); e.textContent = (c.mod == 'yok' ? `${c.q.ad} · Ödül: ` : 'Ödülün: ') + `${o.xp} deneyim, ${o.altin} altın`; $('konusOdul').append(e); } $('konusOdul').hidden = !od;
  $('konusT').textContent = !sonu ? 'Devam' : c.mod == 'yok' ? 'Görevi al' : c.mod == 'tamam' ? 'Ödülü al' : 'Tamam'; $('konusS').hidden = !(sonu && c.mod == 'yok');
}
function konusAdim(dt) { const c = konus; if (!c || c.n >= c.y.length) return; c.n = Math.min(c.y.length, c.n + dt * 55); $('konusY').textContent = c.y.slice(0, c.n | 0); if (c.n >= c.y.length) $('konusB').hidden = false; else if ((c.t += dt) > .09) { c.t = 0; SES.cal('tik', 0, { v: .25, hiz: .5 }); } }
function konusIleri() { const c = konus; if (!c) return; if (c.n < c.y.length) { c.n = c.y.length - .01; return; } SES.cal('tik'); if (c.i < c.L.length - 1) { c.i++; konusYaz(); return; } const m = c.mod, q = c.q; konusKapat(); if (m == 'yok') { D.komut(ben, { t: 'gorevAl' }); bildir(q.ad, 'Yeni görev', 2.8); } else if (m == 'tamam') { bekleyen.push({ t: 'gorevVer' }); } gorevYaz(); kaydet(); }
function konusKapat() { konus = null; S.konusan = null; $('konus').classList.remove('var'); G.sifir(); G.ac = oyun == 'oyun'; }
const bekleyen = [];
const saklaYer = c => { c.ox0 = c.x; c.oy0 = c.y; };
function fizik(tus) { for (const c of D.oyuncular) saklaYer(c); for (const c of D.dusmanlar) saklaYer(c); for (const c of D.atlar) saklaYer(c); for (const m of D.mermiler) saklaYer(m); D.adim([tus ?? (oyun == 'oyun' && !konus && !gecT ? G.oku() : 0)]); while (bekleyen.length) { D.komut(ben, bekleyen.shift()); gorevYaz(); kaydet(); } for (const o of D.olay) { S.olay(o); arayuzOlay(o); } }
function don(z) {
  requestAnimationFrame(don); if (durdu) { son = z; return; } let dt = (z - son) / 1000; son = z; if (!(dt > 0)) return; olc(dt); dt = Math.min(dt, .1);
  const dur = oyun == 'mola' || oyun == 'yet' || oyun == 'can_' || oyun == 'sec' && secN == 'mola'; if (!dur) { acc += dt; let n = 0; while (acc >= DT && n++ < 5) { fizik(); acc -= DT; } if (acc > DT) acc = 0; } else { if (G.oku()) { } }
  S.ciz(dur ? 1 : acc / DT, dur ? 0 : dt); goster(dt);
}
/* yavaş cihaz: önce çizim ölçeği, sonra kademe iner; bulunan yer saklanır */
let ort = 1 / 60, yavas = 0, fpsT = 0; const OLC = [1, .85, .72, .6];
function olc(dt) {
  if (dt > .25 || document.hidden) return; ort += (dt - ort) * .05; if (A.fps && (fpsT += dt) > .5) { fpsT = 0; $('fps').textContent = `${Math.round(1 / ort)} FPS · ${S.cizim} çağrı · ${$('oyun').width}×${$('oyun').height}`; }
  if (A.gr >= 0 || oyun != 'oyun') { yavas = 0; return; } yavas = ort > 1 / 50 ? yavas + dt : Math.max(0, yavas - dt * .5);
  if (yavas > 2) { yavas = 0; const i = OLC.indexOf(S.olcek); if (i < OLC.length - 1) S.olcek = OLC[i + 1]; else if (S.sev > 0) S.sev--; else return; A.olcek = S.olcek; sakla(); S.boyut(); }
}

/* ---- göstergeler ---- */
const tr = (e, u) => e.style.transform = `scaleX(${u})`; let canG = 1, bildT = 0, kombG = 0, beyG = 1;
function goster(dt) {
  if (oyun == 'baslik' || oyun == 'sec') return; const c = Math.round(ben.can / ben.canEn * 200) / 200; if (yaz(0, 'can', c)) { tr($('can'), c); $('canY').textContent = Math.ceil(ben.can) + ' / ' + ben.canEn; } canG = c > canG ? c : Math.max(c, canG - dt * .45); if (yaz(0, 'canG', Math.round(canG * 200))) tr($('canG'), canG);
  const e = Math.floor(ben.enerji); if (yaz(0, 'en', e)) { tr($('en'), e / 100); $('hud').classList.toggle('dolu', e >= 100); $('tOzel').style.setProperty('--f', e / 100); }
  const at = Math.ceil(Math.max(0, ben.atilB) / ben.s.atil.bekle * 12); if (yaz(0, 'at', at)) $('tAtil').style.setProperty('--f', 1 - at / 12);
  const sv = ben.s.savun.bekle ? Math.ceil(Math.max(0, ben.savB) / ben.s.savun.bekle * 24) : 0; if (yaz(0, 'sb', sv)) $('tKal').style.setProperty('--f', 1 - sv / 24);
  if (ben.kombo != kombG) { const k = $('kombo'); kombG = ben.kombo; k.classList.toggle('var', kombG > 2); if (kombG > 2) { $('komboN').textContent = kombG; k.classList.remove('zip'); void k.offsetWidth; k.classList.add('zip'); } }
  const x = Math.floor(ben.xp / xpGerek(ben.sv) * 200) / 200; if (yaz(0, 'xp', x)) tr($('xp'), x); if (yaz(0, 'sv', ben.sv)) $('sv').textContent = ben.sv; const yp = YET.puan(); if (yaz(0, 'yp', yp)) { $('yetTn').hidden = !yp; $('yetTn').textContent = yp; $('yetT').classList.toggle('yeni', yp > 0); } const cn = CAN.adet(); if (yaz(0, 'cn', cn + ben.canta.length * 100)) { const b = $('canTa').lastElementChild; b.hidden = !cn; b.textContent = cn; $('canTa').classList.toggle('yeni', cn > 0 && CAN.iyi()); } for (const [y, e] of [['silah', 'hVur'], ['yan', 'hSav']]) { const q = ben.takili[y]; if (yaz(0, e, q) && (y == 'silah' || veri.esyalar.sinif[ben.sinif].yan == 'kalkan')) { if (q) CAN.adres(q.k).then(a => { if (ben.takili[y] == q) $(e).src = a; }).catch(() => { }); else $(e).src = `g/s/${ONEK[ben.sinif]}_${y == 'silah' ? 'vur' : 'sav'}.webp${SURUM}`; } }
  if (yaz(0, 'al', ben.altin)) $('altin').textContent = ben.altin;
  const y = !konus && !gecT && oyun == 'oyun' && ben.yakin, m = !y ? '' : y.t == 'kisi' ? 'Konuş' : y.t == 'at' ? 'Ata bin' : ben.hal == 'bin' && Math.abs(ben.vx) < 60 ? 'Attan in' : ''; if (yaz(0, 'et', m)) { $('etki').classList.toggle('var', !!m); if (m) $('etkiY').textContent = m; } if (m && yaz(0, 'etT', A.tus.etki[0])) $('etkiT').textContent = tusAdi(A.tus.etki[0]); konusAdim(dt);
  const bey = D.dusmanlar.find(d => d.s.bey && d.hal != 'olu'); if (yaz(0, 'by', !!bey)) { $('bey').classList.toggle('var', !!bey); if (bey) $('beyAd').textContent = bey.s.ad; } if (bey) { const u = Math.round(bey.can / bey.canEn * 200) / 200; beyG = u > beyG ? u : Math.max(u, beyG - dt * .35); if (yaz(0, 'byC', u)) tr($('beyC'), u); if (yaz(0, 'byG', Math.round(beyG * 200))) tr($('beyG'), beyG); }
  if (bildT > 0 && (bildT -= dt) <= 0) $('bild').classList.remove('var');
}
const bildir = (b, a = '', s = 2.6) => { $('bildB').textContent = b; $('bildA').textContent = a; const e = $('bild'); e.classList.remove('var'); void e.offsetWidth; e.classList.add('var'); bildT = s; };
const ROMA = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
function arayuzOlay(o) {
  if (o.t == 'arenaBas') { SES.savas(true); bildir(D.arena.ad, D.arena.alt); $('gorev').textContent = 'Dalgaları yen'; }
  else if (o.t == 'dalga') { bildir('Dalga ' + ROMA[o.n], '', 1.7); $('gorev').textContent = `Dalga ${o.n} / ${o.top}`; }
  else if (o.t == 'arenaBitti') { SES.savas(false); bildir(D.arena.bitB, D.arena.bitA, 5); gorevYaz(); }
  else if (o.t == 'arenaBirak') { SES.savas(false); gorevYaz(); }
  else if (o.t == 'konus' && o.c == ben) konusAc(o.k);
  else if (o.t == 'gec' && o.c == ben) gec(o.k);
  else if (o.t == 'seviye' && o.c == ben) { bildir('Seviye ' + o.sv, 'Yeni yetenek puanın var', 3.4); kaydet(); }
  else if (o.t == 'gorev' && o.c == ben && D.arena?.hal != 'savas') { gorevYaz(); if (ben.gorev.hal == 'tamam') { bildir(gorevNe().ad, 'Tamamlandı, Reis Halvar seni bekliyor', 3.4); kaydet(); } }
  else if (o.t == 'esyaAl' && o.c == ben) { ganimet(o.e); kaydet(); }
  else if (o.t == 'cantaDolu' && o.c == ben) bildir('Çantan dolu', 'Birkaç eşya sat, yer açılsın', 2.6);
  else if (o.t == 'sunak') bildir('Kor ateşi', 'Düşersen buradan kalkarsın', 2.4);
  else if (o.t == 'oyuncuOldu' && o.c == ben) { $('oldun').classList.add('var'); navigator.vibrate?.(120); }
  else if (o.t == 'diril' && o.c == ben) $('oldun').classList.remove('var');
  else if (o.t == 'yara' && o.c == ben) navigator.vibrate?.(28);
}
/* tuş seçimi: seçilen tuş başka işteyse iki iş tuşlarını değiş tokuş eder, hiçbir iş tuşsuz kalmaz */
function tusKur() {
  if (A.tus && !A.tus.etki && Array.isArray(A.tus.vur)) { const dolu = Object.values(A.tus).flat(); A.tus.etki = ['KeyE', 'KeyG', 'KeyR', 'KeyT', 'KeyQ'].filter(k => !dolu.includes(k)).slice(0, 2); } if (!gecerli(A.tus)) A.tus = varsayilan(); const kutu = $('a_tus'); let bek = null, yut = false;
  const ciz = () => { G.tuslar(A.tus); kutu.replaceChildren(...EYLEM.flatMap(([a, ad]) => { const s = document.createElement('span'); s.textContent = ad; return [s, ...A.tus[a].map((k, i) => { const b = document.createElement('button'), se = bek && bek[0] == a && bek[1] == i; b.textContent = se ? 'Tuşa bas…' : tusAdi(k); b.dataset.a = a; b.dataset.i = i; b.setAttribute('aria-label', `${ad}: ${tusAdi(k)}`); b.setAttribute('aria-pressed', !!se); return b; })]; }));
    const n = a => tusAdi(A.tus[a][0]); $('ipucu').textContent = `Hareket ${n('sol')} ${n('sag')} · Zıpla ${n('zipla')} · Vur ${n('vur')} · Atıl ${n('atil')} · Savunma ${n('kalkan')} · Özel güç ${n('ozel')} · Konuş, bin ${n('etki')}`; };
  const sec = k => { const [a, i] = bek, eski = A.tus[a][i]; for (const [b] of EYLEM) { const j = A.tus[b].indexOf(k); if (j >= 0) A.tus[b][j] = eski; } A.tus[a][i] = k; bek = null; SES.cal('tik'); sakla(); ciz(); };
  kutu.onclick = e => { const b = e.target.closest('button'); if (b) { bek = [b.dataset.a, +b.dataset.i]; ciz(); } };
  $('tusSifir').onclick = () => { bek = null; A.tus = varsayilan(); SES.cal('tik'); sakla(); ciz(); };
  addEventListener('keydown', e => { if (!bek) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.code == 'Escape') { bek = null; ciz(); } else if (e.code && !/^(Meta|F\d)/.test(e.code)) sec(e.code); }, true);
  addEventListener('mousedown', e => { yut = false; if (!bek) return; e.preventDefault(); e.stopImmediatePropagation(); yut = e.button == 0; sec('Fare' + e.button); }, true);
  addEventListener('click', e => { if (yut) { yut = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  $('devam').addEventListener('click', () => { if (bek) { bek = null; ciz(); } }); setTimeout(ciz, 400); ciz();
}
function ekran(e) { oyun = e; S.baslik = e == 'baslik' || e == 'sec' && secN == 'baslik'; document.body.dataset.ekran = e; G.ac = e == 'oyun' && !konus; G.sifir(); }
function mola(a) { SES.cal('tik'); ekran(a ? 'mola' : 'oyun'); SES.sus(false); }
const tamEkran = async () => { SES.ac(); if (TEL && !document.fullscreenElement) { try { await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } catch { } } };
const oyna = () => { oynandi = true; gorevYaz(); ekran('oyun'); S.boyut(); bildir(bolge.ad, bolge.alt, 3.4); kaydet(); isit(); };
$('basla').onclick = async () => { if (!kayitOku()) return secAc('baslik'); await tamEkran(); if (oyun == 'baslik') oyna(); };
/* ---- kahraman seçimi ---- */
let secN = '', secK = '', yeniE = 0;
const OLCU = ['Can', 'Güç', 'Hız', 'Menzil'];
function secAc(nereden) {
  kaydet(); SES.cal('tik'); secN = nereden; ekran('sec');
  $('secL').replaceChildren(...Object.keys(ONEK).map(kod => { const s = veri.siniflar[kod], K = kayitOku(kod), b = document.createElement('button'); b.className = 'kart'; b.dataset.k = kod; b.setAttribute('role', 'radio'); const i = document.createElement('img'); i.src = `g/s/${ONEK[kod]}_boy.webp${SURUM}`; i.alt = ''; const a = document.createElement('strong'); a.textContent = s.ad; b.append(i, a); if (K) { const e = document.createElement('span'); e.textContent = 'Seviye ' + K.sv; b.append(e); } return b; }));
  sec(ben.sinif);
}
function sec(kod) {
  secK = kod; yeniE = 0; const s = veri.siniflar[kod], K = kayitOku(kod), o = `g/s/${ONEK[kod]}_`; for (const b of $('secL').children) { const se = b.dataset.k == kod; b.setAttribute('aria-checked', se); b.tabIndex = se ? 0 : -1; }
  $('secAd').textContent = s.ad; $('secRol').textContent = s.rol; $('secO').replaceChildren(...OLCU.flatMap((a, i) => { const e = document.createElement('span'), c = document.createElement('i'); e.textContent = a; c.style.setProperty('--n', s.olcu[i]); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${s.olcu[i]} / 5`); return [e, c]; }));
  $('secVi').src = o + 'vur.webp' + SURUM; $('secV').textContent = s.silah; $('secSi').src = o + 'sav.webp' + SURUM; $('secSa').textContent = s.savun.ad; $('secS').textContent = s.savun.yazi; $('secGa').textContent = s.guc.ad; $('secG').textContent = s.guc.yazi;
  $('secOyna').textContent = K ? 'Devam et' : 'Oyna'; $('secYeni').textContent = 'Baştan başla'; $('secYeni').classList.toggle('yok', !K);
}
async function kahramanAc(kod, K) { // kahramanı ve kaydındaki bölgeyi yükleyip oyuna girer
  if (gecT) return; const ayni = oynandi && kod == ben.sinif && K; await tamEkran(); if (ayni) return ekran('oyun');
  gecT = true; const p = $('perde'); p.classList.add('var'); $('perdeY').textContent = veri.siniflar[kod].ad; let oldu = false;
  try { const h = K?.bolge || 'kasaba', b = h == bolge.kod ? bolge : await json(`veri/bolge/${h}.json`); await Promise.all([S.sinif(kod), esyaIsit(K), new Promise(r => setTimeout(r, 380))]); durdu = true; if (b != bolge) { await S.bolge(b); bolge = b; } SES.savas(false); dunyaAc(K || { sinif: kod }); S.kam.kx = null; oldu = true; }
  catch (e) { console.error(e); $('perdeY').textContent = 'Yüklenemedi, bağlantını kontrol et'; await new Promise(r => setTimeout(r, 1600)); }
  durdu = false; acc = 0; gecT = false; if (oldu) oyna(); p.classList.remove('var');
}
$('kahrT').onclick = () => secAc('baslik'); $('kahrM').onclick = () => secAc('mola');
$('secL').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.k != secK) { SES.cal('tik'); sec(b.dataset.k); } };
const secGeri = () => { SES.cal('tik'); if (secN == 'baslik') baslikYaz(kayitOku()); ekran(secN); };
$('secGeri').onclick = secGeri; $('secOyna').onclick = () => kahramanAc(secK, kayitOku(secK));
$('secYeni').onclick = () => { SES.cal('tik'); if (!yeniE) { yeniE = 1; const k = secK; $('secYeni').textContent = 'Emin misin? Bu kahraman sıfırlanır'; setTimeout(() => { if (yeniE && secK == k) { yeniE = 0; $('secYeni').textContent = 'Baştan başla'; } }, 3500); return; } yeniE = 0; kahramanAc(secK, null); };
addEventListener('keydown', e => { if (oyun != 'sec' || gecT) return; const L = Object.keys(ONEK), y = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[e.code]; if (y) { e.preventDefault(); SES.cal('tik'); sec(L[(L.indexOf(secK) + y + 6) % 6]); $('secL').querySelector('[aria-checked=true]').focus(); } else if (e.code == 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); secGeri(); } else if (e.code == 'Enter' && !e.repeat && !/^sec[GY]/.test(document.activeElement?.id)) { e.preventDefault(); $('secOyna').click(); } }, true);
$('etki').onpointerdown = e => { e.preventDefault(); G.kisa(ETKI); }; $('konusT').onclick = e => { e.stopPropagation(); konusIleri(); }; $('konusS').onclick = e => { e.stopPropagation(); SES.cal('tik'); konusKapat(); }; $('konus').onclick = () => { const c = konus; if (c && !(c.mod == 'yok' && c.i == c.L.length - 1 && c.n >= c.y.length)) konusIleri(); };
addEventListener('keydown', e => { if (!konus || oyun != 'oyun') return; if (e.code == 'Escape') { e.stopImmediatePropagation(); konusKapat(); } else if (!e.repeat && (['Space', 'Enter'].includes(e.code) || A.tus.etki.includes(e.code))) { e.preventDefault(); e.stopImmediatePropagation(); konusIleri(); } }, true);
/* ---- çanta: oyun durur, istek yine D.komut'tan geçer ---- */
let canNe = ''; const molaKomut = k => { const n = D.olay.length; D.komut(ben, k); const L = D.olay.slice(n); for (const o of L) S.olay(o); kaydet(); return L; };
const CAN = esyaEkran({ $, SURUM, ONEK, veri: () => veri, ben: () => ben, tik: () => SES.cal('tik'), geri: () => { SES.cal('tik'); CAN.kapat(); ekran(canNe); }, komut: molaKomut });
const canAc = n => { if (gecT || konus || ben.hal == 'olu') return; SES.cal('tik'); canNe = n; ekran('can_'); CAN.ac(); };
function ganimet(e) { const [ad, tur, renk] = CAN.ad(e), k = document.createElement('div'), i = document.createElement('i'), a = document.createElement('strong'), b = document.createElement('span'); CAN.simge(i, e.k); a.textContent = ad; b.textContent = tur; k.style.setProperty('--n', renk); k.append(i, a, b); $('ganim').append(k); while ($('ganim').children.length > 3) $('ganim').firstChild.remove(); setTimeout(() => k.classList.add('git'), 3200); setTimeout(() => k.remove(), 3700); }
$('canTa').onclick = () => canAc('oyun'); $('canM').onclick = () => canAc('mola');
addEventListener('keydown', e => { if (oyun == 'can_') { CAN.tus(e); return; } if (e.code == 'KeyI' && !e.repeat && oyun == 'oyun' && !Object.values(A.tus).flat().includes('KeyI')) { e.preventDefault(); canAc('oyun'); } }, true);
/* ---- yetenek ekranı: oyun durur, istek yine D.komut'tan geçer ---- */
let yetNe = '';
const YET = yetEkran({ $, SURUM, ONEK, veri: () => veri, ben: () => ben, tik: () => SES.cal('tik'), geri: () => { SES.cal('tik'); ekran(yetNe); }, komut: k => { const n = D.olay.length; D.komut(ben, k); for (const o of D.olay.slice(n)) S.olay(o); if (D.olay.length > n) SES.cal(k.t == 'yetAl' ? 'seviye' : 'kirik', 0, { v: .8 }); kaydet(); } });
const yetAc = n => { if (gecT || konus || ben.hal == 'olu') return; SES.cal('tik'); yetNe = n; ekran('yet'); YET.ac(); };
$('yetT').onclick = () => yetAc('oyun'); $('yetM').onclick = () => yetAc('mola');
addEventListener('keydown', e => { if (oyun == 'yet') { YET.tus(e); return; } if (e.code == 'KeyY' && !e.repeat && oyun == 'oyun' && !Object.values(A.tus).flat().includes('KeyY')) { e.preventDefault(); yetAc('oyun'); } }, true);
$('devam').onclick = () => mola(false); $('molaT').onclick = () => mola(true);
$('basaDon').onclick = () => { if (ben.at) { ben.at.sahip = null; ben.at = null; ben.hal = 'serbest'; } ben.donus = ben.x = bolge.dogus; ben.y = D.A.yer(ben.x); ben.vx = ben.vy = 0; ben.can = ben.canEn; if (D.arena?.hal == 'savas') { D.engel = null; D.arena.hal = 'bekle'; for (let i = D.dusmanlar.length - 1; i >= 0; i--) if (D.dusmanlar[i].arena) D.dusmanlar.splice(i, 1); SES.savas(false); gorevYaz(); } S.kam.kx = null; mola(false); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { kaydet(); if (oyun == 'oyun') ekran('mola'); SES.sus(true); } else SES.sus(false); });
addEventListener('pointerdown', () => SES.ac(), { passive: true }); addEventListener('keydown', e => { SES.ac(); if (oyun == 'baslik' && (e.code == 'Enter' || e.code == 'Space') && document.activeElement?.id != 'kahrT') { e.preventDefault(); $('basla').click(); } });
function ayarKur() {
  const uy = () => SES.ayar({ ses: (A.ses / 100) ** 1.5, muzik: (A.muzik / 100) ** 1.5 }); uy();
  for (const k of ['ses', 'muzik']) { const e = $('a_' + k); e.value = A[k]; e.oninput = () => { A[k] = +e.value; uy(); sakla(); }; }
  const sec = (id, k, f) => { const e = $(id); const g = () => e.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v == A[k])); e.onclick = q => { const b = q.target.closest('button'); if (!b) return; SES.cal('tik'); A[k] = +b.dataset.v; f(); sakla(); g(); }; g(); };
  sec('a_gr', 'gr', () => { S.sev = A.gr >= 0 ? A.gr : TEL ? 1 : 2; A.olcek = S.olcek = 1; S.boyut(); }); sec('a_sar', 'sarsinti', () => S.sarsiKapa = !A.sarsinti); const f = () => $('fps').hidden = !A.fps; sec('a_fps', 'fps', f); f();
}
basla().catch(e => { console.error(e); $('yukYazi').textContent = 'Yüklenemedi. Bağlantını kontrol edip sayfayı yenile.'; });
