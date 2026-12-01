/* Местик Ai · локальный помощник: правила + локальная нейросеть, без облака */
(() => {
  'use strict';
  const search = document.getElementById('searchForm');
  if (!search || !Array.isArray(typeof PLACES === 'undefined' ? null : PLACES) ||
      typeof openPlace !== 'function' || document.getElementById('m4a-dialog')) return;
  const Brain = window.M4Brain || null;
  const options = {
    company: { two:'Вдвоём', friends:'С друзьями', kids:'С детьми', solo:'Один / одна' },
    setting: { in:'Под крышей', out:'На улице' },
    mood: { quiet:'Без суеты', unusual:'Необычное', active:'Активный отдых' },
    activity: { eat:'Поесть', walk:'Прогулка', work:'Поработать', coffee:'Кофе / кофейня',
      museum:'Музей / выставка', movie:'Кино', theater:'Театр', park:'Парк / сквер', skating:'Коньки' }
  };
  const formatMoney = new Intl.NumberFormat('ru-RU');
  const normalize = s => String(s || '').toLowerCase().replace(/ё/g, 'е')
    .replace(/(?<=\d)[\u00a0\u202f](?=\d)/g, ' ').trim();
  const word = s => new RegExp(`(?:^|[^а-яa-z0-9])(?:${s})(?=$|[^а-яa-z0-9])`, 'u');
  const city = typeof CITY !== 'undefined' ? CITY.name : '';
  const venueWords = p => normalize([p.name, p.lead, p.cat, ...(p.feat || [])].join(' '));
  const places = PLACES.filter(p => p.id && p.checked && !p.draft &&
    !(typeof recheck === 'function' && recheck(p)));
  const districts = [...new Set(places.map(p => p.area).filter(Boolean))].sort((a,b) => b.length-a.length);
  const otherCities = (window.M4_CITIES || []).filter(c => c.name !== city && c.name !== '');
  const activityMatch = (p, key) => {
    if (['eat','walk','work'].includes(key)) return (p.tags || []).includes(key);
    if (key === 'coffee' && !(p.tags || []).includes('eat')) return false;
    const hay = venueWords(p);
    return ({ coffee: word('кофе|кофейн[а-я]*|roasters'), museum: word('музе[йяеи][а-я]*|выстав[а-я]+|галере[а-я]+'),
      movie: word('кино|кинотеатр[а-я]*|кинозал[а-я]*'), theater: word('театр[а-я]*'),
      park: word('парк[а-я]*|сквер[а-я]*|рощ[а-я]*|бор'), skating: word('каток[а-я]*|катк[а-я]*|коньк[а-я]*') })[key]?.test(hay) || false;
  };
  const districtStem = s => normalize(s).replace(/(ский|ный|овой|ский район)$/u, '');
  const rules = {
    company: { kids: 'с ребенком|с детьм[иа]|для детей|с малыш[а-я]*|детск[а-я]*',
      two: 'вдвоем|нас двое|на двоих|свидани[а-я]*|с девушкой|с парнем|с женой|с мужем',
      friends: 'с друзьями|с другом|с подруг[а-я]+|с компанией', solo: 'один|одна|в одиночку|одному|одной' },
    setting: { out:'на улице|на свежем воздухе|под открытым небом',
      in:'в помещении|под крышей|не на улице|в тепле|в тепло|внутри|дождь|укрыться от дождя' },
    mood: { quiet:'тихо|тих[а-я]+|потише|спокойн[а-я]*|без суеты|без толпы|не шумно|уютн[а-я]*',
      unusual:'необычн[а-я]*|нестандартн[а-я]*', active:'активн[а-я]*|подвигаться|спортивн[а-я]*' },
    activity: { coffee:'кофе|кофейн[а-я]*|капучино', museum:'музе[йяеи][а-я]*|выстав[а-я]+|галере[а-я]+',
      movie:'кино|кинотеатр[а-я]*', theater:'театр[а-я]*', skating:'каток[а-я]*|катк[а-я]*|коньк[а-я]*',
      park:'парк[а-я]*|сквер[а-я]*', work:'поработать|ноутбук[а-я]*|коворкинг[а-я]*',
      eat:'поесть|перекус[а-я]*|ед[аыоу]|кафе|ресторан[а-я]*|ужин[а-я]*|обед[а-я]*', walk:'погулять|прогуляться|прогул[а-я]*' }
  };
  const activityWords = { ...rules.activity, eat: `${rules.activity.eat}|фастфуд[а-я]*` };
  const negative = s => word(`(?:не (?:хочу )?|без |кроме |только не )(?:${s})`);
  const matchBudget = s => {
    if (word('бесплатн[а-я]*|без денег|без бюджета|ноль рублей').test(s)) return { budget:0, total:false };
    if (word('любой бюджет|бюджет не важен|без ограничений по бюджету').test(s)) return { budget:null, total:false };
    const amount = String.raw`(\d{1,3}(?: \d{3})+|\d+)([.,]\d+)?`;
    const unit = String.raw`(тыс\.?|тысяч[аиу]?|к(?![а-яa-z])|k(?![a-zа-я])|₽|руб[а-я.]*|р\.(?![а-я]))`;
    const explicit = new RegExp(String.raw`(?:^|[^\d])${amount}\s*${unit}`, 'iu').exec(s);
    const plain = new RegExp(String.raw`(?:^|[^а-яa-z0-9])(?:бюджет(?:ом)?\s*(?:до|:|—)?|до|не дороже|максимум|потратить)\s*${amount}(?=$|\s|[,.;!?](?!\d))`, 'iu').exec(s);
    const m = explicit || plain;
    if (!m || (!explicit && Number(m[1]) < 30 && !word('бюджет(?:ом)?').test(s))) return null;
    const n = Number((m[1]+(m[2] || '')).replace(/ /g,'').replace(',','.')) * (/тыс|^[кk]$/iu.test(m[3] || '') ? 1000 : 1);
    return Number.isFinite(n) && n <= 1000000
      ? { budget:Math.floor(n), ...(word('на двоих|на всех|на компанию|в сумме|общий бюджет').test(s) ? {total:true} : {}) } : null;
  };
  function localParse(text) {
    const s = normalize(text), next = {};
    const exclusions = Object.keys(activityWords).filter(k => negative(activityWords[k]).test(s));
    for (const [field, values] of Object.entries(rules)) {
      const yes = Object.keys(values).find(k => word(values[k]).test(s) &&
        (!negative(values[k]).test(s) || field === 'mood' && k === 'quiet' || field === 'setting' && k === 'in'));
      if (yes) next[field] = yes;
    }
    if (word('любой район|район не важен').test(s)) next.district = null;
    else if (word('в центре|центр города').test(s)) next.district = districts.find(d => /^центральн/i.test(d)) || undefined;
    else {
      const district = districts.find(d => {
        const stem = districtStem(d).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return stem.length > 3 && word(`${stem}[а-я]*`).test(s);
      });
      if (district) next.district = district;
    }
    if (word('открыто сейчас|открыт[а-я]* прямо сейчас|прямо сейчас|работает сейчас|сейчас открыто|сейчас').test(s)) next.open = true;
    if (word('не сейчас|любое время|не обязательно открыто').test(s)) next.open = false;
    for (const [field, reset] of Object.entries({ company:'с кем угодно|компания не важна', setting:'неважно где|и на улице и внутри|любая погода',
      mood:'любое настроение', activity:'любое занятие|без разницы что делать' })) {
      if (word(reset).test(s)) next[field] = null;
    }
    if (exclusions.length) next.exclusions = exclusions;
    if (word('ограничений по типу нет').test(s)) next.exclusions = [];
    Object.assign(next, matchBudget(s) || {});
    if (word('на человека|на каждого|с человека').test(s)) next.total = false;
    if (word('на двоих').test(s) && !word('на человека|на каждого|с человека').test(s)) {
      next.company = 'two';
      if ('budget' in next) next.total = true;
    }
    const count = s.match(/(?:нас\s+([2-9])(?=$|[\s,.!?])|на\s+([2-9])\s+человек[а-я]*)/u);
    if (count) next.group = Number(count[1] || count[2]);
    if (next.company === 'two') next.group = 2;
    if (next.company === 'solo') next.group = 1;
    if (next.company === 'friends' || next.company === 'kids') next.group ??= null;
    return next;
  }
  function foreignCity(text) {
    const s = normalize(text);
    const names = { Москва:'москв[а-я]*|мск', Новосибирск:'новосибирск[а-я]*|нск', Красноярск:'красноярск[а-я]*',
      'Санкт-Петербург':'санкт-петербург[а-я]*|питер[а-я]*|спб' };
    return otherCities.find(c => word(names[c.name] || normalize(c.name).replace(/[.*+?^${}()|[\]\\]/g,'\\$&') + '[а-я]*').test(s));
  }
  const node = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text) el.textContent = text; return el; };
  const button = (text, cls) => Object.assign(node('button', cls, text), {type:'button'});
  const launch = button('Местик Ai', 'm4a-launch');
  search.insertAdjacentElement('afterend', launch);
  const dlg = node('dialog', 'm4a-dialog'); dlg.id = 'm4a-dialog'; dlg.setAttribute('aria-labelledby','m4a-title');
  launch.setAttribute('aria-haspopup','dialog'); launch.setAttribute('aria-controls',dlg.id);
  const panel = node('div','m4a-panel');
  const header = node('header','m4a-header');
  const brand = node('div','m4a-brand','Местик'); brand.append(node('b',null,'Ai'), city ? ` / ${city}` : '');
  const close = button('×','m4a-close'); close.setAttribute('aria-label','Закрыть помощника');
  header.append(brand,close);
  const title = node('h2',null,'Куда пойдём?'); title.id = 'm4a-title';
  const intro = node('p','m4a-note','Расскажи, чего хочется. Подберу до трёх мест из каталога этого города. Нейросеть локальная — ничкуда не отправляется.');
  const chips = node('div','m4a-chips');
  const form = node('form','m4a-form');
  const input = Object.assign(node('input','m4a-input'), { type:'text', maxLength:240, required:true, autocomplete:'off', placeholder:'Например: свидание до 1 500 ₽ под крышей' });
  input.setAttribute('aria-label','Что ищем?');
  const submit = Object.assign(button('Подобрать','m4a-primary'), {type:'submit'});
  form.append(input, submit);
  const tools = node('div','m4a-tools');
  const restart = button('Сбросить условия','m4a-reset'); restart.hidden = true;
  tools.append(node('small','m4a-note','Локальный подбор + локальная нейросеть: запросы никуда не отправляются.'),restart);
  const status = node('p','m4a-status'); status.setAttribute('role','status');
  const detail = node('p','m4a-note');
  const cards = node('ol','m4a-cards');
  const train = node('details','m4a-train');
  train.append(node('summary',null,'Обучить Местик Ai (локально)'));
  const tform = node('form','m4a-tform');
  const tinput = Object.assign(node('input','m4a-input'), {type:'text',maxLength:120,placeholder:'Фраза, например: хочу тихо посидеть с книгой'});
  const tsel = node('select','m4a-input');
  Object.entries(options.activity).forEach(([k,v])=>{const o=node('option',null,v);o.value=k;tsel.append(o)});
  const tbtn = Object.assign(button('Добавить пример','m4a-primary'),{type:'submit'});
  tform.append(tinput,tsel,tbtn);
  const tstat = node('small','m4a-note');
  const trow = node('div','m4a-actions');
  const texp = button('Экспорт весов','m4a-outline');
  const timp = button('Импорт весов','m4a-outline');
  const treset = button('Сбросить модель','m4a-outline');
  trow.append(texp,timp,treset);
  train.append(tform,tstat,trow);
  panel.append(header,title,intro,chips,form,tools,status,detail,cards,train);
  dlg.append(panel); document.body.append(dlg);
  let filters = {}, lastQuery = '';
  function refreshTrain(){ tstat.textContent = Brain ? `Примеров в локальной модели: ${Brain.count()}. Обучение происходит только в этом браузере.` : 'Нейросеть не загружена.'; }
  refreshTrain();
  function update(patch) {
    if ('company' in patch && !('group' in patch)) patch.group = null;
    if (patch.activity && !('exclusions' in patch)) patch.exclusions = (filters.exclusions || []).filter(x => x !== patch.activity);
    if (patch.exclusions?.includes(filters.activity) && !patch.activity) patch.activity = null;
    filters = {...filters,...patch};
  }
  function currentCap() {
    if (filters.budget == null || !filters.total || filters.budget === 0) return filters.budget;
    return filters.group ? Math.floor(filters.budget / filters.group) : null;
  }
  function match(p, cap) {
    if (p.draft || (typeof recheck === 'function' && recheck(p))) return false;
    if (cap != null && (!Number.isFinite(p.budget?.[1]) || p.budget[1] > cap)) return false;
    if (filters.district && p.area !== filters.district) return false;
    if (filters.company && !p.company?.includes(filters.company)) return false;
    if (filters.setting && (filters.setting === 'in' ? p.indoor !== true : p.indoor !== false)) return false;
    if (filters.mood && !p.mood?.includes(filters.mood)) return false;
    if (filters.open && (typeof openNow !== 'function' || !p.hours || openNow(p) !== true)) return false;
    if (filters.activity && !activityMatch(p, filters.activity)) return false;
    return !(filters.exclusions || []).some(x => activityMatch(p,x));
  }
  function renderPlace(p) {
    const li = node('li','m4a-card');
    const label = p.checked && /^\d{4}-\d{2}-\d{2}$/.test(p.checked) ? `В каталоге проверено ${p.checked.split('-').reverse().join('.')}` : '';
    li.append(node('h3',null,p.name),node('p','m4a-note',[p.area,p.addr].filter(Boolean).join(' · ')));
    if (p.lead) li.append(node('p',null,p.lead));
    if (p.budgetText) li.append(node('p','m4a-price',p.budgetText));
    if (p.minus) li.append(node('p','m4a-note','Имей в виду: '+p.minus));
    if (label) li.append(node('small','m4a-note',label));
    const actions = node('div','m4a-actions');
    const card = button('Открыть карточку','m4a-outline');
    card.addEventListener('click',() => { if(Brain&&lastQuery&&filters.activity)Brain.learn(lastQuery,filters.activity); dlg.close(); openPlace(p.id); });
    actions.append(card);
    if (typeof placeRoute === 'function' && Number.isFinite(p.lat) && Number.isFinite(p.lng)) {
      const link = node('a','m4a-outline','Маршрут');
      Object.assign(link,{ href:placeRoute(p), target:'_blank', rel:'noopener noreferrer' });
      actions.append(link);
    }
    li.append(actions); return li;
  }
  function showResults(mode) {
    cards.replaceChildren();
    const cap = currentCap();
    const criteria = Object.keys(options).map(k => options[k][filters[k]]).filter(Boolean);
    if (filters.district) criteria.push(filters.district+' район');
    if (cap != null) criteria.push(cap === 0 ? 'Бесплатный вход' : `До ${formatMoney.format(cap)} ₽ / чел.`);
    if (filters.open) criteria.push('Открыто сейчас по графику');
    for (const x of filters.exclusions || []) criteria.push('Без: '+options.activity[x].toLowerCase());
    detail.textContent = [mode === 'brain' ? 'Подбор: правила + нейросеть' : 'Локальный подбор', ...criteria].join(' · ');
    restart.hidden = false;
    if (filters.total && filters.budget > 0 && !filters.group) { status.textContent = 'Сколько вас? Напиши, например, «нас 3 человека» — пересчитаю общий бюджет.'; return; }
    if (!criteria.length) { status.textContent = 'Уточни, что хочется: прогулку, кино, кофе или другое занятие. Можно добавить район и бюджет.'; return; }
    const results = places.filter(p => match(p,cap)).sort((a,b) => String(b.checked).localeCompare(String(a.checked))).slice(0,3);
    status.textContent = results.length ? `Вот ${results.length} ${results.length === 1 ? 'место' : 'места'} под эти условия.` : 'Точных совпадений в каталоге нет. Можно поменять район, бюджет или другое условие.';
    if (filters.open && results.length) status.textContent += ' Часы — по каталогу; перед выходом перепроверь график.';
    cards.append(...results.map(renderPlace));
  }
  function clear() { filters = {}; input.value = ''; status.textContent = ''; detail.textContent = ''; cards.replaceChildren(); restart.hidden = true; }
  function ask(text, fresh = false) {
    if (!text) return;
    if (fresh) clear();
    lastQuery = text;
    cards.replaceChildren(); status.textContent = ''; detail.textContent = '';
    const other = foreignCity(text);
    if (other) { status.textContent = `Этот помощник подбирает места в городе ${city}. Переключи город на сайте.`; return; }
    const patch = localParse(text);
    let mode = 'local';
    if (Brain && !patch.activity) { const g = Brain.guess(text); if (g) { patch.activity = g; mode = 'brain'; } }
    if (!Object.keys(patch).length) { status.textContent = 'Не разобрал, что поменять. Попробуй «до 800 ₽», «тише», «под крышей» или «кофе».'; return; }
    update(patch); showResults(mode);
  }
  for (const [label, query] of [['Свидание','Свидание под крышей до 1500 ₽ на человека'],['Вход бесплатно','Погулять бесплатно'],
    ['С детьми','С детьми под крышей'],['С ноутбуком','Поработать с ноутбуком']]) {
    const b = button(label,'m4a-outline'); b.addEventListener('click',() => ask(query,true)); chips.append(b);
  }
  const openDlg = () => { document.body.classList.add('m4a-open'); dlg.showModal(); };
  launch.addEventListener('click', openDlg);
  dlg.addEventListener('close',() => document.body.classList.remove('m4a-open'));
  dlg.addEventListener('click',e => { if (e.target === dlg) dlg.close(); });
  close.addEventListener('click',() => dlg.close()); close.autofocus = true;
  restart.addEventListener('click',() => { clear(); input.focus(); });
  form.addEventListener('submit',e => { e.preventDefault(); const t = input.value.trim(); if (!t) return; input.value=''; ask(t); });
  tform.addEventListener('submit',e => {
    e.preventDefault();
    const t = tinput.value.trim(); if (!t || !Brain) return;
    Brain.teach(t, tsel.value); tinput.value=''; refreshTrain();
    tstat.textContent = `Пример добавлен. Всего: ${Brain.count()}. Модель дообучена локально.`;
  });
  texp.addEventListener('click',() => { if(!Brain)return; const b=new Blob([Brain.export()],{type:'application/json'}); const u=URL.createObjectURL(b); const a=document.createElement('a'); a.href=u; a.download='mestik-ai-weights.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(u),3000); });
  timp.addEventListener('click',() => { if(!Brain)return; const i=document.createElement('input'); i.type='file'; i.accept='application/json'; i.onchange=()=>{ const f=i.files[0]; if(!f)return; const r=new FileReader(); r.onload=()=>{ if(Brain.import(String(r.result)))refreshTrain(); }; r.readAsText(f); }; i.click(); });
  treset.addEventListener('click',() => { if(!Brain)return; Brain.reset(); refreshTrain(); });
  function navOverride(){
    const mn = document.getElementById('mobileNav'); if (!mn) return;
    const it = mn.querySelector('[data-nav="collections"]'); if (!it) return;
    const sp = it.querySelector('span'); if (sp && sp.textContent !== 'Местик Ai') sp.textContent = 'Местик Ai';
    if (it.getAttribute('href') !== '#m4a-dialog') it.setAttribute('href','#m4a-dialog');
    if (!it.__m4a) { it.__m4a = 1; it.addEventListener('click',e => { e.preventDefault(); openDlg(); }); }
  }
  navOverride(); setInterval(navOverride, 400);
})();
