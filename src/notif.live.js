/* Push Media Center · ศูนย์แจ้งเตือน ข้อมูลจริง (Worker /app/notifs) · อ่านอย่างเดียว */
(function(){
var D=null,F='',N=10,seq=0,busy=0,at=0,msg='',old=VIEWS.notif;
/* เรื่องที่ระบบส่งจริงตอนนี้ (ตรงกับ queueNotif ใน Worker) */
var ON=[['มีคำขอรออนุมัติ','ผู้อนุมัติขั้นถัดไป'],['อนุมัติครบ ไม่อนุมัติ หรือส่งกลับให้แก้','ผู้ขอ'],['ต้องโอนเงินคืน หรือแนบสลิปใหม่','ผู้ขอ และการเงิน']];
var OFF=['Due รับชำระ','Retention','คอมมิชชั่น','Project Tracklist','Project Tracking','ข้อมูล PEAK','จองห้องประชุม','รายงานการเงินประจำเดือน'];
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
    '<section class="card"><div class="nf-h"><h3>ส่งล่าสุด</h3><div><button class="btn sm'+(F?'':' pri')+'" data-nf="all">ทั้งหมด</button> <button class="btn sm'+(F?' pri':'')+'" data-nf="bad">ส่งไม่ถึง'+(nb?' · '+nb:'')+'</button></div></div>'+(h||'<p class="empty">'+(F?'ไม่มีอีเมลที่ส่งไม่ถึง':'ยังไม่มีการแจ้งเตือน')+'</p>')+(L.length>N?'<button class="btn nf-m" data-nf="more">ดูเพิ่ม</button>':'')+'</section>'+
    '<section class="card"><h3>แจ้งเรื่องอะไรบ้าง</h3><p class="small muted">คำขอเบิกเงิน · ส่งทางอีเมลทันที</p><dl class="nf-r">'+ON.map(function(r){return '<dt>'+r[0]+'</dt><dd>'+r[1]+'</dd>'}).join('')+'</dl><details><summary>ระบบที่ยังไม่เปิดแจ้งเตือน ('+OFF.length+')</summary><p>'+OFF.join(' · ')+'</p></details></section></div>'}
VIEWS.notif=function(){return ME?'<div id="nfLive"></div>':old()};
VIEWS.notif.after=function(){if(!ME){if(old.after)old.after();return}draw();if(!D||Date.now()-at>3e4)load()};
document.addEventListener('click',function(ev){var el=ev.target.closest&&ev.target.closest('[data-nf]');if(!el||!ME)return;var a=el.dataset.nf;if(a==='again'){msg='';D=null;draw();load();return}if(a==='more')N+=20;else{F=a==='bad'?'bad':'';N=10}draw()});
var lo=logout;logout=function(){seq++;busy=0;D=null;F='';N=10;msg='';lo()};
})();
