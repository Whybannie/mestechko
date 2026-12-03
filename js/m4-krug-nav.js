/* Месте4ко · «Круг» в навигации: открывает существующий модуль круга */
(function(){
if(window.__m4krugnav)return;window.__m4krugnav=1;
function apis(){
  var out=[],seen=[];
  ['M4Krug','Krug','M4KRUG','M4Circle'].forEach(function(n){if(window[n])out.push(window[n])});
  try{Object.keys(window).forEach(function(k){
    if(!/krug/i.test(k))return;
    var o=window[k];
    if(o&&(typeof o==='object'||typeof o==='function')&&seen.indexOf(o)<0){seen.push(o);out.push(o)}
  })}catch(e){}
  return out;
}
function openKrug(e){
  if(e&&e.preventDefault){e.preventDefault();e.stopPropagation()}
  var list=apis(),ms=['open','show','openKrug','toggle','start','init','mount','render'];
  for(var i=0;i<list.length;i++){
    var o=list[i];
    for(var j=0;j<ms.length;j++){
      if(typeof o[ms[j]]==='function'){try{o[ms[j]]();return true}catch(err){}}
    }
    if(typeof o==='function'){try{o();return true}catch(err){}}
  }
  if(typeof window.M4KrugOpen==='function'){window.M4KrugOpen();return true}
  var d=document.querySelector('dialog[id*="krug" i],dialog[class*="krug" i]');
  if(d){if(!d.open){try{d.showModal()}catch(err){d.setAttribute('open','')}}document.body.classList.add('lock');return true}
  var t=document.querySelector('[data-krug-open],#krugOpen,#krugBtn,#m4KrugBtn,#krugLaunch,[data-krug]');
  if(t){t.click();return true}
  document.dispatchEvent(new CustomEvent('m4:krug:open',{bubbles:true}));
  return false;
}
window.M4KrugNavOpen=openKrug;
/* K1-END */
function ensure(){
  var navs=document.querySelectorAll('nav');
  for(var i=0;i<navs.length;i++){
    var els=navs[i].querySelectorAll('a,button');
    for(var j=0;j<els.length;j++){
      var el=els[j],tx=(el.textContent||'').trim();
      if(/^Каталог/i.test(tx)&&el.parentNode){el.parentNode.removeChild(el);continue}
      if(/^Карта$/i.test(tx)){
        el.textContent='Круг';
        el.setAttribute('data-nav','krug');
        el.classList.add('nav-krug');
        if(el.tagName==='A')el.setAttribute('href','#krug');
      }
      if(el.getAttribute('data-nav')==='krug'&&!el.__krug){
        el.__krug=1;
        el.addEventListener('click',openKrug,true);
      }
    }
  }
}
ensure();
setInterval(ensure,600);
if(location.hash==='#krug')setTimeout(function(){openKrug()},900);
window.addEventListener('hashchange',function(){if(location.hash==='#krug')openKrug()});
})();
/* K2-END */
