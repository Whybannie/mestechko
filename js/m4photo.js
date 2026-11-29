/* M4PHOTO_V1 · быстрая загрузка фото байтами с CORS, кэш и预热 */
(function(){
if(window.__m4photo)return;window.__m4photo=1;
var cache=new Map(),inflight=new Map(),queue=[],active=0,MAX=4;
function pump(){while(active<MAX&&queue.length){var j=queue.shift();active++;run(j)}}
function run(j){
 var done=function(v){cache.set(j.url,v);j.res(v);active--;pump()};
 var viaImg=function(){var im=new Image();im.crossOrigin='anonymous';
  im.onload=function(){done(im)};im.onerror=function(){done(null)};
  im.src=j.url+(j.url.indexOf('?')>=0?'&':'?')+'m4cors=1'};
 if(!window.fetch||!window.createImageBitmap){viaImg();return}
 fetch(j.url,{mode:'cors',cache:'force-cache'}).then(function(r){if(!r.ok)throw 0;return r.blob()})
  .then(function(b){return createImageBitmap(b)}).then(done).catch(viaImg);
}
window.__m4Photo=function(url){
 if(!url)return Promise.resolve(null);
 if(cache.has(url))return Promise.resolve(cache.get(url));
 if(inflight.has(url))return inflight.get(url);
 var pr=new Promise(function(res){queue.push({url:url,res:res});pump()});
 inflight.set(url,pr);pr.then(function(){inflight.delete(url)});return pr;
};
function find(id){if(typeof PLACES==='undefined')return null;for(var i=0;i<PLACES.length;i++)if(PLACES[i].id===id)return PLACES[i];return null}
function warm(){
 var cards=document.querySelectorAll('.card[data-id]'),n=0;
 for(var i=0;i<cards.length&&n<6;i++){
  var p=find(cards[i].getAttribute('data-id'));
  if(p&&p.photo&&!cache.has(p.photo)){window.__m4Photo(p.photo);n++}
 }
}
if(typeof render==='function'){var _r=render;render=function(){var v=_r.apply(this,arguments);warm();return v}}
warm();setTimeout(warm,600);setInterval(warm,1500);
})();
