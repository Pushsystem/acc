/* Push Media Center · คำขอเบิกเงิน ข้อมูลจริง (Worker /app/req*, /app/requests*, /app/files) · ใช้เมื่อล็อกอินจริงเท่านั้น */
(function(){
var B=null,at=0,seq=0,msg='',demo=null,busy=false,PM={};
var KOF={'Push Media|pc':'pc','Push Media|adv':'adv','Push Media|clr':'clr','Push Logix|pc':'pl','Push Logix|adv':'pladv','Push Logix|clr':'plclr'};
var o={load:load,save:save,start:start,logout:logout,proj:projList,pn:pname,aps:apsOf,can:canApprove,all:reqSeeAll,vis:reqVis,pill:statusPill,clr:clrOf,view:viewFile,person:personOf,
  act:act,ret:returnReq,rej:rejectFinal,ask:askRefund,redo:refundRedo,slip:refundSlip,bulk:bulkApprove,scan:scanReceipts,id:scanIdCard,wht:scanWhtCard,show:showReq,fin:VIEWS.finrep,inbox:VIEWS.inbox,owner:canEditOwner,addFiles:addFiles};
function on(){return !!ME}
window.reqLive=on;window.reqScanOn=function(){return !!(on()&&B&&B.scan)};
/* ---- เก็บข้อมูลจริงในหน่วยความจำเท่านั้น ไม่ลงเครื่อง ---- */
var seeding=false;
load=function(){seeding=true;try{o.load()}finally{seeding=false}demo=S.reqs;if(on())S.reqs=B?B.rows:[]};
save=function(){if(!on()){o.save();return}var q=S.reqs;S.reqs=demo||[];try{o.save()}finally{S.reqs=q}};
start=function(){o.start();if(on())pull()};
logout=function(){seq++;if(S&&demo)S.reqs=demo;B=null;at=0;msg='';PM={};busy=false;FILES=[];Object.keys(BLOBS).forEach(function(u){try{URL.revokeObjectURL(BLOBS[u].url)}catch(e){}});BLOBS={};SIGS={};try{if(ME)sessionStorage.removeItem('pmc_sign_'+ME.code)}catch(e){}closeViewer();o.logout()};
function th(iso){if(!iso)return '';var d=new Date(new Date(iso).getTime()+7*36e5);return isNaN(d)?'':d.toISOString().slice(0,16).replace('T',' ')}
function people(){return B?B.people:[]}
function byCode(c){return people().find(function(p){return p.code===c})}
/* ชื่อซ้ำกันคนละคน → ใส่รหัสต่อท้าย (หน้าเว็บจับคู่คนด้วยชื่อ) */
function nm(name,code){if(code===ME.code)return ME.name;var n=people().filter(function(p){return p.name===name}).length;return n>1||(name===ME.name)?name+' ('+code+')':name}
function conv(x){
  var f=x.form||{},k=KOF[x.company+'|'+x.kind],st=x.steps||[],lastRet=-1,back=null;
  st.forEach(function(s,i){if(s.action==='return'||s.action==='resubmit')lastRet=i});
  var H=st.map(function(s,i){var a=s.action,c=s.comment?': '+s.comment:'',t;
    if(a==='submit')t='ยื่นคำขอ';else if(a==='resubmit')t='แก้ไขและส่งใหม่';else if(a==='cancel')t='ยกเลิกคำขอ'+c;
    else if(a==='approve')t=(i<lastRet?'(รอบก่อนส่งกลับ) ':'')+'อนุมัติขั้น '+(s.step+1)+' ('+STEP_NAME[s.step]+')'+(s.comment?' · ความเห็น: '+s.comment:'');
    else if(a==='return')t='ส่งกลับให้แก้ไข'+c;else if(a==='reject')t='ไม่อนุมัติ'+c;
    else if(a==='refund_ask')t=/^R:/.test(s.comment||'')?'ตีกลับสลิปโอนเงินคืน · '+s.comment.slice(2)+' · ให้ผู้ขอแนบใหม่':'ตรวจเอกสารถูกต้อง · แจ้งให้ผู้ขอโอนเงินคืน ฿'+money(s.comment);else if(a==='refund_slip')t='แนบสลิปโอนเงินคืน ฿'+money(s.comment);else if(a==='refund_ok')t='ยืนยันได้รับเงินคืน ฿'+money(s.comment)+' (ตรวจสลิปแล้ว)';
    else t=s.by_code===x.by_code?'แก้ไขโดยผู้ขอ':'แก้ไขโดย'+(STEP_NAME[s.step]||'ผู้อนุมัติ')+' (แทนผู้ขอ)';
    return {at:th(s.at),by:nm(s.by,s.by_code),act:t,sign:s.sign,own:a==='submit'||a==='resubmit'}});
  if(x.status==='returned'||x.returned_to==='manager'){var r=st.filter(function(s){return s.action==='return'}).pop();if(r)back={to:x.status==='returned'?'emp':'mgr',by:r.by,role:STEP_NAME[r.step]||'',why:r.comment}}
  var last=st[st.length-1]||{},rf=x.refund,R={live:1,id:x.id,kind:k,by:nm(x.by,x.by_code),byCode:x.by_code,dept:x.dept,mgr:x.mgr,mgrCode:x.mgr_code,step:x.status==='approved'?3:x.step,status:x.status,ref:x.ref,payee:x.payee,finComment:x.fin_comment,note:x.note,
    created:th(x.created),ver:x.version,hist:H,back:back,aps:x.aps||[],canAct:!!x.can,items:f.items||[],vouchers:f.vouchers||[],certNo:f.certNo,startDate:f.startDate||'',endDate:f.endDate||'',projects:f.projects,pdays:f.pdays,workers:f.workers,recvAmt:f.recvAmt,recvDate:f.recvDate,
    files:(x.files||[]).map(function(a){return {u:'a'+a.id,type:a.mime,name:a.name||'ไฟล์',kind:a.kind,tag:a.tag||'',size:a.bytes}})};
  if(!R.projects)delete R.projects;
  if(f.paid&&f.paid.date)R.paid={date:f.paid.date,by:f.paid.by,at:th(f.paid.at)};
  if(rf){R.refund={state:rf.state,amt:rf.amt,by:rf.by,at:th(rf.at),slipAt:th(rf.slipAt),redo:rf.redo?{why:rf.redo.why,by:rf.redo.by,at:th(rf.redo.at)}:null};if(rf.state==='ok')R.refundOk={by:rf.okBy,at:th(rf.okAt),amt:rf.amt}}
  R.ownEdit=x.by_code===ME.code&&(x.status==='returned'||(x.status==='pending'&&x.step===0&&(last.action==='submit'||last.action==='resubmit'||(last.action==='edit'&&last.by_code===ME.code&&x.returned_to!=='manager'))));
  R.ownCancel=x.by_code===ME.code&&(x.status==='returned'||(x.status==='pending'&&x.step===0));
  if(x.legacy){R.legacy=f.legacy||{};R.ownEdit=R.ownCancel=false;R.canAct=false}
  fixReq(R);return R}
/* ---- โหลด ---- */
function formOpen(){return !!$('fTot')}
function pull(done,fail){
  var n=++seq,who=ME,first=!B;
  apiCall('/app/req/boot'+(first?'?p=1':'')).then(function(j){if(n!==seq||ME!==who)return;
    var pj=j.projects||(B&&B.projects);B={people:j.people,projects:pj,files:j.files,scan:j.scan,sign:j.sign,live:j.live,my:j.my_mgr};
    PM={};Object.keys(pj).forEach(function(c){pj[c].forEach(function(p){if(!PM[p[0]])PM[p[0]]=p[1]})});
    B.rows=j.reqs.map(conv).sort(function(a,b){return a.created<b.created?-1:1});S.reqs=B.rows;at=Date.now();msg='';
    var dl=$('empDL');if(dl)dl.remove();
    window.pmReq=ME;if(formOpen()&&!first)renderNav();else render();if(done)done();if(DEEP)deepOpen();else if(first)askSign()})
  .catch(function(e){if(n!==seq||ME!==who)return;if(e.status===401){toast('หมดเวลาใช้งาน กรุณาล็อกอินใหม่');logout();return}window.pmReq=ME;msg=e.status?e.message:'เชื่อมต่อระบบไม่ได้';if(first)render();else toast(msg);if(fail)fail()})}
window.reqReload=function(){pull(function(){toast('โหลดข้อมูลล่าสุดแล้ว')})};
var go0=go;go=function(v){go0(v);if(on()&&B&&Date.now()-at>60000)pull()};
setInterval(function(){if(on()&&B&&document.visibilityState==='visible'&&(VIEW==='inbox'||VIEW==='home')&&Date.now()-at>120000&&!$('modal').classList.contains('show'))pull()},30000);
/* ---- คน / โปรเจกต์ ---- */
projList=function(co){return on()&&!seeding?(B&&B.projects[co])||[]:o.proj(co)};
pname=function(no){if(on()&&PM[no]!=null)return PM[no];return o.pn(no)};
empRows=function(){return on()?people().map(function(p){return [p.name,p.dept]}):EMPS};
function mgrs(){return people().filter(function(p){return p.mgr})}
function mgrLabel(p){var dup=mgrs().filter(function(x){return x.name===p.name}).length>1;return (p.nick?p.nick+' · ':'')+p.name+(dup?' ('+p.code+')':'')}
mgrField=function(ed){var cur=ed?ed.mgrCode:B.my;return '<div class="field"><label>หัวหน้า (ผู้อนุมัติขั้น 1) *</label><select id="fMgr"'+(ed&&ed.byCode!==ME.code?' disabled':'')+'><option value="">-- เลือกหัวหน้า --</option>'+mgrs().map(function(p){return '<option value="'+esc(p.code)+'"'+(p.code===cur?' selected':'')+'>'+esc(mgrLabel(p))+'</option>'}).join('')+'</select></div>'};
personOf=function(n){if(!on())return o.person(n);if(n===ME.name)return ROLES[ROLE];var p=people().find(function(x){return x.name===n})||{};return {name:n,nick:p.nick||'',email:'-',pos:'-',dept:p.dept||''}};
myPayee=function(){var r=S.reqs.filter(function(x){return x.byCode===ME.code&&x.payee.bankNo}).pop();return r?Object.assign({},r.payee):{name:ME.name,bankNo:'',bank:BANKS[0]}};
/* ---- สิทธิ์ตามที่ Worker บอก ---- */
apsOf=function(r,s){return on()?(s===r.step?r.aps||[]:[]):o.aps(r,s)};
canApprove=function(r){return on()?r.status==='pending'&&!refundWait(r)&&r.canAct:o.can(r)};
canEditOwner=function(r){return on()?!!r.ownEdit:o.owner(r)};
reqSeeAll=function(){return on()?can('finrep_view')||can('req_fin'):o.all()};
reqVis=function(r){return on()?true:o.vis(r)};
statusPill=function(r){return r.status==='cancelled'?'<span class="pill">ยกเลิกแล้ว</span>':o.pill(r)};
clrOf=function(a,ex){return on()?S.reqs.find(function(x){return KINDS[x.kind].t==='clr'&&x.ref===a&&x.status!=='rejected'&&x.status!=='cancelled'&&x.id!==ex}):o.clr(a,ex)};
/* ---- หน้า ---- */
function bar(){return (B&&!B.live?'<div class="card section" style="background:var(--warn-soft);border:0;padding:10px 14px">🧪 <b>ช่วงทดสอบ</b> · ใบที่ยื่นที่นี่ยังไม่มีผลเบิกเงินจริง · เบิกเงินจริงใช้เว็บเดิมตามปกติ</div>':'')+(B&&!B.files&&KINDS[VIEW]?'<div class="small muted" style="margin-bottom:8px">📎 ไฟล์แนบยังไม่เปิดใช้</div>':'')+(B&&B.files&&B.sign!=null?B.sign?'<div style="text-align:right;margin-bottom:6px"><button class="btn sm" onclick="signBox()">✍️ ลายเซ็นของฉัน</button></div>':'<div class="card section row" style="background:var(--blue-soft);border:0;padding:10px 14px"><span>✍️ <b>ยังไม่ได้ตั้งลายเซ็น</b> · เอกสารจะแสดงเป็นชื่อแทน</span><span class="sp"></span><button class="btn sm pri" onclick="signBox()">ตั้งลายเซ็นของฉัน</button></div>':'')}
function wait(){return '<div class="card empty" style="padding:30px">'+(msg?'⚠️ '+esc(msg)+'<br><button class="btn sm" style="margin-top:10px" onclick="reqReload()">ลองใหม่</button>':'กำลังโหลดข้อมูล…')+'</div>'}
KIND_IDS.concat(['inbox','finrep']).forEach(function(k){var f=k==='inbox'?o.inbox:VIEWS[k],a=f.after||VIEWS[k].after;
  VIEWS[k]=function(){if(!on())return f();if(!B)return wait();return bar()+f()};
  VIEWS[k].after=function(){if(on()&&!B)return;if(a)a()}});
/* แถบบนสุด + กราฟหน้าแรกที่เป็นตัวเลขสมมติ (ไม่แสดงปนกับข้อมูลจริง) */
var fb=window.fbHome;window.fbHome=function(x){if(on())return;return fb(x)};
var r1=render;render=function(){r1();if(on()&&(KINDS[VIEW]||VIEW==='inbox'||VIEW==='finrep')){var b=document.querySelector('.banner');b.textContent='✅ ข้อมูลจริง'+(B&&!B.live?' · ช่วงทดสอบ (เลขใบขึ้นต้น TEST-)':'');b.style.background='var(--ok-soft)';b.style.color='var(--ok)'}};
/* ---- ดูใบ ---- */
/* ใบจากเว็บเดิม: แถบบอกที่มา + ลิงก์เอกสาร/ไฟล์เดิม (ลิงก์ Google Drive เท่านั้น) */
function gurl(u){return /^https:\/\/(drive|docs)\.google\.com\//.test(u||'')?u:''}
function legacyBar(r){var L=r.legacy,d=gurl(L.doc),fs=(L.files||[]).filter(function(f){return gurl(f.url)});
  return '<div class="card section lg-bar" style="background:var(--warn-soft);border:0;padding:10px 14px;margin:8px 0">📜 <b>จากระบบเก่า</b> · ดูอย่างเดียว · อนุมัติ/แก้ไข/ยกเลิกในเว็บเดิม'+(r.status==='pending'?' (รออนุมัติในเว็บเดิม)':'')+(L.raw?'<br><span class="muted">สถานะในเว็บเดิม: '+esc(L.raw)+'</span>':'')+
    (d?'<br><a href="'+esc(d)+'" target="_blank" rel="noopener">เปิดเอกสารเดิม</a>':'')+(fs.length?'<br>ไฟล์แนบเดิม: '+fs.map(function(f,i){return '<a href="'+esc(f.url)+'" target="_blank" rel="noopener">'+esc(f.name||('ไฟล์ '+(i+1)))+'</a>'}).join(' · '):'')+'</div>'}
showReq=function(id){o.show(id);if(!on())return;var r=S.reqs.find(function(x){return x.id===id});
  if(r&&r.legacy){var bx=$('modalBox'),h=bx&&bx.querySelector('h2');if(h)h.insertAdjacentHTML('afterend',legacyBar(r));bx.querySelectorAll('.row button').forEach(function(b){if(/อนุมัติ|ส่งกลับ|แก้ไข|ยกเลิก|โอนคืน/.test(b.textContent)&&!/ปิด/.test(b.textContent))b.remove()});return}
  if(r&&KINDS[r.kind].t==='adv'&&r.status==='approved')paidBox(r);
  if(!r||!r.ownCancel)return;
  var b=document.createElement('button');b.className='btn bad';b.textContent='ยกเลิกคำขอ';b.onclick=function(){openModal('<h2>ยกเลิกคำขอ '+esc(id)+'</h2><div class="field"><label>เหตุผล *</label><input id="cxWhy"></div><div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn" onclick="closeModal()">ไม่ยกเลิก</button><button class="btn bad" id="cxGo">ยืนยันยกเลิก</button></div>');
    $('cxGo').onclick=function(){var w=$('cxWhy').value.trim();if(!w){toast('กรุณาใส่เหตุผล');return}send(this,id,'cancel',{reason:w},'ยกเลิกแล้ว')}};
  var rows=$('modalBox').querySelectorAll('.row');rows[rows.length-1].insertBefore(b,rows[rows.length-1].firstChild)};
/* ใบเงินยืมอนุมัติครบ: การเงิน (คนไหนก็ได้) บันทึกวันที่โอนเงิน → ใบเคลียร์ใช้เป็นวันที่รับเงินโอน */
function thToday(){return new Date(Date.now()+7*36e5).toISOString().slice(0,10)}
function paidBox(r){var bx=$('modalBox'),t=bx&&bx.querySelector('.tbl-wrap');if(!t)return;var fin=can('req_fin'),c=clrOf(r.id),edit=fin&&!c,h;
  var form=function(v){return '<span class="row" style="gap:6px;display:inline-flex;flex-wrap:nowrap"><input type="date" id="pdDate" value="'+esc(v)+'" max="'+thToday()+'" style="padding:5px 8px;border:1px solid var(--line);border-radius:8px"><button class="btn sm pri" id="pdGo">💾 บันทึก</button></span>'};
  if(r.paid)h='<div class="card row" style="background:var(--ok-soft);border:0;padding:10px 12px;margin-bottom:10px;gap:8px">💸 <span><b>โอนเงินแล้ว</b> วันที่ <b>'+esc(r.paid.date)+'</b> <span class="muted small">· บันทึกโดย '+esc(r.paid.by||'-')+'</span></span><span class="sp"></span>'+(edit?'<span id="pdEdit"><button class="btn sm" id="pdOpen">แก้วันที่</button></span>':'')+'</div>';
  else h=fin?'<div class="card row" style="background:var(--warn-soft);border:0;padding:10px 12px;margin-bottom:10px;gap:8px">💸 <b>วันที่โอนเงินให้ผู้ขอ</b><span class="small muted">ใบเคลียร์จะใช้วันนี้เป็นวันที่รับเงินโอน</span><span class="sp"></span>'+form(thToday())+'</div>':
    '<div class="card" style="background:var(--warn-soft);border:0;padding:10px 12px;margin-bottom:10px">⏳ <b>รอการเงินโอนเงิน</b> <span class="small muted">· การเงินจะบันทึกวันที่โอนเมื่อโอนแล้ว</span></div>';
  t.insertAdjacentHTML('beforebegin',h);
  var go=function(){var b=$('pdGo');if(!b)return;b.onclick=function(){var d=$('pdDate').value;if(!d){toast('กรุณาเลือกวันที่โอน');return}if(d>thToday()){toast('วันที่โอนต้องไม่เกินวันนี้');return}send(this,r.id,'paid',{date:d},'บันทึกวันที่โอนเงินแล้ว '+d)}};
  if($('pdOpen'))$('pdOpen').onclick=function(){$('pdEdit').innerHTML=form(r.paid.date);go()};go()}
/* ---- ส่งคำสั่งไป Worker ---- */
function key(){return (window.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2))}
function post(p,body,k){var s=store('pmc_auth')||{};return fetch(API+p,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+s.token,'Idempotency-Key':k||key()},body:JSON.stringify(body)}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok)throw Object.assign(new Error(j.error||('HTTP '+r.status)),{status:r.status});return j})})}
function oops(e,btn){busy=false;if(btn)btn.disabled=false;if(e.status===401){toast('หมดเวลาใช้งาน กรุณาล็อกอินใหม่');logout();return}toast(e.status?e.message:'เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง');if(e.status===409||e.status===403)pull()}
function send(btn,id,verb,body,ok){if(busy)return;busy=true;if(btn)btn.disabled=true;var who=ME,r=S.reqs.find(function(x){return x.id===id});
  post('/app/requests/'+encodeURIComponent(id)+'/'+verb,Object.assign({version:r&&r.ver},body)).then(function(){if(ME!==who)return;busy=false;closeModal();pull(function(){toast(ok);})}).catch(function(e){if(ME===who)oops(e,btn)})}
function btnOf(){var e=window.event;return e&&e.target&&e.target.closest?e.target.closest('button'):null}
act=function(id){if(!on())return o.act(id);var r=S.reqs.find(function(x){return x.id===id}),b={action:'approve'},fc=$('fcTxt')?$('fcTxt').value.trim():'';
  if(needsRefund(r)){if(!(r.refund&&r.refund.state==='paid')){toast('ยังไม่มีสลิปโอนคืน · กด “แจ้งให้โอนคืน” ก่อน');return}if(!$('rfOk')||!$('rfOk').checked){toast('กรุณาตรวจสลิปและติ๊กยืนยันได้รับเงินคืนก่อนอนุมัติ');return}b.refund_ok=true}
  if(fc)b.fin_comment=fc;send(btnOf(),id,'action',b,r.step===2?'อนุมัติครบ 3 ขั้นแล้ว':'อนุมัติแล้ว · ส่งต่อให้'+STEP_NAME[r.step+1])};
returnReq=function(id,to){if(!on())return o.ret(id,to);var w=($('rjWhy').value||'').trim();if(!w){toast('กรุณาใส่เหตุผลที่ส่งกลับ');return}send(btnOf(),id,'action',{action:'return',return_to:to==='mgr'?'manager':'requester',comment:w},'ส่งกลับให้'+(to==='mgr'?'หัวหน้า':'ผู้ขอ')+'แล้ว')};
rejectFinal=function(id){if(!on())return o.rej(id);var w=($('rjWhy').value||'').trim();if(!w){toast('กรุณาใส่เหตุผลที่ไม่อนุมัติ');return}confirmBox('ไม่อนุมัติ '+id+' ? (ปิดเรื่อง ส่งใหม่ไม่ได้)',function(){send(null,id,'action',{action:'reject',comment:w},'ไม่อนุมัติแล้ว')})};
refundRedo=function(id){if(!on())return o.redo(id);var w=($('rdWhy')&&$('rdWhy').value||'').trim();if(!w){toast('กรุณาใส่เหตุผลที่สลิปไม่ถูกต้อง');return}send(btnOf(),id,'refund_redo',{reason:w},'ตีกลับสลิปแล้ว · แจ้งผู้ขอแนบใหม่')};
askRefund=function(id){if(!on())return o.ask(id);send(btnOf(),id,'refund_ask',{fin_comment:$('fcTxt')?$('fcTxt').value.trim():''},'แจ้งผู้ขอโอนเงินคืนแล้ว')};
refundSlip=function(id,inp){if(!on())return o.slip(id,inp);var f=inp.files[0];inp.value='';if(!f||busy)return;if(f.size>MAXSZ){toast('ไฟล์ใหญ่เกิน 5 MB');return}busy=true;toast('กำลังอัปโหลด…');var who=ME;
  upload(f).then(function(x){busy=false;if(ME===who)send(null,id,'refund_slip',{file:{id:x,name:f.name}},'ส่งสลิปแล้ว · รอการเงินตรวจ')}).catch(function(e){if(ME===who)oops(e)})};
bulkApprove=function(){if(!on())return o.bulk();var ids=[].map.call(document.querySelectorAll('.bk:checked'),function(c){return c.value});if(!ids.length)return;
  var fin=ids.some(function(i){var r=S.reqs.find(function(x){return x.id===i});return r&&r.step===1});
  openModal('<h2>อนุมัติ '+ids.length+' ใบพร้อมกัน</h2><p class="muted">'+esc(ids.join(', '))+'</p>'+(fin?'<div class="field"><label>ความเห็นการเงิน (ใส่ให้ทุกใบที่อยู่ขั้นการเงิน · ไม่บังคับ)</label><textarea id="bkFc" rows="2"></textarea></div>':'')+'<div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn" onclick="closeModal()">ยกเลิก</button><button class="btn ok" id="bkGo">อนุมัติทั้งหมด</button></div>');
  $('bkGo').onclick=function(){if(busy)return;busy=true;this.disabled=true;var fc=$('bkFc')?$('bkFc').value.trim():'',who=ME,bad=[],n=0,q=ids.slice();
    (function next(){if(ME!==who)return;var id=q.shift();if(!id){busy=false;closeModal();pull(function(){toast('อนุมัติแล้ว '+n+' ใบ'+(bad.length?' · ไม่สำเร็จ '+bad.join(', '):''))});return}
      var r=S.reqs.find(function(x){return x.id===id}),b={action:'approve',version:r.ver};if(fc&&r.step===1)b.fin_comment=fc;
      post('/app/requests/'+encodeURIComponent(id)+'/action',b).then(function(){n++}).catch(function(){bad.push(id)}).then(next)})()}};
/* ---- ไฟล์แนบ ---- */
function upload(f){var s=store('pmc_auth')||{};return fetch(API+'/app/files',{method:'POST',headers:{'Content-Type':'application/octet-stream','Authorization':'Bearer '+s.token},body:f}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok)throw Object.assign(new Error(j.error||'อัปโหลดไม่สำเร็จ'),{status:r.status});return j.id})})}
/* ย่อรูปจากมือถือก่อนแนบ (ด้านยาวไม่เกิน 2000px) */
function shrink(f){return new Promise(function(ok){if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size<1200000){ok(f);return}var u=URL.createObjectURL(f),im=new Image();
  im.onload=function(){var k=Math.min(1,2000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){ok(b&&b.size<f.size?new File([b],f.name.replace(/\.\w+$/,'')+'.jpg',{type:'image/jpeg'}):f)},'image/jpeg',.85)};
  im.onerror=function(){URL.revokeObjectURL(u);ok(f)};im.src=u})}
function take(inp,each){if(B&&!B.files){inp.value='';toast('ไฟล์แนบยังไม่เปิดใช้ · ส่งคำขอโดยไม่แนบไฟล์ไปก่อน');return Promise.resolve()}var L=[].slice.call(inp.files);inp.value='';return L.reduce(function(p,f){return p.then(function(){return shrink(f)}).then(function(g){if(fileOk(g))each(g)})},Promise.resolve()).then(function(){renderFiles();sumItems()})}
function add(f,kind,tag){var id=++FSEQ;FILES.push({id:id,u:keepBlob(f),type:f.type||'',name:f.name,kind:kind||'doc',size:f.size||0,tag:tag||''});return id}
addFiles=function(inp,kind,tag){if(!on())return o.addFiles(inp,kind,tag);take(inp,function(f){add(f,kind,tag||(kind==='slip'?'สลิปโอนเงินคืน':''))})};
/* อ่านใบเสร็จ / บัตรประชาชน (Worker /app/scan → Google Drive OCR) · ได้แค่เติมฟอร์มให้ ผู้ขอตรวจก่อนส่งเสมอ */
var scanning=0;
function scanFile(f,kind){var s=store('pmc_auth')||{};return fetch(API+'/app/scan?kind='+kind,{method:'POST',headers:{'Content-Type':'application/octet-stream','Authorization':'Bearer '+s.token},body:f}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok)throw Object.assign(new Error(j.error||'อ่านไฟล์ไม่สำเร็จ'),{status:r.status});return j})})}
function has(id){return FILES.some(function(f){return f.id===id})}
function scanMsg(e){return e.status?e.message:'เชื่อมต่อไม่ได้ กรุณากรอกเอง'}
/* ช่องรายละเอียดของรายการจากใบเสร็จ: ขอบแดง + คำเตือนจนกว่าจะกรอก */
function needDetail(tr){var e=tr.querySelectorAll('td')[1].querySelector('input'),w=document.createElement('div');w.className='small needD';w.style.cssText='color:var(--bad);margin-top:3px';w.textContent='⚠️ กรุณากรอกรายละเอียด';e.insertAdjacentElement('afterend',w);
  var f=function(){var no=!e.value.trim();e.style.borderColor=no?'var(--bad)':'';w.style.display=no?'':'none'};e.addEventListener('input',f);f()}
/* แนบใบเสร็จปุ๊บ มีแถวของไฟล์นั้นทันที (ใช้แถวว่างที่มีอยู่ก่อน) → อ่านเสร็จเติมลงแถวเดิม ไม่เพิ่มแถวซ้ำ · ช่องที่ผู้ใช้แก้แล้วไม่ทับ */
function scanRow(k,id,note){var tb=document.querySelector('#itRc tbody');if(!tb)return;
  var tr=[].find.call(tb.querySelectorAll('tr'),function(tr){return !tr.dataset.scan&&!tr.dataset.own&&!Number(tr.querySelector('input[type=number]').value)&&!tr.children[1].querySelector('input').value.trim()})||addItem(k,{src:'rc'});
  rowFile(tr,id,note);tr.addEventListener('input',function(e){e.target.dataset.own=1});return tr}
function addScanned(k,id,j){var rows=[].slice.call(document.querySelectorAll('#itRc tbody tr[data-scan="'+id+'"]')),n=0,sum=0,warn=[],dup={};if(!rows.length)return null;
  function w(t){if(!dup[t]){dup[t]=1;warn.push(t)}}
  j.receipts.forEach(function(r){
    if(!r.sum_ok)w(r.total?'ไม่แน่ใจยอดเงิน กรุณาตรวจยอด':'อ่านยอดเงินไม่ออก กรุณาใส่ยอด');if(!r.date)w('อ่านวันที่ไม่ออก กรุณาใส่วันที่');
    r.items.forEach(function(i){var tr=rows[n]||addItem(k,{src:'rc',pno:lastProj(),scan:id}),c=tr.children,ty=c[0].querySelector('select'),de=c[1].querySelector('input'),da=c[2].querySelector('input'),am=c[4].querySelector('input');
      if(!ty.dataset.own&&i.type)ty.value=i.type;if(!de.dataset.own&&i.detail)de.value=i.detail;if(!da.dataset.own)da.value=r.date||'';
      if(!am.dataset.own||!am.value)am.value=i.amount||'';else if(i.amount&&Math.abs(am.value-i.amount)>=.01)w('ยอดที่กรอกไว้ไม่ตรงกับใบเสร็จ (อ่านได้ ฿'+money(i.amount)+')');
      if(!de.value.trim())w('กรุณากรอกรายละเอียดเอง');if(!tr.querySelector('.needD'))needDetail(tr);rowFile(tr,id);n++;sum+=Number(am.value)||0})});
  return {n:n,sum:sum,warn:warn}}
scanReceipts=function(inp,k){if(!on())return o.scan(inp,k);var L=[],who=ME;scanning++;
  take(inp,function(f){var id=add(f,'scan');L.push({f:f,id:id});scanRow(k,id,B.scan?'⏳ กำลังอ่าน… (จะเติมให้ในแถวนี้)':'')}).then(function(){
    if(!L.length)return;
    if(!B.scan){$('scanOut').innerHTML='<span class="muted">แนบใบเสร็จแล้ว · กรอกรายการและยอดเงินเองในข้อ 1 (ระบบอ่านใบเสร็จอัตโนมัติยังไม่เปิด)</span>';return}
    var out=[],left=L.length;
    function draw(){var b=$('scanOut');if(b)b.innerHTML=out.filter(function(x){return has(x[0])}).map(function(x){return x[1]}).join('')+(left?'<div>⏳ กำลังอ่านใบเสร็จ '+(L.length-left+1)+' จาก '+L.length+'…</div>':'<div class="muted">ระบบช่วยกรอกให้ · กรุณาตรวจประเภท ยอดเงิน วันที่ และเลือก Project ก่อนส่ง</div>')}
    draw();
    return L.reduce(function(p,x){return p.then(function(){if(ME!==who||!has(x.id)){left--;return}
      return scanFile(x.f,'receipt').then(function(j){left--;if(ME!==who||!has(x.id))return;var r=addScanned(k,x.id,j);if(!r)return;
        out.push([x.id,'<div data-f="'+x.id+'">'+(r.warn.length?'⚠️ ':'✅ ')+esc(x.f.name)+' · '+r.n+' รายการ ฿'+money(r.sum)+(r.warn.length?' · <b>'+esc(r.warn.join(' · '))+'</b>':'')+'</div>'])})
      .catch(function(e){left--;if(e.status===401&&ME===who){toast('หมดเวลาใช้งาน กรุณาล็อกอินใหม่');logout();return}[].forEach.call(document.querySelectorAll('#itRc tr[data-scan="'+x.id+'"]'),function(tr){rowFile(tr,x.id,'อ่านไม่ได้ กรุณากรอกเอง');if(!tr.querySelector('.needD'))needDetail(tr)});out.push([x.id,'<div data-f="'+x.id+'">❌ '+esc(x.f.name)+' · '+esc(scanMsg(e))+'</div>'])})
      .then(function(){if(ME!==who)return;draw();renderFiles();sumItems()})})},Promise.resolve())}).then(function(){scanning--},function(e){scanning--;throw e})};
scanIdCard=function(inp){if(!on())return o.id(inp);var c=inp.closest('.rvcard'),who=ME,x=null;scanning++;
  take(inp,function(f){if(!document.body.contains(c))return;x={f:f,id:add(f,'doc',RV_TAG)};FILES[FILES.length-1].card=+c.dataset.card;dropCardFiles(+c.dataset.card,x.id)}).then(function(){
    if(!x)return;if(!B.scan){toast('แนบบัตรแล้ว · กรุณากรอกข้อมูลเอง');return}
    var m=c.querySelector('.rvMsg');if(!m){m=document.createElement('div');m.className='rvMsg small';m.style.marginTop='6px';c.querySelector('.grid3').insertAdjacentElement('beforebegin',m)}
    m.textContent='⏳ กำลังอ่านบัตรประชาชน…';
    return scanFile(x.f,'idcard').then(function(j){if(ME!==who||!document.body.contains(c))return;
      if(j.name)c.querySelector('.rvName').value=j.name;if(j.idcard){var e=c.querySelector('.rvId');e.value=j.idcard;maskId(e)}if(j.address)c.querySelector('.rvAddr').value=j.address;
      var w=[];if(!j.name)w.push('อ่านชื่อไม่ออก');if(!j.id_ok)w.push('เลขบัตรไม่ครบหรือไม่ถูกต้อง');if(!j.address)w.push('อ่านที่อยู่ไม่ออก');
      m.innerHTML=w.length?'⚠️ <b>'+esc(w.join(' · '))+'</b> · กรุณาแก้ไขให้ถูกต้อง':'✅ อ่านบัตรแล้ว · กรุณาตรวจชื่อ เลขบัตร และที่อยู่อีกครั้ง';sumItems()})
    .catch(function(e){if(ME!==who)return;if(e.status===401){toast('หมดเวลาใช้งาน กรุณาล็อกอินใหม่');logout();return}m.textContent='❌ '+scanMsg(e)})}).then(function(){scanning--},function(e){scanning--;throw e})};
var sb0=submitReq;submitReq=function(k){if(on()&&scanning>0){toast('กำลังอ่านเอกสารอยู่ กรุณารอสักครู่');return}return sb0(k)};
scanWhtCard=function(inp){if(!on())return o.wht(inp);var t=inp.closest('tr').dataset.t;take(inp,function(f){add(f,'doc',t);toast('แนบเอกสารแล้ว · กรุณากรอกข้อมูลเอง')})};
viewFile=function(rid,k){if(!on())return o.view(rid,k);var r=rid?S.reqs.find(function(x){return x.id===rid}):null,f=r?r.files[k]:FILES.find(function(x){return x.id===k});if(!f)return;
  if(BLOBS[f.u]||!/^a\d+$/.test(f.u||''))return o.view(rid,k);var s=store('pmc_auth')||{},who=ME;toast('กำลังเปิดไฟล์…');
  fetch(API+'/app/files/'+f.u.slice(1),{headers:{'Authorization':'Bearer '+s.token}}).then(function(x){if(!x.ok)throw new Error();return x.blob()}).then(function(b){if(ME!==who)return;BLOBS[f.u]={url:URL.createObjectURL(b),type:b.type};
    if(!/^image\/|pdf/.test(b.type)||b.type==='image/heic'){var a=document.createElement('a');a.href=BLOBS[f.u].url;a.download=f.name;a.click();return}o.view(rid,k)}).catch(function(){toast('เปิดไฟล์ไม่ได้')})};
/* ---- ส่งคำขอ ---- */
reqLiveSend=function(k,ed,d,btn){if(busy)return;busy=true;btn.disabled=true;btn.textContent='กำลังส่ง…';var who=ME,K=KINDS[k],other=ed&&ed.byCode!==ME.code,idem=btn.dataset.idem||(btn.dataset.idem=key());
  var fs=d.files.slice();
  fs.reduce(function(p,f){return p.then(function(){if(/^a\d+$/.test(f.u||''))return;var b=BLOBS[f.u];if(!b)throw Object.assign(new Error('ไฟล์ '+f.name+' หาย กรุณาแนบใหม่'),{status:400});return fetch(b.url).then(function(x){return x.blob()}).then(upload).then(function(id){var F=FILES.find(function(x){return x.u===f.u});BLOBS['a'+id]=b;f.u='a'+id;if(F)F.u=f.u})})},Promise.resolve()).then(function(){
    var body={company:K.co,kind:K.t,manager_code:$('fMgr')?$('fMgr').value:'',advance_ref:d.ref||null,note:d.note,payee:{name:d.payee.name,bank:d.payee.bank,acct:d.payee.bankNo},files:fs.map(function(f){return {id:+f.u.slice(1),name:f.name,kind:f.kind,tag:f.tag}}),
      form:{items:d.items,vouchers:d.vouchers,startDate:d.startDate,endDate:d.endDate,projects:d.projects,pdays:d.pdays,workers:d.workers,recvAmt:d.recvAmt,recvDate:d.recvDate}};
    if(ed)body.version=ed.ver;return post(ed?'/app/requests/'+encodeURIComponent(ed.id)+'/edit':'/app/requests',body,idem)
  }).then(function(j){if(ME!==who)return;busy=false;closeModal();FILES=[];SUB=other?{tab:'list'}:{tab:'mine'};$('page').innerHTML='';
    pull(function(){toast(other?'บันทึกแล้ว · อนุมัติต่อได้เลย':ed?'บันทึกแล้ว '+j.id:'ส่งแล้ว '+j.id+' · รอหัวหน้าอนุมัติ');if(other)showReq(ed.id)},function(){render()})
  }).catch(function(e){if(ME!==who)return;btn.textContent='ลองส่งอีกครั้ง';if(e.status&&e.status!==401)btn.dataset.idem=key();oops(e,btn)})};
/* ---- ลายเซ็น: เจ้าของตั้งเอง (วาด / อัปโหลดรูป) · รูปในเอกสารเป็นลายเซ็น ณ วันที่เซ็น ---- */
var SIGS={},PAD=null;
function signImg(id,rid){var k=id+'|'+rid;if(!SIGS[k]){var s=store('pmc_auth')||{};SIGS[k]=fetch(API+'/app/sign/'+id+(rid?'?req='+encodeURIComponent(rid):''),{headers:{'Authorization':'Bearer '+s.token}}).then(function(r){if(!r.ok)throw new Error();return r.blob()}).then(function(b){return new Promise(function(ok,no){var f=new FileReader();f.onload=function(){ok(f.result)};f.onerror=no;f.readAsDataURL(b)})});SIGS[k].catch(function(){delete SIGS[k]})}return SIGS[k]}
function putSign(box,h){var im=document.createElement('img');im.alt='ลายเซ็น';im.style.cssText='max-height:'+h+'px;max-width:150px;display:block';im.src=box.u;box.el.replaceChildren(im)}
var sd0=showDoc;showDoc=function(id,kind){sd0(id,kind);if(!on())return;[].forEach.call(document.querySelectorAll('#modalBox [data-sign]'),function(e){signImg(e.dataset.sign,e.dataset.req).then(function(u){putSign({el:e,u:u},42)}).catch(function(){e.textContent=e.dataset.nm})})};
/* ตัดพื้นหลังขาว/กระดาษออก เหลือเส้นหมึก แล้วตัดขอบ · คืน canvas หรือ null ถ้าไม่พบเส้น */
function inkOnly(src,w,h){var k=Math.min(1,1200/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));var x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(src,0,0,c.width,c.height);
  var D=x.getImageData(0,0,c.width,c.height),d=D.data,H=new Array(256).fill(0),i,n=0,bg=255,X0=c.width,Y0=c.height,X1=-1,Y1=-1;
  for(i=0;i<d.length;i+=4)H[Math.round(d[i]*.3+d[i+1]*.59+d[i+2]*.11)]++;
  for(i=255;i>=0;i--){n+=H[i];if(n>=d.length/4*.4){bg=i;break}}
  for(i=0;i<d.length;i+=4){var a=Math.max(0,Math.min(1,(bg-40-(d[i]*.3+d[i+1]*.59+d[i+2]*.11))/45));d[i+3]=Math.round(a*255);if(a>.5){var p=i/4,px=p%c.width,py=(p-px)/c.width;if(px<X0)X0=px;if(px>X1)X1=px;if(py<Y0)Y0=py;if(py>Y1)Y1=py}}
  if(X1-X0<8||Y1-Y0<4)return null;x.putImageData(D,0,0);X0=Math.max(0,X0-4);Y0=Math.max(0,Y0-4);X1=Math.min(c.width-1,X1+4);Y1=Math.min(c.height-1,Y1+4);
  var W=X1-X0+1,T=Y1-Y0+1,z=Math.min(1,600/W,240/T),r=document.createElement('canvas');r.width=Math.max(1,Math.round(W*z));r.height=Math.max(1,Math.round(T*z));r.getContext('2d').drawImage(c,X0,Y0,W,T,0,0,r.width,r.height);return r}
/* เข้าใช้งานครั้งแรก (ยังไม่มีลายเซ็น): เด้งให้ตั้ง · กดไว้ทีหลังได้ จะเด้งอีกครั้งเมื่อล็อกอินรอบหน้า */
/* ---- ลิงก์จากอีเมล: เปิดใบ / เอกสาร / ไฟล์แนบ / ช่องอนุมัติ ---- */
var DEEP=null;
window.deepSet=function(h){var m=DEEP_RE.exec(h||'');if(!m||!on())return false;DEEP={id:m[1],w:m[2]||''};VIEW='inbox';SUB={};history.replaceState(null,'','#inbox');return true};
/* หน้าต่างยืนยันสั้น ๆ จากปุ่มในอีเมล */
function askAct(r,yes){var st=r.step,rf=st===1&&needsRefund(r),id="'"+r.id+"'",L=[['ผู้ขอ',r.by],['ประเภท',KINDS[r.kind].short||''],['รายการ',r.items.length+' รายการ']];
  var h='<h2 style="margin-bottom:2px">'+(yes?'ยืนยันอนุมัติ':st===2?'ไม่อนุมัติ':'ส่งกลับให้แก้ไข')+'</h2><div class="muted small">'+esc(r.id)+' · ขั้น'+STEP_NAME[st]+'</div>'+
    '<div style="font-size:30px;font-weight:700;margin:10px 0 6px">฿'+money(total(r))+'</div><table style="min-width:0;width:auto;margin-bottom:6px">'+L.map(function(x){return '<tr><td class="muted" style="padding:2px 14px 2px 0;border:0">'+x[0]+'</td><td style="padding:2px 0;border:0">'+esc(x[1])+'</td></tr>'}).join('')+'</table>';
  if(yes){
    if(rf)h+='<label class="row small" style="gap:8px;margin:8px 0;background:var(--ok-soft);padding:10px;border-radius:8px;cursor:pointer;flex-wrap:nowrap"><input type="checkbox" id="rfOk"><span>ตรวจสลิปแล้ว · <b>ได้รับเงินคืน ฿'+money(clrBalOf(r))+'</b> เข้าบัญชีบริษัท</span></label>';
    if(st===1)h+='<div class="field"><label>ความเห็นการเงิน (ไม่บังคับ · แสดงในเอกสาร)</label><textarea id="fcTxt" rows="2"></textarea></div>';
    h+='<button class="btn ok aaGo" style="width:100%;justify-content:center;font-size:17px;padding:13px;margin-top:8px" onclick="act('+id+')">✅ ยืนยันอนุมัติ</button>';
  }else{
    h+='<div class="field"><label>เหตุผล *</label><textarea id="rjWhy" rows="3" placeholder="'+(st===2?'เช่น งบเกิน':'เช่น ใบเสร็จไม่ชัด กรุณาแนบใหม่')+'"></textarea></div>';
    h+=st===2?'<div class="small muted">ปิดเรื่องถาวร ส่งใหม่ไม่ได้</div><button class="btn bad aaGo" style="width:100%;justify-content:center;font-size:17px;padding:13px;margin-top:8px" id="aaNo">❌ ยืนยันไม่อนุมัติ</button>':
      '<button class="btn bad aaGo" style="width:100%;justify-content:center;font-size:17px;padding:13px;margin-top:8px" onclick="returnReq('+id+',\'emp\')">↩️ ส่งกลับให้ผู้ขอแก้</button>'+(st===1?'<button class="btn" style="width:100%;justify-content:center;margin-top:8px" onclick="returnReq('+id+',\'mgr\')">↩️ ส่งกลับให้หัวหน้า</button>':'');
  }
  h+='<div class="row" style="margin-top:12px"><button class="btn" onclick="showReq('+id+')">เปิดดูใบเต็ม</button><span class="sp"></span><button class="btn" onclick="closeModal()">ปิด</button></div>';
  openModal(h);$('modalBox').style.maxWidth='440px';
  if($('aaNo'))$('aaNo').onclick=function(){var w=$('rjWhy').value.trim();if(!w){toast('กรุณาใส่เหตุผลที่ไม่อนุมัติ');return}send(this,r.id,'action',{action:'reject',comment:w},'ไม่อนุมัติแล้ว')};
  if(!yes)$('rjWhy').focus()}
function deepOpen(){var d=DEEP,w=d.w,r=S.reqs.find(function(x){return x.id===d.id});DEEP=null;
  if(!r){toast('ไม่พบใบ '+d.id+' หรือคุณไม่มีสิทธิ์ดู');return}
  if(formOpen()){toast('กำลังกรอกแบบฟอร์มอยู่ · เปิดใบ '+d.id+' จากรายการหลังส่งแล้ว');return}
  VIEW=r.kind;SUB={tab:'list'};history.replaceState(null,'','#'+r.kind);render();
  if((w==='ok'||w==='no')&&canApprove(r)&&!(r.step===1&&needsRefund(r)&&!(r.refund&&r.refund.state==='paid'))){askAct(r,w==='ok');return}   /* ใบที่ต้องแจ้งโอนคืนก่อน → เปิดใบเต็ม */
  showReq(r.id);
  if(/^f\d/.test(w)){var k=r.files.findIndex(function(f){return f.u==='a'+w.slice(1)});if(k<0)toast('ไฟล์นี้ถูกเอาออกจากใบแล้ว');else viewFile(r.id,k);return}
  if(w==='edit'){if(canEditOwner(r)||(canApprove(r)&&r.step<2))startEdit(r.id);else toast('ใบนี้คุณแก้ไขไม่ได้แล้ว');return}
  if(w==='ok'||w==='no'){if(!canApprove(r)){toast(r.status==='pending'?'ใบนี้ไม่ได้รอคุณอนุมัติในขั้นนี้':'ใบนี้ดำเนินการไปแล้ว');return}
    var i=$('rjWhy'),c=i&&i.closest('.card');if(!c)return;c.style.outline='3px solid '+(w==='ok'?'var(--ok)':'var(--bad)');setTimeout(function(){c.scrollIntoView({block:'center'});if(w==='no')i.focus()},80);return}
  if(w){if(docsOf(r).some(function(x){return x[0]===w}))showDoc(r.id,w);else toast('ใบนี้ไม่มีเอกสารนี้แล้ว')}}
window.addEventListener('hashchange',function(){if(on()&&deepSet(location.hash.slice(1)))pull()});
function askSign(){var who=ME,k='pmc_sign_'+who.code;if(!B||!B.files||B.sign!==0)return;try{if(sessionStorage.getItem(k))return}catch(e){}
  if($('modal').classList.contains('show')){setTimeout(function(){if(ME===who)askSign()},1500);return}try{sessionStorage.setItem(k,'1')}catch(e){}signBox(true)}
window.signBox=function(first){if(!on()||!B)return;PAD={cv:null,drawn:false};
  openModal('<h2>✍️ '+(first?'ตั้งลายเซ็นก่อนเริ่มใช้งาน':'ลายเซ็นของฉัน')+'</h2>'+(first?'<div class="card" style="background:var(--blue-soft);border:0;padding:10px 12px;margin-bottom:8px"><b>กรุณาบันทึกลายเซ็นของคุณ</b> วาดในกรอบหรืออัปโหลดรูปก็ได้<br><span class="small">ทำครั้งเดียว ครั้งต่อไประบบใส่ในเอกสารให้เอง</span></div>':'')+'<p class="muted small">ใช้ในเอกสารคำขอเบิกที่คุณยื่นหรืออนุมัติ · ตั้งได้เฉพาะของตัวเอง · ถ้าเปลี่ยนภายหลัง เอกสารเก่ายังใช้ลายเซ็นเดิม</p>'+
    (B.sign?'<div class="small"><b>ที่ใช้อยู่ตอนนี้</b><div id="sgNow" style="background:#fff;border:1px solid var(--line);border-radius:8px;padding:8px;min-height:60px;width:fit-content;min-width:160px;margin:4px 0 10px">…</div></div>':'')+
    '<div class="small"><b>เซ็นในกรอบนี้</b> (ใช้เมาส์ นิ้ว หรือปากกา)</div><canvas id="sgPad" width="1000" height="360" style="width:100%;aspect-ratio:1000/360;background:#fff;border:2px dashed var(--line);border-radius:10px;touch-action:none;cursor:crosshair;display:block;margin-top:4px"></canvas>'+
    '<div class="row" style="margin-top:8px"><button class="btn sm" onclick="signClear()">ล้าง</button><span class="muted small">หรือ</span><label class="btn sm" style="cursor:pointer">🖼️ อัปโหลดรูปลายเซ็น<input type="file" accept="image/png,image/jpeg,image/webp" style="display:none" onchange="signFile(this)"></label><span class="small muted" id="sgMsg">ถ่ายบนกระดาษขาวได้ ระบบตัดพื้นหลังให้</span></div>'+
    '<div class="row" style="margin-top:14px"><span class="sp"></span><button class="btn" onclick="closeModal()">'+(first?'ไว้ทีหลัง':'ยกเลิก')+'</button><button class="btn pri" id="sgSave" onclick="signSave()">บันทึกลายเซ็น</button></div>');
  if(B.sign)signImg(B.sign,'').then(function(u){var e=$('sgNow');if(e)putSign({el:e,u:u},60)}).catch(function(){var e=$('sgNow');if(e)e.textContent='เปิดรูปไม่ได้'});
  var c=$('sgPad'),x=c.getContext('2d'),last=null;signClear();
  function pt(e){var r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]}
  c.onpointerdown=function(e){if(last)return;e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(z){}last=pt(e);PAD.drawn=true};
  c.onpointermove=function(e){if(!last)return;var p=pt(e);x.strokeStyle='#1a2f6f';x.lineWidth=6;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(last[0],last[1]);x.lineTo(p[0],p[1]);x.stroke();last=p};
  c.onpointerup=c.onpointercancel=function(){last=null}};
window.signClear=function(){var c=$('sgPad');if(!c)return;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);PAD.drawn=false};
window.signFile=function(inp){var f=inp.files[0];inp.value='';if(!f)return;var u=URL.createObjectURL(f),im=new Image(),P=PAD;
  im.onload=function(){URL.revokeObjectURL(u);if(P!==PAD||!$('sgPad'))return;var k=inkOnly(im,im.width,im.height);if(!k){toast('ไม่พบลายเซ็นในรูป ลองรูปที่ชัดกว่านี้');return}
    signClear();var c=$('sgPad'),z=Math.min(c.width*.9/k.width,c.height*.9/k.height);c.getContext('2d').drawImage(k,(c.width-k.width*z)/2,(c.height-k.height*z)/2,k.width*z,k.height*z);PAD.drawn=true;$('sgMsg').textContent='ตรวจภาพในกรอบก่อนบันทึก'};
  im.onerror=function(){URL.revokeObjectURL(u);toast('เปิดรูปนี้ไม่ได้ ใช้ไฟล์ JPG หรือ PNG')};im.src=u};
window.signSave=function(){if(busy)return;var c=$('sgPad'),k=PAD.drawn?inkOnly(c,c.width,c.height):null;if(!k){toast('กรุณาเซ็นหรืออัปโหลดรูปก่อน');return}
  busy=true;$('sgSave').disabled=true;var who=ME;k.toBlob(function(b){var s=store('pmc_auth')||{};
    fetch(API+'/app/sign',{method:'POST',headers:{'Content-Type':'application/octet-stream','Authorization':'Bearer '+s.token},body:b}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok)throw Object.assign(new Error(j.error||'บันทึกไม่สำเร็จ'),{status:r.status});return j})})
    .then(function(j){if(ME!==who)return;busy=false;if(B)B.sign=j.id;closeModal();toast('บันทึกลายเซ็นแล้ว');pull()}).catch(function(e){if(ME===who)oops(e,$('sgSave'))})},'image/png')};
/* ---- พิมพ์ / บันทึกเอกสารเป็น PDF ---- */
docPrint=function(btn){var el=btn.closest('#modalBox').querySelector('.rq-doc');if(!el)return;var w=window.open('','_blank');if(!w){toast('เบราว์เซอร์บล็อกหน้าต่างใหม่ กรุณาอนุญาต');return}
  w.document.write('<!doctype html><meta charset="utf-8"><title>เอกสาร</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Prompt:wght@400;600&family=Sarabun:wght@400;700&display=swap"><style>@page{size:A4;margin:14mm}body{font-family:Sarabun,sans-serif;margin:0}table{border-collapse:collapse}</style>'+el.outerHTML);w.document.close();w.onload=function(){w.focus();w.print()};setTimeout(function(){try{w.focus();w.print()}catch(e){}},900)};
/* ล็อกอินเสร็จก่อนสคริปต์นี้โหลด (start ตัวเดิมทำงานไปแล้ว) → รับช่วงต่อ */
if(on()&&!seq){deepSet(location.hash.slice(1));pull()}
})();
