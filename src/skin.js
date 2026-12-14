/* Push Media Center · โครงเมนูตาม Figma (nav v2): 8 เมนูหลัก + แถบระบบด้านบน + คำขอเบิกรวมเมนูเดียว */
(function(){
var G={req:['💰','คำขอเบิกเงิน'],gen:['🗓️','จองห้องประชุม'],rep:['📊','รายงานการเงิน'],prj:['🚢','ติดตามโครงการ'],data:['🗄️','ข้อมูลกลาง'],sys:['⚙️','ตั้งค่าระบบ']};
var RQ={pm:['pc','adv','clr'],pl:['pl','pladv','plclr']},RQT=['💼 Petty Cash','📋 เงินยืมหน้างาน','✅ ใบเคลียร์เงิน'];
var LAST=store('pmc_navlast')||{};
function isEmp(){return ROLE==='emp'||ROLE==='sale'}
function myCo(){return ME&&/logix/i.test(ME.company||'')?'pl':'pm'}
function grpItems(g){return g.items.filter(function(i){return i[0]!=='#'&&allowed(i[3])})}
function grpOf(v){for(var g of NAV)for(var i of g.items)if(i[0]===v)return g;return null}
function pend(k){return myInbox().filter(function(r){return r.kind===k}).length}
function B(n){return n?' <span class="bdg">'+n+'</span>':''}
function target(g){var its=grpItems(g);if(g.k==='req'&&isEmp())its=its.filter(function(i){return RQ[myCo()].indexOf(i[0])>=0});var l=LAST[g.k];return (its.some(function(i){return i[0]===l})?l:its[0][0])}
// เมนูหลัก → เมนูย่อย (ระดับ 2) ในแถบซ้าย · แท็บย่อยของแต่ละหน้า (ระดับ 3) อยู่ในหน้าฝั่งขวา
// กดเมนูหลักที่เปิดอยู่ซ้ำ = หุบ/กาง · กดเมนูหลักอื่น = ไปหน้าล่าสุดของกลุ่มนั้นและกางเมนูย่อย
var FOLD={},SUBL={clr:'เคลียร์เงิน',plclr:'เคลียร์เงิน'};
function navIts(g){var its=grpItems(g);if(g.k==='req'&&isEmp())its=its.filter(function(i){return RQ[myCo()].indexOf(i[0])>=0});return its}
window.fbGo=function(k){var g=NAV.find(function(x){return x.k===k});if(!g)return;var its=navIts(g);if(its.length>1&&its.some(function(i){return i[0]===VIEW})){FOLD[k]=!FOLD[k];render();return}delete FOLD[k];go(target(g))};
renderNav=function(){
  var inbox=myInbox().length+commPendingCount(),h='';
  NAV.forEach(function(g){
    var its=g.k?navIts(g):grpItems(g);if(!its.length)return;
    if(!g.k){its.forEach(function(i){var c=i[0]==='inbox'&&inbox?'<span class="cnt">'+inbox+'</span>':'';h+='<button class="nav'+(VIEW===i[0]?' on':'')+'" onclick="go(\''+i[0]+'\')"><span>'+i[1]+'</span>'+esc(i[2])+c+'</button>'});return}
    var act=its.find(function(i){return i[0]===VIEW}),gl=G[g.k]||['📁',g.g],sf=its.length>1;
    if(its.length===1)gl=[its[0][1],its[0][2]];
    var c='';if(g.k==='req'){var n=0;its.forEach(function(i){if(!isEmp()||RQ[myCo()].indexOf(i[0])>=0)n+=pend(i[0])});if(n)c='<span class="cnt">'+n+'</span>'}
    h+='<button class="nav'+(act?' on':'')+'" onclick="fbGo(\''+g.k+'\')"><span>'+gl[0]+'</span>'+esc(gl[1])+c+(sf?'<span class="nav-fold">'+(act&&!FOLD[g.k]?'▾':'▸')+'</span>':'')+'</button>';
    if(sf&&act&&!FOLD[g.k])h+='<div class="nav-sub">'+its.map(function(i){var n=g.k==='req'?pend(i[0]):0;return '<button class="nav nav-s'+(VIEW===i[0]?' on':'')+'" onclick="go(\''+i[0]+'\')"><span>'+i[1]+'</span>'+esc(SUBL[i[0]]||i[2])+(n?'<span class="cnt">'+n+'</span>':'')+'</button>'}).join('')+'</div>';
  });
  $('navList').innerHTML=h;
};
function decorate(){
  var page=$('page'),top=document.querySelector('.top');
  [].forEach.call(document.querySelectorAll('.rq-co'),function(x){x.remove()});
  var g=grpOf(VIEW);if(!g||!g.k)return;
  LAST[g.k]=VIEW;store('pmc_navlast',LAST);
  if(page.querySelector('.card.empty')&&/ไม่มีสิทธิ์/.test(page.textContent))return;
  if(g.k==='req'){
    var pl=RQ.pl.indexOf(VIEW)>=0,co=pl?'pl':'pm',ty=RQ[co].indexOf(VIEW);
    $('pageTitle').textContent='คำขอเบิกเงิน';
    var wh=top.querySelector('.who'),d=document.createElement('div');
    if(isEmp()){d.className='rq-co one';d.innerHTML='<b>🏢 '+(co==='pl'?'Push Logix':'Push Media')+'</b>'}
    else{var s=function(c){return RQ[c].reduce(function(a,k){return a+pend(k)},0)};
      d.className='rq-co';d.innerHTML='<b class="'+(pl?'':'on')+'" onclick="go(\''+RQ.pm[ty]+'\')">Push Media'+B(s('pm'))+'</b><b class="'+(pl?'on':'')+'" onclick="go(\''+RQ.pl[ty]+'\')">Push Logix'+B(s('pl'))+'</b>'}
    wh.before(d);
    var tabs=page.querySelector('.tabs'),form=false;
    if(tabs){var ft=tabs.querySelector('.tab');form=ft&&ft.classList.contains('on');if(ft)ft.remove();
      if(form){var bk=document.createElement('div');bk.className='rq-back';bk.textContent='← กลับไปรายการ';bk.onclick=function(){SUB={tab:'list'};render()};tabs.replaceWith(bk)}}
    var r=document.createElement('div');r.className='rq-row';
    r.innerHTML='<div class="rq-ty">'+RQ[co].map(function(k,i){return '<b class="'+(i===ty?'on':'')+'" onclick="go(\''+k+'\')">'+RQT[i]+B(pend(k))+'</b>'}).join('')+'</div><button class="rq-new'+(form?' on':'')+'" onclick="SUB={tab:\'form\'};render()">+ ยื่นคำขอใหม่</button>';
    page.prepend(r);return;
  }
  var its=grpItems(g);if(its.length<2)return;
  $('pageTitle').textContent=G[g.k]?G[g.k][1]:g.g;
  var r2=document.createElement('div');r2.className='rq-row';
  r2.innerHTML='<div class="rq-ty">'+its.map(function(i){return '<b class="'+(i[0]===VIEW?'on':'')+'" onclick="go(\''+i[0]+'\')">'+i[1]+' '+esc(i[2])+'</b>'}).join('')+'</div>';
  page.prepend(r2);
}
// ล็อกอินจริง: สิทธิ์มาจากระบบ (perm_admin เห็นทุกเมนู) แทนตารางสิทธิ์ตัวอย่างที่จับคู่ด้วยชื่อ
var _can=can;can=function(p){if(ME&&ME.perms){return ME.perms.indexOf('perm_admin')>=0||ME.perms.indexOf(p)>=0}return _can(p)};
var _render=render;render=function(){_render();try{decorate();if(VIEW==='home'&&window.fbHome)fbHome(ROLE==='exe'||ROLE==='fin')}catch(e){console.error(e)}};
// ไม่ซ่อนเมนูซ้ายอัตโนมัติ (ดีไซน์ให้เมนูอยู่ตลอด) · ตารางกว้างใช้แบบย่อแทน
incAutoSide=function(){if(isMobile())return;document.body.dataset.autoSide='1'};
var sd=document.querySelector('.side'),o=document.createElement('button');o.className='sb-out';o.innerHTML='<span>⇥</span><span>ออกจากระบบ</span>';o.onclick=function(){logout()};sd.appendChild(o);
})();
/* แถบซ้ายหุบอัตโนมัติ (จอคอม): ☰ = ปัก/เลิกปักให้กางค้าง · มือถือใช้แบบเดิม (เลื่อนเข้า-ออก) */
(function(){var ts=toggleSide;document.body.classList.remove('side-closed');if(store('pmc_side')==='pin')document.body.classList.add('pin');
toggleSide=function(){if(isMobile())return ts();var p=document.body.classList.toggle('pin');store('pmc_side',p?'pin':'rail');document.body.classList.remove('side-closed');delete document.body.dataset.autoSide};
if(typeof incAutoSide==='function')incAutoSide=function(){};
var b=document.querySelector('.menu-btn');if(b)b.title='ปัก/เลิกปักแถบเมนู';})();
