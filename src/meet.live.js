/* Push Media Center · Project Tracklist › ประชุมวางบิล (Worker /app/tl/meet* · /app/tl/comment*)
 * ไล่ถามทีละโปรเจกต์: แท็บ Team (ช่อง TEAM ใน Target เช่น LED-A) → เลขโปรเจกต์ (PM…) มากไปน้อย · กดเดือน = แก้แผนใน Target วางบิล (ตาราง tl_rows ที่เดียวกัน)
 * งวดที่ถึงเดือนแล้ว (รวมเดือนนี้) แล้วเลื่อนออก = หลุดแผน ต้องมีเหตุผล · กติกาเดียวกับ applyOps ใน Worker (src/app/tlmeet.js) */
(function(){
var M=null,A={},CC={},NT={},D={},pend=0,msg='',err='',busy=0,team='',cur='',kd='pm',scope='need',qs='',allS=false,rep=null,trd=null,TK={},PK=null,pkAt=0,pkP=0,WHO=null;
var WHY=['งานหน้างานไม่เสร็จ','รอลูกค้าเซ็นรับงาน','รอ PO / สัญญา','ของนำเข้าล่าช้า','ลูกค้าขอเลื่อน','เอกสารไม่ครบ'];
function E(s){return esc(s==null?'':String(s))}
function now(){return todayStr().slice(0,7)}
function ready(){var l=window.tlLive&&tlLive.get();return !!(l&&l.meet)}   // Worker รุ่นที่มี /app/tl/meet เท่านั้น
function K(x){return x._s+'|'+x._k}
function act(){return !!ME&&VIEW==='tracklist'&&!SUB.code&&tlCur()==='meet'}
function rows(){var l=window.tlLive&&tlLive.get();return l?l.rows:[]}
function idx(x,ym){return ymDiff(x.year+'-01',ym)}
function tok(s){var m=String(s||'').match(/^(P?)(\d+)$/);return m?{st:m[1]?'P':'Y',no:+m[2]}:null}
/* งวดของโปรเจกต์: ในแผน (P/Y) + งวดที่มียอดแต่ยังไม่ลงเดือน (รวมงวดที่ N แล้วยังไม่นัดใหม่) */
function items(x){var pl=x._a[19]||[],ins=x._a[21]||[],L=[],has={};
  pl.forEach(function(c,i){String(c||'').split(',').forEach(function(v){var t=tok(v);if(!t||!t.no)return;has[t.no]=1;L.push({id:'c'+i+'n'+t.no,no:t.no,i:i,tok:v,st:t.st,ym:tlTgYm(x.year,i),amt:+ins[t.no-1]||0})})});
  ins.forEach(function(v,k){if(+v>0&&!has[k+1])L.push({id:'u'+(k+1),no:k+1,i:null,st:'',ym:'',amt:+v})});
  ((D[K(x)]||{}).add||[]).forEach(function(a){L.push({id:'u'+a.no,no:a.no,i:null,st:'',ym:'',amt:0,add:a.amt})});
  return L.sort(function(a,b){return a.no-b.no||(a.ym<b.ym?-1:1)})}
function ops(x){var d=D[K(x)]||(D[K(x)]={});return d.ops||(d.ops={})}
function eff(x,it){var o=((D[K(x)]||{}).ops||{})[it.id]||{},e={no:it.no,st:o.st||it.st,ym:o.ym||it.ym,amt:o.amt!=null?o.amt:it.add!=null?it.add:it.amt,why:o.why||''};
  e.miss=it.st==='P'&&it.ym<=now()&&e.st==='P'&&e.ym>it.ym;e.ch=e.st!==it.st||e.ym!==it.ym||e.amt!==it.amt;return e}
/* ทั้งหมด = วิธีกรองเดิมของบัญชี: Confirmed + Billing ไม่ใช่ Completed · ต้องถาม = ตัดงานที่ไม่มีอะไรให้ถาม (idle) ออก */
function closed(x){return /^\s*completed/i.test(x.bill||'')}
function idle(x){if(/^\s*(รวม|เป็นส่วนลด)/.test(x.bill||''))return /^\s*รวม/.test(x.bill)?'รวมกับงานหลัก':'เป็นส่วนลด';if(left(x).length)return '';return items(x).length?'วางบิลครบแล้ว':x.conf>0?'':'ไม่มียอด'}
function left(x){return items(x).filter(function(i){return i.st!=='Y'})}
function inQ(x){return !!x._a&&x.status==='Confirmed'&&!closed(x)||!!A[K(x)]||!!x._a&&!!TK[K(x)]}
function rank(x){if(idle(x))return 3;var L=left(x),n=now();if(L.some(function(i){return i.ym&&i.ym<n}))return 0;if(!L.length&&!items(x).length||L.some(function(i){return !i.ym}))return 1;return L.some(function(i){return i.ym===n})?2:3}
function sn(x){return tlSaleName(x.sale)||'-'}
/* ชื่อ Team = ค่าช่อง TEAM ใน Target วางบิล (ใช้ชื่อเดียวกับ pct ตั้งแต่ 2026-12-24) */
function tm(x){var p=String(x.pm||'').trim().replace(/\s+/g,' ');return p||'-'}
tlTeam=tm;   // หน้ารายการงานใช้ชื่อ Team ชุดเดียวกัน
function tn(t){return t==='-'?'ยังไม่ระบุ Team':t}
/* เลขโปรเจกต์มากไปน้อย · งาน MA (PM-MA…) ต่อท้าย */
function byNo(a,b){var A=a.x,B=b.x,m=(A.kind==='ma')-(B.kind==='ma');return m||B.code.localeCompare(A.code,'en',{numeric:true})}
var QC=null;
/* r 2.5 = แผนยังไม่ถึงรอบ แต่มีเรื่องค้างต้องตาม → ถามรอบนี้ด้วย */
function Q(){if(QC)return QC;QC=rows().filter(inQ).map(function(x){var k=K(x),r=A[k]?A[k]._r!=null?A[k]._r:0:rank(x);return {x:x,k:k,r:r===3&&TK[k]?2.5:r,s:tm(x)}}).sort(byNo);return QC}
function show(z){return scope==='all'||z.r<3||!!A[z.k]}
/* แยกงาน PM / PM-MA: แต่ละฝั่งมีแท็บ Team ของตัวเอง */
function kOf(x){return x.kind==='ma'||/MA$/.test(x.sheet||'')?'ma':'pm'}
function kn(k){return k==='ma'?'PM-MA':'PM'}
function QK(){return Q().filter(function(z){return kOf(z.x)===kd})}
function vis(z){return kOf(z.x)===kd&&z.s===team&&show(z)}
function done(z){return A[z.k]&&A[z.k].result==='ok'}
/* ตัวเลขบนแท็บ = เรียบร้อย (ไม่ต้องถาม + ถามแล้ว)/ทั้งหมด · เหมือนกันทั้งปุ่ม ต้องถาม และ ทั้งหมด (ผู้ใช้ 2026-12-24) */
function fin(z){return done(z)||!A[z.k]&&z.r>=3}
function finT(d,n){return ' title="'+'เรียบร้อย '+d+' งาน · เหลือต้องถาม '+(n-d)+' งาน"'}
/* ลำดับ Team: LED ก่อน ตามด้วยทีมอื่น · ไม่ระบุ Team ไว้ท้าย */
function tcmp(p,q){if(p===q)return 0;if(p==='-')return 1;if(q==='-')return -1;var a=/^LED/.test(p)?0:1,b=/^LED/.test(q)?0:1;return a-b||p.localeCompare(q,'en',{numeric:true})}
function teams(){var m={};QK().forEach(function(z){var s=m[z.s]||(m[z.s]={s:z.s,n:0,d:0});s.n++;if(fin(z))s.d++});return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return tcmp(a.s,b.s)})}
/* ตัวเลือก [ค่าที่บันทึก, ชื่อที่แสดง] */
function teamOpt(){var o={};TL_PM.forEach(function(t){if(t!=='N/A')o[t]=1});Q().forEach(function(z){if(z.s!=='-')o[z.s]=1});return Object.keys(o).sort(tcmp).map(function(k){return [k,k]})}
function find(k){return rows().find(function(x){return K(x)===k})}
function maxI(x){return tlTgYm(x.year,35)}
function canPut(x){return maxI(x)>=now()&&(x.year+'-01')<=ymAdd(now(),12)}
function clash(x,it,ym){var j=idx(x,ym);if(j<0||j>35)return 'ชีตปี '+x.year+' เก็บแผนได้ '+tlMl(x.year+'-01')+' ถึง '+tlMl(maxI(x));if(String((x._a[19]||[])[j]||'').split(',').indexOf('N'+it.no)>=0)return 'เดือนนี้บันทึกหลุดแผนของงวดนี้ไว้แล้ว';return ''}
/* งวดอื่นที่อยู่เดือนเดียวกัน (วางบิลเดือนเดียวกันได้) */
function same(x,it,ym){return ym?items(x).filter(function(o){return o.id!==it.id&&eff(x,o).ym===ym}).map(function(o){return o.no}):[]}
function need(x){var L=items(x),i,e;if(!L.length)return 'ยังไม่มีแผน เลือกวิธีแบ่งงวดก่อน หรือกดข้ามไว้ก่อน';
  for(i=0;i<L.length;i++){e=eff(x,L[i]);if(e.st==='Y'||!canPut(x))continue;if(!e.ym)return 'งวด '+e.no+' ยังไม่ได้เลือกเดือน';if(e.ym<now())return 'งวด '+e.no+' เลยเดือนแล้ว เลือกเดือนใหม่ หรือกดวางบิลแล้ว';if(e.miss&&!e.why)return 'งวด '+e.no+' หลุดแผน เลือกเหตุผลก่อน'}return ''}
/* ---- เทียบกับ PEAK: Invoice จริงรายโปรเจกต์ (ก่อน VAT หัก C/N) ----
 * ใช้กับทุกแท็บของ Project Tracklist (incData) · ยังโหลดไม่เสร็จ = ว่าง ไม่ใช้ข้อมูลตัวอย่าง */
var inc0=incData;incData=function(){return ME&&VIEW==='tracklist'?PK||{inv:[],cn:[]}:inc0()};
function loadPk(){if(pkP||Date.now()-pkAt<6e5)return;pkP=1;pkAt=Date.now();call('/app/tl/meet/peak').then(function(r){pkP=0;var c=function(v){return String(v==null?'':v).replace(/[<>"'&\\`]/g,'')},by={};
    var L=(r.inv||[]).map(function(a){var i={pno:c(a[0]),code:c(a[1]),date:c(a[2]),amount:+a[3]||0,cn:+a[4]||0,status:c(a[5]),remark:c(a[6]),cust:'',dueDate:c(a[2]),pays:[]};(by[i.pno]=by[i.pno]||[]).push(i);return i});PK={inv:L,cn:[],by:by};if(VIEW==='tracklist'&&free()&&!typing())redraw();else dirty=1})
  .catch(function(e){pkP=0;if(!e.gone)pkAt=Date.now()-54e4})}
function near(a,b){return Math.abs(a-b)<=Math.max(1,Math.abs(b)*.01)}
/* จับคู่: งวดที่วางบิลแล้วตัดใบของตัวเองออกก่อน → ใบที่เหลือเทียบกับงวดที่ยังไม่วางบิล (เลขงวดในหมายเหตุ หรือยอดต่างไม่เกิน 1%) */
function peakOf(x){var o={S:{},rest:[]};if(!PK||x.kind==='ma')return o;var R=(PK.by[x.code]||[]).filter(function(i){return invNet(i)>1}),L=items(x),U=[],cut=function(f){var j=R.findIndex(f);return j<0?null:R.splice(j,1)[0]};if(!R.length)return o;
  var no=function(i){var m=/งวด\s*(?:ที่)?\s*(\d+)/.exec(i.remark||'');return m?+m[1]:0};
  L.forEach(function(it){if(it.st!=='Y')return;if(!cut(function(i){return i.date.slice(0,7)===it.ym&&near(invNet(i),it.amt)})&&!cut(function(i){return near(invNet(i),it.amt)}))U.push(it.ym)});R=R.filter(function(i){return U.indexOf(i.date.slice(0,7))<0});
  L.forEach(function(it){if(it.st==='Y'||!(it.amt>0))return;var h=cut(function(i){return no(i)===it.no&&near(invNet(i),it.amt)})||cut(function(i){return (!no(i)||no(i)===it.no)&&near(invNet(i),it.amt)})||cut(function(i){return no(i)===it.no});if(h)o.S[it.id]=h});
  o.rest=R;return o}
function pkHit(x){return !!PK&&Object.keys(peakOf(x).S).length>0}
/* ---- โหลด ---- */
var TN=0;   // นับทุกครั้งที่ได้ผลใหม่ · ผลรีเฟรชที่ขอไว้ก่อนหน้านั้นถือว่าเก่า ให้ทิ้ง
function take(r){TN++;M=r;A={};CC={};(r.items||[]).forEach(function(i){A[i.sheet+'|'+i.key]=i});(r.comments||[]).forEach(function(c){CC[c[0]+'|'+c[1]]=c[2]});TK={};(r.tasks||[]).forEach(function(t){var k=t.sheet+'|'+t.key;(TK[k]=TK[k]||[]).push(t)});QC=null}
function setT(k,r){var x=find(k),L=r.comments.filter(isT).map(function(c){return Object.assign({sheet:x?x._s:'',key:x?x._k:'',code:x?x.code:''},c)});if(L.length)TK[k]=L;else delete TK[k];if(M)M.tasks=[].concat.apply([],Object.keys(TK).map(function(q){return TK[q]})).sort(function(a,b){return (a.due||'9')<(b.due||'9')?-1:1});QC=null}
function isT(c){return !!(c.owner||c.due)&&!c.done_at}
function d3(s){return +s.slice(8,10)+' '+tlMl(s.slice(0,7))}
function late(t){return !!t.due&&t.due<todayStr()}
function tkTx(c){return 'ตามต่อ'+(c.owner?' · '+c.owner:'')+(c.due?' · ครบกำหนด '+d3(c.due):'')+(!c.done_at&&late(c)?' (เลยกำหนด)':'')}
function fail(e){if(e.status===401){logout();$('authMsg').textContent='หมดเวลาใช้งาน กรุณาล็อกอินใหม่';return true}}
function txt(e){return e.status?e.message:'เชื่อมต่อระบบไม่ได้ ลองใหม่อีกครั้ง'}
function call(p,b){var who=ME;return apiCall(p,b?{method:'POST',body:b}:{}).then(function(r){if(ME!==who)throw {gone:1};return r},function(e){if(ME!==who||fail(e))throw {gone:1};throw e})}
function load(){if(pend)return;pend=1;msg='';loadPk();call('/app/tl/meet').then(function(r){pend=0;take(r);draw()}).catch(function(e){pend=0;if(e.gone)return;msg=txt(e);draw()})}
function loadN(x){var k=K(x);if(NT[k])return;NT[k]={wait:1};call('/app/tl/comment?sheet='+encodeURIComponent(x._s)+'&key='+encodeURIComponent(x._k)).then(function(r){NT[k]=r;drawN(k)}).catch(function(e){if(e.gone)return;NT[k]={err:txt(e)};drawN(k);delete NT[k]})}
/* ---- ส่วนแสดงผล ---- */
function tagOf(z){var a=A[z.k];if(a)return a.result==='ok'?'<em class="mt-tag g">ถามแล้ว</em>':'<em class="mt-tag">ข้ามไว้</em>';
  if(z.r===3||z.r===2.5){var d=idle(z.x);if(d)return '<em class="mt-tag">'+(z.r===3?d:'เรื่องค้าง')+'</em>'}
  if(z.r===0)return '<em class="mt-tag r">เลยเดือน</em>';if(z.r===1)return '<em class="mt-tag o">'+(items(z.x).some(function(i){return i.ym})?'มีงวดไม่ลงเดือน':'ไม่มีแผน')+'</em>';
  var n=left(z.x).map(function(i){return i.ym}).sort()[0];if(!n)return '<em class="mt-tag o">เรื่องค้าง</em>';return '<em class="mt-tag'+(z.r===2?' b':'')+'">'+tlMl(n)+'</em>'}
function queue(){var L=Q().filter(function(z){return vis(z)&&(!qs||(z.x.code+' '+z.x.name+' '+z.x.client).toLowerCase().indexOf(qs.toLowerCase())>=0)}),h='';
  L.forEach(function(z){h+='<button data-mt="p" data-k="'+E(z.k)+'"'+(z.k===cur?' class="on" aria-current="true"':'')+'><span><b>'+E(z.x.code)+' '+E(z.x.name)+'</b><i class="mt-r"><u>Sale '+E(sn(z.x))+(CC[z.k]?' · '+CC[z.k]+' คอมเมนต์':'')+(TK[z.k]?'<strong class="'+(TK[z.k].some(late)?'mt-bad':'')+'"> · ค้าง '+TK[z.k].length+' เรื่อง</strong>':'')+(pkHit(z.x)?'<strong class="mt-ok"> · PEAK ออก INV แล้ว</strong>':'')+'</u>'+tagOf(z)+'</i></span></button>'});
  return h||'<p class="mt-m" style="padding:16px 8px">'+(qs?'ไม่พบโปรเจกต์ที่ค้นหา':'ไม่มีงานที่ต้องถามของ Team นี้')+'</p>'}
/* เลขงวดซ้ำ: เดือนก่อนหน้ามีงวดเลขนี้อยู่แล้ว (เช่น งวด 1 วางบิล ต.ค. แล้ว แต่แผน ธ.ค. ยังเป็นงวด 1) → เสนอเลขงวดที่ยังไม่ลงเดือน */
function dupOf(x,it){return it.i==null?null:items(x).find(function(o){return o.no===it.no&&o.i!=null&&(o.st==='Y'&&it.st!=='Y'||o.st===it.st&&o.i<it.i)})||null}
function freeNo(x,it){var L=items(x),f=L.find(function(o){return o.i==null&&o.no>it.no})||L.find(function(o){return o.i==null});return f?f.no:Math.min(36,L.reduce(function(a,o){return Math.max(a,o.no)},0)+1)}
function dupBox(x,it){var d=dupOf(x,it);if(!d||it.st==='Y')return '';var n=freeNo(x,it);return '<div class="mt-w"><b>งวด '+it.no+' ซ้ำ</b><span>'+(d.st==='Y'?'วางบิลไปแล้วเมื่อ ':'มีแผนอยู่แล้วใน ')+tlMl(d.ym)+' · เดือน '+tlMl(it.ym)+' น่าจะเป็นงวดอื่น</span>'+(can('tl_edit')?'<button data-mt="dn" data-i="'+it.id+'" data-n="'+n+'">เปลี่ยนเป็นงวด '+n+'</button><button data-mt="dx" data-i="'+it.id+'">เอาแผน '+tlMl(it.ym)+' ออก</button>':'')+'</div>'}
/* แก้ช่องเดือนโดยตรง (บันทึกทันที): เปลี่ยนเลขงวด / เอาออก / ย้อนวางบิลแล้ว → แผน */
function cellFix(x,it,to,ms){var c=String((x._a[19]||[])[it.i]||'').split(','),k=c.indexOf(it.tok),p={};if(k<0)return;if(to&&c.indexOf(to)<0)c[k]=to;else c.splice(k,1);p[it.i]=c.join(',');delete ops(x)[it.id];put1({planPatch:p},ms)}
function item(x,it,pk){var e=eff(x,it),n=now(),late=e.st==='P'&&e.ym<n,far=[],i,m,s,h;
  s=e.st==='Y'?'<span class="mt-ok">วางบิลแล้ว · '+tlMl(e.ym)+'</span>':!e.ym?'<span class="mt-bad">ยังไม่ลงเดือน</span>':late?'<span class="mt-bad">แผนเดิม '+tlMl(e.ym)+' เลยเดือนแล้ว</span>':e.miss?'<span class="mt-bad">หลุดแผนจาก '+tlMl(it.ym)+' เป็น '+tlMl(e.ym)+'</span>':it.ym&&e.ym!==it.ym?'เปลี่ยนจาก '+tlMl(it.ym)+' เป็น <b>'+tlMl(e.ym)+'</b>':'แผน '+tlMl(e.ym);var sm=same(x,it,e.ym);if(sm.length)s+=' <em class="mt-sm">เดือนเดียวกับงวด '+sm.join(', ')+'</em>';
  h='<div class="mt-i'+(late||!e.ym?' late':e.ch?' ch':'')+'"><div class="mt-ih"><b>งวด '+it.no+'</b><input data-mta="'+it.id+'" inputmode="decimal" aria-label="ยอดงวด '+it.no+'" value="'+money0(e.amt)+'"><span class="s">'+s+'</span>'+
    (e.st==='P'&&e.ym<=n&&!e.miss?'<button class="mt-b" data-mt="y" data-i="'+it.id+'">วางบิลแล้ว</button>':'')+(e.ch?'<button class="mt-b" data-mt="rs" data-i="'+it.id+'">คืนค่าเดิม</button>':'');
  var pb=pk?'<div class="mt-pk"><span>PEAK ออก '+E(pk.code)+' แล้ว '+d3(pk.date)+' · ฿'+money0(invNet(pk))+(near(invNet(pk),e.amt)?'':' (ยอดต่างจากงวดนี้)')+'</span>'+(e.st==='Y'||clash(x,it,pk.date.slice(0,7))?'':'<button class="mt-b" data-mt="pk" data-i="'+it.id+'" data-m="'+E(pk.date.slice(0,7))+'">วางบิลแล้วตาม PEAK</button>')+'</div>':'';
  pb=dupBox(x,it)+pb;if(e.st==='Y')return h+'</div>'+pb+'</div>';
  if(!canPut(x))return h+'</div>'+pb+'<p class="mt-m" style="margin-top:8px">ชีตปี '+x.year+' เก็บแผนได้ถึง '+tlMl(maxI(x))+' จึงเลือกเดือนใหม่ไม่ได้ · จดไว้ในคอมเมนต์แทน</p></div>';
  for(i=13;(m=ymAdd(n,i))<=maxI(x);i++)if(!clash(x,it,m)||e.ym===m)far.push(m);
  if(far.length)h+='<select class="mt-far" data-mtf="'+it.id+'" aria-label="เดือนที่ไกลกว่านี้ งวด '+it.no+'"><option value="">เดือนที่ไกลกว่านี้</option>'+far.map(function(f){return '<option value="'+f+'"'+(e.ym===f?' selected':'')+'>'+tlMl(f)+'</option>'}).join('')+'</select>';
  h+='</div>'+pb+'<div class="mt-ms">';for(i=0;i<13;i++){m=ymAdd(n,i);var c=clash(x,it,m),p=tlMl(m).split(' '),o=same(x,it,m);h+='<button data-mt="m" data-i="'+it.id+'" data-m="'+m+'"'+' class="'+(e.ym===m?'on':'')+(o.length?' oc':'')+'"'+(e.ym===m?' aria-pressed="true"':'')+(c&&e.ym!==m?' disabled title="'+E(c)+'"':o.length?' title="มีงวด '+o.join(', ')+' ในเดือนนี้ เลือกซ้ำได้"':'')+'>'+p[0]+'<small>'+p[1]+'</small></button>'}h+='</div>';
  if(e.miss)h+='<div class="mt-w"><b>เหตุผลที่หลุดแผน</b>'+WHY.map(function(w,k){return '<button data-mt="w" data-i="'+it.id+'" data-w="'+k+'"'+(e.why===w?' class="on" aria-pressed="true"':'')+'>'+w+'</button>'}).join('')+'<input data-mtw="'+it.id+'" maxlength="200" placeholder="เหตุผลอื่น" aria-label="เหตุผลอื่น" value="'+(WHY.indexOf(e.why)<0?E(e.why):'')+'"></div>';
  return h+'</div>'}
/* แบ่งงวดเอง: พิมพ์ % ของแต่ละงวด คั่นด้วย / , หรือเว้นวรรค · ใช้ได้เมื่อรวมครบ 100 */
function spN(t){t=String(t||'').replace(/%/g,'').trim();if(!t)return {p:[],m:'คั่นแต่ละงวดด้วย / หรือเว้นวรรค รวมต้องได้ 100'};var p=t.split(/[\s\/,+]+/).filter(Boolean);if(p.some(function(v){return !/^\d+(\.\d+)?$/.test(v)||!(+v>0)}))return {p:p,e:1,m:'ใส่ได้เฉพาะตัวเลขที่มากกว่า 0'};
  p=p.map(Number);if(p.length>36)return {p:p,e:1,m:'แบ่งได้ไม่เกิน 36 งวด'};var s=Math.round(p.reduce(function(a,v){return a+v},0)*100)/100;return s===100?{p:p,ok:1,m:p.length+' งวด รวม 100% พร้อมใช้'}:{p:p,e:1,m:p.length+' งวด รวม '+s+'% '+(s<100?'ขาดอีก ':'เกินมา ')+Math.round(Math.abs(100-s)*100)/100+'%'}}
function spBox(x){var t=(D[K(x)]||{}).sp||'',r=spN(t);return '<div class="mt-sp"><label for="mtSp">แบ่งเอง (%)</label><input id="mtSp" autocomplete="off" maxlength="200" placeholder="เช่น 40/30/20/10" aria-describedby="mtSpM" value="'+E(t)+'"><button class="mt-b" id="mtSpB" data-mt="sq"'+(r.ok?'':' disabled')+'>ใช้</button><span id="mtSpM" role="status" class="'+(r.ok?'mt-ok':r.e?'mt-bad':'mt-m')+'">'+r.m+'</span></div>'}
function split(p,run){var x=find(cur),l=x.conf,d=D[cur]||(D[cur]={});d.ops={};d.run=run;d.add=p.map(function(v,k){var a=k===p.length-1?Math.round(l*100)/100:Math.round(x.conf*v)/100;l-=a;return {no:k+1,amt:a}});err='';draw()}
/* 12 งวด (run): เลือกเดือนงวด 1 → งวดที่เหลือเรียงเดือนถัดไป (au) · งวดที่เลือกเดือนเองแล้วไม่ถูกเลื่อน */
function pick(i,m){var x=find(cur);if(x&&i==='u1'&&(D[cur]||{}).run)items(x).forEach(function(z){var y=ymAdd(m,z.no-1),o=ops(x);if(z.no>1&&(!eff(x,z).ym||(o[z.id]||{}).au)&&y<=maxI(x))o[z.id]=Object.assign(o[z.id]||{},{ym:y,st:'P',au:1})});setO(i,{ym:m,st:'P',au:0})}
/* งวดทั้งหมดเพิ่งแบ่งในหน้านี้ (ยังไม่บันทึก) → เลือกวิธีแบ่งใหม่ได้ */
function fresh(L){return L.length>0&&L.every(function(i){return i.add!=null})}
function chg(c){return 'งวด '+c.no+(c.miss?' หลุดแผน '+tlMl(c.from)+' → '+tlMl(c.to):!c.from?' ตั้งแผน '+tlMl(c.to):c.st==='Y'&&c.fst!=='Y'?' วางบิลแล้ว '+tlMl(c.to):c.from!==c.to?' เปลี่ยน '+tlMl(c.from)+' → '+tlMl(c.to):'')+(c.st==='Y'&&(c.miss||!c.from)?' · วางบิลแล้ว':'')+(c.famt&&c.famt!==c.amt?' · แก้ยอด ฿'+money0(c.famt)+' → ฿'+money0(c.amt):' · ฿'+money0(c.amt))+(c.why?' · '+c.why:'')}
function dt(s){return tlMl(s.slice(0,7)).replace(/^/,+s.slice(8,10)+' ')+' '+s.slice(11,16)}
function thread(k,ed){var n=NT[k];if(!n||n.wait)return '<p class="mt-m">กำลังโหลดคอมเมนต์…</p>';if(n.err)return '<p class="mt-bad">'+E(n.err)+'</p>';
  var L=n.comments.map(function(c){var T=!!(c.owner||c.due),op=isT(c);return {t:op?1:0,at:c.at,h:'<i>'+E(String(c.who).trim().slice(0,1))+'</i><div><span class="mt-m"><b>'+E(c.who)+'</b> · '+dt(c.at)+(ed&&(can('perm_admin')||c.by_code===ME.code)?' <button data-mt="cd" data-k="'+E(k)+'" data-id="'+(+c.id)+'">ลบ</button>':'')+'</span><p>'+E(c.text)+'</p>'+(T?'<div class="mt-tk'+(op?late(c)?' late':'':' done')+'"><span>'+E(tkTx(c))+(op?'':' · เสร็จแล้ว '+dt(c.done_at)+' โดย '+E(c.done_by))+'</span>'+(ed?'<button data-mt="td" data-k="'+E(k)+'" data-id="'+(+c.id)+'" data-v="'+(op?1:0)+'">'+(op?'เสร็จแล้ว':'เปิดเรื่องกลับ')+'</button>':'')+'</div>':'')+'</div>'}})
    .concat(n.history.filter(function(r){return r.changes.length}).map(function(r){return {t:0,at:r.at,h:'<i class="h">แผน</i><div><span class="mt-m"><b>'+E(r.title)+'</b> · '+E(r.who)+' · '+dt(r.at)+'</span><p>'+r.changes.map(function(c){return E(chg(c))}).join('<br>')+'</p></div>'}})).sort(function(a,b){return b.t-a.t||(a.at<b.at?1:-1)});
  return L.length?L.map(function(l){return '<div class="mt-n">'+l.h+'</div>'}).join(''):'<p class="mt-m">ยังไม่มีคอมเมนต์หรือประวัติการประชุม</p>'}
function cbox(k,sendTxt){return '<div class="mt-ci"><textarea data-mtc="'+E(k)+'" rows="1" maxlength="2000" aria-label="คอมเมนต์" placeholder="พิมพ์คอมเมนต์ของโปรเจกต์นี้">'+E((D[k]||{}).text||'')+'</textarea><button class="mt-b" data-mt="cs" data-k="'+E(k)+'">'+sendTxt+'</button></div><div class="mt-fo"><input data-mto="'+E(k)+'" list="mtOwn" maxlength="80" placeholder="ผู้รับผิดชอบ" aria-label="ผู้รับผิดชอบ" value="'+E((D[k]||{}).own||'')+'"><input data-mtd="'+E(k)+'" type="date" aria-label="วันครบกำหนด" title="วันครบกำหนด" value="'+E((D[k]||{}).due||'')+'"></div>'+own()}
/* รายชื่อให้เลือก: Sale + Team + คนที่เคยรับเรื่อง (พิมพ์ชื่ออื่นได้) */
function own(){var o={};rows().forEach(function(x){if(x.status==='Confirmed'&&x.sale)o[sn(x)]=1});Object.keys(TK).forEach(function(k){TK[k].forEach(function(t){if(t.owner)o[t.owner]=1})});o['บัญชี']=1;return '<datalist id="mtOwn">'+Object.keys(o).filter(function(v){return v!=='-'}).sort().map(function(v){return '<option value="'+E(v)+'">'}).join('')+'</datalist>'}
/* สถานะเอกสาร 9 ช่อง (คอลัมน์เดียวกับ Target วางบิล) · N = รอเอกสาร (นิยามเดียวกับช่อง "สถานะ" ของ Target) */
function docs(x){var ed=can('tl_edit'),C={Y:['g','ได้รับแล้ว'],N:['r','ยังไม่ได้รับ'],'-':['','ไม่ใช้']},w=0,h=TL_DOCS.map(function(l,i){var v=String((x.docs||[])[i]||'').toUpperCase(),c=C[v]||['e',v||'ยังไม่ระบุ'];if(v==='N')w++;return '<span class="'+c[0]+'">'+E(l)+'<b>'+E(c[1])+'</b>'+(ed?'<select data-mtdoc="'+i+'" aria-label="สถานะเอกสาร '+E(l)+'">'+[['','ยังไม่ระบุ'],['Y','ได้รับแล้ว'],['N','ยังไม่ได้รับ'],['-','ไม่ใช้']].map(function(o){return '<option value="'+o[0]+'"'+(o[0]===v?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select>':'')+'</span>'}).join('');
  return '<div class="mt-d"><h3>เอกสาร'+(w?' <em>ยังไม่ได้รับ '+w+' รายการ</em>':'')+'</h3><div>'+h+'</div></div>'}
function side(){var z=Q().find(function(q){return q.k===cur});return z?'<h3>คอมเมนต์'+(CC[cur]?' ('+CC[cur]+')':'')+'</h3><p class="mt-m">'+E(z.x.code)+' '+E(z.x.name)+'</p>'+cbox(cur,'ส่ง')+'<div id="mtN">'+thread(cur,1)+'</div>':'<h3>คอมเมนต์</h3><p class="mt-m">เลือกโปรเจกต์ก่อน</p>'}
function card(){var z=Q().find(function(q){return q.k===cur});if(!z)return '<div class="mt-c"><p class="mt-m">เลือกโปรเจกต์จากรายการด้านซ้าย</p></div>';
  var x=z.x,pk=peakOf(x),L=items(x),bil=0,sum=0,pl=0,nN=(x._a[19]||[]).join(',').split(',').filter(function(v){return /^N/.test(v)}).length,V=Q().filter(vis),a=A[z.k];
  L.forEach(function(i){var e=eff(x,i);sum+=e.amt;if(e.st==='Y')bil+=e.amt;else if(e.ym>=now())pl+=e.amt});var gap=Math.round((x.conf-sum)*100)/100,Y=L.filter(function(i){return i.st==='Y'}),W=L.filter(function(i){return i.st!=='Y'}),w=function(v){return x.conf>0?Math.max(0,Math.min(100,v/x.conf*100)):0};
  loadN(x);
  return '<div class="mt-c"><div class="mt-ph"><div style="flex:1 1 300px"><span class="mt-m"><a class="mt-no" data-mt="od" data-c="'+E(x.code)+'">'+E(x.code)+'</a> · '+E(x.client||'-')+' · งานปี '+x.year+(x.kind==='ma'?' MA':'')+'</span><h2>'+E(x.name||x.code)+'</h2></div><div class="mt-tags"><span class="mt-tag b mt-sale">Sale '+E(sn(x))+'</span>'+(z.s==='-'&&can('tl_edit')?'<select class="mt-tag o mt-ts" data-mtteam="1" aria-label="เลือก Team"><option value="">เลือก Team</option>'+teamOpt().map(function(t){return '<option value="'+E(t[0])+'">'+E(t[1])+'</option>'}).join('')+'</select>':'<span class="mt-tag g mt-sale">Team '+E(tn(z.s))+'</span>')+(x.work?'<span class="mt-tag">'+E(x.work)+'</span>':'')+(nN?'<span class="mt-tag r">หลุดแผนมาแล้ว '+nN+' ครั้ง</span>':'')+(a?'<span class="mt-tag '+(a.result==='ok'?'g':'')+'">'+(a.result==='ok'?'ถามแล้ว':'ข้ามไว้')+' · '+E(a.who)+'</span>':'')+'</div></div>'+
  '<div class="mt-f"><span>Confirmed<b>฿'+money0(x.conf)+'</b></span><span>วางบิลแล้ว<b style="color:var(--ok)">฿'+money0(bil)+'</b></span><span>เหลือวางบิล<b>฿'+money0(Math.max(0,x.conf-bil))+'</b></span></div><div class="mt-pb"><i style="width:'+w(bil)+'%"></i><u style="width:'+Math.min(100-w(bil),w(pl))+'%"></u></div>'+
  docs(x)+(x.remark?'<p class="mt-m" style="margin-bottom:6px">Remark: '+E(x.remark)+'</p>':'')+
  (Y.length?'<div class="mt-done">'+Y.map(function(i){return '<span class="mt-tag g">งวด '+i.no+' วางบิลแล้ว '+tlMl(i.ym)+' · ฿'+money0(i.amt)+(can('tl_edit')?' <button data-mt="by" data-i="'+i.id+'" title="กดผิด หรือยังไม่ได้วางบิลจริง">ย้อนกลับ</button>':'')+'</span>'}).join('')+'</div>':'')+W.map(function(i){return item(x,i,pk.S[i.id])}).join('')+(pk.rest.length?'<p class="mt-m mt-pr">PEAK มี Invoice ที่ยังไม่ตรงกับงวดใด '+pk.rest.length+' ใบ: '+pk.rest.slice(-3).map(function(i){return E(i.code)+' '+d3(i.date)+' ฿'+money0(invNet(i))}).join(' · ')+'</p>':'')+
  (fresh(L)?'<p class="mt-m" style="margin-top:7px">แบ่งใหม่ '+L.length+' งวด'+((D[z.k]||{}).run?' · เลือกเดือนของงวด 1 แล้วงวดที่เหลือจะเรียงเดือนถัดไปให้':'')+' <button class="mt-b" data-mt="sr">เลือกวิธีแบ่งใหม่</button></p>':'')+(!L.length?'<div class="mt-i late"><b>ยังไม่มีแผนวางบิล</b><p class="mt-m" style="margin:2px 0 10px">เลือกวิธีแบ่งงวด แล้วค่อยเลือกเดือน (แก้ยอดได้)</p><div class="mt-hb">'+['100','50,50','30,70','30,40,30','50,30,20','x12'].map(function(s){return '<button class="mt-b" data-mt="sp" data-s="'+s+'">'+(s==='100'?'งวดเดียว 100%':s==='x12'?'12 งวด เท่ากัน':s.replace(/,/g,' / '))+'</button>'}).join('')+'</div>'+spBox(x)+'</div>':
    Math.abs(gap)>1?'<div class="mt-w"><b>ยอดรวมงวด'+(gap>0?'ยังขาด':'เกิน')+' ฿'+money0(Math.abs(gap))+' จาก Confirmed</b>'+(gap>0?'<button data-mt="ad">เพิ่มงวดด้วยยอดที่ขาด</button>':'')+'</div>':'')+
  '<div class="mt-ft"><span class="e" role="alert" id="mtErr">'+E(err)+'</span><button class="mt-b" data-mt="sk"'+(busy?' disabled':'')+'>ข้ามไว้ก่อน</button><button class="mt-b p" data-mt="ok"'+(busy?' disabled':'')+'>'+(busy?'กำลังบันทึก…':'ยืนยัน ไปโปรเจกต์ถัดไป')+'</button></div></div>'}
function drawN(k){var e=$('mtN');if(e&&act()&&k===cur)e.innerHTML=thread(k,1);var d=$('mtDt');if(d&&d.getAttribute('data-k')===k)d.innerHTML=thread(k,can('tl_edit'))}
/* ยอดรายเดือน: ปัจจุบัน (รวมที่กำลังแก้) เทียบก่อนประชุม = ย้อนรายการที่แก้ในรอบนี้ */
function bars(){var n=now(),N={},O={},put=function(T,ym,st,a){if(!ym)return;var k=ym<n?(st==='P'?'old':''):ym;if(k)T[k]=(T[k]||0)+a};
  rows().forEach(function(x){if(!x._a||x.status!=='Confirmed'||kOf(x)!==kd||(!allS&&tm(x)!==team))return;items(x).forEach(function(i){var e=eff(x,i);put(N,e.ym,e.st,e.amt);put(O,i.ym,i.st,i.amt)});
    ((A[K(x)]||{}).changes||[]).forEach(function(c){put(O,c.to,c.st,-c.amt);put(O,c.from,c.fst,c.famt)})});
  var R=[['ค้างเก่า','old']];for(var i=0;i<13;i++){var m=ymAdd(n,i);R.push([tlMl(m),m])}var mx=Math.max.apply(null,R.map(function(r){return Math.max(N[r[1]]||0,O[r[1]]||0)}).concat([1]));
  return '<div class="h"><h3>ยอดวางบิลรายเดือน '+kn(kd)+(allS?' ทุก Team':' ของ '+E(tn(team)))+'</h3><p class="mt-m">แท่ง = แผนล่าสุด · เส้นประ = ก่อนประชุม · ล้านบาท</p><button class="mt-b" data-mt="as">'+(allS?'ดูเฉพาะ '+E(tn(team)):'ดูทุก Team')+'</button></div><div class="mt-sc"><div class="mt-bs">'+R.map(function(r,k){var a=N[r[1]]||0,b=O[r[1]]||0;return '<div'+(k?'':' class="o"')+'><b>'+(a>0.5?(a/1e6).toFixed(2):'-')+'</b><div class="b"><i style="height:'+Math.max(0,a/mx*100)+'%"></i>'+(Math.abs(a-b)>1&&b>1?'<u style="bottom:'+b/mx*100+'%"></u>':'')+'</div>'+r[0]+'</div>'}).join('')+'</div></div>'}
function sumI(I){var o={ok:0,miss:0,amt:0,ch:0};I.forEach(function(i){if(i.result==='ok')o.ok++;i.changes.forEach(function(c){o.ch++;if(c.miss){o.miss++;o.amt+=c.amt}})});return o}
function board(){var o=M.open,S=teams(),I=M.items=Object.keys(A).map(function(k){return A[k]}),s=sumI(I);
  if(!S.some(function(z){return z.s===team})){team=S.length?S[0].s:'';cur=''}
  var V=Q().filter(vis);if(!cur||!QK().some(function(z){return z.k===cur&&z.s===team})){var f=V.find(function(z){return !A[z.k]})||V[0];cur=f?f.k:''}
  var tot=S.reduce(function(a,z){return a+z.n},0),dn=S.reduce(function(a,z){return a+z.d},0),pc=tot?Math.round(dn/tot*100):0,cN=QK().filter(function(z){return z.s===team}),nd=cN.filter(function(z){return z.r<3||A[z.k]}).length;
  return '<div class="mt-bar"><div id="mtH"><div class="mt-hero"><div class="mt-ring" style="--v:'+pc+'"><b>'+pc+'%</b></div><div class="mt-ht"><h2>'+E(o.title)+'</h2><p>เริ่ม '+dt(o.started_at)+' · '+E(o.started_by)+'</p></div><div class="mt-st"><span>'+'เรียบร้อยแล้ว '+kn(kd)+'<b>'+dn+' / '+tot+'</b></span><span>หลุดแผน<b>'+s.miss+' งวด</b></span><span>ยอดที่หลุดแผน<b>฿'+money0(s.amt)+'</b></span></div><div class="mt-hb"><button class="mt-b" data-mt="rp">ดูสรุป</button><button class="mt-b p" data-mt="cl">จบประชุม</button></div></div></div>'+
  '<div class="mt-sales" role="group" aria-label="Team"><span class="mt-kd">'+['pm','ma'].map(function(k){var L=Q().filter(function(z){return kOf(z.x)===k});var fn=L.filter(fin).length;return '<button data-mt="kd" data-v="'+k+'"'+finT(fn,L.length)+(k===kd?' class="on" aria-pressed="true"':'')+'><b>'+kn(k)+'</b><small>'+fn+'/'+L.length+'</small></button>'}).join('')+'</span>'+S.map(function(z){return '<button data-mt="s" data-s="'+E(z.s)+'"'+finT(z.d,z.n)+(z.s===team?' class="on" aria-pressed="true"':'')+'><b>'+E(tn(z.s))+'</b><small>'+z.d+'/'+z.n+'</small></button>'}).join('')+'</div></div>'+
  '<div class="mt-g"><div class="mt-c mt-q"><div class="mt-seg"><button data-mt="sc" data-v="need"'+(scope==='need'?' class="on"':'')+'>ต้องถาม '+nd+'</button><button data-mt="sc" data-v="all"'+(scope==='all'?' class="on"':'')+'>ทั้งหมด '+cN.length+'</button></div><input id="mtQ" type="search" placeholder="ค้นหารหัสหรือชื่องาน" aria-label="ค้นหา" value="'+E(qs)+'"><div class="mt-ql" id="mtQl">'+queue()+'</div></div><div id="mtCard">'+card()+'</div><aside class="mt-c mt-cm" id="mtCm" aria-label="คอมเมนต์">'+side()+'</aside></div><div class="mt-c mt-ch" id="mtB">'+bars()+'</div>'}
function land(){var S=Q(),n=[0,0,0,0];S.forEach(function(z){if(z.r<3||!idle(z.x))n[Math.ceil(z.r)]++});var nk=function(k){return S.filter(function(z){return z.r<3&&kOf(z.x)===k}).length},no=S.filter(function(z){return z.s==='-'}).length;
  return '<div class="mt-hero"><div class="mt-ht"><h2>ประชุมวางบิล</h2><p>ต้องถามรอบนี้ · งาน PM '+nk('pm')+' งาน · งาน PM-MA '+nk('ma')+' งาน</p></div><div class="mt-st"><span>เลยเดือนแล้ว<b>'+n[0]+' งาน</b></span><span>ยังไม่มีเดือน<b>'+n[1]+' งาน</b></span><span>ถึงรอบเดือนนี้<b>'+n[2]+' งาน</b></span><span>รอบถัดไป<b>'+n[3]+' งาน</b></span></div>'+'<div class="mt-hb"><button class="mt-b" data-mt="tr">แนวโน้มหลุดแผน</button>'+(can('tl_edit')?'<button class="mt-b p" data-mt="st"'+(busy?' disabled':'')+'>เริ่มประชุมรอบใหม่</button>':'')+'</div></div>'+(no?'<div class="mt-c mt-pk"><span>มี '+no+' งานที่ยังไม่ระบุ Team · เลือกได้ที่การ์ดโปรเจกต์ระหว่างประชุม (แท็บ "ยังไม่ระบุ Team")</span></div>':'')+tasks()+
  '<div class="mt-c mt-ls"><h3 style="margin-bottom:8px">การประชุมที่ผ่านมา</h3>'+(M.list.length?M.list.map(function(m){return '<button data-mt="rv" data-id="'+(+m.id)+'"><b>'+E(m.title)+'</b><span class="mt-m">เริ่ม '+dt(m.started_at)+' · '+E(m.started_by)+'</span><span class="mt-tag b">ถามแล้ว '+(+m.n)+' งาน</span></button>'}).join(''):'<p class="mt-m">ยังไม่มีประวัติ เมื่อจบประชุมรอบแรกจะแสดงที่นี่</p>')+'</div>'}
function tasks(){var L=M.tasks||[],ed=can('tl_edit');return '<div class="mt-c"><h3 style="margin-bottom:6px">เรื่องที่ต้องตามต่อ '+L.length+' เรื่อง</h3>'+(L.length?L.map(function(t){var x=find(t.sheet+'|'+t.key);return '<div class="mt-tl"><div><a data-mt="od" data-c="'+E(t.code||t.key)+'">'+E(t.code||t.key)+'</a> '+E(x?x.name:'')+(x?' <span class="mt-m">Team '+E(tn(tm(x)))+' · Sale '+E(sn(x))+'</span>':'')+'<p>'+E(t.text)+'</p></div><span class="'+(late(t)?'mt-bad':'mt-m')+'">'+E(tkTx(t))+'</span>'+(ed?'<button class="mt-b" data-mt="td" data-k="'+E(t.sheet+'|'+t.key)+'" data-id="'+(+t.id)+'" data-v="1">เสร็จแล้ว</button>':'')+'</div>'}).join(''):'<p class="mt-m">ยังไม่มีเรื่องค้าง · ใส่ผู้รับผิดชอบหรือวันครบกำหนดตอนส่งคอมเมนต์ เรื่องนั้นจะมาแสดงที่นี่จนกว่าจะกดเสร็จแล้ว</p>')+'</div>'}
/* แนวโน้มหลุดแผน: จากผลประชุมทุกรอบ + จำนวน N ที่มีอยู่ในแผนตอนนี้ */
function trend(){var ms=trd.meets.slice(-6),ids=ms.map(function(m){return m.id}),T={},W={},P={},amt=0,bar=function(O,u){var ks=Object.keys(O).sort(function(a,b){return O[b]-O[a]}),mx=ks.length?O[ks[0]]:1;return ks.slice(0,10).map(function(k){return '<div class="mt-r"><span>'+E(k)+'</span><i style="width:'+O[k]/mx*100+'%"></i><b>'+O[k]+' '+u+'</b></div>'}).join('')};
  trd.miss.forEach(function(m){var t=tn(tm(m))+(/^PM-MA/.test(m.code)?' (MA)':''),r=T[t]||(T[t]={n:{},s:0,a:0});r.n[m.meet]=(r.n[m.meet]||0)+1;r.s++;r.a+=m.amt;amt+=m.amt;var w=m.why||'ไม่ระบุ';W[w]=(W[w]||0)+1;var p=m.code+' '+m.name;P[p]=(P[p]||0)+1});
  var N={};rows().forEach(function(x){if(x.status!=='Confirmed'||x.kind==='ma')return;var n=x.plan.filter(function(z){return z.st==='N'}).length;if(n){var t=tn(tm(x));N[t]=(N[t]||0)+n}});var R=Object.keys(P).filter(function(k){return P[k]>1}).reduce(function(o,k){o[k]=P[k];return o},{});
  return '<div class="mt-hero"><div class="mt-ht"><h2>แนวโน้มหลุดแผน</h2><p>จากการประชุม '+trd.meets.length+' รอบล่าสุด</p></div><div class="mt-st"><span>หลุดแผน<b>'+trd.miss.length+' งวด</b></span><span>ยอดที่หลุดแผน<b>฿'+money0(amt)+'</b></span></div><div class="mt-hb"><button class="mt-b" data-mt="bk">กลับ</button></div></div>'+
  (trd.miss.length?'<div class="mt-c"><h3 style="margin-bottom:8px">หลุดแผนแยกตาม Team</h3><div class="mt-sc"><table class="mt-t" style="min-width:560px"><thead><tr><th>Team</th>'+ms.map(function(m){return '<th>'+E(dt(m.started_at).replace(/ \d\d:\d\d$/,''))+'<br><small>ถาม '+(+m.n)+' งาน</small></th>'}).join('')+'<th>รวมทุกรอบ</th><th>ยอด</th></tr></thead><tbody>'+Object.keys(T).sort(function(a,b){return T[b].s-T[a].s}).map(function(t){return '<tr><td><b>'+E(t)+'</b></td>'+ids.map(function(i){return '<td>'+(T[t].n[i]||'-')+'</td>'}).join('')+'<td><b>'+T[t].s+'</b></td><td>฿'+money0(T[t].a)+'</td></tr>'}).join('')+'</tbody></table></div></div><div class="mt-c"><h3 style="margin-bottom:8px">เหตุผลที่เกิดบ่อย</h3>'+bar(W,'งวด')+'</div>'+(Object.keys(R).length?'<div class="mt-c"><h3 style="margin-bottom:8px">โปรเจกต์ที่หลุดแผนซ้ำ</h3>'+bar(R,'ครั้ง')+'</div>':''):'<div class="mt-c"><p class="mt-m">ยังไม่มีการหลุดแผนจากการประชุม · เมื่อประชุมไปแล้ว 2–3 รอบจะเริ่มเห็นแนวโน้มตาม Team และเหตุผล</p></div>')+
  (Object.keys(N).length?'<div class="mt-c"><h3>หลุดแผนที่บันทึกไว้ใน Target วางบิล</h3><p class="mt-m" style="margin-bottom:8px">นับช่อง N ของงาน Confirmed ทุกปี (รวมก่อนเริ่มใช้หน้าประชุม จึงไม่มีเหตุผล)</p>'+bar(N,'ครั้ง')+'</div>':'')}
function report(){var m=rep.meet,I=rep.items,s=sumI(I),W={},mx=1,sk=I.filter(function(i){return i.result!=='ok'}),C={};
  I.forEach(function(i){i.changes.forEach(function(c){if(c.miss){var w=c.why||'ไม่ระบุ';W[w]=(W[w]||0)+1;mx=Math.max(mx,W[w])}})});rep.comments.forEach(function(c){var k=c.sheet+'|'+c.key;(C[k]=C[k]||[]).push(c)});
  I.sort(function(a,b){var p=tm(a),q=tm(b),g=kOf(a),h=kOf(b);return g!==h?(g==='pm'?-1:1):p===q?b.code.localeCompare(a.code,'en',{numeric:true}):tcmp(p,q)});
  var T=I.filter(function(i){return i.changes.length||C[i.sheet+'|'+i.key]});
  return '<div class="mt-hero"><div class="mt-ht"><h2>'+E(m.title)+'</h2><p>'+dt(m.started_at)+(m.closed_at?' ถึง '+dt(m.closed_at):' · กำลังประชุม')+'</p></div><div class="mt-st"><span>ถามแล้ว<b>'+s.ok+' งาน</b></span><span>แก้แผน<b>'+s.ch+' งวด</b></span><span>หลุดแผน<b>'+s.miss+' งวด</b></span><span>ยอดที่หลุดแผน<b>฿'+money0(s.amt)+'</b></span></div><div class="mt-hb"><button class="mt-b" data-mt="bk">'+(m.closed_at?'กลับ':'กลับไปประชุม')+'</button><button class="mt-b p" data-mt="cp">คัดลอกสรุปส่ง LINE</button></div></div>'+
  (s.miss?'<div class="mt-c"><h3 style="margin-bottom:8px">หลุดแผนเพราะอะไร</h3>'+Object.keys(W).sort(function(a,b){return W[b]-W[a]}).map(function(w){return '<div class="mt-r"><span>'+E(w)+'</span><i style="width:'+W[w]/mx*100+'%"></i><b>'+W[w]+' งวด</b></div>'}).join('')+'</div>':'')+
  '<div class="mt-c"><h3 style="margin-bottom:8px">สิ่งที่เปลี่ยนและคอมเมนต์</h3>'+(T.length?'<div class="mt-sc"><table class="mt-t" style="min-width:680px"><thead><tr><th>TEAM</th><th>Sale</th><th>โปรเจกต์</th><th>แผนวางบิล</th><th>คอมเมนต์</th></tr></thead><tbody>'+T.map(function(i,n){var g=kOf(i);return (n&&kOf(T[n-1])===g?'':'<tr class="mt-gr"><td colspan="5">งาน '+kn(g)+'</td></tr>')+'<tr><td>'+E(tn(tm(i)))+'</td><td>'+E(sn(i))+'</td><td><b>'+E(i.code)+'</b><br>'+E(i.name)+'</td><td>'+(i.changes.map(function(c){return '<div'+(c.miss?' class="mt-bad"':'')+'>'+E(chg(c))+'</div>'}).join('')||'-')+'</td><td style="white-space:pre-wrap">'+(C[i.sheet+'|'+i.key]||[]).map(function(c){return E(c.who+': '+c.text+(c.owner||c.due?' ['+(c.done_at?'เสร็จแล้ว · ':'')+tkTx(c)+']':''))}).join('\n')+'</td></tr>'}).join('')+'</tbody></table></div>':'<p class="mt-m">ไม่มีการแก้แผนหรือคอมเมนต์ในรอบนี้</p>')+'</div>'+
  (sk.length?'<div class="mt-c"><h3 style="margin-bottom:6px">ข้ามไว้ ยังไม่ได้คำตอบ '+sk.length+' งาน</h3>'+sk.map(function(i){return '<p>'+E(tn(tm(i))+' · '+i.code+' '+i.name+' · Sale '+sn(i))+'</p>'}).join('')+'</div>':'')}
function lineTxt(){var m=rep.meet,s=sumI(rep.items),L=['สรุป '+m.title,'ถามแล้ว '+s.ok+' งาน · แก้แผน '+s.ch+' งวด · หลุดแผน '+s.miss+' งวด ฿'+money0(s.amt)],p=null;rep.items.forEach(function(i){var C=rep.comments.filter(function(c){return c.sheet===i.sheet&&c.key===i.key});if(!i.changes.length&&!C.length)return;var g=kOf(i);if(g+tm(i)!==p){if(!p||p.slice(0,2)!==g)L.push('','== งาน '+kn(g)+' ==');p=g+tm(i);L.push('','Team '+tn(tm(i)))}L.push('- '+i.code+' '+i.name+' (Sale '+sn(i)+')');i.changes.forEach(function(c){L.push('   '+chg(c))});C.forEach(function(c){L.push('   '+(c.owner||c.due?tkTx(c)+': ':'คอมเมนต์: ')+c.text)})});return L.join('\n')}
function html(){if(WHO!==ME){M=null;A={};CC={};NT={};D={};QC=null;rep=null;trd=null;TK={};PK=null;pkAt=0;pkP=0;pend=0;msg='';err='';busy=0;cur=team='';kd='pm';WHO=ME}
  if(msg)return '<div class="mt-c"><p class="mt-bad" style="margin-bottom:10px">'+E(msg)+'</p><button class="mt-b" data-mt="rl">ลองใหม่</button></div>';
  if(!M){load();return '<div class="card empty">กำลังโหลดการประชุม…</div>'}
  return rep?report():trd?trend():M.open&&can('tl_edit')?board():land()}
function draw(){if(!act())return;QC=null;dirty=0;var e=$('mt');if(!e)return;var q=$('mtQl'),t=q?q.scrollTop:0,s=e.querySelector('.mt-sales'),l=s?s.scrollLeft:0,b=e.querySelector('.mt-sc'),r=b?b.scrollLeft:0;e.innerHTML=html();
  if(q=$('mtQl')){q.scrollTop=t;var o=q.querySelector('.on');if(o){var y=o.offsetTop-q.offsetTop;if(o.offsetParent===q)y=o.offsetTop;if(y<q.scrollTop||y+o.offsetHeight>q.scrollTop+q.clientHeight)q.scrollTop=Math.max(0,y-60)}}if(s=e.querySelector('.mt-sales'))s.scrollLeft=l;if((b=e.querySelector('.mt-sc'))&&r)b.scrollLeft=r}
window.tlMeet=function(){QC=null;return '<div class="mt" id="mt">'+html()+'</div>'};
/* ---- การทำงาน ---- */
function next(z0){var V=Q().filter(vis),i=V.findIndex(function(z){return z.k===z0}),n=V.slice(i+1).concat(V.slice(0,Math.max(0,i))).find(function(z){return !A[z.k]});
  if(n){cur=n.k;return}var S=teams(),j=S.findIndex(function(s){return s.s===team}),R=S.slice(j+1).concat(S.slice(0,Math.max(0,j)));
  for(var k=0;k<R.length;k++){var f=QK().find(function(z){return z.s===R[k].s&&(scope==='all'||z.r<3)&&!A[z.k]});if(f){team=R[k].s;cur=f.k;toast('ครบของ Team นี้แล้ว · ต่อที่ '+tn(team));return}}
  var g=Q().find(function(z){return kOf(z.x)!==kd&&(scope==='all'||z.r<3)&&!A[z.k]});if(g){toast('งาน '+kn(kd)+' ครบแล้ว · ต่อที่ '+kn(kOf(g.x)));kd=kOf(g.x);S=teams();team=S.length?S[0].s:'';cur='';return}
  toast('ถามครบทุกโปรเจกต์แล้ว · กดจบประชุมเพื่อดูสรุป')}
function send(result){var x=find(cur);if(!x||busy)return;err='';if(result==='ok'){err=need(x);if(err){var e=$('mtErr');if(e)e.textContent=err;return}}
  var k=cur,d=D[k]||{},O=result==='ok'?items(x).map(function(i){var e=eff(x,i);return e.ch&&e.ym?{no:i.no,from:i.i,tok:i.tok,to:idx(x,e.ym),st:e.st,amt:e.amt,why:e.why}:null}).filter(Boolean):[],z=Q().find(function(q){return q.k===k}),r0=z?z.r:0,c=(d.text||'').trim();if(!c&&(d.own||d.due)){err='ใส่ผู้รับผิดชอบหรือวันครบกำหนดแล้ว พิมพ์เรื่องที่ต้องตามในคอมเมนต์ด้วย';var e2=$('mtErr');if(e2)e2.textContent=err;return}
  busy=1;draw();call('/app/tl/meet/save',{meet:M.open.id,sheet:x._s,key:x._k,result:result,ops:O,comment:c,owner:d.own||'',due:d.due||''}).then(function(r){busy=0;if(c&&(d.own||d.due)&&M){var t={id:0,sheet:x._s,key:x._k,code:x.code,text:c,owner:d.own||'',due:d.due||'',at:r.item.at,who:r.item.who};(TK[k]=TK[k]||[]).push(t)}if(r.row)tlLive.put(x._s,x._k,r.row,r);r.item._r=r0;A[k]=r.item;if(c)CC[k]=(CC[k]||0)+1;delete D[k];delete NT[k];QC=null;if(cur===k)next(k);draw();
      if(act()&&matchMedia('(max-width:1000px)').matches&&$('mtCard'))$('mtCard').scrollIntoView({block:'start'})})
    .catch(function(e){busy=0;if(e.gone)return;err='บันทึกไม่สำเร็จ: '+txt(e);if(e.status===409){delete D[k].ops;delete D[k].add;tlLive.reload();load()}draw()})}
function setO(id,o){var x=find(cur);if(!x)return;var p=ops(x);p[id]=Object.assign(p[id]||{},o);var it=items(x).find(function(i){return i.id===id});if(it){var e=eff(x,it);if(!e.miss)p[id].why='';if(!e.ch)delete p[id]}err='';draw()}
function comment(k){var d=D[k]||{},t=(d.text||'').trim(),x=find(k);if(!x||busy)return;if(!t){if(d.own||d.due)toast('พิมพ์เรื่องที่ต้องตามก่อน');return}busy=1;call('/app/tl/comment',{sheet:x._s,key:x._k,text:t,owner:d.own||'',due:d.due||''}).then(function(r){busy=0;NT[k]=r;CC[k]=r.comments.length;setT(k,r);d.text=d.own=d.due='';['mtc','mto','mtd'].forEach(function(a){document.querySelectorAll('[data-'+a+']').forEach(function(e){if(e.getAttribute('data-'+a)===k)e.value=''})});drawN(k);toast('เพิ่มคอมเมนต์แล้ว')}).catch(function(e){busy=0;if(!e.gone)toast('ส่งไม่สำเร็จ: '+txt(e))})}
/* แก้ช่องเดียวของ Target วางบิล (เอกสาร / Team) บันทึกทันที · แผนที่กำลังแก้อยู่ไม่หาย */
function put1(data,ms,cb){var x=find(cur);if(!x||busy)return;busy=1;call('/app/tl/save',{sheet:x._s,key:x._k,data:data}).then(function(r){busy=0;tlLive.put(x._s,x._k,r.row,r);QC=null;if(cb)cb();toast(ms);draw()}).catch(function(e){busy=0;if(e.gone)return;toast('บันทึกไม่สำเร็จ: '+txt(e));draw()})}
var H={
 rl:function(){msg='';M=null;draw()},st:function(){if(busy)return;busy=1;draw();call('/app/tl/meet/start',{}).then(function(r){busy=0;take(r);cur='';draw()}).catch(function(e){busy=0;if(!e.gone){toast('เริ่มไม่สำเร็จ: '+txt(e));draw()}})},
 kd:function(b){kd=b.getAttribute('data-v');team=cur='';err='';qs='';draw()},
 s:function(b){team=b.getAttribute('data-s');cur='';err='';qs='';draw()},p:function(b){cur=b.getAttribute('data-k');err='';draw()},sc:function(b){scope=b.getAttribute('data-v');draw()},as:function(){allS=!allS;$('mtB').innerHTML=bars()},
 m:function(b){pick(b.getAttribute('data-i'),b.getAttribute('data-m'))},y:function(b){setO(b.getAttribute('data-i'),{st:'Y'})},w:function(b){setO(b.getAttribute('data-i'),{why:WHY[+b.getAttribute('data-w')]})},
 rs:function(b){var x=find(cur),o=ops(x);delete o[b.getAttribute('data-i')];err='';draw()},
 sp:function(b){var s=b.getAttribute('data-s');if(s==='x12'){var p=[];while(p.length<12)p.push(100/12);split(p,1)}else split(s.split(',').map(Number))},
 dn:function(b){var x=find(cur),it=items(x).find(function(z){return z.id===b.getAttribute('data-i')}),n=b.getAttribute('data-n');if(it)cellFix(x,it,'P'+n,'เปลี่ยนแผน '+tlMl(it.ym)+' เป็นงวด '+n+' แล้ว')},
 dx:function(b){var x=find(cur),it=items(x).find(function(z){return z.id===b.getAttribute('data-i')});if(it)tlConfirm('เอาแผน '+tlMl(it.ym)+' ออก?','งวด '+it.no+' ใน '+tlMl(it.ym)+' จะถูกเอาออกจาก Target วางบิล','เอาออก',function(){closeModal();cellFix(x,it,'','เอาแผน '+tlMl(it.ym)+' ออกแล้ว')})},
 by:function(b){var x=find(cur),it=items(x).find(function(z){return z.id===b.getAttribute('data-i')});if(!it)return;var v=PK&&(PK.by[x.code]||[]).find(function(i){return invNet(i)>1&&i.date.slice(0,7)===it.ym});
  tlConfirm('ย้อนงวด '+it.no+' กลับเป็นยังไม่วางบิล?',(v?'<b class="mt-bad">PEAK มี Invoice '+E(v.code)+' วันที่ '+d3(v.date)+' ฿'+money0(invNet(v))+' แล้ว</b> ถ้าใบนี้ถูกต้อง ไม่ต้องย้อน<br>':'')+'งวด '+it.no+' ใน '+tlMl(it.ym)+' จะกลับเป็นแผน แล้วเลือกเดือนใหม่ได้','ย้อนกลับ',function(){closeModal();cellFix(x,it,'P'+it.no,'ย้อนงวด '+it.no+' กลับเป็นแผนแล้ว')})},
 sq:function(){var r=spN((D[cur]||{}).sp);if(r.ok)split(r.p)},sr:function(){var d=D[cur]||{};d.add=null;d.ops={};d.run=0;err='';draw()},
 ad:function(){var x=find(cur),L=items(x),s=0,n=0,d=D[cur]||(D[cur]={});L.forEach(function(i){s+=eff(x,i).amt;n=Math.max(n,i.no)});if(n>=36)return;(d.add=d.add||[]).push({no:n+1,amt:Math.round((x.conf-s)*100)/100});draw()},
 ok:function(){send('ok')},sk:function(){send('skip')},cs:function(b){comment(b.getAttribute('data-k'))},
 cd:function(b){var k=b.getAttribute('data-k'),id=+b.getAttribute('data-id');tlConfirm('ลบคอมเมนต์นี้?','คอมเมนต์จะไม่แสดงในโปรเจกต์และในสรุปการประชุม','ลบ',function(){call('/app/tl/comment/delete',{id:id}).then(function(r){NT[k]=r;CC[k]=r.comments.length;setT(k,r);closeModal();drawN(k)}).catch(function(e){if(!e.gone)toast('ลบไม่สำเร็จ: '+txt(e))})},'',1)},
 td:function(b){var k=b.getAttribute('data-k'),id=+b.getAttribute('data-id'),v=b.getAttribute('data-v')==='1';if(busy)return;busy=1;call('/app/tl/comment/done',{id:id,done:v}).then(function(r){busy=0;NT[k]=r;setT(k,r);toast(v?'ปิดเรื่องแล้ว':'เปิดเรื่องกลับแล้ว');if(act())soft();drawN(k)}).catch(function(e){busy=0;if(!e.gone)toast('บันทึกไม่สำเร็จ: '+txt(e))})},
 pk:function(b){setO(b.getAttribute('data-i'),{st:'Y',ym:b.getAttribute('data-m')})},
 tr:function(){call('/app/tl/meet/trend').then(function(r){trd=r;draw();window.scrollTo(0,0)}).catch(function(e){if(!e.gone)toast('โหลดไม่สำเร็จ: '+txt(e))})},
 od:function(b){tlOpen(b.getAttribute('data-c'))},rv:function(b){view(+b.getAttribute('data-id'))},rp:function(){view(M.open.id)},bk:function(){rep=trd=null;draw()},
 cp:function(){navigator.clipboard.writeText(lineTxt()).then(function(){toast('คัดลอกสรุปแล้ว')},function(){toast('คัดลอกไม่ได้ ลองกดอีกครั้ง')})},
 cl:function(){var id=M.open.id,n=Q().filter(function(z){return z.r<3&&!A[z.k]}).length;tlConfirm('จบประชุมรอบนี้?',(n?'ยังไม่ได้ถาม <b>'+n+' งาน</b> ที่ต้องถามวันนี้<br>':'')+'หลังจบแล้วแก้ผลของรอบนี้ไม่ได้ แต่ยังแก้แผนได้ที่ Target วางบิล หรือเริ่มรอบใหม่','จบประชุม',function(){call('/app/tl/meet/close',{meet:id}).then(function(r){take(r);closeModal();view(id)}).catch(function(e){if(!e.gone)toast('ปิดไม่สำเร็จ: '+txt(e))})})}};
function view(id){call('/app/tl/meet?id='+id).then(function(r){rep=r;draw();window.scrollTo(0,0)}).catch(function(e){if(!e.gone)toast('โหลดสรุปไม่สำเร็จ: '+txt(e))})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-mt]');if(b&&ME&&!b.disabled&&H[b.getAttribute('data-mt')])H[b.getAttribute('data-mt')](b)});
document.addEventListener('input',function(e){var t=e.target,k;if(!t.getAttribute)return;if(k=t.getAttribute('data-mtc')){(D[k]||(D[k]={})).text=t.value}else if(k=t.getAttribute('data-mto')){(D[k]||(D[k]={})).own=t.value.trim()}else if(k=t.getAttribute('data-mtd')){(D[k]||(D[k]={})).due=t.value}else if(t.id==='mtSp'){(D[cur]||(D[cur]={})).sp=t.value;var sr=spN(t.value),sm=$('mtSpM');$('mtSpB').disabled=!sr.ok;sm.textContent=sr.m;sm.className=sr.ok?'mt-ok':sr.e?'mt-bad':'mt-m'}else if(t.id==='mtQ'){qs=t.value;$('mtQl').innerHTML=queue()}});
document.addEventListener('change',function(e){var t=e.target,k;if(!t.getAttribute)return;
  if((k=t.getAttribute('data-mtdoc'))!=null){var p={};p[k]=t.value;put1({docsPatch:p},'บันทึกสถานะเอกสาร '+TL_DOCS[+k]+' แล้ว');return}
  if(t.getAttribute('data-mtteam')){var nt=t.value;if(nt)put1({pm:nt},'ย้ายไป Team '+tm({pm:nt})+' แล้ว',function(){team=tm({pm:nt})});return}
  if(k=t.getAttribute('data-mta')){var v=Number(t.value.replace(/[,\s฿]/g,''));if(!t.value.trim()||!(v>=0)){toast('ยอดงวดต้องเป็นตัวเลข');draw();return}var x=find(cur),i=items(x).find(function(z){return z.id===k});if(i&&money0(eff(x,i).amt)===t.value)return;setTimeout(function(){setO(k,{amt:Math.round(v*100)/100})})}
  else if((k=t.getAttribute('data-mtf'))&&t.value)pick(k,t.value);
  else if(k=t.getAttribute('data-mtw')){var w=t.value.trim();setTimeout(function(){setO(k,{why:w})})}});
document.addEventListener('keydown',function(e){if(e.key!=='Enter'||e.repeat||e.isComposing||!act()||!M||!M.open||rep||$('modal').classList.contains('show'))return;var t=e.target;
  if(t.matches('[data-mta],[data-mtw]')){e.preventDefault();t.blur();return}if(t.id==='mtSp'){e.preventDefault();H.sq();return}if(t===document.body){e.preventDefault();send('ok')}});
/* ---- ข้อมูลสด: ถามทุก 3 วินาทีว่ามีอะไรเปลี่ยน แล้วดึงเฉพาะส่วนนั้น (ทุกแท็บของ Project Tracklist) ----
 * กำลังพิมพ์ / กดเมาส์ค้าง / มีช่องที่ยังไม่บันทึก → ไม่วาดทับ รอจนว่างแล้วขึ้นเอง */
var st0=null,tick=0,dirty=0,ptr=0,wait=0;
document.addEventListener('pointerdown',function(){ptr=1},true);['pointerup','pointercancel','blur'].forEach(function(n){window.addEventListener(n,function(){setTimeout(function(){ptr=0},60)},true)});
['input','click'].forEach(function(n){document.addEventListener(n,function(e){var p=$('tlPlan');if(p&&e.target.closest&&(p.contains(e.target)&&e.target.closest('input,select,button')||e.target.closest('[onclick^="tlPlanAdd"]')))p._t=1},true)});
function typing(){var a=document.activeElement,m=$('mt');return !!(a&&m&&m.contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))}
function unsaved(){var p=$('tlPlan');if(p&&p._t)return true;return [].some.call(document.querySelectorAll('#page input[id^="tlf_"],#page input[id^="te_"],#page input[id^="ta_"],#page select[id^="tlf_"],#page select[id^="te_"],#page select[id^="ta_"]'),function(e){
  if(e.tagName==='INPUT')return e.value!==e.defaultValue;var d=[].findIndex.call(e.options,function(o){return o.defaultSelected});return e.selectedIndex!==(d<0?0:d)})}
function free(){return !ptr&&!busy&&(act()?!$('modal').classList.contains('show'):tlLive.idle()&&!unsaved())}
function soft(){if(!act()||ptr)return;if(!typing()&&!$('modal').classList.contains('show')){draw();return}   // กำลังพิมพ์: อัปเดตรอบๆ ช่องที่พิมพ์
  dirty=1;QC=null;if(!M||!M.open||rep||!$('mtQl'))return;var t=document.createElement('div');t.innerHTML=board();['mtH','mtQl','mtB','mtCard'].forEach(function(i){var a=$(i),b=t.querySelector('#'+i);if(a&&b&&!a.contains(document.activeElement)){var y=a.scrollTop,s=a.querySelector('.mt-sc'),l=s?s.scrollLeft:0;a.innerHTML=b.innerHTML;a.scrollTop=y;if(l&&(s=a.querySelector('.mt-sc')))s.scrollLeft=l}});
  var a=document.querySelector('#mt .mt-sales'),b=t.querySelector('.mt-sales');if(a&&b)a.innerHTML=b.innerHTML}
function redraw(){if(act()){soft();return}var y=scrollY,Q='.tbl-wrap,.tg-wrap,.scroll',P=[].map.call(document.querySelectorAll('#page '+Q.replace(/,/g,',#page ')),function(e){return [e.scrollLeft,e.scrollTop]}),c=TLSEL&&TLSHOWN[TLSEL.a[0]],code=c&&c.code;render();
  if(TLSEL&&(!TLSHOWN[TLSEL.a[0]]||TLSHOWN[TLSEL.a[0]].code!==code))TLSEL=null;[].forEach.call(document.querySelectorAll('#page '+Q.replace(/,/g,',#page ')),function(e,i){if(P[i]){e.scrollLeft=P[i][0];e.scrollTop=P[i][1]}});window.scrollTo(0,y)}
window.tlRetGot=function(){var a=document.activeElement;if(ME&&VIEW==='tracklist'&&!act()&&!$('modal').classList.contains('show')&&!(a&&/INPUT|SELECT|TEXTAREA/.test(a.tagName)))redraw()};   // Retention จริงมาถึงแล้ว
function renote(){var k=act()?cur:SUB.code&&tlRow(SUB.code)?K(tlRow(SUB.code)):'';Object.keys(NT).forEach(function(q){if(q!==k&&!NT[q].wait)delete NT[q]});if(!k||!find(k))return;var x=find(k);
  call('/app/tl/comment?sheet='+encodeURIComponent(x._s)+'&key='+encodeURIComponent(x._k)).then(function(r){NT[k]=r;drawN(k)}).catch(function(){})}
function poll(){if(!ME||VIEW!=='tracklist'||document.hidden||tick||Date.now()<wait||!ready())return;
  if(WHO!==ME)html();if(can('tl_view')||can('tl_edit')||can('tl_all'))loadPk();if(dirty&&act()&&free()&&!typing())draw();tick=1;var L=tlLive.get();
  call('/app/tl/live').then(function(s){var o=st0;st0=s;tick=0;if(!o||o._w!==ME){s._w=ME;if(!M)return;o={meet:-1,comment:-1}}s._w=ME;
    if(s.comment!==o.comment||s.meet!==o.meet){var tn0=TN;if(M&&!busy)call('/app/tl/meet').then(function(r){if(busy||tn0!==TN){st0=null;return}var w=M&&M.open;if(w&&w.id<0&&!r.open){r.open=w;r.items=Object.keys(A).map(function(k){return A[k]})}take(r);if(w&&!r.open&&!rep&&act())toast('การประชุมรอบนี้จบแล้ว');if(rep&&!rep.meet.closed_at){var id=rep.meet.id;call('/app/tl/meet?id='+id).then(function(q){if(rep&&rep.meet.id===id){rep=q;soft()}}).catch(function(){})}soft()}).catch(function(){st0=o});else if(M)st0=o;renote()}
    var C=Object.keys(s.vers).filter(function(k){return L.vers&&k in L.vers&&s.vers[k]!==L.vers[k]});if(!C.length||!free())return;tick=1;
    tlLive.refresh(C,free,function(ch){tick=0;if(!ch)return;QC=null;ch.forEach(function(k){var d=D[k];if(d&&(d.ops||d.add)){delete d.ops;delete d.add;if(k===cur&&act())toast('มีคนแก้แผนของโปรเจกต์นี้ · แสดงค่าล่าสุดให้แล้ว')}});redraw()})})
  .catch(function(e){tick=0;if(!e||!e.gone)wait=Date.now()+10000})}
setInterval(poll,3000);document.addEventListener('visibilitychange',function(){if(!document.hidden)poll()});
/* แท็บ + คอมเมนต์ในหน้ารายละเอียดโปรเจกต์ */
TL_TABS[0][1].splice(3,0,['meet','🗓 ประชุมวางบิล']);
var tb=tlTabsOk;tlTabsOk=function(){var ok=!!ME&&ready()&&(can('tl_edit')||can('tl_all'));return tb().map(function(g){return [g[0],g[1].filter(function(x){return x[0]!=='meet'||ok})]})};
var dt0=tlDetail;tlDetail=function(x){var h=dt0(x);if(!ME||!x._a||!ready()||!(can('tl_edit')||can('tl_all')||tlMoney()))return h;if(WHO!==ME)html();loadN(x);var k=K(x);return h+'<div class="mt" style="margin-top:14px"><div class="mt-c mt-cm"><h3>คอมเมนต์และประวัติการประชุม</h3>'+(can('tl_edit')?cbox(k,'ส่ง'):'')+'<div id="mtDt" data-k="'+E(k)+'">'+thread(k,can('tl_edit'))+'</div></div></div>'};
/* ป้ายบนสุด: หน้าประชุมเป็นข้อมูลจริงทั้งหมด · แท็บอื่นยังมีต้นทุน/ของนำเข้าที่เป็นตัวอย่าง */
var rn0=render;render=function(){rn0();if(!ME||VIEW!=='tracklist')return;var b=document.querySelector('.banner');if(b)b.textContent=!SUB.code&&tlCur()==='meet'?'✅ ข้อมูลจริง · แผนจาก Target วางบิล · Invoice จาก PEAK · สิ่งที่กดยืนยันบันทึกลงฐานข้อมูลจริง':'✅ แผนวางบิลและ Invoice เป็นข้อมูลจริง · ต้นทุนและของนำเข้ายังเป็นข้อมูลตัวอย่าง'};
})();
