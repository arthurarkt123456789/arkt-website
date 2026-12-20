(function(){
var d=document,r=d.documentElement;r.classList.add('js');
var bar=d.querySelector('.bar'),solidAt=bar&&bar.hasAttribute('data-solid')?-1:80;
function sc(){if(bar)bar.classList.toggle('solid',scrollY>solidAt);}
addEventListener('scroll',sc,{passive:true});sc();
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('vu');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px'});
[].forEach.call(d.querySelectorAll('[data-r]'),function(el){io.observe(el);});
d.querySelectorAll('.candles').forEach(function(c){var n=+c.getAttribute('data-n')||24,h='';for(var i=0;i<n;i++)h+='<i style="--i:'+i+'"></i>';c.innerHTML=h;});
var t=d.createElement('div');t.className='toast';d.body.appendChild(t);var tt;
function toast(m){t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on');},1600);}
function cp(txt){
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(function(){toast('Copié');},fb);}else fb();
  function fb(){var a=d.createElement('textarea');a.value=txt;a.style.position='fixed';a.style.opacity=0;d.body.appendChild(a);a.select();try{d.execCommand('copy');toast('Copié');}catch(e){}a.remove();}
}
d.addEventListener('click',function(e){var b=e.target.closest('[data-copy]');if(!b)return;var v=b.getAttribute('data-copy');if(v.charAt(0)==='#'&&v.length>7){var el=d.querySelector(v);v=el?el.innerText.trim():'';}cp(v);});
var links=[].slice.call(d.querySelectorAll('.bar nav a[href^="#"]'));
if(links.length){var secs=links.map(function(a){return d.querySelector(a.getAttribute('href'));});
addEventListener('scroll',function(){var y=scrollY+140,on=-1;secs.forEach(function(s,i){if(s&&s.offsetTop<=y)on=i;});links.forEach(function(a,i){a.classList.toggle('on',i===on);});},{passive:true});}
window.museToast=toast;
})();
