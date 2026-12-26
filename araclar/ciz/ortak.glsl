#version 300 es
precision highp float;precision highp int;
// Birim: oyun birimi. x ileri (karakter sağa bakar), y yukarı, z izleyiciye doğru.
uniform vec4 uK;uniform vec2 uR;uniform vec3 uA;uniform float uD;
layout(location=0) out vec4 oC;layout(location=1) out vec4 oN;layout(location=2) out vec4 oD;
#define PI 3.14159265
vec2 Q;vec3 gN;
#define M(d,m) {float d_=(d);if(d_<Q.x)Q=vec2(d_,float(m));}
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float sM(float a,float b,float k){return -sm(-a,-b,k);}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float sp(vec3 p,float r){return length(p)-r;}
float el(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a<.001?-min(r.x,min(r.y,r.z)):a*(a-1.)/b;}
float cp(vec3 p,vec3 a,vec3 b,float r,float s){vec3 u=p-a,v=b-a;float h=clamp(dot(u,v)/dot(v,v),0.,1.);return (length(u-v*h)-mix(r,s,h))*.92;}
float cz(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xy),abs(p.z))-vec2(r,h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float cy(vec3 p,float r,float h,float e){return cz(p.xzy,r,h,e);}
float cx(vec3 p,float r,float h,float e){return cz(p.zyx,r,h,e);}
float tz(vec3 p,float r,float e){return length(vec2(length(p.xy)-r,p.z))-e;}
float ty(vec3 p,float r,float e){return tz(p.xzy,r,e);}
float kon(vec3 p,float a,float b,float h,float e){float t=clamp(p.y/h*.5+.5,0.,1.),r=mix(a,b,t);vec2 d=vec2((length(p.xz)-r)*.9,abs(p.y)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float h1(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float h3(vec3 g){return fract(sin(dot(g,vec3(127.1,311.7,74.7)))*43758.5453);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float r=0.;for(int k=0;k<8;k++){vec3 o=vec3(k&1,(k>>1)&1,k>>2);vec3 w=mix(1.-f,f,o);r+=h3(i+o)*w.x*w.y*w.z;}return r;}
float fb(vec3 p){return ns(p)*.5+ns(p*2.1+7.)*.27+ns(p*4.3+3.)*.15+ns(p*8.7)*.08;}
// kıvrılan dal: a'dan b'ye, c kadar bel verir
float dal(vec3 p,vec3 a,vec3 c,vec3 b,float r,float s){float d=1e3;vec3 o=a;for(int i=1;i<=5;i++){float t=float(i)/5.,k=1.-t;vec3 n=k*k*a+2.*k*t*c+t*t*b;d=min(d,cp(p,o,n,mix(r,s,t-.2),mix(r,s,t)));o=n;}return d;}
//HARITA
vec3 yer(vec3 p){p.yz*=r2(-uA.y);p.xz*=r2(-uA.x);p.xy*=r2(-uA.z);return p;}
vec2 map(vec3 p){Q=vec2(900.,0.);sekil(yer(p));return Q;}
vec3 nrm(vec3 p){vec2 e=vec2(.16,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
// a renk, w: x metal, y parlaklık, z kendi ışığı, w aşınma
void mal(int m,vec3 q,out vec3 a,out vec4 w){float f=fb(q*.11),g=fb(q*.45),c=smoothstep(.52,.72,fb(q*vec3(.9,.16,.9)));a=vec3(.5);w=vec4(0,.2,0,.4);
 if(m==1){a=mix(vec3(.40,.45,.54),vec3(.27,.30,.38),f*1.2);a=mix(a,a*.72,c*.5);w=vec4(.9,.8,0,.9);}// çelik
 else if(m==2){a=mix(vec3(.80,.56,.22),vec3(.44,.26,.10),f*1.2);w=vec4(.9,.8,0,.9);}// pirinç
 else if(m==3){a=mix(vec3(.34,.20,.13),vec3(.19,.11,.08),g*1.2);w=vec4(0,.35,0,.6);}// deri
 else if(m==4){a=mix(vec3(.62,.10,.10),vec3(.33,.04,.07),fb(q*vec3(.5,.07,.5))*1.25);w=vec4(0,.12,0,.3);}// kızıl kumaş
 else if(m==5){a=mix(vec3(.19,.20,.26),vec3(.11,.11,.15),f*1.2);w=vec4(.8,.7,0,1.);}// kara demir
 else if(m==6){a=mix(vec3(.86,.79,.62),vec3(.55,.45,.32),smoothstep(.25,.8,g*.6+f*.5));a=mix(a,vec3(.33,.25,.19),smoothstep(.62,.74,g)*.7);w=vec4(0,.3,0,.35);}// kemik
 else if(m==7){a=vec3(1.,.62,.20);w=vec4(0,0,1,0);}// kor göz
 else if(m==8){a=mix(vec3(.43,.45,.42),vec3(.27,.23,.31),smoothstep(.25,.75,f*.7+g*.4));a=mix(a,vec3(.44,.20,.22),smoothstep(.6,.75,fb(q*.2+9.))*.5);w=vec4(0,.45,0,.3);}// gulyabani derisi
 else if(m==9){float t=fb(vec3(q.x*.05,q.y*.6,q.z*.6));a=mix(vec3(.42,.28,.18),vec3(.19,.12,.09),smoothstep(.25,.75,t));w=vec4(0,.15,0,.7);}// yatay tahta
 else if(m==10){a=mix(vec3(.46,.47,.52),vec3(.27,.28,.34),smoothstep(.2,.8,f*.6+g*.5));a=mix(a,vec3(.26,.33,.22),smoothstep(.55,.7,fb(q*.06+4.))*.55);
  a=mix(a,mix(vec3(.27,.37,.19),vec3(.13,.19,.12),g),smoothstep(.45,.85,gN.y+(fb(q*.13+2.)-.5)*1.3)*.85);w=vec4(0,.12,0,.8);}// taş
 else if(m==11){a=mix(vec3(.30,.25,.24),vec3(.12,.09,.10),g*1.3);w=vec4(0,.7,0,.9);}// boynuz, tırnak
 else if(m==12){float t=fb(vec3(q.x*.55,q.y*.14,q.z*.55));a=mix(vec3(.30,.25,.27),vec3(.10,.08,.10),smoothstep(.25,.7,t));w=vec4(0,.2,0,.8);}// yele
 else if(m==13){a=mix(vec3(.30,.39,.21),vec3(.13,.19,.13),smoothstep(.2,.8,g));w=vec4(0,.1,0,.6);}// yosun
 else if(m==14){float t=smoothstep(.3,.7,fb(q*.3));a=mix(vec3(1.,.36,.07),vec3(1.,.80,.36),t);w=vec4(0,0,1,0);}// kor
 else if(m==15){a=vec3(.035,.03,.045);w=vec4(0,.05,0,0);}// delik
 else if(m==16){a=mix(vec3(.45,.29,.19),vec3(.27,.23,.24),smoothstep(.35,.62,g));w=vec4(.55,.45,0,1.);}// paslı demir
 else if(m==17){float t=fb(vec3(q.x*.5,q.y*.06,q.z*.5));a=mix(vec3(.31,.25,.24),vec3(.13,.10,.12),smoothstep(.25,.75,t));w=vec4(0,.12,0,.6);}// ağaç kabuğu
 else if(m==18){a=mix(vec3(.55,.50,.42),vec3(.30,.26,.24),fb(q*vec3(.4,.08,.4))*1.2);w=vec4(0,.1,0,.4);}// eski bez
 else if(m==19){a=mix(vec3(.30,.24,.20),vec3(.16,.12,.12),g*1.2);w=vec4(0,.05,0,.3);}// toprak
 else if(m==20){a=vec3(.62,.80,.86);w=vec4(0,0,1,0);}// soluk göz
 else if(m==21){a=mix(vec3(.72,.77,.86),vec3(.52,.57,.68),fb(q*vec3(.7,.05,.7))*1.1);w=vec4(1,1,0,1.);}// kılıç çeliği
 else if(m==22){a=mix(vec3(.60,.20,.13),vec3(.86,.70,.55),smoothstep(.8,.9,ns(q*.7)));w=vec4(0,.5,0,.2);}// mantar
}
float ort(vec3 r){float y=r.y-r.x*.25;float c=mix(.10,.42,smoothstep(-.95,-.3,y));c=mix(c,.24,smoothstep(-.3,-.05,y));c=mix(c,.95,smoothstep(.1,.55,y));return mix(c,.62,smoothstep(.75,1.,y));}
void main(){vec2 uv=mix(uK.xy,uK.zw,gl_FragCoord.xy/uR);vec3 ro=vec3(uv,uD),rd=vec3(0,0,-1);float t=0.;vec2 h;bool v=false;
 for(int i=0;i<220;i++){h=map(ro+rd*t);if(h.x<.03){v=true;break;}t+=h.x*.78;if(t>uD*2.)break;}
 if(!v){oC=vec4(0);oN=vec4(.5,.5,0,0);oD=vec4(0);return;}
 vec3 p=ro+rd*t,n=nrm(p),q=yer(p),a;vec4 w;int m=int(h.y+.5);gN=n;mal(m,q,a,w);
 float ao=0.,k=1.;for(int i=1;i<6;i++){float e=float(i)*1.7;ao+=max(0.,e-map(p+n*e).x)*k;k*=.72;}ao=clamp(1.-ao*.075,0.,1.);
 float kv=clamp((map(p-n*1.1).x+1.1)/1.1,0.,1.),cu=clamp((1.4-map(p+n*1.4).x)/1.4,0.,1.);
 float fr=fb(q*.8);kv=smoothstep(.10,.55,kv+(fr-.5)*.35);
 a*=.86+.28*fb(q*.05+20.);
 vec3 kenar=mix(a*1.75+.05,vec3(.75,.78,.84),w.x*.35);a=mix(a,kenar,kv*w.w*.62*(1.-w.z));a*=mix(1.,.45,smoothstep(.12,.7,cu)*(1.-w.z));
#ifdef PISIR
 // sabit nesneler: ay ışığı resme işlenir
 vec3 L=normalize(vec3(-.42,.72,.56));float df=dot(n,L),sh=1.,s=1.2;for(int i=0;i<28;i++){float e=map(p+n*.4+L*s).x;sh=min(sh,9.*e/s);s+=clamp(e,.8,6.);if(sh<.02||s>70.)break;}sh=clamp(sh,0.,1.);
 float r=(smoothstep(-.3,.25,df)*.45+smoothstep(.2,.85,df)*.55)*mix(.38,1.,sh);
 vec3 c=a*mix(vec3(.36,.36,.56),vec3(1.10,1.13,1.22),r);vec3 rf=reflect(rd,n);
 c=mix(c,a*(ort(rf)*2.1)+vec3(.9,.95,1.)*smoothstep(.88,.98,dot(rf,L))*.4*sh,w.x*.75);
 c+=vec3(.8,.88,1.)*w.y*(1.-w.x)*smoothstep(.5,1.,dot(rf,L))*.14*sh;
 float R=pow(1.-max(0.,n.z),2.4);c+=vec3(.46,.56,.80)*R*max(0.,n.x*.75+n.y*.5)*.55;
 c*=mix(vec3(.30,.27,.42),vec3(1),ao);c=mix(c,a*1.15,w.z);
 oC=vec4(clamp(c,0.,1.),1.);
#else
 a*=mix(vec3(.42,.38,.52),vec3(1),mix(ao,1.,w.z));oC=vec4(clamp(a,0.,1.),1.);
#endif
 oN=vec4(n.xy*.5+.5,w.z>.5?1.:max(w.x*.5,w.y*.22),1.);float z=t/(uD*2.);oD=vec4(fract(z*255.),z,float(m)/40.,1.);}
