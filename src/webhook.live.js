/* Push Media Center · เมนู "Webhook PEAK" (Worker /app/peak/webhook) · ใช้เมื่อล็อกอินจริงเท่านั้น */
(function(){
var D=null,seq=0,msg='',f='',pg=0,at=0;
var TY={ApiInvoice:'ใบแจ้งหนี้',ApiReceipt:'ใบเสร็จรับเงิน',ApiExpense:'ค่าใช้จ่าย',ApiPurchaseOrder:'ใบสั่งซื้อ',ApiBillingNote:'ใบวางบิล',ApiCreditNote:'ใบลดหนี้',ApiBillingNoteExpense:'ใบรวมจ่าย',ApiCreditNoteExpense:'ใบรับลดหนี้',ApiDepositExpense:'มัดจำจ่าย',ApiContact:'ผู้ติดต่อ',ApiProduct:'สินค้า',ApiQuotation:'ใบเสนอราคา'};
var EV={Create:'สร้าง',Edit:'แก้ไข',PaidPayment:'บันทึกจ่าย/รับเงิน',Void:'ยกเลิก',Approve:'อนุมัติ',Delete:'ลบ'};
var ST={ok:['สำเร็จ','p-ok'],sent:['ส่งแล้ว','p-ok'],skip:['ไม่ต้องบันทึก','p-info'],off:['ปิดอยู่','p-info'],pending:['รอทำ','p-wait'],failed:['ไม่สำเร็จ รอลองใหม่','p-bad'],giveup:['ไม่สำเร็จ','p-bad']};
function th(s){if(!s)return '-';var d=new Date(s);return isNaN(d)?'-':d.toLocaleString('th-TH',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
function n0(v){return Number(v||0).toLocaleString('en-US')}
function pill(s,note){var x=ST[s]||[s||'-','p-info'];return '<span class="pill '+x[1]+'" style="font-size:11px">'+esc(x[0])+'</span>'+(note?'<div class="small muted" style="white-space:normal;max-width:320px">'+esc(note)+'</div>':'')}
function show(){if(VIEW==='webhook'&&!$('modal').classList.contains('show'))render()}
function load(){var n=++seq,who=ME;at=Date.now();apiCall('/app/peak/webhook?pg='+pg+(f?'&f='+f:'')).then(function(j){if(n!==seq||ME!==who)return;D=j;msg='';show()})
  .catch(function(e){if(n!==seq||ME!==who)return;if(e.status===401){logout();return}msg=e.status?e.message:'เชื่อมต่อระบบไม่ได้';D=null;show()})}
function card(l,v,s,c){return '<div class="card" style="margin:0;padding:12px 14px"><span class="small muted">'+l+'</span><div style="font-weight:600;margin-top:4px'+(c?';color:'+c:'')+'">'+v+'</div>'+(s?'<div class="small muted">'+s+'</div>':'')+'</div>'}
VIEWS.webhook=function(){
  if(!ME)return '<div class="card empty">เมนูนี้ใช้ได้เมื่อล็อกอินด้วยบัญชีบริษัท</div>';
  if(!can('peak_view')||!can('pk_all'))return '<div class="card empty">หน้านี้เปิดให้ผู้ที่มีสิทธิ์ดูข้อมูล PEAK ทั้งหมดเท่านั้น</div>';
  if(!D)return '<div class="card empty">'+(msg?esc(msg)+'<br><br><button class="btn sm" data-wh="reload">ลองใหม่</button>':'กำลังโหลดข้อมูล…')+'</div>';
  var s=D.sum||{},h='';
  if(!D.ready)h+='<div class="card section" style="border-left:4px solid var(--bad)!important;padding:8px 12px">🔴 <b>ยังไม่ได้ตั้งรหัส webhook ใน Cloudflare</b></div>';
  else if(!s.n)h+='<div class="card section" style="background:var(--warn-soft);padding:8px 12px">ยังไม่เคยได้รับ webhook จาก PEAK</div>';
  h+='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:14px">'+
    card('ได้รับล่าสุด',th(s.last),s.first?'เริ่มรับ '+th(s.first):'')+card('วันนี้',n0(s.today)+' รายการ','7 วันล่าสุด '+n0(s.week)+' รายการ')+
    card('ไม่สำเร็จ',n0(s.bad)+' รายการ',s.pending?'กำลังทำ '+n0(s.pending):'',s.bad?'var(--bad)':'var(--ok)')+
    card('ส่งต่อให้ชีต PEAK-API',D.forward?'เปิด':'ปิด','',D.forward?'var(--ok)':'var(--bad)')+
    card('ถูกปฏิเสธ (รหัสไม่ถูกต้อง)',n0(D.rejected.n)+' ครั้ง',D.rejected.last?'ล่าสุด '+th(D.rejected.last):'')+'</div>';
  if(D.types.length)h+='<p class="small muted" style="margin:0 0 10px">7 วันล่าสุด: '+D.types.map(function(t){return esc(TY[t.type]||t.type||'ไม่ระบุ')+' <b>'+n0(t.n)+'</b>'}).join(' · ')+'</p>';
  h+='<div class="row" style="gap:8px;margin-bottom:10px"><div class="tabs" style="margin:0">'+[['','ทั้งหมด'],['bad','ไม่สำเร็จ'],['skip','ไม่ต้องบันทึก']].map(function(t){return '<button class="tab'+(f===t[0]?' on':'')+'" data-wh="f" data-v="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div><span class="sp"></span><button class="btn sm" data-wh="reload">โหลดใหม่</button></div>';
  if(!D.rows.length)return h+'<div class="card empty">ไม่มีรายการ</div>';
  h+='<div class="card" style="padding:0"><div class="tbl-wrap"><table style="width:100%"><thead><tr><th>เวลา</th><th>เอกสาร</th><th>เหตุการณ์</th><th>เลขที่ / รหัส</th><th>บันทึกในระบบ</th><th>ส่งต่อให้ชีต</th></tr></thead><tbody>'+D.rows.map(function(r){
    return '<tr><td class="small" style="white-space:nowrap">'+th(r.at)+'</td><td>'+esc(TY[r.type]||r.type||'-')+'</td><td>'+esc(EV[r.event]||r.event||'-')+'</td><td><b>'+(r.code?esc(r.code):'<span class="muted">ไม่แสดง</span>')+'</b></td><td>'+pill(r.sy,r.sy==='skip'?'':r.snote)+'</td><td>'+pill(r.fw,r.fnote)+'</td></tr>'}).join('')+'</tbody></table></div></div>';
  var pages=Math.max(1,Math.ceil(D.total/50));
  if(pages>1)h+='<div class="row" style="gap:8px;margin-top:10px"><button class="btn sm" data-wh="pg" data-v="'+(pg-1)+'"'+(pg?'':' disabled')+'>‹ ก่อนหน้า</button><span class="small">หน้า '+(pg+1)+' / '+pages+'</span><button class="btn sm" data-wh="pg" data-v="'+(pg+1)+'"'+(pg+1<pages?'':' disabled')+'>ถัดไป ›</button></div>';
  return h+'<p class="small muted" style="margin-top:8px">PEAK แจ้งทันทีเมื่อมีการสร้างหรือแก้เอกสาร · ไม่สำเร็จ ระบบลองใหม่เองทุก 10 นาที · “ไม่ต้องบันทึก” เช่น ผู้ติดต่อ ระบบดึงแยกวันละครั้ง · เก็บประวัติ 90 วัน</p>'};
VIEWS.webhook.after=function(){if(ME&&can('peak_view')&&can('pk_all')&&Date.now()-at>30000)load()};
setInterval(function(){if(ME&&VIEW==='webhook'&&document.visibilityState==='visible'&&!$('modal').classList.contains('show'))load()},60000);
document.addEventListener('click',function(ev){var el=ev.target.closest&&ev.target.closest('[data-wh]');if(!el||!ME||el.disabled)return;var a=el.dataset.wh,v=el.dataset.v;
  if(a==='f'){f=v;pg=0}else if(a==='pg')pg=+v;D=null;msg='';at=Date.now();render();load()});
var r0=render;render=function(){r0();if(ME&&VIEW==='webhook'){var bn=document.querySelector('.banner');bn.textContent='✅ ข้อมูลจริงจาก PEAK · อ่านอย่างเดียว';bn.style.background='var(--ok-soft)';bn.style.color='var(--ok)'}};
var lo=logout;logout=function(){seq++;D=null;msg='';f='';pg=0;at=0;lo()};
})();
