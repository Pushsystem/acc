/* หน้า Retention: ตารางแถวละบรรทัดเดียว · ซ่อนคอลัมน์ Invoice ที่หักเมื่อไม่มีข้อมูล · แสดงทุกรายการ */
(function(){
var nrm=function(t){return String(t||'').toLowerCase().replace(/บริษัท|จำกัด|\(มหาชน\)|มหาชน|สำนักงานใหญ่|สาขา|บจก\.?|บมจ\.?|co\.?,?|ltd\.?|public|company|limited|[\s.,()\-]/g,'')};
window.rtStOpts=function(r){var a=['','Billed','PAID'];if(r&&r.status&&a.indexOf(r.status)<0)a.push(r.status);return a};
window.rtCand=function(r){if(!r.amount||!(r.billDate||r.status==='Billed'))return [];var used={};retData().rows.forEach(function(x){if(x.billInv)used[x.billInv]=1});
  var base=r.billDate||r.dueDate||todayStr(),cn=nrm(r.custName),L=[];
  incData().inv.forEach(function(i){if(used[i.code])return;var dd=dayDiff(base,i.date);if(dd<-45||dd>90)return;
    var v=[i.amount,invNet(i),invNet(i)*1.07],df=Math.min.apply(null,v.map(function(x){return Math.abs((+x||0)-r.amount)}));if(df>Math.max(2,r.amount*0.01))return;
    var ic=nrm(i.cust),cs=cn&&ic&&(ic.indexOf(cn.slice(0,6))>=0||cn.indexOf(ic.slice(0,6))>=0)?0:1,rm=/retention|ประกันผลงาน|หักประกัน|เงินประกัน/i.test(i.remark||'')?0:1;
    if(cs&&rm)return;L.push({code:i.code,date:i.date,v:invNet(i)*1.07,cust:i.cust,sc:cs*3+rm*2+Math.abs(dd)/60+df/Math.max(1,r.amount)})});
  return L.sort(function(a,b){return a.sc-b.sc}).slice(0,3)};
var E=function(v,w,t,cls){v=String(v==null?'':v);return '<span class="rt-e'+(cls?' '+cls:'')+'" style="max-width:'+(typeof w==='number'?w+'px':w)+'" title="'+esc(t==null?v:t)+'">'+esc(v)+'</span>'};
rtRowHtml=function(r){
  var ov=rtOver(r),lt=rtLate(r),dis=can('ret_edit')?'':' disabled',on=function(f){return ' onchange="rtSave(\''+r.id+'\',\''+f+'\',this.value)"'},y=rtYear(r),cb=rtCustBad(r),
    iv=!window._rtNoInv&&r.invRef&&incData().inv.find(function(i){return i.code===r.invRef}),nm=window.innerWidth<1600,sm=window.innerWidth<1450,dw=sm?104:118;
  var h='<tr class="'+(ov?'ov':lt?'lt':'')+'">';
  h+='<td title="'+esc(r.handover?'ส่งมอบ '+r.handover+' + '+r.years+' ปี':(r.years?r.years+' ปีหลังส่งมอบ':''))+'"><span style="'+(ov?'color:var(--bad);font-weight:700':'')+'">'+(r.dueDate||'<span class="bad">⚠ ไม่ระบุ</span>')+'</span>'+(rtOdd(y)?' <span class="bad" title="ปีผิดปกติ ตรวจวันที่">⚠</span>':'')+(r.years?' <span class="muted rt-s">'+r.years+' ปี</span>':'')+'</td>';
  h+='<td>'+E(r.custName,'var(--rt-cw)',r.custName+(r.custCode?' · '+r.custCode:'')+(cb?' · PEAK: '+cb:''))+(cb?' <span class="bad" title="ชื่อลูกค้าไม่ตรง PEAK: '+esc(cb)+'">⚠</span>':'')+'</td>';
  h+='<td title="'+esc(r.projCode+' '+(r.projName||'')+(r.peakAcc?' · อ้างอิงเดิม: '+r.peakAcc:''))+'"><b>'+esc(r.projCode)+'</b> '+E(r.projName,'var(--rt-pw)',r.projName,'muted')+'</td>';
  if(!window._rtNoInv)h+='<td>'+(iv?iv.code+' <span class="pill '+(iv.status==='Y'?'p-ok':'p-bad')+'">'+iv.status+'</span>':'<span class="muted">-</span>')+'</td>';
  h+='<td class="num" title="'+esc((r.value?'มูลค่างาน ฿'+money(r.value)+(r.pct?' · หัก '+r.pct+'%':''):'')+(r.status==='Partial'?' · รับแล้ว '+money(r.received)+' · คงเหลือ '+money(rtOut(r)):''))+'"><b>'+(r.amount?money(r.amount):'-')+'</b>'+(r.status==='Partial'?' <span class="muted rt-s">(เหลือ '+money0(rtOut(r))+')</span>':'')+'</td>';
  h+='<td><select style="color:'+RT_COL[r.status]+';font-weight:600;max-width:var(--rt-sw)"'+on('status')+dis+'>'+rtStOpts(r).map(function(s){return '<option value="'+s+'"'+(s===r.status?' selected':'')+'>'+RT_STL[s]+'</option>'}).join('')+'</select></td>';
  var cd=dis||r.billInv?[]:rtCand(r);
  h+='<td><input type="date" value="'+(r.billDate||'')+'"'+on('billDate')+dis+' style="width:var(--rt-dw)"> <input class="rt-bi'+(cd.length?' sug':'')+'" value="'+esc(r.billInv||'')+'" placeholder="'+(cd.length?'💡 '+cd[0].code:'เลขบิล IV')+'"'+(cd.length?' list="rtc_'+r.id+'"':'')+on('billInv')+dis+' style="width:var(--rt-bw)" title="'+esc(cd.length?'ระบบเสนอ Invoice ที่น่าจะเป็นบิล Retention นี้ (คลิกช่องแล้วเลือก): '+cd.map(function(c){return c.code+' '+c.date+' ฿'+money0(c.v)}).join(' · '):r.billInv?'บิล '+r.billInv:'เลขที่ Invoice ใน PEAK ที่ใช้วางบิล Retention นี้')+'">'+(cd.length?'<datalist id="rtc_'+r.id+'">'+cd.map(function(c){return '<option value="'+c.code+'">'+esc(c.date+' · ฿'+money0(c.v)+' · '+cut(c.cust||'',28))+'</option>'}).join('')+'</datalist>':'')+'</td>';
  h+='<td><input type="date" value="'+(r.dueRecvDate||'')+'"'+on('dueRecvDate')+dis+' style="width:var(--rt-dw)'+(lt?';border:2px solid var(--warn)':'')+'"> <input value="'+esc(r.dueRecvText||'')+'" title="'+esc(r.dueRecvText||'')+'" placeholder="ข้อความ"'+on('dueRecvText')+dis+' style="width:var(--rt-tw)">'+(lt?' <span class="bad rt-s">+'+dayDiff(r.dueRecvDate,todayStr())+' วัน</span>':'')+'</td>';
  h+='<td><input value="'+esc(r.note||'')+'" title="'+esc(r.note||'')+'" placeholder="หมายเหตุ"'+on('note')+dis+' style="width:var(--rt-nw)"></td>';
  return h+'<td><button class="btn sm" onclick="rtEdit(\''+r.id+'\')" title="'+(dis?'ดูทั้งรายการ':'แก้ไขทั้งรายการ')+'">'+(dis?'👁':'✎')+'</button></td></tr>'};
var ret0=incRet;
/* ใบเสร็จ PEAK: Invoice ที่ตรงกับเลขบิล Retention และรับเงินแล้ว (ระบบจริงคำนวณจากข้อมูลรายรับ) */
function liveRc(){if(!incLive())return;var D=retData();if(!D||!D.rows||!D.rows.length)return;var rc={};
  incData().inv.forEach(function(i){if(i.status!=='Y')return;var p=i.pays||[],l=p[p.length-1]||{};rc[i.code]={rc:l.c||'(ชำระแล้วใน PEAK)',date:l.d||'',amount:p.reduce(function(a,x){return a+(+x.a||0)},0)||i.amount}});D.peakRc=rc}
var pa0=rtPeakApply;rtPeakApply=function(id){if(!incLive())return pa0(id);if(!can('ret_edit'))return;var rc=retData().peakRc||{};
  retData().rows.filter(function(r){return (r.status==='Billed'||r.status==='Partial')&&rc[r.billInv]&&(!id||r.id===id)}).forEach(function(r){rtSave(r.id,'status','PAID')})};
function chkN(){return retData().rows.filter(function(r){return rtOdd(rtYear(r))||!r.dueDate||rtCustBad(r)}).length}
/* มุมมองตามโปรเจกต์ */
window.rtProjView=function(){var g={},td=todayStr();retData().rows.forEach(function(r){var k=r.projCode||'(ไม่ระบุ)',x=g[k]=g[k]||{p:k,nm:r.projName||'',cu:{},n:0,open:0,amt:0,out:0,over:0,next:'',paid:0};
    x.n++;x.amt+=+r.amount||0;x.cu[r.custName||'']=1;if(r.status==='PAID')x.paid++;if(rtOpen(r)){x.open++;x.out+=rtOut(r);if(rtOver(r))x.over++;if(r.dueDate&&r.dueDate>td&&(!x.next||r.dueDate<x.next))x.next=r.dueDate}});
  var all=SUB.rpa,L=Object.keys(g).map(function(k){return g[k]}).filter(function(x){return all||x.open}),q=String(SUB.rpq||'').trim().toLowerCase();
  if(q)L=L.filter(function(x){return (x.p+' '+x.nm+' '+Object.keys(x.cu).join(' ')).toLowerCase().indexOf(q)>=0});
  L.sort(function(a,b){return b.out-a.out||b.amt-a.amt});
  var h='<div class="card"><div class="row" style="gap:8px;margin-bottom:8px;flex-wrap:wrap;align-items:center"><b>'+L.length+' โปรเจกต์ · คงเหลือ ฿'+money(L.reduce(function(a,x){return a+x.out},0))+'</b><span class="sp"></span><input id="rpQ" type="search" value="'+esc(SUB.rpq||'')+'" placeholder="🔍 เลข / ชื่อโปรเจกต์ / ลูกค้า" oninput="SUB.rpq=this.value;render();var e=document.getElementById(\'rpQ\');if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}" style="padding:6px 10px;border:1px solid var(--line);border-radius:8px;width:240px;background:var(--card)"><label class="small"><input type="checkbox"'+(all?' checked':'')+' onchange="SUB.rpa=this.checked;render()"> รวมโปรเจกต์ที่รับครบแล้ว</label></div>';
  h+='<div class="tbl-wrap" style="max-height:70vh;overflow:auto"><table class="rt-t"><thead style="position:sticky;top:0;z-index:1;background:var(--head)"><tr><th>Project</th><th>ลูกค้า</th><th class="num">รายการ</th><th class="num">ยังไม่ได้รับ</th><th class="num">ครบกำหนด ยังไม่วางบิล</th><th class="num">Retention รวม</th><th class="num">คงเหลือ</th><th>ครบกำหนดถัดไป</th></tr></thead><tbody>'+
    (L.length?L.map(function(x){var cs=Object.keys(x.cu).filter(Boolean);return '<tr style="cursor:pointer" onclick="SUB.rv=\'list\';rtSet({q:\''+esc(x.p).replace(/'/g,'')+'\',st:\''+(x.open?'open':'all')+'\',y:\'\'})" title="คลิกเพื่อดูรายการของโปรเจกต์นี้"><td><b>'+esc(x.p)+'</b> '+E(x.nm,260,x.nm,'muted')+'</td><td>'+E(cs.length>1?cs.length+' สาขา/ราย · '+cs[0]:cs[0]||'-',240,cs.join(' · '))+'</td><td class="num">'+x.n+'</td><td class="num">'+x.open+'</td><td class="num"'+(x.over?' style="color:var(--bad);font-weight:700"':'')+'>'+(x.over||'-')+'</td><td class="num">'+money(x.amt)+'</td><td class="num"><b>'+money(x.out)+'</b></td><td>'+(x.next||'<span class="muted">-</span>')+'</td></tr>'}).join(''):'<tr><td colspan="8" class="empty">ไม่มีรายการ</td></tr>')+'</tbody></table></div></div>';
  return h};
incRet=function(){
  try{window._rtNoInv=!retData().rows.some(function(r){return r.invRef});liveRc()}catch(e){window._rtNoInv=false}
  if(!SUB.rn||SUB.rn<100000)SUB.rn=100000;
  var pv=SUB.rv==='proj',cv0=rtCustView;if(pv){SUB.rv='cust';rtCustView=rtProjView}
  var h;try{h=ret0()}finally{if(pv){SUB.rv='proj';rtCustView=cv0}}if(typeof h!=='string')return h;
  h=h.replace(/<span class="row" style="gap:0"><button class="btn sm[^"]*" onclick="SUB\.rv='list';render\(\)">รายการ<\/button><button class="btn sm[^"]*" onclick="SUB\.rv='cust';render\(\)">ตามลูกค้า<\/button><\/span>/,function(){var v=SUB.rv||'list';
    return '<span class="row" style="gap:0">'+[['list','รายการ'],['cust','ตามลูกค้า'],['proj','ตามโปรเจกต์']].map(function(b){return '<button class="btn sm'+(v===b[0]?' pri':'')+'" onclick="SUB.rv=\''+b[0]+'\';render()">'+b[1]+'</button>'}).join('')+'</span>'});
  var n=0;try{n=chkN()}catch(e){}
  if(n&&SUB.rv!=='cust'&&SUB.rv!=='proj')h=h.replace(/(<button class="btn sm" onclick="SUB\.rf=\{st:'open'\};render\(\)">ล้างตัวกรอง<\/button>)/,'$1<button class="btn sm" style="border-color:var(--warn);color:var(--warn)" onclick="rtSet({st:\'check\',y:\'\'})" title="ไม่มีวันครบกำหนด · ปีผิดปกติ · ชื่อลูกค้าไม่ตรง PEAK">⚠ ข้อมูลต้องตรวจ ('+n+')</button>');
  if(window._rtNoInv)h=h.replace(/<th[^>]*onclick="rtSort\('invRef'\)"[^>]*>[\s\S]*?<\/th>/,'');
  h=h.replace(/<th[^>]*onclick="rtSort\('value'\)"[^>]*>[\s\S]*?<\/th>/,'').replace(/(<th[^>]*onclick="rtSort\('billDate'\)"[^>]*>)วางบิล/,'$1วางบิล / เลขบิล');
  var used={};try{retData().rows.forEach(function(r){used[r.status]=1})}catch(e){}
  ['Partial','BG','WO'].forEach(function(k){if(!used[k])h=h.replace(new RegExp('<option value="'+k+'"[^>]*>[^<]*</option>'),'')});
  h=h.replace(/<td colspan="11" class="empty">/,'<td colspan="'+(window._rtNoInv?9:10)+'" class="empty">');
  setTimeout(function(){try{rtFit()}catch(e){}},0);return '<style>.rt-t{--rt-cw:210px;--rt-pw:200px;--rt-dw:118px;--rt-bw:116px;--rt-tw:110px;--rt-nw:140px;--rt-sw:120px}.rt-t.rt-nopn .rt-e.muted,.rt-t.rt-notx input[placeholder="ข้อความ"]{display:none}.rt-t.rt-tight td,.rt-t.rt-tight th{padding:4px 2px!important;font-size:11px!important}.rt-t.rt-tight input,.rt-t.rt-tight select{font-size:11px!important;padding:2px 3px!important}.rt-t td{white-space:nowrap!important;vertical-align:middle!important}.rt-t td.w{white-space:nowrap!important}.rt-e{display:inline-block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:bottom}.rt-s{font-size:11px}.rt-t input.sug{border-color:var(--warn)}.rt-t input.sug::placeholder{color:var(--warn);opacity:1}</style>'+h};
/* ปรับความกว้างคอลัมน์ให้พอดีกรอบ ไม่ต้องเลื่อนซ้าย-ขวา */
var RTW={cw:210,pw:200,dw:118,bw:116,tw:110,nw:140,sw:120},RTMIN={cw:90,pw:60,dw:100,bw:80,tw:44,nw:50,sw:86},RTMIN2={cw:60,pw:0,dw:98,bw:70,tw:0,nw:40,sw:78};
window.rtFit=function(){var t=document.querySelector('table.rt-t');if(!t||!t.querySelector('.rt-e,input'))return;var w=t.closest('.tbl-wrap');if(!w)return;
  var v={};Object.keys(RTW).forEach(function(k){v[k]=RTW[k]});var set=function(){Object.keys(v).forEach(function(k){t.style.setProperty('--rt-'+k,v[k]+'px')})};
  t.classList.remove('rt-tight');set();
  var stage=0,mn=RTMIN;
  for(var i=0;i<60&&w.scrollWidth>w.clientWidth+1;i++){var over=w.scrollWidth-w.clientWidth,ch=false;
    [['cw',10],['pw',10],['nw',8],['tw',8],['bw',6],['sw',4],['dw',2]].forEach(function(x){if(over<=0)return;var k=x[0],d=Math.min(x[1],v[k]-mn[k],over);if(d>0){v[k]-=d;over-=d;ch=true}});
    set();if(!ch){if(stage===0){stage=1;t.classList.add('rt-tight')}else if(stage===1){stage=2;mn=RTMIN2}else break}}
  t.classList.toggle('rt-nopn',v.pw<20);t.classList.toggle('rt-notx',v.tw<20)};
addEventListener('resize',function(){clearTimeout(window._rtFitT);window._rtFitT=setTimeout(function(){try{rtFit()}catch(e){}},120)});
/* Dashboard: Retention ที่จะได้รับ */
if(window.incDash){var dash0=window.incDash;window.incDash=function(year){var h=dash0(year);try{h=h.indexOf('<!--dvoth-->')>=0?h.replace('<!--dvoth-->',rtDashCard()):h.replace(/<\/div>\s*$/,rtDashCard()+'</div>')}catch(e){}return h}}
function rtDashCard(){var D=retData();if(incLive()&&(!D.rows||!D.rows.length)){if(!window._rtAsk&&window.incRtReload){window._rtAsk=1;incRtReload()}return '<div class="card section" style="margin-top:14px"><h3 style="margin:0">Retention ที่จะได้รับ</h3><div class="muted" style="padding:10px 0">กำลังโหลด…</div></div>'}
  var td=todayStr(),G={},ord=[];var add=function(k,lab,r){var x=G[k];if(!x){x=G[k]={k:k,l:lab,n:0,un:0,bl:0};ord.push(k)}x.n++;if(r.status==='')x.un+=rtOut(r);else x.bl+=rtOut(r)};
  D.rows.filter(rtOpen).forEach(function(r){if(!r.dueDate)add('x','ไม่ระบุวันครบกำหนด',r);else if(r.dueDate<=td)add('0','ครบกำหนดแล้ว',r);else add(r.dueDate.slice(0,4),'ครบกำหนดปี '+r.dueDate.slice(0,4),r)});
  ord.sort();var L=ord.map(function(k){return G[k]}),t=function(f){return L.reduce(function(a,x){return a+(f?x[f]:x.un+x.bl)},0)};
  var go=function(x){return x.k==='x'?"SUB={t:'ret',rf:{st:'check'}};render()":x.k==='0'?"SUB={t:'ret',rf:{st:'overdue'}};render()":"SUB={t:'ret',rf:{st:'open',y:'"+x.k+"'}};render()"};
  return '<div class="card section" style="margin-top:14px"><h3 style="margin:0 0 2px">Retention ที่จะได้รับ (ยังไม่ได้รับ)</h3><div class="small muted" style="margin-bottom:6px">แยกตามวันครบกำหนด · คลิกแถวเพื่อเปิดรายการในแท็บ Retention</div><div class="tbl-wrap"><table class="pj-t" style="width:100%"><thead><tr><th>ช่วง</th><th class="num">รายการ</th><th class="num">ยังไม่วางบิล</th><th class="num">วางบิลแล้ว รอรับ</th><th class="num">รวม</th></tr></thead><tbody>'+
    L.map(function(x){return '<tr style="cursor:pointer" onclick="'+go(x)+'"><td>'+(x.k==='0'?'<b style="color:var(--bad)">⚠ '+x.l+'</b>':x.l)+'</td><td class="num">'+x.n+'</td><td class="num">'+money(x.un)+'</td><td class="num">'+money(x.bl)+'</td><td class="num"><b>'+money(x.un+x.bl)+'</b></td></tr>'}).join('')+
    '<tr style="font-weight:700"><td>รวม</td><td class="num">'+L.reduce(function(a,x){return a+x.n},0)+'</td><td class="num">'+money(t('un'))+'</td><td class="num">'+money(t('bl'))+'</td><td class="num">'+money(t())+'</td></tr></tbody></table></div></div>'}
})();
