import fs from 'fs';
import vm from 'vm';
const CITIES=[
  {slug:'nsk',name:'Новосибирск',data:'./js/data.js',base:''},
  {slug:'msk',name:'Москва',data:'./moskva/data.js',base:'moskva/'},
  {slug:'krk',name:'Красноярск',data:'./krasnoyarsk/data.js',base:'krasnoyarsk/'}
];
const EPI='\n;window.__d=(typeof PLACES!=="undefined")?PLACES:null;';
const KEEP=['id','name','cat','area','addr','lead','minus','budget','budgetText','best','hours','hoursText','feat','tags','company','mood','indoor','checked','lat','lng'];
const out={built:new Date().toISOString(),cities:[]};
for(const c of CITIES){
  if(!fs.existsSync(c.data)){console.log(c.name+': нет файла');continue}
  const ctx={console,window:{location:{href:'http://x/'},navigator:{}},document:{getElementById:()=>null},
    localStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},matchMedia:()=>({matches:false}),
    CITY:{name:c.name},CAT:{},PHOTO_NAME:{}};
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(c.data,'utf8')+EPI,ctx,{filename:c.data});
  const list=(ctx.window.__d||[]).filter(p=>p&&p.id&&!p.draft);
  const places=list.map(p=>{const o={};KEEP.forEach(k=>{if(p[k]!==undefined)o[k]=p[k]});return o});
  out.cities.push({slug:c.slug,name:c.name,base:c.base,count:places.length,places});
  console.log(c.name+': '+places.length+' мест');
}
fs.mkdirSync('data',{recursive:true});
fs.writeFileSync('data/catalog.json',JSON.stringify(out),'utf8');
console.log('data/catalog.json записан, всего '+out.cities.reduce((s,c)=>s+c.count,0)+' мест');
