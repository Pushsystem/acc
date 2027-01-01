/* เลือกบริษัทที่แถบซ้าย (เหนือปุ่มออกจากระบบ): Push Media / Push Logix แยกข้อมูลกันทั้งระบบ
 * - ทุกหน้าแสดงเฉพาะบริษัทที่เลือก ไม่มีตัวกรองบริษัทในหน้าต่างๆ อีก
 * - เมนูคำขอเบิกแสดงเฉพาะของบริษัทที่เลือก · คอมมิชชั่น / ข้อมูล PEAK / Odoo → PEAK มีเฉพาะ Push Media
 * - พนักงานทั่วไป (emp/sale) ล็อกที่บริษัทของตัวเอง · ผู้อนุมัติเห็นตัวเลขรออนุมัติของอีกบริษัทที่ปุ่มสลับ
 * - เปิดลิงก์ตรง (เช่น #pladv) จะสลับไปบริษัทของหน้านั้นให้เอง */
(function(){
var CN={pm:'Push Media',pl:'Push Logix'},LG={pm:'assets/co-pm.png',pl:'assets/co-pl.png'};
var RQC={pm:['pc','adv','clr'],pl:['pl','pladv','plclr']},PMO={comm:1,peak:1,odoo:1,p2o:1,webhook:1};
var NAV0=NAV,_mi=myInbox,_cp=commPendingCount,OPEN=false;
function lock(){return ME&&(ROLE==='emp'||ROLE==='sale')?(/logix/i.test(ME.company||'')?'pl':'pm'):''}
function isCo(r,c){return KINDS[r.kind]&&KINDS[r.kind].co===CN[c]}
window.coCur=function(){return lock()||(store('pmc_co')==='pl'?'pl':'pm')};
window.coName=function(c){return CN[c||coCur()]};
window.coReqs=function(){var c=coCur();return (S.reqs||[]).filter(function(r){return isCo(r,c)})};
myInbox=function(){var c=coCur();return _mi().filter(function(r){return !KINDS[r.kind]||isCo(r,c)})};
commPendingCount=function(){return coCur()==='pl'?0:_cp()};
function inboxOf(c){return _mi().filter(function(r){return isCo(r,c)}).length}
function navFor(c){return NAV0.map(function(g){return Object.assign({},g,{items:g.items.filter(function(i){
  if(g.k==='req')return RQC[c].indexOf(i[0])>=0;return !(c==='pl'&&PMO[i[0]])})})}).filter(function(g){return g.items.length})}
// สีทั้งเว็บตามบริษัท (theme-pl.css) · หน้า login ใช้สีเดิมเสมอ
function theme(c){document.documentElement.classList.toggle('co-pl',c==='pl');var m=document.querySelector('meta[name=theme-color]');if(m)m.content=c==='pl'?'#132B4F':'#1877DB'}
function sync(){
  var c=coCur();
  if(!lock()){var w=RQC.pl.indexOf(VIEW)>=0?'pl':(RQC.pm.indexOf(VIEW)>=0||PMO[VIEW])?'pm':'';if(w&&w!==c){store('pmc_co',w);c=w}}
  NAV=navFor(c);S.incCo=c;theme(c);
  if(SUB&&(VIEW==='finrep'||VIEW==='tracklist'))SUB.co=CN[c];
}
// ซ่อนตัวกรอง / ปุ่มสลับบริษัทเดิมในหน้าต่างๆ
function clean(){
  var rm=function(q,up){[].forEach.call(document.querySelectorAll(q),function(e){var t=up?e.closest(up):e;if(t)t.remove()})};
  rm('.rq-co');rm('select[onchange*="frSet({co:"]');rm('button[onclick*="S.incCo="]','.row');rm('button[onclick*="tlSet({co:"]','.tabs');
}
function logo(c){return '<span class="sb-co-lg '+c+'"><img src="'+LG[c]+'" alt="'+CN[c]+'"></span>'}
function draw(){
  var sd=document.querySelector('.side');if(!sd)return;
  var b=$('sbCo');if(!b){b=document.createElement('div');b.id='sbCo';sd.insertBefore(b,sd.querySelector('.sb-out'))}
  var c=coCur(),l=lock(),o=c==='pm'?'pl':'pm',n=l?0:inboxOf(o);
  b.innerHTML=(OPEN&&!l?'<div class="sb-co-m"><div class="sb-co-h">เลือกบริษัท</div>'+['pm','pl'].map(function(k){var m=inboxOf(k);
      return '<button class="'+(k===c?'on':'')+'" onclick="coSet(\''+k+'\')">'+logo(k)+'<b>'+CN[k]+'</b>'+(m?'<span class="cnt" title="รออนุมัติ">'+m+'</span>':'')+'<span class="ok">'+(k===c?'✓':'')+'</span></button>'}).join('')+'</div>':'')+
    '<button class="sb-co'+(l?' lock':'')+(OPEN?' open':'')+'"'+(l?' title="บริษัทของคุณ"':' onclick="coMenu(event)" title="เปลี่ยนบริษัท"')+'>'+logo(c)+
    '<span class="sb-co-t"><b>'+CN[c]+'</b><small>'+(l?'บริษัทของคุณ':'เปลี่ยนเป็น '+CN[o])+'</small></span>'+
    (n?'<span class="cnt" title="รออนุมัติที่ '+CN[o]+'">'+n+'</span>':'')+(l?'':'<span class="sb-co-ar">⇅</span>')+'</button>';
}
window.coMenu=function(e){e.stopPropagation();OPEN=!OPEN;draw()};
document.addEventListener('click',function(e){if(OPEN&&!(e.target.closest&&e.target.closest('#sbCo'))){OPEN=false;draw()}});
window.coSet=function(k){
  OPEN=false;if(lock()||!CN[k])return;var o=coCur();if(o===k){draw();return}
  store('pmc_co',k);var i=RQC[o].indexOf(VIEW);
  if(i>=0)go(RQC[k][i]);else if(k==='pl'&&PMO[VIEW])go('home');else{SUB={};render();window.scrollTo(0,0)}
  toast('🏢 '+CN[k]);
};
var _r=render;render=function(){if(ROLE)sync();_r();clean();draw()};
var _lo=logout;logout=function(){OPEN=false;theme('pm');var b=$('sbCo');if(b)b.remove();_lo()};
})();
