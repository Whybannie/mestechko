/* Месте4ко · Круг v1: соло-режим. Приглашения друзей выключены до следующей версии. */
(function(){
if(window.__krugLaunch)return;window.__krugLaunch=1;
var KEY='m4.krug.v1';
var S={circles:[],active:null};
try{var raw=JSON.parse(localStorage.getItem(KEY)||'{}');if(raw&&Array.isArray(raw.circles))S=raw}catch(e){}
var OCC={evening:'Вечер',date:'Свидание',kids:'С детьми',rain:'В дождь',cheap:'Без денег',work:'Поработать',walk:'Прогулка'};
var dlg=null,undoBuf=null,undoT=null,dragId=null,F={q:'',cat:'',mood:'',open:false};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function pool(){return (typeof PLACES!=='undefined'&&Array.isArray(PLACES))?PLACES.filter(function(p){return p&&p.id&&!p.draft}):[]}
function cityName(){return (typeof CITY!=='undefined'&&CITY.name)||''}
function isOpen(p){try{return typeof openNow==='function'?openNow(p):null}catch(e){return null}}
function byId(id){var l=pool();for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];return null}
function uid(){return 'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function money(n){try{return new Intl.NumberFormat('ru-RU').format(n)}catch(e){return String(n)}}
function say(msg,undo){
  var t=document.getElementById('kToast');
  if(!t){t=document.createElement('div');t.id='kToast';t.className='k-toast';document.body.appendChild(t)}
  t.innerHTML='<span>'+esc(msg)+'</span>'+(undo?'<button type="button">Вернуть</button>':'');
  if(undo)t.querySelector('button').onclick=function(){undo();t.remove()};
  t.style.display='flex';clearTimeout(t._h);t._h=setTimeout(function(){t.remove()},undo?7000:2600);
}
function active(){for(var i=0;i<S.circles.length;i++)if(S.circles[i].id===S.active)return S.circles[i];return null}
function newCircle(name){
  var c={id:uid(),name:name||'Новый круг',occ:'evening',city:cityName(),items:[],createdAt:Date.now()};
  S.circles.unshift(c);S.active=c.id;save();return c;
}
function totals(c){
  var lo=0,hi=0,n=0;
  c.items.forEach(function(it){var p=byId(it.id);if(p&&p.budget&&typeof p.budget[0]==='number'){lo+=p.budget[0];hi+=p.budget[1];n++}});
  return {lo:lo,hi:hi,known:n,count:c.items.length};
}
/* ---- блокировка приглашений в любом UI круга ---- */
var INVITE=/приглас|позвать|invite|добавить друз|участник|member|вступить|join/i;
function lockInvites(){
  var scope=document.querySelectorAll('dialog[open], [id*="krug" i], [class*="krug" i]');
  for(var i=0;i<scope.length;i++){
    var root=scope[i];if(root.id==='krugSolo')continue;
    var els=root.querySelectorAll('button,a,[role="button"]');
    for(var j=0;j<els.length;j++){
      var el=els[j];if(el.__klock)continue;
      var tx=(el.textContent||'')+' '+(el.id||'')+' '+(el.className||'');
      if(!INVITE.test(tx))continue;
      el.__klock=1;el.classList.add('krug-locked');el.setAttribute('aria-disabled','true');
      el.setAttribute('title','Появится в следующей версии Круга');
      if(el.tagName==='BUTTON')el.disabled=true;
      el.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();say('Приглашения друзей — в следующей версии')},true);
      if(!el.parentNode.querySelector('.krug-soon')){
        var b=document.createElement('span');b.className='krug-soon';b.textContent='скоро';el.parentNode.appendChild(b);
      }
    }
  }
}
setInterval(lockInvites,700);
/* KL1-END */
