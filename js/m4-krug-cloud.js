/* Месте4ко · Круг поверх Supabase: вход, свой круг, «В круг» на карточке места */
(function(){
if(window.__m4krugcloud)return;window.__m4krugcloud=1;
const SB=window.M4SB;
function toast(m){
  if(typeof window.toast==='function'){window.toast(m);return}
  alert(m);
}
function me(){return SB.getSession()&&SB.getSession().user}
function cityNow(){return (typeof CITY!=='undefined'&&CITY.name)||''}
function placeId(){return (typeof currentId!=='undefined')?currentId:null}
async function inCircle(pid){
  if(!SB.enabled()||!me())return false;
  try{const r=await SB.select('krug_places','?select=id&place_id=eq.'+encodeURIComponent(pid)+'&limit=1');return Array.isArray(r)&&r.length>0}catch(e){return false}
}
async function addToCircle(pid,city,note){
  if(!SB.enabled()){toast('Круг заработает после подключения Supabase');return false}
  const s=await SB.ensureAuth();
  if(!s){openAuth();return false}
  try{
    await SB.upsert('krug_places',{user_id:s.user.id,place_id:pid,city:city||cityNow(),note:note||''},'?on_conflict=user_id,place_id');
    toast('Добавлено в круг');SB.emit('circle:changed');return true;
  }catch(e){toast('Не получилось: '+e.message);return false}
}
async function removeFromCircle(pid){
  if(!SB.enabled()||!me())return;
  try{await SB.remove('krug_places','?place_id=eq.'+encodeURIComponent(pid)+'&user_id=eq.'+me().id);SB.emit('circle:changed')}catch(e){}
}
async function countCircle(){
  if(!SB.enabled()||!me())return 0;
  try{const r=await SB.select('krug_places','?select=id',{count:'exact'});return Array.isArray(r)?r.length:0}catch(e){return 0}
}
window.M4KrugCloud={addToCircle,removeFromCircle,inCircle,countCircle,me};
/* KC1-END */
function openAuth(){
  const d=document.getElementById('krugSoon');
  if(d&&!d.open){try{d.showModal()}catch(e){d.setAttribute('open','')}}
  const f=document.getElementById('kcaForm');if(f)setTimeout(()=>{const i=f.querySelector('input');if(i)i.focus()},80);
}
function buildAuthUI(){
  const host=document.getElementById('krugSoon');if(!host)return;
  let box=host.querySelector('.ks-auth');
  if(!box){
    box=document.createElement('div');box.className='ks-auth';
    const foot=host.querySelector('.ks-foot'),body=host.querySelector('.ks-body');
    if(body&&foot)body.insertBefore(box,foot);else if(body)body.appendChild(box);
  }
  render();return box;
  function render(){
    if(!SB.enabled()){
      box.innerHTML='<div class="kca-off"><b>Supabase не подключён</b><p>Вставь адрес проекта и anon-ключ в <code>js/m4-supabase.js</code> и выполни <code>supabase/krug.schema.sql</code> в SQL Editor — круг станет облачным. Пока всё хранится локально.</p></div>';
      return;
    }
    const u=me();
    if(u){
      box.innerHTML='<div class="kca-in"><span class="kca-dot on"></span><div class="kca-meta"><b>'+esc(u.email||'В круге')+'</b><span id="kcaCount">Считаем места…</span></div><button type="button" class="kca-out" id="kcaOut">Выйти</button></div>';
      box.querySelector('#kcaOut').onclick=()=>{SB.signOut();toast('Вышли из круга')};
      countCircle().then(n=>{const el=box.querySelector('#kcaCount');if(el)el.textContent=n+' '+(n===1?'место':(n<5?'места':'мест'))+' в круге'});
    }else{
      box.innerHTML='<div class="kca-form" id="kcaForm"><b>Войди в свой круг</b>'
       +'<input type="email" id="kcaMail" placeholder="почта" autocomplete="email" required>'
       +'<input type="password" id="kcaPass" placeholder="пароль" autocomplete="current-password" required>'
       +'<input type="text" id="kcaName" placeholder="как тебя зовут (для новых)" autocomplete="name">'
       +'<div class="kca-row"><button type="button" class="kca-main" id="kcaIn">Войти</button><button type="button" class="kca-sec" id="kcaUp">Создать круг</button></div>'
       +'<p class="kca-hint" id="kcaHint">Круг пока личный: приглашения откроем после всех систем.</p></div>';
      box.querySelector('#kcaIn').onclick=async()=>{
        const m=box.querySelector('#kcaMail').value.trim(),p=box.querySelector('#kcaPass').value;
        if(!m||!p){hint('Заполни почту и пароль');return}
        busy(true);try{await SB.signIn(m,p);toast('С возвращением в круг');render()}catch(e){hint(e.message)}finally{busy(false)}
      };
      box.querySelector('#kcaUp').onclick=async()=>{
        const m=box.querySelector('#kcaMail').value.trim(),p=box.querySelector('#kcaPass').value,n=box.querySelector('#kcaName').value.trim();
        if(!m||!p){hint('Заполни почту и пароль');return}
        busy(true);try{const s=await SB.signUp(m,p,n);if(!s)hint('Проверь почту для подтверждения');else{toast('Круг создан');render()}}catch(e){hint(e.message)}finally{busy(false)}
      };
      function hint(t){const h=box.querySelector('#kcaHint');if(h)h.textContent=t}
      function busy(b){box.querySelectorAll('button').forEach(x=>x.disabled=b)}
    }
  }
}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
SB.on('auth',()=>{buildAuthUI();syncPlaceBtn()});
SB.on('circle:changed',()=>{buildAuthUI()});
/* KC2-END */
let lastPid=null,inC=false,probing=false;
function paintBtn(){
  const b=document.getElementById('m4KrugBtn');if(!b)return;
  b.classList.toggle('on',!!inC);
  b.innerHTML=inC?'<span aria-hidden="true">◉</span> В круге':'<span aria-hidden="true">○</span> В круг';
}
function syncPlaceBtn(){
  const act=document.querySelector('#placeDlg .dlg-actions');if(!act)return;
  const old=act.querySelector('#m4KrugBtn');
  if(!(SB.enabled()&&me())){if(old&&old.parentNode)old.parentNode.removeChild(old);lastPid=null;return}
  const pid=placeId();if(!pid)return;
  if(!old){
    const b=document.createElement('button');
    b.type='button';b.id='m4KrugBtn';b.className='btn m4krug';
    act.appendChild(b);
    b.addEventListener('click',async(ev)=>{
      ev.preventDefault();ev.stopPropagation();
      if(inC){await removeFromCircle(pid);inC=false}
      else{inC=await addToCircle(pid)}
      paintBtn();
    });
  }
  if(pid!==lastPid&&!probing){
    lastPid=pid;inC=false;paintBtn();probing=true;
    inCircle(pid).then(v=>{inC=v;probing=false;paintBtn()}).catch(()=>{probing=false});
  }else paintBtn();
}
function wire(){
  buildAuthUI();
  syncPlaceBtn();
  const t=document.querySelectorAll('[data-nav="krug"],[data-krug-soon]');
  t.forEach(n=>{if(!n.__kcloud){n.__kcloud=1;n.addEventListener('click',()=>setTimeout(buildAuthUI,120))}});
}
if(typeof openPlace==='function'){const _o=openPlace;openPlace=function(id){_o(id);setTimeout(syncPlaceBtn,60)}}
wire();
setInterval(syncPlaceBtn,900);
document.addEventListener('DOMContentLoaded',wire);
})();
/* KC3-END */
