/* Месте4ко · кнопка «Круг» в навигации вместо «Карты», каталог из меню убран */
(function(){
if(window.__m4krugnav)return;window.__m4krugnav=1;
var F={"globals": ["M4KrugOpen", "__m4krug"], "ids": ["krTitle", "krugDlg", "pdMapBtn"], "triggers": ["krug"]};
function api(){for(var i=0;i<F.globals.length;i++){var o=window[F.globals[i]];if(o&&(typeof o==='object'||typeof o==='function'))return o}return null}
function openKrug(e){
  if(e){e.preventDefault();e.stopPropagation()}
  var o=api(),ms=['open','show','openKrug','toggle','start','init','mount'];
  if(o){for(var i=0;i<ms.length;i++){if(typeof o[ms[i]]==='function'){try{o[ms[i]]();return}catch(err){}}}}
  if(typeof window.M4KrugOpen==='function'){window.M4KrugOpen();return}
  for(var j=0;j<F.ids.length;j++){var d=document.getElementById(F.ids[j]);
    if(d&&d.tagName==='DIALOG'){if(!d.open){try{d.showModal()}catch(err){d.setAttribute('open','')}}document.body.classList.add('lock');return}}
  var t=document.querySelector('[data-krug-open],#krugOpen,#krugBtn,#m4KrugBtn,#krugLaunch');
  if(t){t.click();return}
  document.dispatchEvent(new CustomEvent('m4:krug:open',{bubbles:true}));
}
window.M4KrugNavOpen=openKrug;
function ensure(){
  var navs=document.querySelectorAll('nav');
  for(var i=0;i<navs.length;i++){
    var els=navs[i].querySelectorAll('a,button');
    for(var j=0;j<els.length;j++){
      var el=els[j],tx=(el.textContent||'').trim();
      if(/^Каталог/i.test(tx)&&el.parentNode){el.parentNode.removeChild(el);continue}
      if(/^Карта$/i.test(tx)){el.textContent='Круг';el.setAttribute('data-nav','krug');el.classList.add('nav-krug');if(el.tagName==='A')el.setAttribute('href','#krug')}
      if(el.getAttribute('data-nav')==='krug'&&!el.__krug){el.__krug=1;el.addEventListener('click',openKrug,true)}
    }
  }
}
ensure();setInterval(ensure,600);
})();
