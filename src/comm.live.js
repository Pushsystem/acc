/* Push Media Center · ค่าคอมมิชชั่น ข้อมูลจริง (Worker /app/comm/boot) · ใช้เมื่อล็อกอินจริงเท่านั้น
 * ข้อมูลดึงจากเว็บคอมมิชชั่นเดิมทุก 10 นาที + ใบเสร็จ PEAK หลังเดือนที่ปิดในชีตเดิม · ดูอย่างเดียว (บันทึกจ่าย/แก้ไขในเว็บเดิม) */
(function(){
var B=null,msg='',seq=0,busy=false,at=0;
var o={pn:pname,data:commData,lines:commLines,claw:commClaw,me:commMe,years:commYears,year:commYear,sales:COMM_SALES,start:start,logout:logout,view:VIEWS.comm};
function on(){return !!ME}
function ro(){toast('ค่าคอมดึงจากเว็บคอมมิชชั่นเดิม · บันทึกจ่าย / แก้ไข ให้ทำในเว็บเดิม (อัปเดตที่นี่ภายใน 10 นาที)')}
var EMPTY={v:'live',split:{},adj:[],hrSent:{},pmap:{},assign:{},excl:{},central:{},rules:{},pay:{},req:[],rq:0,notify:{cross:false,toSale:false,toFin:false,unassigned:false,day:1,time:'08:30'},approve:false};
function build(j){
  var pay={},rules={},byY={};
  (j.pay||[]).forEach(function(p){pay[p.salesCode+'|'+p.year+'|'+p.month]={amount:p.amount,paidMonth:p.paidMonth||'',note:p.note||'',by:'',approvedBy:'',at:''}});
  (j.years||[]).forEach(function(y){rules[y]=Object.assign({},j.rules)});
  (j.lines||[]).forEach(function(l,i){(byY[l.year]=byY[l.year]||[]).push({key:l.key||('L'+l.year+'-'+i),code:l.code,date:l.date,month:l.month,inv:l.inv||'',pno:l.pno||'',cust:l.cust||l.custCode||'',custCode:l.custCode||'',central:!!l.central,amount:l.amount,tag:l.sales,sales:l.sales,src:l.tagSrc==='legacy'?'legacy':'peak',excluded:!!l.excluded,desc:l.desc||'',link:l.link||''})});
  Object.keys(byY).forEach(function(y){byY[y].sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:a.code<b.code?-1:1})});
  B={j:j,byY:byY,C:Object.assign({},EMPTY,{rules:rules,pay:pay})};
  COMM_SALES=j.sales.slice();
  try{Object.keys(pay).forEach(function(k){var a=k.split('|');pay[k].st=commStmtData(a[0],+a[1],+a[2])})}catch(e){}
}
function pull(done){if(busy)return;busy=true;var n=++seq,who=ME;
  apiCall('/app/comm/boot').then(function(j){if(n!==seq||ME!==who)return;busy=false;msg='';at=Date.now();build(j);if(VIEW==='comm'||done)render()})
  .catch(function(e){if(n!==seq||ME!==who)return;busy=false;B=null;msg=e.status===403?'none':(e.status?e.message:'เชื่อมต่อระบบไม่ได้');if(VIEW==='comm')render()})}
window.commReload=function(){B=null;msg='';pull(true)};
pname=function(no){var v=o.pn(no);if(v||!on()||!B||!no)return v;var p=B.j.pname||{};return p[no]||p[String(no).split('-')[0]]||''};
commData=function(){return on()?(B?B.C:EMPTY):o.data()};
commLines=function(y){return on()?(B?(B.byY[y]||[]).slice():[]):o.lines(y)};
commClaw=function(y){return on()?[]:o.claw(y)};
commMe=function(){return on()?(B?B.j.me||'':''):o.me()};
commYears=function(){return on()&&B?B.j.years.slice():o.years()};
commYear=function(){if(!on()||!B)return o.year();var ys=B.j.years;return ys.indexOf(S.commY)>=0?S.commY:ys[ys.length-1]};
// เขียนข้อมูล → ทำในเว็บเดิม
['commPayModal','commPaySubmit','commPayDel','commDecide','commReqAll','commAssign','commExcl','commSetCentral','commRuleSave','commRuleAdd','commNotifySave','commSplitEdit','commSplitSave','commSplitDel','commPayrollSent'].forEach(function(f){
  var x=window[f];if(typeof x!=='function')return;window[f]=function(){if(on()){ro();return}return x.apply(this,arguments)}});
function th(iso){if(!iso)return '';var d=new Date(new Date(iso).getTime()+7*36e5);return isNaN(d)?'':d.toISOString().slice(0,16).replace('T',' ')}
VIEWS.comm=function(){if(!on())return o.view();
  if(!B){if(!busy&&!msg)pull();return '<div class="card empty" style="padding:30px">'+(msg==='none'?'ไม่มีสิทธิ์ดูค่าคอมมิชชั่น':msg?'⚠️ '+esc(msg)+'<br><button class="btn sm" style="margin-top:10px" onclick="commReload()">ลองใหม่</button>':'กำลังโหลดข้อมูลค่าคอม…')+'</div>'}
  if(Date.now()-at>5*60000)pull();
  var j=B.j,cy=j.cutoff?MONTHS[+j.cutoff.slice(4)-1]+' '+(+j.cutoff.slice(0,4)+543):'';
  return '<div class="card section" style="background:var(--warn-soft);border:0;padding:10px 14px">📜 <b>ข้อมูลจริงจากเว็บคอมมิชชั่นเดิม</b> · ดูอย่างเดียว · บันทึกจ่าย / ตั้งค่า Central / ติ๊กไม่คิดค่าคอม ให้ทำในเว็บเดิม'+
    '<div class="small muted">ยอดถึง '+esc(cy)+' จากชีตเดิม · หลังจากนั้นคิดจากใบเสร็จ PEAK'+(j.lastReceipt?' (ล่าสุด '+esc(j.lastReceipt)+')':'')+(j.syncedAt?' · ดึงข้อมูลล่าสุด '+esc(th(j.syncedAt)):'')+' · <a href="#" onclick="commReload();return false">โหลดใหม่</a></div></div>'+o.view()};
var r0=render;render=function(){r0();if(on()&&VIEW==='comm'&&B){var b=document.querySelector('.banner');if(b){b.textContent='✅ ข้อมูลจริง · ค่าคอมจากเว็บคอมมิชชั่นเดิม + ใบเสร็จ PEAK (ดูอย่างเดียว)';b.style.background='var(--ok-soft)';b.style.color='var(--ok)'}}};
start=function(){o.start();if(on())pull()};
logout=function(){seq++;B=null;msg='';busy=false;COMM_SALES=o.sales;o.logout()};
/* ปุ่ม "ดึงจาก PEAK ใหม่" (2026-12-20): บัญชีเติม tag พนักงานขายใน PEAK ภายหลัง → ดึงใบที่ยังไม่มี tag ใหม่ทันที (ระบบดึงเองทุกชั่วโมงด้วย) */
var unBase=commUnassigned,tagBusy=false;
commUnassigned=function(year){var h=unBase(year);if(!on()||!B||!B.j.full)return h;
  var lt=B.j.tagRefresh?new Date(Date.parse(B.j.tagRefresh)+7*36e5).toISOString().replace('T',' ').slice(0,16):'';
  return '<div class="card section" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 14px"><button class="btn" id="commTagBtn" onclick="commTagRefresh()"'+(tagBusy?' disabled':'')+'>'+(tagBusy?'⏳ กำลังดึงจาก PEAK…':'🔄 ดึงจาก PEAK ใหม่')+'</button>'+
    '<span class="small muted">เติม tag "พนักงานขาย" ใน PEAK แล้วกดปุ่มนี้ ระบบดึงใบเสร็จ/ใบกำกับ 60 วันล่าสุดที่ยังไม่มี tag มาใหม่ · ระบบดึงเองทุกชั่วโมงอยู่แล้ว · ใช้เวลาประมาณ 30 วินาที'+(lt?' · ดึงล่าสุด '+esc(lt)+' น.':'')+'</span></div>'+h};
window.commTagRefresh=function(){if(tagBusy)return;tagBusy=true;render();
  apiCall('/app/comm/refresh-tags',{method:'POST',body:{}}).then(function(r){tagBusy=false;toast('ดึงจาก PEAK แล้ว '+r.checked+' ใบ · ได้ tag พนักงานขาย '+r.tagged+' ใบ'+(r.left?' · เหลือ '+r.left+' ใบ (กดอีกครั้ง)':'')+(r.errors?' · ผิดพลาด '+r.errors:''));commReload()})
  .catch(function(e){tagBusy=false;toast('ดึงไม่สำเร็จ: '+(e.message||e));render()})};
})();
