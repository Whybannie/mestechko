/* Месте4ко · Круг: связь с Supabase. Только анонимный вход: ни почты, ни имени, ни телефона.
   Адрес проекта и публичный (anon/publishable) ключ берутся из js/m4-supabase.js.
   service_role и пароль базы сюда не вставлять никогда. */
(function(){
'use strict';
if(window.M4KV)return;
var SKEY='m4.krug.sb';
function cfg(){return (window.M4SB&&window.M4SB.CONFIG)||{}}
function configured(){return !!(window.M4SB&&window.M4SB.enabled())}
function load(){try{return JSON.parse(localStorage.getItem(SKEY)||'null')}catch(e){return null}}
function store(s){try{if(s)localStorage.setItem(SKEY,JSON.stringify(s));else localStorage.removeItem(SKEY)}catch(e){}}
function fail(code){var e=new Error(code);e.code=code;return e}
function http(path,body,bearer){
  var ctl=('AbortController'in window)?new AbortController():null;
  var t=ctl?setTimeout(function(){ctl.abort()},9000):null;
  var h={apikey:cfg().anon,'Content-Type':'application/json'};
  if(bearer)h.Authorization='Bearer '+bearer;
  return fetch(cfg().url+path,{method:'POST',headers:h,body:JSON.stringify(body||{}),signal:ctl?ctl.signal:undefined})
   .then(function(r){return r.text().then(function(txt){
      var d=null;try{d=txt?JSON.parse(txt):null}catch(e){}
      return {ok:r.ok,status:r.status,data:d};
   })})
   .catch(function(){throw fail('NET')})
   .finally(function(){if(t)clearTimeout(t)});
}
function keep(d){
  if(!d||!d.access_token)throw fail('AUTH');
  var s={access_token:d.access_token,refresh_token:d.refresh_token,expires_at:Date.now()+(d.expires_in||3600)*1000};
  store(s);return s;
}
var pending=null;
function session(){
  var s=load();
  if(s&&s.expires_at>Date.now()+30000)return Promise.resolve(s);
  if(pending)return pending;
  function anonymous(){
    return http('/auth/v1/signup',{data:{}}).then(function(r){
      if(r.ok)return keep(r.data);
      throw fail(r.status===422||r.status===400?'AUTH_OFF':r.status===429?'LIMIT':'AUTH');
    });
  }
  var p=(s&&s.refresh_token)
    ?http('/auth/v1/token?grant_type=refresh_token',{refresh_token:s.refresh_token}).then(function(r){
        if(r.ok)return keep(r.data);
        /* временный сбой: не заводим нового пользователя, иначе потеряем доступ к комнате */
        if(r.status>=500||r.status===429)throw fail('NET');
        store(null);return anonymous();
      })
    :anonymous();
  pending=p.finally(function(){pending=null});
  return pending;
}
function rpc(fn,args){
  if(!configured())return Promise.reject(fail('CONFIG'));
  return session().then(function(s){
    return http('/rest/v1/rpc/'+fn,args,s.access_token).then(function(r){
      if(r.ok)return r.data;
      var m=String((r.data&&r.data.message)||'').match(/KRUG_[A-Z_]+/);
      if(m)throw fail(m[0]);
      if(r.status===401){var cur=load();if(cur){cur.expires_at=0;store(cur)}throw fail('NET')}
      if(r.status===404)throw fail('NO_SCHEMA');
      throw fail(r.status>=500?'NET':'SERVER');
    });
  });
}
/* токен приглашения: 18 случайных байт из криптогенератора браузера */
function token(){
  var b=new Uint8Array(18);crypto.getRandomValues(b);
  return btoa(String.fromCharCode.apply(null,b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
window.M4KV={
  get live(){return configured()},
  poll:4000, token:token,
  create:function(tok,state,wishes){return rpc('krug_create',{p_token:tok,p_state:state,p_wishes:wishes})},
  join:function(tok){return rpc('krug_join',{p_token:tok})},
  get:function(id){return rpc('krug_get',{p_room:id})},
  update:function(id,state,wishes){return rpc('krug_update',{p_room:id,p_state:state,p_wishes:wishes})},
  approve:function(id,version,places){return rpc('krug_approve',{p_room:id,p_version:version,p_places:places})},
  feedback:function(id,liked){return rpc('krug_feedback',{p_room:id,p_liked:liked})},
  leave:function(id){return rpc('krug_leave',{p_room:id})}
};
})();
