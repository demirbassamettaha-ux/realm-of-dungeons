// Sabit nesneler ve simgeler. Işık resme işlenir. (0,0) yere basan orta nokta.
const N=(k,s,o={})=>({g:'dun',pis:1,k,s,a:[.35,.10,0],d:260,...o});
const tas=`float tasm(vec3 p,float s){return (fb(p*.09*s)-.5)*3.2/s+(ns(p*.5*s)-.5)*.7/s;}
float sar(vec3 p,vec3 a,float l,float s){vec3 u=p-a;if(max(abs(u.x)-16.,max(u.y-8.,-u.y-l-8.))>14.)return 14.;float x=sin(u.y*.07+s*7.)*5.+sin(u.y*.19+s)*1.6;float d=length(vec2(u.x-x,u.z))-1.1;d=max(d,max(u.y,-u.y-l));float c=floor(u.y/7.);for(int k=-1;k<2;k++){float i=c+float(k),Y=(i+.5)*7.;if(Y>0.||Y<-l)continue;float r=h1(i+s*31.);if(r<.12)continue;float X=sin(Y*.07+s*7.)*5.+sin(Y*.19+s)*1.6,yn=mod(i,2.)*2.-1.;vec3 q=vec3(u.x-X-yn*4.2,u.y-Y,u.z-2.);q.xy*=r2(yn*(.5+r*.5));d=min(d,el(q,vec3(4.4+r*1.6,2.9+r,1.3)));}return d*.8;}`;

module.exports={
mesale:N([-30,-4,30,124],`
 for(int i=0;i<3;i++){float a=float(i)*2.094+.5;vec3 y=vec3(cos(a),0,sin(a));M(dal(p,y*17.,y*3.+vec3(0,14,0),y*4.+vec3(0,46,0),2.6,2.),5);M(sp(p-y*17.-vec3(0,1,0),3.6),5);}
 M(cy(p-vec3(0,66,0),3.2,30.,1.),5);M(ty(p-vec3(0,46,0),5,2.4),16);M(ty(p-vec3(0,80,0),4.4,2.),16);
 {vec3 u=p-vec3(0,96,0);float d=max(kon(u,7,21,11.,1.5),-kon(u-vec3(0,4,0),5.,19.5,11.,1.));d=max(d,-min(abs(sin(atan(u.z,u.x)*4.))*9.-1.6+step(6.,abs(u.y))*9.,50.)*.0-1e3);M(d,5);M(ty(u-vec3(0,10.5,0),21,1.9),16);for(int i=0;i<8;i++){float a=float(i)*.785;M(cp(u,vec3(cos(a)*20.,10,sin(a)*20.),vec3(cos(a)*24.,20,sin(a)*24.),2.4,.4),5);}}
 for(int i=0;i<12;i++){float f=float(i);float a=f*2.4;M(sp(p-vec3(cos(a)*f*1.35,104.+h1(f)*3.,sin(a)*f*1.35),5.+h1(f+2.)*2.),14);}`),
mezar1:N([-36,-8,36,92],`p.xy*=r2(.07);float n=tasm(p,1.);
 float d=bx(p-vec3(0,38,0),vec3(8.5,46,6.5),2.);d=min(d,bx(p-vec3(0,60,0),vec3(25,8,6),2.));d=max(d,-(length(p.xy-vec2(27,69))-7.));M(d*.8+n*.4,10);
 M((max(tz(p-vec3(0,60,0),15.5,3.6),-1e3))*.9+n*.3,10);M(bx(p-vec3(0,4,0),vec3(19,8,12),2.5)+n*.5,10);
 M(el(p-vec3(-13,1,9),vec3(15,5,9))+n,13);`,{on:tas}),
mezar2:N([-36,-8,36,84],`p.xy*=r2(-.09);float n=tasm(p,1.);
 float d=max(length(p.xy*vec2(1.,.9)-vec2(0,41))-25.,p.y-200.);d=min(d,bx(p-vec3(0,20,0),vec3(25,27,9),2.));d=max(d,abs(p.z)-7.);
 float ic=max(length(p.xy*vec2(1.,.9)-vec2(0,41))-20.5,-1e3);ic=min(ic,bx(p-vec3(0,24,0),vec3(20.5,23,30),1.));d=max(d,-max(ic,5.2-p.z));
 d=max(d,-cp(p,vec3(26,52,8),vec3(8,36,8),1.8,.6));d=max(d,-cp(p,vec3(8,36,8),vec3(3,14,8),1.1,.4));M(d*.85+n*.4,10);
 // kafatası kabartma
 {vec3 u=p-vec3(0,49,5.);u.x=abs(u.x);float k=sm(el(u,vec3(8.4,8,4)),el(u-vec3(0,-8,0),vec3(5,5,3.4)),3.);k=max(k,-sp(u-vec3(3.3,-1.4,3.4),2.7));M(k,10);}
 for(int i=0;i<3;i++)M(bx(p-vec3(0,28.-float(i)*6.,5.6),vec3(12.-float(i)*2.,1.,1.4),.6),10);
 M(bx(p-vec3(0,2,0),vec3(31,7,13),2.5)+n*.5,10);M(el(p-vec3(17,3,11),vec3(14,5,8))+n,13);M(el(p-vec3(-21,64,0),vec3(9,5,8))+n,13);`,{on:tas}),
mezar3:N([-36,-8,40,118],`float n=tasm(p,1.);vec3 q=p;q.xy*=r2(.05);
 float d=bx(q-vec3(0,56,0),vec3(13.5-q.y*.055,44,13.5-q.y*.055),1.5);d=max(d,(q.y-96.+q.x*.8+3.*sin(q.z*.6))*.75);M(d*.9+n*.4,10);
 M(bx(q-vec3(0,14,0),vec3(20,6,20),2.)+n*.4,10);M(bx(q-vec3(0,3,0),vec3(27,7,27),2.5)+n*.5,10);
 M(max(tz(q-vec3(0,60,11),6.5,1.4),-1e3),10);M(bx(q-vec3(0,46,11.4),vec3(1.4,13,1.4),.6),10);M(bx(p-vec3(30,2,8),vec3(9,7,8),2.5)+n,10);M(el(p-vec3(-14,8,17),vec3(14,5,9))+n,13);`,{on:tas}),
sutun:N([-48,-8,52,196],`float n=tasm(p,1.);float a=atan(p.z,p.x);float r=21.+1.4*abs(cos(a*6.));
 float d=max(length(p.xz)-r,p.y-150.-9.*sin(a*2.+1.)-5.*sin(a*5.));d=max(d,-p.y);d=max(d,-(abs(mod(p.y,38.)-19.)-18.2)*-1.*.0-1e3);
 float yv=abs(mod(p.y+19.,38.)-19.);d=max(d,-(max(yv-.8,-(d+2.))));M(d*.8+n*.5,10);
 M(cy(p-vec3(0,9,0),29,6.,3.)+n*.4,10);M(bx(p-vec3(0,1,0),vec3(33,6,33),2.)+n*.5,10);
 {vec3 u=p-vec3(38,8,14);u.xy*=r2(.5);u.yz*=r2(.3);M(cy(u,15,8.,3.)+n,10);}M(el(p-vec3(-24,8,22),vec3(16,6,10))+n,13);
 for(int i=0;i<3;i++){float f=float(i);M(sar(p,vec3(-13.+f*13.,146.-f*4.,24),40.+h1(f+1.)*50.,f+1.),13);}`,{on:tas}),
sutun2:N([-46,-8,46,372],`float n=tasm(p,1.);float a=atan(p.z,p.x);float r=22.+1.4*abs(cos(a*6.))-p.y*.012;
 float d=max(max(length(p.xz)-r,p.y-330.),-p.y);float yv=abs(mod(p.y+20.,47.)-23.5);d=max(d,-(max(yv-.8,-(d+2.))));M(d*.8+n*.5,10);
 M(cy(p-vec3(0,9,0),30,6.,3.)+n*.4,10);M(bx(p-vec3(0,1,0),vec3(34,6,34),2.)+n*.5,10);
 M(kon(p-vec3(0,330,0),20,32,12.,3.)+n*.4,10);M(bx(p-vec3(0,349,0),vec3(36,8,36),2.)+n*.5,10);
 for(int i=0;i<4;i++){float t=float(i)*1.57+.6;M(el(p-vec3(cos(t)*28.,331,sin(t)*28.),vec3(9,10,9)),10);}`,{on:tas}),
heykel:N([-74,-8,74,292],`float n=tasm(p,1.);
 M(bx(p-vec3(0,12,0),vec3(52,16,40),2.5)+n*.6,10);M(bx(p-vec3(0,40,0),vec3(42,15,32),2.)+n*.5,10);M(bx(p-vec3(0,57,0),vec3(47,4,36),1.5)+n*.4,10);
 M(bx(p-vec3(6,40,31),vec3(24,7,3),1.)+n*.3,10);
 // pelerinli gövde
 {vec3 u=p-vec3(-4,130,0);float t=clamp((u.y+70.)/140.,0.,1.);float a=atan(u.z,u.x);float r=mix(36.,21.,t)+2.8*sin(a*9.+u.y*.02)*(1.-t);float d=max(length(u.xz*vec2(1,1.15))-r,abs(u.y)-70.)*.7;M(d+n*.4,10);
  M(el(p-vec3(-4,196,0),vec3(33,17,25))+n*.4,10);
  // başlık
  vec3 h=p-vec3(2,232,0);float k=el(h,vec3(20,25,19));k=sm(k,cp(h,vec3(-4,18,0),vec3(-15,27,0),9.,2.),8.);k=max(k,-el(h-vec3(13,-4,0),vec3(13,17,12)));M(k*.9+n*.3,10);M(el(h-vec3(5,-6,0),vec3(11,15,10.5)),10);}
 // kollar ve yere dayalı kılıç
 {vec3 z=p;z.z=abs(z.z);M(cp(z,vec3(0,194,24),vec3(18,164,20),10.,9.)+n*.3,10);M(cp(z,vec3(18,164,20),vec3(34,166,4),9.,7.)+n*.3,10);}
 M(bx(p-vec3(34,112,0),vec3(5.5,52,2.6),1.)+n*.2,10);M(bx(p-vec3(34,158,0),vec3(6,4,21),1.5)+n*.2,10);M(cy(p-vec3(34,172,0),3.4,14.,1.),10);M(sp(p-vec3(34,188,0),6.4),10);
 M(el(p-vec3(-24,62,24),vec3(22,6,12))+n,13);M(el(p-vec3(-14,214,8),vec3(16,6,14))+n,13);`,{on:tas,d:320}),
kemer:N([-176,-10,176,420],`float n=tasm(p,.8);vec3 z=p;z.x=abs(z.x);
 vec3 u=z-vec3(128,0,0);float yv=abs(mod(p.y,34.)-17.);
 float d=bx(u-vec3(0,105,0),vec3(27,105,25),2.);d=max(d,-max(yv-.9,-(d+2.2)));M(d*.85+n*.5,10);
 M(bx(u-vec3(0,8,0),vec3(34,15,32),2.5)+n*.6,10);M(bx(u-vec3(0,212,0),vec3(33,7,31),2.)+n*.4,10);
 // sivri kemer
 {vec2 c=vec2(-62.,212.);float r=length(vec2(z.x-c.x,p.y-c.y));float a=atan(p.y-c.y,z.x-c.x);float k=max(max(abs(r-190.)-24.,abs(p.z)-23.),-(p.y-216.));float s=abs(mod(a*190.,33.)-16.5);k=max(k,-max(s-.9,-(k+2.2)));
  float kir=length(p.xy-vec2(92,322))-52.-7.*sin(atan(p.y-322.,p.x-92.)*5.);k=max(k,-kir);M(k*.8+n*.5,10);
  k=max(max(abs(r-163.)-5.,abs(p.z)-27.),-(p.y-216.));k=max(k,-kir);M(k*.8+n*.3,10);}
 for(int i=0;i<8;i++){float f=float(i);M(sar(p,vec3(-150.+f*17.+h1(f)*8.,226.+f*18.,29),50.+h1(f+2.)*100.,f),13);}
 M(bx(p-vec3(86,8,40),vec3(15,11,12),3.)+n,10);`,{on:tas,d:340}),
harabe:N([-210,-10,210,372],`float n=tasm(p,.8);float d=bx(p-vec3(0,170,0),vec3(196,172,17),2.);
 float ust=p.y-250.-46.*sin(p.x*.017+1.9)-22.*sin(p.x*.06)-9.*sin(p.x*.21);d=max(d,ust*.6);
 vec3 u=p;u.x=abs(p.x+4.)-98.;vec2 w=vec2(abs(u.x),p.y);
 float pen=max(max(length(vec2(w.x+34.,max(w.y-176.,0.)))-68.,-(p.y-92.)),w.x-34.);d=max(d,-pen);
 float sr=floor(p.y/24.);float x=p.x+mod(sr,2.)*22.;
 {float cz1=min(12.-abs(mod(p.y,24.)-12.),22.-abs(mod(x,44.)-22.));d=max(d,-max(cz1-.8,-(d+1.8)));}
 M(d*.75+n*.5,10);
 // pencere çerçevesi ve demir
 {float k=max(max(abs(pen)-6.,abs(p.z)-22.),ust*.6);k=max(k,-pen+0.-2.);M(k*.8+n*.3,10);}
 M(max(max(length(vec2(u.x,p.z))-3.2,abs(p.y-160.)-70.),ust*.6),10);M(max(max(length(vec2(p.y-150.,p.z))-2.6,abs(u.x)-33.),ust*.6),10);
 M(bx(p-vec3(0,150,24),vec3(17,150,16),3.)*.9+n*.5+max(0.,p.y-285.)*.0,10);M(bx(p-vec3(0,8,24),vec3(26,14,24),3.)+n*.5,10);
 for(int i=0;i<9;i++){float f=float(i);float X=f<6.?-186.+f*19.:120.+(f-6.)*24.;M(max(sar(p,vec3(X,300,20),110.+h1(f+3.)*150.,f+2.),ust-3.),13);}`,{on:tas,d:300,a:[.16,.06,0]}),
agac1:N([-190,-10,200,440],`float n=(fb(vec3(p.x*.12,p.y*.03,p.z*.12))-.5)*7.;
 float d=dal(p,vec3(0,-6,0),vec3(-32,110,0),vec3(10,210,0),25.,15.);
 for(int i=0;i<6;i++){float a=float(i)*1.05;d=sm(d,dal(p,vec3(0,24,0),vec3(cos(a)*24.,8,sin(a)*24.),vec3(cos(a)*54.,-4,sin(a)*46.),13.,3.),12.);}
 d=sm(d,dal(p,vec3(6,200,0),vec3(16,290,8),vec3(-46,370,0),14.,5.),9.);d=sm(d,dal(p,vec3(4,190,0),vec3(80,240,0),vec3(112,330,8),13.,4.),9.);d=sm(d,dal(p,vec3(-13,130,0),vec3(-78,150,18),vec3(-118,242,10),11.,3.4),9.);
 d+=n*.35;float e=1e3;
 e=min(e,dal(p,vec3(-46,370,0),vec3(-60,400,0),vec3(-104,408,6),5.,1.));e=min(e,dal(p,vec3(-20,340,4),vec3(20,380,0),vec3(26,426,0),5.5,1.));e=min(e,dal(p,vec3(-40,365,0),vec3(-50,395,0),vec3(-34,432,4),4.5,1.));
 e=min(e,dal(p,vec3(98,280,5),vec3(150,300,0),vec3(178,282,0),6.,1.));e=min(e,dal(p,vec3(112,328,8),vec3(118,370,0),vec3(98,410,0),4.6,1.));e=min(e,dal(p,vec3(110,322,8),vec3(140,350,0),vec3(170,362,0),4.4,1.));e=min(e,dal(p,vec3(60,232,2),vec3(98,214,14),vec3(128,226,20),6.,1.));
 e=min(e,dal(p,vec3(-112,220,10),vec3(-150,238,0),vec3(-172,222,0),5.,1.));e=min(e,dal(p,vec3(-118,242,10),vec3(-120,280,0),vec3(-150,312,0),4.2,1.));e=min(e,dal(p,vec3(-112,232,10),vec3(-90,280,0),vec3(-86,318,0),4.2,1.));
 M(sm(d,e+n*.12,5.)*.75,17);M(el(p-vec3(-8,92,20),vec3(9,15,9)),15);`,{d:320}),
agac2:N([-150,-10,170,400],`float n=(fb(vec3(p.x*.12,p.y*.03,p.z*.12))-.5)*7.;
 float d=dal(p,vec3(0,-6,0),vec3(36,90,0),vec3(-14,180,0),19.,12.);d=sm(d,dal(p,vec3(-14,178,0),vec3(-56,260,0),vec3(18,322,0),11.5,5.),8.);
 for(int i=0;i<5;i++){float a=float(i)*1.256+.3;d=sm(d,dal(p,vec3(0,18,0),vec3(cos(a)*20.,6,sin(a)*20.),vec3(cos(a)*44.,-4,sin(a)*36.),10.,2.5),10.);}
 d=sm(d,dal(p,vec3(15,96,0),vec3(74,130,14),vec3(92,214,0),10.,3.6),8.);d+=n*.3;float e=1e3;
 e=min(e,dal(p,vec3(18,320,0),vec3(40,350,0),vec3(18,390,0),4.8,1.));e=min(e,dal(p,vec3(14,314,0),vec3(70,320,0),vec3(98,352,0),5.,1.));e=min(e,dal(p,vec3(-32,240,0),vec3(-80,250,0),vec3(-108,306,0),6.,1.));e=min(e,dal(p,vec3(-70,254,0),vec3(-110,246,0),vec3(-134,262,0),4.,1.));
 e=min(e,dal(p,vec3(90,206,0),vec3(96,250,0),vec3(72,286,0),4.4,1.));e=min(e,dal(p,vec3(88,196,0),vec3(124,220,0),vec3(150,256,0),4.6,1.));e=min(e,dal(p,vec3(70,150,8),vec3(110,150,0),vec3(136,168,0),4.2,1.));
 M(sm(d,e+n*.12,5.)*.75,17);
 // asılı ip ve kafes parçası
 M(cp(p,vec3(116,152,4),vec3(116,108,4),1.1,1.1),18);{vec3 u=p-vec3(116,86,4);M(ty(u-vec3(0,17,0),8.,1.6),16);M(ty(u-vec3(0,-15,0),13,1.8),16);M(ty(u,13,1.4),16);for(int i=0;i<8;i++){float a=float(i)*.785;M(dal(u,vec3(cos(a)*3.,23,sin(a)*3.),vec3(cos(a)*17.,16,sin(a)*17.),vec3(cos(a)*13.,-15,sin(a)*13.),1.1,1.1),16);}M(el(u-vec3(0,-11,0),vec3(6,5,6)),6);}`,{d:300}),
cit:N([-82,-8,82,104],`float r=1e3;for(int i=0;i<7;i++){float f=float(i);vec3 u=p-vec3(-60.+f*20.,0,0);u.xy*=r2((h1(f+3.)-.5)*.16);float b=i==4?46.:80.+h1(f)*6.;r=min(r,cp(u,vec3(0,-2,0),vec3(0,b,0),1.9,1.9));if(i!=4)M(el(u-vec3(0,b+6.,0),vec3(3.6,10,2.4)),16);M(ty(u-vec3(0,56,0),3.,1.3),5);}
 M(r,5);M(bx(p-vec3(0,18,0),vec3(74,2.4,1.8),.8),16);M(bx(p-vec3(0,66,0),vec3(74,2.4,1.8),.8),16);
 for(int i=-1;i<2;i+=2){vec3 u=p-vec3(float(i)*74.,0,0);float n=(fb(p*.12)-.5)*2.5;M(bx(u-vec3(0,42,0),vec3(7,46,7),1.5)+n*.4,10);M(kon(u-vec3(0,93,0),9.,1.,6.,1.)+n*.3,10);}`,{a:[.12,.08,0]}),
fici:N([-30,-6,30,66],`vec3 u=p-vec3(0,29,0);float r=23.-u.y*u.y*.006;float a=atan(u.z,u.x);float d=max(length(u.xz)-r+.9*smoothstep(.12,.0,abs(fract(a*2.55)-.5)*.6)*1.,abs(u.y)-28.);M(max(d,-(max(length(u.xz)-r+3.,24.-u.y)))*.8,17);
 for(int i=0;i<4;i++){float y=float(i)*14.-21.;M(max(abs(length(u.xz)-(23.-y*y*.006)-.4)-1.1,abs(u.y-y)-2.4),16);}`,{a:[.3,.22,0]}),
sandik:N([-38,-6,38,60],`vec3 u=p-vec3(0,25,0);M(bx(u,vec3(24,24,24),1.),9);vec3 b=abs(u);float e=1e3;e=min(e,max(max(abs(b.x-22.)-3.6,abs(b.y-22.)-3.6),b.z-26.));e=min(e,max(max(abs(b.x-22.)-3.6,abs(b.z-22.)-3.6),b.y-26.));e=min(e,max(max(abs(b.y-22.)-3.6,abs(b.z-22.)-3.6),b.x-26.));M(e,17);
 M(max(max(abs(dot(u.xy,normalize(vec2(1,1))))-3.4,b.z-25.6),max(b.x,b.y)-22.),17);M(max(max(abs(dot(u.zy,normalize(vec2(1,-1))))-3.4,b.x-25.6),max(b.z,b.y)-22.),17);`,{a:[.6,.25,0]}),
kaya1:N([-62,-8,62,62],`float n=tasm(p,.6);float d=sm(bx(p-vec3(-10,16,0),vec3(34,24,25),9.),bx(p-vec3(26,8,6),vec3(24,17,20),8.),4.);vec3 v=normalize(vec3(-.4,.8,.5));d=max(d,dot(p,v)-36.);d=max(d,dot(p,normalize(vec3(.7,.6,.4)))-37.);M(d+n*1.1,10);M(el(p-vec3(-14,38,4),vec3(22,5,16))+n,13);`,{on:tas}),
kaya2:N([-40,-8,40,40],`float n=tasm(p,.6);float d=bx(p-vec3(0,8,0),vec3(26,18,20),8.);d=max(d,dot(p,normalize(vec3(.6,.7,.3)))-22.);M(d+n,10);M(bx(p-vec3(-24,3,10),vec3(11,9,9),4.)+n,10);M(el(p-vec3(6,22,4),vec3(14,4,12))+n,13);`,{on:tas}),
sunak:N([-72,-8,72,124],`float n=tasm(p,1.);M(cy(p-vec3(0,4,0),62,6.,2.)+n*.4,10);M(cy(p-vec3(0,14,0),46,6.,2.)+n*.4,10);
 {float a=atan(p.z,p.x);float d=max(length(p.xz)-24.+3.*abs(sin(a*4.)),abs(p.y-42.)-26.);M(d*.7+n*.4,10);}M(kon(p-vec3(0,72,0),22,34,7.,2.)+n*.3,10);
 M(ty(p-vec3(0,80,0),29,4.)+n*.3,10);M(cy(p-vec3(0,78,0),28,3.,1.),15);for(int i=0;i<16;i++){float f=float(i),a=f*2.4;M(sp(p-vec3(cos(a)*f*1.6,81.+h1(f)*2.,sin(a)*f*1.6),5.+h1(f+4.)*2.),14);}
 for(int i=0;i<8;i++){float a=float(i)*.785+.2;vec3 u=p-vec3(cos(a)*24.,42,sin(a)*24.);M(bx(u,vec3(2.2,9.,2.2),.6),i%2==0?14:10);}
 for(int i=0;i<5;i++){float f=float(i);float a=.3+f*.62;vec3 u=p-vec3(cos(a)*53.,10,sin(a)*53.);float h=6.+h1(f)*9.;M(cy(u-vec3(0,h*.5,0),3.6,h*.5+1.,1.),18);M(el(u-vec3(0,h+4.5,0),vec3(1.4,3.6,1.4)),14);}`,{on:tas,a:[.3,.2,0]}),
kapi:N([-190,-10,190,430],`float n=tasm(p,.8);vec3 z=p;z.x=abs(z.x);
 {vec3 u=z-vec3(138,0,0);float d=bx(u-vec3(0,170,0),vec3(42,172,40),2.);float sr=floor(p.y/30.);float x=u.x+mod(sr,2.)*18.;float c=min(15.-abs(mod(p.y,30.)-15.),18.-abs(mod(x,36.)-18.));d=max(d,-max(c-.9,-(d+2.)));M(d*.8+n*.5,10);M(bx(u-vec3(0,346,0),vec3(50,11,48),2.)+n*.5,10);for(int i=-1;i<2;i++)M(bx(u-vec3(float(i)*33.,370,0),vec3(11,18,44),2.)+n*.4,10);M(bx(u-vec3(0,10,0),vec3(50,18,48),3.)+n*.5,10);}
 {float d=bx(p-vec3(0,300,0),vec3(110,56,30),2.);float a=length(p.xy-vec2(0,196))-92.;float ac=min(a,max(z.x-92.,p.y-196.));float sr=floor(p.y/30.);float x=p.x+mod(sr,2.)*18.;float c=min(15.-abs(mod(p.y,30.)-15.),18.-abs(mod(x,36.)-18.));d=min(d,bx(p-vec3(0,160,0),vec3(110,160,30),1.));d=max(d,-ac);d=max(d,-max(c-.9,-(d+2.)));M(d*.8+n*.5,10);
  float k=max(abs(a-6.)-9.,-(p.y-190.));k=max(k,abs(p.z)-37.);M(k*.8+n*.4,10);M(max(max(ac,abs(p.z+22.)-3.),-p.y),15);
  // demir parmaklık
  float g=1e3;for(int i=-3;i<4;i++)g=min(g,length(vec2(p.x-float(i)*25.,p.z))-4.2);float yy=abs(mod(p.y,44.)-22.);g=min(g,length(vec2(yy,p.z-3.))-3.6);g=max(max(g,a>0.&&p.y>196.?a:-1e3),z.x-91.);M(max(g,8.-p.y)*.9,16);for(int i=-3;i<4;i++)M(cp(p,vec3(float(i)*25.,14,0),vec3(float(i)*25.,0,0),4.6,.4),16);}
 // kemerin tepesinde canavar başı
 {vec3 u=p-vec3(0,316,34);vec3 v=u;v.x=abs(v.x);float k=sm(el(u,vec3(19,17,15)),el(u-vec3(0,-11,8),vec3(12,9,11)),6.);k=max(k,-el(v-vec3(8,2,14),vec3(5,3.6,5)));M(k+n*.2,10);M(sp(v-vec3(8,2,10.),3.),14);M(dal(v,vec3(10,12,0),vec3(34,22,0),vec3(30,46,4),6.,1.),10);for(int i=0;i<2;i++)M(cp(v,vec3(3.+float(i)*5.,-16,15),vec3(3.+float(i)*5.,-25,16),1.8,.4),10);}
 for(int i=0;i<9;i++){float f=float(i);M(sar(p,vec3(i<6?-180.+f*15.:112.+(f-6.)*22.,352,49),50.+h1(f+3.)*190.,f+4.),13);}`,{on:tas,d:400,a:[0,.08,0]}),
tahta:N([-104,-26,104,14],`for(int i=0;i<5;i++){float f=float(i);vec3 u=p-vec3((h1(f)-.5)*5.,-4.+(h1(f+7.)-.5)*1.4,-26.+f*13.);M(bx(u,vec3(94.+h1(f+2.)*6.,4.6,6.2),1.),9);}
 for(int i=-1;i<2;i+=2){vec3 u=p-vec3(float(i)*66.,-12,0);M(bx(u,vec3(7,5,36),1.4),17);M(bx(u-vec3(0,6,0),vec3(9,8.2,37),1.),16);M(sp(u-vec3(0,2,37),2.6),16);}`,{a:[0,.42,0],g:'dun'}),
tasplat:N([-104,-40,104,14],`float n=tasm(p,1.);float x=p.x;float d=bx(p-vec3(0,-7,0),vec3(100,8,28),2.5);float yv=abs(mod(x,50.)-25.);d=max(d,-max(yv-1.,-(d+2.2)));M(d*.85+n*.4,10);
 float a=bx(p-vec3(0,-20,-4),vec3(80,8,20),3.);a=max(a,-(length(p.xy-vec2(0,-42))-23.));M(a*.85+n*.6,10);
 for(int i=0;i<6;i++){float f=float(i);M(cp(p,vec3(-88.+f*35.,-14,26),vec3(-86.+f*35.+h1(f)*6.,-20.-h1(f+3.)*14.,27),3.,.9)+n*.4,13);}for(int i=0;i<4;i++){float f=float(i);M(sar(p,vec3(-84.+f*52.,-2,30),18.+h1(f)*16.,f),13);}`,{on:tas,a:[0,.36,0]}),
kandil:N([-18,-118,18,6],`for(int i=0;i<11;i++){float f=float(i);vec3 u=p-vec3(0,-3.-f*6.4,0);if((i&1)==0)u.xz=u.zx;M(length(vec2(length(vec2(u.x,max(abs(u.y)-1.8,0.)))-2.3,u.z))-.95,16);}
 vec3 u=p-vec3(0,-92,0);M(kon(u-vec3(0,14.5,0),12,3,4.5,1.),5);M(cy(u-vec3(0,-13,0),11,2.,.8),5);M(kon(u-vec3(0,-18,0),1.5,8,3.4,.8),5);for(int i=0;i<6;i++){float a=float(i)*1.047;M(cp(u,vec3(cos(a)*10.,-12,sin(a)*10.),vec3(cos(a)*10.,11,sin(a)*10.),1.15,1.15),16);}M(el(u-vec3(0,-2,0),vec3(5.4,8.6,5.4)),14);`),
kafalar:N([-44,-6,44,42],`for(int i=0;i<7;i++){float f=float(i);vec3 c=i<4?vec3(-27.+f*18.,9,(h1(f)-.5)*10.):i<6?vec3(-17.+(f-4.)*24.,22,3):vec3(-3,33,1);vec3 u=p-c;u.xz*=r2((h1(f+2.)-.5)*2.4-.5);u.xy*=r2((h1(f+5.)-.5)*.7);float k=el(u-vec3(-1,2,0),vec3(10.4,9.6,9.4));k=sm(k,bx(u-vec3(5,-4.4,0),vec3(4.6,4.4,5.2),2.),3.);vec3 z=u;z.z=abs(z.z);k=max(k,-el(z-vec3(9,0,3.8),vec3(3.6,3.1,2.7)));k=max(k,-el(u-vec3(10,-4,0),vec3(2,2,1.4)));M(k,6);}`),
ot1:N([-40,-6,40,44],`float e=1e3;for(int i=0;i<18;i++){float f=float(i);float x=-26.+f*3.1;float l=20.+h1(f)*20.;float b=(h1(f+3.)-.5)*30.;e=min(e,dal(p,vec3(x,-4,(h1(f+9.)-.5)*14.),vec3(x+b*.1,l*.6,0),vec3(x+b,l,(h1(f+6.)-.5)*12.),2.1,.35));}M(e,13);`),
ot2:N([-34,-6,34,60],`float e=1e3;for(int i=0;i<9;i++){float f=float(i);float x=-14.+f*3.5;float l=30.+h1(f+20.)*24.;float b=(f-4.)*5.+(h1(f+3.)-.5)*8.;vec3 t=vec3(x+b,l,(h1(f+6.)-.5)*12.);e=min(e,dal(p,vec3(x*.5,-4,0),vec3(x+b*.1,l*.6,0),t,1.3,.7));M(el(p-t-vec3(b*.06,2,0),vec3(2.,6,2.)),12);}M(e,13);`),
mantar:N([-30,-6,30,36],`for(int i=0;i<5;i++){float f=float(i);vec3 u=p-vec3(-18.+f*9.,0,(h1(f)-.5)*16.);float h=10.+h1(f+1.)*14.,r=6.+h1(f+2.)*4.;M(cp(u,vec3(0,-3,0),vec3(1,h,0),2.6,1.8),18);float k=el(u-vec3(1,h,0),vec3(r,r*.75,r));k=max(k,-(u.y-h+1.));M(k,22);}`),
tabela:N([-46,-6,46,104],`p.xy*=r2(-.05);M(cy(p-vec3(0,46,0),4.4,52.,1.)+(fb(vec3(p.x*.3,p.y*.05,p.z*.3))-.5)*2.,17);{vec3 u=p-vec3(5,76,5);u.xy*=r2(.08);float d=bx(u,vec3(31,9.5,2.6),1.);d=max(d,(u.x-26.+abs(u.y)*1.1)*.7);M(d,9);}{vec3 u=p-vec3(-7,52,5);u.xy*=r2(-.1);float d=bx(u,vec3(28,8.5,2.6),1.);d=max(d,(-u.x-23.+abs(u.y)*1.1)*.7);M(d,9);}M(sp(p-vec3(0,76,9),1.8),16);M(sp(p-vec3(0,52,9),1.8),16);M(el(p-vec3(0,0,0),vec3(16,5,12))+(fb(p*.2)-.5)*4.,13);`),
bayrak_d:N([-8,-10,8,214],`M(cp(p,vec3(0,-6,0),vec3(0,196,0),3.2,2.4),17);M(el(p-vec3(0,203,0),vec3(4.4,9,2.6)),16);M(ty(p-vec3(0,192,0),3.2,1.6),16);`),
// uzak yapılar
kale:N([-330,-20,330,590],`float n=tasm(p,.5);
 for(int i=0;i<8;i++){float f=float(i);float X=-270.+f*76.+h1(f)*20.;float H=150.+h1(f+2.)*110.+(i==4?170.:0.)+(i==3?70.:0.);float R=26.+h1(f+5.)*12.+(i==4?12.:0.);vec3 u=p-vec3(X,0,(h1(f+7.)-.5)*60.);
  float d=max(max(length(u.xz)-R,u.y-H),-u.y-20.);vec3 v=u;float ac=abs(mod(u.y,64.)-32.)-7.;float pc=max(max(ac,abs(u.x-R*.2)-2.6),-u.z);d=max(d,-pc);M(d*.8,10);if(u.y<H-12.&&h1(f+floor(u.y/64.)*3.)>.45)M(max(max(length(u.xz)-R+2.,max(ac,abs(u.x-R*.2)-2.6)),-u.z),14);
  M(max(length(u.xz)-R-5.,abs(u.y-H+4.)-7.),10);M(kon(u-vec3(0,H+R*1.5,0),R+7.,.5,R*1.55,1.),5);M(cp(u,vec3(0,H+R*3.,0),vec3(0,H+R*3.+16.,0),1.6,.6),16);}
 {float d=bx(p-vec3(0,56,0),vec3(300,76,30),1.);d=max(d,-max(p.y-122.,abs(mod(p.x,22.)-11.)-5.));M(d*.8,10);}
 M(el(p-vec3(0,-34,0),vec3(400,70,120))+n*4.,10);`,{on:tas,z:1.2,d:420,a:[.1,.02,0]}),
// yer dokuları (paketle.py uçları birbirine bağlar): tek=bağlantı payı
zemin_ust:N([0,-72,560,32],`float y0=-3.+1.6*sin(p.x*.0224*2.)+(ns(vec3(p.xz*.05,1))-.5)*3.;
 {float d=bx(p-vec3(280,-46,2),vec3(400,46.,38),2.);M((d+(fb(p*.05)-.5)*9.)*.8,19);}
 // kaldırım taşları
 for(int s=0;s<3;s++){float z=30.-float(s)*24.;float x=p.x+float(s)*19.;float c=floor(x/39.3846);for(int k=-1;k<2;k++){float i=c+float(k);float r=h1(mod(i,13.)+float(s)*57.);if(r<.13)continue;vec3 u=vec3(x-(i+.5)*39.3846,p.y+7.-r*3.5,p.z-z);u.xy*=r2((r-.5)*.14);M(bx(u,vec3(17.4-r*3.,8.4,10.8),3.6)+(fb(p*.16)-.5)*2.,10);}}
 // yüze gömülü taş sırası
 {float sr=min(floor(p.y/22.),-1.);float x=p.x+sr*17.;float c=floor(x/46.5455);for(int k=-1;k<2;k++){float i=c+float(k),r=h1(mod(i,11.)*3.1+sr*17.);if(r<.3)continue;vec3 u=vec3(x-(i+.5)*46.5455,p.y-(sr+.5)*22.,p.z-40.);u.xy*=r2((r-.6)*.4);M(bx(u,vec3(12.+r*9.,8.6,7.),4.)+(fb(p*.16)-.5)*2.,10);}}
 // ön kenardaki ot öbekleri
 {float c=floor(p.x/3.41333);float e=1e3;for(int k=-4;k<5;k++){float i=c+float(k),j=mod(i,150.),r=h1(j*1.7);float m=.5+.24*sin(j*.0418879*3.+1.)+.2*sin(j*.0418879*7.)+.12*sin(j*.0418879*16.+2.)+(r-.5)*.25;if(m<.5)continue;float x=(i+.5)*3.41333+(r-.5)*3.;float l=(8.+h1(j+11.)*13.)*smoothstep(.45,.75,m);float b=(h1(j+40.)-.5)*15.;e=min(e,dal(p,vec3(x,-9.-r*3.,39.+r*6.),vec3(x+b*.1,-6.+l*.6,43.+r*3.),vec3(x+b,-6.+l,44.+r*4.),1.5,.3));}M(e*.85,13);}
 // toprağa sarkan yosun
 {float m=smoothstep(.5,.8,.5+.3*sin(p.x*.0122718*2.+2.)+.25*sin(p.x*.0122718*5.));float al=-13.-m*9.*(1.+.6*sin(p.x*.5)*ns(vec3(p.x*.2,1,1)));M(max(bx(p-vec3(280,-10,38),vec3(400,14,8.5),5.)+(fb(p*.22)-.5)*5.+(1.-m)*9.,(al-p.y)*.6),13);}`,{on:tas,a:[0,.24,0],g:'zem',tek:48}),
zemin_ic:N([0,0,400,400],`float d=p.z+(fb(p*.03)-.5)*10.;M(d*.8,19);
 {float sr=floor(p.y/40.);for(int j=-1;j<2;j++){float s=sr+float(j);float x=p.x+s*29.;s=mod(s,9.);float c=floor(x/60.);for(int k=-1;k<2;k++){float i=c+float(k),r=h1(mod(i-floor(s*0.),6.)*3.1+s*17.);if(r<.62)continue;vec3 u=vec3(x-(i+.5)*60.,p.y-(sr+float(j)+.5)*40.,p.z+5.);u.xy*=r2((r-.7)*.9);M((bx(u,vec3(13.+r*13.,10.+h1(r*9.)*7.,9.),6.)+(fb(p*.1)-.5)*4.)*.8,10);}}}
 for(int i=0;i<0;i++){float f=float(i);M(dal(p,vec3(h1(f)*400.,h1(f+1.)*400.,1),vec3(h1(f+2.)*400.,h1(f+3.)*400.,7),vec3(h1(f+4.)*400.,h1(f+5.)*400.,1),4.,1.5)+(fb(p*.2)-.5)*2.,17);}`,{on:tas,a:[0,0,0],z:1.28,g:'zemi',tek:40,d:60}),
// simgeler
s_vur:{g:'sim',pis:1,k:[-50,-50,50,50],a:[.2,.1,-.72],d:140,on:'',s:''},
s_kalkan:{g:'sim',pis:1,k:[-44,-46,44,42],a:[1.25,.05,.1],d:140,s:''},
s_yuz:{g:'sim',pis:1,k:[-34,-14,34,56],a:[.62,-.04,0],d:140,s:''},
s_atil:{g:'sim',pis:1,k:[-50,-42,46,44],a:[.42,.1,-.28],d:140,s:`
 {vec3 q=p-vec3(12,6,0);q*=.8;float b=sm(el(q-vec3(1,-18,0),vec3(11.5,8,9)),el(q-vec3(13,-21,0),vec3(13,6.4,8.6)),5.);b=max(b,-(q.y+25.));M(b,1);M(max(b-1.,q.y+22.),5);M(kon(q-vec3(-.5,2,0),8.4,12.,17.,2.),1);M(ty(q-vec3(-.5,18,0),11.8,2.),2);M(ty(q-vec3(-.5,-13,0),8.8,1.8),2);M(cp(q,vec3(11,12,0),vec3(8.6,-9,0),2.4,1.8),2);}
 for(int i=0;i<3;i++){float f=float(i);M(max(cp(p,vec3(-6.-f*2.,18.-f*19.,6),vec3(-44.+f*5.,22.-f*17.,2),4.6,.5),-1e3),4);}`},
s_zipla:{g:'sim',pis:1,k:[-46,-46,46,46],a:[.3,.1,0],d:140,s:`
 {vec3 z=p;z.x=abs(z.x);for(int i=0;i<2;i++){vec3 u=z-vec3(0,24.-float(i)*30.,0);float d=max(cp(u,vec3(0,6,0),vec3(27,-16,0),8.4,6.4),abs(u.z)-5.6);M(d,i==0?2:1);M(cp(u,vec3(0,6,5.4),vec3(26,-15,5.4),2.2,1.6),i==0?1:2);}}`},
s_ozel:{g:'sim',pis:1,k:[-48,-48,48,48],a:[.2,.1,0],d:140,s:`
 for(int i=0;i<8;i++){float a=float(i)*.785+.2;vec3 y=vec3(cos(a),sin(a),0);M(cp(p,y*15.,y*(i%2==0?44.:34.),8.,.6),i%2==0?14:4);}
 M(tz(p-vec3(0,0,3),21,4.),2);M(cz(p,19,5.,2.),5);{vec3 u=p-vec3(0,-1,7);vec3 z=u;z.x=abs(z.x);float a=bx(u-vec3(0,-3,0),vec3(8,8.5,2.6),1.);for(int i=-1;i<2;i++)a=min(a,bx(u-vec3(float(i)*6.4,8.6,0),vec3(2.3,3.6,2.6),.6));a=min(a,bx(u-vec3(0,5,0),vec3(9.6,1.7,3.2),.6));a=max(a,-bx(u-vec3(0,-8,2),vec3(3,5,5),1.));M(a,1);}`},
};
const K=require('./karakter.cjs'),X=module.exports;
X.s_vur.s='p.y+=30.+0.;p*=1.;'+K.sv_kilic.s;X.s_vur.k=[-52,-52,52,52];X.s_vur.s='p*=1.0;p.y+=34.;'+K.sv_kilic.s;
X.s_kalkan.on=K.sv_kalkan.on;X.s_kalkan.s=K.sv_kalkan.s;X.s_yuz.s=K.sv_kafa.s;
