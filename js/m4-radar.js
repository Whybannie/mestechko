/* Месте4ко · РАДАР: мониторинг событий в реальном времени */
window.M4Radar = (function() {
  let cache = null;
  let lastUpdate = 0;
  const CACHE_TTL = 5 * 60 * 1000; // 5 минут
  
  async function load() {
    const now = Date.now();
    if (cache && now - lastUpdate < CACHE_TTL) return cache;
    
    try {
      const response = await fetch('data/radar.json');
      const data = await response.json();
      cache = data;
      lastUpdate = now;
      return data;
    } catch (e) {
      console.error('Radar load error:', e);
      return { events: [], upcoming: 0 };
    }
  }
  
  function formatTime(date) {
    const d = new Date(date);
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }
  
  function getTimeUntil(date) {
    const now = new Date();
    const eventDate = new Date(date);
    const diff = eventDate - now;
    
    if (diff < 0) return 'идёт сейчас';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) return `через ${hours} ч ${minutes} мин`;
    return `через ${minutes} мин`;
  }
  
  async function getUpcoming(hours = 3) {
    const data = await load();
    const now = new Date();
    const cutoff = new Date(now.getTime() + hours * 60 * 60 * 1000);
    
    return data.events.filter(e => {
      const eventDate = new Date(e.startsAt);
      return eventDate <= cutoff;
    });
  }
  
  async function getNow() {
    const data = await load();
    return data.events.filter(e => e.status === 'сейчас');
  }
  
  async function getSoon() {
    const data = await load();
    return data.events.filter(e => e.status === 'скоро');
  }
  
  function formatEvent(event) {
    const time = formatTime(event.startsAt);
    const until = getTimeUntil(event.startsAt);
    const status = event.status === 'сейчас' ? '🔴' : '🟡';
    
    return `${status} <b>${event.title}</b>\n` +
           `📍 ${event.venue}\n` +
           `🕐 ${time} (${until})\n` +
           (event.url ? `🔗 <a href="${event.url}">Подробнее</a>` : '');
  }
  
  async function answer(query) {
    const q = query.toLowerCase();
    
    if (q.includes('сейчас') || q.includes('прямо сейчас')) {
      const events = await getNow();
      if (events.length === 0) {
        return 'Прямо сейчас ничего не идёт. Посмотри, что начнётся в ближайшие часы.';
      }
      return `Сейчас идёт ${events.length} событий:\n\n` +
             events.map(formatEvent).join('\n\n');
    }
    
    if (q.includes('скоро') || q.includes('ближайш')) {
      const events = await getSoon();
      if (events.length === 0) {
        return 'В ближайшие 3 часа ничего не начинается. Посмотри каталог мест.';
      }
      return `Скоро начнётся ${events.length} событий:\n\n` +
             events.map(formatEvent).join('\n\n');
    }
    
    if (q.includes('куда') && (q.includes('сейчас') || q.includes('пойти'))) {
      const now = await getNow();
      const soon = await getSoon();
      const all = [...now, ...soon].slice(0, 5);
      
      if (all.length === 0) {
        return 'В ближайшие 3 часа событий нет. Но есть проверенные места в каталоге — посмотри подборку "Сегодня вечером".';
      }
      
      return `Вот что можно посетить прямо сейчас или в ближайшее время:\n\n` +
             all.map(formatEvent).join('\n\n');
    }
    
    return null;
  }
  
  async function render() {
    const data = await load();
    const now = await getNow();
    const soon = await getSoon();
    
    if (now.length === 0 && soon.length === 0) {
      return '<p class="radar-empty">В ближайшие 3 часа событий нет. Посмотри каталог мест.</p>';
    }
    
    let html = '<div class="radar-list">';
    
    if (now.length > 0) {
      html += '<h3 class="radar-now">🔴 Идёт сейчас</h3>';
      now.forEach(e => {
        html += `<div class="radar-event now">
          <div class="radar-title">${e.title}</div>
          <div class="radar-venue">${e.venue}</div>
          <div class="radar-time">${formatTime(e.startsAt)} · идёт сейчас</div>
          ${e.url ? `<a href="${e.url}" class="radar-link">Подробнее</a>` : ''}
        </div>`;
      });
    }
    
    if (soon.length > 0) {
      html += '<h3 class="radar-soon">🟡 Скоро начнётся</h3>';
      soon.forEach(e => {
        html += `<div class="radar-event soon">
          <div class="radar-title">${e.title}</div>
          <div class="radar-venue">${e.venue}</div>
          <div class="radar-time">${formatTime(e.startsAt)} · ${getTimeUntil(e.startsAt)}</div>
          ${e.url ? `<a href="${e.url}" class="radar-link">Подробнее</a>` : ''}
        </div>`;
      });
    }
    
    html += '</div>';
    html += `<div class="radar-updated">Обновлено: ${new Date(data.updated).toLocaleTimeString('ru-RU')}</div>`;
    
    return html;
  }
  
  return {
    load,
    getUpcoming,
    getNow,
    getSoon,
    answer,
    render,
    formatEvent
  };
})();
