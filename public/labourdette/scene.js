// Géométrie de l'appartement, en mètres. Origine : angle intérieur nord-ouest de la cuisine.
// x vers la droite du plan, z vers le bas du plan, y vers le haut. Partagé entre la page et le calcul de lumière.
export const HC = 1.45; // hauteur de coupe de la maquette, comme sur le plan
export const MATS = {
  mur:    { c:'#ece6dc', g:.0 }, plafond:{ c:'#ffffff', g:0 }, facade:{ c:'#cfc7ba', g:0 },
  ardoise:{ c:'#a9bacb', g:.35, r:4 }, bordeaux:{ c:'#7d1a34', g:.9, r:3 }, noir:{ c:'#a39b8f', g:.5, r:4 },
  sapin:  { c:'#0a9a66', g:1.3, r:2 }, nuit:{ c:'#8a5f42', g:.4, r:4 },
  sol:    { c:'#e6d3b8' },
  marbre: { t:'marbre', s:1.3, avg:'#c9bfb8', g:1.5, r:1 },
  noyer:  { c:'#9a6238' }, noyerf:{ c:'#9a6238' },
  leopard:{ t:'leopard', s:1.1, avg:'#a07a48', g:0 }, tigre:{ t:'tigre', uv:1, avg:'#a8632c', g:0 },
  gris:   { c:'#33508f', g:.6, r:3 }, carreau:{ c:'#b9ccb9' }, dalle:{ c:'#b3aaa2', g:.2, r:4 },
  sauge:  { c:'#b7ccb2' }, bleu:{ c:'#1f5f93' },
  creme:  { c:'#f6f3cf', g:1.2, r:1.6 }, citron:{ c:'#eef08c' },
  lin:    { c:'#f1eeea' }, lin2:{ c:'#e6e4e6' },
  grisclair:{ c:'#ccd1d4' },
  jaune:  { c:'#f0ae1c', g:1, r:2 }, chrome:{ c:'#8d8583', g:14, r:1.5 }, laiton:{ c:'#c79a4b', g:11, r:2 },
  ciel:   { c:'#8fb4cc', g:.5, r:3 }, tablen:{ c:'#2e2a2c', g:1.2, r:1.6 }, metal:{ c:'#2e2a2c', g:1, r:2.5 },
  armoire:{ c:'#6a5c53', g:.4, r:3.5 }, bronze:{ c:'#e0b52f', g:.3, r:4 }, chene:{ c:'#c98f4e', g:.4, r:3 },
  blanc:  { c:'#f3f1ec', g:.5, r:3 }, ecran:{ c:'#060607', g:2, r:.4 }, damier:{ t:'damier', s:.4, avg:'#6b6322', g:1, r:2 },
  v1:{ c:'#4a1220', g:0 }, v2:{ c:'#d9d0c2', g:0 }, v3:{ c:'#33476e', g:0 }, v4:{ c:'#8d7a63', g:0 }, v5:{ c:'#1c1c1e', g:0 },
  rouge:{ c:'#a3152f', g:0 }, orange:{ c:'#d9581c', g:0 }, inox:{ c:'#b4b8bb', g:0 }, ocre:{ c:'#a87a3a', g:0 }, bleut:{ c:'#33508f', g:0 }, feuille:{ c:'#5d9a4a', g:0 }, pot:{ c:'#ddd3c4', g:0 }, briques:{ c:'#e0b52f', g:0 },
  voisin:{ c:'#dcd6cf', g:0 }, fond:{ c:'#ffffff', g:0 }, coupe:  { c:'#2d2826', g:0 }, lampe:{ c:'#fff0b8', g:0, e:1 }
};
// Sondes de réflexion : volume de chaque pièce
export const ROOMS = [
  { id:'sejour',  b:[0,3.7,0,9.97],      p:[1.9,1.35,5.4] },
  { id:'entree',  b:[3.7,8.66,2.5,4.72], p:[6.6,1.35,4.1] },
  { id:'buanderie',b:[3.91,5.73,-.4,3.6],p:[5,1.35,1.6] },
  { id:'bureau',  b:[3.91,7.19,4.72,9.97],p:[4.75,1.35,8.1] },
  { id:'dressing',b:[5.48,8.66,5.17,7.47],p:[7.7,1.35,6.3] },
  { id:'eau',     b:[8.74,10.5,3.51,6.61],p:[9.6,1.35,5.2] },
  { id:'wc',      b:[8.74,10.5,2.67,3.44],p:[9.6,1.35,3.05] },
  { id:'suite',   b:[7.25,10.5,6.95,9.97],p:[8.4,1.6,8.4] },
];
export const WINDOWS = [ // [axe, position, début, fin]
  ['x',-.3,.665,3.085],['x',-.3,3.896,6.316],['x',-.3,7.14,9.56],
  ['z',10.27,.093,2.513],['z',10.27,3.91,6.42],['z',10.27,7.46,9.75]];
export const LAMPS = [ // position, rayon, intensité : luminaires de l'ambiance nuit
  [1.2,1.75,3.95,.17,5],[6.4,2.05,6.33,.14,3.4],[5.2,.92,4.93,.08,1.5],[5.2,.92,5.85,.08,1.5],
  [3.2,1.15,5.12,.1,2.0],[1.65,2.44,1.45,.04,2.6],[3.0,2.44,.8,.04,1.6],[5,2.44,1.5,.04,2.2],[5.0,2.44,4.2,.04,2],[7.5,2.44,3.9,.04,2.6],
  [9.6,2.44,4.2,.04,2],[9.6,2.44,5.8,.04,2],[9.6,2.44,3.05,.04,1.4],[10.18,.98,7.45,.07,1.4],[10.18,.98,9.66,.07,1.4],[6.55,1.0,9.2,.06,1.1],[4.76,2.1,3.3,.04,.6],[1.9,1.0,9.3,.1,1.6]];

export function build(THREE){
  const parts=[], solids=[], walls=[];
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  let room=0;
  // ---- plans éclairés par texture de lumière
  const charts=[];
  function quad(mat,o,u,v,den,rm=room){ // o origine, u et v arêtes ; normale u×v
    const w=Math.max(2,Math.ceil(u.length()/den)),h=Math.max(2,Math.ceil(v.length()/den));
    charts.push({mat,o,u,v,w,h,room:rm,n:u.clone().cross(v).normalize()});
  }
  const boxes=[];
  function wall(x0,x1,z0,z1,f={},y0=0,y1=HC,solid=true){
    if(y0>=HC)return;
    boxes.push({x0,x1,z0,z1,y0,y1,f,room});
    if(y0<1&&solid){solids.push([x0,x1,z0,z1]);walls.push([x0,x1,z0,z1]);}
  }
  const M='mur',F='facade';
  // façades et mitoyens
  room=0;
  wall(-.505,3.91,-.49,0,{s:'ardoise',n:F,w:F});
  wall(-.505,0,0,.665,{w:F}); wall(-.505,.12,3.085,3.896,{w:F}); wall(-.505,.12,6.316,6.5,{w:F}); wall(-.505,0,6.5,7.14,{w:F}); wall(-.505,0,9.56,9.97,{w:F});
  wall(-.505,.093,9.97,10.48,{w:F,s:F});
  wall(2.513,3.7,9.97,10.48,{s:F,w:M}); room=3; wall(3.7,3.91,9.97,10.48,{s:F}); wall(6.42,7.22,9.97,10.48,{s:F}); room=7; wall(7.22,7.46,9.97,10.48,{s:F,n:'ocre'});
  wall(9.75,11.01,9.97,10.48,{s:F,e:F,n:'ocre',w:'ocre'});
  room=6; wall(10.5,11.01,2.67,3.47,{e:F}); room=5; wall(10.5,11.01,3.47,6.78,{e:F,w:'carreau'}); room=7; wall(10.5,11.01,6.78,9.97,{e:F,w:'ocre'});
  // piliers de béton en saillie entre les balcons
  // voiles de 40 cm centrés entre les baies ; les balcons occupent tout l'espace entre deux voiles
  const VO=[[-.49,-.09],[3.29,3.69],[6.53,6.93],[10.08,10.48]],VS=[[-.505,-.105],[3.01,3.41],[6.74,7.14],[10.61,11.01]];
  const BO=VO.slice(1).map((v,i)=>[VO[i][1],v[0]]),BS=VS.slice(1).map((v,i)=>[VS[i][1],v[0]]);
  room=0;for(const[a,b]of VO)wall(-1.29,-.505,a,b,{w:F,n:F,s:F,e:F});for(const[a,b]of VS)wall(a,b,10.48,11.45,{w:F,n:F,s:F,e:F});
  // linteaux
  room=0; for(const[a,p,s,e]of WINDOWS){ if(a=='x')wall(-.505,0,s,e,{w:F},2.3,HC); else {room=s<3?0:s<7?3:7;wall(s,e,9.97,10.48,{s:F,n:s>7?'noir':M},2.3,HC);} }
  // cuisine / buanderie
  room=0; wall(3.67,3.91,0,2.99,{});room=1; wall(3.67,4.5,2.99,3.65,{}); wall(4.5,5,2.99,3.05,{s:'marbre'}); wall(5,5.08,2.99,3.65,{}); wall(4.5,5,3.05,3.65,{s:M,b:M},2.15,HC);
  room=2; wall(6.58,11.01,-.49,1.01,{n:F,e:F}); wall(5.73,6.58,-.49,0,{n:F}); wall(5.73,11.01,1.01,2.5,{e:F});
  // entrée
  room=1; wall(5.73,7.63,2.5,2.67,{s:'bordeaux'}); wall(8.55,11.01,2.5,2.67,{s:M,e:F,w:'bordeaux'}); wall(7.63,8.55,2.5,2.67,{s:'bordeaux',b:'bordeaux'},2.15,HC);
  wall(5.73,5.98,2.67,3.65,{e:'bordeaux',s:'bordeaux'}); wall(5.98,6.37,3.59,3.65,{s:'bordeaux',n:'bordeaux',e:'bordeaux'}); wall(7.57,7.63,2.67,3.17,{e:'bordeaux',w:'bordeaux',s:'bordeaux'});
  wall(8.66,8.74,2.67,4.72,{w:'bordeaux',e:M});
  wall(8.31,8.66,4.72,5.16,{n:'bordeaux',w:'bordeaux',s:'nuit'});
  wall(7.42,7.58,4.72,5.09,{n:'bordeaux',e:'bordeaux'}); wall(5.4,5.49,4.72,5.09,{});
  room=4; wall(5.4,7.58,5.09,5.17,{s:'armoire',n:'bordeaux',e:'bordeaux'}); wall(7.58,8.31,4.72,5.17,{n:'bordeaux',s:'nuit',b:'bordeaux'},2.15,HC);
  wall(5.4,5.48,5.17,7.47,{e:'armoire'}); wall(5.4,7.65,7.47,7.54,{n:'armoire',e:'armoire'});
  wall(8.66,8.74,4.72,5.73,{w:'nuit',e:'carreau',s:'nuit'}); wall(8.66,8.74,6.45,6.61,{w:'nuit',e:'carreau',n:'nuit'}); wall(8.66,8.74,5.73,6.45,{w:'nuit',e:'carreau',b:'nuit'},2.1,HC);
  room=5; wall(8.74,10.5,3.44,3.51,{s:'carreau',n:M}); wall(8.74,9.25,3.51,3.69,{s:'carreau',e:'carreau'}); room=7; wall(8.66,10.5,6.61,6.95,{n:'carreau',s:'ocre',w:'nuit'});
  room=3; wall(7.19,7.25,7.54,9.97,{e:'ocre'}); wall(3.7,3.91,4.64,9.97,{e:'noir',w:'noir',n:'noir'});
  // faces visibles des murs
  const covered=(ax,p,a0,a1,b0,b1,self)=>boxes.some(b=>b!==self&&(ax==0
    ? p>b.x0&&p<b.x1&&b.z0<=a0+.001&&b.z1>=a1-.001 : p>b.z0&&p<b.z1&&b.x0<=a0+.001&&b.x1>=a1-.001)&&b.y0<=b0+.001&&b.y1>=b1-.001);
  for(const b of boxes){
    const{x0,x1,z0,z1,y0,y1,f}=b,h=y1-y0,E=.004; const d=m=>m==F?.05:.03;
    const rm=(x,z)=>{let i=ROOMS.findIndex(r=>x>=r.b[0]&&x<=r.b[1]&&z>=r.b[2]&&z<=r.b[3]);return i<0?b.room:i};
    const mx=(x0+x1)/2,mz=(z0+z1)/2,add=(k,m,o,u,v,r)=>quad(m,o,u,v,d(m),r);
    if(!covered(1,z1+E,x0,x1,y0,y1,b))add('s',f.s||M,V(x0,y0,z1),V(x1-x0,0,0),V(0,h,0),rm(mx,z1+.05));
    if(!covered(1,z0-E,x0,x1,y0,y1,b))add('n',f.n||M,V(x1,y0,z0),V(x0-x1,0,0),V(0,h,0),rm(mx,z0-.05));
    if(!covered(0,x1+E,z0,z1,y0,y1,b))add('e',f.e||M,V(x1,y0,z1),V(0,0,z0-z1),V(0,h,0),rm(x1+.05,mz));
    if(!covered(0,x0-E,z0,z1,y0,y1,b))add('w',f.w||M,V(x0,y0,z0),V(0,0,z1-z0),V(0,h,0),rm(x0-.05,mz));
    if(y0>0)quad(f.b||M,V(x0,y0,z0),V(x1-x0,0,0),V(0,0,z1-z0),.05,b.room);
  }
  // sols et plafond
  const floor=(m,r,x0,x1,z0,z1,y=0,d=.025)=>quad(m,V(x0,y,z1),V(x1-x0,0,0),V(0,0,z0-z1),d,r);
  floor('sol',0,0,3.7,0,2.9);floor('sol',0,0,3.7,2.9,5.4);floor('sol',0,0,3.7,5.4,9.97); floor('sol',1,3.7,8.7,2.99,4.72); floor('sol',1,5.98,8.7,2.5,2.99); floor('sol',1,7.42,8.4,4.72,5.13);floor('sol',2,3.91,6.6,-.49,2.99);
  floor('sol',3,3.7,5.48,4.72,9.97); floor('sol',3,5.48,7.22,7.5,9.97); floor('sol',1,5.48,7.42,4.72,5.13,0,.1);
  floor('gris',4,5.48,8.66,5.13,6.96); floor('gris',4,5.48,7.6,6.96,7.5);
  floor('leopard',7,7.6,10.5,6.96,9.97); floor('leopard',7,7.22,7.6,7.5,9.97);
  floor('bleut',5,8.66,10.5,4.82,6.65); floor('bleut',5,8.7,10.5,3.47,4.82,.06); floor('bleut',6,8.7,10.5,2.6,3.47);
  quad('bleut',V(8.74,0,4.82),V(1.76,0,0),V(0,.06,0),.04,5);
  for(const[a,p,d,e]of WINDOWS)a=='x'?floor('dalle',0,-.505,0,d,e,-.02,.05):floor('dalle',0,d,e,9.97,10.48,-.02,.05);
  for(const[d,e]of BO){floor('dalle',0,-1.29,-.505,d,e,-.02,.05);quad('facade',V(-1.29,-.25,d),V(0,0,e-d),V(0,.23,0),.08,0)}
  for(const[d,e]of BS){floor('dalle',0,d,e,10.48,11.45,-.02,.05);quad('facade',V(d,-.25,11.45),V(e-d,0,0),V(0,.23,0),.08,0)}
  for(const[a,b]of VO)quad('facade',V(-1.29,-.25,a),V(0,0,b-a),V(0,.25,0),.08,0);
  for(const[a,b]of VS)quad('facade',V(a,-.25,11.45),V(b-a,0,0),V(0,.25,0),.08,0);
  const nc=charts.length; quad('fond',V(-9,-.26,20),V(29,0,0),V(0,0,-30),.09,0);
  // rangement des surfaces dans l'atlas
  const A=2048,order=charts.map((c,i)=>i).sort((a,b)=>charts[b].h-charts[a].h||charts[b].w-charts[a].w);
  let px=2,py=2,sh=0; for(const i of order){const c=charts[i];if(c.w>c.h*1&&0);if(px+c.w+2>A){px=2;py+=sh+4;sh=0;}c.x=px;c.y=py;px+=c.w+4;sh=Math.max(sh,c.h);}
  const atlasH=py+sh+2;

  // ---- objets éclairés par sommet
  function part(mat,geo,m4,opt={}){
    let g=geo; if(m4)g=g.clone().applyMatrix4(m4);
    if(!opt.cap){g.computeBoundingBox();if(g.boundingBox.min.y>=HC-.02)return;const a=g.attributes.position;for(let i=0;i<a.count;i++)if(a.getY(i)>HC-.012)a.setY(i,HC-.012);}
    const n=g.attributes.position.count, idx=g.index?Array.from(g.index.array):[...Array(n).keys()];
    parts.push({mat,room,pos:Float32Array.from(g.attributes.position.array),nor:Float32Array.from(g.attributes.normal.array),uv:g.attributes.uv?Float32Array.from(g.attributes.uv.array):null,idx,...opt});
  }
  function rbox(w,h,d,r=.01,o={}){ // boîte à arêtes adoucies, subdivisée pour la lumière
    const s=o.s||.16,H=[w/2,h/2,d/2],k=r>.03?4:2; r=Math.min(r,...H);
    const ax=H.map(H=>{const a=[];for(let i=0;i<k;i++)a.push(-H+r*i/k);const L=2*(H-r),n=Math.max(1,Math.round(L/s));for(let i=0;i<=n;i++)a.push(-H+r+L*i/n);for(let i=1;i<=k;i++)a.push(H-r+r*i/k);return a});
    const P=[],N=[],I=[];
    for(const[a,b,c,sg]of[[0,1,2,1],[1,0,2,-1],[1,2,0,1],[2,1,0,-1],[2,0,1,1],[0,2,1,-1]]){
      const U=ax[a],W=ax[b],b0=P.length/3;
      for(const v of W)for(const u of U){const p=[0,0,0];p[a]=u;p[b]=v;p[c]=sg*H[c];
        const q=p.map((x,i)=>Math.max(-H[i]+r,Math.min(H[i]-r,x))),n=p.map((x,i)=>x-q[i]);let l=Math.hypot(...n)||1;
        const pf=o.puff?o.puff*p.reduce((t,x,i)=>i==c?t:t*Math.cos(Math.min(1,Math.abs(x)/H[i])*1.57),1):0;
        for(let i=0;i<3;i++){n[i]/=l;P.push(q[i]+n[i]*(r+pf));N.push(n[i]);}}
      const m=U.length;for(let j=0;j<W.length-1;j++)for(let i=0;i<m-1;i++){const q=b0+j*m+i;I.push(q,q+1,q+m+1,q,q+m+1,q+m);}
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);
    if(o.puff)g.computeVertexNormals(); return g;
  }
  const T=(x,y,z,ry=0,rx=0,rz=0,par)=>{const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ'));m.setPosition(x,y,z);return par?par.clone().multiply(m):m};
  // boîte par limites
  const B=(m,x0,x1,y0,y1,z0,z1,r=.006,o={})=>{part(m,rbox(x1-x0,y1-y0,z1-z0,r,o),T((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),o.p||{});};
  const S=(...a)=>solids.push(a);
  const cyl=(m,r0,r1,h,x,y,z,par,seg=14,hs=1)=>part(m,new THREE.CylinderGeometry(r0,r1,h,seg,hs),T(x,y,z,0,0,0,par));
  const tube=(m,pts,r,par,seg=20)=>part(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),seg,r,8),par||null);

  // Cuisine
  room=0;
  B('noyerf',1.05,1.64,.08,.88,.87,2.07);B('noyerf',1.65,2.24,.08,.88,.87,2.07);B('metal',1.1,2.19,0,.08,.92,2.02);B('marbre',1.02,2.27,.88,.94,.84,2.10,.008);for(const[x,m]of[[1.25,'blanc'],[1.75,'armoire']]){cyl(m,.165,.165,.04,x,.66,2.38,null,28);for(let i=0;i<4;i++){const a=i*1.57+.78;cyl(m,.018,.022,.64,x+.14*Math.cos(a),.32,2.38+.14*Math.sin(a),null,8,4)}}
  for(let i=0;i<3;i++)B('inox',3.08,3.67,.08,.88,.004+i*.603,.6+i*.603);B('metal',3.14,3.67,0,.08,0,1.81);B('inox',3.04,3.67,.88,.92,.002,1.81,.006);S(3.04,3.67,0,1.81);
  for(let i=0;i<3;i++){B('sapin',3.06,3.67,.06,2.42,1.815+i*.607,2.418+i*.607,.008);B('laiton',3.035,3.05,1,1.5,2.36+i*.607,2.375+i*.607,.005)}B('metal',3.12,3.67,0,.06,1.82,3.63);S(3.06,3.67,1.81,3.64);
  // radiateurs verticaux
  const rad=(x,z,ax,n,h=1.9)=>{for(let i=0;i<n;i++)for(const d of[0,.07]){const a=i*.062;cyl('metal',.017,.017,h,x+(ax?d:a),.12+h/2,z+(ax?a:d),null,10,8)}
    for(const y of[.15,h+.08])ax?B('metal',x-.02,x+.09,y-.02,y+.02,z-.02,z+(n-1)*.062+.02):B('metal',x-.02,x+(n-1)*.062+.02,y-.02,y+.02,z-.02,z+.09);};
  rad(.5,.05,0,8);S(.45,1,0,.18);
  // Séjour
  B('chene',.75,1.68,.705,.75,3.07,4.84,.012);for(const z of[3.42,4.49])for(const a of[-1,1])part('rouge',rbox(.3,.05,.05,.02,{s:.08}).clone(),T(1.215+a*.2,.36,z,0,0,a*1.12).multiply(new THREE.Matrix4().makeScale(2.45,1.8,1)));B('rouge',1.19,1.24,.55,.62,3.42,4.49);S(.75,1.68,3.07,4.84);
  const chair=(x,z,ry,m,leg)=>{const p=T(x,0,z,ry);const s=new THREE.CylinderGeometry(.215,.2,.045,28,1);part(m,s,T(0,.455,0,0,0,0,p));part(m,new THREE.SphereGeometry(.205,24,6,0,6.3,0,1.57).scale(1,.1,1),T(0,.476,0,0,0,0,p));
    const pts=[];for(let i=0;i<=12;i++){const a=Math.PI*(.02+i/12*.96);pts.push([-.24*Math.sin(a)-.0,.74,.235*Math.cos(a)]);}
    const c=new THREE.CatmullRomCurve3(pts.map(q=>V(...q))),P=[],I=[],n=30,k=16;
    for(let i=0;i<=n;i++){const t=i/n,q=c.getPoint(t),e=Math.pow(Math.max(0,1-Math.pow(Math.abs(t*2-1),10)),.5),l=Math.hypot(q.x,q.z);for(let j=0;j<k;j++){const a=j/k*6.2832,w=.017*Math.cos(a)*e,h=.078*Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.7)*(.35+.65*e);P.push(q.x+q.x/l*w,q.y+h,q.z+q.z/l*w)}}
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*k+j,b=i*k+(j+1)%k;I.push(a,b,a+k,b,b+k,a+k)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();{const N=g.attributes.normal,v=(n/2|0)*k;if(N.getX(v)*P[v*3]<0){for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}g.setIndex(I);g.computeVertexNormals()}}part(m,g,p);
    for(const a of[-1,1])for(const b of[-1,1])tube(leg,[[.14*a,.44,.14*b],[.2*a,0,.19*b]],.013,p,4);
    for(const b of[-1,1])tube(leg,[[-.15,.45,.15*b],[-.17,.72,.18*b]],.012,p,4);};
  chair(.46,3.5,0,'ciel','metal');chair(.46,4.38,0,'ciel','metal');chair(1.97,3.5,Math.PI,'ciel','metal');chair(1.97,4.38,Math.PI,'ciel','metal');
  S(.25,.75,3.25,3.75);S(.25,.75,4.13,4.63);S(1.68,2.2,3.25,3.75);S(1.68,2.2,4.13,4.63);
  // Salon
  B('metal',2.95,3.62,0,.1,6.0,8.42);B('sauge',2.8,3.68,.1,.3,5.89,8.5,.04);
  part('sauge',rbox(.68,.2,1.11,.06,{puff:.03,s:.1}),T(3.13,.4,6.73));part('sauge',rbox(.68,.2,1.18,.06,{puff:.03,s:.1}),T(3.13,.4,7.89));
  part('sauge',rbox(.24,.5,1.12,.08,{puff:.04,s:.1}),T(3.54,.6,6.73));part('sauge',rbox(.24,.5,1.18,.08,{puff:.04,s:.1}),T(3.54,.6,7.89));
  B('sauge',2.8,3.68,.3,.66,5.89,6.16,.08,{s:.1});S(2.8,3.7,5.88,8.52);
  part('v5',new THREE.SphereGeometry(.13,28,20),T(3.14,.63,8.05));part('v2',new THREE.TorusGeometry(.118,.016,8,30),T(3.14,.68,8.05,.4,1.2));part('v2',new THREE.TorusGeometry(.129,.012,8,30),T(3.14,.63,8.05,.4,1.2));
  B('chene',1.75,2.42,.04,.12,6.75,7.95,.01);B('chene',1.75,2.42,.33,.36,6.75,7.95,.008);for(const z of[6.8,7.85])B('chene',1.85,2.32,.12,.33,z,z+.05);for(const[z,m]of[[7.0,'v2'],[7.35,'v5'],[7.6,'v1']])B(m,1.9,2.2,.12,.24,z,z+.24,.006);
  B('creme',3.12,3.52,0,.42,5.38,5.78,.006);
  { const p=T(.34,0,7.38,Math.PI/2+.12);part('blanc',rbox(1.16,.72,.07,.012),T(0,1.02,0,0,0,0,p));part('ecran',rbox(1.08,.63,.012,.003),T(0,1.03,.036,0,0,0,p));B;part('blanc',rbox(1.16,.025,.17,.008),T(0,1.39,.0,0,0,0,p));
    for(const a of[-1,1])for(const b of[-1,1])tube('metal',[[.42*a,.67,0],[.48*a,0,.2*b]],.014,p,4);S(.1,.58,6.8,7.96);}
  { const p=T(.92,0,6.05,.35+Math.PI);cyl('bleu',.29,.29,.34,0,.17,0,p,40,3);part('bleu',rbox(.74,.05,.66,.02,{s:.1}),T(0,.37,-.02,0,.1,0,p));part('bleu',rbox(.74,.05,.62,.02,{s:.1}),T(0,.62,.44,0,-1.12,0,p));}
  { const c=(x)=>x;tube('rouge',[[3.32,0,5.02],[3.32,.9,5.02],[3.32,1.25,5.02],[3.32,1.42,5.02]],.055,null,24);tube('rouge',[[3.32,0,5.2],[3.32,.9,5.2],[3.32,1.42,5.2]],.055,null,24);cyl('rouge',.2,.2,.03,3.32,.015,5.11,null,30);}
  const plante=(x,z,h,r,m,pr,ph)=>{cyl('pot',pr,pr*.82,ph,x,ph/2,z,null,24,3);if(h>.6)cyl('noyer',.018,.022,h-ph,x,(h+ph)/2-.05,z,null,8,4);for(let i=0;i<11;i++){const a=i*2.4,q=r*.55*Math.sqrt(i/11),y=h+r*.45*Math.cos(i*1.7);part(m,new THREE.IcosahedronGeometry(r*(.42+.12*Math.sin(i*3.1)),2),T(x+q*Math.cos(a),Math.min(y,HC-.25),z+q*Math.sin(a)));}};
  plante(3.35,4.8,.55,.17,'feuille',.11,.24);
  rad(3.52,9.35,1,6,.75);
  const togo=(m,p,L,dos=1)=>{const ctr=dos?[[.42,.16],[.44,.28],[.36,.37],[.2,.375],[.02,.36],[-.12,.4],[-.2,.52],[-.27,.66],[-.36,.7],[-.44,.62],[-.44,.42],[-.4,.18],[-.3,.05],[.3,.05]]:[[.42,.14],[.44,.26],[.36,.36],[.2,.37],[0,.37],[-.2,.37],[-.36,.36],[-.44,.26],[-.42,.14],[-.3,.05],[.3,.05]];const cv=new THREE.CatmullRomCurve3(ctr.map(q=>V(q[0],q[1],0)),true),n=120,P=[],I=[],k=14;
    for(let i=0;i<n;i++){const t=i/n,q=cv.getPointAt(t),d=cv.getTangentAt(t),r=.02*(Math.abs(Math.sin(t*Math.PI*15))-.5);for(let j=0;j<=k;j++){const w=j/k*2-1,e=Math.pow(Math.abs(w),6);let x=q.x+d.y*r,y=q.y-d.x*r;x+=(-.03-x)*e*.12;y+=(.3-y)*e*.1;P.push(w*L/2,Math.max(.01,y),x)}}
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*(k+1)+j,b=((i+1)%n)*(k+1)+j;I.push(a,a+1,b,b,a+1,b+1)}
    for(const j of[0,k]){const c=P.length/3;for(let i=0;i<n;i++)P.push(...P.slice((i*(k+1)+j)*3,(i*(k+1)+j)*3+3));P.push(j?L/2+.01:-L/2-.01,.26,-.05);for(let i=0;i<n;i++)j?I.push(c+i,c+n,c+(i+1)%n):I.push(c+i,c+(i+1)%n,c+n)}
    let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const N=g.attributes.normal.array;let s=0;for(let i=0;i<n*(k+1);i++)s+=N[i*3+1]*(P[i*3+1]-.3);if(s<0){for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}g.setIndex(I);g.computeVertexNormals()}part(m,g,p)};
  togo('orange',T(1.15,0,9.42,Math.PI+.12),1.35);togo('orange',T(1.0,0,8.52,.1),.82,0);
  // balcon : garde-corps et jardinières visibles sur les photos
  { const gc=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/.14);for(let i=0;i<=n;i++)cyl('metal',.008,.008,.92,x0+(x1-x0)*i/n,.46,z0+(z1-z0)*i/n,null,5,3);for(const y of[.12,.92])B('metal',Math.min(x0,x1)-.015,Math.max(x0,x1)+.015,y,y+.035,Math.min(z0,z1)-.015,Math.max(z0,z1)+.015,.004,{s:.3})};
    for(const[d,e]of BO)gc(-1.24,d+.02,-1.24,e-.02);for(const[d,e]of BS)gc(d+.02,11.4,e-.02,11.4);
    plante(-.85,5.9,1.2,.42,'feuille',.26,.45);plante(-.9,5.2,.52,.2,'feuille',.17,.32);plante(-.9,4.3,.62,.34,'feuille',.2,.38);plante(-.85,1.7,1.1,.4,'feuille',.24,.42);plante(-.85,9.15,1.15,.36,'feuille',.24,.42);plante(.5,10.95,.8,.28,'feuille',.2,.38);plante(2.1,10.98,.6,.28,'feuille',.22,.4);plante(4.3,10.95,1.0,.26,'feuille',.2,.4);}
  // Bar de l'entrée
  room=1; B('noyerf',4.51,4.99,.0,.88,3.08,3.62);B('marbre',4.5,5,.88,.92,3.05,3.64,.004);S(4.5,5,3,3.65);
  for(let i=0;i<4;i++)cyl(['chrome','laiton','blanc','chrome'][i],.028,.032,.16+.05*(i%3),4.6+i*.1,1+.025*(i%3),3.25,null,16);
  // Entrée
  B('metal',7.65,8.53,.01,2.13,2.5,2.55,.004,{s:.2});B('laiton',7.74,7.76,.9,1.3,2.55,2.59,.006);B('metal',8.63,8.66,.01,2.1,2.78,3.46,.004,{s:.2});B('laiton',8.6,8.63,1.0,1.02,3.32,3.42,.005);
  B('noyer',5.985,7.565,.42,.47,2.675,3.2,.004);B('noyer',5.985,7.565,1.85,1.89,2.675,3.05,.004);tube('laiton',[[5.99,1.72,2.88],[7.56,1.72,2.88]],.013,null,4);S(5.98,7.57,2.67,3.2);
  const cloth=(x,z,ax,top,i,w)=>{const h=[.95,.72,1.15,.8,.9,1.05][i%6],m=['v1','v2','v3','v4','v5','lin'][(i*5+2)%6];part(m,rbox(.05,h,w,.022,{s:.12,puff:.012}),T(x,top-h/2,z,ax));};
  for(let i=0;i<9;i++)cloth(6.15+i*.1,2.9,(i%3-1)*.05,1.66,i,.34);
  for(let i=0;i<4;i++)B('ardoise',5.495+i*.481,5.97+i*.481,.02,HC-.01,4.725,4.755,.004,{s:.2});solids.push([5.4,7.45,4.7,5.1]);for(let i=0;i<2;i++)B('laiton',5.945+i*.962,5.96+i*.962,1,1.3,4.7,4.72,.004);
  // Buanderie : étagères métalliques blanches
  room=2; for(const z of[.12,1.55]){for(const y of[.35,.85,1.35,1.85])B('blanc',3.93,4.45,y,y+.025,z,z+1.3,.004);for(const a of[z+.02,z+1.28])for(const x of[3.95,4.43])cyl('metal',.012,.012,2,x,1,a,null,8,6);
    for(let i=0;i<3;i++)for(const[j,y]of[.375,.875,1.375].entries())if((i+j)%3)B(['lin','blanc','v4'][(i+j)%3],3.98,4.38,y,y+.22+.05*(i%2),z+.08+i*.41,z+.42+i*.41,.03);}S(3.91,4.45,.1,2.9);
  // Bureau
  room=3;
  for(const x of[4.94,5.37])for(const z of[4.8,5.98])B('metal',x-(x>5?.03:0),x+(x>5?0:.03),0,.18,z,z+.03);B('noyer',4.93,5.385,.18,.74,4.78,5.18,.005);B('noyer',4.93,5.385,.18,.74,5.185,5.61,.005);B('noyer',4.93,5.385,.18,.74,5.615,6.02,.005);S(4.93,5.4,4.78,6.02);
  const lampe=(g,m)=>part('lampe',g,m,{lamp:1});
  lampe(rbox(.19,.19,.19,.02),T(5.2,.87,4.93));lampe(rbox(.19,.19,.19,.02),T(5.2,.87,5.85));B('metal',5.15,5.25,.74,.78,4.88,4.98);B('metal',5.15,5.25,.74,.78,5.8,5.9);
  { const sp=(x,y,z,a,b,c)=>part('citron',new THREE.SphereGeometry(1,30,22).scale(a,b,c),T(x,y,z)); sp(5.17,.25,6.47,.2,.25,.4);sp(5.17,.27,7.05,.22,.27,.42);sp(5.29,.52,6.5,.1,.3,.34);sp(5.28,.55,7.02,.11,.32,.38);S(4.95,5.4,6.08,7.45);}
  const usm=(z0,z1,h,rows)=>{const x0=3.93,x1=4.31;for(let i=0;i<rows;i++){const y0=.08+i*(h-.08)/rows,y1=.08+(i+1)*(h-.08)/rows;B('jaune',x0+.01,x1-.01,y0+.01,y1-.01,z0+.01,z1-.01,.003);part('chrome',new THREE.CylinderGeometry(.012,.012,.03,12),T(x1+.005,y1-.06,(z0+z1)/2,0,0,Math.PI/2));}
    for(const z of[z0,z1]){for(const x of[x0,x1])cyl('chrome',.009,.009,h,x,h/2,z,null,8,4);for(let i=0;i<=rows;i++){const y=.08+i*(h-.08)/rows;tube('chrome',[[x0,y,z],[x1,y,z]],.009,null,3);}}
    for(let i=0;i<=rows;i++)for(const x of[x0,x1]){const y=.08+i*(h-.08)/rows;tube('chrome',[[x,y,z0],[x,y,z1]],.009,null,4);for(const z of[z0,z1])part('chrome',new THREE.SphereGeometry(.014,10,8),T(x,y,z));}};
  usm(7.4,8.02,1.13,3);usm(8.04,8.66,.78,2);S(3.91,4.33,7.4,8.67);
  // lit mural escamotable et rangements
  B('blanc',5.485,5.95,.05,2.44,7.545,7.94,.005,{s:.2});B('blanc',5.955,6.42,.05,2.44,7.545,7.94,.005,{s:.2});B('blanc',6.425,6.805,.05,2.44,7.545,7.94,.005,{s:.2});B('mur',5.4,5.48,.0,HC-.002,7.542,7.94,.002,{s:.2});B('metal',5.5,6.8,0,.05,7.55,7.9);
  for(const[a,b]of[[7.95,8.43],[8.435,8.92],[8.925,9.41]])B('blanc',6.815,7.19,.05,2.44,a,b,.005,{s:.2});S(5.4,7.19,7.54,7.95);S(6.45,7.19,7.94,9.42);
  B('noyer',6.47,6.812,.72,.755,8.0,9.4,.006);B('noyer',6.47,6.812,0,.72,8.0,8.035,.004);B('noyer',6.47,6.812,0,.72,9.365,9.4,.004);
  chair(6.3,8.62,0,'sapin','metal');S(6.06,6.5,8.38,8.86);
  B('metal',6.5,6.62,.755,.77,9.14,9.26);cyl('laiton',.008,.008,.2,6.55,.86,9.2,null,8);lampe(new THREE.SphereGeometry(.07,24,16),T(6.55,1.0,9.2));
  rad(6.98,9.5,1,6,1.7);S(6.9,7.19,9.42,9.97);
  { const g=new THREE.PlaneGeometry(1.95,1.5,14,12);g.rotateX(-Math.PI/2);part('tigre',g,T(4.98,.012,9.0,.75),{ghost:1}); }
  togo('grisclair',T(5.5,0,9.3,Math.PI+.35),.86);
  // Dressing
  room=4;
  for(const[z0,z1,bk]of[[5.175,5.75,5.175],[6.88,7.465,7.45]]){for(const x of[5.485,6.5,7.52])B('armoire',x,x+.022,0,2.4,z0,z1,.003);for(const y of[.0,2.38])B('armoire',5.5,7.53,y+.001,y+.022,z0,z1,.003);const zc=(z0+z1)/2;
    B('armoire',5.51,6.5,1.98,2.0,z0,z1,.003);B('armoire',6.52,7.52,.98,1.0,z0,z1,.003);for(const y of[.35,.68,1.35,1.7,2.02])B('armoire',z0<6?5.51:6.52,z0<6?6.0:7.52,y,y+.02,z0,z1,.003);
    const a=z0<6?6.52:5.51;tube('laiton',[[a,1.88,zc],[a+.98,1.88,zc]],.012,null,4);for(let i=0;i<10;i++)cloth(a+.08+i*.088,zc,(i%3-1)*.06,1.84,i+(z0<6?0:3),.42);
    const b=z0<6?5.55:6.58;for(const[j,y]of[.37,.7,1.37,1.72].entries())for(let i=0;i<(z0<6?1:3);i++)B(['v2','v4','v3','v1','lin'][(i*2+j)%5],b+i*.3,b+.27+i*.3,y,y+.1+.05*((i+j)%3),zc-.17,zc+.17,.025);}
  S(5.48,7.56,5.17,5.76);S(5.48,7.56,6.87,7.47);
  // Suite
  room=7;
  B('bronze',10.43,10.5,.0,1.12,7.2,9.95,.006);B('chene',10.4,10.5,1.12,1.15,7.2,9.95,.006);S(10.4,10.5,7,9.97);
  B('noyerf',8.3,10.42,.08,.26,7.76,9.42,.01);part('lin',rbox(2.06,.24,1.66,.07,{puff:.015}),T(9.36,.38,8.59));
  part('lin2',rbox(1.5,.1,1.84,.05,{puff:.035,s:.08}),T(8.98,.51,8.59));part('lin2',rbox(.05,.36,1.8,.024,{s:.1}),T(8.26,.33,8.59));for(const z of[7.69,9.49])part('lin2',rbox(1.44,.32,.05,.024,{s:.1}),T(8.99,.35,z));
  part('lin',rbox(.42,.07,1.86,.034,{puff:.03,s:.08}),T(9.55,.575,8.59,.04));
  for(const[x,z,r,t]of[[10.16,8.17,0,.95],[10.16,9.0,0,.95],[9.98,8.22,.12,.72],[9.96,8.95,-.15,.72]])part(t>.8?'lin2':'lin',rbox(.16,.46,.7,.075,{puff:.06,s:.06}),T(x,.72,z,r,0,-(1.57-t)*.7));S(8.22,10.42,7.66,9.5);
  for(const[z,m,h]of[[7.42,'jaune',.62],[9.72,'blanc',.42]]){cyl(m,.17,.17,h,10.18,h/2,z,null,32,4);for(let y=.2;y<h;y+=.2)cyl('metal',.171,.171,.006,10.18,y,z,null,32);}
  rad(7.28,9.4,1,6,1.7);S(7.25,7.42,9.36,9.8);
  // Luminaires suspendus figurés sur le plan
  room=0;lampe(new THREE.SphereGeometry(.17,36,24),T(1.2,1.75,3.95));cyl('metal',.004,.004,.6,1.2,2.2,3.95,null,6);cyl('metal',.05,.05,.02,1.2,2.485,3.95,null,20);
  room=4;lampe(new THREE.SphereGeometry(.14,36,24),T(6.4,2.05,6.33));cyl('metal',.004,.004,.32,6.4,2.34,6.33,null,6);
  // encastrés
  for(const[x,y,z,r]of LAMPS)if(y>2.4){room=ROOMS.findIndex(q=>x>=q.b[0]&&x<=q.b[1]&&z>=q.b[2]&&z<=q.b[3]);lampe(new THREE.CylinderGeometry(.04,.04,.006,20),T(x,HC-.004,z));}
  // menuiseries
  for(const[a,p,s,e]of WINDOWS){room=a=='x'?0:s<3?0:s<7?3:7;const m=(s+e)/2,bar=(u0,u1,y0,y1)=>a=='x'?B('metal',p-.03,p+.03,y0,y1,u0,u1,.004,{s:.3}):B('metal',u0,u1,y0,y1,p-.03,p+.03,.004,{s:.3});
    bar(s,s+.045,0,2.3);bar(e-.045,e,0,2.3);bar(m-.04,m+.04,0,2.3);bar(s,e,2.255,2.3);bar(s,e,0,.05);solids.push(a=='x'?[p-.1,p+.1,s,e]:[s,e,p-.1,p+.1]);}
  room=2;for(const x of[3.91,4.8,5.685])B('metal',x,x+.045,0,HC,-.28,-.22,.004,{s:.3});solids.push([3.91,5.73,-.4,-.2]);
  // tranches de coupe visibles en maquette
  room=0;for(const b of boxes)if(b.y1==HC){const g=new THREE.PlaneGeometry(b.x1-b.x0,b.z1-b.z0);g.rotateX(-Math.PI/2);part(b.x0>=5.7&&b.z1<=2.68?'voisin':'coupe',g,T((b.x0+b.x1)/2,HC+.001,(b.z0+b.z1)/2),{cap:1,ghost:1});}
  return {parts,charts,atlas:[A,atlasH],solids,walls};
}
