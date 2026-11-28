/* Месте4ко · собственная карточка места: не зависит от старых обработчиков */
(function(){
if(window.__m4place)return;window.__m4place=1;
if(typeof PLACES==='undefined')return;

var MODES={pedestrian:{n:'пешком',v:4.8,add:0,acc:'#19B7A5',sp:'2.9s'},auto:{n:'на авто',v:26,add:3,acc:'#F26B4F',sp:'1.2s'},mt:{n:'на транспорте',v:17,add:8,acc:'#2F6BD8',sp:'1.9s'}};
var ORDER=['pedestrian','auto','mt'];
var CO={two:'вдвоём',friends:'с друзьями',kids:'с детьми',solo:'один'};
var MOOD={quiet:'без суеты',unusual:'необычное',active:'подвигаться'};
var mode='pedestrian',cur=null,dlg=null,el={},raf=null;
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

function find(id){for(var i=0;i<PLACES.length;i++)if(PLACES[i].id===id)return PLACES[i];return null}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function cityDate(){
 var tz=(typeof CITY!=='undefined'&&CITY.tz)||null;
 if(!tz&&window.M4_CITIES&&typeof CITY!=='undefined'){
  for(var i=0;i<M4_CITIES.length;i++)if(M4_CITIES[i].name===CITY.name)tz=M4_CITIES[i].tz;
 }
 if(tz){try{return new Date(new Date().toLocaleString('en-US',{timeZone:tz}))}catch(e){}}
 return new Date();
}
function openState(p){
 if(p.hours==='24')return true;
 if(p.hours==='afisha')return null;
 if(p.hours&&typeof p.hours==='object'){
  var d=cityDate(),h=d.getHours()+d.getMinutes()/60;
  if((p.hours.off||[]).indexOf(d.getDay())>=0)return false;
  var o=typeof p.hours.o==='number'?p.hours.o:0,c=typeof p.hours.c==='number'?p.hours.c:24;
  return c>o?(h>=o&&h<c):(h>=o||h<c);
 }
 return null;
}
function budget(p){
 if(typeof budgetLabel==='function'){try{return budgetLabel(p)}catch(e){}}
 if(p.budgetText)return p.budgetText;
 if(!p.budget)return 'Цена уточняется';
 if(p.budget[1]===0)return 'Бесплатно';
 return p.budget[0]+'–'+p.budget[1]+' ₽';
}
function hoursText(p){
 if(p.hoursText)return p.hoursText;
 if(p.hours==='24')return 'Круглосуточно';
 if(p.hours==='afisha')return 'По афише';
 if(p.hours&&typeof p.hours==='object')return (p.hours.o||0)+':00–'+(p.hours.c||24)+':00';
 return 'Уточняйте';
}
function photoOf(p){
 if(p.photo)return{url:p.photo,credit:p.credit};
 try{
  var c=JSON.parse(localStorage.getItem('m4.ph.lazy')||'{}');
  if(c[p.id]&&c[p.id].photo)return c[p.id];
 }catch(e){}
 return null;
}
function origin(){
 if(window.__m4me&&typeof window.__m4me.lat==='number')return{lat:window.__m4me.lat,lng:window.__m4me.lng,label:'от вас'};
 var c=(typeof CITY!=='undefined'&&CITY.center)||[55.03,82.92];
 return{lat:c[0],lng:c[1],label:'от центра'};
}
function km(p){
 var o=origin(),R=6371,r=Math.PI/180;
 var dLa=(p.lat-o.lat)*r,dLo=(p.lng-o.lng)*r;
 var x=Math.sin(dLa/2)*Math.sin(dLa/2)+Math.cos(o.lat*r)*Math.cos(p.lat*r)*Math.sin(dLo/2)*Math.sin(dLo/2);
 return 2*R*Math.asin(Math.min(1,Math.sqrt(x)))*1.28;
}
function routeLink(p){
 var o=origin(),from=window.__m4me?(o.lat+','+o.lng+'~'):'';
 return 'https://yandex.ru/maps/?rtext='+from+p.lat+','+p.lng+'&rtt='+mode;
}
function routeMeta(p){
 var d=km(p),M=MODES[mode],min=Math.max(2,Math.round(d/M.v*60+M.add));
 var dist=d<1?Math.round(d*1000)+' м':d.toFixed(1).replace('.',',')+' км';
 return '≈ '+dist+' · '+min+' мин '+M.n+' · '+origin().label;
}
function saved(id){
 try{if(typeof S!=='undefined'&&S.saved&&S.saved.has)return S.saved.has(id)}catch(e){}
 try{return (JSON.parse(localStorage.getItem('m4.saved')||'[]')).indexOf(id)>=0}catch(e){return false}
}
function bump(p){
 try{
  var o=JSON.parse(localStorage.getItem('m4.aff')||'{}'),now=Date.now();
  var keys=['cat:'+p.cat].concat((p.tags||[]).map(function(t){return 'tag:'+t}),(p.mood||[]).map(function(t){return 'mood:'+t}),(p.company||[]).map(function(t){return 'co:'+t}));
  keys.forEach(function(k){var r=o[k]||{v:0,t:now};r.v+=3;r.t=now;o[k]=r});
  localStorage.setItem('m4.aff',JSON.stringify(o));
 }catch(e){}
}
function say(m,label,fn){
 if(typeof toast==='function'){toast(m,label,fn);return}
 var t=document.getElementById('mpToast');
 if(!t){t=document.createElement('div');t.id='mpToast';t.className='mp-toast';document.body.appendChild(t)}
 t.textContent=m;t.classList.add('on');
 clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('on')},2600);
}

/* ---------- разметка ---------- */
function build(){
 dlg=document.createElement('dialog');
 dlg.id='m4Place';dlg.className='mp';dlg.setAttribute('aria-labelledby','mpName');
 dlg.innerHTML=
 '<button class="mp-x" type="button" aria-label="Закрыть">✕</button>'+
 '<div class="mp-cover" id="mpCover"></div>'+
 '<div class="mp-body" id="mpBody">'+
  '<div class="mp-kick" id="mpKick"></div>'+
  '<h3 class="mp-name" id="mpName"></h3>'+
  '<div class="mp-addr" id="mpAddr"></div>'+
  '<div class="mp-status" id="mpStatus"></div>'+
  '<p class="mp-desc" id="mpDesc"></p>'+
  '<div class="mp-minus" id="mpMinus"></div>'+
  '<div class="mp-tags" id="mpTags"></div>'+
  '<div class="mp-grid" id="mpGrid"></div>'+
  '<div class="mp-route">'+
    '<span class="mp-rl">Как добираться</span>'+
    '<div class="mp-modes" id="mpModes" role="radiogroup" aria-label="Способ добраться">'+
      '<span class="mp-thumb" aria-hidden="true"></span>'+
      '<button type="button" class="mp-mode" data-rtt="pedestrian" role="radio"><span aria-hidden="true">🚶</span>Пешком</button>'+
      '<button type="button" class="mp-mode" data-rtt="auto" role="radio"><span aria-hidden="true">🚗</span>Авто</button>'+
      '<button type="button" class="mp-mode" data-rtt="mt" role="radio"><span aria-hidden="true">🚌</span>Транспорт</button>'+
    '</div>'+
  '</div>'+
  '<div class="mp-actions">'+
    '<a class="mp-btn mp-go" id="mpRoute" target="_blank" rel="noopener">'+
      '<span class="mp-viz" aria-hidden="true"><svg viewBox="0 0 64 26"><path class="mp-line" d="M5 20C18 6 34 24 51 9"/><circle class="mp-dot" cx="5" cy="20" r="3.2"/><path class="mp-pin" d="M55 3.5a5.2 5.2 0 0 0-5.2 5.2c0 3.8 5.2 9.3 5.2 9.3s5.2-5.5 5.2-9.3A5.2 5.2 0 0 0 55 3.5z"/><circle cx="55" cy="8.7" r="1.9" fill="#FFFDF9"/></svg></span>'+
      '<span class="mp-rt"><b>Маршрут</b><i id="mpMeta"></i></span>'+
    '</a>'+
    '<button class="mp-btn mp-fav" id="mpFav" type="button" aria-pressed="false"><span class="mp-emo" aria-hidden="true">🤍</span><span class="mp-favl">Запомнить место</span></button>'+
    '<button class="mp-btn mp-share" id="mpShare" type="button"><span class="mp-sic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3v11"/><path d="M8 7l4-4 4 4"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg></span><span>Поделиться</span></button>'+
  '</div>'+
  '<div class="mp-foot"><button class="mp-link" id="mpReport" type="button">Нашли ошибку?</button></div>'+
 '</div>';
 document.body.appendChild(dlg);
 ['mpCover','mpBody','mpKick','mpName','mpAddr','mpStatus','mpDesc','mpMinus','mpTags','mpGrid','mpModes','mpRoute','mpMeta','mpFav','mpShare','mpReport'].forEach(function(k){el[k]=dlg.querySelector('#'+k)});
 dlg.querySelector('.mp-x').addEventListener('click',close);
 dlg.addEventListener('click',function(e){if(e.target===dlg)close()});
 dlg.addEventListener('close',function(){
  document.body.classList.remove('lock');
  try{var u=new URL(location.href);u.searchParams.delete('place');history.replaceState(null,'',u.toString())}catch(e){}
 });
 el.mpModes.addEventListener('click',function(e){
  var b=e.target.closest('[data-rtt]');if(!b)return;
  setMode(b.getAttribute('data-rtt'),true);
 });
 el.mpModes.addEventListener('keydown',function(e){
  var i=ORDER.indexOf(mode),n=null;
  if(e.key==='ArrowRight'||e.key==='ArrowDown')n=ORDER[(i+1)%3];
  else if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=ORDER[(i+2)%3];
  if(!n)return;e.preventDefault();setMode(n,true);
  var b=el.mpModes.querySelector('[data-rtt="'+n+'"]');if(b)b.focus({preventScroll:true});
 });
 el.mpFav.addEventListener('click',function(){
  if(!cur)return;
  var on=false,id=cur.id;
  try{
   if(typeof S!=='undefined'&&S.saved&&S.saved.add){
    if(S.saved.has(id))S.saved.delete(id);else S.saved.add(id);
    on=S.saved.has(id);
    if(typeof saveState==='function')saveState();
    if(typeof render==='function')render();
   }else throw 0;
  }catch(e){
   var a=[];try{a=JSON.parse(localStorage.getItem('m4.saved')||'[]')}catch(_){}
   var i=a.indexOf(id);if(i>=0)a.splice(i,1);else a.push(id);
   try{localStorage.setItem('m4.saved',JSON.stringify(a))}catch(_){}
   on=a.indexOf(id)>=0;
  }
  paintFav();
  if(on){burst();say('Место в избранном')}else say('Убрали из избранного');
 });
 el.mpShare.addEventListener('click',function(){
  if(!cur)return;
  if(typeof window.__m4ShareOpen==='function'){window.__m4ShareOpen('place',cur.id);return}
  var u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('place',cur.id);
  var t=u.toString();
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){say('Ссылка скопирована')},function(){say(t)});
  else say(t);
 });
 el.mpReport.addEventListener('click',function(){
  if(!cur)return;
  if(typeof openReport==='function'){try{openReport(cur.id);return}catch(e){}}
  location.href='mailto:meste4ko.support@gmail.com?subject='+encodeURIComponent('Ошибка в карточке: '+cur.name)+'&body='+encodeURIComponent('Место: '+cur.name+'\nЧто не так: ');
 });
 window.addEventListener('resize',function(){if(dlg.open)paintModes(false)});
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(dlg.open)paintModes(false)});
}
function close(){if(dlg&&dlg.open)dlg.close()}

/* ---------- заполнение ---------- */
function cover(p){
 var ph=photoOf(p),cat=(typeof CAT!=='undefined'&&CAT[p.cat])||{c:'#19B7A5',t:'#E3F4F1'};
 var tag='<span class="mp-cat">'+esc(p.cat||'Место')+'</span>';
 if(ph&&ph.url){
  return tag+'<div class="mp-typo" style="--t1:'+cat.t+'"><span class="mp-tk">'+esc(p.cat||'')+'</span><span class="mp-tn">'+esc(p.name)+'</span><span class="mp-tr"></span></div>'+
   '<img class="mp-ph" src="'+esc(ph.url)+'" alt="" decoding="async" onerror="this.remove()"><span class="mp-scrim"></span>';
 }
 var ini=(p.name||'М').replace(/[«»"]/g,'').split(/\s+/).slice(0,2).map(function(s){return s[0]||''}).join('').toUpperCase();
 return tag+'<div class="mp-typo" style="--t1:'+cat.t+'"><span class="mp-tk">'+esc(p.cat||'')+'</span><span class="mp-tn">'+esc(p.name)+'</span><span class="mp-tr"></span><span class="mp-ini">'+esc(ini)+'</span></div>';
}
function paintFav(){
 if(!cur)return;
 var on=saved(cur.id);
 el.mpFav.classList.toggle('on',on);
 el.mpFav.setAttribute('aria-pressed',String(on));
 el.mpFav.querySelector('.mp-emo').textContent=on?'💖':'🤍';
 el.mpFav.querySelector('.mp-favl').textContent=on?'В избранном':'Запомнить место';
}
function burst(){
 if(reduce)return;
 var E=['💖','✨','💗','🌸','💫','🩷','💞'];
 for(var i=0;i<9;i++){
  var s=document.createElement('span');
  s.className='mp-pop';s.textContent=E[i%E.length];
  s.style.setProperty('--dx',(Math.random()*130-65).toFixed(0)+'px');
  s.style.setProperty('--dy',(-46-Math.random()*72).toFixed(0)+'px');
  s.style.setProperty('--rz',(Math.random()*130-65).toFixed(0)+'deg');
  s.style.animationDelay=(i*30)+'ms';
  el.mpFav.appendChild(s);
  (function(n){setTimeout(function(){if(n.parentNode)n.parentNode.removeChild(n)},1200)})(s);
 }
 el.mpFav.classList.add('pulse');
 setTimeout(function(){el.mpFav.classList.remove('pulse')},720);
}
function paintModes(hit){
 var th=el.mpModes.querySelector('.mp-thumb'),act=null;
 el.mpModes.setAttribute('data-mode',mode);
 var bs=el.mpModes.querySelectorAll('.mp-mode');
 for(var i=0;i<bs.length;i++){
  var on=bs[i].getAttribute('data-rtt')===mode;
  bs[i].classList.toggle('on',on);
  bs[i].setAttribute('aria-checked',String(on));
  bs[i].setAttribute('tabindex',on?'0':'-1');
  if(on)act=bs[i];
 }
 dlg.style.setProperty('--mp-acc',MODES[mode].acc);
 dlg.style.setProperty('--mp-sp',MODES[mode].sp);
 if(act&&act.offsetWidth){
  th.style.width=act.offsetWidth+'px';
  th.style.height=act.offsetHeight+'px';
  th.style.transform='translate('+act.offsetLeft+'px,'+act.offsetTop+'px)';
  th.classList.add('ready');
  if(hit&&!reduce){th.classList.remove('hit');void th.offsetWidth;th.classList.add('hit')}
 }
}
function setMode(m,hit){
 if(!MODES[m])return;
 mode=m;paintModes(hit);
 if(cur){
  el.mpRoute.href=routeLink(cur);
  el.mpMeta.textContent=routeMeta(cur);
  if(hit&&!reduce){el.mpMeta.classList.remove('flash');void el.mpMeta.offsetWidth;el.mpMeta.classList.add('flash')}
 }
}
function fill(p){
 el.mpCover.innerHTML=cover(p);
 el.mpKick.textContent=(p.cat||'Место')+(p.area?' · '+p.area+' район':'');
 el.mpName.textContent=p.name||'';
 el.mpAddr.textContent=p.addr||'';
 var st=openState(p);
 var lbl=st===true?'Открыто сейчас':(st===false?'Сейчас закрыто':(p.hours==='afisha'?'По афише':'График уточняйте'));
 el.mpStatus.className='mp-status '+(st===true?'ok':(st===false?'no':'na'));
 el.mpStatus.innerHTML='<i></i>'+esc(lbl)+(p.draft?'<span class="mp-draft">черновик</span>':'');
 el.mpDesc.textContent=p.desc||p.lead||'';
 el.mpMinus.innerHTML=p.minus?('<b>Минус</b> '+esc(p.minus)):'';
 el.mpMinus.style.display=p.minus?'':'none';
 var tags=(p.company||[]).map(function(k){return CO[k]||k}).concat((p.mood||[]).map(function(k){return MOOD[k]||k}));
 if(p.indoor)tags.push('под крышей');
 el.mpTags.innerHTML=tags.slice(0,7).map(function(t){return '<span class="mp-pill">'+esc(t)+'</span>'}).join('');
 var cells=[['Бюджет',budget(p)],['Лучшее время',p.best||'—'],['График',hoursText(p)],['Особенности',(p.feat||[]).join(' · ')||'—']];
 el.mpGrid.innerHTML=cells.map(function(c){return '<div class="mp-cell"><span class="mp-l">'+esc(c[0])+'</span><span class="mp-v">'+esc(c[1])+'</span></div>'}).join('');
 mode=km(p)>2.5?'auto':'pedestrian';
 el.mpRoute.href=routeLink(p);
 el.mpMeta.textContent=routeMeta(p);
 paintFav();
}
function open(id){
 var p=find(id);if(!p)return;
 if(!dlg)build();
 cur=p;bump(p);fill(p);
 if(!dlg.open){
  try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}
  document.body.classList.add('lock');
 }
 el.mpBody.scrollTop=0;dlg.scrollTop=0;
 paintModes(false);
 requestAnimationFrame(function(){paintModes(false)});
 setTimeout(function(){paintModes(false)},170);
 try{var u=new URL(location.href);u.searchParams.set('place',id);history.replaceState(null,'',u.toString())}catch(e){}
}
window.__m4OpenPlace=open;

/* ---------- перехват кликов по карточкам ---------- */
function cardOf(t){return t&&t.closest?t.closest('.card[data-id]'):null}
document.addEventListener('click',function(e){
 var card=cardOf(e.target);if(!card)return;
 if(e.target.closest('a,button,.ibtn,input,select,label'))return;
 e.preventDefault();e.stopImmediatePropagation();
 open(card.getAttribute('data-id'));
},true);
document.addEventListener('keydown',function(e){
 if(e.key!=='Enter'&&e.key!==' ')return;
 var card=cardOf(e.target);if(!card)return;
 e.preventDefault();e.stopImmediatePropagation();
 open(card.getAttribute('data-id'));
},true);
try{
 var pid=new URL(location.href).searchParams.get('place');
 if(pid&&find(pid))setTimeout(function(){open(pid)},600);
}catch(e){}
})();
