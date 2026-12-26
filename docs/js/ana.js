/* ANA: yükleme, döngü, göstergeler, ayarlar. Kayıt anahtarları "rod-" ile başlar (adres Tosla Arena ile ortak). */
import { dunyaKur, DT } from './mantik/dunya.js?v=4a0cd0af81';
import { sahneKur } from './gorunum/sahne.js?v=4a0cd0af81';
import { girdiKur, EYLEM, varsayilan, gecerli, tusAdi } from './girdi.js?v=4a0cd0af81';
import { SES } from './ses.js?v=4a0cd0af81';
const SURUM = new URL(import.meta.url).search, $ = i => document.getElementById(i), json = u => fetch(u + SURUM).then(r => { if (!r.ok) throw Error(u); return r.json(); }), TEL = matchMedia('(pointer:coarse)').matches;
const A = Object.assign({ ses: 80, muzik: 55, gr: -1, sarsinti: 1, fps: 0, olcek: 1 }, (() => { try { return JSON.parse(localStorage.getItem('rod-ayar')) || {}; } catch { return {}; } })());
const sakla = () => { try { localStorage.setItem('rod-ayar', JSON.stringify(A)); } catch { } };
let D, S, G, oyun = 'yukle', acc = 0, son = 0, ben;
const HUD = {}; const yaz = (e, k, v) => { if (HUD[k] !== v) { HUD[k] = v; return true; } return false; };

/* yayında yeni sürüm varsa başlık ekranında bir kez kendini yeniler */
async function guncelMi() { if (!SURUM) return; try { const y = (await (await fetch('surum.txt', { cache: 'no-store' })).text()).trim(); if (/^[0-9a-f]{10}$/.test(y) && y != SURUM.slice(3) && sessionStorage.getItem('rod-yenile') != y && oyun != 'oyun' && oyun != 'mola') { sessionStorage.setItem('rod-yenile', y); location.replace(location.pathname + '?y=' + y); } } catch { } }
guncelMi();
async function basla() {
  const [siniflar, dusmanlar, parca, bolge] = await Promise.all(['siniflar', 'dusmanlar', 'parcalar', 'bolge/mezarlik'].map(a => json(`veri/${a}.json`)));
  await Promise.all([document.fonts.load('700 40px "Grenze Gotisch"', 'Şğı0'), document.fonts.load('700 20px Grenze', 'Şğı0')]).catch(() => { });
  const veri = { siniflar, dusmanlar, parca };
  S = await sahneKur($('oyun'), veri, bolge, SES, u => $('dolum').style.transform = `scaleX(${u})`);
  if (!S) { $('yukYazi').textContent = 'Bu tarayıcıda WebGL2 yok. Tarayıcını güncelle ya da Chrome ile aç.'; return; }
  const yeni = () => { D = dunyaKur(bolge, veri, Date.now() >>> 0); ben = D.oyuncuEkle('savasci'); S.bagla(D); }; yeni();
  G = girdiKur($('hud'), { mola: () => oyun == 'oyun' ? mola(true) : oyun == 'mola' && mola(false), dokunVar: v => document.body.classList.toggle('dok', v) }); document.body.classList.toggle('dok', G.dokun); G.ac = false; tusKur();
  S.sev = A.gr >= 0 ? A.gr : TEL ? 1 : 2; S.olcek = A.gr >= 0 ? 1 : A.olcek; S.sarsiKapa = !A.sarsinti; S.boyut(); addEventListener('resize', () => S.boyut()); ayarKur();
  $('yukle').classList.add('git'); oyun = 'baslik'; document.body.dataset.ekran = oyun;
  window.ROD = { D: () => D, S, G, A, SES, adim: n => { for (let i = 0; i < n; i++) fizik(); }, durdur: v => { durdu = v; }, cizdir: dt => S.ciz(1, dt) }; // deneme kapısı
  requestAnimationFrame(don);
}
let durdu = false;
const saklaYer = c => { c.ox0 = c.x; c.oy0 = c.y; };
function fizik(tus) { for (const c of D.oyuncular) saklaYer(c); for (const c of D.dusmanlar) saklaYer(c); D.adim([tus ?? (oyun == 'oyun' ? G.oku() : 0)]); for (const o of D.olay) { S.olay(o); arayuzOlay(o); } }
function don(z) {
  requestAnimationFrame(don); if (durdu) { son = z; return; } let dt = (z - son) / 1000; son = z; if (!(dt > 0)) return; olc(dt); dt = Math.min(dt, .1);
  if (oyun != 'mola') { acc += dt; let n = 0; while (acc >= DT && n++ < 5) { fizik(); acc -= DT; } if (acc > DT) acc = 0; } else { if (G.oku()) { } }
  S.ciz(oyun == 'mola' ? 1 : acc / DT, oyun == 'mola' ? 0 : dt); goster(dt);
}
/* yavaş cihaz: önce çizim ölçeği, sonra kademe iner; bulunan yer saklanır */
let ort = 1 / 60, yavas = 0, fpsT = 0; const OLC = [1, .85, .72, .6];
function olc(dt) {
  if (dt > .25 || document.hidden) return; ort += (dt - ort) * .05; if (A.fps && (fpsT += dt) > .5) { fpsT = 0; $('fps').textContent = `${Math.round(1 / ort)} FPS · ${S.cizim} çağrı · ${$('oyun').width}×${$('oyun').height}`; }
  if (A.gr >= 0 || oyun != 'oyun') { yavas = 0; return; } yavas = ort > 1 / 50 ? yavas + dt : Math.max(0, yavas - dt * .5);
  if (yavas > 2) { yavas = 0; const i = OLC.indexOf(S.olcek); if (i < OLC.length - 1) S.olcek = OLC[i + 1]; else if (S.sev > 0) S.sev--; else return; A.olcek = S.olcek; sakla(); S.boyut(); }
}

/* ---- göstergeler ---- */
const tr = (e, u) => e.style.transform = `scaleX(${u})`; let canG = 1, bildT = 0, kombG = 0;
function goster(dt) {
  if (oyun == 'baslik') return; const c = Math.round(ben.can / ben.canEn * 200) / 200; if (yaz(0, 'can', c)) { tr($('can'), c); $('canY').textContent = Math.ceil(ben.can) + ' / ' + ben.canEn; } canG = c > canG ? c : Math.max(c, canG - dt * .45); if (yaz(0, 'canG', Math.round(canG * 200))) tr($('canG'), canG);
  const e = Math.floor(ben.enerji); if (yaz(0, 'en', e)) { tr($('en'), e / 100); $('hud').classList.toggle('dolu', e >= 100); $('tOzel').style.setProperty('--f', e / 100); }
  const at = Math.ceil(Math.max(0, ben.atilB) / ben.s.atil.bekle * 12); if (yaz(0, 'at', at)) $('tAtil').style.setProperty('--f', 1 - at / 12);
  if (ben.kombo != kombG) { const k = $('kombo'); kombG = ben.kombo; k.classList.toggle('var', kombG > 2); if (kombG > 2) { $('komboN').textContent = kombG; k.classList.remove('zip'); void k.offsetWidth; k.classList.add('zip'); } }
  if (bildT > 0 && (bildT -= dt) <= 0) $('bild').classList.remove('var');
}
const bildir = (b, a = '', s = 2.6) => { $('bildB').textContent = b; $('bildA').textContent = a; const e = $('bild'); e.classList.remove('var'); void e.offsetWidth; e.classList.add('var'); bildT = s; };
const ROMA = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];
function arayuzOlay(o) {
  if (o.t == 'arenaBas') { SES.savas(true); bildir('Mezarlık uyandı', 'Sis dağılana kadar hayatta kal'); $('gorev').textContent = 'Dalgaları yen'; }
  else if (o.t == 'dalga') { bildir('Dalga ' + ROMA[o.n], '', 1.7); $('gorev').textContent = `Dalga ${o.n} / ${o.top}`; }
  else if (o.t == 'arenaBitti') { SES.savas(false); bildir('Mezarlık sustu', 'Kapının ardı bir sonraki aşamada açılacak', 6); $('gorev').textContent = 'Bölge temizlendi'; }
  else if (o.t == 'arenaBirak') { SES.savas(false); $('gorev').textContent = GOREV; }
  else if (o.t == 'sunak') bildir('Kor sunağı', 'Düşersen buradan kalkarsın', 2.4);
  else if (o.t == 'oyuncuOldu' && o.c == ben) { $('oldun').classList.add('var'); navigator.vibrate?.(120); }
  else if (o.t == 'diril' && o.c == ben) $('oldun').classList.remove('var');
  else if (o.t == 'yara' && o.c == ben) navigator.vibrate?.(28);
}
/* tuş seçimi: seçilen tuş başka işteyse iki iş tuşlarını değiş tokuş eder, hiçbir iş tuşsuz kalmaz */
function tusKur() {
  if (!gecerli(A.tus)) A.tus = varsayilan(); const kutu = $('a_tus'); let bek = null, yut = false;
  const ciz = () => { G.tuslar(A.tus); kutu.replaceChildren(...EYLEM.flatMap(([a, ad]) => { const s = document.createElement('span'); s.textContent = ad; return [s, ...A.tus[a].map((k, i) => { const b = document.createElement('button'), se = bek && bek[0] == a && bek[1] == i; b.textContent = se ? 'Tuşa bas…' : tusAdi(k); b.dataset.a = a; b.dataset.i = i; b.setAttribute('aria-label', `${ad}: ${tusAdi(k)}`); b.setAttribute('aria-pressed', !!se); return b; })]; }));
    const n = a => tusAdi(A.tus[a][0]); $('ipucu').textContent = `Hareket ${n('sol')} ${n('sag')} · Zıpla ${n('zipla')} · Vur ${n('vur')} · Atıl ${n('atil')} · Kalkan ${n('kalkan')} · Özel güç ${n('ozel')}`; };
  const sec = k => { const [a, i] = bek, eski = A.tus[a][i]; for (const [b] of EYLEM) { const j = A.tus[b].indexOf(k); if (j >= 0) A.tus[b][j] = eski; } A.tus[a][i] = k; bek = null; SES.cal('tik'); sakla(); ciz(); };
  kutu.onclick = e => { const b = e.target.closest('button'); if (b) { bek = [b.dataset.a, +b.dataset.i]; ciz(); } };
  $('tusSifir').onclick = () => { bek = null; A.tus = varsayilan(); SES.cal('tik'); sakla(); ciz(); };
  addEventListener('keydown', e => { if (!bek) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.code == 'Escape') { bek = null; ciz(); } else if (e.code && !/^(Meta|F\d)/.test(e.code)) sec(e.code); }, true);
  addEventListener('mousedown', e => { yut = false; if (!bek) return; e.preventDefault(); e.stopImmediatePropagation(); yut = e.button == 0; sec('Fare' + e.button); }, true);
  addEventListener('click', e => { if (yut) { yut = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  $('devam').addEventListener('click', () => { if (bek) { bek = null; ciz(); } }); setTimeout(ciz, 400); ciz();
}
const GOREV = 'Mezarlığın sonundaki kapıya ulaş';
function ekran(e) { oyun = e; document.body.dataset.ekran = e; G.ac = e == 'oyun'; G.sifir(); }
function mola(a) { SES.cal('tik'); ekran(a ? 'mola' : 'oyun'); SES.sus(false); }
$('basla').onclick = async () => { SES.ac(); if (TEL) { try { await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } catch { } } $('gorev').textContent = GOREV; ekran('oyun'); S.boyut(); bildir('Sessiz Mezarlık', 'Ölüler burada uzun uyumaz', 3.4); };
$('devam').onclick = () => mola(false); $('molaT').onclick = () => mola(true);
$('basaDon').onclick = () => { ben.donus = 330; ben.x = 330; ben.y = D.A.yer(330); ben.vx = ben.vy = 0; ben.can = ben.canEn; if (D.arena.hal == 'savas') { D.engel = null; D.arena.hal = 'bekle'; for (let i = D.dusmanlar.length - 1; i >= 0; i--) if (D.dusmanlar[i].arena) D.dusmanlar.splice(i, 1); SES.savas(false); $('gorev').textContent = GOREV; } S.kam.kx = null; mola(false); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (oyun == 'oyun') ekran('mola'); SES.sus(true); } else SES.sus(false); });
addEventListener('pointerdown', () => SES.ac(), { passive: true }); addEventListener('keydown', e => { SES.ac(); if (oyun == 'baslik' && (e.code == 'Enter' || e.code == 'Space')) { e.preventDefault(); $('basla').click(); } });
function ayarKur() {
  const uy = () => SES.ayar({ ses: (A.ses / 100) ** 1.5, muzik: (A.muzik / 100) ** 1.5 }); uy();
  for (const k of ['ses', 'muzik']) { const e = $('a_' + k); e.value = A[k]; e.oninput = () => { A[k] = +e.value; uy(); sakla(); }; }
  const sec = (id, k, f) => { const e = $(id); const g = () => e.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v == A[k])); e.onclick = q => { const b = q.target.closest('button'); if (!b) return; SES.cal('tik'); A[k] = +b.dataset.v; f(); sakla(); g(); }; g(); };
  sec('a_gr', 'gr', () => { S.sev = A.gr >= 0 ? A.gr : TEL ? 1 : 2; A.olcek = S.olcek = 1; S.boyut(); }); sec('a_sar', 'sarsinti', () => S.sarsiKapa = !A.sarsinti); const f = () => $('fps').hidden = !A.fps; sec('a_fps', 'fps', f); f();
}
basla().catch(e => { console.error(e); $('yukYazi').textContent = 'Yüklenemedi. Bağlantını kontrol edip sayfayı yenile.'; });
