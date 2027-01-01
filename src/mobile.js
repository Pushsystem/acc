/* Push Media Center · มือถือ (2027-01-01) · คู่กับ mobile.css · จอคอมไม่ทำอะไร
 * แถบเมนูล่าง · ปุ่มเมนูย่อย · ตรึงคอลัมน์แรกของตารางกว้าง · ปุ่มปิดหน้าต่าง */
(function(){
var app=$('app'),bar=document.createElement('nav');bar.className='mb-bar';app.appendChild(bar);
// iPhone: ช่องกรอกตัวเล็กทำให้จอซูมเอง → ปิดเฉพาะการซูมเอง (ยังใช้สองนิ้วซูมได้)
if(/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)document.querySelector('meta[name=viewport]').content+=', maximum-scale=1';
// เปิดแบบแอปจากหน้าจอโฮม: เผื่อแถบล่างของ iPhone
if(isMobile())document.querySelector('meta[name=viewport]').content+=', viewport-fit=cover';
var I={menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>'};
var PICK=[['tracklist','folder','โปรเจกต์'],['income','trend','การเงิน'],['room','cal','ห้องประชุม'],['pc','wallet','ขอเบิก'],['pl','wallet','ขอเบิก']];
function has(v){return NAV.some(function(g){return g.items.some(function(i){return i[0]===v&&allowed(i[3])})})}
function drawBar(){
  var n=myInbox().length+commPendingCount(),L=[['home','home','หน้าแรก'],['inbox','inbox','รออนุมัติ']].concat(PICK.filter(function(p){return has(p[0])}).slice(0,2)),hit=false;
  var h=L.map(function(x){var on=VIEW===x[0];if(on)hit=true;return '<button type="button" class="'+(on?'on':'')+'"'+(on?' aria-current="page"':'')+' onclick="go(\''+x[0]+'\')">'+pmIcon(x[1])+'<span>'+x[2]+'</span>'+(x[0]==='inbox'&&n?'<i>'+(n>99?'99+':n)+'</i>':'')+'</button>'}).join('')+
    '<button type="button" class="'+(hit?'':'on')+'" onclick="toggleSide()">'+I.menu+'<span>เมนู</span></button>';
  if(bar._h!==h){bar.innerHTML=h;bar._h=h}}
// เมนูย่อย: ไม่พอดีแถวเดียว (หรือเป็นเมนูกลุ่ม) → ปุ่มใหญ่บอกหน้าปัจจุบัน กดแล้วเห็นเมนูย่อยทั้งหมด · พอดีแถว → ปุ่มครบทุกอัน
function navs(){return [].slice.call(document.querySelectorAll('#page .trk-nav,#page .tabs'))}
function items(n){return [].slice.call(n.querySelectorAll(n.classList.contains('trk-nav')?'.trk-tab':'.tab'))}
function plain(e){return e.textContent.replace(/\s+/g,' ').trim()}
function subs(){document.querySelectorAll('#page .mb-sub').forEach(function(b){b.remove()});
  navs().forEach(function(n,k){n.classList.remove('mb-pk','mb-no','mb-g4');var L=items(n);if(L.length<2)return;
    if(!n.classList.contains('trk-nav')&&n.scrollWidth<=n.clientWidth+1)return;
    if(!n.classList.contains('trk-nav')&&L.length<=4&&L.length===n.children.length){n.classList.add('mb-g4');return}
    var on=L.find(function(x){return x.classList.contains('on')}),b=document.createElement('button');
    b.type='button';b.className='mb-sub';b.setAttribute('aria-haspopup','dialog');
    b.innerHTML='<span class="t"><small>เมนูย่อย</small><b>'+(on||L[0]).innerHTML+'</b></span><span class="a">ดูทั้งหมด <i>'+L.length+'</i>'+CH+'</span>';
    b.onclick=function(){sheet(k)};n.parentNode.insertBefore(b,n);n.classList.add('mb-pk');
    if(![].some.call(n.children,function(c){return !c.matches('.trk-g,.trk-crumb,.tab,.sp,style')&&c.offsetWidth}))n.classList.add('mb-no')})}
var CH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
function sheet(k){var n=navs()[k];if(!n)return;var L=items(n),last=null,h='<h2>เมนูย่อย</h2><div class="mb-sl">';
  L.forEach(function(x,i){var g=x.closest('.trk-g'),gs=g&&g.querySelector(':scope>span');if(g!==last){last=g;if(gs&&plain(gs))h+='<div class="g">'+gs.innerHTML+'</div>'}
    var on=x.classList.contains('on');h+='<button type="button" data-i="'+i+'"'+(on?' class="on" aria-current="page"':'')+'>'+x.innerHTML+'</button>'});
  openModal(h+'</div>');
  box.querySelectorAll('.mb-sl button').forEach(function(b){b.onclick=function(){var x=L[+b.dataset.i];
    // หน้าอาจวาดใหม่ระหว่างเปิดเมนู → หาแท็บเดิมจากคำสั่งของมัน
    if(!x.isConnected){var c=x.getAttribute('onclick');x=navs().reduce(function(a,m){return a||items(m).find(function(y){return y.getAttribute('onclick')===c})},null)}
    closeModal();if(x&&!b.classList.contains('on')){x.click();window.scrollTo(0,0)}}})}
function opaque(c){return c&&!/^rgba\(.*, ?0(\.\d+)?\)$|transparent/.test(c)}
function stick(root){
  var T=[].filter.call(root.querySelectorAll('table'),function(t){if(t.dataset.mb||t.matches('.mb-req,.tg-table,.rq-it')||!t.rows.length)return false;var w=t.parentElement,h=t.rows[0].cells[0];
    return h&&!h.querySelector('input')&&w.clientWidth&&t.scrollWidth>w.clientWidth+12&&t.rows.length<1200&&h.colSpan===1&&h.rowSpan===1&&h.offsetWidth>30&&h.offsetWidth<w.clientWidth*.55});
  T.forEach(function(t){var J=[];[].forEach.call(t.rows,function(r){var c=r.cells[0];if(!c||c.colSpan>1||c.rowSpan>1||r.parentNode===t.tHead)return;J.push([r,c,getComputedStyle(r).backgroundColor,getComputedStyle(c)])});
    if(J.some(function(x){return x[3].position==='sticky'})){t.dataset.mb='0';return}
    J=J.map(function(x){return [x[0],x[1],x[2],opaque(x[3].backgroundColor)]});
    J.forEach(function(x){x[1].classList.add('mb-c1');if(x[3])x[1].classList.add('mb-own');else if(x[2]!=='rgba(0, 0, 0, 0)')x[0].style.setProperty('--mb-r',x[2])});
    t.dataset.mb='1';t.classList.add('mb-stk')})}
var _r=render;render=function(){_r.apply(this,arguments);if(!ROLE)return;try{drawBar();if(isMobile()){subs();stick($('page'))}}catch(e){console.error(e)}};
// ปุ่มปิดบนหน้าต่าง + ตารางในหน้าต่าง
var box=$('modalBox'),md=$('modal'),tm=0;
new MutationObserver(function(){if(!isMobile()||!box.childNodes.length)return;
  if(!box.querySelector(':scope>.mb-x')){var b=document.createElement('button');b.type='button';b.className='mb-x';b.textContent='✕';b.setAttribute('aria-label','ปิด');b.onclick=function(){closeModal()};box.insertBefore(b,box.firstChild)}
  clearTimeout(tm);tm=setTimeout(function(){if(!md.classList.contains('show'))return;[].forEach.call(box.querySelectorAll(':scope>table'),function(t){if(t.scrollWidth<=box.clientWidth-20)return;var w=document.createElement('div');w.className='mb-sc';t.replaceWith(w);w.appendChild(t)});stick(box)},60)}).observe(box,{childList:true});
var _o=openModal;openModal=function(){var was=md.classList.contains('show');_o.apply(this,arguments);if(!was)box.scrollTop=0};
// ปุ่มโหมดมืดในเมนูซ้าย (บนหัวไม่พอที่)
var out=document.querySelector('.side .sb-out'),th=document.createElement('button');th.type='button';th.className='sb-th';th.onclick=function(){pmTheme()};
if(out)out.parentNode.insertBefore(th,out);
var _n=renderNav;renderNav=function(){_n.apply(this,arguments);var d=document.documentElement.classList.contains('pm-dark'),h=pmIcon(d?'sun':'moon')+'<span>'+(d?'โหมดสว่าง':'โหมดมืด')+'</span>';if(th._h!==h){th.innerHTML=h;th._h=h}};
})();
