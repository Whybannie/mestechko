/* M4ICO_V3 · значки подборок в стиле родных иконок */
(function(){
if(window.__m4ico3)return;window.__m4ico3=1;
var LINE={
 winter:'M10 3.2v13.6M4.1 6.6l11.8 6.8M15.9 6.6L4.1 13.4|M10 6.4 8.3 4.8M10 6.4l1.7-1.6M10 13.6l-1.7 1.6M10 13.6l1.7 1.6',
 date:'M10 16.4S3.9 12.6 3.9 8.5a3.2 3.2 0 0 1 6.1-1.5 3.2 3.2 0 0 1 6.1 1.5c0 4.1-6.1 7.9-6.1 7.9Z',
 night:'M13.9 12.7A6.4 6.4 0 0 1 7.3 3.1a6.9 6.9 0 1 0 6.6 9.6Z|M15.7 4v2.2M14.6 5.1h2.2',
 kids:'M10 15.8a4.1 4.1 0 0 0 4.1-4.1V9.4a4.1 4.1 0 1 0-8.2 0v2.3a4.1 4.1 0 0 0 4.1 4.1Z|M6.4 5.6a1.7 1.7 0 1 1 2.4 1.6M13.6 5.6a1.7 1.7 0 1 0-2.4 1.6',
 eat:'M6.4 3.4v5.4a1.9 1.9 0 0 0 3.8 0V3.4M8.3 10.7v6|M13.6 3.4c1.6 1.1 2.3 2.7 2.3 4.5 0 1.4-.8 2.4-1.7 2.7v6.1',
 cheap:'M2.9 6.3h14.2v7.4H2.9z|M10 8.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2Z',
 work:'M5 5.4h10v6.2H5z|M3.2 14.6h13.6',
 unusual:'M10 3.4l1.5 4.1 4.1 1.5-4.1 1.5L10 14.6 8.5 10.5 4.4 9l4.1-1.5Z',
 pin:'M10 17s5.2-5.1 5.2-8.7A5.2 5.2 0 1 0 4.8 8.3C4.8 11.9 10 17 10 17Z|M10 6.6a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8Z'};
var SOLID={
 winter:'M5.6 11.9h8.6a2.7 2.7 0 0 0 .3-5.4 3.8 3.8 0 0 0-7.2-1 2.6 2.6 0 0 0-1.7 6.4Z|M7 13.6a1 1 0 1 0 0 2 1 1 0 0 0 0-2ZM10 14.6a1 1 0 1 0 0 2 1 1 0 0 0 0-2ZM13 13.6a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z',
 date:'M10 16.6S3.7 12.7 3.7 8.4a3.4 3.4 0 0 1 6.3-1.7 3.4 3.4 0 0 1 6.3 1.7c0 4.3-6.3 8.2-6.3 8.2Z',
 night:'M14.2 12.9A6.6 6.6 0 0 1 7.1 2.9a7.1 7.1 0 1 0 7.1 10Z',
 pin:'M10 17.2s5.4-5.3 5.4-9A5.4 5.4 0 1 0 4.6 8.2c0 3.7 5.4 9 5.4 9Z|M10 6.4a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z'};
var TINT={winter:'#DDEBF7',date:'#FBE1EC',night:'#E4E6F5',kids:'#FFE7D2',eat:'#DFF0E4',cheap:'#E6F2E8',work:'#E4EAF6',unusual:'#F1E4F5',pin:'#DFF0E4'};
function keyFor(t){t=(t||'').toLowerCase();
 if(/зим|снег|мороз|новогод/.test(t))return'winter';
 if(/свидан|роман|вдво/.test(t))return'date';
 if(/ноч|поздн/.test(t))return'night';
 if(/дет|реб[её]н|малыш/.test(t))return'kids';
 if(/кофе|поесть|еда|голод/.test(t))return'eat';
 if(/деш[её]в|бюджет|2000|1000|500/.test(t))return'cheap';
 if(/работ|ноутбук|уч[её]б|тих/.test(t))return'work';
 if(/необыч|вау|стран/.test(t))return'unusual';
 return'pin'}
function look(){
 var s=document.querySelectorAll('.col .ic svg,.col-feat .ic svg');
 for(var i=0;i<s.length;i++){
  if(!s[i].innerHTML.trim()||s[i].getAttribute('data-m4ico'))continue;
  var pr=s[i].querySelector('path,circle,rect,line')||s[i],cs=getComputedStyle(pr);
  var nf=(cs.fill==='none'||cs.fill==='rgba(0, 0, 0, 0)'),ns=(cs.stroke==='none'||cs.stroke==='rgba(0, 0, 0, 0)');
  return{solid:!(!ns&&nf),fill:cs.fill,stroke:cs.stroke,w:cs.strokeWidth||'1.8',cap:cs.strokeLinecap||'round',join:cs.strokeLinejoin||'round'}}
 return{solid:false,fill:'none',stroke:'#193F3A',w:'1.8',cap:'round',join:'round'}}
var run=false;
function fix(){
 if(run)return;run=true;
 try{
  var st=look(),cards=document.querySelectorAll('.col,.col-feat');
  for(var i=0;i<cards.length;i++){
   var ic=cards[i].querySelector('.ic');if(!ic)continue;
   var svg=ic.querySelector('svg'),emo=ic.querySelector('.colej');
   if(svg&&svg.innerHTML.trim()&&!emo)continue;
   var h=cards[i].querySelector('h3'),k=keyFor(h?h.textContent:'');
   var bg=ic.style.background||'';if(!bg||/undefined/.test(bg))ic.style.background=TINT[k];
   if(emo&&emo.parentNode)emo.parentNode.removeChild(emo);
   if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');ic.appendChild(svg)}
   svg.setAttribute('viewBox','0 0 20 20');svg.setAttribute('data-m4ico',k);
   var d=st.solid?(SOLID[k]||SOLID.pin):LINE[k],ps=d.split('|'),o='';
   for(var j=0;j<ps.length;j++)o+='<path d="'+ps[j]+'" fill="'+(st.solid?st.fill:'none')+'" stroke="'+(st.solid?'none':st.stroke)+'" stroke-width="'+st.w+'" stroke-linecap="'+st.cap+'" stroke-linejoin="'+st.join+'" fill-rule="evenodd"/>';
   svg.innerHTML=o;
  }
 }catch(e){}
 run=false;
}
if(typeof renderCols==='function'){var _r=renderCols;renderCols=function(){var v=_r.apply(this,arguments);fix();return v}}
fix();setTimeout(fix,350);setTimeout(fix,1400);
})();
