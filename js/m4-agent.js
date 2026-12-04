/* Месте4ко · агент: Fuse-поиск мест, Tracery-реплики, морфология, генерация */
window.M4Agent=(function(){
let fuse=null,gram=null;
function places(){return (typeof PLACES!=='undefined'&&Array.isArray(PLACES))?PLACES:[]}
function index(){
  if(fuse||typeof window.Fuse!=='function')return fuse;
  const list=places().filter(p=>p&&p.id&&!p.draft);
  if(!list.length)return null;
  fuse=new window.Fuse(list,{keys:[{name:'name',weight:.6},{name:'lead',weight:.2},{name:'cat',weight:.1},{name:'area',weight:.1}],threshold:.42,ignoreLocation:true,minMatchCharLength:2});
  return fuse;
}
function findPlace(q){
  const f=index();if(!f||!q)return null;
  const r=f.search(String(q).slice(0,60),{limit:3});
  return r&&r.length?r[0].item:null;
}
function similar(p,n){
  const f=index();if(!f||!p)return [];
  return f.search(p.name+' '+(p.cat||''),{limit:(n||3)+1}).map(x=>x.item).filter(x=>x.id!==p.id).slice(0,n||3);
}
const G={
  origin:['#hello# #who#','#hello# #offer#'],
  hello:['Привет.','О, привет.','Здорово.','Рад тебя видеть.'],
  who:['Я Местик, нейросеть команды Месте4ко.','На связи Местик.','Местик тут.'],
  offer:['Расскажи, чего хочется.','Куда пойдём?','Что ищем сегодня?'],
  found:['Нашёл вот что:','Смотри, что есть:','Под это подходит:','Держи варианты:'],
  miss:['Не разобрал.','Пока не понял.','Мимо.'],
  ask:['Скажи проще: занятие и бюджет.','Попробуй «кофе до 500».','Например: «погулять бесплатно в центре».'],
  story:['Про город могу так:','Слушай:','Вот что складывается из наших проверок:']
};
function grammar(){
  if(gram||!window.tracery)return gram;
  try{gram=window.tracery.createGrammar(G);gram.addModifiers(window.tracery.baseEngModifiers)}catch(e){gram=null}
  return gram;
}
function say(key){
  const g=grammar();
  if(!g)return null;
  try{return g.flatten('#'+key+'#')}catch(e){return null}
}
function analyze(t){return window.M4NLP?window.M4NLP.intent(t):{intent:null,score:0}}
function story(){
  const s=window.M4Markov?window.M4Markov.generate(24):null;
  if(!s)return null;
  const lead=say('story')||'Про город:';
  return lead+' '+s;
}
return {findPlace,similar,say,analyze,story,ready:function(){return !!index()}};
})();
