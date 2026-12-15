/* Месте4ко · РАДАР: пока только проверка доступности источников. События не выдумываем. */
import fs from 'fs';

const SOURCES = [
  { name: 'НОВАТ', url: 'https://novat.ru/afisha/' },
  { name: 'Красный факел', url: 'https://red-torch.ru/afisha/' },
  { name: 'Глобус', url: 'https://globus-nsk.ru/afisha/' },
  { name: 'Яндекс Афиша', url: 'https://afisha.yandex.ru/novosibirsk' },
  { name: 'Афиша.ру', url: 'https://www.afisha.ru/novosibirsk/' },
  { name: 'Кассир', url: 'https://novosibirsk.kassir.ru/' }
];

async function probe(s) {
  const t0 = Date.now();
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 20000);
  try {
    const r = await fetch(s.url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Meste4koRadar/1.0)', 'Accept-Language': 'ru' },
      signal: c.signal, redirect: 'follow'
    });
    clearTimeout(t);
    const html = await r.text();
    const marks = (html.match(/афиш|спектакл|сеанс|билет|расписан/gi) || []).length;
    return {
      name: s.name, url: s.url, code: r.status, ms: Date.now() - t0,
      bytes: html.length, markers: marks,
      note: r.ok ? (marks > 5 ? 'разметка похожа на афишу, парсер не настроен' : 'страница есть, признаков афиши мало') : 'источник не отдал страницу'
    };
  } catch (e) {
    clearTimeout(t);
    return { name: s.name, url: s.url, code: 0, ms: Date.now() - t0, bytes: 0, markers: 0, note: 'ошибка: ' + e.message.slice(0, 60) };
  }
}

const results = [];
for (const s of SOURCES) { results.push(await probe(s)); await new Promise(r => setTimeout(r, 700)); }

const alive = results.filter(r => r.code === 200).length;
const data = {
  updated: new Date().toISOString(),
  mode: 'probe',
  status: alive ? 'источники доступны, парсер в настройке' : 'источники недоступны',
  sources_total: results.length,
  sources_alive: alive,
  total: 0, upcoming: 0,
  events: [],
  sources: results
};
fs.mkdirSync('data', { recursive: true });
fs.writeFileSync('data/radar.json', JSON.stringify(data, null, 2), 'utf8');
console.log('\n═══ РАДАР · проверка источников ═══');
results.forEach(r => console.log((r.code === 200 ? '🟢' : '🔴') + ' ' + r.name + ' · ' + r.code + ' · ' + r.ms + ' мс · признаков афиши: ' + r.markers + ' — ' + r.note));
console.log('\nЖивых: ' + alive + '/' + results.length + ' · событий: 0 (парсер ещё не настроен)');
