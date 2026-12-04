import fs from 'fs';
import { execSync } from 'child_process';

const CF='supabase/credentials.json';
const readCreds=()=>{try{return JSON.parse(fs.readFileSync(CF,'utf8'))}catch(e){return null}};

if(process.argv[2]==='check'){
  const c=readCreds();
  if(!c){console.log('❌ Ключей нет. Сначала: node setup-supabase.mjs "URL" "ANON"');process.exit(1)}
  try{
    const r=await fetch(c.url+'/rest/v1/krug_places?select=id&limit=1',{headers:{apikey:c.anon,Authorization:'Bearer '+c.anon}});
    if(r.status===404){console.log('❌ Таблицы нет — выполни схему в SQL Editor, потом повтори:');console.log('   Supabase → SQL Editor → New query → Cmd+V → Run');process.exit(1)}
    if(r.status===200){console.log('✅ Таблица krug_places создана, подключение работает');process.exit(0)}
    if(r.status===401){console.log('❌ Ключ неверный или истёк. Проверь в Settings → API → anon public');process.exit(1)}
    console.log('Ответ Supabase:',r.status,'— проверь ключи и политики');
    const t=await r.text();console.log(t.slice(0,500));
  }catch(e){console.log('Ошибка сети:',e.message)}
  process.exit(1);
}

const [,,URL,ANON]=process.argv;
if(!URL||!ANON){
  console.log('Формат: node setup-supabase.mjs "https://ПРОЕКТ.supabase.co" "ANON_КЛЮЧ"');
  console.log('После выполнения схемы: node setup-supabase.mjs check');
  process.exit(1);
}
if(!URL.includes('supabase.co')){console.log('❌ URL должен быть https://*.supabase.co');process.exit(1)}

console.log('Проверяю подключение к',URL,'...');
try{
  const r=await fetch(URL+'/rest/v1/',{headers:{apikey:ANON}});
  if(r.status===401){console.log('❌ Ключ неверный (HTTP 401). Проверь в Settings → API → anon public');process.exit(1)}
  console.log('✅ Supabase отвечает:',r.status);
}catch(e){console.log('❌ Не достучались до проекта:',e.message);process.exit(1)}

fs.mkdirSync('supabase',{recursive:true});
fs.writeFileSync(CF,JSON.stringify({url:URL,anon:ANON},null,2));
console.log('💾 Ключи сохранены в',CF);

let gi='';try{gi=fs.readFileSync('.gitignore','utf8')}catch(e){}
if(!gi.includes('supabase/credentials.json')){
  fs.writeFileSync('.gitignore',gi+'\nsupabase/credentials.json\n');
  console.log('📝 Добавил credentials.json в .gitignore');
}

const f='js/m4-supabase.js';
if(!fs.existsSync(f)){console.log('⚠️  Файл',f,'не найден. Создай его по шаблону из предыдущего сообщения.');process.exit(1)}
let s=fs.readFileSync(f,'utf8');
s=s.replace(/url:\s*'[^']*'/,`url:'${URL}'`).replace(/anon:\s*'[^']*'/,`anon:'${ANON}'`);
fs.writeFileSync(f,s);
console.log('✏️  Ключи вписаны в',f);

try{
  execSync('pbcopy',{input:fs.readFileSync('supabase/krug.schema.sql','utf8')});
  console.log('📋 Схема скопирована в буфер обмена.');
  console.log('Теперь: Supabase → SQL Editor → New query → Cmd+V → Run');
}catch(e){
  console.log('⚠️  Не удалось скопировать в буфер. Схема лежит в supabase/krug.schema.sql');
}
console.log('После выполнения схемы: node setup-supabase.mjs check');
