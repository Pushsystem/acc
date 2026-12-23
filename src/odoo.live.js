/* Push Media Center · เมนู "Odoo ⇄ PEAK" (Worker /app/odoo/*) · ใช้เมื่อล็อกอินจริงเท่านั้น */
(function(){
var D=null,seq=0,msg='',tab='alert',busy=false;
var KIND={contact:'ผู้ติดต่อ',product:'สินค้า',po:'ใบสั่งซื้อ'};
var ST={sent:['ส่งแล้ว','p-ok'],warn:['ส่งแล้ว มีข้อสังเกต','p-wait'],held:['รอตรวจ','p-bad'],failed:['ส่งไม่สำเร็จ','p-bad'],edited:['แก้ใน Odoo รออนุมัติ','p-wait'],cancelled:['ยกเลิกใน Odoo','p-bad'],locked:['PEAK อนุมัติแล้ว แก้เอง','p-bad'],sending:['กำลังส่ง','p-info']};
function th(s){if(!s)return '-';var d=new Date(s.indexOf('T')>0?s:s.replace(' ','T')+'Z');return isNaN(d)?s:d.toLocaleString('th-TH',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
function pill(s){var x=ST[s]||[s,'p-info'];return '<span class="pill '+x[1]+'" style="font-size:11px">'+esc(x[0])+'</span>'}
// ชื่อต้นทาง/ปลายทางตามที่ Worker บอก (source: prod | dev · Worker รุ่นเก่าไม่ส่งมา = Odoo จริง ซึ่งใช้อยู่ตั้งแต่ 2026-12-18)
function src(){return D&&D.source==='dev'?'Odoo ทดสอบ':'Odoo จริง'}
function dst(){return D&&D.target==='prod'?'PEAK จริง':'PEAK ทดสอบ (UAT)'}
function load(){var n=++seq,who=ME;apiCall('/app/odoo/status').then(function(j){if(n!==seq||ME!==who)return;D=j;msg='';if((VIEW==='odoo'||VIEW==='p2o')&&!$('modal').classList.contains('show'))render()})
  .catch(function(e){if(n!==seq||ME!==who)return;if(e.status===401){logout();return}msg=e.status?e.message:'เชื่อมต่อระบบไม่ได้';if(VIEW==='odoo'||VIEW==='p2o')render()})}
function post(p,b,ok){if(busy)return;busy=true;var who=ME;apiCall('/app/odoo/'+p,{method:'POST',body:b||{}}).then(function(){if(ME!==who)return;busy=false;toast(ok);load()}).catch(function(e){busy=false;toast(e.status?e.message:'เชื่อมต่อไม่ได้')})}
function row(r,act){var w=(r.warns||[]).concat(r.err?['ผิดพลาด: '+r.err]:[]);
  return '<tr><td>'+esc(KIND[r.kind]||r.kind)+'</td><td><b>'+esc(r.key.split('#')[0])+'</b>'+(r.key.indexOf('#')>0?' <span class="small muted">(ซ้ำ)</span>':'')+'<div class="small muted">'+esc(r.title||'')+'</div></td><td>'+pill(r.status)+(r.action?'<div class="small muted">'+esc(r.action)+'</div>':'')+'</td>'+
  '<td class="small" style="white-space:normal;min-width:260px">'+(w.length?w.map(function(x){return '• '+esc(x)}).join('<br>'):'<span class="muted">-</span>')+'</td><td class="small">'+th(r.updated_at)+'</td>'+
  (act?'<td style="white-space:nowrap">'+(D.admin&&/held|failed|warn/.test(r.status)&&r.key.indexOf('#')<0&&!(r.kind==='po'&&/มีใน PEAK อยู่แล้ว/.test((r.warns||[]).join(' ')))?'<button class="btn sm" data-od="retry" data-k="'+esc(r.kind)+'" data-v="'+esc(r.key)+'">ส่งใหม่</button> ':'')+'<button class="btn sm" data-od="ack" data-k="'+esc(r.kind)+'" data-v="'+esc(r.key)+'">รับทราบ</button></td>':'')+'</tr>'}
// ใบสั่งซื้อสินทรัพย์: ระบบสร้างใน PEAK ไม่ได้ (API ไม่รองรับ · ใบปกติคิดค่าเสื่อมไม่ได้) → ฝ่ายบัญชีสร้างเองแล้วใส่เลข POA กลับ
var AST={wait:['รอสร้างใน PEAK','p-wait'],done:['สร้างแล้ว','p-ok'],changed:['แก้ใน Odoo หลังสร้าง','p-bad'],cancelled:['ยกเลิก','p-bad']};
function n2(x){return Number(x||0).toLocaleString('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2})}
function assetCard(a){var d=a.data||{},v=d.vendor||{},x=AST[a.status]||[a.status,'p-info'];
  var h='<div class="card section" style="padding:12px 14px'+(a.status==='changed'||a.status==='cancelled'?';border-left:4px solid var(--bad)!important':'')+'"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><div><b>'+esc(a.po)+'</b> <span class="pill '+x[1]+'" style="font-size:11px">'+x[0]+'</span>'+(a.poa?' <span class="small">→ <b>'+esc(a.poa)+'</b></span>':'')+
    '<div class="small">ผู้ขาย: <b>'+esc(v.code||'-')+'</b> '+esc(v.name||'')+(v.vat?' · เลขผู้เสียภาษี '+esc(v.vat):'')+'</div><div class="small muted">วันที่ '+esc(d.date||'-')+(d.project?' · โปรเจกต์ '+esc(d.project):'')+(d.dept?' · แผนก '+esc(d.dept):'')+(d.ref?' · อ้างอิง '+esc(d.ref):'')+'</div></div>'+
    '<div style="text-align:right"><span class="small muted">ยอดก่อน VAT</span><div style="font-weight:700;font-size:18px">'+n2(d.total)+'</div></div></div>';
  h+='<div class="tbl-wrap" style="margin-top:8px"><table style="width:100%"><thead><tr><th>รหัส</th><th>รายการ</th><th style="text-align:right">จำนวน</th><th style="text-align:right">ราคา/หน่วย</th><th style="text-align:right">ส่วนลด</th><th>VAT</th><th>บัญชี</th><th style="text-align:right">รวม</th></tr></thead><tbody>'+
    (d.lines||[]).map(function(l){return '<tr><td>'+esc(l.code||'-')+'</td><td style="white-space:normal">'+esc(l.description||l.product||'')+'</td><td style="text-align:right">'+esc(l.quantity)+'</td><td style="text-align:right">'+n2(l.price)+'</td><td style="text-align:right">'+(l.discount?esc(l.discount)+'%':'-')+'</td><td>'+(l.vat?esc(l.vat)+'%':'ไม่มี')+'</td><td>'+esc(l.account||'')+'</td><td style="text-align:right">'+n2(l.quantity*l.price*(1-(Number(l.discount)||0)/100))+'</td></tr>'}).join('')+'</tbody></table></div>';
  if((a.warns||[]).length)h+='<div class="small" style="color:var(--bad);margin-top:6px">'+a.warns.map(function(w){return '• '+esc(w)}).join('<br>')+'</div>';
  if(a.open)h+=a.status==='cancelled'?'<div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" data-od="asset" data-v="'+esc(a.po)+'">ยกเลิกใน PEAK แล้ว / รับทราบ</button></div>':
    '<div class="row" style="gap:8px;margin-top:8px;align-items:center"><input id="poa-'+esc(a.po)+'" placeholder="เลขใบสั่งซื้อสินทรัพย์ใน PEAK เช่น POA6912001" value="'+esc(a.poa||'')+'" style="max-width:320px;width:100%;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--card)"><button class="btn sm ok" data-od="asset" data-v="'+esc(a.po)+'">'+(a.status==='changed'?'แก้ใน PEAK แล้ว':'สร้างใน PEAK แล้ว')+'</button></div>';
  return h+'</div>'}
function assetTab(){var A=D.assets||[],op=A.filter(function(a){return a.open}),dn=A.filter(function(a){return !a.open});
  var h='<p class="small muted">บรรทัดหมวด PM / Office Supplies (ของใช้สิ้นเปลือง · อุปกรณ์สำนักงาน · เครื่องเขียน วัสดุ) และบัญชี 12xxxx ไม่ถูกส่งในใบสั่งซื้อปกติ · กรุณาสร้างที่เมนู <b>ใบสั่งซื้อสินทรัพย์</b> ใน '+dst()+' ตามรายการด้านล่าง แล้วใส่เลขที่ได้กลับมา</p>';
  h+=op.length?op.map(assetCard).join(''):'<div class="card empty">ไม่มีรายการรอสร้าง 🎉</div>';
  if(dn.length)h+='<h4 style="margin:16px 0 8px">ทำแล้ว (60 วันล่าสุด)</h4>'+dn.map(assetCard).join('');
  return h}
function table(L,act){if(!L.length)return '<div class="card empty">ไม่มีรายการ</div>';
  return '<div class="card" style="padding:0"><div class="tbl-wrap"><table style="width:100%"><thead><tr><th>ประเภท</th><th>รหัส / เลขที่</th><th>สถานะ</th><th>รายละเอียด</th><th>อัปเดต</th>'+(act?'<th></th>':'')+'</tr></thead><tbody>'+L.map(function(r){return row(r,act)}).join('')+'</tbody></table></div></div>'}
// หน้า "Odoo ⇄ PEAK" = คู่จริงเท่านั้น · ปลายทาง UAT (Odoo dev → PEAK UAT) แสดงในหน้า "PEAK UAT ⇄ Odoo dev" (window.odooPane)
VIEWS.odoo=function(){
  if(D&&D.target&&D.target!=='prod')return '<div class="card section" style="padding:14px 16px">🔒 <b>คู่จริง Odoo จริง ⇄ PEAK จริง ยังไม่เปิดใช้</b><div class="small muted" style="margin-top:6px">ตอนนี้ทดสอบคู่ Odoo dev ⇄ PEAK UAT อยู่ ดูได้ที่เมนู 🧪 PEAK UAT ⇄ Odoo dev · จะเปิดคู่จริงเมื่อผลทดสอบผ่านและได้รับการยืนยัน</div></div>';
  return odooPane()};
function odooPane(){
  if(!ME)return '<div class="card empty">เมนูนี้ใช้ได้เมื่อล็อกอินด้วยบัญชีบริษัท</div>';
  if(!can('odoo_view')&&!can('perm_admin'))return '<div class="card empty">ไม่มีสิทธิ์ใช้งานส่วนนี้</div>';
  if(!D)return '<div class="card empty">'+(msg?esc(msg)+'<br><br><button class="btn sm" data-od="reload">ลองใหม่</button>':'กำลังโหลดข้อมูล…')+'</div>';
  if(!D.target)return '<div class="card empty">ระบบส่ง Odoo → PEAK ยังไม่เปิดใช้</div>';
  var l=D.last||{},age=(Date.now()-new Date(D.lastOk||D.enabledAt||Date.now()))/6e4,wait=D.enabled&&!D.last&&age<=20,bad=D.enabled&&(age>20||l.ok===false),cnt={};(D.counts||[]).forEach(function(c){cnt[c.kind]=c});
  var h='<div class="card section" style="padding:10px 14px;'+(D.target==='uat'?'background:var(--warn-soft)':'')+'">'+(D.target==='uat'?'🧪 <b>ช่วงทดสอบ</b> · '+src()+' → '+dst()+' · อ่านจาก Odoo อย่างเดียว ไม่มีผลกับ PEAK จริง':'✅ <b>ใช้งานจริง</b> · '+src()+' → '+dst())+'</div>';
  if(bad)h+='<div class="card section" style="border-left:4px solid var(--bad)!important;padding:8px 12px">🔴 <b>รอบส่งล่าสุดมีปัญหา</b> — '+esc(l.err||('ไม่ได้ทำงานมา '+Math.round(age)+' นาที'))+'</div>';
  h+='<div class="kpis" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:14px">'+
    [['สถานะ',D.enabled?'<span style="color:var(--ok)">● ทำงาน (ทุก 5 นาที)</span>':'<span style="color:var(--bad)">● พักอยู่</span>'],['รอบล่าสุด',(wait?'รอรอบแรก (ไม่เกิน 5 นาที)':th(l.at))+(l.at?'<div class="small muted">ตรวจ '+(l.checked||0)+' · ส่ง '+(l.sent||0)+' · ไม่สำเร็จ '+(l.failed||0)+'</div>':'')],
     ['ส่งเฉพาะรายการหลัง',D.cutoff?th(D.cutoff):'เริ่มนับเมื่อรอบแรกทำงาน']].concat(['po','contact','product'].map(function(k){var c=cnt[k]||{};return [KIND[k],(c.sent||0)+' รายการที่ส่ง']})).map(function(x){return '<div class="card" style="margin:0;padding:12px 14px"><span class="small muted">'+x[0]+'</span><div style="font-weight:600;margin-top:4px">'+x[1]+'</div></div>'}).join('')+'</div>';
  if(D.admin)h+='<div class="row" style="gap:8px;margin-bottom:12px"><button class="btn sm '+(D.enabled?'bad':'ok')+'" data-od="enable">'+(D.enabled?'⏸ พักการส่ง':'▶ เปิดการส่ง')+'</button>'+(D.enabled?'<button class="btn sm" data-od="run">ส่งรอบนี้เลย</button>':'')+'<button class="btn sm" data-od="reload">โหลดใหม่</button></div>';
  var nA=(D.assets||[]).filter(function(a){return a.open}).length;
  var tabs=[['alert','⚠️ ต้องดู ('+D.alerts.length+')'],['asset','🏷 ใบสั่งซื้อสินทรัพย์'+(nA?' ('+nA+')':'')],['rows','รายการล่าสุด'],['log','ประวัติ']];
  h+='<div class="tabs">'+tabs.map(function(t){return '<button class="tab'+(tab===t[0]?' on':'')+'" data-od="tab" data-v="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div>';
  if(tab==='alert')h+=(D.alerts.length?'<p class="small muted">กด “รับทราบ” เพื่อซ่อนจนกว่าจะมีการเปลี่ยนแปลงอีก'+(D.admin?' · “ส่งใหม่” = ลองอีกรอบ (ผู้ติดต่อที่ถูกกันไว้ = ยืนยันว่าเป็นรายเดียวกันและให้แก้ทับใน PEAK)':'')+'</p>':'')+table(D.alerts,true);
  else if(tab==='asset')h+=assetTab();
  else if(tab==='rows')h+=table(D.rows,false);
  else h+=D.log.length?'<div class="card" style="padding:0"><div class="tbl-wrap"><table style="width:100%"><thead><tr><th>เวลา</th><th>ประเภท</th><th>รหัส</th><th>ผล</th><th>หมายเหตุ</th></tr></thead><tbody>'+D.log.map(function(x){return '<tr><td class="small">'+th(x.at)+'</td><td>'+esc(KIND[x.kind]||x.kind)+'</td><td>'+esc(x.key)+'</td><td>'+(ST[x.result]?pill(x.result):esc(x.result))+'</td><td class="small" style="white-space:normal">'+esc(x.note||'')+'</td></tr>'}).join('')+'</tbody></table></div></div>':'<div class="card empty">ยังไม่มีประวัติ</div>';
  return h}
window.odooPane=odooPane;
VIEWS.odoo.after=function(){if(ME&&(!D||Date.now()-(VIEWS.odoo.at||0)>30000)){VIEWS.odoo.at=Date.now();load()}};
window.odooPaneAfter=VIEWS.odoo.after;
setInterval(function(){if(ME&&(VIEW==='odoo'||(VIEW==='p2o'&&window.p2oDir==='o2p'))&&document.visibilityState==='visible'&&!$('modal').classList.contains('show'))load()},60000);
document.addEventListener('click',function(ev){var el=ev.target.closest&&ev.target.closest('[data-od]');if(!el||!ME)return;var a=el.dataset.od,k=el.dataset.k,v=el.dataset.v;
  if(a==='tab'){tab=v;render()}else if(a==='reload'){D=null;render();load()}
  else if(a==='ack')post('ack',{kind:k,key:v},'รับทราบแล้ว');
  else if(a==='asset'){var inp=document.getElementById('poa-'+v),poa=inp?inp.value.trim():'';if(inp&&!poa){toast('กรุณาใส่เลขใบสั่งซื้อสินทรัพย์จาก PEAK');inp.focus();return}post('asset',{po:v,poa:poa},inp?'บันทึก '+v+' → '+poa+' แล้ว':'รับทราบแล้ว')}
  else if(a==='retry')confirmBox('ส่ง '+v+' ใหม่ตอนนี้?'+(k==='contact'?' (ถ้าถูกกันไว้เพราะชื่อไม่ตรง ระบบจะแก้ข้อมูลใน PEAK ให้ตรงกับ Odoo)':''),function(){post('retry',{kind:k,key:v},'เริ่มส่งใหม่แล้ว ผลจะขึ้นภายใน 1–2 นาที (กดโหลดใหม่เพื่อดูผล)')});
  else if(a==='enable'){var on=!D.enabled;confirmBox(on?'เปิดการส่ง '+src()+' → '+dst()+' อัตโนมัติ?':'พักการส่ง '+src()+' → '+dst()+'? (รายการใหม่จะรอจนกว่าจะเปิดอีกครั้ง)',function(){post('enable',{on:on},on?'เปิดแล้ว':'พักแล้ว')})}
  else if(a==='run')post('run',{},'เริ่มรอบส่งแล้ว ผลจะขึ้นภายใน 1–2 นาที')});
var r0=render;render=function(){r0();if(ME&&VIEW==='odoo'){var bn=document.querySelector('.banner');bn.textContent=!D||!D.target?'🔄 Odoo ⇄ PEAK':(D.target==='prod'?'✅ ':'🧪 ')+src()+' → '+dst();bn.style.background=D&&D.target==='prod'?'var(--ok-soft)':'';bn.style.color=D&&D.target==='prod'?'var(--ok)':''}};
var lo=logout;logout=function(){seq++;D=null;msg='';tab='alert';busy=false;lo()};
})();
