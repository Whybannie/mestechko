import fs from 'fs';
import path from 'path';

const SRC = fs.existsSync('data/nightlife-enriched.json') ? 'data/nightlife-enriched.json' : 'data/nightlife-candidates.json';
const ALL = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const UA = { 'User-Agent': 'Meste4ko/1.1 (meste4ko.support@gmail.com)' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync('photos', { recursive: true });

async function jget(url) {
  try {
    const c = new AbortController(); const t = setTimeout(() => c.abort(), 25000);
    const r = await fetch(url, { headers: UA, signal: c.signal }); clearTimeout(t);
    return r.ok ? await r.json() : null;
  } catch { return null; }
}
const strip = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

async function overpassTags(osm) {
  if (!osm) return {};
  const [type, id] = String(osm).split('/');
  const q = `[out:json][timeout:25];${type}(${id});out tags;`;
  for (const url of ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter']) {
    try {
      const c = new AbortController(); const t = setTimeout(() => c.abort(), 30000);
      const r = await fetch(url, { method: 'POST', headers: { ...UA, 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(q), signal: c.signal });
      clearTimeout(t);
      if (!r.ok) continue;
      const j = await r.json();
      return j?.elements?.[0]?.tags || {};
    } catch {}
  }
  return {};
}

async function commonsByTitle(title) {
  const d = await jget('https://commons.wikimedia.org/w/api.php?action=query&titles=' + encodeURIComponent(title) +
    '&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1400&format=json');
  try {
    for (const k in d.query.pages) {
      const ii = (d.query.pages[k].imageinfo || [])[0];
      if (!ii) continue;
      const md = ii.extmetadata || {};
      return { url: ii.thumburl || ii.url, credit: [strip(md.Artist?.value).slice(0, 60), strip(md.LicenseShortName?.value).slice(0, 30)].filter(Boolean).join(' · ') || 'Wikimedia Commons' };
    }
  } catch {}
  return null;
}

async function wiki(name) {
  const d = await jget('https://ru.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=' + encodeURIComponent(name) +
    '&gsrlimit=1&prop=pageimages&piprop=original|thumbnail&pithumbsize=1400&format=json');
  try {
    for (const k in d.query.pages) {
      const p = d.query.pages[k];
      const src = (p.original || p.thumbnail)?.source;
      if (src && !/\.svg|logo|coat|flag|map/i.test(src)) return { url: src, credit: 'Википедия' };
    }
  } catch {}
  return null;
}

async function commons(query) {
  const d = await jget('https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=' +
    encodeURIComponent('filetype:bitmap ' + query) + '&gsrnamespace=6&gsrlimit=4&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1400&format=json');
  try {
    const pages = Object.values(d.query.pages).sort((a, b) => (a.index || 9) - (b.index || 9));
    for (const p of pages) {
      const ii = (p.imageinfo || [])[0];
      if (!ii) continue;
      const src = ii.thumburl || ii.url;
      if (!src || /\.svg|\.png|logo|map|plan|scheme|diagram/i.test(src)) continue;
      const md = ii.extmetadata || {};
      return { url: src, credit: [strip(md.Artist?.value).slice(0, 60), strip(md.LicenseShortName?.value).slice(0, 30)].filter(Boolean).join(' · ') || 'Wikimedia Commons' };
    }
  } catch {}
  return null;
}

const COLOR = { 'Бары': ['#9A5F0E', '#3A2408'], 'Клубы': ['#A3366B', '#2A0E22'], 'Кальянные': ['#5A4AA6', '#1B1436'] };
function cover(p) {
  const [a, b] = COLOR[p.cat] || ['#0E8577', '#12332E'];
  const name = String(p.name).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const words = name.split(' ');
  const lines = []; let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > 18) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }
  if (cur.trim()) lines.push(cur.trim());
  const use = lines.slice(0, 3);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="1200" height="800" fill="url(#g)"/>
<g fill="none" stroke="#ffffff" stroke-opacity="0.13" stroke-width="3">
<circle cx="1010" cy="120" r="150"/><circle cx="1010" cy="120" r="240"/><circle cx="1010" cy="120" r="330"/></g>
<text x="70" y="120" font-family="Georgia,serif" font-size="34" fill="#ffffff" fill-opacity="0.85">Месте4ко</text>
${use.map((l, i) => `<text x="70" y="${420 + i * 78}" font-family="Georgia,serif" font-size="66" font-weight="bold" fill="#ffffff">${l}</text>`).join('')}
<text x="70" y="${420 + use.length * 78 + 30}" font-family="Helvetica,Arial,sans-serif" font-size="28" fill="#ffffff" fill-opacity="0.8">${p.cat} · 18+ · Новосибирск</text>
<text x="70" y="740" font-family="Helvetica,Arial,sans-serif" font-size="24" fill="#ffffff" fill-opacity="0.65">Иллюстрация редакции · свободного фото места нет</text>
</svg>`;
  const fp = path.join('photos', p.id + '.svg');
  fs.writeFileSync(fp, svg, 'utf8');
  return fp;
}

const QUOTA = { 'Бары': 30, 'Кальянные': 15, 'Клубы': 9 };
const score = p => (p.addr ? 3 : 0) + (p.hoursText ? 2 : 0) + (p.photo ? 4 : 0) + (p.site ? 1 : 0) + (p.phone ? 1 : 0) + (p.area ? 1 : 0);
const picked = [];
for (const cat in QUOTA) {
  const rows = ALL.filter(p => p.cat === cat).sort((a, b) => score(b) - score(a));
  picked.push(...rows.slice(0, QUOTA[cat]));
}

let hunted = 0, found = 0;
for (const p of picked) {
  if (p.photo && fs.existsSync(p.photo)) continue;
  hunted++;
  let got = null;
  const tags = await overpassTags(p.osm);
  if (tags.wikimedia_commons) got = await commonsByTitle(tags.wikimedia_commons);
  if (!got && tags.image && /^https?:/.test(tags.image)) got = { url: tags.image, credit: 'Фото из OpenStreetMap' };
  if (!got) got = await wiki(p.name);
  if (!got) got = await commons(p.name + ' Новосибирск');
  if (!got) got = await commons(p.name + ' Novosibirsk');
  if (!got && p.addr) got = await commons(p.addr.split(',')[0] + ' Новосибирск');
  if (got) {
    try {
      const c = new AbortController(); const t = setTimeout(() => c.abort(), 30000);
      const r = await fetch(got.url, { headers: UA, signal: c.signal }); clearTimeout(t);
      if (r.ok) {
        const buf = Buffer.from(await r.arrayBuffer());
        if (buf.length > 5000) {
          const fp = path.join('photos', p.id + '.jpg');
          fs.writeFileSync(fp, buf);
          p.photo = fp; p.credit = got.credit; found++;
        }
      }
    } catch {}
  }
  await sleep(700);
}
console.log('Догоняли фото: ' + hunted + ' · нашли ещё: ' + found);

let covers = 0;
const pub = picked.map(p => {
  let photo = p.photo, credit = p.credit || '', illustration = false;
  if (!photo || !fs.existsSync(photo)) { photo = cover(p); credit = 'Иллюстрация Месте4ко'; illustration = true; covers++; }
  const gaps = [];
  if (!p.budgetText) gaps.push('цены');
  gaps.push('честный минус');
  if (!p.hoursText) gaps.push('актуальный график');
  if (!p.addr) gaps.push('точный адрес');
  const feat = [...(p.feat || []).filter(x => x !== 'данные OpenStreetMap'), 'данные OpenStreetMap'];
  if (illustration) feat.push('иллюстрация вместо фото');
  const desc = [
    p.lead ? p.lead + '.' : '',
    p.addr ? 'Адрес по OpenStreetMap: ' + p.addr + '.' : 'Адрес в открытых данных не указан.',
    p.hoursText ? 'График по OpenStreetMap: ' + p.hoursText + '.' : '',
    'Редакция здесь ещё не была. Не подтверждено: ' + gaps.join(', ') + '.',
    'Отзывы и фото посетителей — по ссылкам ниже, перед визитом лучше позвонить.'
  ].filter(Boolean).join(' ');
  return {
    id: p.id, name: p.name, cat: p.cat, shape: 'place', area: p.area || '',
    tags: p.tags, company: p.company, mood: p.mood, indoor: true, adult: true,
    draft: false, verified: false,
    lead: p.lead || (p.cat + ' в Новосибирске'), desc,
    minus: '', budget: null, budgetText: '', best: '',
    feat, hours: null, hoursText: p.hoursText || '', addr: p.addr || '',
    lat: p.lat, lng: p.lng, checked: null,
    photo, credit,
    src: '© участники OpenStreetMap · редакционная проверка не проводилась',
    reviews: p.reviews || ('https://yandex.ru/maps/?text=' + encodeURIComponent(p.name + ' Новосибирск отзывы')),
    gis: p.gis || ('https://2gis.ru/novosibirsk/search/' + encodeURIComponent(p.name)),
    site: p.site || '', phone: p.phone || ''
  };
});

const js = '/* Месте4ко · ночной каталог. Координаты и адреса: OpenStreetMap (ODbL). Фото: Wikimedia/Википедия, авторы и лицензии в credit. Где свободного фото нет — иллюстрация редакции. Цены и минусы не выдуманы: редакция ещё не была. */\n' +
  '(function(){\nif(typeof PLACES==="undefined")return;\n' +
  'try{if(typeof CAT!=="undefined"){CAT["Бары"]=CAT["Бары"]||{c:"#9A5F0E",i:"🍺"};CAT["Клубы"]=CAT["Клубы"]||{c:"#A3366B",i:"🎧"};CAT["Кальянные"]=CAT["Кальянные"]||{c:"#5A4AA6",i:"💨"};}}catch(e){}\n' +
  'var ADD=' + JSON.stringify(pub, null, 1) + ';\n' +
  'var have={};PLACES.forEach(function(p){have[p.id]=1});\n' +
  'ADD.forEach(function(p){if(!have[p.id])PLACES.push(p)});\n' +
  'window.M4_NIGHT=' + pub.length + ';window.M4_ADULT=1;\n})();\n';
fs.writeFileSync('js/data-night.js', js, 'utf8');
fs.writeFileSync('data/nightlife-enriched.json', JSON.stringify(ALL, null, 2), 'utf8');

console.log('Опубликовано: ' + pub.length + ' · реальных фото: ' + pub.filter(p => !p.credit.includes('Иллюстрация')).length + ' · обложек: ' + covers);
console.log('С адресом: ' + pub.filter(p => p.addr).length + ' · с графиком: ' + pub.filter(p => p.hoursText).length);
