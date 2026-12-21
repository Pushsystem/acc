/* Push Media Center · ค่าคอมมิชชั่น ข้อมูลจริง (Worker /app/comm/boot) · ใช้เมื่อล็อกอินจริงเท่านั้น
 * ข้อมูลดึงจากเว็บคอมมิชชั่นเดิมทุก 10 นาที + ใบเสร็จ PEAK หลังเดือนที่ปิดในชีตเดิม · ดูอย่างเดียว (บันทึกจ่าย/แก้ไขในเว็บเดิม) */
(function(){
var B=null,msg='',seq=0,busy=false,at=0;
var o={pn:pname,data:commData,lines:commLines,claw:commClaw,me:commMe,years:commYears,year:commYear,sales:COMM_SALES,start:start,logout:logout,view:VIEWS.comm};
function on(){return !!ME}
function pri(){return !!(B&&B.j.primary)}
/* 2026-12-20: Cloudflare เป็นฐานข้อมูลหลักของ การจ่าย / Central / ไม่คิดค่าคอม (เว็บเดิมใช้ชุดเดียวกัน) → บันทึกจากที่นี่ได้ */
var saving=false;
function post(path,body,ok){if(saving)return;saving=true;apiCall(path,{method:'POST',body:body}).then(function(r){saving=false;closeModal();toast(ok);commReload()}).catch(function(e){saving=false;toast('บันทึกไม่สำเร็จ: '+(e.message||e))})}
function lineOf(k){var L=null;Object.keys(B.byY).some(function(y){return B.byY[y].some(function(l){if(l.key===k){L=l;return true}})});return L}
var LIVE={
  commPayModal:function(code,year,month){if(!can('comm_pay')){toast('ไม่มีสิทธิ์บันทึกจ่ายค่าคอม');return}return payModal(code,year,month)},
  commPaySubmit:function(code,year,month,seq){var a=+$('cpA').value,pm=$('cpM').value,n=$('cpN').value.trim();if(!(a>0)||!pm){toast('ใส่ยอดและเดือนที่จ่าย');return}
    post('/app/comm/pay',{salesCode:code,year:year,month:month,seq:seq||'new',amount:a,paidMonth:pm,note:n},'บันทึกจ่ายแล้ว · '+code+' '+MONTHS[month-1]+' '+(year+543)+' ฿'+money(a))},
  commPayDel:function(code,year,month,seq){if(!can('comm_approve')){toast('ลบการจ่ายได้เฉพาะผู้อนุมัติ');return}
    post('/app/comm/pay',{salesCode:code,year:year,month:month,seq:seq||1,amount:'',paidMonth:'',note:''},'ลบการจ่ายแล้ว · '+code+' '+MONTHS[month-1]+' '+(year+543))},
  commExcl:function(keys,on){if(!can('comm_edit')){toast('ไม่มีสิทธิ์');return}var items=keys.map(function(k){var l=lineOf(k)||{};return {key:k,receipt:l.code||String(k).split('|')[0],invoice:l.inv||'',amount:l.amount||0,date:String(l.date||'').replace(/-/g,'')}});
    post('/app/comm/excl',{items:items,on:!!on},(on?'ติ๊ก':'ยกเลิก')+' “ไม่คิดค่าคอม” '+items.length+' รายการแล้ว')},
  commSetCentral:function(code,v){if(!can('comm_edit')){toast('ไม่มีสิทธิ์');return}CL=null;post('/app/comm/central',{code:code,central:!!v},'บันทึกแล้ว · '+code+' = '+(v?'เครือ Central':'Non-Central'))}
};
/* 2026-12-21 (เคส PM264237): จ่ายได้หลายครั้งต่องวด + นับค่าคอมล่วงหน้า */
function payModal(code,year,month,seq){var p=commCalcAll(year).find(function(x){return x.code===code}),r=p.months[month-1],cur=commData().pay[code+'|'+year+'|'+month],its=cur?cur.items:[],e=its.find(function(i){return i.seq===seq}),a="'"+code+"',"+year+','+month;
  var due=Math.round(r.outstanding*100)/100,def=e?e.amount:Math.max(0,due);
  openModal('<h2>💸 '+(e?'แก้การจ่ายครั้งที่ '+(its.indexOf(e)+1):its.length?'จ่ายเพิ่มอีกครั้ง':'บันทึกจ่าย')+' — '+code+' '+esc(p.name)+' · งวด '+MONTHS[month-1]+' '+(year+543)+'</h2><div class="small muted" style="margin-bottom:8px">คอมสะสมถึงงวดนี้ ฿'+money(r.cumCommission)+' · จ่ายแล้วถึงงวดนี้ ฿'+money(r.cumPaid)+' · คงค้าง '+commOwe(due)+'</div>'+
    (its.length?'<div class="tbl-wrap" style="margin-bottom:10px"><table class="cm-t"><thead><tr><th>ครั้งที่</th><th class="num">ยอดจ่าย</th><th>จ่าย ณ เดือน</th><th>หมายเหตุ</th><th></th></tr></thead><tbody>'+its.map(function(i,n){return '<tr'+(i===e?' style="background:var(--blue-soft)"':'')+'><td>'+(n+1)+'</td><td class="num">'+money(i.amount)+'</td><td>'+(i.paidMonth?commPmTxt(i.paidMonth):'-')+'</td><td>'+esc(i.note)+'</td><td><button class="btn sm" onclick="commPayEdit('+a+','+i.seq+')">แก้</button>'+(can('comm_approve')?' <button class="btn sm" style="color:var(--bad)" onclick="commPayAsk('+a+','+i.seq+')">ลบ</button>':'')+'</td></tr>'}).join('')+'</tbody></table></div>':'')+
    '<div class="grid3"><div class="field"><label>ยอดจ่าย (บาท)</label><input id="cpA" type="number" step="0.01" value="'+def+'"></div><div class="field"><label>จ่าย ณ เดือน</label><input id="cpM" type="month" value="'+esc(e?e.paidMonth:todayStr().slice(0,7))+'"></div><div class="field"><label>หมายเหตุ</label><input id="cpN" value="'+esc(e?e.note:'')+'"></div></div>'+
    '<div class="row" style="margin-top:12px">'+(e?'<button class="btn" onclick="commPayModal('+a+')">+ จ่ายเพิ่มอีกครั้ง</button>':'')+'<span class="sp"></span><button class="btn" onclick="closeModal()">ยกเลิก</button><button class="btn pri" onclick="commPaySubmit('+a+(e?','+e.seq:'')+')">'+(e?'บันทึกที่แก้':'บันทึก')+'</button></div>')}
window.commPayEdit=function(c,y,m,s){if(on()&&B&&can('comm_pay'))payModal(c,y,m,s)};
window.commPayAsk=function(c,y,m,s){confirmBox('ลบการจ่ายรายการนี้ ?',function(){commPayDel(c,y,m,s)})};
function allLines(){return [].concat.apply([],Object.keys(B.byY).map(function(y){return B.byY[y]}))}
function mTh(ym){return MONTHS[+ym.slice(5,7)-1]+' '+(+ym.slice(0,4)+543)}
function shiftCand(code){var t=todayStr().slice(0,7);return allLines().filter(function(l){return l.src==='peak'&&l.sales===code&&!l.shift&&!l.excluded&&l.date.slice(0,7)>=t}).sort(function(a,b){return a.date<b.date?-1:1})}
function shiftCard(code){if(!pri())return '';var L=allLines().filter(function(l){return l.shift&&l.sales===code}),lost=B.j.shiftLost||[],ed=can('comm_edit');if(!L.length&&!lost.length&&!ed)return '';
  return '<div class="card section" style="padding:10px 14px;margin-top:18px"><div class="row" style="gap:8px;flex-wrap:wrap"><b>⏩ นับค่าคอมล่วงหน้า</b><span class="small muted">ใบเสร็จที่ให้นับเป็นยอดของเดือนก่อนหน้า (ไม่นับซ้ำในเดือนของใบเสร็จ)</span><span class="sp"></span>'+(ed?'<button class="btn sm" onclick="commShiftModal(\''+code+'\')">+ เลือกใบเสร็จ</button>':'')+'</div>'+
    (L.length?'<div class="tbl-wrap" style="margin-top:8px"><table class="cm-t"><thead><tr><th>ใบเสร็จ</th><th>วันที่ใบเสร็จ</th><th>Invoice</th><th>โปรเจกต์</th><th class="num">ยอด Ex VAT</th><th>นับเป็นยอดเดือน</th><th>เหตุผล</th><th>โดย</th><th></th></tr></thead><tbody>'+L.map(function(l){return '<tr><td>'+esc(l.code)+'</td><td>'+esc(l.date)+(l.date>todayStr()?' <span class="small" style="color:var(--warn)">ยังไม่ถึงกำหนด</span>':'')+'</td><td>'+commInvA(l.inv,l.invLink)+'</td><td>'+esc(l.pno)+'</td><td class="num">'+money(l.amount)+'</td><td><b>'+mTh(l.year+'-'+('0'+l.month).slice(-2))+'</b></td><td>'+esc(l.shift.reason)+'</td><td class="small muted">'+esc(String(l.shift.by).split('@')[0])+'<br>'+esc(th(l.shift.at))+'</td><td>'+(ed?'<button class="btn sm" onclick="commShiftDel(\''+esc(l.key)+'\')">ยกเลิก</button>':'')+'</td></tr>'}).join('')+'</tbody></table></div>':'')+
    (lost.length?'<div class="small" style="margin-top:8px;color:var(--bad)">⚠️ หาใบเสร็จที่นับล่วงหน้าไว้ไม่เจอแล้ว (อาจถูกยกเลิกหรือออกเลขใหม่ใน PEAK) ยอดจึงไม่ถูกนับ: '+lost.map(function(s){return '<b>'+esc(s.receipt)+'</b> ฿'+money(s.amount)+(ed?' <a href="#" onclick="commShiftDel(\''+esc(s.key)+'\');return false">ลบรายการ</a>':'')}).join(' · ')+'</div>':'')+'</div>'}
window.commShiftModal=function(code){if(!on()||!B||!can('comm_edit'))return;var L=shiftCand(code);
  openModal('<h2>⏩ นับค่าคอมล่วงหน้า — '+code+' '+esc(commSalesName(code))+'</h2><div class="small muted" style="margin-bottom:8px">เลือกได้เฉพาะใบเสร็จของเดือนนี้เป็นต้นไปที่ออกใน PEAK แล้ว · ยอดจะนับในเดือนที่เลือกแทนเดือนของใบเสร็จ รวมถึงยอดสะสมของปีนั้น</div>'+(L.length?
    '<div class="field"><label>ใบเสร็จ</label><select id="csK">'+L.map(function(l){return '<option value="'+esc(l.key)+'">'+esc(l.code+' · '+l.date+' · '+(l.pno||'-')+' · ฿'+money(l.amount)+' · '+cut(l.cust||'',30))+'</option>'}).join('')+'</select></div><div class="field" style="margin-top:8px;max-width:220px"><label>นับเป็นยอดเดือน</label><input id="csM" type="month" value="'+todayStr().slice(0,7)+'"></div><div class="field" style="margin-top:8px"><label>เหตุผล / ผู้อนุมัติ</label><input id="csR" maxlength="300"></div>':'<div class="empty">ไม่มีใบเสร็จที่เลือกได้</div>')+
    '<div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn" onclick="closeModal()">ยกเลิก</button>'+(L.length?'<button class="btn pri" onclick="commShiftSave()">บันทึก</button>':'')+'</div>')};
window.commShiftSave=function(){var k=$('csK').value,m=$('csM').value,r=$('csR').value.trim(),l=lineOf(k);if(!m||!r){toast('ใส่เดือนและเหตุผล');return}if(m>=l.date.slice(0,7)){toast('เดือนที่จะนับต้องมาก่อนเดือนของใบเสร็จ ('+mTh(l.date)+')');return}
  post('/app/comm/shift',{key:k,to:m,reason:r,amount:l.amount},'นับ '+l.code+' เป็นยอด '+mTh(m)+' แล้ว')};
window.commShiftDel=function(k){if(!can('comm_edit'))return;confirmBox('ยกเลิกการนับล่วงหน้าของ '+k.split('|')[0]+' ? ยอดจะกลับไปนับตามวันที่ใบเสร็จ',function(){post('/app/comm/shift',{key:k},'ยกเลิกการนับล่วงหน้าแล้ว')})};
var personBase=commPerson;
commPerson=function(year){var h=personBase(year);if(!on()||!B)return h;var P=commCalcAll(year),p=P.find(function(x){return x.code===SUB.p})||P[0];return p?h+shiftCard(p.code):h};
/* แท็บลูกค้าเครือ Central: รายชื่อลูกค้า V* จาก PEAK + สถานะใน Cloudflare */
var CL=null,clBusy=false,clErr='';
function clPull(){if(clBusy)return;clBusy=true;apiCall('/app/comm/central-list').then(function(r){clBusy=false;clErr='';CL=r.rows;if(VIEW==='comm')render()}).catch(function(e){clBusy=false;clErr=e.message||'โหลดไม่ได้';if(VIEW==='comm')render()})}
var cenBase=commCentral;
commCentral=function(year){if(!on()||!B)return cenBase(year);
  if(!CL){if(!clBusy&&!clErr)clPull();return '<div class="card empty" style="padding:24px">'+(clErr?'⚠️ '+esc(clErr)+' <a href="#" onclick="clErrReset();return false">ลองใหม่</a>':'กำลังโหลดรายชื่อลูกค้า…')+'</div>'}
  var L=commLines(commYear()),agg={};L.forEach(function(l){var a=agg[l.custCode]||(agg[l.custCode]={n:0,amt:0});a.n++;a.amt+=l.amount});
  var ed=pri()&&can('comm_edit'),q=(SUB.cq||'').toLowerCase(),f=SUB.cf||'';
  var rows=CL.filter(function(r){return (!q||(r.code+' '+r.name).toLowerCase().indexOf(q)>=0)&&(!f||(f==='Y')===r.central)});
  return '<div class="card section" style="padding:10px 12px"><div class="row" style="gap:8px;flex-wrap:wrap"><input value="'+esc(SUB.cq||'')+'" placeholder="🔍 ค้นหาลูกค้า (Enter)" onkeydown="if(event.key===\'Enter\'){SUB.cq=this.value;render()}" style="padding:6px 10px;border:1px solid var(--line);border-radius:8px"><select onchange="SUB.cf=this.value;render()" style="padding:6px;border:1px solid var(--line);border-radius:8px;background:var(--card)"><option value="">ทั้งหมด ('+CL.length+')</option><option value="Y"'+(f==='Y'?' selected':'')+'>Central (Y)</option><option value="N"'+(f==='N'?' selected':'')+'>Non-Central (N)</option></select><span class="sp"></span><span class="small muted">'+(ed?'กดเพื่อสลับ Y/N · คำนวณค่าคอมใหม่ทันที · เว็บเดิมเห็นค่าเดียวกัน':pri()?'🔒 ดูอย่างเดียว (ต้องมีสิทธิ์ “กำหนด Sale / Central / ไม่คิดคอม”)':'🔒 ดูอย่างเดียว · แก้ในเว็บเดิม')+'</span></div></div>'+
    '<div class="card" style="max-width:980px"><div class="tbl-wrap" style="max-height:65vh;overflow:auto"><table class="cm-t"><thead style="position:sticky;top:0;background:var(--head);z-index:1"><tr><th>รหัสลูกค้า (PEAK)</th><th>ชื่อลูกค้า</th><th style="text-align:center">เครือ Central</th><th class="num">ใบเสร็จปี '+commYear()+'</th><th class="num">ยอด Ex VAT</th><th>แก้ล่าสุด</th></tr></thead><tbody>'+
    (rows.length?rows.map(function(r){var a=agg[r.code]||{n:0,amt:0};return '<tr><td>'+esc(r.code)+'</td><td>'+esc(r.name)+'</td><td style="text-align:center"><button class="btn sm"'+(ed?'':' disabled')+' onclick="commSetCentral(\''+esc(r.code)+'\','+(!r.central)+')" style="min-width:56px;font-weight:700;'+(r.central?'background:var(--ok-soft,#e6f4ea);color:var(--ok)':'background:var(--tr1,#fde8e8);color:var(--bad)')+'">'+(r.central?'Y':'N')+'</button></td><td class="num">'+(a.n||'')+'</td><td class="num">'+(a.amt?money(a.amt):'')+'</td><td class="small muted">'+esc(r.at?th(r.at)+' · '+String(r.by).split('@')[0]:'')+'</td></tr>'}).join(''):'<tr><td colspan="6" class="empty">ไม่พบลูกค้า</td></tr>')+'</tbody></table></div></div>'};
window.clErrReset=function(){clErr='';CL=null;render()};
function ro(){toast('ค่าคอมดึงจากเว็บคอมมิชชั่นเดิม · บันทึกจ่าย / แก้ไข ให้ทำในเว็บเดิม (อัปเดตที่นี่ภายใน 10 นาที)')}
var EMPTY={v:'live',split:{},adj:[],hrSent:{},pmap:{},assign:{},excl:{},central:{},rules:{},pay:{},req:[],rq:0,notify:{cross:false,toSale:false,toFin:false,unassigned:false,day:1,time:'08:30'},approve:false};
function build(j){
  var pay={},rules={},byY={};
  (j.pay||[]).concat(j.payExtra||[]).forEach(function(p){var k=p.salesCode+'|'+p.year+'|'+p.month,x=pay[k]=pay[k]||{amount:0,paidMonth:'',note:'',by:'',approvedBy:'',at:'',items:[]};x.items.push({seq:p.seq||1,amount:p.amount,paidMonth:p.paidMonth||'',note:p.note||''})});
  Object.keys(pay).forEach(function(k){var x=pay[k],u=function(f){return x.items.map(function(i){return i[f]}).filter(function(v,i,A){return v&&A.indexOf(v)===i}).join(', ')};x.amount=Math.round(x.items.reduce(function(a,i){return a+i.amount},0)*100)/100;x.paidMonth=u('paidMonth');x.note=u('note')});
  (j.years||[]).forEach(function(y){rules[y]=Object.assign({},j.rules)});
  (j.lines||[]).forEach(function(l,i){(byY[l.year]=byY[l.year]||[]).push({key:l.key||('L'+l.year+'-'+i),code:l.code,date:l.date,month:l.month,inv:l.inv||'',pno:l.pno||'',cust:l.cust||l.custCode||'',custCode:l.custCode||'',central:!!l.central,amount:l.amount,tag:l.sales,sales:l.sales,src:l.tagSrc==='legacy'?'legacy':'peak',tsrc:l.tagSrc||'',invLink:l.invLink||'',excluded:!!l.excluded,desc:l.desc||'',link:l.link||'',year:l.year,shift:l.shift||null})});
  Object.keys(byY).forEach(function(y){byY[y].sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:a.code<b.code?-1:1})});
  B={j:j,byY:byY,C:Object.assign({},EMPTY,{rules:rules,pay:pay})};
  COMM_SALES=j.sales.slice();
  try{Object.keys(pay).forEach(function(k){var a=k.split('|');pay[k].st=commStmtData(a[0],+a[1],+a[2])})}catch(e){}
}
function pull(done){if(busy)return;busy=true;var n=++seq,who=ME;
  apiCall('/app/comm/boot').then(function(j){if(n!==seq||ME!==who)return;busy=false;msg='';at=Date.now();build(j);if(VIEW==='comm'||done)render()})
  .catch(function(e){if(n!==seq||ME!==who)return;busy=false;B=null;msg=e.status===403?'none':(e.status?e.message:'เชื่อมต่อระบบไม่ได้');if(VIEW==='comm')render()})}
window.commReload=function(){B=null;msg='';CL=null;pull(true)};
pname=function(no){var v=o.pn(no);if(v||!on()||!B||!no)return v;var p=B.j.pname||{};return p[no]||p[String(no).split('-')[0]]||''};
commData=function(){return on()?(B?B.C:EMPTY):o.data()};
commLines=function(y){return on()?(B?(B.byY[y]||[]).slice():[]):o.lines(y)};
commClaw=function(y){return on()?[]:o.claw(y)};
commMe=function(){return on()?(B?B.j.me||'':''):o.me()};
commYears=function(){return on()&&B?B.j.years.slice():o.years()};
commYear=function(){if(!on()||!B)return o.year();var ys=B.j.years;return ys.indexOf(S.commY)>=0?S.commY:ys[ys.length-1]};
// เขียนข้อมูล → ทำในเว็บเดิม
['commPayModal','commPaySubmit','commPayDel','commDecide','commReqAll','commAssign','commExcl','commSetCentral','commRuleSave','commRuleAdd','commNotifySave','commSplitEdit','commSplitSave','commSplitDel','commPayrollSent'].forEach(function(f){
  var x=window[f];if(typeof x!=='function')return;window[f]=function(){if(on()){if(LIVE[f]&&pri())return LIVE[f].apply(this,arguments);ro();return}return x.apply(this,arguments)}});
function th(iso){if(!iso)return '';var d=new Date(new Date(iso).getTime()+7*36e5);return isNaN(d)?'':d.toISOString().slice(0,16).replace('T',' ')}
VIEWS.comm=function(){if(!on())return o.view();
  if(!B){if(!busy&&!msg)pull();return '<div class="card empty" style="padding:30px">'+(msg==='none'?'ไม่มีสิทธิ์ดูค่าคอมมิชชั่น':msg?'⚠️ '+esc(msg)+'<br><button class="btn sm" style="margin-top:10px" onclick="commReload()">ลองใหม่</button>':'กำลังโหลดข้อมูลค่าคอม…')+'</div>'}
  if(Date.now()-at>5*60000)pull();
  var j=B.j,cy=j.cutoff?MONTHS[+j.cutoff.slice(4)-1]+' '+(+j.cutoff.slice(0,4)+543):'';
  return '<div class="card section" style="background:var(--warn-soft);border:0;padding:10px 14px">'+(pri()?'☁️ <b>ข้อมูลค่าคอมอยู่บน Cloudflare</b> · ใช้ร่วมกับเว็บคอมมิชชั่นเดิม · บันทึกจ่าย / ตั้งค่า Central / ติ๊กไม่คิดค่าคอม ได้ทั้งที่นี่และเว็บเดิม · กำหนดพนักงานขายให้ใส่ tag ใน PEAK':'📜 <b>ข้อมูลจริงจากเว็บคอมมิชชั่นเดิม</b> · ดูอย่างเดียว · บันทึกจ่าย / ตั้งค่า Central / ติ๊กไม่คิดค่าคอม ให้ทำในเว็บเดิม')+
    '<div class="small muted">ยอดถึง '+esc(cy)+' จากชีตเดิม · หลังจากนั้นคิดจากใบเสร็จ PEAK'+(j.lastReceipt?' (ล่าสุด '+esc(j.lastReceipt)+')':'')+(j.syncedAt?' · ดึงข้อมูลล่าสุด '+esc(th(j.syncedAt)):'')+' · <a href="#" onclick="commReload();return false">โหลดใหม่</a></div></div>'+o.view()};
var r0=render;render=function(){r0();if(on()&&VIEW==='comm'&&B){var b=document.querySelector('.banner');if(b){b.textContent=pri()?'✅ ข้อมูลจริง · ค่าคอมบน Cloudflare (ใช้ร่วมกับเว็บเดิม) + ใบเสร็จ PEAK':'✅ ข้อมูลจริง · ค่าคอมจากเว็บคอมมิชชั่นเดิม + ใบเสร็จ PEAK (ดูอย่างเดียว)';b.style.background='var(--ok-soft)';b.style.color='var(--ok)'}}};
start=function(){o.start();if(on())pull()};
logout=function(){seq++;B=null;CL=null;msg='';busy=false;COMM_SALES=o.sales;o.logout()};
/* ปุ่ม "ดึงจาก PEAK ใหม่" (2026-12-20): บัญชีเติม tag พนักงานขายใน PEAK ภายหลัง → ดึงใบที่ยังไม่มี tag ใหม่ทันที (ระบบดึงเองทุกชั่วโมงด้วย) */
var unBase=commUnassigned,tagBusy=false;
/* 2026-12-20 ผู้ใช้กำหนด: Sale อ้างอิง Invoice ของบรรทัดเป็นหลัก · inv ไม่มี tag → ใช้ tag ใบเสร็จ → ไม่ระบุ · inv ไม่มี tag ต้องแจ้งให้เติมใน PEAK */
function invNoTag(year){var L=commLines(year).filter(function(l){return l.src==='peak'&&l.tsrc!=='invoice'&&!l.excluded}),m={},o=[];
  L.forEach(function(l){var k=l.inv||('(ไม่มีเลข inv) '+l.code);var g=m[k];if(!g){g=m[k]={inv:l.inv,link:l.invLink,rc:{},cust:l.cust,sales:{},amt:0,date:l.date};o.push(g)}g.rc[l.code]=1;g.sales[l.tsrc==='receipt'?l.sales:'-']=1;g.amt+=l.amount;if(l.date>g.date)g.date=l.date});
  o.sort(function(a,b){return a.date<b.date?1:-1});return o}
function invNoTagCard(year){var G=invNoTag(year);if(!G.length)return '<div class="card section" style="padding:10px 14px;background:var(--ok-soft);border:0">✅ Invoice ทุกใบที่มีการรับชำระปี '+year+' มี tag พนักงานขายแล้ว</div>';
  var nUn=G.filter(function(g){return g.sales['-']}).length,amt=G.reduce(function(a,g){return a+g.amt},0);
  return '<div class="card section" style="padding:0;border-left:4px solid var(--warn)"><details'+(nUn?' open':'')+'><summary style="cursor:pointer;padding:10px 14px">⚠️ <b>Invoice ที่ยังไม่มี tag “พนักงานขาย” ใน PEAK: '+G.length+' ใบ</b> · ฿'+money(amt)+(nUn?' · <b style="color:var(--bad)">'+nUn+' ใบยังไม่ได้ค่าคอม</b>':'')+' <span class="small muted">— กรุณาเติม tag ที่ Invoice ใน PEAK แล้วกด “ดึงจาก PEAK ใหม่” (ระหว่างนี้ใช้ tag ของใบเสร็จแทน ถ้ามี)</span></summary>'+
    '<div class="tbl-wrap" style="max-height:45vh;overflow:auto"><table class="cm-t"><thead style="position:sticky;top:0;background:var(--head);z-index:1"><tr><th>Invoice <span class="small muted">(กดเปิดใน PEAK)</span></th><th>ใบเสร็จ</th><th>รับชำระล่าสุด</th><th>ลูกค้า</th><th>ตอนนี้คิดให้</th><th class="num">ยอด Ex VAT</th></tr></thead><tbody>'+
    G.map(function(g){var s=Object.keys(g.sales);return '<tr><td><b>'+(g.inv?commInvA(g.inv,g.link):'—')+'</b></td><td class="small">'+esc(Object.keys(g.rc).join(', '))+'</td><td>'+esc(g.date)+'</td><td>'+esc(cut(g.cust||'',28))+'</td><td>'+s.map(function(x){return x==='-'?'<span style="color:var(--bad)">ยังไม่ระบุ</span>':esc(x)+' <span class="small muted">(tag ใบเสร็จ)</span>'}).join(' · ')+'</td><td class="num">'+money(g.amt)+'</td></tr>'}).join('')+'</tbody></table></div></details></div>'}
window.commInvNoTag=invNoTag;
commUnassigned=function(year){var h=unBase(year);if(!on()||!B)return h;h=invNoTagCard(year)+h;if(!B.j.full)return h;
  var lt=B.j.tagRefresh?new Date(Date.parse(B.j.tagRefresh)+7*36e5).toISOString().replace('T',' ').slice(0,16):'';
  return '<div class="card section" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 14px"><button class="btn" id="commTagBtn" onclick="commTagRefresh()"'+(tagBusy?' disabled':'')+'>'+(tagBusy?'⏳ กำลังดึงจาก PEAK…':'🔄 ดึงจาก PEAK ใหม่')+'</button>'+
    '<span class="small muted">เติม tag "พนักงานขาย" ใน PEAK แล้วกดปุ่มนี้ ระบบดึงใบเสร็จ/ใบกำกับ 60 วันล่าสุดที่ยังไม่มี tag มาใหม่ · ระบบดึงเองทุกชั่วโมงอยู่แล้ว · ใช้เวลาประมาณ 30 วินาที'+(lt?' · ดึงล่าสุด '+esc(lt)+' น.':'')+'</span></div>'+h};
window.commTagRefresh=function(){if(tagBusy)return;tagBusy=true;render();
  apiCall('/app/comm/refresh-tags',{method:'POST',body:{}}).then(function(r){tagBusy=false;toast('ดึงจาก PEAK แล้ว '+r.checked+' ใบ · ได้ tag พนักงานขาย '+r.tagged+' ใบ'+(r.left?' · เหลือ '+r.left+' ใบ (กดอีกครั้ง)':'')+(r.errors?' · ผิดพลาด '+r.errors:''));commReload()})
  .catch(function(e){tagBusy=false;toast('ดึงไม่สำเร็จ: '+(e.message||e));render()})};
})();
