/* Месте4ко · Круг: планирование вечера на двоих. Каталог реальный, синхронизация честная. */
(function(){
'use strict';
if(window.__m4krug)return; window.__m4krug=1;
var BASE=/\/(moskva|krasnoyarsk)(\/|$)/.test(location.pathname)?'../':'';
var CATALOG=null, ROOM=null, SLOT=null, TOKEN=null, POLL=null, BUSY=false;
var OCCASIONS=['Свидание','Просто вечер','День рождения','Годовщина','Встреча с другом','Без повода'];
var ACTS={eat:'Поесть',walk:'Прогулка',coffee:'Кофе',museum:'Музей',movie:'Кино',theater:'Театр',park:'Парк',skating:'Каток',work:'Поработать'};
var MOODS={quiet:'Тихо',unusual:'Необычное',active:'Активно'};
var MONEY=new Intl.NumberFormat('ru-RU');
var esc=function(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')};
var node=function(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
var btn=function(x,c){var b=node('button',c,x);b.type='button';return b};
function rid(){var a='abcdefghijkmnpqrstuvwxyz23456789',s='';for(var i=0;i<8;i++)s+=a[Math.floor(Math.random()*a.length)];return s}
function tok(){return rid()+rid()}
function seedRand(str){var h=2166136261;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}
  return function(){h^=h<<13;h^=h>>>17;h^=h<<5;return ((h>>>0)%1000)/1000}}
function norm(s){return String(s||'').toLowerCase().replace(/ё/g,'е')}
function cityBySlug(slug){if(!CATALOG)return null;for(var i=0;i<CATALOG.cities.length;i++)if(CATALOG.cities[i].slug===slug)return CATALOG.cities[i];return null}
function loadCatalog(){
  if(CATALOG)return Promise.resolve(CATALOG);
  return fetch(BASE+'data/catalog.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('catalog');return r.json()})
    .then(function(j){CATALOG=j;return j});
}
function priceMax(p){
  if(Array.isArray(p.budget)&&isFinite(p.budget[1]))return p.budget[1];
  if(/бесплат/i.test(p.budgetText||''))return 0;
  return null;
}
function openAt(p,when){
  var h=p.hours;
  if(h==='24')return true;
  if(h==='afisha')return null;
  if(h&&typeof h==='object'){
    var day=when.getDay(),hr=when.getHours()+when.getMinutes()/60;
    if(Array.isArray(h.off)&&h.off.indexOf(day)>=0)return false;
    var o=typeof h.o==='number'?h.o:0,c=typeof h.c==='number'?h.c:24;
    return c>o?(hr>=o&&hr<c):(hr>=o||hr<c);
  }
  return null;
}
function fmtChecked(c){
  if(!c)return '';
  var d=new Date(c);
  if(isNaN(d))return String(c);
  return d.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});
}
function dist(a,b){
  if(!isFinite(a.lat)||!isFinite(b.lat))return null;
  var R=6371,r=Math.PI/180,dLa=(b.lat-a.lat)*r,dLo=(b.lng-a.lng)*r;
  var x=Math.sin(dLa/2)*Math.sin(dLa/2)+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dLo/2)*Math.sin(dLo/2);
  return 2*R*Math.asin(Math.min(1,Math.sqrt(x)));
}
function actMatch(p,k){
  var t=p.tags||[],hay=norm([p.name,p.lead,p.cat].concat(p.feat||[]).join(' '));
  if(k==='eat')return t.indexOf('eat')>=0||p.cat==='Поесть';
  if(k==='walk')return t.indexOf('walk')>=0||p.cat==='Погулять';
  if(k==='work')return t.indexOf('work')>=0||p.cat==='Поработать';
  if(k==='coffee')return /кофе|кофейн|латте|капучино/.test(hay);
  if(k==='museum')return /музе|выставк|галере/.test(hay);
  if(k==='movie')return /кино|кинотеатр/.test(hay);
  if(k==='theater')return /театр|спектакл/.test(hay);
  if(k==='park')return /парк|сквер|набережн|бор\b/.test(hay);
  if(k==='skating')return /каток|коньк/.test(hay);
  return false;
}
function rolesFor(occ){
  if(occ==='Свидание')return [['Ужин',['eat']],['Прогулка',['walk','park']],['Кофе или десерт',['coffee']]];
  if(occ==='День рождения')return [['Поесть',['eat']],['Что-то запоминающееся',['museum','skating','theater']],['Кофе',['coffee']]];
  if(occ==='Годовщина')return [['Ужин',['eat']],['Прогулка',['walk','park']],['Десерт',['coffee']]];
  if(occ==='Встреча с другом')return [['Поесть',['eat']],['Прогулка',['walk','park']]];
  if(occ==='Просто вечер')return [['Поесть',['eat']],['Прогулка',['walk','park']]];
  return [['Кофе',['coffee','eat']],['Прогулка',['walk','park']]];
}
function blankWishes(){return {budget:1500,total:false,setting:null,mood:null,acts:[],avoid:[],area:null,note:''}}
function newRoom(){
  var d=new Date();d.setDate(d.getDate()+(d.getHours()>=18?1:0));
  return {
    id:rid(),v:1,city:(CATALOG&&CATALOG.cities[0]&&CATALOG.cities[0].slug)||'nsk',
    date:d.toISOString().slice(0,10),time:'19:00',occasion:'Свидание',
    a:blankWishes(),b:null,agree:{a:false,b:false},feedback:{},consent:{a:false,b:false},
    compromise:{budget:'min',setting:'both',acts:'union',area:'drop'},created:Date.now()
  };
}
function both(){return ROOM&&ROOM.a&&ROOM.b}
function merged(){
  var a=ROOM.a,b=ROOM.b||null,c=ROOM.compromise||{};
  var out={budget:a.budget,setting:a.setting,mood:a.mood,acts:(a.acts||[]).slice(),avoid:(a.avoid||[]).slice(),area:a.area,notes:[]};
  if(!b)return out;
  var budgets=[a.budget,b.budget].filter(function(x){return typeof x==='number'});
  if(budgets.length){
    out.budget=c.budget==='max'?Math.max.apply(null,budgets):c.budget==='mid'?Math.round((Math.min.apply(null,budgets)+Math.max.apply(null,budgets))/2):Math.min.apply(null,budgets);
  }
  if(a.setting&&b.setting&&a.setting!==b.setting)out.setting=c.setting==='a'?a.setting:c.setting==='b'?b.setting:null;
  else out.setting=a.setting||b.setting;
  if(a.mood&&b.mood&&a.mood!==b.mood)out.mood=c.mood==='b'?b.mood:a.mood;
  else out.mood=a.mood||b.mood;
  var inter=(a.acts||[]).filter(function(x){return (b.acts||[]).indexOf(x)>=0});
  if(c.acts==='inter'&&inter.length)out.acts=inter;
  else{
    var u=(a.acts||[]).slice();(b.acts||[]).forEach(function(x){if(u.indexOf(x)<0)u.push(x)});
    out.acts=c.acts==='split'?(a.acts||[]).slice(0,1).concat((b.acts||[]).slice(0,1)):u;
  }
  (b.avoid||[]).forEach(function(x){if(out.avoid.indexOf(x)<0)out.avoid.push(x)});
  if(a.area&&b.area&&a.area===b.area)out.area=a.area;
  else if(c.area==='a')out.area=a.area;
  else if(c.area==='b')out.area=b.area;
  else out.area=null;
  return out;
}
function conflicts(){
  if(!both())return [];
  var a=ROOM.a,b=ROOM.b,out=[];
  if(typeof a.budget==='number'&&typeof b.budget==='number'&&a.budget!==b.budget)
    out.push({k:'budget',title:'Бюджет',a:MONEY.format(a.budget)+' ₽',b:MONEY.format(b.budget)+' ₽',
      hint:'Сейчас считаем по '+MONEY.format(merged().budget)+' ₽ на человека.',
      opts:[['min','Взять меньший'],['mid','Середина'],['max','Взять больший']]});
  if(a.setting&&b.setting&&a.setting!==b.setting)
    out.push({k:'setting',title:'Где быть',a:a.setting==='in'?'Под крышей':'На улице',b:b.setting==='in'?'Под крышей':'На улице',
      hint:'Можно взять вариант одного или искать место, где есть и то и другое.',
      opts:[['both','И то и другое'],['a','Как у меня'],['b','Как у партнёра']]});
  if(a.mood&&b.mood&&a.mood!==b.mood)
    out.push({k:'mood',title:'Настроение',a:MOODS[a.mood],b:MOODS[b.mood],
      hint:'Основной план по одному настроению, запасной — по другому.',
      opts:[['a','Как у меня'],['b','Как у партнёра']]});
  var inter=(a.acts||[]).filter(function(x){return (b.acts||[]).indexOf(x)>=0});
  if((a.acts||[]).length&&(b.acts||[]).length&&!inter.length)
    out.push({k:'acts',title:'Занятия',a:(a.acts||[]).map(function(x){return ACTS[x]}).join(', '),b:(b.acts||[]).map(function(x){return ACTS[x]}).join(', '),
      hint:'Общего нет. Можно сделать по одному шагу от каждого.',
      opts:[['split','По шагу от каждого'],['union','Всё вместе']]});
  if(a.area&&b.area&&a.area!==b.area)
    out.push({k:'area',title:'Район',a:a.area,b:b.area,
      hint:'Районы разные — можно снять ограничение и смотреть весь город.',
      opts:[['drop','Весь город'],['a','Мой район'],['b','Район партнёра']]});
  return out;
}
function scorePlace(p,role,w,when,prev,rnd){
  if((w.avoid||[]).some(function(k){return actMatch(p,k)}))return null;
  var why=[],s=0;
  var hitRole=role[1].some(function(k){return actMatch(p,k)});
  if(!hitRole)return null;
  s+=5;why.push('подходит для шага «'+role[0]+'»');
  if((w.acts||[]).some(function(k){return actMatch(p,k)})){s+=3;why.push('из желаемых занятий')}
  if(w.mood&&(p.mood||[]).indexOf(w.mood)>=0){s+=3;why.push(MOODS[w.mood].toLowerCase())}
  if(w.setting==='in'&&p.indoor===true){s+=2;why.push('под крышей')}
  if(w.setting==='out'&&p.indoor===false){s+=2;why.push('на улице')}
  if(w.setting&&((w.setting==='in')!==(p.indoor===true)))s-=3;
  if((p.company||[]).indexOf('two')>=0){s+=2;why.push('вдвоём')}
  if(w.area&&p.area===w.area){s+=1.5;why.push(w.area+' район')}
  var pm=priceMax(p),cap=w.stepCap;
  if(cap!=null&&pm!=null){ if(pm<=cap){s+=3;why.push('в бюджет шага')} else s-=4 }
  var op=openAt(p,when);
  if(op===true){s+=3;why.push('открыто в это время')} else if(op===false){s-=8}
  if(prev){var d=dist(prev,p);if(d!=null&&d<=1.5){s+=2;why.push('рядом с предыдущим')}}
  if(p.checked){var age=(Date.now()-new Date(p.checked).getTime())/86400000;if(age<120)s+=1}
  s+=rnd()*0.9;
  return {p:p,s:s,why:why,open:op};
}
function buildPlan(exclude){
  if(!ROOM||!CATALOG)return null;
  var city=cityBySlug(ROOM.city);if(!city)return null;
  var w=merged(),roles=rolesFor(ROOM.occasion);
  var parts=String(ROOM.time||'19:00').split(':');
  var when=new Date(String(ROOM.date||'')+'T00:00:00');
  if(isNaN(when))when=new Date();
  when.setHours(+parts[0]||19,+parts[1]||0,0,0);
  var perPerson=typeof w.budget==='number'?w.budget:null;
  w.stepCap=perPerson!=null?Math.floor(perPerson/roles.length):null;
  var rnd=seedRand(ROOM.id+'|'+(exclude&&exclude.length?exclude.join(','):'main')+'|'+JSON.stringify(ROOM.compromise));
  var used={},steps=[],prev=null,total=0,notes=[];
  (exclude||[]).forEach(function(id){used[id]=1});
  roles.forEach(function(role,i){
    var t=new Date(when.getTime()+i*90*60000);
    var cand=[];
    city.places.forEach(function(p){
      if(used[p.id])return;
      var r=scorePlace(p,role,w,t,prev,rnd);
      if(r)cand.push(r);
    });
    cand.sort(function(x,y){return y.s-x.s});
    var pick=cand[0];
    if(!pick){notes.push('Для шага «'+role[0]+'» в каталоге '+city.name+' нет подходящего места — шаг пропущен.');return}
    used[pick.p.id]=1;
    var pm=priceMax(pick.p);if(pm!=null)total+=pm;
    var walk=prev?dist(prev,pick.p):null;
    steps.push({p:pick.p,role:role[0],why:pick.why,open:pick.open,at:t,walk:walk});
    prev=pick.p;
  });
  if(!steps.length)return {steps:[],total:0,notes:['Под эти условия в каталоге '+city.name+' ничего не подошло. Снимите район или поднимите бюджет.'],city:city};
  if(perPerson!=null&&total>perPerson)notes.push('Сумма по верхним границам цен — '+MONEY.format(total)+' ₽ на человека, это выше заданных '+MONEY.format(perPerson)+' ₽. Цены в каталоге указаны диапазоном.');
  return {steps:steps,total:total,notes:notes,city:city,perPerson:perPerson};
}
var MAIN=null,BACKUP=null;
function recompute(){
  MAIN=buildPlan(null);
  BACKUP=MAIN&&MAIN.steps.length?buildPlan(MAIN.steps.map(function(s){return s.p.id})):null;
}
/* K1-END */
var dlg,panel,head,body,foot,modePill,toastEl;
function say(m){
  if(!toastEl){toastEl=node('div','kr-toast');document.body.appendChild(toastEl)}
  toastEl.textContent=m;toastEl.classList.add('on');
  clearTimeout(toastEl._t);toastEl._t=setTimeout(function(){toastEl.classList.remove('on')},2600);
}
function storeKey(id){return 'm4.krug.'+id}
function remember(){
  try{localStorage.setItem(storeKey(ROOM.id),JSON.stringify({slot:SLOT,token:TOKEN}))}catch(e){}
}
function recall(id){try{return JSON.parse(localStorage.getItem(storeKey(id))||'null')}catch(e){return null}}
function saveHistory(){
  if(!ROOM||!ROOM.consent||!ROOM.consent[SLOT])return;
  try{
    var h=JSON.parse(localStorage.getItem('m4.krug.history')||'[]');
    h.unshift({id:ROOM.id,city:ROOM.city,occasion:ROOM.occasion,date:ROOM.date,
      places:(MAIN&&MAIN.steps||[]).map(function(s){return s.p.id}),
      liked:ROOM.feedback&&ROOM.feedback[SLOT]?ROOM.feedback[SLOT].liked:null,at:Date.now()});
    localStorage.setItem('m4.krug.history',JSON.stringify(h.slice(0,30)));
  }catch(e){}
}
function build(){
  dlg=node('dialog','kr-dialog');dlg.id='krugDlg';dlg.setAttribute('aria-labelledby','krTitle');
  panel=node('div','kr-panel');
  head=node('header','kr-head');
  var brand=node('div','kr-brand');
  var mark=node('span','kr-mark');mark.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="12" r="5.4"/><circle cx="15" cy="12" r="5.4"/></svg>';
  var bt=node('div','kr-bt');
  var t=node('h2',null,'Круг');t.id='krTitle';
  bt.append(t,node('span','kr-sub','Месте4ко · вечер на двоих'));
  brand.append(mark,bt);
  modePill=node('span','kr-mode');
  var x=btn('×','kr-x');x.setAttribute('aria-label','Закрыть Круг');
  head.append(brand,modePill,x);
  body=node('div','kr-body');
  foot=node('div','kr-foot');
  panel.append(head,body,foot);
  dlg.append(panel);document.body.append(dlg);dlg.removeAttribute('open');
  x.addEventListener('click',function(){dlg.close()});
  dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',function(){document.body.classList.remove('kr-open');stopPoll()});
}
function field(label,el,hint){
  var w=node('label','kr-field');
  w.append(node('span','kr-l',label));
  w.append(el);
  if(hint)w.append(node('span','kr-hint',hint));
  return w;
}
function chipRow(items,current,multi,onPick){
  var row=node('div','kr-chips');
  Object.keys(items).forEach(function(k){
    var on=multi?(current||[]).indexOf(k)>=0:current===k;
    var b=btn(items[k],'kr-chip'+(on?' on':''));
    b.setAttribute('aria-pressed',String(on));
    b.addEventListener('click',function(){onPick(k)});
    row.append(b);
  });
  return row;
}
function wishesForm(w,who){
  var box=node('section','kr-card');
  box.append(node('h3','kr-h3',who==='a'?'Твои условия':'Условия партнёра'));
  var bud=node('input','kr-range');bud.type='range';bud.min='0';bud.max='6000';bud.step='100';bud.value=String(w.budget==null?1500:w.budget);
  var out=node('b','kr-out',w.budget==null?'не важен':MONEY.format(w.budget)+' ₽');
  var line=node('div','kr-rline');line.append(out);
  bud.addEventListener('input',function(){
    w.budget=+bud.value===0?0:+bud.value;
    out.textContent=+bud.value===0?'бесплатно':MONEY.format(+bud.value)+' ₽';
    liveUpdate();
  });
  box.append(field('Бюджет на человека',bud),line);
  var perRow=node('div','kr-chips');
  [['person','На человека'],['pair','На двоих']].forEach(function(pair){
    var b=btn(pair[1],'kr-chip'+((w.total?'pair':'person')===pair[0]?' on':''));
    b.addEventListener('click',function(){
      w.total=pair[0]==='pair';
      if(w.total&&typeof w.budget==='number')w.budget=Math.round(w.budget*2);
      liveUpdate();render();
    });
    perRow.append(b);
  });
  box.append(field('Считать бюджет',perRow,w.total?'Половина суммы пойдёт на человека':'Сумма на каждого'));
  box.append(field('Где быть',chipRow({in:'Под крышей',out:'На улице'},w.setting,false,function(k){
    w.setting=w.setting===k?null:k;liveUpdate();render();
  })));
  box.append(field('Настроение',chipRow(MOODS,w.mood,false,function(k){
    w.mood=w.mood===k?null:k;liveUpdate();render();
  })));
  box.append(field('Хочется',chipRow(ACTS,w.acts,true,function(k){
    var i=(w.acts||[]).indexOf(k);
    if(i>=0)w.acts.splice(i,1);else w.acts.push(k);
    liveUpdate();render();
  })));
  box.append(field('Точно не хочу',chipRow(ACTS,w.avoid,true,function(k){
    var i=(w.avoid||[]).indexOf(k);
    if(i>=0)w.avoid.splice(i,1);else w.avoid.push(k);
    liveUpdate();render();
  })));
  var city=cityBySlug(ROOM.city);
  var areas={};(city&&city.places||[]).forEach(function(p){if(p.area)areas[p.area]=p.area});
  var sel=node('select','kr-input');
  var o0=node('option',null,'Весь город');o0.value='';sel.append(o0);
  Object.keys(areas).sort().forEach(function(a){var o=node('option',null,a);o.value=a;if(w.area===a)o.selected=true;sel.append(o)});
  sel.addEventListener('change',function(){w.area=sel.value||null;liveUpdate()});
  box.append(field('Район',sel));
  var note=node('textarea','kr-input');note.rows=2;note.maxLength=240;note.placeholder='Своими словами: что важно, чего избегать';note.value=w.note||'';
  note.addEventListener('input',function(){w.note=note.value});
  box.append(field('Пожелание',note));
  return box;
}
function setupForm(){
  var box=node('section','kr-card');
  box.append(node('h3','kr-h3','Когда и где'));
  var cs=node('select','kr-input');
  (CATALOG&&CATALOG.cities||[]).forEach(function(c){
    var o=node('option',null,c.name+' · '+c.count+' мест');o.value=c.slug;if(ROOM.city===c.slug)o.selected=true;cs.append(o);
  });
  cs.addEventListener('change',function(){ROOM.city=cs.value;ROOM.a.area=null;if(ROOM.b)ROOM.b.area=null;liveUpdate();render()});
  box.append(field('Город',cs,'Выбирается вручную. Геолокацию не запрашиваем.'));
  var row=node('div','kr-2');
  var d=node('input','kr-input');d.type='date';d.value=ROOM.date;
  d.addEventListener('change',function(){ROOM.date=d.value||ROOM.date;liveUpdate()});
  var t=node('input','kr-input');t.type='time';t.value=ROOM.time;
  t.addEventListener('change',function(){ROOM.time=t.value||ROOM.time;liveUpdate()});
  row.append(field('Дата',d),field('Начало',t));
  box.append(row);
  box.append(field('Повод',chipRow(OCCASIONS.reduce(function(m,o){m[o]=o;return m},{}),ROOM.occasion,false,function(k){
    ROOM.occasion=k;liveUpdate();render();
  })));
  return box;
}
function stepCard(s,i){
  var li=node('li','kr-step');
  li.append(node('span','kr-n',String(i+1)));
  var info=node('div','kr-si');
  var top=node('div','kr-st');
  top.append(node('b',null,s.p.name));
  var hh=String(s.at.getHours()).padStart(2,'0')+':'+String(s.at.getMinutes()).padStart(2,'0');
  top.append(node('span','kr-time','≈ '+hh));
  info.append(top);
  info.append(node('p','kr-role',s.role+' · '+(s.p.cat||'')));
  var meta=[];
  if(s.p.area)meta.push(s.p.area+' район');
  if(s.p.budgetText)meta.push(s.p.budgetText);
  if(meta.length)info.append(node('p','kr-meta',meta.join(' · ')));
  var chk=fmtChecked(s.p.checked);
  if(chk)info.append(node('p','kr-checked','Цена и график проверены '+chk));
  if(s.open===false)info.append(node('p','kr-warn','По каталогу в это время закрыто — перепроверь график'));
  if(s.open===null)info.append(node('p','kr-meta','График по каталогу не задан — уточняйте'));
  if(s.walk!=null)info.append(node('p','kr-meta','От предыдущего ≈ '+(s.walk<1?Math.round(s.walk*1000)+' м':s.walk.toFixed(1).replace('.',',')+' км')+' по прямой'));
  if(s.p.minus)info.append(node('p','kr-minus','Честный минус: '+s.p.minus));
  if(s.why&&s.why.length)info.append(node('p','kr-why','Почему: '+s.why.slice(0,4).join(', ')));
  var acts=node('div','kr-acts');
  var open=btn('Карточка','kr-b ghost');
  open.addEventListener('click',function(){dlg.close();if(typeof openPlace==='function')openPlace(s.p.id)});
  acts.append(open);
  var map=btn('На карте','kr-b ghost');
  map.addEventListener('click',function(){dlg.close();showOnMap(s.p.id)});
  acts.append(map);
  if(isFinite(s.p.lat)&&isFinite(s.p.lng)){
    var r=node('a','kr-b ghost','Маршрут');r.href='https://yandex.ru/maps/?rtext=~'+s.p.lat+','+s.p.lng+'&rtt=pedestrian';r.target='_blank';r.rel='noopener';acts.append(r);
  }
  info.append(acts);
  li.append(info);
  return li;
}
function planBlock(plan,title,kind){
  var box=node('section','kr-card '+(kind==='main'?'kr-main':'kr-back'));
  box.append(node('h3','kr-h3',title));
  if(!plan||!plan.steps.length){
    box.append(node('p','kr-meta',(plan&&plan.notes&&plan.notes[0])||'Нет варианта под эти условия.'));
    return box;
  }
  var ol=node('ol','kr-steps');
  plan.steps.forEach(function(s,i){ol.append(stepCard(s,i))});
  box.append(ol);
  var sum=node('p','kr-total','Итого по верхним границам: '+(plan.total>0?'≈ '+MONEY.format(plan.total)+' ₽ на человека':'многое бесплатно')+' · '+plan.steps.length+' шага');
  box.append(sum);
  (plan.notes||[]).forEach(function(n){box.append(node('p','kr-warn',n))});
  box.append(node('p','kr-meta','Это план, а не бронирование. Часы и цены — из каталога, перед выходом перепроверь.'));
  return box;
}
/* K2-END */
function inviteLink(){
  var u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('krug',ROOM.id);
  return u.toString();
}
function pushPatch(data){
  if(!window.M4KV||!window.M4KV.live||!ROOM||!SLOT)return Promise.resolve(null);
  return window.M4KV.patch(ROOM.id,SLOT,TOKEN,data).then(function(r){
    if(r&&r.room){ROOM=r.room;recompute();render()}
    return r;
  }).catch(function(){say('Не удалось отправить. Проверь связь.');return null});
}
function ownData(){
  var o={};
  o[SLOT]=SLOT==='a'?ROOM.a:ROOM.b;
  o.agree=ROOM.agree;o.feedback=ROOM.feedback;o.consent=ROOM.consent;o.compromise=ROOM.compromise;
  if(SLOT==='a'){o.city=ROOM.city;o.date=ROOM.date;o.time=ROOM.time;o.occasion=ROOM.occasion}
  return o;
}
function liveUpdate(){
  recompute();render();
  clearTimeout(liveUpdate._t);
  liveUpdate._t=setTimeout(function(){pushPatch(ownData())},700);
}
function startPoll(){
  stopPoll();
  if(!window.M4KV||!window.M4KV.live||!ROOM)return;
  POLL=setInterval(function(){
    if(!dlg.open||BUSY)return;
    window.M4KV.get(ROOM.id).then(function(r){
      if(!r||!r.room)return;
      var before=JSON.stringify(ROOM);
      if(JSON.stringify(r.room)!==before){ROOM=r.room;recompute();render()}
    }).catch(function(){});
  },window.M4KV.poll||4000);
}
function stopPoll(){if(POLL){clearInterval(POLL);POLL=null}}
function copyText(t){
  if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t).then(function(){say('Скопировано')},function(){say('Скопируй вручную')});
  say('Скопируй вручную');return Promise.resolve();
}
function inviteBlock(){
  var box=node('section','kr-card');
  box.append(node('h3','kr-h3','Позвать второго'));
  var live=window.M4KV&&window.M4KV.live;
  if(live){
    box.append(node('p','kr-meta','Ссылка открывает комнату без регистрации. Партнёр добавит свои условия, и план пересоберётся у вас обоих.'));
    var link=node('input','kr-input');link.type='text';link.readOnly=true;link.value=inviteLink();
    box.append(field('Ссылка-приглашение',link));
    var row=node('div','kr-acts');
    var cp=btn('Скопировать ссылку','kr-b');cp.addEventListener('click',function(){copyText(link.value)});
    row.append(cp);
    if(navigator.share){
      var sh=btn('Поделиться','kr-b ghost');
      sh.addEventListener('click',function(){navigator.share({title:'Круг · Месте4ко',text:'Давай согласуем вечер',url:link.value}).catch(function(){})});
      row.append(sh);
    }
    box.append(row);
    box.append(node('p','kr-meta',ROOM.b?'Партнёр подключился и уже добавил условия.':'Пока партнёр не подключился. Черновик ниже — только твой.'));
  }else{
    box.append(node('p','kr-warn','Синхронизация не подключена: ссылка-приглашение работать не будет. Данные комнаты пока живут только в этом браузере.'));
    box.append(node('p','kr-meta','Что можно сделать сейчас: отправь партнёру код комнаты в мессенджер. Он вставит его в «Круг», добавит свои условия и пришлёт код ответа — ты вставишь ответ и увидишь общий план.'));
    var code=node('textarea','kr-input kr-code');code.rows=3;code.readOnly=true;
    code.value=window.M4KV?window.M4KV.pack({room:ROOM,from:'a'}):'';
    box.append(field('Код комнаты для партнёра',code));
    var r2=node('div','kr-acts');
    var c2=btn('Скопировать код','kr-b');c2.addEventListener('click',function(){copyText(code.value)});
    r2.append(c2);
    box.append(r2);
    box.append(node('p','kr-meta','Чтобы ссылка работала автоматически, нужен бэкенд: воркер из папки worker/krug и его адрес в js/m4-kv-config.js.'));
  }
  var paste=node('textarea','kr-input kr-code');paste.rows=3;paste.placeholder='Вставь код от партнёра (KRUG1.…)';
  box.append(field('Вставить код',paste));
  var ap=btn('Применить код','kr-b ghost');
  ap.addEventListener('click',function(){
    var o=window.M4KV&&window.M4KV.unpack(paste.value);
    if(!o){say('Код не распознан');return}
    var inc=o.room;
    if(inc.id!==ROOM.id){
      ROOM=inc;SLOT=o.from==='a'?'b':'a';TOKEN=tok();remember();
    }else{
      if(inc.a)ROOM.a=inc.a;
      if(inc.b)ROOM.b=inc.b;
      if(inc.agree)ROOM.agree={a:!!inc.agree.a||!!ROOM.agree.a,b:!!inc.agree.b||!!ROOM.agree.b};
      if(inc.feedback)ROOM.feedback=Object.assign({},ROOM.feedback,inc.feedback);
      if(inc.compromise)ROOM.compromise=inc.compromise;
    }
    paste.value='';recompute();render();say('Код применён');
  });
  box.append(ap);
  if(ROOM.b){
    var back=node('textarea','kr-input kr-code');back.rows=3;back.readOnly=true;
    back.value=window.M4KV?window.M4KV.pack({room:ROOM,from:SLOT}):'';
    box.append(field('Код ответа партнёру',back));
    var c3=btn('Скопировать ответ','kr-b ghost');c3.addEventListener('click',function(){copyText(back.value)});
    box.append(c3);
  }
  return box;
}
function compareBlock(){
  var cf=conflicts();
  var box=node('section','kr-card');
  box.append(node('h3','kr-h3','Где вы совпали и где нет'));
  var ok=node('div','kr-agree-list');
  var w=merged();
  var same=[];
  if(ROOM.b){
    if(ROOM.a.setting&&ROOM.a.setting===ROOM.b.setting)same.push('оба '+(ROOM.a.setting==='in'?'под крышей':'на улице'));
    if(ROOM.a.mood&&ROOM.a.mood===ROOM.b.mood)same.push('настроение: '+MOODS[ROOM.a.mood].toLowerCase());
    if(typeof ROOM.a.budget==='number'&&ROOM.a.budget===ROOM.b.budget)same.push('бюджет '+MONEY.format(ROOM.a.budget)+' ₽');
    var inter=(ROOM.a.acts||[]).filter(function(x){return (ROOM.b.acts||[]).indexOf(x)>=0});
    if(inter.length)same.push('общее: '+inter.map(function(x){return ACTS[x].toLowerCase()}).join(', '));
  }
  ok.append(node('p','kr-meta',same.length?'Совпало: '+same.join('; ')+'.':'Пока явных совпадений нет — смотрите компромиссы ниже.'));
  if(w.avoid&&w.avoid.length)ok.append(node('p','kr-meta','Исключаем у обоих: '+w.avoid.map(function(x){return ACTS[x].toLowerCase()}).join(', ')));
  box.append(ok);
  if(!cf.length){box.append(node('p','kr-ok','Расхождений нет. Основной и запасной планы ниже.'));return box}
  cf.forEach(function(c){
    var card=node('div','kr-conf');
    card.append(node('b','kr-ct',c.title));
    var two=node('div','kr-two');
    var ca=node('div','kr-col');ca.append(node('span','kr-cl','Ты'),node('span','kr-cv',c.a));
    var cb=node('div','kr-col');cb.append(node('span','kr-cl','Партнёр'),node('span','kr-cv',c.b));
    two.append(ca,cb);card.append(two);
    card.append(node('p','kr-meta',c.hint));
    var row=node('div','kr-chips');
    c.opts.forEach(function(o){
      var on=ROOM.compromise[c.k]===o[0];
      var b=btn(o[1],'kr-chip'+(on?' on':''));
      b.addEventListener('click',function(){ROOM.compromise[c.k]=o[0];ROOM.agree={a:false,b:false};liveUpdate()});
      row.append(b);
    });
    card.append(row);
    box.append(card);
  });
  return box;
}
function agreeBlock(){
  var box=node('section','kr-card');
  box.append(node('h3','kr-h3','Согласование'));
  var live=window.M4KV&&window.M4KV.live;
  var bothIn=both();
  var st=node('div','kr-dots');
  [['a','Ты'],['b','Партнёр']].forEach(function(pair){
    var d=node('div','kr-dot'+(ROOM.agree[pair[0]]?' on':''));
    d.append(node('span','kr-circle',ROOM.agree[pair[0]]?'✓':''),node('span','kr-dl',pair[1]));
    st.append(d);
  });
  box.append(st);
  var agreed=ROOM.agree.a&&ROOM.agree.b&&bothIn;
  if(agreed){
    box.append(node('p','kr-ok','Согласовано. Это план, не бронирование — столик и билеты отдельно.'));
  }else{
    box.append(node('p','kr-meta',!bothIn?'Партнёр ещё не добавил условия — согласование станет доступно после этого.':
      live?'План считается согласованным, только когда оба нажали «Мне подходит».':'Без бэкенда отметка локальная. Отправь партнёру код ответа, чтобы он подтвердил свою сторону.'));
  }
  var mine=btn(ROOM.agree[SLOT]?'Ты подтвердил':'Мне подходит','kr-b'+(ROOM.agree[SLOT]?' done':''));
  mine.disabled=!MAIN||!MAIN.steps.length;
  mine.addEventListener('click',function(){
    ROOM.agree[SLOT]=!ROOM.agree[SLOT];
    recompute();render();pushPatch({agree:ROOM.agree});
  });
  box.append(mine);
  if(agreed)box.append(feedbackBlock());
  return box;
}
function feedbackBlock(){
  var box=node('div','kr-fb');
  box.append(node('h4','kr-h4','Как прошло?'));
  var f=ROOM.feedback[SLOT]||{};
  var row=node('div','kr-acts');
  [['yes','Понравилось'],['no','Не зашло']].forEach(function(pair){
    var b=btn(pair[1],'kr-b ghost'+(f.liked===pair[0]?' on':''));
    b.addEventListener('click',function(){
      ROOM.feedback[SLOT]={liked:pair[0],at:Date.now()};
      render();pushPatch({feedback:ROOM.feedback});saveHistory();
    });
    row.append(b);
  });
  box.append(row);
  var lab=node('label','kr-consent');
  var cb=node('input');cb.type='checkbox';cb.checked=!!ROOM.consent[SLOT];
  cb.addEventListener('change',function(){
    ROOM.consent[SLOT]=cb.checked;
    pushPatch({consent:ROOM.consent});
    if(cb.checked)saveHistory();
    else{try{
      var h=JSON.parse(localStorage.getItem('m4.krug.history')||'[]').filter(function(x){return x.id!==ROOM.id});
      localStorage.setItem('m4.krug.history',JSON.stringify(h));
    }catch(e){}}
    render();
  });
  lab.append(cb,node('span',null,'Сохранять историю для будущих подборок'));
  box.append(lab);
  box.append(node('p','kr-meta','Без галочки история не сохраняется. Отметка «как прошло» нужна только для подбора, места не оцениваются публично.'));
  return box;
}
function render(){
  if(!dlg||!ROOM)return;
  modePill.textContent=(window.M4KV&&window.M4KV.live)?'комната на связи':'без сервера';
  modePill.className='kr-mode '+((window.M4KV&&window.M4KV.live)?'live':'local');
  body.replaceChildren();
  var scroll=body.scrollTop;
  if(SLOT==='a')body.append(setupForm());
  else{
    var when=node('section','kr-card');
    when.append(node('h3','kr-h3','Условия встречи'));
    var c=cityBySlug(ROOM.city);
    when.append(node('p','kr-meta',(c?c.name:'')+' · '+ROOM.date+' · '+ROOM.time+' · '+ROOM.occasion));
    when.append(node('p','kr-meta','Эти поля задал создатель круга. Ты добавляешь свои условия.'));
    body.append(when);
    if(!ROOM.b)ROOM.b=blankWishes();
  }
  body.append(wishesForm(SLOT==='a'?ROOM.a:ROOM.b,SLOT));
  body.append(planBlock(MAIN,'Основной план','main'));
  if(BACKUP&&BACKUP.steps.length)body.append(planBlock(BACKUP,'Запасной план','back'));
  if(SLOT==='a')body.append(inviteBlock());
  else{
    var ib=node('section','kr-card');
    ib.append(node('h3','kr-h3','Ответ создателю'));
    if(window.M4KV&&window.M4KV.live)ib.append(node('p','kr-meta','Условия отправляются автоматически, создатель увидит их в комнате.'));
    else{
      var code=node('textarea','kr-input kr-code');code.rows=3;code.readOnly=true;
      code.value=window.M4KV?window.M4KV.pack({room:ROOM,from:'b'}):'';
      ib.append(field('Код ответа',code));
      var cp=btn('Скопировать ответ','kr-b');cp.addEventListener('click',function(){copyText(code.value)});
      ib.append(cp);
    }
    body.append(ib);
  }
  if(both())body.append(compareBlock());
  body.append(agreeBlock());
  foot.replaceChildren();
  var reset=btn('Новый круг','kr-b ghost');
  reset.addEventListener('click',function(){
    stopPoll();ROOM=newRoom();SLOT='a';TOKEN=tok();remember();recompute();render();
  });
  var close=btn('Закрыть','kr-b ghost');close.addEventListener('click',function(){dlg.close()});
  foot.append(reset,close);
  body.scrollTop=scroll;
}
function showOnMap(id){
  var sec=document.getElementById('map-sec');
  if(!sec){say('Карта на главной странице');return}
  sec.scrollIntoView({behavior:'smooth',block:'start'});
  setTimeout(function(){
    var row=document.querySelector('.mrow[data-id="'+id+'"],[data-fly="'+id+'"],.map-list [data-id="'+id+'"]');
    if(row)row.click();
  },600);
}
function openKrug(id){
  if(!dlg)build();
  document.body.classList.add('kr-open');
  loadCatalog().then(function(){
    if(id){
      var saved=recall(id);
      if(window.M4KV&&window.M4KV.live){
        return window.M4KV.get(id).then(function(r){
          if(!r||!r.room)throw new Error('no-room');
          ROOM=r.room;
          if(saved&&saved.slot){SLOT=saved.slot;TOKEN=saved.token}
          else if(!ROOM.b){SLOT='b';TOKEN=tok();ROOM.b=blankWishes();remember();pushPatch({b:ROOM.b})}
          else{SLOT='a';TOKEN=(saved&&saved.token)||tok();remember()}
          recompute();render();startPoll();
        }).catch(function(){
          say('Комната не найдена или связь недоступна');
          ROOM=newRoom();SLOT='a';TOKEN=tok();remember();recompute();render();
        });
      }
      if(saved&&saved.slot){SLOT=saved.slot;TOKEN=saved.token}
      ROOM=newRoom();ROOM.id=id;SLOT=SLOT||'a';TOKEN=TOKEN||tok();remember();recompute();render();
      say('Без сервера комнату по ссылке не открыть. Вставь код комнаты.');
      return;
    }
    if(!ROOM){ROOM=newRoom();SLOT='a';TOKEN=tok();remember()}
    SLOT=SLOT||'a';
    recompute();render();
    if(window.M4KV&&window.M4KV.live&&SLOT==='a'){
      BUSY=true;
      window.M4KV.create(ROOM).then(function(r){
        BUSY=false;
        if(r&&r.room){ROOM=r.room;recompute();render()}
        startPoll();
      }).catch(function(){BUSY=false;say('Бэкенд недоступен, работаем через код');render()});
    }
  }).catch(function(){
    say('Каталог не загрузился. Обнови страницу.');
  });
  if(!dlg.open)dlg.showModal();
}
window.M4KrugOpen=openKrug;
function wireNav(){
  var nav=document.querySelector('.hd nav');
  if(nav){
    var map=nav.querySelector('[data-nav="map-sec"]');
    if(map){map.setAttribute('data-nav','krug');map.setAttribute('href','#krug');map.textContent='Круг';map.classList.add('nav-krug');
      if(!map.__kr){map.__kr=1;map.addEventListener('click',function(e){e.preventDefault();openKrug()})}}
  }
  var mn=document.getElementById('mobileNav');
  if(mn){
    var it=mn.querySelector('[data-nav="map-sec"]');
    if(it){
      it.setAttribute('data-nav','krug');it.setAttribute('href','#krug');
      var sp=it.querySelector('span');if(sp&&sp.textContent!=='Круг')sp.textContent='Круг';
      var sv=it.querySelector('svg');
      if(sv&&sv.getAttribute('data-kr')!=='1'){sv.setAttribute('data-kr','1');sv.setAttribute('viewBox','0 0 24 24');
        sv.innerHTML='<circle cx="9" cy="12" r="5.2"/><circle cx="15" cy="12" r="5.2"/>'}
      if(!it.__kr){it.__kr=1;it.addEventListener('click',function(e){e.preventDefault();openKrug()})}
    }
  }
  var act=document.querySelector('#placeDlg .dlg-actions');
  if(act&&!act.querySelector('#pdMapBtn')){
    var b=btn('На карте','btn kr-mapbtn');b.id='pdMapBtn';
    b.addEventListener('click',function(){
      var id=(typeof currentId!=='undefined')?currentId:null;
      var d=document.getElementById('placeDlg');if(d&&d.open)d.close();
      if(id)showOnMap(id);
    });
    act.appendChild(b);
  }
}
wireNav();setInterval(wireNav,600);
try{
  var kid=new URL(location.href).searchParams.get('krug');
  if(kid)setTimeout(function(){openKrug(kid)},700);
}catch(e){}
})();
/* K3-END */
