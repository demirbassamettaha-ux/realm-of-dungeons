/* SES: bütün sesler ve müzik burada üretilir, ses dosyası yoktur. */
const { sin, exp, random, PI, max, min, tanh } = Math; let ac, ana, muz, sfx, B = {}, muzK = null, savK = null, hazir = null; const T = {}, AY = { ses: .8, muzik: .55 };
const uret = (sn, f) => { const n = ac.sampleRate, b = ac.createBuffer(1, n * sn | 0, n), d = b.getChannelData(0); const st = {}; let tepe = .001; for (let i = 0; i < d.length; i++) { d[i] = f(i / n, st, 1 / n); tepe = max(tepe, Math.abs(d[i])); } for (let i = 0; i < d.length; i++) d[i] *= .9 / tepe * min(1, (d.length - i) / 200); return b; };
const gur = () => random() * 2 - 1;
// durumlu süzgeç: alçak/bant geçiren
const suz = (s, k, x, fc, q, dt) => { const o = s[k] || (s[k] = [0, 0]), f = min(1.2, 2 * sin(PI * min(fc, 9000) * dt)); o[0] += f * o[1]; const h = x - o[0] - q * o[1]; o[1] += f * h; return o; };
const ton = (s, k, f, dt) => { s[k] = (s[k] || 0) + f * dt; return sin(2 * PI * s[k]); };
const cinla = (t, L, h) => { let v = 0; for (const [f, a, d] of L) v += sin(2 * PI * f * h * t) * a * exp(-t * d); return v; };
const TARIF = {
  salla: [.26, (t, s, d) => { const u = t / .26, e = sin(PI * u) ** 1.6; return suz(s, 'a', gur(), 500 + 2300 * sin(PI * min(1, u * 1.2)), .45, d)[1] * e; }],
  et: [.26, (t, s, d) => suz(s, 'a', gur(), 900 * exp(-t * 14) + 160, .8, d)[0] * exp(-t * 17) * 1.4 + ton(s, 'b', 150 * exp(-t * 16) + 52, d) * exp(-t * 15) + gur() * exp(-t * 130) * .7],
  agir: [.55, (t, s, d) => tanh((ton(s, 'b', 95 * exp(-t * 7) + 34, d) * exp(-t * 6.5) + suz(s, 'a', gur(), 320, .7, d)[0] * exp(-t * 11)) * 2.2)],
  zipla: [.18, (t, s, d) => suz(s, 'a', gur(), 380 + 900 * t / .18, .5, d)[1] * sin(PI * t / .18)],
  in: [.2, (t, s, d) => suz(s, 'a', gur(), 420, .8, d)[0] * exp(-t * 26) + ton(s, 'b', 85 * exp(-t * 12) + 40, d) * exp(-t * 20) * .7 + sin(t * 9100) * exp(-t * 60) * .08],
  adim: [.13, (t, s, d) => suz(s, 'a', gur(), 700, .7, d)[0] * exp(-t * 46) + sin(t * 14500) * exp(-t * 70) * .10 + sin(t * 420) * exp(-t * 50) * .5],
  adim2: [.3, (t, s, d) => ton(s, 'b', 70 * exp(-t * 8) + 30, d) * exp(-t * 14) + suz(s, 'a', gur(), 240, .8, d)[0] * exp(-t * 18)],
  atil: [.3, (t, s, d) => suz(s, 'a', gur(), 1500 - 3600 * t, .4, d)[1] * sin(PI * min(1, t / .3)) ** .7],
  kalkan: [.2, (t, s, d) => cinla(t, [[430, .5, 26], [977, .4, 34], [1720, .25, 44]], 1) + suz(s, 'a', gur(), 900, .6, d)[1] * exp(-t * 34) * .8],
  yara: [.3, (t, s, d) => suz(s, 'a', gur(), 620, .7, d)[0] * exp(-t * 14) * 1.5 + ton(s, 'b', 120 * exp(-t * 10) + 45, d) * exp(-t * 11) + cinla(t, [[610, .3, 22], [1330, .2, 30]], 1)],
  blok: [.45, (t, s, d) => cinla(t, [[523, .6, 12], [1187, .5, 15], [2130, .4, 21], [3410, .25, 28]], 1) + gur() * exp(-t * 70) + ton(s, 'b', 110 * exp(-t * 12) + 50, d) * exp(-t * 15)],
  savustur: [1.1, (t, s, d) => cinla(t, [[1245, .6, 4.6], [1868, .5, 5.5], [2790, .45, 7], [4180, .3, 9], [5600, .18, 12]], 1) + gur() * exp(-t * 90) * .9 + ton(s, 'b', 90 * exp(-t * 9) + 45, d) * exp(-t * 9) * .7],
  kirik: [.6, (t, s, d) => cinla(t, [[311, .6, 9], [742, .5, 11], [1290, .4, 14]], 1) + suz(s, 'a', gur(), 1400, .4, d)[1] * exp(-t * 12)],
  kukre: [1.15, (t, s, d) => { const u = t / 1.15, e = min(1, t * 9) * (1 - u) ** .8, f = 78 + 46 * sin(PI * min(1, u * 1.5)) + 7 * sin(t * 61), x = tanh((ton(s, 'f', f, d) + ton(s, 'g', f * 1.51, d) * .6 + gur() * .8) * 2.4); return tanh((suz(s, 'a', x, 620 + 380 * sin(u * 3), .3, d)[1] * 1.3 + suz(s, 'b', x, 210, .4, d)[0]) * 1.4) * e; }],
  uyari: [.3, (t, s, d) => cinla(t, [[1760, .5, 15], [2637, .4, 18]], 1) * min(1, t * 60)],
  uyari2: [.6, (t, s, d) => (ton(s, 'a', 92, d) + ton(s, 'b', 139, d) * .8 + ton(s, 'c', 185.5, d) * .5) * min(1, t * 22) * exp(-t * 5) + suz(s, 'n', gur(), 420, .3, d)[1] * exp(-t * 9)],
  patla: [.95, (t, s, d) => tanh((suz(s, 'a', gur(), 1100 * exp(-t * 6) + 80, .7, d)[0] * exp(-t * 4.6) * 2 + ton(s, 'b', 78 * exp(-t * 5) + 28, d) * exp(-t * 4)) * 2)],
  ozel: [.6, (t, s, d) => (ton(s, 'a', 110 + 420 * t * t, d) * .5 + ton(s, 'b', 165 + 640 * t * t, d) * .35 + suz(s, 'n', gur(), 400 + 3600 * t, .3, d)[1] * .9) * min(1, t * 4) * min(1, (.6 - t) * 20)],
  kor: [.35, (t) => cinla(t, [[988, .5, 13], [1481, .4, 15], [1976, .2, 18]], 1 + min(t, .06) * 2)],
  sunak: [2, (t) => cinla(t, [[293.7, .5, 2], [440, .4, 2.2], [587.3, .35, 2.6], [880, .2, 3.4]], 1) * min(1, t * 9)],
  oldum: [1.6, (t, s, d) => (ton(s, 'a', 146 - 40 * t, d) + ton(s, 'b', 174 - 50 * t, d) * .7) * exp(-t * 2.2) * min(1, t * 20) + ton(s, 'c', 60 * exp(-t * 3) + 30, d) * exp(-t * 3)],
  kapan: [1.2, (t, s, d) => tanh((suz(s, 'a', gur(), 260, .4, d)[0] * exp(-t * 3) * 2 + ton(s, 'b', 62, d) * exp(-t * 2.6) + cinla(t, [[233, .3, 4], [349, .25, 5]], 1)) * 1.5)],
  zafer: [2.6, (t) => { let v = 0; [[0, 293.7], [.18, 349.2], [.36, 440], [.62, 587.3]].forEach(([b, f]) => { const u = t - b; if (u > 0) v += cinla(u, [[f, .5, 1.8], [f * 2, .22, 3], [f * 3, .1, 4.4]], 1) * min(1, u * 40); }); return v; }],
  nal: [.12, (t, s, d) => sin(t * 2900) * exp(-t * 85) * .5 + ton(s, 'b', 180 * exp(-t * 26) + 70, d) * exp(-t * 34) + suz(s, 'a', gur(), 1100, .5, d)[1] * exp(-t * 60) * .7],
  kisne: [1.05, (t, s, d) => { const u = t / 1.05, f = 620 + 520 * sin(PI * min(1, u * 1.7)) - 330 * u + 62 * sin(t * 2 * PI * (13 - 4 * u)), x = tanh((ton(s, 'f', f, d) + ton(s, 'g', f * 2.01, d) * .5 + gur() * .5) * 1.6); return suz(s, 'a', x, 1500 - 500 * u, .5, d)[1] * min(1, t * 12) * (1 - u) ** .9 * (.7 + .3 * sin(t * 82)); }],
  altin: [.3, (t) => cinla(t, [[2093, .5, 16], [3136, .45, 18], [4720, .25, 26]], 1)],
  seviye: [2.2, (t) => { let v = 0; [[0, 392], [.10, 493.9], [.20, 587.3], [.32, 784]].forEach(([b, f]) => { const u = t - b; if (u > 0) v += cinla(u, [[f, .5, 2.2], [f * 2, .28, 3.4], [f * 3, .12, 5]], 1) * min(1, u * 60); }); return v; }],
  kikir: [.55, (t, s, d) => { const h = t * 8.2 % 1, e = exp(-h * 3.4) * min(1, h * 14) * (1 - t / .55) ** .6, f = 330 - 190 * h - 90 * t, x = tanh((ton(s, 'f', f, d) + ton(s, 'g', f * 1.98, d) * .5 + gur() * .55) * 2.2); return (suz(s, 'a', x, 1150 + 500 * sin(t * 31), .35, d)[1] + suz(s, 'b', x, 480, .5, d)[0] * .5) * e; }],
  ok: [.28, (t, s, d) => suz(s, 'a', gur(), 2600 * exp(-t * 9) + 500, .4, d)[1] * exp(-t * 15) * 1.2 + ton(s, 'b', 210 * exp(-t * 9) + 90, d) * exp(-t * 24)],
  ger: [.6, (t, s, d) => suz(s, 'a', gur() * (sin(t * (150 + 260 * t)) > .75 ? 3 : .12), 820 + 700 * t, .22, d)[1] * sin(PI * min(1, t / .6))],
  saplan: [.18, (t, s, d) => ton(s, 'b', 190 * exp(-t * 20) + 80, d) * exp(-t * 32) + suz(s, 'a', gur(), 1300, .5, d)[1] * exp(-t * 60)],
  isin: [.75, (t, s, d) => tanh((ton(s, 'a', 210 - 130 * t, d) + ton(s, 'b', 317 - 190 * t, d) * .8 + suz(s, 'n', gur(), 1700 - 1500 * t, .25, d)[1] * 1.6) * 1.6) * min(1, t * 40) * min(1, (.75 - t) * 5)],
  kanat: [.24, (t, s, d) => suz(s, 'a', gur(), 210 + 420 * sin(PI * t / .24), .6, d)[0] * sin(PI * t / .24) ** 1.5],
  buyu: [.42, (t, s, d) => { const e = min(1, t * 30) * exp(-t * 8.5); return (cinla(t, [[523 * (1 + t * .5), .3, 7], [784 * (1 + t * .4), .22, 9], [1318, .12, 13]], 1) + suz(s, 'n', gur(), 900 + 2600 * exp(-t * 8), .25, d)[1] * .9 * e + ton(s, 'b', 180 * exp(-t * 7) + 60, d) * e * .6); }],
  cit: [.22, (t, s, d) => suz(s, 'n', gur(), 2400 * exp(-t * 12) + 500, .4, d)[1] * exp(-t * 20) + cinla(t, [[1568, .25, 26], [2349, .16, 32]], 1) + ton(s, 'b', 150 * exp(-t * 18) + 60, d) * exp(-t * 22) * .6],
  yildirim: [.7, (t, s, d) => tanh((gur() * exp(-t * 48) * 1.6 + suz(s, 'n', gur() * (sin(t * 210) > -.3 ? 1 : .25), 3200 * exp(-t * 7) + 240, .4, d)[1] * exp(-t * 8) * 1.8 + ton(s, 'b', 84 * exp(-t * 4) + 32, d) * exp(-t * 5)) * 1.6)],
  golge: [.3, (t, s, d) => suz(s, 'a', gur(), 380 + 2100 * (t / .3) ** 2, .35, d)[1] * sin(PI * min(1, t / .3)) * 1.1 + ton(s, 'b', 90 + 60 * t, d) * exp(-t * 14) * .5],
  tik: [.07, (t, s, d) => sin(t * 5200) * exp(-t * 80) + sin(t * 2100) * exp(-t * 60) * .6],
};
const GUC = { buyu: .34, cit: .4, yildirim: .6, golge: .42, kikir: .42, ok: .45, ger: .16, saplan: .3, isin: .55, kanat: .3, salla: .26, et: .62, agir: .75, zipla: .22, in: .38, adim: .13, adim2: .5, atil: .32, kalkan: .24, yara: .7, blok: .6, savustur: .55, kirik: .6, kukre: .62, uyari: .22, uyari2: .45, patla: .8, ozel: .5, kor: .22, sunak: .4, oldum: .6, kapan: .6, zafer: .45, tik: .2, nal: .2, kisne: .22, altin: .2, seviye: .45 };

/* Müzik: 32 saniyelik döngü, çevrimdışı hazırlanır. sav=true davullu dövüş katmanı. */
async function parca(sav) {
  const sn = 32, H = 32000, o = new OfflineAudioContext(2, (sn + 4) * H, H), g = o.createGain(); g.connect(o.destination); const yan = o.createConvolver(), ir = o.createBuffer(2, H * 2.6, H); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = gur() * (1 - i / d.length) ** 3.2; } yan.buffer = ir; const yg = o.createGain(); yg.gain.value = .32; yan.connect(yg); yg.connect(g);
  const nota = (f, t, s, v, tip = 'sawtooth', kes = 700, at = .8, det = 0, pan = 0) => { const q = o.createOscillator(), a = o.createGain(), l = o.createBiquadFilter(), p = o.createStereoPanner(); q.type = tip; q.frequency.value = f; q.detune.value = det; l.type = 'lowpass'; l.frequency.value = kes; p.pan.value = pan; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v, t + at); a.gain.setValueAtTime(v, max(t + at, t + s - .9)); a.gain.linearRampToValueAtTime(0, t + s + .5); q.connect(l); l.connect(a); a.connect(p); p.connect(g); p.connect(yan); q.start(t); q.stop(t + s + .6); };
  const vur = (t, f, s, v, gurultu = 0) => { const q = o.createOscillator(), a = o.createGain(); q.frequency.setValueAtTime(f * 1.9, t); q.frequency.exponentialRampToValueAtTime(f, t + .07); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.001, t + s); q.connect(a); a.connect(g); a.connect(yan); q.start(t); q.stop(t + s); if (gurultu) { const b = o.createBuffer(1, H * .2, H), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = gur() * exp(-i / H * 30); const n = o.createBufferSource(), z = o.createBiquadFilter(), m = o.createGain(); n.buffer = b; z.type = 'bandpass'; z.frequency.value = gurultu; m.gain.value = v * .5; n.connect(z); z.connect(m); m.connect(g); m.connect(yan); n.start(t); } };
  // re minör: Re, Si♭, Sol, La
  const AK = [[73.42, 110, 146.83, 174.61], [58.27, 116.54, 146.83, 174.61], [49, 98, 146.83, 196], [55, 110, 138.59, 164.81]];
  if (!sav) {
    for (let b = 0; b < 4; b++) { const t = b * 8; AK[b].forEach((f, i) => { nota(f, t, 8, i ? .035 : .075, 'sawtooth', i ? 520 : 240, 1.8, -7, -.4 + i * .2); nota(f, t, 8, i ? .03 : .05, 'sawtooth', i ? 560 : 240, 2.2, 8, .4 - i * .2); }); nota(AK[b][2] * 2, t + 1, 6.4, .016, 'triangle', 1400, 2.4, 4, .3); }
    const EZ = [[1, 587.3], [3.5, 698.5], [5, 659.3], [9, 587.3], [11.5, 466.2], [13, 523.3], [17, 587.3], [19, 784], [21, 698.5], [25, 659.3], [27.5, 554.4], [29, 440]]; for (const [t, f] of EZ) { const q = o.createOscillator(), a = o.createGain(); q.type = 'sine'; q.frequency.value = f; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.055, t + .02); a.gain.exponentialRampToValueAtTime(.0008, t + 3.4); q.connect(a); a.connect(g); a.connect(yan); q.start(t); q.stop(t + 3.5); nota(f / 2, t, 1.6, .012, 'triangle', 900, .3); }
    { const b = o.createBuffer(1, sn * H, H), d = b.getChannelData(0); let l = 0, m = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length * PI * 2, f = .012 + .009 * sin(u * 3) + .005 * sin(u * 7 + 1); l += (gur() - l) * f; m += (l - m) * .4; d[i] = m * (.9 + .5 * sin(u * 2 + 2)); } const n = o.createBufferSource(), a = o.createGain(); n.buffer = b; a.gain.value = .5; n.connect(a); a.connect(g); n.start(0); }
  } else {
    const v = 32 / 64; for (let i = 0; i < 64; i++) { const t = i * v, k = i % 8; if (k == 0 || k == 3 || k == 6) vur(t, 46, .6, .55); if (k == 4) vur(t, 62, .4, .42, 900); if (i % 16 > 11) vur(t + v / 2, 78, .25, .24, 1500); vur(t, 170, .08, .05, 3800); const a = AK[(i / 16) | 0]; for (let j = 0; j < 2; j++) nota(a[0] * (j && k % 4 == 3 ? 3 : 2), t + j * v / 2, .12, .075, 'sawtooth', 520, .012, j * 6); if (k == 0) nota(a[2], t, 3.6, .03, 'sawtooth', 900, .06, 5, .3); }
  }
  const r = await o.startRendering(), c = ac.createBuffer(2, sn * H, H); for (let k = 0; k < 2; k++) { const s = r.getChannelData(k), d = c.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = s[i] + (i < 4 * H ? s[i + sn * H] : 0); } return c; // kuyruğu başa ekler: dikişsiz döner
}
const dongu = (b, v) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; g.gain.value = v; s.connect(g); g.connect(muz); s.start(); return g; };
export const SES = {
  olcum: () => Object.fromEntries(Object.entries(B).map(([k, b]) => { const d = b.getChannelData(0); let s = 0; for (const v of d) s += v * v; return [k, +(Math.sqrt(s / d.length) * GUC[k]).toFixed(3)]; })),
  ac() { // ilk dokunuşta açılır (tarayıcı kuralı)
    if (ac) { if (ac.state == 'suspended') ac.resume(); return hazir; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C({ latencyHint: 'interactive' });
    ana = ac.createDynamicsCompressor(); ana.threshold.value = -14; ana.ratio.value = 5; ana.connect(ac.destination); sfx = ac.createGain(); muz = ac.createGain(); sfx.connect(ana); muz.connect(ana); SES.ayar();
    return hazir = (async () => { for (const k in TARIF) { B[k] = uret(...TARIF[k]); await new Promise(r => setTimeout(r)); } muzK = dongu(await parca(false), .9); savK = dongu(await parca(true), 0); })().catch(e => console.warn('ses', e));
  },
  ayar(o) { Object.assign(AY, o || {}); if (ac) { sfx.gain.value = AY.ses; muz.gain.value = AY.muzik; } },
  cal(ad, pan = 0, o = {}) { if (!ac || !B[ad] || AY.ses <= 0 || ac.state != 'running') return; const t = ac.currentTime; if (t - (T[ad] || 0) < .035) return; T[ad] = t; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = B[ad]; s.playbackRate.value = (o.hiz || 1) * (.93 + random() * .14) / (o.guc > 1 && ad == 'salla' ? 1 + (o.guc - 1) * .22 : 1); g.gain.value = GUC[ad] * (o.v ?? 1) * (o.guc && ad != 'salla' ? .8 + o.guc * .1 : 1) * (Math.abs(pan) >= 1 ? .5 : 1); s.connect(g); if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan * .7; g.connect(p); p.connect(sfx); } else g.connect(sfx); s.start(); },
  savas(a) { if (savK) { const t = ac.currentTime; savK.gain.setTargetAtTime(a ? .85 : 0, t, a ? .5 : 1.4); muzK.gain.setTargetAtTime(a ? .55 : .9, t, 1); } },
  sus(a) { if (ac) a ? ac.suspend() : ac.resume(); },
};
