/* ANA: yükleme, döngü, göstergeler, ayarlar. Kayıt anahtarları "rod-" ile başlar (adres Tosla Arena ile ortak). */
import { dunyaKur, DT, ETKI, kayitYap, xpGerek } from './mantik/dunya.js?v=9cbb7a2afb';
import { sahneKur } from './gorunum/sahne.js?v=9cbb7a2afb';
import { girdiKur, EYLEM, varsayilan, gecerli, tusAdi } from './girdi.js?v=9cbb7a2afb';
import { yetEkran } from './yetenek_ekran.js?v=9cbb7a2afb';
import { esyaEkran } from './esya_ekran.js?v=9cbb7a2afb';
import { YER } from './mantik/esya.js?v=9cbb7a2afb';
import { gorevEkran } from './gorev_ekran.js?v=9cbb7a2afb';
import { dukkanEkran } from './dukkan_ekran.js?v=9cbb7a2afb';
import { kisiIs, durum } from './mantik/gorev.js?v=9cbb7a2afb';
import { SES } from './ses.js?v=9cbb7a2afb';
const SURUM = new URL(import.meta.url).search, $ = i => document.getElementById(i), json = u => fetch(u + SURUM).then(r => { if (!r.ok) throw Error(u); return r.json(); }), TEL = matchMedia('(pointer:coarse)').matches;
const A = Object.assign({ ses: 80, muzik: 55, gr: -1, sarsinti: 1, fps: 0, olcek: 1 }, (() => { try { return JSON.parse(localStorage.getItem('rod-ayar')) || {}; } catch { return {}; } })());
const sakla = () => { try { localStorage.setItem('rod-ayar', JSON.stringify(A)); } catch { } };
let D, S, G, oyun = 'yukle', acc = 0, son = 0, ben, bolge, veri, konus = null;
let HUD = {}; const yaz = (e, k, v) => { if (HUD[k] !== v) { HUD[k] = v; return true; } return false; };

/* yayında yeni sürüm varsa başlık ekranında bir kez kendini yeniler */
async function guncelMi() { if (!SURUM) return; try { const y = (await (await fetch('surum.txt', { cache: 'no-store' })).text()).trim(); if (/^[0-9a-f]{10}$/.test(y) && y != SURUM.slice(3) && sessionStorage.getItem('rod-yenile') != y && oyun == 'baslik') { sessionStorage.setItem('rod-yenile', y); location.replace(location.pathname + '?y=' + y); } } catch { } }
guncelMi();
async function basla() {
  const K = kayitOku(), [siniflar, dusmanlar, parca, gorevler, yetenekler, esyalar, harita, b0] = await Promise.all(['siniflar', 'dusmanlar', 'parcalar', 'gorevler', 'yetenekler', 'esyalar', 'harita', 'bolge/' + (K?.bolge || 'dunya')].map(a => json(`veri/${a}.json`))); bolge = b0;
  await Promise.all([document.fonts.load('700 40px "Grenze Gotisch"', 'Şğı0'), document.fonts.load('700 20px Grenze', 'Şğı0')]).catch(() => { });
  veri = { siniflar, dusmanlar, parca, gorevler, yetenekler, esyalar, harita };
  S = await sahneKur($('oyun'), veri, bolge, SES, u => $('dolum').style.transform = `scaleX(${u})`, K?.sinif, K?.x);
  if (!S) { $('yukYazi').textContent = 'Bu tarayıcıda WebGL2 yok. Tarayıcını güncelle ya da Chrome ile aç.'; return; }
  await esyaIsit(K); dunyaAc(K || {}, K?.x); baslikYaz(K);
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
// eski haritaların kaydı yeni dünyadaki yerine taşınır, bozuk yer başlangıca döner
const BOLGELER = ['dunya', 'kurtini', 'karaorman', 'orumcek', 'mahzen', 'batik', 'maden', 'buzmagara', 'kumtapinak', 'karakale'];
function yerDuz(k) { if (k.bolge == 'orman' || k.bolge == 'kale') { k.bolge = 'dunya'; k.x = 16330; k.kesif = ['b_liman', 'b_cayir', 'b_kulcam', 'kor330', 'kor16330']; } else if (!BOLGELER.includes(k.bolge)) { k.bolge = 'dunya'; delete k.x; } if (!(k.x > -200 && k.x < 104000)) delete k.x; }
function kayitOku(kod) { try { let k = JSON.parse(localStorage.getItem(kod ? KAYIT + '-' + kod : KAYIT)); if (kod && !k) { const s = kayitOku(); k = s?.sinif == kod ? s : null; } if (!k) return null; yerDuz(k); if (!ONEK[k.sinif]) k.sinif = 'savasci'; return k.v == 1 && k.sv > 0 && /^[a-z]+$/.test(k.bolge) && (!kod || k.sinif == kod) ? k : null; } catch { return null; } }
function kaydet() { if (!ben || !oynandi) return; try { const k = JSON.stringify(kayitYap(ben, bolge.kod)); localStorage.setItem(KAYIT, k); localStorage.setItem(KAYIT + '-' + ben.sinif, k); } catch { } }
let oynandi = false; // bu açılışta gerçekten oynanan kahraman var mı; yoksa kayıt yazılmaz
setInterval(kaydet, 15000);
function dunyaAc(k, x) { D = dunyaKur(bolge, veri, Date.now() >>> 0); ben = D.oyuncuEkle(k.sinif || 'savasci', x, k); S.bagla(D); S.boyut(); HUD = {}; canG = 1; hudSinif(); ben.bolK = undefined; sonB = ''; }
let sonB = '';
function hudSinif() { YET.simge($('yetTi'), 11); const o = `g/s/${ONEK[ben.sinif]}_`, s = ben.s; $('hYuz').src = o + 'yuz.webp' + SURUM; $('hVur').src = o + 'vur.webp' + SURUM; $('hSav').src = o + 'sav.webp' + SURUM; $('hSav').alt = s.savun.ad; $('yardS').textContent = `${s.savun.ad}: ${s.savun.yazi}`; $('tKal').style.setProperty('--f', 1); $('oldun').classList.remove('var'); becKur(); }
function baslikYaz(K) { $('basla').textContent = K ? 'Devam et' : 'Başla'; $('kayitY').textContent = K ? `${veri.siniflar[K.sinif].ad} · Seviye ${K.sv} · ${K.altin} altın` : ''; $('kahrT').hidden = !K; }
let gecT = false;
// bölge değişimi: perde iner, yeni yer yüklenir; ana yolda yürürken hiç çalışmaz
async function gec(k) {
  if (gecT) return; gecT = true; const p = $('perde'), don = bolge.kod; p.classList.add('var'); $('perdeY').textContent = k.hedef == 'dunya' ? veri.harita.bolum.find(b => k.gx < b.x1).ad : k.ad; const t0 = performance.now(), eski = { ...kayitYap(ben), can: ben.can, enerji: ben.enerji };
  try { const b = await json(`veri/bolge/${k.hedef}.json`); await new Promise(r => setTimeout(r, Math.max(0, 380 - performance.now() + t0))); durdu = true; await S.bolge(b, k.gx); bolge = b; dunyaAc(eski, k.gx); ben.yon = k.gyon || 1; SES.savas(false); kaydet(); }
  catch (e) { console.error(e); bildir('Yol kapalı', 'Bağlantını kontrol edip tekrar dene'); }
  durdu = false; acc = 0; gorevYaz(); setTimeout(() => { p.classList.remove('var'); gecT = false; if (bolge.kod == k.hedef && don != k.hedef) isit(); }, 220);
}
// aynı haritada geçit ya da hızlı yolculuk: resimler hazır olunca taşınır
async function isinla(ad, x, istek) {
  if (gecT) return; gecT = true; const p = $('perde'), bek = n => new Promise(r => setTimeout(r, n)); p.classList.add('var'); $('perdeY').textContent = ad; try { await Promise.all([S.hazir(x), bek(380)]); D.komut(ben, istek); for (const o of D.olay) S.olay(o); kaydet(); } catch (e) { console.error(e); bildir('Yol kapalı', 'Bağlantını kontrol edip tekrar dene'); } acc = 0; await bek(120); p.classList.remove('var'); gecT = false;
}
const esyaIsit = K => Promise.all(['silah', 'yan'].map(y => K?.takili?.[y]?.k).filter(k => Object.hasOwn(veri.esyalar.esya, k || '')).map(k => S.esya(veri.esyalar.esya[k].tur)));
const isit = () => setTimeout(() => { const s = veri.esyalar.sinif[ben.sinif]; for (const t of new Set(YER.map(y => s[y]))) if (t) S.esya(t); }, 4000), kapiIsit = () => { for (const k of bolge.kapi || []) if (k.hedef != bolge.kod && !k.isi && Math.abs(k.x - ben.x) < 1300) { k.isi = 1; json(`veri/bolge/${k.hedef}.json`).then(b => S.isit(b, k.gx)).catch(() => { k.isi = 0; }); } };

/* ---- görev göstergesi ve konuşma ---- */
let arYazi = '', gorT = 0;
function gorevYaz() { const g = GOR.goster(), u = g.u == null ? null : Math.round(Math.abs(g.u) / 60), ok = u == null || arYazi ? '' : u < 2 ? 'burada' : u + ' adım'; if (yaz(0, 'gA', g.ad + (g.ana || ''))) { $('gorevA').textContent = g.ad; $('gorevT').classList.toggle('ana', !!g.ana); } const y = arYazi || g.yazi; if (yaz(0, 'gY', y)) $('gorev').textContent = y; if (yaz(0, 'gU', ok + (g.u > 0))) { $('gorevU').hidden = !ok; $('gorevU').lastElementChild.textContent = ok; $('gorevU').className = u < 2 ? 'dur' : g.u > 0 ? 'sag' : 'sol'; } }
const DURUS = { sakin: 'r_ac', dusun: 'r_oku', kizgin: 'r_isaret' }, SOZ = ['Yolun açık olsun.'], HAL = { tuccar: ['Alışveriş', 'dukkan'], demirci: ['Eşyanı geliştir', 'demirci'], sifaci: ['Yaralarımı sar', 'iyiles'] };
/* konuşma: tek iş varsa doğrudan anlatır, birden çok seçenek varsa sorar */
function konusAc(k, ek) {
  const I = kisiIs(veri.gorevler, ben, k.kod), is = k.is || [], q = i => veri.gorevler[i], T = [...I.tamam.map(id => ({ id, mod: 'tamam' })), ...I.var.map(id => ({ id, mod: 'var' }))]; S.konusan = k.id; G.ac = false; G.sifir(); $('konusAd').textContent = k.ad; $('konus').classList.add('var');
  if (T.length == 1 && !is.length || T.length && ek) return konusGorev(k, T[0]);
  const bekle = I.aktif.map(id => q(id)).filter(q => q.veren == k.kod)[0]?.bekle, laf = ek || (bekle ? bekle : ['sakin', (k.soz || SOZ)[(k.sozN = (k.sozN ?? -1) + 1) % (k.soz || SOZ).length]]), sec = [...T.map(t => [q(t.id).ad, () => konusGorev(k, t), t.mod]), ...is.map(i => [HAL[i][0], () => konusIs(k, HAL[i][1]), i])]; if (sec.length) sec.push(['Hoşça kal', konusKapat, 'git']);
  konus = { k, L: [typeof laf == 'string' ? ['sakin', laf] : laf], i: 0, n: 0, t: 0, mod: sec.length ? 'menu' : '', sec }; konusYaz();
}
function konusGorev(k, { id, mod }) { const q = veri.gorevler[id]; konus = { k, L: mod == 'tamam' ? q.bitir : q.ver, i: 0, n: 0, t: 0, mod, q, id }; konusYaz(); }
function konusIs(k, is) { if (is == 'iyiles') { const b = 5 + ben.sv; if (ben.can >= ben.canEn) return konusAc(k, ['sakin', 'Sende bir şey yok, turp gibisin.']); if (ben.altin < b) return konusAc(k, ['dusun', `Bunun için ${b} altın gerek. Kor ateşinin başında da dinlenebilirsin.`]); molaKomut({ t: 'iyiles' }); return konusAc(k, ['sakin', `Tamam, bitti. ${b} altınını aldım.`]); } konusKapat(); if (is == 'dukkan') dukAc(k); else canAc('oyun'); }
function konusYaz() {
  const c = konus, [yuz, y] = c.L[c.i], sonu = c.i == c.L.length - 1; $('konusYuz').src = `g/s/y_${c.k.tip || yuz}.webp${SURUM}`; S.konusDurus = DURUS[yuz]; c.n = 0; c.y = y; $('konusY').textContent = ''; $('konusG').textContent = y; $('konusB').hidden = true; $('konusL').hidden = c.mod != 'menu'; $('konus').classList.toggle('menu', c.mod == 'menu');
  $('konusOdul').replaceChildren(); const od = sonu && c.q; if (od) { const o = c.q.odul, e = document.createElement('p'); e.textContent = (c.mod == 'var' ? `${c.q.ad} · Ödül: ` : 'Ödülün: ') + `${o.xp} deneyim, ${o.altin || 0} altın${o.iksir ? `, ${o.iksir} iksir` : ''}${o.esya ? ', bir eşya' : ''}`; $('konusOdul').append(e); } $('konusOdul').hidden = !od;
  if (c.mod == 'menu') { $('konusL').replaceChildren(...c.sec.map(([ad, f, t]) => { const b = document.createElement('button'); b.className = 'ks ' + t; b.append(document.createElement('i'), ad); b.onclick = e => { e.stopPropagation(); SES.cal('tik'); f(); }; return b; })); return; }
  $('konusT').textContent = !sonu ? 'Devam' : c.mod == 'var' ? 'Görevi al' : c.mod == 'tamam' ? 'Ödülü al' : 'Tamam'; $('konusS').hidden = !(sonu && c.mod == 'var');
}
function konusAdim(dt) { const c = konus; if (!c || c.n >= c.y.length) return; c.n = Math.min(c.y.length, c.n + dt * 55); $('konusY').textContent = c.y.slice(0, c.n | 0); if (c.n >= c.y.length) $('konusB').hidden = c.mod == 'menu'; else if ((c.t += dt) > .09) { c.t = 0; SES.cal('tik', 0, { v: .25, hiz: .5 }); } }
function konusIleri() {
  const c = konus; if (!c) return; if (c.n < c.y.length) { c.n = c.y.length - .01; return; } if (c.mod == 'menu') return; SES.cal('tik'); if (c.i < c.L.length - 1) { c.i++; konusYaz(); return; } const { mod, id, q, k } = c; konusKapat();
  if (mod == 'var') { bekleyen.push({ t: 'gorevAl', id }, { t: 'izle', id: q.ana || !GOR.izlenen() ? id : ben.izle }); bildir(q.ad, 'Yeni görev', 2.8); } else if (mod == 'tamam') { bekleyen.push({ t: 'gorevVer', id }); konusDevam = k; }
}
let konusDevam = null; // ödülden sonra aynı kişinin yeni işi varsa konuşma sürer
function konusKapat() { konus = null; S.konusan = null; $('konus').classList.remove('var', 'menu'); G.sifir(); G.ac = oyun == 'oyun'; }
const bekleyen = [];
const saklaYer = c => { c.ox0 = c.x; c.oy0 = c.y; };
function fizik(tus) { for (const c of D.oyuncular) saklaYer(c); for (const c of D.dusmanlar) saklaYer(c); for (const c of D.atlar) saklaYer(c); for (const m of D.mermiler) saklaYer(m); D.adim([tus ?? (oyun == 'oyun' && !konus && !gecT ? G.oku() : 0)]); while (bekleyen.length) { D.komut(ben, bekleyen.shift()); gorevYaz(); kaydet(); if (konusDevam && !bekleyen.length) { const k = konusDevam; konusDevam = null; if (kisiIs(veri.gorevler, ben, k.kod).var.length) setTimeout(() => { if (oyun == 'oyun' && !konus && !gecT && Math.abs(ben.x - k.x) < 200) konusAc(k, ['sakin', 'Bir iş daha var.']); }, 1500); } } for (const o of D.olay) { S.olay(o); arayuzOlay(o); } }
function don(z) {
  requestAnimationFrame(don); if (durdu) { son = z; return; } let dt = (z - son) / 1000; son = z; if (!(dt > 0)) return; olc(dt); dt = Math.min(dt, .1);
  const dur = ['mola', 'yet', 'can_', 'har', 'duk'].includes(oyun) || oyun == 'sec' && secN == 'mola'; if (!dur) { acc += dt; let n = 0; while (acc >= DT && n++ < 5) { fizik(); acc -= DT; } if (acc > DT) acc = 0; } else { if (G.oku()) { } }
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
  for (let i = 0; i < 2; i++) { const s = ben.s.saldiri[i ? 'g2' : 'g1'], kil = ben.sv < (s.sv || 1), f = kil ? 0 : 1 - Math.ceil(ben.gB[i] / s.bekle * 36) / 36; if (yaz(0, 'bc' + i, f + (kil ? 'k' : ''))) for (const e of [$(i ? 'tG2' : 'tG1'), $(i ? 'pG2' : 'pG1')]) { e.style.setProperty('--f', f); e.classList.toggle('kilit', kil); } } { const f = ben.iksir ? 1 - Math.ceil(ben.iksB / 8 * 24) / 24 : 0; if (yaz(0, 'ik', f + '/' + ben.iksir)) for (const e of [$('tIk'), $('pIk')]) { e.style.setProperty('--f', f); e.classList.toggle('kilit', !ben.iksir); e.querySelector('b').textContent = ben.iksir; } }
  if ((gorT -= dt) <= 0) { gorT = .3; gorevYaz(); kapiIsit(); }
  const y = !konus && !gecT && oyun == 'oyun' && ben.yakin, m = !y ? '' : y.t == 'kisi' ? `${y.q.ad} ile konuş` : y.t == 'nesne' ? y.q.yazi || (y.q.t == 'sancak' ? 'Meydan oku' : y.q.t == 'sandik' ? 'Sandığı aç' : 'Al') : y.t == 'kapi' ? y.q.hedef == 'dunya' && bolge.kod != 'dunya' ? 'Dışarı çık' : `Gir: ${y.q.ad}` : y.t == 'at' ? 'Ata bin' : ben.hal == 'bin' && Math.abs(ben.vx) < 60 ? 'Attan in' : ''; if (yaz(0, 'et', m)) { $('etki').classList.toggle('var', !!m); if (m) $('etkiY').textContent = m; } if (m && yaz(0, 'etT', A.tus.etki[0])) $('etkiT').textContent = tusAdi(A.tus.etki[0]); konusAdim(dt);
  const bey = D.dusmanlar.find(d => d.s.bey && d.hal != 'olu'); if (yaz(0, 'by', !!bey)) { $('bey').classList.toggle('var', !!bey); if (bey) $('beyAd').textContent = bey.s.ad; } if (bey) { const u = Math.round(bey.can / bey.canEn * 200) / 200; beyG = u > beyG ? u : Math.max(u, beyG - dt * .35); if (yaz(0, 'byC', u)) tr($('beyC'), u); if (yaz(0, 'byG', Math.round(beyG * 200))) tr($('beyG'), beyG); }
  if (bildT > 0 && (bildT -= dt) <= 0) $('bild').classList.remove('var');
}
const bildir = (b, a = '', s = 2.6) => { $('bildB').textContent = b; $('bildA').textContent = a; const e = $('bild'); e.classList.remove('var'); void e.offsetWidth; e.classList.add('var'); bildT = s; };
const kucuk = (ad, alt, renk = '#e2b36d') => { const k = document.createElement('div'), a = document.createElement('strong'), b = document.createElement('span'); k.className = 'yazi'; a.textContent = ad; b.textContent = alt; k.style.setProperty('--n', renk); k.append(a, b); ganimEkle(k); };
const ROMA = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
function arayuzOlay(o) {
  if (o.t == 'arenaBas') { SES.savas(true); bildir(D.arena.ad, D.arena.alt); arYazi = 'Dalgaları yen'; gorevYaz(); }
  else if (o.t == 'dalga') { bildir('Dalga ' + ROMA[o.n], '', 1.7); arYazi = `Dalga ${o.n} / ${o.top}`; gorevYaz(); }
  else if (o.t == 'arenaBitti') { arYazi = ''; SES.savas(false); bildir(o.a.bitB, o.a.bitA, 5); gorevYaz(); kaydet(); }
  else if (o.t == 'arenaBirak') { arYazi = ''; SES.savas(false); gorevYaz(); }
  else if (o.t == 'konus' && o.c == ben) konusAc(o.k);
  else if (o.t == 'gec' && o.c == ben) gec(o.k);
  else if (o.t == 'gecit' && o.c == ben) isinla(o.k.ad, o.k.gx, { t: 'gecit', x: o.k.x });
  else if (o.t == 'bolum' && o.c == ben) { SES.bolge(o.b.muzik); if (o.b.kod != sonB) { const g = o.b.kod == 'gizli' && o.yeni; bildir(o.b.ad, o.b.alt, 3.4); if (g) kucuk('Gizli yer buldun', 'Sandığa bak'); sonB = o.b.kod; if (oynandi) kaydet(); } }
  else if (o.t == 'yer' && o.c == ben) { if (o.yeni) { kucuk(o.q.ad, o.q.xp ? `Keşfettin, ${o.q.xp} deneyim` : 'Keşfettin'); kaydet(); } }
  else if (o.t == 'sandik' && o.c == ben) kaydet();
  else if (o.t == 'iksirAl' && o.c == ben) kucuk('Can iksiri', 'Çantana koydun', '#d8604e');
  else if (o.t == 'seviye' && o.c == ben) { bildir('Seviye ' + o.sv, 'Yeni yetenek puanın var', 3.4); kaydet(); }
  else if (o.t == 'gorev' && o.c == ben) { const q = veri.gorevler[o.id]; gorevYaz(); if (o.tamam) { kucuk(q.ad, `Tamam, ${q.dy.ad} seni bekliyor`, '#f3c57c'); kaydet(); } else kucuk(q.ad, GOR.yazi(o.id), '#cbbfa8'); }
  else if (o.t == 'gorevBitti' && o.c == ben) { const q = veri.gorevler[o.id]; bildir(q.ad, 'Görev bitti', 2.6); SES.cal('zafer', 0, { v: .5 }); }
  else if (o.t == 'esyaAl' && o.c == ben) { ganimet(o.e); kaydet(); }
  else if (o.t == 'cantaDolu' && o.c == ben) bildir('Çantan dolu', 'Birkaç eşya sat, yer açılsın', 2.6);
  else if (o.t == 'sunak') { kucuk('Kor ateşi', 'Düşersen buradan kalkarsın', '#e8892b'); kaydet(); }
  else if (o.t == 'oyuncuOldu' && o.c == ben) { $('oldun').classList.add('var'); navigator.vibrate?.(120); }
  else if (o.t == 'diril' && o.c == ben) $('oldun').classList.remove('var');
  else if (o.t == 'yara' && o.c == ben) navigator.vibrate?.(28);
}
/* tuş seçimi: seçilen tuş başka işteyse iki iş tuşlarını değiş tokuş eder, hiçbir iş tuşsuz kalmaz */
function tusKur() {
  if (A.tus && Array.isArray(A.tus.vur)) for (const [a, , , x, y] of EYLEM) if (!A.tus[a]) { const dolu = Object.values(A.tus).flat(); A.tus[a] = [x, y, 'KeyR', 'KeyT', 'KeyQ', 'KeyB', 'KeyN', 'KeyX', 'KeyZ', 'KeyV', 'Digit4', 'Digit5', 'Digit6'].filter((k, i, L) => !dolu.includes(k) && L.indexOf(k) == i).slice(0, 2); } if (!gecerli(A.tus)) A.tus = varsayilan(); const kutu = $('a_tus'); let bek = null, yut = false;
  const ciz = () => { G.tuslar(A.tus); kutu.replaceChildren(...EYLEM.flatMap(([a, ad]) => { const s = document.createElement('span'); s.textContent = ad; return [s, ...A.tus[a].map((k, i) => { const b = document.createElement('button'), se = bek && bek[0] == a && bek[1] == i; b.textContent = se ? 'Tuşa bas…' : tusAdi(k); b.dataset.a = a; b.dataset.i = i; b.setAttribute('aria-label', `${ad}: ${tusAdi(k)}`); b.setAttribute('aria-pressed', !!se); return b; })]; }));
    const n = a => tusAdi(A.tus[a][0]); $('ipucu').textContent = `Hareket ${n('sol')} ${n('sag')} · Zıpla ${n('zipla')} · Vur ${n('vur')} · Atıl ${n('atil')} · Savunma ${n('kalkan')} · Özel güç ${n('ozel')} · Konuş, gir ${n('etki')} · Beceri ${n('g1')} ${n('g2')} · İksir ${n('iksir')} · Harita M`; for (const [e, a] of [['pG1', 'g1'], ['pG2', 'g2'], ['pIk', 'iksir']]) $(e).querySelector('kbd').textContent = n(a); };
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
const oyna = () => { oynandi = true; gorevYaz(); ekran('oyun'); S.boyut(); kaydet(); isit(); };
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
  try { const h = K?.bolge || 'dunya', b = h == bolge.kod ? bolge : await json(`veri/bolge/${h}.json`); await Promise.all([S.sinif(kod), esyaIsit(K), new Promise(r => setTimeout(r, 380))]); durdu = true; await S.bolge(b, K?.x); bolge = b; SES.savas(false); dunyaAc(K || { sinif: kod }, K?.x); S.kam.kx = null; oldu = true; }
  catch (e) { console.error(e); $('perdeY').textContent = 'Yüklenemedi, bağlantını kontrol et'; await new Promise(r => setTimeout(r, 1600)); }
  durdu = false; acc = 0; gecT = false; if (oldu) oyna(); p.classList.remove('var');
}
$('kahrT').onclick = () => secAc('baslik'); $('kahrM').onclick = () => secAc('mola');
$('secL').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.k != secK) { SES.cal('tik'); sec(b.dataset.k); } };
const secGeri = () => { SES.cal('tik'); if (secN == 'baslik') baslikYaz(kayitOku()); ekran(secN); };
$('secGeri').onclick = secGeri; $('secOyna').onclick = () => kahramanAc(secK, kayitOku(secK));
$('secYeni').onclick = () => { SES.cal('tik'); if (!yeniE) { yeniE = 1; const k = secK; $('secYeni').textContent = 'Emin misin? Bu kahraman sıfırlanır'; setTimeout(() => { if (yeniE && secK == k) { yeniE = 0; $('secYeni').textContent = 'Baştan başla'; } }, 3500); return; } yeniE = 0; kahramanAc(secK, null); };
addEventListener('keydown', e => { if (oyun != 'sec' || gecT) return; const L = Object.keys(ONEK), y = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[e.code]; if (y) { e.preventDefault(); SES.cal('tik'); sec(L[(L.indexOf(secK) + y + 6) % 6]); $('secL').querySelector('[aria-checked=true]').focus(); } else if (e.code == 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); secGeri(); } else if (e.code == 'Enter' && !e.repeat && !/^sec[GY]/.test(document.activeElement?.id)) { e.preventDefault(); $('secOyna').click(); } }, true);
$('etki').onpointerdown = e => { e.preventDefault(); G.kisa(ETKI); }; $('konusT').onclick = e => { e.stopPropagation(); konusIleri(); }; $('konusS').onclick = e => { e.stopPropagation(); SES.cal('tik'); konusKapat(); }; $('konus').onclick = () => { const c = konus; if (c && !(c.mod == 'var' && c.i == c.L.length - 1 && c.n >= c.y.length)) konusIleri(); };
addEventListener('keydown', e => { if (!konus || oyun != 'oyun') return; if (e.code == 'Escape') { e.stopImmediatePropagation(); konusKapat(); } else if (!e.repeat && (['Space', 'Enter'].includes(e.code) || A.tus.etki.includes(e.code))) { e.preventDefault(); e.stopImmediatePropagation(); konusIleri(); } }, true);
/* ---- çanta: oyun durur, istek yine D.komut'tan geçer ---- */
let canNe = ''; const molaKomut = k => { const n = D.olay.length; D.komut(ben, k); const L = D.olay.slice(n); for (const o of L) S.olay(o); kaydet(); return L; };
const CAN = esyaEkran({ $, SURUM, ONEK, veri: () => veri, ben: () => ben, dunya: () => D, tik: () => SES.cal('tik'), geri: () => { SES.cal('tik'); CAN.kapat(); ekran(canNe); if (canNe == 'duk') DUK.ac(); }, komut: molaKomut });
const canAc = n => { if (gecT || konus || ben.hal == 'olu') return; SES.cal('tik'); canNe = n; ekran('can_'); CAN.ac(); };
function ganimet(e) { const [ad, tur, renk] = CAN.ad(e), k = document.createElement('div'), i = document.createElement('i'), a = document.createElement('strong'), b = document.createElement('span'); CAN.simge(i, e.k); a.textContent = ad; b.textContent = tur; k.style.setProperty('--n', renk); k.append(i, a, b); ganimEkle(k); }
function ganimEkle(k) { $('ganim').append(k); while ($('ganim').children.length > 4) $('ganim').firstChild.remove(); setTimeout(() => k.classList.add('git'), 3200); setTimeout(() => k.remove(), 3700); }
$('canTa').onclick = () => canAc('oyun'); $('canM').onclick = () => canAc('mola');
addEventListener('keydown', e => { if (oyun == 'can_') { CAN.tus(e); return; } if (e.code == 'KeyI' && !e.repeat && oyun == 'oyun' && !Object.values(A.tus).flat().includes('KeyI')) { e.preventDefault(); canAc('oyun'); } }, true);
/* ---- harita, görev defteri, dükkân ---- */
let harNe = ''; const harAc = n => { if (gecT || konus || ben.hal == 'olu') return; SES.cal('tik'); harNe = n; ekran('har'); GOR.ac(); };
const GOR = gorevEkran({ $, SURUM, veri: () => veri, ben: () => ben, dunya: () => D, bolge: () => bolge, komut: k => { molaKomut(k); gorevYaz(); }, tik: () => SES.cal('tik'), geri: () => { SES.cal('tik'); ekran(harNe); }, bildir: (a, b) => bildir(a, b), git: x => { ekran('oyun'); if (D.engel) return bildir('Şimdi olmaz', 'Önce dövüşü bitir'); isinla(GOR.atesAd(x), x, { t: 'git', x }); } });
$('harT').onclick = $('gorevT').onclick = () => harAc('oyun'); $('harM').onclick = () => harAc('mola');
addEventListener('keydown', e => { if (oyun == 'har') { GOR.tus(e); return; } if (oyun == 'duk') { DUK.tus(e); return; } if (e.code == 'KeyM' && !e.repeat && oyun == 'oyun' && !Object.values(A.tus).flat().includes('KeyM')) { e.preventDefault(); harAc('oyun'); } }, true);
const DUK = dukkanEkran({ $, veri: () => veri, ben: () => ben, dunya: () => D, komut: molaKomut, tik: () => SES.cal('tik'), geri: () => { SES.cal('tik'); ekran('oyun'); }, CAN, canta: () => canAc('duk') }), dukAc = k => { ekran('duk'); DUK.ac(k); };
/* ---- yetenek ekranı: oyun durur, istek yine D.komut'tan geçer ---- */
let yetNe = '';
const YET = yetEkran({ $, SURUM, ONEK, veri: () => veri, ben: () => ben, tik: () => SES.cal('tik'), geri: () => { SES.cal('tik'); ekran(yetNe); }, komut: k => { const n = D.olay.length; D.komut(ben, k); for (const o of D.olay.slice(n)) S.olay(o); if (D.olay.length > n) SES.cal(k.t == 'yetAl' ? 'seviye' : 'kirik', 0, { v: .8 }); kaydet(); } });
function becKur() { for (const [i, e, p] of [[0, 'tG1', 'pG1'], [1, 'tG2', 'pG2']]) { const s = ben.s.saldiri[i ? 'g2' : 'g1']; for (const q of [e, p]) { YET.simge($(q).firstElementChild, s.simge); $(q).title = s.ad; } $(e).setAttribute('aria-label', s.ad); } $('yardB').replaceChildren(...['g1', 'g2'].map(a => { const s = ben.s.saldiri[a], l = document.createElement('li'); l.textContent = `${s.ad}${s.sv ? ` (seviye ${s.sv})` : ''}: ${s.yazi}`; return l; })); }
const yetAc = n => { if (gecT || konus || ben.hal == 'olu') return; SES.cal('tik'); yetNe = n; ekran('yet'); YET.ac(); };
$('yetT').onclick = () => yetAc('oyun'); $('yetM').onclick = () => yetAc('mola');
addEventListener('keydown', e => { if (oyun == 'yet') { YET.tus(e); return; } if (e.code == 'KeyY' && !e.repeat && oyun == 'oyun' && !Object.values(A.tus).flat().includes('KeyY')) { e.preventDefault(); yetAc('oyun'); } }, true);
$('devam').onclick = () => mola(false); $('molaT').onclick = () => mola(true);
$('basaDon').onclick = async () => { ekran('oyun'); if (ben.hal != 'olu') await isinla('Kor ateşi', ben.donus, { t: 'kor' }); gorevYaz(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { kaydet(); if (oyun == 'oyun') ekran('mola'); SES.sus(true); } else SES.sus(false); });
addEventListener('pointerdown', () => SES.ac(), { passive: true }); addEventListener('keydown', e => { SES.ac(); if (oyun == 'baslik' && (e.code == 'Enter' || e.code == 'Space') && document.activeElement?.id != 'kahrT') { e.preventDefault(); $('basla').click(); } });
function ayarKur() {
  const uy = () => SES.ayar({ ses: (A.ses / 100) ** 1.5, muzik: (A.muzik / 100) ** 1.5 }); uy();
  for (const k of ['ses', 'muzik']) { const e = $('a_' + k); e.value = A[k]; e.oninput = () => { A[k] = +e.value; uy(); sakla(); }; }
  const sec = (id, k, f) => { const e = $(id); const g = () => e.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v == A[k])); e.onclick = q => { const b = q.target.closest('button'); if (!b) return; SES.cal('tik'); A[k] = +b.dataset.v; f(); sakla(); g(); }; g(); };
  sec('a_gr', 'gr', () => { S.sev = A.gr >= 0 ? A.gr : TEL ? 1 : 2; A.olcek = S.olcek = 1; S.boyut(); }); sec('a_sar', 'sarsinti', () => S.sarsiKapa = !A.sarsinti); const f = () => $('fps').hidden = !A.fps; sec('a_fps', 'fps', f); f();
}
basla().catch(e => { console.error(e); $('yukYazi').textContent = 'Yüklenemedi. Bağlantını kontrol edip sayfayı yenile.'; });
