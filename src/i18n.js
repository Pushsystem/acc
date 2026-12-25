/* โหมดภาษา TH / EN · แปลเฉพาะข้อความของระบบตอนแสดงผล (พจนานุกรม assets/en.json: "ไทย":"อังกฤษ", ตัวเลข = #)
 * ข้อมูลที่คนกรอก (ชื่อลูกค้า โปรเจกต์ คอมเมนต์) ไม่อยู่ในพจนานุกรม จึงแสดงตามเดิม · เอกสารพิมพ์ (.rq-doc) เป็นไทยเสมอ
 * โค้ดส่วนอื่นอ่าน textContent ได้ข้อความไทยเดิมเสมอ เงื่อนไขที่เทียบข้อความไทยจึงไม่พัง
 * เพิ่มข้อความไทยใหม่ในเว็บ → เพิ่มคำแปลใน assets/en.json ด้วย (ไม่มี = แสดงไทย) */
(function(){
var URL_EN='assets/en.json?v=__EN_V__',H=document.documentElement,D=null,lang='th',ob=null,cache=new Map(),rec=new WeakMap(),
  TH=/[\u0e00-\u0e3e\u0e40-\u0e7f]/,NUM=/\d[\d,.]*\d|\d/g,SKIP='script,style,textarea,.rq-doc,.no-i18n,[contenteditable="true"]',ATTR=['title','placeholder','aria-label','label'],
  
  /* ช่องที่เป็นชื่อคน: ไม่แปล (ชื่อเล่นบางคนตรงกับคำในระบบ) */
  NAME='.avatar,.pp-av,.pp-n b,.pp-r b,.oc-b b,.pm-w b,.nf-c',MON='Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec',
  /* คำที่แปลได้แม้ข้อความที่ติดกันเป็นข้อมูลคนกรอก เช่น "ถึง <ชื่อ>" */
  PRE={},SUF={};
'ถึง|โดย|จาก|ของ|ให้|เป็น|ใน|กับ|ลบ|แก้|แก้ไข|เพิ่ม|เปลี่ยน|เปลี่ยนเป็น|เปลี่ยนจาก|ถอด|เอา|ส่งให้|ส่งต่อให้|ส่งกลับให้|บันทึกโดย|แก้ไขโดย|อนุมัติโดย|ยกเลิกโดย|ยื่นโดย|เช็กอินแล้วโดย|เช็กอินแล้ว โดย|ขึ้นกับ|หัวหน้า|ผู้ขอ|ผู้อนุมัติ|ผู้รับผิดชอบ|เหตุผล|หมายเหตุ|ความเห็น|สวัสดี|สวัสดีตอนเช้า|สวัสดีตอนบ่าย|สวัสดีตอนเย็น|เจ้าของงาน|ย้ายไป Team|แจ้ง|รออนุมัติที่|รอ|งานของ|ลูกค้า|ผู้ขาย|โปรเจกต์|ค้นหา|ไม่พบ|ไม่พบโปรเจกต์|ระงับการเข้าระบบของ|ผู้จอง|ถูกส่งกลับโดย|สำเนาถึง|เรียนคุณ|ใช้ตัวกรอง|บันทึกตัวกรอง|คุณกำลังยกเลิกการจองของ|กำลังประชุม|ดูเฉพาะ|ต่อที่|ไม่พบผู้ขายที่ตรงกับ|ไม่พบบัญชีที่ตรงกับ|ไม่พบโครงการที่ตรงกับ|แก้ล่าสุด|ผู้แก้ไข|ลบไฟล์|เปิดไฟล์|ทีม|แผนก|ตำแหน่ง|ชื่อเล่น'.split('|').forEach(function(x){PRE[x]=1});
'แล้ว|ออก|ออก?|หายไป|ไม่พอ|อยู่แล้ว|มีอยู่แล้ว|เป็น Admin แล้ว|ออกจาก Admin แล้ว|เป็นผู้ดูแลระบบ? จะเห็นทุกเมนูและจัดการสิทธิ์ของทุกคนได้|ออกจากผู้ดูแลระบบ?'.split('|').forEach(function(x){SUF[x]=1});
function look(s){var n=[],k=s.replace(NUM,function(x){n.push(x);return '#'}),e=D[k];if(e==null){k=k.replace(/\s+/g,' ');e=D[k]}if(e==null)return null;var i=0;return e.replace(/#/g,function(){return n[i++]})}
/* ข้อความหนึ่งชิ้น: ทั้งชิ้นก่อน แล้วค่อยต่อจากวลีที่รู้จักยาวสุด */
function piece(s){if(!TH.test(s))return s;var e=look(s);if(e!=null)return e;
  var g=/^(สวัสดี\S*?)\s*คุณ(?!ภาพ)(.+)$/.exec(s);if(g&&(e=look(g[1]))!=null)return e+' '+g[2];g=/^เอา (.+) ออก$/.exec(s);if(g)return 'Remove '+g[1];
  g=/^(.+?) และอีก (\d+) คน$/.exec(s);if(g)return g[1]+' and '+g[2]+' more';
  var m=/^([^\u0e00-\u0e7fA-Za-z0-9“(]*)([\s\S]*?)([\s:·,;+=|\-–—→.…!?✓↗›▾▸)”]*)$/.exec(s);if(m&&m[2]!==s&&m[2]){e=look(m[2]);if(e!=null)return m[1]+e+m[3]}
  var T=s.split(/(\s+|\d[\d,.]*\d|\d|[“”"'():;,·—–→\/฿%×≥≤<>=+\[\]*]|-(?=\s)|[^\u0000-\u0e7f\u2010-\u2027]+)/).filter(function(x){return x}),out=[],i=0,un=0;
  while(i<T.length){var j=Math.min(T.length,i+40),hit=null;if(!/^\s+$/.test(T[i]))for(;j>i;j--){if(/^\s+$/.test(T[j-1]))continue;var c=T.slice(i,j).join('');if(!TH.test(c))continue;hit=look(c);if(hit!=null){out.push({s:c,e:hit});i=j;break}}
    if(hit==null){var u=TH.test(T[i]);if(u)un++;out.push({s:T[i],u:u});i++}}
  if(un){var a=out.findIndex(function(x){return x.u}),z=out.length-1;while(z>=0&&!out[z].u)z--;var any=false;
    out.forEach(function(x,k){if(x.e==null)return;var gap=k<a?out.slice(k+1,a).every(function(y){return y.e!=null||!TH.test(y.s)}):false;if((k<a&&gap&&PRE[x.s]&&(out[k+1]&&/^[\s“:(]/.test(out[k+1].s)))||(k>z&&SUF[x.s]))any=true;else x.e=null});if(!any)return s.replace(/ \+(\d+) โปรเจกต์$/,' +$1 more')}
  var r='';out.forEach(function(x){var t=x.e!=null?x.e:x.s;if(x.e!=null&&/[A-Za-z0-9.)]$/.test(r)&&/^[A-Za-z0-9(]/.test(t))r+=' ';else if(x.e==null&&/^[A-Za-z0-9]/.test(t)&&/[A-Za-z]$/.test(r))r+=' ';r+=t});
  return r.replace(/ {2,}/g,' ')}
function tr(s){if(!D||!TH.test(s))return s;var c=cache.get(s);if(c!=null)return c;
  var m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),r=piece(m[2]);
  if(r===m[2])r=m[2].split(/(\s+·\s+|\n+)/).map(function(p){return /^(\s+·\s+|\n+)$/.test(p)?p:piece(p)}).join('');
  if(r!==m[2])r=r.replace(new RegExp('\\b('+MON+')\\.? ?(\\d\\d)(?![\\d:.,])','g'),'$1 25$2').replace(/\s+$/,'');
  r=m[1]+r+m[3];if(cache.size>30000)cache.clear();cache.set(s,r);return r}
function skip(el){return !el||!el.closest||!!el.closest(SKIP)}
function text(n){var s=n.data,q=rec.get(n);if(q&&s===q.en)return;if(!TH.test(s)){if(q)rec.delete(n);return}var p=n.parentNode;if(p&&p.nodeType===1&&(skip(p)||p.closest(NAME)||p.matches('.pp-h h2,.who .nm')))return;
  var e=s.trim()==='ใหม่'&&p&&p.nodeName==='TH'?'New':tr(s);if(e===s)return;if(p&&p.nodeName==='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',p.text);rec.set(n,{th:s,en:e});n.data=e}
function attrs(el){for(var i=0;i<ATTR.length;i++){var a=ATTR[i],s=el.getAttribute(a);if(!s||!TH.test(s))continue;if(el.closest('.rq-doc,.no-i18n'))return;var e=tr(s);if(e===s)continue;var q=rec.get(el)||{};q[a]={th:s,en:e};rec.set(el,q);el.setAttribute(a,e)}}
function walk(root){if(root.nodeType===3)return text(root);if(root.nodeType!==1)return;var w=document.createTreeWalker(root,5),n=root;while(n){if(n.nodeType===3)text(n);else attrs(n);n=w.nextNode()}}
/* อ่านกลับเป็นไทยเดิม */
var pT=Object.getOwnPropertyDescriptor(Node.prototype,'textContent'),pO=Object.getOwnPropertyDescriptor(HTMLOptionElement.prototype,'text'),clone=Node.prototype.cloneNode;
function orig(n){var q=rec.get(n);return q&&q.en===n.data?q.th:n.data}
function read(el){var r='',w=document.createTreeWalker(el,4),n;while(n=w.nextNode())r+=orig(n);return r}
function patch(yes){
  Object.defineProperty(Node.prototype,'textContent',yes?{configurable:true,enumerable:true,set:pT.set,get:function(){return this.nodeType===3?orig(this):this.nodeType===1||this.nodeType===11?read(this):pT.get.call(this)}}:pT);
  Object.defineProperty(HTMLOptionElement.prototype,'text',yes?{configurable:true,enumerable:true,set:pO.set,get:function(){return read(this).replace(/\s+/g,' ').trim()}}:pO);
  Node.prototype.cloneNode=yes?function(deep){var c=clone.call(this,deep);if(this.nodeType===3){var o=orig(this);if(o!==c.data)c.data=o}else if(deep){var a=document.createTreeWalker(this,4),b=document.createTreeWalker(c,4),x,y;while((x=a.nextNode())&&(y=b.nextNode())){var t=orig(x);if(t!==y.data)y.data=t}}return c}:clone}
function start(){if(lang!=='en'||!D||ob)return;patch(true);walk(H);
  ob=new MutationObserver(function(L){for(var i=0;i<L.length;i++){var m=L[i];if(m.type==='childList')m.addedNodes.forEach(function(n){if(n.isConnected)walk(n)});else if(m.type==='characterData')text(m.target);else attrs(m.target)}});
  ob.observe(H,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR})}
function stop(){if(!ob)return;ob.disconnect();ob=null;patch(false);var w=document.createTreeWalker(H,5),n=H;while(n){var q=rec.get(n);if(q){if(n.nodeType===3){if(n.data===q.en)n.data=q.th}else ATTR.forEach(function(a){if(q[a]&&n.getAttribute(a)===q[a].en)n.setAttribute(a,q[a].th)});rec.delete(n)}n=w.nextNode()}}
function load(){return D?Promise.resolve():fetch(URL_EN).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){D=j})}
/* หน้าล็อกอิน: ปุ่ม Google เปลี่ยนภาษาได้ตอนโหลดสคริปต์เท่านั้น จึงโหลดหน้าใหม่ */
var boot=1;function gbtn(){if(!boot&&!window.ME&&!window.ROLE)location.reload()}
window.pmLang=function(l){if(l===lang)return;if(l!=='en'){lang='th';H.lang='th';store('pmc_lang','th');stop();gbtn();return}
  lang='en';H.lang='en';load().then(function(){store('pmc_lang','en');start();gbtn()}).catch(function(){if(lang!=='en')return;lang='th';H.lang='th';toast('โหลดภาษาอังกฤษไม่สำเร็จ ลองใหม่อีกครั้ง')})};
window.pmLangBtn=function(){return '<span class="pg-lang no-i18n" role="group" aria-label="ภาษา / Language"><button lang="th" onclick="pmLang(\'th\')" title="ภาษาไทย">TH</button><button lang="en" onclick="pmLang(\'en\')" title="English">EN</button></span>'};
window.pmTr=tr;
document.addEventListener('DOMContentLoaded',function(){var b=document.querySelector('.login-box'),o=document.querySelector('.side .sb-out'),d;if(b)b.insertAdjacentHTML('afterbegin','<div class="lg-lang">'+pmLangBtn()+'</div>');if(o){d=document.createElement('div');d.className='sb-lang';d.innerHTML=pmLangBtn();o.parentNode.insertBefore(d,o)}});
if(store('pmc_lang')==='en')pmLang('en');setTimeout(function(){boot=0},1500);
})();
