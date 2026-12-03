/* Месте4ко · цели Яндекс Метрики (идентификатор Метрики к заявкам не добавляем) */
(function(){
if(window.__m4metrika)return;window.__m4metrika=1;
var ID=114774065;
function goal(n,p){try{if(typeof ym==='function')ym(ID,'reachGoal',n,p||{})}catch(e){}}
if(typeof openPlace==='function'){var _o=openPlace;openPlace=function(id){goal('card_open',{place:id});return _o(id)}}
document.addEventListener('click',function(e){
 var c=e.target&&e.target.closest?e.target.closest.bind(e.target):null;if(!c)return;
 if(c('#m4ShareOne,#pdShare'))goal('share_card');
 if(c('#pdSave'))goal('place_saved');
},true);
document.addEventListener('submit',function(e){
 var f=e.target;if(!f)return;
 if(f.id==='suggestForm'){
  goal('lead_new_place');
 }
 if(f.id==='reportForm')goal('lead_report');
},true);
})();
