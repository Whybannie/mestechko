/* M4SHARE_V10 · карточка с фото и ссылкой в одном сообщении, надёжный повтор */
(function(){
if(window.__m4share10||typeof PLACES==='undefined')return;window.__m4share10=1;
var W=1080,H=1350,busy=false,noise=null,PIN=null,FOUR=null,PC=new Map();
try{PIN=new Path2D('M42 5C20 5 3 22 3 44c0 31 39 102 39 102s39-71 39-102C81 22 64 5 42 5Z');FOUR=new Path2D('M46 23 23 49v8h21v15h10V57h7V48h-7V23Z M44 38v10H35Z')}catch(e){}
var T={b1:'#FFF6E9',b2:'#FFE7CB',ink:'#193F3A',ink2:'#4C6660',mut:'#7E9089',acc:'#F26B4F',acc2:'#19B7A5',sf:'#FFFFFF',ln:'rgba(25,63,58,.18)',st:'#0E8577'};
function ha(h,a){var s=String(h).replace('#','');if(s.length===3)s=s[0]+s[0]+s[1]+s[1]+s[2]+s[2];var n=parseInt(s,16);return'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')'}
function rr(c,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function fo(c,w,s,f){c.font=w+' '+Math.round(s)+'px '+(f==='d'?'Lora, Georgia, serif':'"Golos Text", system-ui, sans-serif')}
function wrap(c,t,mw,ml){var ws=String(t||'').split(/\s+/).filter(Boolean),ls=[],cur='';
 for(var i=0;i<ws.length;i++){var x=cur?cur+' '+ws[i]:ws[i];if(!cur||c.measureText(x).width<=mw)cur=x;else{ls.push(cur);cur=ws[i]}}
 if(cur)ls.push(cur);
 if(ls.length>ml){ls=ls.slice(0,ml);var l=ls[ml-1];while(l.length>1&&c.measureText(l+'…').width>mw)l=l.slice(0,-1);ls[ml-1]=l.replace(/[\s.,;:—-]+$/,'')+'…'}
 return ls}
function grain(){if(noise)return noise;var n=document.createElement('canvas');n.width=n.height=140;var q=n.getContext('2d'),d=q.createImageData(140,140);
 for(var i=0;i<d.data.length;i+=4){var v=200+Math.random()*55;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
 q.putImageData(d,0,0);noise=n;return n}
function find(id){for(var i=0;i<PLACES.length;i++)if(PLACES[i].id===id)return PLACES[i];return null}
function say(m){if(typeof toast==='function')toast(m)}
function fetchTO(u,ms){
 if(!window.AbortController)return fetch(u);
 var ctl=new AbortController(),t=setTimeout(function(){ctl.abort()},ms||8000);
 return fetch(u,{signal:ctl.signal,mode:'cors',cache:'force-cache'}).then(function(r){clearTimeout(t);return r},function(e){clearTimeout(t);throw e});
}
function photoOf(p){if(!p)return null;if(p.photo)return p.photo;
 try{var k=JSON.parse(localStorage.getItem('m4.ph.lazy')||'{}');if(k[p.id]&&k[p.id].photo)return k[p.id].photo}catch(e){}
 return null}
function viaImg(u){return new Promise(function(res){var im=new Image();im.crossOrigin='anonymous';
 var t=setTimeout(function(){res(null)},8000);
 im.onload=function(){clearTimeout(t);res(im)};im.onerror=function(){clearTimeout(t);res(null)};
 im.src=u+(u.indexOf('?')>=0?'&':'?')+'m4c=1'})}
function photo(u,force){
 if(!u)return Promise.resolve(null);
 if(!force&&PC.has(u)&&PC.get(u))return Promise.resolve(PC.get(u));
 var pr;
 if(window.fetch&&window.createImageBitmap){
  pr=fetchTO(u,8000).then(function(r){if(!r.ok)throw 0;return r.blob()})
   .then(function(b){return createImageBitmap(b)}).catch(function(){return viaImg(u)});
 }else pr=viaImg(u);
 return pr.then(function(v){if(v)PC.set(u,v);return v},function(){return null});
}
function commons(q){
 var u='https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',generator:'search',gsrsearch:q,gsrnamespace:'6',gsrlimit:'6',prop:'imageinfo',iiprop:'url|mime|size',iiurlwidth:'1200',format:'json',formatversion:'2',origin:'*'});
 return fetchTO(u,9000).then(function(r){return r.json()}).then(function(j){
  var pages=(j.query||{}).pages||[],best=null;
  for(var i=0;i<pages.length;i++){var ii=(pages[i].imageinfo||[])[0];if(!ii||!ii.thumburl)continue;
   if(!/^image\//.test(ii.mime||'')||/svg/i.test(ii.mime||''))continue;
   var w=ii.thumbwidth||0,h=ii.thumbheight||0;if(w<600||h<380)continue;
   var sc=w+((w/h>=1.2&&w/h<=2.1)?900:0);
   if(!best||sc>best.sc)best={sc:sc,url:ii.thumburl}}
  return best?best.url:null;
 }).catch(function(){return null});
}
function remember(p,url){
 p.photo=url;
 try{var k=JSON.parse(localStorage.getItem('m4.ph.lazy')||'{}');k[p.id]={photo:url,credit:p.credit||{}};localStorage.setItem('m4.ph.lazy',JSON.stringify(k))}catch(e){}
}
function resolve(p){
 var u=photoOf(p);if(u)return Promise.resolve(u);
 try{if(typeof PHOTO_PIN!=='undefined'&&PHOTO_PIN[p.id]&&PHOTO_PIN[p.id].photo){remember(p,PHOTO_PIN[p.id].photo);return Promise.resolve(p.photo)}}catch(e){}
 var out={};
 var s1=window.__m4One?Promise.resolve(window.__m4One(p,out)).then(function(){var h=out[p.id];return h&&h.photo?h.photo:null},function(){return null}):Promise.resolve(null);
 return s1.then(function(got){
  if(got){remember(p,got);return got}
  var city=(typeof CITY!=='undefined'&&CITY.name)||'';
  return commons(p.name+' '+city).then(function(u2){
   if(u2)return u2;
   return commons(p.cat+' '+city);
  });
 }).then(function(u3){if(u3)remember(p,u3);return u3||null});
}
function warm(){var cs=document.querySelectorAll('.card[data-id]'),n=0;
 for(var i=0;i<cs.length&&n<5;i++){var p=find(cs[i].getAttribute('data-id'));var u=photoOf(p);
  if(u&&!PC.has(u)){photo(u);n++}}}
function cityName(){var n=(typeof CITY!=='undefined'&&CITY.name)||'',l=window.M4_CITIES||[];for(var i=0;i<l.length;i++)if(l[i].name===n)return l[i].prep||n;return n}
function isOpen(p){if(typeof openNow==='function'){try{return openNow(p)}catch(e){}}return p.hours==='24'?true:null}
function brief(p){var b=[p.cat];
 if(typeof budgetLabel==='function'){try{b.push(budgetLabel(p))}catch(e){}}else if(p.budgetText)b.push(p.budgetText);
 if(p.best)b.push(p.best);return b.filter(Boolean).join(' · ')}
function pill(c,x,y,t,bg,fg,s){fo(c,'800',s,'s');var w=c.measureText(t).width+34,h=s*1.85;c.fillStyle=bg;rr(c,x,y,w,h,h/2);c.fill();c.fillStyle=fg;c.textBaseline='middle';c.fillText(t,x+17,y+h/2+1);c.textBaseline='alphabetic';return w}
function mark(c,x,y,s){var ph=s*1.16,pw=ph*(84/150);
 c.save();c.translate(x,y-ph*.6);c.scale(ph/150,ph/150);
 if(PIN){c.fillStyle=T.acc;c.fill(PIN);c.fillStyle='#FFFDF9';c.beginPath();c.arc(42,43,26,0,6.2832);c.fill();c.fillStyle='#193F3A';if(FOUR)c.fill(FOUR,'evenodd')}
 c.restore();fo(c,'800',s,'s');c.fillStyle=T.ink;c.textBaseline='middle';c.fillText('Месте4ко',x+pw+s*.34,y+s*.04);c.textBaseline='alphabetic'}
function stamp(c,x,y,p){var a=p.draft?'ЧЕРНОВИК':'ПРОВЕРЕНО',b='Месте4ко';
 fo(c,'800',26,'s');var w1=c.measureText(a).width;fo(c,'700',22,'s');var w2=c.measureText(b).width;
 var bw=Math.max(w1,w2)+44,bh=100;
 c.save();c.translate(x-bw/2,y+bh/2);c.rotate(-5*Math.PI/180);c.translate(-bw/2,-bh/2);
 c.fillStyle=ha(T.sf,.95);rr(c,0,0,bw,bh,14);c.fill();
 c.strokeStyle=T.st;c.lineWidth=3;c.setLineDash([9,7]);rr(c,5,5,bw-10,bh-10,11);c.stroke();c.setLineDash([]);
 c.textAlign='center';c.textBaseline='middle';
 c.fillStyle=T.st;fo(c,'800',26,'s');c.fillText(a,bw/2,34);
 c.fillStyle=T.ink;fo(c,'700',22,'s');c.fillText(b,bw/2,68);
 c.restore();c.textAlign='left';c.textBaseline='alphabetic'}
/* B1-END */
function drawCard(c,p,im){
 c.textAlign='left';c.textBaseline='alphabetic';
 var g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,T.b1);g.addColorStop(1,T.b2);c.fillStyle=g;c.fillRect(0,0,W,H);
 var rg=c.createRadialGradient(W*.85,H*.05,0,W*.85,H*.05,W*.9);rg.addColorStop(0,ha(T.acc2,.25));rg.addColorStop(1,ha(T.acc2,0));c.fillStyle=rg;c.fillRect(0,0,W,H);
 var px=72,py=190,pw=W-144,phh=560;
 c.save();rr(c,px,py,pw,phh,36);c.clip();
 if(im&&im.width){var sc=Math.max(pw/im.width,phh/im.height),dw=im.width*sc,dh=im.height*sc;
  c.drawImage(im,px+(pw-dw)/2,py+(phh-dh)/2,dw,dh);
  var sg=c.createLinearGradient(0,py+phh*.4,0,py+phh);sg.addColorStop(0,ha('#08131A',0));sg.addColorStop(1,ha('#08131A',.42));c.fillStyle=sg;c.fillRect(px,py,pw,phh);}
 else{var tint=(typeof CAT!=='undefined'&&CAT[p.cat]&&CAT[p.cat].t)||T.b2;
  var g2=c.createLinearGradient(px,py,px+pw,py+phh);g2.addColorStop(0,tint);g2.addColorStop(1,T.b1);c.fillStyle=g2;c.fillRect(px,py,pw,phh);
  c.fillStyle=ha(T.ink,.12);fo(c,'700',220,'d');c.fillText(((p.name||'М').replace(/[«»"]/g,'')[0]||'М'),px+40,py+phh-60);}
 c.restore();
 c.strokeStyle=T.ln;c.lineWidth=2;rr(c,px,py,pw,phh,36);c.stroke();
 pill(c,px+24,py+phh-70,p.cat||'Место',ha(T.sf,.94),T.ink,24);
 var o=isOpen(p);
 if(o!==null){var lbl=o?'Открыто сейчас':'Сейчас закрыто';fo(c,'800',24,'s');var lw=c.measureText(lbl).width+34;pill(c,px+pw-lw-24,py+phh-70,lbl,o?'#2FBF71':ha(T.sf,.92),o?'#06231E':T.ink,24)}
 mark(c,72,96,40);stamp(c,W-72,56,p);
 c.fillStyle=T.acc;fo(c,'800',26,'s');
 c.fillText(((p.area?p.area+' район · ':'')+cityName()).toUpperCase(),72,806);
 c.fillStyle=T.ink;var ls,s=76;for(s=76;s>44;s-=4){fo(c,'700',s,'d');ls=wrap(c,p.name,W-144,2);if(ls.length<=2)break}
 var y=856;ls.forEach(function(l){c.fillText(l,72,y+Math.round(s*.8));y+=Math.round(s*1.05)});
 y+=16;c.fillStyle=T.ink2;fo(c,'500',32,'s');c.fillText(wrap(c,brief(p),W-144,1)[0]||'',72,y+30);y+=64;
 c.fillStyle=ha(T.sf,.95);rr(c,72,y,W-144,88,20);c.fill();c.strokeStyle=T.ln;c.lineWidth=2;rr(c,72,y,W-144,88,20);c.stroke();
 c.fillStyle=T.acc2;fo(c,'800',30,'s');c.fillText('↗',100,y+56);
 c.fillStyle=T.ink;fo(c,'700',31,'s');c.fillText('месте4ко.рф/#'+p.id,146,y+56);
 c.fillStyle=T.mut;fo(c,'600',24,'s');c.textAlign='right';c.fillText('открыть место',W-100,y+56);c.textAlign='left';
 c.fillStyle=T.ink;fo(c,'800',30,'s');c.fillText('месте4ко.рф',72,H-64);
 c.fillStyle=T.mut;fo(c,'600',24,'s');c.textAlign='right';c.fillText('карточка места',W-72,H-64);c.textAlign='left';
 c.save();c.globalAlpha=.05;c.globalCompositeOperation='overlay';c.fillStyle=c.createPattern(grain(),'repeat');c.fillRect(0,0,W,H);c.restore();
}
function dl(b,n){var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},5000)}
function link(p){try{var u=new URL(location.href);u.search='';u.hash=p.id;return u.toString()}catch(e){return location.href}}
function sendLink(p,finish){
 var url=link(p),txt=p.name+' — куда сходить, цены и честный минус · Месте4ко';
 if(navigator.share){navigator.share({title:'Месте4ко',text:txt,url:url}).then(function(){finish('Фото у места пока нет — отправили ссылку')},function(){finish()});return}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(function(){finish('Фото нет — ссылка скопирована')},function(){finish(url)});return}
 finish(url);
}
function share(p,btn){
 if(busy)return;busy=true;
 var sp=btn.querySelector('span'),old=sp?sp.textContent:'Поделиться',done=false;
 btn.disabled=true;if(sp)sp.textContent='Готовлю…';
 var wd=setTimeout(function(){finish('Долго грузится фото — нажми ещё раз')},22000);
 function finish(msg){if(done)return;done=true;clearTimeout(wd);busy=false;btn.disabled=false;if(sp)sp.textContent=old;if(msg)say(msg)}
 function attempt(n){
  return resolve(p).then(function(u){
   if(!u)throw new Error('нет фото');
   return photo(u,true).then(function(im){if(im)return im;return photo(u,true)});
  }).then(function(im){if(!im)throw new Error('фото не скачалось');return im})
  .catch(function(e){if(n<2)return new Promise(function(r){setTimeout(r,700)}).then(function(){return attempt(n+1)});throw e});
 }
 attempt(1).then(function(im){
  var cv=document.createElement('canvas');cv.width=W;cv.height=H;drawCard(cv.getContext('2d'),p,im);
  return new Promise(function(res,rej){cv.toBlob(function(b){b?res(b):rej(new Error('не собралась'))},'image/png')});
 }).then(function(b){
  var f=new File([b],'meste4ko-'+p.id+'.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f]}).then(function(){finish()},function(){finish()});
  if(window.ClipboardItem&&navigator.clipboard&&navigator.clipboard.write)return navigator.clipboard.write([new ClipboardItem({'image/png':b})]).then(function(){finish('Карточка скопирована — вставляй в чат')},function(){dl(b,'meste4ko-'+p.id+'.png');finish('Карточка сохранена')});
  dl(b,'meste4ko-'+p.id+'.png');finish('Карточка сохранена');
 }).catch(function(){sendLink(p,finish)});
}
var SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11"/><path d="M8 7l4-4 4 4"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';
function hideVerify(){
 var sels=['#placeDlg .dlg-verify','#pdStamp','#pdSrc','#placeDlg .src','#placeDlg .stamp','#footSources'];
 for(var i=0;i<sels.length;i++){var ns=document.querySelectorAll(sels[i]);
  for(var j=0;j<ns.length;j++){ns[j].style.display='none';ns[j].setAttribute('aria-hidden','true')}}
}
function purge(){
 hideVerify();
 var all=document.querySelectorAll('button,a,[role="button"],.btn,.ibtn');
 for(var i=0;i<all.length;i++){var el=all[i];
  if(el.id==='m4ShareOne')continue;
  var t=(el.textContent||'')+' '+(el.id||'')+' '+(el.className||'');
  if(/подел|share|сохранить план/i.test(t)&&el.parentNode)el.parentNode.removeChild(el);
 }
 var dlg=document.getElementById('placeDlg');if(!dlg)return;
 var act=dlg.querySelector('.dlg-actions');
 if(!act){var host=dlg.querySelector('.dlg-b')||dlg;act=document.createElement('div');act.className='dlg-actions';host.appendChild(act)}
 if(act.querySelector('#m4ShareOne'))return;
 var b=document.createElement('button');b.type='button';b.id='m4ShareOne';b.className='btn m4share';
 b.innerHTML=SVG+'<span>Поделиться</span>';
 b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();
  var id=(typeof currentId!=='undefined')?currentId:null;var p=find(id);if(p)share(p,b)});
 act.appendChild(b);
}
purge();setInterval(purge,150);setInterval(warm,1500);warm();
document.addEventListener('click',function(ev){
 var el=ev.target&&ev.target.closest?ev.target.closest('button,a,[role="button"],.btn,.ibtn'):null;
 if(!el||el.id==='m4ShareOne')return;
 var t=(el.textContent||'')+' '+(el.id||'')+' '+(el.className||'');
 if(!/подел|share/i.test(t))return;
 ev.preventDefault();ev.stopImmediatePropagation();
 var id=(typeof currentId!=='undefined')?currentId:null;var p=find(id);
 if(p)share(p,document.getElementById('m4ShareOne')||el);
},true);
if(typeof openPlace==='function'){var _o=openPlace;openPlace=function(id){_o(id);purge();var pp=find(id);if(pp)resolve(pp).then(function(u){if(u)photo(u)})}}
if(typeof render==='function'){var _r=render;render=function(){var v=_r.apply(this,arguments);purge();return v}}
try{var u2=new URL(location.href);var pid=u2.searchParams.get('place')||(u2.hash?u2.hash.slice(1):'');
 if(pid&&find(pid))setTimeout(function(){if(typeof openPlace==='function')openPlace(pid)},800)}catch(e){}
})();
/* M4TAIL_V11 */
