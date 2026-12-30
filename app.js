{
const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)];

/* 1. Isi teks dan foto dari data.js */
for(const el of $$('[data-isi]')){
  const k=el.dataset.isi, v=(ISI[k]||'').trim();
  if(!v){const i=document.createElement('i');i.className='nihil';i.textContent=el.dataset.ket+' belum diisi';el.replaceChildren(i);continue}
  const href=k==='email'?'mailto:'+v:k==='hp'?'tel:'+v.replace(/[^+\d]/g,''):k==='linkedin'&&/^https:\/\//.test(v)?v:k==='instagram'?'https://www.instagram.com/'+v.replace('@','')+'/':'';
  if(href){const a=document.createElement('a');a.href=href;a.textContent=v.replace(/^https:\/\/(www\.)?/,'');el.replaceChildren(a)}else el.textContent=v;
  el.style.fontStyle='normal';
}
/* foto dan logo: cari otomatis di folder, kalau tidak ada tampilkan kotak kosong */
const muat=src=>new Promise(ok=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src=src}), dicari={};
const cari=async dasar=>{if(window.ADA){const a=ADA.find(x=>x.startsWith(dasar+'.'));return a?(await muat(a))?.src??null:null}for(const x of ['png','jpg','jpeg','webp']){const im=await muat(dasar+'.'+x);if(im)return im.src}return null};
for(const f of $$('[data-foto]')){
  const map=f.dataset.map||'foto', dasar=map+'/'+f.dataset.foto, ket=f.dataset.ket;
  if(f.dataset.r)f.style.setProperty('--r',f.dataset.r);
  const wadah=document.createElement('div'),d=document.createElement('div');wadah.className='wadah';d.className='kosong';
  for(const [t,x] of [['b','Gambar kosong'],['span',ket],['small',f.dataset.foto+'.png']]){const e=document.createElement(t);e.textContent=x;d.append(e)}
  wadah.append(d);f.append(wadah);
  (dicari[dasar]??=cari(dasar)).then(src=>{if(!src)return;const im=new Image();im.className='isi';im.alt=ket;im.src=src;wadah.replaceChildren(im);f.classList.add('terisi')});
}

/* 2. Perbesar foto dan geser galeri */
const dlg=$('dialog'), lenisStop=v=>window.lenis&&(v?lenis.stop():lenis.start());
const buka=(im,dok)=>{const g=$('img',dlg);g.src=im.src;g.alt=im.alt;$('span',dlg).textContent=im.alt;dlg.classList.toggle('dok',!!dok);dlg.showModal();dlg.scrollTop=0;lenisStop(1)};
for(const b of $$('.lb')){const im=$('img',b);b.setAttribute('aria-label','Perbesar: '+im.alt);
  b.onclick=()=>{buka(im,b.classList.contains('dok'))}}
$('button',dlg).onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};dlg.onclose=()=>lenisStop(0);
/* galeri geser: bisa digeser jari atau lewat tombol */
for(const g of $$('.gulir')){const l=$('.jalur',g),t=$$('.pilih button',g),tanda=()=>{const n=Math.round(l.scrollLeft/l.clientWidth);t.forEach((b,i)=>b.setAttribute('aria-pressed',i===n))};
  t.forEach((b,i)=>b.onclick=()=>l.scrollTo({left:i*l.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));l.addEventListener('scroll',tanda,{passive:true})}

/* PAIS berputar sendiri ke kanan, bisa dijeda */
{const l=$('.layar'),r=$('.rel'),n=3,tb=$$('.pais .pilih button:not(.jeda)'),jd=$('.jeda'),diam=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const g=$$('img',r),kl=g[0].cloneNode();kl.alt='';kl.setAttribute('aria-hidden','true');r.append(kl);
  let i=0,henti=diam,tahan=false,terlihat=false,ulang=0;
  const tulis=()=>{const k=i%n;tb.forEach((b,x)=>b.setAttribute('aria-pressed',x===k));l.setAttribute('aria-label','Perbesar: '+g[k].alt)};
  const ke=(x,halus=true)=>{i=x;r.style.transition=halus&&!diam?'':'none';r.style.transform=`translateX(${-100*i}%)`;tulis()};
  const tanda=()=>{jd.classList.toggle('henti',henti);jd.setAttribute('aria-label',henti?'Putar otomatis':'Jeda putar otomatis')};
  r.addEventListener('transitionend',e=>{if(e.target===r&&i===n){ke(0,false);void r.offsetWidth}});
  tb.forEach((b,x)=>b.onclick=()=>{ulang=0;ke(x)});
  jd.onclick=()=>{henti=!henti;ulang=0;tanda()};
  l.onclick=()=>buka(g[i%n]);
  l.onpointerenter=e=>{if(e.pointerType==='mouse')tahan=true};l.onpointerleave=()=>tahan=false;
  const io=new IntersectionObserver(e=>terlihat=e[0].isIntersecting,{threshold:.4});io.observe(l);
  setInterval(()=>{if(henti||tahan||!terlihat||document.hidden||dlg.open)return;if(++ulang>=7){ulang=0;ke(i>=n?1:i+1)}},500);
  tulis();tanda()}
for(const x of $$('details'))x.addEventListener('toggle',()=>window.ScrollTrigger&&ScrollTrigger.refresh());
const rel=$('.geser'), geser=n=>rel.scrollBy({left:n*($('figure',rel).offsetWidth+16),behavior:'smooth'});
for(const b of $$('[data-ke]'))b.onclick=()=>geser(+b.dataset.ke);
rel.onkeydown=e=>{const n={ArrowLeft:-1,ArrowRight:1}[e.key];if(n&&e.target===rel){e.preventDefault();geser(n)}};

/* 3. Angka pembukuan dan simbol kode, dipakai di latar hitam dan planet Kontak */
const hero=$('.buka'), huruf=[...'0123456789','Rp','%','{','}','<','/>','=','+',';'], N=innerWidth<700?420:700;
let sprite=[];
const buatSprite=()=>{sprite=[];for(const w of ['#000','#eaecf0','#fe7f2d'])for(const h of huruf){const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.font='700 62px Jakarta,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=w;g.fillText(h,48,50);sprite.push(c)}};
const titik=Array.from({length:N},(_,i)=>{const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.399963;return{x:Math.cos(a)*r,y,z:Math.sin(a)*r,s:(i*7)%huruf.length+(i%9===0?huruf.length:0)}});
buatSprite();document.fonts?.load('700 62px Jakarta').then(()=>{buatSprite();lukisAngkasa(0);lukisOrbit()});

/* 3b. Kolase perjalanan. Foto kegiatan di baris atas supaya paling kelihatan. Ganti isi folder "puzzle" untuk ganti foto */
const URUT=['musabaqah','sertijab','sambutan','kepsek','sd-mengajar','kabinet', 'moderator','spectrum','rapat','sesi','otsuka','idx', 'kepanitiaan','podium','aula','tangan','legacy','studio', 'jaket','panggung','acara','mc','pakta','himadisa-2025'], CADANG=['sd-kepsek','himadisa','liga'];
const URUT_HP=['spectrum','idx','podium','otsuka','sambutan','sd-mengajar','kepanitiaan','moderator'];
const FOKUS={kabinet:'50% 60%',sertijab:'62% 30%',musabaqah:'45% 60%',negosiasi:'70% 60%',angkatan:'50% 40%',liga:'58% 50%','sd-mengajar':'55% 4%',sambutan:'48% 4%',moderator:'40% 30%',podium:'50% 12%',otsuka:'50% 60%',studio:'50% 30%',kepsek:'40% 8%',rapat:'60% 40%',legacy:'50% 85%',kepanitiaan:'50% 80%',spectrum:'50% 65%',idx:'50% 60%',himadisa:'50% 60%',lapangan:'50% 20%'};
var pz=$('.puzzle');let pw=0,ph=0,phone=null;
const keping=URUT.map((_,i)=>{const o=document.createElement('div'),d=document.createElement('div'),im=new Image();o.className='keping';im.alt='';im.decoding='async';d.append(im);o.append(d);pz.append(o);return{o,d,im,p:((i*47)%5-2)*16}});
const pasang=(k,n)=>{k.n=n;k.im.src='puzzle/'+n+'.webp';k.im.style.objectPosition=FOKUS[n]||'50% 50%'};
/* tata letak dihitung ulang tiap ukuran layar berubah, elemennya tetap sama */
const tata=()=>{
  const w=pz.clientWidth,h=pz.clientHeight;if(!w||(w===pw&&Math.abs(h-ph)<90))return;pw=w;ph=h;
  const hp=w<700,daftar=hp?URUT_HP:URUT,C=hp?2:6,B=daftar.length/C,a=w/C,b=h/B;
  if(hp!==phone){phone=hp;keping.forEach((k,i)=>{k.o.style.display=daftar[i]?'':'none';if(daftar[i])pasang(k,daftar[i])})}
  /* tiap foto dilebarkan 30% ke tetangganya, tepinya memudar, jadi semua melebur jadi satu */
  const lx=a*.3,ly=b*.3;
  keping.forEach((e,i)=>{if(!daftar[i])return;const k=i%C,r=Math.floor(i/C);
    Object.assign(e.o.style,{left:k*a-lx+'px',top:r*b-ly+'px',width:a+2*lx+'px',height:b+2*ly+'px'});
    const px=(k+.5)/C-.5,py=(r+.5)/B-.5,g=Math.hypot(px,py)||.2;e.dx=px/g;e.dy=py/g;e.j=g});
  /* keping yang tidak dipakai di HP tetap butuh arah */
  keping.forEach(e=>{e.dx??=0;e.dy??=1;e.j??=.5})};
tata();const ro=new ResizeObserver(tata);ro.observe(hero);

/* 3c. Keahlian: planet angka dengan logo yang mengorbit */
const ob=$('.orbit'),bl=$('.bola'),bg=bl.getContext('2d'),Q={ry:0,rx:-.3,v:.003,a:0,on:false,tarik:null,henti:false},ring=$$('.ring',ob);
const sat=$$('.sat',ob).map(b=>{const n=b.dataset.ikon;if(n)$('.ik',b).innerHTML=IKON[n];const r=+b.dataset.ring,s=$$(`.sat[data-ring="${r}"]`,ob);return{b,r,u:s.indexOf(b)/s.length*Math.PI*2+r*.5,nama:b.textContent.trim()}});
const pilihSat=s=>{for(const x of sat)x.b.setAttribute('aria-pressed',x===s);$('.ketsat h3').textContent=s.nama;$('.ketsat p').textContent=s.b.dataset.d};
for(const s of sat){s.b.onclick=()=>pilihSat(s);s.b.onpointerenter=e=>{if(e.pointerType==='mouse')Q.henti=true};s.b.onpointerleave=()=>Q.henti=false;s.b.onfocus=()=>Q.henti=s.b.matches(':focus-visible');s.b.onblur=()=>Q.henti=false}
pilihSat(sat[0]);
const lukisOrbit=()=>{const W=ob.clientWidth,H=ob.clientHeight,hp=W<600,e=Math.min(devicePixelRatio||1,2),w=Math.round(hp?W*.66:Math.min(H*.86,W*.44));
  if(bl.width!==w*e){bl.width=bl.height=w*e;bl.style.width=bl.style.height=w+'px'}
  bg.setTransform(e,0,0,e,0,0);bg.clearRect(0,0,w,w);const R=w*.36,ca=Math.cos(Q.ry),sa=Math.sin(Q.ry),cb=Math.cos(Q.rx),sb=Math.sin(Q.rx),o=[];
  for(const p of titik){const x=p.x*ca+p.z*sa,z0=p.z*ca-p.x*sa;o.push([p.y*sb+z0*cb,x,p.y*cb-z0*sb,p.s+huruf.length])}
  o.sort((m,n)=>m[0]-n[0]);for(const [z,x,y,s] of o){const k=3/(3.2-z),u=R*.125*k;bg.globalAlpha=.1+.8*(z+1)/2;bg.drawImage(sprite[s],w/2+x*R*k-u/2,w/2+y*R*k-u/2,u,u)}bg.globalAlpha=1;
  /* dua orbit miring berlawanan arah */
  const O=hp?[[W*.265,H*.21,-.3],[W*.405,H*.41,.08]]:[[W*.27,H*.2,-.2],[W*.43,H*.33,.12]];
  ring.forEach((r,i)=>{const [x,y,m]=O[i];r.style.cssText=`width:${2*x}px;height:${2*y}px;margin:${-y}px 0 0 ${-x}px;transform:rotate(${m}rad)`});
  for(const s of sat){const [x,y,m]=O[s.r],a=s.u+Q.a*(s.r?-.72:1),X=Math.cos(a)*x,Y=Math.sin(a)*y,z=Math.sin(a),k=.86+.2*z;
    s.b.style.transform=`translate(${(W/2+X*Math.cos(m)-Y*Math.sin(m)).toFixed(1)}px,${(H/2+X*Math.sin(m)+Y*Math.cos(m)).toFixed(1)}px) scale(${k.toFixed(3)})`;s.b.style.zIndex=z<-.12&&!hp?20+Math.round(z*10):60+Math.round(z*30);s.b.style.opacity=(.8+.2*z).toFixed(2)}};
ob.onpointerdown=e=>{if(e.target.closest('.sat'))return;Q.tarik=[e.clientX,e.clientY];ob.setPointerCapture(e.pointerId)};
ob.onpointermove=e=>{if(!Q.tarik)return;const dx=e.clientX-Q.tarik[0];Q.ry+=dx*.008;Q.a-=dx*.004;Q.v=Math.max(-.05,Math.min(.05,dx*.004));Q.rx+=(e.clientY-Q.tarik[1])*.004;Q.tarik=[e.clientX,e.clientY];lukisOrbit()};
ob.onpointerup=ob.onpointercancel=()=>Q.tarik=null;
const ib=new IntersectionObserver(e=>{Q.on=e[0].isIntersecting;if(Q.on)lukisOrbit()},{rootMargin:'80px'});ib.observe(ob);
const rb=new ResizeObserver(lukisOrbit);rb.observe(ob);

/* 3d. Angkasa: bintang, angka, dan simbol kode di belakang seluruh halaman */
const ak=$('.angkasa'),ag=ak.getContext('2d'),A={w:0,h:0,b:[],p:[],k:null,t:2};
const acak=(a,b)=>a+Math.random()*(b-a);
const isiAngkasa=()=>{const w=innerWidth,h=innerHeight;if(w===A.w&&Math.abs(h-A.h)<120)return;const e=Math.min(devicePixelRatio||1,1.5);A.w=w;A.h=h;A.e=e;ak.width=w*e;ak.height=h*e;const m=w*h;
  A.b=Array.from({length:Math.round(Math.min(230,m/5200))},()=>({x:Math.random()*w,y:Math.random()*h,d:Math.random(),f:Math.random()*6.28}));
  A.p=Array.from({length:Math.round(Math.min(105,m/(w<700?8600:10500)))},()=>{const d=Math.random();return{x:Math.random()*w,y:Math.random()*h,d,s:13+d*d*50,a:.12+d*.36,b:Math.random()*6.28,r:acak(-.3,.3),k:Math.floor(Math.random()*huruf.length)+(Math.random()<.35?2:1)*huruf.length}});lukisAngkasa(0)};
const lukisAngkasa=laju=>{const {w,h,e}=A,g=ag,t=performance.now()/1000;g.setTransform(e,0,0,e,0,0);g.clearRect(0,0,w,h);g.fillStyle='#eaecf0';
  for(const s of A.b){s.y-=.03+s.d*.1+laju*(.1+s.d*.35);if(s.y<-4)s.y+=h+8;if(s.y>h+4)s.y-=h+8;g.globalAlpha=(.25+.6*s.d)*(.65+.35*Math.sin(t*1.4+s.f));const u=.7+s.d*1.5;g.fillRect(s.x,s.y,u,u+Math.min(26,Math.abs(laju)*s.d*1.6))}
  for(const p of A.p){p.y-=.12+p.d*.45+laju*(.25+p.d*.9);p.x+=Math.sin(t*.6+p.b)*.3;if(p.y<-60)p.y+=h+120;if(p.y>h+60)p.y-=h+120;const q=p.r+Math.sin(t*.4+p.b)*.3,c=Math.cos(q)*e,n=Math.sin(q)*e;g.setTransform(c,n,-n,c,p.x*e,p.y*e);g.globalAlpha=p.a;g.drawImage(sprite[p.k],-p.s/2,-p.s/2,p.s,p.s)}
  /* komet angka lewat sesekali */
  g.setTransform(e,0,0,e,0,0);if(!A.k&&t>A.t)A.k={x:acak(-.1,.6)*w,y:acak(-.1,.35)*h,m:t,l:Array.from({length:13},()=>Math.floor(Math.random()*10))};
  if(A.k){const q=(t-A.k.m)/1.7;if(q>1){A.k=null;A.t=t+acak(3,6)}else A.k.l.forEach((n,i)=>{const z=q*w*.75-i*17;if(z<0)return;const u=25-i*1.35;g.globalAlpha=(1-i/13)*Math.sin(q*Math.PI)*.95;g.drawImage(sprite[n+huruf.length*(i<4?1:2)],A.k.x+z,A.k.y+z*.42,u,u)})}
  g.globalAlpha=1};
isiAngkasa();addEventListener('resize',isiAngkasa);

/* 3e. Kontak: angka berkumpul jadi logo, pecah lagi saat naik */
for(const a of $$('[data-tautan]')){const k=a.dataset.tautan,v=(ISI[k]||'').trim(),n=$('.nilai',a);
  if(!v){if(k==='x')continue;const i=document.createElement('i');i.className='nihil';i.textContent='belum diisi';n.append(i);continue}
  a.parentElement.hidden=false;n.textContent=v.replace(/^https:\/\/(www\.)?(linkedin\.com\/in\/)?/,'').replace(/\/$/,'');a.href=k==='email'?'mailto:'+v:k==='linkedin'?v:k==='whatsapp'?'https://wa.me/'+v.replace(/\D/g,'').replace(/^0/,'62'):(k==='x'?'https://x.com/':k==='github'?'https://github.com/':'https://www.instagram.com/')+v.replace('@','')+(k==='instagram'?'/':'');if(k!=='email'){a.target='_blank';a.rel='noopener'}}
const kontak=$('#kontak'),rk=$('.rakit'),rg=rk.getContext('2d'),K={t:1,on:false,w:0,h:0,e:1,p:[],mx:-999,my:-999},warna=new Map();
const capWarna=(h,c)=>{const k=h+c;let s=warna.get(k);if(!s){s=document.createElement('canvas');s.width=s.height=36;const g=s.getContext('2d');g.font='800 27px Jakarta,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=c.replace(/\d+/g,v=>Math.min(255,Math.round(+v*.62+98)));g.fillText(huruf[h],18,19);warna.set(k,s)}return s};
const contoh={};const ambil=async n=>{if(contoh[n])return contoh[n];const G=innerWidth<700?22:32,im=new Image();im.src='data:image/svg+xml;utf8,'+encodeURIComponent(IKON[n]);await im.decode();
  const c=document.createElement('canvas');c.width=c.height=G*4;const g=c.getContext('2d',{willReadFrequently:true}),z=Math.min(G*4/im.width,G*4/im.height),w=im.width*z,h=im.height*z;g.drawImage(im,(G*4-w)/2,(G*4-h)/2,w,h);const d=g.getImageData(0,0,G*4,G*4).data,o=[];
  for(let y=0;y<G;y++)for(let x=0;x<G;x++){const i=((y*4+2)*G*4+x*4+2)*4;if(d[i+3]<120)continue;const q=v=>Math.min(255,Math.round(v/36)*36);o.push([(x+.5)/G,(y+.5)/G,`rgb(${q(d[i])},${q(d[i+1])},${q(d[i+2])})`])}
  return contoh[n]={G,o}};
const susunLogo=async()=>{const R=rk.getBoundingClientRect();if(!R.width)return;K.e=Math.min(devicePixelRatio||1,2);K.w=R.width;K.h=R.height;K.atas=Math.max(1,K.h-kontak.offsetHeight);rk.width=K.w*K.e;rk.height=K.h*K.e;const p=[];
  for(const a of $$('[data-tautan]')){if(a.parentElement.hidden)continue;const {G,o}=await ambil(a.dataset.ikon),r=$('.lg',a).getBoundingClientRect(),B=rk.getBoundingClientRect(),L=r.width;
    for(const [x,y,c] of o)p.push({x:r.left-B.left+x*L,y:r.top-B.top+y*L,u:L/G*1.75,z:L/G,c,sx:acak(-.1,1.1)*K.w,sy:Math.pow(Math.random(),.55)*1.04*K.h,r:acak(-4,4),d:Math.random(),f:Math.random()*6.28,g:capWarna(Math.floor(Math.random()*huruf.length),c),ox:0,oy:0})}
  K.p=p;lukisLogo()};
const lukisLogo=()=>{const g=rg,e=K.e,t=performance.now()/1000;g.setTransform(e,0,0,e,0,0);g.clearRect(0,0,K.w,K.h);
  for(const p of K.p){let q=Math.max(0,Math.min(1,K.t*1.55-p.d*.55));q=1-Math.pow(1-q,3);const m=1-q,dx=p.x-K.mx,dy=p.y-K.my,j=Math.hypot(dx,dy),f=j<80?(80-j)*.5:0;p.ox+=((f?dx/j*f:0)-p.ox)*.16;p.oy+=((f?dy/j*f:0)-p.oy)*.16;
    const x=p.sx*m+p.x*q+Math.sin(t*1.3+p.f)*(.8+m*14)+p.ox,y=p.sy*m+p.y*q+Math.cos(t*1.1+p.f)*(.8+m*14)+p.oy,b=Math.max(0,Math.min(1,y/(K.atas*1.25))),l=1-m*(1-b*b*(3-2*b)),u=p.u*(1+m*1.3)*(.35+.65*l),a=p.r*m,c=Math.cos(a)*e,n=Math.sin(a)*e;g.setTransform(c,n,-n,c,x*e,y*e);if(q>.55){g.globalAlpha=(q-.55)*.8;g.fillStyle=p.c;g.fillRect(-p.z/2-.3,-p.z/2-.3,p.z+.6,p.z+.6)}if(l<.02)continue;g.globalAlpha=(.35+.65*q)*l;g.drawImage(p.g,-u/2,-u/2,u,u)}
  g.globalAlpha=1};
kontak.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const B=rk.getBoundingClientRect();K.mx=e.clientX-B.left;K.my=e.clientY-B.top});kontak.addEventListener('pointerleave',()=>K.mx=K.my=-999);
const ik=new IntersectionObserver(e=>K.on=e[0].isIntersecting);ik.observe(rk);
const rr=new ResizeObserver(susunLogo);rr.observe(rk);document.fonts?.ready.then(()=>{warna.clear();susunLogo()});

/* 4. Animasi: GSAP ScrollTrigger dan Lenis */
if(window.gsap&&window.ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger,SplitText);
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
    const lenis=window.lenis=new Lenis({autoRaf:true});
    lenis.on('scroll',ScrollTrigger.update);

    /* link menu: hitung posisi asli, karena bagian pembuka di-pin */
    const lompat=e=>{const l=e.target.closest('a[href^="#"]');if(!l)return;const t=$(l.getAttribute('href'));if(!t)return;e.preventDefault();
      const y=t===hero?0:t.getBoundingClientRect().top+scrollY;lenis.scrollTo(y,{duration:1.4,onComplete:()=>{t.tabIndex=-1;t.focus({preventScroll:true})}})};
    document.addEventListener('click',lompat);

    let tampak=true;
    let laju=0;const jalan=()=>{laju+=((lenis.velocity||0)*.35-laju)*.12;if(scrollY>innerHeight*.15)lukisAngkasa(laju);
      if(Q.on&&!Q.tarik){Q.v+=(.003+Math.min(.02,Math.abs(laju)*.0015)-Q.v)*.03;Q.ry+=Q.v;if(!Q.henti)Q.a+=.0026+Math.min(.02,Math.abs(laju)*.001);lukisOrbit()}
      if(K.on)lukisLogo()};gsap.ticker.add(jalan);
    /* warna langit berganti pelan tiap bagian */
    for(const s of $$('[data-bg]'))ScrollTrigger.create({trigger:s,start:'top 55%',end:'bottom 55%',onToggle:t=>t.isActive&&gsap.to(document.body,{backgroundColor:s.dataset.bg,duration:1,overwrite:'auto'})});
    /* keping ganti foto satu per satu, jadi puzzle-nya selalu hidup */
    let giliran=0,antre=[...CADANG];const ganti=setInterval(()=>{if(!tampak||scrollY>40||document.hidden||!keping.length)return;
      const aktif=keping.filter(k=>k.n!=='podium'&&k.o.style.display!=='none'),k=aktif[(giliran++*7+1)%aktif.length],lama=k.n,baru=antre.shift();antre.push(lama);const im=new Image();
      im.alt='';im.style.cssText='opacity:0;object-position:'+(FOKUS[baru]||'50% 50%');im.onload=()=>{k.d.append(im);gsap.to(im,{opacity:1,duration:1.6,ease:'sine.inOut',onComplete:()=>{pasang(k,baru);k.im.decode().catch(()=>{}).then(()=>im.remove())}})};im.src='puzzle/'+baru+'.webp'},2600);

    /* pembuka: huruf nama naik, foto datang dari segala sisi */
    const baris=$$('h1 span'), pecah=baris.map(s=>SplitText.create(s,{type:'chars',aria:'none'}));
    gsap.timeline({defaults:{ease:'power4.out'}})
      .from(pecah.flatMap(p=>p.chars),{yPercent:115,rotation:7,opacity:0,duration:1,stagger:.03},1.15)
      .from('.persona .wadah',{yPercent:30,opacity:0,duration:1},1.05)
      .from('.kata>*',{y:36,opacity:0,duration:.8,stagger:.12},1.5);
    /* keping datang dari kanan, kiri, atas, bawah, lalu nempel */
    keping.forEach((k,i)=>gsap.from(k.d,{x:k.dx*innerWidth*1.1,y:k.dy*innerHeight*1.2,rotation:k.p,scale:1.3,opacity:0,duration:1.6,delay:.1+(1-k.j)*.6+(i%4)*.06,ease:'power3.out'}));

    /* gradasi oranye dihitung dari posisi scroll, jadi di paling atas pasti penuh */
    const redup={v:1},slm=$('.selimut'),aturRedup=()=>slm.style.opacity=redup.v;
    /* scroll: kotak foto menyebar ke luar, latar jadi hitam. Scroll naik: menyusun lagi */
    gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:hero,start:'top top',end:()=>innerWidth<700?'+=65%':'+=100%',pin:true,scrub:true,invalidateOnRefresh:true,onToggle:t=>tampak=t.isActive||scrollY<innerHeight,onLeaveBack:()=>{redup.v=1;aturRedup()}}})
      .to(redup,{v:0,duration:.32,ease:'sine.inOut',onUpdate:aturRedup},.3)
      .to('.persona',{y:()=>innerHeight,duration:.7,ease:'power1.in'},.05)
      .to(keping.map(k=>k.o),{x:i=>keping[i].dx*innerWidth*1.15,y:i=>keping[i].dy*innerHeight*1.2,rotation:i=>keping[i].p*2.4,duration:.6,ease:'power2.in',stagger:{each:.008,from:'edges'}},0)
      .to(baris[0],{x:()=>-innerWidth,duration:.6,ease:'power1.in'},0)
      .to(baris[1],{y:()=>innerHeight,duration:.6,ease:'power1.in'},0)
      .to(baris[2],{x:()=>innerWidth,duration:.6,ease:'power1.in'},0)
      .to('.kata',{y:260,duration:.35,ease:'power1.in'},0)
      .to(hero,{backgroundColor:'rgba(0,0,0,0)',duration:.4},.3);

    /* kartu geser masuk saat turun, balik keluar saat naik */
    for(const f of $$('[data-dari]')){
      const isi=f.firstElementChild,arah=f.dataset.dari==='kiri'?-1:1;
      gsap.from(isi,{x:()=>arah*innerWidth*.7,rotation:arah*4,scale:.92,ease:'power2.out',scrollTrigger:{trigger:f,start:'top 100%',end:'top 42%',scrub:.6,invalidateOnRefresh:true}});
    }

    /* logo keahlian muncul dari planet, logo kontak dirakit dari angka */
    gsap.from('.orbit .ik',{scale:0,ease:'back.out(1.6)',stagger:.05,scrollTrigger:{trigger:'.orbit',start:'top 75%',end:'top 20%',scrub:.5}});
    gsap.fromTo(K,{t:0},{t:1,ease:'none',scrollTrigger:{trigger:kontak,start:'top 75%',end:'top 4%',scrub:.8}});
    gsap.from('.sapa span',{yPercent:60,opacity:0,ease:'power2.out',stagger:.15,scrollTrigger:{trigger:'.sapa',start:'top 92%',end:'top 50%',scrub:.6}});

    addEventListener('load',()=>ScrollTrigger.refresh());
    return()=>{document.removeEventListener('click',lompat);gsap.ticker.remove(jalan);K.t=1;lukisLogo();clearInterval(ganti);pecah.forEach(p=>p.revert());lenis.destroy();window.lenis=null};
  });
}
}
