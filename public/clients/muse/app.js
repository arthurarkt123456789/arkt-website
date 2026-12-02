(function(){
  var d=document,root=d.documentElement,body=d.body;
  root.classList.add('js');root.classList.remove('no-js');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var panes={a:d.getElementById('pa'),m:d.getElementById('pm')};
  var btns=[].slice.call(d.querySelectorAll('.sw button'));
  var knob=d.querySelector('.sw .knob');
  var prog=d.querySelector('.prog');
  var saved={a:0,m:0};
  var cur=null;

  /* lignes de flammes */
  [].forEach.call(d.querySelectorAll('.flames'),function(f){
    var n=+f.getAttribute('data-n')||40,h='';
    for(var i=0;i<n;i++)h+='<i style="--i:'+i+'"></i>';
    f.innerHTML=h;
  });
  /* décalages en cascade */
  [].forEach.call(d.querySelectorAll('[data-stagger]'),function(g){
    [].forEach.call(g.children,function(c,i){c.style.setProperty('--i',i);if(!c.hasAttribute('data-r'))c.setAttribute('data-r','');});
  });
  [].forEach.call(d.querySelectorAll('.hb'),function(g){
    [].forEach.call(g.querySelectorAll('i'),function(c,i){c.style.setProperty('--i',i);});
  });

  function place(){
    var b=btns.filter(function(x){return x.getAttribute('aria-pressed')==='true';})[0];
    if(!b||!knob)return;
    knob.style.width=b.offsetWidth+'px';
    knob.style.transform='translateX('+(b.offsetLeft-4)+'px)';
  }

  function setView(v,anchor,instant){
    if(cur===v&&!anchor)return;
    if(cur)saved[cur]=window.scrollY;
    cur=v;
    body.setAttribute('data-v',v);
    panes.a.classList.toggle('show',v==='a');
    panes.m.classList.toggle('show',v==='m');
    panes.a.setAttribute('aria-hidden',v!=='a');
    panes.m.setAttribute('aria-hidden',v!=='m');
    btns.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-v')===v?'true':'false');});
    place();
    var meta=d.querySelector('meta[name="theme-color"]');
    if(meta)meta.setAttribute('content',v==='a'?'#F3F1EA':'#141414');
    d.title=v==='a'?'Muse Studio · Stratégie et audit · ARKT':'Muse · Charte de marque · Pilates à la bougie';
    var target=anchor?d.getElementById(anchor):null;
    if(target){
      requestAnimationFrame(function(){target.scrollIntoView({behavior:instant||reduce?'auto':'smooth',block:'start'});});
    }else{
      window.scrollTo(0,instant?saved[v]:0);
    }
    var h=anchor?('#'+anchor):(v==='a'?'#strategie':'#charte');
    if(location.hash!==h)history.replaceState(null,'',h);
    onScroll();
  }

  btns.forEach(function(b){b.addEventListener('click',function(){setView(b.getAttribute('data-v'));});});
  [].forEach.call(d.querySelectorAll('[data-go]'),function(b){
    b.addEventListener('click',function(){setView(b.getAttribute('data-go'));});
  });
  [].forEach.call(d.querySelectorAll('.toc a, a[href^="#a-"], a[href^="#m-"]'),function(a){
    a.addEventListener('click',function(e){
      var id=a.getAttribute('href').slice(1),t=d.getElementById(id);
      if(!t)return;e.preventDefault();
      var v=id.charAt(0);
      if(v!==cur){setView(v,id);return;}
      t.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
      history.replaceState(null,'','#'+id);
    });
  });

  /* apparitions */
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
      if(!e.isIntersecting)return;
      var el=e.target;el.classList.add('in');io.unobserve(el);
      if(el.hasAttribute('data-count'))count(el);
    });
  },{rootMargin:'0px 0px -8% 0px',threshold:.12});
  [].forEach.call(d.querySelectorAll('[data-r],.ri,.line-draw,.hb,.flames,[data-count],.in-watch'),function(el){io.observe(el);});

  function fmt(n,dec){return n.toLocaleString('fr-FR',{minimumFractionDigits:dec,maximumFractionDigits:dec});}
  function count(el){
    var to=parseFloat(el.getAttribute('data-count')),dec=+(el.getAttribute('data-dec')||0);
    if(reduce){el.textContent=fmt(to,dec);return;}
    var t0=null,dur=1600;
    function step(t){if(!t0)t0=t;var p=Math.min((t-t0)/dur,1),e=1-Math.pow(1-p,4);el.textContent=fmt(to*e,dec);if(p<1)requestAnimationFrame(step);}
    requestAnimationFrame(step);
  }

  /* sommaire actif */
  [['a',panes.a],['m',panes.m]].forEach(function(p){
    var links=[].slice.call(p[1].querySelectorAll('.toc a'));
    var map={};links.forEach(function(a){map[a.getAttribute('href').slice(1)]=a;});
    var so=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting){
          links.forEach(function(a){a.classList.remove('on');});
          var a=map[e.target.id];
          if(a){a.classList.add('on');var tc=a.parentNode;var x=a.offsetLeft-tc.clientWidth/2+a.offsetWidth/2;tc.scrollTo({left:x,behavior:reduce?'auto':'smooth'});}
        }
      });
    },{rootMargin:'-45% 0px -50% 0px'});
    Object.keys(map).forEach(function(id){var s=d.getElementById(id);if(s)so.observe(s);});
  });

  /* progression */
  var ticking=false;
  function onScroll(){
    if(ticking)return;ticking=true;
    requestAnimationFrame(function(){
      var h=root.scrollHeight-window.innerHeight;
      if(prog)prog.style.setProperty('--p',h>0?Math.min(window.scrollY/h,1):0);
      ticking=false;
    });
  }

  /* charte : onglets de ton */
  var vt=[].slice.call(d.querySelectorAll('.vtabs button')),vp=[].slice.call(d.querySelectorAll('.vpanel'));
  vt.forEach(function(b,i){b.addEventListener('click',function(){vt.forEach(function(x,j){x.setAttribute('aria-selected',j===i?'true':'false');});vp.forEach(function(x,j){x.classList.toggle('on',j===i);});});});
  /* charte : fonds du logo */
  var lm=d.getElementById('lgmain'),lc=d.getElementById('lgcap');
  [].forEach.call(d.querySelectorAll('.lgpick button'),function(b,_,all){
    b.addEventListener('click',function(){
      [].forEach.call(d.querySelectorAll('.lgpick button'),function(x){x.setAttribute('aria-pressed','false');});
      b.setAttribute('aria-pressed','true');
      var bg=b.getAttribute('data-bg');
      if(bg==='lf'){lm.className='lgmain lf lf-rise';lm.style.background='';}else{lm.className='lgmain';lm.style.background=bg;}
      lm.style.color=b.getAttribute('data-fg');lc.textContent=b.getAttribute('data-cap');
    });
  });
  /* charte : copier une couleur */
  [].forEach.call(d.querySelectorAll('.chip[data-hex]'),function(c){
    c.addEventListener('click',function(){
      var h=c.getAttribute('data-hex'),cp=c.querySelector('.cp');
      try{navigator.clipboard.writeText(h);}catch(e){}
      if(cp){cp.textContent='Copié';c.classList.add('copied');setTimeout(function(){cp.textContent='Copier';c.classList.remove('copied');},1400);}
    });
  });
  /* charte : progression du déroulé */
  var rit=d.querySelector('[data-rit]');
  function ritUpdate(){
    if(!rit||!rit.offsetParent)return;
    var r=rit.getBoundingClientRect(),vh=window.innerHeight;
    var p=Math.max(0,Math.min(1,(vh*0.75-r.top)/(r.height+vh*0.25)));
    rit.style.setProperty('--rp',p.toFixed(3));
    var steps=rit.querySelectorAll(':scope > div');
    [].forEach.call(steps,function(s,i){s.classList.toggle('lit',p>=(i/steps.length)+0.02);});
  }
  window.addEventListener('scroll',ritUpdate,{passive:true});
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',place);
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(place);

  window.addEventListener('hashchange',function(){
    var h=location.hash.slice(1);
    if(h==='charte')setView('m');else if(h==='strategie')setView('a');
    else if(/^[am]-/.test(h)&&d.getElementById(h))setView(h.charAt(0),h);
  });
  /* entrée */
  var hs=location.hash.slice(1);
  if(hs==='charte')setView('m',null,true);
  else if(/^m-/.test(hs)&&d.getElementById(hs))setView('m',hs,true);
  else if(/^a-/.test(hs)&&d.getElementById(hs))setView('a',hs,true);
  else setView('a',null,true);
})();
