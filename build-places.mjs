import fs from 'fs';
import path from 'path';
import vm from 'vm';
import crypto from 'crypto';
const SITE='https://xn--4-itbavgqri.xn--p1ai';
const CITIES=[
  {dir:'.',city:'Новосибирск',data:'./js/data.js',url:''},
  {dir:'moskva',city:'Москва',data:'./moskva/data.js',url:'/moskva'},
  {dir:'krasnoyarsk',city:'Красноярск',data:'./krasnoyarsk/data.js',url:'/krasnoyarsk'}
];
const CAT_COLOR={'Погулять':'#0E8577','Поесть':'#9A5F0E','Вдвоём':'#A3366B','С детьми':'#2F5BC4','Поработать':'#5A4AA6','Необычное':'#56751F','Полезное':'#B23A30','Активно':'#172B4D','Музей':'#5A4AA6','Театр':'#A3366B','Кино':'#2F5BC4','Парк':'#0E8577','Кофе':'#9A5F0E'};
const COVER_ART={'Погулять':'walk.svg','Парк':'walk.svg','Поесть':'food.svg','Кофе':'food.svg','Вдвоём':'date.svg','С детьми':'family.svg','Поработать':'work.svg','Необычное':'curiosity.svg','Активно':'active.svg','Музей':'culture.svg','Театр':'culture.svg','Кино':'culture.svg','Город':'city.svg','Бары':'night.svg','Клубы':'night.svg','Кальянные':'night.svg','Полезное':'city.svg'};
const CAT_TYPE={'Поесть':'FoodEstablishment','Кофе':'FoodEstablishment','Музей':'Museum','Театр':'PerformingArtsTheater','Кино':'MovieTheater'};
const COMPANY={two:'вдвоём',friends:'с друзьями',kids:'с детьми',solo:'одному'};
const MOOD={quiet:'без суеты',unusual:'необычное',active:'активно'};
const EPI='\n;window.__dump={PLACES:(typeof PLACES!=="undefined")?PLACES:null};';
const SHARE_SCRIPT="document.getElementById('shareBtn').addEventListener('click',function(){var u=location.href,b=this;if(navigator.share){navigator.share({title:document.title,url:u}).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(u).then(function(){b.textContent='Ссылка скопирована'})}});";
const SHARE_HASH=crypto.createHash('sha256').update('\n'+SHARE_SCRIPT+'\n','utf8').digest('base64');
function loadPlaces(file){
  const src=fs.readFileSync(file,'utf8');
  const ctx={console,window:{location:{href:'http://x/'},navigator:{}},document:{getElementById:()=>null},
    localStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},matchMedia:()=>({matches:false}),
    CITY:{name:''},CAT:{},PHOTO_NAME:{}};
  vm.createContext(ctx);
  vm.runInContext(src,ctx,{filename:file});
  if(path.resolve(file)===path.resolve('./js/data.js')&&fs.existsSync('./js/data-night.js'))
    vm.runInContext(fs.readFileSync('./js/data-night.js','utf8'),ctx,{filename:'js/data-night.js'});
  vm.runInContext(EPI,ctx,{filename:file+':export'});
  const d=ctx.window.__dump;
  return (d&&Array.isArray(d.PLACES))?d.PLACES:[];
}
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function fmtDate(c){
  if(!c) return '';
  const d=new Date(c);
  if(isNaN(d.getTime())) return String(c);
  return d.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});
}
function statusOf(p){
  if(p.draft) return {cls:'draft',txt:'Черновик'};
  if(p.checked) return {cls:'ok',txt:'Источники сверены '+fmtDate(p.checked)};
  return {cls:'na',txt:'Не проверено'};
}
function safeSource(value){
  try{
    const u=new URL(String(value));
    return u.protocol==='https:'||u.protocol==='http:'?u:null;
  }catch{return null}
}
function sourceLinks(value){
  const links=[];
  const re=/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
  for(const m of String(value||'').matchAll(re)){
    const url=safeSource(m[1]);
    const label=String(m[2]).replace(/<[^>]*>/g,'').trim();
    if(url&&label&&!links.some(x=>x.href===url.href)) links.push({href:url.href,label});
  }
  return links;
}
function sourceText(value){
  return String(value||'').replace(/<a\b[^>]*href="[^"]+"[^>]*>[\s\S]*?<\/a>/gi,'')
    .replace(/<[^>]*>/g,'').replace(/^[\s·:]+|[\s·:]+$/g,'').trim();
}
function ruPlaces(n){
  const n100=n%100,n10=n%10;
  if(n10===1&&n100!==11) return n+' место';
  if(n10>=2&&n10<=4&&(n100<12||n100>14)) return n+' места';
  return n+' мест';
}
/* P1-END */
function placePage(p,cfg){
  const st=statusOf(p);
  const sources=sourceLinks(p.src);
  const sourceNote=sourceText(p.src);
  const catColor=CAT_COLOR[p.cat]||'#0E8577';
  const rel=cfg.url?cfg.url+'/':'/';
  const asset=cfg.url?'../../':'../';
  const canon=SITE+rel+'place/'+p.id+'.html';
  const guide=SITE+rel+'?place='+p.id;
  const hasGeo=Number.isFinite(p.lat)&&Number.isFinite(p.lng);
  const route=hasGeo?('https://yandex.ru/maps/?rtext=~'+p.lat+','+p.lng+'&rtt=auto'):null;
  const desc=String(p.lead||p.desc||'').replace(/\s+/g,' ').trim();
  const metaDesc=(String(p.cat||'Место')+', '+(p.area?p.area+' район, ':'')+cfg.city+'. '+(p.budgetText?p.budgetText+'. ':'')+(p.minus?'Честный минус: '+p.minus+'. ':'')).slice(0,160);
  const budget=p.budgetText||(Array.isArray(p.budget)&&p.budget.length>1?(p.budget[0]+'–'+p.budget[1]+' ₽'):'');
  const company=(p.company||[]).map(c=>COMPANY[c]||c).join(', ');
  const mood=(p.mood||[]).map(m=>MOOD[m]||m).join(', ');
  const feat=(p.feat||[]).join(', ');
  const ld={'@context':'https://schema.org','@type':[CAT_TYPE[p.cat]||'TouristAttraction','Place'],
    name:p.name,description:desc,url:canon,
    address:{'@type':'PostalAddress',addressLocality:cfg.city,streetAddress:p.addr||''}};
  if(hasGeo) ld.geo={'@type':'GeoCoordinates',latitude:p.lat,longitude:p.lng};
  const cover=p.photo
    ? '<div class="ph"><img src="'+esc(p.photo)+'" alt="'+esc(p.name)+'" loading="lazy"></div>'
    : '<div class="cover" style="--c:'+catColor+'"><img class="cover-art" src="'+asset+'brand/illustrations/'+(COVER_ART[p.cat]||'city.svg')+'" alt="" aria-hidden="true"><span class="c-credit">Иллюстрация Месте4ко</span><span class="c-cat">'+esc(p.cat||'Место')+'</span><span class="c-name">'+esc(p.name)+'</span><span class="c-area">'+esc((p.area?p.area+' район · ':'')+cfg.city)+'</span></div>';
  const H=[];
  H.push('<!doctype html>');
  H.push('<html lang="ru">');
  H.push('<head>');
  H.push('<meta charset="utf-8">');
  H.push("<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self'; script-src 'self' 'sha256-"+SHARE_HASH+"'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://*.wikimedia.org https://*.wikipedia.org; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-src 'none'; upgrade-insecure-requests\">");
  H.push('<meta name="viewport" content="width=device-width, initial-scale=1">');
  H.push('<title>'+esc(p.name)+' — '+esc(p.cat||'место')+' в '+cfg.city+' | Месте4ко</title>');
  H.push('<meta name="description" content="'+esc(metaDesc)+'">');
  H.push('<link rel="canonical" href="'+canon+'">');
  H.push('<meta property="og:title" content="'+esc(p.name)+' — '+cfg.city+'">');
  H.push('<meta property="og:description" content="'+esc(metaDesc)+'">');
  H.push('<meta property="og:type" content="place">');
  H.push('<meta property="og:url" content="'+canon+'">');
  H.push('<meta property="og:site_name" content="Месте4ко">');
  H.push('<meta name="twitter:card" content="summary">');
  H.push('<link rel="preconnect" href="https://fonts.googleapis.com">');
  H.push('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>');
  H.push('<link href="https://fonts.googleapis.com/css2?family=Lora:wght@600;700&family=Golos+Text:wght@400;500;600;700&display=swap" rel="stylesheet">');
  H.push('<script type="application/ld+json">'+JSON.stringify(ld)+'</'+'script>');
/* P2-END */
  H.push('<style>');
  H.push(':root{--ink:#193F3A;--ink2:#4C6660;--mut:#7E9089;--teal:#0E8577;--coral:#C9463B;--paper:#FFF6E9;--card:#FFFFFF}');
  H.push('*{box-sizing:border-box}');
  H.push('body{margin:0;font-family:"Golos Text",system-ui,sans-serif;background:var(--paper);color:var(--ink);line-height:1.55}');
  H.push('a{color:var(--teal)}');
  H.push('.wrap{max-width:840px;margin:0 auto;padding:0 20px}');
  H.push('.hd{display:flex;align-items:center;gap:10px;padding:18px 0}');
  H.push('.logo{font-family:Lora,serif;font-weight:700;font-size:20px;color:var(--ink);text-decoration:none}');
  H.push('.logo b{color:var(--coral)}');
  H.push('.city{margin-left:auto;font-size:13px;color:var(--mut)}');
  H.push('.crumb{font-size:13px;color:var(--mut);margin-bottom:14px}');
  H.push('.crumb a{text-decoration:none}');
  H.push('h1{font-family:Lora,serif;font-size:clamp(28px,6vw,42px);margin:6px 0 10px;line-height:1.15}');
  H.push('.badges{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 18px}');
  H.push('.b{font-size:13px;font-weight:700;padding:5px 11px;border-radius:999px;border:1px solid rgba(25,63,58,.2);color:var(--ink2);background:#fff}');
  H.push('.b.cat{background:var(--teal);color:#fff;border-color:var(--teal)}');
  H.push('.b.ok{background:#E4F5EC;color:#1D7A4F;border-color:transparent}');
  H.push('.b.na{background:#FFF3D9;color:#8A6110;border-color:transparent}');
  H.push('.b.draft{background:#f0f0f0;color:#666;border-color:transparent}');
  H.push('.cover{position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;gap:8px;min-height:220px;border-radius:18px;padding:26px;color:#fff;background:linear-gradient(150deg,var(--c,#0E8577),#193F3A)}');
  H.push('.cover-art{position:absolute;right:10px;top:16px;width:min(38%,180px);height:65%;object-fit:contain;opacity:.94;pointer-events:none}');
  H.push('.c-credit{position:absolute;right:12px;bottom:12px;z-index:1;font-size:10px;font-weight:700;letter-spacing:.02em;color:rgba(255,255,255,.78)}');
  H.push('.c-cat,.c-name,.c-area{position:relative;z-index:1}');
  H.push('.c-cat{font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;opacity:.85}');
  H.push('.c-name{max-width:76%;font-family:Lora,serif;font-size:30px;font-weight:700}');
  H.push('.c-area{font-size:14px;opacity:.9}');
  H.push('.ph{border-radius:18px;overflow:hidden}');
  H.push('.ph img{display:block;width:100%;height:auto}');
  H.push('.lead{font-size:19px;font-weight:600;margin:20px 0 6px}');
  H.push('.desc{margin:8px 0 18px;white-space:pre-line}');
  H.push('.minus{border-left:4px solid var(--coral);background:rgba(242,107,79,.1);padding:12px 16px;border-radius:0 12px 12px 0;margin:18px 0;font-size:15px}');
  H.push('.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:20px 0}');
  H.push('.cell{background:var(--card);border:1px solid rgba(25,63,58,.16);border-radius:12px;padding:14px}');
  H.push('.cell .l{font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--mut);margin-bottom:4px}');
  H.push('.cell .v{font-size:15px;font-weight:600}');
  H.push('.actions{display:flex;flex-wrap:wrap;gap:10px;margin:24px 0}');
  H.push('.btn{display:inline-flex;align-items:center;gap:8px;padding:12px 18px;border-radius:13px;font-weight:800;font-size:15px;text-decoration:none;border:1px solid var(--teal);background:var(--teal);color:#fff;cursor:pointer;font-family:inherit}');
  H.push('.btn.ghost{background:#fff;color:var(--teal)}');
  H.push('.btn:hover{filter:brightness(1.06)}');
  H.push('.credit{font-size:12.5px;color:var(--mut);margin:14px 0}');
  H.push('.source{font-size:13px;color:var(--mut);margin:14px 0}.source a{font-weight:700}');
  H.push('.ft{border-top:1px solid rgba(25,63,58,.16);margin-top:36px;padding:20px 0 30px;font-size:13px;color:var(--mut);display:flex;flex-wrap:wrap;gap:12px}');
  H.push('.ft a{color:var(--mut)}');
  H.push('</style>');
  H.push('<link rel="stylesheet" href="'+asset+'css/m4-ny.css?v=202612112218z">');
  H.push('</head>');
/* P3-END */
  H.push('<body>');
  H.push('<div class="wrap">');
  H.push('<div class="hd"><a class="logo" href="'+SITE+rel+'">Месте<b>4</b>ко</a><span class="city">'+cfg.city+'</span></div>');
  H.push('<div class="crumb"><a href="'+SITE+rel+'">Главная</a> · <a href="'+SITE+rel+'place/">Каталог мест</a> · '+esc(p.name)+'</div>');
  H.push('<h1>'+esc(p.name)+'</h1>');
  H.push('<div class="badges"><span class="b cat">'+esc(p.cat||'Место')+'</span>'+(p.area?'<span class="b">'+esc(p.area)+' район</span>':'')+'<span class="b '+st.cls+'">'+esc(st.txt)+'</span></div>');
  H.push(cover);
  if(p.lead) H.push('<p class="lead">'+esc(p.lead)+'</p>');
  if(p.desc) H.push('<p class="desc">'+esc(p.desc)+'</p>');
  if(p.minus) H.push('<div class="minus"><b>Честный минус:</b> '+esc(p.minus)+'</div>');
  const cells=[];
  if(budget) cells.push(['Бюджет',budget]);
  if(p.best) cells.push(['Лучшее время',p.best]);
  if(p.hoursText) cells.push(['График',p.hoursText]);
  if(company) cells.push(['С кем',company]);
  if(mood) cells.push(['Настроение',mood]);
  if(feat) cells.push(['Особенности',feat]);
  if(p.addr) cells.push(['Адрес',p.addr]);
  if(cells.length){
    H.push('<div class="grid">');
    cells.forEach(c=>H.push('<div class="cell"><div class="l">'+esc(c[0])+'</div><div class="v">'+esc(c[1])+'</div></div>'));
    H.push('</div>');
  }
  if(sources.length) H.push('<p class="source"><b>Источники:</b> '+sources.map(s=>'<a href="'+esc(s.href)+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">'+esc(s.label)+'</a>').join(' · ')+'</p>');
  else if(sourceNote) H.push('<p class="source">'+esc(sourceNote)+'</p>');
  H.push('<div class="actions"><a class="btn" href="'+guide+'">Открыть в гиде</a>'+(route?'<a class="btn ghost" href="'+route+'" target="_blank" rel="noopener">Маршрут</a>':'')+'<button class="btn ghost" id="shareBtn" type="button">Поделиться</button></div>');
  if(p.credit){
    const creditText=typeof p.credit==='string'?p.credit:[p.credit.author,p.credit.license].filter(Boolean).join(' · ');
    if(creditText) H.push('<div class="credit">'+(typeof p.credit==='string'?'':'Фото: ')+esc(creditText)+'</div>');
  }
  H.push('<div class="ft"><span>© Месте4ко · '+cfg.city+'</span><a href="'+SITE+'/policy.html">Политика</a><a href="'+SITE+rel+'place/">Каталог мест</a><a href="'+SITE+rel+'">На главную</a></div>');
  H.push('</div>');
  H.push('<script>');
  H.push(SHARE_SCRIPT);
  H.push('</'+'script>');
  H.push('<script src="'+asset+'js/m4-ny.js?v=202612112218z" defer></script>');
  H.push('</body>');
  H.push('</html>');
  return H.join('\n');
}
/* P4-END */
function indexPage(list,cfg){
  const rel=cfg.url?cfg.url+'/':'/';
  const asset=cfg.url?'../../':'../';
  const live=list.filter(p=>!p.draft);
  const byCat={};
  live.forEach(p=>{const k=p.cat||'Место';(byCat[k]=byCat[k]||[]).push(p)});
  const H=[];
  H.push('<!doctype html><html lang="ru"><head><meta charset="utf-8">');
  H.push("<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'none'; frame-src 'none'; upgrade-insecure-requests\">");
  H.push('<meta name="viewport" content="width=device-width,initial-scale=1">');
  H.push('<title>Каталог мест — '+cfg.city+' | Месте4ко</title>');
  H.push('<meta name="description" content="Подборка мест города '+cfg.city+': адреса, график посещения и стоимость — там, где они опубликованы.">');
  H.push('<link rel="canonical" href="'+SITE+rel+'place/">');
  H.push('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>');
  H.push('<link href="https://fonts.googleapis.com/css2?family=Lora:wght@600;700&family=Golos+Text:wght@400;500;600;700&display=swap" rel="stylesheet">');
  H.push('<style>');
  H.push('body{margin:0;font-family:"Golos Text",system-ui,sans-serif;background:#FFF6E9;color:#193F3A;line-height:1.5}');
  H.push('.wrap{max-width:840px;margin:0 auto;padding:0 20px}');
  H.push('.hd{display:flex;align-items:center;gap:10px;padding:18px 0}');
  H.push('.logo{font-family:Lora,serif;font-weight:700;font-size:20px;color:#193F3A;text-decoration:none}');
  H.push('.logo b{color:#C9463B}');
  H.push('.city{margin-left:auto;font-size:13px;color:#7E9089}');
  H.push('h1{font-family:Lora,serif;font-size:clamp(26px,6vw,38px);margin:10px 0 4px}');
  H.push('h2{font-family:Lora,serif;margin:28px 0 10px;font-size:22px}');
  H.push('.sub{color:#4C6660;margin:0 0 10px}');
  H.push('.list{display:grid;gap:8px}');
  H.push('.row{display:flex;flex-direction:column;gap:2px;background:#fff;border:1px solid rgba(25,63,58,.16);border-radius:12px;padding:12px 16px;text-decoration:none;color:#193F3A}');
  H.push('.row b{font-size:16px}.row span{font-size:13px;color:#7E9089}');
  H.push('.row:hover{border-color:#0E8577}');
  H.push('.ft{border-top:1px solid rgba(25,63,58,.16);margin-top:36px;padding:20px 0 30px;font-size:13px;color:#7E9089}');
  H.push('.ft a{color:#7E9089}');
  H.push('</style><link rel="stylesheet" href="'+asset+'css/m4-ny.css?v=202612112218z"></head><body><div class="wrap">');
  H.push('<div class="hd"><a class="logo" href="'+SITE+rel+'">Месте<b>4</b>ко</a><span class="city">'+cfg.city+'</span></div>');
  H.push('<h1>Каталог мест — '+cfg.city+'</h1>');
  H.push('<p class="sub">'+ruPlaces(live.length)+' с адресами, графиком и условиями посещения. Стоимость уточняйте перед визитом.</p>');
  Object.keys(byCat).forEach(c=>{
    H.push('<h2>'+esc(c)+'</h2><div class="list">');
    byCat[c].forEach(p=>H.push('<a class="row" href="'+p.id+'.html"><b>'+esc(p.name)+'</b><span>'+(p.area?esc(p.area)+' район':'')+(p.budgetText?' · '+esc(p.budgetText):'')+'</span></a>'));
    H.push('</div>');
  });
  H.push('<div class="ft">© Месте4ко · <a href="'+SITE+rel+'">на главную</a> · <a href="'+SITE+'/policy.html">политика</a></div>');
  H.push('</div><script src="'+asset+'js/m4-ny.js?v=202612112218z" defer></script></body></html>');
  return H.join('\n');
}
/* P5-END */
const today=new Date().toISOString().slice(0,10);
const sitemap=new Map();
function putSitemap(url,lastmod,changefreq,priority){
  const old=sitemap.get(url);
  sitemap.set(url,{url,lastmod:lastmod||today,changefreq:changefreq||'weekly',priority:priority||(old&&old.priority)||''});
}
/* Сохраняем города и страницы, которые этот генератор не пересобирает. */
if(fs.existsSync('sitemap.xml')){
  const prev=fs.readFileSync('sitemap.xml','utf8');
  for(const m of prev.matchAll(/<url>([\s\S]*?)<\/url>/g)){
    const block=m[1],get=t=>{const x=block.match(new RegExp('<'+t+'>([\\s\\S]*?)<\\/'+t+'>'));return x?x[1]:''};
    const url=get('loc');if(url)putSitemap(url,get('lastmod'),get('changefreq'),get('priority'));
  }
}
for(const cfg of CITIES){
  if(!fs.existsSync(cfg.data)){ console.log(cfg.city+': нет данных, пропуск'); continue }
  const list=loadPlaces(cfg.data).filter(p=>p&&p.id&&!p.draft);
  const outDir=path.join(cfg.dir,'place');
  fs.mkdirSync(outDir,{recursive:true});
  let n=0;
  for(const p of list){
    fs.writeFileSync(path.join(outDir,p.id+'.html'),placePage(p,cfg),'utf8');
    putSitemap(SITE+cfg.url+'/place/'+p.id+'.html',p.checked?String(p.checked).slice(0,10):today,'weekly');
    n++;
  }
  fs.writeFileSync(path.join(outDir,'index.html'),indexPage(list,cfg),'utf8');
  putSitemap(SITE+cfg.url+'/place/',today,'weekly');
  console.log(cfg.city+': '+n+' страниц → '+outDir);
}
putSitemap(SITE+'/',today,'daily','1.0');
putSitemap(SITE+'/moskva/',today,'daily','0.9');
putSitemap(SITE+'/krasnoyarsk/',today,'daily','0.9');
putSitemap(SITE+'/policy.html',today,'yearly','0.3');
const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + Array.from(sitemap.values()).map(s=>'  <url><loc>'+s.url+'</loc><lastmod>'+s.lastmod+'</lastmod><changefreq>'+s.changefreq+'</changefreq>'+(s.priority?'<priority>'+s.priority+'</priority>':'')+'</url>').join('\n')
  + '\n</urlset>\n';
fs.writeFileSync('sitemap.xml',xml,'utf8');
console.log('sitemap.xml: '+sitemap.size+' адресов');
for(const cfg of CITIES){
  const f=path.join(cfg.dir,'index.html');
  if(!fs.existsSync(f)) continue;
  let h=fs.readFileSync(f,'utf8');
  if(h.indexOf('href="place/"')>=0){ console.log(f+': ссылка уже есть'); continue }
  const m='<a href="#map-sec" data-nav="map-sec">Карта</a>';
  if(h.indexOf(m)>=0){ h=h.replace(m,m+'\n        <a href="place/">Каталог мест</a>'); fs.writeFileSync(f,h,'utf8'); console.log(f+': ссылка добавлена') }
  else console.log(f+': маркер футера не найден');
}
console.log('ГОТОВО');
/* P6-END */
