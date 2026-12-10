import fs from 'fs';
import path from 'path';
const BASE = 'https://xn--4-itbavgqri.xn--p1ai';
const files = [];
const push = (f, pr, cf) => { if (fs.existsSync(f)) files.push({ f, pr, cf }); };

push('index.html', '1.0', 'daily');
push('policy.html', '0.3', 'yearly');
push('place/index.html', '0.8', 'weekly');
for (const d of fs.readdirSync('.')) {
  if (!fs.statSync(d).isDirectory() || d === 'node_modules' || d === 'photos' || d === 'fonts' || d === 'site' || d === 'data' || d === 'css' || d === 'js' || d === 'brand' || d.startsWith('.')) continue;
  push(d + '/index.html', '0.9', 'daily');
  const pd = d + '/place';
  if (fs.existsSync(pd)) {
    push(pd + '/index.html', '0.8', 'weekly');
    for (const f of fs.readdirSync(pd)) if (f.endsWith('.html') && f !== 'index.html') push(pd + '/' + f, '0.7', 'monthly');
  }
}
for (const f of fs.readdirSync('place')) if (f.endsWith('.html') && f !== 'index.html') push('place/' + f, '0.7', 'monthly');

const seen = new Set();
let out = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
let n = 0;
for (const { f, pr, cf } of files) {
  const url = BASE + '/' + (f === 'index.html' ? '' : f);
  if (seen.has(url)) continue;
  seen.add(url);
  const mt = fs.statSync(f).mtime.toISOString().slice(0, 10);
  out += '  <url><loc>' + url + '</loc><lastmod>' + mt + '</lastmod><changefreq>' + cf + '</changefreq><priority>' + pr + '</priority></url>\n';
  n++;
}
out += '</urlset>\n';
fs.writeFileSync('sitemap.xml', out, 'utf8');
console.log('sitemap.xml: ' + n + ' уникальных адресов');
