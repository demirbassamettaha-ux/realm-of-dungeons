/* Parçacıklar, hasar yazıları, kılıç izleri. Rastgelelik burada serbesttir, oynanışı etkilemez. */
const { random, PI, cos, sin, max, min } = Math, ara = (a, b) => a + (b - a) * random();
export function efektDokusu(duman) { // küçük efektler tek dokuda
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d'); const D = {}, yer = (ad, X, Y, w, h) => D[ad] = { u0: (X + 1) / 512, v0: (Y + 1) / 512, u1: (X + w - 1) / 512, v1: (Y + h - 1) / 512 };
  const par = (X, Y, r, L) => { const q = x.createRadialGradient(X, Y, 0, X, Y, r); L.forEach(([t, a]) => q.addColorStop(t, `rgba(255,255,255,${a})`)); x.fillStyle = q; x.fillRect(X - r, Y - r, r * 2, r * 2); };
  par(128, 128, 126, [[0, 1], [.18, .62], [.42, .26], [.7, .07], [1, 0]]); yer('isik', 0, 0, 256, 256);
  par(288, 32, 30, [[0, 1], [.35, .95], [.6, .4], [1, 0]]); yer('nokta', 256, 0, 64, 64);
  x.fillStyle = '#fff'; x.fillRect(324, 4, 24, 24); D.beyaz = { u0: 332 / 512, v0: 12 / 512, u1: 340 / 512, v1: 20 / 512 };
  { const q = x.createLinearGradient(256, 0, 384, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.75, 'rgba(255,255,255,.9)'); q.addColorStop(1, 'rgba(255,255,255,1)'); x.fillStyle = q; x.beginPath(); x.moveTo(258, 80); x.quadraticCurveTo(350, 70, 382, 80); x.quadraticCurveTo(350, 90, 258, 80); x.fill(); yer('kivilcim', 256, 68, 128, 24); }
  { x.save(); x.translate(448, 64); for (let i = 0; i < 8; i++) { x.rotate(PI / 4); const u = i % 2 ? 60 : 34, q = x.createLinearGradient(0, 0, u, 0); q.addColorStop(0, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.beginPath(); x.moveTo(0, -7); x.lineTo(u, 0); x.lineTo(0, 7); x.fill(); } x.restore(); yer('yildiz', 384, 0, 128, 128); }
  { x.lineWidth = 9; const q = x.createRadialGradient(320, 192, 40, 320, 192, 62); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.75, 'rgba(255,255,255,.9)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.beginPath(); x.arc(320, 192, 63, 0, 7); x.fill(); yer('halka', 256, 128, 128, 128); }
  // iz: v boyunca ağızdan sırta, u boyunca yeniden eskiye
  { const q = x.createImageData(128, 64); for (let j = 0; j < 64; j++) for (let i = 0; i < 128; i++) { const v = j / 63, u = i / 127, e = Math.pow(v, 1.5) * (.82 + .18 * sin(v * 34 + u * 4)) + Math.pow(max(0, 1 - Math.abs(v - .92) / .08), 1.2) * .7, a = min(1, e) * Math.pow(1 - u, .85) * min(1, (1 - v) * 24), o = (j * 128 + i) * 4; q.data[o] = q.data[o + 1] = q.data[o + 2] = 255; q.data[o + 3] = a * 255; } x.putImageData(q, 384, 128); yer('iz', 384, 128, 128, 64); }
  // taş/kemik kırığı, yaprak
  x.fillStyle = '#ddd'; x.beginPath(); x.moveTo(390, 200); x.lineTo(412, 196); x.lineTo(420, 214); x.lineTo(402, 226); x.lineTo(388, 216); x.fill(); x.fillStyle = '#8a8a8a'; x.beginPath(); x.moveTo(388, 216); x.lineTo(404, 212); x.lineTo(420, 214); x.lineTo(402, 226); x.fill(); yer('kirik', 384, 194, 40, 36);
  x.fillStyle = '#fff'; x.beginPath(); x.moveTo(430, 212); x.quadraticCurveTo(450, 194, 474, 212); x.quadraticCurveTo(450, 228, 430, 212); x.fill(); yer('yaprak', 428, 196, 48, 32);
  x.drawImage(duman, 0, 256); yer('duman0', 0, 256, 128, 128); yer('duman1', 128, 256, 128, 128);
  return { c, D };
}
export function yaziDokusu() { // hasar sayıları ve kısa sözler
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'), G = {}; x.font = '700 56px "Grenze Gotisch"'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; let X = 6, Y = 58;
  const yaz = (s, k = s) => { const w = Math.ceil(x.measureText(s).width) + 14; if (X + w > 506) { X = 6; Y += 66; } x.lineWidth = 9; x.strokeStyle = '#120c10'; x.strokeText(s, X + 6, Y); const q = x.createLinearGradient(0, Y - 40, 0, Y + 6); q.addColorStop(0, '#fff'); q.addColorStop(1, '#c9c2b8'); x.fillStyle = q; x.fillText(s, X + 6, Y); G[k] = { u0: X / 512, u1: (X + w) / 512, v0: (Y - 52) / 256, v1: (Y + 12) / 256, w }; X += w + 4; };
  for (const s of '0123456789!+') yaz(s); x.font = '700 44px "Grenze Gotisch"'; for (const s of ['Savuşturma!', 'Blok', 'Kalkan kırıldı', 'Küre dağıldı', 'Sersem']) yaz(s); return { c, G };
}
export class Efekt {
  constructor(Z, dk, D, yz, G) { Object.assign(this, { Z, dk, D, yz, G }); this.L = []; this.Y = []; this.enCok = 260; }
  ekle(o) { if (this.L.length >= this.enCok) this.L.shift(); o.t = 0; this.L.push(o); return o; }
  // t türü, n sayı, saçılma
  kivilcim(x, y, yon, n, r = [1, .75, .4], h = 1) { for (let i = 0; i < n; i++) { const a = ara(-1.1, 1.1) + (yon < 0 ? PI : 0), v = ara(180, 720) * h; this.ekle({ d: 'kivilcim', x, y, vx: cos(a) * v, vy: sin(a) * v + 90, g: 900, s: ara(.16, .42), b0: ara(22, 46), b1: 6, ince: ara(.10, .17), yonlu: 1, r, ek: 1, sur: 2.2 }); } }
  duman(x, y, n, o = {}) { for (let i = 0; i < n; i++) this.ekle({ d: random() < .5 ? 'duman0' : 'duman1', x: x + ara(-1, 1) * (o.en || 14), y: y + ara(0, 8), vx: (o.vx || 0) + ara(-60, 60), vy: ara(10, 70) * (o.yuk || 1), g: -20, s: ara(.4, .85), b0: ara(14, 24) * (o.b || 1), b1: ara(38, 64) * (o.b || 1), a: ara(0, 6), va: ara(-1.5, 1.5), r: o.r || [.34, .31, .36], say: o.say || .5, sur: 2.4 }); }
  kirik(x, y, n, yon, r, h = 1) { for (let i = 0; i < n; i++) this.ekle({ d: 'kirik', x: x + ara(-12, 12), y: y + ara(-14, 14), vx: yon * ara(40, 330) * h + ara(-90, 90), vy: ara(120, 520) * h, g: 1500, s: ara(.6, 1.1), b0: ara(6, 15), b1: 5, a: ara(0, 6), va: ara(-14, 14), r, say: 1, zem: 1, son: .8 }); }
  parla(x, y, b, r, s = .12, d = 'isik') { this.ekle({ d, x, y, vx: 0, vy: 0, g: 0, s, b0: b, b1: b * 1.25, a: d == 'yildiz' ? ara(0, 1) : 0, va: 0, r, ek: 1, say: 1 }); }
  halka(x, y, b, r, s = .3, bas = 1) { this.ekle({ d: 'halka', x, y, vx: 0, vy: 0, g: 0, s, b0: b * .2, b1: b, bas, r, ek: 1, say: .9 }); }
  yaz(x, y, s, r, b = 1) { if (this.Y.length > 16) this.Y.shift(); this.Y.push({ x: x + ara(-10, 10), y, s: String(s), r, b, t: 0, vx: ara(-26, 26) }); }
  guncelle(dt, yer) {
    const L = this.L; for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; p.t += dt; if (p.t >= p.s) { L[i] = L[L.length - 1]; L.pop(); continue; } p.vy -= p.g * dt; if (p.sur) { const k = max(0, 1 - p.sur * dt); p.vx *= k; p.vy *= k; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.va) p.a += p.va * dt; if (p.zem && p.vy < 0) { const y = yer(p.x) + 3; if (p.y < y) { p.y = y; p.vy *= -.35; p.vx *= .55; p.va *= .4; } } }
    for (let i = this.Y.length - 1; i >= 0; i--) { const y = this.Y[i]; y.t += dt; if (y.t > .95) this.Y.splice(i, 1); }
  }
  dort(q, x, y, w, h, a, c, e = 0) { const k = cos(a), s = sin(a), X = w / 2, Y = h / 2; this.Z.dort(this.dk, x - X * k + Y * s, y - X * s - Y * k, q.u0, q.v1, c, x + X * k + Y * s, y + X * s - Y * k, q.u1, q.v1, c, x + X * k - Y * s, y + X * s + Y * k, q.u1, q.v0, c, x - X * k - Y * s, y - X * s + Y * k, q.u0, q.v0, c, e); }
  ciz(x0, x1) {
    const { Z, D } = this; for (const p of this.L) { if (p.x < x0 - 80 || p.x > x1 + 80) continue; const u = p.t / p.s, b = p.b0 + (p.b1 - p.b0) * (p.bas ? 1 - (1 - u) ** 3 : u), al = (p.say ?? 1) * (u > (p.son || 0) ? 1 - (u - (p.son || 0)) / (1 - (p.son || 0)) : 1); let w = b, h = b, a = p.a || 0; if (p.yonlu) { a = Math.atan2(p.vy, p.vx); w = b * (1 - u * .5); h = b * p.ince * 1.6; } else if (p.d == 'halka') h = b * p.bas; const r = p.r; this.dort(D[p.d], p.x, p.y, w, h, a, Z.pak(r[0] * al, r[1] * al, r[2] * al, p.ek ? 0 : al)); }
  }
  yazilar() {
    const { Z, G } = this; for (const y of this.Y) { const u = y.t / .95, b = y.b * .5 * (u < .12 ? .6 + u / .12 * .75 : max(1, 1.35 - (u - .12) * 3)), al = u > .65 ? 1 - (u - .65) / .35 : 1, L = G[y.s] ? [G[y.s]] : [...y.s].map(q => G[q]); let w = 0; for (const q of L) w += (q.w - 13) * b; let X = y.x + y.vx * y.t - w / 2; const Y = y.y + 62 * (1 - (1 - min(1, u * 1.6)) ** 2), c = Z.pak(y.r[0] * al, y.r[1] * al, y.r[2] * al, al); for (const q of L) { Z.kutu(this.yz, X - 7 * b, Y - 12 * b, q.w * b, 64 * b, q.u0, q.v1, q.u1, q.v0, c); X += (q.w - 13) * b; } }
  }
  // kılıç izi: [[sırt x,y, uç x,y, yaş]...]
  iz(L, r, guc = 1) { const { Z, D } = this, q = D.iz, n = L.length; if (n < 2) return; let top = 0; for (let i = 1; i < n; i++) top += Math.hypot(L[i][2] - L[i - 1][2], L[i][3] - L[i - 1][3]); if (top < 40) return; let yol = 0; for (let i = 1; i < n; i++) { const a = L[i - 1], b = L[i], u0 = 1 - yol / top, u1 = 1 - (yol += Math.hypot(b[2] - a[2], b[3] - a[3])) / top,  k = q.u1 - q.u0, f = p => Math.pow(max(0, 1 - p[4] / .17), .7) * guc, c = p => { const e = f(p); return Z.pak(r[0] * e, r[1] * e, r[2] * e, .25 * e); }, ca = c(a), cb = c(b), U0 = q.u0 + k * u0, U1 = q.u0 + k * u1; Z.dort(this.dk, a[0], a[1], U0, q.v0, ca, a[2], a[3], U0, q.v1, ca, b[2], b[3], U1, q.v1, cb, b[0], b[1], U1, q.v0, cb); } }
}
export { ara };
