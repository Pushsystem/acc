/* Push Media Center · หน้า "ข้อมูลพนักงาน" ข้อมูลจริงจาก HR + รูปภาพ (Worker /app/people*) · อ่านอย่างเดียว
 * เรื่องสิทธิ์และสายอนุมัติอยู่ที่ ตั้งค่าระบบ › สิทธิ์การใช้งาน ที่เดียว */
(function(){
var D=null,M={},R={},seq=0,busy=0,at=0,msg='',F={q:'',dep:'',team:'',st:'A',od:''},PH={},want={},tm=0,old=VIEWS.people,oTabs=hrTabsOk;
var TABS=[['ข้อมูลพนักงาน',[['dir','👥 รายชื่อพนักงาน'],['org','🏢 ผังองค์กร']]]],ADM=['ตรวจสอบข้อมูล HR',[['dq','✅ ข้อมูลที่ควรแก้'],['chg','📜 ความเปลี่ยนแปลง']]];
hrTabsOk=function(){return ME?(can('perm_admin')?TABS.concat([ADM]):TABS):oTabs()};
/* ---- รูป: โหลดเฉพาะที่เห็นบนจอ ทีละ 20 คน จำไว้ในหน้า ---- */
function hue(c){var h=0,s=String(c);for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%360;return h}
window.ppPic=function(e,cls){var u=PH[e.code],t=(e.nick||String(e.name||'').replace(/^(นาย|นางสาว|นาง)\s*/,'')||'?').replace(/^[เแโใไ]/,'').charAt(0);return '<span class="pp-av'+(cls?' '+cls:'')+'"'+(u===undefined?' data-ph="'+esc(e.code)+'"':'')+' style="--h:'+hue(e.code)+'" aria-hidden="true">'+(u?'<img src="'+u+'" alt="">':esc(t))+'</span>'};
var IO=window.IntersectionObserver?new IntersectionObserver(function(L){L.forEach(function(x){if(x.isIntersecting){IO.unobserve(x.target);ask(x.target.dataset.ph)}})},{rootMargin:'200px'}):null;
function ask(c){if(!c||PH[c]!==undefined||want[c])return;want[c]=1;if(!tm)tm=setTimeout(pull,60)}
function pull(){tm=0;var L=Object.keys(want).filter(function(c){return want[c]===1}).slice(0,20),who=ME;if(!L.length||!who)return;L.forEach(function(c){want[c]=2});
  apiCall('/app/people/photos?codes='+encodeURIComponent(L.join(','))).then(function(j){if(ME!==who)return;L.forEach(function(c){delete want[c];var u=j.photos&&j.photos[c];PH[c]=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(u||'')?u:'';
      [].forEach.call(document.querySelectorAll('.pp-av[data-ph]'),function(s){if(s.dataset.ph!==c)return;s.removeAttribute('data-ph');if(PH[c])s.innerHTML='<img src="'+PH[c]+'" alt="">'})})})
    .catch(function(){L.forEach(function(c){delete want[c]})});
  if(Object.keys(want).some(function(c){return want[c]===1}))tm=setTimeout(pull,60)}
window.ppFill=function(){[].forEach.call(document.querySelectorAll('.pp-av[data-ph]'),function(s){if(IO)IO.observe(s);else ask(s.dataset.ph)})};
/* ---- รูปของคนที่ล็อกอิน มุมขวาบน · ไม่มีรูปใน HR / โหลดไม่ได้ = ตัวอักษรย่อเหมือนเดิม ---- */
function myPic(){var who=ME,b=$('whoAv');if(!who||!b||!who.code)return;
  function put(){if(ME!==who||!PH[who.code])return;var i=new Image();i.alt='';i.onload=function(){if(ME===who)b.replaceChildren(i)};i.src=PH[who.code]}
  if(PH[who.code]!==undefined){put();return}
  apiCall('/app/people/photos?codes='+encodeURIComponent(who.code)).then(function(j){if(ME!==who)return;var u=j.photos&&j.photos[who.code];PH[who.code]=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(u||'')?u:'';put()}).catch(function(){})}
var st0=start;start=function(){st0();myPic()}; // ครอบ start ไม่ใช่ applyMe: ตอนเปิดเว็บด้วยล็อกอินเดิม applyMe ถูกจับไว้ก่อนไฟล์นี้โหลด
/* ---- ข้อมูล ---- */
function load(){if(busy)return;busy=1;var n=++seq,who=ME;apiCall('/app/people').then(function(j){if(n!==seq||ME!==who)return;busy=0;D=j;at=Date.now();msg='';M={};R={};j.emps.forEach(function(e){M[e.code]=e});j.emps.forEach(function(e){if(e.st==='A'&&e.mgr&&M[e.mgr])(R[e.mgr]=R[e.mgr]||[]).push(e)});draw()})
  .catch(function(e){if(n!==seq||ME!==who)return;busy=0;if(e.status===401){logout();return}msg=e.status?e.message:'เชื่อมต่อระบบไม่ได้ ลองใหม่อีกครั้ง';draw()})}
function act(){return D.emps.filter(function(e){return e.st==='A'})}
function hay(e){return [e.code,e.name,e.nick,e.dept,e.team,e.pos,e.email,e.co].join(' ').toLowerCase()}
function hit(e){return(F.st==='all'||e.st===F.st)&&(!F.dep||e.dept===F.dep)&&(!F.team||e.team===F.team)&&(!F.q||hay(e).indexOf(F.q.toLowerCase())>=0)}
function by(a,b){return a.code<b.code?-1:a.code>b.code?1:0}
function lv(p){return /chief|managing director/i.test(p)?0:/department manager/i.test(p)?1:/manager/i.test(p)?2:/lead|head|senior/i.test(p)?3:4}
function nick(e){return (e.nick?'<b>'+esc(e.nick)+'</b> ':'')+esc(e.name)}
function bad(){var o=[];act().forEach(function(e){var m=M[e.mgr];
  if(!e.email)o.push([e,'mail','ไม่มีอีเมล','เข้าด้วย Google และรับอีเมลแจ้งเตือนไม่ได้']);else if(!/@(push\.co\.th|pushlogix\.com)$/i.test(e.email))o.push([e,'ext','อีเมลนอก @push.co.th / @pushlogix.com','เข้าด้วย Google ไม่ได้ ต้องเข้าผ่าน pct']);
  if(!e.mgr&&lv(e.pos)>1)o.push([e,'mgr','ไม่มีหัวหน้า','ระบบเสนอผู้อนุมัติขั้น 1 ให้ไม่ได้']);if(e.mgr&&(!m||m.st!=='A'))o.push([e,'mgr','หัวหน้าลาออกแล้ว','คำขอเบิกจะค้าง']);if(e.mgr===e.code)o.push([e,'mgr','เป็นหัวหน้าตัวเอง','อนุมัติตัวเองไม่ได้'])});return o}
/* ---- หน้าจอ ---- */
function dt(e){return [e.dept,e.team].filter(function(v,i,a){return v&&a.indexOf(v)===i}).join(' · ')}
function cards(){var L=D.emps.filter(hit).sort(by);return [L.length,L.map(function(e){var m=M[e.mgr];return '<tr class="pp-r'+(e.st==='A'?'':' off')+'" data-pp="open" data-v="'+esc(e.code)+'"><td class="k">'+esc(e.code)+'</td><td><div class="pp-w">'+ppPic(e,'m')+'<span><a class="pp-l" data-v="'+esc(e.code)+'" role="button" tabindex="0">'+esc(e.nick||e.name)+'</a>'+(e.st==='A'?'':' <span class="pill p-bad">ลาออก</span>')+'<i>'+esc(e.name)+'</i><i class="mb">'+esc([e.pos,dt(e)].filter(Boolean).join(' · '))+'</i></span></div></td><td class="dk">'+esc(e.pos||'-')+'</td><td class="dk">'+esc(e.dept||'-')+'</td><td class="dk">'+esc(e.team||'-')+'</td><td class="dk">'+(m?esc(m.nick||m.name):'<span class="muted">-</span>')+'</td><td class="dk em">'+(e.email?esc(e.email):'<span class="muted">-</span>')+'</td></tr>'}).join('')||'<tr><td colspan="7" class="empty">ไม่พบพนักงานตามที่ค้นหา</td></tr>']}
function dir(){var A=D.emps.filter(function(e){return F.st==='all'||e.st===F.st}),n={},t={};A.forEach(function(e){n[e.dept]=(n[e.dept]||0)+1;if(!F.dep||e.dept===F.dep)if(e.team)t[e.team]=(t[e.team]||0)+1});var c=cards(),o=function(v,l,s){return '<option value="'+esc(v)+'"'+(s===v?' selected':'')+'>'+esc(l)+'</option>'};
  return '<div class="card pp-bar"><input id="ppQ" type="search" value="'+esc(F.q)+'" placeholder="ค้นหาชื่อ ชื่อเล่น รหัส ตำแหน่ง" aria-label="ค้นหาพนักงาน">'+
    '<select data-ppf="dep" aria-label="แผนก">'+o('','ทุกแผนก · '+A.length,F.dep)+Object.keys(n).sort().map(function(k){return o(k,k+' · '+n[k],F.dep)}).join('')+'</select>'+
    '<select data-ppf="team" aria-label="ทีม">'+o('','ทุกทีม',F.team)+Object.keys(t).sort().map(function(k){return o(k,k+' · '+t[k],F.team)}).join('')+'</select>'+
    (D.admin?'<select data-ppf="st" aria-label="สถานะ">'+o('A','ทำงานอยู่',F.st)+o('R','ลาออกแล้ว',F.st)+o('all','ทั้งหมด',F.st)+'</select>':'')+'<span class="small muted" id="ppN">'+c[0]+' คน</span></div><div class="card" style="padding:0"><div class="tbl-wrap"><table class="pp-tb"><thead><tr><th>รหัส</th><th>พนักงาน</th><th class="dk">ตำแหน่ง</th><th class="dk">แผนก</th><th class="dk">ทีม</th><th class="dk">หัวหน้า</th><th class="dk">อีเมล</th></tr></thead><tbody id="ppG">'+c[1]+'</tbody></table></div></div>'}
function box(e,n,big){return '<button class="oc-b'+(big?' big':'')+'" data-pp="open" data-v="'+esc(e.code)+'">'+ppPic(e,big?'':'s')+'<span><b>'+esc(e.nick||e.name)+'</b><i>'+esc(e.pos||'-')+'</i></span>'+(n?'<small>'+n+' คน</small>':'')+'</button>'}
function ord(a,b){return lv(a.pos)-lv(b.pos)||by(a,b)}
/* ผังของ 1 แผนก: หัวหน้าแผนกบนสุด → สายงานแตกเป็นคอลัมน์ (หัวหน้าสาย หรือชื่อทีม) → ลูกทีมเรียงลงมา · ทุกคนอยู่ในแผนกตัวเอง ปรากฏครั้งเดียว */
function chart(L){var K={},seen={},inD={};L.forEach(function(e){inD[e.code]=e});L.forEach(function(e){if(inD[e.mgr]&&e.mgr!==e.code)(K[e.mgr]=K[e.mgr]||[]).push(e)});
  function size(e,s){s=s||{};if(s[e.code])return 0;s[e.code]=1;return (K[e.code]||[]).reduce(function(n,x){return n+1+size(x,s)},0)}
  function sub(e){return (K[e.code]||[]).slice().sort(ord).map(function(x){if(seen[x.code])return '';seen[x.code]=1;var c=sub(x);return '<li>'+box(x,(K[x.code]||[]).length)+(c?'<ul>'+c+'</ul>':'')+'</li>'}).join('')}
  function col(t,h,l,c){return '<div class="oc-c'+(c||'')+'">'+(t?'<div class="oc-t">'+esc(t)+'</div>':'')+(h||'')+(l?'<ul>'+l+'</ul>':'')+'</div>'}
  function teams(A){var G={};A.forEach(function(e){seen[e.code]=1;var k=e.team||e.dept||'ไม่ระบุทีม';(G[k]=G[k]||[]).push(e)});return Object.keys(G).sort().map(function(k){return col(k,'',G[k].sort(ord).map(function(e){return '<li>'+box(e)+'</li>'}).join(''))}).join('')}
  var top=L.filter(function(e){return !inD[e.mgr]||e.mgr===e.code}).sort(function(a,b){return size(b)-size(a)||ord(a,b)}),heads=top.filter(function(e){return K[e.code]}),solo=top.filter(function(e){return !K[e.code]}),h='';
  /* หัวหน้าแผนก = คนที่มีลูกทีมมากสุด · หัวหน้าสายอื่นที่ HR ไม่ได้ระบุว่าขึ้นกับใครในแผนก แสดงเป็นคอลัมน์สีเหลือง */
  if(heads.length){var e=heads[0],k=K[e.code].slice().sort(ord),lead=k.filter(function(x){return K[x.code]}),rest=k.filter(function(x){return !K[x.code]}).concat(solo.filter(function(x){return x.ok&&!x.mgr})),tn=function(x){return x.team||x.dept||''},cnt={};
    heads.concat(lead).forEach(function(x){seen[x.code]=1});lead.forEach(function(x){cnt[tn(x)]=(cnt[tn(x)]||0)+1});
    /* คนที่ขึ้นตรงกับหัวหน้าแผนกและอยู่ทีมเดียวกับหัวหน้าสาย → คอลัมน์เดียวกัน ต่อท้ายโดยไม่มีเส้นโยงกับหัวหน้าสาย */
    var c=lead.map(function(x){var more=cnt[tn(x)]===1?rest.filter(function(y){return tn(y)===tn(x)}):[];more.forEach(function(y){seen[y.code]=1});return col(tn(x),box(x,size(x)),sub(x)).replace(/<\/div>$/,(more.length?'<div class="oc-m">'+more.map(function(y){return box(y)}).join('')+'</div>':'')+'</div>')}).join('')+teams(rest.filter(function(y){return !seen[y.code]}));
    var up=function(x){var m=M[x.mgr];return m&&m.st==='A'?'ขึ้นกับ '+(m.nick||m.name):'ยังไม่ระบุหัวหน้า'};
    c+=heads.slice(1).map(function(x){return col(tn(x)+' · '+up(x),box(x,size(x)),sub(x),x.ok?'':' no')}).join('');
    var g={},okc={};solo.forEach(function(x){if(seen[x.code])return;seen[x.code]=1;var u=x.ok?tn(x)+' · '+up(x):up(x);if(x.ok)okc[u]=1;(g[u]=g[u]||[]).push(x)});c+=Object.keys(g).map(function(u){return col(u,'',g[u].sort(ord).map(function(x){return '<li>'+box(x)+'</li>'}).join(''),okc[u]?'':' no')}).join('');
    h='<div class="oc"><div class="oc-h">'+box(e,size(e),1)+'</div><div class="oc-cs">'+c+'</div></div>'}
  if(!heads.length)h='<div class="oc flat"><div class="oc-cs">'+teams(solo)+'</div></div>';
  var left=L.filter(function(e){return !seen[e.code]});if(left.length)h+='<div class="oc flat"><div class="oc-cs">'+teams(left)+'</div></div>';
  return h}
function org(){var G={},A=act();A.forEach(function(e){(G[e.dept]=G[e.dept]||[]).push(e)});var K=Object.keys(G).filter(function(k){return k!=='CEO'}).sort(function(a,b){return G[b].length-G[a].length}),T=(G.CEO||[]).slice().sort(by);if(F.od&&K.indexOf(F.od)<0)F.od='';
  return '<div class="card oc-top"><div class="oc-ceo">'+T.map(function(e){return box(e,0,1)}).join('')+'</div><div class="oc-ds">'+K.map(function(k){return '<div class="oc-d"><button class="'+(F.od===k?'on':'')+'" data-pp="dept" data-v="'+esc(k)+'" aria-pressed="'+(F.od===k)+'"><b>'+esc(k||'ไม่ระบุแผนก')+'</b><i>'+G[k].length+' คน</i></button></div>'}).join('')+'</div></div>'+
    K.filter(function(k){return !F.od||k===F.od}).map(function(k){return '<section class="card oc-s"><h3>'+esc(k||'ไม่ระบุแผนก')+' <span class="small muted">'+G[k].length+' คน</span></h3><div class="oc-x">'+chart(G[k])+'</div></section>'}).join('')}
function dq(){var B=bad(),g={};B.forEach(function(x){(g[x[2]]=g[x[2]]||[]).push(x)});var K=Object.keys(g);
  return '<p class="small muted" style="margin:0 0 12px">แก้ที่ระบบ HR แล้วหน้านี้เปลี่ยนตามเองภายใน 1 ชั่วโมง</p>'+(K.length?K.map(function(k){return '<section class="card"><h3>'+esc(k)+' <span class="small muted">'+g[k].length+' คน · '+esc(g[k][0][3])+'</span></h3><div class="pp-g sm">'+g[k].map(function(x){var e=x[0];return '<button class="pp-c" data-pp="open" data-v="'+esc(e.code)+'">'+ppPic(e,'s')+'<span class="pp-t"><b>'+esc(e.nick||e.name)+'</b><i>'+esc(e.name)+'</i><em>'+esc(x[1]==='ext'?e.email:[e.dept,e.pos].filter(Boolean).join(' · '))+'</em></span><small>'+esc(e.code)+'</small></button>'}).join('')+'</div></section>'}).join(''):'<div class="card empty">ข้อมูลครบทุกคน</div>')}
var FN={name:'ชื่อ',nick:'ชื่อเล่น',email:'อีเมล',company:'บริษัท',dept_code:'รหัสแผนก',dept_name:'แผนก',team:'ทีม',position:'ตำแหน่ง',manager_code:'หัวหน้า',status:'สถานะ',end_date:'วันที่ลาออก','new':'พนักงานใหม่'};
function val(f,v){return v==null||v===''?'(ว่าง)':f==='status'?(v==='A'?'ทำงานอยู่':'ลาออก'):f==='manager_code'?(M[v]?(M[v].nick||M[v].name):v):v}
function when(s){var d=new Date(s);return isNaN(d)?'-':d.toLocaleString('th-TH',{day:'numeric',month:'short',year:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Bangkok'})}
/* เปลี่ยนเรื่องเดียวกันพร้อมกันหลายคน (เช่น เปลี่ยนชื่อแผนก) → รวมเป็นแถวเดียว */
function chg(){var G=[],ix={};(D.changes||[]).forEach(function(c){var k=c.field==='new'?'n'+c.code:[c.at.slice(0,16),c.field,c.a,c.b].join('|');if(!ix[k]){ix[k]={c:c,L:[]};G.push(ix[k])}ix[k].L.push(c.code)});
  return '<div class="card" style="padding:0"><div class="tbl-wrap"><table style="width:100%"><thead><tr><th>เมื่อ</th><th>พนักงาน</th><th>เรื่อง</th><th>เดิม</th><th>ใหม่</th></tr></thead><tbody>'+(G.map(function(x){var c=x.c,e=M[c.code]||{code:c.code,name:c.code};return '<tr><td style="white-space:nowrap">'+when(c.at)+'</td><td>'+(x.L.length>1?'<b>'+x.L.length+' คน</b> <span class="small muted">'+esc(x.L.slice(0,6).map(function(k){return (M[k]||{}).nick||k}).join(', '))+(x.L.length>6?' …':'')+'</span>':'<a class="pp-l" data-pp="open" data-v="'+esc(e.code)+'" role="button" tabindex="0">'+nick(e)+'</a>')+'</td><td>'+esc(FN[c.field]||c.field)+'</td><td class="muted">'+(c.field==='new'?'':esc(val(c.field,c.a)))+'</td><td>'+esc(val(c.field,c.b))+'</td></tr>'}).join('')||'<tr><td colspan="5" class="empty">ยังไม่มีความเปลี่ยนแปลง</td></tr>')+'</tbody></table></div></div>'}
function open(c){var e=M[c];if(!e)return;var ch=[],x=M[e.mgr],s={};while(x&&!s[x.code]&&x.code!==e.code){s[x.code]=1;ch.push(x);x=M[x.mgr]}
  var P=function(z){return '<button class="pp-n" data-pp="open" data-v="'+esc(z.code)+'">'+ppPic(z,'s')+'<span><b>'+esc(z.nick||z.name)+'</b><i>'+esc(z.pos||'-')+(z.st==='A'?'':' · ลาออก')+'</i></span></button>'},row=function(l,v){return v?'<dt>'+l+'</dt><dd>'+v+'</dd>':''},k=(R[c]||[]).slice().sort(by);
  openModal('<div class="pp-h">'+ppPic(e,'l')+'<div><h2>'+esc(e.nick||e.name)+(e.st==='A'?'':' <span class="pill p-bad">ลาออก</span>')+'</h2><div>'+esc(e.name)+'</div><div class="muted">'+esc(e.pos||'-')+'</div></div></div><dl class="pp-d">'+row('รหัสพนักงาน',esc(e.code))+row('บริษัท',esc(e.co))+row('แผนก',esc(e.dept))+row('ทีม',esc(e.team))+row('อีเมล',e.email?'<a href="mailto:'+esc(e.email)+'">'+esc(e.email)+'</a>':D.admin?'<span class="muted">ไม่มีใน HR</span>':'')+row('วันที่ลาออก',esc(e.end||''))+'</dl>'+
    (ch.length?'<h3>หัวหน้า</h3><div class="pp-f">'+ch.map(P).join('')+'</div>':'')+(k.length?'<h3>ผู้ใต้บังคับบัญชา '+k.length+' คน</h3><div class="pp-f">'+k.map(P).join('')+'</div>':'')+
    '<div class="row" style="margin-top:16px">'+(D.admin&&e.st==='A'?'<button class="btn" data-pp="perm" data-v="'+esc(c)+'">จัดการสิทธิ์</button>':'')+'<span class="sp"></span><button class="btn pri" onclick="closeModal()">ปิด</button></div>');$('modalBox').style.maxWidth='620px';ppFill()}
function draw(){var b=$('ppLive');if(!b||VIEW!=='people')return;if(!D){b.innerHTML='<div class="card empty">'+(msg?esc(msg)+'<br><button class="btn" data-pp="again" style="margin-top:10px">ลองใหม่</button>':'กำลังโหลดข้อมูล…')+'</div>';return}
  var t=hrCur(),nb=D.admin?bad().length:0;b.innerHTML='<div class="row pp-top"><div class="tabs">'+hrTabsOk().map(function(g){return g[1].map(function(x){return '<button class="tab'+(x[0]===t?' on':'')+'" onclick="hrGo(\''+x[0]+'\')">'+esc(x[1].replace(/^\S+\s/,''))+(x[0]==='dq'&&nb?' · '+nb:'')+'</button>'}).join('')}).join('')+'</div><span class="sp"></span><span class="small muted">ข้อมูลจาก HR'+(D.at?' · อัปเดต '+when(D.at):'')+'</span></div>'+(msg?'<p class="small" style="color:var(--bad)">'+esc(msg)+'</p>':'')+(t==='org'?org():t==='dq'?dq():t==='chg'?chg():dir());ppFill()}
function list(){var c=cards(),g=$('ppG');if(!g)return;g.innerHTML=c[1];$('ppN').textContent=c[0]+' คน';ppFill()}
VIEWS.people=function(){return ME?'<div id="ppLive"></div>':old()};
VIEWS.people.after=function(){if(!ME){if(old.after)old.after();return}draw();if(!D||Date.now()-at>3e5)load()};
document.addEventListener('click',function(ev){var el=ev.target.closest&&ev.target.closest('[data-pp]');if(!el||!ME)return;var a=el.dataset.pp,v=el.dataset.v;if(a==='open')open(v);else if(a==='dept'){F.od=F.od===v?'':v;draw()}else if(a==='again'){msg='';D=null;draw();load()}else if(a==='perm'){closeModal();window.PM_OPEN=v;go('perm')}});
document.addEventListener('keydown',function(ev){var el=ev.target;if(ev.key==='Enter'&&el.matches&&el.matches('a.pp-l'))open(el.dataset.v)});
document.addEventListener('input',function(ev){if(ev.target.id==='ppQ'&&D){F.q=ev.target.value.trim();list()}});
document.addEventListener('change',function(ev){var k=ev.target.dataset&&ev.target.dataset.ppf;if(!k||!D)return;F[k]=ev.target.value;if(k!=='team')F.team='';if(k==='st')F.dep='';draw()});
var lo=logout;logout=function(){seq++;busy=0;D=null;M={};R={};PH={};want={};F={q:'',dep:'',team:'',st:'A',od:''};msg='';lo()};
})();
