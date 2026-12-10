import fs from 'fs';

const BBOX = '54.80,82.70,55.25,83.20';
const MIRRORS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.osm.ch/api/interpreter'
];
const Q = '[out:json][timeout:60];\nnwr["amenity"~"^(bar|pub|nightclub|hookah_lounge)$"](' + BBOX + ');\nout center tags 500;';
const PROBE = '[out:json][timeout:30];\nnwr["amenity"="cafe"](' + BBOX + ');\nout count;';

const TR = {а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
const slug = s => String(s).toLowerCase().split('').map(c => TR[c] !== undefined ? TR[c] : c).join('')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

async function post(url, body, sec) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), sec * 1000);
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'Meste4ko-collector/1.1 (meste4ko.support@gmail.com)' },
      body: 'data=' + encodeURIComponent(body),
      signal: ctrl.signal
    });
    const txt = await r.text();
    clearTimeout(t);
    if (!r.ok) { console.log('   HTTP ' + r.status + ': ' + txt.slice(0, 140).replace(/\n/g, ' ')); return null; }
    try { return JSON.parse(txt); } catch (e) { console.log('   не JSON: ' + txt.slice(0, 140)); return null; }
  } catch (e) {
    clearTimeout(t);
    console.log('   ошибка: ' + e.message);
    return null;
  }
}

let elements = null, used = '';
for (const url of MIRRORS) {
  console.log('→ ' + url);
  const j = await post(url, Q, 55);
  if (j && Array.isArray(j.elements)) {
    console.log('   получено элементов: ' + j.elements.length);
    if (j.elements.length) { elements = j.elements; used = url; break; }
  }
}

if (!elements) {
  console.log('\nВсе зеркала вернули пусто. Проверяю, есть ли вообще данные в этом квадрате…');
  for (const url of MIRRORS) {
    const j = await post(url, PROBE, 35);
    if (j && Array.isArray(j.elements) && j.elements[0]) {
      console.log('   кафе в квадрате: ' + j.elements[0].tags?.count + ' — значит OSM жив, но ночных тегов в этом bbox нет или фильтр не совпал.');
      break;
    }
    if (j) { console.log('   кафе: 0 — квадрат пуст или координаты неверны.'); break; }
  }
  console.log('Ничего не собрал. Пришли вывод этой команды — по нему пойму, где рвётся.');
  process.exit(1);
}

const CAT = { nightclub: 'Клубы', bar: 'Бары', pub: 'Бары', hookah_lounge: 'Кальянные' };
const seen = new Set();
const out = [];

for (const el of elements) {
  const t = el.tags || {};
  const name = (t.name || '').trim();
  if (!name) continue;
  const lat = el.lat ?? el.center?.lat;
  const lng = el.lon ?? el.center?.lon;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
  const key = name.toLowerCase().replace(/ё/g, 'е') + '|' + lat.toFixed(4) + '|' + lng.toFixed(4);
  if (seen.has(key)) continue;
  seen.add(key);

  let cat = CAT[t.amenity] || 'Бары';
  if (t.hookah === 'yes' && t.amenity !== 'nightclub') cat = 'Кальянные';

  const street = t['addr:street'] || '';
  const house = t['addr:housenumber'] || '';
  const addr = [street, house].filter(Boolean).join(', ');
  const area = t['addr:district'] || t['addr:suburb'] || t['addr:city_district'] || '';

  const feat = ['18+'];
  if (t.live_music === 'yes') feat.push('живая музыка');
  if (t.outdoor_seating === 'yes') feat.push('летняя веранда');
  if (t.smoking === 'yes' || t.smoking === 'isolated') feat.push('зона для курения');
  if (t.wifi === 'yes' || t.internet_access === 'wlan') feat.push('Wi-Fi');
  if (t.takeaway === 'yes') feat.push('навынос');
  if (t.food === 'yes' || t.cuisine) feat.push('есть кухня');
  if (t.dance === 'yes' || t.amenity === 'nightclub') feat.push('танцпол');

  const tags = ['late', 'friends'];
  if (cat === 'Клубы') tags.push('dance', 'loud');
  if (cat === 'Кальянные') tags.push('chill', 'smoke');
  if (cat === 'Бары') tags.push('beer');
  if (t.microbrewery === 'yes') tags.push('craft');

  out.push({
    id: (slug(name) || 'night') + '-' + String(el.id).slice(-5),
    name, cat, shape: 'place', area, tags,
    company: ['friends', 'two'],
    mood: cat === 'Кальянные' ? ['quiet'] : ['active', 'unusual'],
    indoor: true, adult: true, draft: true,
    lead: '', desc: '', minus: '', budget: null, budgetText: '', best: '', feat,
    hours: null, hoursText: t.opening_hours || '', addr,
    lat: +lat.toFixed(6), lng: +lng.toFixed(6),
    checked: null, src: '© участники OpenStreetMap',
    osm: el.type + '/' + el.id,
    phone: t.phone || t['contact:phone'] || '',
    site: t.website || t['contact:website'] || '',
    cuisine: t.cuisine || '', smoke: t.smoking || ''
  });
}

out.sort((a, b) => a.cat.localeCompare(b.cat) || a.name.localeCompare(b.name));
fs.mkdirSync('data', { recursive: true });
fs.writeFileSync('data/nightlife-candidates.json', JSON.stringify(out, null, 2), 'utf8');

const by = {};
out.forEach(p => by[p.cat] = (by[p.cat] || 0) + 1);
console.log('\nИсточник: ' + used);
console.log('Найдено заведений: ' + out.length);
Object.entries(by).forEach(([k, v]) => console.log('  ' + k + ': ' + v));
console.log('С адресом: ' + out.filter(p => p.addr).length + ' | с графиком: ' + out.filter(p => p.hoursText).length);
console.log('Записано в data/nightlife-candidates.json');
