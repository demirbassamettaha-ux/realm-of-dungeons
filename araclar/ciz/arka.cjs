// Boyanmış arka planlar ve efekt resimleri: node araclar/ciz/arka.cjs <ham klasör>. Her biri vec4 ciz(vec2 p) (p piksel, y yukarı), renk alfayla çarpılı.
const {chromium}=require('playwright'),fs=require('fs');const[,,out,sec]=process.argv;
const ORT=`#version 300 es
precision highp float;uniform vec2 uR;uniform float uT;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float PX=0.;// yatay tekrar (hücre)
float n2(vec2 p,float w){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=vec2(mod(i.x,w),i.y),b=vec2(mod(i.x+1.,w),i.y);return mix(mix(h(a),h(b),f.x),mix(h(a+vec2(0,1)),h(b+vec2(0,1)),f.x),f.y);}
float fb(vec2 p,float w){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n2(p,w);p=p*2.+vec2(0,17.3);w*=2.;a*=.5;}return s;}
float rg(vec2 p,float w){float s=0.,a=.5;for(int i=0;i<6;i++){float n=1.-abs(n2(p,w)*2.-1.);s+=a*n*n;p=p*2.+vec2(0,9.7);w*=2.;a*=.5;}return s;}
`;
const A={
gok:{W:1280,H:720,s:`vec2 u=p/uR,q=(p-vec2(905,505));float r=length(q);
 vec3 c=mix(vec3(.135,.155,.25),vec3(.035,.045,.095),smoothstep(.15,1.,u.y));c=mix(c,vec3(.27,.235,.30),smoothstep(.5,.0,u.y)*.75);
 vec2 w=vec2(fb(p*.004,512.),fb(p*.004+40.,512.));float b=fb(p*vec2(.0028,.0062)+w*1.5,512.);float b2=fb(p*vec2(.0045,.011)+w*2.+9.,512.);
 c+=vec3(.62,.70,.88)*exp(-r*.0062)*.42;c+=vec3(.75,.8,.95)*exp(-r*.022)*.35;
 {vec2 g=floor(p/3.);float y=step(.9985,h(g))*smoothstep(.45,.9,u.y);c+=y*vec3(.6,.7,.9)*h(g+3.);}
 float ay=smoothstep(74.,72.4,r);vec2 m=q/74.;float kr=fb(m*3.2+7.,512.)*.6+fb(m*8.+3.,512.)*.4;vec3 ac=mix(vec3(.90,.91,.93),vec3(.56,.60,.70),smoothstep(.36,.66,kr));ac*=.72+.4*smoothstep(-1.,.8,dot(m,vec2(-.55,.6)));c=mix(c,ac,ay);
 float ul=smoothstep(.40,.72,b),e=smoothstep(.5,.72,b)-smoothstep(.62,.9,b);vec3 bc=mix(vec3(.075,.085,.145),vec3(.30,.33,.45),smoothstep(.75,.35,b2));bc+=vec3(.62,.66,.80)*exp(-r*.0075)*(.32+e*.7);c=mix(c,bc,ul*.88);
 c=mix(c,vec3(.25,.25,.34),smoothstep(.34,.02,u.y)*.75);return vec4(c,1);`},
dag:{W:2048,H:512,s:`float w=2048.;vec4 o=vec4(0);
 for(int i=0;i<3;i++){float f=float(i);float k=8.*pow(2.,f*.5+0.);k=i==0?6.:i==1?9.:16.;float y=(i==0?250.:i==1?170.:86.)+rg(vec2(p.x/w*k+0.,f*7.+1.5),k)*(i==0?250.:i==1?200.:110.)-(i==2?0.:40.);float a=smoothstep(-1.2,1.2,y-p.y);
  float d=(y-p.y);float yz=rg(vec2(p.x/w*k*4.+d*.004,p.y*.018+f*5.),k*4.);vec3 c=mix(i==0?vec3(.205,.225,.335):i==1?vec3(.145,.16,.25):vec3(.095,.105,.17),i==0?vec3(.29,.31,.43):i==1?vec3(.20,.22,.32):vec3(.13,.14,.21),smoothstep(.35,.8,yz)*exp(-d*.012));
  c=mix(c,vec3(.27,.275,.37),smoothstep(i==0?230.:i==1?150.:90.,0.,p.y)*.85);o=mix(o,vec4(c,1),a);}return vec4(o.rgb*1.,o.a);`},
sis:{W:1024,H:256,s:`float w=1024.;vec2 q=vec2(fb(vec2(p.x/w*4.,p.y*.006),4.),fb(vec2(p.x/w*4.,p.y*.006+30.),4.));float n=fb(vec2(p.x/w*5.+q.x*0.,p.y*.012+q.y*2.),5.);float u=p.y/256.;float a=smoothstep(.25,.95,n)*smoothstep(0.,.4,u)*smoothstep(1.,.35,u);return vec4(vec3(a),a);`},
alev:{W:1024,H:256,s:`float k=floor(p.x/64.)+floor((255.-p.y)/128.)*16.;vec2 u=vec2(mod(p.x,64.)/64.-.5,mod(p.y,128.)/128.);float t=k/32.;
 float a=0.;vec3 c=vec3(0);vec2 z=vec2(u.x*2.6,u.y*2.);float n1=fb(vec2(z.x*1.6+5.,z.y*1.7-t*6.+20.),512.),n2_=fb(vec2(z.x*1.6+5.,z.y*1.7-(t-1.)*6.+20.),512.);float n=mix(n1,n2_,smoothstep(0.,1.,t));
 float s=u.x+(n-.5)*.55*u.y*1.5;float en=.30*sqrt(clamp(u.y*7.+.15,0.,1.))*pow(clamp(1.-u.y*1.06,0.,1.),.62)*(1.+(n-.5)*.9);float d=(en-abs(s))/.30;d-=smoothstep(.35,1.,u.y)*(1.-n)*.75;d*=smoothstep(0.,.05,u.y)*smoothstep(.5,.40,abs(u.x));
 a=smoothstep(.02,.22,d);c=mix(vec3(.78,.13,.03),vec3(1.,.47,.07),smoothstep(.08,.42,d));c=mix(c,vec3(1.,.86,.42),smoothstep(.36,.78,d));c=mix(c,vec3(1.,.97,.82),smoothstep(.75,1.05,d));return vec4(c*a,a);`},
duman:{W:256,H:128,s:`vec2 u=vec2(mod(p.x,128.),p.y)/128.-.5;float k=floor(p.x/128.);float r=length(u);float n=fb(u*4.+k*9.+3.,512.)*.6+fb(u*9.+k*5.,512.)*.4;float a=smoothstep(.48,.12,r+(n-.5)*.42)*.95;float l=.62+.55*(u.y+.2)+.5*(n-.5);return vec4(vec3(clamp(l,0.,1.))*a,a);`},
};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('console',m=>/Driver|stall/.test(m.text())||console.log(m.text()));await p.setContent('<canvas id=c></canvas>');fs.mkdirSync(out,{recursive:true});
for(const[ad,q]of Object.entries(A)){if(sec&&!sec.split(',').includes(ad))continue;const d=await p.evaluate(({src,W,H})=>{const g=document.createElement('canvas').getContext('webgl2');const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,'#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1);}'],[g.FRAGMENT_SHADER,src]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}g.linkProgram(p);g.useProgram(p);const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,W,H);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);g.viewport(0,0,W,H);g.uniform2f(g.getUniformLocation(p,'uR'),W,H);g.drawArrays(g.TRIANGLES,0,3);const B=new Uint8Array(W*H*4);g.readPixels(0,0,W,H,g.RGBA,g.UNSIGNED_BYTE,B);let s='';for(let i=0;i<B.length;i+=32768)s+=String.fromCharCode(...B.subarray(i,i+32768));return btoa(s)},{src:ORT+'vec4 ciz(vec2 p){'+q.s+'}void main(){o=ciz(gl_FragCoord.xy);}',W:q.W,H:q.H}).catch(e=>console.log(ad,e.message.slice(0,500)));
 if(d){fs.writeFileSync(`${out}/arka_${ad}.bin`,Buffer.from(d,'base64'));fs.writeFileSync(`${out}/arka_${ad}.txt`,`${q.W} ${q.H}`)}}
await b.close()})();
