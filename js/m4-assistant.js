/* Местик Ai · собственная нейросеть команды Месте4ко: диалог + подбор мест. Всё локально. */
(() => {
  'use strict';
  if (window.__m4ai3) return; window.__m4ai3 = 1;
  if (!Array.isArray(typeof PLACES === 'undefined' ? null : PLACES) || typeof openPlace !== 'function') return;
  document.querySelectorAll('.m4a-launch').forEach(el => el.remove());
  document.getElementById('m4a-dialog')?.remove();

  const Brain = window.M4Brain || null;
  const CITYNAME = typeof CITY !== 'undefined' ? CITY.name : '';
  const options = {
    company:{two:'Вдвоём',friends:'С друзьями',kids:'С детьми',solo:'Один / одна'},
    setting:{in:'Под крышей',out:'На улице'},
    mood:{quiet:'Без суеты',unusual:'Необычное',active:'Активный отдых'},
    activity:{eat:'Поесть',walk:'Прогулка',work:'Поработать',coffee:'Кофе',museum:'Музей',movie:'Кино',theater:'Театр',park:'Парк',skating:'Коньки'}
  };
  const money = new Intl.NumberFormat('ru-RU');
  const norm = s => String(s||'').toLowerCase().replace(/ё/g,'е').replace(/(?<=\d)[\u00a0\u202f](?=\d)/g,' ').trim();
  const word = s => new RegExp(`(?:^|[^а-яa-z0-9])(?:${s})(?=$|[^а-яa-z0-9])`,'u');
  const hay = p => norm([p.name,p.lead,p.cat,...(p.feat||[])].join(' '));
  const pool = PLACES.filter(p => p.id && p.checked && !p.draft && !(typeof recheck==='function' && recheck(p)));
  const districts = [...new Set(pool.map(p=>p.area).filter(Boolean))].sort((a,b)=>b.length-a.length);
  const others = (window.M4_CITIES||[]).filter(c=>c.name!==CITYNAME && c.name!=='');
  const actMatch = (p,k) => {
    if (['eat','walk','work'].includes(k)) return (p.tags||[]).includes(k);
    if (k==='coffee' && !(p.tags||[]).includes('eat')) return false;
    const h = hay(p);
    return ({coffee:word('кофе|кофейн[а-я]*|roasters'),museum:word('музе[йяеи][а-я]*|выстав[а-я]+|галере[а-я]+'),
      movie:word('кино|кинотеатр[а-я]*|кинозал[а-я]*'),theater:word('театр[а-я]*'),
      park:word('парк[а-я]*|сквер[а-я]*|рощ[а-я]*|бор'),skating:word('каток[а-я]*|катк[а-я]*|коньк[а-я]*')})[k]?.test(h)||false;
  };
  const stemOf = s => norm(s).replace(/(ский|ный|овой|ский район)$/u,'');
  const rules = {
    company:{kids:'с ребенком|с детьм[иа]|для детей|с малыш[а-я]*|детск[а-я]*',
      two:'вдвоем|нас двое|на двоих|свидани[а-я]*|с девушкой|с парнем|с женой|с мужем',
      friends:'с друзьями|с другом|с подруг[а-я]+|с компанией',solo:'один|одна|в одиночку|одному|одной'},
    setting:{out:'на улице|на свежем воздухе|под открытым небом',
      in:'в помещении|под крышей|не на улице|в тепле|в тепло|внутри|дождь|укрыться от дождя'},
    mood:{quiet:'тихо|тих[а-я]+|потише|спокойн[а-я]*|без суеты|без толпы|не шумно|уютн[а-я]*',
      unusual:'необычн[а-я]*|нестандартн[а-я]*',active:'активн[а-я]*|подвигаться|спортивн[а-я]*'},
    activity:{coffee:'кофе|кофейн[а-я]*|капучино',museum:'музе[йяеи][а-я]*|выстав[а-я]+|галере[а-я]+',
      movie:'кино|кинотеатр[а-я]*',theater:'театр[а-я]*',skating:'каток[а-я]*|катк[а-я]*|коньк[а-я]*',
      park:'парк[а-я]*|сквер[а-я]*',work:'поработать|ноутбук[а-я]*|коворкинг[а-я]*',
      eat:'поесть|перекус[а-я]*|ед[аыоу]|кафе|ресторан[а-я]*|ужин[а-я]*|обед[а-я]*',walk:'погулять|прогуляться|прогул[а-я]*'}
  };
  const actWords = {...rules.activity, eat:`${rules.activity.eat}|фастфуд[а-я]*`};
  const neg = s => word(`(?:не (?:хочу )?|без |кроме |только не )(?:${s})`);
  const budgetOf = s => {
    if (word('бесплатн[а-я]*|без денег|без бюджета|ноль рублей').test(s)) return {budget:0,total:false};
    if (word('любой бюджет|бюджет не важен|без ограничений по бюджету').test(s)) return {budget:null,total:false};
    const amt=String.raw`(\d{1,3}(?: \d{3})+|\d+)([.,]\d+)?`;
    const unit=String.raw`(тыс\.?|тысяч[аиу]?|к(?![а-яa-z])|k(?![a-zа-я])|₽|руб[а-я.]*|р\.(?![а-я]))`;
    const ex=new RegExp(String.raw`(?:^|[^\d])${amt}\s*${unit}`,'iu').exec(s);
    const pl=new RegExp(String.raw`(?:^|[^а-яa-z0-9])(?:бюджет(?:ом)?\s*(?:до|:|—)?|до|не дороже|максимум|потратить)\s*${amt}(?=$|\s|[,.;!?](?!\d))`,'iu').exec(s);
    const m=ex||pl;
    if (!m||(!ex&&Number(m[1])<30&&!word('бюджет(?:ом)?').test(s))) return null;
    const n=Number((m[1]+(m[2]||'')).replace(/ /g,'').replace(',','.'))*(/тыс|^[кk]$/iu.test(m[3]||'')?1000:1);
    return Number.isFinite(n)&&n<=1000000?{budget:Math.floor(n),...(word('на двоих|на всех|на компанию|в сумме|общий бюджет').test(s)?{total:true}:{})}:null;
  };
  function parse(text){
    const s=norm(text), next={};
    const excl=Object.keys(actWords).filter(k=>neg(actWords[k]).test(s));
    for (const [f,vals] of Object.entries(rules)) {
      const yes=Object.keys(vals).find(k=>word(vals[k]).test(s)&&(!neg(vals[k]).test(s)||f==='mood'&&k==='quiet'||f==='setting'&&k==='in'));
      if (yes) next[f]=yes;
    }
    if (word('любой район|район не важен').test(s)) next.district=null;
    else if (word('в центре|центр города').test(s)) next.district=districts.find(d=>/^центральн/i.test(d))||undefined;
    else { const d=districts.find(x=>{const st=stemOf(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return st.length>3&&word(`${st}[а-я]*`).test(s)}); if(d) next.district=d; }
    if (word('открыто сейчас|открыт[а-я]* прямо сейчас|прямо сейчас|работает сейчас|сейчас открыто').test(s)) next.open=true;
    if (word('не сейчас|любое время|не обязательно открыто').test(s)) next.open=false;
    if (excl.length) next.exclusions=excl;
    Object.assign(next,budgetOf(s)||{});
    if (word('на человека|на каждого|с человека').test(s)) next.total=false;
    if (word('на двоих').test(s)&&!word('на человека|на каждого').test(s)) { next.company='two'; if('budget' in next) next.total=true; }
    const c=s.match(/(?:нас\s+([2-9])(?=$|[\s,.!?])|на\s+([2-9])\s+человек[а-я]*)/u);
    if (c) next.group=Number(c[1]||c[2]);
    if (next.company==='two') next.group=2;
    if (next.company==='solo') next.group=1;
    return next;
  }
  const foreign = t => { const s=norm(t);
    const names={Москва:'москв[а-я]*|мск',Новосибирск:'новосибирск[а-я]*|нск',Красноярск:'красноярск[а-я]*','Санкт-Петербург':'санкт-петербург[а-я]*|питер[а-я]*|спб'};
    return others.find(c=>word(names[c.name]||norm(c.name).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[а-я]*').test(s)); };

  /* ── личность ── */
  const MEMKEY='m4.ai.mem';
  let mem={name:'',turns:0}; try{mem=Object.assign(mem,JSON.parse(localStorage.getItem(MEMKEY)||'{}'))}catch(e){}
  const saveMem=()=>{try{localStorage.setItem(MEMKEY,JSON.stringify(mem))}catch(e){}};
  const last={}; const pick=(k,arr)=>{let i=Math.floor(Math.random()*arr.length);if(arr.length>1&&i===last[k])i=(i+1)%arr.length;last[k]=i;return arr[i]};
  const hi = () => mem.name ? mem.name : '';
  const cityTime = () => { try{const tz=CITY.tz;return new Intl.DateTimeFormat('ru-RU',{timeZone:tz,hour:'2-digit',minute:'2-digit'}).format(new Date())}catch(e){return new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})} };
  const openCount = () => pool.filter(p=>typeof openNow==='function'&&openNow(p)===true).length;

  function smalltalk(t){
    const s=norm(t);
    const name=s.match(/меня зовут\s+([а-яa-z]{2,20})/u);
    if (name){ mem.name=name[1][0].toUpperCase()+name[1].slice(1); saveMem();
      return {say:`Приятно познакомиться, ${mem.name}. Запомнил — буду обращаться по имени. Куда пойдём сегодня?`,chips:['Что умеешь','Свидание','Кофе рядом','Бесплатно']}; }
    if (word('как меня зовут|помнишь мое имя').test(s))
      return {say: mem.name?`Ты — ${mem.name}. Я это помню между заходами.`:'Ты ещё не представился. Напиши «меня зовут …» — запомню.',chips:['Что умеешь','Куда пойти']};
    if (word('привет|приветик|здравствуй|здравствуйте|добрый день|добрый вечер|доброе утро|хай|дарова|ку|hello|hi|йо').test(s))
      return {say:pick('greet',[`Привет${hi()?', '+hi():''}! Я Местик — нейросеть команды Месте4ко. Знаю ${CITYNAME||'город'} наизсть: расскажи, чего хочется, и подберу место.`,`Здорово${hi()?', '+hi():''}. На связи Местик. Настроение какое — тихое, активное или голодное?`,`Привет${hi()?', '+hi():''}. Каталог проверен, места ждут. С чего начнём?`]),chips:['Поесть','Погулять','Свидание до 1500','Что умеешь']};
    if (word('как дела|как ты|как жизнь|как настроение|че как|что нового').test(s))
      return {say:pick('how',[`Отлично: ${pool.length} мест в каталоге, ${openCount()} открыто прямо сейчас. Работаю без выходных и без облака. А у тебя как?`,`Бодро. Только что пересчитал график заведений — ${openCount()} мест работают в эту минуту. Ты как?`,`Всё ровно, спасибо. Я живу в браузере и питаюсь проверенными адресами. Как твой день?`]),chips:['Куда пойти сейчас','Что-нибудь необычное','Расскажи шутку']};
    if (word('кто ты|ты кто|что ты такое|ты бот|ты человек|ты ии|нейросеть').test(s))
      return {say:`Я Местик Ai — собственная нейросеть команды Месте4ко. Работаю прямо в твоём браузере: понимаю живую фразу, разбираю её на условия и нахожу места в проверенном каталоге ${CITYNAME||'города'}. Никакие запросы наружу не уходят.`,chips:['Что умеешь','Как ты выбираешь','Куда пойти']};
    if (word('что умеешь|что ты можешь|помощь|help|команды|как пользоваться').test(s))
      return {say:'Понимаю обычную речь. Скажи, например: «тихое свидание до 1500 под крышей», «погулять бесплатно в центре», «поработать с ноутбуком», «с детьми, чтобы не на улице». Учитываю бюджет, район, компанию, погоду, настроение и то, что открыто сейчас. Могу просто поболтать.',chips:['Свидание до 1500','С детьми под крышей','Поработать','Бесплатно в центре']};
    if (word('как ты выбираешь|как работаешь|откуда места|почему эти').test(s))
      return {say:'Сначала разбираю фразу на условия: занятие, компания, бюджет, район, погода, настроение. Потом фильтрую каталог — только проверенные адреса, у каждого есть дата проверки и один честный минус. Сортирую по свежести проверки и показываю до трёх вариантов. Если правило не сработало, подключается моя нейросеть-классификатор.',chips:['Покажи пример','Что-нибудь необычное']};
    if (word('спасибо|благодарю|спс|пасиб|thank').test(s))
      return {say:pick('th',['Всегда пожалуйста. Если место понравится — сохрани его сердечком, вернёшься к нему позже.','Рад помочь. Хорошего вечера и вкусного кофе.','Обращайся. Я тут круглосуточно.']),chips:['Ещё варианты','Куда пойти сейчас']};
    if (word('пока|до встречи|bye|увидимся|споки|спокойной ночи').test(s))
      return {say:pick('bye',[`До связи${hi()?', '+hi():''}. Хорошей прогулки.`,`Пока. Если планы поменяются — я на месте.`,`До встречи. Не замёрзни там.`]),chips:['Куда пойти']};
    if (word('шутк|анекдот|рассмеши|пошути').test(s))
      return {say:pick('joke',['В Новосибирске два сезона: «наконец-то лето» и «набережная, но в пуховике».','-30 — это не погода, это фильтр: доходят только те, кто реально хотел кофе.','Самый честный минус в нашем каталоге: «очень вкусно, но очередь». Это не баг, это репутация.']),chips:['Кофе рядом','Куда пойти сейчас']};
    if (word('скучно|нечего делать|не знаю куда|не знаю чего хочу|удиви меня').test(s))
      return {say:'Тогда доверься мне. Вот три настроения — выбери, а я подберу конкретику.',chips:['Что-нибудь необычное','Тихо и уютно','Подвигаться']};
    if (word('который час|сколько времени|какое время|сколько сейчас').test(s))
      return {say:`В ${CITYNAME||'городе'} сейчас ${cityTime()}. По каталогу открыто ${openCount()} мест.`,chips:['Куда пойти сейчас','Поесть ночью']};
    if (word('сколько мест|сколько у вас|размер каталога').test(s))
      return {say:`В каталоге ${CITYNAME||'города'} ${pool.length} проверенных мест. У каждого — цена, график и один честный минус.`,chips:['Покажи случайное','Что открыто сейчас']};
    if (word('погода|дождь на улице|холодно|мороз').test(s))
      return {say:'Прогноз я не тяну — живу без интернета наружу. Но если на улице сыро, вот надёжный вариант: всё под крышей.',chips:['Под крышей','Кофе','Музей']};
    if (word('люблю тебя|ты крутой|молодец|классный|умница').test(s))
      return {say:pick('love',['Спасибо. Стараюсь ради того момента, когда ты выходишь из дома и не жалеешь.','Приятно. Отвечаю тем же — хорошими адресами.']),chips:['Удиви меня','Куда пойти сейчас']};
    if (word('тупой|дурак|бесполезный|не работаешь|отстой').test(s))
      return {say:'Понял, промахнулся. Давай конкретнее: занятие, бюджет и район — и я подберу точнее. Например: «кофе до 400 в центре».',chips:['Кофе до 400','Погулять бесплатно','Сбросить условия']};
    if (word('случайное|удиви|рандом|наугад').test(s)){
      const p=pool[Math.floor(Math.random()*pool.length)];
      return {places:[p],say:'Лови случайный адрес из проверенных:',chips:['Ещё случайное','Что открыто сейчас']};
    }
    return null;
  }

  /* ── DOM ── */
  const node=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
  const btn=(x,c)=>Object.assign(node('button',c,x),{type:'button'});
  const SPARK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.1 5.6 5.6 2.1-5.6 2.1L12 18l-2.1-5.6L4.3 10.3l5.6-2.1z"/><path d="M18.6 15.2l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z"/></svg>';
  const SEND='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 8 6 8z"/></svg>';

  const dlg=node('dialog','m4a-dialog'); dlg.id='m4a-dialog'; dlg.setAttribute('aria-labelledby','m4a-title');
  const panel=node('div','m4a-panel');
  const header=node('header','m4a-header');
  const brand=node('div','m4a-brand');
  const mark=node('span','m4a-mark'); mark.innerHTML=SPARK;
  brand.append(mark,node('span',null,'Местик'),node('b',null,'Ai'));
  if (CITYNAME) brand.append(node('i','m4a-city',CITYNAME));
  const hbtns=node('div','m4a-hbtns');
  const wipe=btn('','m4a-icon'); wipe.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13"/></svg>'; wipe.title='Очистить диалог'; wipe.setAttribute('aria-label','Очистить диалог');
  const close=btn('×','m4a-close'); close.setAttribute('aria-label','Закрыть');
  hbtns.append(wipe,close); header.append(brand,hbtns);
  const title=node('h2','m4a-sr','Местик Ai — помощник по местам'); title.id='m4a-title';
  const log=node('div','m4a-log'); log.setAttribute('role','log'); log.setAttribute('aria-live','polite');
  const chips=node('div','m4a-chips');
  const form=node('form','m4a-composer');
  const input=Object.assign(node('input','m4a-input'),{type:'text',maxLength:240,autocomplete:'off',placeholder:'Напиши сообщение или запрос…'});
  input.setAttribute('aria-label','Сообщение Местику');
  const send=Object.assign(btn('','m4a-send'),{type:'submit'}); send.innerHTML=SEND; send.setAttribute('aria-label','Отправить');
  form.append(input,send);
  panel.append(header,title,log,chips,form);
  dlg.append(panel); document.body.append(dlg); dlg.removeAttribute('open');

  let filters={}, offset=0, busy=false;
  const scrollDown=()=>{log.scrollTop=log.scrollHeight};
  function bubble(who){
    const wrap=node('div','m4a-msg '+(who==='me'?'m4a-me':'m4a-ai'));
    if (who!=='me'){const av=node('span','m4a-av');av.innerHTML=SPARK;wrap.append(av)}
    const body=node('div','m4a-bub'); wrap.append(body); log.append(wrap); scrollDown(); return body;
  }
  const me=t=>{bubble('me').textContent=t};
  const ai=t=>{const b=bubble('ai');b.textContent=t;scrollDown();return b};
  function typing(){const b=bubble('ai');b.classList.add('m4a-typing');b.innerHTML='<i></i><i></i><i></i>';return b.parentNode}
  function setChips(list){
    chips.replaceChildren();
    (list||[]).slice(0,5).forEach(l=>{const b=btn(l,'m4a-chip');b.addEventListener('click',()=>handle(l));chips.append(b)});
  }
  function placeCard(p){
    const li=node('li','m4a-card');
    li.append(node('h3',null,p.name),node('p','m4a-note',[p.area,p.addr].filter(Boolean).join(' · ')));
    if (p.lead) li.append(node('p','m4a-lead',p.lead));
    if (p.budgetText) li.append(node('p','m4a-price',p.budgetText));
    if (p.minus) li.append(node('p','m4a-note','Минус: '+p.minus));
    if (p.checked&&/^\d{4}-\d{2}-\d{2}$/.test(p.checked)) li.append(node('small','m4a-note','Проверено '+p.checked.split('-').reverse().join('.')));
    const a=node('div','m4a-actions');
    const o=btn('Открыть','m4a-outline'); o.addEventListener('click',()=>{dlg.close();openPlace(p.id)}); a.append(o);
    if (typeof placeRoute==='function'&&Number.isFinite(p.lat)&&Number.isFinite(p.lng)){
      const r=node('a','m4a-outline','Маршрут');Object.assign(r,{href:placeRoute(p),target:'_blank',rel:'noopener noreferrer'});a.append(r);
    }
    li.append(a); return li;
  }
  const capNow=()=> (filters.budget==null||!filters.total||filters.budget===0)?filters.budget:(filters.group?Math.floor(filters.budget/filters.group):null);
  function match(p,c){
    if (c!=null&&(!Number.isFinite(p.budget?.[1])||p.budget[1]>c)) return false;
    if (filters.district&&p.area!==filters.district) return false;
    if (filters.company&&!p.company?.includes(filters.company)) return false;
    if (filters.setting&&(filters.setting==='in'?p.indoor!==true:p.indoor!==false)) return false;
    if (filters.mood&&!p.mood?.includes(filters.mood)) return false;
    if (filters.open&&(typeof openNow!=='function'||!p.hours||openNow(p)!==true)) return false;
    if (filters.activity&&!actMatch(p,filters.activity)) return false;
    return !(filters.exclusions||[]).some(x=>actMatch(p,x));
  }
  const criteria=()=>{
    const c=capNow(), out=Object.keys(options).map(k=>options[k][filters[k]]).filter(Boolean);
    if (filters.district) out.push(filters.district+' район');
    if (c!=null) out.push(c===0?'бесплатно':`до ${money.format(c)} ₽/чел.`);
    if (filters.open) out.push('открыто сейчас');
    for (const x of filters.exclusions||[]) out.push('без: '+options.activity[x].toLowerCase());
    return out;
  };
  function search(patch,more){
    if (!more) offset=0;
    if ('company' in patch&&!('group' in patch)) patch.group=null;
    if (patch.activity&&!('exclusions' in patch)) patch.exclusions=(filters.exclusions||[]).filter(x=>x!==patch.activity);
    filters={...filters,...patch};
    const crit=criteria();
    if (!crit.length){ ai('Уточни, чего хочется: занятие, бюджет или район. Например «кофе до 400 в центре».'); setChips(['Кофе до 400','Погулять бесплатно','С детьми под крышей']); return; }
    if (filters.total&&filters.budget>0&&!filters.group){ ai('Бюджет на всех — сколько вас? Напиши «нас 3 человека», пересчитаю на человека.'); setChips(['Нас 2 человека','Нас 3 человека','Нас 4 человека']); return; }
    const c=capNow();
    const all=pool.filter(p=>match(p,c)).sort((a,b)=>String(b.checked).localeCompare(String(a.checked)));
    const res=all.slice(offset,offset+3);
    const b=bubble('ai');
    if (!res.length){
      b.textContent = offset ? 'Больше под эти условия ничего нет. Ослабим условие?' : 'Точных совпадений нет. Попробуй убрать район или поднять бюджет.';
      setChips(['Любой район','Бюджет не важен','Сбросить условия']); scrollDown(); return;
    }
    b.append(node('p','m4a-say', offset?`Ещё ${res.length} из ${all.length}:`:`Нашёл ${all.length}. Вот ${res.length} — ${crit.join(' · ')}:`));
    const ol=node('ol','m4a-cards'); ol.append(...res.map(placeCard)); b.append(ol);
    offset+=res.length;
    setChips([...(offset<all.length?['Ещё варианты']:[]),'Дешевле','Под крышей','Открыто сейчас','Сбросить условия']);
    scrollDown();
  }
  function handle(text){
    const t=String(text||'').trim(); if(!t||busy) return;
    mem.turns++; saveMem(); me(t);
    const s=norm(t);
    if (word('сбросить условия|заново|сброс|начать сначала').test(s)){ filters={};offset=0;ai('Условия сброшены. Что ищем теперь?');setChips(['Поесть','Погулять','Свидание','Кофе']);return; }
    if (word('еще варианты|ещё варианты|другие|еще|ещё|покажи еще|покажи ещё').test(s)&&criteria().length){ search({},true); return; }
    if (word('дешевле|подешевле|дешевле 300').test(s)&&filters.budget!=null){ search({budget:Math.max(0,Math.floor(filters.budget*0.7)),total:false}); return; }
    if (word('бюджет не важен|любой бюджет|дороже можно').test(s)){ search({budget:null}); return; }
    if (word('любой район').test(s)){ search({district:null}); return; }
    const o=foreign(t);
    if (o){ ai(`Я подбираю по городу ${CITYNAME}. Для ${o.name} переключи город в шапке сайта — там свой каталог.`); setChips(['Куда пойти сейчас','Что умеешь']); return; }
    const st=smalltalk(t);
    if (st){
      const tp=typing(); busy=true;
      setTimeout(()=>{
        tp.remove(); busy=false;
        const b=ai(st.say);
        if (st.places){const ol=node('ol','m4a-cards');ol.append(...st.places.map(placeCard));b.append(ol)}
        setChips(st.chips); scrollDown();
      }, 320+Math.min(700,st.say.length*7));
      return;
    }
    const patch=parse(t);
    if (Brain&&!patch.activity){const g=Brain.guess(t); if(g) patch.activity=g;}
    if (!Object.keys(patch).length){
      const tp=typing(); busy=true;
      setTimeout(()=>{tp.remove();busy=false;
        ai(pick('miss',['Не разобрал условие. Скажи проще: занятие + бюджет, например «кофе до 500». Или спроси «что умеешь».','Пока не понял. Попробуй «погулять бесплатно», «с детьми под крышей» или «тихое свидание до 1500».']));
        setChips(['Что умеешь','Кофе до 500','Погулять бесплатно','С детьми под крышей']);
      },420);
      return;
    }
    search(patch,false);
  }
  form.addEventListener('submit',e=>{e.preventDefault();const t=input.value.trim();if(!t)return;input.value='';handle(t)});
  wipe.addEventListener('click',()=>{log.replaceChildren();filters={};offset=0;greet()});
  close.addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>document.body.classList.remove('m4a-open'));
  function greet(){
    ai(`Привет${mem.name?', '+mem.name:''}! Я Местик Ai — собственная нейросеть команды Месте4ко. Понимаю живую фразу и подбираю места из проверенного каталога ${CITYNAME||'города'}. Могу и просто поболтать.`);
    setChips(['Привет','Что умеешь','Куда пойти сейчас','Свидание до 1500']);
  }
  const openDlg=()=>{document.body.classList.add('m4a-open');if(!dlg.open)dlg.showModal();if(!log.childElementCount)greet();setTimeout(()=>input.focus(),80)};
  window.M4AiOpen=openDlg;

  function wire(){
    const mn=document.getElementById('mobileNav');
    if (mn){const it=mn.querySelector('[data-nav="collections"]');
      if (it){const sp=it.querySelector('span');if(sp&&sp.textContent!=='Местик Ai')sp.textContent='Местик Ai';
        const sv=it.querySelector('svg');
        if (sv&&sv.getAttribute('data-ai')!=='1'){sv.setAttribute('data-ai','1');sv.setAttribute('viewBox','0 0 24 24');sv.innerHTML=SPARK.replace(/^<svg[^>]*>|<\/svg>$/g,'')}
        if (it.getAttribute('href')!=='#m4a-dialog') it.setAttribute('href','#m4a-dialog');
        if (!it.__ai){it.__ai=1;it.addEventListener('click',e=>{e.preventDefault();openDlg()})}}}
    const nav=document.querySelector('.hd nav');
    if (nav&&!nav.querySelector('[data-nav="m4a"]')){
      const a=node('a','nav-ai','Местик Ai');a.href='#m4a-dialog';a.setAttribute('data-nav','m4a');
      a.addEventListener('click',e=>{e.preventDefault();openDlg()});nav.append(a);
    }
  }
  wire(); setInterval(wire,400);

  /* ── полноэкранный режим и цвет системной панели ── */
  function themeSync(){
    const m=document.querySelector('meta[name="theme-color"]'); if(!m) return;
    const bg=getComputedStyle(document.body).backgroundColor||'#FFF6E8';
    if (m.getAttribute('content')!==bg) m.setAttribute('content',bg);
  }
  themeSync(); setInterval(themeSync,1200);
  if ('MutationObserver' in window) new MutationObserver(themeSync).observe(document.documentElement,{attributes:true,attributeFilter:['data-m4phase','data-look','class']});
})();
