/* M4STUDIO_V2 · студия открытки: живая карточка, PNG и видео */
(function(){
if(window.__m4studio2||typeof PLACES==='undefined')return;window.__m4studio2=1;
var FMT={story:{w:1080,h:1920,n:'Сторис',r:'9:16'},sq:{w:1080,h:1080,n:'Квадрат',r:'1:1'},post:{w:1080,h:1350,n:'Пост',r:'4:5'}};
var TH={
 warm:{n:'Тёплая',b1:'#FFF6E9',b2:'#FFE7CB',ink:'#193F3A',ink2:'#4C6660',mut:'#7E9089',acc:'#F26B4F',acc2:'#19B7A5',am:'#FFC42C',sf:'#FFFFFF',ln:'rgba(25,63,58,.18)',st:'#0E8577',sw:'#F26B4F'},
 night:{n:'Ночная',b1:'#0A1E1B',b2:'#12332E',ink:'#F4F0E5',ink2:'#C2D5CE',mut:'#8CA69F',acc:'#FF7A66',acc2:'#35D0B0',am:'#FFCF6B',sf:'#123B34',ln:'rgba(244,240,229,.22)',st:'#35D0B0',sw:'#35D0B0'},
 acid:{n:'Контраст',b1:'#101A38',b2:'#1E2A5C',ink:'#FFFFFF',ink2:'#CBD4F2',mut:'#94A2CE',acc:'#FF1E7A',acc2:'#B8F000',am:'#FFC400',sf:'#1E2A5C',ln:'rgba(255,255,255,.24)',st:'#B8F000',sw:'#B8F000'}
};
var PI='#15251F',reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var DEF={format:'story',theme:'warm',photo:1,price:1,minus:1,stamp:1,open:1,anim:reduce?0:1,dim:44,grain:30,zoom:108,title:100,dur:3,source:'sel'};
var ST={};try{ST=Object.assign({},DEF,JSON.parse(localStorage.getItem('m4.card2')||'{}'))}catch(e){ST=Object.assign({},DEF)}
if(!FMT[ST.format])ST.format='story';if(!TH[ST.theme])ST.theme='warm';
var mode='place',place=null,plan=[],dlg=null,cv=null,cx=null,frame=null,hint=null,raf=null,t0=0,busy=false,noise=null,IMG={};
var PIN=null,FOUR=null;
try{PIN=new Path2D('M42 5C20 5 3 22 3 44c0 31 39 102 39 102s39-71 39-102C81 22 64 5 42 5Z');FOUR=new Path2D('M46 23 23 49v8h21v15h10V57h7V48h-7V23Z M44 38v10H35Z')}catch(e){}
function save(){try{localStorage.setItem('m4.card2',JSON.stringify(ST))}catch(e){}}
function ha(h,a){var s=String(h).replace('#','');if(s.length===3)s=s[0]+s[0]+s[1]+s[1]+s[2]+s[2];var n=parseInt(s,16);return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')'}
function rr(x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
function fo(w,s,f){cx.font=w+' '+Math.round(s)+'px '+(f==='d'?'Lora, Georgia, serif':'"Golos Text", system-ui, sans-serif')}
function wrap(t,mw,ml){
 var ws=String(t||'').split(/\s+/).filter(Boolean),ls=[],cur='';
 for(var i=0;i<ws.length;i++){var x=cur?cur+' '+ws[i]:ws[i];if(!cur||cx.measureText(x).width<=mw)cur=x;else{ls.push(cur);cur=ws[i]}}
 if(cur)ls.push(cur);
 if(ls.length>ml){ls=ls.slice(0,ml);var l=ls[ml-1];while(l.length>1&&cx.measureText(l+'…').width>mw)l=l.slice(0,-1);ls[ml-1]=l.replace(/[\s.,;:—-]+$/,'')+'…'}
 return ls;
}
function grain(){
 if(noise)return noise;
 var n=document.createElement('canvas');n.width=n.height=140;var g=n.getContext('2d'),d=g.createImageData(140,140);
 for(var i=0;i<d.data.length;i+=4){var v=200+Math.random()*55;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
 g.putImageData(d,0,0);noise=n;return n;
}
function load(u){
 if(!u)return Promise.resolve(null);
 if(IMG[u]!==undefined)return Promise.resolve(IMG[u]);
 return new Promise(function(res){
  var im=new Image();im.crossOrigin='anonymous';
  var t=setTimeout(function(){IMG[u]=null;res(null)},9000);
  im.onload=function(){clearTimeout(t);IMG[u]=im;res(im)};
  im.onerror=function(){clearTimeout(t);IMG[u]=null;res(null)};im.src=u;
 });
}
function photoOf(p){
 if(!p)return null;
 if(p.photo)return p.photo;
 try{var k=JSON.parse(localStorage.getItem('m4.ph.lazy')||'{}');if(k[p.id]&&k[p.id].photo)return k[p.id].photo}catch(e){}
 return null;
}
function prep(){var u=[];if(mode==='place'){var a=photoOf(place);if(a)u.push(a)}else plan.slice(0,3).forEach(function(p){var b=photoOf(p);if(b)u.push(b)});return Promise.all(u.map(load))}
function cityName(){var n=(typeof CITY!=='undefined'&&CITY.name)||'',l=window.M4_CITIES||[];for(var i=0;i<l.length;i++)if(l[i].name===n)return l[i].prep||n;return n}
function part(){
 var h=new Date().getHours(),tz=(typeof CITY!=='undefined'&&CITY.tz)||null;
 if(tz){try{h=+new Intl.DateTimeFormat('ru-RU',{timeZone:tz,hour:'2-digit',hour12:false}).format(new Date())}catch(e){}}
 return h>=5&&h<11?'утро':h>=11&&h<17?'день':h>=17&&h<22?'вечер':'ночь';
}
function isOpen(p){if(typeof openNow==='function'){try{return openNow(p)}catch(e){}}return p.hours==='24'?true:null}
function price(p){if(typeof budgetLabel==='function'){try{return budgetLabel(p)}catch(e){}}return p.budgetText||'Цена уточняется'}
function mark(x,y,s,T,chip){
 var ph=s*1.16,pw=ph*(84/150);
 fo('800',s,'s');var tw=cx.measureText('Месте4ко').width;
 if(chip){cx.fillStyle=ha(T.sf,.94);rr(x-14,y-ph*.62,pw+s*.34+tw+28,ph*1.24,16);cx.fill();cx.strokeStyle=T.ln;cx.lineWidth=2;cx.stroke()}
 cx.save();cx.translate(x,y-ph*.6);cx.scale(ph/150,ph/150);
 if(PIN){cx.fillStyle=T.acc;cx.fill(PIN);cx.fillStyle='#FFFDF9';cx.beginPath();cx.arc(42,43,26,0,6.2832);cx.fill();cx.fillStyle='#193F3A';if(FOUR)cx.fill(FOUR,'evenodd')}
 cx.restore();
 fo('800',s,'s');cx.fillStyle=T.ink;cx.textAlign='left';cx.textBaseline='middle';
 cx.fillText('Месте4ко',x+pw+s*.34,y+s*.04);cx.textBaseline='alphabetic';
}
function stamp(x,y,T,p,t){
 var a=(p&&p.draft)?'ЧЕРНОВИК':'ПРОВЕРЕНО',b='Месте4ко';
 fo('800',26,'s');var w1=cx.measureText(a).width;fo('700',22,'s');var w2=cx.measureText(b).width;
 var bw=Math.max(w1,w2)+44,bh=104;
 cx.save();cx.translate(x-bw/2,y+bh/2);cx.rotate((-5+(ST.anim?Math.sin(t*1.2)*.8:0))*Math.PI/180);cx.translate(-bw/2,-bh/2);
 cx.fillStyle=ha(T.sf,.95);rr(0,0,bw,bh,14);cx.fill();
 cx.strokeStyle=T.st;cx.lineWidth=3;cx.setLineDash([9,7]);cx.lineDashOffset=ST.anim?-t*14:0;rr(5,5,bw-10,bh-10,11);cx.stroke();cx.setLineDash([]);
 cx.textAlign='center';cx.textBaseline='middle';
 cx.fillStyle=T.st;fo('800',26,'s');cx.fillText(a,bw/2,36);
 cx.fillStyle=T.ink;fo('700',22,'s');cx.fillText(b,bw/2,70);
 cx.restore();cx.textAlign='left';cx.textBaseline='alphabetic';
}
function pill(x,y,txt,bg,fg,s){fo('800',s,'s');var w=cx.measureText(txt).width+34,h=s*1.85;cx.fillStyle=bg;rr(x,y,w,h,h/2);cx.fill();cx.fillStyle=fg;cx.textBaseline='middle';cx.fillText(txt,x+17,y+h/2+1);cx.textBaseline='alphabetic';return{w:w,h:h}}
function block(x,y,w,h,r,T,p,t){
 cx.save();rr(x,y,w,h,r);cx.clip();
 var u=photoOf(p),im=ST.photo&&u?IMG[u]:null;
 if(im){
  var z=ST.zoom*(ST.anim?1+Math.sin(t*.8)*.02:1),sc=Math.max(w/im.width,h/im.height)*(z/100),dw=im.width*sc,dh=im.height*sc;
  cx.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
  var g=cx.createLinearGradient(0,y+h*.35,0,y+h);g.addColorStop(0,ha('#08131A',0));g.addColorStop(1,ha('#08131A',ST.dim/100));cx.fillStyle=g;cx.fillRect(x,y,w,h);
 }else{
  var tint=(typeof CAT!=='undefined'&&p&&CAT[p.cat]&&CAT[p.cat].t)||T.b2;
  var g2=cx.createLinearGradient(x,y,x+w,y+h);g2.addColorStop(0,tint);g2.addColorStop(1,T.b1);cx.fillStyle=g2;cx.fillRect(x,y,w,h);
  cx.fillStyle=ha(T.ink,.13);fo('700',h*.42,'d');
  var ini=((p&&p.name)||'М').replace(/[«»"]/g,'').split(/\s+/).slice(0,2).map(function(s){return s[0]||''}).join('').toUpperCase();
  cx.fillText(ini,x+40,y+h-46);cx.fillStyle=T.acc;rr(x+40,y+h-30,86,8,4);cx.fill();
 }
 cx.restore();cx.strokeStyle=T.ln;cx.lineWidth=2;rr(x,y,w,h,r);cx.stroke();
}
function draw(t){
 if(!cv||!cx)return;
 var f=FMT[ST.format],W=f.w,H=f.h,T=TH[ST.theme];
 if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 cx.textAlign='left';cx.textBaseline='alphabetic';
 var g=cx.createLinearGradient(0,0,W,H);g.addColorStop(0,T.b1);g.addColorStop(1,T.b2);cx.fillStyle=g;cx.fillRect(0,0,W,H);
 var rg=cx.createRadialGradient(W*.86,H*.06,0,W*.86,H*.06,W*.95);rg.addColorStop(0,ha(T.acc2,.26));rg.addColorStop(1,ha(T.acc2,0));cx.fillStyle=rg;cx.fillRect(0,0,W,H);
 var P=72,full=ST.format==='sq';
 var px=full?0:P,py=full?0:Math.round(H*.105),pw=full?W:W-2*P,ph=Math.round(H*(full?.5:.36)),pr=full?0:36;
 if(mode==='place'&&place){
  block(px,py,pw,ph,pr,T,place,t);
  pill(px+26,py+ph-72,place.cat||'Место',ha(T.sf,.94),T.ink,24);
  if(ST.open){
   var o=isOpen(place),lbl=o===true?'Открыто сейчас':(o===false?'Сейчас закрыто':(place.hours==='afisha'?'По афише':'График в карточке'));
   fo('800',24,'s');var lw=cx.measureText('   '+lbl).width+34;
   var bg=o===true?'#2FBF71':(o===false?ha(T.sf,.92):T.am),fg=o===true?'#06231E':(o===false?T.ink:PI);
   var pp=pill(px+pw-lw-26,py+ph-72,'   '+lbl,bg,fg,24);
   if(o===true){cx.fillStyle=ha('#06231E',ST.anim?.45+.45*Math.abs(Math.sin(t*2.4)):.85);cx.beginPath();cx.arc(px+pw-lw-6,py+ph-72+pp.h/2,6,0,6.2832);cx.fill()}
  }
 }else{
  var ts=plan.slice(0,3),th=full?Math.round(H*.34):Math.round(H*.24),gp=14,tw=(pw-gp*Math.max(0,ts.length-1))/Math.max(1,ts.length);
  if(!ts.length)block(px,py,pw,th,full?0:28,T,{name:'План',cat:'Подборка'},t);
  for(var i=0;i<ts.length;i++)block(px+i*(tw+gp),py,tw,th,full?0:28,T,ts[i],t);
  ph=th;
 }
 mark(P,full?92:Math.round(H*.052),40,T,full);
 if(ST.stamp)stamp(W-P,full?52:Math.round(H*.028),T,mode==='place'?place:null,t);
 var y=py+ph+(full?66:70),mw=W-2*P;
 cx.fillStyle=T.acc;fo('800',26,'s');
 cx.fillText((mode==='place'?((place.area?place.area+' район · ':'')+cityName()):('Подборка · '+cityName())).toUpperCase(),P,y);y+=44;
 var title=mode==='place'?place.name:('План на '+part()),ls,base=(mode==='place'?86:78)*(ST.title/100)*(full?.86:1),ml=mode==='place'?3:2,s=base;
 for(s=base;s>40;s-=4){fo('700',s,'d');ls=wrap(title,mw,ml);if(ls.length<=ml)break}
 cx.fillStyle=T.ink;ls.forEach(function(l){cx.fillText(l,P,y+Math.round(s*.82));y+=Math.round(s*1.06)});
 if(ST.anim){cx.strokeStyle=ha(T.acc,.75);cx.lineWidth=5;cx.setLineDash([16,12]);cx.lineDashOffset=-t*26;cx.beginPath();cx.moveTo(P,y+6);cx.lineTo(P+150,y+6);cx.stroke();cx.setLineDash([])}
 y+=30;
 if(mode==='place'){
  if(place.lead){cx.fillStyle=T.ink2;fo('500',32,'s');wrap(place.lead,mw,2).forEach(function(l){cx.fillText(l,P,y+30);y+=42});y+=16}
  var cxp=P;
  if(ST.price){var q=pill(cxp,y,price(place),T.am,PI,28);cxp+=q.w+14}
  if(place.best){fo('800',28,'s');var bt='Лучше: '+place.best;if(cxp+cx.measureText(bt).width+34<W-P)pill(cxp,y,bt,ha(T.acc2,.22),T.ink,28)}
  y+=76;
  if(ST.minus&&place.minus){
   fo('500',29,'s');var m2=wrap(place.minus,mw-52,3),mh=m2.length*40+34;
   cx.fillStyle=ha(T.acc,.14);rr(P,y,mw,mh,18);cx.fill();cx.fillStyle=T.acc;rr(P,y,7,mh,4);cx.fill();
   cx.fillStyle=T.acc;fo('800',24,'s');cx.fillText('МИНУС',P+30,y+34);
   cx.fillStyle=T.ink;fo('500',29,'s');m2.forEach(function(l,i){cx.fillText(l,P+30,y+72+i*40)});y+=mh+24;
  }
 }else{
  var rows=plan.slice(0,5),a0=0,a1=0,kn=0;
  rows.forEach(function(p,i){
   var ry=y+i*88;
   cx.fillStyle=ha(T.sf,.9);rr(P,ry,mw,74,18);cx.fill();cx.strokeStyle=T.ln;cx.lineWidth=2;rr(P,ry,mw,74,18);cx.stroke();
   cx.fillStyle=T.acc;rr(P+16,ry+19,36,36,11);cx.fill();
   cx.fillStyle='#FFFDF9';fo('800',22,'s');cx.textAlign='center';cx.textBaseline='middle';cx.fillText(String(i+1),P+34,ry+38);
   cx.textAlign='left';cx.fillStyle=T.ink;fo('700',29,'s');cx.fillText(wrap(p.name,mw-330,1)[0]||p.name,P+68,ry+38);
   cx.fillStyle=T.mut;fo('700',24,'s');cx.textAlign='right';cx.fillText(price(p),W-P-20,ry+38);
   cx.textAlign='left';cx.textBaseline='alphabetic';
   if(p.budget&&typeof p.budget[0]==='number'){a0+=p.budget[0];a1+=p.budget[1];kn++}
  });
  y+=rows.length*88+22;
  pill(P,y,kn?(a1===0?'Всё бесплатно':'≈ '+a0+'–'+a1+' ₽ на человека'):'Бюджет зависит от выбора',T.am,PI,28);y+=80;
  cx.fillStyle=T.ink2;fo('500',28,'s');cx.fillText(rows.length+' мест · открыто сейчас: '+rows.filter(function(p){return isOpen(p)===true}).length,P,y+28);
 }
 var fy=H-(full?58:96);
 cx.fillStyle=T.ink;fo('800',32,'s');cx.fillText('месте4ко.рф',P,fy);
 cx.fillStyle=T.mut;fo('600',24,'s');cx.textAlign='right';cx.fillText(mode==='place'?'карточка места':'план на '+part(),W-P,fy);cx.textAlign='left';
 if(ST.anim){
  var sx=((t*.32)%1.7-.35)*W;
  var sg=cx.createLinearGradient(sx,0,sx+W*.28,H);sg.addColorStop(0,ha('#FFFFFF',0));sg.addColorStop(.5,ha('#FFFFFF',.07));sg.addColorStop(1,ha('#FFFFFF',0));
  cx.fillStyle=sg;cx.fillRect(0,0,W,H);
 }
 if(ST.grain>0){
  var pat=cx.createPattern(grain(),'repeat');
  cx.save();cx.globalAlpha=ST.grain/100*.17;cx.globalCompositeOperation='overlay';
  if(ST.anim)cx.translate((t*11)%140,(t*7)%140);
  cx.fillStyle=pat;cx.fillRect(-140,-140,W+280,H+280);cx.restore();
 }
 if(frame)frame.style.aspectRatio=f.w+'/'+f.h;
 if(hint)hint.textContent=f.n+' · '+f.r+' · '+f.w+'×'+f.h+(ST.anim?' · анимация':'');
}
function loop(ts){if(!dlg||!dlg.open){raf=null;return}if(!t0)t0=ts;draw((ts-t0)/1000);raf=requestAnimationFrame(loop)}
function run(){if(raf)cancelAnimationFrame(raf);raf=null;t0=0;if(ST.anim&&dlg&&dlg.open)raf=requestAnimationFrame(loop);else draw(0)}
function seg(n,it){return '<div class="s2-seg" data-seg="'+n+'">'+it.map(function(i){return '<button type="button" class="s2-sb'+(i.k===ST[n]?' on':'')+'" data-v="'+i.k+'">'+(i.sw?'<i style="background:'+i.sw+'"></i>':'')+i.n+'</button>'}).join('')+'</div>'}
function tg(k,l){return '<button type="button" class="s2-tg'+(ST[k]?' on':'')+'" data-tg="'+k+'" aria-pressed="'+(ST[k]?'true':'false')+'"><span>'+l+'</span><i></i></button>'}
function rg(k,l,a,b){return '<label class="s2-rg"><span>'+l+'<b data-out="'+k+'">'+ST[k]+'</b></span><input type="range" data-rg="'+k+'" min="'+a+'" max="'+b+'" value="'+ST[k]+'"></label>'}
function build(){
 dlg=document.createElement('dialog');dlg.id='m4Studio';dlg.className='s2';dlg.setAttribute('aria-label','Студия открытки');
 dlg.innerHTML='<button class="s2-x" type="button" aria-label="Закрыть">✕</button>'+
 '<div class="s2-stage"><div class="s2-frame" id="s2Frame"><canvas id="s2Cv"></canvas></div><div class="s2-hint" id="s2Hint"></div></div>'+
 '<div class="s2-side"><div class="s2-head"><span class="s2-k">Студия открытки</span><h3 id="s2Title"></h3><p id="s2Sub"></p></div>'+
 '<div class="s2-ctl">'+
 '<div class="s2-gr"><span class="s2-l">Формат</span>'+seg('format',[{k:'story',n:'Сторис'},{k:'sq',n:'Квадрат'},{k:'post',n:'Пост'}])+'</div>'+
 '<div class="s2-gr"><span class="s2-l">Тема</span>'+seg('theme',[{k:'warm',n:'Тёплая',sw:TH.warm.sw},{k:'night',n:'Ночная',sw:TH.night.sw},{k:'acid',n:'Контраст',sw:TH.acid.sw}])+'</div>'+
 '<div class="s2-gr" id="s2Src"><span class="s2-l">Состав плана</span>'+seg('source',[{k:'sel',n:'Подборка'},{k:'fav',n:'Избранное'}])+'</div>'+
 '<div class="s2-gr"><span class="s2-l">Показывать</span><div class="s2-tgs">'+tg('photo','Фото')+tg('price','Цена')+tg('minus','Минус')+tg('stamp','Штамп')+tg('open','Открыто')+tg('anim','Анимация')+'</div></div>'+
 '<div class="s2-gr"><span class="s2-l">Картинка</span>'+rg('dim','Затемнение',0,80)+rg('zoom','Масштаб фото',100,170)+rg('grain','Зерно',0,100)+rg('title','Заголовок',70,130)+rg('dur','Видео, секунд',2,6)+'</div>'+
 '<div class="s2-gr s2-row"><button type="button" class="s2-mini" id="s2Rand">🎲 Случайный вид</button><button type="button" class="s2-mini" id="s2Reset">Сбросить</button></div>'+
 '</div>'+
 '<div class="s2-act"><button type="button" class="s2-b s2-main" id="s2Vid">Скачать видео</button><button type="button" class="s2-b" id="s2Png">Скачать PNG</button><button type="button" class="s2-b" id="s2Share">Поделиться</button><button type="button" class="s2-b" id="s2Copy">Копировать фото</button><button type="button" class="s2-b s2-wide" id="s2Link">Копировать ссылку на место</button></div>'+
 '</div>';
 document.body.appendChild(dlg);
 cv=dlg.querySelector('#s2Cv');cx=cv.getContext('2d');frame=dlg.querySelector('#s2Frame');hint=dlg.querySelector('#s2Hint');
 dlg.querySelector('.s2-x').addEventListener('click',function(){dlg.close()});
 dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
 dlg.addEventListener('close',function(){if(raf)cancelAnimationFrame(raf);raf=null;if(!document.querySelector('dialog[open]'))document.body.classList.remove('lock')});
 dlg.addEventListener('click',function(e){
  var sb=e.target.closest('[data-seg]');
  if(sb){var b=e.target.closest('[data-v]');if(!b)return;var k=sb.getAttribute('data-seg');ST[k]=b.getAttribute('data-v');save();sync();if(k==='source')setPlan();prep().then(run);return}
  var tb=e.target.closest('[data-tg]');
  if(tb){var kk=tb.getAttribute('data-tg');ST[kk]=ST[kk]?0:1;save();sync();if(kk==='photo')prep().then(run);else run()}
 });
 dlg.addEventListener('input',function(e){
  var r=e.target.closest('[data-rg]');if(!r)return;
  var k=r.getAttribute('data-rg');ST[k]=+r.value;save();
  var o=dlg.querySelector('[data-out="'+k+'"]');if(o)o.textContent=r.value;
  if(!ST.anim)draw(0);
 });
 dlg.querySelector('#s2Rand').addEventListener('click',function(){
  var tk=Object.keys(TH),fk=Object.keys(FMT);
  ST.theme=tk[Math.floor(Math.random()*3)];ST.format=fk[Math.floor(Math.random()*3)];
  ST.dim=20+Math.round(Math.random()*45);ST.grain=Math.round(Math.random()*70);ST.zoom=100+Math.round(Math.random()*55);ST.title=88+Math.round(Math.random()*32);
  save();sync();prep().then(run);
 });
 dlg.querySelector('#s2Reset').addEventListener('click',function(){ST=Object.assign({},DEF);save();sync();prep().then(run)});
 dlg.querySelector('#s2Png').addEventListener('click',function(){guard(function(){return blob().then(function(b){dl(b,fname('png'));say('Картинка сохранена')})})});
 dlg.querySelector('#s2Copy').addEventListener('click',function(){guard(function(){
  if(!window.ClipboardItem||!navigator.clipboard||!navigator.clipboard.write)throw new Error('браузер не умеет копировать картинки');
  return blob().then(function(b){return navigator.clipboard.write([new ClipboardItem({'image/png':b})]).then(function(){say('Картинка в буфере — вставляй в чат')})});
 })});
 dlg.querySelector('#s2Vid').addEventListener('click',video);
 dlg.querySelector('#s2Share').addEventListener('click',nativeShare);
 dlg.querySelector('#s2Link').addEventListener('click',function(){guard(function(){
  var u=new URL(location.href);u.search='';u.hash='';if(mode==='place'&&place)u.searchParams.set('place',place.id);
  var t=u.toString();
  if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t).then(function(){say('Ссылка скопирована')});
  say(t);return Promise.resolve();
 })});
 window.addEventListener('resize',function(){if(dlg.open&&!ST.anim)draw(0)});
}
function sync(){
 if(!dlg)return;
 dlg.querySelectorAll('[data-seg]').forEach(function(sb){var k=sb.getAttribute('data-seg');sb.querySelectorAll('[data-v]').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-v')===ST[k])})});
 dlg.querySelectorAll('[data-tg]').forEach(function(b){var k=b.getAttribute('data-tg');b.classList.toggle('on',!!ST[k]);b.setAttribute('aria-pressed',ST[k]?'true':'false')});
 dlg.querySelectorAll('[data-rg]').forEach(function(r){var k=r.getAttribute('data-rg');r.value=ST[k];var o=dlg.querySelector('[data-out="'+k+'"]');if(o)o.textContent=ST[k]});
}
function say(m){if(typeof toast==='function')toast(m)}
function fname(e){return 'meste4ko-'+(mode==='place'?(place?place.id:'mesto'):'plan')+'-'+ST.format+'.'+e}
function dl(b,n){var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},5000)}
function blob(){return new Promise(function(res,rej){try{cv.toBlob(function(b){b?res(b):rej(new Error('пусто'))},'image/png')}catch(e){rej(e)}})}
function guard(fn){if(busy)return;busy=true;Promise.resolve().then(fn).catch(function(e){
 if(String(e&&e.name)==='SecurityError'){ST.photo=0;save();sync();draw(0);say('Фото нельзя вложить — открытка без фото')}
 else say('Не получилось: '+(e&&e.message?e.message:'ошибка'));
}).then(function(){busy=false})}
function video(){
 guard(function(){
  if(!window.MediaRecorder||!cv.captureStream)throw new Error('браузер не умеет видео — скачай PNG');
  var types=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'],mt='';
  for(var i=0;i<types.length;i++)if(MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(types[i])){mt=types[i];break}
  var was=ST.anim;ST.anim=1;run();
  var rec=new MediaRecorder(cv.captureStream(30),mt?{mimeType:mt,videoBitsPerSecond:6000000}:undefined),ch=[];
  rec.ondataavailable=function(e){if(e.data&&e.data.size)ch.push(e.data)};
  return new Promise(function(res,rej){
   rec.onstop=function(){
    ST.anim=was;sync();run();
    var ext=(rec.mimeType||mt).indexOf('mp4')>=0?'mp4':'webm';
    var b=new Blob(ch,{type:rec.mimeType||mt||'video/webm'}),f=new File([b],fname(ext),{type:b.type});
    if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:'Месте4ко',text:'Открытка Месте4ко'}).then(res,function(){dl(b,fname(ext));say('Видео сохранено');res()});
    else{dl(b,fname(ext));say('Видео сохранено · '+ST.dur+' с');res()}
   };
   rec.onerror=function(){ST.anim=was;sync();run();rej(new Error('запись не удалась'))};
   say('Пишу видео '+ST.dur+' с…');rec.start();
   setTimeout(function(){try{rec.stop()}catch(e){rej(e)}},ST.dur*1000);
  });
 });
}
function nativeShare(){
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
 if(ST.source==='fav'){
  var ok=false;
  try{if(typeof S!=='undefined'&&S.saved&&S.saved.forEach){l=PLACES.filter(function(p){return S.saved.has(p.id)});ok=true}}catch(e){}
  if(!ok){try{var a=JSON.parse(localStorage.getItem('m4.saved')||'[]');l=PLACES.filter(function(p){return a.indexOf(p.id)>=0})}catch(e){}}
 }else l=(typeof filtered==='function')?filtered():PLACES.slice();
 plan=l.slice(0,5);if(!plan.length)plan=PLACES.slice(0,5);
 var s=dlg&&dlg.querySelector('#s2Sub');
 if(s)s.textContent=plan.length+' мест из '+(ST.source==='fav'?'избранного':'текущей подборки')+'. Состав меняется фильтрами на странице.';
}
function openStudio(m,id){
 if(!dlg)build();
 mode=m;
 if(m==='place'){
  place=null;for(var i=0;i<PLACES.length;i++)if(PLACES[i].id===id)place=PLACES[i];
  if(!place)return;
  dlg.querySelector('#s2Title').textContent=place.name;
  dlg.querySelector('#s2Sub').textContent='Живая карточка: фото, цена, минус и штамп. Скачай видео для сторис или картинку для чата.';
  dlg.querySelector('#s2Src').style.display='none';
 }else{
  place=null;
  dlg.querySelector('#s2Title').textContent='План на '+part();
  dlg.querySelector('#s2Src').style.display='';setPlan();
 }
 sync();
 if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}document.body.classList.add('lock')}
 prep().then(run);
}
window.__m4Studio=openStudio;
function mount(){
 var act=document.querySelector('#placeDlg .dlg-actions');
 if(act){
  var old=act.querySelector('#pdShare');
  if(old&&old.getAttribute('data-studio')!=='2'){var fresh=old.cloneNode(false);fresh.setAttribute('data-studio','2');old.parentNode.replaceChild(fresh,old);old=fresh}
  var b=old;
  if(!b){b=document.createElement('button');b.type='button';b.id='pdShare';b.setAttribute('data-studio','2');act.appendChild(b)}
  b.className='btn btn-sharebtn';
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11"/><path d="M8 7l4-4 4 4"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg><span>Поделиться</span>';
  if(b.getAttribute('data-wired')!=='2'){
   b.setAttribute('data-wired','2');
   b.addEventListener('click',function(ev){
    ev.preventDefault();ev.stopPropagation();
    var id=(typeof currentId!=='undefined')?currentId:null;
    if(id)openStudio('place',id);
   },true);
  }
 }
 var head=document.querySelector('.results-head');
 if(head){
  var p=head.querySelector('#planShare');
  if(!p){p=document.createElement('button');p.type='button';p.id='planShare';head.appendChild(p)}
  p.className='btn-plan';p.innerHTML='<span aria-hidden="true">🖼</span>Сохранить план';
  if(p.getAttribute('data-wired')!=='2'){p.setAttribute('data-wired','2');p.addEventListener('click',function(){openStudio('plan')},true)}
 }
}
mount();setTimeout(mount,400);setTimeout(mount,1500);
if(typeof openPlace==='function'){var _o=openPlace;openPlace=function(id){_o(id);mount()}}
if('MutationObserver'in window){
 var d=document.getElementById('placeDlg');if(d)new MutationObserver(mount).observe(d,{childList:true,subtree:true});
 var h=document.querySelector('.results-head');if(h)new MutationObserver(mount).observe(h,{childList:true});
}
try{var pid=new URL(location.href).searchParams.get('place');if(pid)setTimeout(function(){if(typeof openPlace==='function')openPlace(pid)},800)}catch(e){}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(dlg&&dlg.open)run()});
})();
