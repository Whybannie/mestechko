/* Месте4ко · авторы и лицензии фото на странице политики */
(function(){
var box=document.getElementById('creditsList');if(!box)return;
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
if(typeof PLACES==='undefined'){box.innerHTML='<p class="cr-empty">Список собирается на устройстве после открытия главной страницы.</p>';return}
var cache={};
try{
 var lazy=JSON.parse(localStorage.getItem('m4.ph.lazy')||'{}');
 for(var a in lazy)if(lazy[a]&&lazy[a].photo)cache[a]=lazy[a];
}catch(e){}
['m4.ph.v4','m4.ph.v3','m4.ph.v2'].forEach(function(k){
 try{
  var o=JSON.parse(localStorage.getItem(k)||'{}');
  var pl=o&&o.data&&o.data.places;
  if(pl)for(var b in pl)if(pl[b]&&pl[b].photo&&!cache[b])cache[b]=pl[b];
 }catch(e){}
});
var rows=[],n=0;
PLACES.forEach(function(p){
 var h=cache[p.id]||(p.photo?{photo:p.photo,credit:p.credit}:null);
 if(!h||!h.photo)return;
 var cr=h.credit||{};n++;
 rows.push('<li><img class="cr-th" src="'+esc(h.photo)+'" alt="" loading="lazy" onerror="this.remove()">'+
  '<div><b>'+esc(p.name)+'</b><span>'+esc(cr.author||'автор не указан')+' · '+esc(cr.license||'свободная лицензия')+
  (cr.note?' · '+esc(cr.note):'')+'</span>'+
  (cr.page?'<a href="'+esc(cr.page)+'" target="_blank" rel="noopener">Источник и лицензия</a>':'')+'</div></li>');
});
box.innerHTML=n
 ? '<p class="cr-count">Загружено снимков: '+n+'</p><ul class="cr-list">'+rows.join('')+'</ul>'
 : '<p class="cr-empty">На этом устройстве снимки ещё не подгружались. Откройте <a href="./">главную страницу</a> — авторы и лицензии появятся здесь автоматически.</p>';
})();
