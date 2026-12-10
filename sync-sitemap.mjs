import fs from 'fs';
import vm from 'vm';
const ctx = vm.createContext({ window: {}, console, Math, Date, JSON, Set, Object, Array, String, Number });
for (const f of ['js/data.js', 'js/data-night.js']) if (fs.existsSync(f)) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
const PLACES = vm.runInContext('PLACES', ctx) || [];
const BASE = 'https://xn--4-itbavgqri.xn--p1ai';
const NIGHT = new Set(['Бары', 'Клубы', 'Кальянные']);
let sm = fs.readFileSync('sitemap.xml', 'utf8');
const have = new Set([...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]));
const today = new Date().toISOString().slice(0, 10);
let add = '';
for (const p of PLACES) {
  if (p.draft || NIGHT.has(p.cat)) continue;
  const f = 'place/' + p.id + '.html';
  const u = BASE + '/' + f;
  if (!fs.existsSync(f) || have.has(u)) continue;
  add += '  <url><loc>' + u + '</loc><lastmod>' + today + '</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>\n';
}
if (add) { sm = sm.replace('</urlset>', add + '</urlset>'); fs.writeFileSync('sitemap.xml', sm, 'utf8'); }
console.log('Добавлено в sitemap: ' + (add ? add.split('<url>').length - 1 : 0));
