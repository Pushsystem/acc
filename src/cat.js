/* ---------- แมวส้มเพื่อนร่วมงาน (เปิด/ปิดได้ที่ปุ่มบนหัว) ---------- */
(function(){
if(window._pmCat)return;window._pmCat=1;
var KEY='pmCat',on=function(){try{return localStorage.getItem(KEY)!=='0'}catch(e){return true}};
var RM=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
var SVG='<svg viewBox="0 0 120 92" width="78" height="60" aria-hidden="true">'+
 '<ellipse class="ct-sh" cx="58" cy="86" rx="36" ry="4" fill="#000" opacity=".12"/>'+
 '<g class="ct-tail"><path d="M28 56 C10 52 6 34 14 22" fill="none" stroke="#F08A2C" stroke-width="9" stroke-linecap="round"/><path d="M14 22 L12 17" stroke="#D96F14" stroke-width="9" stroke-linecap="round"/></g>'+
 '<g class="ct-l ct-l1"><rect x="32" y="62" width="10" height="22" rx="5" fill="#E9801F"/></g>'+
 '<g class="ct-l ct-l2"><rect x="70" y="62" width="10" height="22" rx="5" fill="#E9801F"/></g>'+
 '<ellipse cx="56" cy="56" rx="32" ry="19" fill="#F7A043"/>'+
 '<path d="M44 40 q3 8 0 16 M54 38 q3 9 0 18 M64 39 q3 8 0 16" stroke="#E07B22" stroke-width="3.5" fill="none" stroke-linecap="round"/>'+
 '<ellipse cx="62" cy="64" rx="18" ry="8" fill="#FFE3C2"/>'+
 '<g class="ct-l ct-l3"><rect x="40" y="64" width="10" height="21" rx="5" fill="#F7A043"/><ellipse cx="45" cy="84" rx="6" ry="3.2" fill="#FFF1E0"/></g>'+
 '<g class="ct-l ct-l4"><rect x="78" y="63" width="10" height="22" rx="5" fill="#F7A043"/><ellipse cx="83" cy="84" rx="6" ry="3.2" fill="#FFF1E0"/></g>'+
 '<g class="ct-head">'+
  '<path d="M76 24 L80 4 L93 17 Z" fill="#F7A043"/><path d="M79 19 L81 9 L88 16 Z" fill="#FFB8B8"/>'+
  '<path d="M100 17 L112 5 L113 26 Z" fill="#F7A043"/><path d="M104 18 L110 11 L110 22 Z" fill="#FFB8B8"/>'+
  '<circle cx="95" cy="36" r="21" fill="#F7A043"/>'+
  '<path d="M88 17 q3 5 1 9 M96 15 q2 5 0 9" stroke="#E07B22" stroke-width="3" fill="none" stroke-linecap="round"/>'+
  '<ellipse cx="97" cy="44" rx="13" ry="9" fill="#FFE3C2"/>'+
  '<g class="ct-eye"><ellipse cx="88" cy="34" rx="3.6" ry="4.6" fill="#2B2420"/><ellipse cx="105" cy="34" rx="3.6" ry="4.6" fill="#2B2420"/><circle cx="89.3" cy="32.4" r="1.4" fill="#fff"/><circle cx="106.3" cy="32.4" r="1.4" fill="#fff"/></g>'+
  '<ellipse cx="83" cy="42" rx="4" ry="2.4" fill="#FF8F8F" opacity=".55"/><ellipse cx="111" cy="42" rx="4" ry="2.4" fill="#FF8F8F" opacity=".55"/>'+
  '<path d="M95 40 l3 0 l-1.5 2 z" fill="#E0566B"/><path d="M93 44 q2.5 2.5 3.5 0 q1 2.5 3.5 0" stroke="#7A3B1E" stroke-width="1.4" fill="none" stroke-linecap="round"/>'+
  '<path d="M79 41 h-10 M79 44 l-9 3 M113 41 h10 M113 44 l9 3" stroke="#C9762E" stroke-width="1" stroke-linecap="round" opacity=".7"/>'+
 '</g></svg>';
var css='#pmCat{position:fixed;left:0;top:0;z-index:15;pointer-events:none;will-change:transform}#pmCat .ct-b{pointer-events:auto;cursor:pointer;display:block;transform-origin:50% 100%}'+
 '#pmCat.flip .ct-b{transform:scaleX(-1)}#pmCat .ct-tail{transform-origin:28px 56px;animation:ctTail 1.6s ease-in-out infinite}'+
 '#pmCat .ct-l{transform-box:fill-box;transform-origin:50% 0}#pmCat.walk .ct-l1,#pmCat.walk .ct-l4{animation:ctLeg .32s ease-in-out infinite}#pmCat.walk .ct-l2,#pmCat.walk .ct-l3{animation:ctLeg .32s ease-in-out infinite reverse}'+
 '#pmCat.walk .ct-b{animation:ctBob .32s ease-in-out infinite}#pmCat.run .ct-l1,#pmCat.run .ct-l4,#pmCat.run .ct-l2,#pmCat.run .ct-l3{animation-duration:.2s}#pmCat.run .ct-tail{animation-duration:.5s}'+
 '#pmCat .ct-head{transform-box:fill-box;transform-origin:30% 80%}#pmCat.sit .ct-head{animation:ctHead 3.4s ease-in-out infinite}#pmCat .ct-eye{transform-box:fill-box;transform-origin:center;animation:ctBlink 4.2s infinite}'+
 '#pmCat.play .ct-b{animation:ctJump .55s cubic-bezier(.3,1.6,.5,1)}'+
 '#pmCat .ct-bub{position:absolute;bottom:64px;left:50%;transform:translateX(-50%);background:var(--card,#fff);color:var(--ink,#222);border:1px solid var(--line,#e5e7eb);border-radius:14px;padding:7px 11px;font-size:12.5px;line-height:1.35;white-space:nowrap;max-width:280px;overflow:hidden;text-overflow:ellipsis;box-shadow:0 8px 22px rgba(30,60,120,.16);pointer-events:auto;cursor:pointer;opacity:0;transition:opacity .25s;font-family:inherit}'+
 '#pmCat .ct-bub:after{content:"";position:absolute;bottom:-6px;left:50%;margin-left:-6px;border:6px solid transparent;border-top-color:var(--card,#fff);border-bottom:0}#pmCat .ct-bub.on{opacity:1}'+
 '#pmCat .ct-h{position:absolute;left:30px;top:0;font-size:16px;color:#ff5c8a;animation:ctHeart 1s ease-out forwards;pointer-events:none}'+
 '@keyframes ctTail{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(10deg)}}@keyframes ctLeg{0%,100%{transform:rotate(-22deg)}50%{transform:rotate(22deg)}}@keyframes ctBob{0%,100%{translate:0 0}50%{translate:0 -2px}}'+
 '@keyframes ctHead{0%,70%,100%{transform:rotate(0)}80%{transform:rotate(-8deg)}90%{transform:rotate(5deg)}}@keyframes ctBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}'+
 '@keyframes ctJump{0%{translate:0 0}40%{translate:0 -26px}100%{translate:0 0}}@keyframes ctHeart{from{opacity:1;transform:translateY(0) scale(.6)}to{opacity:0;transform:translateY(-40px) scale(1.3)}}'+
 '@media (prefers-reduced-motion: reduce){#pmCat *{animation:none!important}}'+
 '.pm-catbtn{font-size:18px;line-height:1}.pm-catbtn.off{opacity:.45;filter:grayscale(1)}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

var curRow=null,el=null,bub=null,x=-80,y=300,tx=0,ty=0,face=1,mode='enter',modeT=0,mx=-1,my=-1,lastMove=0,msgI=0,msgT=0,sitT=0,raf=0,lastView='',bubTxt='',vel=0;
function make(){el=document.createElement('div');el.id='pmCat';el.innerHTML='<div class="ct-bub" role="status"></div><div class="ct-b" title="เล่นกับแมว (คลิก)">'+SVG+'</div>';document.body.appendChild(el);
  bub=el.querySelector('.ct-bub');el.querySelector('.ct-b').addEventListener('click',play);bub.addEventListener('click',function(){if(curRow&&document.body.contains(curRow))curRow.click()})}
function play(){el.classList.remove('play');void el.offsetWidth;el.classList.add('play');var h=document.createElement('span');h.className='ct-h';h.textContent='♥';el.appendChild(h);setTimeout(function(){h.remove()},1000);
  say(['เมี๊ยว~ ♪','เล่นกันต่อไหม?','จับไม่ได้หรอก~','ขอขนมหน่อยสิ','งื้ด ๆ'][Math.floor(Math.random()*5)],2200);mode='chase';modeT=now()+6000}
function now(){return Date.now()}
function say(t,ms,keep){if(!bub)return;if(!keep)curRow=null;bub.style.cursor=keep?'pointer':'default';bubTxt=t;bub.textContent=t;bub.classList.add('on');msgT=now()+(ms||3000)}
function sideR(){var s=document.querySelector('.side');if(!s)return 0;var r=s.getBoundingClientRect();return r.right>0?r.right:0}
function taskRows(){return [].slice.call(document.querySelectorAll('.hl-tk>div'))}
function homeAnchor(){if(typeof VIEW!=='undefined'&&VIEW!=='home')return null;var c=document.querySelector('.hl-tk')||document.querySelector('.hl-none');if(!c){var h2=[].filter.call(document.querySelectorAll('h2'),function(e){return e.textContent.indexOf('งานของคุณวันนี้')>=0})[0];c=h2&&h2.nextElementSibling}if(!c)return null;var r=c.getBoundingClientRect();if(r.bottom<60||r.top>innerHeight-40)return null;
  return {x:r.right-240,y:r.top+Math.min(r.height,110)/2+10}}
function taskMsg(){var R=taskRows();if(!R.length)return document.querySelector('.hl-none')?'วันนี้ไม่มีงานค้าง เย้! 🎉':'';var r=R[msgI%R.length];msgI++;curRow=r;
  var b=r.querySelector('b'),s=r.querySelector('.small');return (msgI%2?'เมี๊ยว! ':'อย่าลืมนะ~ ')+(b?b.textContent:'')+(s?' · '+s.textContent:'')}
function pick(){var L=sideR()+40;tx=L+Math.random()*(innerWidth-L-120);ty=140+Math.random()*(innerHeight-240)}
function step(){raf=requestAnimationFrame(step);if(!el||document.hidden)return;var t=now(),view=typeof VIEW!=='undefined'?VIEW:'';
  if(view!==lastView){lastView=view;enter()}
  var a=homeAnchor(),dx,dy,sp=0;
  if(msgT&&t>msgT){bub.classList.remove('on');msgT=0}
  if(mode==='enter'){tx=mx>0?mx-30:sideR()+160;ty=my>0?my-30:Math.min(innerHeight-120,420);sp=7;if(Math.hypot(tx-x,ty-y)<20){mode=a?'home':'roam';modeT=t+3000}}
  else if(mode==='chase'){tx=mx-30;ty=my-55;sp=6.5;if(t>modeT)mode=a?'home':'roam'}
  else if(mode==='home'){if(!a){mode='roam'}else{tx=a.x;ty=a.y-30;sp=3.2;if(t-lastMove<600&&Math.hypot(mx-x-40,my-y-30)<130){mode='chase';modeT=t+3500;say('อยากเล่นด้วย~ 🐾',1800)}
      if(Math.hypot(tx-x,ty-y)<6&&!msgT&&t>sitT){var m=taskMsg();if(m)say(m,4200,!!curRow);sitT=t+6500}}}
  else{ // roam: ซน ๆ เดินมั่ว / วิ่งตามเมาส์
    if(a){mode='home'}else{if(t-lastMove<1500&&mx>0){tx=mx-30;ty=my-55;sp=4.5}else{if(t>modeT||Math.hypot(tx-x,ty-y)<8){if(Math.random()<.35){tx=x;ty=y;modeT=t+2500+Math.random()*2500;if(Math.random()<.5)say(['เมี๊ยว~','หาวว~ 😪','มีอะไรให้ช่วยไหม?','เดินเล่นแป๊บนึง','🐟?'][Math.floor(Math.random()*5)],2000)}else{pick();modeT=t+6000}}sp=2.4}}}
  if(RM.matches){if(a){x=a.x;y=a.y-30}else{x=innerWidth-140;y=innerHeight-110}sp=0}
  dx=tx-x;dy=ty-y;var d=Math.hypot(dx,dy);vel=0;
  if(sp&&d>3){var k=Math.min(sp,d);x+=dx/d*k;y+=dy/d*k;vel=k;if(Math.abs(dx)>4)face=dx>=0?1:-1}
  x=Math.max(-90,Math.min(innerWidth-80,x));y=Math.max(70,Math.min(innerHeight-70,y));
  el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
  el.classList.toggle('flip',face<0);el.classList.toggle('walk',vel>.5);el.classList.toggle('run',vel>4);el.classList.toggle('sit',vel<=.5)}
function enter(){x=sideR()-60;y=Math.min(innerHeight-140,Math.max(160,my>0?my:360));face=1;mode='enter';if(el)el.style.transform='translate('+x+'px,'+y+'px)'}
document.addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY;lastMove=now()},{passive:true});
function start(){if(el)return;make();enter();if(!raf)raf=requestAnimationFrame(step)}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;if(el){el.remove();el=null;bub=null}}
window.pmCatToggle=function(){var v=!on();try{localStorage.setItem(KEY,v?'1':'0')}catch(e){}v?start():stop();btn()};
function btn(){var th=document.querySelector('.pg-theme[onclick="pmTheme()"]');if(!th)return;var b=document.getElementById('pmCatBtn');
  if(!b){b=document.createElement('button');b.id='pmCatBtn';b.type='button';b.className='pg-theme pm-catbtn';b.onclick=pmCatToggle;th.parentNode.insertBefore(b,th)}
  var o=on();b.textContent='🐱';b.classList.toggle('off',!o);b.title=o?'ปิดแมว':'เปิดแมว';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',o?'true':'false')}
new MutationObserver(function(){if(!document.getElementById('pmCatBtn'))btn()}).observe(document.body,{childList:true,subtree:true});
function boot(){btn();if(on()&&typeof ROLE!=='undefined'&&ROLE)start();else setTimeout(boot,800)}
boot();
})();
