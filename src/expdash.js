/* หน้า รายจ่าย: ค้างจ่ายตามอายุ · ผู้ขาย · ไม่ระบุโปรเจกต์ · ต้นทุนโปรเจกต์ (ค้นหา/กรอง/แผน Target) + แท็บ Dashboard */
(function(){
var yr=function(d){return +String(d||'').slice(0,4)},age=function(d){return dayDiff(d,todayStr())},
  sum=function(a,f){return a.reduce(function(s,x){return s+(f?f(x):x)},0)},Z=function(){return Array(12).fill(0)},
  out=function(o){return o.amount-o.paid};
window._xl={};

/* ---------- popup รายการ PO/PX (ใช้ร่วม) ---------- */
window.expListPop=function(title,l,extra){
  var rows=l.map(function(o){var a=age(o.date);return '<tr><td><b>'+esc(o.code)+'</b></td><td>'+esc(o.date)+'</td><td class="num" style="font-weight:700;color:'+(out(o)>0.005&&a>90?'var(--bad)':out(o)>0.005&&a>60?'var(--warn)':'inherit')+'">'+a+'</td><td class="small">'+esc(o.sup||'')+'</td><td class="small">'+esc(o.pno)+' <span class="muted">'+esc(o.pno==='-'?'':pname(o.pno)||'')+'</span></td><td class="num">'+money(o.amount)+'</td><td class="num">'+money(o.paid)+'</td><td class="num">'+money(out(o))+'</td><td>'+esc(o.status||'')+'</td></tr>'}).join('');
  openModal('<h2>'+esc(title)+'</h2><div class="small muted" style="margin:-4px 0 8px">'+l.length+' ใบ · ยอด PO/PX ฿'+money(sum(l,function(o){return o.amount}))+' · ค้างจ่าย ฿'+money(sum(l,out))+'</div>'+
    (l.length?'<div class="tbl-wrap" style="max-height:'+(extra?'38':'64')+'vh;overflow:auto"><table class="xp"><thead><tr><th>เลขที่ PO/PX</th><th>วันที่</th><th class="num">อายุ (วัน)</th><th>ผู้ขาย</th><th>โปรเจกต์</th><th class="num">ยอด PO</th><th class="num">จ่ายแล้ว</th><th class="num">ค้างจ่าย</th><th>สถานะ</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'')+(extra||'')+
    '<div class="row" style="margin-top:10px"><span class="sp"></span><button class="btn" onclick="closeModal()">ปิด</button></div>');
  var b=$('modalBox');if(b){b.style.maxWidth='min(1600px,96vw)';b.querySelectorAll('.tbl-wrap').forEach(function(w){try{xFit(w)}catch(e){}})}
};
window.expXl=function(id){var x=window._xl[id];if(x)expListPop(x.t,x.l,x.x)};
var focusQ=function(id,v){var e=document.getElementById(id);if(e){e.focus();try{e.setSelectionRange(v.length,v.length)}catch(x){}}};

/* ---------- 2) ค้างจ่ายตามอายุ ---------- */
function agingHtml(year){
  var l=expData().po.filter(function(o){return yr(o.date)===year&&out(o)>0.005}),
    B=[[0,30,'ไม่เกิน 30 วัน'],[31,60,'31–60 วัน'],[61,90,'61–90 วัน'],[91,1e9,'เกิน 90 วัน']];
  var h='<div class="card section" style="padding:10px 14px"><div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><b>ค้างจ่าย PO/PX ตามอายุ</b><span class="small muted">นับจากวันที่ PO · ปี '+year+' · รวม ฿'+money0(sum(l,out))+' ('+l.length+' ใบ)</span><span class="sp"></span>';
  B.forEach(function(b,k){var x=l.filter(function(o){var a=age(o.date);return a>=b[0]&&a<=b[1]}).sort(function(p,q){return age(q.date)-age(p.date)}),id='ag'+k,v=sum(x,out);
    window._xl[id]={t:'ค้างจ่าย PO/PX '+b[2]+' · ปี '+year,l:x};
    h+='<button class="btn sm"'+(x.length?'':' disabled')+' onclick="expXl(\''+id+'\')"'+(k===3&&x.length?' style="border-color:var(--bad)"':'')+'>'+(k===3&&x.length?'⚠ ':'')+b[2]+' <b>฿'+money0(v)+'</b> <span class="muted">('+x.length+')</span></button>'});
  return h+'</div></div>';
}

/* ---------- 1) รวมตามผู้ขาย ---------- */
function supHtml(year){
  var G={};expData().po.forEach(function(o){if(yr(o.date)!==year)return;var k=String(o.sup||'').trim()||'(ไม่ระบุผู้ขาย)',g=G[k]=G[k]||{s:k,n:0,amt:0,paid:0,old:0,l:[]};
    g.n++;g.amt+=o.amount;g.paid+=o.paid;g.l.push(o);if(out(o)>0.005)g.old=Math.max(g.old,age(o.date))});
  var A=Object.keys(G).map(function(k){var g=G[k];g.out=g.amt-g.paid;return g}),so=SUB.sps||'out',q=String(SUB.spq||'').trim().toLowerCase();
  var L=q?A.filter(function(g){return g.s.toLowerCase().indexOf(q)>=0}):A;
  L.sort(function(a,b){return so==='amt'?b.amt-a.amt:so==='n'?b.n-a.n:so==='old'?b.old-a.old:so==='s'?a.s.localeCompare(b.s,'th'):(b.out-a.out)||(b.amt-a.amt)});
  window._sup=L;
  var th=function(k,l,n){return '<th class="'+(n?'num':'')+'" style="cursor:pointer'+(so===k?';color:var(--blue)':'')+'" onclick="SUB.sps=\''+k+'\';render()">'+l+(so===k?' ▾':'')+'</th>'};
  var h='<div class="card section"><div class="row" style="gap:8px;margin:0 0 10px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">ผู้ขาย (PO/PX) — ปี '+year+'</h3><span class="small muted">'+A.length+' ราย · ค้างจ่ายรวม ฿'+money0(sum(A,function(g){return g.out}))+' · คลิกชื่อเพื่อดูใบ PO</span><span class="sp"></span><input id="supQ" type="search" value="'+esc(SUB.spq||'')+'" placeholder="🔍 ค้นหาผู้ขาย" oninput="expSupQ(this.value)" style="padding:6px 10px;border:1px solid var(--line);border-radius:8px;width:240px;background:var(--card)"></div>';
  if(!L.length)return h+'<div class="muted">ไม่พบผู้ขายที่ตรงกับ “'+esc(SUB.spq)+'”</div></div>';
  h+='<div class="tbl-wrap ex-scroll"><table class="pj-t ex-st"><thead><tr>'+th('s','ผู้ขาย')+th('n','จำนวนใบ',1)+th('amt','ยอด PO/PX',1)+'<th class="num">จ่ายแล้ว</th>'+th('out','ค้างจ่าย',1)+th('old','ค้างนานสุด (วัน)',1)+'</tr></thead><tbody>'+
    L.map(function(g,i){return '<tr style="cursor:pointer" onclick="expSupPop('+i+')"><td title="'+esc(g.s)+'">'+esc(cut(g.s,60))+'</td><td class="num">'+g.n+'</td><td class="num">'+money(g.amt)+'</td><td class="num">'+money(g.paid)+'</td><td class="num" style="font-weight:700'+(g.out>0.005?'':';color:var(--muted)')+'">'+money(g.out)+'</td><td class="num"'+(g.old>90?' style="color:var(--bad);font-weight:700"':'')+'>'+(g.old||'–')+'</td></tr>'}).join('')+'</tbody></table></div></div>';
  return h;
}
window.expSupQ=function(v){SUB.spq=v;render();focusQ('supQ',v)};
window.expSupPop=function(i){var g=(window._sup||[])[i];if(g)expListPop('ผู้ขาย: '+g.s+' · ปี '+INC_Y,g.l.slice().sort(function(a,b){return a.date<b.date?-1:1}))};

/* ---------- 3) ไม่ระบุโปรเจกต์ ---------- */
function uaLists(year){return {po:expData().po.filter(function(o){return o.pno==='-'&&yr(o.date)===year}).sort(function(a,b){return b.amount-a.amount}),
  inv:incData().inv.filter(function(i){return (!i.pno||i.pno==='-')&&yr(i.date)===year})}}
window.expUaPop=function(year){var U=uaLists(year),x='';
  if(U.inv.length)x='<h3 style="margin:14px 0 6px">Invoice ที่ไม่ระบุโปรเจกต์ ('+U.inv.length+' ใบ · ฿'+money(sum(U.inv,invNet))+' Ex VAT)</h3><div class="tbl-wrap" style="max-height:24vh;overflow:auto"><table class="xp"><thead><tr><th>เลขที่</th><th>วันที่</th><th>ลูกค้า</th><th>Remark</th><th class="num">ยอด (หลัง C/N, Ex VAT)</th><th>สถานะ</th></tr></thead><tbody>'+
    U.inv.map(function(i){return '<tr><td><b>'+esc(i.code)+'</b></td><td>'+esc(i.date)+'</td><td class="small">'+esc(i.cust||'')+'</td><td class="small">'+esc(i.remark||'')+'</td><td class="num">'+money(invNet(i))+'</td><td>'+esc(i.status||'')+'</td></tr>'}).join('')+'</tbody></table></div>';
  expListPop('เอกสารที่ไม่ระบุโปรเจกต์ใน PEAK · ปี '+year+' (แก้เลขโปรเจกต์ใน PEAK แล้วจะเข้าตารางต้นทุนเอง)',U.po,x)};

/* ---------- 4+5) ต้นทุนตามโปรเจกต์ ---------- */
function planMap(){var P=window.TL_PL;if(!P||!P.length)return null;var m={};P.forEach(function(p){var v=sum(p.inst||[],function(v){return +String(v).replace(/,/g,'')||0});if(v>(m[p.code]||0))m[p.code]=v});return m}/* แผน = ผลรวมยอดงวดวางบิล (Ex VAT) · โปรเจกต์ที่อยู่หลายชีต/ปี ใช้ค่าสูงสุด ไม่บวกซ้ำ */
function planOf(m,p){if(!m)return null;if(m[p])return m[p];var b=String(p).split('-')[0];return m[b]||null}
expProj=function(year){
  var A=expProjData(year).filter(function(x){return x.pno&&x.pno!=='-'}),PM=planMap(),so=SUB.pjs||'cost',f=SUB.pjf||'',q=String(SUB.pjq||'').trim().toLowerCase(),U=uaLists(year);
  A.forEach(function(x){x.plan=planOf(PM,x.pno);x.cp=x.plan?x.cost/x.plan*100:null});
  var L=A.filter(function(x){if(q&&(x.pno+' '+(pname(x.pno)||'')).toLowerCase().indexOf(q)<0)return false;
    return f==='loss'?x.bill>0&&x.gp<0:f==='nobill'?!x.bill:f==='over'?x.cp!=null&&x.cp>100:f==='noplan'?PM&&!x.plan:true});
  var nv=function(v,d){return v==null?d:v};
  L.sort(function(a,b){return so==='gp'?a.gp-b.gp:so==='pct'?nv(a.pct,1e9)-nv(b.pct,1e9):so==='cp'?nv(b.cp,-1)-nv(a.cp,-1):so==='plan'?nv(b.plan,-1)-nv(a.plan,-1):so==='bill'?b.bill-a.bill:b.cost-a.cost});
  var mx=Math.max.apply(null,L.map(function(x){return Math.max(x.cost,x.bill)}).concat([1])),neg=A.filter(function(x){return x.bill>0&&x.gp<0}).length,
    tc=sum(A,function(x){return x.cost}),tb=sum(A,function(x){return x.bill});
  var th=function(k,l){return '<th class="num" style="cursor:pointer'+(so===k?';color:var(--blue)':'')+'" onclick="SUB.pjs=\''+k+'\';render()">'+l+(so===k?' ▾':'')+'</th>'};
  var opt=function(v,l){return '<option value="'+v+'"'+(f===v?' selected':'')+'>'+l+'</option>'};
  var h='<div class="card section"><div class="row" style="gap:8px;margin:0 0 6px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">ต้นทุนตามโปรเจกต์ (PO/PX) เทียบยอดวางบิล — ปี '+year+'</h3><span class="small muted">'+A.length+' โปรเจกต์ · ต้นทุนรวม ฿'+money0(tc)+' · วางบิลรวม ฿'+money0(tb)+(neg?' · <b style="color:var(--bad)">ขาดทุน '+neg+' โปรเจกต์</b>':'')+'</span><span class="sp"></span>'+
    (U.po.length||U.inv.length?'<button class="btn sm" style="border-color:var(--warn)" onclick="expUaPop('+year+')" title="เอกสารใน PEAK ที่ไม่ได้ระบุโปรเจกต์ จึงไม่อยู่ในตารางนี้">⚠ ไม่ระบุโปรเจกต์ (PO/PX '+U.po.length+' · Invoice '+U.inv.length+')</button>':'')+
    '<select onchange="SUB.pjf=this.value;render()" style="padding:6px;border:1px solid var(--line);border-radius:8px;background:var(--card)">'+opt('','ทุกโปรเจกต์')+opt('loss','เฉพาะขาดทุน')+opt('nobill','ยังไม่วางบิล')+(PM?opt('over','ต้นทุนเกินแผน Target')+opt('noplan','ไม่มีใน Target'):'')+'</select>'+
    '<input id="pjQ" type="search" value="'+esc(SUB.pjq||'')+'" placeholder="🔍 ค้นหาเลข/ชื่อโปรเจกต์" oninput="expPjQ(this.value)" style="padding:6px 10px;border:1px solid var(--line);border-radius:8px;width:230px;background:var(--card)"></div>';
  if(!L.length)return pjCss()+h+'<div class="muted" style="padding:8px 0">ไม่พบโปรเจกต์ตามเงื่อนไข</div></div>';
  h+='<div class="tbl-wrap ex-scroll" style="max-height:560px"><table class="pj-t"><thead><tr><th>โปรเจกต์ ('+L.length+')</th>'+th('cost','ต้นทุน PO+PX')+'<th class="num">จ่ายแล้ว</th><th class="num">ค้างจ่าย</th>'+(PM?th('plan','แผนวางบิล (Target)')+th('cp','ต้นทุน/แผน'):'')+th('bill','วางบิลแล้ว (หลัง C/N)')+th('gp','กำไรขั้นต้น')+th('pct','% กำไร')+'<th style="width:16%">ต้นทุน <span style="color:var(--tred,#d92d20)">■</span> เทียบวางบิล <span style="color:var(--ok)">■</span></th></tr></thead><tbody>';
  L.forEach(function(x){var c=x.pct==null?'var(--muted)':x.pct<0?'var(--bad)':x.pct<20?'var(--warn)':'var(--ok)',nm=pname(x.pno)||'';
    h+='<tr style="cursor:pointer" onclick="expProjPop(\''+x.pno+'\','+year+')"><td title="'+esc(x.pno+' '+nm)+'"><b>'+x.pno+'</b> <span class="small muted">'+esc(cut(nm,30))+'</span></td><td class="num">'+money(x.cost)+'</td><td class="num">'+money(x.paid)+'</td><td class="num">'+money(x.cost-x.paid)+'</td>'+
      (PM?'<td class="num">'+(x.plan?money(x.plan):'<span class="muted">–</span>')+'</td><td class="num">'+(x.cp==null?'<span class="muted">–</span>':'<span style="font-weight:700;color:'+(x.cp>100?'var(--bad)':x.cp>80?'var(--warn)':'inherit')+'">'+(x.cp>100?'⚠ ':'')+x.cp.toFixed(1)+'%</span>')+'</td>':'')+
      '<td class="num">'+money(x.bill)+'</td><td class="num" style="font-weight:700;color:'+(x.gp<0?'var(--bad)':'inherit')+'">'+money(x.gp)+'</td><td class="num"><span style="color:'+c+';font-weight:700">'+(x.pct==null?'ยังไม่วางบิล':x.pct.toFixed(1)+'%')+'</span></td>'+
      '<td><div class="pj-bar"><i style="width:'+(x.cost/mx*100).toFixed(1)+'%;background:var(--tred,#d92d20)"></i></div><div class="pj-bar"><i style="width:'+(x.bill/mx*100).toFixed(1)+'%;background:var(--ok)"></i></div></td></tr>'});
  h+='</tbody></table></div><div class="small muted" style="margin-top:6px">กำไรขั้นต้น = ยอดวางบิล (Invoice หลัง C/N, Ex VAT) − ต้นทุน PO+PX · ยังไม่รวมค่าใช้จ่ายที่ไม่มี PO และค่าแรงภายใน'+(PM?' · แผนวางบิล = ยอดรวมทุกงวดของโปรเจกต์ใน Target วางบิล · ต้นทุน/แผน เกิน 100% = ต้นทุนเกินยอดที่จะวางบิลทั้งโปรเจกต์':'')+' · คลิกหัวคอลัมน์เพื่อเรียง · คลิกแถวเพื่อดู PO และ Invoice ของโปรเจกต์</div></div>';
  return pjCss()+h;
};
function pjCss(){return '<style>.pj-t td,.pj-t th{padding:5px 8px;font-size:12.5px;white-space:nowrap}.pj-t tbody tr:hover td{background:var(--tb1,#eef3fb)}.pj-bar{height:6px;background:var(--line);border-radius:3px;margin:2px 0;overflow:hidden}.pj-bar i{display:block;height:100%;border-radius:3px}.ex-scroll{max-height:440px;overflow:auto}.ex-scroll thead th{position:sticky;top:0;z-index:2;background:var(--head)}.ex-st td:first-child{max-width:420px;overflow:hidden;text-overflow:ellipsis}</style>'}
window.expPjQ=function(v){SUB.pjq=v;render();focusQ('pjQ',v)};

/* ---------- ใส่การ์ดใหม่เข้าในหน้า รายจ่าย ---------- */
var exp0=incExp;
incExp=function(year){var h=exp0(year),k='<div class="exp-wrap">',i=h.indexOf(k);
  if(i>=0)h=h.slice(0,i+k.length)+agingHtml(year)+h.slice(i+k.length);
  var j=h.indexOf('<h3 style="margin:0">ค่าใช้จ่ายที่ไม่มี PO');if(j<0)j=h.indexOf('ค่าใช้จ่ายที่ไม่มี PO แยกตามผังบัญชี');
  if(j>=0){var c=h.lastIndexOf('<div class="card section inc-card"',j);if(c>=0)h=h.slice(0,c)+pjCss()+supHtml(year)+h.slice(c)}
  return h};

/* ---------- 6) Dashboard รายรับ–รายจ่าย (กราฟ SVG + อนิเมชัน) ---------- */
var MTH=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
/* ผังบัญชี: 2xxxxx = หนี้สิน (คืนเงินกู้/ภาษีค้างจ่าย) · 999999 = กรมศุลกากร (อากร/VAT นำเข้า) · 1xxxxx ยกเว้น 1132oo (เงินเดือนรวม) = สินทรัพย์/เงินมัดจำ */
function npKind(a){a=String(a||'').trim();if(!a)return '';if(a==='999999')return 'tax';if(a.charAt(0)==='2')return 'loan';if(a.charAt(0)==='1'&&a!=='1132oo')return 'asset';return ''}
/* เงินจ่ายอื่น ๆ ที่ไม่นับในเงินออก: แท่งแนวนอนตามประเภท + แท่งรายเดือนซ้อน (แคปซูล + ราง) */
var OTH=[['loan','ชำระหนี้สิน','คืนเงินกู้ · ภาษี/ประกันสังคมค้างจ่าย (2xxxxx)','#6a4ce2'],['tax','กรมศุลกากร','อากร + VAT นำเข้า (999999)','#0e9f8c'],['asset','สินทรัพย์ / เงินมัดจำ','บัญชี 1xxxxx','#c98a10']];
function chartOth(d,year){var T=OTH.map(function(o){return sum(d.oth[o[0]])}),all=T[0]+T[1]+T[2];if(!all&&!d.dup)return '<!--dvoth-->';
  var mx=Math.max.apply(null,T.concat([1])),rows=OTH.map(function(o,k){var w=T[k]/mx*100;
    return '<div style="margin:10px 0"'+tip(o[1]+'|ยอด|฿'+money0(T[k])+'|สัดส่วน|'+(all?(T[k]/all*100).toFixed(1):'0')+'%')+'><div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline"><span><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:'+o[3]+';margin-right:6px"></span><b>'+o[1]+'</b> <span class="small muted">'+o[2]+'</span></span><span><b>฿'+money0(T[k])+'</b> <span class="small muted">'+(all?(T[k]/all*100).toFixed(0):'0')+'%</span></span></div>'+
      '<div style="height:10px;border-radius:99px;background:color-mix(in srgb,'+o[3]+' 12%,transparent);margin-top:5px;overflow:hidden"><i class="dv-ob" style="display:block;height:100%;width:'+w.toFixed(1)+'%;border-radius:99px;background:'+o[3]+'"></i></div></div>'}).join('');
  var W=isMobile()?400:640,H=230,pl=46,pr=10,pt=14,pb=26,iw=W-pl-pr,ih=H-pt-pb,n=d.n,cw=iw/12,tot=[],i;for(i=0;i<n;i++)tot.push(OTH.reduce(function(a,o){return a+d.oth[o[0]][i]},0));
  var top=nice(Math.max.apply(null,tot.concat([1]))),sc=ih/top,bw=Math.min(14,cw*.3),s='<svg class="dv-svg" viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="เงินจ่ายอื่น ๆ รายเดือน แยกประเภท">';
  for(var g=0;g<=4;g++){var v=top*g/4,yy=pt+ih-v*sc;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+yy+'" y2="'+yy+'" stroke="var(--line)" stroke-width="1" opacity=".7"/><text x="'+(pl-6)+'" y="'+(yy+3.5)+'" text-anchor="end" class="dv-ax">'+mshort(v)+'</text>'}
  for(i=0;i<12;i++){var cx=pl+cw*i+cw/2,x=cx-bw/2;s+='<text x="'+cx+'" y="'+(H-8)+'" text-anchor="middle" class="dv-ax">'+MTH[i]+'</text>';if(i>=n)continue;
    s+='<rect x="'+x+'" y="'+pt+'" width="'+bw+'" height="'+ih+'" rx="'+bw/2+'" fill="var(--line)" opacity=".45"/>';
    var hh=tot[i]*sc;if(hh>0.5){var y0=pt+ih,cid='dvoc'+i;s+='<clipPath id="'+cid+'"><rect x="'+x+'" y="'+(y0-hh)+'" width="'+bw+'" height="'+hh+'" rx="'+Math.min(bw/2,hh/2)+'"/></clipPath><g class="dv-b" clip-path="url(#'+cid+')">';
      OTH.forEach(function(o){var h2=d.oth[o[0]][i]*sc;if(h2<=0)return;y0-=h2;s+='<rect x="'+x+'" y="'+y0+'" width="'+bw+'" height="'+h2+'" fill="'+o[3]+'"/>'});s+='</g>'}
    s+='<rect x="'+(pl+cw*i)+'" y="'+pt+'" width="'+cw+'" height="'+ih+'" fill="transparent" class="dv-hit"'+tip(MTH[i]+' '+year+'|'+OTH.map(function(o){return o[1]+'|฿'+money0(d.oth[o[0]][i])}).join('|')+'|รวม|฿'+money0(tot[i]))+'/>'}
  s+='</svg>';
  return '<!--dvoth--><div class="card section" style="--cd:600ms"><div class="row" style="align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:2px"><h3 style="margin:0">เงินจ่ายอื่น ๆ ที่ไม่นับในเงินออก · ปี '+year+'</h3><span class="sp"></span><b>รวม ฿'+money0(all)+'</b></div>'+
    '<div class="small muted">ไม่ใช่ค่าใช้จ่ายดำเนินงาน จึงแยกไว้ ไม่เทียบกับเงินเข้า (เงินเข้าไม่รวม VAT/เงินกู้รับ)</div>'+
    '<div class="dv-g" style="margin-top:6px;align-items:center"><div>'+rows+'</div><div><div class="small muted" style="margin-bottom:2px">รายเดือน แยกประเภท</div>'+s+'</div></div>'+
    (d.dup?'<div class="small muted" style="margin-top:6px">ตัดรายการซ้ำออกแล้ว '+d.dupN+' บรรทัด ฿'+money0(d.dup)+' (เอกสารที่นับแล้วในการจ่าย PO)</div>':'')+'</div>'}
function dashData(year){
  var I=incData(),E=expData(),cin=Z(),cout=Z(),bill=Z(),cu={},su={},recv=0,pay=0,ti=todayStr(),last=yr(ti)===year?+ti.slice(5,7):12;
  I.inv.forEach(function(i){if(yr(i.date)===year){var v=invNet(i);bill[+i.date.slice(5,7)-1]+=v;var c=String(i.cust||'').trim()||'(ไม่ระบุ)';cu[c]=(cu[c]||0)+v;if(i.status!=='Y')recv+=v}
    (i.pays||[]).forEach(function(p){if(yr(p.d)===year)cin[+String(p.d).slice(5,7)-1]+=+p.a||0})});
  E.po.forEach(function(o){if(yr(o.date)===year){var s=String(o.sup||'').trim()||'(ไม่ระบุ)';su[s]=(su[s]||0)+o.amount;pay+=Math.max(0,out(o))}
    (o.pays||[]).forEach(function(p){if(yr(p.date)===year)cout[+String(p.date).slice(5,7)-1]+=+p.amount||0})});
  /* รายจ่ายไม่มี PO: แยกรายการที่ไม่ใช่ค่าใช้จ่ายดำเนินงาน + ตัดรายการซ้ำ */
  var pc={},seen={},oth={loan:Z(),tax:Z(),asset:Z()},dup=0,dupN=0;E.po.forEach(function(o){(o.pays||[]).forEach(function(p){if(p.code)pc[p.code]=1})});
  E.np.forEach(function(e){if(yr(e.date)!==year)return;var m=+e.date.slice(5,7)-1,k=e.code?e.code+'|'+e.amount+'|'+(e.desc||'')+'|'+(e.acc||'')+'|'+e.date:'';
    if(e.code&&pc[e.code]||k&&seen[k]){dup+=e.amount;dupN++;return}if(k)seen[k]=1;var t=npKind(e.acc);if(t)oth[t][m]+=e.amount;else cout[m]+=e.amount});
  var top=function(m){return Object.keys(m).map(function(k){return [k,m[k]]}).sort(function(a,b){return b[1]-a[1]}).slice(0,10)};
  return {n:last,cin:cin.slice(0,last),cout:cout.slice(0,last),bill:bill.slice(0,last),cu:top(cu),su:top(su),recv:recv,pay:pay,oth:{loan:oth.loan.slice(0,last),tax:oth.tax.slice(0,last),asset:oth.asset.slice(0,last)},dup:dup,dupN:dupN};
}
var nice=function(v){if(v<=0)return 1;var p=Math.pow(10,Math.floor(Math.log10(v))),m=v/p;return (m<=1?1:m<=2?2:m<=2.5?2.5:m<=5?5:10)*p},
  mshort=function(v){var a=Math.abs(v);return (v<0?'−':'')+(a>=1e6?(a/1e6).toFixed(a>=1e7?0:1)+'M':a>=1e3?(a/1e3).toFixed(0)+'K':a.toFixed(0))},
  sgn=function(v){return (v<0?'−':'')+'฿'+money0(Math.abs(v))},
  tip=function(s){return ' data-tip="'+esc(s)+'"'},
  vbar=function(x,y,w,h){if(h<=0.5)return '';var r=Math.min(5,w/2,h);return 'M'+x+','+(y+h)+'V'+(y+r)+'Q'+x+','+y+' '+(x+r)+','+y+'H'+(x+w-r)+'Q'+(x+w)+','+y+' '+(x+w)+','+(y+r)+'V'+(y+h)+'Z'},
  hbar=function(x,y,w,h){if(w<=0.5)return '';var r=Math.min(5,h/2,w);return 'M'+x+','+y+'H'+(x+w-r)+'Q'+(x+w)+','+y+' '+(x+w)+','+(y+r)+'V'+(y+h-r)+'Q'+(x+w)+','+(y+h)+' '+(x+w-r)+','+(y+h)+'H'+x+'Z'},
  grad=function(id,c,o1,o2,vert){return '<linearGradient id="'+id+'" x1="0" y1="0" x2="'+(vert?0:1)+'" y2="'+(vert?1:0)+'"><stop offset="0" style="stop-color:'+c+';stop-opacity:'+o1+'"/><stop offset="1" style="stop-color:'+c+';stop-opacity:'+o2+'"/></linearGradient>'};
/* แท่งกระจก 3 มิติ */
function glassDefs(id,col){return '<linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:'+col+';stop-opacity:.78"/><stop offset=".35" style="stop-color:'+col+';stop-opacity:.42"/><stop offset=".75" style="stop-color:'+col+';stop-opacity:.55"/><stop offset="1" style="stop-color:'+col+';stop-opacity:.85"/></linearGradient>'+
  '<linearGradient id="'+id+'v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:'+col+';stop-opacity:.78"/><stop offset=".4" style="stop-color:'+col+';stop-opacity:.42"/><stop offset=".8" style="stop-color:'+col+';stop-opacity:.55"/><stop offset="1" style="stop-color:'+col+';stop-opacity:.85"/></linearGradient>'}
var GL_HI='<linearGradient id="dvhi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity=".05"/></linearGradient><linearGradient id="dvhh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity=".08"/></linearGradient>';
function bar3v(x,y,w,h,col,id){if(h<=0.5)return '';var d=Math.min(7,w*.32),e=d*.62,b=y+h,P=function(a){return a.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ')};
  return '<ellipse cx="'+(x+w/2+d/2)+'" cy="'+(b+1)+'" rx="'+(w/2+d)+'" ry="3" fill="'+col+'" opacity=".18" class="dv-sh"/>'+
    '<polygon points="'+P([[x+w,y],[x+w+d,y-e],[x+w+d,b-e],[x+w,b]])+'" fill="'+col+'" fill-opacity=".5" stroke="'+col+'" stroke-opacity=".55" stroke-width=".6"/>'+
    '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="url(#'+id+')" stroke="'+col+'" stroke-opacity=".75" stroke-width="1"/>'+
    '<polygon points="'+P([[x,y],[x+d,y-e],[x+w+d,y-e],[x+w,y]])+'" fill="'+col+'" fill-opacity=".38" stroke="'+col+'" stroke-opacity=".7" stroke-width=".6"/>'+
    '<polygon points="'+P([[x,y],[x+d,y-e],[x+w+d,y-e],[x+w,y]])+'" fill="#fff" fill-opacity=".35"/>'+
    (h>6?'<rect x="'+(x+w*.14)+'" y="'+(y+2)+'" width="'+Math.max(2,w*.16)+'" height="'+(h-4)+'" rx="'+Math.max(1,w*.08)+'" fill="url(#dvhi)"/><line x1="'+(x+.6)+'" y1="'+y+'" x2="'+(x+.6)+'" y2="'+b+'" stroke="#fff" stroke-opacity=".55" stroke-width="1"/>':'')}
function bar3h(x,y,w,h,col,id){if(w<=0.5)return '';var d=Math.min(6,h*.32),e=d*.62,r=x+w,P=function(a){return a.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ')};
  return '<polygon points="'+P([[r,y],[r+d,y-e],[r+d,y+h-e],[r,y+h]])+'" fill="'+col+'" fill-opacity=".5" stroke="'+col+'" stroke-opacity=".55" stroke-width=".6"/>'+
    '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="url(#'+id+'v)" stroke="'+col+'" stroke-opacity=".75" stroke-width="1"/>'+
    '<polygon points="'+P([[x,y],[x+d,y-e],[r+d,y-e],[r,y]])+'" fill="'+col+'" fill-opacity=".38" stroke="'+col+'" stroke-opacity=".7" stroke-width=".6"/><polygon points="'+P([[x,y],[x+d,y-e],[r+d,y-e],[r,y]])+'" fill="#fff" fill-opacity=".35"/>'+
    (w>6?'<rect x="'+(x+2)+'" y="'+(y+h*.16)+'" width="'+(w-4)+'" height="'+Math.max(2,h*.2)+'" rx="'+Math.max(1,h*.1)+'" fill="url(#dvhh)"/>':'')}
function chartInOut(d,year){
  /* แบบ E3: เงินเข้าขึ้นบน เงินออกลงล่าง แท่งแคปซูล + ราง, เส้นสุทธิ */
  var W=isMobile()?400:640,H=320,pl=50,pr=12,pt=14,pb=28,iw=W-pl-pr,ih=H-pt-pb,n=d.n,cw=iw/12,st=nice(Math.max.apply(null,d.cin.concat(d.cout,[1]))/2),top=2*st,mid=pt+ih/2,sc=(ih/2)/top,bw=Math.min(12,cw*.26);
  var y=function(v){return mid-v*sc},s='<svg class="dv-svg" viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="เงินเข้า (บน) และเงินออก (ล่าง) รายเดือน พร้อมเส้นสุทธิ ปี '+year+'">';
  [-2,-1,0,1,2].forEach(function(k){var v=k*st;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="'+(k?'var(--dv-grid)':'var(--dv-axis)')+'" stroke-width="1"/><text x="'+(pl-8)+'" y="'+(y(v)+4)+'" text-anchor="end" class="dv-ax">'+mshort(Math.abs(v))+'</text>'});
  s+='<text x="'+(pl+4)+'" y="'+(pt+10)+'" class="dv-ax" style="font-size:10.5px">▲ เงินเข้า</text><text x="'+(pl+4)+'" y="'+(pt+ih-4)+'" class="dv-ax" style="font-size:10.5px">▼ เงินออก</text>';
  var pts=[];
  MTH.forEach(function(m,i){var cx=pl+cw*i+cw/2;s+='<text x="'+cx+'" y="'+(H-8)+'" text-anchor="middle" class="dv-ax dv-mx" data-m="'+i+'">'+m+'</text>';if(i>=n)return;
    var a=d.cin[i],b=d.cout[i],x=cx-bw/2,ha=a*sc,hb=b*sc;pts.push([cx,y(a-b),i]);
    s+='<rect class="dv-col" data-m="'+i+'" x="'+(pl+cw*i+3)+'" y="'+pt+'" width="'+(cw-6)+'" height="'+ih+'" rx="8"/>'+
      '<rect x="'+x+'" y="'+pt+'" width="'+bw+'" height="'+(ih/2-1.5)+'" rx="'+bw/2+'" fill="var(--dv-1)" fill-opacity=".1"/><rect x="'+x+'" y="'+(mid+1.5)+'" width="'+bw+'" height="'+(ih/2-1.5)+'" rx="'+bw/2+'" fill="var(--dv-2)" fill-opacity=".1"/>'+
      (ha>.5?'<rect class="dv-b" data-m="'+i+'" style="--d:'+(i*55)+'ms" x="'+x+'" y="'+(mid-1.5-ha)+'" width="'+bw+'" height="'+ha+'" rx="'+Math.min(bw/2,ha/2)+'" fill="var(--dv-1)"/>':'')+
      (hb>.5?'<rect class="dv-b dv-bd" data-m="'+i+'" style="--d:'+(i*55+90)+'ms" x="'+x+'" y="'+(mid+1.5)+'" width="'+bw+'" height="'+hb+'" rx="'+Math.min(bw/2,hb/2)+'" fill="var(--dv-2)"/>':'')});
  if(pts.length){s+='<path class="dv-line dv-netl" pathLength="1" d="M'+pts.map(function(p){return p[0]+','+p[1]}).join('L')+'" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>';
    pts.forEach(function(p){s+='<circle class="dv-pt" data-m="'+p[2]+'" style="--i:'+p[2]+'" cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/>'})}
  MTH.forEach(function(m,i){if(i>=n)return;var a=d.cin[i],b=d.cout[i];s+='<rect x="'+(pl+cw*i)+'" y="'+pt+'" width="'+cw+'" height="'+ih+'" fill="transparent" class="dv-hit" data-m="'+i+'"'+tip(m+' '+year+'|เงินเข้า|฿'+money0(a)+'|เงินออก|฿'+money0(b)+'|สุทธิ|'+sgn(a-b))+'/>'});
  return s+'</svg>';
}
function chartCum(d,year){
  var c=[],t=0;d.cin.forEach(function(v,i){t+=v-d.cout[i];c.push(t)});
  var W=isMobile()?400:640,H=320,pl=50,pr=12,pt=18,pb=28,iw=W-pl-pr,ih=H-pt-pb,lo=Math.min(0,Math.min.apply(null,c.concat([0]))),hi=Math.max(0,Math.max.apply(null,c.concat([1])));
  var st=nice(Math.max(hi-lo,1)/4),mn=Math.floor(lo/st)*st,mxx=Math.ceil(hi/st)*st||st,y=function(v){return pt+ih-ih*(v-mn)/(mxx-mn)},cw=iw/12,x=function(i){return pl+cw*i+cw/2};
  var s='<svg class="dv-svg" viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="เงินสดสุทธิสะสม ปี '+year+'"><defs>'+grad('dvg3','var(--dv-3)',.30,0,1)+'<radialGradient id="dvbead" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" style="stop-color:var(--dv-3);stop-opacity:.55"/><stop offset="1" style="stop-color:var(--dv-3);stop-opacity:.95"/></radialGradient></defs>';
  for(var v=mn;v<=mxx+1e-6;v+=st)s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="'+(Math.abs(v)<1e-6?'var(--dv-axis)':'var(--dv-grid)')+'"/><text x="'+(pl-8)+'" y="'+(y(v)+4)+'" text-anchor="end" class="dv-ax">'+mshort(v)+'</text>';
  MTH.forEach(function(m,i){s+='<text x="'+x(i)+'" y="'+(H-8)+'" text-anchor="middle" class="dv-ax">'+m+'</text>'});
  if(c.length){var pts=c.map(function(v,i){return [x(i),y(v)]}),ln='',z=y(Math.max(mn,Math.min(0,mxx)));
    pts.forEach(function(p,i){if(!i){ln='M'+p[0]+','+p[1];return}var q=pts[i-1],mx2=(q[0]+p[0])/2;ln+='C'+mx2+','+q[1]+' '+mx2+','+p[1]+' '+p[0]+','+p[1]});
    s+='<path class="dv-area" d="'+ln+'L'+pts[pts.length-1][0]+','+z+'L'+pts[0][0]+','+z+'Z" fill="url(#dvg3)"/>';
    s+='<path class="dv-line" pathLength="1" d="'+ln+'" fill="none" stroke="var(--dv-3)" stroke-opacity=".16" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>'+
      '<path class="dv-line" pathLength="1" d="'+ln+'" fill="none" stroke="var(--dv-3)" stroke-opacity=".55" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'+
      '<path class="dv-line" pathLength="1" d="'+ln+'" fill="none" stroke="var(--dv-3)" stroke-opacity=".95" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,1.4)"/>'+
      '<path class="dv-line" pathLength="1" d="'+ln+'" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,-1.8)"/>';
    pts.forEach(function(p,i){s+='<circle class="dv-pt" data-m="'+i+'" cx="'+p[0]+'" cy="'+p[1]+'" r="6" fill="url(#dvbead)" stroke="var(--dv-3)" stroke-opacity=".8" stroke-width="1.2"/>'});
    var li=pts.length-1,lp=pts[li];s+='<circle class="dv-pulse" cx="'+lp[0]+'" cy="'+lp[1]+'" r="5" fill="var(--dv-3)"/><circle cx="'+lp[0]+'" cy="'+lp[1]+'" r="7" fill="url(#dvbead)" stroke="var(--dv-3)" stroke-width="1.4"/>'+
      '<g class="dv-fade" style="--d:1100ms"><rect x="'+(lp[0]+(li>9?-150:10))+'" y="'+(lp[1]-44)+'" width="140" height="24" rx="12" fill="var(--card)" stroke="var(--dv-grid)"/><text x="'+(lp[0]+(li>9?-80:80))+'" y="'+(lp[1]-27)+'" text-anchor="middle" class="dv-lb">'+sgn(c[li])+'</text></g>';
    c.forEach(function(v,i){s+='<rect x="'+(pl+cw*i)+'" y="'+pt+'" width="'+cw+'" height="'+ih+'" fill="transparent" class="dv-hit" data-m="'+i+'"'+tip(MTH[i]+' '+year+'|สุทธิเดือนนี้|'+sgn(d.cin[i]-d.cout[i])+'|สะสมถึงเดือนนี้|'+sgn(v))+'/>'})}
  return s+'</svg>';
}
function chartTop(list,col,gid,lab){
  if(!list.length)return '<div class="muted" style="padding:20px 0">ไม่มีข้อมูล</div>';
  var W=isMobile()?400:600,rh=32,H=list.length*rh+6,lw=W<600?150:190,vw=105,iw=W-lw-vw,mx=Math.max.apply(null,list.map(function(x){return x[1]}).concat([1]));
  var s='<svg class="dv-svg" viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="'+esc(lab)+'">';
  list.forEach(function(x,i){var yy=i*rh+4,w=iw*x[1]/mx;s+='<g class="dv-row" data-m="'+i+'"><text x="'+(lw-10)+'" y="'+(yy+17)+'" text-anchor="end" class="dv-lb2">'+esc(cut(x[0],26))+'</text><rect x="'+lw+'" y="'+(yy+10)+'" width="'+iw+'" height="10" rx="5" fill="'+col+'" fill-opacity=".1"/>'+(w>.5?'<rect class="dv-h" style="--d:'+(i*60)+'ms" x="'+lw+'" y="'+(yy+10)+'" width="'+w+'" height="10" rx="'+Math.min(5,w/2)+'" fill="'+col+'"/>':'')+'<text x="'+(lw+w+10)+'" y="'+(yy+17)+'" class="dv-lb dv-fade" style="--d:'+(500+i*60)+'ms">฿'+money0(x[1])+'</text></g>'+
    '<rect x="0" y="'+yy+'" width="'+W+'" height="'+rh+'" fill="transparent" class="dv-hit" data-m="'+i+'"'+tip((i+1)+'. '+x[0]+'|'+lab+'|฿'+money0(x[1]))+'/>'});
  return s+'</svg>';
}
function spark(a,col){if(!a||a.length<2)return '';var W=120,H=34,mx=Math.max.apply(null,a.concat([1])),mn=Math.min.apply(null,a.concat([0])),x=function(i){return 2+i*(W-4)/(a.length-1)},y=function(v){return H-3-(H-6)*(v-mn)/((mx-mn)||1)};
  var d=a.map(function(v,i){return (i?'L':'M')+x(i).toFixed(1)+','+y(v).toFixed(1)}).join('');
  return '<svg class="dv-spark" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'"><path d="'+d+'L'+x(a.length-1)+','+H+'L2,'+H+'Z" fill="'+col+'" opacity=".12"/><path class="dv-line" pathLength="1" d="'+d+'" fill="none" stroke="'+col+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
function dashCss(){return '<style>.dash-root{--dv-1:#257de0;--dv-2:#f47230;--dv-3:#6a4ce2;--dv-grid:rgba(120,130,150,.18);--dv-axis:rgba(120,130,150,.55)}html.pm-dark #dvTip,html.pm-dark .dash-root,:root[data-theme="dark"] .dash-root{--dv-1:#338ced;--dv-2:#e76624;--dv-3:#9887ef;--dv-grid:rgba(200,210,230,.12);--dv-axis:rgba(200,210,230,.4)}'+
  '.dash-root .dv-ax{font-size:12px;fill:var(--muted);transition:fill .2s,font-weight .2s}.dash-root .dv-lb{font-size:13px;fill:var(--ink);font-weight:700}.dash-root .dv-lb2{font-size:13px;fill:var(--ink)}.dash-root .dv-hit{cursor:default}'+
  '.dv-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.dv-g{margin-bottom:14px}.dv-g>.card{margin:0;min-width:0}@media(max-width:1100px){.dv-g{grid-template-columns:1fr}}.dv-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:14px}'+
  '.dv-leg{display:flex;gap:14px;font-size:12.5px;color:var(--muted)}.dv-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}'+
  /* การ์ด */
  '.dash-root .card{animation:dvUp .6s cubic-bezier(.2,.8,.2,1) both;animation-delay:var(--cd,0ms)}.dash-root .dv-kc{position:relative;overflow:hidden;padding:14px 16px!important}.dv-kc .dv-ic{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;font-size:17px;margin-bottom:8px;background:color-mix(in srgb,var(--kc) 14%,transparent);color:var(--kc)}'+
  '.dv-kc:before{content:"";position:absolute;inset:0 0 auto 0;height:3px;background:linear-gradient(90deg,var(--kc),transparent)}.dv-kc .dv-spark{position:absolute;right:14px;top:14px;opacity:.95}.dv-kc .v{position:relative}'+
  /* แท่ง */
  '.dv-b{transform-box:fill-box;transform-origin:50% 100%;animation:dvGrow .9s cubic-bezier(.2,.9,.25,1.15) both;animation-delay:var(--d,0ms)}'+
  '.dv-bd{transform-origin:50% 0!important}.dv-netl{animation-delay:.8s!important}.dash-root .dv-net{font-size:10.5px;font-weight:700}.dv-b,.dv-h{transition:opacity .2s,filter .2s}.dv-col{fill:var(--dv-grid);opacity:0;transition:opacity .2s}.dv-svg.dv-hl .dv-b{opacity:.5}.dv-svg.dv-hl .dv-b.on{opacity:1;filter:drop-shadow(0 6px 10px rgba(30,60,120,.3)) brightness(1.08)}.dv-svg.dv-hl .dv-col.on{opacity:.55}.dv-svg .dv-mx.on{fill:var(--ink);font-weight:700}'+
  /* เส้น */
  '.dv-line{stroke-dasharray:1;stroke-dashoffset:1;animation:dvDraw 1.4s cubic-bezier(.4,0,.2,1) .15s forwards}.dv-area{opacity:0;animation:dvFade 1s ease .7s forwards}.dv-pt{opacity:0;transform-box:fill-box;transform-origin:center;animation:dvPop .4s ease both;animation-delay:calc(.3s + var(--i,0) * 90ms)}'+
  '.dv-pt{transition:r .2s}.dv-svg.dv-hl .dv-pt.on{r:8}.dv-pulse{transform-box:fill-box;transform-origin:center;animation:dvPulse 2s ease-out 1.5s infinite;opacity:0}'+
  '.dv-h{transform-box:fill-box;transform-origin:0 50%;animation:dvGrowX .9s cubic-bezier(.2,.9,.25,1.1) both;animation-delay:var(--d,0ms)}.dv-track{fill:var(--dv-grid);opacity:.45}.dv-fade{opacity:0;animation:dvFade .5s ease forwards;animation-delay:var(--d,0ms)}'+
  '.dv-row{transition:opacity .2s}.dv-svg.dv-hl .dv-row{opacity:.4}.dv-svg.dv-hl .dv-row.on{opacity:1}'+
  '@keyframes dvGrow{from{transform:scaleY(0)}to{transform:scaleY(1)}}@keyframes dvGrowX{from{transform:scaleX(0)}to{transform:scaleX(1)}}@keyframes dvDraw{to{stroke-dashoffset:0}}@keyframes dvFade{to{opacity:1}}@keyframes dvPop{from{opacity:0;transform:scale(0)}to{opacity:1;transform:scale(1)}}'+
  '@keyframes dvPulse{0%{opacity:.5;transform:scale(1)}100%{opacity:0;transform:scale(3.2)}}@keyframes dvUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}'+
  '@media (prefers-reduced-motion:reduce){.dash-root *,.dash-root .card{animation:none!important;opacity:1!important;stroke-dashoffset:0!important;transform:none!important}.dv-pulse{display:none}}'+
  '#dvTip{--dv-1:#257de0;--dv-2:#f47230;--dv-3:#6a4ce2;position:fixed;z-index:9999;pointer-events:none;background:color-mix(in srgb,var(--card) 92%,transparent);backdrop-filter:blur(8px);color:var(--ink);border:1px solid var(--line);border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.16);padding:9px 12px;font-size:12.5px;display:none;min-width:180px;transition:left .08s,top .08s}#dvTip b{display:block;margin-bottom:5px}#dvTip .r{display:flex;justify-content:space-between;gap:16px;line-height:1.7}#dvTip .r i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px}</style>'}
if(!window._dvTip2){window._dvTip2=1;var lastSvg=null;document.addEventListener('mousemove',function(e){var t=document.getElementById('dvTip');if(!t){t=document.createElement('div');t.id='dvTip';document.body.appendChild(t)}
  var el=e.target&&e.target.closest&&e.target.closest('.dash-root [data-tip]');
  var clr=function(){if(lastSvg){lastSvg.classList.remove('dv-hl');lastSvg.querySelectorAll('.on').forEach(function(x){x.classList.remove('on')});lastSvg=null}};
  if(!el){t.style.display='none';clr();return}
  var sv=el.closest('svg'),m=el.getAttribute('data-m');if(sv!==lastSvg||!sv.querySelector('.on[data-m="'+m+'"]')){clr();if(sv&&m!=null){sv.classList.add('dv-hl');sv.querySelectorAll('[data-m="'+m+'"]').forEach(function(x){if(x!==el)x.classList.add('on')});lastSvg=sv}}
  var p=el.getAttribute('data-tip').split('|'),cols={'เงินเข้า':'var(--dv-1)','เงินออก':'var(--dv-2)','สะสมถึงเดือนนี้':'var(--dv-3)','ชำระหนี้สิน':'#6a4ce2','กรมศุลกากร':'#0e9f8c','สินทรัพย์ / เงินมัดจำ':'#c98a10'},h='<b>'+esc(p[0])+'</b>';
  for(var i=1;i<p.length;i+=2)h+='<div class="r"><span class="muted">'+(cols[p[i]]?'<i style="background:'+cols[p[i]]+'"></i>':'')+esc(p[i])+'</span><span style="font-weight:600">'+esc(p[i+1]||'')+'</span></div>';
  t.innerHTML=h;t.style.display='block';var w=t.offsetWidth,hh=t.offsetHeight,x=e.clientX+16,y=e.clientY+16;if(x+w>innerWidth-8)x=e.clientX-w-16;if(y+hh>innerHeight-8)y=e.clientY-hh-16;t.style.left=x+'px';t.style.top=y+'px'},{passive:true})}
window.incDash=function(year){
  var d=dashData(year),tin=sum(d.cin),tout=sum(d.cout),net=tin-tout,nm=d.cin.map(function(v,i){return v-d.cout[i]}),cm=[],cc=0;nm.forEach(function(v){cc+=v;cm.push(cc)});
  var kp=function(ic,col,l,v,s,sp,i,vc){return '<div class="card kpi dv-kc" style="--kc:'+col+';--cd:'+(i*70)+'ms"><div class="dv-ic">'+ic+'</div><div class="l">'+l+'</div><div class="v"'+(vc?' style="color:'+vc+'"':'')+'>'+v+'</div><div class="small muted" style="margin-top:2px">'+s+'</div>'+(sp||'')+'</div>'};
  var h=dashCss()+'<div class="dash-root"><div class="dv-k">'+kp('↓','var(--dv-1)','เงินเข้า ปี '+year,'฿'+money0(tin),'รับชำระจริงตาม Invoice',spark(d.cin,'var(--dv-1)'),0)+kp('↑','var(--dv-2)','เงินออก ปี '+year,'฿'+money0(tout),'จ่ายจริงจากการดำเนินงาน (PO/PX + ค่าใช้จ่าย)',spark(d.cout,'var(--dv-2)'),1)+
    kp(net<0?'▼':'▲','var(--dv-3)','เงินสดสุทธิ',sgn(net),net<0?'จ่ายมากกว่ารับ':'รับมากกว่าจ่าย',spark(cm,'var(--dv-3)'),2,net<0?'var(--bad)':'var(--ok)')+kp('⏳','#64748b','ค้างรับ (Invoice N)','฿'+money0(d.recv),'วางบิลปี '+year+' ยังไม่ได้รับ','',3)+kp('🧾','#64748b','ค้างจ่าย (PO/PX)','฿'+money0(d.pay),'PO/PX ปี '+year+' ยังจ่ายไม่ครบ','',4)+'</div>';
  h+='<div class="dv-g">';
  h+='<div class="card section" style="--cd:250ms"><div class="row" style="align-items:center;gap:10px;margin-bottom:6px"><h3 style="margin:0">เงินเข้า – เงินออก รายเดือน · ปี '+year+'</h3><span class="sp"></span><span class="dv-leg"><span><i style="background:var(--dv-1)"></i>เงินเข้า</span><span><i style="background:var(--dv-2)"></i>เงินออก</span><span><i style="background:var(--ink);height:2px;width:14px;vertical-align:3px;border-radius:1px"></i>สุทธิ</span></span><button class="btn sm" onclick="SUB.dvt=!SUB.dvt;render()">'+(SUB.dvt?'ดูเป็นกราฟ':'ดูเป็นตาราง')+'</button></div><div class="small muted" style="margin:-2px 0 6px">ตามวันที่รับ/จ่ายเงินจริง · ชี้ที่เดือนเพื่อดูตัวเลข</div>';
  if(SUB.dvt){var cum=0;h+='<div class="tbl-wrap"><table class="pj-t" style="width:100%"><thead><tr><th>เดือน</th><th class="num">เงินเข้า</th><th class="num">เงินออก</th><th class="num">สุทธิ</th><th class="num">สะสม</th><th class="num">วางบิล (หลัง C/N, Ex VAT)</th></tr></thead><tbody>'+
    d.cin.map(function(v,i){var n2=v-d.cout[i];cum+=n2;return '<tr><td>'+MTH[i]+'</td><td class="num">'+money(v)+'</td><td class="num">'+money(d.cout[i])+'</td><td class="num" style="color:'+(n2<0?'var(--bad)':'inherit')+'">'+money(n2)+'</td><td class="num" style="color:'+(cum<0?'var(--bad)':'inherit')+'">'+money(cum)+'</td><td class="num">'+money(d.bill[i])+'</td></tr>'}).join('')+
    '<tr style="font-weight:700"><td>รวม</td><td class="num">'+money(tin)+'</td><td class="num">'+money(tout)+'</td><td class="num">'+money(net)+'</td><td></td><td class="num">'+money(sum(d.bill))+'</td></tr></tbody></table></div></div>'}
  else h+=chartInOut(d,year)+'</div>';
  h+='<div class="card section" style="--cd:350ms"><h3 style="margin:0 0 2px">เงินสดสุทธิสะสม · ปี '+year+'</h3><div class="small muted" style="margin-bottom:6px">เงินเข้า − เงินออก สะสมตั้งแต่ ม.ค. · ต่ำกว่าเส้น 0 = จ่ายมากกว่ารับ</div>'+chartCum(d,year)+'</div></div>';
  h+='<div class="dv-g"><div class="card section" style="--cd:450ms"><h3 style="margin:0 0 2px">ลูกค้า 10 อันดับ (ยอดวางบิล)</h3><div class="small muted" style="margin-bottom:6px">Invoice ปี '+year+' หลัง C/N, Ex VAT</div>'+chartTop(d.cu,'var(--dv-1)','dvg4','ยอดวางบิล')+'</div>'+
    '<div class="card section" style="--cd:520ms"><h3 style="margin:0 0 2px">ผู้ขาย 10 อันดับ (ยอด PO/PX)</h3><div class="small muted" style="margin-bottom:6px">PO/PX ปี '+year+'</div>'+chartTop(d.su,'var(--dv-2)','dvg5','ยอด PO/PX')+'</div></div></div>';
  h=h.replace(/<\/div>\s*$/,chartOth(d,year)+'</div>');
  return h.replace(/class="dv-pt" data-m="(\d+)"/g,function(m0,i){return 'class="dv-pt" data-m="'+i+'" style="--i:'+i+'"'});
};
})();
