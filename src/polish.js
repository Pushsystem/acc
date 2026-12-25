/* Push Media Center · เก็บงานหน้าตา (2026-12-12)
 * 1 ไอคอนเส้นชุดเดียวแทน emoji (เมนู แถบบน แท็บ การ์ด) · 3 โครงหน้าเทาระหว่างโหลด · 4 ป้ายสถานะสีเดียวกันทุกหน้า
 * 5 หัวเพจ: คำอธิบายใต้ชื่อหน้า + ปุ่มสลับโหมดมืดตำแหน่งเดียวกันทุกหน้า · 6 ตารางยาว: หัวตารางติดบน · 7 โหมดมืด (ปุ่มมุมขวาบน · จำในเครื่อง) · 9 หน้า login ไม่โชว์โหมดทดลอง (เปิดด้วย ?demo=1) */
(function(){
var P={home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 inbox:'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/>',
 wallet:'<rect x="2" y="6" width="20" height="14" rx="2.5"/><path d="M2 10h20M16 15h2"/><path d="M6 6V4.5A1.5 1.5 0 0 1 7.5 3H17"/>',
 brief:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M2 13h20"/>',
 clip:'<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h4"/>',
 check:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8 12 3 3 5-6"/>',
 cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
 chart:'<path d="M3 3v18h18"/><path d="M8 17v-6M13 17V7M18 17v-4"/>',
 file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
 trend:'<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
 trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
 ship:'<path d="M2 20c2 1 4 1 6 0s4-1 6 0 4 1 6 0"/><path d="M4 17 3 12h18l-2 5M6 12V7h12v5M12 4v3"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 db:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
 gear:'<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
 link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
 sync:'<path d="M21 12a9 9 0 0 1-15.5 6.3L3 16M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5M3 21v-5h5"/>',
 users:'<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3"/>',
 bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/>',
 key:'<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3 21 2M16 7l3 3M18 5l2 2"/>',
 save:'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
 out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
 alarm:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3"/>',
 undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
 flask:'<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/>',
 pin:'<path d="M12 17v5M9 10.8V4h6v6.8l2 3.2H7z"/>',
 moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>'};
var E={'🏠':'home','📥':'inbox','💰':'wallet','💼':'brief','📋':'clip','✅':'check','🗓️':'cal','🗓':'cal','📅':'cal','📊':'chart','📑':'file','🧾':'file','📈':'trend','🏆':'trophy','🚢':'ship','🗂️':'folder','🗂':'folder',
 '🗄️':'db','🗄':'db','⚙️':'gear','⚙':'gear','🔗':'link','🔄':'sync','👥':'users','🔔':'bell','🔑':'key','💾':'save','⇥':'out','⏰':'alarm','↩️':'undo','↩':'undo','🧪':'flask','📌':'pin'};
function svg(k,c){return '<svg class="pi'+(c?' '+c:'')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+P[k]+'</svg>'}
window.pmIcon=svg;
var RE=new RegExp('('+Object.keys(E).sort(function(a,b){return b.length-a.length}).map(function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')\uFE0F?','g');
var ZONES='.side,.top,.banner,.rq-ty,.rq-co,.tabs,.tile .ic,.hl-tk .ic,.page>h2,.page .hl-t,.trk-nav,.ic';
function iconize(root){
  (root||document).querySelectorAll(ZONES).forEach(function(z){
    var w=document.createTreeWalker(z,NodeFilter.SHOW_TEXT,null),L=[],n;while((n=w.nextNode()))if(RE.test(n.nodeValue)){RE.lastIndex=0;L.push(n)}RE.lastIndex=0;
    L.forEach(function(t){if(!t.parentNode||/^(OPTION|SELECT|TEXTAREA|SCRIPT|STYLE|TITLE)$/.test(t.parentNode.nodeName)||t.parentNode.closest('svg'))return;
      var f=document.createElement('span');f.innerHTML=t.nodeValue.replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]}).replace(RE,function(m,k){return svg(E[k])});
      while(f.firstChild)t.parentNode.insertBefore(f.firstChild,t);t.parentNode.removeChild(t)})})}
window.pmIconize=iconize;
// 3 โครงหน้าเทา
function skel(){document.querySelectorAll('.empty,.hl-e').forEach(function(e){if(e.dataset.sk||e.children.length&&!e.querySelector('br'))return;var t=e.textContent.trim();if(!/^กำลังโหลด/.test(t))return;
  e.dataset.sk='1';e.classList.add('sk-box');e.innerHTML='<span class="sk-sr">'+t+'</span><i class="sk" style="width:38%"></i><i class="sk" style="width:92%"></i><i class="sk" style="width:84%"></i><i class="sk" style="width:66%"></i>'})}
// 4 ป้ายสถานะ: สีเดียวกันทุกหน้า (รอหัวหน้า ส้ม · รอการเงิน น้ำเงิน · รอผู้บริหาร ชมพู · อนุมัติ เขียว · ส่งกลับ/ไม่อนุมัติ แดง)
if(typeof statusPill==='function'){var sp=statusPill;statusPill=function(r){var h=sp(r),c=r.status==='approved'?'st-ok':r.status==='rejected'||r.status==='returned'?'st-bad':r.status==='cancelled'?'st-off':
  /รอผู้ขอโอน|ตรวจสลิป/.test(h)?'st-fin':r.step===0?'st-mgr':r.step===1?'st-fin':'st-exe';return h.replace('class="pill ','class="pill '+c+' ')}}
// 5 หัวเพจ
var DESC={home:'ภาพรวมงานและตัวเลขสำคัญวันนี้',inbox:'คำขอที่รอคุณพิจารณา',pc:'เบิกค่าใช้จ่ายย่อย · Push Media',pl:'เบิกค่าใช้จ่ายย่อย · Push Logix',adv:'ยืมเงินล่วงหน้าไปหน้างาน · Push Media',pladv:'ยืมเงินล่วงหน้าไปหน้างาน · Push Logix',
 clr:'เคลียร์เงินยืมพร้อมแนบใบเสร็จ · Push Media',plclr:'เคลียร์เงินยืมพร้อมแนบใบเสร็จ · Push Logix',room:'จองห้องประชุมและดูตารางห้อง',finrep:'สรุปคำขอเบิกทุกประเภท',income:'รายรับ รายจ่าย และการเก็บเงิน จาก PEAK',
 comm:'ค่าคอมมิชชั่นฝ่ายขาย',track:'สถานะสินค้านำเข้า งวดโอน และ Forward',tracklist:'แผนวางบิลรายงวดของแต่ละโปรเจกต์',peak:'เอกสารและข้อมูลหลักจาก PEAK',webhook:'การแจ้งเตือนทันทีจาก PEAK เมื่อเอกสารเปลี่ยน',odoo:'คู่ใช้งานจริง: ส่งผู้ติดต่อ สินค้า และ PO จาก Odoo ไป PEAK',p2o:'คู่ทดสอบ: Odoo dev ⇄ PEAK UAT ทั้ง 2 ทาง',
 people:'รายชื่อพนักงานจากระบบ HR',notif:'เรื่องที่ระบบส่งอีเมลให้พนักงาน',audit:'ประวัติการแก้ไขข้อมูลทุกระบบ',perm:'สิทธิ์ของทุกระบบและสายอนุมัติ',backup:'สำรองฐานข้อมูลไป Google Drive ทุกคืน'};
var top=document.querySelector('.top'),h1=$('pageTitle'),tw=document.createElement('div'),sub=document.createElement('div'),act=document.createElement('div');
tw.className='pg-tw';sub.className='pg-sub';act.className='pg-act';h1.parentNode.insertBefore(tw,h1);tw.appendChild(h1);tw.appendChild(sub);
var who=top.querySelector('.who');who.insertBefore(act,who.firstChild);
// ป้ายข้อมูลจริง / ตัวอย่าง: ย้ายจากแถบบนสุดมาเป็นป้ายเล็กข้างปุ่มโหมดมืด · กดเพื่อดูรายละเอียด
var chip=document.querySelector('.banner');if(chip){chip.classList.add('chip');chip.setAttribute('role','button');chip.tabIndex=0;who.insertBefore(chip,act);
  chip.onclick=function(e){e.preventDefault();if(!ME)resetDemo();else toast(chip.title)};chip.onkeydown=function(e){if(e.key==='Enter'||e.key===' ')chip.onclick(e)}}
function head(){sub.textContent=DESC[VIEW]||'';var a=(window.pmLangBtn?pmLangBtn():'')+'<button class="pg-theme" title="สลับโหมดมืด / สว่าง" onclick="pmTheme()">'+svg(dark()?'sun':'moon')+'</button>';if(act._h!==a){act.innerHTML=a;act._h=a}}
// 6 ตารางยาว: กรอบสูงพอดีจอ หัวตารางติดบน (ไม่เบลอ เพื่อให้เลื่อนลื่น)
function tables(){document.querySelectorAll('.page .tbl-wrap').forEach(function(w){var n=w.querySelectorAll('tbody tr').length;w.classList.toggle('tall',n>15&&w.id!=='tlWrap'&&!w.dataset.stk)})}
// 7 โหมดมืด
function dark(){return document.documentElement.classList.contains('pm-dark')}
window.pmTheme=function(){var d=!dark();document.documentElement.classList.toggle('pm-dark',d);store('pmc_theme',d?'dark':'light');render()};
if(store('pmc_theme')==='dark')document.documentElement.classList.add('pm-dark');
// 9 หน้า login
if(!/[?&]demo=1/.test(location.search)){var dt=document.querySelector('#login details');if(dt)dt.style.display='none'}
var dn=document.querySelector('#login .demo-note');if(dn){dn.className='demo-note lg-welcome';dn.innerHTML='ยินดีต้อนรับ · เข้าด้วยบัญชี Google ของบริษัท (@push.co.th หรือ @pushlogix.com) หรือเข้าผ่าน pct ด้วย LINE · ระบบตรวจสิทธิ์จากรายชื่อพนักงานใน HR'}
iconize(document.getElementById('login'));
/* แถบบนสุดเมื่อล็อกอินจริง: ไม่มีคำว่า "โหมดทดลอง" · เขียว = ข้อมูลจริง · เหลือง = หน้านี้ยังเป็นข้อมูลตัวอย่าง */
var SMP={room:1,track:1,audit:1};
function stamp(){var b=chip;if(!b)return;b.style.background=b.style.color='';if(!ME){b.classList.remove('real');b.textContent='โหมดทดลอง';b.title='ข้อมูลตัวอย่าง · กดเพื่อล้างข้อมูลทดลอง';return}
  if(/โหมดทดลอง/.test(b.textContent))b.textContent=SMP[VIEW]||VIEW==='income'&&S.incCo==='pl'?'⚠️ หน้านี้ยังเป็นข้อมูลตัวอย่าง ยังไม่ใช่ข้อมูลจริง':'✅ ข้อมูลจริง';
  if(ME.nosave&&{tracklist:1,income:1,comm:1}[VIEW]){b.classList.remove('real');b.style.background='#fef3c7';b.style.color='#92400e';b.textContent='🧪 ทดสอบ · แก้แล้วไม่บันทึก';b.title='ข้อมูลจริง แต่การแก้ไขในหน้านี้จะไม่ถูกบันทึก · โหลดหน้าใหม่แล้วกลับเป็นค่าเดิม';return}
  var t=b.textContent,ok=/^✅/.test(t),mix=/ตัวอย่าง/.test(t),ts=/ช่วงทดสอบ/.test(t),s=t.replace(/^[^\wก-๙]+/,'');
  b.classList.toggle('real',ok&&!mix&&!ts);b.title=s;b.textContent=ok?(mix?'จริงบางส่วน':ts?'ช่วงทดสอบ':'ข้อมูลจริง'):mix?'ข้อมูลตัวอย่าง':s}
var r0=render;render=function(){r0();try{stamp();head();iconize(document.getElementById('app'));skel();tables()}catch(e){console.error(e)}};
var rn=renderNav;renderNav=function(){rn.apply(this,arguments);try{iconize(document.querySelector('.side'))}catch(e){}};
})();
