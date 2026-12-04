/* Месте4ко · русская морфология и разбор намерений для Местика */
window.M4NLP=(function(){
const END=['иями','ями','ами','его','ого','ему','ому','ыми','ими','ией','ей','ой','ий','ый','ая','яя','ое','ее','ые','ие','ть','ти','ла','ло','ли','ет','ут','ют','ат','ят','ешь','ишь','ем','им','ом','ам','ах','ям','ях','ов','ев','ей','ию','ью','ия','ье','а','я','о','е','ы','и','у','ю','ь'];
function norm(s){return String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9\s-]/g,' ').replace(/\s+/g,' ').trim()}
function stem(w){
  if(w.length<4)return w;
  for(var i=0;i<END.length;i++){
    var e=END[i];
    if(w.length-e.length>=3&&w.slice(-e.length)===e)return w.slice(0,-e.length);
  }
  return w;
}
function tokens(s){return norm(s).split(' ').filter(Boolean)}
function stems(s){return tokens(s).map(stem)}
function bag(s){var o={};stems(s).forEach(function(t){o[t]=(o[t]||0)+1});return o}
function sim(a,b){
  var A=bag(a),B=bag(b),inter=0,na=0,nb=0,k;
  for(k in A){na+=A[k]*A[k];if(B[k])inter+=A[k]*B[k]}
  for(k in B)nb+=B[k]*B[k];
  return inter/(Math.sqrt(na)*Math.sqrt(nb)||1);
}
const INTENTS={
  greet:['привет','здравств','хай','даров','салют','ку'],
  howareyou:['как дел','как ты','как жизн','настроен'],
  doing:['чем занят','что дела','чем маеш'],
  talk:['поговор','поболта','побазар','скучн','одиноко'],
  place:['куда пойт','куда сход','подбер','найди мест','посовет'],
  food:['поесть','перекус','голод','кафе','ресторан','ужин','обед','завтрак'],
  coffee:['кофе','кофейн','капучин','латте'],
  walk:['погуля','прогул','парк','сквер','набережн'],
  work:['поработа','ноутбук','коворкинг'],
  culture:['музе','выставк','галере','театр','спектакл','кино','фильм'],
  active:['каток','коньк','спорт','активн','подвига'],
  mood_low:['устал','грустн','плохо','тоскл','выгор','тревож','бесит'],
  mood_high:['кайф','отличн','супер','радост','счастл','ура'],
  story:['расскаж','истор','факт','придума','сгенериру'],
  thanks:['спасиб','благодар','спс'],
  bye:['пока','до встреч','до свидан','споки']
};
function intent(text){
  const s=norm(text),st=stems(text).join(' ');
  let best=null,score=0;
  for(const k in INTENTS){
    let sc=0;
    INTENTS[k].forEach(function(w){
      const ww=stem(w);
      if(s.indexOf(w)>=0)sc+=2;
      else if(st.indexOf(ww)>=0)sc+=1.4;
    });
    if(sc>score){score=sc;best=k}
  }
  return {intent:best,score:score,stems:stems(text),norm:s};
}
function money(text){
  const s=norm(text);
  const m=s.match(/(\d[\d\s]{0,7})\s*(тыс|к|руб|р|₽)?/);
  if(!m)return null;
  let n=parseInt(m[1].replace(/\s/g,''),10);
  if(!isFinite(n))return null;
  if(m[2]==='тыс'||m[2]==='к')n*=1000;
  return n>0&&n<1000000?n:null;
}
return {norm,stem,tokens,stems,sim,intent,money,INTENTS};
})();
