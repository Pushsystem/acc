/* ปุ่มสลับระบบ (แถบบนขวา · 2026-12-16): กลับไป pct และระบบอื่น
 * รายการระบบตามสิทธิ์อยู่ที่ pct (ต้องล็อกอิน pct จึงออกบัตรผ่านได้) → ระบบอื่นไปต่อจากปุ่มสลับระบบใน pct
 * เพิ่มระบบที่เปิดได้ตรง ๆ: ใส่ใน APPS (repo นี้เป็นสาธารณะ ใส่ได้เฉพาะลิงก์ที่เปิดเผยได้) */
(function(){
var APPS=[
 {n:'pct · ระบบ HR',d:'ลา ลงเวลา และงานบุคคล',u:PCT_URL,l:'pct',c:'#1B3A6B'},
 {n:'ระบบอื่นของบริษัท',d:'เปิด pct แล้วกดปุ่มสลับระบบ มุมขวาบน',u:PCT_URL,l:'…',c:'#64748B'}];
var IC='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/></svg>';
var framed=window.top!==window.self;   // เปิดซ้อนอยู่ในหน้า pct → เปิดแท็บใหม่ (กรอบของ pct ไม่ให้เปลี่ยนหน้าหลัก)
var w=document.createElement('div');w.className='apw';
w.innerHTML='<button class="pg-theme" id="apBtn" type="button" title="สลับระบบ" aria-label="สลับระบบ" aria-haspopup="true" aria-expanded="false">'+IC+'</button><div class="app-pop" id="apPop" hidden><div class="ap-h">สลับระบบ</div>'+
 '<div class="ap-i on"><img src="assets/logo-mark.png?v=202612161" alt=""><span><b>Push Media Center</b><small>กำลังใช้งานอยู่</small></span></div>'+
 APPS.map(function(a){return '<a class="ap-i" href="'+a.u+'"'+(framed?' target="_blank"':'')+' rel="noopener"><i style="background:'+a.c+'">'+a.l+'</i><span><b>'+a.n+'</b><small>'+a.d+'</small></span></a>'}).join('')+'</div>';
var who=document.querySelector('.top .who'),av=$('whoName');who.insertBefore(w,av);
var b=$('apBtn'),p=$('apPop');function set(o){p.hidden=!o;b.setAttribute('aria-expanded',o?'true':'false')}
b.onclick=function(e){e.stopPropagation();set(p.hidden)};
document.addEventListener('click',function(e){if(!p.hidden&&!p.contains(e.target))set(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!p.hidden){set(false);b.focus()}});
})();
