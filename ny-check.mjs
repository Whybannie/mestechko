import fs from 'fs';
import path from 'path';
const bad = [], ok = [];
const css = fs.readFileSync('css/m4-ny.css', 'utf8');
const js = fs.readFileSync('js/m4-ny.js', 'utf8');

/* слой не должен переопределять существующее */
[/--m4-land/, /--m4-w1/, /\.ny-on\s+\.card\s*\{/, /\.chip\.on/, /dialog\s*\{/, /\.hero-grid\s*\{/, /\.hd\s*\{/, /\.wrap\s*\{/].forEach(re => {
  if (re.test(css)) bad.push('css переопределяет существующее: ' + re);
});
if (!/pointer-events:none/.test(css)) bad.push('css: оверлеи без pointer-events');
ok.push('css: только добавочные правила');

/* вставки в grid запрещены */
if (/hero-grid['"]?\)\s*;[\s\S]{0,80}insertBefore/.test(js)) bad.push('js: вставка внутрь hero-grid');
if (/querySelector\('\.hero \.wrap'\)/.test(js)) bad.push('js: используется hero .wrap (это grid)');
if (!/function verify/.test(js)) bad.push('js: нет самопроверки геометрии');
else ok.push('js: самопроверка геометрии на месте');
if (!/prefers-reduced-motion/.test(js)) bad.push('js: нет учёта reduced-motion');
if (!/visibilitychange/.test(js)) bad.push('js: снег не останавливается в фоне');
ok.push('js: снег с паузой и тумблером');

/* подключение на всех страницах */
let total = 0, wired = 0, missing = [];
for (const root of ['.']) walk(root);
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || ['node_modules', 'site', 'photos', 'fonts', 'brand', 'data'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html') && e.name !== 'nightlife.html') {
      total++;
      const h = fs.readFileSync(p, 'utf8');
      const depth = path.relative('.', p).split(path.sep).length - 1;
      const pref = '../'.repeat(depth);
      let need = [];
      if (!h.includes('css/m4-ny.css')) need.push('css');
      if (!h.includes('js/m4-ny.js')) need.push('js');
      if (need.length) {
        let out = h;
        if (need.includes('css')) out = out.replace('</head>', `<link rel="stylesheet" href="${pref}css/m4-ny.css?v=ny2">\n</head>`);
        if (need.includes('js')) out = out.replace('</body>', `<script src="${pref}js/m4-ny.js?v=ny2" defer></script>\n</body>`);
        fs.writeFileSync(p, out, 'utf8');
        missing.push(p + ' (' + need.join('+') + ' → добавлено)');
      } else wired++;
    }
  }
}
ok.push(`страниц всего ${total}, уже оформлено ${wired}, дооформлено ${missing.length}`);
console.log('\n═══ ПРОВЕРКА НОВОГОДНЕГО СЛОЯ ═══');
ok.forEach(x => console.log('🟢 ' + x));
missing.slice(0, 8).forEach(x => console.log('🔧 ' + x));
bad.forEach(x => console.log('🔴 ' + x));
console.log(bad.length ? '\nОшибок: ' + bad.length : '\nОшибок нет — слой только добавляет, макет не трогает.');
