import * as THREE from 'three';
import { build, MATS, WINDOWS, HC } from './scene.js';
THREE.ColorManagement.enabled=false;
const BASE=new URL('.',import.meta.url).href,EN=document.documentElement.lang=='en';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;

// Une entrée par pièce : contour au sol, cotes relevées sur le plan [x0,z0,x1,z1,texte]. Photos : [fichier, x, z, direction en degrés, 0 vers le haut du plan], positions estimées.
const PIECES=[
 {id:'entree',n:'Entrée',d:'2,69 m de large',t:'Vestiaire bordeaux et coin café, derrière l’ouverture taillée dans le béton',f:[[5950,1.9,4.95,78],[5949,2.2,4.9,62],[6054,4.3,4.25,245]],p:[[5.98,2.5],[8.66,2.5],[8.66,4.72],[3.8,4.72],[3.8,3.65],[5.98,3.65]],c:[[5.98,3.95,8.66,3.95,'2,69 m']],th:.35},
 {id:'cuisine',n:'Cuisine',d:'3,67 m de large, baie de 2,41 m',t:'Îlot en marbre, inox brossé et armoires vert émeraude',f:[[5923,1.6,7,20],[5964,0.75,2.75,35],[6063,1,2.5,55],[6214,0.5,1.9,62],[5946,1,4.6,38],[5961,0.6,2.75,32],[5952,0.9,5.1,35],[6122,2.6,2.6,300],[5978,2.5,1.9,85],[6124,0.7,1.9,78],[5975,0.8,1.4,95],[6183,2.5,1.3,110]],p:[[0,0],[3.67,0],[3.67,3.66],[2.95,3.66],[2.95,2.9],[0,2.9]],c:[[0,2.55,3.67,2.55,'3,67 m'],[.22,.665,.22,3.085,'2,41 m']],th:.55},
 {id:'sejour',n:'Séjour',d:'9,96 m × 3,70 m avec la cuisine et le salon',t:'D’un seul tenant avec la cuisine et le salon',f:[[5917,3,4.9,292],[5924,1.9,4.7,300],[6208,2.1,4.9,245],[6218,3.95,4.4,238],[6209,2.2,4.6,245],[6173,1.9,5.1,265],[6185,2.7,1.2,180],[5932,0.6,3.2,125],[5926,1.8,4.3,300]],p:[[0,2.9],[2.95,2.9],[2.95,3.66],[3.7,3.66],[3.7,5.4],[0,5.4]],c:[[2.5,0,2.5,9.96,'9,96 m'],[.22,3.896,.22,6.316,'2,41 m']],th:.75},
 {id:'salon',n:'Salon',d:'3,70 m de large, deux baies de 2,41 m',t:'Canapé contre le mur de béton, angle vitré sur deux façades',f:[[6019,3.2,5.4,232],[5940,2.9,7.9,188],[6194,0.4,5.55,135],[6202,0.8,6.6,92],[6200,0.9,7,105],[5943,2.6,8.4,262],[6172,1.5,5.8,72],[6201,1.4,6.4,92],[5938,1.7,8.1,215],[6228,3,8.5,178]],p:[[0,5.4],[3.7,5.4],[3.7,9.97],[0,9.97]],c:[[0,9.2,3.7,9.2,'3,70 m'],[-.25,7.14,-.25,9.56,'2,41 m'],[.093,10.25,2.513,10.25,'2,41 m']],th:.55},
 {id:'bureau',n:'Bureau ou chambre',d:'3,28 m de large, baie de 2,51 m',t:'Lit mural déjà intégré',f:[[5993,5.05,6.7,212],[5989,4.9,7.0,205],[5997,5.4,8.3,185]],p:[[3.91,4.72],[5.4,4.72],[5.4,7.54],[7.19,7.54],[7.19,9.97],[3.91,9.97]],c:[[3.91,8.25,7.19,8.25,'3,28 m'],[3.91,10.25,6.42,10.25,'2,51 m']],th:-.35},
 {id:'suite',n:'Suite',d:'3,24 m × 3,02 m, baie de 2,28 m',t:'Murs ocre, soubassement carrelé jaune, moquette léopard',f:[[6093,8.3,8.2,108],[6078,7.7,7.5,125],[6073,7.7,8.3,82],[6086,9.6,8.1,205],[6112,8.2,5.9,160]],p:[[7.25,7.54],[7.65,7.54],[7.65,6.95],[10.5,6.95],[10.5,9.97],[7.25,9.97]],c:[[7.25,9.72,10.5,9.72,'3,24 m'],[7.95,6.95,7.95,9.97,'3,02 m'],[7.46,10.25,9.75,10.25,'2,28 m']],th:-.45},
 {id:'dressing',n:'Dressing',d:'3,18 m × 2,51 m',t:'Entre l’entrée, la salle d’eau et la suite',f:[[6068,7.9,6.35,285],[6108,8.25,6.1,160]],p:[[5.48,5.17],[8.66,5.17],[8.66,6.95],[7.65,6.95],[7.65,7.47],[5.48,7.47]],c:[[5.48,6.3,8.66,6.3,'3,18 m'],[7.85,4.95,7.85,7.47,'2,51 m']],th:.3},
 {id:'eau',n:'Salle d’eau',d:'1,77 m × 3,09 m',t:'Carrelage vert d’eau et bleu nuit',f:[[6050,9.5,5.0,5]],p:[[8.74,3.51],[10.5,3.51],[10.5,6.61],[8.74,6.61]],c:[[8.74,5.7,10.5,5.7,'1,77 m'],[9.95,3.51,9.95,6.61,'3,09 m']],th:.4},
 {id:'wc',n:'WC',d:'0,76 m × 1,77 m',t:'Papier peint Spice Girls',f:[[6032,8.95,3.05,95]],p:[[8.74,2.67],[10.5,2.67],[10.5,3.44],[8.74,3.44]],c:[[9.8,2.67,9.8,3.44,'0,76 m']],th:.3},
 {id:'buanderie',n:'Buanderie',d:'1,82 m × 2,98 m',t:'Rangements sur toute la longueur, baie vitrée au fond',f:[],p:[[3.91,-.45],[6.58,-.45],[6.58,1.01],[5.73,1.01],[5.73,3.65],[3.91,3.65]],c:[[3.91,2.2,5.73,2.2,'1,82 m'],[5.4,0,5.4,2.98,'2,98 m'],[3.91,.5,6.58,.5,'2,67 m']],th:.3},
];
PIECES.push({id:'balcon',n:'Balcons',d:'Un par baie, sur deux façades',t:'Séparés par des piliers de béton',f:[[6173,-.2,5.2,265],[5937,1.3,10.8,188],[6221,-.75,5.3,262],[6030,1.6,9.2,190],[6176,1.2,5,272],[6140,.9,2,275],[6232,-.9,7.6,250]],p:[[-1.29,-.49],[-.4,-.49],[-.4,10.35],[10.75,10.35],[10.75,11.45],[-1.29,11.45]],c:[],th:-.75});
const photo=(n,s='')=>`${BASE}photos/appartement-marseille-${n}${s}.webp`;
if(EN){const T={entree:['Entrance','2.69 m wide','Burgundy cloakroom and coffee nook, behind the opening cut into the concrete'],cuisine:['Kitchen','3.67 m wide, 2.41 m window','Marble island, brushed steel and emerald green cabinets'],sejour:['Dining','9.96 m × 3.70 m with the kitchen and living area','One continuous space with the kitchen and living area'],salon:['Living','3.70 m wide, two 2.41 m windows','Sofa against the concrete wall, corner glazing on two façades'],bureau:['Study or bedroom','3.28 m wide, 2.51 m window','Built-in wall bed'],suite:['Main bedroom','3.24 m × 3.02 m, 2.28 m window','Ochre walls, yellow tiled headboard, leopard carpet'],dressing:['Dressing room','3.18 m × 2.51 m','Between the entrance, the shower room and the bedroom'],eau:['Shower room','1.77 m × 3.09 m','Sage green and midnight blue tiles'],wc:['WC','0.76 m × 1.77 m','Spice Girls wallpaper'],buanderie:['Laundry','1.82 m × 2.98 m','Full-length storage, glazed bay at the end'],balcon:['Balconies','One per window, on two façades','Separated by concrete piers']};for(const p of PIECES){[p.n,p.d,p.t]=T[p.id];for(const c of p.c)c[4]=c[4].replace(',','.')}}
const NR=PIECES.length+1;
const dedans=(p,x,z)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!=(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])r=!r;return r};
const region=(x,z)=>{const i=PIECES.findIndex(q=>dedans(q.p,x,z));return i<0?NR-1:i};

const cv=$('#vue'),st=$('#visite');let W=1,H=1,R;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true})}catch(e){cv.hidden=true;throw e}
R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setClearColor(0xffffff,1);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(20,1,1,120);
const U={uOmb:{value:null},uSel:{value:new Float32Array(NR)},uFoc:{value:0},uRise:{value:calme?1:0}};
const VS=`attribute float omb,reg;attribute vec2 luv;varying vec2 vU,vL;varying float vO,vS;varying vec3 vP,vN;uniform float uRise,uSel[${NR}];
void main(){vU=uv;vL=luv;vO=omb;vP=position;vN=normal;vS=uSel[int(reg+.5)];vec3 p=position;float d=clamp(uRise*2.2-length(p.xz-vec2(5.2,5.))*.16,0.,1.);d=1.-pow(1.-d,4.);if(p.y>0.)p.y*=mix(.004,1.,d);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
// Couleurs posées en aplat : ivoire au repos, teinte de la pièce quand elle est choisie
const FS=`precision highp float;varying vec2 vU,vL;varying float vO,vS;varying vec3 vP,vN;uniform sampler2D uOmb,uMap;uniform vec3 uK;uniform float uFoc,uS,uRise;uniform bool uVx,uTex,uCut,uFond,uUv,uPoche;
void main(){float o=uVx?vO:texture2D(uOmb,vL).r;o=o*o*2.;vec3 k=uK;
 if(uTex){vec3 a=abs(vN);vec4 t=texture2D(uMap,uUv?vU:(a.y>.6?vP.xz:a.x>a.z?vP.zy:vP.xy)/uS);if(uCut&&t.a<.5)discard;k=t.rgb;}
 float l=clamp(o/1.72,0.,1.08);
 if(uFond){float e=smoothstep(4.,1.,abs(vP.x-5.)-9.)*smoothstep(4.,1.,abs(vP.z-5.)-9.);float m=mix(1.,smoothstep(.0,1.,clamp(o/1.60,0.,1.)),e*uRise);gl_FragColor=vec4(uK*mix(vec3(.80,.785,.77),vec3(1.),m),1.);return;}
 if(uPoche){gl_FragColor=vec4(mix(uK,vec3(.90,.885,.87),uFoc*.72),1.);return;}vec3 iv=vec3(.965,.95,.93);vec3 c=mix(iv,k,vS);
 vec3 ombre=mix(vec3(.66,.63,.61),vec3(.50,.47,.47),vS);c*=mix(ombre,vec3(1.),smoothstep(.0,1.,l)*.55+l*.45);
 c=mix(c,mix(c,vec3(.965,.957,.945),.66),uFoc*(1.-vS));
 gl_FragColor=vec4(c+(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.,1.);}`;
const img=u=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ko(new Error(u));i.src=BASE+u});
async function charge(){
 const S=build(THREE),[A,H]=S.atlas,T={};
 const [om,ob]=await Promise.all([img('ombres.jpg'),img('ombres-objets.png'),...['marbre','leopard','damier','tigre'].map(async n=>{const t=T[n]=new THREE.Texture(await img(n=='tigre'?'tex-tigre.webp':`tex-${n}.jpg`));t.colorSpace=THREE.NoColorSpace;t.flipY=false;if(n!='tigre')t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true})]);
 const lt=new THREE.Texture(om);lt.flipY=false;lt.generateMipmaps=false;lt.minFilter=THREE.LinearFilter;lt.colorSpace=THREE.NoColorSpace;lt.needsUpdate=true;U.uOmb.value=lt;
 const c=document.createElement('canvas');c.width=ob.width;c.height=ob.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(ob,0,0);const px=x.getImageData(0,0,c.width,c.height).data;
 const B=new Map(),get=(m,vx)=>{const k=m+vx;if(!B.has(k))B.set(k,{m,vx,p:[],n:[],u:[],l:[],o:[],r:[],x:[],c:0});return B.get(k)};
 for(const q of S.charts){const g=get(q.mat,false),b=g.c,m=q.o.clone().addScaledVector(q.u,.5).addScaledVector(q.v,.5).addScaledVector(q.n,.08),r=region(m.x,m.z);
  for(const[s,t]of[[0,0],[1,0],[1,1],[0,1]]){const v=q.o.clone().addScaledVector(q.u,s).addScaledVector(q.v,t);g.p.push(v.x,v.y,v.z);g.n.push(q.n.x,q.n.y,q.n.z);g.u.push(s,t);g.l.push((q.x+s*q.w)/A,(q.y+t*q.h)/H);g.o.push(255);g.r.push(r)}g.x.push(b,b+1,b+2,b,b+2,b+3);g.c+=4}
 let off=0;for(const q of S.parts){const n=q.pos.length/3;const g=get(q.mat,true),b=g.c;let sx=0,sz=0;for(let i=0;i<n;i++){sx+=q.pos[i*3];sz+=q.pos[i*3+2]}const r=q.cap?NR-1:region(sx/n,sz/n);
  for(let i=0;i<n;i++){g.p.push(q.pos[i*3],q.pos[i*3+1],q.pos[i*3+2]);g.n.push(q.nor[i*3],q.nor[i*3+1],q.nor[i*3+2]);g.u.push(q.uv?q.uv[i*2]:0,q.uv?1-q.uv[i*2+1]:0);g.l.push(0,0);g.o.push(q.cap?242:px[(off+i)*4]);g.r.push(r)}
  for(const j of q.idx)g.x.push(b+j);g.c+=n;off+=n}
 const bl=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);bl.needsUpdate=true;
 for(const g of B.values()){const m=MATS[g.m],geo=new THREE.BufferGeometry(),f=(n,a,s)=>geo.setAttribute(n,new THREE.Float32BufferAttribute(a,s));f('position',g.p,3);f('normal',g.n,3);f('uv',g.u,2);f('luv',g.l,2);f('reg',g.r,1);geo.setAttribute('omb',new THREE.BufferAttribute(new Uint8Array(g.o),1,true));geo.setIndex(g.x);
  const h=m.c||'#ffffff',col=new THREE.Vector3(...[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255));
  const me=new THREE.Mesh(geo,new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS,side:g.vx?THREE.DoubleSide:THREE.FrontSide,uniforms:{...U,uK:{value:col},uMap:{value:m.t?T[m.t]:bl},uTex:{value:!!m.t},uCut:{value:g.m=='tigre'},uUv:{value:!!m.uv},uS:{value:m.s||1},uVx:{value:g.vx},uFond:{value:g.m=='fond'},uPoche:{value:g.m=='coupe'||g.m=='voisin'}}}));me.frustumCulled=false;if(g.m=='fond')me.renderOrder=-1;scene.add(me)}
 // vitrages
 const vm=new THREE.MeshBasicMaterial({color:0xcfe6ea,transparent:true,opacity:.26,depthWrite:false,side:THREE.DoubleSide});
 for(const[a,p,s,e]of[...WINDOWS,['z',-.25,3.91,5.73]]){const g=new THREE.PlaneGeometry(e-s,HC-.02);if(a=='x')g.rotateY(Math.PI/2);const m=new THREE.Mesh(g,vm);m.position.set(a=='x'?p:(s+e)/2,HC/2,a=='x'?(s+e)/2:p);scene.add(m);verres.push(m)}
}
const verres=[];

// ---------- caméra en orbite
const REPOS={volume:{th:.62,ph:.80},plan:{th:0,ph:.0001}};
const cur={x:5.0,z:5.3,th:.95,ph:.72,r:1.12},but={x:5.0,z:5.3,...REPOS.volume,r:1};let vue='volume',sel=-1,surv=-1,repos=performance.now();
const etroit=()=>innerWidth<=820;let decal=0;
function cadre(){ // recul nécessaire pour que la maquette tienne dans la zone libre de l'écran
 const f=Math.tan(cam.fov*Math.PI/360),w=W,h=H;const lw=etroit()?w-20:w*.74,lh=etroit()?h-12:h*.86;const D=vue=='plan'?(etroit()?[12.3,12.3]:[13,13.2]):[etroit()?17:15.6,etroit()?12.6:14];return Math.max(D[0]/2/(f*lw/h),D[1]/2/(f*lh/h))}
function centre(p){const b=p.p.reduce((b,[x,z])=>[Math.min(b[0],x),Math.max(b[1],x),Math.min(b[2],z),Math.max(b[3],z)],[99,-99,99,-99]);return{x:(b[0]+b[1])/2,z:(b[2]+b[3])/2,t:Math.max(b[1]-b[0],b[3]-b[2])}}
const ouvert=()=>sel>=0&&!etroit()&&PIECES[sel].f.length>0;
const tout=()=>{but.x=vue=='plan'&&etroit()?4.85:5;but.z=vue=='plan'&&etroit()?5.5:5.3;but.r=1};
function choisir(i,force){sel=i===sel&&!force?-1:i;const p=PIECES[sel];$$('#pieces button').forEach((b,j)=>b.setAttribute('aria-pressed',j==sel));
 if(p&&etroit()){tout();photos(p);const b=$$('#pieces button')[sel];b.parentElement.scrollTo({left:b.offsetLeft-innerWidth/2+b.offsetWidth/2,behavior:calme?'auto':'smooth'})}
 else if(p){const c=centre(p);if(p.id=='balcon'){but.x=4.6;but.z=5.8;but.r=ouvert()?1.42:1.05}else{but.x=c.x;but.z=c.z;but.r=Math.min(.95,(ouvert()?.46:.36)+c.t*(ouvert()?.10:.075))}if(vue=='volume'){but.th=cur.th+ecart(cur.th,p.th);but.ph=.60}photos(p)}
 else{tout();if(vue=='volume'&&!etroit()){but.th=cur.th+ecart(cur.th,.62);but.ph=.8}}
 $('#volet').classList.toggle('ou',!!p);$('#visite').classList.toggle('choisi',!!p);cotes();repos=performance.now()}
// ---------- photos de la pièce
const TAILLES=new Set([5964,5989,6019,6030,6078,6086,6093,6194,6200,6201,6202,6218,6228,6232]);
let np=0;const bande=$('#bande'),loupe=$('#loupe');
function photos(p){$('#nom').textContent=p.n;$('#dim').textContent=p.d;$('#txt').textContent=p.t;np=0;bande.hidden=!p.f.length;bande.replaceChildren(...p.f.map((f,i)=>{const b=document.createElement('button'),m=new Image();b.setAttribute('aria-label',EN?`Enlarge photo ${i+1}, ${p.n}`:`Agrandir la photo ${i+1}, ${p.n}`);m.loading=i?'lazy':'eager';m.alt=`${p.n}, photo ${i+1}`;m.src=photo(f[0]);{const g=TAILLES.has(f[0]);b.style.setProperty('--ar',g?'4/3':'3/4')}b.append(m);b.onclick=()=>{montre(i);loupe.showModal()};return b}));bande.scrollLeft=0;$('#volet').classList.toggle('vide',!p.f.length);$('#nav1').style.visibility=p.f.length>1?'':'hidden';compte()}
function compte(){const n=sel>=0?PIECES[sel].f.length:0;$('#n1').textContent=$('#n2').textContent=`${np+1} / ${n}`;[...bande.children].forEach((b,i)=>b.classList.toggle('vu',i==np))}
bande.addEventListener('scroll',()=>{if(sel<0)return;const n=PIECES[sel].f.length,m=bande.scrollWidth-bande.clientWidth;if(m<2)return;const i=Math.max(0,Math.min(n-1,Math.round(bande.scrollLeft/m*(n-1))));if(i!=np){np=i;compte()}},{passive:true});
const vers=(i,net)=>{const n=PIECES[sel].f.length;i=(i+n)%n;bande.scrollTo({left:n>1?i/(n-1)*(bande.scrollWidth-bande.clientWidth):0,behavior:net||calme?'auto':'smooth'});return i};
function montre(i){const f=PIECES[sel].f;np=(i+f.length)%f.length;$('#grande').src=photo(f[np][0]);$('#grande').alt=`${PIECES[sel].n}, photo ${np+1}`;loupe.querySelector('.fl').hidden=f.length<2;vers(np,true);compte()}
$('#p1').onclick=()=>vers(np-1);$('#s1').onclick=()=>vers(np+1);$('#p2').onclick=()=>montre(np-1);$('#s2').onclick=()=>montre(np+1);$('#lx').onclick=()=>loupe.close();$('#ferme').onclick=()=>choisir(sel);
{let x0=null;loupe.addEventListener('touchstart',e=>{x0=e.touches.length==1?e.touches[0].clientX:null},{passive:true});loupe.addEventListener('touchend',e=>{if(x0===null)return;const d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>45)montre(np+(d<0?1:-1))})}
loupe.addEventListener('click',e=>{if(e.target.id=='grande'||e.target==loupe)loupe.close()});loupe.addEventListener('keydown',e=>{if(e.key=='ArrowRight')montre(np+1);if(e.key=='ArrowLeft')montre(np-1)});
const ecart=(a,b)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d};
function voir(v){vue=v;$$('#vues button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==v));const q=REPOS[v];but.th=cur.th+ecart(cur.th,sel>=0&&v=='volume'&&!etroit()?PIECES[sel].th:q.th);but.ph=sel>=0&&v=='volume'&&!etroit()?.62:q.ph;if(sel<0||etroit())tout();cotes();repos=performance.now()}

// ---------- cotes
let traits=[],oeil=null;const vis={x:0,z:0,a:0,ok:0};const NS='http://www.w3.org/2000/svg';
const GENERAL=[[0,-.75,3.67,-.75,'3,67 m'],[3.91,-.75,6.58,-.75,'2,67 m'],[-1.65,0,-1.65,9.96,'9,96 m'],[0,11.9,3.7,11.9,'3,70 m'],[3.91,11.9,7.19,11.9,'3,28 m'],[7.25,11.9,10.5,11.9,'3,24 m'],[11.45,3.51,11.45,6.61,'3,09 m'],[11.45,6.95,11.45,9.97,'3,02 m']];
const NOMS={entree:[6.75,4.15,'Entrée'],cuisine:[1.55,2.62,'Cuisine'],sejour:[2.55,3.98,'Séjour'],salon:[1.6,7.45,'Salon'],bureau:[4.62,7.1,'Bureau'],suite:[8.75,8.55,'Suite'],dressing:[6.75,6.33,'Dressing'],eau:[9.62,5.15,'Salle','d’eau'],wc:[9.62,3.06,'WC'],buanderie:[5.12,1.75,'Buan-','derie'],balcon:[5.17,10.9,'Balcon']};let noms=[];
if(EN){Object.assign(NOMS,{entree:[6.75,4.15,'Entrance'],cuisine:[1.55,2.62,'Kitchen'],sejour:[2.55,3.98,'Dining'],salon:[1.6,7.45,'Living'],bureau:[4.62,7.1,'Study'],suite:[8.75,8.55,'Bedroom'],eau:[9.62,5.15,'Shower','room'],buanderie:[5.12,1.75,'Laun-','dry'],balcon:[5.17,10.9,'Balcony']});for(const g of GENERAL)g[4]=g[4].replace(',','.')}
function cotes(){const L=sel>=0?etroit()?[]:PIECES[sel].c:vue=='plan'&&!etroit()?GENERAL:[],s=$('#cotes');s.replaceChildren();noms=vue=='plan'?PIECES.map((p,i)=>{const[x,z,...l]=NOMS[p.id],t=document.createElementNS(NS,'text');t.setAttribute('class','nom'+(i==sel?' on':sel>=0?' loin':''));l.forEach((w,k)=>{const n=document.createElementNS(NS,'tspan');n.textContent=w;n.dataset.k=k-(l.length-1)/2;t.append(n)});if(i!=sel)s.append(t);return{t,v:new THREE.Vector3(x,.03,z),on:i!=sel}}).filter(n=>n.on):[];s.classList.toggle('g',sel<0);oeil=null;if(sel>=0&&PIECES[sel].f.length){const o=document.createElementNS(NS,'polygon'),c=document.createElementNS(NS,'circle');o.id='oeil';c.id='pt';c.setAttribute('r',6);s.append(o,c);oeil={o,c}}traits=L.map(([a,b,c,d,t])=>{const g=document.createElementNS(NS,'g'),l=[0,1,2].map(()=>g.appendChild(document.createElementNS(NS,'line'))),r=g.appendChild(document.createElementNS(NS,'rect')),x=g.appendChild(document.createElementNS(NS,'text'));x.textContent=t;const w=t.length*8+12;r.setAttribute('width',w);r.setAttribute('height',24);r.setAttribute('rx',12);if(sel<0)l.forEach(e=>e.style.stroke='var(--or)');s.append(g);return{g,l,r,x,w,a:new THREE.Vector3(a,.03,b),b:new THREE.Vector3(c,.03,d)}});}
const v1=new THREE.Vector3,v2=new THREE.Vector3;
function traceCotes(op){for(const n of noms){v1.copy(n.v).project(cam);const x=((v1.x+1)/2*W).toFixed(1),y=(1-v1.y)/2*H;for(const c of n.t.children){c.setAttribute('x',x);c.setAttribute('y',(y+c.dataset.k*15).toFixed(1))}n.t.style.opacity=Math.max(0,1-cur.ph*5)*U.uRise.value}
 for(const t of traits){v1.copy(t.a).project(cam);v2.copy(t.b).project(cam);const ax=(v1.x+1)/2*W,ay=(1-v1.y)/2*H,bx=(v2.x+1)/2*W,by=(1-v2.y)/2*H,L=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/L*6,ny=(bx-ax)/L*6,mx=(ax+bx)/2,my=(ay+by)/2;
  [[ax,ay,bx,by],[ax-nx,ay-ny,ax+nx,ay+ny],[bx-nx,by-ny,bx+nx,by+ny]].forEach((q,i)=>['x1','y1','x2','y2'].forEach((k,j)=>t.l[i].setAttribute(k,q[j].toFixed(1))));
  t.r.setAttribute('x',(mx-t.w/2).toFixed(1));t.r.setAttribute('y',(my-12).toFixed(1));t.x.setAttribute('x',mx.toFixed(1));t.x.setAttribute('y',(my+.5).toFixed(1));t.g.style.opacity=op}
 if(oeil){const f=PIECES[sel].f[np];if(f){const a=f[3]*Math.PI/180;if(!vis.ok||calme)Object.assign(vis,{x:f[1],z:f[2],a,ok:1});vis.x+=(f[1]-vis.x)*.14;vis.z+=(f[2]-vis.z)*.14;vis.a+=ecart(vis.a,a)*.14;const P=(x,z)=>{v1.set(x,.9,z).project(cam);return[((v1.x+1)/2*W).toFixed(1),((1-v1.y)/2*H).toFixed(1)]},p=P(vis.x,vis.z),q=[p];for(let i=-4;i<=4;i++){const b=vis.a+i*.11;q.push(P(vis.x+Math.sin(b)*1.15,vis.z-Math.cos(b)*1.15))}oeil.o.setAttribute('points',q.join(' '));oeil.c.setAttribute('cx',p[0]);oeil.c.setAttribute('cy',p[1]);oeil.o.style.opacity=oeil.c.style.opacity=U.uRise.value}}else vis.ok=0}

// ---------- interactions
$('#pieces').innerHTML=PIECES.map((p,i)=>`<button data-i="${i}" aria-pressed="false">${p.n}</button>`).join('');
$$('#pieces button').forEach((b,i)=>{b.onclick=()=>choisir(i);b.onpointerenter=e=>{if(e.pointerType=='mouse')surv=i};b.onpointerleave=()=>surv=-1});
$$('#vues button').forEach(b=>b.onclick=()=>voir(b.dataset.v));
const rc=new THREE.Raycaster();
function sous(e){const b=cv.getBoundingClientRect();rc.setFromCamera(new THREE.Vector2((e.clientX-b.left)/W*2-1,1-(e.clientY-b.top)/H*2),cam);const o=rc.ray.origin,d=rc.ray.direction;for(const y of[.4,0]){const h=(y-o.y)/d.y,i=PIECES.findIndex(q=>dedans(q.p,o.x+d.x*h,o.z+d.z*h));if(i>=0)return i}return-1}
const pt=new Map();let bouge=0,pince=0;
function glisse(dx,dy){if(etroit()||but.r>.98&&sel<0)return;const k=2*Math.tan(cam.fov*Math.PI/360)*cur.r*cadre._/H,c=Math.cos(cur.th),n=Math.sin(cur.th);but.x=Math.max(-.5,Math.min(10.5,but.x-(dx*c+dy*n)*k));but.z=Math.max(0,Math.min(10.5,but.z-(dy*c-dx*n)*k));cur.x=but.x;cur.z=but.z}
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);if(!pt.size)bouge=0;pt.set(e.pointerId,[e.clientX,e.clientY]);pince=0});
cv.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p){if(e.pointerType=='mouse'){surv=sous(e);cv.classList.toggle('main',surv>=0)}return}const dx=e.clientX-p[0],dy=e.clientY-p[1];pt.set(e.pointerId,[e.clientX,e.clientY]);bouge+=Math.abs(dx)+Math.abs(dy);repos=performance.now();
 if(pt.size==2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pince)zoom(pince/d);pince=d;glisse(dx/2,dy/2);return}
 if(bouge<6)return;if(vue=='plan')glisse(dx,dy);else{but.th-=dx*.006;but.ph=Math.max(.12,Math.min(1.22,but.ph-dy*.005))}});
const fin=e=>{if(!pt.delete(e.pointerId))return;if(e.type=='pointerup'&&bouge<6){const i=sous(e);if(i>=0)choisir(i);else if(sel>=0)choisir(sel)}if(e.pointerType!='mouse')surv=-1};cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);cv.addEventListener('pointerleave',()=>{if(!pt.size)surv=-1});
const zoom=k=>{if(etroit())return;but.r=Math.max(.32,Math.min(1.6,but.r*k));repos=performance.now()};
// geste à dominante horizontale : la maquette tourne, la page reste en place
{let d=null,tient=null;cv.addEventListener('touchstart',e=>{const t=e.touches[0];d=[t.clientX,t.clientY];tient=e.touches.length>1?true:null},{passive:true});
cv.addEventListener('touchmove',e=>{if(!d)return;if(tient===null){const x=Math.abs(e.touches[0].clientX-d[0]),y=Math.abs(e.touches[0].clientY-d[1]);if(x+y<3){return}tient=x>y*.6}if(tient&&e.cancelable)e.preventDefault()},{passive:false})}
cv.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey&&Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();if(vue=='volume')but.th+=e.deltaX*.004;repos=performance.now();return}if(e.ctrlKey||e.metaKey){e.preventDefault();zoom(Math.exp(e.deltaY*.008))}},{passive:false});
cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];if(k){if(vue=='volume')but.th+=k[0];if(vue=='volume')but.ph=Math.max(.12,Math.min(1.22,but.ph+k[1]));repos=performance.now();e.preventDefault()}if(e.key=='+')zoom(.85);if(e.key=='-')zoom(1.18)});
addEventListener('keydown',e=>{if(e.key=='Escape'&&sel>=0&&!loupe.open)choisir(sel)});

function taille(){W=cv.clientWidth;H=cv.clientHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(W,H,false);cam.aspect=W/H;decale()}
function decale(){cam.setViewOffset(W,H,etroit()?0:W*decal,0,W,H)}
addEventListener('resize',taille);
let der=0;
let actif=true;new IntersectionObserver(e=>actif=e[0].isIntersecting).observe(st);
function image(t){const dt=Math.min(.05,(t-der)/1000||.016);der=t;const k=calme?1:1-Math.exp(-dt*3.4);
 if(U.uRise.value<1&&st.getBoundingClientRect().top<innerHeight*.6)U.uRise.value=Math.min(1,U.uRise.value+dt/2.6);
 if(!calme&&sel<0&&vue=='volume'&&!pt.size&&t-repos>3500)but.th+=dt*.05;
 for(const q of['x','z','th','ph','r'])cur[q]+=(but[q]-cur[q])*k;
 for(let i=0;i<NR-1;i++){const b=i==sel?1:i==surv?.75:0;U.uSel.value[i]+=(b-U.uSel.value[i])*(calme?1:1-Math.exp(-dt*6))}U.uFoc.value+=((sel>=0?1:0)-U.uFoc.value)*k;
 $$('#pieces button').forEach((b,i)=>b.classList.toggle('vu',i==surv));
 {const d=ouvert()?.17:-.045;if(Math.abs(d-decal)>.0005){decal+=(d-decal)*k;decale()}}const r=cur.r*cadre._||0,s=Math.sin(cur.ph);cam.position.set(cur.x+r*s*Math.sin(cur.th),r*Math.cos(cur.ph)+.3,cur.z+r*s*Math.cos(cur.th));cam.up.set(-Math.sin(cur.th)*Math.cos(cur.ph),s,-Math.cos(cur.th)*Math.cos(cur.ph));cam.lookAt(cur.x,.3,cur.z);cam.updateMatrixWorld();
 cadre._+=(cadre()-cadre._)*k;verres.forEach(m=>m.visible=U.uRise.value>.8);
 traceCotes(Math.max(0,1-Math.abs(cur.r-but.r)*4-Math.abs(cur.ph-but.ph)*2));R.render(scene,cam)}
taille();cadre._=cadre();
charge().then(()=>{voir('volume');Object.assign(cur,{x:but.x,z:but.z});taille();cadre._=cadre();repos=performance.now();if(window.__TEST){window.__B={choisir,voir,montre,fini(){U.uRise.value=1;for(let i=0;i<140;i++)image(der+50)},survol(i){surv=i}};return}
 der=performance.now();const b=t=>{requestAnimationFrame(b);if(actif)image(t);else der=t};requestAnimationFrame(b)}).catch(e=>{console.error(e);cv.hidden=true});
