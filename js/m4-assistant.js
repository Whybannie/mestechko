/* Местик Ai · собственная нейросеть команды Месте4ко. Вход — из панелей навигации. */
(() => {
  'use strict';
  if (window.__m4ai2) return; window.__m4ai2 = 1;
  if (!Array.isArray(typeof PLACES === 'undefined' ? null : PLACES) || typeof openPlace !== 'function') return;
  document.querySelectorAll('.m4a-launch').forEach(el => el.remove());
  if (document.getElementById('m4a-dialog')) return;

  const Brain = window.M4Brain || null;
  const options = {
    company: { two:'Вдвоём', friends:'С друзьями', kids:'С детьми', solo:'Один / одна' },
    setting: { in:'Под крышей', out:'На улице' },
    mood: { quiet:'Без суеты', unusual:'Необычное', active:'Активный отдых' },
    activity: { eat:'Поесть', walk:'Прогулка', work:'Поработать', coffee:'Кофе / кофейня',
      museum:'Музей / выставка', movie:'Кино', theater:'Театр', park:'Парк / сквер', skating:'Коньки' }
  };
  const money = new Intl.NumberFormat('ru-RU');
  const norm = s => String(s||'').toLowerCase().replace(/ё/g,'е').replace(/(?<=\d)[\u00a0\u202f](?=\d)/g,' ').trim();
  const word = s => new RegExp(`(?:^|[^а-яa-z0-9])(?:${s})(?=$|[^а-яa-z0-9])`,'u');
  const city = typeof CITY !== 'undefined' ? CITY.name : '';
  const hay = p => norm([p.name,p.lead,p.cat,...(p.feat||[])].join(' '));
  const places = PLACES.filter(p => p.id && p.checked && !p.draft && !(typeof recheck==='function' && recheck(p)));
  const districts = [...new Set(places.map(p=>p.area).filter(Boolean))].sort((a,b)=>b.length-a.length);
  const others = (window.M4_CITIES||[]).filter(c=>c.name!==city && c.name!=='');
  const actMatch = (p,k) => {
    if (['eat','walk','work'].includes(k)) return (p.tags||[]).includes(k);
    if (k==='coffee' && !(p.tags||[]).includes('eat')) return false;
    const h = hay(p);
    return ({ coffee:word('кофе|кофейн[а-я]*|roasters'), museum:word('музе[йяеи][а-я]*|выстав[а-я]+|галере[а-я]+'),
      movie:word('кино|кинотеатр[а-я]*|кинозал[а-я]*'), theater:word('театр[а-я]*'),
      park:word('парк[а-я]*|сквер[а-я]*|рощ[а-я]*|бор'), skating:word('каток[а-я]*|катк[а-я]*|коньк[а-я]*') })[k]?.test(h) || false;
  };
  const stem = s => norm(s).replace(/(ский|ный|овой|ский район)$/u,'');
  const rules = {
    company:{ kids:'с ребенком|с детьм[иа]|для детей|с малыш[а-я]*|детск[а-я]*',
      two:'вдвоем|нас двое|на двоих|свидани[а-я]*|с девушкой|с парнем|с женой|с мужем',
      friends:'с друзьями|с другом|с подруг[а-я]+|с компанией', solo:'один|одна|в одиночку|одному|одной' },
    setting:{ out:'на улице|на свежем воздухе|под открытым небом',
      in:'в помещении|под крышей|не на улице|в тепле|в тепло|внутри|дождь|укрыться от дождя' },
    mood:{ quiet:'тихо|тих[а-я]+|потише|спокойн[а-я]*|без суеты|без толпы|не шумно|уютн[а-я]*',
      unusual:'необычн[а-я]*|нестандартн[а-я]*', active:'активн[а-я]*|подвигаться|спортивн[а-я]*' },
    activity:{ coffee:'кофе|кофейн[а-я]*|капучино', museum:'музе[йяеи][а-я]*|выстав[а-я]+|галере[а-я]+',
      movie:'кино|кинотеатр[а-я]*', theater:'театр[а-я]*', skating:'каток[а-я]*|катк[а-я]*|коньк[а-я]*',
      park:'парк[а-я]*|сквер[а-я]*', work:'поработать|ноутбук[а-я]*|коворкинг[а-я]*',
      eat:'поесть|перекус[а-я]*|ед[аыоу]|кафе|ресторан[а-я]*|ужин[а-я]*|обед[а-я]*', walk:'погулять|прогуляться|прогул[а-я]*' }
  };
  const actWords = { ...rules.activity, eat:`${rules.activity.eat}|фастфуд[а-я]*` };
  const neg = s => word(`(?:не (?:хочу )?|без |кроме |только не )(?:${s})`);
  const budgetOf = s => {
    if (word('бесплатн[а-я]*|без денег|без бюджета|ноль рублей').test(s)) return {budget:0,total:false};
    if (word('любой бюджет|бюджет не важен|без ограничений по бюджету').test(s)) return {budget:null,total:false};
    const amt = String.raw`(\d{1,3}(?: \d{3})+|\d+)([.,]\d+)?`;
    const unit = String.raw`(тыс\.?|тысяч[аиу]?|к(?![а-яa-z])|k(?![a-zа-я])|₽|руб[а-я.]*|р\.(?![а-я]))`;
    const ex = new RegExp(String.raw`(?:^|[^\d])${amt}\s*${unit}`,'iu').exec(s);
    const pl = new RegExp(String.raw`(?:^|[^а-яa-z0-9])(?:бюджет(?:ом)?\s*(?:до|:|—)?|до|не дороже|максимум|потратить)\s*${amt}(?=$|\s|[,.;!?](?!\d))`,'iu').exec(s);
    const m = ex||pl;
    if (!m || (!ex && Number(m[1])<30 && !word('бюджет(?:ом)?').test(s))) return null;
    const n = Number((m[1]+(m[2]||'')).replace(/ /g,'').replace(',','.')) * (/тыс|^[кk]$/iu.test(m[3]||'')?1000:1);
    return Number.isFinite(n) && n<=1000000 ? {budget:Math.floor(n), ...(word('на двоих|на всех|на компанию|в сумме|общий бюджет').test(s)?{total:true}:{})} : null;
  };
  function parse(text){
    const s = norm(text), next = {};
    const excl = Object.keys(actWords).filter(k=>neg(actWords[k]).test(s));
    for (const [f,vals] of Object.entries(rules)) {
      const yes = Object.keys(vals).find(k=>word(vals[k]).test(s) &&
        (!neg(vals[k]).test(s) || f==='mood'&&k==='quiet' || f==='setting'&&k==='in'));
      if (yes) next[f]=yes;
    }
    if (word('любой район|район не важен').test(s)) next.district=null;
    else if (word('в центре|центр города').test(s)) next.district = districts.find(d=>/^центральн/i.test(d))||undefined;
    else {
      const d = districts.find(x=>{const st=stem(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return st.length>3 && word(`${st}[а-я]*`).test(s)});
      if (d) next.district=d;
    }
    if (word('открыто сейчас|открыт[а-я]* прямо сейчас|прямо сейчас|работает сейчас|сейчас открыто|сейчас').test(s)) next.open=true;
    if (word('не сейчас|любое время|не обязательно открыто').test(s)) next.open=false;
    for (const [f,r] of Object.entries({company:'с кем угодно|компания не важна',setting:'неважно где|и на улице и внутри|любая погода',
      mood:'любое настроение',activity:'любое занятие|без разницы что делать'})) if (word(r).test(s)) next[f]=null;
    if (excl.length) next.exclusions=excl;
    if (word('ограничений по типу нет').test(s)) next.exclusions=[];
    Object.assign(next, budgetOf(s)||{});
    if (word('на человека|на каждого|с человека').test(s)) next.total=false;
    if (word('на двоих').test(s) && !word('на человека|на каждого|с человека').test(s)) { next.company='two'; if ('budget' in next) next.total=true; }
    const c = s.match(/(?:нас\s+([2-9])(?=$|[\s,.!?])|на\s+([2-9])\s+человек[а-я]*)/u);
    if (c) next.group=Number(c[1]||c[2]);
    if (next.company==='two') next.group=2;
    if (next.company==='solo') next.group=1;
    if (next.company==='friends'||next.company==='kids') next.group ??= null;
    return next;
  }
  function foreign(text){
    const s = norm(text);
    const names = {Москва:'москв[а-я]*|мск',Новосибирск:'новосибирск[а-я]*|нск',Красноярск:'красноярск[а-я]*','Санкт-Петербург':'санкт-петербург[а-я]*|питер[а-я]*|спб'};
    return others.find(c=>word(names[c.name]||norm(c.name).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[а-я]*').test(s));
  }
  const node=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
  const btn=(x,c)=>Object.assign(node('button',c,x),{type:'button'});
  const SPARK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.1 5.6 5.6 2.1-5.6 2.1L12 18l-2.1-5.6L4.3 10.3l5.6-2.1z"/><path d="M18.6 15.2l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z"/></svg>';

  const dlg=node('dialog','m4a-dialog'); dlg.id='m4a-dialog'; dlg.setAttribute('aria-labelledby','m4a-title');
  const panel=node('div','m4a-panel');
  const header=node('header','m4a-header');
  const brand=node('div','m4a-brand');
  const mark=node('span','m4a-mark'); mark.innerHTML=SPARK;
  brand.append(mark, node('span',null,'Местик'), node('b',null,'Ai'));
  if (city) brand.append(node('i','m4a-city',city));
  const close=btn('×','m4a-close'); close.setAttribute('aria-label','Закрыть');
  header.append(brand,close);
  const title=node('h2',null,'Спроси своими словами'); title.id='m4a-title';
  const intro=node('p','m4a-intro','Собственная нейросеть команды Месте4ко понимает живую фразу и подбирает места из проверенного каталога города — с ценой, графиком и честным минусом.');
  const chips=node('div','m4a-chips');
  const form=node('form','m4a-form');
  const input=Object.assign(node('input','m4a-input'),{type:'text',maxLength:240,required:true,autocomplete:'off',placeholder:'Например: тихое свидание до 1 500 ₽ под крышей'});
  input.setAttribute('aria-label','Что ищем?');
  const submit=Object.assign(btn('Подобрать','m4a-primary'),{type:'submit'});
  form.append(input,submit);
  const tools=node('div','m4a-tools');
  const restart=btn('Сбросить условия','m4a-reset'); restart.hidden=true;
  tools.append(node('span','m4a-badge','Нейросеть Месте4ко'),restart);
  const status=node('p','m4a-status'); status.setAttribute('role','status');
  const detail=node('p','m4a-note');
  const cards=node('ol','m4a-cards');
  panel.append(header,title,intro,chips,form,tools,status,detail,cards);
  dlg.append(panel); document.body.append(dlg);

  let filters={}, lastQuery='';
  const update=p=>{
    if ('company' in p && !('group' in p)) p.group=null;
    if (p.activity && !('exclusions' in p)) p.exclusions=(filters.exclusions||[]).filter(x=>x!==p.activity);
    if (p.exclusions?.includes(filters.activity) && !p.activity) p.activity=null;
    filters={...filters,...p};
  };
  const cap=()=> (filters.budget==null||!filters.total||filters.budget===0) ? filters.budget : (filters.group?Math.floor(filters.budget/filters.group):null);
  function match(p,c){
    if (p.draft||(typeof recheck==='function'&&recheck(p))) return false;
    if (c!=null && (!Number.isFinite(p.budget?.[1])||p.budget[1]>c)) return false;
    if (filters.district && p.area!==filters.district) return false;
    if (filters.company && !p.company?.includes(filters.company)) return false;
    if (filters.setting && (filters.setting==='in'?p.indoor!==true:p.indoor!==false)) return false;
    if (filters.mood && !p.mood?.includes(filters.mood)) return false;
    if (filters.open && (typeof openNow!=='function'||!p.hours||openNow(p)!==true)) return false;
    if (filters.activity && !actMatch(p,filters.activity)) return false;
    return !(filters.exclusions||[]).some(x=>actMatch(p,x));
  }
  function card(p){
    const li=node('li','m4a-card');
    li.append(node('h3',null,p.name), node('p','m4a-note',[p.area,p.addr].filter(Boolean).join(' · ')));
    if (p.lead) li.append(node('p',null,p.lead));
    if (p.budgetText) li.append(node('p','m4a-price',p.budgetText));
    if (p.minus) li.append(node('p','m4a-note','Имей в виду: '+p.minus));
    if (p.checked && /^\d{4}-\d{2}-\d{2}$/.test(p.checked)) li.append(node('small','m4a-note','Проверено '+p.checked.split('-').reverse().join('.')));
    const a=node('div','m4a-actions');
    const open=btn('Открыть карточку','m4a-outline');
    open.addEventListener('click',()=>{dlg.close();openPlace(p.id)});
    a.append(open);
    if (typeof placeRoute==='function' && Number.isFinite(p.lat) && Number.isFinite(p.lng)) {
      const r=node('a','m4a-outline','Маршрут'); Object.assign(r,{href:placeRoute(p),target:'_blank',rel:'noopener noreferrer'}); a.append(r);
    }
    li.append(a); return li;
  }
  function show(mode){
    cards.replaceChildren();
    const c=cap(), crit=Object.keys(options).map(k=>options[k][filters[k]]).filter(Boolean);
    if (filters.district) crit.push(filters.district+' район');
    if (c!=null) crit.push(c===0?'Бесплатный вход':`До ${money.format(c)} ₽ / чел.`);
    if (filters.open) crit.push('Открыто сейчас по графику');
    for (const x of filters.exclusions||[]) crit.push('Без: '+options.activity[x].toLowerCase());
    detail.textContent=[mode==='brain'?'Нейросеть + каталог':'Подбор по каталогу',...crit].join(' · ');
    restart.hidden=false;
    if (filters.total && filters.budget>0 && !filters.group) { status.textContent='Сколько вас? Напиши «нас 3 человека» — пересчитаю общий бюджет.'; return; }
    if (!crit.length) { status.textContent='Уточни, чего хочется: прогулка, кино, кофе или другое занятие. Можно добавить район и бюджет.'; return; }
    const res=places.filter(p=>match(p,c)).sort((a,b)=>String(b.checked).localeCompare(String(a.checked))).slice(0,3);
    status.textContent = res.length ? `Нашёл ${res.length} ${res.length===1?'место':'места'} под эти условия.` : 'Точных совпадений нет. Попробуй поменять район, бюджет или занятие.';
    if (filters.open && res.length) status.textContent+=' Часы — по каталогу, перед выходом перепроверь.';
    cards.append(...res.map(card));
  }
  function clear(){filters={};input.value='';status.textContent='';detail.textContent='';cards.replaceChildren();restart.hidden=true}
  function ask(text,fresh){
    if (!text) return;
    if (fresh) clear();
    lastQuery=text; cards.replaceChildren(); status.textContent=''; detail.textContent='';
    const o=foreign(text);
    if (o) { status.textContent=`Помощник подбирает места в городе ${city}. Переключи город на сайте.`; return; }
    const p=parse(text); let mode='local';
    if (Brain && !p.activity) { const g=Brain.guess(text); if (g) { p.activity=g; mode='brain'; } }
    if (!Object.keys(p).length) { status.textContent='Не понял запрос. Попробуй «до 800 ₽», «тише», «под крышей» или «кофе».'; return; }
    update(p); show(mode);
  }
  [['Свидание','Свидание под крышей до 1500 ₽ на человека'],['Бесплатно','Погулять бесплатно'],
   ['С детьми','С детьми под крышей'],['С ноутбуком','Поработать с ноутбуком']].forEach(([l,q])=>{
    const b=btn(l,'m4a-outline'); b.addEventListener('click',()=>ask(q,true)); chips.append(b);
  });
  const openDlg=()=>{document.body.classList.add('m4a-open');if(!dlg.open)dlg.showModal();setTimeout(()=>input.focus(),60)};
  dlg.addEventListener('close',()=>document.body.classList.remove('m4a-open'));
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  close.addEventListener('click',()=>dlg.close());
  restart.addEventListener('click',()=>{clear();input.focus()});
  form.addEventListener('submit',e=>{e.preventDefault();const t=input.value.trim();if(!t)return;input.value='';ask(t)});

  function wire(){
    const mn=document.getElementById('mobileNav');
    if (mn) {
      const it=mn.querySelector('[data-nav="collections"]');
      if (it) {
        const sp=it.querySelector('span'); if (sp && sp.textContent!=='Местик Ai') sp.textContent='Местик Ai';
        const sv=it.querySelector('svg');
        if (sv && sv.getAttribute('data-ai')!=='1') { sv.setAttribute('data-ai','1'); sv.setAttribute('viewBox','0 0 24 24'); sv.innerHTML=SPARK.replace(/^<svg[^>]*>|<\/svg>$/g,''); }
        if (it.getAttribute('href')!=='#m4a-dialog') it.setAttribute('href','#m4a-dialog');
        if (!it.__ai) { it.__ai=1; it.addEventListener('click',e=>{e.preventDefault();openDlg()}); }
      }
    }
    const nav=document.querySelector('.hd nav');
    if (nav && !nav.querySelector('[data-nav="m4a"]')) {
      const a=node('a',null,'Местик Ai'); a.href='#m4a-dialog'; a.setAttribute('data-nav','m4a'); a.className='nav-ai';
      a.addEventListener('click',e=>{e.preventDefault();openDlg()});
      nav.append(a);
    }
  }
  wire(); setInterval(wire,400);
  window.M4AiOpen=openDlg;
})();
