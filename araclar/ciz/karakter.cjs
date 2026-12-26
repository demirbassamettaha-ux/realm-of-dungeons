// Eklemli karakter parçaları. (0,0) eklem yeridir; k: [sol, alt, sağ, üst]; a: [dönüş, eğim, yatma]; g: atlas grubu
const Y=.5,on='';
module.exports={
// ---- Savaşçı ----
sv_kafa:{g:'kar',k:[-34,-8,30,58],a:[Y,-.06,0],s:`
 vec3 c=p-vec3(1,20,0);
 float k=el(c,vec3(18.5,20,16.5));k=sm(k,bx(c-vec3(3,-9,0),vec3(13,9.5,12.5),6.),7.);
 vec3 v=c;v.z=abs(v.z);
 float yr=bx(c-vec3(15,1.5,0),vec3(9,2.1,12.5),1.);yr=min(yr,bx(c-vec3(18,-8,0),vec3(7,9,1.5),.8));
 float m1=max(k,-yr);
 float alt=c.y+2.;
 M(m1,1);
 M(max(k+1.6,-1.),15);
 // göz parıltısı
 M(el(v-vec3(13.6,1.4,6.2),vec3(1.8,1.3,2.4)),7);
 // siperlik levhası ve pirinç kaş
 {float s=max(el(c-vec3(1.,0,0),vec3(20.6,22,18.2)),-el(c-vec3(1.,0,0),vec3(19.2,20.6,16.8)));float bant=abs(c.y-6.2-.10*abs(c.z)+max(0.,6.-abs(c.z))*-.35)-2.3;M(max(max(s,bant),-c.x-6.),2);}
 {float s=max(el(c-vec3(3,-8,0),vec3(17.6,14,15)),-el(c-vec3(3,-8,0),vec3(16.,13,13.6)));M(max(max(s,abs(c.z)-3.4),-yr-.0),1);}
 // nefes delikleri
 for(int i=0;i<3;i++){float d=sp(v-vec3(14.8-float(i)*.6,-7.-float(i)*3.6,6.2),1.15);if(-d>Q.x)Q=vec2(-d,15.);}
 // tepe sırtı
 {float d=max(tz(c-vec3(-1,0,0),19.6,2.2),-(c.y-2.));M(d,1);}
 // sorguç
 {vec3 u=c-vec3(-3,18,0);float e=1e3;for(int i=0;i<7;i++){float f=float(i),z=(h1(f)-.5)*4.;e=sm(e,dal(u,vec3(8.-f*3.,0,z*.3),vec3(-2.-f*4.,15.-f*1.2,z),vec3(-19.-f*2.2+h1(f+9.)*4.,10.-f*4.8,z*1.4),3.4,1.),2.4);}M(e+.5*sin(u.x*1.1+u.y*1.5)*.5,4);}
 // boyunluk
 M(kon(p-vec3(1,2,0),15.,11.,5.,1.2),5);
 M(ty(p-vec3(1,-2,0),14.6,1.4),2);
 // yan menteşe
 M(cz(v-vec3(1,1,16.6),3.,1.6,.8),2);`},
sv_govde:{g:'kar',k:[-28,-20,30,56],a:[Y,-.05,0],s:`
 vec3 c=p-vec3(0,31,0);vec3 z=p;z.z=abs(z.z);
 float g=el(c,vec3(18,17.5,17.5));g=sm(g,el(p-vec3(1,14,0),vec3(13,15,13)),6.);
 g=sm(g,cp(p,vec3(15,40,0),vec3(14.5,20,0),3.,2.),6.);
 g=max(g,-(cp(z,vec3(17.5,24,2.),vec3(9,14,15),.7,.7)));
 M(g,1);
 // göğüs çeliği kenarı
 {float s=max(g-1.1,-(g+1.));M(max(s,abs(p.y-15.-abs(p.z)*.35)-1.5),2);}
 // boyun
 M(ty(p-vec3(1,46.5,0),11.5,3.),1);M(ty(p-vec3(1,49,0),10.5,1.4),2);
 // çapraz kayış
 {vec3 u=z;float s=max(g-1.6,-(g+1.));float b=abs(dot(p-vec3(0,30,0),normalize(vec3(0,1,.85))))-2.4;M(max(s,b),3);}
 // arma: küçük burç
 {vec3 u=p-vec3(18.6,33,0);float a=bx(u-vec3(0,-1,0),vec3(1.8,4.2,3.4),.6);for(int i=-1;i<2;i++)a=min(a,bx(u-vec3(0,4.2,float(i)*2.7),vec3(1.8,1.6,1.),.4));a=max(a,-bx(u-vec3(2,-3,0),vec3(3,2.6,1.),.5));M(a,2);}
 // kemer
 M(cy(p-vec3(0,3.5,0),14.8,3.6,1.2),3);M(bx(p-vec3(14.2,3.5,0),vec3(1.8,4.2,4.4),1.),2);
 M(bx(p-vec3(4,-1.,15),vec3(4,5,3),1.6),3);M(bx(p-vec3(4,1.4,17.4),vec3(4.2,1.8,1.4),.8),3);
 // kat kat etek levhaları
 for(int i=0;i<3;i++){float f=float(i);float d=kon(p-vec3(0,-1.5-f*4.6,0),18.4+f*1.5,14.8+f*1.4,3.2,1.);d=max(d,-kon(p-vec3(0,-3.5-f*4.6,0),16.6+f*1.5,12.5+f*1.4,3.6,.5));M(d,i==1?5:1);}`},
sv_etek:{g:'kar',k:[-14,-40,14,6],a:[.75,0,0],s:`
 float x=p.x+sin(p.y*.22+p.z*.3)*1.6;float w=9.5+(-p.y)*.10+sin(p.y*.4)*.4;
 float alt=-33.+4.*sin(p.z*1.25)+3.*sin(p.z*.6+1.);
 float d=max(max(abs(x)-1.3,abs(p.z)-w),max(p.y-2.,alt-p.y))*.6;M(d,4);
 M(max(max(abs(x)-1.7,abs(abs(p.z)-w+1.6)-.8),max(p.y-2.,alt+3.-p.y))*.6,2);`},
sv_omuz:{g:'kar',k:[-22,-22,22,18],a:[.3,.12,0],s:`
 vec3 c=p-vec3(-1,-2,2);
 for(int i=2;i>=0;i--){float f=float(i);vec3 u=c+vec3(0,f*5.,0);u.xy*=r2(.10*f);vec3 r=vec3(16.-f*1.7,13.5-f*.5,15.-f*1.2);float d=max(el(u,r),-el(u,r-1.8));d=max(d,-(u.y+1.-f*.2));d=max(d,-(u.y+1.));M(d,1);
  M(max(max(el(u,r+.6),-el(u,r-1.9)),abs(u.y+1.)-1.1),i==1?1:2);}
 M(cp(c,vec3(-4,10,2),vec3(-8,19,3),3.2,.4),2);
 M(el(c,vec3(11,9,10)),5);`},
sv_ustkol:{g:'kar',k:[-12,-28,12,8],a:[.3,0,0],s:`
 float d=cp(p,vec3(0,0,0),vec3(0,-20,0),8.,6.6);d+=.35*sin(p.y*2.1)*sin(atan(p.z,p.x)*9.);M(d,5);
 M(ty(p-vec3(0,-14,0),6.9,1.2),3);`},
sv_altkol:{g:'kar',k:[-15,-36,16,11],a:[.3,0,0],s:`
 M(el(p-vec3(-1,0,0),vec3(8.6,8.4,8.6)),1);M(cp(p,vec3(-4,1,0),vec3(-11,4,0),4.2,.5),1);M(tz(p-vec3(-1,0,7.),4.,1.),2);
 M(kon(p-vec3(0,-10,0),6.2,9.4,8.,1.6),1);M(ty(p-vec3(0,-2.4,0),9.,1.2),2);M(ty(p-vec3(0,-17.4,0),6.6,1.3),2);
 M(max(kon(p-vec3(0,-10,0),6.9,10.,7.,.6),abs(p.z)-1.4),2);
 // yumruk
 vec3 h=p-vec3(1,-24,0);float e=bx(h,vec3(7.4,6.4,7.),3.4);M(e,3);
 for(int i=0;i<4;i++){float f=float(i);M(cp(h,vec3(5.2,4.-f*2.9,5.6),vec3(6.8,3.8-f*2.9,-3.),2.2,2.),i<1?1:1);}
 M(cp(h,vec3(-1,3,6.5),vec3(4.5,5.6,6.6),2.5,2.1),1);M(bx(h-vec3(-3.4,.5,4.6),vec3(3.6,5.2,3.),1.4),1);`},
sv_ustbacak:{g:'kar',k:[-15,-32,16,10],a:[.35,0,0],s:`
 M(cp(p,vec3(0,0,0),vec3(0,-23,0),10.5,8.2),5);
 {vec3 u=p-vec3(1,-9,1);float d=max(kon(u,11.2,12.6,10.5,2.),-kon(u,9.6,11.,12.,2.));d=max(d,-u.x*.6-u.z*.7-2.);M(d,1);M(max(max(kon(u,11.9,13.2,11.,1.),-kon(u,9.6,11.,13.,1.)),max(abs(u.y+8.8)-1.2,-u.x*.6-u.z*.7-2.)),2);}
 M(ty(p-vec3(0,-20,0),8.8,1.3),3);`},
sv_altbacak:{g:'kar',k:[-15,-33,24,12],a:[.42,0,0],s:`
 M(cp(p,vec3(0,0,0),vec3(-1,-22,0),7.4,6.),5);
 M(el(p-vec3(2.5,.5,0),vec3(8.2,9.4,8.8)),1);M(max(tz((p-vec3(3,.5,0)).zyx,6.6,1.),-p.x+4.),2);M(cp(p,vec3(9,.5,0),vec3(13.5,2,0),2.6,.5),2);
 M(kon(p-vec3(-.5,-13,0),6.9,9.,9.,2.),1);M(cp(p,vec3(7.4,-6,0),vec3(6,-21,0),1.9,1.5),1);M(ty(p-vec3(-.5,-21,0),7.3,1.3),2);`},
sv_ayak:{g:'kar',k:[-15,-14,26,12],a:[.42,0,0],s:`p.y-=22.;
  // çizme
 float b=sm(el(p-vec3(1,-24.5,0),vec3(9.5,6.5,7.6)),el(p-vec3(10,-27,0),vec3(10.5,5.2,7.4)),5.);b=max(b,-(p.y+30.));M(b,1);
 M(max(max(b-.8,-(p.y+30.4)),p.y+27.6),5);
 for(int i=0;i<3;i++){vec3 u=p-vec3(5.+float(i)*4.5,-24.+0.,0);float s=max(abs(b-.4)-.7,abs(p.x-6.-float(i)*4.6+(p.y+25.)*.35)-.8);M(s,5);}`},
sv_kilic:{g:'kar',k:[-23,-20,23,98],a:[.12,.05,0],s:`
 float y=p.y-12.,w=8.2-y*.022-max(0.,y-62.)*.48+max(0.,6.-y)*.12;
 float d=max((abs(p.x)+abs(p.z)*2.4-w)*.38,max(-y,(y-82.)*.7));
 float ol=max(abs(p.x)-1.7,y-50.);d=max(d,-max(max(ol,1.35-abs(p.z)),-y)*.8);
 M(d,21);M(max(max(abs(p.x)-1.5,abs(p.z)-1.5),max(-y,y-49.)),5);
 // ağzındaki çentikler
 // balçak
 {vec3 u=p-vec3(0,11,0);u.x=abs(u.x);float b=dal(u,vec3(0,0,0),vec3(10,-1,0),vec3(18,6,0),3.2,2.2);M(b,2);M(sp(u-vec3(18.4,6.6,0),3.),2);M(bx(u,vec3(6,4.4,4.2),1.6),2);}
 M(sp(p-vec3(0,11,3.6),2.5),14);
 M(cy(p-vec3(0,0,0),2.7+.35*sin(p.y*2.4+atan(p.z,p.x)),9.,1.),3);
 M(el(p-vec3(0,-12,0),vec3(4.8,4.4,4.4)),2);M(cp(p,vec3(0,-15,0),vec3(0,-18.6,0),2.,.6),2);`},
sv_kalkan:{g:'kar',k:[-32,-42,32,38],a:[.98,0,0],on:`
float klk(vec2 q){q.x=abs(q.x);float d=q.x-24.;float a=(q.y<2.)?length(q-vec2(-22.,2.))-46.:d;d=max(d,a);d=max(d,q.y-26.-q.x*.10+cos(q.x*.18)*2.);return d;}`,s:`
 float b=dot(p.zy,p.zy)*.0062;float d2=klk(p.zy),x=p.x+b;
 M(max(d2,abs(x-3.)-2.2)*.75,4);
 M(max(abs(d2+2.6)-2.8,abs(x-3.8)-3.)*.75,1);
 M(max(abs(d2+6.8)-.8,abs(x-5.)-1.)*.75,2);
 // burç arması
 {vec3 u=vec3(x-5.6,p.y+1.,p.z);float a=bx(u-vec3(0,-3,0),vec3(1.8,10,8.),1.);for(int i=-1;i<2;i++)a=min(a,bx(u-vec3(0,10.4,float(i)*6.4),vec3(1.8,4.4,2.4),.8));a=min(a,bx(u-vec3(0,6.,0),vec3(2.2,1.6,9.6),.8));a=max(a,-min(bx(u-vec3(0,-8,0),vec3(5,5.6,2.8),.4),cx(u-vec3(0,-2.6,0),2.8,5.,.2)));M(a*.8,2);}
 for(int i=0;i<6;i++){float f=float(i);vec2 q=f<2.?vec2(f*40.-20.,19.):f<4.?vec2((f-2.)*39.-19.5,-3.):vec2((f-4.)*22.-11.,-23.);M(sp(vec3(x-6.6,p.y-q.y,p.z-q.x),2.1),2);}`},
sv_pelerin:{g:'kar',k:[-26,-96,26,4],a:[0,0,0],s:`
 float y=-p.y,g=17.+y*.06+1.5*sin(y*.09);float kv=sin(p.x*.62+sin(y*.05)*1.2)*2.6+sin(p.x*1.3+1.)*.9;float alt=-86.-5.*sin(p.x*.9)-3.*sin(p.x*2.3+1.);
 float d=max(max(abs(p.z-kv)-1.2,abs(p.x)-g),max(p.y,alt-p.y))*.5;M(d,4);
 M(max(max(abs(p.z-kv)-1.7,abs(abs(p.x)-g+2.4)-1.),max(p.y,alt+5.-p.y))*.5,2);`},
// ---- Kemik Nöbetçi ----
is_kafa:{g:'kar',k:[-26,-8,28,48],a:[Y,-.04,0],s:`
 vec3 c=p-vec3(1,19,0),z=c;z.z=abs(z.z);
 float k=el(c-vec3(-1,2,0),vec3(16,14.5,14));k=sm(k,bx(c-vec3(8,-6,0),vec3(6.5,6,7.5),3.),5.);
 k=sm(k,cp(z,vec3(4,-3,10.5),vec3(12,-2.5,8.5),2.6,2.),3.);
 k=sM(k,-el(z-vec3(14.5,-.6,6.),vec3(5.6,4.9,4.4)),1.8);k=sM(k,-el(z-vec3(16.5,-6.5,1.6),vec3(3.4,2.8,1.7)),1.);
 k=max(k,-cp(c,vec3(2,16.5,5),vec3(6,8,12.5),.55,.4));
 M(k,6);M(el(c-vec3(1,0,0),vec3(11.,9.5,10.5)),15);
 M(sp(z-vec3(12.6,-.4,5.8),1.7),20);
 // dişler
 for(int i=-2;i<3;i++){float f=float(i);M(bx(c-vec3(14.-f*f*.45,-12.4,f*2.7),vec3(1.4,2.2,1.1),.6),6);M(bx(c-vec3(12.6-f*f*.45,-15.9,f*2.6),vec3(1.3,1.7,1.05),.6),6);}
 // çene
 {float j=cp(z,vec3(-1,-6,9.8),vec3(2,-16,8.4),2.3,2.4);j=sm(j,cp(z,vec3(2,-16.5,8.2),vec3(12,-18.6,3.),2.6,2.8),2.);j=sm(j,cp(z,vec3(12,-18.6,3.),vec3(12,-18.6,0),2.8,2.8),1.);M(j,6);}
 // çatlak paslı miğfer
 {vec3 u=c-vec3(-1.5,5,0);float d=max(el(u,vec3(18.5,16.5,16.5)),-el(u,vec3(16.8,15,14.8)));d=max(d,-(u.y-2.+u.x*.08));float ki=length((u-vec3(6,13,11)))-7.;d=max(d,-ki);M(d,16);
  M(max(tz(vec3(u.x*.90,u.z,u.y-3.+u.x*.08),16.6,1.7),-ki),16);M(cp(u,vec3(-1,15,0),vec3(-3,25,0),3.,.5),16);}
 M(cp(p,vec3(-1,6,0),vec3(-2,-5,0),3.4,3.6),6);`},
is_govde:{g:'kar',k:[-26,-20,26,54],a:[Y,-.03,0],s:`
 vec3 z=p;z.z=abs(z.z);
 float o=1e3;for(int i=0;i<9;i++){float f=float(i);o=min(o,el(p-vec3(-5.+2.*sin(f*.5),3.+f*5.2,0),vec3(4.,2.5,4.)));}M(o,6);
 // kaburgalar
 for(int i=0;i<5;i++){float f=float(i);vec3 u=p-vec3(1,39.-f*5.3,0);u.xy*=r2(.22);vec2 r=vec2(14.5-abs(f-1.6)*1.5,14.-abs(f-1.6)*1.3);float l=length(u.xz/r);float d=length(vec2((l-1.)*r.y*.9,u.y))-1.75;if(i>2)d=max(d,u.x-6.+f);M(d*.85,6);}
 M(bx(p-vec3(14.8,33,0),vec3(1.6,8.5,2.6),1.2),6);
 // köprücük
 M(cp(z,vec3(7,45,0),vec3(-2,45,15),2.2,2.6),6);
 // leğen
 {float d=max(el(p-vec3(-1,1,0),vec3(11,8,13)),-el(p-vec3(2,6,0),vec3(9,8.5,10.5)));d=max(d,-cx(z-vec3(0,-4,6),2.6,30.,.5));M(d,6);}
 // yırtık bez ve kemer
 M(ty(p-vec3(-1,2.5,0),13.4,2.),3);M(bx(p-vec3(12.6,2.5,3),vec3(1.6,3.,3.4),.8),16);
 {float w=8.5;float x=p.x-11.5-sin(p.y*.3)*1.2;float alt=-15.+3.5*sin(p.z*1.4)+2.*sin(p.z*.7);M(max(max(abs(x)-1.,abs(p.z-1.)-w),max(p.y-2.,alt-p.y))*.6,18);}
 // omuza atılmış yırtık kumaş
 {float s=el(p-vec3(-1,39,0),vec3(16.5,12.,17.));s=max(s,-(s+1.6));float al=36.+4.*sin(p.x*.6+p.z*.4)+2.*sin(p.z*1.1);M(max(s,al-p.y)*.75,18);}`},
is_ustkol:{g:'kar',k:[-10,-28,10,8],a:[.3,0,0],s:`
 M(sm(sm(cp(p,vec3(0,0,0),vec3(0,-20,0),2.9,2.6),sp(p,5.),3.),el(p-vec3(0,-20,0),vec3(4.4,3.6,4.6)),3.),6);`},
is_altkol:{g:'kar',k:[-12,-34,14,8],a:[.3,0,0],s:`
 M(sm(cp(p,vec3(-1.6,0,0),vec3(-1.2,-19,1),2.5,1.9),el(p,vec3(4.2,3.6,4.2)),2.),6);M(cp(p,vec3(2.4,-2,1),vec3(1.8,-19,-1),1.8,2.1),6);
 M(cy(p-vec3(0,-16,0),5.2,2.6,.9),16);
 vec3 h=p-vec3(1,-23.5,0);M(el(h,vec3(4.6,4.6,5)),6);for(int i=0;i<4;i++){float f=float(i);M(cp(h,vec3(2.6,3.4-f*2.4,5.4),vec3(5.2,3.2-f*2.4,1.5),1.35,1.4),6);M(cp(h,vec3(5.2,3.2-f*2.4,1.5),vec3(4.4,3.-f*2.4,-3.5),1.4,1.),6);}M(cp(h,vec3(-1,3,4.5),vec3(3.5,5.2,5.4),1.6,1.3),6);`},
is_ustbacak:{g:'kar',k:[-10,-32,10,9],a:[.35,0,0],s:`
 M(sm(sm(cp(p,vec3(0,0,0),vec3(0,-23,0),3.6,3.2),sp(p,5.8),3.),el(p-vec3(0,-23,0),vec3(5.4,4.4,5.6)),3.),6);
 M(cy(p-vec3(0,-12,0),4.6+.4*sin(p.y*2.+p.x),4.,1.),18);`},
is_altbacak:{g:'kar',k:[-12,-33,22,9],a:[.42,0,0],s:`
 M(sm(cp(p,vec3(.5,0,0),vec3(0,-24,0),3.4,2.4),el(p,vec3(5,4.6,5)),2.5),6);M(cp(p,vec3(-3.4,-3,0),vec3(-2.6,-22,0),1.5,1.4),6);M(el(p-vec3(4.4,.6,0),vec3(3,3.6,3.4)),6);`},
is_ayak:{g:'kar',k:[-12,-13,24,12],a:[.42,0,0],s:`p.y-=22.;
  {float d=kon(p-vec3(0,-20,0),6.2,7.6,5.,1.2);d=max(d,-(p.x*.3+p.y+15.-2.*sin(p.z*.9)));M(max(kon(p-vec3(0,-20.5,0),6.4,7.8,5.4,1.2),p.y+15.5-1.5*sin(p.x*1.1+p.z)),3);}
 float b=sm(el(p-vec3(0,-25.5,0),vec3(7.4,5,6)),el(p-vec3(8,-27.4,0),vec3(9.4,3.8,6)),4.);b=max(b,-(p.y+30.));b=max(b,-sp(p-vec3(16.5,-25,2),3.2));M(b,3);M(cp(p,vec3(11,-27.6,2.5),vec3(16,-28.6,2.8),1.6,1.),6);`},
is_kilic:{g:'kar',k:[-16,-16,30,82],a:[.12,.05,0],s:`
 float y=p.y-10.;float e=y*y*.0032;vec3 u=p-vec3(e,0,0);float w=6.4+y*.045-max(0.,y-50.)*.62;
 float d=max((abs(u.x)+abs(p.z)*2.2-w)*.36,max(-y,(y-67.)*.7));for(int i=0;i<5;i++){float f=float(i);d=max(d,-(length(vec2(u.x-w-.4,y-10.-f*10.7-h1(f)*5.))-1.7-h1(f+3.)*1.3)*.5);}
 M(d,16);M(bx(p-vec3(1,9,0),vec3(10,1.9,3.6),1.),16);M(cp(p,vec3(9,9,0),vec3(12,4,0),1.8,1.2),16);
 M(cy(p,2.5+.3*sin(p.y*2.2),8.,.8),18);M(sp(p-vec3(0,-10,0),3.6),16);`},
// ---- Gulyabani ----
gu_kafa:{g:'kar',k:[-34,-26,46,42],a:[.55,-.05,0],s:`
 vec3 z=p;z.z=abs(z.z);
 float k=el(p-vec3(8,6,0),vec3(18,15,15));k=sm(k,el(p-vec3(22,-2,0),vec3(13,8.6,10.5)),7.);k=sm(k,cp(z,vec3(14,12,4),vec3(20,9,10),4.4,3.6),3.);
 k=sM(k,-el(z-vec3(22.5,4.6,7.4),vec3(4.4,3.4,3.6)),1.6);k=sM(k,-el(z-vec3(34,1.4,2.6),vec3(3,2.2,1.6)),1.);
 M(k,8);M(sp(z-vec3(20.6,4.4,6.6),2.5),7);
 // ağız
 float j=el(p-vec3(17,-13,0),vec3(15.5,6.6,11));j=sM(j,-el(p-vec3(20,-8.4,0),vec3(13,4.,8.6)),1.5);M(j,8);M(el(p-vec3(17,-8,0),vec3(13,5,8)),15);
 for(int i=0;i<5;i++){float f=float(i);vec3 u=z-vec3(31.-f*f*.9,-7.5,1.6+f*2.);M(cp(u,vec3(0,1.5,0),vec3(.4,-4.-h1(f)*1.5,0),1.4,.35),6);}
 M(dal(z,vec3(28,-13,7),vec3(33,-10,9.5),vec3(32,3.+0.,9.5),2.7,.6),6);M(dal(z,vec3(22,-13,9.4),vec3(24,-10,11.),vec3(24,-3,11),1.8,.5),6);
 // boynuz
 {float d=dal(z,vec3(3,14,9),vec3(-8,34,22),vec3(16,37,20),5.6,1.);d+=.45*sin(length(p-vec3(10,8,0))*1.3);M(d*.85,11);}
 // kulak
 M(cp(z,vec3(-1,8,13),vec3(-13,13,24),4.6,.8),8);
 // yele
 {float e=1e3;for(int i=0;i<8;i++){float f=float(i);e=sm(e,cp(p,vec3(6.-f*2.4,17.-f*1.2,(h1(f)-.5)*10.),vec3(-12.-f*2.2,24.-f*5.4,(h1(f+4.)-.5)*22.),5.6,1.),2.5);}M(e,12);}`},
gu_govde:{g:'kar',k:[-64,-24,48,96],a:[Y,-.03,0],s:`
 vec3 z=p;z.z=abs(z.z);
 float g=el(p-vec3(4,40,0),vec3(33,28,30));g=sm(g,el(p-vec3(-1,12,0),vec3(22,20,21)),12.);g=sm(g,el(z-vec3(20,42,13),vec3(15,12,13)),6.);g=sm(g,el(z-vec3(2,48,26),vec3(14,14,12)),8.);
 g-=.7*smoothstep(.55,.8,ns(p*.16));
 // kaburga izleri, yara
 for(int i=0;i<3;i++){float f=float(i);g=sM(g,-cp(z,vec3(26.-f*2.,25.-f*6.,6),vec3(12,22.-f*6.,24),1.1,.8),1.6);}
 M(g,8);for(int i=0;i<3;i++){float f=float(i);M(max(g-.25,cp(p,vec3(36,52.-f*7.,3),vec3(24,40.-f*7.,27),1.2,.6)),4);}
 // sırt yelesi
 {float e=1e3;for(int i=0;i<13;i++){float f=float(i),t=f/12.;vec3 a=vec3(18.-48.*t,66.-10.*t*t-30.*t*t*t,(h1(f)-.5)*24.);e=sm(e,cp(p,a,a+vec3(-15.-h1(f+2.)*6.,8.-20.*t,(h1(f+5.)-.5)*14.),8.,1.2),3.5);}M(e+.5*sin(p.x*.9+p.y*.7),12);}
 // sırtından çıkan kemik dikenler
 for(int i=0;i<4;i++){float f=float(i);vec3 a=vec3(4.-f*11.,68.-f*f*3.2,4.);M(cp(p,a,a+vec3(-9.-f*2.,10.-f*3.,2),3.6,.4),6);}
 // zincir
 for(int i=0;i<11;i++){float f=float(i);float a=-1.1+f*.24;vec3 q=vec3(2.+sin(a+1.57)*30.,30.-cos(f*.33)*5.-f*1.4,sin(a)*28.+4.);vec3 u=p-q;if((i&1)==0)u.yz=u.zy;u.xy*=r2(.4);M(length(vec2(length(vec2(max(abs(u.x)-1.6,0.),u.y))-2.7,u.z))-1.15,16);}
 // peştamal
 M(ty(p-vec3(-1,2,0),20.5,3.),3);
 {vec3 u=p;float w=12.;float x=length(u.xz-vec2(-1,0))-21.-sin(p.y*.3+p.z*.3)*1.;float alt=-17.+4.*sin(p.z*.9+p.x*.6)+2.*sin(p.z*1.9);M(max(abs(x)-1.4,max(p.y-3.,alt-p.y))*.6,18);}
 M(el(z-vec3(17,1,9),vec3(5,6,5)),6);`},
gu_ustkol:{g:'kar',k:[-22,-46,22,20],a:[.3,0,0],s:`
 float d=sm(el(p-vec3(0,-2,0),vec3(17,17,17)),cp(p,vec3(0,-6,0),vec3(1,-34,0),12.5,9.5),6.);d-=.6*smoothstep(.55,.8,ns(p*.18));M(d,8);
 {float e=1e3;for(int i=0;i<6;i++){float f=float(i);vec3 a=vec3(-12.+f*4.,10.-abs(f-2.)*1.5,h1(f)*8.);e=sm(e,cp(p,a,a+vec3(-7.,-10.-h1(f)*8.,8.),6.,1.),3.);}M(e,12);}
 M(ty(p-vec3(1,-24,0),11.6,2.),3);`},
gu_altkol:{g:'kar',k:[-24,-64,28,16],a:[.3,0,0],s:`
 float d=sm(el(p-vec3(0,-1,0),vec3(11,11,11)),cp(p,vec3(0,-6,0),vec3(1,-32,0),12.5,9.),5.);M(d,8);
 M(cy(p-vec3(1,-29,0),12.4,5.,1.6),16);M(ty(p-vec3(1,-25,0),12.6,1.4),16);for(int i=0;i<4;i++){float a=float(i)*1.2-.6;M(cp(p,vec3(1.+cos(a)*11.,-29.,sin(a)*11.),vec3(1.+cos(a)*18.,-29,sin(a)*18.),2.4,.3),16);}
 vec3 h=p-vec3(2,-42,0);float e=el(h,vec3(12,9.5,11));
 for(int i=0;i<4;i++){float f=float(i);vec3 b=vec3(7.-f*4.6,-3.-f*.8,8.-f*1.2),m=b+vec3(4.-f*1.2,-8.,2.);e=sm(e,cp(h,b,m,4.6,3.6),2.5);M(dal(h,m,m+vec3(3.,-6.,1.),m+vec3(-1.+0.,-14.,0),3.1,.4),11);}
 e=sm(e,cp(h,vec3(8,2,6),vec3(15,-4,9),4.4,3.4),2.5);M(dal(h,vec3(15,-4,9),vec3(20,-9,9),vec3(17,-16,8),2.9,.4),11);M(e,8);`},
gu_ustbacak:{g:'kar',k:[-20,-32,22,16],a:[.35,0,0],s:`
 float d=sm(el(p-vec3(1,-5,0),vec3(16.5,17,15)),cp(p,vec3(1,-8,0),vec3(4,-22,0),12.,9.),5.);M(d,8);M(ty(p-vec3(3.,-17,0),11.4,1.8),18);`},
gu_altbacak:{g:'kar',k:[-22,-38,30,14],a:[.42,0,0],s:`
 float d=sm(el(p-vec3(1,0,0),vec3(10,10.5,10)),cp(p,vec3(-1,-4,0),vec3(-4,-24,0),9.5,6.8),5.);
 M(d,8);M(cy(p-vec3(-3,-17,0),9.,3.2,1.2),16);`},
gu_ayak:{g:'kar',k:[-22,-16,34,14],a:[.42,0,0],s:`p.y-=24.;
 float d=el(p-vec3(4,-29,0),vec3(14,6.6,11));d=sm(d,el(p-vec3(-4,-24,0),vec3(8.4,9,8)),5.);d=max(d,-(p.y+35.));M(d,8);
 for(int i=0;i<3;i++){float f=float(i);vec3 b=vec3(15.,-30.,-6.+f*7.5);M(sp(b-p,4.9),8);M(cp(p,b+vec3(2.5,0,0),b+vec3(11.,-4.4,1),3.2,.5),11);}
 `},
};
