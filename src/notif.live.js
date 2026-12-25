/* Push Media Center · ศูนย์แจ้งเตือน ข้อมูลจริง (Worker /app/notifs · ตั้งค่า /app/admin/notifs เฉพาะผู้ดูแลระบบ) */
(function(){
var D=null,F='',N=5,seq=0,E=null,pvT=0,pvN=0,busy=0,at=0,msg='',old=VIEWS.notif;
function load(){if(busy)return;busy=1;var n=++seq,u=ME;apiCall('/app/notifs').then(function(j){if(n!==seq||ME!==u)return;busy=0;D=j;at=Date.now();msg='';draw()})
  .catch(function(e){if(n!==seq||ME!==u)return;busy=0;if(e.status===401){logout();return}msg=e.status?e.message:'เชื่อมต่อระบบไม่ได้ ลองใหม่อีกครั้ง';draw()})}
function day(d){return d.toLocaleDateString('en-CA',{timeZone:'Asia/Bangkok'})}
function dayName(k){var t=new Date();return k===day(t)?'วันนี้':k===day(new Date(t-864e5))?'เมื่อวาน':new Date(k+'T12:00:00+07:00').toLocaleDateString('th-TH',{weekday:'short',day:'numeric',month:'short',year:'2-digit',timeZone:'Asia/Bangkok'})}
function st(x){return x.to.some(function(t){return t.st==='bad'})?'bad':x.to.some(function(t){return t.st==='wait'})?'wait':'ok'}
var PL={ok:['p-ok','ส่งแล้ว'],wait:['p-wait','กำลังส่ง'],bad:['p-bad','ส่งไม่ถึง']};
function one(x){var s=st(x),p=PL[s],m=x.ref?x.msg.replace('คำขอ '+x.ref+' ',''):x.msg,bad=x.to.filter(function(t){return t.st==='bad'});
  return '<li><time>'+new Date(x.at).toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Bangkok'})+'</time><div><b>'+esc(m)+'</b><i>'+(x.ref?'<a href="#req/'+encodeURIComponent(x.ref)+'">'+esc(x.ref)+'</a> · ':'')+'ถึง '+x.to.map(function(t){return esc(t.nick||t.name)+(t.via?' (ส่งให้ '+esc(t.via)+' แทน)':'')}).join(', ')+'</i>'+bad.map(function(t){return '<i class="er">'+esc(t.nick||t.name)+': '+esc(t.err||'ส่งไม่สำเร็จ')+'</i>'}).join('')+'</div><span class="pill '+p[0]+'">'+p[1]+'</span></li>'}
function draw(){var b=$('nfLive');if(!b||VIEW!=='notif')return;if(!D){b.innerHTML='<div class="card empty">'+(msg?esc(msg)+'<br><button class="btn" data-nf="again" style="margin-top:10px">ลองใหม่</button>':'กำลังโหลดข้อมูล…')+'</div>';return}
  var w=D.week,nb=D.items.filter(function(x){return st(x)==='bad'}).length,L=D.items.filter(function(x){return !F||st(x)==='bad'}),g='',h='';
  L.slice(0,N).forEach(function(x){var k=day(new Date(x.at));if(k!==g){h+=(g?'</ul>':'')+'<h4>'+dayName(k)+'</h4><ul class="nf-l">';g=k}h+=one(x)});if(g)h+='</ul>';
  b.innerHTML='<div class="nf">'+(msg?'<p class="small" style="color:var(--bad)">'+esc(msg)+'</p>':'')+
    '<section class="card"><div class="nf-s"><i class="'+(D.on?(w.bad?'w':'g'):'r')+'"></i><div><b>'+(D.on?(w.bad?'มีอีเมลส่งไม่ถึง '+w.bad+' ฉบับ':w.ok||w.wait?'ระบบแจ้งเตือนทำงานปกติ':'เปิดแจ้งเตือนอยู่'):'ปิดการแจ้งเตือนอยู่')+'</b><span>7 วันที่ผ่านมา '+(w.ok?'ส่งแล้ว '+w.ok+' ฉบับ':'ยังไม่มีเรื่องให้แจ้ง')+(w.wait?' · กำลังส่ง '+w.wait:'')+'</span></div></div>'+(D.test?'<p class="nf-t">ช่วงทดสอบ: อีเมลของผู้บริหารส่งให้ผู้ดูแลระบบแทน</p>':'')+'</section>'+
    topics()+'<section class="card"><div class="nf-h"><h3>ส่งล่าสุด</h3><div><button class="btn sm'+(F?'':' pri')+'" data-nf="all">ทั้งหมด</button> <button class="btn sm'+(F?' pri':'')+'" data-nf="bad">ส่งไม่ถึง'+(nb?' · '+nb:'')+'</button></div></div>'+(h||'<p class="empty">'+(F?'ไม่มีอีเมลที่ส่งไม่ถึง':'ยังไม่มีการแจ้งเตือน')+'</p>')+(L.length>N?'<button class="btn nf-m" data-nf="more">ดูเพิ่ม</button>':'')+'</section>'+
'</div>'}
/* ---- เรื่องที่แจ้งเตือน ---- */
function when(t){return t.freq==='now'?'ทันทีที่พบ วันละครั้ง':(t.freq==='mon'?'ทุกวันจันทร์ ':'จันทร์ถึงศุกร์ ')+t.time+' น.'}
function names(L){return L.length?L.slice(0,4).map(function(x){return esc(x.name)}).join(', ')+(L.length>4?' และอีก '+(L.length-4)+' คน':''):'ยังไม่เลือกผู้รับ'}
function row(name,what,sub,pill,btn){return '<li><div><b>'+esc(name)+'</b><i>'+esc(what)+'</i>'+(sub?'<i class="sb">'+sub+'</i>':'')+'</div><span class="pill '+pill[0]+'">'+pill[1]+'</span>'+(btn||'<span class="nf-nb"></span>')+'</li>'}
function topics(){return '<section class="card"><h3>เรื่องที่แจ้งเตือน</h3><ul class="nf-t2">'+
  row('คำขอเบิกเงิน','รออนุมัติ ผลอนุมัติ ส่งกลับแก้ไข และโอนเงินคืน','ผู้อนุมัติขั้นถัดไป และผู้ขอ · ส่งทันที',D.on?['p-ok','เปิดใช้']:['nf-off','ปิดอยู่'])+
  D.topics.map(function(t){return row(t.name,t.what,names(t.to)+' · '+when(t),t.on?['p-ok','เปิดใช้']:['nf-off','เตรียมไว้'],D.people?'<button class="btn sm" data-nf="set" data-v="'+t.key+'">ตั้งค่า</button>':'')}).join('')+
  D.waiting.map(function(t){return row(t.name,t.what,'',['nf-off','รอข้อมูลจริง'])}).join('')+'</ul><p class="small muted nf-nt">“เตรียมไว้” คือพร้อมใช้แต่ยังไม่ส่ง · “รอข้อมูลจริง” คือหน้านั้นยังเป็นข้อมูลตัวอย่าง จึงยังเปิดไม่ได้</p></section>'}
/* ---- หน้าต่างตั้งค่า ---- */
function per(c){return D.people.find(function(p){return p.code===c})||{code:c,name:c}}
function chips(){return E.to.map(function(c){var p=per(c);return '<span class="nf-c">'+esc(p.nick||p.name)+'<button data-nf="del" data-v="'+esc(c)+'" aria-label="เอา '+esc(p.nick||p.name)+' ออก">×</button></span>'}).join('')||'<span class="small muted">ยังไม่เลือกผู้รับ</span>'}
function opts(){return '<option value="">เพิ่มผู้รับ…</option>'+D.people.filter(function(p){return E.to.indexOf(p.code)<0}).map(function(p){return '<option value="'+esc(p.code)+'">'+esc((p.nick?p.nick+' · ':'')+p.name+(p.team||p.dept?' ('+(p.team||p.dept)+')':''))+'</option>'}).join('')}
function edit(k){var t=D.topics.find(function(x){return x.key===k});if(!t||!D.people)return;E={key:k,on:t.on,to:t.to.map(function(x){return x.code}),time:t.time,freq:t.freq,days:t.days,rev:D.rev};
  openModal('<h2>'+esc(t.name)+'</h2><p class="muted" style="margin:0 0 14px">'+esc(t.what)+'</p><div class="nf-e">'+
    '<label class="nf-sw"><input type="checkbox" data-nfe="on"'+(E.on?' checked':'')+'> <b>เปิดส่งอีเมลจริง</b></label>'+
    '<div><span class="nf-lb">ผู้รับ</span><div id="nfChips" class="nf-cs">'+chips()+'</div><select id="nfAdd" aria-label="เพิ่มผู้รับ">'+opts()+'</select></div>'+
    (E.freq==='now'?'':'<div class="nf-2"><label><span class="nf-lb">ส่งเมื่อ</span><select data-nfe="freq"><option value="day"'+(E.freq==='day'?' selected':'')+'>จันทร์ถึงศุกร์</option><option value="mon"'+(E.freq==='mon'?' selected':'')+'>ทุกวันจันทร์</option></select></label><label><span class="nf-lb">เวลา</span><input type="time" max="22:59" data-nfe="time" value="'+esc(E.time)+'"></label>'+(E.days==null?'':'<label><span class="nf-lb">แจ้งล่วงหน้า (วัน)</span><input type="number" min="0" max="90" data-nfe="days" value="'+E.days+'"></label>')+'</div>')+
    '<div><span class="nf-lb">ถ้าส่งตอนนี้ จะแจ้งเรื่องเหล่านี้</span><div id="nfPv" class="nf-pv">กำลังคำนวณ…</div></div></div><p id="nfEr" class="small" role="alert" style="color:var(--bad);margin:8px 0 0"></p>'+
    '<div class="row" style="margin-top:14px;gap:8px;flex-wrap:wrap"><button class="btn" data-nf="test">ส่งตัวอย่างถึงฉัน</button><span class="sp"></span><button class="btn" onclick="closeModal()">ยกเลิก</button><button class="btn pri" data-nf="save">บันทึก</button></div>');$('modalBox').style.maxWidth='600px';preview()}
function preview(){if(!E)return;var n=++pvN,k=E.key;apiCall('/app/admin/notifs?key='+k+(E.days==null?'':'&days='+E.days)).then(function(j){var b=$('nfPv');if(n!==pvN||!b||!E||E.key!==k)return;
    b.innerHTML=j.n?j.groups.map(function(g){return '<b>'+esc(g.head)+' · '+g.n+' รายการ</b>'+g.lines.map(function(l){return '<span>'+esc(l)+'</span>'}).join('')+(g.n>g.lines.length?'<span class="muted">และอีก '+(g.n-g.lines.length)+' รายการ</span>':'')}).join(''):'<span class="muted">ตอนนี้ไม่มีเรื่องที่ต้องแจ้ง จึงไม่ส่งอีเมล</span>'})
  .catch(function(e){var b=$('nfPv');if(n===pvN&&b)b.textContent=e.message||'โหลดตัวอย่างไม่ได้'})}
function er(m){var x=$('nfEr');if(x)x.textContent=m||''}
function save(btn){if(E.on&&!E.to.length)return er('เลือกผู้รับก่อนเปิดใช้');btn.disabled=true;er('');apiCall('/app/admin/notifs',{method:'POST',body:E}).then(function(j){D.rev=j.rev;D.topics=j.topics;var on=E.on;closeModal();E=null;draw();toast(on?'เปิดใช้แล้ว':'บันทึกแล้ว ยังไม่ส่งอีเมล')}).catch(function(e){btn.disabled=false;er(e.message||'บันทึกไม่สำเร็จ')})}
function test(btn){btn.disabled=true;er('');apiCall('/app/admin/notifs/test',{method:'POST',body:{key:E.key}}).then(function(){toast('ส่งตัวอย่างไปที่อีเมลของคุณแล้ว');setTimeout(load,4000)}).catch(function(e){btn.disabled=false;er(e.message||'ส่งไม่สำเร็จ')})}
VIEWS.notif=function(){return ME?'<div id="nfLive"></div>':old()};
VIEWS.notif.after=function(){if(!ME){if(old.after)old.after();return}draw();if(!D||Date.now()-at>3e4)load()};
document.addEventListener('click',function(ev){var el=ev.target.closest&&ev.target.closest('[data-nf]');if(!el||!ME)return;var a=el.dataset.nf;if(a==='again'){msg='';D=null;draw();load();return}if(a==='set'){edit(el.dataset.v);return}if(a==='del'){E.to=E.to.filter(function(c){return c!==el.dataset.v});$('nfChips').innerHTML=chips();$('nfAdd').innerHTML=opts();return}if(a==='save'){save(el);return}if(a==='test'){test(el);return}if(a==='more')N+=20;else{F=a==='bad'?'bad':'';N=5}draw()});
document.addEventListener('change',function(ev){var t=ev.target,k=t.dataset&&t.dataset.nfe;if(!E||!ME)return;if(t.id==='nfAdd'){if(t.value&&E.to.indexOf(t.value)<0)E.to.push(t.value);$('nfChips').innerHTML=chips();t.innerHTML=opts();er('');return}
  if(!k)return;E[k]=k==='on'?t.checked:k==='days'?Math.min(90,Math.max(0,Math.round(+t.value||0))):t.value;if(k==='days'){t.value=E.days;clearTimeout(pvT);pvT=setTimeout(preview,200)}});
var lo=logout;logout=function(){seq++;busy=0;D=null;E=null;F='';N=5;msg='';lo()};
})();
