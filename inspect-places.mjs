import fs from 'fs';
import vm from 'vm';
const EPI='\n;window.__dump={PLACES:(typeof PLACES!=="undefined")?PLACES:null,PLACE_POP:(typeof PLACE_POP!=="undefined")?PLACE_POP:null,PROMO:(typeof PROMO!=="undefined")?PROMO:null,CAT:(typeof CAT!=="undefined")?CAT:null};';
const files=[
  ['Новосибирск','./js/data.js'],
  ['Москва','./moskva/data.js'],
  ['Красноярск','./krasnoyarsk/data.js']
];
for(const [city,f] of files){
  if(!fs.existsSync(f)){ console.log(city+':',f,'— нет'); continue; }
  const src=fs.readFileSync(f,'utf8');
  const ctx={console,window:{location:{href:'http://x/'},navigator:{}},document:{getElementById:()=>null},localStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},matchMedia:()=>({matches:false}),CITY:{name:city},CAT:{},PHOTO_NAME:{}};
  vm.createContext(ctx);
  try{ vm.runInContext(src+EPI, ctx, {filename:f}); }
  catch(e){ console.log(city+': ошибка', e.message); continue; }
  const d=ctx.window.__dump||{};
  const P=d.PLACES;
  console.log(city+': PLACES='+(Array.isArray(P)?P.length+' мест':typeof P)
    +'; PLACE_POP='+(d.PLACE_POP?Object.keys(d.PLACE_POP).length+' записей':'нет')
    +'; PROMO='+(Array.isArray(d.PROMO)?d.PROMO.length:'нет'));
  if(Array.isArray(P)&&P[0]){
    console.log('  поля:',Object.keys(P[0]).join(', '));
    console.log('  пример:',JSON.stringify(P[0]).slice(0,420));
  } else {
    const m=src.match(/(const|let|var)\s+(PLACES|PLACE_POP|PROMO)\b/);
    console.log('  объявление в тексте:', m?m[0]:'не найдено');
    console.log('  начало файла:', JSON.stringify(src.slice(0,220)));
  }
}
