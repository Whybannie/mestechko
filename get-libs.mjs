import fs from 'fs';
import path from 'path';
const CANDIDATES = [
  { name: 'brain', file: 'js/vendor/brain.min.js', test: /brain/i, urls: [
    'https://cdn.jsdelivr.net/npm/brain.js@2.0.0-beta.23/dist/brain-browser.min.js',
    'https://cdn.jsdelivr.net/npm/brain.js@1.6.0/browser.min.js',
    'https://unpkg.com/brain.js@1.6.0/browser.min.js' ]},
  { name: 'levenshtein', file: 'js/vendor/levenshtein.js', test: /levenshtein/i, urls: [
    'https://cdn.jsdelivr.net/npm/fast-levenshtein@2.0.6/levenshtein.js',
    'https://unpkg.com/fast-levenshtein@2.0.6/levenshtein.js' ]},
  { name: 'snowball', file: 'js/vendor/snowball.js', test: /stem/i, urls: [
    'https://cdn.jsdelivr.net/npm/snowball-stemmers@1.2.0/dist/snowball-stemmers.min.js',
    'https://cdn.jsdelivr.net/npm/snowball-stemmers@1.2.0/index.js',
    'https://cdn.jsdelivr.net/npm/natural-stemmers@0.0.3/index.js' ]},
  { name: 'sentiment', file: 'js/vendor/sentiment.js', test: /sentiment|afinn/i, urls: [
    'https://cdn.jsdelivr.net/npm/sentiment@5.0.2/build/sentiment.min.js',
    'https://cdn.jsdelivr.net/npm/sentiment@5.0.2/lib/index.js' ]}
];
fs.mkdirSync('js/vendor', { recursive: true });
const got = [];
for (const c of CANDIDATES) {
  let ok = false;
  for (const u of c.urls) {
    try {
      const r = await fetch(u);
      if (!r.ok) { console.log('—', c.name, r.status, u.split('/').pop()); continue; }
      const t = await r.text();
      if (t.length < 400 || !c.test.test(t) || /Couldn't find|Cannot find/.test(t.slice(0, 200))) {
        console.log('—', c.name, 'не то содержимое'); continue;
      }
      let src = t;
      if (/module\.exports\s*=/.test(src) && !/window\./.test(src.slice(-400))) {
        src += `\n;try{window.${c.name}=module.exports}catch(e){}\n`;
      }
      fs.writeFileSync(c.file, src, 'utf8');
      console.log('✓', c.name, '→', c.file, (t.length / 1024).toFixed(0) + ' КБ');
      got.push({ name: c.name, file: c.file });
      ok = true; break;
    } catch (e) { console.log('—', c.name, e.message); }
  }
  if (!ok) console.log('✗', c.name, 'не скачался — пропускаем, сайт работает без него');
}
fs.writeFileSync('js/vendor/libs.json', JSON.stringify(got, null, 2));
console.log('Готово. Подключено библиотек:', got.length);
