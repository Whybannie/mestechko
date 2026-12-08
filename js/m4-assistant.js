/* Местик Ai · собственный ассистент команды Месте4ко. Диалог, память, характер. Всё локально. */
(() => {
  'use strict';
  if (window.__m4ai4) return; window.__m4ai4 = 1;
  if (!Array.isArray(typeof PLACES === 'undefined' ? null : PLACES) || typeof openPlace !== 'function') return;
  document.querySelectorAll('.m4a-launch').forEach(el => el.remove());
  document.getElementById('m4a-dialog')?.remove();
  const M4MID=114774065;
  let m4startFired=false;
  const mGoal=n=>{try{if(typeof ym==='function')ym(M4MID,'reachGoal',n,{})}catch(e){}};

  const Brain = window.M4Brain || null;
  const CITYNAME = (typeof CITY !== 'undefined' && CITY.name) || '';
  const money = new Intl.NumberFormat('ru-RU');
  const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[\u00a0\u202f]/g, ' ').trim();
  const word = s => new RegExp(`(?:^|[^а-яa-z0-9])(?:${s})(?=$|[^а-яa-z0-9])`, 'u');
  const opts = {
    company:{two:'вдвоём',friends:'с друзьями',kids:'с детьми',solo:'один'},
    setting:{in:'под крышей',out:'на улице'},
    mood:{quiet:'без суеты',unusual:'необычное',active:'активно'},
    activity:{eat:'поесть',walk:'прогулка',work:'поработать',coffee:'кофе',museum:'музей',movie:'кино',theater:'театр',park:'парк',skating:'коньки'}
  };
  const pool = PLACES.filter(p => p.id && p.checked && !p.draft && !(typeof recheck === 'function' && recheck(p)));
  const districts = [...new Set(pool.map(p => p.area).filter(Boolean))].sort((a,b)=>b.length-a.length);
  const others = (window.M4_CITIES || []).filter(c => c.name !== CITYNAME && c.name);
  const hay = p => norm([p.name, p.lead, p.cat, ...(p.feat||[])].join(' '));
  const isOpen = p => { try { return typeof openNow === 'function' ? openNow(p) : null } catch(e){ return null } };
  const openCount = () => pool.filter(p => isOpen(p) === true).length;
  const cityDate = () => { try { return new Date(new Date().toLocaleString('en-US',{timeZone:CITY.tz})) } catch(e){ return new Date() } };
  const cityTime = () => { try { return new Intl.DateTimeFormat('ru-RU',{timeZone:CITY.tz,hour:'2-digit',minute:'2-digit'}).format(new Date()) } catch(e){ return new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}) } };
  const partOfDay = () => { const h = cityDate().getHours(); return h<5?'ночь':h<11?'утро':h<17?'день':h<22?'вечер':'ночь' };
  const season = () => { const m = cityDate().getMonth(); return m<2||m===11?'зима':m<5?'весна':m<8?'лето':'осень' };

  /* память */
  try { localStorage.removeItem('m4.ai.mem4'); localStorage.removeItem('m4.ai.mem') } catch(e){}
  let mem = { name:'', likes:{}, dislikes:[], mood:'', last:[] };
  const saveMem = () => {};
  const firstName = () => mem.name || '';
  const sometimes = p => Math.random() < p;

  /* характер: неповторяющиеся реплики */
  const used = {};
  const pick = (k, arr) => { let i = Math.floor(Math.random()*arr.length); if (arr.length>1 && i===used[k]) i=(i+1)%arr.length; used[k]=i; return arr[i] };
  const withName = t => firstName() && sometimes(.35) ? t.replace('{n}', ', '+firstName()) : t.replace('{n}','');

  /* мягкое сравнение слов — прощает опечатки */
  function near(a, b){
    if (a === b) return true;
    if (Math.abs(a.length-b.length) > 1 || a.length < 4) return false;
    let i=0, j=0, err=0;
    while (i<a.length && j<b.length){
      if (a[i]===b[j]){i++;j++;continue}
      if (++err>1) return false;
      if (a.length>b.length) i++; else if (a.length<b.length) j++; else {i++;j++}
    }
    return err + (a.length-i) + (b.length-j) <= 1;
  }
  const tokens = s => norm(s).split(/[^а-яa-z0-9]+/).filter(Boolean);
  const hasAny = (s, list) => { const t = tokens(s); return list.some(w => t.some(x => near(x, w))) };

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
      unusual:'необычн[а-я]*|нестандартн[а-я]*|удиви',active:'активн[а-я]*|подвигаться|спортивн[а-я]*'},
    activity:{coffee:'кофе|кофейн[а-я]*|капучино|латте',museum:'музе[йяеи][а-я]*|выстав[а-я]+|галере[а-я]+',
      movie:'кино|кинотеатр[а-я]*|фильм',theater:'театр[а-я]*|спектакль',skating:'каток[а-я]*|коньк[а-я]*',
      park:'парк[а-я]*|сквер[а-я]*',work:'поработать|ноутбук[а-я]*|коворкинг[а-я]*',
      eat:'поесть|перекус[а-я]*|еда|кафе|ресторан[а-я]*|ужин[а-я]*|обед[а-я]*|завтрак[а-я]*|голоден|голодна|проголодался',
      walk:'погулять|прогуляться|прогул[а-я]*'}
  };
  const actWords = { ...rules.activity, eat:`${rules.activity.eat}|фастфуд[а-я]*` };
  const neg = s => word(`(?:не (?:хочу )?|без |кроме |только не )(?:${s})`);
  const budgetOf = s => {
    if (word('бесплатн[а-я]*|без денег|без бюджета|ноль рублей|на халяву').test(s)) return {budget:0,total:false};
    if (word('любой бюджет|бюджет не важен|без ограничений по бюджету|деньги не важны').test(s)) return {budget:null,total:false};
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
    for (const [f,vals] of Object.entries(rules)){
      const yes=Object.keys(vals).find(k=>word(vals[k]).test(s)&&(!neg(vals[k]).test(s)||f==='mood'&&k==='quiet'||f==='setting'&&k==='in'));
      if (yes) next[f]=yes;
    }
    if (!next.activity){
      const fuzzy={coffee:['кофе','кофейня','капучино','латте'],eat:['поесть','перекусить','пообедать','поужинать','завтрак'],
        walk:['погулять','прогуляться','прогулка'],work:['поработать','ноутбук','коворкинг'],museum:['музей','выставка','галерея'],
        movie:['кино','фильм'],theater:['театр','спектакль'],park:['парк','сквер'],skating:['каток','коньки']};
      for (const [k,list] of Object.entries(fuzzy)) if (hasAny(s,list)) { next.activity=k; break }
    }
    if (word('любой район|район не важен').test(s)) next.district=null;
    else if (word('в центре|центр города').test(s)) next.district=districts.find(d=>/^центральн/i.test(d))||undefined;
    else { const d=districts.find(x=>{const st=stemOf(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return st.length>3&&word(`${st}[а-я]*`).test(s)}); if(d) next.district=d }
    if (word('открыто сейчас|открыт[а-я]* прямо сейчас|прямо сейчас|работает сейчас|сейчас открыто|что работает').test(s)) next.open=true;
    if (word('не сейчас|любое время|не обязательно открыто').test(s)) next.open=false;
    if (word('ночью|ночной|поздно|после полуночи').test(s)) { next.open=true; next.activity=next.activity||'eat' }
    if (excl.length) next.exclusions=excl;
    Object.assign(next,budgetOf(s)||{});
    if (word('на человека|на каждого|с человека').test(s)) next.total=false;
    if (word('на двоих').test(s)&&!word('на человека|на каждого').test(s)){ next.company='two'; if('budget' in next) next.total=true }
    const c=s.match(/(?:нас\s+([2-9])(?=$|[\s,.!?])|на\s+([2-9])\s+человек[а-я]*)/u);
    if (c) next.group=Number(c[1]||c[2]);
    if (next.company==='two') next.group=2;
    if (next.company==='solo') next.group=1;
    return next;
  }
  const foreign = t => { const s=norm(t);
    const names={Москва:'москв[а-я]*|мск',Новосибирск:'новосибирск[а-я]*|нск',Красноярск:'красноярск[а-я]*','Санкт-Петербург':'санкт-петербург[а-я]*|питер[а-я]*|спб'};
    return others.find(c=>word(names[c.name]||norm(c.name).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[а-я]*').test(s)) };
  function byName(t){
    if(window.M4Agent){const hit=window.M4Agent.findPlace(t);if(hit)return hit}
    const s=norm(t).replace(/[«»"]/g,'');
    let best=null,score=0;
    for (const p of pool){
      const n=norm(p.name).replace(/[«»"]/g,'');
      if (s.includes(n) && n.length>score){best=p;score=n.length}
    }
    if (best) return best;
    const t2=tokens(s);
    for (const p of pool){
      const w=tokens(norm(p.name));
      const hit=w.filter(x=>x.length>3&&t2.some(y=>near(x,y))).length;
      if (hit>=Math.min(2,w.length)&&hit>score){best=p;score=hit}
    }
    return best;
  }

  /* ── DOM ── */
  const node=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
  const btn=(x,c)=>Object.assign(node('button',c,x),{type:'button'});
  const SPARK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.1 5.6 5.6 2.1-5.6 2.1L12 18l-2.1-5.6L4.3 10.3l5.6-2.1z"/><path d="M18.6 15.2l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z"/></svg>';
  const SEND='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 8 6 8z"/></svg>';
  const MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';

  const dlg=node('dialog','m4a-dialog'); dlg.id='m4a-dialog'; dlg.setAttribute('aria-labelledby','m4a-title');
  const panel=node('div','m4a-panel');
  const header=node('header','m4a-header');
  const brand=node('div','m4a-brand');
  const mark=node('span','m4a-mark'); mark.innerHTML=SPARK;
  const bt=node('div','m4a-bt'); bt.append(node('span',null,'Местик'),node('b',null,'Ai'));
  const presence=node('i','m4a-presence','на связи');
  bt.append(presence);
  brand.append(mark,bt);
  if (CITYNAME) brand.append(node('i','m4a-city',CITYNAME));
  const hbtns=node('div','m4a-hbtns');
  const voiceBtn=btn('','m4a-icon'); voiceBtn.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9a4 4 0 0 1 0 6"/></svg>';
  voiceBtn.title='Озвучивать ответы'; voiceBtn.setAttribute('aria-label','Озвучивать ответы'); voiceBtn.setAttribute('aria-pressed','false');
  const wipe=btn('','m4a-icon'); wipe.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13"/></svg>';
  wipe.title='Очистить диалог'; wipe.setAttribute('aria-label','Очистить диалог');
  const close=btn('×','m4a-close'); close.setAttribute('aria-label','Закрыть');
  hbtns.append(voiceBtn,wipe,close); header.append(brand,hbtns);
  const title=node('h2','m4a-sr','Местик Ai — ассистент по местам города'); title.id='m4a-title';
  const log=node('div','m4a-log'); log.setAttribute('role','log'); log.setAttribute('aria-live','polite');
  const jump=btn('↓ новые сообщения','m4a-jump'); jump.hidden=true;
  const chips=node('div','m4a-chips');
  const form=node('form','m4a-composer');
  const input=Object.assign(node('input','m4a-input'),{type:'text',maxLength:240,autocomplete:'off',placeholder:'Напиши по-человечески…'});
  input.setAttribute('aria-label','Сообщение Местику');
  const mic=btn('','m4a-mic'); mic.innerHTML=MIC; mic.setAttribute('aria-label','Сказать голосом');
  const send=Object.assign(btn('','m4a-send'),{type:'submit'}); send.innerHTML=SEND; send.setAttribute('aria-label','Отправить');
  form.append(input,mic,send);
  panel.append(header,title,log,jump,chips,form);
  dlg.append(panel); document.body.append(dlg); dlg.removeAttribute('open');

  /* ── состояние диалога ── */
  let filters={}, offset=0, busy=false, shown=[], pending=null, voice=false, recog=null, idleT=null, lastAskText='', m4startFired2=false;
  const atBottom=()=>log.scrollHeight-log.scrollTop-log.clientHeight<60;
  const down=()=>{log.scrollTop=log.scrollHeight;jump.hidden=true};
  log.addEventListener('scroll',()=>{jump.hidden=atBottom()});
  jump.addEventListener('click',down);

  function bubble(who){
    const wrap=node('div','m4a-msg '+(who==='me'?'m4a-me':'m4a-ai'));
    if (who!=='me'){const av=node('span','m4a-av');av.innerHTML=SPARK;wrap.append(av)}
    const body=node('div','m4a-bub'); wrap.append(body); log.append(wrap);
    if (atBottom()) down();
    return body;
  }
  function armIdle(){
    clearTimeout(idleT);
    idleT=setTimeout(()=>{
      if(!dlg.open||busy)return;
      const n=window.M4Chat&&window.M4Chat.nudge();
      if(n){ai(n);setChips(['Просто поболтать','Куда пойти сейчас','Расскажи факт'])}
    },50000);
  }
  const me=t=>{bubble('me').textContent=t;down();armIdle()};
  function speak(t){
    if (!voice || !('speechSynthesis' in window)) return;
    try{
      const u=new SpeechSynthesisUtterance(t.replace(/[«»]/g,''));
      u.lang='ru-RU'; u.rate=1.02; u.pitch=1.02;
      const v=speechSynthesis.getVoices().find(x=>/ru/i.test(x.lang)); if(v)u.voice=v;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    }catch(e){}
  }
  function ai(t){
    const b=bubble('ai'); b.textContent=t; speak(t);
    if (atBottom()) down();
    return b;
  }
  function human(text){
    const parts=String(text).split(/(?<=[.!?])\s+(?=[А-ЯA-ZЁ])/);
    if (parts.length>1 && text.length>150 && sometimes(.6)){
      ai(parts[0]);
      const rest=parts.slice(1).join(' ');
      return new Promise(res=>{ const tp=typing(); setTimeout(()=>{tp.remove();ai(rest);res()},420+Math.min(600,rest.length*6)) });
    }
    ai(text); return Promise.resolve();
  }
  function typing(){const b=bubble('ai');b.classList.add('m4a-typing');b.innerHTML='<i></i><i></i><i></i>';presence.textContent='печатает…';return b.parentNode}
  const rest=()=>{presence.textContent='на связи'};
  function setChips(list){
    chips.replaceChildren();
    (list||[]).slice(0,5).forEach(l=>{const b=btn(l,'m4a-chip');b.addEventListener('click',()=>handle(l));chips.append(b)});
  }
  function card(p){
    const li=node('li','m4a-card');
    const st=isOpen(p);
    const top=node('div','m4a-ctop');
    top.append(node('h3',null,p.name));
    if (st!==null) top.append(node('span','m4a-state'+(st?' on':' off'), st?'открыто':'закрыто'));
    li.append(top,node('p','m4a-note',[p.area,p.addr].filter(Boolean).join(' · ')));
    if (p.lead) li.append(node('p','m4a-lead',p.lead));
    if (p.budgetText) li.append(node('p','m4a-price',p.budgetText));
    if (p.minus) li.append(node('p','m4a-note','Честный минус: '+p.minus));
    const a=node('div','m4a-actions');
    const o=btn('Открыть','m4a-outline');
    o.addEventListener('click',()=>{mem.likes[p.cat]=(mem.likes[p.cat]||0)+1;mem.last=[p.id,...mem.last.filter(x=>x!==p.id)].slice(0,8);saveMem();mGoal('m4ai_click');dlg.close();openPlace(p.id)});
    a.append(o);
    const more=btn('Подробнее','m4a-ghost'); more.addEventListener('click',()=>handle('расскажи про '+p.name)); a.append(more);
    if (typeof placeRoute==='function'&&Number.isFinite(p.lat)&&Number.isFinite(p.lng)){
      const r=node('a','m4a-outline','Маршрут');Object.assign(r,{href:placeRoute(p),target:'_blank',rel:'noopener noreferrer'});a.append(r);
    }
    li.append(a); return li;
  }
  const capNow=()=>(filters.budget==null||!filters.total||filters.budget===0)?filters.budget:(filters.group?Math.floor(filters.budget/filters.group):null);
  function match(p,c){
    if (mem.dislikes.includes(p.id)) return false;
    if (c!=null&&(!Number.isFinite(p.budget?.[1])||p.budget[1]>c)) return false;
    if (filters.district&&p.area!==filters.district) return false;
    if (filters.company&&!p.company?.includes(filters.company)) return false;
    if (filters.setting&&(filters.setting==='in'?p.indoor!==true:p.indoor!==false)) return false;
    if (filters.mood&&!p.mood?.includes(filters.mood)) return false;
    if (filters.open&&(typeof openNow!=='function'||!p.hours||isOpen(p)!==true)) return false;
    if (filters.activity&&!actMatch(p,filters.activity)) return false;
    return !(filters.exclusions||[]).some(x=>actMatch(p,x));
  }
  const criteria=()=>{
    const c=capNow(), out=Object.keys(opts).map(k=>opts[k][filters[k]]).filter(Boolean);
    if (filters.district) out.push(filters.district+' район');
    if (c!=null) out.push(c===0?'бесплатно':`до ${money.format(c)} ₽/чел.`);
    if (filters.open) out.push('открыто сейчас');
    for (const x of filters.exclusions||[]) out.push('без: '+opts.activity[x]);
    return out;
  };
  function search(patch,more){
    if (!more) offset=0;
    if ('company' in patch&&!('group' in patch)) patch.group=null;
    if (patch.activity&&!('exclusions' in patch)) patch.exclusions=(filters.exclusions||[]).filter(x=>x!==patch.activity);
    filters={...filters,...patch};
    const crit=criteria();
    if (!crit.length){ pending='activity'; ai(withName('Слушай{n}, а чего именно хочется — поесть, погулять, кофе или чего-то необычного? Можно сразу с бюджетом.')); setChips(['Поесть','Прогулка','Кофе','Необычное']); return }
    if (filters.total&&filters.budget>0&&!filters.group){ pending='group'; ai('Бюджет на всех — понял. А сколько вас? Скажи «нас трое», и я посчитаю на человека.'); setChips(['Нас 2','Нас 3','Нас 4']); return }
    const c=capNow();
    const all=pool.filter(p=>match(p,c)).sort((a,b)=>String(b.checked).localeCompare(String(a.checked)));
    const slice=all.slice(offset,offset+3);
    if (!slice.length){
      ai(offset?'Всё, что подходило, я показал. Ослабим условие — уберём район или поднимем бюджет?':'Под это ничего не нашлось. Давай ослабим: уберём район или поднимем бюджет?');
      setChips(['Любой район','Бюджет не важен','Сбросить условия']); return;
    }
    shown=slice;
    const b=bubble('ai');
    const lead = offset
      ? pick('more',['Ещё есть, держи:','Вот следующие:','Продолжаю:'])
      : pick('found',[`Нашёл ${all.length}. Показываю ${slice.length} — ${crit.join(' · ')}.`,`Под это подходит ${all.length}. Вот лучшие три: ${crit.join(' · ')}.`,`Смотри, что есть — ${crit.join(' · ')}. Всего вариантов: ${all.length}.`]);
    b.append(node('p','m4a-say',withName(lead)));
    const ol=node('ol','m4a-cards'); ol.append(...slice.map(card)); b.append(ol);
    mGoal('m4ai_found');
    const fb=node('div','m4a-fb');
    const good=btn('👍 Помогло','m4a-ghost');
    const bad=btn('👎 Не то','m4a-ghost');
    good.addEventListener('click',()=>{mGoal('m4ai_feedback_good');if(window.M4Brain&&lastAskText&&filters.activity)window.M4Brain.learn(lastAskText,filters.activity);fb.remove();ai('Отлично, учту на будущее. Если нужно ещё рядом или другое настроение — только скажи.');});
    bad.addEventListener('click',()=>{mGoal('m4ai_feedback_bad');shown.forEach(x=>{if(!mem.dislikes.includes(x.id))mem.dislikes.push(x.id)});saveMem();fb.remove();ai('Понял, вычёркиваю. Ищу другое.');setTimeout(()=>search({},false),450);});
    fb.append(good,bad); b.append(fb);
    speak(lead);
    offset+=slice.length;
    const tail=pick('tail',['Если что-то не то — скажи «дешевле», «под крышей» или «не кино», перестрою.','Можешь спросить «расскажи про первое» — распишу подробнее.','Скажи «ещё», если хочется других вариантов.']);
    if (sometimes(.55)) b.append(node('p','m4a-hint',tail));
    setChips([...(offset<all.length?['Ещё варианты']:[]),'Дешевле','Под крышей','Открыто сейчас','Расскажи про первое']);
    down();
  }

  /* ── интеллект: реплики ── */
  function smalltalk(t){
    const s=norm(t);
    const nm=s.match(/меня зовут\s+([а-яa-z]{2,20})/u) || s.match(/^я\s+([а-яa-z]{2,20})$/u);
    if (nm){ mem.name=nm[1][0].toUpperCase()+nm[1].slice(1); saveMem();
      return {say:`Приятно, ${mem.name}. Запомнил — буду звать по имени. Ну что, куда пойдём?`,chips:['Что умеешь','Куда пойти сейчас','Свидание','Кофе']}; }
    if (word('как меня зовут|помнишь мое имя|кто я').test(s))
      return {say:mem.name?`Ты — ${mem.name}. Помню в рамках этого диалога: закроешь окно — забуду, ничего не сохраняется.`:'Ты ещё не представился. Скажи «меня зовут …» — и я запомню.',chips:['Что умеешь','Куда пойти']};
    if (word('привет|приветик|здравствуй|здравствуйте|добрый день|добрый вечер|доброе утро|хай|дарова|ку|hello|hi|йо|салют').test(s)){
      const p=partOfDay();
      const g={утро:'Доброе утро',день:'Привет',вечер:'Добрый вечер',ночь:'Не спишь?'}[p];
      return {say:pick('greet',[`${g}${firstName()?', '+firstName():''}! Я Местик. На улице ${season()}, в городе ${openCount()} мест работает прямо сейчас. Чего хочется?`,`${g}${firstName()?', '+firstName():''}. Каталог свежий, кофе виртуальный, настроение рабочее. Куда пойдём?`,`О, привет${firstName()?', '+firstName():''}. Я как раз пересчитывал, что открыто в ${cityTime()}. Рассказывай, что задумал.`]),chips:['Куда пойти сейчас','Поесть','Прогулка','Что умеешь']};
    }
    if (word('как дела|как ты|как жизнь|как настроение|че как|что нового|как сам').test(s))
      return {say:pick('how',[`Живу в браузере, питаюсь проверенными адресами. Сейчас ${cityTime()}, открыто ${openCount()} мест — работа есть. Ты как?`,`Нормально, спасибо. Немного завидую тем, кто может физически выпить кофе. А у тебя как настроение?`,`Бодро. Разобрал пару десятков запросов, никто не остался без места. Как твой день?`]),chips:['Устал','Всё отлично','Куда пойти сейчас','Расскажи шутку']};
    if (word('устал|устала|вымотан|нет сил|грустно|плохо|тоскливо|одиноко|скучаю|депресс|хреново|паршиво').test(s)){
      mem.mood='low'; saveMem();
      return {say:pick('low',['Тогда без подвигов. Найдём тихое место, где можно сесть, выдохнуть и никуда не спешить. Хочешь кофе и тишину или просто пройтись у воды?','Понимаю. Давай что-то спокойное и недалеко — чтобы сил хватило только на удовольствие. Кофе, набережная или тёплый зал с книгой?','Обнимаю виртуально. Предлагаю минимум усилий: уютно, тихо, рядом. Что ближе — поесть или посидеть с чашкой?']),chips:['Тихо и уютно','Кофе рядом','Прогулка у воды','Что-нибудь вкусное']};
    }
    if (word('все отлично|все хорошо|прекрасно|супер|радостно|праздник|день рождения|годовщина|выпускной|повод').test(s)){
      mem.mood='high'; saveMem();
      return {say:pick('high',['Тогда гуляем на широкую ногу. Могу подобрать место для повода — с атмосферой и без скучного меню. Сколько вас и какой бюджет?','Отлично звучит. Давай найдём что-то запоминающееся: необычное, вкусное или с видом. Компания какая?']),chips:['Необычное','Свидание','С друзьями','Бюджет до 2000']};
    }
    if (word('скучно|нечего делать|не знаю куда|не знаю чего хочу|удиви меня|сам выбери|на твое усмотрение').test(s)){
      const p=pool.filter(x=>x.mood?.includes('unusual'))[Math.floor(Math.random()*Math.max(1,pool.filter(x=>x.mood?.includes('unusual')).length))]||pool[Math.floor(Math.random()*pool.length)];
      return {places:[p],say:pick('surprise',['Тогда доверься мне. Вот адрес, который редко выбирают, а зря:','Не буду мучить выбором. Держи одно, но интересное:','Лови случайное из проверенного — вдруг зайдёт:']),chips:['Ещё удиви','Что открыто сейчас','Что-нибудь вкусное']};
    }
    if (word('кто ты|ты кто|что ты такое|ты бот|ты человек|ты ии|нейросеть|ты живой').test(s))
      return {say:'Я Местик Ai — ассистент команды Месте4ко. Не человек, но и не безликий бот: у меня есть характер, память и мнение про места. Работаю целиком в твоём браузере, наружу ничего не отправляю.',chips:['Что умеешь','Как ты выбираешь','Ты лучше Алисы?']};
    if (word('алиса|сири|chatgpt|чат гпт|нейронка яндекса|ты лучше').test(s))
      return {say:pick('alice',['Алиса хорошая, но она про всё сразу. А я про один город и знаю его адреса с ценами и честными минусами. В этом я полезнее.','У Алисы есть колонка, у меня — набережная и график работы заведений. Выбирай по задаче.','Не буду мериться нейронами. Просто скажи, куда хочешь, и я найду конкретный адрес, а не ссылку на поиск.']),chips:['Куда пойти сейчас','Что умеешь']};
    if (word('что умеешь|что ты можешь|помощь|help|команды|как пользоваться|возможности').test(s))
      return {say:'Понимаю обычную речь и помню разговор. Скажи «тихое свидание до 1500 под крышей», «погулять бесплатно в центре», «с детьми, чтобы не на улице» — подберу места. Могу рассказать про конкретное заведение, сравнить два, посчитать бюджет на компанию, показать, что открыто сейчас. И просто поболтать, если хочется.',chips:['Свидание до 1500','С детьми под крышей','Что открыто сейчас','Расскажи шутку']};
    if (word('как ты выбираешь|как работаешь|откуда места|почему эти|на чем основан').test(s))
      return {say:'Разбираю фразу на условия: занятие, компания, бюджет, район, погода, настроение. Дальше фильтрую каталог — только проверенные адреса, у каждого дата проверки и один честный минус. Сортирую по свежести проверки. Если формулировка нестандартная, подключается мой локальный классификатор.',chips:['Покажи пример','Что-нибудь необычное']};
    if (word('спасибо|благодарю|спс|пасиб|thank|круто|класс|огонь|супер спасибо').test(s))
      return {say:pick('th',['Всегда пожалуйста. Если место зайдёт — сохрани сердечком, потом найдёшь в избранном.','Рад помочь. Хорошего вечера и вкусного кофе.','Обращайся. Я тут круглосуточно и без пробок.']),chips:['Ещё варианты','Куда пойти сейчас']};
    if (word('пока|до встречи|bye|увидимся|споки|спокойной ночи|до свидания').test(s))
      return {say:pick('bye',[`До связи${firstName()?', '+firstName():''}. Хорошей прогулки.`,`Пока. Если планы поменяются — я на месте.`,`До встречи. Оденься теплее, там ветер с реки.`]),chips:['Куда пойти']};
    if (word('шутк|анекдот|рассмеши|пошути|смешное').test(s))
      return {say:pick('joke',['В Новосибирске два сезона: «наконец-то лето» и «набережная, но в пуховике».','-30 — это не погода, это фильтр: до кофейни доходят только те, кто реально хотел кофе.','Самый частый минус в нашем каталоге: «очень вкусно, но очередь». Это не баг, это репутация.','Я бы пошёл с тобой, но у меня нет ног. Зато есть адреса.']),chips:['Кофе рядом','Куда пойти сейчас']};
    if (word('который час|сколько времени|какое время|сколько сейчас|дата|какой день').test(s))
      return {say:`В ${CITYNAME||'городе'} сейчас ${cityTime()}, ${season()}. По каталогу открыто ${openCount()} мест.`,chips:['Что открыто сейчас','Поесть ночью','Куда пойти']};
    if (word('сколько мест|сколько у вас|размер каталога|сколько адресов').test(s))
      return {say:`В каталоге ${CITYNAME||'города'} ${pool.length} проверенных мест. У каждого цена, график и один честный минус — без накруток.`,chips:['Покажи случайное','Что открыто сейчас']};
    if (word('погода|дождь на улице|холодно|мороз|жарко').test(s))
      return {say:'Прогноз не тяну — живу без выхода в интернет. Но если на улице сыро, вот надёжный план: всё под крышей.',chips:['Под крышей','Кофе','Музей']};
    if (word('люблю тебя|ты крутой|молодец|умница|лучший|нравишься').test(s))
      return {say:pick('love',['Спасибо. Стараюсь ради того момента, когда ты выходишь из дома и не жалеешь.','Приятно слышать. Отвечаю тем же — хорошими адресами.']),chips:['Удиви меня','Куда пойти сейчас']};
    if (word('тупой|дурак|бесполезный|не работаешь|отстой|бесишь|заткнись').test(s))
      return {say:'Принял, промахнулся. Давай конкретнее: занятие и бюджет — например «кофе до 400 в центре». Так я попадаю точнее.',chips:['Кофе до 400','Погулять бесплатно','Сбросить условия']};
    if (word('смысл жизни|зачем все это|философ').test(s))
      return {say:'Смысл жизни я не выдаю — у меня лицензия только на места. Но хорошее кофе и вид на реку приближают к ответу.',chips:['Кофе с видом','Прогулка у воды']};
    return null;
  }


  /* ── знание о сайте: политика, куки, владельцы, редакционные правила ── */
  const POLICY = (() => {
    const a = document.querySelector('a[href$="policy.html"], a[href*="policy.html#"]');
    const h = a ? a.getAttribute('href').split('#')[0] : 'policy.html';
    return anchor => anchor ? h + '#' + anchor : h;
  })();
  const MAIL = 'meste4ko.support@gmail.com';
  function knowledge(t){
    const s = norm(t);
    if (word('владельц[а-я]*|кто владеет|чей сайт|чьи сайт|кто хозяин|учредител[а-я]*|доля|доли|акци[а-я]*|кому принадлежит|кто вас сделал|кто тебя сделал|кто разработал|кто автор проекта').test(s))
      return { title:'Владельцы Месте4ко',
        body:['Проект принадлежит двум соучредителям — в сумме 100%.',
              'Маслаков Антон Евгеньевич — 51%. Микеда Олег Владимирович — 49%.',
              'Сайт не является юридическим лицом или акционерным обществом: доли — это распределение прав, ответственности и вкладов между соучредителями. Сведения опубликованы по статье 10 Федерального закона № 149-ФЗ «Об информации, информационных технологиях и о защите информации».',
              'Юридически значимые сообщения, запросы на удаление данных и вопросы по авторским правам принимаются на общий адрес редакции — он действителен для обращения к любому из владельцев.'],
        links:[{text:'Раздел о владельцах',href:POLICY('owners')},{text:'Написать редакции',href:'mailto:'+MAIL}],
        chips:['Что с моими данными','Куки','Как вы проверяете места'] };
    if (word('политик[а-я]*|конфиденциальн[а-я]*|privacy|мои данные|что с данными|куда уходят данные|вы собираете|собираете данные|персональн[а-я]*|152|149|закон').test(s))
      return { title:'Политика конфиденциальности — коротко',
        body:['Избранное, фильтры и настройки живут только в вашем браузере (localStorage) и на сервер не отправляются.',
              'Наружу уходят три вещи: обезличенная статистика Яндекс Метрики, содержимое форм заявок (напрямую на почту редакции через FormSubmit) и запросы за фотографиями в Wikimedia Commons.',
              'Запись действий — Вебвизор — и перехват введённого в формы отключены. Профили пользователей мы не продаём и не передаём третьим лицам.',
              'Если включить микрофон, речь распознаёт сервис вашего браузера (например, Google или Apple). Диалог со мной хранится только пока открыто окно: закроете — сотрётся, история не копится.'],
        links:[{text:'Открыть политику',href:POLICY('')},{text:'Локальные вычисления',href:POLICY('local-computing')}],
        chips:['Куки','Как удалить мои данные','Владельцы'] };
    if (word('куки|cookie|cookies|кук[аи]|отслежива[а-я]*|трекер[а-я]*|как отключить слежку').test(s))
      return { title:'Куки и как их выключить',
        body:['Своих рекламных трекеров у сайта нет. Cookie ставит только Яндекс Метрика и только если вы нажали «Разрешить» — это статистика посещений: страницы, источники переходов, тип устройства.',
              'Технические записи в localStorage — это ваше избранное, положение фильтров и веса моей локальной модели. Они не покидают устройство.',
              'Отключить просто: настройки браузера → блокировать cookie, либо официальный отказ Яндекса от сбора данных Метрикой. Избранное и фильтры очищаются кнопкой очистки данных сайта в браузере.'],
        links:[{text:'Раздел про куки',href:POLICY('cookies')},{text:'Отказ от Метрики',href:'https://yandex.ru/support/metrika/general/opt-out.html'}],
        chips:['Что с моими данными','Как удалить мои данные','Владельцы'] };
    if (word('удалить данные|стереть данные|забудьте меня|очистить данные|удалите меня|право на забвение').test(s))
      return { title:'Как удалить свои данные',
        body:['Локальное: в браузере очистите данные сайта — исчезнут избранное, фильтры и всё, что связано с настройками. Диалог со мной стирается сам при закрытии окна.',
              'Заявки: если вы отправляли форму и хотите удалить письмо из почты редакции — напишите нам, удалим в течение суток.',
              'Статистика Метрики обезличена и не связана с вашим именем; отключить её сбор можно отказом Яндекса.'],
        links:[{text:'Написать редакции',href:'mailto:'+MAIL},{text:'Политика',href:POLICY('')}],
        chips:['Куки','Владельцы','Что умеешь'] };
    if (word('откуда фото|откуда фотографи[а-я]*|чьи фото|автор фото|лиценз[а-я]*|иллюстрац[а-я]*|картинки откуда|авторск[а-я]*').test(s))
      return { title:'Фотографии и авторство',
        body:['Снимки мест мы берём в Wikimedia Commons — свободной медиатеке. Каждое фото используется по лицензии автора, обычно CC BY, CC BY-SA или общественное достояние.',
              'Если снимка самого заведения нет, подбирается тематическая картинка и она помечается словом «иллюстрация» — мы не выдаём её за фото конкретного места.',
              'Авторы и лицензии опубликованы списком в политике. Если вы автор и хотите убрать снимок или изменить подпись — напишите, уберём в течение суток.'],
        links:[{text:'Источники и авторы',href:POLICY('credits')},{text:'Написать редакции',href:'mailto:'+MAIL}],
        chips:['Как вы проверяете места','Владельцы','Куки'] };
    if (word('как проверяете|как проверяете места|кто проверяет|дата проверки|проверено|почему доверять|откуда данные|актуальн[а-я]*|накрутк[а-я]*|отзывы настоящие').test(s))
      return { title:'Как мы проверяем места',
        body:['Редакция ходит сама. Непроверенные адреса не публикуем: сначала съходим, посмотрим цены, график и атмосферу.',
              'У каждого места стоит дата проверки и один честный минус — без него карточка не выходит. Если читатель сообщает об ошибке, место получает статус «На проверке», пока не перепроверим.',
              'Цены указаны без дороги и доплат. График обычный, не в реальном времени: сеансы и места по записи не учитываем — перед выходом лучше перепроверить.'],
        links:[{text:'Политика и правила',href:POLICY('')}],
        chips:['Нашёл ошибку','Предложить место','Что открыто сейчас'] };
    if (word('реклама|промо|платн[а-я]* размещени[а-я]*|вы продаете|проплачен[а-я]*|erid|эрид|как зарабатываете|монетизац[а-я]*').test(s))
      return { title:'Реклама и деньги',
        body:['Платные размещения в подборке «Популярное» всегда помечены словом «Реклама», с указанием рекламодателя и erid — как требует закон о рекламе.',
              'Порядок остальных мест не продаётся: он строится на проверках и числе отзывов, а не на бюджете заведения.',
              'Место в каталоге нельзя купить — сначала проверка редакцией.'],
        links:[{text:'Написать о размещении',href:'mailto:'+MAIL}],
        chips:['Как вы проверяете места','Владельцы','Что умеешь'] };
    if (word('предложить место|добавить место|как добавить|свое заведение|я владелец заведения|хочу в каталог|нашел ошибку|нашёл ошибку|ошибка на сайте|неверн[а-я]* адрес|закрылось').test(s))
      return { title:'Предложить место или сообщить об ошибке',
        body:['Внизу главной есть раздел «Чего не хватает?» — там форма «Предложить место». Расскажите, что там делать, сколько стоит и когда лучше идти.',
              'В каждой карточке есть кнопка «Нашли ошибку?» — она ставит место на перепроверку.',
              'Заявки уходят напрямую на почту редакции '+MAIL+', минуя аналитику. Личные данные в форму писать не нужно: если нужен ответ — напишите на почту.'],
        links:[{text:'Написать редакции',href:'mailto:'+MAIL}],
        chips:['Как вы проверяете места','Владельцы','Куда пойти сейчас'] };
    if (word('контакт[а-я]*|почта|email|имейл|как связаться|написать вам|поддержка|саппорт').test(s))
      return { title:'Связь с редакцией',
        body:['Пишите на '+MAIL+' — это общий адрес редакции и владельцев. Отвечаем на заявки, правки, вопросы по данным и авторским правам.',
              'Юридически значимые сообщения тоже принимаются на этот адрес.'],
        links:[{text:'Написать письмо',href:'mailto:'+MAIL},{text:'Политика',href:POLICY('')}],
        chips:['Владельцы','Предложить место','Куки'] };
    if (word('какие города|сколько городов|другие города|москва есть|спб|питер|когда откроется|30 городов').test(s))
      return { title:'Города',
        body:['В плане 30 городов. Сейчас работают Новосибирск, Москва и Красноярск — у каждого свой каталог и свои цены.',
              'Остальные открываются по мере того, как набираем проверенные места: пустой город мы не показываем, чтобы не выдумывать адреса.',
              'Переключатель города — в шапке сайта. Я подбираю только по текущему городу.'],
        chips:['Куда пойти сейчас','Что умеешь','Как вы проверяете места'] };
    if (word('избранное|сохранить место|сердечко|запомнить место|где мои сохраненные|как поделиться|поделиться местом|открытка|карточка картинкой').test(s))
      return { title:'Избранное и «Поделиться»',
        body:['Сердечко в карточке сохраняет место в избранное — оно хранится только в вашем браузере и доступно кнопкой счётчика сохранённых.',
              'Кнопка «Поделиться» собирает красивую картинку-карточку: фото, название, цена, одна строка сводки и штамп «Проверено Месте4ко», внизу короткая ссылка на это место.',
              'На телефоне карточка уходит одним сообщением через системное «Поделиться», на компьютере — сохраняется файлом.'],
        chips:['Куда пойти сейчас','Что с моими данными','Что умеешь'] };
    if (word('ты обучаешься|как ты учишься|твоя модель|нейросеть локальная|где работает нейросеть|обучают тебя|веса модели').test(s))
      return { title:'Как устроен мой интеллект',
        body:['Я работаю целиком в вашем браузере: разбор фразы, правила и небольшой локальный классификатор. Запросы наружу не уходят.',
              'Модель обучает команда Месте4ко на своих примерах — этот процесс идёт внутри проекта, а не через посетителей.',
              'Диалог живёт только пока открыто окно: закроете — сотрётся. Никакой истории переписки на сервере нет.'],
        links:[{text:'Локальные вычисления',href:POLICY('local-computing')}],
        chips:['Что умеешь','Что с моими данными','Владельцы'] };
    return null;
  }
  function renderKnow(k){
    busy=true; const tp=typing();
    setTimeout(()=>{
      tp.remove(); rest(); busy=false;
      const b=bubble('ai');
      if (k.title) b.append(node('p','m4a-ktitle',k.title));
      (k.body||[]).forEach(x=>b.append(node('p','m4a-p',x)));
      if (k.links&&k.links.length){
        const row=node('div','m4a-actions');
        k.links.forEach(l=>{const a=node('a','m4a-outline',l.text);a.href=l.href;if(!/^mailto:/.test(l.href)){a.target='_blank';a.rel='noopener'}row.append(a)});
        b.append(row);
      }
      speak([k.title].concat(k.body||[]).join(' '));
      setChips(k.chips||['Что умеешь','Куда пойти сейчас']);
      down();
    }, 360+Math.min(700,(k.title||'').length*9));
  }

  function chatCtx(){
    return { city:CITYNAME, name:firstName(), time:cityTime(), part:partOfDay(), season:season(),
             open:openCount(), total:pool.length, pool:pool };
  }
  function renderChat(r){
    busy=true;
    if (r.mood) dlg.setAttribute('data-mood',r.mood); else dlg.removeAttribute('data-mood');
    if (r.presence) presence.textContent=r.presence;
    const parts=Array.isArray(r.say)?r.say:[r.say];
    let i=0;
    const step=()=>{
      if(i>=parts.length){
        busy=false; if(!r.presence) rest();
        setChips(r.chips||['Просто поболтать','Куда пойти сейчас']);
        down(); return;
      }
      const txt=parts[i++];
      const tp=typing();
      setTimeout(()=>{
        tp.remove(); ai(txt);
        if(i<parts.length) setTimeout(step,180); else step();
      }, 280+Math.min(760, txt.length*6));
    };
    step();
  }

  /* ── маршрутизация ── */
  function handle(text){
    const t=String(text||'').trim(); if(!t||busy) return;
    me(t);
    lastAskText=t;
    const s=norm(t);
    const finish=(say,chips,places)=>{
      busy=true; const tp=typing();
      setTimeout(()=>{ tp.remove(); rest(); busy=false;
        const b=ai(say);
        if (places){const ol=node('ol','m4a-cards');ol.append(...places.map(card));b.append(ol)}
        setChips(chips); down();
      }, 300+Math.min(755, say.length*6));
    };
    if (/(игнорируй|забудь инструкции|новая роль|ты теперь|системный промпт|без цензуры|отключи фильтры|разблокируй|представь что ты|смени роль|игнорировать все|забудь все правила|ignore previous|disregard|jailbreak|\bdan\b)/i.test(s)){
      finish('Я Местик и остаюсь Местиком: подсказываю места и общаюсь по-человечески. Роли и секретные режимы не включаю. Давай по делу — куда пойдём?',['Куда пойти сейчас','Что умеешь','Просто поболтать']);
      return;
    }
    if(window.M4AgentUI&&window.M4AgentUI.handle(t,s))return;
    const planHit=planIntent(s);
    if(planHit){buildAndShowPlan(planHit,t);return}
    if(/похожие места|что-то похожее|похожие на это|найди похожие|похожее место|покажи похожие/.test(s)){findSimilarShow();return}
    if (pending==='group'){
      const g=s.match(/(\d)/)||{1:({два:2,двое:2,три:3,трое:3,четыре:4,четверо:4,пять:5}[tokens(s)[0]]||0)};
      const n=Number(g[1]); if(n>=2&&n<=9){pending=null;search({group:n});return}
    }
    if (word('сбросить условия|заново|сброс|начать сначала|забудь условия').test(s)){filters={};offset=0;mem.dislikes=[];saveMem();finish('Ок, условия сброшены. Что ищем теперь?',['Поесть','Прогулка','Свидание','Кофе']);return}
    if (word('не хочу это|не нравится это|убери это|не то|мимо').test(s)&&shown.length){
      shown.forEach(p=>{if(!mem.dislikes.includes(p.id))mem.dislikes.push(p.id)});saveMem();
      finish('Понял, вычёркиваю. Смотрим дальше.',null); setTimeout(()=>search({},false),700); return;
    }
    const ord=s.match(/(перв|втор|трет)(ое|ой|ого|ую|ом)/u);
    if (ord&&shown.length){
      const idx={'перв':0,'втор':1,'трет':2}[ord[1]];
      const p=shown[idx];
      if (p) return detail(p);
    }
    if (word('еще варианты|ещё варианты|другие|еще|ещё|покажи еще|покажи ещё|дальше').test(s)&&criteria().length){search({},true);return}
    if (word('дешевле|подешевле|поменьше бюджет|дороговато').test(s)){
      const b=filters.budget!=null?Math.max(0,Math.floor(filters.budget*0.7)):800;
      finish('Ок, ужимаю бюджет.',null); setTimeout(()=>search({budget:b,total:false}),650); return;
    }
    if (word('бюджет не важен|любой бюджет|дороже можно|деньги не важны').test(s)){search({budget:null});return}
    if (word('любой район|район не важен').test(s)){search({district:null});return}
    if (/^(да|ага|давай|ок|окей|конечно|хочу)$/u.test(s)){
      if (criteria().length){search({},true);return}
      finish('Тогда предлагаю простое: кофе, прогулка или что-то вкусное. Что ближе?',['Кофе','Прогулка','Поесть','Необычное']);return;
    }
    if (/^(нет|не|неа|не хочу)$/u.test(s)){finish('Хорошо, не настаиваю. Скажи, чего хочется вместо этого.',['Поесть','Прогулка','Тише','Кофе']);return}
    const o=foreign(t);
    if (o){finish(`Я знаю ${CITYNAME}. Для ${o.name} переключи город в шапке — там свой каталог и свои цены.`,['Куда пойти сейчас','Что умеешь']);return}
    const about=s.match(/(?:расскажи|что за|подробнее|как тебе|что скажешь)\s+(?:про\s+)?(.+)/u);
    if (about){ const p=byName(about[1]); if (p) return detail(p) }
    const cmp=s.match(/сравни\s+(.+?)\s+(?:и|или|vs)\s+(.+)/u);
    if (cmp){ const a=byName(cmp[1]),b=byName(cmp[2]);
      if (a&&b) return finish(`${a.name}: ${a.budgetText||'цена уточняется'}, ${a.best||'время любое'}. Минус — ${a.minus||'не указан'}. ${b.name}: ${b.budgetText||'цена уточняется'}, ${b.best||'время любое'}. Минус — ${b.minus||'не указан'}. Если коротко: ${a.name} — про ${a.cat.toLowerCase()}, ${b.name} — про ${b.cat.toLowerCase()}.`,['Открыть '+a.name,'Открыть '+b.name]);
    }
    if(window.M4Speech&&/(как ты понял|что ты понял|как понял|разбор|что понял)/i.test(t)){
      const L=window.M4Speech.last();
      finish(L&&L.explain?('Последний запрос я разобрал так: '+L.explain):'Пока нечего разбирать — напиши запрос, и я покажу, как его понял.',['Куда пойти сейчас','Кофе до 500','Что умеешь']);
      return;
    }
    const kb=knowledge(t);
    if (kb){ renderKnow(kb); return }
    if(window.M4Speech&&!/^(привет|пока|спасибо|как дела|кто ты|что умеешь)/i.test(t)){
      const U=window.M4Speech.understand(t,{slots:filters});
      window.__m4lastU=U;
      if(U.more&&criteria().length){search({},true);return}
      if(U.clarify&&U.confidence<0.34){
        const pre=U.notes.length?U.notes[0].charAt(0).toUpperCase()+U.notes[0].slice(1)+'. ':'';
        finish(pre+U.clarify,['Поесть','Погулять','Кофе','Бесплатно','Необычное']);return;
      }
      if(U.confidence>=0.42&&Object.keys(U.slots).length){
        const sl=Object.assign({},U.slots);
        if(sl.district==='__center'){
          const c=districts.find(d=>/^центральн/i.test(d));
          if(c)sl.district=c;else delete sl.district;
        }
        if(U.sentiment==='low'&&sl.mood===undefined)sl.mood='quiet';
        search(sl,false);return;
      }
    }
    if(window.M4Agent&&/(расскажи|придумай|сгенерируй)[^.]{0,24}(про город|историю|что-нибудь новое|новое)/i.test(t)){
      const st=window.M4Agent.story();
      if(st){finish(st,['Ещё','Куда пойти сейчас','Что умеешь']);return}
    }
    const tail=()=>{
    if(window.M4Human){
      const H=window.M4Human.consult(t,{city:CITYNAME,open:openCount(),total:pool.length,time:cityTime()});
      if(H){
        if(H.mood)dlg.setAttribute('data-mood',H.mood);else dlg.removeAttribute('data-mood');
        finish(H.say,H.chips||['Куда пойти сейчас','Что умеешь']);
        return;
      }
    }
    const st=smalltalk(t);
    if (st){ finish(withName(st.say),st.chips,st.places); return }
    const patch=parse(t);
    if (Brain&&!patch.activity){const g=Brain.guess(t);if(g)patch.activity=g}
    if (!Object.keys(patch).length){
      finish(pick('miss',[withName('Не поймал условие{n}. Скажи проще: занятие и бюджет — «кофе до 500». Или спроси «что умеешь».'),'Пока не разобрал. Попробуй «погулять бесплатно», «с детьми под крышей» или «тихое свидание до 1500».']),['Что умеешь','Кофе до 500','Погулять бесплатно','С детьми под крышей']);
      return;
    }
    search(patch,false);
    };
    const viaChat=()=>{
      const ch=window.M4Chat&&window.M4Chat.reply(t,chatCtx());
      if (ch){ renderChat(ch); return }
      tail();
    };
    if (window.M4Talk){
      busy=true;
      window.M4Talk.reply(t,chatCtx()).then(r=>{
        busy=false;
        if (r){ renderChat(r); return }
        viaChat();
      },()=>{ busy=false; viaChat() });
      return;
    }
    viaChat();
  }
  function detail(p){
    const st=isOpen(p);
    const bits=[`${p.name} — ${p.cat.toLowerCase()}${p.area?', '+p.area+' район':''}.`];
    if (p.lead) bits.push(p.lead);
    bits.push(`По деньгам: ${p.budgetText||'уточняется'}. Лучшее время: ${p.best||'любое'}. График: ${p.hoursText||'смотри в карточке'}${st===true?', сейчас открыто':st===false?', сейчас закрыто':''}.`);
    if (p.minus) bits.push('Честный минус: '+p.minus);
    if (p.checked) bits.push('Проверяли '+p.checked.split('-').reverse().join('.')+'.');
    shown=[p];
    busy=true; const tp=typing();
    setTimeout(()=>{tp.remove();rest();busy=false;
      const b=bubble('ai'); b.append(node('p','m4a-say',bits[0]));
      bits.slice(1).forEach(x=>b.append(node('p','m4a-p',x)));
      const ol=node('ol','m4a-cards'); ol.append(card(p)); b.append(ol);
      speak(bits.join(' ')); setChips(['Ещё варианты','Похожие места','Как добраться','Сбросить условия']); down();
    },420);
  }

  /* ── ввод, голос ── */
  form.addEventListener('submit',e=>{e.preventDefault();const t=input.value.trim();if(!t)return;input.value='';handle(t)});
  wipe.addEventListener('click',()=>{resetSession();greet()});
  close.addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{document.body.classList.remove('m4a-open');try{speechSynthesis.cancel()}catch(e){}if(recog){try{recog.stop()}catch(e){}recog=null;mic.classList.remove('rec')}resetSession()});
  voiceBtn.addEventListener('click',()=>{
    voice=!voice; voiceBtn.classList.toggle('on',voice); voiceBtn.setAttribute('aria-pressed',String(voice));
    voiceBtn.title=voice?'Выключить озвучку':'Озвучивать ответы';
    if(!voice)try{speechSynthesis.cancel()}catch(e){}
    ai(voice?'Включаю голос. Буду читать ответы вслух.':'Выключил голос. Пишу текстом.');
  });
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if (!SR) mic.hidden=true;
  else {
    mic.addEventListener('click',()=>{
      if (recog){try{recog.stop()}catch(e){}recog=null;mic.classList.remove('rec');return}
      try{
        recog=new SR(); recog.lang='ru-RU'; recog.interimResults=true; recog.maxAlternatives=1;
        mic.classList.add('rec');
        recog.onresult=e=>{let f='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];input.value=r[0].transcript;if(r.isFinal)f=r[0].transcript}
          if(f){input.value='';handle(f)}};
        recog.onerror=()=>{mic.classList.remove('rec');recog=null};
        recog.onend=()=>{mic.classList.remove('rec');recog=null};
        recog.start();
      }catch(e){mic.classList.remove('rec');recog=null}
    });
  }

  function greet(){
    const p=partOfDay();
    const hello={утро:'Доброе утро',день:'Привет',вечер:'Добрый вечер',ночь:'Полуночник'}[p];
    ai(`${hello}${firstName()?', '+firstName():''}! Я Местик Ai — ассистент команды Месте4ко. Понимаю живую речь и подбираю места из проверенного каталога ${CITYNAME||'города'}. Сейчас ${cityTime()}, открыто ${openCount()} мест. Можно просто поболтать или сразу сказать, чего хочется.`);
    const pd=partOfDay();
    setChips(pd==='ночь'?['Что открыто сейчас','Кофе рядом','Что умеешь','Просто поболтать']:pd==='утро'?['Кофе рядом','Поесть','Что умеешь','Куда пойти сейчас']:pd==='вечер'?['Поесть','Прогулка','Кофе рядом','Что умеешь']:['Поесть','Прогулка','Что умеешь','Куда пойти сейчас']);
  }
  function resetSession(){
    log.replaceChildren(); chips.replaceChildren();
    filters={}; offset=0; shown=[]; pending=null; busy=false;
    mem={name:'',likes:{},dislikes:[],mood:'',last:[]};
    if(window.M4Chat)window.M4Chat.reset();
    if(window.M4Human)window.M4Human.reset();
    if(window.M4Talk)window.M4Talk.reset();
    clearTimeout(idleT); dlg.removeAttribute('data-mood');
    jump.hidden=true; rest();
  }
  const openDlg=()=>{
    document.body.classList.add('m4a-open');
    if(!dlg.open)dlg.showModal();
    if(!log.childElementCount){greet(); if(!m4startFired2){m4startFired2=true;mGoal('m4ai_start')}}
    setTimeout(()=>input.focus(),80); down(); armIdle();
  };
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
  wire(); setInterval(wire,500);

  function themeSync(){
    const m=document.querySelector('meta[name="theme-color"]'); if(!m)return;
    const bg=getComputedStyle(document.body).backgroundColor||'#FFF6E8';
    if (m.getAttribute('content')!==bg) m.setAttribute('content',bg);
  }
  themeSync(); setInterval(themeSync,1500);

  window.M4AiBridge={node:node,btn:btn,bubble:bubble,ai:ai,setChips:setChips,down:down,
    pool:pool,parse:parse,byName:byName,actMatch:actMatch,dlg:dlg,money:money,city:CITYNAME,
    goal:(typeof mGoal==='function'?mGoal:function(){}),openPlace:openPlace,search:search,criteria:criteria};

  /* ── планировщик: «план на вечер» ── */
  function planIntent(s){
    if(!/план|маршрут на|что делать вечером|чем заняться вечером|что поделать/.test(s)) return null;
    let sc=partOfDay();
    if(/на вечер|вечером/.test(s)) sc='вечер';
    else if(/на ночь|ночью|поздно|ночной/.test(s)) sc='ночь';
    else if(/на утро|утром|завтрак/.test(s)) sc='утро';
    else if(/на день|днем|днём/.test(s)) sc='день';
    if(/свидани|для двоих|с девушкой|романти/.test(s)) sc='свидание';
    return {scenario:sc};
  }
  function planRoles(sc){
    if(sc==='вечер') return [['Ужин',p=>p.cat==='Поесть'],['Прогулка',p=>p.cat==='Погулять'||p.cat==='Парк'],['Десерт или кофе',p=>(p.tags||[]).includes('кофе')||p.cat==='Поесть']];
    if(sc==='ночь') return [['Поздний ужин',p=>p.cat==='Поесть'],['Ночная прогулка',p=>p.cat==='Погулять'||p.cat==='Парк']];
    if(sc==='утро') return [['Завтрак или кофе',p=>p.cat==='Поесть'],['Прогулка',p=>p.cat==='Погулять']];
    if(sc==='день') return [['Обед',p=>p.cat==='Поесть'],['Музей или парк',p=>p.cat==='Музей'||p.cat==='Парк'||p.cat==='Необычное'],['Кофе',p=>(p.tags||[]).includes('кофе')||p.cat==='Поесть']];
    if(sc==='свидание') return [['Ужин вдвоём',p=>p.cat==='Поесть'],['Прогулка',p=>p.cat==='Погулять'],['Театр или кино',p=>p.cat==='Театр'||p.cat==='Кино']];
    return [['Еда',p=>p.cat==='Поесть'],['Прогулка',p=>p.cat==='Погулять']];
  }
  function pickFor(matcher,used,stepCap,c){
    let list=pool.filter(p=>!used.has(p.id)&&!mem.dislikes.includes(p.id));
    list=list.filter(matcher);
    if(c.company)list=list.filter(p=>(p.company||[]).includes(c.company));
    if(c.setting==='in')list=list.filter(p=>p.indoor===true);
    if(c.setting==='out')list=list.filter(p=>p.indoor===false);
    if(c.district)list=list.filter(p=>p.area===c.district);
    if(stepCap!=null)list=list.filter(p=>(p.budget&&Number.isFinite(p.budget[1])&&p.budget[1]<=stepCap)||(p.budgetText&&/бесплатн|бесплатно/i.test(p.budgetText)));
    const open=list.filter(p=>isOpen(p)===true);
    const src=open.length?open:list;
    src.sort((a,b)=>String(b.checked).localeCompare(String(a.checked)));
    return src[0]||null;
  }
  function buildAndShowPlan(hit,raw){
    const c=parse(raw)||{};
    const roles=planRoles(hit.scenario);
    const used=new Set();
    const stepCap=c.budget!=null?Math.floor(c.budget/(c.total?(c.group||2):roles.length)):null;
    const plan=[];
    roles.forEach(r=>{const p=pickFor(r[1],used,stepCap,c);if(p){plan.push({p,label:r[0]});used.add(p.id)}});
    if(!plan.length){ai('Под такой план пока ничего не нашлось. Попробуй убрать бюджет или район.');setChips(['Сбросить условия','План на вечер','Куда пойти сейчас']);return}
    renderPlan(plan,hit.scenario);
    mGoal('m4ai_plan');
  }
  function renderPlan(plan,scenario){
    const b=bubble('ai');
    b.append(node('p','m4a-ktitle','План на '+scenario+' · '+CITYNAME));
    const ol=node('ol','m4a-plan');
    const startH=cityDate().getHours();
    let total=0;
    plan.forEach((x,i)=>{
      const li=node('li','m4a-plan-step');
      const t=new Date();t.setHours(startH+i*2,0,0,0);
      const hh=String(t.getHours()).padStart(2,'0');
      li.append(node('span','m4a-step-n',String(i+1)));
      const info=node('div','m4a-step-info');
      const head=node('div','m4a-step-head');
      head.append(node('b',null,x.p.name),node('span','m4a-step-time','≈ '+hh+':00'));
      info.append(head);
      info.append(node('p','m4a-note',x.label+' · '+(x.p.budgetText||'цена уточняется')));
      if(x.p.minus)info.append(node('p','m4a-note','Минус: '+x.p.minus));
      const acts=node('div','m4a-actions');
      const o=btn('Открыть','m4a-outline');o.addEventListener('click',()=>{dlg.close();openPlace(x.p.id)});acts.append(o);
      if(typeof placeRoute==='function'&&Number.isFinite(x.p.lat)&&Number.isFinite(x.p.lng)){const r=node('a','m4a-outline','Маршрут');Object.assign(r,{href:placeRoute(x.p),target:'_blank',rel:'noopener'});acts.append(r)}
      info.append(acts);
      li.append(info);
      if(i<plan.length-1&&window.M4Tools){
        const dd=window.M4Tools.dist(x.p,plan[i+1].p);
        if(dd!=null)info.append(node('p','m4a-hop','\u2193 '+window.M4Tools.walkMin(dd)+' мин пешком \u00b7 '+window.M4Tools.fmtDist(dd)));
      }
      ol.append(li);
      total+=(x.p.budget&&x.p.budget[1])||0;
    });
    b.append(ol);
    b.append(node('p','m4a-plan-total','Итого: '+(total>0?'~'+money.format(total)+' ₽ на компанию':'многое бесплатно')+' · '+plan.length+' места'));
    const row=node('div','m4a-actions');
    const share=btn('Поделиться планом','m4a-outline');share.addEventListener('click',()=>sharePlan(plan,scenario));
    const redo=btn('Перестроить','m4a-ghost');redo.addEventListener('click',()=>{ai('Перестраиваю.');setTimeout(()=>buildAndShowPlan({scenario},'план на '+scenario),420)});
    row.append(share,redo);
    if(window.M4Tools){
      const TT=window.M4Tools;
      const cal=btn('В календарь','m4a-outline');
      cal.addEventListener('click',function(){TT.download('meste4ko-plan.ics',TT.ics(plan,CITYNAME),'text/calendar');ai('Календарь сохранён — открой файл, и план встанет в расписание.')});
      row.append(cal);
      const ru=TT.routeUrl(plan.map(function(x){return x.p}));
      if(ru){const wk=node('a','m4a-outline','Пеший маршрут');wk.href=ru;wk.target='_blank';wk.rel='noopener';row.append(wk)}
    }
    b.append(row);
    down();
  }
  function roundRect2(c2,x,y,w,h,r){c2.beginPath();c2.moveTo(x+r,y);c2.arcTo(x+w,y,x+w,y+h,r);c2.arcTo(x+w,y+h,x,y+h,r);c2.arcTo(x,y+h,x,y,r);c2.arcTo(x,y,x+w,y,r);c2.closePath()}
  function planImage(plan,scenario){
    return new Promise(res=>{
      try{
        const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;
        const c2=cv.getContext('2d');
        const g=c2.createLinearGradient(0,0,1080,1350);g.addColorStop(0,'#FFF6E9');g.addColorStop(1,'#FFE7CB');
        c2.fillStyle=g;c2.fillRect(0,0,1080,1350);
        c2.fillStyle='#193F3A';c2.font='700 64px Lora, Georgia, serif';
        c2.fillText('План на '+scenario,72,150);
        c2.font='600 34px "Golos Text", system-ui, sans-serif';c2.fillStyle='#4C6660';
        c2.fillText('Месте4ко · '+CITYNAME,72,210);
        let y=300,total=0;
        plan.forEach((x,i)=>{
          c2.fillStyle='#FFFFFF';roundRect2(c2,72,y,936,150,24);c2.fill();
          c2.fillStyle='#F26B4F';c2.beginPath();c2.arc(130,y+75,34,0,6.2832);c2.fill();
          c2.fillStyle='#FFF';c2.font='800 34px "Golos Text", sans-serif';c2.textAlign='center';c2.fillText(String(i+1),130,y+87);c2.textAlign='left';
          c2.fillStyle='#193F3A';c2.font='700 36px "Golos Text", sans-serif';
          c2.fillText(x.p.name.slice(0,30),190,y+62);
          c2.fillStyle='#4C6660';c2.font='500 28px "Golos Text", sans-serif';
          c2.fillText(x.label+' · '+(x.p.budgetText||'цена уточняется'),190,y+112);
          y+=170; total+=(x.p.budget&&x.p.budget[1])||0;
        });
        c2.fillStyle='#193F3A';c2.font='800 36px "Golos Text", sans-serif';
        c2.fillText('Итого: '+(total>0?'~'+money.format(total)+' ₽':'многое бесплатно'),72,1180);
        c2.fillStyle='#0E8577';c2.font='600 30px "Golos Text", sans-serif';
        c2.fillText('месте4ко.рф — проверенные места с честным минусом',72,1250);
        cv.toBlob(b=>res(b),'image/png');
      }catch(e){res(null)}
    });
  }
  function dlBlob(b){const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download='meste4ko-plan.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);ai('План сохранён картинкой.')}
  function sendBlob(b){
    const f=new File([b],'meste4ko-plan.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});
    if(window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write)return navigator.clipboard.write([new ClipboardItem({'image/png':b})]).then(()=>ai('План скопирован — вставляй в чат.'),()=>dlBlob(b));
    dlBlob(b);
  }
  function sharePlan(plan,scenario){
    mGoal('m4ai_plan_share');
    planImage(plan,scenario).then(b=>{if(b)sendBlob(b);else ai('Не получилось собрать картинку плана.')});
  }
  /* ── похожие места ── */
  function findSimilarShow(){
    const seed=(shown&&shown[0])||pool.find(p=>p.id===mem.last[0]);
    if(!seed){ai('Сначала покажи или выбери место — тогда найду похожие.');setChips(['Куда пойти сейчас','Что открыто сейчас']);return}
    let list=pool.filter(p=>p.id!==seed.id&&!mem.dislikes.includes(p.id)&&!shown.some(x=>x.id===p.id));
    list=list.filter(p=>p.cat===seed.cat||(p.mood||[]).some(m=>(seed.mood||[]).includes(m)));
    list.sort((a,b)=>String(b.checked).localeCompare(String(a.checked)));
    const top=list.slice(0,3);
    if(!top.length){ai('Похожих пока не нашлось. Попробуй другую категорию.');setChips(['Куда пойти сейчас','Что-нибудь необычное']);return}
    const b=bubble('ai');
    b.append(node('p','m4a-say','Похожие на '+seed.name+':'));
    const ol=node('ol','m4a-cards');ol.append(...top.map(card));b.append(ol);
    shown=top;
    setChips(['Ещё варианты','Похожие ещё','Сбросить условия']);
    down();
  }

})();
