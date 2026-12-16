/* ปุ่มสลับระบบ (แถบบนขวา · 2026-12-16): หน้าตาแบบเดียวกับ pct · ไม่แสดงระบบตัวเอง
 * u = ลิงก์ตรง · ไม่มี u = เปิด pct แล้วกดสลับระบบต่อ (ยังไม่มีลิงก์ หรือเป็นลิงก์ภายในที่ใส่ใน repo สาธารณะไม่ได้) */
(function(){
var APPS=[
 {n:'HR (pct)',u:PCT_URL,l:'HR',c:'#1B3A6B'},
 {n:'KANNA',l:'K',c:'#0E9F6E'},
 {n:'PEAK',u:'https://secure.peakaccount.com/',l:'P',c:'#2196F3',t:1},
 {n:'odoo',l:'o',c:'#875A7B'},
 {n:'แบบฟอร์ม การเบิกจ่าย',l:'฿',c:'#5B7DB1'}];
var IC='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/></svg>';
var framed=window.top!==window.self;   // เปิดซ้อนอยู่ในหน้า pct → เปิดแท็บใหม่ (กรอบของ pct ไม่ให้เปลี่ยนหน้าหลัก)
var w=document.createElement('div');w.className='apw';
w.innerHTML='<button class="pg-theme" id="apBtn" type="button" title="สลับระบบ" aria-label="สลับระบบ" aria-haspopup="true" aria-expanded="false">'+IC+'</button><div class="app-pop" id="apPop" hidden><div class="ap-h">สลับระบบ</div><div class="ap-g">'+
 APPS.map(function(a){return '<a class="ap-i" href="'+(a.u||PCT_URL)+'"'+(framed||a.t?' target="_blank"':'')+' rel="noopener"'+(a.u?'':' title="เปิด pct แล้วกดปุ่มสลับระบบ มุมขวาบน"')+'><i style="background:'+a.c+'">'+a.l+'</i><b>'+a.n+'</b>'+(a.u?'':'<small>ผ่าน pct</small>')+'</a>'}).join('')+'</div></div>';
var who=document.querySelector('.top .who'),av=$('whoName');who.insertBefore(w,av);
var b=$('apBtn'),p=$('apPop');function set(o){p.hidden=!o;b.setAttribute('aria-expanded',o?'true':'false')}
b.onclick=function(e){e.stopPropagation();set(p.hidden)};
document.addEventListener('click',function(e){if(!p.hidden&&!p.contains(e.target))set(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!p.hidden){set(false);b.focus()}});
})();
