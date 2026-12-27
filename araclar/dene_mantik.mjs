// Oyun mantığını ekransız dener: node araclar/dene_mantik.mjs [sınıf] [tohum]
// 1) harita ve görev verisi tutarlı mı  2) 50 görev baştan sona yapılabiliyor mu  3) basit bot her haritada gezip dövüşür
import fs from 'fs';import {dunyaKur,kayitYap,xpGerek,dukkan} from '../site/js/mantik/dunya.js';import {durum,adet} from '../site/js/mantik/gorev.js';
const K=new URL('../site/veri/',import.meta.url).pathname,j=a=>JSON.parse(fs.readFileSync(K+a+'.json')),veri={siniflar:j('siniflar'),dusmanlar:j('dusmanlar'),gorevler:j('gorevler'),yetenekler:j('yetenekler'),esyalar:j('esyalar')},V=veri.gorevler;
const AD=fs.readdirSync(K+'bolge').filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5)),B=Object.fromEntries(AD.map(a=>[a,j('bolge/'+a)])),SN=process.argv[2]||'savasci',T=+process.argv[3]||1;let hata=0;const kotu=(...a)=>{hata++;console.log('HATA',...a)};
// 1) veri
for(const a of AD){const D=dunyaKur(B[a],veri,1);for(const k of D.kapilar){if(!B[k.hedef]){kotu(a,'kapı',k.hedef);continue}const H=k.hedef==a?D:dunyaKur(B[k.hedef],veri,1),o=H.A.odaBul(k.gx);if(!Number.isFinite(k.gx)||o&&(k.gx<o.x0||k.gx>o.x1))kotu(a,'kapı yeri',k.ad,k.gx)}for(const x of [...D.kisiler,...D.etk])if(!Number.isFinite(D.A.yer(x.x)))kotu(a,'yer yok',x.x)}
{const D=dunyaKur(B.dunya,veri,1);for(const i in V)for(const u of ['vy','dy'])if(!B[V[i][u].b])kotu(i,u);for(const i in V)if(!B[V[i].hedef.yer.b])kotu(i,'hedef yeri');const kod=new Set(D.kisiler.map(k=>k.kod));for(const i in V)if(!kod.has(V[i].veren)||V[i].don&&!kod.has(V[i].don))kotu(i,'kişi yok')}
// 2) görevler: oyuncu yerinden taşınır, düşman bir vuruşluk bırakılır; görev sayaçları gerçek vuruş ve tuşla ilerler
let D,b,kayit={sinif:SN};const bolge=(a,x)=>{if(D&&D.bolge.kod==a){git(x);return}if(b)kayit=kayitYap(b,a);D=dunyaKur(B[a],veri,T);b=D.oyuncuEkle(SN,x,kayit);git(x)},git=x=>{b.x=x;b.y=D.A.yer(x);b.vx=b.vy=0;b.oda=D.A.odaBul(x)},adim=(n,k=0)=>{for(let i=0;i<n;i++){b.can=b.canEn;D.adim([k])}};
const vur=d=>{for(let i=0;i<40&&d.hal!='olu';i++){d.can=Math.min(d.can,1);d.kalkanK=0;const x=d.x-(SN=='nisanci'||SN=='buyucu'?120:60);b.x=D.engel?Math.max(D.engel[0]+30,x):x;b.y=Math.max(D.A.yer(b.x),d.y);b.yon=1;adim(1,32);adim(9)}return d.hal=='olu'};
const yap=id=>{const q=V[id],h=q.hedef,y=h.yer,a=()=>durum(V,b,id)=='aktif';let z=0;
 if(h.tur=='konus'){bolge(q.dy.b,q.dy.x);return}bolge(y.b,y.x);adim(20);
 while(a()&&z++<60){if(h.tur=='kesif'){adim(30)}
  else if(h.tur=='oldur'){const n=[h.ne].flat(),L=D.dusmanlar.filter(d=>d.hal!='olu'&&n.some(k=>k==d.s.soy||k==d.tur)).sort((p,r)=>Math.abs(p.x-y.x)-Math.abs(r.x-y.x));if(L[0])vur(L[0]);else{git(y.x+(z%7-3)*900);adim(120)}}
  else if(h.tur=='bul'||h.tur=='sandik'){const L=D.etk.filter(e=>h.tur=='bul'?e.gorev==id&&!b.gz.a[id].t.includes(e.id):e.id==h.ne||'s_'+h.ne==e.id);if(!L[0]){z=99;break}git(L[0].x);adim(8);adim(2,512);adim(40)}
  else if(h.tur=='arena'){const A=D.arenalar.find(q=>q.kod==h.ne)||D.arenalar[0],s=D.etk.find(e=>e.t=='sancak'&&e.arena==A.kod);if(A.hal!='savas'){git(s?s.x:(A.x0+A.x1)/2);adim(8);if(s)adim(2,512);adim(60)}for(const d of D.dusmanlar.filter(d=>d.arena))vur(d);adim(60)}
 }if(a())kotu('görev bitmedi',id,V[id].ad,h.tur,h.ne,JSON.stringify(b.gz.a[id]))};
const say={};bolge('dunya',420);let fark=[];const kalan=new Set(Object.keys(V));while(kalan.size){let L=[...kalan].filter(i=>durum(V,b,i)=='var');if(!L.length){L=[...kalan].filter(i=>{const o=b.sv;b.sv=99;const d=durum(V,b,i)=='var';b.sv=o;return d});if(!L.length){kotu('açılmayan görev',[...kalan].join());break}const m=Math.min(...L.map(i=>V[i].sv||1));if(m<=b.sv){kotu('kilit',L);break}fark.push(b.sv+'→'+m);b.sv=m;b.xp=0;continue}
 const id=L.sort((p,r)=>(V[p].sv||1)-(V[r].sv||1))[0],q=V[id];bolge(q.vy.b,q.vy.x);adim(5);D.komut(b,{t:'gorevAl',id});if(durum(V,b,id)!='aktif'&&durum(V,b,id)!='tamam')kotu('alınmadı',id);yap(id);bolge(q.dy.b,q.dy.x);adim(5);D.komut(b,{t:'gorevVer',id});adim(20);if(!b.gz.b[id]){kotu('verilmedi',id,durum(V,b,id));}kalan.delete(id);say[q.hedef.tur]=(say[q.hedef.tur]||0)+1}
console.log(SN,'görevler',JSON.stringify(say),'son seviye',b.sv,'altın',b.altin,'iksir',b.iksir,'çanta',b.canta.length,'keşif',b.kesif.size,'beklemede kalan seviyeler',fark.join(' ')||'yok');
{const n=D.kisiler.filter(k=>k.is?.includes('tuccar'));for(const k of n)if(dukkan(D,b,k.kod).length!=6)kotu('dükkân',k.kod)}
// 3) bot: sağa yürür, yakındakine vurur, beceri ve iksir kullanır
for(const a of AD){const sv=B[a].sv||B[a].bolum?.[0].sv?.[1]||5,D=dunyaKur(B[a],veri,T),b=D.oyuncuEkle(SN,undefined,{sinif:SN,sv:Array.isArray(sv)?sv[1]:sv,iksir:5}),ol={};let r=T*7919,k=0,s=0,nan=0,enX=0,tk=0;const R=()=>(r=(r*1103515245+12345)&0x7fffffff)/0x7fffffff,UZ=SN=='nisanci'||SN=='buyucu'?430:95,t0=Date.now();let i=0;
 for(;i<60*200;i++){if(s--<=0){const y=D.dusmanlar.filter(e=>e.can>0&&Math.abs(e.x-b.x)<560).sort((p,c)=>Math.abs(p.x-b.x)-Math.abs(c.x-b.x))[0];k=2;s=6;if(y){const dx=y.x-b.x,z=R();k=dx>0?2:1;if(Math.abs(dx)<=UZ){k|=z<.55?32:z<.62?2048:z<.7?4096:z<.76?256:z<.88?128:64;s=z>.76&&z<.88?20:3}}if(b.can<b.canEn*.4)k|=1024;if(Math.abs(b.x-tk)<1&&i%36<18)k|=16;tk=b.x}
  D.adim([k]);for(const o of D.olay)ol[o.t]=(ol[o.t]||0)+1;enX=Math.max(enX,b.x);if(!Number.isFinite(b.x+b.y+b.vx+b.vy+b.can)||D.dusmanlar.some(e=>!Number.isFinite(e.x+e.y+e.can)))nan++}
 if(nan)kotu(a,'sayı bozuldu',nan);console.log(a.padEnd(11),'sv',b.sv,'x',enX|0,'ölen',D.say.olen,'düştü',ol.oyuncuOldu||0,'arena',D.arenalar.map(q=>q.hal).join(),'çanta',b.canta.length,'altın',b.altin,'ms/adım',((Date.now()-t0)/i).toFixed(3))}
console.log(hata?hata+' HATA':'hata yok');process.exit(hata?1:0);
