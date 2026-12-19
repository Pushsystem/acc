/* Push Media Center · เมนู "Project Tracklist" ข้อมูลจริงจาก Target วางบิล (Worker /app/tl/* · ฐานข้อมูลเดียวกับเว็บรายรับเดิม)
 * ใช้เมื่อล็อกอินจริง (ME) · โหมดทดลองยังใช้ข้อมูลตัวอย่าง · ไม่เก็บข้อมูลจริงลงเครื่อง
 * หน้าตา / ตารางใช้ของเดิมทั้งหมด: แปลงแถวของชีต (แผนรายเดือน M1–M36 + ยอดงวด 1–36) เป็นรูปแบบงาน (x.plan = [{no, ym, amt, st}])
 * การแก้ไข: ทุกครั้งที่หน้าเว็บเรียก save() จะเทียบแต่ละงานกับค่าตอนโหลด แล้วส่งเฉพาะช่องที่เปลี่ยนไป /app/tl/save
 * เพิ่มงาน / แยกสาขา / ลบ ยังทำที่เว็บรายรับเดิม (ระบบใหม่ยังไม่รองรับ) */
(function(){
var LV=null,at=0,seq=0,msg='',busy=0,q=null,pend=0,o={data:tlData,view:VIEWS.tracklist,inst:tlInstAmt,log:tlLog,save:save};
var SHEETS=['2027','2027 MA','2026','2026 MA','2025','2025 MA','2024','2024 MA'];
function on(){return !!ME}
function cl(v){return String(v==null?'':v).replace(/[<>"'&\\`]/g,'')}
function tx(v){return String(v==null?'':v)}
function pad(a,n,f){a=(a||[]).slice(0,n);while(a.length<n)a.push(f);return a}
function pst(v){var s=tx(v).trim().toUpperCase().replace(/\s+/g,''),m;if(!s)return {s:'',k:0};if(s==='N')return {s:'N',k:0};if(m=s.match(/^P0*(\d+)$/))return {s:'P',k:+m[1]};if(m=s.match(/^(\d+)$/))return {s:'Y',k:+m[1]};return {s:/^P/.test(s)?'P':'Y',k:0}}
function defOf(n){return {name:n,year:+n.slice(0,4),ma:/MA$/.test(n)}}
/* แถวจาก Worker (ลำดับเดียวกับ targetRowToArr_) → งาน */
function conv(a,d){var pl=pad(a[19],36,''),ins=pad(a[21],36,''),st=pl.map(pst),items=[];
  st.forEach(function(s,i){if(!s.s)return;var ym=tlTgYm(d.year,i);
    if(s.s==='N'){var k=0;for(var j=i+1;j<36;j++)if(st[j].s==='Y'||st[j].s==='P'){k=st[j].k;break}items.push({no:k,ym:ym,amt:k?+ins[k-1]||0:0,st:'N',note:''})}
    else items.push({no:s.k,ym:ym,amt:s.k?+ins[s.k-1]||0:0,st:s.s,note:''})});
  return {code:cl(a[0]),_k:tx(a[0]),_s:d.name,_a:a,name:tx(a[2]),client:tx(a[3]),group:tx(a[4]),sale:tx(a[5]),status:tx(a[6]),conf:+a[7]||0,high:+a[8]||0,mid:+a[9]||0,low:+a[10]||0,
    pay:tx(a[11]),bill:tx(a[12]),work:tx(a[13]),pm:tx(a[14]),start:tx(a[15]),docs:pad(a[16],9,'').map(tx),remark:tx(a[20]),inst:ins,year:d.year,kind:d.ma?'ma':'project',co:'Push Media',
    plan:items,budget:0,expect:'',created:tx(a[22]),inSrc:a[24]===1}}
/* งาน → ค่าที่เก็บในชีต (ใช้เทียบก่อน/หลังแก้) */
function form(x){var pl=Array(36).fill(''),ins=(x.inst||[]).slice();while(ins.length<36)ins.push('');
  x.plan.forEach(function(z){var i=ymDiff(x.year+'-01',z.ym);if(i<0||i>=36)return;pl[i]=z.st==='N'?'N':z.st==='P'?'P'+z.no:String(z.no);if(z.st!=='N'&&z.no>=1&&z.no<=36&&!z.cn&&(+z.amt||ins[z.no-1]!==''))ins[z.no-1]=+z.amt||0});   // งวดใหม่ยอด 0 ไม่เขียนทับช่องว่าง
  return {pay:x.pay||'',bill:x.bill||'',work:x.work||'',pm:x.pm||'',remark:x.remark||'',docs:pad(x.docs,9,'').map(tx),plan:pl,inst:ins.map(function(v){return v===''?'':Math.round(+v*100)/100}),
    m:{name:x.name||'',client:x.client||'',group:x.group||'',sale:x.sale||'',status:x.status||'',confirmed:+x.conf||0,high:+x.high||0,mid:+x.mid||0,low:+x.low||0}}}
function snap(x){x._f=JSON.stringify(form(x))}
function diff(x){var b=JSON.parse(x._f),f=form(x),d={},n=0;if(JSON.stringify(f)===x._f)return null;
  ['pay','bill','work','pm','remark'].forEach(function(k){if(f[k]!==b[k]){d[{pay:'payment',bill:'billing',work:'work',pm:'pm',remark:'remark'}[k]]=f[k];n++}});
  if(JSON.stringify(f.docs)!==JSON.stringify(b.docs)){d.docs=f.docs;n++}
  var raw=pad(x._a[19],36,''),ch=0;f.plan.forEach(function(v,i){if(v!==b.plan[i]){raw[i]=v;ch++}});if(ch){d.plan=raw;n++}
  var ri=pad(x._a[21],36,''),ci=0;f.inst.forEach(function(v,i){if(v!==b.inst[i]){ri[i]=v;ci++}});if(ci){d.inst=ri;n++}
  var m={};Object.keys(f.m).forEach(function(k){if(f.m[k]!==b.m[k])m[k]=f.m[k]});if(Object.keys(m).length){d.master=m;n++}
  return n?d:null}
function out(){logout();$('authMsg').textContent='หมดเวลาใช้งาน กรุณาล็อกอินใหม่'}
function idle(){var a=document.activeElement;return VIEW==='tracklist'&&!$('modal').classList.contains('show')&&!(a&&/INPUT|SELECT|TEXTAREA/.test(a.tagName))}
function load(){if(pend)return;pend=1;var n=++seq,who=ME;msg='';
  Promise.all(SHEETS.map(function(s){return apiCall('/app/tl/sheet?sheet='+encodeURIComponent(s))})).then(function(R){pend=0;if(n!==seq||ME!==who)return;var rows=[];
    R.forEach(function(r,i){var d=defOf(SHEETS[i]);(r.rows||[]).forEach(function(a){var x=conv(a,d);snap(x);rows.push(x)})});
    LV={v:1,rows:rows,snap:{},maV:1,cnV:1,yrV:1,docV:1,money:R[0]&&R[0].money,canEdit:R[0]&&R[0].canEdit,src:R[0]&&R[0].sourceActive};at=Date.now();
    if(VIEW==='tracklist'&&idle())render()})
  .catch(function(e){pend=0;if(n!==seq||ME!==who)return;if(e.status===401)return out();msg=e.status?e.message:'เชื่อมต่อระบบไม่ได้ ลองใหม่อีกครั้ง';if(LV)toast('โหลดข้อมูลล่าสุดไม่สำเร็จ: '+msg);else if(VIEW==='tracklist')render()})}
/* ส่งการแก้ไข: ทีละงาน ตามลำดับ · ผิดพลาด → แจ้งแล้วโหลดใหม่ทั้งหมด (คืนค่าที่บันทึกจริง) */
function push(){if(!LV||busy)return;var who=ME,keys={},bad=0;
  LV.rows.forEach(function(x){if(!x._f)bad=1;else keys[x._s+'|'+x._k]=1});
  if(bad||LV.rows.length!==Object.keys(keys).length||LV.n!=null&&LV.n!==LV.rows.length){toast('เพิ่มงาน / แยกสาขา / ลบงาน ยังต้องทำที่เว็บรายรับเดิม — โหลดข้อมูลจริงใหม่');LV=null;load();render();return}
  var J=[];LV.rows.forEach(function(x){var d=diff(x);if(d)J.push([x,d])});if(!J.length)return;busy=1;
  (function next(i){if(ME!==who){busy=0;return}if(i>=J.length){busy=0;toast('บันทึกลงฐานข้อมูลแล้ว');return}var x=J[i][0];
    apiCall('/app/tl/save',{method:'POST',body:{sheet:x._s,key:x._k,data:J[i][1]}}).then(function(r){if(ME!==who)return;var y=conv(r.row,defOf(x._s));Object.keys(y).forEach(function(k){x[k]=y[k]});snap(x);next(i+1)})
      .catch(function(e){busy=0;if(ME!==who)return;if(e.status===401)return out();toast('บันทึกไม่สำเร็จ ('+x.code+'): '+(e.status?e.message:'เชื่อมต่อระบบไม่ได้')+' — โหลดข้อมูลจริงใหม่');load()})})(0)}
tlData=function(){return on()&&LV?LV:o.data()};
tlInstAmt=function(x,k){if(!(on()&&LV&&x&&x._a))return o.inst(x,k);var it=x.plan.find(function(z){return z.no===k&&z.st!=='N'&&!z.cn});if(it)return +it.amt;var v=(x.inst||[])[k-1];return v===''||v==null?null:+v};
tlLog=function(){if(on()&&LV)return;return o.log.apply(this,arguments)};   // ระบบจริงเก็บ Log ที่ฐานข้อมูล (ไม่เก็บลงเครื่อง)
save=function(){o.save.apply(this,arguments);if(on()&&LV&&VIEW==='tracklist'){clearTimeout(q);q=setTimeout(push,0)}};
VIEWS.tracklist=function(){if(!ME)return o.view();
  if(!can('tl_view')&&!can('tl_all')&&!can('tl_edit'))return '<div class="card empty">ไม่มีสิทธิ์ใช้งานส่วนนี้</div>';
  if(!LV)return '<div class="card empty">'+(msg?esc(msg)+'<br><br><button class="btn sm" data-tl="reload">ลองใหม่</button>':'กำลังโหลด Project Tracklist จากฐานข้อมูลจริง…')+'</div>';
  LV.n=LV.rows.length;
  return '<div class="row small muted" style="justify-content:flex-end;gap:8px;margin-bottom:4px;flex-wrap:wrap">ข้อมูลจริงจาก Target วางบิล (ใช้ร่วมกับเว็บรายรับเดิม) · ณ '+new Date(at).toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'})+' น. <button class="btn sm" data-tl="reload">🔄 โหลดใหม่</button></div>'+o.view()};
VIEWS.tracklist.after=function(){if(ME&&(LV?Date.now()-at>3e5&&idle()&&!busy:!msg))load()};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-tl]');if(b&&ME){load();toast('กำลังโหลดข้อมูลล่าสุด…')}});
var lo=logout;logout=function(){seq++;LV=null;msg='';busy=0;pend=0;lo()};
})();
