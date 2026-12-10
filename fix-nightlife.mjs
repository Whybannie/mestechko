import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import vm from 'vm';

const SRC = 'data/nightlife-enriched.json';
if (!fs.existsSync(SRC)) { console.log('Нет ' + SRC); process.exit(1); }
const ALL = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const UA = { 'User-Agent': 'Meste4ko/1.2 (meste4ko.support@gmail.com)' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^а-яa-z0-9]+/g, ' ').trim();

async function jget(u) {
  try {
    const c = new AbortController(); const t = setTimeout(() => c.abort(), 25000);
    const r = await fetch(u, { headers: UA, signal: c.signal }); clearTimeout(t);
    return r.ok ? await r.json() : null;
  } catch { return null; }
}

/* строгая проверка: статья должна называться так же, как заведение */
async function strictWiki(name) {
  const d = await jget('https://ru.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=' +
    encodeURIComponent('"' + name + '" Новосибирск') + '&gsrlimit=3&prop=pageimages|coordinates&piprop=original|thumbnail&pithumbsize=1400&format=json');
  try {
    for (const k in d.query.pages) {
      const p = d.query.pages[k];
      if (norm(p.title) !== norm(name)) continue;
      const co = (p.coordinates || [])[0];
      if (co && (co.lat < 54.7 || co.lat > 55.3 || co.lon < 82.6 || co.lon > 83.3)) continue;
      const src = (p.original || p.thumbnail)?.source;
      if (src && !/\.svg|logo|coat|flag|map/i.test(src)) return { url: src, credit: 'Википедия · ' + p.title };
    }
  } catch {}
  return null;
}
async function strictCommons(name) {
  const d = await jget('https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=' +
    encodeURIComponent('filetype:bitmap "' + name + '" Новосибирск') + '&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1400&format=json');
  try {
    for (const p of Object.values(d.query.pages)) {
      const t = norm(p.title);
      if (!norm(name).split(' ').every(w => w.length < 4 || t.includes(w))) continue;
      const ii = (p.imageinfo || [])[0]; if (!ii) continue;
      const src = ii.thumburl || ii.url;
      if (!src || /\.svg|\.png|logo|map|plan/i.test(src)) continue;
      const md = ii.extmetadata || {};
      const strip = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      return { url: src, credit: [strip(md.Artist?.value).slice(0, 50), strip(md.LicenseShortName?.value).slice(0, 24)].filter(Boolean).join(' · ') || 'Wikimedia Commons' };
    }
  } catch {}
  return null;
}

const COLOR = { 'Бары': ['#9A5F0E', '#3A2408'], 'Клубы': ['#A3366B', '#2A0E22'], 'Кальянные': ['#5A4AA6', '#1B1436'] };
function cover(p) {
  const [a, b] = COLOR[p.cat] || ['#0E8577', '#12332E'];
  const words = String(p.name).replace(/&/g, '&amp;').replace(/</g, '&lt;').split(' ');
  const lines = []; let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > 18) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }
  if (cur.trim()) lines.push(cur.trim());
  const use = lines.slice(0, 3);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1200" height="800" fill="url(#g)"/><g fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="3"><circle cx="1010" cy="120" r="150"/><circle cx="1010" cy="120" r="240"/><circle cx="1010" cy="120" r="330"/></g><text x="70" y="120" font-family="Georgia,serif" font-size="34" fill="#fff" fill-opacity=".85">Месте4ко</text>${use.map((l, i) => `<text x="70" y="${420 + i * 78}" font-family="Georgia,serif" font-size="66" font-weight="bold" fill="#fff">${l}</text>`).join('')}<text x="70" y="${420 + use.length * 78 + 30}" font-family="Arial,sans-serif" font-size="28" fill="#fff" fill-opacity=".8">${p.cat} · 18+ · Новосибирск</text><text x="70" y="740" font-family="Arial,sans-serif" font-size="24" fill="#fff" fill-opacity=".65">Иллюстрация редакции · свободного фото места нет</text></svg>`;
  const fp = path.join('photos', p.id + '.svg');
  fs.writeFileSync(fp, svg, 'utf8');
  return fp;
}

/* график OSM → формат app.js */
function parseHours(s) {
  if (!s) return 'afisha';
  if (/24\s*\/\s*7|круглосуточ/i.test(s)) return '24';
  const m = String(s).match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
  if (!m) return 'afisha';
  const o = +m[1] + (+m[2]) / 60, c = +m[3] + (+m[4]) / 60;
  const off = [];
  if (/\bMo\b/.test(s) && /off|closed/i.test(s)) {}
  return { o, c: c === 0 ? 24 : c, off };
}

const QUOTA = { 'Бары': 30, 'Кальянные': 15, 'Клубы': 9 };
const score = p => (p.addr ? 3 : 0) + (p.hoursText ? 2 : 0) + (p.site ? 1 : 0) + (p.phone ? 1 : 0);
const picked = [];
for (const c in QUOTA) picked.push(...ALL.filter(p => p.cat === c).sort((a, b) => score(b) - score(a)).slice(0, QUOTA[c]));

const mainNames = new Set();
try {
  const c = vm.createContext({ window: {}, console, Math, Date, JSON, Set, Object, Array, String, Number });
  vm.runInContext(fs.readFileSync('js/data.js', 'utf8'), c, { filename: 'data.js' });
  (vm.runInContext('PLACES', c) || []).forEach(p => mainNames.add(norm(p.name)));
  console.log('В основном каталоге названий: ' + mainNames.size);
} catch (e) { console.log('Основной каталог не прочитан: ' + e.message); }

const seenName = new Set();
const uniq = [];
for (const p of picked) { const k = norm(p.name); if (seenName.has(k) || mainNames.has(k)) continue; seenName.add(k); uniq.push(p); }
const removed = picked.length - uniq.length;
picked.length = 0; picked.push(...uniq);
if (removed) console.log('Убрано повторов по названию: ' + removed);

let dropped = 0, kept = 0, covers = 0;
const seen = new Set();
for (const p of picked) {
  let file = p.photo && fs.existsSync(p.photo) ? p.photo : null;
  let credit = p.credit || '';
  if (file && /Википедия/.test(credit) && !/·/.test(credit)) {
    const strict = await strictWiki(p.name) || await strictCommons(p.name);
    await sleep(700);
    if (!strict) { try { fs.unlinkSync(file); } catch {} file = null; dropped++; }
    else {
      try {
        const c = new AbortController(); const t = setTimeout(() => c.abort(), 30000);
        const r = await fetch(strict.url, { headers: UA, signal: c.signal }); clearTimeout(t);
        const buf = Buffer.from(await r.arrayBuffer());
        if (buf.length > 5000) { fs.writeFileSync(file, buf); credit = strict.credit; }
        else { file = null; dropped++; }
      } catch { file = null; dropped++; }
    }
  }
  if (file) {
    const h = crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex');
    if (seen.has(h)) { file = null; dropped++; } else seen.add(h);
  }
  if (!file) { file = cover(p); credit = 'Иллюстрация Месте4ко'; covers++; } else kept++;
  p._photo = file; p._credit = credit;
}

const TAGS = { 'Бары': ['late', 'friends', 'eat', 'beer'], 'Клубы': ['late', 'friends', 'active'], 'Кальянные': ['late', 'friends', 'quiet'] };
const pub = picked.map(p => ({
  id: p.id, name: p.name, cat: p.cat, shape: 'mini',
  area: p.area || 'Новосибирск',
  tags: TAGS[p.cat] || ['late', 'friends'],
  company: ['friends', 'two'],
  mood: p.cat === 'Кальянные' ? ['quiet'] : ['active', 'unusual'],
  indoor: true, adult: true, draft: false, verified: false,
  lead: (p.cat === 'Клубы' ? 'Клуб' : p.cat === 'Кальянные' ? 'Кальянная' : 'Бар') + ' · 18+',
  desc: [p.addr ? 'Адрес по OpenStreetMap: ' + p.addr + '.' : 'Адрес в открытых данных не указан.',
         p.hoursText ? 'График по OpenStreetMap: ' + p.hoursText + '.' : '',
         'Редакция здесь ещё не была: цену и честный минус поставим после визита.',
         'Отзывы и фото посетителей — по ссылкам в карточке.'].filter(Boolean).join(' '),
  minus: '', budget: null, budgetText: 'Цену уточним после визита', best: '',
  feat: ['18+', ...(p.feat || []).filter(x => x !== '18+' && x !== 'данные OpenStreetMap'), 'данные OpenStreetMap'],
  hours: parseHours(p.hoursText), hoursText: p.hoursText || 'График уточняется',
  addr: p.addr || 'Адрес уточняется', lat: p.lat, lng: p.lng, checked: null,
  photo: p._photo, credit: p._credit,
  src: '© участники OpenStreetMap · редакционная проверка не проводилась'
}));

fs.writeFileSync('js/data-night.js',
  '/* Месте4ко · ночной каталог. Фото проверены на совпадение названия и уникальность; где свободного снимка нет — иллюстрация редакции. Цены и минусы не выдуманы. */\n' +
  '(function(){\nif(typeof PLACES==="undefined")return;\n' +
  'try{if(typeof CAT!=="undefined"){CAT["Бары"]=CAT["Бары"]||{c:"#9A5F0E",t:"#FDF0DA",dark:true};CAT["Клубы"]=CAT["Клубы"]||{c:"#A3366B",t:"#FBE7EF",dark:true};CAT["Кальянные"]=CAT["Кальянные"]||{c:"#5A4AA6",t:"#EEEAF8",dark:false};}}catch(e){}\n' +
  'var ADD=' + JSON.stringify(pub, null, 1) + ';\n' +
  'var have={};PLACES.forEach(function(p){have[p.id]=1});\n' +
  'ADD.forEach(function(p){if(!have[p.id])PLACES.push(p)});\n' +
  'window.M4_NIGHT=' + pub.length + ';window.M4_ADULT=1;\n})();\n', 'utf8');

console.log('Фото убрано как неверные/дубли: ' + dropped + ' · оставлено реальных: ' + kept + ' · обложек: ' + covers);
console.log('Опубликовано: ' + pub.length);
