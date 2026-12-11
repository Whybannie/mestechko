import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const BASE_CSS = ['css/base.css', 'css/layout.css', 'css/components.css', 'css/variants.css'];
const problems = [], fixed = [], info = [];

function git(args) {
  try { execSync('git ' + args, { stdio: 'pipe' }); return true; } catch { return false; }
}
function restore(p) {
  if (git('checkout HEAD -- "' + p + '"')) return 'HEAD';
  if (git('checkout origin/main -- "' + p + '"')) return 'origin/main';
  return null;
}

/* 1. файлы стилей на диске */
for (const f of BASE_CSS.concat(['css/m4-ny.css', 'css/m4-assistant.css', 'css/m4-krug.css', 'css/m4-skills.css'])) {
  const exists = fs.existsSync(f);
  const size = exists ? fs.statSync(f).size : 0;
  if (!exists || size < 200) {
    const from = restore(f);
    if (from && fs.existsSync(f) && fs.statSync(f).size > 200) fixed.push(f + ' восстановлен из ' + from + ' (' + fs.statSync(f).size + ' байт)');
    else problems.push(f + ' отсутствует или пуст, в git тоже нет');
  } else info.push(f + ' · ' + size + ' байт');
}

/* 2. ссылки в head каждой главной страницы */
const pages = ['index.html'].concat(
  fs.readdirSync('.', { withFileTypes: true })
    .filter(e => e.isDirectory() && !e.name.startsWith('.') && !['node_modules', 'css', 'js', 'place', 'photos', 'fonts', 'brand', 'data', 'site'].includes(e.name))
    .map(e => e.name + '/index.html')
    .filter(p => fs.existsSync(p))
);

for (const p of pages) {
  let h = fs.readFileSync(p, 'utf8');
  const pref = p.includes('/') ? '../' : '';
  const headOpen = (h.match(/<head[ >]/g) || []).length;
  const headClose = (h.match(/<\/head>/g) || []).length;
  if (headOpen !== 1 || headClose !== 1) problems.push(p + ': head повреждён (open ' + headOpen + ', close ' + headClose + ')');
  const broken = h.match(/<link[^>]*$/gm);
  if (broken) problems.push(p + ': незакрытый <link> в конце строки');

  let added = [];
  for (const f of BASE_CSS) {
    if (h.includes(pref + f) || h.includes(f)) continue;
    const tag = '<link rel="stylesheet" href="' + pref + f + '">';
    const anchor = h.indexOf('<link rel="stylesheet"');
    if (anchor >= 0) h = h.slice(0, anchor) + tag + '\n' + h.slice(anchor);
    else h = h.replace('</head>', tag + '\n</head>');
    added.push(f);
  }
  if (added.length) { fs.writeFileSync(p, h, 'utf8'); fixed.push(p + ': возвращены ссылки ' + added.join(', ')); }

  /* все локальные ассеты страницы существуют? */
  const dir = path.dirname(p);
  for (const m of h.matchAll(/(?:src|href)="((?!https?:|#|mailto:|data:|\/\/)[^"?]+)(?:\?[^"]*)?"/g)) {
    const ref = m[1];
    // Ignore href fragments assembled dynamically in JavaScript.
    if (/[+'`$]/.test(ref) || /\bnavHref\b/.test(ref)) continue;
    const target = path.join(dir, ref.split('#', 1)[0]);
    if (!fs.existsSync(target)) problems.push(p + ' → нет файла ' + m[1]);
  }
}

console.log('\n═══ АССЕТЫ ═══');
info.forEach(x => console.log('🟢 ' + x));
fixed.forEach(x => console.log('🔧 ' + x));
problems.forEach(x => console.log('🔴 ' + x));
console.log('\nПроблем: ' + problems.length + ' · исправлено: ' + fixed.length);
if (problems.length) console.log('Пришли этот вывод — по нему видно точную причину.');
