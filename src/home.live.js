/* Push Media Center · หน้าแรกแบบกราฟ (ตามแบบ Figma "01-001 หน้าแรก") ข้อมูลจริง · ใช้เมื่อล็อกอินจริง (ME) · โหมดทดลองใช้หน้าเดิม
 * กราฟคำขอเบิก: จาก S.reqs (โหลดโดย req.live.js) · ผู้เห็นทุกใบ = ทั้งบริษัท · คนอื่น = ของตัวเอง
 * กราฟรายรับ-รายจ่าย / การเก็บเงิน: GET /app/income/home (สิทธิ์ inc_view) · ยอดก่อน VAT · ไม่เก็บข้อมูลลงเครื่อง */
(function(){
var F=null,fAt=0,fSeq=0,fErr='',oldHome=VIEWS.home,oldFb=window.fbHome;
window.fbHome=function(x){if(!ME&&oldFb)oldFb(x)};
function finOk(){return can('inc_view')||can('perm_admin')}
function loadFin(){if(!finOk()||Date.now()-fAt<600000)return;var n=++fSeq,who=ME;fAt=Date.now();
  apiCall('/app/income/home').then(function(j){if(n!==fSeq||ME!==who)return;F=j;fErr='';window.pmFin=ME;if(VIEW==='home')render()})
  .catch(function(e){if(n!==fSeq||ME!==who)return;fErr=(e&&e.message)||'โหลดไม่สำเร็จ';window.pmFin=ME;fAt=0;if(VIEW==='home')render()})}
var lo=logout;logout=function(){F=null;fAt=0;fSeq++;return lo.apply(this,arguments)};
function cv(k,d){return getComputedStyle(document.documentElement).getPropertyValue(k).trim()||d}
function C(){return {a:cv('--c1','#1877DB'),b:cv('--c2','#2FBF8F'),c:cv('--c3','#F29D38'),grid:DK()?'rgba(255,255,255,.08)':'#EDEEF2',ax:DK()?'#98ABBE':'#9F9F9F',ink:DK()?'#EBF2F8':'#2B323A',mut:DK()?'#9DAEC0':'#878787',track:DK()?'rgba(255,255,255,.1)':'#ECEFF2'}}
function DK(){return document.documentElement.classList.contains('pm-dark')}
var TH_M=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
function n0(v){return Math.round(v).toLocaleString('en-US')}
function short(v){var a=Math.abs(v);return a>=1e6?(v/1e6).toFixed(a>=1e7?0:1)+'M':a>=1e3?(v/1e3).toFixed(a>=1e4?0:1)+'K':n0(v)}
function nice(m){if(m<=0)return 4;var q=m/4,p=Math.pow(10,Math.floor(Math.log10(q))),s=[1,2,2.5,5,10].find(function(x){return x*p>=q});return s*p*4}
var T='font-family="Sarabun,Prompt,sans-serif"';
function card(t,s,body,leg,cls){return '<div class="card hl '+(cls||'')+'"><div class="hl-h"><div><div class="hl-t">'+t+'</div>'+(s?'<div class="hl-s">'+s+'</div>':'')+'</div>'+(leg||'')+'</div>'+body+'</div>'}
function leg(it){return '<div class="hl-l">'+it.map(function(x){return '<span><i style="background:'+x[0]+'"></i>'+esc(x[1])+'</span>'}).join('')+'</div>'}
function empty(t){return '<div class="hl-e">'+esc(t||'ยังไม่มีข้อมูล')+'</div>'}
function axis(W,pl,pt,ih,mx,fmt){var c=C(),s='';for(var k=0;k<=4;k++){var y=pt+ih-ih*k/4;s+='<rect x="'+pl+'" y="'+y+'" width="'+(W-pl-8)+'" height="1" fill="'+c.grid+'"/><text x="'+(pl-8)+'" y="'+(y+4)+'" text-anchor="end" '+T+' font-size="11" fill="'+c.ax+'">'+fmt(mx*k/4)+'</text>'}return s}
function stacked(cats,ser){var c=C(),W=isMobile()?380:700,H=240,pl=48,pb=26,pt=26,ih=H-pb-pt,iw=W-pl-8,tot=cats.map(function(_,i){return ser.reduce(function(a,x){return a+x.v[i]},0)}),mx=nice(Math.max.apply(null,tot));
  var s='<svg viewBox="0 0 '+W+' '+H+'" class="hl-svg">'+axis(W,pl,pt,ih,mx,short),bw=Math.min(14,iw/cats.length*.22),uid='hs'+Math.random().toString(36).slice(2,7);
  cats.forEach(function(m,i){var cx=pl+iw*(i+.5)/cats.length,y=pt+ih,x0=cx-bw/2,th=ih*tot[i]/mx;
    s+='<rect x="'+x0+'" y="'+pt+'" width="'+bw+'" height="'+ih+'" rx="'+bw/2+'" fill="'+c.track+'"/>';
    if(th>.5)s+='<clipPath id="'+uid+i+'"><rect x="'+x0+'" y="'+(pt+ih-th)+'" width="'+bw+'" height="'+th+'" rx="'+Math.min(bw/2,th/2)+'"/></clipPath><g clip-path="url(#'+uid+i+')"><g class="br" style="animation-delay:'+(i*70)+'ms">';
    var k=0;ser.forEach(function(x){var h=ih*x.v[i]/mx;if(h>0){y-=h;s+='<rect x="'+x0+'" y="'+y+'" width="'+bw+'" height="'+(k?Math.max(0,h-1.5):h)+'" fill="'+x.c+'"><title>'+esc(x.l)+' '+m+': ฿'+n0(x.v[i])+'</title></rect>';k++}});
    if(th>.5)s+='</g></g>';
    if(tot[i])s+='<text class="fi" style="animation-delay:'+(300+i*70)+'ms" x="'+cx+'" y="'+(y-6)+'" text-anchor="middle" '+T+' font-size="11.5" font-weight="600" fill="'+c.ink+'">'+short(tot[i])+'</text>';
    s+='<text x="'+cx+'" y="'+(H-6)+'" text-anchor="middle" '+T+' font-size="11.5" fill="'+c.ax+'">'+m+'</text>'});
  return s+'</svg>'}
function donut(parts,mid,sub){var c=C(),tot=parts.reduce(function(a,x){return a+x.v},0),R=62,r=42,cx=80,cy=80,a0=-Math.PI/2,s='<svg viewBox="0 0 160 160" class="hl-donut">';
  if(!tot)s+='<circle cx="80" cy="80" r="'+((R+r)/2)+'" fill="none" stroke="'+c.track+'" stroke-width="'+(R-r)+'"/>';
  parts.filter(function(x){return x.v}).forEach(function(x){var a1=a0+2*Math.PI*x.v/tot;if(x.v===tot)a1-=1e-4;var L=a1-a0>Math.PI?1:0,p=function(a,q){return (cx+q*Math.cos(a)).toFixed(2)+' '+(cy+q*Math.sin(a)).toFixed(2)};
    s+='<path class="dn" d="M'+p(a0,R)+'A'+R+' '+R+' 0 '+L+' 1 '+p(a1,R)+'L'+p(a1,r)+'A'+r+' '+r+' 0 '+L+' 0 '+p(a0,r)+'Z" fill="'+x.c+'"><title>'+esc(x.l)+': '+x.v+'</title></path>';a0=a1});
  s+='<text x="80" y="82" text-anchor="middle" font-family="Prompt" font-size="24" font-weight="600" fill="'+c.ink+'">'+mid+'</text><text x="80" y="101" text-anchor="middle" '+T+' font-size="11" fill="'+c.mut+'">'+sub+'</text></svg>';
  return '<div class="hl-dw">'+s+'<div class="hl-dl">'+parts.map(function(x){return '<div><i style="background:'+x.c+'"></i><span>'+esc(x.l)+'</span><b>'+x.v+'</b></div>'}).join('')+'</div></div>'}
function lines(cats,ser,upto){var c=C(),W=isMobile()?380:700,H=240,pl=48,pb=26,pt=22,ih=H-pb-pt,iw=W-pl-(W<500?42:30),all=[];ser.forEach(function(x){all=all.concat(x.v.slice(0,upto))});var mx=nice(Math.max.apply(null,all.concat([1])));
  var s='<svg viewBox="0 0 '+W+' '+H+'" class="hl-svg">'+axis(W,pl,pt,ih,mx,short),X=function(i){return pl+iw*i/(cats.length-1)},Y=function(v){return pt+ih-ih*Math.max(0,v)/mx};
  ser.forEach(function(x){var pts=x.v.slice(0,upto).map(function(v,i){return X(i).toFixed(1)+','+Y(v).toFixed(1)});s+='<polyline class="ln" pathLength="1" points="'+pts.join(' ')+'" fill="none" stroke="'+x.c+'" stroke-width="2.5" stroke-linejoin="round"/>';
    x.v.slice(0,upto).forEach(function(v,i){s+='<circle class="fi" style="animation-delay:'+(200+i*60)+'ms" cx="'+X(i)+'" cy="'+Y(v)+'" r="'+(i===upto-1?4.5:3)+'" fill="'+(i===upto-1?x.c:'#fff')+'" stroke="'+x.c+'" stroke-width="2"><title>'+esc(x.l)+' '+cats[i]+': ฿'+n0(v)+'</title></circle>'});
    var lv=x.v[upto-1];s+='<text x="'+(X(upto-1)+8)+'" y="'+(Y(lv)+4)+'" '+T+' font-size="11.5" font-weight="600" fill="'+c.ink+'">'+short(lv)+'</text>'});
  cats.forEach(function(m,i){s+='<text x="'+X(i)+'" y="'+(H-6)+'" text-anchor="middle" '+T+' font-size="11.5" fill="'+c.ax+'">'+m+'</text>'});return s+'</svg>'}
function gauge(p,big,sub){var c=C(),cx=170,cy=150,R=118,sw=20,P=Math.max(0,Math.min(1,p)),pt=function(a){return (cx+R*Math.cos(Math.PI*(1-a))).toFixed(1)+' '+(cy-R*Math.sin(Math.PI*(1-a))).toFixed(1)};
  return '<svg viewBox="0 0 340 200" class="hl-g"><path d="M'+pt(0)+'A'+R+' '+R+' 0 0 1 '+pt(1)+'" fill="none" stroke="'+c.track+'" stroke-width="'+sw+'" stroke-linecap="round"/>'+(P>0?'<path class="ga" pathLength="1" d="M'+pt(0)+'A'+R+' '+R+' 0 0 1 '+pt(P)+'" fill="none" stroke="'+c.a+'" stroke-width="'+sw+'" stroke-linecap="round"/>':'')+
    '<text x="'+cx+'" y="'+(cy-12)+'" text-anchor="middle" font-family="Prompt" font-size="30" font-weight="600" fill="'+c.ink+'">'+big+'</text><text x="'+cx+'" y="'+(cy+12)+'" text-anchor="middle" '+T+' font-size="12.5" fill="'+c.mut+'">'+esc(sub)+'</text></svg>'}
function hbars(it,unit){var mx=Math.max.apply(null,it.map(function(x){return x.v}).concat([1]));return '<div class="hl-hb">'+it.map(function(x){return '<div'+(x.go?' class="go" onclick="'+x.go+'"':'')+'><span>'+esc(x.l)+'</span><em><i class="hb" style="width:'+(x.v?Math.max(3,100*x.v/mx):0)+'%;background:'+(x.c||C().a)+'"></i></em><b>'+n0(x.v)+unit+'</b></div>'}).join('')+'</div>'}
// การ์ดตัวเลข: ไอคอน + บรรทัดแนวโน้ม
function kpiX(l,v,link,ic,tone,foot){return '<div class="card kpi kx t-'+tone+'"'+(link?' style="cursor:pointer" onclick="go(\''+link+'\')"':'')+'><span class="kx-ic">'+(window.pmIcon?pmIcon(ic):'')+'</span><div class="kx-b"><div class="l">'+l+'</div><div class="v">'+v+'</div>'+(foot?'<div class="kx-f">'+foot+'</div>':'')+'</div></div>'}
function trend(now,prev,good){if(!prev&&!now)return '<span class="tr-0">เท่ากับเดือนก่อน</span>';if(!prev)return '<span class="tr-0">เดือนก่อนไม่มี</span>';
  var p=Math.round(100*(now-prev)/prev),d=p>0?1:p<0?-1:0,ok=d===0||!good?'0':d===good?'up':'dn';return '<span class="tr-'+ok+'">'+(d>0?'▲ ':d<0?'▼ ':'')+Math.abs(p)+'%</span> จากเดือนก่อน'}
function greet(){var h=new Date().getHours();return h>=5&&h<12?'สวัสดีตอนเช้า':h>=12&&h<17?'สวัสดีตอนบ่าย':h>=17&&h<21?'สวัสดีตอนเย็น':'สวัสดี'}
function thDate(){try{return new Date().toLocaleDateString('th-TH',{weekday:'long',day:'numeric',month:'short',year:'numeric'})}catch(e){return todayStr()}}
function ym(d){return String(d||'').slice(0,7)}
function addM(y,m,k){var t=new Date(Date.UTC(y,m-1+k,1));return t.toISOString().slice(0,7)}
function advAge(r,td){var e=r.endDate||String(r.created||'').slice(0,10);if(!e)return 0;var due=new Date(Date.parse(e)+7*864e5);return Math.floor((Date.parse(td)-due)/864e5)}

VIEWS.home=function(){
  if(!ME)return oldHome();
  loadFin();
  var u=ROLES[ROLE],c=C(),td=todayStr(),y=+td.slice(0,4),mo=+td.slice(5,7),all=reqSeeAll(),n=me();
  var R=coReqs().filter(function(r){return r.live&&(all?true:r.by===n)}),mine=coReqs().filter(function(r){return r.by===n});
  var inbox=myInbox(),pend=coReqs().filter(function(r){return r.status==='pending'}),myP=mine.filter(function(r){return r.status==='pending'||r.status==='returned'});
  var advL=R.filter(function(r){var s=advClrState(r);return s&&/ค้างเคลียร์/.test(s[1])}),advAmt=advL.reduce(function(a,r){return a+total(r)},0);
  var h='<h1 class="hl-hi">'+greet()+' คุณ'+esc(u.nick)+'</h1><p class="muted">'+esc(u.pos)+(u.dept?' · '+esc(u.dept):'')+' · '+esc(thDate())+'</p>';
  var cm=td.slice(0,7),pm=addM(y,mo,-1),inM=function(m){return R.filter(function(r){return ym(r.created)===m&&r.status!=='cancelled'})},sumOf=function(a){return a.reduce(function(p,r){return p+total(r)},0)};
  var oldest=inbox.reduce(function(a,r){var d=Math.floor((Date.parse(td)-Date.parse(String(r.created||'').slice(0,10)))/864e5);return isNaN(d)?a:Math.max(a,d)},0);
  var fIn=inbox.length?'เรื่องที่รอนานสุด '+oldest+' วัน':'ไม่มีงานรอคุณ';
  var fCnt='ยื่นเดือนนี้ '+inM(cm).length+' ใบ · '+trend(inM(cm).length,inM(pm).length,0);
  var fAmt='ยอดเบิกเดือนนี้ '+trend(sumOf(inM(cm)),sumOf(inM(pm)),-1);
  var lateN=advL.filter(function(r){return advAge(r,td)>0}).length,fAdv=lateN?'<span class="tr-dn">เลยกำหนด '+lateN+' ใบ</span>':'<span class="tr-up">ยังไม่มีใบเลยกำหนด</span>';
  h+='<div class="cards">'+kpiX('รอคุณอนุมัติ',inbox.length+' เรื่อง','inbox','inbox','v',fIn)+
    (all?kpiX('คำขอรออนุมัติทั้งบริษัท',pend.length+' เรื่อง','','clip','b',fCnt)+kpiX('ยอดเงินรออนุมัติ','฿'+money0(sumOf(pend)),'','wallet','g',fAmt)+kpiX('เงินยืมค้างเคลียร์',advL.length+' ใบ · ฿'+money0(advAmt),'','alarm','o',fAdv)
    :kpiX('คำขอของฉันที่ยังไม่จบ',myP.length+' เรื่อง','pc','clip','b',fCnt)+kpiX('ยอดที่ฉันขอ รออนุมัติ','฿'+money0(sumOf(myP)),'','wallet','g',fAmt)+kpiX('เงินยืมค้างเคลียร์',advL.length+' ใบ · ฿'+money0(advAmt),'','alarm','o',fAdv))+'</div>';
  // งานจริงของฉัน
  var ret=mine.filter(function(r){return r.status==='returned'}),late=advL.filter(function(r){return advAge(r,td)>0}),tk=[];
  if(inbox.length)tk.push(['📥','รอคุณอนุมัติ',inbox.length+' เรื่อง','go(\'inbox\')','bad']);
  if(ret.length)tk.push(['↩️','คำขอของฉันถูกส่งกลับให้แก้',ret.length+' เรื่อง · '+ret.slice(0,3).map(function(r){return r.id}).join(', '),'showReq(\''+ret[0].id+'\')','bad']);
  if(late.length)tk.push(['⏰',all?'เงินยืมเลยกำหนดเคลียร์':'เงินยืมของฉันเลยกำหนดเคลียร์',late.length+' ใบ · ฿'+money0(late.reduce(function(a,r){return a+total(r)},0)),'showReq(\''+late[0].id+'\')','warn']);
  if(F&&F.overdue&&F.overdue.n)tk.push(['💰','ลูกหนี้เกินกำหนดชำระ (Invoice)',F.overdue.n+' ใบ · ฿'+n0(F.overdue.amt),'go(\'income\')','warn']);
  h+='<h2>งานของคุณวันนี้</h2>'+(tk.length?'<div class="card hl-tk">'+tk.map(function(t){return '<div onclick="'+t[3]+'"><span class="ic">'+t[0]+'</span><div><b>'+esc(t[1])+'</b><div class="small '+t[4]+'">'+esc(t[2])+'</div></div><span class="ar">›</span></div>'}).join('')+'</div>':'<div class="card hl-none">✅ ไม่มีงานค้าง</div>');
  // กราฟ
  var M6=[];for(var k=-5;k<=0;k++)M6.push(addM(y,mo,k));
  var live=R.filter(function(r){return r.status!=='rejected'&&r.status!=='cancelled'});
  var ser=[['pc','Petty Cash',c.a],['adv','เงินยืมหน้างาน',c.b],['clr','ใบเคลียร์เงิน',c.c]].map(function(t){return {l:t[1],c:t[2],v:M6.map(function(m){return live.filter(function(r){return KINDS[r.kind].t===t[0]&&ym(r.created)===m}).reduce(function(a,r){return a+total(r)},0)})}});
  var cats=M6.map(function(m){return TH_M[+m.slice(5)-1]}),sum6=ser.reduce(function(a,x){return a+x.v.reduce(function(p,q){return p+q},0)},0);
  var thisM=all?R.filter(function(r){return ym(r.created)===td.slice(0,7)}):R;
  var st=[['รอหัวหน้า','#F29D38',function(r){return r.status==='pending'&&r.step===0}],['รอการเงิน','#2F6BFF',function(r){return r.status==='pending'&&r.step===1}],['รอผู้บริหาร','#D9468A',function(r){return r.status==='pending'&&r.step===2}],
    ['อนุมัติครบ',c.b,function(r){return r.status==='approved'}],['ส่งกลับ / ไม่อนุมัติ','#C0392B',function(r){return r.status==='returned'||r.status==='rejected'}]].map(function(s){return {l:s[0],c:s[1],v:thisM.filter(s[2]).length}});
  var nSt=st.reduce(function(a,x){return a+x.v},0);
  var g='<div class="hl-grid">';
  g+=card(all?'ยอดเบิกรายเดือน แยกประเภท':'ยอดที่ฉันเบิก รายเดือน',cats[0]+'–'+cats[5]+' · บาท · ไม่รวมใบที่ไม่อนุมัติ',sum6?stacked(cats,ser):empty('ยังไม่มีคำขอใน 6 เดือนนี้'),leg(ser.map(function(x){return [x.c,x.l]})),'w4');
  g+=card(all?'คำขอเดือนนี้ ตามสถานะ':'คำขอของฉัน ตามสถานะ',all?TH_M[mo-1]+' '+(y+543)+' · '+nSt+' ใบ':'ทั้งหมด '+nSt+' ใบ',donut(st,nSt,'ใบ'),'','w2');
  if(finOk()){
    if(F){var mi=F.year===y?mo:12,M12=TH_M,inc=F.months.map(function(x){return x.inc}),exp=F.months.map(function(x){return x.exp}),ti=inc.slice(0,mi).reduce(function(a,b){return a+b},0),te=exp.slice(0,mi).reduce(function(a,b){return a+b},0);
      g+=card('รายรับ – รายจ่าย รายเดือน','ปี '+(F.year+543)+' · ก่อน VAT · จาก PEAK · รวมรับ ฿'+short(ti)+' / จ่าย ฿'+short(te),!(ti||te)?empty('ยังไม่มีเอกสารใน PEAK ปีนี้'):lines(M12,[{l:'รายรับ',c:c.a,v:inc},{l:'รายจ่าย',c:c.b,v:exp}],mi),leg([[c.a,'รายรับ'],[c.b,'รายจ่าย']]),'w4 go" onclick="go(\'income\')');
      var p=F.inv.total?F.inv.paid/F.inv.total:0;
      g+=card('เก็บเงินจาก Invoice ปี '+(F.year+543),F.inv.nPaid+' จาก '+F.inv.n+' ใบ ชำระครบแล้ว',!F.inv.n?empty('ยังไม่มี Invoice ปีนี้'):gauge(p,Math.round(p*100)+'%','฿'+short(F.inv.paid)+' จาก ฿'+short(F.inv.total))+(F.overdue.n?'<div class="hl-note warn">ค้างเกินกำหนด '+F.overdue.n+' ใบ · ฿'+n0(F.overdue.amt)+'</div>':''),'','w2');
    }else g+=card('รายรับ – รายจ่าย รายเดือน','จาก PEAK',empty(fErr?'โหลดไม่สำเร็จ: '+fErr:'กำลังโหลด…'),'','w6');
  }
  var bk=[['ยังไม่ถึงกำหนด','#2E7D4F',function(a){return a<=0}],['เกิน 1–7 วัน','#F29D38',function(a){return a>0&&a<=7}],['เกิน 8–14 วัน','#D9822B',function(a){return a>7&&a<=14}],['เกิน 15 วันขึ้นไป','#C0392B',function(a){return a>14}]];
  var ad=bk.map(function(b){return {l:b[0],c:b[1],v:advL.filter(function(r){return b[2](advAge(r,td))}).length}});
  var pj={};live.filter(function(r){return ym(r.created)===td.slice(0,7)}).forEach(function(r){(r.items||[]).forEach(function(i){var k=i.project||i.pno||'ไม่ระบุ';pj[k]=(pj[k]||0)+Number(i.amount||0)})});
  var pjL=Object.keys(pj).map(function(k){return {l:k,v:pj[k]}}).sort(function(a,b){return b.v-a.v}).slice(0,6);
  g+=card(all?'เงินยืมค้างเคลียร์ ตามอายุ':'เงินยืมของฉันที่ค้างเคลียร์',advL.length+' ใบ · ฿'+money0(advAmt)+' · กำหนดเคลียร์ = 7 วันหลังจบงาน',advL.length?hbars(ad,' ใบ'):empty('ไม่มีเงินยืมค้างเคลียร์'),'','w3');
  g+=card('ยอดเบิกเดือนนี้ ตามโปรเจกต์',TH_M[mo-1]+' '+(y+543)+' · บาท · 6 อันดับแรก',pjL.length?hbars(pjL,''):empty('ยังไม่มีคำขอเดือนนี้'),'','w3');
  h+='<h2>ภาพรวม</h2>'+g+'</div>';
  h+='<h2>รายการล่าสุด'+(all?'':' <span class="small muted" style="font-weight:400">ของฉัน / ที่ฉันอนุมัติ / ลูกทีม</span>')+'</h2>'+reqTable(coReqs().filter(reqVis).sort(function(a,b){return b.created<a.created?-1:1}).slice(0,6),true);
  return h;
};
var bn=document.querySelector('.banner'),r0=render;render=function(){r0();if(ME&&bn&&VIEW==='home')bn.textContent='✅ ข้อมูลจริง'+((S.reqs||[]).some(function(r){return r.live&&/^TEST-/.test(r.id)})?' · คำขอเบิกยังเป็นช่วงทดสอบ':'')};
if(!document.getElementById('hlSt')){var st=document.createElement('style');st.id='hlSt';st.textContent=
 '.hl-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:18px;margin-bottom:26px}.hl{padding:18px 20px!important;min-width:0}.hl.w2{grid-column:span 2}.hl.w3{grid-column:span 3}.hl.w4{grid-column:span 4}.hl.w6{grid-column:span 6}.hl.go{cursor:pointer}'+
 '.hl-h{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:12px}.hl-t{font:600 15px Prompt,sans-serif;color:var(--ink)}.hl-s{font-size:12px;color:var(--muted);margin-top:2px}'+
 '.hl-l{display:flex;gap:12px;font-size:12px;color:#525256;flex-wrap:wrap;justify-content:flex-end}.hl-l i,.hl-dl i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}'+
 '.hl-svg{width:100%;height:auto;display:block}.hl-dw{display:flex;align-items:center;gap:18px;flex-wrap:wrap}.hl-donut{width:150px;height:150px;flex:none}.hl-dl{flex:1;min-width:150px;font-size:12.5px}.hl-dl div{display:flex;align-items:center;padding:4px 0}.hl-dl span{flex:1;color:#525256}.hl-dl b{font-weight:600}'+
 '.hl-g{width:100%;max-width:340px;display:block;margin:0 auto}.hl-note{text-align:center;font-size:12.5px;margin-top:4px}.hl-note.warn,.hl-tk .warn{color:#B7791F}.hl-tk .bad{color:#C0392B}'+
 '.hl-hb>div{display:grid;grid-template-columns:minmax(90px,38%) 1fr auto;gap:10px;align-items:center;padding:6px 0;font-size:13px}.hl-hb span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hl-hb em{background:#ECEFF2;border-radius:99px;height:8px;overflow:hidden}.hl-hb em i{display:block;height:100%;border-radius:99px}.hl-hb b{font-weight:600;min-width:60px;text-align:right}'+
 '.hl-e{color:var(--muted);text-align:center;padding:46px 10px;font-size:13.5px}.hl-tk{padding:0!important;margin-bottom:24px;overflow:hidden}.hl-tk>div{display:flex;align-items:center;gap:14px;padding:12px 18px;border-bottom:1px solid var(--line);cursor:pointer}.hl-tk>div:last-child{border-bottom:0}.hl-tk>div:hover{background:var(--head)}.hl-tk .ic{font-size:20px}.hl-tk>div>div{flex:1}.hl-tk .ar{color:var(--muted);font-size:20px}.hl-none{padding:14px 18px!important;margin-bottom:24px;color:#2E7D4F}'+
 '@media (max-width:1100px){.hl-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.hl.w2,.hl.w3{grid-column:span 1}.hl.w4,.hl.w6{grid-column:span 2}}@media (max-width:700px){.hl-grid{grid-template-columns:1fr}.hl.w2,.hl.w3,.hl.w4,.hl.w6{grid-column:span 1}}';
 document.head.appendChild(st)}
})();
