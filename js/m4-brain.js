/* Местик Ai · локальная нейросеть: softmax + онлайн-SGD, веса в localStorage */
(function(){
if(window.M4Brain)return;
var D=192;
var LABELS=['none','eat','walk','work','coffee','museum','movie','theater','park','skating'];
var K=LABELS.length, W=null, n=0;
function hash(s){var x=2166136261;for(var i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)}return (x>>>0)%D}
function norm(s){return String(s||'').toLowerCase().replace(/ё/g,'е')}
function feats(t){
 var w=norm(t).split(/[^а-яa-z0-9]+/).filter(Boolean),f=[];
 for(var i=0;i<w.length;i++){f.push(hash(w[i]));if(i+1<w.length)f.push(hash(w[i]+'_'+w[i+1]))}
 return f;
}
function load(){
 try{var o=JSON.parse(localStorage.getItem('m4.brain')||'null');
  if(o&&o.W&&o.W.length===K*D){W=Float32Array.from(o.W);n=o.n||0;return true}}catch(e){}
 return false;
}
function save(){try{localStorage.setItem('m4.brain',JSON.stringify({W:Array.from(W),n:n}))}catch(e){}}
function scores(f){
 var s=new Float32Array(K);
 for(var k=0;k<K;k++){var b=k*D,v=0;for(var i=0;i<f.length;i++)v+=W[b+f[i]];s[k]=v}
 return s;
}
function softmax(s){
 var m=-1e9,k;for(k=0;k<K;k++)if(s[k]>m)m=s[k];
 var sum=0,p=new Float32Array(K);
 for(k=0;k<K;k++){p[k]=Math.exp(s[k]-m);sum+=p[k]}
 for(k=0;k<K;k++)p[k]/=sum;
 return p;
}
function train(t,label,steps,lr){
 var li=LABELS.indexOf(label);if(li<0)return;
 var f=feats(t);steps=steps||1;lr=lr||0.15;
 for(var s=0;s<steps;s++){
  var p=softmax(scores(f));
  for(var k=0;k<K;k++){var g=(p[k]-(k===li?1:0))*lr,b=k*D;
   for(var i=0;i<f.length;i++)W[b+f[i]]-=g}
 }
 n++;
}
var SEED=[
 ['кофе выпить капучино','coffee'],['кофейня рядом','coffee'],['хочу кофе','coffee'],
 ['поесть перекусить ужин','eat'],['кафе ресторан пообедать','eat'],['голодный хочу есть','eat'],['фастфуд бургер','eat'],
 ['погулять прогулка парк','walk'],['прогуляться по набережной','walk'],['сквер погулять','park'],['парк погулять','park'],
 ['поработать с ноутбуком','work'],['коворкинг тихо поработать','work'],['ноутбук поработать','work'],
 ['музей выставка','museum'],['галерея искусство','museum'],['выставку посмотреть','museum'],
 ['кино фильм','movie'],['кинотеатр сеанс','movie'],
 ['театр спектакль','theater'],['в театр сходить','theater'],
 ['каток коньки','skating'],['покататься на коньках','skating'],['каток зимой','skating'],
 ['просто погулять','walk'],['что-нибудь поесть','eat'],['тихо посидеть с ноутбуком','work']
];
function init(){
 if(load())return;
 W=new Float32Array(K*D);n=0;
 for(var e=0;e<4;e++)for(var i=0;i<SEED.length;i++)train(SEED[i][0],SEED[i][1],1,0.2);
 save();
}
init();
window.M4Brain={
 labels:LABELS,
 count:function(){return n},
 guess:function(t){
  var p=softmax(scores(feats(t))),best=0;
  for(var k=1;k<K;k++)if(p[k]>p[best])best=k;
  return (best>0&&p[best]>0.45)?LABELS[best]:null;
 },
 probs:function(t){var p=softmax(scores(feats(t))),o={};for(var k=0;k<K;k++)o[LABELS[k]]=+p[k].toFixed(3);return o},
 learn:function(t,label){if(!label||label==='none')return;train(t,label,2,0.12);save()},
 teach:function(t,label){train(t,label,6,0.2);save();return n},
 export:function(){return JSON.stringify({W:Array.from(W),n:n})},
 import:function(json){
  try{var o=JSON.parse(json);if(o&&o.W&&o.W.length===K*D){W=Float32Array.from(o.W);n=o.n||0;save();return true}}catch(e){}
  return false;
 },
 reset:function(){try{localStorage.removeItem('m4.brain')}catch(e){}W=null;init()}
};
})();
