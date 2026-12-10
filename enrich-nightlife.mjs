import fs from 'fs';
import path from 'path';

const CAND = 'data/nightlife-candidates.json';
if (!fs.existsSync(CAND)) { console.log('Нет кандидатов. Сначала: node collect-nightlife.mjs'); process.exit(1); }
const ALL = JSON.parse(fs.readFileSync(CAND, 'utf8'));
const UA = { 'User-Agent': 'Meste4ko/1.0 (meste4ko.support@gmail.com)' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function jget(url) {
  try {
    const c = new AbortController(); const t = setTimeout(() => c.abort(), 25000);
    const r = await fetch(url, { headers: UA, signal: c.signal });
    clearTimeout(t);
    if (!r.ok) return null;
    return await r.json();
  } catch { return null; }
}
const strip = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

async function commonsFile(title) {
  const u = 'https://commons.wikimedia.org/w/api.php?action=query&titles=' + encodeURIComponent(title) +
            '&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1400&format=json';
  const d = await jget(u);
  try {
    for (const k in d.query.pages) {
      const ii = (d.query.pages[k].imageinfo || [])[0];
      if (!ii) continue;
      const md = ii.extmetadata || {};
      const author = strip(md.Artist?.value).slice(0, 60);
      const lic = strip(md.LicenseShortName?.value).slice(0, 30);
      return { url: ii.thumburl || ii.url, credit: [author, lic].filter(Boolean).join(' · ') || 'Wikimedia Commons' };
    }
  } catch {}
  return null;
}

async function wikiPhoto(name) {
  const u = 'https://ru.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=' +
            encodeURIComponent(name + ' Новосибирск') + '&gsrlimit=1&prop=pageimages&piprop=original|thumbnail&pithumbsize=1400&format=json';
  const d = await jget(u);
  try {
    for (const k in d.query.pages) {
      const p = d.query.pages[k];
      const src = (p.original || p.thumbnail)?.source;
      if (src && !/\.svg|logo|coat|flag|map/i.test(src)) return { url: src, credit: 'Википедия' };
    }
  } catch {}
  return null;
}

async function commonsSearch(name) {
  const u = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=' +
            encodeURIComponent('filetype:bitmap ' + name + ' Новосибирск') +
            '&gsrnamespace=6&gsrlimit=3&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1400&format=json';
  const d = await jget(u);
  try {
    const pages = Object.values(d.query.pages).sort((a, b) => (a.index || 9) - (b.index || 9));
    for (const p of pages) {
      const ii = (p.imageinfo || [])[0];
      if (!ii) continue;
      const src = ii.thumburl || ii.url;
      if (!src || /\.svg|\.png|logo|map|plan|scheme/i.test(src)) continue;
      const md = ii.extmetadata || {};
      const author = strip(md.Artist?.value).slice(0, 60);
      const lic = strip(md.LicenseShortName?.value).slice(0, 30);
      return { url: src, credit: [author, lic].filter(Boolean).join(' · ') || 'Wikimedia Commons' };
    }
  } catch {}
  return null;
}

fs.mkdirSync('photos', { recursive: true });
const cacheFile = 'data/photo-cache.json';
const cache = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : {};

function hours(v) {
  if (!v) return '';
  return String(v).replace(/;\s*/g, '; ').replace(/24\/7/g, 'круглосуточно').trim();
}

function describe(p) {
  const bits = [];
  const f = p.feat || [];
  if (p.cat === 'Клубы') bits.push('Клуб');
  else if (p.cat === 'Кальянные') bits.push('Кальянная');
  else bits.push('Бар');
  if (p.cuisine) bits.push('кухня: ' + p.cuisine.replace(/;/g, ', '));
  if (f.includes('живая музыка')) bits.push('живая музыка');
  if (f.includes('танцпол')) bits.push('танцпол');
  if (f.includes('летняя веранда')) bits.push('летняя веранда');
  const lead = bits.slice(0, 3).join(' · ');
  const desc = [
    lead + '.',
    p.addr ? 'Адрес по данным OpenStreetMap: ' + p.addr + '.' : 'Адрес в открытых данных не указан.',
    p.hoursText ? 'График по данным OpenStreetMap: ' + p.hoursText + '.' : 'График в открытых данных не указан.',
    'Редакция Месте4ко здесь ещё не была: цену и честный минус поставим после визита.'
  ].join(' ');
  return { lead, desc };
}

function score(p) {
  let s = 0;
  if (p.addr) s += 3;
  if (p.hoursText) s += 2;
  if (p.photo) s += 4;
  if (p.site) s += 1;
  if (p.phone) s += 1;
  if (p.area) s += 1;
  return s;
}

let done = 0;
for (const p of ALL) {
  p.hoursText = hours(p.hoursText);
  const d = describe(p);
  p.lead = d.lead;
  p.desc = d.desc;
  p.reviews = 'https://yandex.ru/maps/?text=' + encodeURIComponent(p.name + ' Новосибирск отзывы');
  p.gis = 'https://2gis.ru/novosibirsk/search/' + encodeURIComponent(p.name);

  const c = cache[p.id];
  if (c) {
    if (c.file && fs.existsSync(c.file)) { p.photo = c.file; p.credit = c.credit; }
  } else {
    let got = null;
    if (p.wikimedia_commons) got = await commonsFile(p.wikimedia_commons);
    if (!got) got = await wikiPhoto(p.name);
    if (!got) got = await commonsSearch(p.name);
    if (got) {
      try {
        const cc = new AbortController(); const tt = setTimeout(() => cc.abort(), 30000);
        const r = await fetch(got.url, { headers: UA, signal: cc.signal });
        clearTimeout(tt);
        if (r.ok) {
          const buf = Buffer.from(await r.arrayBuffer());
          if (buf.length > 5000) {
            const fp = path.join('photos', p.id + '.jpg');
            fs.writeFileSync(fp, buf);
            p.photo = fp; p.credit = got.credit;
            cache[p.id] = { file: fp, credit: got.credit };
          }
        }
      } catch {}
    }
    if (!cache[p.id]) cache[p.id] = { none: true };
    await sleep(900);
  }
  done++;
  if (done % 10 === 0) {
    fs.writeFileSync(cacheFile, JSON.stringify(cache, null, 1));
    console.log('обработано ' + done + '/' + ALL.length + ' · с фото ' + ALL.filter(x => x.photo).length);
  }
}
fs.writeFileSync(cacheFile, JSON.stringify(cache, null, 1));

const QUOTA = { 'Бары': 30, 'Кальянные': 15, 'Клубы': 9 };
const picked = [];
for (const cat in QUOTA) {
  const rows = ALL.filter(p => p.cat === cat).sort((a, b) => score(b) - score(a));
  const take = rows.slice(0, QUOTA[cat]);
  picked.push(...take);
  console.log(cat + ': найдено ' + rows.length + ', берём ' + take.length + ' (с фото ' + take.filter(x => x.photo).length + ')');
}

const pub = picked.map(p => ({
  id: p.id, name: p.name, cat: p.cat, shape: 'place', area: p.area || '',
  tags: p.tags, company: p.company, mood: p.mood, indoor: true, adult: true,
  draft: false, verified: false,
  lead: p.lead, desc: p.desc, minus: '', budget: null, budgetText: '',
  best: '', feat: [...(p.feat || []), 'данные OpenStreetMap'],
  hours: null, hoursText: p.hoursText, addr: p.addr,
  lat: p.lat, lng: p.lng, checked: null,
  photo: p.photo || '', credit: p.credit || '',
  src: '© участники OpenStreetMap · редакционная проверка не проводилась',
  reviews: p.reviews, gis: p.gis, site: p.site || '', phone: p.phone || ''
}));

const js = '/* Месте4ко · ночной каталог. Координаты и адреса: OpenStreetMap (ODbL). Фото: Wikimedia/Википедия, лицензии в credit. Цены и минусы не выдуманы — редакция ещё не была. */\n' +
  '(function(){\n' +
  'if(typeof PLACES==="undefined")return;\n' +
  'try{if(typeof CAT!=="undefined"){CAT["Бары"]=CAT["Бары"]||{c:"#9A5F0E",i:"🍺"};CAT["Клубы"]=CAT["Клубы"]||{c:"#A3366B",i:"🎧"};CAT["Кальянные"]=CAT["Кальянные"]||{c:"#5A4AA6",i:"💨"};}}catch(e){}\n' +
  'var ADD=' + JSON.stringify(pub, null, 1) + ';\n' +
  'var have={};PLACES.forEach(function(p){have[p.id]=1});\n' +
  'ADD.forEach(function(p){if(!have[p.id])PLACES.push(p)});\n' +
  'window.M4_NIGHT=' + pub.length + ';window.M4_ADULT=1;\n' +
  '})();\n';
fs.writeFileSync('js/data-night.js', js, 'utf8');
fs.writeFileSync('data/nightlife-enriched.json', JSON.stringify(ALL, null, 2), 'utf8');

console.log('\nОпубликовано в js/data-night.js: ' + pub.length);
console.log('С фото: ' + pub.filter(p => p.photo).length + ' · с адресом: ' + pub.filter(p => p.addr).length + ' · с графиком: ' + pub.filter(p => p.hoursText).length);
console.log('Минусы и цены пустые намеренно — их проставит редактор через nightlife.html');
