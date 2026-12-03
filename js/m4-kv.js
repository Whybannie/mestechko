/* Круг · слой синхронизации: живой бэкенд или честный обмен кодом */
(function(){
if(window.M4KV)return;
var cfg=window.M4KV_CONFIG||{};
var api=String(cfg.api||'').replace(/\/+$/,'');
function req(path,method,body){
  if(!api)return Promise.reject(new Error('no-backend'));
  var ctl=('AbortController'in window)?new AbortController():null;
  var t=ctl?setTimeout(function(){ctl.abort()},9000):null;
  return fetch(api+path,{method:method||'GET',
    headers:body?{'Content-Type':'application/json'}:undefined,
    body:body?JSON.stringify(body):undefined,
    signal:ctl?ctl.signal:undefined})
   .then(function(r){if(t)clearTimeout(t);if(!r.ok)throw new Error('http '+r.status);return r.json()})
   .catch(function(e){if(t)clearTimeout(t);throw e});
}
function b64(s){
  var bytes=new TextEncoder().encode(s),bin='';
  for(var i=0;i<bytes.length;i++)bin+=String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function unb64(s){
  var t=String(s).replace(/-/g,'+').replace(/_/g,'/');
  while(t.length%4)t+='=';
  var bin=atob(t),bytes=new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}
window.M4KV={
  live:!!api, api:api, poll:cfg.poll||4000,
  create:function(room){return req('/rooms','POST',{room:room})},
  get:function(id){return req('/rooms/'+encodeURIComponent(id))},
  patch:function(id,slot,token,data){return req('/rooms/'+encodeURIComponent(id),'PATCH',{slot:slot,token:token,data:data})},
  pack:function(obj){try{return 'KRUG1.'+b64(JSON.stringify(obj))}catch(e){return ''}},
  unpack:function(code){
    try{
      var s=String(code||'').trim().replace(/\s+/g,'');
      if(s.indexOf('KRUG1.')!==0)return null;
      var o=JSON.parse(unb64(s.slice(6)));
      return (o&&o.room&&o.room.id)?o:null;
    }catch(e){return null}
  }
};
})();
