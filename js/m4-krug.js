/* Месте4ко · Круг: планирование вечера на двоих. Каталог реальный, синхронизация честная. */
(function(){
'use strict';
if(window.__m4krug)return; window.__m4krug=1;
var BASE=/\/(moskva|krasnoyarsk)(\/|$)/.test(location.pathname)?'../':'';
var CATALOG=null, ROOM=null, SLOT=null, POLL=null, BUSY=false;
var HOURS={'1':'Около часа','2':'Пара часов','3':'Весь вечер'};
var OCCASIONS=['Свидание','Просто вечер','День рождения','Годовщина','Встреча с другом','Без повода'];
var ACTS={eat:'Поесть',walk:'Прогулка',coffee:'Кофе',museum:'Музей',movie:'Кино',theater:'Театр',park:'Парк',skating:'Каток',work:'Поработать'};
var MOODS={quiet:'Тихо',unusual:'Необычное',active:'Активно'};
var MONEY=new Intl.NumberFormat('ru-RU');
var esc=function(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')};
var node=function(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
var btn=function(x,c){var b=node('button',c,x);b.type='button';return b};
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
function blankWishes(){return {budget:1500,total:false,setting:null,mood:null,acts:[],avoid:[],area:null,note:'',hours:2}}
function newRoom(){
  var d=new Date();d.setDate(d.getDate()+(d.getHours()>=18?1:0));
  return {
    id:null,v:0,city:(CATALOG&&CATALOG.cities[0]&&CATALOG.cities[0].slug)||'nsk',
    date:d.toISOString().slice(0,10),time:'19:00',occasion:'Свидание',
    a:blankWishes(),b:null,approved:{a:null,b:null},
    compromise:{budget:'min',setting:'both',acts:'union',area:'drop'},created:Date.now()
  };
}
function merged(){
  var a=ROOM.a,b=planB(),c=ROOM.compromise||{};
  var out={hours:b?Math.min(a.hours,b.hours):a.hours,budget:perPersonOf(a),setting:a.setting,mood:a.mood,acts:(a.acts||[]).slice(),avoid:(a.avoid||[]).slice(),area:a.area,notes:[]};
  if(!b)return out;
  var budgets=[perPersonOf(a),perPersonOf(b)].filter(function(x){return typeof x==='number'});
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
  var a=ROOM.a,b=ROOM.b,out=[],pa=perPersonOf(a),pb=perPersonOf(b);
  if(pa!==pb)
    out.push({k:'budget',title:'Бюджет',a:MONEY.format(pa)+' ₽ на человека',b:MONEY.format(pb)+' ₽ на человека',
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
  if(op===true){s+=3;why.push('по графику из каталога открыто')} else if(op===false){s-=8}
  if(prev){var d=dist(prev,p);if(d!=null&&d<=1.5){s+=2;why.push('рядом с предыдущим')}}
  if(p.checked){var age=(Date.now()-new Date(p.checked).getTime())/86400000;if(age<120)s+=1}
  s+=rnd()*0.9;
  return {p:p,s:s,why:why,open:op};
}
function buildPlan(exclude,other){
  if(!ROOM||!CATALOG)return null;
  var city=cityBySlug(ROOM.city);if(!city)return null;
  var w=merged();
  var roles=rolesFor(ROOM.occasion).slice(0,w.hours);
  /* запасной план берёт второе настроение, если вы разошлись */
  if(other&&ROOM.a.mood&&planB()&&planB().mood&&ROOM.a.mood!==planB().mood)w.mood=w.mood===ROOM.a.mood?planB().mood:ROOM.a.mood;
  var parts=String(ROOM.time||'19:00').split(':');
  var when=new Date(String(ROOM.date||'')+'T00:00:00');
  if(isNaN(when))when=new Date();
  when.setHours(+parts[0]||19,+parts[1]||0,0,0);
  var perPerson=typeof w.budget==='number'?w.budget:null;
  w.stepCap=perPerson!=null?Math.floor(perPerson/roles.length):null;
  var rnd=seedRand(ROOM.compromise.seed+'|'+(exclude&&exclude.length?exclude.join(','):'main')+'|'+(other?'b':'a'));
  var used={},steps=[],prev=null,total=0,notes=[],unknown=0;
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
    var pm=priceMax(pick.p);if(pm!=null)total+=pm;else unknown++;
    var walk=prev?dist(prev,pick.p):null;
    steps.push({p:pick.p,role:role[0],why:pick.why,open:pick.open,at:t,walk:walk});
    prev=pick.p;
  });
  if(!steps.length)return {steps:[],total:0,notes:['Под эти условия в каталоге '+city.name+' ничего не подошло. Снимите район или поднимите бюджет.'],city:city};
  if(perPerson!=null&&total>perPerson)notes.push('Сумма по верхним границам цен — '+MONEY.format(total)+' ₽ на человека, это выше заданных '+MONEY.format(perPerson)+' ₽. Цены в каталоге указаны диапазоном.');
  if(unknown)notes.push('Мест без точной цены в плане: '+unknown+'. Сумма их не учитывает, проверьте перед выходом.');
  return {steps:steps,total:total,notes:notes,city:city,perPerson:perPerson};
}
var MAIN=null,BACKUP=null;
/* K1-END */
var dlg,panel,head,body,foot,modePill,toastEl;
function say(m){
  if(!toastEl)toastEl=node('div','kr-toast');
  /* открытое модальное окно перекрывает всё остальное, поэтому сообщение кладём внутрь него */
  var host=dlg&&dlg.open?dlg:document.body;if(toastEl.parentNode!==host)host.appendChild(toastEl);
  toastEl.textContent=m;toastEl.classList.add('on');
  clearTimeout(toastEl._t);toastEl._t=setTimeout(function(){toastEl.classList.remove('on')},2600);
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
  dlg.addEventListener('close',function(){document.body.classList.remove('kr-open');flush();stopPoll()});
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
function perPersonOf(w){return typeof w.budget==='number'?(w.total?Math.round(w.budget/2):w.budget):null}
function wishesForm(w){
  var box=node('section','kr-card');
  box.append(node('h3','kr-h3','Твои пожелания'));
  var bud=node('input','kr-range');bud.type='range';bud.min='0';bud.max=w.total?'12000':'6000';bud.step='100';bud.value=String(w.budget==null?1500:w.budget);
  var label=function(v){return v===0?'только бесплатное':MONEY.format(v)+' ₽ '+(w.total?'на двоих':'на человека')};
  var out=node('b','kr-out',label(w.budget==null?1500:w.budget));
  var line=node('div','kr-rline');line.append(out);
  bud.addEventListener('input',function(){out.textContent=label(+bud.value)});
  bud.addEventListener('change',function(){w.budget=+bud.value;touch('wishes')});
  box.append(field('Бюджет',bud),line);
  box.append(field('Считать бюджет',chipRow({person:'На человека',pair:'На двоих'},w.total?'pair':'person',false,function(k){
    var pair=k==='pair';if(pair===!!w.total)return;
    w.total=pair;w.budget=Math.round(w.budget*(pair?2:0.5));touch('wishes');
  })));
  box.append(field('Сколько есть времени',chipRow(HOURS,String(w.hours),false,function(k){w.hours=+k;touch('wishes')})));
  box.append(field('Где быть',chipRow({in:'Под крышей',out:'На улице'},w.setting,false,function(k){w.setting=w.setting===k?null:k;touch('wishes')})));
  box.append(field('Настроение',chipRow(MOODS,w.mood,false,function(k){w.mood=w.mood===k?null:k;touch('wishes')})));
  var toggle=function(list,k){var i=list.indexOf(k);if(i>=0)list.splice(i,1);else list.push(k);touch('wishes')};
  box.append(field('Хочется',chipRow(ACTS,w.acts,true,function(k){toggle(w.acts,k)})));
  box.append(field('Точно не хочу',chipRow(ACTS,w.avoid,true,function(k){toggle(w.avoid,k)})));
  var city=cityBySlug(ROOM.city),areas={};
  (city&&city.places||[]).forEach(function(p){if(p.area)areas[p.area]=p.area});
  var sel=node('select','kr-input');
  var o0=node('option',null,'Весь город');o0.value='';sel.append(o0);
  Object.keys(areas).sort().forEach(function(a){var o=node('option',null,a);o.value=a;if(w.area===a)o.selected=true;sel.append(o)});
  sel.addEventListener('change',function(){w.area=sel.value||null;touch('wishes')});
  box.append(field('Район',sel));
  var note=node('textarea','kr-input');note.rows=2;note.maxLength=240;note.placeholder='Что важно, чего избегать';note.value=w.note||'';
  note.addEventListener('input',function(){w.note=note.value;touch('wishes',true)});
  box.append(field('Пожелание для партнёра',note,'Его увидит второй участник. Подбор эту заметку не читает. Имя и телефон не пишите.'));
  return box;
}
function setupForm(){
  var box=node('section','kr-card');
  box.append(node('h3','kr-h3','Когда и где'));
  var cs=node('select','kr-input');
  (CATALOG.cities||[]).forEach(function(c){var o=node('option',null,c.name+' · '+c.count+' мест');o.value=c.slug;if(ROOM.city===c.slug)o.selected=true;cs.append(o)});
  cs.addEventListener('change',function(){ROOM.city=cs.value;touch('state')});
  box.append(field('Город',cs,'Выбирается вручную. Геолокацию не запрашиваем.'));
  var row=node('div','kr-2');
  var d=node('input','kr-input');d.type='date';d.value=ROOM.date;
  d.addEventListener('change',function(){ROOM.date=d.value||ROOM.date;touch('state')});
  var t=node('input','kr-input');t.type='time';t.value=ROOM.time;
  t.addEventListener('change',function(){ROOM.time=t.value||ROOM.time;touch('state')});
  row.append(field('Дата',d),field('Начало',t));
  box.append(row);
  box.append(field('Повод',chipRow(OCCASIONS.reduce(function(m,o){m[o]=o;return m},{}),ROOM.occasion,false,function(k){ROOM.occasion=k;touch('state')})));
  if(ROOM.id)box.append(node('p','kr-meta','Эти условия общие: изменить может любой из двоих, согласия тогда сбрасываются.'));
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
  var sum=node('p','kr-total','Итого по верхним границам: '+(plan.total>0?'≈ '+MONEY.format(plan.total)+' ₽ на человека':'платных цен в плане не указано')+' · шагов: '+plan.steps.length);
  box.append(sum);
  (plan.notes||[]).forEach(function(n){box.append(node('p','kr-warn',n))});
  box.append(node('p','kr-meta','Это план, а не бронирование. Часы и цены — из каталога, перед выходом перепроверь.'));
  return box;
}
/* ---------- комната: состояние и синхронизация ---------- */
var JOINED=false, READY=false, OFFLINE=false, GONE=null, SAVE_T=null, DIRTY={state:false,wishes:false}, LINK=null, LATER=false;
var ROOMKEY='m4.krug.room';
var ERR={
  NET:'Нет связи с сервером. Проверь интернет, я попробую ещё раз.',
  KRUG_NOT_FOUND:'Комната не найдена: ссылка неверная, комната закрыта или срок истёк.',
  KRUG_FULL:'В этой комнате уже двое. Попроси новую ссылку. Если это ты с другого устройства, открой там, где заходил.',
  KRUG_STALE:'План только что изменился. Посмотри и подтверди ещё раз.',
  KRUG_WAIT:'Согласование откроется, когда оба отправят пожелания.',
  KRUG_LIMIT:'Слишком много комнат за сутки. Попробуй завтра.',
  LIMIT:'Слишком много попыток. Подожди немного.',
  AUTH_OFF:'Комнаты пока не включены на сервере (нужен анонимный вход в Supabase).',
  NO_SCHEMA:'База комнат ещё не настроена.'
};
function errText(e){return ERR[e&&e.code]||'Не получилось. Попробуй ещё раз.'}
function saved(){try{return JSON.parse(localStorage.getItem(ROOMKEY)||'null')}catch(e){return null}}
function remember(v){try{if(v)localStorage.setItem(ROOMKEY,JSON.stringify(v));else localStorage.removeItem(ROOMKEY)}catch(e){}}
function oneOf(v,obj){return typeof v==='string'&&Object.prototype.hasOwnProperty.call(obj,v)?v:null}
/* всё, что пришло с сервера (в том числе от партнёра), проверяем по белым спискам */
function cleanWishes(w){
  if(!w||typeof w!=='object')return null;
  var list=function(a){return Array.isArray(a)?a.filter(function(x){return oneOf(x,ACTS)}):[]};
  var b=Number(w.budget);
  return {budget:isFinite(b)?Math.max(0,Math.min(12000,Math.round(b))):1500,total:w.total===true,
    setting:w.setting==='in'||w.setting==='out'?w.setting:null,mood:oneOf(w.mood,MOODS),
    acts:list(w.acts),avoid:list(w.avoid),area:typeof w.area==='string'?w.area.slice(0,60):null,
    note:typeof w.note==='string'?w.note.slice(0,240):'',hours:oneOf(String(w.hours),HOURS)?+w.hours:2};
}
function cleanCompromise(c){
  c=c&&typeof c==='object'?c:{};
  var pick=function(v,list){return list.indexOf(v)>=0?v:list[0]};
  return {budget:pick(c.budget,['min','mid','max']),setting:pick(c.setting,['both','a','b']),
    mood:pick(c.mood,['a','b']),acts:pick(c.acts,['union','split','inter']),area:pick(c.area,['drop','a','b']),
    alt:c.alt===true,seed:typeof c.seed==='string'?c.seed.slice(0,40):'s'};
}
function stateOf(){return {city:ROOM.city,date:ROOM.date,time:ROOM.time,occasion:ROOM.occasion,compromise:ROOM.compromise}}
function draftRoom(){
  var r=newRoom();r.compromise=cleanCompromise({seed:window.M4KV.token().slice(0,12)});return r;
}
function apply(v){
  if(!v||!v.id||!v.members||!v.members.a)throw {code:'SERVER'};
  var s=v.state||{},a=v.members.a,b=v.members.b||null,mine=v.me==='b'?'b':'a';
  var local=ROOM&&ROOM.id===v.id?ROOM[mine]:null;
  SLOT=mine;JOINED=!!b;
  ROOM={id:v.id,v:v.version,
    city:cityBySlug(s.city)?s.city:CATALOG.cities[0].slug,
    date:/^\d{4}-\d\d-\d\d$/.test(s.date)?s.date:newRoom().date,
    time:/^\d\d:\d\d$/.test(s.time)?s.time:'19:00',
    occasion:OCCASIONS.indexOf(s.occasion)>=0?s.occasion:OCCASIONS[0],
    compromise:cleanCompromise(s.compromise),
    a:cleanWishes(a.wishes)||blankWishes(),b:b?cleanWishes(b.wishes):null,
    approved:{a:a.approved||null,b:(b&&b.approved)||null},
    liked:v.members[mine]&&v.members[mine].feedback,expires:v.expires_at};
  READY=!!ROOM[mine];
  /* пока второй не отправил пожелания, они живут только у него в браузере */
  if(!ROOM[mine])ROOM[mine]=local||blankWishes();
  else if(local)ROOM[mine]=Object.assign(local,ROOM[mine]);   /* поле ввода не теряет связь с данными */
}
function planB(){return READY||SLOT==='a'?ROOM.b:null}
function both(){return !!(ROOM&&ROOM.a&&planB()&&(SLOT==='a'||READY))}
function ids(plan){return plan?plan.steps.map(function(s){return s.p.id}):[]}
function agreed(slot){
  var p=ROOM.approved&&ROOM.approved[slot];
  return !!(p&&MAIN&&MAIN.steps.length&&p.join(',')===ids(MAIN).join(','));
}
function recompute(){
  MAIN=buildPlan(null,false);
  BACKUP=MAIN&&MAIN.steps.length?buildPlan(ids(MAIN),true):null;
  if(ROOM.compromise.alt&&BACKUP&&BACKUP.steps.length){var t=MAIN;MAIN=BACKUP;BACKUP=t}
}
function refresh(){recompute();render()}
function touch(kind,quiet){
  if(ROOM.id&&(kind==='state'||READY)){
    DIRTY[kind]=true;ROOM.approved={a:null,b:null};
    clearTimeout(SAVE_T);SAVE_T=setTimeout(flush,800);
  }
  if(!quiet)refresh();
}
function flush(){
  clearTimeout(SAVE_T);
  if(!ROOM||!ROOM.id||(!DIRTY.state&&!DIRTY.wishes))return Promise.resolve(true);
  if(BUSY)return new Promise(function(res){setTimeout(function(){res(flush())},300)});
  var id=ROOM.id,sent={state:DIRTY.state,wishes:DIRTY.wishes};
  DIRTY={state:false,wishes:false};BUSY=true;
  return window.M4KV.update(id,sent.state?stateOf():null,sent.wishes?ROOM[SLOT]:null).then(function(v){
    BUSY=false;OFFLINE=false;
    if(ROOM.id===id&&!DIRTY.state&&!DIRTY.wishes){apply(v);softRender()}
    return true;
  }).catch(function(e){
    BUSY=false;
    DIRTY.state=DIRTY.state||sent.state;DIRTY.wishes=DIRTY.wishes||sent.wishes;
    problem(e);return false;
  });
}
function problem(e){
  if(e&&e.code==='KRUG_NOT_FOUND'){stopPoll();remember(null);DIRTY={state:false,wishes:false};GONE=errText(e);render();return}
  var was=OFFLINE;OFFLINE=!e||e.code==='NET';
  if(!OFFLINE||!was)say(errText(e));
  paintMode();
}
/* не перерисовываем под пальцами: пока человек печатает или тянет ползунок */
function softRender(){
  var f=document.activeElement;
  if(f&&body.contains(f)&&/^(TEXTAREA|INPUT|SELECT)$/.test(f.tagName)){LATER=true;paintMode();return}
  LATER=false;refresh();
}
function tick(){
  if(!dlg.open||document.hidden||BUSY||!ROOM||!ROOM.id)return;
  if(DIRTY.state||DIRTY.wishes){flush();return}
  var id=ROOM.id;
  window.M4KV.get(id).then(function(v){
    if(!ROOM||ROOM.id!==id||BUSY||DIRTY.state||DIRTY.wishes)return;
    var back=OFFLINE;OFFLINE=false;
    var sig=JSON.stringify([ROOM.v,ROOM.approved,JOINED,!!ROOM.b]);
    apply(v);
    if(back||LATER||sig!==JSON.stringify([ROOM.v,ROOM.approved,JOINED,!!ROOM.b]))softRender();
  }).catch(problem);
}
function startPoll(){stopPoll();if(ROOM&&ROOM.id)POLL=setInterval(tick,window.M4KV.poll)}
function stopPoll(){if(POLL){clearInterval(POLL);POLL=null}}
function act(promise,done){
  if(BUSY){say('Секунду, сохраняю…');return}
  BUSY=true;render();
  promise().then(function(v){BUSY=false;OFFLINE=false;done(v)}).catch(function(e){BUSY=false;problem(e);if(!GONE)refresh();if(e&&e.code==='KRUG_STALE')tick()});
}
function createRoom(){
  var tok=LINK||window.M4KV.token();LINK=tok;      /* повторный клик использует тот же токен */
  act(function(){return window.M4KV.create(tok,stateOf(),ROOM.a)},function(v){
    apply(v);remember({id:ROOM.id,token:tok});refresh();startPoll();say('Комната создана. Отправь ссылку второму.');
  });
}
/* ---------- блоки интерфейса ---------- */
function status(){
  if(!ROOM.id)return ['Черновик','Заполни условия, посмотри черновой план и создай комнату.'];
  if(!JOINED)return ['Ожидание второго участника','Отправь ссылку-приглашение. Пока план учитывает только твои пожелания.'];
  if(SLOT==='b'&&!READY)return ['Заполнение пожеланий','Отметь, что тебе подходит, и нажми «Отправить мои пожелания».'];
  if(!ROOM.b)return ['Заполнение пожеланий','Второй участник в комнате и ещё заполняет пожелания.'];
  if(!MAIN||!MAIN.steps.length)return ['Подбор плана','Под эти условия ничего не нашлось. Поднимите бюджет, смените район или занятия.'];
  var me=agreed(SLOT),other=agreed(SLOT==='a'?'b':'a');
  if(me&&other)return ['План согласован','Оба нажали «Мне подходит». Это не бронь: столик и билеты отдельно.'];
  if(me)return ['Ждём согласия второго','Ты согласен. Жду ответ партнёра.'];
  var n=conflicts().length;
  return [other?'Партнёр согласен, ждём тебя':'План подобран, нужно согласие',n?'Вы расходитесь по пунктам: '+n+'. Выбери компромисс ниже или подтверди план.':'Противоречий не вижу. Посмотри план и нажми «Мне подходит».'];
}
function hostBlock(){
  var box=node('section','kr-card kr-host'),s=status();
  box.setAttribute('role','status');
  box.append(node('h3','kr-h3','Местик ведёт комнату'));
  box.append(node('p','kr-ok',s[0]),node('p','kr-meta',s[1]));
  box.append(node('p','kr-meta','Подбираю по правилам из каталога Месте4ко: занятие, бюджет, часы, район, настроение. Это не нейросеть.'));
  return box;
}
function inviteLink(tok){
  var u=new URL(BASE||'./',location.href);u.search='';u.hash='krug='+tok;return u.toString();
}
function copyText(t){
  if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t).then(function(){say('Скопировано')},function(){say('Скопируй вручную')});
  say('Скопируй вручную');return Promise.resolve();
}
function inviteBlock(){
  var box=node('section','kr-card');
  if(!ROOM.id){
    box.append(node('h3','kr-h3','Позвать второго'));
    box.append(node('p','kr-meta','После нажатия условия и пожелания сохранятся на сервере Supabase (за пределами России) на 30 дней с последнего изменения. Имя, почта и телефон не нужны.'));
    var mk=btn(BUSY?'Создаю…':'Создать комнату и получить ссылку','kr-b');mk.disabled=BUSY;mk.addEventListener('click',createRoom);
    box.append(mk);return box;
  }
  var s=saved();
  if(SLOT!=='a'||!s||!s.token||JOINED)return null;
  box.append(node('h3','kr-h3','Позвать второго'));
  var link=node('input','kr-input');link.type='text';link.readOnly=true;link.value=inviteLink(s.token);
  link.addEventListener('focus',function(){link.select()});
  box.append(field('Ссылка-приглашение',link,'Кто первым откроет ссылку, тот и станет вторым участником. Отправляй только ему.'));
  var row=node('div','kr-acts');
  var cp=btn('Скопировать ссылку','kr-b');cp.addEventListener('click',function(){copyText(link.value)});
  row.append(cp);
  if(navigator.share){
    var sh=btn('Поделиться','kr-b ghost');
    sh.addEventListener('click',function(){navigator.share({title:'Круг · Месте4ко',text:'Давай согласуем вечер',url:link.value}).catch(function(){})});
    row.append(sh);
  }
  box.append(row);
  return box;
}
function compareBlock(){
  var cf=conflicts(),other=SLOT==='a'?'b':'a',me=ROOM[SLOT],they=ROOM[other];
  var box=node('section','kr-card');
  box.append(node('h3','kr-h3','Где вы совпали и где нет'));
  var same=[];
  if(me.setting&&me.setting===they.setting)same.push('оба '+(me.setting==='in'?'под крышей':'на улице'));
  if(me.mood&&me.mood===they.mood)same.push('настроение: '+MOODS[me.mood].toLowerCase());
  var inter=me.acts.filter(function(x){return they.acts.indexOf(x)>=0});
  if(inter.length)same.push('общее: '+inter.map(function(x){return ACTS[x].toLowerCase()}).join(', '));
  box.append(node('p','kr-meta',same.length?'Совпало: '+same.join('; ')+'.':'Явных совпадений пока нет.'));
  var avoid=merged().avoid;
  if(avoid.length)box.append(node('p','kr-meta','Исключаем: '+avoid.map(function(x){return ACTS[x].toLowerCase()}).join(', ')));
  if(they.note)box.append(node('p','kr-meta','Пожелание партнёра: «'+they.note+'»'));
  if(!cf.length){box.append(node('p','kr-ok','Расхождений нет.'));return box}
  cf.forEach(function(c){
    var card=node('div','kr-conf');card.append(node('b','kr-ct',c.title));
    var two=node('div','kr-two');
    var mineCol=node('div','kr-col');mineCol.append(node('span','kr-cl','Ты'),node('span','kr-cv',c[SLOT]));
    var theirCol=node('div','kr-col');theirCol.append(node('span','kr-cl','Партнёр'),node('span','kr-cv',c[other]));
    two.append(mineCol,theirCol);card.append(two);
    card.append(node('p','kr-meta',c.hint));
    var row=node('div','kr-chips');
    c.opts.forEach(function(o){
      var text=o[0]===SLOT?'Как у меня':o[0]===other?'Как у партнёра':o[1];
      var on=ROOM.compromise[c.k]===o[0];
      var b=btn(text,'kr-chip'+(on?' on':''));b.setAttribute('aria-pressed',String(on));
      b.addEventListener('click',function(){ROOM.compromise[c.k]=o[0];touch('state')});
      row.append(b);
    });
    card.append(row);box.append(card);
  });
  return box;
}
function agreeBlock(){
  var box=node('section','kr-card'),other=SLOT==='a'?'b':'a';
  box.append(node('h3','kr-h3','Согласование'));
  var st=node('div','kr-dots');
  [[SLOT,'Ты'],[other,'Партнёр']].forEach(function(pair){
    var on=agreed(pair[0]),d=node('div','kr-dot'+(on?' on':''));
    d.append(node('span','kr-circle',on?'✓':''),node('span','kr-dl',pair[1]+(on?': подходит':': ещё нет')));
    st.append(d);
  });
  box.append(st);
  var ready=!!(ROOM.id&&ROOM.b&&READY&&MAIN&&MAIN.steps.length);
  if(!ready)box.append(node('p','kr-meta','Станет доступно, когда оба отправят пожелания и найдётся план.'));
  var on=agreed(SLOT);
  var mine=btn(on?'Отменить моё согласие':'Мне подходит','kr-b'+(on?' done':''));
  mine.disabled=!ready||BUSY;
  mine.addEventListener('click',function(){
    var want=on?null:ids(MAIN);
    flush().then(function(ok){
      if(!ok)return;
      act(function(){return window.M4KV.approve(ROOM.id,ROOM.v,want)},function(v){apply(v);refresh()});
    });
  });
  box.append(mine);
  if(BACKUP&&BACKUP.steps.length){
    var sw=btn('Хочу другой вариант: поменять планы местами','kr-b ghost');sw.disabled=BUSY;
    sw.addEventListener('click',function(){ROOM.compromise.alt=!ROOM.compromise.alt;touch('state')});
    box.append(sw);
  }
  if(agreed('a')&&agreed('b'))box.append(feedbackBlock());
  return box;
}
function history_(){try{return JSON.parse(localStorage.getItem('m4.krug.history')||'[]')}catch(e){return []}}
function feedbackBlock(){
  var box=node('div','kr-fb');
  box.append(node('h4','kr-h4','После встречи: как прошло?'));
  var row=node('div','kr-acts');
  [['yes','Понравилось'],['no','Не зашло']].forEach(function(pair){
    var b=btn(pair[1],'kr-b ghost'+(ROOM.liked===pair[0]?' on':''));
    b.addEventListener('click',function(){act(function(){return window.M4KV.feedback(ROOM.id,pair[0])},function(v){apply(v);refresh()})});
    row.append(b);
  });
  box.append(row);
  var lab=node('label','kr-consent'),cb=node('input');cb.type='checkbox';
  cb.checked=history_().some(function(x){return x.id===ROOM.id});
  cb.addEventListener('change',function(){
    var h=history_().filter(function(x){return x.id!==ROOM.id});
    if(cb.checked)h.unshift({id:ROOM.id,city:ROOM.city,date:ROOM.date,places:ids(MAIN),at:Date.now()});
    try{localStorage.setItem('m4.krug.history',JSON.stringify(h.slice(0,30)))}catch(e){}
  });
  lab.append(cb,node('span',null,'Запомнить этот план в моём браузере'));
  box.append(lab);
  return box;
}
function paintMode(){
  if(!modePill)return;
  var t=GONE?'нет комнаты':OFFLINE?'нет связи, повторяю':!ROOM||!ROOM.id?'черновик':BUSY?'сохраняю…':'комната на связи';
  modePill.textContent=t;modePill.className='kr-mode '+(ROOM&&ROOM.id&&!OFFLINE&&!GONE?'live':'local');
}
function forget(){remember(null);reset()}
function reset(){stopPoll();ROOM=null;LINK=null;GONE=null;JOINED=false;READY=false;OFFLINE=false;DIRTY={state:false,wishes:false}}
function startDraft(){forget();ROOM=draftRoom();SLOT='a';refresh()}
function render(){
  if(!dlg)return;
  paintMode();
  var scroll=body.scrollTop;
  body.replaceChildren();foot.replaceChildren();
  var close=btn('Закрыть','kr-b ghost');close.addEventListener('click',function(){dlg.close()});
  if(GONE||!ROOM){
    var g=node('section','kr-card');g.append(node('p','kr-warn',GONE||'Загружаю…'));
    if(GONE){var n=btn('Начать новую комнату','kr-b');n.addEventListener('click',startDraft);g.append(n)}
    body.append(g);foot.append(close);return;
  }
  var add=function(el){if(el)body.append(el)};
  add(hostBlock());
  if(SLOT==='a'&&ROOM.id&&!JOINED)add(inviteBlock());
  add(setupForm());
  add(wishesForm(ROOM[SLOT]));
  if(ROOM.id&&SLOT==='b'&&!READY){
    var send=btn(BUSY?'Отправляю…':'Отправить мои пожелания','kr-b');send.disabled=BUSY;
    send.addEventListener('click',function(){act(function(){return window.M4KV.update(ROOM.id,null,ROOM.b)},function(v){apply(v);refresh()})});
    add(send);
  }
  add(planBlock(MAIN,'Основной план','main'));
  if(BACKUP&&BACKUP.steps.length)add(planBlock(BACKUP,'Запасной план','back'));
  if(ROOM.id&&both())add(compareBlock());
  if(ROOM.id)add(agreeBlock());else add(inviteBlock());
  if(ROOM.id){
    var armed=false,label=SLOT==='a'?'Удалить комнату':'Выйти из комнаты';
    var del=btn(label,'kr-b ghost');
    del.addEventListener('click',function(){
      if(!armed){armed=true;del.textContent='Точно? Нажми ещё раз';return}
      act(function(){return window.M4KV.leave(ROOM.id)},function(){startDraft();say('Готово')});
    });
    foot.append(del);
  }
  foot.append(close);
  body.scrollTop=scroll;
}
function openKrug(invite){
  if(!dlg)build();
  document.body.classList.add('kr-open');
  if(!dlg.open)dlg.showModal();
  var s=saved(),tok=typeof invite==='string'?invite:null;
  if(!tok&&ROOM&&!GONE){refresh();startPoll();return}
  reset();render();
  loadCatalog().then(function(){
    var p=tok?window.M4KV.join(tok):s&&s.id?window.M4KV.get(s.id):null;
    if(!p){startDraft();return}
    return p.then(function(v){
      apply(v);
      remember({id:ROOM.id,token:tok||(s&&s.token)||null});
      try{sessionStorage.removeItem('m4.krug.invite')}catch(e){}
      refresh();startPoll();
    }).catch(function(e){
      if(s&&!tok)remember(s);
      GONE=errText(e);
      if(e&&e.code==='KRUG_NOT_FOUND'&&!tok)remember(null);
      if(e&&e.code==='NET'){GONE=null;say(errText(e));setTimeout(function(){if(dlg.open&&!ROOM)openKrug(tok)},5000)}
      render();
    });
  }).catch(function(){GONE='Каталог мест не загрузился. Обнови страницу.';render()});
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
/* кнопка «На карте» в карточке места: карта остаётся доступной */
function wireCard(){
  var a=document.querySelector('#placeDlg .dlg-actions');
  if(a&&!a.querySelector('#pdMapBtn')){
    var b=btn('На карте','btn kr-mapbtn');b.id='pdMapBtn';
    b.addEventListener('click',function(){
      var id=(typeof currentId!=='undefined')?currentId:null;
      var d=document.getElementById('placeDlg');if(d&&d.open)d.close();
      if(id)showOnMap(id);
    });
    a.appendChild(b);
  }
}
wireCard();setInterval(wireCard,600);
/* Пока Supabase не настроен, сайт ведёт себя как раньше: открывается окно «в разработке». */
if(window.M4KV&&window.M4KV.live){
  window.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('[data-nav="krug"],[data-krug-soon],.krug-band'):null;
    if(!t||e.target.closest('a[href^="mailto"]'))return;
    e.preventDefault();e.stopImmediatePropagation();openKrug();
  },true);
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&dlg&&dlg.open)tick()});
  var fromLink=function(){
    var tok=window.__krugInvite;
    var m=location.hash.match(/^#krug=([A-Za-z0-9_-]{22,64})$/);
    if(m){tok=m[1];history.replaceState(null,'',location.pathname+location.search)}
    if(!tok){try{tok=sessionStorage.getItem('m4.krug.invite')}catch(e){}}
    window.__krugInvite=null;
    if(tok)openKrug(tok);
  };
  setTimeout(fromLink,500);
  window.addEventListener('hashchange',fromLink);
  var relabel=setInterval(function(){
    var s=document.querySelector('#krug .kb-status');if(!s)return;
    clearInterval(relabel);s.textContent='Комната на двоих открыта';
    var ey=document.querySelector('#krug .kb-eyebrow');if(ey)ey.textContent='Вечер на двоих';
    var cta=document.querySelector('#krug .kb-cta');if(cta&&cta.firstChild)cta.firstChild.textContent='Открыть Круг';
  },400);
}
})();
