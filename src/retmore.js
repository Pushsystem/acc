/* หน้า Retention: ตารางแถวละบรรทัดเดียว · ซ่อนคอลัมน์ Invoice ที่หักเมื่อไม่มีข้อมูล · แสดงทุกรายการ */
(function(){
var E=function(v,w,t,cls){v=String(v==null?'':v);return '<span class="rt-e'+(cls?' '+cls:'')+'" style="max-width:'+w+'px" title="'+esc(t==null?v:t)+'">'+esc(v)+'</span>'};
rtRowHtml=function(r){
  var ov=rtOver(r),lt=rtLate(r),dis=can('ret_edit')?'':' disabled',on=function(f){return ' onchange="rtSave(\''+r.id+'\',\''+f+'\',this.value)"'},y=rtYear(r),cb=rtCustBad(r),
    iv=!window._rtNoInv&&r.invRef&&incData().inv.find(function(i){return i.code===r.invRef}),nm=window.innerWidth<1600,sm=window.innerWidth<1450,dw=sm?104:118;
  var h='<tr class="'+(ov?'ov':lt?'lt':'')+'">';
  h+='<td title="'+esc(r.handover?'ส่งมอบ '+r.handover+' + '+r.years+' ปี':(r.years?r.years+' ปีหลังส่งมอบ':''))+'"><span style="'+(ov?'color:var(--bad);font-weight:700':'')+'">'+(r.dueDate||'<span class="bad">⚠ ไม่ระบุ</span>')+'</span>'+(rtOdd(y)?' <span class="bad" title="ปีผิดปกติ ตรวจวันที่">⚠</span>':'')+(r.years?' <span class="muted rt-s">'+r.years+' ปี</span>':'')+'</td>';
  h+='<td>'+E(r.custName,sm?110:nm?150:210,r.custName+(r.custCode?' · '+r.custCode:'')+(cb?' · PEAK: '+cb:''))+(cb?' <span class="bad" title="ชื่อลูกค้าไม่ตรง PEAK: '+esc(cb)+'">⚠</span>':'')+'</td>';
  h+='<td title="'+esc(r.projCode+' '+(r.projName||'')+(r.peakAcc?' · อ้างอิงเดิม: '+r.peakAcc:''))+'"><b>'+esc(r.projCode)+'</b> '+E(r.projName,sm?60:nm?110:200,r.projName,'muted')+'</td>';
  if(!window._rtNoInv)h+='<td>'+(iv?iv.code+' <span class="pill '+(iv.status==='Y'?'p-ok':'p-bad')+'">'+iv.status+'</span>':'<span class="muted">-</span>')+'</td>';
  h+='<td class="num" title="'+(r.pct?'Retention '+r.pct+'% ของมูลค่างาน':'')+'">'+(r.value?money(r.value):'-')+'</td>';
  h+='<td class="num"'+(r.status==='Partial'?' title="รับแล้ว '+money(r.received)+' · คงเหลือ '+money(rtOut(r))+'"':'')+'><b>'+(r.amount?money(r.amount):'-')+'</b>'+(r.status==='Partial'?' <span class="muted rt-s">(เหลือ '+money0(rtOut(r))+')</span>':'')+'</td>';
  h+='<td><select style="color:'+RT_COL[r.status]+';font-weight:600;max-width:'+(sm?96:120)+'px"'+on('status')+dis+'>'+RT_ST.map(function(s){return '<option value="'+s+'"'+(s===r.status?' selected':'')+'>'+RT_STL[s]+'</option>'}).join('')+'</select></td>';
  h+='<td><input type="date" value="'+(r.billDate||'')+'"'+on('billDate')+dis+(r.billInv?' title="บิล '+esc(r.billInv)+'"':'')+' style="width:'+dw+'px"></td>';
  h+='<td><input type="date" value="'+(r.dueRecvDate||'')+'"'+on('dueRecvDate')+dis+' style="width:'+dw+'px'+(lt?';border:2px solid var(--warn)':'')+'"> <input value="'+esc(r.dueRecvText||'')+'" title="'+esc(r.dueRecvText||'')+'" placeholder="ข้อความ"'+on('dueRecvText')+dis+' style="width:'+(sm?52:nm?80:110)+'px">'+(lt?' <span class="bad rt-s">+'+dayDiff(r.dueRecvDate,todayStr())+' วัน</span>':'')+'</td>';
  h+='<td><input value="'+esc(r.note||'')+'" title="'+esc(r.note||'')+'" placeholder="หมายเหตุ"'+on('note')+dis+' style="width:'+(sm?62:nm?90:140)+'px"></td>';
  return h+'<td><button class="btn sm" onclick="rtEdit(\''+r.id+'\')" title="'+(dis?'ดูทั้งรายการ':'แก้ไขทั้งรายการ')+'">'+(dis?'👁':'✎')+'</button></td></tr>'};
var ret0=incRet;
incRet=function(){
  try{window._rtNoInv=!retData().rows.some(function(r){return r.invRef})}catch(e){window._rtNoInv=false}
  if(!SUB.rn||SUB.rn<100000)SUB.rn=100000;
  var h=ret0();if(typeof h!=='string')return h;
  if(window._rtNoInv)h=h.replace(/<th[^>]*onclick="rtSort\('invRef'\)"[^>]*>[\s\S]*?<\/th>/,'');
  h=h.replace(/<td colspan="11" class="empty">/,'<td colspan="'+(window._rtNoInv?10:11)+'" class="empty">');
  return '<style>.rt-t td{white-space:nowrap!important;vertical-align:middle!important}.rt-t td.w{white-space:nowrap!important}.rt-e{display:inline-block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:bottom}.rt-s{font-size:11px}'+(innerWidth<1450?'.rt-t td,.rt-t th{padding:5px 3px!important}':'')+'</style>'+h};
})();
