/* Push Media Center · ลูกเล่นเปลี่ยนหน้า + ตัวเลขวิ่ง · เล่นเฉพาะตอนเปลี่ยนหน้า/แท็บ (ไม่เล่นซ้ำตอนโหลดข้อมูลใหม่ทุก 30 วินาที) */
(function(){
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,last='',tm=0;
function key(){var s=SUB||{};return VIEW+'|'+(s.t||'')+'|'+(s.tab||'')+'|'+(s.it||'')+'|'+(s.k||'')+'|'+(s.co||'')}
function fmt(v,dec){return v.toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec})}
function countUp(el){
  if(el.children.length||el.dataset.cu)return;var txt=el.textContent,parts=[],re=/\d[\d,]*(?:\.\d+)?/g,m,i=0;
  while((m=re.exec(txt))){parts.push(txt.slice(i,m.index));var raw=m[0],d=(raw.split('.')[1]||'').length;parts.push({v:parseFloat(raw.replace(/,/g,'')),d:d});i=m.index+raw.length}
  parts.push(txt.slice(i));if(!parts.some(function(p){return typeof p==='object'&&p.v>1}))return;
  el.dataset.cu='1';var t0=performance.now(),D=700;
  (function step(t){var k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);
    el.textContent=parts.map(function(p){return typeof p==='object'?fmt(k<1?p.v*e:p.v,p.d):p}).join('');
    if(k<1&&el.isConnected)requestAnimationFrame(step)})(t0)}
var r0=render;render=function(){r0();if(calm)return;var pg=$('page'),k=key();if(!pg)return;
  // ข้อมูลมาถึงระหว่างเอฟเฟกต์เข้าหน้า → วาดใหม่เฉย ๆ ไม่จางเข้าซ้ำ (เดิมเห็นเป็นหน้ากระพริบ)
  if(k===last){pg.classList.remove('pg-in');return}last=k;
  if(document.documentElement.classList.contains('pm-boot'))return;   // อยู่ใต้หน้ารอ
  pg.classList.remove('pg-in');void pg.offsetWidth;pg.classList.add('pg-in');clearTimeout(tm);tm=setTimeout(function(){pg.classList.remove('pg-in')},1800);
  pg.querySelectorAll('.kpi .v').forEach(countUp)};
var lo=logout;logout=function(){last='';return lo.apply(this,arguments)};
})();
