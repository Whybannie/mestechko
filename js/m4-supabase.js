/* Месте4ко · клиент Supabase на чистом fetch. Заполни url и anon в CONFIG. */
window.M4SB=(function(){
const CONFIG={
  url:'https://pgwazazdiylyfhgpwqmv.supabase.co',
  anon:'sb_publishable_BCIPOLj8ScDMj8cRnpkMUA_VNDYcoUY'
};
const SKEY='m4.sb.session';
let session=null;
try{session=JSON.parse(localStorage.getItem(SKEY)||'null')}catch(e){}
const bus={};
function on(k,f){(bus[k]=bus[k]||[]).push(f)}
function emit(k,d){(bus[k]||[]).forEach(f=>{try{f(d)}catch(e){}})}
function enabled(){return /^https:\/\/[a-z0-9.-]+\.supabase\.co$/.test(String(CONFIG.url).replace(/ВСТАВЬ.*/,'').trim())&&CONFIG.anon&&!/ВСТАВЬ/.test(CONFIG.anon)}
function saveSession(){try{if(session)localStorage.setItem(SKEY,JSON.stringify(session));else localStorage.removeItem(SKEY)}catch(e){}}
function baseHeaders(){return {'apikey':CONFIG.anon,'Content-Type':'application/json','Prefer':'return=representation'}}
async function raw(path,opts){
  const r=await fetch(CONFIG.url+path,opts);
  const txt=await r.text();
  if(!r.ok){const e=new Error(txt||('HTTP '+r.status));e.status=r.status;e.payload=txt;throw e}
  return txt?JSON.parse(txt):null;
}
async function auth(path,body){
  const r=await fetch(CONFIG.url+'/auth/v1'+path,{method:'POST',headers:baseHeaders(),body:JSON.stringify(body||{})});
  const t=await r.text();let d=null;try{d=JSON.parse(t)}catch(e){}
  if(!r.ok){const m=(d&&(d.error_description||d.msg||d.message))||('HTTP '+r.status);throw new Error(m)}
  return d;
}
function applySession(d){
  if(!d||!d.access_token)return null;
  session={access_token:d.access_token,refresh_token:d.refresh_token||null,expires_at:(d.expires_in?Date.now()+d.expires_in*1000:0),user:d.user||null};
  saveSession();emit('auth',session);return session;
}
async function ensureAuth(){
  if(!session||!session.access_token)return null;
  if(session.expires_at&&session.expires_at>Date.now()+15000)return session;
  if(session.refresh_token){
    try{const d=await auth('/token?grant_type=refresh_token',{refresh_token:session.refresh_token});return applySession(d)}catch(e){}
  }
  session=null;saveSession();emit('auth',null);return null;
}
async function signUp(email,password,name){
  const d=await auth('/signup',{email,password,data:{display_name:name||''}});
  return applySession(d);
}
async function signIn(email,password){
  const d=await auth('/token?grant_type=password',{email,password});
  return applySession(d);
}
function signOut(){session=null;saveSession();emit('auth',null)}
function getSession(){return session}
/* SB1-END */
async function rest(method,table,query,body){
  const s=await ensureAuth();
  const h=baseHeaders();
  if(s)h.Authorization='Bearer '+s.access_token;
  if(method==='GET')delete h['Prefer'];
  return raw('/rest/v1/'+table+(query||''),{method,headers:h,body:body?JSON.stringify(body):undefined});
}
async function select(table,query){return rest('GET',table,query||'?select=*')}
async function insert(table,rows){return rest('POST',table,null,rows)}
async function upsert(table,rows,query){
  const s=await ensureAuth();
  const h=baseHeaders();h['Prefer']='resolution=merge-duplicates,return=representation';
  if(s)h.Authorization='Bearer '+s.access_token;
  return raw('/rest/v1/'+table+(query||''),{method:'POST',headers:h,body:JSON.stringify(rows)});
}
async function remove(table,query){return rest('DELETE',table,query||'')}
return {CONFIG,enabled,on,emit,signUp,signIn,signOut,getSession,ensureAuth,select,insert,upsert,remove};
})();
/* SB2-END */
