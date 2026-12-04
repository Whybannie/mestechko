/* Месте4ко · агентные ответы: расстояние, график, сравнение, цепочка, бюджет */
(function(){
if(window.M4AgentUI)return;
const B=window.M4AiBridge, T=window.M4Tools;
if(!B||!T)return;
const node=B.node, btn=B.btn;
function box(title){
  const b=B.bubble('ai');
  if(title)b.append(node('p','m4a-ktitle',title));
  return b;
}
function metrics(b,items){
  const g=node('div','m4a-metrics');
  items.forEach(function(i){g.append(node('div','m4a-metric'+(i[2]?' '+i[2]:''),'<b>'+i[0]+'</b><span>'+i[1]+'</span>'))});
  b.append(g);
}
function showDistance(a,c){
  const d=T.dist(a,c), b=box('От «'+a.name+'» до «'+c.name+'»');
  if(d==null){b.append(node('p','m4a-p','У одного из мест нет координат — точное расстояние не посчитаю. Открой карточку, там есть маршрут.'));B.down();return}
  const m=T.walkMin(d);
  metrics(b,[[T.fmtDist(d),'по прямой'],[m+' мин','пешком'],[Math.max(2,Math.round(m/3))+' мин','на авто']]);
  b.append(node('p','m4a-hint',m<=12?'Рукой подать — можно смело связать эти два места в один вечер.':m<=30?'Прогулочное расстояние, закладывай полчаса не спеша.':'Далековато пешком — лучше транспорт или разнести по разным дням.'));
  const row=node('div','m4a-actions'), r=node('a','m4a-outline','Пешком на карте');
  r.href=T.routeUrl([a,c]);r.target='_blank';r.rel='noopener';row.append(r);b.append(row);B.down();
}
function showTiming(p){
  const t=T.timing(p), b=box(p.name+' — график');
  if(!t.known){b.append(node('p','m4a-p','График в карточке не размечен по часам. Ориентир: '+(p.hoursText||'уточни перед выходом')+'.'));B.down();return}
  if(t.open)metrics(b,[['открыто','сейчас','ok'],[t.closes,'закрывается'],[t.left+' мин','в запасе',t.left<45?'warn':'']]);
  else metrics(b,[['закрыто','сейчас','warn'],[t.opens,'открывается'],[t.opensIn+' мин','ждать']]);
  b.append(node('p','m4a-hint',t.open?(t.left<45?'Времени впритык — выезжай сейчас или выбери место с графиком подольше.':'Успеваешь спокойно. График обычный, не в реальном времени — перед выходом лучше сверить.'):'Пока закрыто. Могу подобрать похожее, что работает прямо сейчас.'));
  B.setChips(t.open?['Похожие места','Куда пойти сейчас','План на вечер']:['Что открыто сейчас','Похожие места']);
  B.down();
}
/* U1-END */
function showCompare(a,c){
  const rows=T.compareRows(a,c), b=box('Сравниваю'), tb=node('div','m4a-cmp');
  const head=node('div','m4a-cmp-row head');
  head.append(node('span','m4a-cmp-k',''),node('span','m4a-cmp-v',a.name),node('span','m4a-cmp-v',c.name));
  tb.append(head);
  rows.forEach(function(r){
    const line=node('div','m4a-cmp-row');
    line.append(node('span','m4a-cmp-k',r[0]),node('span','m4a-cmp-v',String(r[1])),node('span','m4a-cmp-v',String(r[2])));
    tb.append(line);
  });
  b.append(tb);
  const d=T.dist(a,c);
  if(d!=null)b.append(node('p','m4a-hint','Между ними '+T.fmtDist(d)+' — '+T.walkMin(d)+' мин пешком, можно совместить.'));
  const row=node('div','m4a-actions');
  [a,c].forEach(function(p){
    const o=btn('Открыть '+p.name,'m4a-outline');
    o.addEventListener('click',function(){B.dlg.close();B.openPlace(p.id)});
    row.append(o);
  });
  b.append(row);B.setChips(['План на вечер','Похожие места','Куда пойти сейчас']);B.down();
}
function showChain(parts){
  const found=[];
  parts.forEach(function(q){
    const patch=B.parse(q);
    let p=null;
    if(patch.activity){const c=B.pool.filter(function(x){return B.actMatch(x,patch.activity)});p=c[0]||null}
    if(!p)p=B.byName(q);
    if(p&&found.every(function(f){return f.id!==p.id}))found.push(p);
  });
  if(found.length<2){B.ai('Не смог собрать цепочку — назови два занятия проще, например «кофе и потом прогулка».');B.setChips(['Кофе и потом прогулка','Ужин и потом кино']);return}
  const pts=T.order(found), b=box('Цепочка на '+pts.length+' точки'), ol=node('ol','m4a-chain');
  let total=0;
  pts.forEach(function(p,i){
    const li=node('li','m4a-chain-i');
    li.append(node('span','m4a-step-n',String(i+1)));
    const info=node('div','m4a-step-info');
    info.append(node('b',null,p.name));
    info.append(node('p','m4a-note',(p.cat||'')+(p.budgetText?' · '+p.budgetText:'')));
    if(i<pts.length-1){
      const d=T.dist(p,pts[i+1]);
      if(d!=null){total+=d;info.append(node('p','m4a-hop','\u2193 '+T.walkMin(d)+' мин пешком · '+T.fmtDist(d)))}
    }
    li.append(info);ol.append(li);
  });
  b.append(ol);
  b.append(node('p','m4a-plan-total','Переходы: '+T.fmtDist(total)+' · около '+T.walkMin(total)+' мин пешком'));
  const row=node('div','m4a-actions'), r=node('a','m4a-outline','Пеший маршрут');
  r.href=T.routeUrl(pts);r.target='_blank';r.rel='noopener';row.append(r);
  const cal=btn('В календарь','m4a-outline');
  cal.addEventListener('click',function(){T.download('meste4ko-chain.ics',T.ics(pts.map(function(p){return {p:p,label:p.cat}}),B.city),'text/calendar');B.ai('Файл календаря сохранён — открой его, и точки встанут в расписание.')});
  row.append(cal);b.append(row);
  B.setChips(['План на вечер','Похожие места','Сбросить условия']);B.down();B.goal('m4ai_chain');
}
/* U2-END */
function handle(t,s){
  const cmp=s.match(/(?:сравни|сравнить)\s+(.+?)\s+(?:и|или|vs|с)\s+(.+)/u);
  if(cmp){
    const a=B.byName(cmp[1]), c=B.byName(cmp[2]);
    if(a&&c&&a.id!==c.id){showCompare(a,c);return true}
  }
  const dst=s.match(/(?:сколько идти|как далеко|далеко ли|расстояние|пешком)\s*(?:от|между)?\s*(.+?)\s+(?:до|и)\s+(.+)/u);
  if(dst){
    const a=B.byName(dst[1]), c=B.byName(dst[2]);
    if(a&&c&&a.id!==c.id){showDistance(a,c);return true}
  }
  if(/(успею|во сколько закр|до скольки|закроется|еще открыто|ещё открыто|сколько осталось)/.test(s)){
    const q=s.replace(/(успею ли я в|успею|во сколько закрывается|до скольки работает|закроется|еще открыто|ещё открыто|сколько осталось)/g,' ').trim();
    const p=B.byName(q);
    if(p){showTiming(p);return true}
  }
  const sp=s.match(/(\d[\d\s]{2,7})\s*(?:руб|р|₽)?\s*(?:на|поделить на|раздели на)\s*(\d|двоих|троих|четверых|пятерых)/u);
  if(sp){
    const map={двоих:2,троих:3,четверых:4,пятерых:5};
    const n=map[sp[2]]||parseInt(sp[2],10);
    const total=parseInt(sp[1].replace(/\s/g,''),10);
    const r=T.split(total,n);
    if(r){
      const b=box('Делим бюджет');
      metrics(b,[[B.money.format(r.per)+' ₽','на человека'],[String(r.people),'человек'],[B.money.format(r.total)+' ₽','всего']]);
      b.append(node('p','m4a-hint',r.rest?('Остаток '+r.rest+' ₽ — округлите в чью-то пользу.'):'Делится ровно, без остатка.'));
      B.setChips(['Места до '+r.per+' ₽','План на вечер','Бесплатно']);B.down();return true;
    }
  }
  const parts=T.chainParts(t);
  if(parts&&parts.length>1&&!/план на/.test(s)){showChain(parts);return true}
  return false;
}
window.M4AgentUI={handle:handle};
})();
/* U3-END */
