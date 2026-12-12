import fs from 'fs';
import path from 'path';
import vm from 'vm';
import crypto from 'crypto';

const R = [];
const bad = (t, m) => R.push({ lvl: 'ОШИБКА', t, m });
const warn = (t, m) => R.push({ lvl: 'ВНИМАНИЕ', t, m });
const ok = (t, m) => R.push({ lvl: 'ок', t, m });

const ctx = vm.createContext({ window: {}, console, Math, Date, JSON, Set, Object, Array, String, Number });
for (const f of ['js/data.js', 'js/data-night.js']) {
  if (!fs.existsSync(f)) { warn('данные', f + ' отсутствует'); continue; }
  try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }); }
  catch (e) { bad('данные', f + ': ' + e.message); }
}
let PLACES = [], CAT = {};
try { PLACES = vm.runInContext('PLACES', ctx) || []; } catch (e) { bad('данные', 'PLACES недоступен'); }
try { CAT = vm.runInContext('CAT', ctx) || {}; } catch (e) {}
ok('данные', 'мест загружено: ' + PLACES.length);

/* подключения в HTML */
const pages = ['index.html', ...fs.readdirSync('.').filter(d => fs.existsSync(d + '/index.html') && d !== 'place' && d !== 'node_modules').map(d => d + '/index.html')];
let wired = 0;
for (const p of pages) {
  const h = fs.readFileSync(p, 'utf8');
  const base = path.dirname(p);
  for (const m of h.matchAll(/(?:src|href)="((?!https?:|#|mailto:|data:)[^"]+\.(?:js|css))(\?[^"]*)?"/g)) {
    const f = path.join(base, m[1]);
    if (!fs.existsSync(f)) bad('файл не найден', p + ' → ' + m[1]);
  }
  if (h.includes('data-night.js')) wired++;
  if (!/connect-src[^"]*supabase\.co/.test(h) && h.includes('m4-supabase.js')) warn('CSP', p + ': нет supabase.co в connect-src');
}
if (!wired) bad('подключение', 'js/data-night.js не подключён ни на одной странице — ночные места не видны и Местик их не знает');
else ok('подключение', 'data-night.js на ' + wired + ' страницах');

/* фото: дубли и пропуски */
const hashOf = f => { try { return crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex'); } catch { return null; } };
const byHash = {}, byPath = {};
for (const p of PLACES) {
  if (!p.photo) continue;
  byPath[p.photo] = (byPath[p.photo] || []).concat(p.name);
  if (!/^https?:/.test(p.photo)) {
    if (!fs.existsSync(p.photo)) { bad('фото нет файла', p.name + ' → ' + p.photo); continue; }
    const h = hashOf(p.photo);
    if (h) byHash[h] = (byHash[h] || []).concat(p.name);
  }
}
Object.entries(byPath).filter(([, n]) => n.length > 1).forEach(([f, n]) => bad('одно фото у разных мест', f + ' → ' + n.join(', ')));
Object.entries(byHash).filter(([, n]) => n.length > 1).forEach(([h, n]) => bad('одинаковые снимки', [...new Set(n)].join(', ')));
let WIKI = {}, PIN = {};
try { WIKI = vm.runInContext('typeof WIKI!=="undefined"?WIKI:{}', ctx) || {}; } catch {}
try { PIN = vm.runInContext('typeof PHOTO_PIN!=="undefined"?PHOTO_PIN:{}', ctx) || {}; } catch {}
const isEditorialIllustration = p => typeof p.photo === 'string' && /\.svg(?:[?#]|$)/i.test(p.photo);
const isIllustration = p => isEditorialIllustration(p) || !!(p.credit && typeof p.credit === 'object' && /illustration|иллюстрац/i.test(String(p.credit.note || '')));
const photoImages = PLACES.filter(p => p.photo && !isIllustration(p)).length;
const illustrations = PLACES.filter(isIllustration).length;
const localIllustrations = PLACES.filter(isEditorialIllustration).length;
ok('типы изображений', photoImages + ' фото/других изображений; ' + illustrations + ' иллюстраций, включая ' + localIllustrations + ' локальных SVG');
const noPhoto = PLACES.filter(p => (!p.photo || isIllustration(p)) && !WIKI[p.id] && !PIN[p.id]);
if (noPhoto.length) warn('без отдельного фото', noPhoto.length + ' мест; иллюстрации учтены отдельно');
else ok('фото', 'у всех мест есть изображение');

/* совместимость с app.js */
const crashes = [], nan = [], noMinus = [], noArea = [], noCat = [], noBudget = [];
for (const p of PLACES) {
  const h = p.hours;
  if (h !== '24' && h !== 'afisha' && (h === null || typeof h !== 'object')) crashes.push(p.name);
  if (!p.draft && !p.checked) nan.push(p.name);
  if (!p.minus) noMinus.push(p.name);
  if (!p.area) noArea.push(p.name);
  if (!CAT[p.cat]) noCat.push(p.name + ' (' + p.cat + ')');
  if (!p.budgetText) noBudget.push(p.name);
  if (!Array.isArray(p.feat) || !Array.isArray(p.tags) || !Array.isArray(p.company) || !Array.isArray(p.mood)) bad('поля-массивы', p.name);
  if (typeof p.lat !== 'number' || typeof p.lng !== 'number') bad('координаты', p.name);
  else if (p.lat < 54.7 || p.lat > 55.3 || p.lng < 82.6 || p.lng > 83.3) warn('координаты вне города', p.name + ' ' + p.lat + ',' + p.lng);
}
if (crashes.length) bad('openNow упадёт', 'hours не объект у ' + crashes.length + ': ' + crashes.slice(0, 8).join(', '));
const guarded = fs.existsSync('js/app.js') && fs.readFileSync('js/app.js', 'utf8').includes('Не проверено');
if (nan.length) (guarded ? warn : bad)(guarded ? 'без даты проверки (штамп «Не проверено»)' : 'штамп NaN', nan.length + ' мест: ' + nan.slice(0, 6).join(', '));
if (noCat.length) bad('нет цвета категории', noCat.slice(0, 8).join(', '));
if (noMinus.length) warn('нет минуса', noMinus.length + ' мест');
if (noArea.length) warn('нет района', noArea.length + ' мест');
if (noBudget.length) warn('нет цены', noBudget.length + ' мест');

/* дубли id */
const names = {}, sameName = [];
PLACES.forEach(p => { const k = String(p.name).toLowerCase().replace(/ё/g, 'е').trim(); if (names[k]) sameName.push(p.name); names[k] = 1; });
if (sameName.length) bad('дубли названий', [...new Set(sameName)].join(', ')); else ok('названия', 'уникальны');

const ids = {}, dup = [];
PLACES.forEach(p => { if (ids[p.id]) dup.push(p.id); ids[p.id] = 1; });
if (dup.length) bad('дубли id', dup.join(', ')); else ok('id', 'уникальны');

/* страницы мест и sitemap */
const placeFiles = fs.existsSync('place') ? fs.readdirSync('place').filter(f => f.endsWith('.html') && f !== 'index.html') : [];
const missingPages = PLACES.filter(p => !p.draft && !placeFiles.includes(p.id + '.html'));
if (missingPages.length) warn('нет страницы места', missingPages.length + ': ' + missingPages.slice(0, 6).map(p => p.id).join(', '));
if (fs.existsSync('sitemap.xml')) {
  const sm = fs.readFileSync('sitemap.xml', 'utf8');
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  let miss = 0;
  for (const u of locs) {
    const rel = u.replace(/^https?:\/\/[^/]+\//, '').replace(/\/$/, '');
    const f = rel === '' ? 'index.html' : (rel.endsWith('.html') ? rel : rel + '/index.html');
    if (!fs.existsSync(f)) miss++;
  }
  const paths = locs.map(u => u.replace(/^https?:\/\/[^/]+/, ''));
  const dupl = paths.length - new Set(paths).size;
  if (dupl) bad('sitemap дубли', dupl + ' повторяющихся адресов');
  if (miss) bad('sitemap', miss + ' адресов без файла'); else ok('sitemap', locs.length + ' адресов на месте');
}

const errs = R.filter(r => r.lvl === 'ОШИБКА'), warns = R.filter(r => r.lvl === 'ВНИМАНИЕ');
let md = '# Аудит Месте4ко\n\nОшибок: ' + errs.length + ' · предупреждений: ' + warns.length + ' · мест: ' + PLACES.length + '\n\n';
for (const r of R) md += '- **' + r.lvl + '** · ' + r.t + ' — ' + r.m + '\n';
fs.writeFileSync('audit-report.md', md, 'utf8');
console.log('\n═══ АУДИТ ═══');
R.forEach(r => console.log((r.lvl === 'ОШИБКА' ? '🔴' : r.lvl === 'ВНИМАНИЕ' ? '🟡' : '🟢') + ' ' + r.t + ': ' + r.m));
console.log('\nОшибок: ' + errs.length + ' · предупреждений: ' + warns.length + ' · отчёт: audit-report.md');
