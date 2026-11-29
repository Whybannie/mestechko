/* Месте4ко · студия открыток: анимированная карточка, PNG и видео */
(function(){
if(window.__m4studio||typeof PLACES==='undefined')return;window.__m4studio=1;
var FMT={story:{w:1080,h:1920,n:'Сторис',r:'9:16'},sq:{w:1080,h:1080,n:'Квадрат',r:'1:1'},post:{w:1080,h:1350,n:'Пост',r:'4:5'}};
var TH={
 warm:{n:'Тёплая',b1:'#FFF6E9',b2:'#FFE7CB',ink:'#193F3A',ink2:'#4C6660',mut:'#7E9089',acc:'#F26B4F',acc2:'#19B7A5',am:'#FFC42C',sf:'#FFFFFF',ln:'rgba(25,63,58,.18)',st:'#0E8577',sw:'#F26B4F'},
 night:{n:'Ночная',b1:'#0A1E1B',b2:'#12332E',ink:'#F4F0E5',ink2:'#C2D5CE',mut:'#8CA69F',acc:'#FF7A66',acc2:'#35D0B0',am:'#FFCF6B',sf:'#123B34',ln:'rgba(244,240,229,.22)',st:'#35D0B0',sw:'#35D0B0'},
 acid:{n:'Контраст',b1:'#101A38',b2:'#1E2A5C',ink:'#FFFFFF',ink2:'#CBD4F2',mut:'#94A2CE',acc:'#FF1E7A',acc2:'#B8F000',am:'#FFC400',sf:'#1E2A5C',ln:'rgba(255,255,255,.24)',st:'#B8F000',sw:'#B8F000'}
};
var PI='#15251F';
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var DEF={format:'story',theme:'warm',photo:1,price:1,minus:1,stamp:1,open:1,anim:reduce?0:1,dim:44,grain:30,zoom:108,title:100,dur:3,source:'sel'};
var S={};try{S=Object.assign({},DEF,JSON.parse(localStorage.getItem('m4.card')||'{}'))}catch(e){S=Object.assign({},DEF)}
if(!FMT[S.format])S.format='story';if(!TH[S.theme])S.theme='warm';
var mode='place',place=null,plan=[],dlg=null,cv=null,c=null,frame=null,hint=null,raf=null,t0=0,busy=false,noise=null,IMG={};
var PIN=null,FOUR=null;
try{PIN=new Path2D('M42 5C20 5 3 22 3 44c0 31 39 102 39 102s39-71 39-102C81 22 64 5 42 5Z');FOUR=new Path2D('M46 23 23 49v8h21v15h10V57h7V48h-7V23Z M44 38v10H35Z')}catch(e){}
function save(){try{localStorage.setItem('m4.card',JSON.stringify(S))}catch(e){}}
function ha(h,a){var s=String(h).replace('#','');if(s.length===3)s=s[0]+s[0]+s[1]+s[1]+s[2]+s[2];var n=parseInt(s,16);return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')'}
function rr(x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function fo(w,s,f){c.font=w+' '+Math.round(s)+'px '+(f==='d'?'Lora, Georgia, serif':'"Golos Text", system-ui, sans-serif')}
function wrap(t,mw,ml){
 var ws=String(t||'').split(/\s+/).filter(Boolean),ls=[],cur='';
 for(var i=0;i<ws.length;i++){var x=cur?cur+' '+ws[i]:ws[i];if(!cur||c.measureText(x).width<=mw)cur=x;else{ls.push(cur);cur=ws[i]}}
 if(cur)ls.push(cur);
 if(ls.length>ml){ls=ls.slice(0,ml);var last=ls[ml-1];while(last.length>1&&c.measureText(last+'…').width>mw)last=last.slice(0,-1);ls[ml-1]=last.replace(/[\s.,;:—-]+$/,'')+'…'}
 return ls;
}
function grain(){
 if(noise)return noise;
 var n=document.createElement('canvas');n.width=n.height=140;var x=n.getContext('2d'),d=x.createImageData(140,140);
 for(var i=0;i<d.data.length;i+=4){var v=200+Math.random()*55;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
 x.putImageData(d,0,0);noise=n;return n;
}
function load(u){
 if(!u)return Promise.resolve(null);
 if(IMG[u]!==undefined)return Promise.resolve(IMG[u]);
 return new Promise(function(res){
  var im=new Image();im.crossOrigin='anonymous';
  var t=setTimeout(function(){IMG[u]=null;res(null)},9000);
  im.onload=function(){clearTimeout(t);IMG[u]=im;res(im)};
  im.onerror=function(){clearTimeout(t);IMG[u]=null;res(null)};
  im.src=u;
 });
}
function photoOf(p){
 if(p.photo)return p.photo;
 try{var cc=JSON.parse(localStorage.getItem('m4.ph.lazy')||'{}');if(cc[p.id]&&cc[p.id].photo)return cc[p.id].photo}catch(e){}
 return null;
}
function cover(im,x,y,w,h,z){var s=Math.max(w/im.width,h/im.height)*(z/100);var dw=im.width*s,dh=im.height*s;c.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh)}
function prep(){var u=[];if(mode==='place'&&place){var a=photoOf(place);if(a)u.push(a)}if(mode==='plan')plan.slice(0,3).forEach(function(p){var b=photoOf(p);if(b)u.push(b)});return Promise.all(u.map(load))}
function city(){var nm=(typeof CITY!=='undefined'&&CITY.name)||'',l=window.M4_CITIES||[];for(var i=0;i<l.length;i++)if(l[i].name===nm)return l[i].prep||nm;return nm}
function part(){
 var h=new Date().getHours(),tz=(typeof CITY!=='undefined'&&CITY.tz)||null;
 if(tz){try{h=+new Intl.DateTimeFormat('ru-RU',{timeZone:tz,hour:'2-digit',hour12:false}).format(new Date())}catch(e){}}
 return h>=5&&h<11?'утро':h>=11&&h<17?'день':h>=17&&h<22?'вечер':'ночь';
}
function isOpen(p){if(typeof openNow==='function'){try{return openNow(p)}catch(e){}}return p.hours==='24'?true:null}
function price(p){if(typeof budgetLabel==='function'){try{return budgetLabel(p)}catch(e){}}return p.budgetText||'Цена уточняется'}
function mark(x,y,s,T,chip){
 var ph=s*1.16,pw=ph*(84/150);
 fo('800',s,'s');var tw=c.measureText('Месте4ко').width;
 if(chip){c.fillStyle=ha(T.sf,.94);rr(x-14,y-ph*.62,pw+s*.34+tw+28,ph*1.24,16);c.fill();c.strokeStyle=T.ln;c.lineWidth=2;c.stroke()}
 c.save();c.translate(x,y-ph*.6);c.scale(ph/150,ph/150);
 if(PIN){c.fillStyle=T.acc;c.fill(PIN);c.fillStyle='#FFFDF9';c.beginPath();c.arc(42,43,26,0,6.2832);c.fill();c.fillStyle='#193F3A';if(FOUR)c.fill(FOUR,'evenodd')}
 c.restore();
 fo('800',s,'s');c.fillStyle=T.ink;c.textAlign='left';c.textBaseline='middle';
 c.fillText('Месте4ко',x+pw+s*.34,y+s*.04);c.textBaseline='alphabetic';
}
function stamp(x,y,T,p,t){
 var a=p&&p.draft?'ЧЕРНОВИК':'ПРОВЕРЕНО',b='Месте4ко';
 fo('800',26,'s');var w1=c.measureText(a).width;fo('700',22,'s');var w2=c.measureText(b).width;
 var bw=Math.max(w1,w2)+44,bh=104;
 c.save();c.translate(x-bw/2,y+bh/2);c.rotate((-5+(S.anim?Math.sin(t*1.2)*.8:0))*Math.PI/180);c.translate(-bw/2,-bh/2);
 c.fillStyle=ha(T.sf,.95);rr(0,0,bw,bh,14);c.fill();
 c.strokeStyle=T.st;c.lineWidth=3;c.setLineDash([9,7]);c.lineDashOffset=S.anim?-t*14:0;rr(5,5,bw-10,bh-10,11);c.stroke();c.setLineDash([]);
 c.textAlign='center';c.textBaseline='middle';
 c.fillStyle=T.st;fo('800',26,'s');c.fillText(a,bw/2,36);
 c.fillStyle=T.ink;fo('700',22,'s');c.fillText(b,bw/2,70);
 c.restore();c.textAlign='left';c.textBaseline='alphabetic';
}
function pill(x,y,txt,bg,fg,s){fo('800',s,'s');var w=c.measureText(txt).width+34,h=s*1.85;c.fillStyle=bg;rr(x,y,w,h,h/2);c.fill();c.fillStyle=fg;c.textBaseline='middle';c.fillText(txt,x+17,y+h/2+1);c.textBaseline='alphabetic';return{w:w,h:h}}
function block(x,y,w,h,r,T,p,t){
 c.save();rr(x,y,w,h,r);c.clip();
 var u=p?photoOf(p):null,im=S.photo&&u?IMG[u]:null;
 if(im){cover(im,x,y,w,h,S.zoom*(S.anim?1+Math.sin(t*.8)*.02:1));var g=c.createLinearGradient(0,y+h*.35,0,y+h);g.addColorStop(0,ha('#08131A',0));g.addColorStop(1,ha('#08131A',S.dim/100));c.fillStyle=g;c.fillRect(x,y,w,h)}
 else{
  var tint=(typeof CAT!=='undefined'&&p&&CAT[p.cat]&&CAT[p.cat].t)||T.b2;
  var g2=c.createLinearGradient(x,y,x+w,y+h);g2.addColorStop(0,tint);g2.addColorStop(1,T.b1);c.fillStyle=g2;c.fillRect(x,y,w,h);
  c.fillStyle=ha(T.ink,.13);fo('700',h*.42,'d');
  var ini=((p&&p.name)||'М').replace(/[«»"]/g,'').split(/\s+/).slice(0,2).map(function(s){return s[0]||''}).join('').toUpperCase();
  c.fillText(ini,x+40,y+h-46);c.fillStyle=T.acc;rr(x+40,y+h-30,86,8,4);c.fill();
 }
 c.restore();c.strokeStyle=T.ln;c.lineWidth=2;rr(x,y,w,h,r);c.stroke();
}
function draw(t){
 if(!cv)return;
 var f=FMT[S.format],W=f.w,H=f.h,T=TH[S.theme];
 if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 c=cv.getContext('2d');c.textAlign='left';c.textBaseline='alphabetic';
 var g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,T.b1);g.addColorStop(1,T.b2);c.fillStyle=g;c.fillRect(0,0,W,H);
 var rg=c.createRadialGradient(W*.86,H*.06,0,W*.86,H*.06,W*.95);rg.addColorStop(0,ha(T.acc2,.26));rg.addColorStop(1,ha(T.acc2,0));c.fillStyle=rg;c.fillRect(0,0,W,H);
 var P=72,full=S.format==='sq';
 var px=full?0:P,py=full?0:Math.round(H*.105),pw=full?W:W-2*P,ph=Math.round(H*(full?.5:.36)),pr=full?0:36;
 if(mode==='place'&&place){
  block(px,py,pw,ph,pr,T,place,t);
  fo('800',24,'s');pill(px+26,py+ph-72,place.cat||'Место',ha(T.sf,.94),T.ink,24);
  if(S.open){
   var o=isOpen(place),lbl=o===true?'Открыто сейчас':(o===false?'Сейчас закрыто':(place.hours==='afisha'?'По афише':'График в карточке'));
   fo('800',24,'s');var lw=c.measureText(lbl).width+34+22;
   var bg=o===true?'#2FBF71':(o===false?ha(T.sf,.92):T.am),fg=o===true?'#06231E':(o===false?T.ink:PI);
   var pp=pill(px+pw-lw-26,py+ph-72,'   '+lbl,bg,fg,24);
   if(o===true){c.fillStyle=ha('#06231E',S.anim?.45+.45*Math.abs(Math.sin(t*2.4)):.85);c.beginPath();c.arc(px+pw-lw-26+20,py+ph-72+pp.h/2,6,0,6.2832);c.fill()}
  }
 }else{
  var ts=plan.slice(0,3),th=full?Math.round(H*.34):Math.round(H*.24),gp=14,tw=(pw-gp*Math.max(0,ts.length-1))/Math.max(1,ts.length);
  if(!ts.length)block(px,py,pw,th,full?0:28,T,{name:'План',cat:'Подборка'},t);
  for(var i=0;i<ts.length;i++)block(px+i*(tw+gp),py,tw,th,full?0:28,T,ts[i],t);
  ph=th;
 }
 mark(P,full?92:Math.round(H*.052),40,T,full);
 if(S.stamp)stamp(W-P,full?52:Math.round(H*.028),T,mode==='place'?place:null,t);
 var y=py+ph+(full?66:70),mw=W-2*P;
 c.fillStyle=T.acc;fo('800',26,'s');
 c.fillText((mode==='place'?((place.area?place.area+' район · ':'')+city()):('Подборка · '+city())).toUpperCase(),P,y);y+=44;
 var title=mode==='place'?place.name:('План на '+part()),ls,base=(mode==='place'?86:78)*(S.title/100)*(full?.86:1),ml=mode==='place'?3:2;
 for(var s=base;s>40;s-=4){fo('700',s,'d');ls=wrap(title,mw,ml);if(ls.length<=ml)break}
 c.fillStyle=T.ink;ls.forEach(function(l){c.fillText(l,P,y+Math.round(s*.82));y+=Math.round(s*1.06)});
 if(S.anim){c.strokeStyle=ha(T.acc,.75);c.lineWidth=5;c.setLineDash([16,12]);c.lineDashOffset=-t*26;c.beginPath();c.moveTo(P,y+6);c.lineTo(P+150,y+6);c.stroke();c.setLineDash([])}
 y+=30;
 if(mode==='place'){
  if(place.lead){c.fillStyle=T.ink2;fo('500',32,'s');wrap(place.lead,mw,2).forEach(function(l){c.fillText(l,P,y+30);y+=42});y+=16}
  var cx=P;
  if(S.price){var q=pill(cx,y,price(place),T.am,PI,28);cx+=q.w+14}
  if(place.best){fo('800',28,'s');var bt='Лучше: '+place.best;if(cx+c.measureText(bt).width+34<W-P)pill(cx,y,bt,ha(T.acc2,.22),T.ink,28)}
  y+=76;
  if(S.minus&&place.minus){
   fo('500',29,'s');var ml2=wrap(place.minus,mw-52,3),mh=ml2.length*40+34;
   c.fillStyle=ha(T.acc,.14);rr(P,y,mw,mh,18);c.fill();c.fillStyle=T.acc;rr(P,y,7,mh,4);c.fill();
   c.fillStyle=T.acc;fo('800',24,'s');c.fillText('МИНУС',P+30,y+34);
   c.fillStyle=T.ink;fo('500',29,'s');ml2.forEach(function(l,i){c.fillText(l,P+30,y+72+i*40)});y+=mh+24;
  }
 }else{
  var rows=plan.slice(0,5),a0=0,a1=0,kn=0;
  rows.forEach(function(p,i){
   var ry=y+i*88;
   c.fillStyle=ha(T.sf,.9);rr(P,ry,mw,74,18);c.fill();c.strokeStyle=T.ln;c.lineWidth=2;rr(P,ry,mw,74,18);c.stroke();
   c.fillStyle=T.acc;rr(P+16,ry+19,36,36,11);c.fill();
   c.fillStyle='#FFFDF9';fo('800',22,'s');c.textAlign='center';c.textBaseline='middle';c.fillText(String(i+1),P+34,ry+38);
   c.textAlign='left';c.fillStyle=T.ink;fo('700',29,'s');c.fillText(wrap(p.name,mw-330,1)[0]||p.name,P+68,ry+38);
   c.fillStyle=T.mut;fo('700',24,'s');c.textAlign='right';c.fillText(price(p),W-P-20,ry+38);
   c.textAlign='left';c.textBaseline='alphabetic';
   if(p.budget&&typeof p.budget[0]==='number'){a0+=p.budget[0];a1+=p.budget[1];kn++}
  });
  y+=rows.length*88+22;
  pill(P,y,kn?(a1===0?'Всё бесплатно':'≈ '+a0+'–'+a1+' ₽ на человека'):'Бюджет зависит от выбора',T.am,PI,28);y+=80;
  c.fillStyle=T.ink2;fo('500',28,'s');c.fillText(rows.length+' мест · открыто сейчас: '+rows.filter(function(p){return isOpen(p)===true}).length,P,y+28);
 }
 var fy=H-(full?58:96);
 c.fillStyle=T.ink;fo('800',32,'s');c.fillText('месте4ко.рф',P,fy);
 c.fillStyle=T.mut;fo('600',24,'s');c.textAlign='right';c.fillText(mode==='place'?'карточка места':'план на '+part(),W-P,fy);c.textAlign='left';
 if(S.anim){
  var sx=((t*.32)%1.7-.35)*W;
  var sg=c.createLinearGradient(sx,0,sx+W*.28,H);sg.addColorStop(0,ha('#FFFFFF',0));sg.addColorStop(.5,ha('#FFFFFF',.07));sg.addColorStop(1,ha('#FFFFFF',0));
  c.fillStyle=sg;c.fillRect(0,0,W,H);
 }
 if(S.grain>0){
  var pat=c.createPattern(grain(),'repeat');
  c.save();c.globalAlpha=S.grain/100*.17;c.globalCompositeOperation='overlay';
  if(S.anim)c.translate((t*11)%140,(t*7)%140);
  c.fillStyle=pat;c.fillRect(-140,-140,W+280,H+280);c.restore();
 }
 if(frame)frame.style.aspectRatio=f.w+'/'+f.h;
 if(hint)hint.textContent=f.n+' · '+f.r+' · '+f.w+'×'+f.h+' px'+(S.anim?' · анимация':'');
}
function loop(ts){
 if(!dlg||!dlg.open){raf=null;return}
 if(!t0)t0=ts;
 draw((ts-t0)/1000);
 raf=requestAnimationFrame(loop);
}
function run(){if(raf)cancelAnimationFrame(raf);raf=null;t0=0;if(S.anim&&dlg&&dlg.open)raf=requestAnimationFrame(loop);else draw(0)}
function seg(n,items){return '<div class="st-seg" data-seg="'+n+'">'+items.map(function(i){return '<button type="button" class="st-sb'+(i.k===S[n]?' on':'')+'" data-v="'+i.k+'">'+(i.sw?'<i style="background:'+i.sw+'"></i>':'')+i.n+'</button>'}).join('')+'</div>'}
function tg(k,l){return '<button type="button" class="st-tg'+(S[k]?' on':'')+'" data-tg="'+k+'" aria-pressed="'+(S[k]?'true':'false')+'"><span>'+l+'</span><i></i></button>'}
function rg(k,l,a,b){return '<label class="st-rg"><span>'+l+'<b data-out="'+k+'">'+S[k]+'</b></span><input type="range" data-rg="'+k+'" min="'+a+'" max="'+b+'" value="'+S[k]+'"></label>'}
function build(){
 dlg=document.createElement('dialog');dlg.id='shareDlg';dlg.className='st';dlg.setAttribute('aria-label','Студия открытки');
 dlg.innerHTML='<button class="st-x" type="button" aria-label="Закрыть">✕</button>'+
 '<div class="st-stage"><div class="st-frame" id="stFrame"><canvas id="stCv"></canvas></div><div class="st-hint" id="stHint"></div></div>'+
 '<div class="st-side"><div class="st-head"><span class="st-k">Студия открытки</span><h3 id="stTitle"></h3><p id="stSub"></p></div>'+
 '<div class="st-ctl">'+
 '<div class="st-gr"><span class="st-l">Формат</span>'+seg('format',[{k:'story',n:'Сторис'},{k:'sq',n:'Квадрат'},{k:'post',n:'Пост'}])+'</div>'+
 '<div class="st-gr"><span class="st-l">Тема</span>'+seg('theme',[{k:'warm',n:'Тёплая',sw:TH.warm.sw},{k:'night',n:'Ночная',sw:TH.night.sw},{k:'acid',n:'Контраст',sw:TH.acid.sw}])+'</div>'+
 '<div class="st-gr" id="stSrc"><span class="st-l">Состав плана</span>'+seg('source',[{k:'sel',n:'Подборка'},{k:'fav',n:'Избранное'}])+'</div>'+
 '<div class="st-gr"><span class="st-l">Показывать</span><div class="st-tgs">'+tg('photo','Фото')+tg('price','Цена')+tg('minus','Минус')+tg('stamp','Штамп')+tg('open','Открыто')+tg('anim','Анимация')+'</div></div>'+
 '<div class="st-gr"><span class="st-l">Картинка</span>'+rg('dim','Затемнение',0,80)+rg('zoom','Масштаб фото',100,170)+rg('grain','Зерно',0,100)+rg('title','Заголовок',70,130)+rg('dur','Длина видео, с',2,6)+'</div>'+
 '<div class="st-gr st-row"><button type="button" class="st-mini" id="stRand">🎲 Случайный вид</button><button type="button" class="st-mini" id="stReset">Сбросить</button></div>'+
 '</div>'+
 '<div class="st-act"><button type="button" class="st-b st-main" id="stVid">Скачать видео</button><button type="button" class="st-b" id="stPng">Скачать PNG</button><button type="button" class="st-b" id="stShare">Поделиться</button><button type="button" class="st-b" id="stCopy">Копировать фото</button><button type="button" class="st-b st-wide" id="stLink">Копировать ссылку на место</button></div>'+
 '</div>';
 document.body.appendChild(dlg);
 cv=dlg.querySelector('#stCv');c=cv.getContext('2d');frame=dlg.querySelector('#stFrame');hint=dlg.querySelector('#stHint');
 dlg.querySelector('.st-x').addEventListener('click',function(){dlg.close()});
 dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
 dlg.addEventListener('close',function(){if(raf)cancelAnimationFrame(raf);raf=null;if(!document.querySelector('dialog[open]'))document.body.classList.remove('lock')});
 dlg.addEventListener('click',function(e){
  var sb=e.target.closest('[data-seg]');
  if(sb){var b=e.target.closest('[data-v]');if(!b)return;var k=sb.getAttribute('data-seg');S[k]=b.getAttribute('data-v');save();sync();if(k==='source')setPlan();prep().then(run);return}
  var tb=e.target.closest('[data-tg]');
  if(tb){var kk=tb.getAttribute('data-tg');S[kk]=S[kk]?0:1;save();sync();if(kk==='photo')prep().then(run);else run()}
 });
 dlg.addEventListener('input',function(e){
  var r=e.target.closest('[data-rg]');if(!r)return;
  var k=r.getAttribute('data-rg');S[k]=+r.value;save();
  var o=dlg.querySelector('[data-out="'+k+'"]');if(o)o.textContent=r.value;
  if(!S.anim)draw(0);
 });
 dlg.querySelector('#stRand').addEventListener('click',function(){
  var tk=Object.keys(TH),fk=Object.keys(FMT);
  S.theme=tk[Math.floor(Math.random()*3)];S.format=fk[Math.floor(Math.random()*3)];
  S.dim=20+Math.round(Math.random()*45);S.grain=Math.round(Math.random()*70);S.zoom=100+Math.round(Math.random()*55);S.title=88+Math.round(Math.random()*32);
  save();sync();prep().then(run);
 });
 dlg.querySelector('#stReset').addEventListener('click',function(){S=Object.assign({},DEF);save();sync();prep().then(run)});
 dlg.querySelector('#stPng').addEventListener('click',function(){guard(function(){return blob().then(function(b){dl(b,fname('png'));say('Картинка сохранена')})})});
 dlg.querySelector('#stCopy').addEventListener('click',function(){guard(function(){
  if(!window.ClipboardItem||!navigator.clipboard||!navigator.clipboard.write)throw new Error('браузер не умеет копировать картинки');
  return blob().then(function(b){return navigator.clipboard.write([new ClipboardItem({'image/png':b})]).then(function(){say('Картинка в буфере — вставляй в чат')})});
 })});
 dlg.querySelector('#stVid').addEventListener('click',video);
 dlg.querySelector('#stShare').addEventListener('click',native);
 dlg.querySelector('#stLink').addEventListener('click',function(){guard(function(){
  var u=new URL(location.href);u.search='';u.hash='';if(mode==='place'&&place)u.searchParams.set('place',place.id);
  var t=u.toString();
  if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t).then(function(){say('Ссылка скопирована')});
  say(t);return Promise.resolve();
 })});
 window.addEventListener('resize',function(){if(dlg.open&&!S.anim)draw(0)});
}
function sync(){
 if(!dlg)return;
 dlg.querySelectorAll('[data-seg]').forEach(function(sb){var k=sb.getAttribute('data-seg');sb.querySelectorAll('[data-v]').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-v')===S[k])})});
 dlg.querySelectorAll('[data-tg]').forEach(function(b){var k=b.getAttribute('data-tg');b.classList.toggle('on',!!S[k]);b.setAttribute('aria-pressed',S[k]?'true':'false')});
 dlg.querySelectorAll('[data-rg]').forEach(function(r){var k=r.getAttribute('data-rg');r.value=S[k];var o=dlg.querySelector('[data-out="'+k+'"]');if(o)o.textContent=S[k]});
}
function say(m){if(typeof toast==='function')toast(m)}
function fname(ext){return 'meste4ko-'+(mode==='place'?(place?place.id:'mesto'):'plan')+'-'+S.format+'.'+ext}
function dl(b,n){var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},5000)}
function blob(){return new Promise(function(res,rej){try{cv.toBlob(function(b){b?res(b):rej(new Error('пусто'))},'image/png')}catch(e){rej(e)}})}
function guard(fn){if(busy)return;busy=true;Promise.resolve().then(fn).catch(function(e){
 if(String(e&&e.name)==='SecurityError'){S.photo=0;save();sync();draw(0);say('Фото нельзя вложить — открытка без фото')}
 else say('Не получилось: '+(e&&e.message?e.message:'ошибка'));
}).then(function(){busy=false})}
function video(){
 guard(function(){
  if(!window.MediaRecorder||!cv.captureStream)throw new Error('браузер не умеет писать видео — скачай PNG');
  var types=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'],mt='';
  for(var i=0;i<types.length;i++)if(MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(types[i])){mt=types[i];break}
  var was=S.anim;S.anim=1;run();
  var stream=cv.captureStream(30),rec=new MediaRecorder(stream,mt?{mimeType:mt,videoBitsPerSecond:6000000}:undefined),chunks=[];
  rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
  return new Promise(function(res,rej){
   rec.onstop=function(){
    S.anim=was;sync();run();
    var ext=(rec.mimeType||mt).indexOf('mp4')>=0?'mp4':'webm';
    var b=new Blob(chunks,{type:rec.mimeType||mt||'video/webm'});
    var f=new File([b],fname(ext),{type:b.type});
    if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'Месте4ко',text:'Открытка Месте4ко'}).then(res,function(){dl(b,fname(ext));say('Видео сохранено');res()})}
    else{dl(b,fname(ext));say('Видео сохранено · '+S.dur+' с');res()}
   };
   rec.onerror=function(){S.anim=was;sync();run();rej(new Error('запись не удалась'))};
   say('Пишу видео '+S.dur+' с…');
   rec.start();
   setTimeout(function(){try{rec.stop()}catch(e){rej(e)}},S.dur*1000);
  });
 });
}
function native(){
 guard(function(){
  var u=new URL(location.href);u.search='';u.hash='';if(mode==='place'&&place)u.searchParams.set('place',place.id);
  return blob().then(function(b){
   var f=new File([b],fname('png'),{type:'image/png'});
   if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],title:'Месте4ко',text:(mode==='place'&&place?place.name:'План на '+part())+' · Месте4ко',url:u.toString()});
   dl(b,fname('png'));say('Картинка сохранена — отправь её в чат');
  });
 });
}
function setPlan(){
 var l=[];
 if(S.source==='fav'&&typeof SAVED!=='undefined')l=PLACES.filter(function(p){return SAVED.has&&SAVED.has(p.id)});
 else if(S.source==='fav'){try{var a=JSON.parse(localStorage.getItem('m4.saved')||'[]');l=PLACES.filter(function(p){return a.indexOf(p.id)>=0})}catch(e){}}
 else l=(typeof filtered==='function')?filtered():PLACES.slice();
 plan=l.slice(0,5);if(!plan.length)plan=PLACES.slice(0,5);
 var s=dlg&&dlg.querySelector('#stSub');
 if(s)s.textContent=plan.length+' мест из '+(S.source==='fav'?'избранного':'текущей подборки')+'. Состав меняется фильтрами на странице.';
}
function open(m,id){
 if(!dlg)build();
 mode=m;
 if(m==='place'){
  place=null;for(var i=0;i<PLACES.length;i++)if(PLACES[i].id===id)place=PLACES[i];
  if(!place)return;
  dlg.querySelector('#stTitle').textContent=place.name;
  dlg.querySelector('#stSub').textContent='Живая карточка: фото, цена, минус и штамп. Скачай видео для сторис или картинку для чата.';
  dlg.querySelector('#stSrc').style.display='none';
 }else{
  place=null;
  dlg.querySelector('#stTitle').textContent='План на '+part();
  dlg.querySelector('#stSrc').style.display='';
  setPlan();
 }
 sync();
 if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}document.body.classList.add('lock')}
 prep().then(run);
}
window.__m4ShareOpen=open;
function addBtn(){
 var act=document.querySelector('#placeDlg .dlg-actions');
 if(act&&!act.querySelector('#pdShare')){
  var b=document.createElement('button');b.type='button';b.id='pdShare';b.className='btn btn-sharebtn';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11"/><path d="M8 7l4-4 4 4"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg><span>Поделиться</span>';
  b.addEventListener('click',function(){var id=(typeof currentId!=='undefined')?currentId:null;if(id)open('place',id)});
  act.appendChild(b);
 }
 var head=document.querySelector('.results-head');
 if(head&&!head.querySelector('#planShare')){
  var p=document.createElement('button');p.type='button';p.id='planShare';p.className='btn-plan';
  p.innerHTML='<span aria-hidden="true">🖼</span>Сохранить план';
  p.addEventListener('click',function(){open('plan')});
  head.appendChild(p);
 }
}
addBtn();
if(typeof openPlace==='function'){var _o=openPlace;openPlace=function(id){_o(id);addBtn()}}
if('MutationObserver'in window){
 var d=document.getElementById('placeDlg');if(d)new MutationObserver(addBtn).observe(d,{childList:true,subtree:true});
 var h=document.querySelector('.results-head');if(h)new MutationObserver(addBtn).observe(h,{childList:true});
}
try{var pid=new URL(location.href).searchParams.get('place');if(pid)setTimeout(function(){if(typeof openPlace==='function')openPlace(pid)},700)}catch(e){}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(dlg&&dlg.open)run()});
})();
