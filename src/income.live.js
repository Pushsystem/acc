/* Push Media Center · เมนู "รายรับ-รายจ่าย" ข้อมูลจริง (Worker /app/income/*) · ใช้เมื่อล็อกอินจริง (ME) · โหมดทดลองยังใช้ข้อมูลตัวอย่าง
 * หน้าตา / ตารางใช้ของเดิมทั้งหมด เปลี่ยนเฉพาะที่มาข้อมูล (incData / expData) · ไม่เก็บข้อมูลจริงลงเครื่อง */
(function(){
var D=null,at=0,seq=0,msg='',fcC=null,PL=null,plMsg='',tlC=null,pend=0,plPend=0,plAt=0,o={inc:incData,exp:expData,pn:pname,acc:expAcc,accs:expAccs,rd:retData,rw:rtWithheld,ri:rtOnInv,due:dueSave,fc:incFc,pd:expProjData,ep:expProj,yrs:incYears,view:VIEWS.income,fin:VIEWS.finrep,ret:incRet};
incLive=function(){return !!ME&&VIEW==='income'};
function cl(v){return String(v==null?'':v).replace(/[<>"'&\\`]/g,'')}
function prep(j){
  j.inv.forEach(function(i){i.code=cl(i.code);i.date=cl(i.date);i.dueDate=cl(i.dueDate);i.pno=cl(i.pno)||'-';i.pays.forEach(function(p){p.c=cl(p.c);p.d=cl(p.d)})});
  j.cn.forEach(function(c){c.code=cl(c.code);c.date=cl(c.date);c.inv=cl(c.inv)});
  j.po.forEach(function(x){x.code=cl(x.code);x.pno=cl(x.pno)||'-';x.date=cl(x.date);x.pays.forEach(function(p){p.code=cl(p.code);p.date=cl(p.date)});if(x.date.slice(0,7)!==x.ym)x.date=x.ym+'-'+(x.date.slice(8)||'01')});
  j.np.forEach(function(e){e.code=cl(e.code);e.date=cl(e.date);e.acc=cl(e.acc)});
  var pj={'-':'ไม่ระบุโปรเจกต์'};Object.keys(j.proj).forEach(function(k){pj[cl(k)]=j.proj[k]});j.proj=pj;
  j.acc=j.acc.map(function(a){return [cl(a[0]),cl(a[1]),a[2]]});j.am={};j.acc.forEach(function(a){j.am[a[0]]=a});
  var y={};y[+todayStr().slice(0,4)]=1;j.inv.forEach(function(i){y[+i.date.slice(0,4)]=1});j.yrs=Object.keys(y).map(Number).filter(function(v){return v>=2025}).sort();return j}
function L(){return incLive()&&D}
incData=function(){return L()?D:incLive()?{inv:[],cn:[]}:o.inc()};
expData=function(){return L()?D:incLive()?{po:[],np:[]}:o.exp()};
expAccs=function(){return L()?D.acc:o.accs()};
expAcc=function(c){return L()?D.am[c]||[c,'',null]:o.acc(c)};
pname=function(p){return L()?D.proj[p]||'':o.pn(p)};
incYears=function(){return L()?D.yrs:o.yrs()};
retData=function(){return incLive()?{rows:[],peakRc:{}}:o.rd()}; // กันข้อมูลตัวอย่างปน + กันชื่อจริงถูกเก็บลงเครื่อง
rtWithheld=function(y){return incLive()?Array(12).fill(0):o.rw(y)};
rtOnInv=function(c){return incLive()?0:o.ri(c)};
incRet=function(){return incLive()?'<div class="card empty" style="padding:30px">🔌 Retention ยังไม่ได้เชื่อมกับข้อมูลจริง<br><span class="small muted">ตอนนี้ดูและแก้ที่เว็บรายรับเดิมไปก่อน</span></div>':o.ret()};
expProjData=function(y){if(!L())return o.pd(y);var P={},g=function(k){return P[k]=P[k]||{pno:k,cost:0,paid:0,bill:0,po:0,inv:0}};
  D.po.forEach(function(x){if(+x.date.slice(0,4)!==y||x.pno==='-')return;var p=g(x.pno);p.cost+=x.ex;p.paid+=x.amount?x.paid*x.ex/x.amount:0;p.po++});
  D.inv.forEach(function(i){if(+i.date.slice(0,4)!==y||i.pno==='-')return;var p=g(i.pno);p.bill+=invNet(i);p.inv++});
  return Object.keys(P).map(function(k){var x=P[k];x.gp=x.bill-x.cost;x.pct=x.bill?x.gp/x.bill*100:null;return x})};
expProj=function(y){var h=o.ep(y);if(!L())return h;var a=D.po.filter(function(x){return x.pno==='-'&&+x.date.slice(0,4)===y}),b=D.inv.filter(function(x){return x.pno==='-'&&+x.date.slice(0,4)===y}),sm=function(l,f){return l.reduce(function(t,x){return t+f(x)},0)};
  return h+'<div class="card section small" style="border-left:4px solid var(--warn)!important;padding:8px 12px">⚠ ตารางนี้ยังไม่รวมเอกสารที่ไม่ได้ระบุโปรเจกต์ใน PEAK: PO/PX '+money0(a.length)+' ใบ ฿'+money0(sm(a,function(x){return x.ex}))+' · Invoice '+money0(b.length)+' ใบ ฿'+money0(sm(b,invNet))+' (Ex VAT) · กำไรรายโปรเจกต์จึงอาจสูงหรือต่ำกว่าจริง</div>'};
/* คาดการณ์รับชำระ: คิดระดับเดือนแบบเว็บเดิม (COL_CURVE) แล้วแบ่งตามใบที่ยังไม่ได้รับ */
function C(n){return n<0?0:COL_CURVE[Math.min(4,n)]}
incFc=function(i,cur,k){if(!L())return o.fc(i,cur,k);
  if(!fcC||fcC.cur!==cur){fcC={cur:cur,m:{}};D.inv.forEach(function(x){var ym=x.date.slice(0,7),q=fcC.m[ym]=fcC.m[ym]||{t:0,r:0,n:0};q.t+=invNet(x);if(x.status==='N')q.n+=invNet(x);x.pays.forEach(function(p){if(p.d.slice(0,7)<=cur)q.r+=p.a})})
    Object.keys(fcC.m).forEach(function(ym){var q=fcC.m[ym],c=q.r;q.f=[0,1,2].map(function(j){var n=ymDiff(ym,cur)+j+1,f=Math.min(Math.max(0,q.t*C(n)-Math.max(q.t*C(n-1),c)),Math.max(0,q.t-c));c+=f;return f})})}
  var q=fcC.m[i.date.slice(0,7)];return q&&q.n>0?q.f[k]*invNet(i)/q.n:0};
incLiveCol=function(ym,pm){var rows=[],t=0,lb=function(x){return MONTHS[+x.slice(5)-1]+' '+x.slice(0,4)};D.inv.forEach(function(i){if(i.date.slice(0,7)===ym)i.pays.forEach(function(p){if(p.d.slice(0,7)===pm){rows.push([p,i]);t+=p.a}})});rows.sort(function(a,b){return a[0].d<b[0].d?-1:1});
  openModal('<h2>Invoice เดือน '+lb(ym)+' · รับชำระใน '+lb(pm)+'</h2><div class="small muted" style="margin:-4px 0 8px">'+rows.length+' รายการ · ฿'+money(t)+' (Ex VAT ตามใบเสร็จ)</div><div class="tbl-wrap" style="max-height:62vh;overflow:auto"><table><thead><tr><th>ใบเสร็จ</th><th>วันที่รับ</th><th>Invoice</th><th>ลูกค้า</th><th class="num">รับชำระ Ex VAT</th><th class="num">ยอด Invoice หลัง C/N</th></tr></thead><tbody>'+rows.map(function(r){return '<tr><td>'+r[0].c+'</td><td>'+r[0].d+'</td><td><b>'+r[1].code+'</b></td><td class="small">'+esc(r[1].cust)+'</td><td class="num">'+money(r[0].a)+'</td><td class="num">'+money(invNet(r[1]))+'</td></tr>'}).join('')+'</tbody></table></div><div class="row" style="margin-top:10px"><span class="sp"></span><button class="btn" onclick="closeModal()">ปิด</button></div>');$('modalBox').style.maxWidth='1000px'};
incLiveNote=function(y,ok){var z=D.cn.filter(function(c){return !c.amount&&+c.date.slice(0,4)===y}),ze=D.cn.filter(function(c){return c.est&&+c.date.slice(0,4)===y});
  return (ze.length?'<div class="card section" style="border-left:4px solid var(--warn)!important;padding:8px 12px">ℹ️ ใบลดหนี้ '+ze.length+' ใบ PEAK ไม่ส่งรายละเอียด (API ไม่รองรับ) — หักด้วย<b>ยอดประมาณก่อน VAT = ยอดรวม ÷ 1.07</b> ในเดือนที่ออกใบ (ยังไม่รู้ว่าลดหนี้ Invoice ใบไหน): '+ze.map(function(c){return c.code+' ฿'+money(c.amount)}).join(', ')+'</div>':'')+(z.length?'<div class="card section" style="border-left:4px solid var(--warn)!important;padding:8px 12px">⚠ ใบลดหนี้ '+z.length+' ใบยังไม่มียอดก่อน VAT / เลข Invoice จาก PEAK จึงยังไม่ถูกหัก: '+z.map(function(c){return c.code}).join(', ')+'</div>':'')+(ok?'':'<div class="small muted" style="margin:-4px 0 14px">'+(plMsg?'โหลด Target วางบิลไม่สำเร็จ: '+esc(plMsg):PL?'':'กำลังโหลด Target วางบิล…')+'</div>')};
dueSave=function(code,f,v){if(!incLive())return o.due(code,f,v);if(!can('due_edit')){toast('ไม่มีสิทธิ์แก้ Due / Note');return}
  if(!D||!D.due){toast('ยังไม่เปิดให้แก้ Due / Note ในระบบใหม่');return}
  var i=D.inv.find(function(x){return x.code===code}),who=ME;if(!i||(i[f]||'')===v)return;
  apiCall('/app/income/due',{method:'POST',body:{code:code,field:f,value:v}}).then(function(){if(ME!==who)return;i[f]=v;toast('บันทึกแล้ว · '+code)})
    .catch(function(e){if(ME!==who)return;if(e.status===401)return out();toast('บันทึกไม่สำเร็จ: '+(e.status?e.message:'เชื่อมต่อระบบไม่ได้'))})};
/* Project Tracklist (งบวางบิล) จาก Target วางบิล (Worker /app/tl/plans · ฐานข้อมูลเดียวกับเว็บรายรับเดิม)
 * คิดแบบเดียวกับ computeTracklistFromPlans_ ของเว็บเดิม: ช่องแผน "1"=วางบิลแล้ว (Y) งวด 1 · "P2"=ประมาณการ งวด 2 · "N"=หลุดแผน (ยอด = งวดของเดือน Y/P ถัดไป)
 * เดือนที่ i ของแถว = ปีของชีต + floor(i/12) · ชีต MA รวมในบล็อกปีเดียวกับชีตโปรเจกต์ · ไม่กรอง Status (เหมือนเว็บเดิม) */
function pst(v){var s=String(v==null?'':v).trim().toUpperCase().replace(/\s+/g,''),m;if(!s)return {s:'',k:0};if(s==='N')return {s:'N',k:0};if(m=s.match(/^P0*(\d+)$/))return {s:'P',k:+m[1]};if(m=s.match(/^(\d+)$/))return {s:'Y',k:+m[1]};return {s:/^P/.test(s)?'P':'Y',k:0}}
var BY=[2023,2024,2025,2026,2027];
incTl=function(y){if(!incLive())return null;if(!PL)return null;if(tlC&&tlC.y===y&&tlC.p===PL)return tlC.b;
  var H=24,Z=function(){return Array(H).fill(0)},r2=function(v){return Math.round(v*100)/100},b={live:1,H:H,yBy:{},pBy:{},nBy:{},tl:{},target:Z(),billedY:Z(),estP:Z(),offN:Z(),rows:[]};
  BY.forEach(function(k){b.yBy[k]=Z();b.pBy[k]=Z();b.nBy[k]=Z();b.tl[k]=Z()});
  PL.forEach(function(p){var by=p.blockYear;if(!b.yBy[by])return;var st=p.plan.map(pst),amt=st.map(function(s){return s.k>=1&&s.k<=p.inst.length?+p.inst[s.k-1]||0:0});
    st.forEach(function(s,i){if(!s.s)return;var m=(by+Math.floor(i/12)-y)*12+i%12,a=0;if(m<0||m>=H)return;
      if(s.s==='N'){for(var j=i+1;j<st.length;j++)if(st[j].s==='Y'||st[j].s==='P'){a=amt[j];break}b.nBy[by][m]+=a;b.offN[m]+=a}
      else{a=amt[i];if(!a)return;if(s.s==='Y'){b.yBy[by][m]+=a;b.billedY[m]+=a}else{b.pBy[by][m]+=a;b.estP[m]+=a}}
      if(a)b.rows.push({m:m,by:by,code:p.code,name:p.name,cust:p.client||'',st:s.s,cell:p.plan[i],amt:r2(a)})})});
  for(var m=0;m<H;m++){b.target[m]=0;BY.forEach(function(k){b.yBy[k][m]=r2(b.yBy[k][m]);b.pBy[k][m]=r2(b.pBy[k][m]);b.nBy[k][m]=r2(b.nBy[k][m]);b.tl[k][m]=r2(b.yBy[k][m]+b.pBy[k][m]+b.nBy[k][m]);b.target[m]+=b.tl[k][m]});
    b.target[m]=r2(b.target[m]);b.billedY[m]=r2(b.billedY[m]);b.estP[m]=r2(b.estP[m]);b.offN[m]=r2(b.offN[m])}
  b.blocks=BY.filter(function(k){return k===2025||k===2026||b.tl[k].some(function(v){return v})});
  tlC={y:y,p:PL,b:b};return b};
function loadPl(who){if(plPend||PL&&Date.now()-plAt<3e5)return;plPend=1;plMsg='';apiCall('/app/tl/plans').then(function(j){plPend=0;plAt=Date.now();if(ME!==who)return;PL=(j.plans||[]).map(function(p){return {sheet:cl(p.sheet),blockYear:+p.blockYear,code:cl(p.code),name:String(p.name||''),client:String(p.client||''),plan:(p.plan||[]).map(cl),inst:p.inst||[]}});tlC=null;
    var a=document.activeElement;if(VIEW==='income'&&!$('modal').classList.contains('show')&&!(a&&/INPUT|SELECT/.test(a.tagName)))render()})
  .catch(function(e){plPend=0;if(ME!==who)return;if(e.status===401)return out();plMsg=e.status?e.message:'เชื่อมต่อระบบไม่ได้';if(VIEW==='income')render()})}
function out(){logout();$('authMsg').textContent='หมดเวลาใช้งาน กรุณาล็อกอินใหม่'}
function load(){if(pend)return;pend=1;var n=++seq,who=ME;at=Date.now();msg='';loadPl(who);apiCall('/app/income/data').then(function(j){pend=0;if(n!==seq||ME!==who)return;D=prep(j);fcC=null;at=Date.now();
    var a=document.activeElement;if(VIEW==='income'&&!$('modal').classList.contains('show')&&!(a&&/INPUT|SELECT/.test(a.tagName)))render()})
  .catch(function(e){pend=0;if(n!==seq||ME!==who)return;if(e.status===401)return out();msg=e.status?e.message:'เชื่อมต่อระบบไม่ได้ ลองใหม่อีกครั้ง';if(D)toast('โหลดข้อมูลล่าสุดไม่สำเร็จ: '+msg);else if(VIEW==='income')render()})}
VIEWS.income=function(){if(!ME)return o.view();
  if(!can('inc_view'))return '<div class="card empty">ไม่มีสิทธิ์ใช้งานส่วนนี้</div>';
  if(!D)return '<div class="card empty">'+(msg?esc(msg)+'<br><br><button class="btn sm" data-in="reload">ลองใหม่</button>':'กำลังโหลดข้อมูลจาก PEAK…')+'</div>';
  return (S.incCo==='pl'?'':'<div class="row small muted" style="justify-content:flex-end;gap:8px;margin-bottom:4px">ข้อมูล ณ '+new Date(at).toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'})+' น. <button class="btn sm" data-in="reload">🔄 โหลดใหม่</button></div>')+o.view()};
VIEWS.income.after=function(){if(ME&&can('inc_view')&&(D?Date.now()-at>3e5:!msg))load()};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-in]');if(b&&ME){plAt=0;load();toast('กำลังโหลดข้อมูลล่าสุด…')}});
var lo=logout;logout=function(){seq++;D=null;fcC=null;PL=null;tlC=null;plMsg='';msg='';pend=0;plPend=0;plAt=0;lo()};
})();
