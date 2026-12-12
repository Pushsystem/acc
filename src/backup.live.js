/* Push Media Center · เมนู "สำรองข้อมูล" (Worker /app/backup/*) · เฉพาะผู้ดูแลระบบ · ใช้เมื่อล็อกอินจริง */
(function(){
var D=null,msg='',seq=0,busy=false;
function th(s){if(!s)return '-';var d=new Date(s);return isNaN(d)?s:d.toLocaleString('th-TH',{day:'numeric',month:'short',year:'2-digit',hour:'2-digit',minute:'2-digit'})}
function mb(n){return n?(n/1048576).toFixed(1)+' MB':'-'}
function load(){var n=++seq,who=ME;apiCall('/app/backup/status').then(function(j){if(n!==seq||ME!==who)return;D=j;msg='';if(VIEW==='backup')render()})
  .catch(function(e){if(n!==seq||ME!==who)return;if(e.status===401){logout();return}msg=e.status?e.message:'เชื่อมต่อระบบไม่ได้';if(VIEW==='backup')render()})}
VIEWS.backup=function(){
  if(!ME)return '<div class="card empty">เมนูนี้ใช้ได้เมื่อล็อกอินด้วยบัญชีบริษัท</div>';
  if(!can('perm_admin'))return '<div class="card empty">เฉพาะผู้ดูแลระบบ</div>';
  if(!D)return '<div class="card empty">'+(msg?esc(msg)+'<br><br><button class="btn sm" data-bk="reload">ลองใหม่</button>':'กำลังโหลดข้อมูล…')+'</div>';
  if(!D.ready)return '<div class="card empty">ยังไม่ได้ตั้งค่าปลายทาง Google Drive</div>';
  var l=D.last||{},o=D.lastOk||{},age=o.at?(Date.now()-new Date(o.at))/36e5:1e9,bad=(age>30||l.ok===false)&&!D.running&&!D.queued;
  var h='<div class="card section" style="padding:10px 14px">💾 สำรองฐานข้อมูลระบบทั้งหมดไป <b>Google Drive ของบริษัท</b> ทุกคืนประมาณ 02:20 น. · เก็บรายวัน 35 วัน และเก็บไฟล์วันที่ 1 ของทุกเดือนถาวร<div class="small muted" style="margin-top:4px">ไม่รวมกุญแจ/โทเคนเข้าระบบ (ถ้ากู้คืน ผู้ใช้ต้องล็อกอินใหม่) · ตัวโปรแกรมเก็บใน GitHub แยกต่างหาก · Cloudflare ย้อนข้อมูลได้อีก 30 วันในตัว</div></div>';
  if(bad)h+='<div class="card section" style="border-left:4px solid var(--bad)!important;padding:8px 12px">🔴 <b>'+(l.ok===false?'สำรองครั้งล่าสุดไม่สำเร็จ':o.at?'ไม่ได้สำรองมาเกิน 30 ชั่วโมง':'ยังไม่มีบันทึกการสำรองที่สำเร็จ')+'</b>'+(l.ok===false?' — '+esc(l.err||''):'')+(l.ok===false?'<div class="small muted">ระบบจะลองใหม่เองทุก 30 นาที (ไม่เกิน 4 ครั้ง/วัน)</div>':'')+'</div>';
  h+='<div class="kpis" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-bottom:14px">'+
    [['สำรองสำเร็จล่าสุด',th(o.at)+(o.at?'<div class="small muted">'+(o.trigger==='cron'?'อัตโนมัติ':'สั่งเอง')+' · '+Math.round((o.ms||0)/1000)+' วินาที</div>':'')],
     ['ขนาดไฟล์',mb(o.bytes)+(o.rows?'<div class="small muted">'+o.tables+' ตาราง · '+Number(o.rows).toLocaleString()+' แถว</div>':'')],
     ['ไฟล์ใน Drive',(o.kept!=null?o.kept+' ไฟล์':'-')+(o.file?'<div class="small muted" style="word-break:break-all">'+esc(o.file)+'</div>':'')],
     ['ครั้งล่าสุด',l.at?(l.ok?'<span style="color:var(--ok)">● สำเร็จ</span>':'<span style="color:var(--bad)">● ไม่สำเร็จ</span>')+'<div class="small muted">'+th(l.at)+'</div>':'-']]
    .map(function(x){return '<div class="card" style="margin:0;padding:12px 14px"><span class="small muted">'+x[0]+'</span><div style="font-weight:600;margin-top:4px">'+x[1]+'</div></div>'}).join('')+'</div>';
  if(D.running||D.queued)h+='<div class="card section" style="padding:8px 12px">⏳ '+(D.running?'กำลังสำรองข้อมูล… (1–3 นาที)':'รอเริ่มสำรอง · ระบบจะเริ่มภายใน 10 นาที')+'</div>';
  h+='<div class="row" style="gap:8px">'+(o.url&&/^https:\/\/drive\.google\.com\//.test(o.url)?'<a class="btn sm" href="'+esc(o.url)+'" target="_blank" rel="noopener">เปิดไฟล์ล่าสุดใน Drive</a>':'')+''+(D.running||D.queued?'':'<button class="btn sm" data-bk="run">สำรองตอนนี้</button>')+'<button class="btn sm" data-bk="reload">โหลดใหม่</button></div>';
  h+='<p class="small muted" style="margin-top:14px">วิธีกู้คืน: ดาวน์โหลดไฟล์จาก Drive → ให้ผู้ดูแลระบบรัน <code>scripts/restore-backup.mjs</code> ใน repo หลังบ้าน แล้วกู้ลงฐานข้อมูลใหม่ก่อน ตรวจแล้วจึงสลับใช้</p>';
  return h};
setInterval(function(){if(ME&&VIEW==='backup'&&D&&(D.queued||D.running)&&document.visibilityState==='visible')load()},30000);
VIEWS.backup.after=function(){if(ME&&(!D||Date.now()-(VIEWS.backup.at||0)>30000)){VIEWS.backup.at=Date.now();load()}};
document.addEventListener('click',function(ev){var el=ev.target.closest&&ev.target.closest('[data-bk]');if(!el||!ME)return;var a=el.dataset.bk;
  if(a==='reload'){D=null;render();load()}
  else if(a==='run')confirmBox('สำรองข้อมูลทั้งหมดไป Google Drive ตอนนี้?',function(){if(busy)return;busy=true;apiCall('/app/backup/run',{method:'POST',body:{}}).then(function(){busy=false;toast('รับคำสั่งแล้ว ระบบจะเริ่มสำรองภายใน 10 นาที');load()}).catch(function(e){busy=false;toast(e.status?e.message:'เชื่อมต่อไม่ได้')})})});
var lo=logout;logout=function(){seq++;D=null;msg='';busy=false;lo()};
})();
