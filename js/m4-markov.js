/* Месте4ко · марковская цепь: учится на описаниях города и говорит новое */
window.M4Markov=(function(){
let chain={},starts=[],ready=false;
function norm(s){return String(s||'').replace(/\s+/g,' ').trim()}
function train(text){
  const words=norm(text).split(' ').filter(w=>w.length>0);
  if(words.length<4)return;
  starts.push(words[0]);
  for(let i=0;i<words.length-2;i++){
    const k=words[i]+' '+words[i+1];
    (chain[k]=chain[k]||[]).push(words[i+2]);
  }
}
function build(){
  if(ready)return;
  if(typeof PLACES==='undefined'||!Array.isArray(PLACES))return;
  PLACES.forEach(function(p){
    [p.lead,p.desc,p.minus,p.best].forEach(function(t){if(t)train(t)});
  });
  ready=Object.keys(chain).length>20;
}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function generate(max){
  build();
  if(!ready)return null;
  max=max||26;
  let k=pick(starts),out=k.split(' ');
  for(let i=0;i<max;i++){
    const next=chain[k];
    if(!next||!next.length)break;
    const w=pick(next);
    out.push(w);
    k=out[out.length-2]+' '+w;
    if(/[.!?]$/.test(w)&&out.length>10)break;
  }
  let s=out.join(' ');
  s=s.charAt(0).toUpperCase()+s.slice(1);
  if(!/[.!?]$/.test(s))s+='.';
  return s.length>240?s.slice(0,237).replace(/\s\S*$/,'')+'…':s;
}
return {train,generate,build,size:function(){build();return Object.keys(chain).length}};
})();
