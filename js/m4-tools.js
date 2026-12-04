/* Месте4ко · инструменты агента: гео, график, бюджет, цепочки, календарь */
window.M4Tools=(function(){
const R=6371000, WALK=75;
function num(v){return typeof v==='number'&&isFinite(v)}
function dist(a,b){
  if(!a||!b||!num(a.lat)||!num(a.lng)||!num(b.lat)||!num(b.lng))return null;
  const t=Math.PI/180;
  const dLat=(b.lat-a.lat)*t,dLng=(b.lng-a.lng)*t;
  const s=Math.sin(dLat/2)**2+Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(dLng/2)**2;
  return Math.round(2*R*Math.asin(Math.min(1,Math.sqrt(s))));
}
function walkMin(m){return m==null?null:Math.max(1,Math.round(m/WALK))}
function fmtDist(m){return m==null?'—':m<950?m+' м':(m/1000).toFixed(1).replace('.',',')+' км'}
function ranges(p){
  const src=String((p&&p.hoursText)||'');
  if(/круглосуточ|24\s*\/\s*7|24 часа/i.test(src))return [[0,1440]];
  const out=[];const re=/(\d{1,2})[:.](\d{2})\s*[–—-]\s*(\d{1,2})[:.](\d{2})/g;let m;
  while((m=re.exec(src))){
    let a=(+m[1])*60+(+m[2]),b=(+m[3])*60+(+m[4]);
    if(b<=a)b+=1440;
    out.push([a,b]);
  }
  return out;
}
function nowMin(){
  try{
    const tz=(typeof CITY!=='undefined'&&CITY.tz)||undefined;
    const s=new Intl.DateTimeFormat('ru-RU',{timeZone:tz,hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());
    const p=s.split(':');return (+p[0])*60+(+p[1]);
  }catch(e){const d=new Date();return d.getHours()*60+d.getMinutes()}
}
function hm(v){v=((v%1440)+1440)%1440;return String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0')}
function timing(p){
  const rr=ranges(p);
  if(!rr.length)return {known:false};
  const n=nowMin();
  for(const [a,b] of rr){
    const cur=n<a?n+1440:n;
    if(cur>=a&&cur<b)return {known:true,open:true,left:b-cur,closes:hm(b)};
  }
  let next=null;
  for(const [a] of rr){let d=a-n;if(d<0)d+=1440;if(next===null||d<next)next=d}
  return {known:true,open:false,opensIn:next,opens:hm(rr[0][0])};
}
function split(total,people){
  if(!num(total)||!num(people)||people<1)return null;
  const per=Math.floor(total/people);
  return {total:total,people:people,per:per,rest:total-per*people};
}
function chainParts(text){
  const s=String(text||'').toLowerCase().replace(/ё/g,'е');
  const parts=s.split(/\s*(?:и потом|а потом|потом|затем|а после|после этого|и после|далее|\+)\s*/).map(x=>x.trim()).filter(x=>x.length>2);
  return parts.length>1?parts.slice(0,4):null;
}
function order(points){
  const left=points.filter(p=>num(p.lat)&&num(p.lng));
  if(left.length<2)return left;
  const out=[left.shift()];
  while(left.length){
    const last=out[out.length-1];let bi=0,bd=Infinity;
    left.forEach((p,i)=>{const d=dist(last,p);if(d!=null&&d<bd){bd=d;bi=i}});
    out.push(left.splice(bi,1)[0]);
  }
  return out;
}
function routeUrl(points){
  const pts=points.filter(p=>num(p.lat)&&num(p.lng));
  if(!pts.length)return null;
  return 'https://yandex.ru/maps/?rtext='+pts.map(p=>p.lat.toFixed(6)+','+p.lng.toFixed(6)).join('~')+'&rtt=pd';
}
/* T1-END */
function pad(n){return String(n).padStart(2,'0')}
function stamp(d){return d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'T'+pad(d.getHours())+pad(d.getMinutes())+'00'}
function esc(s){return String(s==null?'':s).replace(/([,;\\])/g,'\\$1').replace(/\n/g,'\\n')}
function ics(plan,city){
  const now=new Date(),lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Meste4ko//Mestik Ai//RU','CALSCALE:GREGORIAN'];
  plan.forEach(function(x,i){
    const st=new Date(now.getTime()+i*90*60000),en=new Date(st.getTime()+75*60000);
    lines.push('BEGIN:VEVENT','UID:'+st.getTime()+'-'+i+'@meste4ko','DTSTAMP:'+stamp(now),
      'DTSTART:'+stamp(st),'DTEND:'+stamp(en),
      'SUMMARY:'+esc(x.p.name),
      'LOCATION:'+esc((x.p.addr||'')+(city?', '+city:'')),
      'DESCRIPTION:'+esc((x.label?x.label+'. ':'')+(x.p.budgetText||'')+(x.p.minus?' Минус: '+x.p.minus:'')),
      'END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
function download(name,text,type){
  const b=new Blob([text],{type:type||'text/plain;charset=utf-8'});
  const u=URL.createObjectURL(b),a=document.createElement('a');
  a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(u)},4000);
}
function compareRows(a,b){
  const ta=timing(a),tb=timing(b);
  const st=function(t){return !t.known?'график уточни':t.open?'открыто, ещё '+t.left+' мин':'закрыто, откроется в '+t.opens};
  return [
    ['Раздел',a.cat||'—',b.cat||'—'],
    ['Район',a.area||'—',b.area||'—'],
    ['Бюджет',a.budgetText||'—',b.budgetText||'—'],
    ['Лучшее время',a.best||'—',b.best||'—'],
    ['Сейчас',st(ta),st(tb)],
    ['Честный минус',a.minus||'—',b.minus||'—'],
    ['Проверено',a.checked||'—',b.checked||'—']
  ];
}
return {dist,walkMin,fmtDist,ranges,timing,nowMin,hm,split,chainParts,order,routeUrl,ics,download,compareRows};
})();
/* T2-END */
