/* ÇİZİCİ (WebGL2): bütün sahne dörtgen yığınlarıyla çizilir, doku ya da karışım değişmedikçe tek çağrıda gider.
   Düz yığın: arka plan, zemin, nesne, efekt. Işıklı yığın: karakter parçaları; her parçanın kabartması çizim anında ışık alır.
   Işık haritası: küçük bir tuvale çizilir, sahnenin üstüne çarpılır (sahneyi geri okumaz, telefonda ucuzdur). */
const VS = `#version 300 es
in vec2 p;in vec2 t;in vec4 r;in vec4 e;uniform vec4 k;out vec2 v;out lowp vec4 c;out lowp vec4 x;
void main(){v=t;c=r;x=e;gl_Position=vec4(p*k.xy+k.zw,0.,1.);}`;
const FS = `#version 300 es
precision mediump float;in vec2 v;in lowp vec4 c;in lowp vec4 x;uniform sampler2D s;out vec4 o;
void main(){vec4 a=texture(s,v);o=vec4(mix(a.rgb,x.rgb*a.a,x.a)*c.rgb,a.a*c.a);}`;
// r: ortam rengi + saydamlık · e: vuruş parlaması · n: parçanın dönüşü (cos,sin, yön) · l: yerel ışık yönü · m: yerel ışık rengi
const VI = `#version 300 es
in vec2 p;in vec2 t;in vec4 r;in vec4 e;in vec3 n;in vec2 l;in vec4 m;uniform vec4 k;out vec2 v;out lowp vec4 c;out lowp vec4 x;out mediump vec3 w;out mediump vec2 d;out lowp vec3 y;
void main(){v=t;c=r;x=e;w=n;d=l;y=m.rgb;gl_Position=vec4(p*k.xy+k.zw,0.,1.);}`;
const FI = `#version 300 es
precision mediump float;in vec2 v;in lowp vec4 c;in lowp vec4 x;in mediump vec3 w;in mediump vec2 d;in lowp vec3 y;uniform sampler2D s,h;uniform vec3 ay,ar;out vec4 o;
void main(){vec4 a=texture(s,v);if(a.a<.004)discard;vec3 q=texture(h,v).rgb;
 vec2 g=q.rg*2.-1.;float z=sqrt(max(.05,1.-dot(g,g)));g.x*=w.z;g=vec2(g.x*w.x-g.y*w.y,g.x*w.y+g.y*w.x);
 float is=smoothstep(.62,.9,q.b),pr=min(q.b*2.,1.)*(1.-is);
 float A=max(0.,g.x*-.42+g.y*.74+z*.52);A=A*.55+smoothstep(.45,.95,A)*.6;float B=max(0.,g.x*d.x+g.y*d.y+z*.38);
 vec3 L=c.rgb+ay*A+y*(B*1.25);float R=(1.-z)*(1.-z);
 vec3 f=a.rgb*L*(1.+pr*.25);f+=a.a*pr*(ay*.75*smoothstep(.72,.97,A)+y*smoothstep(.66,1.,B)*.55);f+=a.a*ar*R*max(0.,g.x*.8+g.y*.45);f+=a.a*y*R*B*.7;
 f=mix(f,a.rgb*1.25,is);f=mix(f,x.rgb*a.a,x.a);o=vec4(f*c.a,a.a*c.a);}`;
const V = 6144;

export function cizici(tuval) {
  const g = tuval.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!g) return null;
  tuval.addEventListener('webglcontextlost', e => e.preventDefault());
  tuval.addEventListener('webglcontextrestored', () => location.reload());
  const prog = (v, f, ad) => {
    const p = g.createProgram();
    for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(h)); g.attachShader(p, h); }
    ad.forEach((a, i) => g.bindAttribLocation(p, i, a)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) console.error(g.getProgramInfoLog(p));
    return { p, u: n => g.getUniformLocation(p, n) };
  };
  const P0 = prog(VS, FS, ['p', 't', 'r', 'e']), P1 = prog(VI, FI, ['p', 't', 'r', 'e', 'n', 'l', 'm']);
  const u0 = P0.u('k'), u1 = P1.u('k'), uay = P1.u('ay'), uar = P1.u('ar');
  g.useProgram(P1.p); g.uniform1i(P1.u('s'), 0); g.uniform1i(P1.u('h'), 1);
  // dizin tamponu ortak: her dörtgen 4 köşe
  const ix = new Uint16Array(V / 4 * 6); for (let i = 0, j = 0; i < V; i += 4) { ix[j++] = i; ix[j++] = i + 1; ix[j++] = i + 2; ix[j++] = i; ix[j++] = i + 2; ix[j++] = i + 3; }
  const ib = g.createBuffer(); g.bindVertexArray(null); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW);
  const SZ = [6, 12]; // köşe başına 4 baytlık sayı
  const F = [new Float32Array(V * 6), new Float32Array(V * 12)], U = F.map(f => new Uint32Array(f.buffer));
  // her yığın türü için dönen tamponlar: ekran kartı hâlâ okurken üstüne yazılmaz
  const havuz = [0, 1].map(t => Array.from({ length: t ? 6 : 24 }, () => {
    const va = g.createVertexArray(), vb = g.createBuffer(); g.bindVertexArray(va); g.bindBuffer(g.ARRAY_BUFFER, vb); g.bufferData(g.ARRAY_BUFFER, F[t].byteLength / (t ? 3 : 4), g.DYNAMIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib);
    const L = t ? [[2, g.FLOAT, 0], [2, g.FLOAT, 8], [4, g.UNSIGNED_BYTE, 16], [4, g.UNSIGNED_BYTE, 20], [3, g.FLOAT, 24], [2, g.FLOAT, 36], [4, g.UNSIGNED_BYTE, 44]] : [[2, g.FLOAT, 0], [2, g.FLOAT, 8], [4, g.UNSIGNED_BYTE, 16], [4, g.UNSIGNED_BYTE, 20]];
    L.forEach(([n, ty, o], i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, ty, ty != g.FLOAT, SZ[t] * 4, o); });
    g.bindVertexArray(null); return { va, vb };
  })), sira = [0, 0];
  const UST = [V / 4, V / 3 >> 2 << 2]; // tampon başına en çok köşe
  let tur = 0, n = 0, doku = null, kar = 0, K = [1, 1, 0, 0], cag = 0;
  const KAR = [() => g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA), () => g.blendFunc(g.DST_COLOR, g.SRC_COLOR)];
  g.enable(g.BLEND); g.disable(g.DEPTH_TEST);

  function yolla() {
    if (!n) return;
    const h = havuz[tur][sira[tur] = (sira[tur] + 1) % havuz[tur].length], P = tur ? P1 : P0;
    g.bindBuffer(g.ARRAY_BUFFER, h.vb); g.bufferSubData(g.ARRAY_BUFFER, 0, F[tur], 0, n * SZ[tur]);
    g.useProgram(P.p); g.uniform4f(tur ? u1 : u0, ...K); KAR[kar]();
    if (tur) { g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, doku.n); g.activeTexture(g.TEXTURE0); }
    g.bindTexture(g.TEXTURE_2D, doku.t); g.bindVertexArray(h.va); g.drawElements(g.TRIANGLES, n / 4 * 6, g.UNSIGNED_SHORT, 0); g.bindVertexArray(null); n = 0; cag++;
  }
  const hazir = (t, d, q) => { if (t != tur || d != doku || n + 4 > UST[t]) { yolla(); tur = t; doku = d; } };
  const pak = (r, gg, b, a) => ((r < 0 ? 0 : r > 1 ? 255 : r * 255 | 0) | (gg < 0 ? 0 : gg > 1 ? 255 : gg * 255 | 0) << 8 | (b < 0 ? 0 : b > 1 ? 255 : b * 255 | 0) << 16 | (a < 0 ? 0 : a > 1 ? 255 : a * 255 | 0) << 24) >>> 0;
  const kose = (x, y, u, v, c, e) => { const o = n * 6, f = F[0], z = U[0]; f[o] = x; f[o + 1] = y; f[o + 2] = u; f[o + 3] = v; z[o + 4] = c; z[o + 5] = e; n++; };
  const Z = {
    g, pak, yolla,
    get cagri() { return cag; }, sifirla() { cag = 0; },
    doku(src, { tekrar = 0, mip = 0, duz = 0 } = {}) {
      const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !duz);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); if (mip) g.generateMipmap(g.TEXTURE_2D);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
      for (const w of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, w, tekrar ? g.REPEAT : g.CLAMP_TO_EDGE);
      return { t, w: src.width, h: src.height };
    },
    sil(d) { g.deleteTexture(d.t); if (d.n) g.deleteTexture(d.n); },
    // kamera: dünya (y yukarı) → ekran. x,y sol alt köşe; en,boy görünen dünya
    kamera(x, y, en, boy) { yolla(); K = [2 / en, 2 / boy, -1 - 2 * x / en, -1 - 2 * y / boy]; },
    karisim(k) { if (k != kar) { yolla(); kar = k; } },
    // serbest dörtgen: köşeler sırayla (x,y,u,v), renkler alfayla çarpılı paket
    dort(d, x0, y0, u0, v0, c0, x1, y1, u1, v1, c1, x2, y2, u2, v2, c2, x3, y3, u3, v3, c3, e = 0) { hazir(0, d); kose(x0, y0, u0, v0, c0, e); kose(x1, y1, u1, v1, c1, e); kose(x2, y2, u2, v2, c2, e); kose(x3, y3, u3, v3, c3, e); },
    kutu(d, x, y, w, h, u0, v0, u1, v1, c, e = 0) { hazir(0, d); kose(x, y, u0, v0, c, e); kose(x + w, y, u1, v0, c, e); kose(x + w, y + h, u1, v1, c, e); kose(x, y + h, u0, v1, c, e); },
    // atlas parçası: (x,y) eklem yeri, a dönüş, s ölçek, yon 1/-1
    parca(p, x, y, a, sx, sy, c, e = 0) {
      hazir(0, p.d); const k = Math.cos(a), s = Math.sin(a), X0 = p.x0 * sx, X1 = p.x1 * sx, Y0 = p.y0 * sy, Y1 = p.y1 * sy;
      kose(x + X0 * k - Y0 * s, y + X0 * s + Y0 * k, p.u0, p.v1, c, e); kose(x + X1 * k - Y0 * s, y + X1 * s + Y0 * k, p.u1, p.v1, c, e);
      kose(x + X1 * k - Y1 * s, y + X1 * s + Y1 * k, p.u1, p.v0, c, e); kose(x + X0 * k - Y1 * s, y + X0 * s + Y1 * k, p.u0, p.v0, c, e);
    },
    // ışıklı parça: dönüşüm matrisi (a,b,c,d,e,f), ışık: {c ortam paketi, lx,ly yön, m renk paketi}
    isikli(p, a, b, c, d, e, f, yon, I, parla, saydam) {
      hazir(1, p.d); const cc = saydam, r = Math.hypot(a, b) || 1, co = a / r * yon, si = b / r * yon, Fk = F[1], Uk = U[1];
      for (let i = 0; i < 4; i++) {
        const X = i == 0 || i == 3 ? p.x0 : p.x1, Y = i < 2 ? p.y0 : p.y1, o = n * 12;
        Fk[o] = a * X + c * Y + e; Fk[o + 1] = b * X + d * Y + f; Fk[o + 2] = i == 0 || i == 3 ? p.u0 : p.u1; Fk[o + 3] = i < 2 ? p.v1 : p.v0; Uk[o + 4] = cc; Uk[o + 5] = parla;
        Fk[o + 6] = co; Fk[o + 7] = si; Fk[o + 8] = yon; Fk[o + 9] = I.lx; Fk[o + 10] = I.ly; Uk[o + 11] = I.m; n++;
      }
    },
    isikli4(d, V4, co, si, yon, I, c, parla) { // bükülen parça (pelerin): V4 = [x,y,u,v]*4
      hazir(1, d); const Fk = F[1], Uk = U[1]; for (let i = 0; i < 16; i += 4) { const o = n * 12; Fk[o] = V4[i]; Fk[o + 1] = V4[i + 1]; Fk[o + 2] = V4[i + 2]; Fk[o + 3] = V4[i + 3]; Uk[o + 4] = c; Uk[o + 5] = parla; Fk[o + 6] = co; Fk[o + 7] = si; Fk[o + 8] = yon; Fk[o + 9] = I.lx; Fk[o + 10] = I.ly; Uk[o + 11] = I.m; n++; }
    },
    ayIsigi(a, r) { yolla(); g.useProgram(P1.p); g.uniform3f(uay, ...a); g.uniform3f(uar, ...r); },
    hedef(w, h) { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, w, h); for (const [a, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, v); const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.bindFramebuffer(g.FRAMEBUFFER, null); return { t, f, w, h }; },
    gir2() { yolla(); g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, tuval.width, tuval.height); },
    gir(q, r = 0, gg = 0, b = 0) { yolla(); g.bindFramebuffer(g.FRAMEBUFFER, q ? q.f : null); g.viewport(0, 0, q ? q.w : tuval.width, q ? q.h : tuval.height); g.clearColor(r, gg, b, 1); g.clear(g.COLOR_BUFFER_BIT); },
  };
  return Z;
}
