/* Месте4ко · понимание разговорной речи: сленг, опечатки, раскладка, недосказанность */
window.M4Speech=(function(){
const FILL=/\b(ну|ээ+|э+м+|ммм+|ааа+|tipo|типа|как бы|короче|в общем|вообще-то|слушай|знаешь|это самое|как его|блин|прикинь|вот|значит|допустим|грубо говоря)\b/g;
const SLANG={
 'хавчик':'поесть','хавать':'поесть','пожрать':'поесть','похаваем':'поесть','жратва':'поесть','поточить':'поесть','закинуться':'поесть','перекусить':'поесть','пожамкать':'поесть',
 'пивас':'бар','пивко':'бар','пиво':'бар','бухать':'бар','накатить':'бар','по бокалу':'бар',
 'кофеёк':'кофе','кофеёчек':'кофе','кофейка':'кофе','кофеек':'кофе','капуч':'кофе','латте':'кофе','эспрессо':'кофе','флэт':'кофе','раф':'кофе',
 'пошляться':'погулять','побродить':'погулять','потыкаться':'погулять','подышать':'погулять','пройтись':'погулять','шагать':'погулять',
 'почилить':'тихо','чилить':'тихо','залипнуть':'тихо','расслабиться':'тихо','отдохнуть':'тихо','выдохнуть':'тихо','посидеть':'тихо',
 'поржать':'необычное','движ':'необычное','движуха':'необычное','угареть':'необычное','вайб':'необычное','атмосферно':'необычное',
 'поработать':'поработать','покодить':'поработать','ноут':'поработать','ноутбук':'поработать','удалёнка':'поработать','удаленка':'поработать',
 'шопинг':'магазин','затариться':'магазин','закупиться':'магазин',
 'детвора':'с детьми','мелкие':'с детьми','мелкий':'с детьми','ребёнок':'с детьми','ребенок':'с детьми','дочка':'с детьми','сын':'с детьми',
 'вторая половинка':'вдвоём','девушка':'вдвоём','парень':'вдвоём','жена':'вдвоём','муж':'вдвоём','свиданка':'вдвоём','свидание':'вдвоём',
 'кенты':'с друзьями','друзья':'с друзьями','братва':'с друзьями','компания':'с друзьями','тусовка':'с друзьями',
 'в соло':'один','сам':'один','одному':'один','одна':'один',
 'на халяву':'бесплатно','халява':'бесплатно','даром':'бесплатно','за спасибо':'бесплатно','без бабла':'бесплатно','на мели':'бесплатно',
 'бабки':'деньги','бабло':'деньги','лавэ':'деньги','кэш':'деньги','нал':'деньги',
 'щас':'сейчас','ща':'сейчас','сичас':'сейчас','теща':'сейчас',
 'чё':'что','чо':'что','че':'что','шо':'что','ваще':'вообще','норм':'нормально','хз':'не знаю','го':'давай','ок':'давай','окей':'давай',
 'побазарить':'поговорить','поболтать':'поговорить','потрещать':'поговорить','перетереть':'поговорить',
 'катнуть':'поехать','свалить':'поехать','рвануть':'поехать','двинуть':'поехать',
 'стремно':'плохо','стрёмно':'плохо','крипово':'плохо','жуть':'плохо','кайф':'отлично','огонь':'отлично','пушка':'отлично','имба':'отлично','топ':'отлично',
 'забегаловка':'кафе','столовка':'кафе','шаурмичная':'кафе','шаверма':'кафе','шавуха':'кафе',
 'музейчик':'музей','выставка':'музей','галерея':'музей','театрик':'театр','спектакль':'театр','киношка':'кино','фильмец':'кино',
 'каточек':'каток','коньки':'каток','лыжи':'активно','велик':'активно','велосипед':'активно','пробежка':'активно','зал':'активно'
};
function debase(s){
  return String(s||'').toLowerCase().replace(/ё/g,'е')
    .replace(FILL,' ')
    .replace(/([а-яa-z])\1{2,}/g,'$1$1')
    .replace(/[^\S\n]+/g,' ')
    .replace(/\s*([,.!?;:])\s*/g,'$1 ')
    .trim();
}
function slang(s){
  let out=' '+s+' ';
  const keys=Object.keys(SLANG).sort((a,b)=>b.length-a.length);
  for(const k of keys){
    const re=new RegExp('(?<![а-яa-z])'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![а-яa-z])','g');
    out=out.replace(re,' '+SLANG[k]+' ');
  }
  return out.replace(/\s+/g,' ').trim();
}
/* SP1-END */
const EN='qwertyuiop[]asdfghjkl;\'zxcvbnm,./';
const RU='йцукенгшщзхъфывапролджэячсмитьбю.';
function layout(s){
  if(!/[a-z]/i.test(s)||/[а-я]/i.test(s))return s;
  let out='';
  for(const ch of s){
    const i=EN.indexOf(ch.toLowerCase());
    out+= i>=0 ? RU[i] : ch;
  }
  return out;
}
function lev(a,b){
  if(a===b)return 0;
  const m=a.length,n=b.length;
  if(!m||!n)return Math.max(m,n);
  if(Math.abs(m-n)>2)return 3;
  let prev=new Array(n+1),cur=new Array(n+1);
  for(let j=0;j<=n;j++)prev[j]=j;
  for(let i=1;i<=m;i++){
    cur[0]=i;
    for(let j=1;j<=n;j++){
      cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
    }
    const t=prev;prev=cur;cur=t;
  }
  return prev[n];
}
let VOCAB=null;
function vocab(){
  if(VOCAB)return VOCAB;
  VOCAB=new Set(['кофе','кофейня','кафе','ресторан','поесть','погулять','прогулка','парк','сквер','набережная','музей','выставка','галерея','театр','спектакль','кино','фильм','каток','коньки','поработать','ноутбук','коворкинг','бесплатно','бюджет','район','центр','тихо','спокойно','необычное','активно','свидание','друзьями','детьми','один','вдвоем','крышей','улице','открыто','сейчас','дешевле','дороже','ближе','дальше','еще','другое','показать','найди','подбери','посоветуй','хочу','можно','давай','поговорить','расскажи','привет','спасибо','пока']);
  try{
    if(typeof PLACES!=='undefined'&&Array.isArray(PLACES)){
      PLACES.forEach(p=>{
        String(p.name||'').toLowerCase().replace(/ё/g,'е').split(/[^а-яa-z0-9]+/).forEach(w=>{if(w.length>3)VOCAB.add(w)});
        String(p.area||'').toLowerCase().split(/[^а-яa-z]+/).forEach(w=>{if(w.length>4)VOCAB.add(w)});
        String(p.cat||'').toLowerCase().split(/[^а-яa-z]+/).forEach(w=>{if(w.length>3)VOCAB.add(w)});
      });
    }
  }catch(e){}
  return VOCAB;
}
function fixTypos(s){
  const V=vocab();
  return s.split(' ').map(w=>{
    if(w.length<4||V.has(w)||/\d/.test(w))return w;
    let best=null,bd=3;
    for(const v of V){
      if(Math.abs(v.length-w.length)>2)continue;
      const d=lev(w,v);
      if(d<bd){bd=d;best=v}
      if(bd===1)break;
    }
    return bd<=1&&best?best:w;
  }).join(' ');
}
/* SP2-END */
const NEEDS=[
 [/\b(холодно|мороз|замерз|замерзла|дует|ветер|сыро|дождь|ливень|мокро|слякоть|пасмурно)\b/,{setting:'in',mood:'quiet'},'на улице холодно — ищем под крышей'],
 [/\b(жара|жарко|пекло|душно|солнце печет)\b/,{setting:'in'},'жарко — прячемся в прохладу'],
 [/\b(хорошая погода|тепло|солнечно|не хочется сидеть дома)\b/,{setting:'out'},'погода хорошая — на улицу'],
 [/\b(голоден|голодна|голодный|проголодался|проголодалась|урчит|не ел|не ела|хочу есть|хочется есть)\b/,{activity:'eat'},'хочется есть'],
 [/\b(нет денег|денег нет|без денег|пустой кошелек|на мели|до зарплаты|бедный|бедная)\b/,{budget:0},'бюджет нулевой'],
 [/\b(устал|устала|вымотан|вымотана|нет сил|еле живой|еле живая|измотан)\b/,{mood:'quiet'},'нет сил — тихое место'],
 [/\b(скучно|нечего делать|тоска|не знаю куда|не знаю чего хочу)\b/,{mood:'unusual'},'скучно — нужно необычное'],
 [/\b(праздник|день рождения|др|годовщина|повод|отметить|торжество)\b/,{mood:'unusual',company:'friends'},'есть повод'],
 [/\b(ночь|ночью|поздно|не спится|бессонница|после полуночи)\b/,{open:true,activity:'eat'},'поздно — только открытое'],
 [/\b(утро|утром|с утра|проснулся|проснулась|завтрак)\b/,{activity:'coffee'},'утро — кофе'],
 [/\b(не хочу людей|без людей|без толпы|никого|тишины|хочу тишины|побыть одному|побыть одной)\b/,{mood:'quiet'},'хочется тишины'],
 [/\b(развлечься|впечатлений|чего-то нового|удиви|неожиданное)\b/,{mood:'unusual'},'хочется впечатлений'],
 [/\b(с ноутбуком|поработать|дистанционно|созвон|дедлайн)\b/,{activity:'work',setting:'in'},'нужно поработать'],
 [/\b(ребенок|ребенок скучает|с малышом|с мелкими|детвора)\b/,{company:'kids'},'идём с детьми']
];
const NEG=/\b(не|без|кроме|только не|никакого|никакой|никаких)\s+([а-яa-z]+)/g;
const ACTWORDS={eat:['поесть','еда','кафе','ресторан','бар','ужин','обед','завтрак'],walk:['погулять','прогулка','парк','сквер','набережная'],coffee:['кофе','кофейня'],work:['поработать','ноутбук','коворкинг'],museum:['музей','выставка','галерея'],movie:['кино','фильм'],theater:['театр','спектакль'],park:['парк','сквер'],skating:['каток','коньки']};
function negatives(s){
  const out=[];let m;
  NEG.lastIndex=0;
  while((m=NEG.exec(s))){
    const w=m[2];
    for(const k in ACTWORDS)if(ACTWORDS[k].some(x=>x.indexOf(w)===0||w.indexOf(x)===0))out.push(k);
  }
  return [...new Set(out)];
}
function compare(s,prev){
  const p=prev||{};const out={};let note=null;
  if(/\b(подешевле|дешевле|не так дорого|дороговато|поменьше бюджет|ужать)\b/.test(s)){out.budget=p.budget!=null?Math.max(0,Math.round(p.budget*0.7)):600;note='делаем дешевле'}
  if(/\b(подороже|дороже|бюджет не важен|любой бюджет|деньги не важны|можно дороже)\b/.test(s)){out.budget=null;note='бюджет снимаем'}
  if(/\b(потише|тише|спокойнее|без суеты)\b/.test(s)){out.mood='quiet';note='ищем тише'}
  if(/\b(повеселее|интереснее|необычнее|поярче)\b/.test(s)){out.mood='unusual';note='ищем интереснее'}
  if(/\b(поближе|рядом|недалеко|в шаговой)\b/.test(s)){out.near=true;note='поближе к тебе'}
  if(/\b(подальше|не в центре|не центр)\b/.test(s)){out.district=null;note='не центр'}
  if(/\b(еще|ещё|другие|другое|дальше|покажи еще|покажи ещё)\b/.test(s)){out.more=true}
  if(/\b(под крышей|в помещении|внутри|в тепле)\b/.test(s)){out.setting='in'}
  if(/\b(на улице|свежий воздух|на воздухе)\b/.test(s)){out.setting='out'}
  if(/\b(бесплатно|даром|без денег)\b/.test(s)){out.budget=0}
  return {patch:out,note:note};
}
/* SP3-END */
const QTYPE=[
 [/^(где|в каком месте|куда)\b/,'where'],
 [/^(сколько|почем|по чём|какая цена|во сколько)\b/,'price'],
 [/^(когда|во сколько|до скольки|с скольки)\b/,'time'],
 [/^(как добраться|как доехать|как дойти)\b/,'route'],
 [/^(что|какое|какие)\b/,'what'],
 [/^(почему|зачем|отчего)\b/,'why'],
 [/^(кто|чей)\b/,'who'],
 [/\b(можно ли|разрешено|пустят)\b/,'can']
];
function question(s){for(const [re,k] of QTYPE)if(re.test(s))return k;return /\?$/.test(s)?'yesno':null}
function sentiment(s){
  const bad=/\b(плохо|грустно|устал|устала|бесит|задолбал|задолбала|хреново|паршиво|тоскливо|одиноко|тревожно|страшно|выгорел|выгорела|ненавижу|достало)\b/;
  const good=/\b(кайф|отлично|супер|круто|радостно|счастлив|счастлива|ура|праздник|влюблен|влюблена|получилось|огонь|пушка|топ|имба)\b/;
  if(bad.test(s))return 'low';
  if(good.test(s))return 'high';
  return 'neutral';
}
function slots(s){
  const out={};
  for(const k in ACTWORDS){
    if(ACTWORDS[k].some(w=>new RegExp('(?<![а-яa-z])'+w.slice(0,Math.max(4,w.length-2)),'i').test(s))){out.activity=k;break}
  }
  if(/\b(вдвоем|вдвоём|свидание|с девушкой|с парнем|с женой|с мужем|на двоих)\b/.test(s))out.company='two';
  else if(/\b(с друзьями|с другом|с подругой|компанией|с братвой|с кентами)\b/.test(s))out.company='friends';
  else if(/\b(с детьми|с ребенком|с ребенком|с малышом|с дочкой|с сыном|детворой)\b/.test(s))out.company='kids';
  else if(/\b(один|одна|одному|одной|в соло|сам с собой)\b/.test(s))out.company='solo';
  if(/\b(под крышей|в помещении|внутри|в тепле|не на улице)\b/.test(s))out.setting='in';
  else if(/\b(на улице|на воздухе|на свежем)\b/.test(s))out.setting='out';
  if(/\b(тихо|тише|спокойно|без суеты|без толпы|уютно|потише)\b/.test(s))out.mood='quiet';
  else if(/\b(необычное|необычно|интересное|удиви|впечатлений|движ)\b/.test(s))out.mood='unusual';
  else if(/\b(активно|подвигаться|спорт|пробежка|каток|коньки)\b/.test(s))out.mood='active';
  if(/\b(бесплатно|даром|без денег|на халяву)\b/.test(s))out.budget=0;
  else{
    const m=s.match(/(?:до|не дороже|максимум|бюджет|на)\s*(\d[\d\s]{0,7})\s*(тыс|к|руб|р|₽)?/);
    if(m){let n=parseInt(m[1].replace(/\s/g,''),10);if(/тыс|к/.test(m[2]||''))n*=1000;if(n>0&&n<1000000)out.budget=n}
    else{const bare=s.match(/\b(\d{3,6})\s*(руб|р|₽)/);if(bare)out.budget=parseInt(bare[1],10)}
  }
  if(/\b(открыто сейчас|что открыто|работает сейчас|прямо сейчас|сейчас)\b/.test(s))out.open=true;
  if(/\b(в центре|центр)\b/.test(s))out.district='__center';
  try{
    if(typeof PLACES!=='undefined'&&Array.isArray(PLACES)){
      const areas=[...new Set(PLACES.map(p=>p.area).filter(Boolean))];
      for(const a of areas){
        const stem=a.toLowerCase().replace(/(ский|ной|ный|ая)$/,'');
        if(stem.length>3&&s.indexOf(stem)>=0){out.district=a;break}
      }
    }
  }catch(e){}
  const ex=negatives(s);
  if(ex.length)out.exclusions=ex;
  return out;
}
/* SP4-END */
let LAST={slots:{},text:'',explain:''};
function explain(r){
  const bits=[];
  const A={eat:'поесть',walk:'погулять',coffee:'кофе',work:'поработать',museum:'музей',movie:'кино',theater:'театр',park:'парк',skating:'каток'};
  const C={two:'вдвоём',friends:'с друзьями',kids:'с детьми',solo:'один'};
  const M={quiet:'тихо',unusual:'необычное',active:'активно'};
  if(r.slots.activity)bits.push('занятие: '+(A[r.slots.activity]||r.slots.activity));
  if(r.slots.company)bits.push('компания: '+(C[r.slots.company]||r.slots.company));
  if(r.slots.mood)bits.push('настроение: '+(M[r.slots.mood]||r.slots.mood));
  if(r.slots.setting)bits.push(r.slots.setting==='in'?'под крышей':'на улице');
  if(r.slots.budget===0)bits.push('бесплатно');
  else if(r.slots.budget!=null)bits.push('до '+r.slots.budget+' ₽');
  if(r.slots.district)bits.push('район: '+(r.slots.district==='__center'?'центр':r.slots.district));
  if(r.slots.open)bits.push('открыто сейчас');
  if(r.slots.exclusions&&r.slots.exclusions.length)bits.push('без: '+r.slots.exclusions.map(x=>A[x]||x).join(', '));
  if(r.notes&&r.notes.length)bits.push('догадка: '+r.notes.join('; '));
  return bits.length?bits.join(' · '):'условий не нашёл';
}
function understand(raw,ctx){
  const prev=(ctx&&ctx.slots)||LAST.slots||{};
  let s=debase(raw);
  const laid=layout(s);
  const usedLayout=laid!==s;
  s=laid;
  s=slang(s);
  s=fixTypos(s);
  s=s.replace(/\s+/g,' ').trim();
  const notes=[];
  if(usedLayout)notes.push('похоже, ты писал в другой раскладке — перевёл');
  const cmp=compare(s,prev);
  const found=slots(s);
  for(const [re,patch,note] of NEEDS){
    if(re.test(s)){
      for(const k in patch)if(found[k]===undefined)found[k]=patch[k];
      if(notes.indexOf(note)<0)notes.push(note);
    }
  }
  const merged=Object.assign({},prev,cmp.patch,found);
  if(cmp.patch&&Object.keys(cmp.patch).length&&cmp.note)notes.push(cmp.note);
  const q=question(s);
  const sent=sentiment(s);
  const keys=Object.keys(merged).filter(k=>merged[k]!==null&&merged[k]!==undefined&&k!=='more'&&k!=='near');
  let conf=0;
  conf+=Math.min(0.5,keys.length*0.16);
  if(found.activity)conf+=0.24;
  if(found.budget!==undefined)conf+=0.12;
  if(found.company)conf+=0.1;
  if(notes.length)conf+=0.1;
  if(cmp.patch&&Object.keys(cmp.patch).length)conf+=0.2;
  if(q)conf-=0.12;
  conf=Math.max(0,Math.min(1,conf));
  let clarify=null;
  if(conf<0.34&&!q){
    if(!merged.activity&&!merged.mood)clarify='Чего больше хочется — поесть, погулять, кофе или чего-то необычного?';
    else if(merged.budget===undefined)clarify='По деньгам как — бесплатно, до 500 или не важно?';
    else clarify='Уточни одним словом: занятие или район — и подберу точнее.';
  }
  const r={raw:raw,norm:s,slots:merged,patch:cmp.patch||{},more:!!cmp.patch.more,near:!!cmp.patch.near,
    confidence:conf,clarify:clarify,question:q,sentiment:sent,notes:notes,explain:''};
  r.explain=explain(r);
  LAST={slots:merged,text:raw,explain:r.explain};
  return r;
}
return {understand,debase,slang,layout,fixTypos,lev,last:function(){return LAST},reset:function(){LAST={slots:{},text:'',explain:''}},explain};
})();
/* SP5-END */
