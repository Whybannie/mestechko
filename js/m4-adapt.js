/* Месте4ко · адаптация: реальный viewport, клавиатура, класс устройства, контроль переполнения. */
(function(){
if(window.__m4adapt)return;window.__m4adapt=1;
var d=document.documentElement,B=document.body;
function ua(){var s=navigator.userAgent||'';
  var iPad=/Macintosh/.test(s)&&navigator.maxTouchPoints>1||/iPad/.test(s);
  if(iPad)return 'ipados';
  if(/iPhone|iPod/.test(s))return 'ios';
  if(/Android/.test(s))return 'android';
  if(/Mac OS X/.test(s))return 'macos';
  if(/Windows/.test(s))return 'windows';
  if(/CrOS/.test(s))return 'chromeos';
  if(/Linux/.test(s))return 'linux';
  return 'other';}
function cls(){
  var w=innerWidth,h=innerHeight,coarse=matchMedia('(pointer:coarse)').matches;
  var k='desktop';
  if(w<600)k='phone';
  else if(w<1025)k='tablet';
  else if(w<1600)k=coarse?'tablet':'laptop';
  else if(w<2560)k='desktop';
  else if(w<3400)k='wide';
  else k='tv';
  if(h<520&&w>h)k='phone-landscape';
  d.dataset.device=k;d.dataset.os=ua();
  d.dataset.pointer=coarse?'coarse':'fine';
  d.dataset.dpr=(devicePixelRatio||1).toFixed(2);
  d.dataset.ratio=(w/h).toFixed(2);
  B.classList.toggle('is-touch',coarse);
}
function metrics(){
  var vv=window.visualViewport;
  var vh=innerHeight,sh=vv?vv.height:innerHeight;
  var kb=vv?Math.max(0,innerHeight-sh-vv.offsetTop):0;
  d.style.setProperty('--vh',(vh*0.01)+'px');
  d.style.setProperty('--svh',(sh*0.01)+'px');
  d.style.setProperty('--kb',kb+'px');
  B.classList.toggle('kb-open',kb>120);
  var nav=document.getElementById('mobileNav');
  d.style.setProperty('--ad-nav',(nav?nav.getBoundingClientRect().height:0)+'px');
}
var raf=0;
function soon(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;cls();metrics()})}
cls();metrics();
addEventListener('resize',soon,{passive:true});
addEventListener('orientationchange',function(){setTimeout(soon,120)});
if(window.visualViewport){visualViewport.addEventListener('resize',soon);visualViewport.addEventListener('scroll',soon)}
addEventListener('pageshow',soon);

/* контроль переполнения: находим то, что шире экрана */
function offenders(){
  var out=[],vw=innerWidth;
  document.querySelectorAll('body *').forEach(function(el){
    var cs=getComputedStyle(el);
    if(cs.position==='fixed'||cs.display==='none'||cs.visibility==='hidden')return;
    var r=el.getBoundingClientRect();
    if(r.width<1)return;
    if(r.right>vw+1||r.left<-1){
      out.push({tag:el.tagName.toLowerCase(),cls:(el.className||'').toString().slice(0,48),
        left:Math.round(r.left),right:Math.round(r.right),w:Math.round(r.width)});
    }
  });
  return out;
}
function smallTargets(){
  var out=[];
  if(!matchMedia('(pointer:coarse)').matches)return out;
  document.querySelectorAll('button,a[href],input,select,[role="button"]').forEach(function(el){
    var r=el.getBoundingClientRect();
    if(r.width<1||r.height<1)return;
    if(r.height<40||r.width<40)out.push({tag:el.tagName.toLowerCase(),cls:(el.className||'').toString().slice(0,40),w:Math.round(r.width),h:Math.round(r.height),txt:(el.textContent||'').trim().slice(0,24)});
  });
  return out;
}
function tinyInputs(){
  var out=[];
  document.querySelectorAll('input,textarea,select').forEach(function(el){
    var fs=parseFloat(getComputedStyle(el).fontSize)||0;
    if(fs&&fs<16)out.push({cls:(el.className||'').toString().slice(0,40),fontSize:fs});
  });
  return out;
}
function report(){
  var o=offenders(),t=smallTargets(),i=tinyInputs();
  console.group('[ADAPT] '+d.dataset.device+' · '+d.dataset.os+' · '+innerWidth+'×'+innerHeight+' @'+d.dataset.dpr+'x');
  console.log('переполнение по горизонтали:',o.length);if(o.length)console.table(o.slice(0,15));
  console.log('мелкие цели нажатия (<40px):',t.length);if(t.length)console.table(t.slice(0,15));
  console.log('поля со шрифтом <16px (iOS зумит):',i.length);if(i.length)console.table(i.slice(0,15));
  console.groupEnd();
  return {overflow:o,targets:t,inputs:i};
}
function fix(){
  var n=0;
  offenders().forEach(function(x){
    var els=document.querySelectorAll(x.tag+(x.cls?'.'+x.cls.trim().split(/\s+/).join('.'):''));
    els.forEach(function(el){el.style.minWidth='0';el.style.maxWidth='100%';n++});
  });
  console.log('[ADAPT] смягчено элементов:',n);return n;
}
window.M4Adapt={report:report,fix:fix,offenders:offenders,refresh:soon};
setTimeout(function(){var o=offenders();if(o.length)console.warn('[ADAPT] переполнение:',o.length,'— запусти M4Adapt.report()')},1500);
})();
