/* ---------- แมวส้มเพื่อนร่วมงาน (เปิด/ปิดได้ที่ปุ่ม 🐱 บนหัว) ----------
   เดินเล่นไปทั่ว: เดิน/วิ่งบนขอบกล่อง กระโดดข้ามกล่อง ปีนข้างกล่อง แอบมองหลังกล่อง นั่ง นอน
   จุดพัก/นอน = ข้างกล่อง "งานของคุณวันนี้" (หน้าแรก) และบอกงานวันนี้เป็นระยะ */
(function(){
if(window._pmCat)return;window._pmCat=1;
var KEY='pmCat',on=function(){try{return localStorage.getItem(KEY)!=='0'}catch(e){return true}};
var RM=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
var O='#F6A55B',O2='#E8873A',CR='#FFF6E8',PK='#F7A9A0',EY='#3B1F14';
/* ท่านั่งหน้าตรง (สไตล์ตามภาพตัวอย่าง วาดใหม่เอง) */
var FRONT='<g class="pf">'+
 '<g class="ct-tail"><path d="M66 90 C84 92 90 80 88 68" fill="none" stroke="'+O+'" stroke-width="8" stroke-linecap="round"/><path d="M88 70 L88 66" stroke="'+CR+'" stroke-width="8" stroke-linecap="round"/><path d="M76 89 l3 -5 M83 84 l4 -3" stroke="'+O2+'" stroke-width="2.4" stroke-linecap="round"/></g>'+
 '<ellipse cx="50" cy="76" rx="21" ry="20" fill="'+O+'"/><ellipse cx="50" cy="77" rx="11" ry="17" fill="'+CR+'"/>'+
 '<path d="M33 74 q4 2 3 7 M67 74 q-4 2 -3 7" stroke="'+O2+'" stroke-width="2.4" fill="none" stroke-linecap="round"/>'+
 '<rect x="36" y="80" width="11" height="15" rx="5.5" fill="'+O+'"/><rect x="53" y="80" width="11" height="15" rx="5.5" fill="'+O+'"/>'+
 '<ellipse class="ct-paw" cx="41.5" cy="95" rx="7" ry="4.4" fill="'+CR+'"/><ellipse cx="58.5" cy="95" rx="7" ry="4.4" fill="'+CR+'"/>'+
 '<path d="M39 95 v2.5 M44 95 v2.5 M56 95 v2.5 M61 95 v2.5" stroke="#E9D4BC" stroke-width="1"/>'+
 '<g class="ct-head">'+
  '<path d="M20 34 L22 6 L44 20 Z" fill="'+O+'"/><path d="M24 28 L25 12 L38 21 Z" fill="'+PK+'"/>'+
  '<path d="M80 34 L78 6 L56 20 Z" fill="'+O+'"/><path d="M76 28 L75 12 L62 21 Z" fill="'+PK+'"/>'+
  '<ellipse cx="50" cy="40" rx="31" ry="27" fill="'+O+'"/>'+
  '<path d="M50 16 C45 26 40 34 30 46 C30 60 40 66 50 66 C60 66 70 60 70 46 C60 34 55 26 50 16 Z" fill="'+CR+'"/>'+
  '<path d="M42 17 l2 5 M58 17 l-2 5 M50 13 v4" stroke="'+O2+'" stroke-width="2.4" stroke-linecap="round"/>'+
  '<path d="M21 42 q6 1 9 4 M79 42 q-6 1 -9 4" stroke="'+O2+'" stroke-width="2.4" fill="none" stroke-linecap="round"/>'+
  '<g class="ct-eo"><ellipse cx="38" cy="41" rx="5.6" ry="6.2" fill="'+EY+'"/><ellipse cx="62" cy="41" rx="5.6" ry="6.2" fill="'+EY+'"/><circle cx="39.8" cy="38.6" r="2" fill="#fff"/><circle cx="63.8" cy="38.6" r="2" fill="#fff"/><circle cx="36.6" cy="43.6" r=".9" fill="#fff"/><circle cx="60.6" cy="43.6" r=".9" fill="#fff"/></g>'+
  '<g class="ct-ec"><path d="M32.5 42 q5.5 4 11 0 M56.5 42 q5.5 4 11 0" stroke="'+EY+'" stroke-width="2" fill="none" stroke-linecap="round"/></g>'+
  '<ellipse cx="30" cy="51" rx="4.5" ry="2.6" fill="'+PK+'" opacity=".55"/><ellipse cx="70" cy="51" rx="4.5" ry="2.6" fill="'+PK+'" opacity=".55"/>'+
  '<path d="M47.6 48.5 h4.8 l-2.4 2.8 z" fill="#E98A86"/><path d="M44.5 53 q2.8 3 5.5 0 q2.7 3 5.5 0" stroke="#A4532E" stroke-width="1.5" fill="none" stroke-linecap="round"/>'+
  '<path d="M25 47 l-9 -1 M25 50 l-9 2 M75 47 l9 -1 M75 50 l9 2" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".9"/>'+
 '</g></g>';
/* ท่าด้านข้าง (เดิน/วิ่ง/กระโดด/ปีน) หันขวา */
var SIDE='<g class="ps">'+
 '<g class="ct-tail2"><path d="M24 72 C10 70 6 56 12 46" fill="none" stroke="'+O+'" stroke-width="7" stroke-linecap="round"/><path d="M12 48 L13 44" stroke="'+CR+'" stroke-width="7" stroke-linecap="round"/></g>'+
 '<g class="lg lb1"><rect x="25" y="76" width="9" height="17" rx="4.5" fill="'+O2+'"/></g><g class="lg lf1"><rect x="54" y="76" width="9" height="17" rx="4.5" fill="'+O2+'"/></g>'+
 '<ellipse cx="44" cy="74" rx="24" ry="14" fill="'+O+'"/><ellipse cx="48" cy="80" rx="15" ry="7" fill="'+CR+'"/>'+
 '<path d="M32 62 q2 6 0 11 M41 61 q2 6 0 12" stroke="'+O2+'" stroke-width="2.6" fill="none" stroke-linecap="round"/>'+
 '<g class="lg lb2"><rect x="30" y="77" width="9" height="17" rx="4.5" fill="'+O+'"/><ellipse cx="34.5" cy="94" rx="5.6" ry="3.4" fill="'+CR+'"/></g>'+
 '<g class="lg lf2"><rect x="59" y="77" width="9" height="17" rx="4.5" fill="'+O+'"/><ellipse cx="63.5" cy="94" rx="5.6" ry="3.4" fill="'+CR+'"/></g>'+
 '<g class="ct-head2">'+
  '<path d="M58 34 L60 10 L76 24 Z" fill="'+O+'"/><path d="M61 29 L62 16 L71 24 Z" fill="'+PK+'"/>'+
  '<path d="M86 30 L94 9 L97 33 Z" fill="'+O2+'"/>'+
  '<ellipse cx="76" cy="48" rx="23" ry="21" fill="'+O+'"/>'+
  '<ellipse cx="88" cy="57" rx="12" ry="9" fill="'+CR+'"/><path d="M70 34 l3 5 M77 31 l2 5" stroke="'+O2+'" stroke-width="2.4" stroke-linecap="round"/>'+
  '<g class="ct-eo"><ellipse cx="82" cy="47" rx="4.8" ry="5.6" fill="'+EY+'"/><circle cx="83.6" cy="44.8" r="1.8" fill="#fff"/></g>'+
  '<g class="ct-ec"><path d="M77 48 q5 3.5 10 0" stroke="'+EY+'" stroke-width="2" fill="none" stroke-linecap="round"/></g>'+
  '<ellipse cx="78" cy="56" rx="4" ry="2.3" fill="'+PK+'" opacity=".55"/>'+
  '<path d="M96 51 l2.6 1.4 l-2.6 1.6 z" fill="#E98A86"/><path d="M91 57 q2.5 2.5 4.5 0" stroke="#A4532E" stroke-width="1.4" fill="none" stroke-linecap="round"/>'+
  '<path d="M90 54 l10 -2 M90 56 l10 2" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".9"/>'+
 '</g></g>';
var css='#pmCat{position:fixed;left:0;top:0;width:76px;height:76px;z-index:15;pointer-events:none;will-change:transform}'+
 '#pmCat .ct-b{position:absolute;inset:0;pointer-events:auto;cursor:pointer;transform-origin:50% 100%}#pmCat svg{width:100%;height:100%;overflow:visible;display:block}'+
 '#pmCat .ps,#pmCat .ct-ec,#pmCat .ct-z{display:none}#pmCat.side .ps{display:inline}#pmCat.side .pf{display:none}#pmCat.sleep .ct-ec{display:inline}#pmCat.sleep .ct-eo{display:none}#pmCat.sleep .ct-z{display:block}'+
 '#pmCat.flip .ct-b{transform:scaleX(-1)}#pmCat.climb .ct-b{transform:rotate(-90deg)}#pmCat.climb.flip .ct-b{transform:scaleX(-1) rotate(-90deg)}'+
 '#pmCat.peek .ct-b{clip-path:inset(0 0 46% 0)}'+
 '#pmCat .ct-tail{transform-origin:66px 90px;animation:ctTail 2.2s ease-in-out infinite}#pmCat .ct-tail2{transform-origin:24px 72px;animation:ctTail 1s ease-in-out infinite}'+
 '#pmCat .lg{transform-box:fill-box;transform-origin:50% 10%}#pmCat.walk .lf1,#pmCat.walk .lb2{animation:ctLeg .36s ease-in-out infinite}#pmCat.walk .lf2,#pmCat.walk .lb1{animation:ctLeg .36s ease-in-out infinite reverse}'+
 '#pmCat.run .lf1,#pmCat.run .lb2,#pmCat.run .lf2,#pmCat.run .lb1{animation-duration:.2s}#pmCat.walk .ps,#pmCat.climb .ps{animation:ctBob .36s ease-in-out infinite}'+
 '#pmCat.jump .lf1,#pmCat.jump .lf2{transform:rotate(-55deg)}#pmCat.jump .lb1,#pmCat.jump .lb2{transform:rotate(50deg)}#pmCat.climb .lf1,#pmCat.climb .lb2{animation:ctLeg .3s ease-in-out infinite}#pmCat.climb .lf2,#pmCat.climb .lb1{animation:ctLeg .3s ease-in-out infinite reverse}'+
 '#pmCat .ct-head{transform-box:fill-box;transform-origin:50% 90%}#pmCat.sit .ct-head{animation:ctHead 4s ease-in-out infinite}#pmCat.sleep .ct-head{transform:rotate(-12deg) translateY(4px)}#pmCat.sleep .pf{animation:ctBreath 2.6s ease-in-out infinite;transform-origin:50% 100%}'+
 '#pmCat .ct-eo{transform-box:fill-box;transform-origin:center;animation:ctBlink 4.4s infinite}#pmCat.play .ct-b{animation:ctJump .55s cubic-bezier(.3,1.6,.5,1)}'+
 '#pmCat .ct-z{position:absolute;right:-6px;top:-8px;font:700 13px/1 sans-serif;color:#7c8db5;pointer-events:none}#pmCat .ct-z i{display:inline-block;font-style:normal;animation:ctZ 2.4s ease-in-out infinite}#pmCat .ct-z i:nth-child(2){animation-delay:.8s;font-size:10px}#pmCat .ct-z i:nth-child(3){animation-delay:1.6s;font-size:8px}'+
 '#pmCat .ct-bub{position:absolute;bottom:80px;left:50%;transform:translateX(-50%);background:var(--card,#fff);color:var(--ink,#222);border:1px solid var(--line,#e5e7eb);border-radius:14px;padding:7px 11px;font-size:12.5px;line-height:1.35;white-space:nowrap;max-width:300px;overflow:hidden;text-overflow:ellipsis;box-shadow:0 8px 22px rgba(30,60,120,.16);pointer-events:auto;opacity:0;transition:opacity .25s}'+
 '#pmCat .ct-bub:after{content:"";position:absolute;bottom:-6px;left:50%;margin-left:-6px;border:6px solid transparent;border-top-color:var(--card,#fff);border-bottom:0}#pmCat .ct-bub.on{opacity:1}'+
 '#pmCat .ct-h{position:absolute;left:30px;top:0;font-size:16px;color:#ff5c8a;animation:ctHeart 1s ease-out forwards;pointer-events:none}'+
 '@keyframes ctTail{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(9deg)}}@keyframes ctLeg{0%,100%{transform:rotate(-26deg)}50%{transform:rotate(26deg)}}@keyframes ctBob{0%,100%{translate:0 0}50%{translate:0 -2px}}'+
 '@keyframes ctHead{0%,70%,100%{transform:rotate(0)}80%{transform:rotate(-9deg)}90%{transform:rotate(6deg)}}@keyframes ctBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}@keyframes ctBreath{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.965)}}'+
 '@keyframes ctJump{0%{translate:0 0}40%{translate:0 -24px}100%{translate:0 0}}@keyframes ctHeart{from{opacity:1;transform:translateY(0) scale(.6)}to{opacity:0;transform:translateY(-40px) scale(1.3)}}@keyframes ctZ{0%{opacity:0;transform:translate(0,4px)}30%{opacity:1}100%{opacity:0;transform:translate(8px,-14px)}}'+
 '@media (prefers-reduced-motion: reduce){#pmCat *{animation:none!important}}'+
 '.pm-catbtn{font-size:18px;line-height:1}.pm-catbtn.off{opacity:.45;filter:grayscale(1)}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

var el,bub,raf=0,x=-80,y=400,face=1,pose='sit',cur={floor:1,fx:.2},Q=[],A=null,lastT=0,lastView='',curRow=null,msgI=0,msgT=0,restAt=0,talkT=0;
var now=function(){return Date.now()},rnd=function(a,b){return a+Math.random()*(b-a)},pickOne=function(a){return a[Math.floor(Math.random()*a.length)]};
function make(){el=document.createElement('div');el.id='pmCat';el.innerHTML='<div class="ct-bub" role="status"></div><div class="ct-b" title="แมวส้ม (คลิกเล่นได้)"><svg viewBox="0 0 100 100" aria-hidden="true">'+FRONT+SIDE+'</svg><div class="ct-z"><i>z</i><i>z</i><i>z</i></div></div>';document.body.appendChild(el);
  bub=el.querySelector('.ct-bub');el.querySelector('.ct-b').addEventListener('click',play);bub.addEventListener('click',function(){if(curRow&&document.body.contains(curRow))curRow.click()})}
function play(){el.classList.remove('play');void el.offsetWidth;el.classList.add('play');var h=document.createElement('span');h.className='ct-h';h.textContent='♥';el.appendChild(h);setTimeout(function(){h.remove()},1000);
  say(pickOne(['เมี๊ยว~ ♪','งื้ด ๆ','ขอขนมหน่อยสิ','อย่าจั๊กจี้สิ~','รักนะ ♥']),2000)}
function say(t,ms,row){if(!bub)return;curRow=row||null;bub.style.cursor=row?'pointer':'default';bub.textContent=t;bub.classList.add('on');msgT=now()+(ms||3000)}
function sideR(){var s=document.querySelector('.side');if(!s)return 0;var r=s.getBoundingClientRect();return r.right>0?r.right:0}
function isHome(){return typeof VIEW!=='undefined'&&VIEW==='home'}
function taskCard(){var c=document.querySelector('.hl-tk')||document.querySelector('.hl-none');if(!c){var h2=[].filter.call(document.querySelectorAll('h2'),function(e){return e.textContent.indexOf('งานของคุณวันนี้')>=0})[0];c=h2&&h2.nextElementSibling}return c}
function vis(r){return r.width>140&&r.top>96&&r.top<innerHeight-90&&r.left<innerWidth-120&&r.right>sideR()+80}
function cards(){return [].filter.call(document.querySelectorAll('#app .card, .page .card, main .card, .card'),function(c){if(c.closest('.modal,#modal,.mdl,[role=dialog]')||c.closest('#pmCat'))return false;return vis(c.getBoundingClientRect())})}
/* จุดยืน: บนขอบกล่อง / พื้นจอ / จุดพัก */
function pt(p){if(!p)return null;if(p.floor){var L=sideR()+40;return {x:L+p.fx*(innerWidth-L-60),y:innerHeight-6}}
  if(!document.body.contains(p.el))return null;var r=p.el.getBoundingClientRect();
  if(p.rest)return {x:r.right-Math.min(260,r.width*.3),y:r.top+Math.min(r.height,112)/2+34};
  if(p.side)return {x:p.side<0?r.left-34:r.right+34,y:r.top+p.fy*r.height};
  return {x:r.left+24+p.fx*(r.width-48),y:r.top+(p.peek?40:1)}}
function setPose(p,fl){pose=p;var c=el.classList;['sit','sleep','walk','run','jump','climb','peek','side'].forEach(function(k){c.remove(k)});
  if(p==='walk'||p==='run'){c.add('side','walk');if(p==='run')c.add('run')}else if(p==='jump'){c.add('side','jump')}else if(p==='climb'){c.add('side','climb')}else if(p==='peek'){c.add('peek','sit')}else c.add(p);
  if(fl!=null)face=fl;c.toggle('flip',face<0)}
function draw(){el.style.transform='translate('+Math.round(x-38)+'px,'+Math.round(y-76)+'px)'}
/* วางแผนท่าต่อไป */
function plan(){var C=cards(),t=now(),home=isHome(),tc=home&&taskCard();
  if(tc&&vis(tc.getBoundingClientRect())&&t>restAt){restAt=t+rnd(26000,40000);Q.push({t:'jump',p:{el:tc,rest:1}},{t:'rest',ms:rnd(16000,24000)});return}
  var r=Math.random(),other=C.filter(function(c){return !cur.el||c!==cur.el});
  if(cur.floor){if(C.length&&r<.55){var c=pickOne(C);if(Math.random()<.5)Q.push({t:'climb',el:c,dir:Math.random()<.5?-1:1});else Q.push({t:'jump',p:{el:c,fx:Math.random()}})}else Q.push({t:'move',fx:Math.random(),sp:Math.random()<.4?.24:.09},{t:'idle',pose:'sit',ms:rnd(1200,3000)});return}
  if(r<.28)Q.push({t:'move',fx:Math.random(),sp:Math.random()<.35?.24:.08});
  else if(r<.5&&other.length)Q.push({t:'jump',p:{el:pickOne(other),fx:Math.random()}});
  else if(r<.62&&other.length)Q.push({t:'climb',el:pickOne(other),dir:Math.random()<.5?-1:1});
  else if(r<.72&&other.length)Q.push({t:'jump',p:{el:pickOne(other),fx:Math.random(),peek:1}},{t:'idle',pose:'peek',ms:rnd(2500,4500),p2:1});
  else if(r<.8)Q.push({t:'jump',p:{floor:1,fx:Math.random()}},{t:'move',fx:Math.random(),sp:.26});
  else if(r<.9)Q.push({t:'idle',pose:'sit',ms:rnd(2000,4000),talk:1});
  else Q.push({t:'idle',pose:'sleep',ms:home?rnd(3000,5000):rnd(5000,9000)})}
function begin(a){A=a;a.t0=now();a.sx=x;a.sy=y;
  if(a.t==='jump'){var e=pt(a.p);if(!e){A=null;return}var d=Math.hypot(e.x-x,e.y-y);a.dur=Math.max(380,Math.min(900,d*1.6));a.h=Math.max(40,Math.min(140,d*.35))+Math.max(0,y-e.y)*.15;setPose('jump',e.x>=x?1:-1)}
  else if(a.t==='climb'){var r=a.el.getBoundingClientRect();a.side={el:a.el,side:a.dir,fy:.85};a.st=0}
  else if(a.t==='move'){if(!pt(cur)){A=null;return}}
  else if(a.t==='idle'){setPose(a.pose);if(a.talk&&!msgT)say(pickOne(['เมี๊ยว~','หาวว~ 😪','วันนี้ทำงานเยอะเลยนะ','พักสายตาบ้างนะ 👀','🐟?','กล่องนี้นั่งสบายจัง']),2200)}
  else if(a.t==='rest'){setPose(Math.random()<.5?'sleep':'sit');talkT=0}}
function tick(){raf=requestAnimationFrame(tick);if(!el||document.hidden)return;var t=now();
  var view=typeof VIEW!=='undefined'?VIEW:'';if(view!==lastView){lastView=view;enter()}
  if(msgT&&t>msgT){bub.classList.remove('on');msgT=0}
  if(RM.matches){var tc=isHome()&&taskCard(),p=tc?pt({el:tc,rest:1}):{x:innerWidth-90,y:innerHeight-8};x=p.x;y=p.y;setPose('sit');draw();return}
  if(!A){if(!Q.length)plan();if(Q.length)begin(Q.shift());if(!A){draw();return}}
  var a=A,k;
  if(a.t==='move'){var p0=pt(cur);if(!p0){done();cur={floor:1,fx:.5};return}var tgt=cur.floor?pt({floor:1,fx:a.fx}):pt({el:cur.el,fx:a.fx});var dx=tgt.x-x;y=p0.y;
    if(Math.abs(dx)<3){cur.fx=a.fx;done();return}setPose(a.sp>.15?'run':'walk',dx>=0?1:-1);x+=Math.sign(dx)*Math.min(Math.abs(dx),a.sp*16)}
  else if(a.t==='jump'){var e=pt(a.p);if(!e){done();return}k=Math.min(1,(t-a.t0)/a.dur);var s=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;x=a.sx+(e.x-a.sx)*s;y=a.sy+(e.y-a.sy)*s-a.h*4*k*(1-k);
    if(k>=1){cur=a.p;setPose('sit');if(!a.p.peek&&!a.p.rest)Q.unshift({t:'idle',pose:'sit',ms:rnd(500,1400)});done()}}
  else if(a.t==='climb'){var r=a.el.getBoundingClientRect();if(!document.body.contains(a.el)||!vis(r)){done();return}
    if(a.st===0){var e2=pt(a.side);k=Math.min(1,(t-a.t0)/600);x=a.sx+(e2.x-a.sx)*k;y=a.sy+(e2.y-a.sy)*k-60*4*k*(1-k);setPose('jump',e2.x>=a.sx?1:-1);if(k>=1){a.st=1;a.fy=.85;a.t1=t}}
    else if(a.st===1){a.fy=Math.max(0,a.fy-.0045*(t-(a.lt||t))/16*1.6);a.lt=t;var e3=pt({el:a.el,side:a.dir,fy:a.fy});x=e3.x;y=e3.y+26;setPose('climb',a.dir<0?1:-1);if(a.fy<=0){a.st=2;a.t0=t;a.sx=x;a.sy=y}}
    else{var e4=pt({el:a.el,fx:a.dir<0?.04:.96});k=Math.min(1,(t-a.t0)/350);x=a.sx+(e4.x-a.sx)*k;y=a.sy+(e4.y-a.sy)*k-24*4*k*(1-k);setPose('jump',a.dir<0?1:-1);if(k>=1){cur={el:a.el,fx:a.dir<0?.04:.96};setPose('sit');done()}}}
  else if(a.t==='idle'){var p1=a.p2?pt(cur):pt(cur);if(p1){x=p1.x;y=p1.y}if(t-a.t0>a.ms){if(cur.peek){cur={el:cur.el,fx:cur.fx};Q.unshift({t:'jump',p:cur})}done()}}
  else if(a.t==='rest'){var p2=pt(cur);if(!p2||!isHome()){done();restAt=0;return}x=p2.x;y=p2.y;
    if(t>talkT&&!msgT){var m=taskMsg();if(m.t)say(m.t,4500,m.r);talkT=t+rnd(6500,9000);if(Math.random()<.35)setPose(pose==='sleep'?'sit':'sleep')}
    if(t-a.t0>a.ms){Q.push({t:'jump',p:{el:pickOne(cards().filter(function(c){return c!==cur.el}))||{},fx:Math.random()}});done()}}
  draw()}
function done(){A=null}
function taskMsg(){var R=[].slice.call(document.querySelectorAll('.hl-tk>div'));if(!R.length)return {t:document.querySelector('.hl-none')?'วันนี้ไม่มีงานค้าง เย้! 🎉':''};var r=R[msgI%R.length];msgI++;
  var b=r.querySelector('b'),s=r.querySelector('.small');return {t:(pose==='sleep'?'Zz… ':'เมี๊ยว! ')+(b?b.textContent:'')+(s?' · '+s.textContent:''),r:r}}
function enter(){Q=[];A=null;restAt=now()+rnd(6000,12000);cur={floor:1,fx:.05};x=sideR()-40;y=innerHeight-6;face=1;setPose('walk',1);Q.push({t:'move',fx:rnd(.15,.35),sp:.22},{t:'idle',pose:'sit',ms:900});draw()}
function start(){if(el)return;make();lastView='';if(!raf)raf=requestAnimationFrame(tick)}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;if(el){el.remove();el=null;bub=null}}
window.pmCatToggle=function(){var v=!on();try{localStorage.setItem(KEY,v?'1':'0')}catch(e){}v?start():stop();btn()};
function btn(){var th=document.querySelector('.pg-theme[onclick="pmTheme()"]');if(!th)return;var b=document.getElementById('pmCatBtn');
  if(!b){b=document.createElement('button');b.id='pmCatBtn';b.type='button';b.className='pg-theme pm-catbtn';b.onclick=pmCatToggle;th.parentNode.insertBefore(b,th)}
  var o=on();b.textContent='🐱';b.classList.toggle('off',!o);b.title=o?'ปิดแมว':'เปิดแมว';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',o?'true':'false')}
new MutationObserver(function(){if(!document.getElementById('pmCatBtn'))btn()}).observe(document.body,{childList:true,subtree:true});
function boot(){btn();if(on()&&typeof ROLE!=='undefined'&&ROLE)start();else setTimeout(boot,800)}
boot();
})();
