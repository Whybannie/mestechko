/* Месте4ко · новогодний слой. Только добавление: существующий макет не меняется, геометрия проверяется. */
(function(){
if(window.__m4ny)return;window.__m4ny=1;
var now=new Date(),M=now.getMonth(),D=now.getDate();
if(!(M===11||(M===0&&D<=14)))return;
document.body.classList.add('ny-on');
var YEAR=now.getFullYear()+(M===11?1:0);
var TZ=(typeof CITY!=='undefined'&&CITY.tz)||null;
var CITYNAME=(typeof CITY!=='undefined'&&CITY.name)||'городе';
var REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
var inserted=[];
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function nPl(n){var a=n%100;if(a>=11&&a<=14)return 'мест';var b=n%10;return b===1?'место':b>=2&&b<=4?'места':'мест'}
function pad(n){return String(n).padStart(2,'0')}

/* снимок геометрии до вмешательства */
var WATCH=['.hero-grid','.hd-in','#grid','.ft-bottom','.places-grid'];
function snap(){var o={};WATCH.forEach(function(s){var el=document.querySelector(s);if(el){var r=el.getBoundingClientRect();o[s]={l:Math.round(r.left),w:Math.round(r.width)}}});return o}
var BEFORE=snap();
function verify(){
  var after=snap(),moved=[];
  Object.keys(BEFORE).forEach(function(k){
    if(!after[k])return;
    if(Math.abs(after[k].l-BEFORE[k].l)>1||Math.abs(after[k].w-BEFORE[k].w)>1)moved.push(k);
  });
  if(moved.length){
    inserted.forEach(function(el){if(el&&el.parentNode)el.parentNode.removeChild(el)});
    inserted=[];
    console.warn('[NY] откат потоковых вставок, сдвинулись:',moved.join(', '));
  }else{
    console.info('[NY] макет не тронут ✓ проверено блоков:',Object.keys(after).length);
  }
  return moved;
}
/* чистим следы прежней версии, если они остались в сетке hero */
document.querySelectorAll('.hero-grid > .ny-band, .hero-grid > .ny-rail').forEach(function(el){el.remove()});

/* ── снег ── */
var cv=document.createElement('canvas');cv.className='ny-canvas';cv.setAttribute('aria-hidden','true');
document.body.appendChild(cv);
var cx=cv.getContext('2d'),flakes=[],W=0,H=0,raf=0,on=true;
try{on=localStorage.getItem('m4.ny.snow')!=='0'}catch(e){}
var lowPower=(navigator.hardwareConcurrency||8)<=4||((navigator.deviceMemory||8)<=2);
function mk(any){return{x:Math.random()*W,y:any?Math.random()*H:-8,r:.7+Math.random()*2.3,vy:.3+Math.random()*.85,ph:Math.random()*6.28,sw:.25+Math.random()*.75,o:.28+Math.random()*.5}}
function seed(){
  var base=Math.min(lowPower?60:120,Math.max(24,W/17));
  var n=(!on||REDUCE)?0:Math.round(base);
  flakes=[];for(var i=0;i<n;i++)flakes.push(mk(true));
}
function size(){var d=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=Math.round(W*d);cv.height=Math.round(H*d);cx.setTransform(d,0,0,d,0,0);seed()}
function tick(t){
  cx.clearRect(0,0,W,H);
  if(flakes.length){
    cx.fillStyle='#fff';
    for(var i=0;i<flakes.length;i++){var f=flakes[i];f.y+=f.vy;f.x+=Math.sin(t/1700+f.ph)*f.sw*.4;
      if(f.y>H+6)flakes[i]=mk(false);
      cx.globalAlpha=f.o;cx.beginPath();cx.arc(f.x,f.y,f.r,0,6.283);cx.fill()}
    cx.globalAlpha=1;
  }
  raf=requestAnimationFrame(tick);
}
function start(){if(!raf&&(on&&!REDUCE))raf=requestAnimationFrame(tick)}
function stop(){if(raf){cancelAnimationFrame(raf);raf=0}cx.clearRect(0,0,W,H)}
size();addEventListener('resize',size);
start();
document.addEventListener('visibilitychange',function(){document.hidden?stop():start()});

/* видимый переключатель снега */
var tg=document.createElement('button');
tg.type='button';tg.className='ny-toggle';tg.setAttribute('aria-pressed',String(on&&!REDUCE));
function tgLabel(){tg.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2v16M3 6l14 8M17 6L3 14"/></svg>'+((on&&!REDUCE)?'Снег идёт':'Снег выключен')}
tgLabel();
tg.addEventListener('click',function(){
  on=!on;try{localStorage.setItem('m4.ny.snow',on?'1':'0')}catch(e){}
  tg.setAttribute('aria-pressed',String(on&&!REDUCE));tgLabel();seed();on?start():stop();
});
document.body.appendChild(tg);
function placeToggle(){
  var mn=document.getElementById('mobileNav');
  var h=mn?mn.getBoundingClientRect().height:0;
  tg.style.bottom=(h>0?h+12:16)+'px';
}
placeToggle();addEventListener('resize',placeToggle);setInterval(placeToggle,1500);

/* ── гирлянда: свисает под шапкой, ничего не перекрывая ── */
var gar=document.createElement('div');gar.className='ny-garland';gar.setAttribute('aria-hidden','true');
(function(){
  var cols=['#E3B34C','#BFE3F2','#FF8A7A','#8FD6B4'];
  var n=Math.max(9,Math.min(28,Math.round(innerWidth/70)));
  var w=1000,step=w/(n-1),path='M0 4',bulbs='';
  for(var i=0;i<n;i++){
    var x=i*step,y=4+Math.sin(i/(n-1)*Math.PI)*13,c=cols[i%4],dl=(i*0.16).toFixed(2);
    path+=' L'+x.toFixed(1)+' '+y.toFixed(1);
    bulbs+='<g class="ny-bulb" style="animation-delay:'+dl+'s">'+
      '<circle class="ny-glow" cx="'+x.toFixed(1)+'" cy="'+(y+7).toFixed(1)+'" r="6.5" fill="'+c+'" style="animation-delay:'+dl+'s"/>'+
      '<circle cx="'+x.toFixed(1)+'" cy="'+(y+5.5).toFixed(1)+'" r="2.4" fill="'+c+'"/></g>';
  }
  gar.innerHTML='<svg viewBox="0 0 1000 30" preserveAspectRatio="none"><path class="ny-wire" d="'+path+'"/>'+bulbs+'</svg>';
})();
document.body.appendChild(gar);
var garRaf=0;
function placeGar(){
  var hd=document.getElementById('hd')||document.querySelector('.hd');
  var top=hd?Math.round(hd.getBoundingClientRect().bottom)-2:0;
  gar.style.top=top+'px';
  gar.style.opacity=(top<-30||top>innerHeight-20)?'0':'1';
}
function garSoon(){if(garRaf)return;garRaf=requestAnimationFrame(function(){garRaf=0;placeGar()})}
placeGar();addEventListener('scroll',garSoon,{passive:true});addEventListener('resize',garSoon);
window.M4NY={YEAR:YEAR,verify:verify,snow:function(v){on=!!v;seed();on?start():stop();tgLabel()}};
/* NY1-END */
var NYRE=/каток|коньк|ёлк|елк|ярмарк|глинтвейн|тюбинг|горк|новогод|мандарин|хвоя|гирлянд|дед мороз|снегурочк|ледов|снеж/i;
function hay(p){return (p.name+' '+(p.lead||'')+' '+(p.desc||'')+' '+(p.feat||[]).join(' ')).toLowerCase().replace(/ё/g,'е')}
function isNY(p){return !!p&&NYRE.test(hay(p))}
function byId(id){if(typeof PLACES==='undefined')return null;for(var i=0;i<PLACES.length;i++)if(PLACES[i].id===id)return PLACES[i];return null}
function isOpen(p){try{return typeof openNow==='function'?openNow(p)===true:false}catch(e){return false}}

var IC={
 skate:'<path d="M6 3v9M6 12h8l2 3H4"/><path d="M4 17h14"/>',
 tree:'<path d="M10 2l4 6h-2.5l3.5 5h-3l3 4H5l3-4H5l3.5-5H6z"/><path d="M10 17v2"/>',
 mug:'<path d="M4 7h10v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/><path d="M14 9h2a2 2 0 0 1 0 4h-2"/><path d="M6 3v2M9 2v3M12 3v2"/>',
 sled:'<path d="M3 14h11l3-5"/><path d="M5 17h12"/><path d="M6 14v3M14 14v3"/>',
 flake:'<path d="M10 2v16M3 6l14 8M17 6L3 14"/>',
 mask:'<path d="M3 6h14v5a7 7 0 0 1-14 0z"/><path d="M7 10h.01M13 10h.01"/>'
};
var GROUPS=[
 ['Катки и коньки','skate',/каток|коньк|ледов/,'каток'],
 ['Ёлки и ярмарки','tree',/ёлк|елк|ярмарк|гирлянд/,'ёлка'],
 ['Согреться: глинтвейн и какао','mug',/глинтвейн|какао|пунш|горяч|чай/,'глинтвейн'],
 ['Горки, тюбинг, лыжи','sled',/тюбинг|горк|ватрушк|сноуборд|лыж/,'тюбинг'],
 ['Снежные прогулки','flake',/парк|набережн|сквер|роща/,'парк'],
 ['Праздничные спектакли','mask',/спектакл|театр|цирк|представлен|концерт/,'спектакль']
];
function cityMs(){try{return Date.parse(new Date().toLocaleString('en-US',{timeZone:TZ||undefined}))}catch(e){return Date.now()}}
var cdTimer=0;
function cdTick(){
  var el=document.getElementById('nyCount');if(!el)return;
  var diff=Date.parse(YEAR+'-01-01T00:00:00')-cityMs();
  if(diff<=0){el.textContent='С Новым '+YEAR+'!';return}
  var s=Math.floor(diff/1000),d=Math.floor(s/86400);s-=d*86400;
  var h=Math.floor(s/3600);s-=h*3600;var mi=Math.floor(s/60);
  el.textContent=d+' дн '+pad(h)+':'+pad(mi)+':'+pad(s-mi*60);
}
function nyList(){return (typeof PLACES==='undefined'?[]:PLACES.filter(function(p){return !p.draft&&isNY(p)}))}
function go(q){
  if(typeof S==='undefined')return;
  S.q=q;S.kind='all';S.col=null;window.__m4Sig=null;
  var inp=document.getElementById('q');if(inp)inp.value=q;
  if(typeof render==='function')render();
  if(typeof goPlaces==='function')goPlaces();
  if(typeof toast==='function')toast('Новогоднее: '+q);
}
function buildRail(){
  if(document.getElementById('nyRail'))return;
  var anchor=document.getElementById('places');
  if(!anchor||typeof PLACES==='undefined'||!PLACES.length)return;
  var sec=document.createElement('section');sec.className='sec ny-sec';sec.id='nyRail';
  var wrap=document.createElement('div');wrap.className='wrap';sec.appendChild(wrap);
  var cards='';
  GROUPS.forEach(function(g){
    var list=PLACES.filter(function(p){return !p.draft&&g[2].test(hay(p))});
    if(!list.length)return;
    var openN=list.filter(isOpen).length;
    cards+='<button type="button" class="ny-card" data-nyq="'+esc(g[3])+'">'+
      '<span class="ny-ic" aria-hidden="true"><svg viewBox="0 0 20 20">'+IC[g[1]]+'</svg></span>'+
      '<b>'+esc(g[0])+'</b>'+
      '<span class="ny-n">'+list.length+' '+nPl(list.length)+(openN?' · '+openN+' открыто':'')+'</span>'+
      '<span class="ny-names">'+esc(list.slice(0,2).map(function(p){return p.name}).join(' · '))+'</span></button>';
  });
  var all=nyList();
  var frost='<svg class="ny-frost tl" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2"><path d="M50 8v84M14 26l72 48M86 26L14 74"/><path d="M50 22l-8 8M50 22l8 8M50 78l-8-8M50 78l8-8"/><path d="M28 34l-11 2M28 34l2-11M72 66l11-2M72 66l-2 11"/></g></svg>';
  wrap.innerHTML='<div class="ny-rail">'+frost+frost.replace('tl','br')+
    '<div class="ny-head"><div><span class="ny-kicker">❄ 1 декабря — 14 января</span>'+
    '<h2>Новый год и каникулы</h2>'+
    '<p class="ny-sub">Катки, ёлки, ярмарки и тёплые места в '+esc(CITYNAME)+' — собрано из проверенного каталога, с графиком и честным минусом.</p></div>'+
    '<div class="ny-cd"><span class="ny-cd-l">до боя курантов</span><span class="ny-count" id="nyCount">—</span>'+
    '<span class="ny-open" id="nyOpen"></span></div></div>'+
    '<div class="ny-grid">'+cards+'</div>'+
    '<div class="ny-actions">'+
      '<button type="button" class="ny-btn gold" id="nyRandom"><svg viewBox="0 0 20 20"><path d="M4 4h12v12H4z"/><path d="M7 7h.01M13 13h.01M10 10h.01"/></svg>Случайное новогоднее</button>'+
      '<button type="button" class="ny-btn" id="nyAll"><svg viewBox="0 0 20 20"><path d="M3 5h14M3 10h14M3 15h9"/></svg>Все новогодние места'+(all.length?' · '+all.length:'')+'</button>'+
    '</div></div>';
  anchor.parentNode.insertBefore(sec,anchor);
  inserted.push(sec);
  wrap.addEventListener('click',function(e){
    var c=e.target.closest('.ny-card');if(c){go(c.getAttribute('data-nyq'));return}
    if(e.target.closest('#nyAll')){go('новогоднее');return}
    if(e.target.closest('#nyRandom')){
      var l=nyList();if(!l.length){if(typeof toast==='function')toast('Пока нет новогодних мест');return}
      var p=l[Math.floor(Math.random()*l.length)];
      if(typeof openPlace==='function')openPlace(p.id);
      if(typeof toast==='function')toast('Новогоднее: '+p.name);
    }
  });
  var oe=wrap.querySelector('#nyOpen');
  if(oe){var n=nyList().filter(isOpen).length;oe.textContent=n?('сейчас открыто '+n):'график смотрите в карточках'}
  cdTick();if(!cdTimer)cdTimer=setInterval(cdTick,1000);
}

/* бейджи — только внутрь уже позиционированных обложек */
function badgeScan(){
  if(typeof PLACES==='undefined')return;
  document.querySelectorAll('.card[data-id]').forEach(function(el){
    if(el.querySelector('.ny-badge'))return;
    var p=byId(el.getAttribute('data-id'));if(!isNY(p))return;
    var cov=el.querySelector('.cover');if(!cov)return;
    if(getComputedStyle(cov).position==='static')return;
    var b=document.createElement('span');b.className='ny-badge';
    b.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2l4 6h-2.5l3.5 5h-3l2.5 4H5.5L8 13H5l3.5-5H6z"/></svg>Новогоднее';
    cov.appendChild(b);
  });
}
/* снежинка-уголок в уже позиционированных диалогах */
function corners(){
  ['placeDlg','m4a-dialog'].forEach(function(id){
    var el=document.getElementById(id);if(!el||el.querySelector('.ny-corner'))return;
    if(getComputedStyle(el).position==='static')return;
    var c=document.createElement('span');c.className='ny-corner';c.setAttribute('aria-hidden','true');
    c.innerHTML='<svg viewBox="0 0 20 20"><path d="M10 2v16M3 6l14 8M17 6L3 14" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
    el.appendChild(c);
  });
}
/* строка в футере — новым блоком, существующие не трогаем */
function footLine(){
  var ft=document.querySelector('.ft')||document.querySelector('footer');
  if(!ft||ft.querySelector('.ny-footline'))return;
  var d=document.createElement('div');d.className='ny-footline';
  d.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2l4 6h-2.5l3.5 5h-3l2.5 4H5.5L8 13H5l3.5-5H6z"/></svg>С наступающим '+YEAR+'! Редакция Месте4ко';
  ft.appendChild(d);inserted.push(d);
}
function boot(){
  buildRail();badgeScan();corners();footLine();placeGar();placeToggle();
  requestAnimationFrame(function(){requestAnimationFrame(verify)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
setTimeout(boot,800);
var grid=document.getElementById('grid');
if(grid&&'MutationObserver'in window)new MutationObserver(function(){badgeScan()}).observe(grid,{childList:true});
setInterval(function(){badgeScan();corners()},3000);
window.M4NY.isNY=isNY;window.M4NY.list=nyList;
})();
/* NY2-END */
})();
