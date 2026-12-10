/* Месте4ко · типы заведений: отдельная ветка filtrации, а не поиск по подстроке */
(function(){
if(window.__m4kind)return;window.__m4kind=1;
if(typeof PLACES==='undefined'||typeof S==='undefined')return;

var RX=[
 ['hookah','Кальянные',/кальян|hookah|лаунж|lounge/i],
 ['bar','Бары',/(^|[\s«"(])(бар|паб|pub)([\s»")]|$)|пивн|крафт|рюмк|настойк|beer/i],
 ['club','Клубы',/ночн|дискотек|танцпол|рейв|nightclub|подземк/i],
 ['coffee','Кофейни',/кофе|coffee|капуч|латте|эспрессо/i],
 ['food','Поесть',/ресторан|кафе|столов|пельмен|пицц|бургер|хинкал|хачапур|фо-бо|лапш|кухн|гриль|сыровар|кондитер|чебурек|шашлык/i],
 ['park','Парки и прогулки',/парк|сквер|набережн|роща|аллея|бор$/i],
 ['museum','Музеи и выставки',/музе|выставк|галере|планетарий|аквариум|океанариум|дельфин|экспозиц|фигур/i],
 ['theater','Театры и концерты',/театр|опера|балет|филармон|цирк|концерт|стендап|маяковск/i],
 ['cinema','Кино',/кино|кинотеатр/i],
 ['kids','Детям',/детск|зоопарк|батут|игров|пони|кукл|галилео|аниматор/i],
 ['work','Поработать',/коворкинг|библиотек|гпнтб|точка кипения|этаж/i],
 ['active','Активно',/аквапарк|каток|коньк|лазертаг|воркаут|турник|скалодром|бассейн|аэротруб/i],
 ['spa','Бани и спа',/баня|бани|сауна|термы|спа|хаммам|купель/i],
 ['temple','Храмы',/собор|храм|церков|монастыр|часовня/i],
 ['shop','Полезное',/аптек|гипермаркет|магазин|лента|тц\b|аура|планета здоровья/i]
];
var LABEL={};RX.forEach(function(r){LABEL[r[0]]=r[1]});LABEL.other='Другое';
var BYCAT={'Погулять':'park','Поесть':'food','Вдвоём':'theater','С детьми':'kids','Поработать':'work','Активно':'active','Полезное':'shop','Необычное':'museum','Бары':'bar','Клубы':'club','Кальянные':'hookah'};

function kindsOf(p){
  if(p.cat==='Бары')return ['bar'];
  if(p.cat==='Клубы')return ['club'];
  if(p.cat==='Кальянные')return ['hookah'];
  var nm=String(p.name||'').toLowerCase().replace(/ё/g,'е'),out=[];
  RX.forEach(function(r){
    if(r[0]==='park'&&p.indoor)return;
    if(r[2].test(nm)&&out.indexOf(r[0])<0)out.push(r[0]);
  });
  if(!out.length){
    var tx=(nm+' '+(p.lead||'')+' '+(p.desc||'')+' '+(p.feat||[]).join(' ')).toLowerCase().replace(/ё/g,'е');
    RX.forEach(function(r){
      if(r[0]==='park'&&p.indoor)return;
      if(r[0]==='club')return;
      if(r[2].test(tx)&&out.indexOf(r[0])<0)out.push(r[0]);
    });
  }
  if(!out.length&&BYCAT[p.cat])out.push(BYCAT[p.cat]);
  if(!out.length)out.push('other');
  return out;
}
function tag(){PLACES.forEach(function(p){p.kinds=kindsOf(p);p.kind=p.kinds[0]})}
tag();setInterval(tag,4000);

var W={
 hookah:['кальян','кальянная','кальянные','кальяны','hookah','лаунж','lounge','покурить','шиша','дым'],
 bar:['бар','бары','паб','пабы','pub','пиво','пивная','пивной','крафт','beer','рюмка','рюмки','настойки','коктейль','коктейли','выпить'],
 club:['клуб','клубы','ночной','дискотека','танцы','танцпол','рейв','диджей','потанцевать','вечеринка'],
 coffee:['кофе','кофейня','кофейни','капучино','латте','эспрессо','раф','coffee','кофеек'],
 food:['поесть','еда','ресторан','рестораны','кафе','столовая','пельмени','пицца','бургер','хинкали','хачапури','ужин','обед','завтрак','перекус','голоден','голодна','пожрать'],
 park:['парк','парки','сквер','набережная','прогулка','погулять','роща','аллея'],
 museum:['музей','музеи','выставка','выставки','галерея','планетарий','аквариум','океанариум','дельфинарий','экспозиция'],
 theater:['театр','театры','опера','балет','филармония','цирк','концерт','стендап','спектакль'],
 cinema:['кино','кинотеатр','фильм','фильмы'],
 kids:['детям','детский','зоопарк','батуты','игровая','пони','куклы','ребенок'],
 work:['поработать','коворкинг','библиотека','ноутбук','розетки','учиться'],
 active:['активно','аквапарк','каток','коньки','лазертаг','воркаут','турники','скалодром','бассейн','подвигаться'],
 spa:['баня','бани','сауна','термы','спа','хаммам','попариться'],
 temple:['храм','собор','церковь','монастырь'],
 shop:['аптека','магазин','гипермаркет','продукты']
};
function kindOfQuery(q){
  var s=String(q||'').toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9\s]/g,' ');
  var toks=s.split(/\s+/).filter(function(t){return t.length>2});
  var best=null,bl=0;
  toks.forEach(function(t){
    Object.keys(W).forEach(function(k){
      W[k].forEach(function(w){
        if(w===t||w.indexOf(t)===0||t.indexOf(w)===0){if(w.length>bl){bl=w.length;best=k}}
      });
    });
  });
  return best;
}
window.M4KIND={LABEL:LABEL,RX:RX,kindOfQuery:kindOfQuery,tag:tag};
/* K1-END */
S.kind=S.kind||'all';
var baseFiltered=filtered,baseReset=resetAll,baseSummary=activeSummary;
window.filtered=function(){
  if(!S.kind||S.kind==='all')return baseFiltered();
  var q=S.q;S.q='';
  var list=baseFiltered();
  S.q=q;
  return list.filter(function(p){return (p.kinds||[]).indexOf(S.kind)>=0});
};
window.resetAll=function(){S.kind='all';baseReset();var ks=document.getElementById('kindSel');if(ks)ks.value='all'};
window.activeSummary=function(){
  var s=baseSummary();
  if(S.kind&&S.kind!=='all')s=(LABEL[S.kind]||S.kind)+(s?' · '+s:'');
  return s;
};
function counts(){
  var c={};PLACES.forEach(function(p){(p.kinds||[]).forEach(function(k){c[k]=(c[k]||0)+1})});return c;
}
function buildUI(){
  var f=document.querySelector('.filters');if(!f||document.getElementById('kindGroup'))return;
  var c=counts();
  var g=document.createElement('div');g.className='fgroup';g.id='kindGroup';
  var quick=['all','bar','hookah','club','coffee','park'];
  g.innerHTML='<div class="fl">Тип заведения</div><div class="seg" data-group="kind">'+
    quick.map(function(k){return '<button type="button" data-val="'+k+'"'+(k==='all'?' class="on"':'')+'>'+(k==='all'?'Все':LABEL[k])+(k!=='all'&&c[k]?' · '+c[k]:'')+'</button>'}).join('')+
    '</div><select id="kindSel" aria-label="Тип заведения">'+
    ['all'].concat(Object.keys(LABEL)).map(function(k){
      return '<option value="'+k+'">'+(k==='all'?'Все типы':LABEL[k]+(c[k]?' ('+c[k]+')':' (0)'))+'</option>';
    }).join('')+'</select>';
  var first=f.querySelector('.fgroup');
  f.insertBefore(g,first||null);
  g.querySelector('#kindSel').addEventListener('change',function(e){
    S.kind=e.target.value;S.col=null;window.__m4Sig=null;render();
  });
  g.querySelector('.seg').addEventListener('click',function(){
    setTimeout(function(){var ks=document.getElementById('kindSel');if(ks)ks.value=S.kind;window.__m4Sig=null},0);
  });
}
function syncUI(){
  var ks=document.getElementById('kindSel');if(ks&&ks.value!==S.kind)ks.value=S.kind;
  document.querySelectorAll('#chips .chip').forEach(function(b){
    var k=b.dataset.chip||'';
    if(k.indexOf('kind:')===0)b.classList.toggle('on',S.kind===k.slice(5));
    if(k==='rest')b.classList.toggle('on',S.mood==='quiet');
    if(k==='night')b.classList.toggle('on',S.tag==='late');
  });
}
var baseRender=render;
window.render=function(){baseRender();syncUI()};

function applyQuery(v){
  var k=kindOfQuery(v);
  var prev=S.kind;
  S.kind=k||'all';
  if(k&&prev!==k&&typeof toast==='function')toast('Показываю: '+(LABEL[k]||k));
  window.__m4Sig=null;
}
var qi=document.getElementById('q');
if(qi){
  qi.addEventListener('input',function(e){applyQuery(e.target.value);render()});
  qi.placeholder='Кальян, бар, кофе, парк, музей — или «тихо вдвоём до 500»';
}
document.addEventListener('submit',function(e){
  if(e.target&&e.target.id==='searchForm'){
    applyQuery(document.getElementById('q').value);
    setTimeout(render,0);
  }
},true);

if(typeof CHIPS!=='undefined'&&Array.isArray(CHIPS)){
  var add=[
    {k:'kind:hookah',n:'Кальян',ic:'<path d="M6 17h8a3 3 0 0 0 0-6H9"/><path d="M12 11V6"/><circle cx="12" cy="4" r="2"/>'},
    {k:'kind:bar',n:'Бар',ic:'<path d="M4 4h12l-6 7z"/><path d="M10 11v6M7 17h6"/>'},
    {k:'kind:club',n:'Клуб',ic:'<circle cx="10" cy="10" r="6"/><path d="M10 4v12M4 10h12"/>'},
    {k:'rest',n:'Отдохнуть',ic:'<path d="M3 12h14"/><path d="M5 12V8a3 3 0 0 1 6 0v4"/><path d="M3 16h14"/>'},
    {k:'night',n:'Ночь',ic:'<path d="M13 3a7 7 0 1 0 4 12 8 8 0 0 1-4-12z"/>'}
  ];
  add.forEach(function(a){if(!CHIPS.some(function(c){return c.k===a.k}))CHIPS.push(a)});
  if(typeof renderChips==='function')renderChips();
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('#chips .chip');if(!b)return;
  var k=b.dataset.chip||'';
  if(k.indexOf('kind:')===0){
    e.preventDefault();e.stopImmediatePropagation();
    var k2=k.slice(5);S.kind=S.kind===k2?'all':k2;S.col=null;window.__m4Sig=null;render();
    if(typeof goPlaces==='function')goPlaces();
    return;
  }
  if(k==='rest'){e.preventDefault();e.stopImmediatePropagation();S.mood=S.mood==='quiet'?'any':'quiet';S.kind='all';S.col=null;window.__m4Sig=null;render();if(typeof goPlaces==='function')goPlaces();return}
  if(k==='night'){e.preventDefault();e.stopImmediatePropagation();S.tag=S.tag==='late'?'all':'late';S.col=null;window.__m4Sig=null;render();if(typeof goPlaces==='function')goPlaces();return}
},true);

buildUI();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){buildUI();render()});
setTimeout(function(){buildUI();render()},600);
window.M4KIND.counts=counts;
})();
/* K2-END */
