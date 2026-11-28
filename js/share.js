/* Месте4ко · студия открыток: сторис 9:16, квадрат 1:1, пост 4:5 */
(function(){
if(window.__m4share||typeof PLACES==='undefined')return;window.__m4share=1;

var FMT={story:{w:1080,h:1920,n:'Сторис',r:'9:16'},sq:{w:1080,h:1080,n:'Квадрат',r:'1:1'},post:{w:1080,h:1350,n:'Пост',r:'4:5'}};
var THEMES={
 warm:{n:'Тёплый',bg1:'#FFF6E9',bg2:'#FFE7CB',ink:'#193F3A',ink2:'#4C6660',mut:'#7E9089',acc:'#F26B4F',acc2:'#19B7A5',amber:'#FFC42C',surface:'#FFFFFF',line:'rgba(25,63,58,.18)',stamp:'#0E8577',sw:'#F26B4F'},
 night:{n:'Ночной',bg1:'#0A1E1B',bg2:'#12332E',ink:'#F4F0E5',ink2:'#C2D5CE',mut:'#8CA69F',acc:'#FF7A66',acc2:'#35D0B0',amber:'#FFCF6B',surface:'#123B34',line:'rgba(244,240,229,.22)',stamp:'#35D0B0',sw:'#35D0B0'},
 acid:{n:'Контраст',bg1:'#101A38',bg2:'#1E2A5C',ink:'#FFFFFF',ink2:'#CBD4F2',mut:'#94A2CE',acc:'#FF1E7A',acc2:'#B8F000',amber:'#FFC400',surface:'#1E2A5C',line:'rgba(255,255,255,.24)',stamp:'#B8F000',sw:'#B8F000'}
};
var PILL_INK='#15251F';
var DEF={format:'story',theme:'warm',photo:1,price:1,minus:1,stamp:1,hours:1,dim:44,grain:32,zoom:108,title:100,source:'sel'};
var state={};
try{state=Object.assign({},DEF,JSON.parse(localStorage.getItem('m4.share')||'{}'))}catch(e){state=Object.assign({},DEF)}
if(!FMT[state.format])state.format='story';
if(!THEMES[state.theme])state.theme='warm';

var mode='place',place=null,plan=[],dlg=null,cv=null,c=null,frame=null,hint=null,busy=false,noise=null;
var PIN=null,FOUR=null;
try{
 PIN=new Path2D('M42 5C20 5 3 22 3 44c0 31 39 102 39 102s39-71 39-102C81 22 64 5 42 5Z');
 FOUR=new Path2D('M46 23 23 49v8h21v15h10V57h7V48h-7V23Z M44 38v10H35Z');
}catch(e){}

function save(){try{localStorage.setItem('m4.share',JSON.stringify(state))}catch(e){}}
function hexA(h,a){
 var s=String(h).replace('#','');
 if(s.length===3)s=s[0]+s[0]+s[1]+s[1]+s[2]+s[2];
 var n=parseInt(s,16);
 return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')';
}
function rr(x,y,w,h,r){
 r=Math.max(0,Math.min(r,w/2,h/2));
 c.beginPath();
 c.moveTo(x+r,y);
 c.arcTo(x+w,y,x+w,y+h,r);
 c.arcTo(x+w,y+h,x,y+h,r);
 c.arcTo(x,y+h,x,y,r);
 c.arcTo(x,y,x+w,y,r);
 c.closePath();
}
function wrap(text,maxW,maxLines){
 var words=String(text||'').split(/\s+/).filter(Boolean),lines=[],cur='';
 for(var i=0;i<words.length;i++){
  var t=cur?cur+' '+words[i]:words[i];
  if(!cur||c.measureText(t).width<=maxW)cur=t;
  else{lines.push(cur);cur=words[i]}
 }
 if(cur)lines.push(cur);
 if(lines.length>maxLines){
  lines=lines.slice(0,maxLines);
  var last=lines[maxLines-1];
  while(last.length>1&&c.measureText(last+'…').width>maxW)last=last.slice(0,-1);
  lines[maxLines-1]=last.replace(/[\s.,;:—-]+$/,'')+'…';
 }
 return lines;
}
function font(weight,size,fam){c.font=weight+' '+Math.round(size)+'px '+(fam==='disp'?'Lora, Georgia, serif':'"Golos Text", system-ui, sans-serif')}
function grainTile(){
 if(noise)return noise;
 var n=document.createElement('canvas');n.width=n.height=140;
 var x=n.getContext('2d'),d=x.createImageData(140,140);
 for(var i=0;i<d.data.length;i+=4){
  var v=200+Math.random()*55;
  d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;
 }
 x.putImageData(d,0,0);noise=n;return n;
}
var IMG={};
function load(url){
 if(!url)return Promise.resolve(null);
 if(IMG[url]!==undefined)return Promise.resolve(IMG[url]);
 return new Promise(function(res){
  var im=new Image();im.crossOrigin='anonymous';im.decoding='async';
  var t=setTimeout(function(){IMG[url]=null;res(null)},9000);
  im.onload=function(){clearTimeout(t);IMG[url]=im;res(im)};
  im.onerror=function(){clearTimeout(t);IMG[url]=null;res(null)};
  im.src=url;
 });
}
function cover(im,x,y,w,h,zoom){
 var s=Math.max(w/im.width,h/im.height)*(zoom/100);
 var dw=im.width*s,dh=im.height*s;
 c.drawImage(im,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
}
function cityPrep(){
 var nm=(typeof CITY!=='undefined'&&CITY.name)||'';
 var l=window.M4_CITIES||[];
 for(var i=0;i<l.length;i++)if(l[i].name===nm)return{city:nm,prep:l[i].prep||nm};
 return{city:nm,prep:nm};
}
function hourNow(){
 var tz=(typeof CITY!=='undefined'&&CITY.tz)||null,utc=(typeof CITY!=='undefined'&&CITY.utc)||3;
 var l=window.M4_CITIES||[],nm=(typeof CITY!=='undefined'&&CITY.name)||'';
 for(var i=0;i<l.length;i++)if(l[i].name===nm){tz=tz||l[i].tz;utc=l[i].utc||utc}
 var d=new Date();
 if(tz){try{
  var p=new Intl.DateTimeFormat('ru-RU',{timeZone:tz,hour:'2-digit',hour12:false}).formatToParts(d);
  for(var j=0;j<p.length;j++)if(p[j].type==='hour')return +p[j].value;
 }catch(e){}}
 return new Date(d.getTime()+d.getTimezoneOffset()*60000+utc*3600000).getHours();
}
function daypart(){
 var h=hourNow();
 if(h>=5&&h<11)return{acc:'утро',e:'🌅'};
 if(h>=11&&h<17)return{acc:'день',e:'☀️'};
 if(h>=17&&h<22)return{acc:'вечер',e:'🌆'};
 return{acc:'ночь',e:'🌙'};
}
function stampText(p){
 if(p&&p.draft)return['ЧЕРНОВИК','Месте4ко'];
 if(p&&typeof recheck==='function'&&recheck(p))return['НА ПРОВЕРКЕ','Месте4ко'];
 return['ПРОВЕРЕНО','Месте4ко'];
}
function shortDate(p){
 if(!p||!p.checked)return '';
 var d=new Date(p.checked);
 if(isNaN(d))return '';
 var M=['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
 return d.getDate()+' '+M[d.getMonth()]+' '+d.getFullYear();
}

/* ---------- отрисовка ---------- */
function drawMark(x,y,size,T,chip){
 var w=size*3.55,h=size*1.28;
 if(chip){
  c.fillStyle=hexA(T.surface,.94);rr(x-14,y-h*0.78,w+28,h*1.5,16);c.fill();
  c.strokeStyle=T.line;c.lineWidth=2;c.stroke();
 }
 var ph=size*1.16,pw=ph*(84/150);
 c.save();c.translate(x,y-ph*0.62);c.scale(ph/150,ph/150);
 if(PIN){
  c.fillStyle=T.acc;c.fill(PIN);
  c.fillStyle='#FFFDF9';c.beginPath();c.arc(42,43,26,0,6.2832);c.fill();
  c.fillStyle='#193F3A';if(FOUR)c.fill(FOUR,'evenodd');
 }else{
  c.fillStyle=T.acc;c.beginPath();c.arc(42,44,38,0,6.2832);c.fill();
 }
 c.restore();
 font('800',size,'sans');c.fillStyle=T.ink;c.textBaseline='middle';c.textAlign='left';
 c.fillText('Месте4ко',x+pw+size*0.34,y+size*0.04);
 return w;
}
function drawStamp(x,y,T,p,align){
 var st=stampText(p),sc=1;
 font('800',26,'sans');var w1=c.measureText(st[0]).width;
 font('700',22,'sans');var w2=c.measureText(st[1]).width;
 var dt='';
 font('600',18,'sans');var w3=dt?c.measureText(dt).width:0;
 var bw=Math.max(w1,w2,w3)+44,bh=dt?128:104;
 var bx=align==='right'?x-bw:x;
 c.save();
 c.translate(bx+bw/2,y+bh/2);c.rotate(-5*Math.PI/180);c.translate(-bw/2,-bh/2);
 c.fillStyle=hexA(T.surface,.95);rr(0,0,bw,bh,14);c.fill();
 c.strokeStyle=T.stamp;c.lineWidth=3;c.setLineDash([9,7]);rr(5,5,bw-10,bh-10,11);c.stroke();c.setLineDash([]);
 c.textAlign='center';c.textBaseline='middle';
 c.fillStyle=T.stamp;font('800',26,'sans');c.fillText(st[0],bw/2,dt?34:32);
 c.fillStyle=T.ink;font('700',22,'sans');c.fillText(st[1],bw/2,dt?66:64);
 if(dt){c.fillStyle=T.mut;font('600',18,'sans');c.fillText(dt,bw/2,98)}
 c.restore();
 return bh;
}
function pill(x,y,text,bg,fg,size){
 font('800',size||26,'sans');
 var w=c.measureText(text).width+34,h=(size||26)*1.85;
 c.fillStyle=bg;rr(x,y,w,h,h/2);c.fill();
 c.fillStyle=fg;c.textAlign='left';c.textBaseline='middle';
 c.fillText(text,x+17,y+h/2+1);
 return{w:w,h:h};
}
function photoBlock(x,y,w,h,r,T,p){
 c.save();rr(x,y,w,h,r);c.clip();
 var im=state.photo&&p?IMG[p.photo]:null;
 if(im){
  cover(im,x,y,w,h,state.zoom);
  var g=c.createLinearGradient(0,y+h*0.35,0,y+h);
  g.addColorStop(0,hexA('#08131A',0));g.addColorStop(1,hexA('#08131A',state.dim/100));
  c.fillStyle=g;c.fillRect(x,y,w,h);
 }else{
  var tint=(typeof CAT!=='undefined'&&CAT[p.cat]&&CAT[p.cat].t)||T.bg2;
  var g2=c.createLinearGradient(x,y,x+w,y+h);
  g2.addColorStop(0,tint);g2.addColorStop(1,T.bg1);
  c.fillStyle=g2;c.fillRect(x,y,w,h);
  c.fillStyle=hexA(T.ink,.13);font('700',Math.round(h*0.42),'disp');
  c.textAlign='left';c.textBaseline='alphabetic';
  var ini=(p.name||'М').replace(/[«»"]/g,'').split(/\s+/).slice(0,2).map(function(s){return s[0]||''}).join('').toUpperCase();
  c.fillText(ini,x+40,y+h-46);
  c.fillStyle=T.acc;rr(x+40,y+h-30,86,8,4);c.fill();
 }
 c.restore();
 c.strokeStyle=T.line;c.lineWidth=2;rr(x,y,w,h,r);c.stroke();
}
function draw(){
 if(!cv)return;
 var f=FMT[state.format],W=f.w,H=f.h,T=THEMES[state.theme];
 if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 c=cv.getContext('2d');
 c.textAlign='left';c.textBaseline='alphabetic';
 var g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,T.bg1);g.addColorStop(1,T.bg2);
 c.fillStyle=g;c.fillRect(0,0,W,H);
 var rg=c.createRadialGradient(W*0.86,H*0.06,0,W*0.86,H*0.06,W*0.95);
 rg.addColorStop(0,hexA(T.acc2,.26));rg.addColorStop(1,hexA(T.acc2,0));
 c.fillStyle=rg;c.fillRect(0,0,W,H);
 var rg2=c.createRadialGradient(W*0.05,H*0.95,0,W*0.05,H*0.95,W*0.8);
 rg2.addColorStop(0,hexA(T.acc,.2));rg2.addColorStop(1,hexA(T.acc,0));
 c.fillStyle=rg2;c.fillRect(0,0,W,H);

 var PAD=72,full=state.format==='sq';
 var px=full?0:PAD,py=full?0:Math.round(H*0.105),pw=full?W:W-2*PAD,ph=Math.round(H*(full?0.50:0.36)),pr=full?0:36;

 if(mode==='place'&&place){
  photoBlock(px,py,pw,ph,pr,T,place);
  if(state.hours){
   var st=(typeof openNow==='function')?openNow(place):null;
   var lbl=st===true?'Открыто сейчас':(place.hours==='afisha'?'По афише':(st===false?'Сейчас закрыто':'График в карточке'));
   var bg=st===true?'#2FBF71':(st===false?hexA(T.surface,.92):T.amber);
   var fg=st===true?'#06231E':(st===false?T.ink:PILL_INK);
   font('800',24,'sans');var lw=c.measureText(lbl).width+34;
   pill(px+pw-lw-26,py+ph-72,lbl,bg,fg,24);
  }
  font('800',24,'sans');
  var cat=place.cat||'Место';
  pill(px+26,py+ph-72,cat,hexA(T.surface,.94),T.ink,24);
 }else{
  var tiles=plan.slice(0,3);
  var th=full?Math.round(H*0.34):Math.round(H*0.24);
  var gap=14,tw=(pw-gap*(Math.max(1,tiles.length)-1))/Math.max(1,tiles.length);
  for(var i=0;i<tiles.length;i++){
   photoBlock(px+i*(tw+gap),py,tw,th,full?0:28,T,tiles[i]);
  }
  if(!tiles.length)photoBlock(px,py,pw,th,full?0:28,T,{name:'План',cat:'Подборка'});
  ph=th;
 }

 var headY=full?92:Math.round(H*0.052);
 drawMark(PAD,headY,40,T,full);
 if(state.stamp)drawStamp(W-PAD,full?52:Math.round(H*0.028),T,mode==='place'?place:null,'right');

 var y=py+ph+(full?66:70),maxW=W-2*PAD;
 var cp=cityPrep();
 c.fillStyle=T.acc;font('800',26,'sans');c.textAlign='left';c.textBaseline='alphabetic';
 var kick=mode==='place'?((place.area?place.area+' район · ':'')+cp.city):('Подборка · '+cp.city);
 c.fillText(kick.toUpperCase(),PAD,y);y+=44;

 var base=(mode==='place'?86:78)*(state.title/100)*(full?0.86:1);
 var title=mode==='place'?place.name:('План на '+daypart().acc);
 var lines;
 for(var s=base;s>40;s-=4){
  font('700',s,'disp');
  lines=wrap(title,maxW,mode==='place'?3:2);
  if(lines.length<=(mode==='place'?3:2))break;
 }
 c.fillStyle=T.ink;
 lines.forEach(function(ln){c.fillText(ln,PAD,y+Math.round(s*0.82));y+=Math.round(s*1.06)});
 y+=18;

 if(mode==='place'){
  if(place.lead){
   c.fillStyle=T.ink2;font('500',32,'sans');
   wrap(place.lead,maxW,2).forEach(function(ln){c.fillText(ln,PAD,y+30);y+=42});
   y+=16;
  }
  var cx=PAD;
  if(state.price){
   var pr2=pill(cx,y,(typeof budgetLabel==='function'?budgetLabel(place):(place.budgetText||'Цена уточняется')),T.amber,PILL_INK,28);
   cx+=pr2.w+14;
  }
  if(place.best){
   var bt='Лучше: '+place.best;
   font('800',28,'sans');
   if(cx+c.measureText(bt).width+34<W-PAD){pill(cx,y,bt,hexA(T.acc2,.22),T.ink,28)}
  }
  y+=76;
  if(state.minus&&place.minus){
   var mw=maxW,txt=String(place.minus);
   c.fillStyle=hexA(T.acc,.14);
   font('500',29,'sans');
   var ml=wrap(txt,mw-52,3);
   var mh=ml.length*40+34;
   rr(PAD,y,mw,mh,18);c.fill();
   c.fillStyle=T.acc;rr(PAD,y,7,mh,4);c.fill();
   c.fillStyle=T.acc;font('800',24,'sans');c.fillText('МИНУС',PAD+30,y+34);
   c.fillStyle=T.ink;font('500',29,'sans');
   ml.forEach(function(ln,i){c.fillText(ln,PAD+30,y+72+i*40)});
   y+=mh+24;
  }
 }else{
  var rows=plan.slice(0,5),total0=0,total1=0,known=0;
  rows.forEach(function(p,i){
   var ry=y+i*88;
   c.fillStyle=hexA(T.surface,.9);rr(PAD,ry,maxW,74,18);c.fill();
   c.strokeStyle=T.line;c.lineWidth=2;rr(PAD,ry,maxW,74,18);c.stroke();
   c.fillStyle=T.acc;rr(PAD+16,ry+19,36,36,11);c.fill();
   c.fillStyle='#FFFDF9';font('800',22,'sans');c.textAlign='center';c.textBaseline='middle';
   c.fillText(String(i+1),PAD+34,ry+38);
   c.textAlign='left';
   c.fillStyle=T.ink;font('700',29,'sans');
   var nm=wrap(p.name,maxW-330,1)[0]||p.name;
   c.fillText(nm,PAD+68,ry+38);
   var pl=(typeof budgetLabel==='function'?budgetLabel(p):(p.budgetText||'—'));
   c.fillStyle=T.mut;font('700',24,'sans');c.textAlign='right';
   c.fillText(pl,W-PAD-20,ry+38);
   c.textAlign='left';c.textBaseline='alphabetic';
   if(p.budget&&typeof p.budget[0]==='number'){total0+=p.budget[0];total1+=p.budget[1];known++}
  });
  y+=rows.length*88+22;
  var sum=known?(total1===0?'Всё бесплатно':('≈ '+total0+'–'+total1+' ₽ на человека')):'Бюджет зависит от выбора';
  pill(PAD,y,sum,T.amber,PILL_INK,28);
  y+=80;
  c.fillStyle=T.ink2;font('500',28,'sans');
  c.fillText(rows.length+' мест · открыто сейчас: '+rows.filter(function(p){return typeof openNow==='function'&&openNow(p)===true}).length,PAD,y+28);
 }

 var fy=H-(full?58:96);
 c.fillStyle=T.ink;font('800',32,'sans');c.textAlign='left';c.textBaseline='alphabetic';
 c.fillText('месте4ко.рф',PAD,fy);
 c.fillStyle=T.mut;font('600',24,'sans');c.textAlign='right';
 c.fillText(mode==='place'?'карточка места':'план на '+daypart().acc,W-PAD,fy);
 c.textAlign='left';

 if(state.grain>0){
  var pat=c.createPattern(grainTile(),'repeat');
  c.save();c.globalAlpha=state.grain/100*0.17;c.globalCompositeOperation='overlay';
  c.fillStyle=pat;c.fillRect(0,0,W,H);c.restore();
 }
 if(frame)frame.style.aspectRatio=f.w+'/'+f.h;
 if(hint)hint.textContent=FMT[state.format].n+' · '+f.r+' · '+f.w+'×'+f.h+' px';
}
var raf=null;
function schedule(){if(raf)cancelAnimationFrame(raf);raf=requestAnimationFrame(function(){raf=null;draw()})}

/* ---------- подготовка изображений ---------- */
function prepare(){
 var urls=[];
 if(mode==='place'&&place&&place.photo)urls.push(place.photo);
 if(mode==='plan')plan.slice(0,3).forEach(function(p){if(p.photo)urls.push(p.photo)});
 if(!urls.length){schedule();return Promise.resolve()}
 return Promise.all(urls.map(load)).then(schedule);
}

/* ---------- интерфейс студии ---------- */
function seg(name,items,cur){
 return '<div class="sh-seg" data-seg="'+name+'">'+items.map(function(it){
  return '<button type="button" class="sh-seg-b'+(it.k===cur?' on':'')+'" data-v="'+it.k+'">'+(it.sw?'<i style="background:'+it.sw+'"></i>':'')+it.n+'</button>';
 }).join('')+'</div>';
}
function tgl(k,label){
 return '<button type="button" class="sh-tgl'+(state[k]?' on':'')+'" data-tgl="'+k+'" aria-pressed="'+(state[k]?'true':'false')+'"><span>'+label+'</span><i></i></button>';
}
function rng(k,label,min,max,unit){
 return '<label class="sh-rng"><span>'+label+'<b data-out="'+k+'">'+state[k]+(unit||'')+'</b></span><input type="range" data-rng="'+k+'" min="'+min+'" max="'+max+'" value="'+state[k]+'"></label>';
}
function build(){
 dlg=document.createElement('dialog');
 dlg.id='shareDlg';dlg.setAttribute('aria-label','Студия открытки');
 dlg.innerHTML=
  '<button class="dlg-x" type="button" data-close aria-label="Закрыть">✕</button>'+
  '<div class="sh-stage"><div class="sh-frame" id="shFrame"><canvas id="shCanvas"></canvas></div><div class="sh-hint" id="shHint"></div></div>'+
  '<div class="sh-side">'+
    '<div class="sh-head"><span class="sh-k">Студия открытки</span><h3 id="shTitle">Поделиться местом</h3><p id="shSub">Картинка собирается здесь же — скачивай или отправляй в сторис.</p></div>'+
    '<div class="sh-controls">'+
      '<div class="sh-gr"><span class="sh-l">Формат</span>'+seg('format',[{k:'story',n:'Сторис'},{k:'sq',n:'Квадрат'},{k:'post',n:'Пост'}],state.format)+'</div>'+
      '<div class="sh-gr"><span class="sh-l">Тема</span>'+seg('theme',[{k:'warm',n:'Тёплая',sw:THEMES.warm.sw},{k:'night',n:'Ночная',sw:THEMES.night.sw},{k:'acid',n:'Контраст',sw:THEMES.acid.sw}],state.theme)+'</div>'+
      '<div class="sh-gr" id="shSrcGr"><span class="sh-l">Что внутри плана</span>'+seg('source',[{k:'sel',n:'Текущая подборка'},{k:'fav',n:'Избранное'}],state.source)+'</div>'+
      '<div class="sh-gr"><span class="sh-l">Показывать</span><div class="sh-tgls">'+tgl('photo','Фото')+tgl('price','Цена')+tgl('minus','Минус')+tgl('stamp','Штамп')+tgl('hours','Открыто')+'</div></div>'+
      '<div class="sh-gr"><span class="sh-l">Настройка картинки</span>'+rng('dim','Затемнение фото',0,80,'%')+rng('zoom','Масштаб фото',100,170,'%')+rng('grain','Зерно',0,100,'%')+rng('title','Размер заголовка',70,130,'%')+'</div>'+
      '<div class="sh-gr sh-row"><button type="button" class="sh-mini" id="shRand">🎲 Случайный вид</button><button type="button" class="sh-mini" id="shReset">Сбросить</button></div>'+
    '</div>'+
    '<div class="sh-actions">'+
      '<button type="button" class="btn btn-share sh-do" id="shDl"><span class="bs-ic">⬇</span>Скачать PNG</button>'+
      '<button type="button" class="btn btn-line sh-do" id="shCopy">Копировать картинку</button>'+
      '<button type="button" class="btn btn-line sh-do" id="shNative">Поделиться</button>'+
      '<button type="button" class="btn btn-line sh-do" id="shLink">Копировать ссылку</button>'+
    '</div>'+
  '</div>';
 document.body.appendChild(dlg);
 cv=dlg.querySelector('#shCanvas');c=cv.getContext('2d');
 frame=dlg.querySelector('#shFrame');hint=dlg.querySelector('#shHint');
 dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
 dlg.addEventListener('close',function(){if(!document.querySelector('dialog[open]'))document.body.classList.remove('lock')});
 dlg.querySelector('[data-close]').addEventListener('click',function(){dlg.close()});
 dlg.addEventListener('click',function(e){
  var sb=e.target.closest('[data-seg]');
  if(sb){
   var b=e.target.closest('[data-v]');if(!b)return;
   var k=sb.getAttribute('data-seg'),v=b.getAttribute('data-v');
   state[k]=v;save();
   sb.querySelectorAll('[data-v]').forEach(function(x){x.classList.toggle('on',x.getAttribute('data-v')===v)});
   if(k==='source')refreshPlan();
   schedule();return;
  }
  var tb=e.target.closest('[data-tgl]');
  if(tb){
   var kk=tb.getAttribute('data-tgl');state[kk]=state[kk]?0:1;save();
   tb.classList.toggle('on',!!state[kk]);tb.setAttribute('aria-pressed',state[kk]?'true':'false');
   if(kk==='photo')prepare();else schedule();
  }
 });
 dlg.addEventListener('input',function(e){
  var r=e.target.closest('[data-rng]');if(!r)return;
  var k=r.getAttribute('data-rng');state[k]=+r.value;save();
  var out=dlg.querySelector('[data-out="'+k+'"]');if(out)out.textContent=r.value+'%';
  schedule();
 });
 dlg.querySelector('#shRand').addEventListener('click',function(){
  var tk=Object.keys(THEMES),fk=Object.keys(FMT);
  state.theme=tk[Math.floor(Math.random()*tk.length)];
  state.format=fk[Math.floor(Math.random()*fk.length)];
  state.dim=20+Math.round(Math.random()*45);
  state.grain=Math.round(Math.random()*70);
  state.zoom=100+Math.round(Math.random()*55);
  state.title=88+Math.round(Math.random()*32);
  save();syncUI();prepare();
 });
 dlg.querySelector('#shReset').addEventListener('click',function(){
  state=Object.assign({},DEF);save();syncUI();prepare();
 });
 dlg.querySelector('#shDl').addEventListener('click',download);
 dlg.querySelector('#shCopy').addEventListener('click',copyImg);
 dlg.querySelector('#shNative').addEventListener('click',nativeShare);
 dlg.querySelector('#shLink').addEventListener('click',copyLink);
}
function syncUI(){
 if(!dlg)return;
 dlg.querySelectorAll('[data-seg]').forEach(function(sb){
  var k=sb.getAttribute('data-seg');
  sb.querySelectorAll('[data-v]').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-v')===state[k])});
 });
 dlg.querySelectorAll('[data-tgl]').forEach(function(b){
  var k=b.getAttribute('data-tgl');b.classList.toggle('on',!!state[k]);b.setAttribute('aria-pressed',state[k]?'true':'false');
 });
 dlg.querySelectorAll('[data-rng]').forEach(function(r){
  var k=r.getAttribute('data-rng');r.value=state[k];
  var o=dlg.querySelector('[data-out="'+k+'"]');if(o)o.textContent=state[k]+'%';
 });
}
function currentList(){
 if(state.source==='fav')return PLACES.filter(function(p){return typeof S!=='undefined'&&S.saved.has(p.id)});
 return (typeof filtered==='function')?filtered():PLACES.slice();
}
function refreshPlan(){
 plan=currentList().slice(0,5);
 if(!plan.length)plan=PLACES.slice(0,5);
 var sub=dlg&&dlg.querySelector('#shSub');
 if(sub)sub.textContent=plan.length+' мест из '+(state.source==='fav'?'избранного':'текущей подборки')+'. Меняй состав фильтрами на странице.';
 prepare();
}
function blob(){
 return new Promise(function(res,rej){
  try{cv.toBlob(function(b){b?res(b):rej(new Error('empty'))},'image/png')}
  catch(e){rej(e)}
 });
}
function fname(){
 var base=mode==='place'?(place.id||'mesto'):'plan';
 return 'meste4ko-'+base+'-'+state.format+'.png';
}
function guard(fn){
 if(busy)return;busy=true;
 Promise.resolve().then(fn).catch(function(e){
  if(String(e&&e.name)==='SecurityError'){
   state.photo=0;save();syncUI();draw();
   if(typeof toast==='function')toast('Фото нельзя вложить в файл — открытка без фото');
  }else if(typeof toast==='function')toast('Не получилось: '+(e&&e.message?e.message:'ошибка'));
 }).then(function(){busy=false});
}
function download(){
 guard(function(){return blob().then(function(b){
  var u=URL.createObjectURL(b),a=document.createElement('a');
  a.href=u;a.download=fname();document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(u)},4000);
  if(typeof toast==='function')toast('Открытка сохранена · '+FMT[state.format].r);
 })});
}
function copyImg(){
 guard(function(){
  if(!window.ClipboardItem||!navigator.clipboard||!navigator.clipboard.write)throw new Error('браузер не умеет копировать картинки');
  return blob().then(function(b){
   return navigator.clipboard.write([new ClipboardItem({'image/png':b})]).then(function(){
    if(typeof toast==='function')toast('Картинка в буфере — вставляй в чат');
   });
  });
 });
}
function nativeShare(){
 guard(function(){return blob().then(function(b){
  var f=new File([b],fname(),{type:'image/png'});
  var data={files:[f],title:'Месте4ко',text:mode==='place'?place.name+' — месте4ко.рф':'План на '+daypart().acc+' — месте4ко.рф'};
  if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share(data);
  return download();
 })});
}
function shareUrl(){
 var u=new URL(location.href);
 u.search='';u.hash='';
 if(mode==='place'&&place)u.searchParams.set('place',place.id);
 return u.toString();
}
function copyLink(){
 guard(function(){
  var t=shareUrl();
  if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t).then(function(){
   if(typeof toast==='function')toast('Ссылка скопирована');
  });
  var ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();
  try{document.execCommand('copy')}catch(e){}
  ta.remove();
  if(typeof toast==='function')toast('Ссылка скопирована');
  return Promise.resolve();
 });
}
function open(m,id){
 mode=m;
 if(!dlg)build();
 if(m==='place'){
  place=null;
  for(var i=0;i<PLACES.length;i++)if(PLACES[i].id===id)place=PLACES[i];
  if(!place)return;
  dlg.querySelector('#shTitle').textContent=place.name;
  dlg.querySelector('#shSub').textContent='Открытка собрана из карточки: фото, цена, минус и штамп проверки.';
  dlg.querySelector('#shSrcGr').style.display='none';
 }else{
  place=null;
  dlg.querySelector('#shTitle').textContent='План на '+daypart().acc;
  dlg.querySelector('#shSrcGr').style.display='';
 }
 syncUI();
 if(typeof showDialog==='function')showDialog(dlg);else{dlg.showModal();document.body.classList.add('lock')}
 if(m==='plan')refreshPlan();else prepare();
}

/* ---------- кнопки на странице ---------- */
function addShareBtn(){
 var act=document.querySelector('#placeDlg .dlg-actions');
 if(!act||act.querySelector('#pdShare'))return;
 var b=document.createElement('button');
 b.type='button';b.id='pdShare';b.className='btn btn-share';
 b.innerHTML='<span class="bs-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3v11"/><path d="M8 7l4-4 4 4"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg></span><span>Поделиться</span>';
 b.addEventListener('click',function(){
  var id=(typeof currentId!=='undefined')?currentId:null;
  if(id)open('place',id);
 });
 act.appendChild(b);
}
function addPlanBtn(){
 var head=document.querySelector('.results-head');
 if(!head||head.querySelector('#planShare'))return;
 var b=document.createElement('button');
 b.type='button';b.id='planShare';b.className='btn-plan';
 b.innerHTML='<span aria-hidden="true">🖼</span>Сохранить план';
 b.addEventListener('click',function(){open('plan')});
 head.appendChild(b);
}
window.__m4ShareOpen=open;addShareBtn();addPlanBtn();
if(typeof openPlace==='function'){
 var _op=openPlace;
 openPlace=function(id){_op(id);addShareBtn();
  try{var u=new URL(location.href);u.searchParams.set('place',id);history.replaceState(null,'',u.toString())}catch(e){}
 };
}
document.addEventListener('click',function(e){
 if(e.target.closest&&e.target.closest('#placeDlg [data-close]')){
  try{var u=new URL(location.href);u.searchParams.delete('place');history.replaceState(null,'',u.toString())}catch(err){}
 }
},true);
if('MutationObserver'in window){
 var head=document.querySelector('.results-head');
 if(head)new MutationObserver(addPlanBtn).observe(head,{childList:true});
}
try{
 var pid=new URL(location.href).searchParams.get('place');
 if(pid)setTimeout(function(){if(typeof openPlace==='function')openPlace(pid)},700);
}catch(e){}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){if(dlg&&dlg.open)schedule()});
window.addEventListener('resize',function(){if(dlg&&dlg.open)schedule()});
})();
