/* Месте4ко · окна: центр, сброс прокрутки, крестик у всех */
(function(){
if(window.__m4dlg)return;window.__m4dlg=1;
function ensureX(d){
 if(!d||d.querySelector('.dlg-x'))return;
 var b=document.createElement('button');
 b.className='dlg-x';b.type='button';b.setAttribute('data-close','');
 b.setAttribute('aria-label','Закрыть');b.textContent='✕';
 d.insertBefore(b,d.firstChild);
}
function reset(d){
 if(!d)return;
 d.scrollTop=0;
 var b=d.querySelector('.dlg-b');if(b)b.scrollTop=0;
 var f=d.querySelector('.dlg-form');if(f)f.scrollTop=0;
 var l=d.querySelector('.src-list');if(l)l.scrollTop=0;
}
var all=document.querySelectorAll('dialog');
for(var i=0;i<all.length;i++)ensureX(all[i]);
if(typeof showDialog==='function'){
 var _show=showDialog;
 showDialog=function(d){
  ensureX(d);
  _show(d);
  reset(d);
  requestAnimationFrame(function(){reset(d)});
 };
}
document.addEventListener('click',function(e){
 var x=e.target.closest?e.target.closest('.dlg-x'):null;
 if(!x)return;
 var d=x.closest('dialog');
 if(d&&d.open)d.close();
},true);
if('MutationObserver'in window){
 new MutationObserver(function(muts){
  for(var i=0;i<muts.length;i++){
   var added=muts[i].addedNodes;
   for(var j=0;j<added.length;j++){
    var n=added[j];
    if(n.nodeType===1&&n.tagName==='DIALOG')ensureX(n);
   }
  }
 }).observe(document.body,{childList:true});
}
})();
