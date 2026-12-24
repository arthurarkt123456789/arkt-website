(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const stage=$('#stage'),calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const {sin,cos,PI,abs,min,max,atan2,acos,hypot,floor}=Math;

/* papier déchiré */
$$('.p>span,#billet>div,#suivant,#act a,#act button').forEach(e=>{
  const n=13,a=[];
  const j=()=>(rnd()*3.4).toFixed(1);
  for(let i=0;i<=n;i++)a.push(`${(i/n*100).toFixed(1)}% ${j()}px`);
  a.push(`calc(100% - ${j()}px) 48%`);
  for(let i=n;i>=0;i--)a.push(`${(i/n*100).toFixed(1)}% calc(100% - ${j()}px)`);
  a.push(`${j()}px 52%`);
  e.style.clipPath=`polygon(${a})`;
});
$$('.scene').forEach(s=>[...s.querySelectorAll('.p')].forEach((p,i)=>p.style.setProperty('--i',i)));

/* décor */
const pic=(x,y,w,h,c1,c2)=>{
  const b=y+h,k=h*.36,l=t=>x-w*t*.5,r=t=>x+w*t*.5;
  return `<g><path class="cut" fill="${c1}" d="M${x} ${y}L${r(.42)} ${y+h*.36} ${r(.6)} ${y+h*.62} ${r(1)} ${b}H${l(1)}L${l(.62)} ${y+h*.56} ${l(.34)} ${y+h*.38}z"/>
  <path fill="${c2}" d="M${x} ${y}L${x+w*.05} ${y+h*.3} ${x-w*.03} ${y+h*.55} ${x+w*.1} ${b}H${r(1)}L${r(.6)} ${y+h*.62} ${r(.42)} ${y+h*.36}z"/>
  <path fill="#fff" d="M${x} ${y}L${r(.42)} ${y+k} ${x+w*.13} ${y+k*.8} ${x+w*.07} ${y+k*1.25} ${x} ${y+k*.85} ${x-w*.07} ${y+k*1.3} ${x-w*.1} ${y+k*.85} ${l(.34)} ${y+h*.38}z"/></g>`};
const mongol=(x,y,s,c1,c2,k)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="ball ${k}"><path stroke="#fff4df" stroke-width="2" d="M-14 38-7 58M14 38 7 58"/><path class="cut" fill="${c1}" d="M0-42C32-42 42-16 36 4 31 22 18 34 13 42H-13C-18 34-31 22-36 4-42-16-32-42 0-42z"/><path fill="${c2}" d="M0-42C13-34 14 20 5 42H-5C-14 20-13-34 0-42zM-24-34C-33-16-24 24-13 42-28 26-48-8-24-34zM24-34C33-16 24 24 13 42 28 26 48-8 24-34z"/><path class="cut" fill="#7a4522" d="M-9 57H9L7 70H-7z"/></g></g>`;
const guirlande=(x1,y1,x2,y2,f,n)=>{
  const mx=(x1+x2)/2,my=(y1+y2)/2+f;let b='';
  for(let i=1;i<n;i++){const t=i/n,u=1-t;b+=`<circle class="bulb" r="5" fill="#f5c04a" cx="${u*u*x1+2*u*t*mx+t*t*x2}" cy="${u*u*y1+2*u*t*my+t*t*y2+5}"/>`}
  return `<path fill="none" stroke="#2b1020" stroke-width="2" d="M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}"/><g>${b}</g>`};
const sapin=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path class="cut" fill="#154534" d="M0-150 24-104 12-106 40-58 24-61 54 0H-54L-25-61-41-57-13-106-25-103z"/><path fill="#fff" d="M0-150 24-104 8-112-2-100-10-110-25-103zM40-58 20-68 8-56-8-68-20-56-41-57-30-76 30-76z" opacity=".93"/><g fill="#f5c04a"><circle cx="-14" cy="-34" r="5"/><circle cx="18" cy="-24" r="5"/><circle cx="4" cy="-86" r="5"/></g></g>`;
let sol='';const H=668,B=850,cs=['#7d0f16','#e4501b','#5d0b14','#a4151c'];
for(let r=0;r<5;r++)for(let c=0;c<8;c++){
  const y=t=>H+(B-H)*Math.pow(t/5,1.5),X=(i,t)=>195+(i-4)*(52+t*17);
  sol+=`<path class="tile" style="animation-delay:${(-rnd()*2.2).toFixed(2)}s" fill="${cs[(r*3+c*2+(r&1))%4]}" stroke="#2b1020" stroke-width="1.5" d="M${X(c,r)} ${y(r)}H${X(c+1,r)}L${X(c+1,r+1)} ${y(r+1)}H${X(c,r+1)}z"/>`}
const feu=(x,y,c,n=12)=>`<g>${Array.from({length:n},(_,i)=>{const a=i/n*2*PI,r=i&1?34:46;return `<path stroke="${c}" stroke-width="5" stroke-linecap="round" d="M${x+cos(a)*14} ${y+sin(a)*14}L${x+cos(a)*r} ${y+sin(a)*r}"/>`}).join('')}</g>`;
$('#monde').innerHTML=
  mongol(318,470,.62,'#a4151c','#f5c04a','b')+mongol(70,440,.92,'#e4501b','#fff4df','')+
  `<g id="feux">${feu(74,470,'#f5c04a')}${feu(322,440,'#ff8a4c')}${feu(200,500,'#fff4df')}</g>`+
  pic(72,500,250,200,'#cfdcf0','#7f8fb9')+pic(330,480,260,220,'#d9e4f4','#8b98c0')+pic(205,560,210,140,'#e9f0fa','#9aa8cc')+
  `<circle cx="195" cy="592" r="148" fill="none" stroke="#fff4df" stroke-width="17"/><circle cx="195" cy="592" r="148" fill="none" stroke="#e0a02c" stroke-width="10"/><circle cx="195" cy="592" r="146" fill="none" stroke="#ffe08a" stroke-width="3" stroke-dasharray="90 40"/>`+
  sapin(52,694,.95)+sapin(346,690,.82)+
  `<path fill="#fff" stroke="#fff4df" stroke-width="4" d="M-5 676 40 664 90 672 150 662 214 670 280 661 340 670 396 662V700H-5z"/>`+sol+
  guirlande(-6,404,200,452,34,9)+guirlande(200,452,396,396,34,9);
$$('.rideau').forEach(r=>{
  let s='<svg viewBox="0 0 200 800" preserveAspectRatio="none"><path fill="#a4151c" d="M0 0H200C194 260 199 520 190 800H0z"/>';
  for(let i=0;i<6;i++){const x=12+i*32;s+=`<path fill="${i&1?'#7d0f16':'#c4252b'}" d="M${x} 0H${x+13}C${x+8} 300 ${x+17} 560 ${x+7} 800H${x-5}C${x+5} 520 ${x-3} 260 ${x} 0z"/>`}
  r.innerHTML=s+'<path fill="none" stroke="#f5c04a" stroke-width="7" d="M197 0C191 260 196 520 187 800"/></svg>'});
if(!calme)for(let i=0;i<26;i++){const n=document.createElement('i'),t=3+rnd()*6;n.className='neige';const d=9+rnd()*9;
  n.style.cssText=`left:${rnd()*100-4}%;width:${t}px;height:${t}px;opacity:${.55+rnd()*.45};z-index:9;animation-duration:${d}s;animation-delay:${-rnd()*d}s`;$('#neiges').append(n)}

/* pantins articulés */
const M={th:56,sh:54,to:82,ua:46,fa:46,sx:21,hx:11},W={th:52,sh:52,to:72,ua:43,fa:43,sx:16,hx:9};
const seg=(id,l,w1,w2,f)=>`<path id="${id}" class="cut" fill="${f}" d="M${-w1} 0C${-w1} ${-w1*1.2} ${w1} ${-w1*1.2} ${w1} 0L${w2} ${l}C${w2} ${l+w2*1.2} ${-w2} ${l+w2*1.2} ${-w2} ${l}z"/>`;
const bras=(p,k,l,m,peau)=>`<g id="${p}${k}">${seg(p+k+'a',l.ua,8,6.5,m)}<g id="${p}${k}b">${`<path class="cut" fill="${m}" d="M-6.5 0C-6.5-8 6.5-8 6.5 0L5.5 ${l.fa-6}H-5.5z"/><circle class="cut" fill="${peau}" cy="${l.fa}" r="7"/><circle fill="#f5c04a" r="2.6"/>`}</g></g>`;
const jambe=(p,k,l,c,ch,d)=>seg(p+k+'a',l.th,9,7,c)+`<g id="${p}${k}b"><path class="cut" fill="${c}" d="M-7 0C-7-8 7-8 7 0L5 ${l.sh}H-5z"/><circle fill="#f5c04a" r="2.6"/></g><path id="${p}${k}c" class="cut" fill="${ch}" d="M${-6*d}-7L${6*d}-7C${16*d}-3 ${21*d} 0 ${20*d} 5H${-7*d}z"/>`;
const bonnet=`<path class="cut" fill="#c4252b" d="M-20-10C-18-34 2-44 22-34 36-28 39-14 37-6 28-18 22-18 19-10z"/><circle class="cut" fill="#fff" cx="37" cy="-3" r="6.5"/><path class="cut" fill="#fff" d="M-23-16C-10-21 10-21 23-16L22-7C10-11-10-11-22-7z"/>`;
const visage=`<g class="v"><path fill="none" stroke="#2b1020" stroke-width="2.2" stroke-linecap="round" d="M-11 0Q-7.500-4-4 0M4 0Q7.500-4 11 0M-6 8Q0 14 6 8"/><g fill="#e4501b" opacity=".45"><circle cx="-12" cy="6" r="3.600"/><circle cx="12" cy="6" r="3.600"/></g></g>`;
const flute=`<path class="cut" fill="#ffe9a8" d="M-6-40H6C7-24 4-17 1.500-14V2H-1.500V-14C-4-17-7-24-6-40z"/><path fill="#f5b52e" d="M-5.500-32H5.500C5-22 3-17 0-15-3-17-5-22-5.500-32z"/>`;
const pm='#f0c3a0',pw='#f3cdae',nz='#1c2547';
$('#couple').innerHTML=`<ellipse cx="0" cy="3" rx="112" ry="9" fill="#2b1020" opacity=".4"/>
<g id="H">${jambe('m','L',M,'#27315c','#2b1020',-1)}${jambe('m','R',M,'#27315c','#2b1020',1)}${bras('m','O',M,nz,pm)}
 <g id="mT"><path class="cut" fill="${nz}" d="M-25-82C-14-90 14-90 25-82L18-34 20 8H-20L-18-34z"/><path fill="#fff4df" d="M-9-87H9L0-42z"/><path fill="#c4252b" d="M-10-86 0-81 10-86V-74L0-79-10-74z"/><circle fill="#f5c04a" cy="-30" r="2.600"/><circle fill="#f5c04a" cy="-16" r="2.600"/>
 <g id="mH"><g transform="translate(0 20) scale(1.24) translate(0 -20)"><g class="v"><image href="pierre.webp" x="-25.4" y="-42" width="50.8" height="66"/></g><g transform="translate(0 -20) scale(1.16)">${bonnet}</g></g></g></g></g>
<g id="F">${jambe('w','L',W,pw,'#f5c04a',-1)}${jambe('w','R',W,pw,'#f5c04a',1)}${bras('w','O',W,pw,pw)}
 <path id="jupe" class="cut" fill="#e4501b"/><path id="jupe2" fill="#f5c04a"/>
 <g id="wT"><path class="cut" fill="#e4501b" d="M-17-72C-10-66 10-66 17-72L12-26 15 4H-15L-12-26z"/><path fill="#f5c04a" d="M-13-24H13L14-15H-14z"/>
 <g id="wH"><path class="cut" fill="#b9762f" d="M-22-6C-23-28 23-28 22-6 25 8 24 18 19 24H-19C-24 18-25 8-22-6z"/><path fill="${pw}" d="M-15-8H15C16 12 8 19 0 19-8 19-16 12-15-8z"/><g transform="translate(0 20) scale(1.24) translate(0 -20)"><g class="v"><image href="brigitte.webp" x="-26.6" y="-42" width="53.3" height="66"/></g><g transform="translate(0 -20) scale(1.16)">${bonnet}</g></g></g></g></g>
<g id="A">${bras('m','I',M,nz,pm)}<g id="FA">${bras('w','I',W,pw,pw)}</g><g id="v1">${flute}</g><g id="v2">${flute}</g></g>`;
$('#trio').innerHTML=`<g transform="translate(195 172)"><g id="b1">
<path class="cut" fill="#e4501b" d="M-26 6C-56 12-64 34-66 70L-70 300H70L66 70C64 34 56 12 26 6 12 18-12 18-26 6z"/>
<path fill="#1c2547" d="M-65 62-54 78-43 62-32 78-21 62-10 78 1 62 12 78 23 62 34 78 45 62 56 78 65 62V72L56 88 45 72 34 88 23 72 12 88 1 72-10 88-21 72-32 88-43 72-54 88-66 74z"/>
<path class="cut" fill="#f0c3a0" d="M-17-14H17V10C8 20-8 20-17 10z"/>
<g id="t1"><g transform="scale(.8)"><image href="xavier.webp" x="-50.2" y="-126" width="100.4" height="132"/><g transform="translate(0 -98) scale(2.06)">${bonnet}</g></g></g>
<g transform="translate(44 40)"><g id="k1"><path class="cut" fill="#e4501b" d="M-13 6C-15-14 15-14 13 6L10 -74H-10z"/><g id="q1" transform="translate(0 -72)"><path class="cut" fill="#e4501b" d="M-11 4V-44H11V4C11 12-11 12-11 4z"/><path class="cut" fill="#1c2547" d="M-13-52H13V-40H-13z"/><path class="cut" fill="#f0c3a0" d="M-13-54C-17-70-15-78-15-94-15-101-7-101-7-94V-100C-7-108 1-108 1-100V-98C1-106 9-106 9-98V-92C9-99 16-98 16-91L15-74 22-82C27-87 33-82 29-76L15-54z"/></g></g></g>
<g transform="translate(0 116) rotate(2)"><path class="cut" fill="#fff4df" d="M-55-14 54-16 56 13-53 15z"/><text text-anchor="middle" y="7" font-family="Brush,cursive" font-size="22" fill="#a4151c">Xavier</text></g></g></g><g transform="translate(94 268)"><g id="b0">
<path class="cut" fill="#154534" d="M-26 6C-56 12-64 34-66 70L-70 300H70L66 70C64 34 56 12 26 6 12 18-12 18-26 6z"/>
<path fill="#fff4df" d="M-65 62-54 78-43 62-32 78-21 62-10 78 1 62 12 78 23 62 34 78 45 62 56 78 65 62V72L56 88 45 72 34 88 23 72 12 88 1 72-10 88-21 72-32 88-43 72-54 88-66 74z"/>
<path class="cut" fill="#f0c3a0" d="M-17-14H17V10C8 20-8 20-17 10z"/>
<g id="t0"><g transform="scale(.8)"><image href="anne-sophie.webp" x="-53.8" y="-126" width="107.6" height="132"/><g transform="translate(0 -98) scale(2.20)">${bonnet}</g></g></g>
<g transform="translate(-44 40)"><g id="k0"><path class="cut" fill="#154534" d="M-13 6C-15-14 15-14 13 6L10 -74H-10z"/><g id="q0" transform="translate(0 -72)"><path class="cut" fill="#154534" d="M-11 4V-44H11V4C11 12-11 12-11 4z"/><path class="cut" fill="#fff4df" d="M-13-52H13V-40H-13z"/><path class="cut" fill="#f0c3a0" d="M-13-54C-17-70-15-78-15-94-15-101-7-101-7-94V-100C-7-108 1-108 1-100V-98C1-106 9-106 9-98V-92C9-99 16-98 16-91L15-74 22-82C27-87 33-82 29-76L15-54z"/></g></g></g>
<g transform="translate(0 116) rotate(-3)"><path class="cut" fill="#fff4df" d="M-55-14 54-16 56 13-53 15z"/><text text-anchor="middle" y="7" font-family="Brush,cursive" font-size="22" fill="#a4151c">Anne-Sophie</text></g></g></g><g transform="translate(298 268)"><g id="b2">
<path class="cut" fill="#1c2547" d="M-26 6C-56 12-64 34-66 70L-70 300H70L66 70C64 34 56 12 26 6 12 18-12 18-26 6z"/>
<path fill="#f5c04a" d="M-65 62-54 78-43 62-32 78-21 62-10 78 1 62 12 78 23 62 34 78 45 62 56 78 65 62V72L56 88 45 72 34 88 23 72 12 88 1 72-10 88-21 72-32 88-43 72-54 88-66 74z"/>
<path class="cut" fill="#f0c3a0" d="M-17-14H17V10C8 20-8 20-17 10z"/>
<g id="t2"><g transform="scale(.8)"><image href="arthur.webp" x="-44.8" y="-126" width="89.5" height="132"/><g transform="translate(0 -98) scale(1.83)">${bonnet}</g></g></g>
<g transform="translate(44 40)"><g id="k2"><path class="cut" fill="#1c2547" d="M-13 6C-15-14 15-14 13 6L10 -74H-10z"/><g id="q2" transform="translate(0 -72)"><path class="cut" fill="#1c2547" d="M-11 4V-44H11V4C11 12-11 12-11 4z"/><path class="cut" fill="#f5c04a" d="M-13-52H13V-40H-13z"/><path class="cut" fill="#f0c3a0" d="M-13-54C-17-70-15-78-15-94-15-101-7-101-7-94V-100C-7-108 1-108 1-100V-98C1-106 9-106 9-98V-92C9-99 16-98 16-91L15-74 22-82C27-87 33-82 29-76L15-54z"/></g></g></g>
<g transform="translate(0 116) rotate(3)"><path class="cut" fill="#fff4df" d="M-55-14 54-16 56 13-53 15z"/><text text-anchor="middle" y="7" font-family="Brush,cursive" font-size="22" fill="#a4151c">Arthur</text></g></g></g>`;
const E={};$$('#couple [id],#trio [id]').forEach(e=>E[e.id]=e);
const T=(id,s)=>E[id].setAttribute('transform',s),deg=a=>a*180/PI,f1=n=>n.toFixed(1);
function ik(ax,ay,tx,ty,l1,l2,b){
  let dx=tx-ax,dy=ty-ay,d=max(12,min(hypot(dx,dy),l1+l2-.5)),a=atan2(dy,dx);
  const k=acos(max(-1,min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))))*b,a1=a+k;
  const ex=ax+cos(a1)*l1,ey=ay+sin(a1)*l1,hx=ax+cos(a)*d,hy=ay+sin(a)*d;
  return{a1:deg(a1)-90,ex,ey,a2:deg(atan2(hy-ey,hx-ex))-90,hx,hy}}
function perso(p,L,q,s){ /* q:x,y,lean,tilt,fL,fR,hI,hO ; s:côté extérieur (-1 homme, 1 femme) */
  const le=q.lean*PI/180,rot=(x,y)=>[q.x+x*cos(le)-y*sin(le),q.y+x*sin(le)+y*cos(le)];
  T(p+'T',`translate(${f1(q.x)} ${f1(q.y)}) rotate(${f1(q.lean)})`);
  T(p+'H',`translate(0 ${-L.to-25}) rotate(${f1(q.tilt)})`);
  for(const[k,d]of[['L',1],['R',1]]){const f=q['f'+k],r=ik(q.x+d*L.hx,q.y,f[0],f[1]-6,L.th,L.sh,-d);
    T(p+k+'a',`translate(${f1(q.x+d*L.hx)} ${f1(q.y)}) rotate(${f1(r.a1)})`);
    T(p+k+'b',`translate(${f1(r.ex)} ${f1(r.ey)}) rotate(${f1(r.a2)})`);
    T(p+k+'c',`translate(${f1(r.hx)} ${f1(r.hy+2)})`)}
  const out={};
  for(const[k,d]of[['O',s],['I',-s]]){const h=q['h'+k],[ax,ay]=rot(d*L.sx,-L.to+6),r=ik(ax,ay,h[0],h[1],L.ua,L.fa,(h[2]||1)*d);
    T(p+k+'a',`translate(${f1(ax)} ${f1(ay)}) rotate(${f1(r.a1)})`);
    T(p+k+'b',`translate(${f1(r.ex)} ${f1(r.ey)}) rotate(${f1(r.a2)})`);out[k]=[r.hx,r.hy]}
  return out}
const pas=(x,ph,d,h=9)=>[x+cos(ph)*d,-max(0,sin(ph))*h],lisse=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
function pose(s,b){
  const m={},w={};let spin=0,fl=0,verres=0;
  if(s==3){const p=b*PI/2,k=sin(p); /* rumba */
    Object.assign(m,{x:-46+k*9,y:-103,lean:-k*7,tilt:k*7+4,fL:pas(-60,p,5),fR:pas(-32,p+PI,5),hI:[k*8,-138+cos(p)*6],hO:[-116,-150-k*26,1]});
    Object.assign(w,{x:46+k*11,y:-97,lean:-k*9,tilt:k*8-4,fL:pas(34,p+PI,5),fR:pas(58,p,5),hI:[k*8,-138+cos(p)*6],hO:[104+k*8,-214+k*22,1]});fl=k*9}
  else if(s==4){const p=b*PI,k=sin(p),c=b%8,t=lisse((c-3)/.8)*(1-lisse((c-7)/.8)),o=lisse((c-3.6)/3.2)*4*PI; /* salsa */
    const wx=44+t*2,hx=k*7*(1-t)+t*27,hy=-140-t*116;spin=o;
    Object.assign(m,{x:-46+k*5,y:-101-abs(k)*3,lean:-k*5+t*4,tilt:k*6+t*8,fL:pas(-62,p,9,13),fR:pas(-30,p+PI,9,13),hI:[hx,hy],hO:[-108+k*10,-128-k*20,1]});
    Object.assign(w,{x:wx+k*5*(1-t),y:-96-abs(k)*3,lean:k*6*(1-t),tilt:-k*7*(1-t),fL:pas(34,p+PI,8*(1-t),12*(1-t)),fR:pas(56-t*8,p,8*(1-t),12*(1-t)),hI:[hx,hy],hO:t>.5?[wx+42,-120,1]:[108,-176-k*24,1]});fl=k*8*(1-t);w.gonfle=t*20}
  else if(s==5){const p=b*PI/2,k=sin(p),z=max(0,sin(p*.5))**4;verres=1; /* toast */
    Object.assign(m,{x:-52+k*4,y:-104-abs(k)*2,lean:3+k*3,tilt:5+k*5,fL:[-68,0],fR:[-38,-max(0,k)*6],hI:[-15+z*6,-164-z*10],hO:[-102,-216+k*14,1]});
    Object.assign(w,{x:52+k*4,y:-98-abs(k)*2,lean:-3+k*3,tilt:-5+k*5,fL:[40,-max(0,-k)*6],fR:[64,0],hI:[15-z*6,-164-z*10],hO:[100,-208-k*14,1]});fl=k*6}
  else{const p=b*PI/3,k=sin(p); /* valse */
    Object.assign(m,{x:-31+k*13,y:-104+abs(k)*4,lean:k*6,tilt:k*6+6,fL:pas(-46+k*8,p,6),fR:pas(-18+k*8,p+PI,6),hI:[34+k*13,-124],hO:[-112+k*8,-176-k*28,1]});
    Object.assign(w,{x:36+k*13,y:-97+abs(k)*4,lean:k*7,tilt:k*6-7,fL:pas(24+k*8,p+PI,6),fR:pas(50+k*8,p,6),hI:[-20+k*15,-176],hO:[116+k*6,-176+k*28,1]});fl=-k*12}
  m.y-=8;w.y-=7;return{m,w,spin,fl,verres}}
function trio(b){for(let i=0;i<3;i++){const p=b*PI+i*1.3;
  T('b'+i,`translate(0 ${f1(-abs(sin(p/2))*7)}) rotate(${f1(sin(p/2)*1.5)})`);T('t'+i,`rotate(${f1(sin(p/2+.6)*5)})`);
  T('k'+i,`rotate(${[-20,16,20][i]})`);T('q'+i,`translate(0 -72) rotate(${f1([10,-6,-10][i]+sin(p)*20)})`)}}
function dessine(s,b){if(s==6)return trio(b);
  const{m,w,spin,fl,verres}=pose(s,b);
  let c=cos(spin);c=(c<0?-1:1)*max(.24,abs(c));
  const tr=`translate(${f1(w.x)} 0) scale(${c.toFixed(3)} 1) translate(${f1(-w.x)} 0)`;
  T('F',tr);T('FA',tr);
  const loc=h=>[w.x+(h[0]-w.x)/c,h[1],h[2]];
  const hm=perso('m',M,m,-1),hw=perso('w',W,{...w,hI:loc(w.hI)},1);
  E.wH.querySelector('.v').style.display=cos(spin)<-.05?'none':'';
  const g=w.gonfle||0,x=w.x,y=w.y,a=26+g,bas=y+52-g*.7;
  E.jupe.setAttribute('d',`M${x-14} ${y-3}L${x+14} ${y-3}C${x+20} ${y+18} ${x+a+fl-4} ${bas-14} ${x+a+fl+4} ${bas}Q${x+a*.55+fl} ${bas+9} ${x+a*.3+fl} ${bas+2}Q${x+fl} ${bas+11} ${x-a*.3+fl} ${bas+2}Q${x-a*.6+fl} ${bas+9} ${x-a+fl-4} ${bas}C${x-a+fl+4} ${bas-14} ${x-20} ${y+18} ${x-14} ${y-3}z`);
  E.jupe2.setAttribute('d',`M${x-a+fl-1} ${bas-9}Q${x+fl} ${bas+3} ${x+a+fl+1} ${bas-9}L${x+a+fl+2} ${bas-4}Q${x+fl} ${bas+8} ${x-a+fl-2} ${bas-4}z`);
  E.v1.style.display=E.v2.style.display=verres?'':'none';
  if(verres){T('v1',`translate(${f1(hm.I[0])} ${f1(hm.I[1])}) rotate(8)`);T('v2',`translate(${f1(hw.I[0])} ${f1(hw.I[1])}) rotate(-8)`)}}

/* musique originale, jouée par le navigateur */
const BPM=112,SP=60/BPM;let ctx,sortie,bruit,prochain=0,pasN=0,muet=false;
const hz=n=>440*2**((n-69)/12);
function note(t,n,d,v,type='triangle',fc=2600){const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();o.type=type;o.frequency.value=hz(n);f.type='lowpass';f.frequency.value=fc;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(f).connect(g).connect(sortie);o.start(t);o.stop(t+d+.02)}
function tic(t,d,v,fc,q=1){const s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();s.buffer=bruit;f.type='bandpass';f.frequency.value=fc;f.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f).connect(g).connect(sortie);s.start(t,0,d+.02)}
const ACC=[[45,57,60,64],[50,57,62,65],[43,55,59,65],[48,55,60,64],[41,57,60,65],[50,57,62,65],[40,56,59,64],[45,57,60,64]];
const CLAVE=[0,3,6,10,12],MONT=[0,2,3,5,6,8,10,11,13,14];
const MEL=[[0,76],[6,72],[8,74],[12,76],[16,77],[22,74],[24,72],[28,74],[32,71],[38,74],[40,77],[44,74],[48,76],[54,79],[56,76],[64,77],[70,76],[72,74],[76,72],[80,74],[86,77],[88,76],[92,74],[96,76],[102,74],[104,71],[108,68],[112,69]];
function sequence(N,t){ /* N : double croche */
  const mes=floor(N/16)%8,i=N%16,a=ACC[mes];
  if(CLAVE.includes(i))tic(t,.05,.5,2300,9);
  if(i%2==0)tic(t,.04,i%4==2?.13:.07,7000);
  if(i==4||i==12){note(t,88,.5,.03,'sine',9000);tic(t,.12,.07,9500,3)}
  if(i==0)note(t,a[0]-0,.5,.26,'triangle',900);
  if(i==6)note(t,a[0]+7,.4,.2,'triangle',900);
  if(i==12)note(t,a[0]+12,.35,.2,'triangle',900);
  if(MONT.includes(i)){const k=MONT.indexOf(i);note(t,a[1+k%3]+12,.24,.055,'sawtooth',1700)}
  const T=N%256;if(N>=64)for(const[p,n]of MEL)if(p==T%128){note(t,n+(T>=128&&n<74?12:0),.9,.085,'sine',9000);note(t,n+12,.4,.02,'sine',9000)}}
function graphe(c){ctx=c;sortie=c.createGain();sortie.gain.value=.75;const cp=c.createDynamicsCompressor();sortie.connect(cp).connect(c.destination);bruit=c.createBuffer(1,c.sampleRate*.5,c.sampleRate);const d=bruit.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
function lanceSon(){try{if(!ctx){graphe(new(window.AudioContext||window.webkitAudioContext)());prochain=ctx.currentTime+.35;
  setInterval(()=>{if(ctx.state!='running')return;if(prochain<ctx.currentTime-.3)prochain=ctx.currentTime+.05;while(prochain<ctx.currentTime+.4){sequence(pasN++,prochain);prochain+=SP/4}},90)}
  if(!muet)ctx.resume()}catch(e){}}

/* déroulé */
const scenes=$$('.scene'),barres=$('#barres');
barres.innerHTML='<i><b></b></i>'.repeat(7);const bs=[...barres.querySelectorAll('b')];
let s=0,arret=false,avant=performance.now(),horloge=0,img=-1;
function va(n){s=max(1,min(7,n));stage.dataset.s=s;$('#couple').classList.toggle('fini',s==7);scenes.forEach((e,i)=>e.classList.toggle('on',i==s-1));bs.forEach((b,i)=>b.style.transform=`scaleX(${i<s?1:0})`)}
$('#cadeau').onclick=()=>{if(s)return;lanceSon();$('#cadeau').classList.add('parti');stage.classList.add('ouvert');
  if(!calme)for(let i=0;i<46;i++){const c=document.createElement('i'),t=8+rnd()*12;c.className='conf';c.style.cssText=`width:${t}px;height:${t*(.5+rnd())}px;background:${['#f5c04a','#e4501b','#fff4df','#1c2547','#c4252b'][i%5]};--x:${(rnd()-.5)*115}cqw;--y:${-60+rnd()*95}cqh;--a:${rnd()*900-450}deg`;stage.append(c);setTimeout(()=>c.remove(),2300)}
  s=.5;setTimeout(()=>va(1),1300)};
const[prec,suiv]=$$('#nav button');
suiv.onclick=()=>{if(s>=1)va(s+1)};$('#suivant').onclick=suiv.onclick;prec.onclick=()=>{if(s>=1)va(s-1)};
addEventListener('keydown',e=>{if(s<1)return;if(e.key=='ArrowRight')suiv.onclick();if(e.key=='ArrowLeft')prec.onclick()});
$('#rejouer').onclick=()=>{va(1)};
$('#son').onclick=()=>{muet=!muet;$('#son .on').style.display=muet?'none':'';$('#son .off').style.display=muet?'':'none';$('#son').setAttribute('aria-label',muet?'Remettre le son':'Couper le son');if(ctx)muet?ctx.suspend():!arret&&ctx.resume()};
document.addEventListener('visibilitychange',()=>{if(ctx&&!muet&&!arret)document.hidden?ctx.suspend():ctx.resume()});
function boucle(t){const d=min(.1,(t-avant)/1000);avant=t;
  if(!arret&&!document.hidden){horloge+=d;
    const i=floor(horloge*14);if(i!=img&&!(calme&&img>=0&&i%14)){img=i;dessine(floor(s),i/14/SP)}}
  requestAnimationFrame(boucle)}
dessine(1,0);requestAnimationFrame(boucle);
window.__carte={va,dessine,graphe,fige:v=>arret=v,sequence,SP};
})();
