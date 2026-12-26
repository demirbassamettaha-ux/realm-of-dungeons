// Parça üretici: node araclar/ciz/uret.cjs <ham klasör> [ad,ad|grup]   Sonra: python3 araclar/ciz/paketle.py <ham klasör>
// Şekiller karakter.cjs, nesne.cjs; ışık ve malzeme ortak.glsl. Çizim 4 piksel/birim, paketle.py yarıya indirir.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{createHash}=require('crypto');const[,,out,sec]=process.argv;
const P={...require('./karakter.cjs'),...require('./nesne.cjs')},ort=fs.readFileSync(path.join(__dirname,'ortak.glsl'),'utf8');
const L=Object.entries(P).filter(([a,q])=>!sec||sec.split(',').some(s=>s==a||s==q.g));fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const is=async()=>{const p=await b.newPage();p.on('console',m=>/Driver|GPU stall/.test(m.text())||console.log(m.text()));p.on('pageerror',e=>console.log('HATA',e.message));await p.setContent('<canvas id=c></canvas>');
 await p.evaluate(()=>{const g=window.g=document.getElementById('c').getContext('webgl2');window.sh=(t,s)=>{const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(window.ad+' '+g.getShaderInfoLog(h));return h}});
 for(;;){const x=L.shift();if(!x)break;const[ad,q]=x,k=q.k,z=(q.z||2)*2,W=Math.round((k[2]-k[0])*z),H=Math.round((k[3]-k[1])*z),t0=Date.now();
  const src=ort.replace('//HARITA',(q.pis?'#define PISIR\n':'')+(q.on||'')+'\nvoid sekil(vec3 p){'+q.s.replace(/(,\s*-?\d+)(?=\s*[,)])/g,'$1.')+'}'),iz=createHash('sha1').update(src+JSON.stringify([k,z,q.a,q.d])).digest('hex');
  if(fs.existsSync(`${out}/${ad}.json`)&&JSON.parse(fs.readFileSync(`${out}/${ad}.json`)).iz==iz)continue;// değişmeyen yeniden çizilmez
  const D=await p.evaluate(async({ad,src,k,W,H,a,d})=>{window.ad=ad;const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,src));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(ad+g.getProgramInfoLog(p));g.useProgram(p);const u=n=>g.getUniformLocation(p,n);
   const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);const T=[0,1,2].map(i=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,W,H);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0+i,g.TEXTURE_2D,t,0);return t});g.drawBuffers([0,1,2].map(i=>g.COLOR_ATTACHMENT0+i));
   g.viewport(0,0,W,H);g.uniform4f(u('uK'),...k);g.uniform2f(u('uR'),W,H);g.uniform3f(u('uA'),...a);g.uniform1f(u('uD'),d);
   g.enable(g.SCISSOR_TEST);for(let y=0;y<H;y+=64){g.scissor(0,y,W,64);g.drawArrays(g.TRIANGLES,0,3);g.finish()}g.disable(g.SCISSOR_TEST);
   const R=[];for(let i=0;i<3;i++){g.readBuffer(g.COLOR_ATTACHMENT0+i);const B=new Uint8Array(W*H*4);g.readPixels(0,0,W,H,g.RGBA,g.UNSIGNED_BYTE,B);R.push(await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(new Blob([B]))}))}
   T.forEach(t=>g.deleteTexture(t));g.deleteFramebuffer(f);g.deleteProgram(p);return R},{ad,src,k,W,H,a:q.a||[0,0,0],d:q.d||150}).catch(e=>(console.log('HATA',e.message.slice(0,600)),null));
  if(!D)continue;fs.writeFileSync(`${out}/${ad}.raw`,Buffer.concat(D.map(d=>Buffer.from(d,'base64'))));fs.writeFileSync(`${out}/${ad}.json`,JSON.stringify({W,H,k,z:q.z||2,g:q.g,pis:!!q.pis,dos:q.dos||0,kon:q.kon,tek:q.tek||0,d:q.d||150,iz}));console.log(ad,W+'x'+H,((Date.now()-t0)/1000).toFixed(1)+'sn')}
 await p.close()};await Promise.all([is(),is()]);await b.close()})();
