/* Месте4ко · довесок: кнопка «Поделиться» в карточке + эмодзи в пустых иконках подборок */
(function(){
if(window.__m4extras)return;window.__m4extras=1;

/* 1. Кнопка «Поделиться» в диалоге места */
var SH='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11"/><path d="M8 7l4-4 4 4"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';
function addShare(){
  var act=document.querySelector('#placeDlg .dlg-actions');
  if(!act||act.querySelector('#pdShare'))return;
  var b=document.createElement('button');
  b.type='button';b.id='pdShare';b.className='btn btn-sharebtn';
  b.innerHTML=SH+'<span>Поделиться</span>';
  b.addEventListener('click',function(){
    var id=(typeof currentId!=='undefined')?currentId:null;if(!id)return;
    var p=null;
    if(typeof PLACES!=='undefined')for(var i=0;i<PLACES.length;i++)if(PLACES[i].id===id)p=PLACES[i];
    var u;try{u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('place',id)}catch(e){return}
    var url=u.toString();
    var text=(p?p.name+' — ':'')+'куда сходить, цены и один честный минус · Месте4ко';
    if(navigator.share){navigator.share({title:'Месте4ко',text:text,url:url}).catch(function(){});return}
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(function(){if(typeof toast==='function')toast('Ссылка скопирована')},function(){if(typeof toast==='function')toast(url)});
      return;
    }
    if(typeof toast==='function')toast(url);
  });
  act.appendChild(b);
}
addShare();
if('MutationObserver'in window){
  var pd=document.getElementById('placeDlg');
  if(pd)new MutationObserver(addShare).observe(pd,{childList:true,subtree:true});
}

/* 2. Ссылка ?place= открывает нужную карточку */
try{
  var pid=new URL(location.href).searchParams.get('place');
  if(pid&&typeof PLACES!=='undefined'){
    setTimeout(function(){
      var ok=false;for(var i=0;i<PLACES.length;i++)if(PLACES[i].id===pid)ok=true;
      if(ok&&typeof openPlace==='function')openPlace(pid);
    },700);
  }
}catch(e){}

/* 3. Эмодзи туда, где иконка подборки пустая */
function emojiFor(t){
  t=(t||'').toLowerCase();
  if(/зим|снег|мороз|новогод/.test(t))return['❄️','#CFE6F5'];
  if(/свидан|роман|вдвоём|вдвоем/.test(t))return['💗','#FBD3E4'];
  if(/ноч|поздн/.test(t))return['🌙','#D9DCF2'];
  if(/дет|ребён|ребен/.test(t))return['🧸','#FFE3C9'];
  if(/кофе|поесть|еда|голод/.test(t))return['🍽️','#DFF0E4'];
  if(/дешев|бюджет|2000|1000|500/.test(t))return['💸','#DFF0E4'];
  if(/работ|ноутбук|учёб|учеб/.test(t))return['💻','#E2E9F5'];
  if(/необыч|вау|стран/.test(t))return['✨','#F3E3F5'];
  return['📍','#DFF0E4'];
}
function fixIcons(){
  var cards=document.querySelectorAll('.col,.col-feat');
  for(var i=0;i<cards.length;i++){
    var ic=cards[i].querySelector('.ic');
    if(!ic||ic.querySelector('.colej'))continue;
    var svg=ic.querySelector('svg');
    if(svg&&svg.innerHTML.trim())continue;
    var h=cards[i].querySelector('h3');
    var pair=emojiFor(h?h.textContent:'');
    var bg=ic.style.background||'';
    if(!bg||/undefined/.test(bg))ic.style.background=pair[1];
    ic.innerHTML='<span class="colej" aria-hidden="true">'+pair[0]+'</span>';
  }
}
if(typeof renderCols==='function'){
  var _rc=renderCols;
  renderCols=function(){var r=_rc.apply(this,arguments);fixIcons();return r};
}
fixIcons();
if('MutationObserver'in window){
  var cg=document.getElementById('colGrid')||document.getElementById('colFeatured');
  if(cg)new MutationObserver(function(){fixIcons()}).observe(cg,{childList:true,subtree:true});
}
})();
