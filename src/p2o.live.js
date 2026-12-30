/* Push Media Center · เมนู "PEAK UAT ⇄ Odoo dev" (คู่ทดสอบ · Worker /app/p2o/*) · ตอนนี้: ผู้ติดต่อ PEAK UAT → Odoo dev · ใช้เมื่อล็อกอินจริงเท่านั้น */
(function(){
var D=null,DS={},seq=0,msg='',tab='rows',busy=false;
// คู่ที่กำลังดู: หน้า Odoo ⇄ PEAK = PEAK จริง → Odoo จริง (prod) · หน้านี้ = PEAK UAT → Odoo dev (dev)
function T(){return VIEW==='odoo'?'prod':'dev'}
function on(){return VIEW==='p2o'||(VIEW==='odoo'&&window.realDir==='p2o')}
function PN(){return T()==='prod'?'PEAK จริง':'PEAK UAT'}
function ON(){return T()==='prod'?'Odoo จริง':'Odoo dev'}window.p2oDir='p2o';
var ST={plan:['จะทำ (ทดลอง)','p-info'],done:['ทำแล้ว','p-ok'],same:['ตรงกันแล้ว','p-ok'],held:['รอตรวจ','p-bad'],failed:['ไม่สำเร็จ','p-bad'],skip:['ข้าม','p-wait']};
var ACT={create:'สร้างใน Odoo',write:'แก้ใน Odoo',none:'-',skip:'-'};
function th(s){if(!s)return '-';var d=new Date(s);return isNaN(d)?s:d.toLocaleString('th-TH',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
function pill(s){var x=ST[s]||[s,'p-info'];return '<span class="pill '+x[1]+'" style="font-size:11px">'+esc(x[0])+'</span>'}
function load(){var n=++seq,who=ME,t=T();apiCall('/app/p2o/status?t='+t).then(function(j){if(n!==seq||ME!==who)return;DS[t]=j;msg='';if(on()&&!$('modal').classList.contains('show'))render()})
  .catch(function(e){if(n!==seq||ME!==who)return;if(e.status===401){logout();return}msg=e.status?e.message:'เชื่อมต่อระบบไม่ได้';if(on())render()})}
function post(p,b,ok){if(busy)return;busy=true;var who=ME;apiCall('/app/p2o/'+p+'?t='+T(),{method:'POST',body:b||{}}).then(function(){if(ME!==who)return;busy=false;toast(ok);load()}).catch(function(e){busy=false;toast(e.status?e.message:'เชื่อมต่อไม่ได้')})}
function val(v){return v===true?'ใช่':v===false?'ไม่ใช่':v==null||v===''?'(ว่าง)':String(v)}
function row(r,act){
  var d=(r.diff||[]).map(function(x){return '• '+esc(x.label)+': <span class="muted">'+esc(val(x.from))+'</span> → <b>'+esc(val(x.to))+'</b>'});
  var w=(r.warns||[]).map(function(x){return '⚠️ '+esc(x)}).concat(r.err?['❌ '+esc(r.err)]:[]);
  return '<tr><td class="small">'+th(r.at)+'<div class="muted">'+esc(r.event||'')+'</div></td><td><b>'+esc(r.code||'-')+'</b><div class="small muted">'+esc(r.name||'')+'</div></td>'+
  '<td>'+pill(r.status)+'<div class="small muted">'+esc(ACT[r.action]||r.action)+(r.mode==='dry'?' · ทดลอง':'')+'</div></td>'+
  '<td class="small" style="white-space:normal;min-width:280px">'+(d.concat(w).join('<br>')||'<span class="muted">-</span>')+'</td>'+
  (act==='redo'?'<td style="white-space:nowrap">'+(D.admin&&/plan|failed|held/.test(r.status)?'<button class="btn sm" data-p2="redo" data-v="'+r.id+'">ทำใหม่</button>':'')+'</td>':act?'<td style="white-space:nowrap">'+(D.admin?'<button class="btn sm" data-p2="redo" data-v="'+r.id+'">ทำใหม่</button> ':'')+'<button class="btn sm" data-p2="ack" data-v="'+r.id+'">รับทราบ</button></td>':'')+'</tr>'}
function table(L,act){if(!L.length)return '<div class="card empty">ไม่มีรายการ</div>';
  return '<div class="card" style="padding:0"><div class="tbl-wrap"><table style="width:100%"><thead><tr><th>เวลา</th><th>รหัส / ชื่อ</th><th>ผล</th><th>รายละเอียด</th>'+(act?'<th></th>':'')+'</tr></thead><tbody>'+L.map(function(r){return row(r,act)}).join('')+'</tbody></table></div></div>'}
VIEWS.p2o=function(){return pane('dev')};
function pane(t){var real=t==='prod';D=DS[t]||null;
  if(!ME)return '<div class="card empty">เมนูนี้ใช้ได้เมื่อล็อกอินด้วยบัญชีบริษัท</div>';
  if(!can('odoo_view')&&!can('perm_admin'))return '<div class="card empty">ไม่มีสิทธิ์ใช้งานส่วนนี้</div>';
  if(!D)return '<div class="card empty">'+(msg?esc(msg)+'<br><br><button class="btn sm" data-p2="reload">ลองใหม่</button>':'กำลังโหลดข้อมูล…')+'</div>';
  var dt=real?'':'<div class="tabs" style="margin-bottom:12px">'+[['p2o','PEAK UAT → Odoo dev (ผู้ติดต่อ)'],['o2p','Odoo dev → PEAK UAT (ผู้ติดต่อ · สินค้า · PO)']].map(function(t){return '<button class="tab'+(window.p2oDir===t[0]?' on':'')+'" data-p2="dir" data-v="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div>';
  if(!real&&window.p2oDir==='o2p')return '<div class="card section" style="padding:10px 14px;background:var(--warn-soft)">🧪 <b>คู่ทดสอบ</b> · Odoo dev ⇄ PEAK UAT · ไม่มีผลกับ PEAK จริงหรือ Odoo จริง</div>'+dt+(window.odooPane?window.odooPane():'');
  if(!D.target)return dt+'<div class="card empty">ระบบ '+PN()+' → '+ON()+' ยังไม่เปิดใช้</div>';
  var l=D.last||{},pl=D.poll||{},cnt={};(D.counts||[]).forEach(function(c){cnt[c.status]=c.n});var wh=D.webhook||{};
  var h=real?'<div class="card section" style="padding:10px 14px">✅ <b>ใช้งานจริง</b> · PEAK จริง → Odoo จริง<div class="small muted" style="margin-top:4px">ผู้ติดต่อใหม่ใน PEAK ตั้งแต่ 1 ม.ค. 2570 → สร้างใน Odoo · รายที่มีใน Odoo แล้วไม่ถูกแก้ (ขึ้นเป็น “ข้าม”)'+(Date.now()<Date.parse(D.start+'T00:00:00+07:00')?' · <b>ตอนนี้ยังไม่ถึงวันเริ่ม ระบบยังไม่ส่งอะไร</b>':'')+'</div></div>':'<div class="card section" style="padding:10px 14px;background:var(--warn-soft)">🧪 <b>คู่ทดสอบ</b> · PEAK UAT ⇄ Odoo dev · ไม่มีผลกับ PEAK จริงหรือ Odoo จริง<div class="small muted" style="margin-top:4px">ตอนนี้มีทางเดียว: ผู้ติดต่อที่สร้าง/แก้ใน PEAK UAT → Odoo dev (ระบบดึงรายชื่อจาก PEAK UAT ทุก 5 นาที · ค้นด้วยรหัส · ไม่ลบ · ค่าว่างใน PEAK ไม่ล้างค่าใน Odoo)</div></div>';
  if(!D.write)h+='<div class="card section" style="border-left:4px solid var(--info,#3b82f6)!important;padding:8px 12px">🔍 <b>โหมดทดลอง (dry-run)</b> — บันทึกเฉพาะว่าจะสร้าง/แก้อะไร ยังไม่เขียนลง '+ON()+'</div>';
  if(D.enabled&&l.ok===false)h+='<div class="card section" style="border-left:4px solid var(--bad)!important;padding:8px 12px">🔴 <b>รอบล่าสุดมีปัญหา</b> — '+esc(l.err||'')+'</div>';
  h+=dt;
  h+='<div class="kpis" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:14px">'+
    [['สถานะ',D.enabled?'<span style="color:var(--ok)">● ทำงาน (ทุก 5 นาที)</span>':'<span style="color:var(--bad)">● พักอยู่</span>'],['โหมด',D.write?'<span style="color:var(--bad)">เขียนจริงลง '+ON()+'</span>':'ทดลอง (ไม่เขียน)'],
     ['รอบล่าสุด',th(l.at)+(l.at?'<div class="small muted">ผู้ติดต่อ '+(l.events||0)+' รายการ</div>':'')],real?['webhook ผู้ติดต่อจาก PEAK',(wh.n||0)+' รายการ<div class="small muted">ล่าสุด '+th(wh.last)+'</div>']:['ดึงผู้ติดต่อจาก PEAK UAT',(pl.err?'<span style="color:var(--bad)">ไม่สำเร็จ</span><div class="small muted" style="white-space:normal">'+esc(pl.err)+'</div>':th(pl.at)+'<div class="small muted">'+(pl.baseline!=null?'รอบแรก: จำไว้ '+pl.baseline+' ราย':'ใหม่ '+(pl.added||0)+' · แก้ '+(pl.changed||0)+' · ทั้งหมด '+(pl.seen||0))+(pl.partial?' (ยังดึงไม่ครบ)':'')+'</div>')],['รอทำ',(D.pending||0)+' รายการ'+(real?'':'<div class="small muted">webhook UAT '+(wh.n||0)+' · ล่าสุด '+th(wh.last)+'</div>')],
     ['ผล',(cnt.plan||0)+' จะทำ · '+(cnt.done||0)+' ทำแล้ว<div class="small muted">รอตรวจ '+(cnt.held||0)+' · ไม่สำเร็จ '+(cnt.failed||0)+'</div>']].map(function(x){return '<div class="card" style="margin:0;padding:12px 14px"><span class="small muted">'+x[0]+'</span><div style="font-weight:600;margin-top:4px">'+x[1]+'</div></div>'}).join('')+'</div>';
  if(D.admin)h+='<div class="row" style="gap:8px;margin-bottom:12px;flex-wrap:wrap"><button class="btn sm '+(D.enabled?'bad':'ok')+'" data-p2="enable">'+(D.enabled?'⏸ พัก':'▶ เปิด')+'</button><button class="btn sm '+(D.write?'':'bad')+'" data-p2="write">'+(D.write?'🔍 กลับเป็นโหมดทดลอง':'✍️ เปลี่ยนเป็นเขียนจริง')+'</button>'+(D.enabled?'<button class="btn sm" data-p2="run">ทำรอบนี้เลย</button>':'')+'<button class="btn sm" data-p2="reload">โหลดใหม่</button></div>';
  var tabs=[['rows','รายการล่าสุด'],['alert','⚠️ ต้องดู ('+D.alerts.length+')']];
  h+='<div class="tabs">'+tabs.map(function(t){return '<button class="tab'+(tab===t[0]?' on':'')+'" data-p2="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div>';
  h+=tab==='alert'?(D.alerts.length?'<p class="small muted">กด “รับทราบ” เพื่อซ่อน'+(D.admin?' · “ทำใหม่” = ทำ webhook นี้อีกรอบ (เช่น หลังแก้รหัสใน Odoo หรือหลังเปลี่ยนเป็นเขียนจริง)':'')+'</p>':'')+table(D.alerts,true):table(D.rows,D.admin?'redo':false);
  return h}
window.p2oPane=pane;
window.p2oPaneAfter=function(){if(ME&&(!DS.prod||Date.now()-(window.p2oPaneAfter.at||0)>30000)){window.p2oPaneAfter.at=Date.now();load()}};
VIEWS.p2o.after=function(){if(window.p2oDir==='o2p'&&window.odooPaneAfter)window.odooPaneAfter();if(ME&&(!DS.dev||Date.now()-(VIEWS.p2o.at||0)>30000)){VIEWS.p2o.at=Date.now();load()}};
setInterval(function(){if(ME&&on()&&document.visibilityState==='visible'&&!$('modal').classList.contains('show'))load()},60000);
document.addEventListener('click',function(ev){var el=ev.target.closest&&ev.target.closest('[data-p2]');if(!el||!ME)return;var a=el.dataset.p2,v=el.dataset.v;
  if(a==='dir'){window.p2oDir=v;render();VIEWS.p2o.after()}
  else if(a==='tab'){tab=v;render()}else if(a==='reload'){DS[T()]=D=null;render();load()}
  else if(a==='ack')post('ack',{id:+v},'รับทราบแล้ว');
  else if(a==='redo')confirmBox('ทำรายการนี้ใหม่'+(D.write?' (โหมดเขียนจริง: จะเขียนลง '+ON()+')':' (โหมดทดลอง)')+'?',function(){post('redo',{id:+v},'เริ่มแล้ว ผลจะขึ้นภายใน 1–2 นาที')});
  else if(a==='enable'){var on=!D.enabled;confirmBox(on?'เปิดการส่งผู้ติดต่อ '+PN()+' → '+ON()+'?':'พักการส่ง? (webhook ที่เข้ามาระหว่างพักจะรอทำเมื่อเปิดอีกครั้ง)',function(){post('enable',{on:on},on?'เปิดแล้ว':'พักแล้ว')})}
  else if(a==='write'){var w=!D.write;confirmBox(w?'เปลี่ยนเป็นเขียนจริงลง '+ON()+(T()==='prod'?'? (รายการต่อไปจะสร้างผู้ติดต่อใหม่ใน Odoo จริง)':'? (รายการต่อไปจะสร้าง/แก้ผู้ติดต่อใน '+ON()+')'):'กลับเป็นโหมดทดลอง? (บันทึกอย่างเดียว ไม่เขียน '+ON()+')',function(){post('write',{on:w},w?'เปลี่ยนเป็นเขียนจริงแล้ว':'กลับเป็นโหมดทดลองแล้ว')})}
  else if(a==='run')post('run',{},'เริ่มรอบแล้ว ผลจะขึ้นภายใน 1–2 นาที')});
var r0=render;render=function(){r0();if(ME&&VIEW==='p2o'){var bn=document.querySelector('.banner');if(bn)bn.textContent='🧪 PEAK UAT ⇄ Odoo dev'}};
var lo=logout;logout=function(){seq++;D=null;DS={};msg='';tab='rows';busy=false;window.p2oDir='p2o';lo()};
})();
