(function(){
  var d=document,root=d.documentElement;
  root.classList.add('js');root.classList.remove('no-js');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  [].forEach.call(d.querySelectorAll('.candles'),function(c){
    var n=+c.getAttribute('data-n')||30,h='';
    for(var i=0;i<n;i++)h+='<i style="--i:'+i+'"></i>';
    c.innerHTML=h;
  });
  [].forEach.call(d.querySelectorAll('[data-stagger]'),function(g){
    [].forEach.call(g.children,function(c,i){c.style.setProperty('--i',i);if(!c.hasAttribute('data-r'))c.setAttribute('data-r','');});
  });
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -6% 0px',threshold:.1});
  [].forEach.call(d.querySelectorAll('[data-r]'),function(el){io.observe(el);});
  var bar=d.getElementById('bar');
  function sc(){bar.classList.toggle('solid',window.scrollY>window.innerHeight*.6);}
  window.addEventListener('scroll',sc,{passive:true});sc();
  var links=[].slice.call(d.querySelectorAll('.bar nav a'));
  var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id);});}});},{rootMargin:'-45% 0px -50% 0px'});
  links.forEach(function(a){var s=d.getElementById(a.getAttribute('href').slice(1));if(s)so.observe(s);});
  /* entrée dans le noir */
  var room=d.getElementById('room'),cap=d.getElementById('roomcap'),t=null;
  [].forEach.call(d.querySelectorAll('.eye .ctl button'),function(b,_,all){
    b.addEventListener('click',function(){
      [].forEach.call(d.querySelectorAll('.eye .ctl button'),function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
      clearTimeout(t);
      if(b.getAttribute('data-b')==='enter'){
        var im=room.querySelector('img');im.style.transition='none';room.style.setProperty('--b','.18');cap.textContent='À l’entrée, la salle paraît très sombre.';
        void im.offsetWidth;
        t=setTimeout(function(){im.style.transition='filter '+(reduce?0:3.2)+'s ease-out';room.style.setProperty('--b','.82');cap.textContent='Pendant l’installation, l’œil s’adapte. Les bougies suffisent pour lire la salle.';},reduce?0:900);
      }else{room.querySelector('img').style.transition='';room.style.setProperty('--b','1');cap.textContent='La salle telle qu’on la prépare, avant l’arrivée.';}
    });
  });
})();
