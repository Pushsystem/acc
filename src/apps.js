/* ปุ่มสลับระบบ (แถบบนขวา · 2026-12-16): รายการ ลิงก์ ไอคอน อยู่ใน Worker (/app/apps) · ผู้ดูแลแก้เองจากปุ่ม "จัดการระบบ" */
(function(){
var D=null,ED=null,at=0,seq=0,KEY='pmc_apps',ADM=false;
var P='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
var IC='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/></svg>';
var framed=window.top!==window.self;   // เปิดซ้อนอยู่ในหน้าอื่น → เปิดแท็บใหม่
var w=document.createElement('div');w.className='apw';
w.innerHTML='<button class="pg-theme" id="apBtn" type="button" title="สลับระบบ" aria-label="สลับระบบ" aria-haspopup="true" aria-expanded="false">'+IC+'</button><div class="app-pop" id="apPop" hidden></div>';
document.querySelector('.top .who').insertBefore(w,$('whoName'));
var b=$('apBtn'),p=$('apPop');
function set(o){p.hidden=!o;b.setAttribute('aria-expanded',o?'true':'false')}
function ico(a){return a.icon&&/^data:image\/(png|webp|jpeg);base64,/.test(a.icon)?'<i class="im"><img src="'+esc(a.icon)+'" alt=""></i>':'<i style="background:'+(/^#[0-9a-f]{6}$/i.test(a.color)?a.color:'#1877DB')+'">'+esc((a.name||'?').slice(0,a.name.length>1&&/^HR/.test(a.name)?2:1))+'</i>'}
function safe(u){return /^https:\/\//i.test(u||'')?u:''}
function draw(){var L=((D&&D.apps)||[]).filter(function(a){return a.on&&safe(a.url)});
  p.innerHTML='<div class="ap-h">สลับระบบ</div>'+(D?(L.length?'<div class="ap-g">'+L.map(function(a){return '<a class="ap-i" href="'+esc(a.url)+'"'+(framed||a.tab?' target="_blank"':'')+' rel="noopener">'+ico(a)+'<b>'+esc(a.name)+'</b></a>'}).join('')+'</div>':'<div class="ap-e">ยังไม่มีระบบในรายการ</div>'):'<div class="ap-e">กำลังเตรียมรายการ…</div>')+
   (ADM&&D&&D.manage?'<button class="ap-m" type="button" id="apMan">จัดการระบบ</button>':'');
  if($('apMan'))$('apMan').onclick=function(){set(false);manage()}}
function keep(){store(KEY,{apps:D.apps.filter(function(a){return a.on})})}
function pull(force){if(!ME||(!force&&Date.now()-at<60000))return Promise.resolve();at=Date.now();var s=seq;
  return apiCall('/app/apps').then(function(j){if(s!==seq)return;D=j;ADM=!!j.manage;keep();draw()}).catch(function(e){at=0;if(!D&&s===seq){p.innerHTML='<div class="ap-e">โหลดรายการไม่ได้ · ลองใหม่อีกครั้ง</div>'}if(force)throw e})}
b.onclick=function(e){e.stopPropagation();if(p.hidden){if(!D){var c=store(KEY);if(c&&Array.isArray(c.apps))D={apps:c.apps}}if(!ME&&!D)D={apps:[{name:'HR (pct)',url:PCT_URL,color:'#1B3A6B',on:true}]};draw();pull()}set(p.hidden)};
document.addEventListener('click',function(e){if(!p.hidden&&!p.contains(e.target))set(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!p.hidden){set(false);b.focus()}});
var st=start;start=function(){st();pull()};
var lo=logout;logout=function(){seq++;D=null;ED=null;ADM=false;at=0;set(false);store(KEY,{});return lo.apply(this,arguments)};

/* ── จัดการระบบ (ผู้ดูแล) ── */
function manage(){openModal('<h2>จัดการระบบ</h2><p class="muted">กำลังเตรียมรายการ…</p>');pull(true).then(list).catch(function(e){openModal('<h2>จัดการระบบ</h2><p>'+esc(e.message)+'</p><div class="row"><span class="sp"></span><button class="btn" onclick="closeModal()">ปิด</button></div>')})}
function list(){var L=D.apps;ED=null;
  openModal('<h2>จัดการระบบ</h2><p class="small muted">รายการที่ทุกคนเห็นในปุ่มสลับระบบ · ลำดับบนสุดแสดงก่อน</p><div class="apm">'+
   (L.length?L.map(function(a,i){return '<div class="apm-r'+(a.on?'':' off')+'">'+ico(a)+'<div class="apm-t"><b>'+esc(a.name)+'</b><small>'+(a.on?'':'ปิดอยู่ · ')+(a.url?esc(a.url):'ยังไม่ใส่ลิงก์')+'</small></div>'+
     '<button class="btn sm" data-ap="up" data-i="'+i+'" aria-label="เลื่อนขึ้น" title="เลื่อนขึ้น"'+(i?'':' disabled')+'>'+P+'<path d="M6 15l6-6 6 6"/></svg></button><button class="btn sm" data-ap="dn" data-i="'+i+'" aria-label="เลื่อนลง" title="เลื่อนลง"'+(i<L.length-1?'':' disabled')+'>'+P+'<path d="M6 9l6 6 6-6"/></svg></button><button class="btn sm" data-ap="ed" data-i="'+i+'">แก้ไข</button></div>'}).join(''):'<p class="muted">ยังไม่มีระบบ</p>')+
   '</div><div class="row" style="margin-top:14px"><button class="btn pri" data-ap="add">+ เพิ่มระบบ</button><span class="sp"></span><button class="btn" onclick="closeModal()">ปิด</button></div>')}
function edit(i){var a=i>=0?D.apps[i]:{name:'',url:'',color:'#1877DB',icon:'',on:true,tab:true};ED={i:i,icon:a.icon};
  openModal('<h2>'+(i>=0?'แก้ไข · '+esc(a.name):'เพิ่มระบบ')+'</h2><div class="apm-f"><div class="field"><label for="apN">ชื่อระบบ *</label><input id="apN" maxlength="40" value="'+esc(a.name)+'" placeholder="เช่น KANNA"></div>'+
   '<div class="field"><label for="apU">ลิงก์ *</label><input id="apU" maxlength="500" inputmode="url" value="'+esc(a.url)+'" placeholder="https://…"></div>'+
   '<div class="field"><label>ไอคอน</label><div class="apm-ic"><span id="apV"></span><label class="btn sm">เลือกรูป<input type="file" id="apF" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden></label><button class="btn sm" id="apX" type="button">ลบรูป</button><label class="small">สีพื้น <input type="color" id="apC" value="'+esc(a.color)+'"></label></div><small class="muted">แนะนำรูปสี่เหลี่ยมจัตุรัส ระบบย่อให้เอง · ไม่ใส่รูปจะใช้ตัวอักษรแรกบนสีพื้น</small></div>'+
   '<label><input type="checkbox" id="apT"'+(a.tab?' checked':'')+'> เปิดในแท็บใหม่</label><label><input type="checkbox" id="apO"'+(a.on||!a.url?' checked':'')+'> แสดงในปุ่มสลับระบบ</label></div>'+
   '<div class="small" id="apE" role="alert" style="color:#c0392b;min-height:1.4em;margin-top:6px"></div><div class="row">'+(i>=0?'<button class="btn bad" data-ap="rm">ลบระบบนี้</button>':'')+'<span class="sp"></span><button class="btn" data-ap="back">ยกเลิก</button><button class="btn pri" data-ap="save">บันทึก</button></div>');
  function pv(){$('apV').innerHTML=ico({name:$('apN').value||'?',color:$('apC').value,icon:ED.icon});$('apX').hidden=!ED.icon}
  pv();$('apN').oninput=$('apC').oninput=pv;$('apX').onclick=function(){ED.icon='';pv()};
  $('apF').onchange=function(){var f=this.files[0],me=ED;this.value='';if(!f)return;$('apE').textContent='';if(f.size>8e6){$('apE').textContent='รูปใหญ่เกิน 8 MB';return}
    shrink(f).then(function(d){if(ED!==me||!$('apV'))return;ED.icon=d;pv()}).catch(function(){if(ED===me&&$('apE'))$('apE').textContent='อ่านรูปนี้ไม่ได้ · ลองไฟล์ PNG หรือ JPG'})};
  setTimeout(function(){if($('apN'))$('apN').focus()},50)}
/* ย่อรูปเป็นจัตุรัส ไม่ตัดขอบ ไม่เกิน 40,000 ตัวอักษรตามที่ Worker รับ */
function shrink(f){return new Promise(function(ok,no){var u=URL.createObjectURL(f),m=new Image();m.onerror=function(){URL.revokeObjectURL(u);no()};
  m.onload=function(){URL.revokeObjectURL(u);var out='';[128,96,64].some(function(S){var c=document.createElement('canvas'),x=c.getContext('2d'),W=m.naturalWidth||S,H=m.naturalHeight||S,k=Math.min(S/W,S/H);c.width=c.height=S;x.imageSmoothingQuality='high';x.drawImage(m,(S-W*k)/2,(S-H*k)/2,W*k,H*k);
    out=c.toDataURL('image/png');if(out.length>40000)out=c.toDataURL('image/webp',.85);return out.length<=40000});out.length<=40000?ok(out):no()};m.src=u})}
function push(L,msg){var bs=document.querySelectorAll('#modalBox [data-ap]');bs.forEach(function(x){x.disabled=true});
  return apiCall('/app/admin/apps',{method:'POST',body:{apps:L,rev:D.rev}}).then(function(j){D=j;keep();draw();list();toast(msg)}).catch(function(e){bs.forEach(function(x){x.disabled=false});if($('apE'))$('apE').textContent=e.message;else{toast(e.message);list()}})}
$('modalBox').addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-ap]');if(!t||!D)return;var k=t.dataset.ap,i=+t.dataset.i,L=D.apps.slice();
  if(k==='add')return edit(-1);if(k==='ed')return edit(i);if(k==='back')return list();
  if(k==='up'||k==='dn'){var j=k==='up'?i-1:i+1,x=L[i];L[i]=L[j];L[j]=x;return push(L,'จัดลำดับแล้ว')}
  if(k==='rm'){if(!t.dataset.ok){t.dataset.ok='1';t.textContent='กดอีกครั้งเพื่อลบ';return}L.splice(ED.i,1);return push(L,'ลบแล้ว')}
  if(k==='save'){var u=$('apU').value.trim(),n=$('apN').value.trim(),on=$('apO').checked;if(u&&!/^[a-z][a-z0-9+.-]*:/i.test(u))u='https://'+u;
    if(!n){$('apE').textContent='ใส่ชื่อระบบ';return}if(on&&!u){$('apE').textContent='ใส่ลิงก์ก่อน หรือเอาเครื่องหมาย "แสดงในปุ่มสลับระบบ" ออก';return}
    var o={id:ED.i>=0?L[ED.i].id:'',name:n,url:u,color:$('apC').value,icon:ED.icon,on:on,tab:$('apT').checked};if(ED.i>=0)L[ED.i]=o;else L.push(o);push(L,'บันทึกแล้ว')}});
})();
