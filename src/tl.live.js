/* Push Media Center · เมนู "Project Tracklist" ข้อมูลจริงจาก Target วางบิล (Worker /app/tl/* · ฐานข้อมูลเดียวกับเว็บรายรับเดิม)
 * ใช้เมื่อล็อกอินจริง (ME) · โหมดทดลองยังใช้ข้อมูลตัวอย่าง · ไม่เก็บข้อมูลจริงลงเครื่อง
 * หน้าตา / ตารางใช้ของเดิมทั้งหมด: แปลงแถวของชีต (แผนรายเดือน M1–M36 + ยอดงวด 1–36) เป็นรูปแบบงาน (x.plan = [{no, ym, amt, st}])
 * การแก้ไข: ทุกครั้งที่หน้าเว็บเรียก save() จะเทียบแต่ละงานกับค่าตอนโหลด แล้วส่งเฉพาะช่องที่เปลี่ยนไป /app/tl/save
 * ข้อมูลหลักของงาน Project (Code ชื่อ Client Group Sale Status Confirmed) มาจาก Project Tracklist ของ pct (Worker ซิงก์ทุก 10 นาที)
 *   → เพิ่มงาน / แยกสาขา / ลบ / แก้ข้อมูลหลัก ทำที่ pct.push.co.th · ระบบนี้ทำเฉพาะส่วนการเงิน (แผนวางบิล งวด Payment Billing Work PM เอกสาร Remark)
 * งาน MA: เพิ่ม / แยกสาขา / ลบ ยังทำที่เว็บรายรับเดิม */
(function(){
var LV=null,at=0,seq=0,msg='',busy=0,q=null,pend=0,o={data:tlData,view:VIEWS.tracklist,inst:tlInstAmt,log:tlLog,save:save,scope:tlScope};
var SHEETS=['2027','2027 MA','2026','2026 MA','2025','2025 MA','2024','2024 MA'];
function on(){return !!ME}
var PCT='ข้อมูลหลักของงาน (เพิ่มงาน / แยกสาขา / ลบ / ชื่อ / Client / Sale / Status / ยอด) ทำที่ pct.push.co.th — ระบบนี้แก้ได้เฉพาะส่วนการเงิน';
var MF=['name','client','group','sale','status','conf','high','mid','low'];
function pct(x){return on()&&LV&&(!x||x.kind!=='ma')}   // งาน Project ในโหมดจริง: ข้อมูลหลักมาจาก pct
function cl(v){return String(v==null?'':v).replace(/[<>"'&\\`]/g,'')}
function tx(v){return String(v==null?'':v)}
function pad(a,n,f){a=(a||[]).slice(0,n);while(a.length<n)a.push(f);return a}
function pst(v){var s=tx(v).trim().toUpperCase().replace(/\s+/g,''),m;if(!s)return {s:'',k:0};if(m=s.match(/^N(\d*)$/))return {s:'N',k:+m[1]||0};if(m=s.match(/^P0*(\d+)$/))return {s:'P',k:+m[1]};if(m=s.match(/^(\d+)$/))return {s:'Y',k:+m[1]};return {s:/^P/.test(s)?'P':'Y',k:0}}
/* หนึ่งเดือนมีหลายงวดได้ "P2,P3" · MULTI = Worker รุ่นที่รับรูปแบบนี้แล้ว (รุ่นเดิมเก็บได้เดือนละงวด) */
var MULTI=0;
function pts(v){return tx(v).split(',').filter(function(t){return t.trim()}).map(pst)}
function defOf(n){return {name:n,year:+n.slice(0,4),ma:/MA$/.test(n)}}
/* แถวจาก Worker (ลำดับเดียวกับ targetRowToArr_) → งาน */
function conv(a,d){var pl=pad(a[19],36,''),ins=pad(a[21],36,''),st=pl.map(pts),items=[];
  st.forEach(function(c,i){var ym=tlTgYm(d.year,i);c.forEach(function(s){var k=s.k;
    if(s.s==='N'&&!k)for(var j=i+1;j<36;j++){var q=st[j].find(function(z){return z.s==='Y'||z.s==='P'});if(q){k=q.k;break}}
    items.push({no:k,ym:ym,amt:k?+ins[k-1]||0:0,st:s.s,note:''})})});
  return {code:cl(a[0]),_k:tx(a[0]),_s:d.name,_a:a,name:tx(a[2]),client:tx(a[3]),group:tx(a[4]),sale:tx(a[5]),status:tx(a[6]),conf:+a[7]||0,high:+a[8]||0,mid:+a[9]||0,low:+a[10]||0,
    pay:tx(a[11]),bill:tx(a[12]),work:tx(a[13]),pm:tx(a[14]),start:tx(a[15]),docs:pad(a[16],9,'').map(tx),remark:tx(a[20]),inst:ins,year:d.year,kind:d.ma?'ma':'project',co:'Push Media',
    plan:items,budget:0,expect:'',created:tx(a[22]),inSrc:a[24]===1}}
/* งาน → ค่าที่เก็บในชีต (ใช้เทียบก่อน/หลังแก้) */
function form(x){var pl=Array(36).fill(''),ins=(x.inst||[]).slice();while(ins.length<36)ins.push('');
  x.plan.forEach(function(z){var i=ymDiff(x.year+'-01',z.ym);if(i<0||i>=36)return;var t=z.st==='N'?'N'+(MULTI&&z.no||''):z.st==='P'?'P'+z.no:String(z.no);pl[i]=MULTI&&pl[i]?pl[i]+','+t:t;if(z.st!=='N'&&z.no>=1&&z.no<=36&&!z.cn&&(+z.amt||ins[z.no-1]!==''))ins[z.no-1]=+z.amt||0});   // งวดใหม่ยอด 0 ไม่เขียนทับช่องว่าง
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
  Promise.all(SHEETS.map(function(s){return apiCall('/app/tl/sheet?sheet='+encodeURIComponent(s))})).then(function(R){pend=0;if(n!==seq||ME!==who)return;MULTI=R[0]&&R[0].meet?1:0;window.TL_ONE=!MULTI;var rows=[];
    R.forEach(function(r,i){var d=defOf(SHEETS[i]);(r.rows||[]).forEach(function(a){var x=conv(a,d);snap(x);rows.push(x)})});
    LV={v:1,rows:rows,snap:{},maV:1,cnV:1,yrV:1,docV:1,money:R[0]&&R[0].money,own:R[0]&&R[0].own,mine:(R[0]&&R[0].mine||[]).map(cl),canEdit:R[0]&&R[0].canEdit,meet:R[0]&&R[0].meet,vers:R.reduce(function(m,r,i){m[SHEETS[i]]=r.ver;return m},{}),src:R[0]&&R[0].sourceActive,
      pctAt:Math.max.apply(null,R.map(function(r){return +(r&&r.pctSync)||0}))};at=Date.now();
    if(VIEW==='tracklist'&&idle())render()})
  .catch(function(e){pend=0;if(n!==seq||ME!==who)return;if(e.status===401)return out();msg=e.status?e.message:'เชื่อมต่อระบบไม่ได้ ลองใหม่อีกครั้ง';if(LV)toast('โหลดข้อมูลล่าสุดไม่สำเร็จ: '+msg);else if(VIEW==='tracklist')render()})}
/* ส่งการแก้ไข: ทีละงาน ตามลำดับ · ผิดพลาด → แจ้งแล้วโหลดใหม่ทั้งหมด (คืนค่าที่บันทึกจริง) */
function push(){if(!LV||busy)return;var who=ME,keys={},bad=0;
  LV.rows.forEach(function(x){if(!x._f)bad=1;else keys[x._s+'|'+x._k]=1});
  if(bad||LV.rows.length!==Object.keys(keys).length||LV.n!=null&&LV.n!==LV.rows.length){toast('เพิ่มงาน / แยกสาขา / ลบงาน: งาน Project ทำที่ pct · งาน MA ทำที่เว็บรายรับเดิม — โหลดข้อมูลจริงใหม่');LV=null;load();render();return}
  /* งาน Project: ไม่ส่งข้อมูลหลักที่เปลี่ยนในเครื่อง (pct เป็นต้นทาง) → คืนค่าเดิมก่อนเทียบ */
  LV.rows.forEach(function(x){if(x.kind==='ma'||!x._f)return;var b=JSON.parse(x._f).m;MF.forEach(function(k){var v={conf:b.confirmed}[k];x[k]=v!==undefined?v:b[k]})});
  var J=[];LV.rows.forEach(function(x){var d=diff(x);if(d)J.push([x,d])});if(!J.length)return;busy=1;
  (function next(i){if(ME!==who){busy=0;return}if(i>=J.length){busy=0;toast('บันทึกลงฐานข้อมูลแล้ว');return}var x=J[i][0];
    apiCall('/app/tl/save',{method:'POST',body:{sheet:x._s,key:x._k,data:J[i][1]}}).then(function(r){if(ME!==who)return;var y=conv(r.row,defOf(x._s));Object.keys(y).forEach(function(k){x[k]=y[k]});snap(x);seen(x._s,r);next(i+1)})
      .catch(function(e){busy=0;if(ME!==who)return;if(e.status===401)return out();toast('บันทึกไม่สำเร็จ ('+x.code+'): '+(e.status?e.message:'เชื่อมต่อระบบไม่ได้')+' — โหลดข้อมูลจริงใหม่');load()})})(0)}
tlData=function(){return on()&&LV?LV:o.data()};
tlInstAmt=function(x,k){if(!(on()&&LV&&x&&x._a))return o.inst(x,k);var it=x.plan.find(function(z){return z.no===k&&z.st!=='N'&&!z.cn});if(it)return +it.amt;var v=(x.inst||[])[k-1];return v===''||v==null?null:+v};
tlLog=function(){if(on()&&LV)return;return o.log.apply(this,arguments)};   // ระบบจริงเก็บ Log ที่ฐานข้อมูล (ไม่เก็บลงเครื่อง)
save=function(){o.save.apply(this,arguments);if(on()&&LV&&VIEW==='tracklist'){clearTimeout(q);q=setTimeout(push,0)}};
VIEWS.tracklist=function(){if(!ME)return o.view();
  if(!can('tl_view')&&!can('tl_all')&&!can('tl_edit'))return '<div class="card empty">ไม่มีสิทธิ์ใช้งานส่วนนี้</div>';
  if(!LV)return '<div class="card empty">'+(msg?esc(msg)+'<br><br><button class="btn sm" data-tl="reload">ลองใหม่</button>':'กำลังโหลด Project Tracklist จากฐานข้อมูลจริง…')+'</div>';
  LV.n=LV.rows.length;
  var h='';if(LV.own)h+='<div class="small muted" style="margin:0 0 8px">👤 แสดงเฉพาะงานที่คุณเป็น Sale (ชื่อใน Target: '+esc(LV.mine.join(', '))+')</div>';
  else if(!LV.money)h+='<div class="small muted" style="margin:0 0 8px">ไม่แสดงยอดเงิน · ถ้าคุณเป็น Sale ให้ผู้ดูแลระบบจับคู่ชื่อ Sale ใน Target กับรหัสพนักงานของคุณ</div>';
  h+=o.view();
  // ปุ่มจับคู่ Sale อยู่แถวเดียวกับแท็บ ชิดขวา
  if(can('perm_admin'))h=h.replace('<div class="trk-nav">',function(m){return m+'<button class="btn sm tl-smb" onclick="tlSaleMap()" title="จับคู่ชื่อ Sale ↔ พนักงาน">👥 <span class="w">จับคู่ชื่อ Sale ↔ พนักงาน</span><span class="n">จับคู่ Sale</span></button>'});
  return h};
/* ข้อ 9: ช่อง Sale ใน Target เป็นชื่อเล่น (Moo, Thon…) · ผู้ดูแลจับคู่กับรหัสพนักงาน → Sale ที่ไม่มีสิทธิ์ดูทุกงานเห็นเฉพาะงานตัวเอง (กรองที่เซิร์ฟเวอร์) */
tlScope=function(){return on()&&LV?(can('tl_all')||can('tl_edit')||LV.own?null:'*'):o.scope()};
window.tlSaleMap=function(){openModal('<h2>จับคู่ชื่อ Sale ↔ พนักงาน</h2><div class="empty">กำลังโหลด…</div>');var who=ME;
  apiCall('/app/tl/salemap').then(function(j){if(ME!==who)return;var E=j.emps||[],opt=function(cur){return '<option value="">— ไม่จับคู่ —</option>'+E.map(function(e){return '<option value="'+cl(e[0])+'"'+(e[0]===cur?' selected':'')+'>'+cl(e[0])+' · '+esc(e[2]||'-')+' · '+esc(e[1])+(e[3]==='SAL'?'':' ('+cl(e[3])+')')+'</option>'}).join('')};
    $('modalBox').innerHTML='<h2>จับคู่ชื่อ Sale ↔ พนักงาน</h2><p class="small muted">ชื่อในช่อง Sale ของ Target วางบิล · Sale ที่ไม่มีสิทธิ์ “ดู Project Tracklist ทุกงาน” จะเห็นเฉพาะงานที่จับคู่กับตัวเอง (พร้อมยอดเงิน) · พนักงานฝ่ายขายอยู่บนสุด · บันทึกลง Log การแก้ไข</p>'+
      '<div class="tbl-wrap" style="max-height:58vh;overflow:auto"><table><thead><tr><th>ชื่อ Sale ใน Target</th><th class="num">จำนวนแถว</th><th>พนักงาน</th></tr></thead><tbody>'+(j.names||[]).map(function(n,i){return '<tr><td><b>'+esc(n[0])+'</b></td><td class="num">'+n[1]+'</td><td><select data-sm="'+i+'" style="max-width:420px">'+opt((j.map||{})[n[0]]||'')+'</select></td></tr>'}).join('')+'</tbody></table></div>'+
      '<div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px"><button class="btn" onclick="closeModal()">ยกเลิก</button><button class="btn pri" id="smSave">บันทึก</button></div>';
    var b=$('modalBox');if(b)b.style.maxWidth='760px';
    $('smSave').onclick=function(){var m={};(j.names||[]).forEach(function(n,i){var v=document.querySelector('[data-sm="'+i+'"]').value;if(v)m[n[0]]=v});
      apiCall('/app/tl/salemap',{method:'POST',body:{map:m}}).then(function(){if(ME!==who)return;toast('บันทึกการจับคู่แล้ว');closeModal()}).catch(function(e){if(ME!==who)return;toast('บันทึกไม่สำเร็จ: '+(e.status?e.message:'เชื่อมต่อระบบไม่ได้'))})}})
  .catch(function(e){if(ME!==who)return;$('modalBox').innerHTML='<h2>จับคู่ชื่อ Sale ↔ พนักงาน</h2><div class="empty">โหลดไม่สำเร็จ: '+esc(e.status?e.message:'เชื่อมต่อระบบไม่ได้')+'</div>'})};
/* ปิดปุ่ม/ช่องข้อมูลหลักของงาน Project (หน้าตาเดิมมาจาก index.html) */
function lock(){if(!pct())return;var A=$('app')||document;
  A.querySelectorAll('[onclick^="tlSplit("],[onclick^="tlDel("],[onclick^="tlMerge("],[onclick^="tlSaleFix("]').forEach(function(b){var c=(b.getAttribute('onclick').match(/'([^']+)'/)||[])[1];if(pct(tlRow(c)))b.remove()});
  if((SUB.kd||'project')!=='ma')A.querySelectorAll('[onclick^="tlSet({add:"]').forEach(function(b){b.remove()});
  [['tlf_',SUB.code],['te_',SUB.edit]].forEach(function(p){var x=p[1]&&tlRow(p[1]);if(!x||!pct(x))return;MF.forEach(function(k){var e=$(p[0]+k);if(e){e.disabled=true;e.title='แก้ที่ pct.push.co.th'}})})}
/* รายการงานแสดงครบทุกแถว: จำตำแหน่งเลื่อนไว้ (กดแก้ไข / เปิดดูงานแล้วกลับมา ไม่เด้งขึ้นบน) */
var LS=null;
function lsFit(){var w=$('tlLs');if(!w)return;var k=w.dataset.k;var ed0=LS&&LS.e;if(LS&&LS.k===k){w.scrollTop=LS.t;w.scrollLeft=LS.l}else LS={k:k,t:0,l:0};
  if(ed0&&!SUB.edit&&LS.k===k)[].some.call(w.querySelectorAll('tbody tr'),function(t){if(t.cells[0].textContent.trim()!==ed0)return false;var r=t.getBoundingClientRect(),b=w.getBoundingClientRect();if(r.top<b.top+40||r.bottom>b.bottom)w.scrollTop+=r.top-b.top-b.height/3;return true});
  LS.e=SUB.edit||'';LS.t=w.scrollTop;
  w.addEventListener('scroll',function(){if(w.isConnected)LS={k:k,t:w.scrollTop,l:w.scrollLeft,e:SUB.edit||''}},{passive:true});
  if(SUB.edit){var e=$('te_name');if(e){var r=e.getBoundingClientRect(),b=w.getBoundingClientRect();if(r.top<b.top+40||r.bottom>b.bottom)w.scrollTop+=r.top-b.top-b.height/3}}}
/* ปรับความกว้างคอลัมน์: ลากขอบขวาของหัวตาราง (รายการงาน / Target วางบิล) · ดับเบิลคลิก = คืนค่าเดิม
   จำไว้ในเครื่องแยกตามตาราง ใส่ผ่าน <style> จึงไม่ต้องวาดตารางใหม่ (ตำแหน่งเลื่อน / ช่องที่เลือกไม่หาย) */
var CWK='pm_tl_colw',CWT=[['ls','#tlLs table'],['tg','.tg-table']];
function cwAll(){try{return JSON.parse(localStorage.getItem(CWK)||'{}')||{}}catch(e){return {}}}
function cwSave(k,id,w){var a=cwAll(),m=a[k]=a[k]||{};if(id===null)delete a[k];else if(w)m[id]=w;else delete m[id];try{localStorage.setItem(CWK,JSON.stringify(a))}catch(e){}cwCss()}
function cwId(k,th,i){return k==='tg'?(TLCOLS[i]||{}).id:th.dataset.cw}
function cwCss(){var st=$('cwCss');if(!st){st=document.createElement('style');st.id='cwCss';document.head.appendChild(st)}var a=cwAll();
  st.textContent=CWT.map(function(t){var el=document.querySelector(t[1]),m=a[t[0]]||{},any=0;if(!el)return '';
    var c=[].map.call(el.tHead.rows[0].cells,function(th,i){var w=+m[cwId(t[0],th,i)];if(!w)return '';any=1;var n=i+1,p=t[1];
      return p+' thead th:nth-child('+n+'),'+p+' tr>td:nth-child('+n+'):not([colspan]){box-sizing:border-box!important;width:'+w+'px!important;min-width:'+w+'px!important;max-width:'+w+'px!important;overflow:hidden;text-overflow:ellipsis}'}).join('\n');
    var b=$('cwR_'+t[0]);if(b)b.style.display=any?'':'none';return c}).join('\n')}
function cwFit(){CWT.forEach(function(t){var el=document.querySelector(t[1]);if(!el||!el.tHead)return;var k=t[0],R=el.tHead.rows[0].cells;
    [].forEach.call(R,function(th,i){if(th.querySelector('.cw-h'))return;if(k==='ls')th.dataset.cw=(th.firstChild&&th.firstChild.nodeType===3?th.firstChild.data.trim():'')||'act';if(!cwId(k,th,i))return;var s=document.createElement('span');s.className='cw-h';s.dataset.cwk=k;s.title='ลากเพื่อปรับความกว้าง · ดับเบิลคลิก = คืนค่าเดิม';if(getComputedStyle(th).position==='static')th.style.position='relative';th.appendChild(s)});
    if($('cwR_'+k))return;var b=document.createElement('button');b.id='cwR_'+k;b.className='btn sm';b.title='คืนความกว้างเดิมทุกคอลัมน์';b.textContent=k==='ls'?'↺':'↺ คืนความกว้างเดิม';b.onclick=function(){cwSave(k,null)};
    if(k==='ls'){var h=R[R.length-1];h.insertBefore(b,h.firstChild)}else{var g=document.querySelector('[onclick^="TLG.legend=!"]');if(g)g.parentNode.insertBefore(b,g)}});cwCss()}
document.addEventListener('pointerdown',function(e){var h=e.target.closest&&e.target.closest('.cw-h');if(!h||e.button)return;e.preventDefault();e.stopPropagation();
  var th=h.parentNode,k=h.dataset.cwk,id=cwId(k,th,th.cellIndex),r=th.getBoundingClientRect(),sc=th.closest('.tbl-wrap,.tg-scroll').getBoundingClientRect(),x0=e.clientX,w=0,l=document.createElement('div');
  l.className='cw-l';l.style.cssText='top:'+r.top+'px;height:'+Math.max(0,Math.min(sc.bottom,innerHeight)-r.top)+'px;left:'+(r.right-1)+'px';document.body.appendChild(l);document.body.classList.add('cw-on');
  function mv(v){if(!w&&Math.abs(v.clientX-x0)<3)return;w=Math.round(Math.max(28,Math.min(1200,r.width+v.clientX-x0)));l.style.left=(r.left+w-1)+'px'}
  function end(v){['pointermove','pointerup','pointercancel'].forEach(function(n){document.removeEventListener(n,n==='pointermove'?mv:end)});l.remove();document.body.classList.remove('cw-on');if(w&&v.type==='pointerup')cwSave(k,id,w)}
  document.addEventListener('pointermove',mv);document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end)},true);
document.addEventListener('dblclick',function(e){var h=e.target.closest&&e.target.closest('.cw-h');if(!h)return;e.stopPropagation();var th=h.parentNode;cwSave(h.dataset.cwk,cwId(h.dataset.cwk,th,th.cellIndex),0)},true);
VIEWS.tracklist.after=function(){lock();cwFit();lsFit();if(ME&&(LV?Date.now()-at>3e5&&idle()&&!busy:!msg))load()};
['tlSplit','tlDel','tlMerge','tlSaleFix'].forEach(function(f){var g=window[f];if(typeof g!=='function')return;window[f]=function(code){if(pct(tlRow(code))){toast(PCT);return}return g.apply(this,arguments)}});
['tlAddSave','tlNewSave'].forEach(function(f){var g=window[f];if(typeof g!=='function')return;window[f]=function(){if(pct()&&((f==='tlAddSave'?SUB.kd:SUB.nk)||'project')!=='ma'){toast(PCT);return}return g.apply(this,arguments)}});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-tl]');if(b&&ME){load();toast('กำลังโหลดข้อมูลล่าสุด…')}});
/* ให้หน้า "ประชุมวางบิล" (meet.live.js) ใช้ข้อมูลชุดเดียวกัน: put = แถวที่ Worker บันทึกแล้ว (ยกเลิกการโหลดที่ค้างอยู่ กันค่าเก่าทับ) */
function seen(s,r){if(LV&&LV.vers&&r.ver&&LV.vers[s]===r.prevVer)LV.vers[s]=r.ver}   // บันทึกของเราเอง: ไม่ต้องโหลดทั้งชีตซ้ำ
/* โหลดเฉพาะชีตที่เปลี่ยน แล้วรวมเข้า LV ทีเดียว · safe() = false (กำลังกรอก/บันทึก) → ทิ้งผล รอบหน้าถามใหม่ · cb(งานที่แผน/ยอดงวดเปลี่ยน) */
function refresh(S,safe,cb){if(!LV||pend||busy)return cb(null);var n=seq,L=LV,who=ME;
  Promise.all(S.map(function(s){return apiCall('/app/tl/sheet?sheet='+encodeURIComponent(s))})).then(function(R){if(ME!==who||n!==seq||L!==LV||pend||busy||!safe())return cb(null);var ch=[],by={},out=[];
    R.forEach(function(r,i){by[S[i]]=(r.rows||[]).map(function(a){var x=LV.rows.find(function(q){return q._s===S[i]&&q._k===tx(a[0])}),y;if(x&&JSON.stringify(x._a)===JSON.stringify(a))return x;y=conv(a,defOf(S[i]));
      if(!x){snap(y);return y}if(JSON.stringify([x._a[19],x._a[21]])!==JSON.stringify([a[19],a[21]]))ch.push(S[i]+'|'+x._k);Object.keys(y).forEach(function(f){x[f]=y[f]});snap(x);return x});LV.vers[S[i]]=r.ver});
    SHEETS.forEach(function(s){out=out.concat(by[s]||LV.rows.filter(function(x){return x._s===s}))});LV.rows=out;LV.n=out.length;cb(ch)}).catch(function(e){if(ME===who&&e.status===401)return out();cb(null)})}
window.tlLive={get:function(){return on()?LV:null},reload:load,refresh:refresh,idle:function(){return idle()&&!busy},put:function(s,k,a,r){if(r)seen(s,r);if(!LV)return;var x=LV.rows.find(function(r){return r._s===s&&r._k===k});if(!x)return;seq++;pend=0;var y=conv(a,defOf(s));Object.keys(y).forEach(function(f){x[f]=y[f]});snap(x)}};
var lo=logout;logout=function(){seq++;LV=null;msg='';busy=0;pend=0;lo()};
})();
