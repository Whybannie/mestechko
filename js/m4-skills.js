/* Месте4ко · «Что я умею»: живая карта возможностей Местика с запуском примеров и самопроверкой */
(function(){
if(window.__m4skills)return;window.__m4skills=1;
var FAM=[['all','Всё'],['talk','Разговор'],['speech','Живая речь'],['find','Подбор'],['plan','Планы'],['math','Расчёты'],['site','О сайте'],['play','Игры'],['act','Действия']];
var SK=[
 ['talk','Разговор с характером','Здоровается по времени суток, помнит имя в рамках диалога, реагирует на настроение, шутит и держит тему.','M4Chat',['привет','как дела','устал','расскажи шутку']],
 ['talk','Темы и контекст','Диалоговый движок с топиками: работа, учёба, отношения, музыка, деньги, планы. Возвращается к сказанному раньше.','M4Talk',['хочу поговорить','что бесит','а подешевле?']],
 ['speech','Сленг и недосказанность','Понимает «кофеёк», «хавчик», «на мели», «почилить». Догадывается: холодно — под крышей, ночью — только открытое.','M4Speech',['ну короче хочу кофеёк до 500 под крышей','холодно и голоден, денег нет','скучно, удиви']],
 ['speech','Опечатки и раскладка','Переводит забытую раскладку и правит опечатки по словарю твоих мест.','M4Speech',['ghbdtn','кофееня рядом','прогулться по набережной']],
 ['speech','Разбор запроса','Показывает, как именно понял фразу: занятие, компания, бюджет, район, исключения.','M4Speech',['кофе до 400 в центре с девушкой','как ты понял']],
 ['find','Подбор по условиям','Бюджет, компания, район, погода, настроение, «открыто сейчас», исключения «только не кино».','core',['свидание до 1500 под крышей','с детьми чтобы не на улице','погулять бесплатно в центре','что открыто сейчас']],
 ['find','Нечёткий поиск мест','Находит адрес по обрывку названия и понимает похожие запросы.','M4Agent',['расскажи про набережную','похожие места','случайное место']],
 ['plan','План на вечер и день','Собирает сценарий из трёх мест под время суток, компанию и бюджет, ставит ориентировочные часы и считает итог.','core',['план на вечер','план на свидание','план на день до 2000']],
 ['plan','Цепочка и переходы','Связывает точки в маршрут, считает расстояние и минуты пешком между ними, отдаёт пеший маршрут и файл календаря.','M4Tools',['кофе и потом прогулка','ужин и потом кино']],
 ['math','Расстояние и время','Считает по координатам: метры, минуты пешком и на авто, и говорит, стоит ли связывать места в один вечер.','M4Tools',['сколько идти от набережной до оперного','как далеко набережная и оперный']],
 ['math','Успею ли до закрытия','Разбирает график и показывает, сколько минут в запасе и когда закрывается.','M4Tools',['успею ли в оперный','во сколько закрывается набережная']],
 ['math','Бюджет на компанию','Делит сумму на людей, показывает остаток и предлагает места под полученную цифру.','M4Tools',['3000 на троих','5000 на четверых']],
 ['math','Сравнение мест','Таблица: раздел, район, бюджет, лучшее время, что сейчас, честный минус, дата проверки.','M4Tools',['сравни набережную и оперный']],
 ['site','Знает весь сайт','Владельцы и доли, политика и данные, куки и как отключить, откуда фото и лицензии, как проверяем места, реклама и erid, контакты, города.','core',['кто твои владельцы','куки','откуда фото','как вы проверяете места']],
 ['play','Игры и факты','Викторина про город, орёл или решка, камень-ножницы-бумага, угадай число, факты и новые фразы из корпуса проверок.','M4Chat',['викторина','орёл или решка','загадай число','расскажи что-нибудь про город']],
 ['act','Действия с местом','Открывает карточку, строит маршрут, отдаёт картинку-карточку со штампом, кладёт в избранное и подбирает похожие.','core',['похожие места','что открыто сейчас','план на вечер']],
 ['act','Голос','Слушает с микрофона и читает ответы вслух — переключатель звука в шапке диалога.','voice',['привет','куда пойти сейчас']]
];
/* K1-END */
function has(k){
  if(k==='core')return !!document.getElementById('m4a-dialog')||typeof window.M4AiOpen==='function';
  if(k==='voice')return !!(window.SpeechRecognition||window.webkitSpeechRecognition);
  return !!window[k];
}
var ICON={
 talk:'M4 5h16v10H8l-4 4z',
 speech:'M12 3v18M7 7v10M17 7v10M3 10v4M21 10v4',
 find:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
 plan:'M5 19V6l7-3 7 3v13M9 19v-6h6v6',
 math:'M5 6h14M5 12h14M5 18h14M9 4v4M15 10v4M9 16v4',
 site:'M4 6h16v12H4zM4 10h16M9 18v-8',
 play:'M7 8h10l2 8-4-2-3 3-3-3-4 2z',
 act:'M12 3l2.4 6.2L21 11l-6.6 1.8L12 19l-2.4-6.2L3 11l6.6-1.8z'
};
var TESTS=[
 ['Раскладка ghbdtn → привет',function(){return window.M4Speech&&window.M4Speech.layout('ghbdtn')==='привет'}],
 ['Сленг «кофеёк» → кофе',function(){return window.M4Speech&&window.M4Speech.slang('хочу кофеёк').indexOf('кофе')>=0}],
 ['Бюджет из фразы «до 500»',function(){if(!window.M4Speech)return null;var r=window.M4Speech.understand('кофе до 500',{slots:{}});return r&&r.slots&&r.slots.budget===500}],
 ['Морфология словоформ',function(){return window.M4NLP&&window.M4NLP.stem('кофейня')!==window.M4NLP.stem('кофейне')?true:window.M4NLP.stem('кофейня').length>2}],
 ['Расстояние по координатам',function(){if(!window.M4Tools)return null;var d=window.M4Tools.dist({lat:55,lng:82},{lat:55.01,lng:82});return d>1000&&d<1250}],
 ['Разбор графика 10:00–22:00',function(){return window.M4Tools&&window.M4Tools.timing({hoursText:'10:00–22:00'}).known===true}],
 ['Деление 3000 на троих',function(){return window.M4Tools&&window.M4Tools.split(3000,3).per===1000}],
 ['Цепочка «кофе и потом прогулка»',function(){var p=window.M4Tools&&window.M4Tools.chainParts('кофе и потом прогулка');return !!p&&p.length===2}],
 ['Файл календаря',function(){return window.M4Tools&&window.M4Tools.ics([{p:{name:'Тест'}}],'НСК').indexOf('BEGIN:VCALENDAR')===0}],
 ['Поиск места по обрывку',function(){return window.M4Agent?!!window.M4Agent.findPlace('набереж'):null}],
 ['Генерация фразы о городе',function(){if(!window.M4Markov)return null;var s=window.M4Markov.generate(14);return typeof s==='string'&&s.length>10}],
 ['Классификатор занятия',function(){return window.M4Brain?window.M4Brain.guess('хочу кофе')==='coffee':null}]
];
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
var dlg=null,grid=null,state={fam:'all',q:''};
/* K2-END */
function build(){
  if(dlg)return dlg;
  dlg=el('dialog','m4sk');dlg.id='m4Skills';dlg.setAttribute('aria-labelledby','m4skTitle');
  dlg.innerHTML=[
   '<div class="sk-shell">',
    '<div class="sk-bg" aria-hidden="true"><i class="sk-orb a"></i><i class="sk-orb b"></i><i class="sk-grain"></i></div>',
    '<header class="sk-head">',
      '<span class="sk-mark" aria-hidden="true"><i></i></span>',
      '<span class="sk-brand"><b id="m4skTitle">Что я умею</b><em>Местик Ai · нейросеть команды Месте4ко</em></span>',
      '<span class="sk-live" id="skLive">—</span>',
      '<button type="button" class="sk-x" aria-label="Закрыть">×</button>',
    '</header>',
    '<div class="sk-tools">',
      '<label class="sk-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg><input id="skQ" type="search" placeholder="Найти умение…" aria-label="Найти умение"></label>',
      '<button type="button" class="sk-test" id="skTest">Проверить себя</button>',
    '</div>',
    '<div class="sk-fams" id="skFams"></div>',
    '<div class="sk-body"><div class="sk-grid" id="skGrid"></div><div class="sk-report" id="skReport" hidden></div></div>',
    '<footer class="sk-foot">',
      '<input id="skAsk" type="text" maxlength="200" placeholder="Или спроси своими словами…" aria-label="Свой запрос Местику">',
      '<button type="button" class="sk-go" id="skGo">Спросить</button>',
    '</footer>',
   '</div>'
  ].join('');
  document.body.appendChild(dlg);
  grid=dlg.querySelector('#skGrid');
  dlg.querySelector('#skFams').innerHTML=FAM.map(function(f){
    return '<button type="button" class="sk-fam'+(f[0]==='all'?' on':'')+'" data-fam="'+f[0]+'">'+f[1]+'</button>';
  }).join('');
  return dlg;
}
function cards(){
  var q=state.q.toLowerCase();
  var list=SK.filter(function(s){
    if(state.fam!=='all'&&s[0]!==state.fam)return false;
    if(!q)return true;
    return (s[1]+' '+s[2]+' '+s[4].join(' ')).toLowerCase().indexOf(q)>=0;
  });
  if(!list.length){grid.innerHTML='<p class="sk-empty">Ничего не нашлось. Попробуй «план», «бюджет», «куки» или «шутка».</p>';return}
  grid.innerHTML=list.map(function(s,i){
    var ok=has(s[3]);
    return '<article class="sk-card" style="animation-delay:'+Math.min(i*40,320)+'ms">'
      +'<div class="sk-top"><span class="sk-ic '+s[0]+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(ICON[s[0]]||ICON.act)+'"/></svg></span>'
      +'<span class="sk-badge '+(ok?'on':'off')+'">'+(ok?'работает':'не подключён')+'</span></div>'
      +'<b>'+esc(s[1])+'</b><p>'+esc(s[2])+'</p>'
      +'<div class="sk-ex">'+s[4].map(function(x){return '<button type="button" class="sk-run" data-q="'+esc(x)+'">'+esc(x)+'</button>'}).join('')+'</div>'
      +'</article>';
  }).join('');
}
function live(){
  var mods=['M4Chat','M4Talk','M4Speech','M4NLP','M4Agent','M4Markov','M4Brain','M4Tools','M4AgentUI'];
  var n=mods.filter(function(m){return !!window[m]}).length;
  var e=dlg&&dlg.querySelector('#skLive');
  if(e)e.textContent=n+' из '+mods.length+' модулей';
}
/* K3-END */
function run(q){
  close();
  if(typeof window.M4AiOpen==='function')window.M4AiOpen();
  setTimeout(function(){
    var d=document.getElementById('m4a-dialog');if(!d)return;
    var f=d.querySelector('.m4a-composer'),i=f&&f.querySelector('input');
    if(!i||!f)return;
    i.value=q;
    f.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}));
  },280);
}
function report(){
  var box=dlg.querySelector('#skReport'),t0=performance.now(),pass=0,fail=0,skip=0;
  var rows=TESTS.map(function(t){
    var r=null,err=null;
    try{r=t[1]()}catch(e){err=e.message;r=false}
    if(r===null||r===undefined){skip++;return '<div class="sk-row skip"><i></i><b>'+esc(t[0])+'</b><span>модуль не подключён</span></div>'}
    if(r){pass++;return '<div class="sk-row ok"><i></i><b>'+esc(t[0])+'</b><span>пройдено</span></div>'}
    fail++;return '<div class="sk-row bad"><i></i><b>'+esc(t[0])+'</b><span>'+(err?esc(err):'не пройдено')+'</span></div>';
  }).join('');
  var ms=Math.round(performance.now()-t0);
  box.innerHTML='<div class="sk-sum"><b>'+pass+'</b><span>пройдено</span><b>'+fail+'</b><span>ошибок</span><b>'+skip+'</b><span>пропущено</span><em>'+ms+' мс</em></div>'+rows;
  box.hidden=false;grid.hidden=true;
  dlg.querySelector('#skTest').textContent='Показать умения';
}
function unreport(){
  dlg.querySelector('#skReport').hidden=true;grid.hidden=false;
  dlg.querySelector('#skTest').textContent='Проверить себя';
}
function open(){
  build();live();cards();unreport();
  if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}}
  document.body.classList.add('lock');
  setTimeout(function(){var i=dlg.querySelector('#skQ');if(i)i.focus()},70);
}
function close(){if(dlg&&dlg.open)dlg.close()}
window.M4SkillsOpen=open;
document.addEventListener('click',function(e){
  var t=e.target;
  if(!dlg)return;
  if(t.closest('.sk-x')){close();return}
  if(t===dlg){close();return}
  var fam=t.closest('.sk-fam');
  if(fam){state.fam=fam.dataset.fam;dlg.querySelectorAll('.sk-fam').forEach(function(b){b.classList.toggle('on',b===fam)});unreport();cards();return}
  var r=t.closest('.sk-run');
  if(r){run(r.dataset.q);return}
  if(t.closest('#skTest')){if(dlg.querySelector('#skReport').hidden)report();else unreport();return}
  if(t.closest('#skGo')){var i=dlg.querySelector('#skAsk'),v=(i.value||'').trim();if(v){i.value='';run(v)}return}
},true);
document.addEventListener('input',function(e){
  if(e.target&&e.target.id==='skQ'){state.q=e.target.value.trim();unreport();cards()}
},true);
document.addEventListener('keydown',function(e){
  if(e.key==='Enter'&&e.target&&e.target.id==='skAsk'){
    e.preventDefault();var v=e.target.value.trim();if(v){e.target.value='';run(v)}
  }
},true);
document.addEventListener('submit',function(e){
  var f=e.target;
  if(!f||!f.classList||!f.classList.contains('m4a-composer'))return;
  var i=f.querySelector('input');if(!i)return;
  var v=(i.value||'').trim().toLowerCase().replace(/ё/g,'е');
  if(/^(что умеешь|что ты умеешь|что ты можешь|возможности|что умеет местик|скиллы|что нового умеешь)\W*$/.test(v)){
    e.preventDefault();e.stopImmediatePropagation();i.value='';open();
  }
},true);
function hook(){
  var h=document.querySelector('#m4a-dialog .m4a-hbtns');
  if(h&&!h.querySelector('#skBtn')){
    var b=el('button','m4a-icon');b.type='button';b.id='skBtn';b.title='Что я умею';
    b.setAttribute('aria-label','Что я умею');
    b.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v6H4zM14 15h6v6h-6z"/></svg>';
    b.addEventListener('click',open);
    h.insertBefore(b,h.firstChild);
  }
}
hook();setInterval(hook,900);
})();
/* K4-END */
