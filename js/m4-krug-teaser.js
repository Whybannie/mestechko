/* Месте4ко · Круг: полноширинный раздел и окно «в разработке» */
(function(){
if(window.__m4krugteaser)return;window.__m4krugteaser=1;
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
var POINTS=['Закрытые подборки только для своих','Совместный план на вечер в один тап','Честные минусы от людей, которым доверяешь'];
function band(){
  var old=document.getElementById('krug');if(old&&old.classList.contains('krug-band'))return old;
  var s=el('section','krug-band');s.id='krug';
  s.innerHTML=[
   '<div class="kb-bg" aria-hidden="true"><i class="kb-orb a"></i><i class="kb-orb b"></i><i class="kb-orb c"></i><i class="kb-grain"></i></div>',
   '<div class="kb-in">',
     '<div class="kb-copy">',
       '<span class="kb-eyebrow">Скоро в Месте4ко</span>',
       '<h2 class="kb-title">Круг<span class="kb-dotmark"></span></h2>',
       '<p class="kb-sub">Свой круг по городу</p>',
       '<p class="kb-lead">Места, куда идут свои. Закрытые подборки, рекомендации от людей, которым ты доверяешь, и общий план на вечер — без ленты ради ленты.</p>',
       '<ul class="kb-points">'+POINTS.map(function(p){return '<li><i></i>'+p+'</li>'}).join('')+'</ul>',
       '<div class="kb-row">',
         '<button type="button" class="kb-cta" data-krug-soon>Что внутри<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button>',
         '<span class="kb-status"><i></i>Раздел в разработке</span>',
       '</div>',
     '</div>',
     '<div class="kb-art" aria-hidden="true">',
       '<div class="kb-rings">',
         '<span class="kb-ring r1"></span><span class="kb-ring r2"></span><span class="kb-ring r3"></span>',
         '<span class="kb-orbit o1"><b class="kb-node n1"></b></span>',
         '<span class="kb-orbit o2"><b class="kb-node n2"></b><b class="kb-node n3"></b></span>',
         '<span class="kb-orbit o3"><b class="kb-node n4"></b></span>',
         '<span class="kb-core"><b>К</b><em>круг</em></span>',
       '</div>',
     '</div>',
   '</div>'
  ].join('');
  var map=document.getElementById('map-sec');
  if(map&&map.parentNode)map.parentNode.insertBefore(s,map);
  else{var f=document.querySelector('footer');if(f&&f.parentNode)f.parentNode.insertBefore(s,f);else document.body.appendChild(s)}
  return s;
}
/* G1-END */
var FEATURES=[
 ['Свой круг','Личное пространство, где места видишь только ты. Приглашения откроем позже — сначала соберём все системы круга.','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z'],
 ['Закрытые подборки','Адреса, которые не попадают в общий каталог: тихие дворы, свои кофейни, места «по знакомству».','M4 7h16M4 12h10M4 17h7'],
 ['План на вечер','Собираешь маршрут из трёх мест и кидаешь кругу одним сообщением — картинкой, а не ссылкой.','M5 19V6l7-3 7 3v13M9 19v-6h6v6'],
 ['Честные минусы','Свои пишут как есть: где шумно, где очередь, где переоценено. Без накруток и вежливых отзывов.','M12 4l8 14H4L12 4Zm0 5v4m0 3h.01'],
 ['Я рядом','Метка «я тут» на карте круга — чтобы собраться спонтанно, а не переписываться полчаса.','M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11Zm0-8.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z'],
 ['Общие впечатления','Круг копит свои истории: кто где был, что зашло, куда вернёмся. Память места, а не счётчик лайков.','M4 6h16v12H4zM4 10h16M9 18v-8']
];
var STAGES=[
 ['Каркас раздела и навигация','готово','done'],
 ['Личный круг и свои места','собираем сейчас','active'],
 ['Закрытые подборки и минусы','следующий шаг','next'],
 ['Приглашения и совместные планы','после всех систем круга','next']
];
function dialog(){
  var d=document.getElementById('krugSoon');if(d)return d;
  d=el('dialog','ks');d.id='krugSoon';d.setAttribute('aria-labelledby','ksTitle');
  d.innerHTML=[
   '<div class="ks-shell">',
    '<header class="ks-head">',
      '<span class="ks-mark" aria-hidden="true"><i></i></span>',
      '<span class="ks-brand">Круг<b>Месте4ко</b></span>',
      '<button type="button" class="ks-x" aria-label="Закрыть">×</button>',
    '</header>',
    '<div class="ks-body">',
      '<span class="ks-badge"><i></i>Раздел в разработке</span>',
      '<h2 id="ksTitle" class="ks-title">Здесь будет ваш <em>круг</em></h2>',
      '<p class="ks-lead">Мы ещё строим этот раздел — и вас ждёт очень крутое. Не рассылка и не лента ради ленты, а закрытое место, где город становится своим.</p>',
      '<div class="ks-grid">',
        FEATURES.map(function(f){return '<article class="ks-card"><span class="ks-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+f[2]+'"/></svg></span><b>'+f[0]+'</b><p>'+f[1]+'</p></article>'}).join(''),
      '</div>',
      '<div class="ks-road">',
        '<span class="ks-l">Как идёт работа</span>',
        STAGES.map(function(s){return '<div class="ks-step '+s[2]+'"><i></i><b>'+s[0]+'</b><span>'+s[1]+'</span></div>'}).join(''),
      '</div>',
      '<p class="ks-note">Приглашения появятся только после того, как соберём все системы круга. Сейчас раздел делаем для одного человека — чтобы он работал идеально.</p>',
    '</div>',
    '<footer class="ks-foot">',
      '<button type="button" class="ks-b ks-main" id="ksNotify">Напомнить, когда откроется</button>',
      '<button type="button" class="ks-b" id="ksCopy">Скопировать ссылку</button>',
      '<a class="ks-b" href="mailto:meste4ko.support@gmail.com?subject=Круг%20Месте4ко">Написать редакции</a>',
    '</footer>',
   '</div>'
  ].join('');
  document.body.appendChild(d);
  return d;
}
/* G2-END */
var NK='m4.krug.notify';
function notified(){try{return localStorage.getItem(NK)==='1'}catch(e){return false}}
function paintNotify(){
  var b=document.getElementById('ksNotify');if(!b)return;
  var on=notified();
  b.classList.toggle('on',on);
  b.textContent=on?'Напомним при запуске ✓':'Напомнить, когда откроется';
}
function toast(m){
  if(typeof window.toast==='function'){window.toast(m);return}
  var t=document.getElementById('krugToast');
  if(!t){t=el('div','ks-toast');t.id='krugToast';document.body.appendChild(t)}
  t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('show')},2600);
}
function open(e){
  if(e&&e.preventDefault){e.preventDefault();e.stopPropagation()}
  var d=dialog();paintNotify();
  if(!d.open){try{d.showModal()}catch(err){d.setAttribute('open','')}}
  document.body.classList.add('lock');
  var x=d.querySelector('.ks-x');if(x)setTimeout(function(){x.focus()},60);
}
window.M4KrugNavOpen=open;window.M4KrugOpen=open;
function wire(){
  var b=band(),d=dialog();
  if(!b.__krug){b.__krug=1;b.addEventListener('click',function(ev){if(ev.target.closest('a'))return;open(ev)})}
  if(!d.__krug){
    d.__krug=1;
    d.querySelector('.ks-x').addEventListener('click',function(){d.close()});
    d.addEventListener('click',function(ev){if(ev.target===d)d.close()});
    d.addEventListener('close',function(){if(!document.querySelector('dialog[open]'))document.body.classList.remove('lock')});
    d.querySelector('#ksNotify').addEventListener('click',function(){
      try{localStorage.setItem(NK,notified()?'0':'1')}catch(e){}
      paintNotify();toast(notified()?'Отметили — напомним при запуске':'Отметку сняли');
    });
    d.querySelector('#ksCopy').addEventListener('click',function(){
      var u=location.origin+location.pathname+'#krug';
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(function(){toast('Ссылка скопирована')},function(){toast(u)});
      else toast(u);
    });
  }
  document.querySelectorAll('[data-nav="krug"],[data-krug-soon]').forEach(function(n){
    if(n.__krugT)return;n.__krugT=1;n.addEventListener('click',open,true);
  });
}
document.addEventListener('click',function(ev){
  var t=ev.target&&ev.target.closest?ev.target.closest('[data-nav="krug"],[data-krug-soon],.krug-band'):null;
  if(!t)return;if(ev.target.closest('a[href^="mailto"]'))return;
  ev.preventDefault();ev.stopPropagation();open();
},true);
function motion(){
  var b=document.getElementById('krug');if(!b)return;
  if('IntersectionObserver'in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){b.classList.add('in');io.disconnect()}})},{threshold:.18});
    io.observe(b);
  }else b.classList.add('in');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var art=b.querySelector('.kb-rings'),tick=false;
  window.addEventListener('scroll',function(){
    if(tick)return;tick=true;
    requestAnimationFrame(function(){
      tick=false;var r=b.getBoundingClientRect();
      if(r.bottom<-200||r.top>innerHeight+200||!art)return;
      var p=(innerHeight-r.top)/(innerHeight+r.height);
      art.style.transform='translate3d(0,'+((p-.5)*-34).toFixed(1)+'px,0)';
    });
  },{passive:true});
}
wire();motion();setInterval(wire,900);
if(location.hash==='#krug')setTimeout(function(){var b=document.getElementById('krug');if(b)b.scrollIntoView({behavior:'smooth',block:'start'})},600);
})();
/* G3-END */
