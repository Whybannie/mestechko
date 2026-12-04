/* Круг: токен приглашения сразу убираем из адресной строки, чтобы он не попал в аналитику */
(function(){var m=location.hash.match(/^#krug=([A-Za-z0-9_-]{22,64})$/);if(!m)return;
window.__krugInvite=m[1];try{sessionStorage.setItem('m4.krug.invite',m[1])}catch(e){}
try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}})();
/* Месте4ко · защита от показа в чужой рамке и согласие на куки: Яндекс Метрика грузится только после «Разрешить» */
(function(){
  if(self!==top && !/^https:\/\/metrika\.yandex\.(ru|com|by|kz)\//i.test(document.referrer)){
    document.documentElement.style.display='none';
    try{top.location=self.location.href}catch(e){}
    return;
  }
  var K='m4.consent.metrika',ID=114774065,onPolicy=/policy\.html$/.test(location.pathname);
  function get(){try{return localStorage.getItem(K)}catch(e){return null}}
  function set(v){try{v?localStorage.setItem(K,v):localStorage.removeItem(K)}catch(e){}}
  function loadMetrika(){
    if(window.ym)return;
    window.ym=function(){(window.ym.a=window.ym.a||[]).push(arguments)};window.ym.l=Date.now();
    var s=document.createElement('script');s.async=true;s.src='https://mc.yandex.ru/metrika/tag.js';document.head.appendChild(s);
    window.ym(ID,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:false});
  }
  function dropCookies(){
    var h=location.hostname.replace(/^www\./,'');
    document.cookie.split(';').forEach(function(c){var n=c.split('=')[0].trim();if(n.indexOf('_ym')!==0)return;
      ['','; domain='+h,'; domain=.'+h].forEach(function(d){document.cookie=n+'=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'+d})});
    try{Object.keys(localStorage).forEach(function(k){if(k.indexOf('_ym')===0)localStorage.removeItem(k)})}catch(e){}
  }
  function banner(){
    if(document.getElementById('m4consent'))return;
    var policy=(/\/(moskva|krasnoyarsk)\//.test(location.pathname)?'../':'')+'policy.html#cookies';
    var st=document.createElement('style');
    st.textContent='#m4consent{position:fixed;z-index:9999;left:12px;right:12px;bottom:calc(88px + env(safe-area-inset-bottom));max-width:520px;margin:0 auto;padding:14px 16px;border-radius:18px;background:#fff;color:#172B4D;box-shadow:0 12px 40px -10px rgba(10,20,40,.45);font:500 13.5px/1.45 "Golos Text",system-ui,sans-serif}#m4consent a{color:#C9463B}#m4consent div{display:flex;gap:8px;margin-top:10px}#m4consent button{flex:1;padding:10px;border-radius:999px;border:1px solid rgba(23,43,77,.25);background:#fff;color:#172B4D;font:700 13.5px "Golos Text",system-ui,sans-serif;cursor:pointer}@media(min-width:900px){#m4consent{bottom:16px;left:16px;right:auto}}';
    var b=document.createElement('div');b.id='m4consent';b.setAttribute('role','region');b.setAttribute('aria-label','Согласие на куки');
    b.innerHTML='Разрешить Яндекс Метрику? Она ставит куки и передаёт Яндексу статистику посещений. Без разрешения сайт работает так же. <a href="'+policy+'">Подробнее</a><div><button type="button" data-v="yes">Разрешить</button><button type="button" data-v="no">Не надо</button></div>';
    b.addEventListener('click',function(e){var v=e.target.getAttribute&&e.target.getAttribute('data-v');if(!v)return;set(v);b.remove();st.remove();
      if(v==='yes'){if(!onPolicy)loadMetrika()}else dropCookies()});
    document.head.appendChild(st);document.body.appendChild(b);
  }
  if(get()==='yes'){if(!onPolicy)loadMetrika()}
  else if(get()!=='no')dropCookies();
  function boot(){
    if(!get())banner();
    document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-consent-reset]')){set(null);dropCookies();banner()}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
