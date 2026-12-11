/* Месте4ко · новогодний слой: снег, гирлянда, подборка каникул, бейджи. */
(function(){
if(window.__m4ny)return;window.__m4ny=1;
var now=new Date(),m=now.getMonth(),dd=now.getDate();
if(!(m===11||(m===0&&dd<=14)))return;
document.body.classList.add('ny-on');
var YEAR=now.getFullYear()+(m===11?1:0);
var TZ=(typeof CITY!=='undefined'&&CITY.tz)||null;
var CITYNAME=(typeof CITY!=='undefined'&&CITY.name)||'городе';
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function nPl(n){var a=n%100;if(a>=11&&a<=14)return 'мест';var b=n%10;return b===1?'место':b>=2&&b<=4?'места':'мест'}

/* ── снег ── */
var cv=document.createElement('canvas');cv.className='ny-canvas';cv.setAttribute('aria-hidden','true');
document.body.appendChild(cv);
var cx=cv.getContext('2d'),flakes=[],W=0,H=0,raf=0;
function mk(any){return{x:Math.random()*W,y:any?Math.random()*H:-8,r:.8+Math.random()*2.4,vy:.35+Math.random()*.9,ph:Math.random()*6.28,sw:.3+Math.random()*.8,o:.3+Math.random()*.5}}
function seed(){var n=reduce?0:Math.round(Math.min(110,Math.max(26,W/16)));flakes=[];for(var i=0;i<n;i++)flakes.push(mk(true))}
function size(){var d=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);seed()}
function tick(t){cx.clearRect(0,0,W,H);cx.fillStyle='#fff';
 for(var i=0;i<flakes.length;i++){var f=flakes[i];f.y+=f.vy;f.x+=Math.sin(t/1600+f.ph)*f.sw*.4;
  if(f.y>H+6)flakes[i]=mk(false);
  cx.globalAlpha=f.o;cx.beginPath();cx.arc(f.x,f.y,f.r,0,6.283);cx.fill()}
 cx.globalAlpha=1;raf=requestAnimationFrame(tick)}
size();addEventListener('resize',size);
if(!reduce)raf=requestAnimationFrame(tick);
document.addEventListener('visibilitychange',function(){
 if(document.hidden)cancelAnimationFrame(raf);else if(!reduce)raf=requestAnimationFrame(tick)});

/* ── гирлянда поверх шапки ── */
(function(){
 var g=document.createElement('div');g.className='ny-garland';g.setAttribute('aria-hidden','true');
 var cols=['#E3B34C','#BFE3F2','#FF8A7A','#8FD6B4'];
 var n=Math.max(8,Math.min(26,Math.round(innerWidth/72)));
 var w=1000,step=w/(n-1),path='M0 5',bulbs='';
 for(var i=0;i<n;i++){
  var x=i*step,y=5+Math.sin(i/(n-1)*Math.PI)*15;
  path+=' L'+x.toFixed(1)+' '+y.toFixed(1);
  var c=cols[i%4],dl=(i*0.17).toFixed(2);
  bulbs+='<g class="ny-bulb" style="animation-delay:'+dl+'s">'+
   '<circle class="glow" cx="'+x.toFixed(1)+'" cy="'+(y+8).toFixed(1)+'" r="7" fill="'+c+'" style="animation-delay:'+dl+'s"/>'+
   '<circle cx="'+x.toFixed(1)+'" cy="'+(y+6).toFixed(1)+'" r="2.6" fill="'+c+'"/></g>';
 }
 g.innerHTML='<svg viewBox="0 0 1000 34" preserveAspectRatio="none"><path class="ny-wire" d="'+path+'"/>'+bulbs+'</svg>';
 document.body.appendChild(g);
})();

/* ── лента в hero и строка в футере ── */
var hero=document.querySelector('.hero .wrap')||document.querySelector('.hero');
if(hero&&!hero.querySelector('.ny-band')){
 var b=document.createElement('div');b.className='ny-band';
 b.innerHTML='❄&nbsp;<span><b>Новогодние каникулы в '+esc(CITYNAME)+'</b> — катки, ёлки, ярмарки и глинтвейн. <a href="#nyRail">Смотреть подборку →</a></span>';
 hero.insertBefore(b,hero.firstChild);
}
var fb=document.querySelector('.ft-bottom');
if(fb&&!fb.querySelector('.ny-foot')){
 var s=document.createElement('span');s.className='ny-foot';
 s.textContent='🎄 С наступающим '+YEAR+'! Редакция Месте4ко';
 fb.insertBefore(s,fb.firstChild);
}

/* ── бейджи «Новогоднее» на карточках ── */
var NYRE=/каток|коньк|ёлк|елк|ярмарк|глинтвейн|тюбинг|горк|новогод|мандарин|хвоя|гирлянд|дед мороз|снегурочк|ледов|снеж/i;
function byId(id){if(typeof PLACES==='undefined')return null;for(var i=0;i<PLACES.length;i++)if(PLACES[i].id===id)return PLACES[i];return null}
function isNY(p){return p&&NYRE.test((p.name+' '+(p.lead||'')+' '+(p.desc||'')+' '+(p.feat||[]).join(' ')))}
function badgeScan(){
 document.querySelectorAll('.card[data-id]').forEach(function(el){
  if(el.querySelector('.ny-badge'))return;
  var p=byId(el.getAttribute('data-id'));if(!isNY(p))return;
  var cov=el.querySelector('.cover')||el;
  var b=document.createElement('span');b.className='ny-badge';
  b.innerHTML='<svg viewBox="0 0 20 20" width="12" height="12" aria-hidden="true"><path d="M10 2l4 6h-2.5l3.5 5h-3l2.5 4H5.5L8 13H5l3.5-5H6z" fill="currentColor"/></svg>Новогоднее';
  cov.appendChild(b);
 });
}
if(typeof PLACES!=='undefined'){
 var grid=document.getElementById('grid');
 if(grid&&'MutationObserver'in window)new MutationObserver(badgeScan).observe(grid,{childList:true});
 badgeScan();setInterval(badgeScan,2500);
}
window.M4NY={YEAR:YEAR,isNY:isNY};
/* NY1-END */
/* ── подборка «Новый год и каникулы» ── */
var GROUPS=[
 ['Катки и коньки','⛸',/каток|коньк|ледов/,'каток'],
 ['Ёлки и ярмарки','🎄',/ёлк|елк|ярмарк|гирлянд/,'ёлка'],
 ['Тёплое с глинтвейном','☕',/глинтвейн|какао|пунш|горяч/,'глинтвейн'],
 ['Горки и тюбинг','🛷',/тюбинг|горк|ватрушк|сноуборд|лыж/,'тюбинг'],
 ['Снежные прогулки','❄',/парк|набережн|сквер|роща/,'парк']
];
function pad(n){return String(n).padStart(2,'0')}
function cityMs(){try{return Date.parse(new Date().toLocaleString('en-US',{timeZone:TZ||undefined}))}catch(e){return Date.now()}}
function cdTick(){
 var el=document.getElementById('nyCount');if(!el)return;
 var diff=Date.parse(YEAR+'-01-01T00:00:00')-cityMs();
 if(diff<=0){el.textContent='С Новым '+YEAR+'!';return}
 var s=Math.floor(diff/1000),d=Math.floor(s/86400);s-=d*86400;
 var h=Math.floor(s/3600);s-=h*3600;var mi=Math.floor(s/60);
 el.textContent=d+' дн '+pad(h)+':'+pad(mi)+':'+pad(s-mi*60);
}
function buildRail(){
 if(typeof PLACES==='undefined'||!PLACES.length||document.getElementById('nyRail'))return;
 var sec=document.createElement('section');sec.className='sec ny-sec';sec.id='nyRail';
 var wrap=document.createElement('div');wrap.className='wrap';sec.appendChild(wrap);
 var anchor=document.getElementById('places');
 (anchor?anchor.parentNode:document.body).insertBefore(sec,anchor||null);
 var cards='';
 GROUPS.forEach(function(g){
  var list=PLACES.filter(function(p){return !p.draft&&g[2].test((p.name+' '+(p.lead||'')+' '+(p.desc||'')+' '+(p.feat||[]).join(' ')).toLowerCase())});
  if(!list.length)return;
  cards+='<button type="button" class="ny-card" data-nyq="'+esc(g[3])+'">'+
   '<span class="ny-ic" aria-hidden="true">'+g[1]+'</span><b>'+esc(g[0])+'</b>'+
   '<span class="ny-n">'+list.length+' '+nPl(list.length)+'</span>'+
   '<span class="ny-names">'+esc(list.slice(0,2).map(function(p){return p.name}).join(' · '))+'</span></button>';
 });
 wrap.innerHTML='<div class="ny-rail"><div class="ny-top"><div><h2>Новый год и каникулы</h2>'+
  '<p class="ny-sub">Что работает в '+esc(CITYNAME)+' в праздники — собрано из проверенного каталога.</p></div>'+
  '<div class="ny-cd"><span class="ny-cd-l">до боя курантов</span><span class="ny-count" id="nyCount">—</span></div></div>'+
  '<div class="ny-grid">'+cards+'</div></div>';
 wrap.addEventListener('click',function(e){
  var c=e.target.closest('.ny-card');if(!c)return;
  var q=c.getAttribute('data-nyq');
  if(typeof S!=='undefined'){S.q=q;S.kind='all';S.col=null;window.__m4Sig=null;
   var inp=document.getElementById('q');if(inp)inp.value=q;
   if(typeof render==='function')render();
   if(typeof goPlaces==='function')goPlaces();
   if(typeof toast==='function')toast('Новогоднее: '+q);
  }
 });
 cdTick();setInterval(cdTick,1000);
}
buildRail();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',buildRail);
setTimeout(buildRail,700);

/* ── праздничный акцент в диалогах и Местике ── */
['m4a-dialog','placeDlg'].forEach(function(id){
 var el=document.getElementById(id);if(el)el.classList.add('ny-on');
});
/* NY2-END */
})();
