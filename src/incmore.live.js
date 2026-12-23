/* Push Media Center · หน้ารายรับ (ต่อ) ข้อมูลจริง — ผู้ใช้ขอ 19/12/2026
 * 1 Retention จากฐานข้อมูลกลาง (/app/ret · ใช้ร่วมกับเว็บรายรับเดิม) · ใช้หน้าตา/ตรวจข้อมูลของเดิมทั้งหมด แล้วส่งเฉพาะช่องที่เปลี่ยน
 * 2 เทียบตัวเลขกับเว็บเดิม (/app/income/cmp) · 3 กรอกยอดใบลดหนี้ที่ PEAK ไม่ส่งรายละเอียด (/app/income/cnfix)
 * ไม่เก็บข้อมูลจริงลงเครื่อง (save / addLog ของโหมดทดลองถูกปิดชั่วคราวระหว่างบันทึก) */
(function(){
var RT=null,pend=0,at=0,msg='',o={rd:retData,rw:rtWithheld,ri:rtOnInv,ret:incRet,save:rtSave,es:rtEditSave,del:rtDel,hide:incRtHide,tools:incTools,after:VIEWS.income.after};
var NUM=['value','pct','amount','years','received'],KEYS=RT_F.map(function(f){return f[0]}).filter(function(k){return k!=='srcRow'});
function live(){return incLive()}
function cl(v){return String(v==null?'':v).replace(/[<>"'&\\`]/g,'')}
function norm(r){var x={id:cl(r.id)};KEYS.concat(['srcRow']).forEach(function(k){var v=r[k];x[k]=NUM.indexOf(k)>=0?(v===''||v==null?'':+v):/^(custName|projName|note|dueRecvText|peakAcc)$/.test(k)?String(v==null?'':v):cl(v)});x.updatedAt=cl(r.updatedAt);x.updatedBy=cl(r.updatedBy);return x}
function out(){logout();$('authMsg').textContent='หมดเวลาใช้งาน กรุณาล็อกอินใหม่'}
function idle(){var a=document.activeElement;return VIEW==='income'&&!$('modal').classList.contains('show')&&!(a&&/INPUT|SELECT|TEXTAREA/.test(a.tagName))}
function load(force){if(pend||!force&&RT&&Date.now()-at<3e5)return;pend=1;msg='';var who=ME;
  apiCall('/app/ret').then(function(j){pend=0;at=Date.now();if(ME!==who)return;RT={v:3,n:900000,peakRc:{},rows:(j.rows||[]).map(norm)};if(idle())render();else if(window.tlRetGot)tlRetGot()})
  .catch(function(e){pend=0;at=Date.now();if(ME!==who)return;if(e.status===401)return out();msg=e.status?e.message:'เชื่อมต่อระบบไม่ได้';if(VIEW==='income'&&(SUB.t==='ret')&&idle())render()})}
retData=function(){return live()?RT||{rows:[],peakRc:{}}:o.rd()};
/* Project Tracklist: ใช้ Retention จริงเท่านั้น (ไม่มีสิทธิ์ / ยังโหลดไม่เสร็จ = ว่าง ไม่ใช้ข้อมูลตัวอย่าง) */
var rAsk=0;tlRet=function(code){if(!ME)return o.rd().rows.filter(function(r){return r.projCode===code});if(!can('inc_view'))return [];
  if((!RT||Date.now()-at>3e5)&&Date.now()-rAsk>6e4){rAsk=Date.now();load()}return RT?RT.rows.filter(function(r){return r.projCode===code}):[]};
incRtHide=function(){return live()?!RT:o.hide()};
rtWithheld=function(y){if(!live())return o.rw(y);var v=Array(12).fill(0),iv=incData().inv;if(!RT)return v;RT.rows.forEach(function(r){if(!rtOpen(r)||!r.invRef)return;var i=iv.find(function(x){return x.code===r.invRef});if(!i||i.status!=='N'||+i.date.slice(0,4)!==y)return;v[+i.date.slice(5,7)-1]+=Math.min(rtOut(r),invNet(i))});return v};
rtOnInv=function(c){if(!live())return o.ri(c);return RT?RT.rows.filter(function(r){return rtOpen(r)&&r.invRef===c}).reduce(function(a,r){return a+rtOut(r)},0):0};
incRet=function(){if(!live())return o.ret();if(!RT)return '<div class="card empty" style="padding:30px">'+(msg?'โหลด Retention ไม่สำเร็จ: '+esc(msg)+'<br><br><button class="btn sm" onclick="incRtReload()">ลองใหม่</button>':'กำลังโหลด Retention…')+'</div>';
  return o.ret().replace(/ข้อมูลตัวอย่าง[^<]*/,'')};
window.incRtReload=function(){load(1)};
/* บันทึก: เรียกฟังก์ชันเดิม (ตรวจข้อมูล / หน้าต่างแก้ไขแบบเดิม) แล้วเทียบก่อน-หลัง ส่งเฉพาะที่เปลี่ยนเข้าฐานข้อมูล */
function snap(){var m={};(RT?RT.rows:[]).forEach(function(r){m[r.id]=JSON.stringify(r)});return m}
function wrap(fn){return function(){if(!live())return fn.apply(this,arguments);if(!RT){toast('กำลังโหลด Retention…');return}
  var b=snap(),sv=save,al=addLog;save=function(){};addLog=function(){};try{fn.apply(this,arguments)}finally{save=sv;addLog=al}push(b)}}
function push(b){var now=snap(),J=[],who=ME;
  RT.rows.forEach(function(r){var s=b[r.id];if(s===undefined){var d={};KEYS.forEach(function(k){if(r[k]!==''&&r[k]!=null)d[k]=r[k]});J.push({r:r,id:'',d:d})}
    else if(s!==now[r.id]){var p=JSON.parse(s),d2={};KEYS.forEach(function(k){if(String(p[k]==null?'':p[k])!==String(r[k]==null?'':r[k]))d2[k]=r[k]});if(Object.keys(d2).length)J.push({r:r,id:r.id,d:d2})}});
  Object.keys(b).forEach(function(id){if(now[id]===undefined)J.push({del:id})});
  if(!J.length)return;
  (function next(i){if(ME!==who)return;if(i>=J.length){if(idle())render();return}var j=J[i];
    var p=j.del?apiCall('/app/ret/delete',{method:'POST',body:{id:j.del}}):apiCall('/app/ret/save',{method:'POST',body:{id:j.id,data:j.d}});
    p.then(function(res){if(ME!==who)return;if(!j.del&&res.row){var k=RT.rows.indexOf(j.r);if(k>=0)RT.rows[k]=norm(res.row)}next(i+1)})
     .catch(function(e){if(ME!==who)return;if(e.status===401)return out();toast('บันทึก Retention ไม่สำเร็จ: '+(e.status?e.message:'เชื่อมต่อระบบไม่ได้')+' — โหลดข้อมูลล่าสุดแล้ว');load(1)})})(0)}
rtSave=wrap(o.save);rtEditSave=wrap(o.es);rtDel=wrap(o.del);
/* 2 เทียบตัวเลขกับเว็บรายรับเดิม (เว็บเดิมส่งตัวเลขมาเก็บทุก 6 ชม.) */
incTools=function(t,year){var h=o.tools(t,year);return live()&&t==='inc'?h+' <button class="btn sm" onclick="incCmp()" title="เทียบตัวเลขหน้านี้กับเว็บรายรับเดิม">🔍 เทียบกับเว็บเดิม</button>':h};
window.incCmp=function(){openModal('<h2>เทียบตัวเลขกับเว็บรายรับเดิม</h2><div class="empty">กำลังโหลด…</div>');var who=ME;
  apiCall('/app/income/cmp').then(function(j){if(ME!==who)return;var Y=Object.keys(j.years||{}).map(Number).sort();
    if(!Y.length){$('modalBox').innerHTML='<h2>เทียบตัวเลขกับเว็บรายรับเดิม</h2><div class="empty">ยังไม่มีตัวเลขจากเว็บเดิม · เว็บเดิมจะส่งมาเองภายใน 10 นาทีหลังอัปเดต (แล้วทุก 6 ชั่วโมง)</div><div class="row" style="justify-content:flex-end"><button class="btn" onclick="closeModal()">ปิด</button></div>';return}
    var R=[],bad=0,sm=function(a){return (a||[]).slice(0,12).reduce(function(x,y){return x+(+y||0)},0)};
    Y.forEach(function(y){var O=j.years[y],M=incCalc(y),T=incTl(y),mine={inv:M.map(function(x){return x.net}),cn:M.map(function(x){return x.cn}),net:M.map(function(x){return x.after}),paidY:M.map(function(x){return x.y}),paidN:M.map(function(x){return x.n})};
      if(T){mine.target=T.target.slice(0,12);mine.billedY=T.billedY.slice(0,12);mine.estP=T.estP.slice(0,12);mine.offN=T.offN.slice(0,12)}
      [['inv','ยอด Invoice (Ex VAT)'],['cn','ใบลดหนี้ (C/N)'],['net','ยอดหลังหัก C/N'],['paidY','ตัดชำระแล้ว (Y)'],['paidN','ยังไม่ได้ตัดชำระ (N)'],['target','Target วางบิล (Y+P+N)'],['billedY','วางบิลแล้ว (Y)'],['estP','ประมาณการ (P)'],['offN','หลุดแผน (N)']].forEach(function(k){
        if(!O[k[0]]||!mine[k[0]])return;var a=sm(O[k[0]]),b=sm(mine[k[0]]),ms=[];for(var m=0;m<12;m++)if(Math.abs((+O[k[0]][m]||0)-(+mine[k[0]][m]||0))>1)ms.push(MONTHS[m]);var ok=Math.abs(a-b)<=1&&!ms.length;if(!ok)bad++;
        R.push('<tr'+(ok?'':' style="background:var(--warn-soft,#fff7e6)"')+'><td>'+y+'</td><td>'+k[1]+'</td><td class="num">'+money(a)+'</td><td class="num">'+money(b)+'</td><td class="num">'+(ok?'<span style="color:var(--ok)">✓ ตรง</span>':money(b-a))+'</td><td class="small">'+(ms.length?'ไม่ตรง: '+ms.join(' '):'')+'</td></tr>')})});
    $('modalBox').innerHTML='<h2>เทียบตัวเลขกับเว็บรายรับเดิม</h2><p class="small muted">ตัวเลขเว็บเดิม ณ '+esc(j.at||'-')+' · ต่าง = ระบบใหม่ − เว็บเดิม · ต่างไม่เกิน ฿1 ถือว่าตรง · ข้อมูลที่เพิ่งเปลี่ยนใน PEAK อาจต่างชั่วคราวจนกว่าเว็บเดิมจะส่งรอบใหม่</p>'+
      '<div class="card section" style="padding:8px 12px;border-left:4px solid '+(bad?'var(--warn)':'var(--ok)')+'!important">'+(bad?'⚠ ไม่ตรง '+bad+' รายการ (แถวสีเหลือง)':'✅ ตรงกันทุกรายการ')+'</div>'+
      '<div class="tbl-wrap" style="max-height:60vh;overflow:auto"><table><thead><tr><th>ปี</th><th>รายการ</th><th class="num">เว็บเดิม</th><th class="num">ระบบใหม่</th><th class="num">ต่าง</th><th>เดือน</th></tr></thead><tbody>'+R.join('')+'</tbody></table></div><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" onclick="closeModal()">ปิด</button></div>';
    var b=$('modalBox');if(b)b.style.maxWidth='980px'})
  .catch(function(e){if(ME!==who)return;if(e.status===401)return out();$('modalBox').innerHTML='<h2>เทียบตัวเลขกับเว็บรายรับเดิม</h2><div class="empty">โหลดไม่สำเร็จ: '+esc(e.status?e.message:'เชื่อมต่อระบบไม่ได้')+'</div>'})};
/* 3 ใบลดหนี้ที่ PEAK ไม่ส่งรายละเอียด: การเงินกรอกยอดก่อน VAT / Invoice ที่อ้างอิงเอง (ไม่กรอก = ใช้ยอดประมาณ รวม VAT ÷ 1.07) */
incCnFix=function(year){var D=window.incLiveD&&incLiveD();if(!D||!can('due_edit'))return '';var z=D.cn.filter(function(c){return (c.est||c.fix)&&+c.date.slice(0,4)===year});if(!z.length)return '';
  var n=z.filter(function(c){return c.est}).length;return '<div class="small" style="margin:-6px 0 14px"><a href="javascript:void 0" onclick="incCnFixOpen('+year+')">✏️ ใบลดหนี้ที่ PEAK ไม่ส่งรายละเอียด '+z.length+' ใบ'+(n?' · ยังใช้ยอดประมาณ '+n+' ใบ':' · กรอกครบแล้ว')+' — กรอกยอดจริง →</a></div>'};
window.incCnFixOpen=function(year){var D=incLiveD();if(!D)return;var z=D.cn.filter(function(c){return (c.est||c.fix)&&+c.date.slice(0,4)===year});
  openModal('<h2>ใบลดหนี้ที่ PEAK ไม่ส่งรายละเอียด · ปี '+year+'</h2><p class="small muted">PEAK ส่งมาแค่ยอดรวม VAT · ไม่กรอก = ใช้ยอดประมาณ (÷ 1.07) และหักที่ Invoice ตามที่ PEAK อ้างอิง · กรอกแล้วตัวเลขหน้ารายรับจะใช้ยอดนี้ (เว้นว่าง = กลับไปใช้ยอดประมาณ) · บันทึกลง Log การแก้ไข</p>'+
    '<div class="tbl-wrap"><table><thead><tr><th>เลขที่</th><th>วันที่</th><th>ลูกค้า</th><th class="num">ยอดรวม VAT</th><th class="num">ยอดก่อน VAT ที่ใช้</th><th>ยอดก่อน VAT (กรอก)</th><th>Invoice ที่อ้างอิง</th><th></th></tr></thead><tbody>'+
    z.map(function(c){return '<tr><td><b>'+c.code+'</b></td><td>'+c.date+'</td><td>'+esc(c.cust)+'</td><td class="num">'+money(c.net)+'</td><td class="num">'+money(c.amount)+(c.est?' <span class="small muted">(ประมาณ)</span>':' <span class="small" style="color:var(--ok)">(กรอกแล้ว)</span>')+'</td>'+
      '<td><input id="cf_p_'+c.code+'" type="number" step="0.01" min="0" style="width:130px" value="'+(c.fix&&!c.est?c.amount:'')+'" placeholder="'+money(c.amount)+'"></td><td><input id="cf_i_'+c.code+'" style="width:150px" value="'+(c.inv||'')+'" placeholder="IVxxxxxxxx"></td>'+
      '<td><button class="btn sm pri" onclick="incCnFixSave(\''+c.code+'\')">บันทึก</button></td></tr>'}).join('')+'</tbody></table></div><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" onclick="closeModal()">ปิด</button></div>');
  var b=$('modalBox');if(b)b.style.maxWidth='1100px'};
window.incCnFixSave=function(code){var who=ME,p=$('cf_p_'+code).value.trim(),i=$('cf_i_'+code).value.trim();
  apiCall('/app/income/cnfix',{method:'POST',body:{code:code,preTax:p,inv:i}}).then(function(r){if(ME!==who)return;toast(r.same?'ไม่มีอะไรเปลี่ยน':'บันทึกแล้ว · '+code+' — กำลังคำนวณหน้ารายรับใหม่');closeModal();incLiveReload()})
    .catch(function(e){if(ME!==who)return;if(e.status===401)return out();toast('บันทึกไม่สำเร็จ: '+(e.status?e.message:'เชื่อมต่อระบบไม่ได้'))})};
window.dueLogLive=function(){openModal('<h2>🧾 Log การแก้ไข · Due รับชำระ</h2><div class="small muted">กำลังโหลด…</div>');
  apiCall('/app/tl/log?limit=5000').then(function(j){var L=(j.rows||[]).filter(function(r){return r[2]==='Due รับชำระ'}),q=(SUB.dlq||'').toLowerCase(),rs=L.filter(function(r){return !q||r.join(' ').toLowerCase().indexOf(q)>=0});
    openModal('<div class="row"><h2 style="margin:0">🧾 Log การแก้ไข · Due รับชำระ</h2><span class="sp"></span><input placeholder="🔍 ค้นหา เลขที่ / ผู้แก้ / ค่า" value="'+esc(q)+'" onkeydown="if(event.key===\'Enter\'){SUB.dlq=this.value;dueLogLive()}" style="padding:6px 10px;border:1px solid var(--line);border-radius:8px;min-width:240px"></div><div class="small muted" style="margin:4px 0 8px">'+rs.length+' รายการ · ใหม่สุดอยู่บน · เก็บในฐานข้อมูลกลาง (รวมที่แก้จากเว็บรายรับเดิม)</div><div class="tbl-wrap" style="max-height:70vh;overflow:auto"><style>.dlog td,.dlog th{white-space:nowrap}.dlog .e{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}</style><table class="dlog" style="width:100%;table-layout:auto"><thead><tr><th>เวลา</th><th>ผู้แก้ไข</th><th>เลขที่</th><th>ช่อง</th><th>ค่าเดิม</th><th>ค่าใหม่</th></tr></thead><tbody>'+
      (rs.slice(0,1500).map(function(r){var E=function(v,w,c){return '<span class="e'+(c?' '+c:'')+'" style="max-width:'+w+'px" title="'+esc(v)+'">'+esc(v)+'</span>'};return '<tr><td>'+esc(String(r[0]||'').replace('T',' ').slice(0,16))+'</td><td>'+E(r[1],220)+'</td><td><span class="e" style="max-width:380px" title="'+esc(r[3]+' '+(r[4]||''))+'"><b>'+esc(r[3])+'</b>'+(r[4]?' <span class="small muted">'+esc(r[4])+'</span>':'')+'</span></td><td>'+E(r[5],170)+'</td><td class="small" style="color:var(--muted)">'+E(r[6],230)+'</td><td class="small">'+E(r[7],260)+'</td></tr>'}).join('')||'<tr><td colspan="6" class="muted">ยังไม่มีการแก้ไข</td></tr>')+'</tbody></table></div>');var b=$('modalBox');if(b)b.style.maxWidth='min(1500px,96vw)'})
  .catch(function(e){openModal('<h2>🧾 Log การแก้ไข</h2><div>⚠️ '+esc(e.message||'โหลดไม่ได้')+'</div>')})};
VIEWS.income.after=function(){if(o.after)o.after.apply(this,arguments);try{incSticky()}catch(e){}if(ME&&live()&&can('inc_view'))load()};
var lo=logout;logout=function(){RT=null;rAsk=0;pend=0;at=0;msg='';lo()};
})();
