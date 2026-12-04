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
var KRUGICON='<circle cx="12" cy="12" r="7.2"/><circle cx="12" cy="12" r="2.3"/><path d="M12 2.3v2.3M21.7 12h-2.3M12 21.7v-2.3M2.3 12h2.3"/>';
function mobileTab(){
  var mn=document.getElementById('mobileNav');if(!mn)return;
  var it=mn.querySelector('[data-nav="krug"]');
  if(!it){
    var src=mn.querySelector('[data-nav="map-sec"],[data-nav="map"]');
    if(src)it=src;
    else{var any=mn.querySelector('a,button');if(!any)return;it=any.cloneNode(true);mn.appendChild(it)}
    it.setAttribute('data-nav','krug');
    if(it.tagName==='A')it.setAttribute('href','#krug');
    var sp=it.querySelector('span');if(sp)sp.textContent='Круг';else it.textContent='Круг';
    var sv=it.querySelector('svg');
    if(sv){sv.setAttribute('viewBox','0 0 24 24');sv.innerHTML=KRUGICON}
    else{var ns=document.createElementNS('http://www.w3.org/2000/svg','svg');ns.setAttribute('viewBox','0 0 24 24');ns.innerHTML=KRUGICON;it.insertBefore(ns,it.firstChild)}
    it.classList.add('nav-krug','mnav-krug');
  }
  it.classList.add('mnav-krug');
  if(!it.__krug){it.__krug=1;it.addEventListener('click',openKrug,true)}
}
function normalizeKrug(){
  var mn=document.getElementById('mobileNav');if(!mn)return;
  var it=mn.querySelector('[data-nav="krug"]');if(!it)return;
  var sib=mn.querySelector('[data-nav]:not([data-nav="krug"])');
  if(sib){
    var keep=it.className;
    it.className=sib.className;
    it.classList.add('mnav-krug');
    var cs=getComputedStyle(sib);
    it.style.display=cs.display;
    it.style.flexDirection=cs.flexDirection;
    it.style.alignItems=cs.alignItems;
    it.style.justifyContent=cs.justifyContent;
    it.style.padding=cs.padding;
    it.style.gap=cs.gap;
    it.style.flex=cs.flex;
    it.style.minWidth=cs.minWidth;
    it.style.height=cs.height;
    var ss=sib.querySelector('svg'),is=it.querySelector('svg');
    if(ss&&is){
      var g=getComputedStyle(ss);
      is.setAttribute('viewBox',ss.getAttribute('viewBox')||'0 0 24 24');
      is.style.width=g.width;is.style.height=g.height;
      is.style.flex='none';
      is.style.fill='none';
      is.style.stroke='currentColor';
      is.style.strokeWidth=g.strokeWidth&&g.strokeWidth!=='0px'?g.strokeWidth:'1.9';
      is.style.strokeLinecap='round';is.style.strokeLinejoin='round';
      is.style.filter='none';is.style.position='static';
    }
    var sp=sib.querySelector('span'),ip=it.querySelector('span');
    if(sp&&ip){
      var t=getComputedStyle(sp);
      ip.style.fontSize=t.fontSize;ip.style.fontWeight=t.fontWeight;
      ip.style.lineHeight=t.lineHeight;ip.style.letterSpacing=t.letterSpacing;
      ip.style.whiteSpace='nowrap';ip.style.position='static';
      ip.style.marginTop=t.marginTop;
    }
  }
}
function ensure(){
  mobileTab();
  normalizeKrug();
  var navs=document.querySelectorAll('nav');
  for(var i=0;i<navs.length;i++){
    var els=navs[i].querySelectorAll('a,button');
    for(var j=0;j<els.length;j++){
      var el=els[j],tx=(el.textContent||'').trim();
      if(/^Каталог/i.test(tx)&&el.parentNode){el.parentNode.removeChild(el);continue}
      if(/^Карта$/i.test(tx)){
        var sp=el.querySelector('span');
        if(sp)sp.textContent='Круг';else el.textContent='Круг';
        el.setAttribute('data-nav','krug');
        el.classList.add('nav-krug');
        if(el.tagName==='A')el.setAttribute('href','#krug');
        var sv=el.querySelector('svg');
        if(sv){sv.setAttribute('viewBox','0 0 24 24');sv.innerHTML=KRUGICON}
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
