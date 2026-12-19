window.fbHome=function(exec){

const page=document.querySelector('.page');if(!page||page.querySelector('.hgrid'))return;

const CV=k=>getComputedStyle(document.documentElement).getPropertyValue(k).trim();const C={a:CV('--c1')||'#299D91',b:CV('--c2')||'#2F6BFF',c:CV('--c3')||'#E8A33D',grid:'#EDEEF2',ax:'#9F9F9F',ink:'#191919',mut:'#878787',track:'#E8E8E8',ok:'#2E7D4F',wait:'#B7791F',bad:'#C0392B'};
const F='font-family="Sarabun"';
const fmt=n=>n.toLocaleString('en-US');
function card(title,sub,svg,legend,span){return `<div class="card hc" style="grid-column:span ${span}"><div class="hc-h"><div><div class="hc-t">${title}</div>${sub?`<div class="hc-s">${sub}</div>`:''}</div>${legend||''}</div>${svg}</div>`;}
function leg(items){return `<div class="hc-l">${items.map(([c,l])=>`<span><i style="background:${c}"></i>${l}</span>`).join('')}</div>`;}
// stacked columns
function stacked(W,H,cats,series,unit){const pl=44,pb=26,pt=30,iw=W-pl-10,ih=H-pb-pt;const tot=cats.map((_,i)=>series.reduce((s,x)=>s+x.v[i],0));const mx=Math.ceil(Math.max(...tot)/40)*40;
 let s=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
 for(let k=0;k<=4;k++){const v=mx*k/4,y=pt+ih-ih*k/4;s+=`<rect x="${pl}" y="${y}" width="${iw}" height="1" fill="${C.grid}"/><text x="${pl-8}" y="${y+4}" text-anchor="end" ${F} font-size="11" fill="${C.ax}">${v}</text>`;}
 const bw=Math.min(14,iw/cats.length*0.22);
 cats.forEach((c,i)=>{const cx=pl+iw*(i+0.5)/cats.length,th=ih*tot[i]/mx,id='hcs'+W+'_'+i;let y=pt+ih;s+=`<rect x="${cx-bw/2}" y="${pt}" width="${bw}" height="${ih}" rx="${bw/2}" fill="#ECEFF2"/><clipPath id="${id}"><rect x="${cx-bw/2}" y="${pt+ih-th}" width="${bw}" height="${th}" rx="${Math.min(bw/2,th/2)}"/></clipPath><g clip-path="url(#${id})">`;series.forEach((x,j)=>{const h=ih*x.v[i]/mx;s+=`<rect x="${cx-bw/2}" y="${y-h}" width="${bw}" height="${Math.max(0,h-(j?1.5:0))}" fill="${x.c}"/>`;y-=h;});s+='</g>';
  s+=`<text x="${cx}" y="${y-6}" text-anchor="middle" ${F} font-size="11" font-weight="600" fill="${C.ink}">${tot[i]}</text><text x="${cx}" y="${H-8}" text-anchor="middle" ${F} font-size="12" fill="${C.mut}">${c}</text>`;});
 return s+`<text x="4" y="12" ${F} font-size="11" fill="${C.ax}">${unit}</text></svg>`;}
function donut(W,H,items,center,sub){const cx=H/2,cy=H/2,R=H/2-6,r=R-22;const tot=items.reduce((s,x)=>s+x.v,0);let a=-Math.PI/2,s=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
 const arc=(a0,a1)=>{const g=0.03;a0+=g/2;a1-=g/2;const p=(ang,rr)=>[cx+rr*Math.cos(ang),cy+rr*Math.sin(ang)];const L=a1-a0>Math.PI?1:0;const[x0,y0]=p(a0,R),[x1,y1]=p(a1,R),[x2,y2]=p(a1,r),[x3,y3]=p(a0,r);return `M${x0} ${y0}A${R} ${R} 0 ${L} 1 ${x1} ${y1}L${x2} ${y2}A${r} ${r} 0 ${L} 0 ${x3} ${y3}Z`;};
 items.forEach(x=>{const a1=a+2*Math.PI*x.v/tot;s+=`<path d="${arc(a,a1)}" fill="${x.c}"/>`;a=a1;});
 s+=`<text x="${cx}" y="${cy+4}" text-anchor="middle" font-family="Prompt" font-size="24" font-weight="600" fill="${C.ink}">${center}</text><text x="${cx}" y="${cy+22}" text-anchor="middle" ${F} font-size="11" fill="${C.mut}">${sub}</text>`;
 items.forEach((x,i)=>{const y=18+i*24;s+=`<rect x="${H+14}" y="${y-9}" width="10" height="10" rx="2" fill="${x.c}"/><text x="${H+30}" y="${y}" ${F} font-size="12.5" fill="${C.ink}">${x.l}</text><text x="${W-4}" y="${y}" text-anchor="end" ${F} font-size="12.5" font-weight="600" fill="${C.ink}">${x.v}</text>`;});
 return s+'</svg>';}
function lines(W,H,cats,series,unit){const pl=40,pb=26,pt=28,iw=W-pl-60,ih=H-pb-pt;const mx=Math.ceil(Math.max(...series.flatMap(x=>x.v))/4)*4;let s=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
 for(let k=0;k<=4;k++){const v=mx*k/4,y=pt+ih-ih*k/4;s+=`<rect x="${pl}" y="${y}" width="${iw}" height="1" fill="${C.grid}"/><text x="${pl-8}" y="${y+4}" text-anchor="end" ${F} font-size="11" fill="${C.ax}">${v}</text>`;}
 const X=i=>pl+iw*i/(cats.length-1),Y=v=>pt+ih-ih*v/mx;
 cats.forEach((c,i)=>{if(i%2===0||i===cats.length-1)s+=`<text x="${X(i)}" y="${H-8}" text-anchor="middle" ${F} font-size="11.5" fill="${C.mut}">${c}</text>`;});
 series.forEach(x=>{s+=`<path d="${x.v.map((v,i)=>(i?'L':'M')+X(i)+' '+Y(v)).join('')}" fill="none" stroke="${x.c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;const li=x.v.length-1;s+=`<circle cx="${X(li)}" cy="${Y(x.v[li])}" r="4.5" fill="${x.c}" stroke="#fff" stroke-width="2"/><text x="${X(li)+9}" y="${Y(x.v[li])+4}" ${F} font-size="12" font-weight="600" fill="${C.ink}">${x.v[li]}</text>`;});
 return s+`<text x="4" y="10" ${F} font-size="11" fill="${C.ax}">${unit}</text></svg>`;}
function gauge(W,H,val,target,label){const cx=W/2,cy=H-46,R=Math.min(W/2-20,H-70),sw=18;const p=Math.min(1,val/target);const pt=a=>[cx+R*Math.cos(Math.PI*(1-a)),cy-R*Math.sin(Math.PI*(1-a))];const[x0,y0]=pt(0),[x1,y1]=pt(1),[xp,yp]=pt(p);
 let s=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path d="M${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}" fill="none" stroke="${C.track}" stroke-width="${sw}" stroke-linecap="round"/><path d="M${x0} ${y0}A${R} ${R} 0 0 1 ${xp} ${yp}" fill="none" stroke="${C.a}" stroke-width="${sw}" stroke-linecap="round"/>`;
 s+=`<text x="${cx}" y="${cy-14}" text-anchor="middle" font-family="Prompt" font-size="26" font-weight="600" fill="${C.ink}">${Math.round(p*100)}%</text><text x="${cx}" y="${cy+8}" text-anchor="middle" ${F} font-size="12" fill="${C.mut}">${label}</text>`;
 s+=`<text x="${x0}" y="${cy+30}" text-anchor="middle" ${F} font-size="11" fill="${C.ax}">0</text><text x="${x1}" y="${cy+30}" text-anchor="middle" ${F} font-size="11" fill="${C.ax}">${target}</text></svg>`;return s;}
function hbars(W,items,unit){const rh=30,H=items.length*rh+6,lw=150,iw=W-lw-70;const mx=Math.max(...items.map(x=>x.v));let s=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
 items.forEach((x,i)=>{const y=i*rh+4;const w=Math.max(4,iw*x.v/mx);s+=`<text x="0" y="${y+15}" ${F} font-size="12.5" fill="${C.ink}">${x.l}</text><rect x="${lw}" y="${y+7}" width="${iw}" height="8" rx="4" fill="#ECEFF2"/><rect x="${lw}" y="${y+7}" width="${w}" height="8" rx="4" fill="${x.c||C.a}"/><text x="${lw+iw+8}" y="${y+15}" ${F} font-size="12.5" font-weight="600" fill="${C.ink}">${fmt(x.v)}${unit||''}</text>`;});return s+'</svg>';}
if(!document.getElementById('hcSt')){const st=document.createElement('style');st.id='hcSt';st.textContent=`.hgrid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:18px;margin-bottom:22px}.hc{padding:18px 20px!important}.hc-h{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px}.hc-t{font:600 15px Prompt;color:#191919}.hc-s{font-size:12px;color:#878787}.hc-l{display:flex;gap:12px;font-size:12px;color:#525256;flex-wrap:wrap;justify-content:flex-end}.hc-l i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}`;document.head.appendChild(st);}
const g=document.createElement('div');g.className='hgrid';
const M6=['ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];const M12=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
if(exec){
 const ser=[{l:'Petty Cash',c:C.a,v:[42,51,38,57,63,48]},{l:'เงินยืมหน้างาน',c:C.b,v:[35,28,44,39,52,41]},{l:'ใบเคลียร์เงิน',c:C.c,v:[22,30,25,34,29,37]}];
 g.innerHTML=card('ยอดเบิกรายเดือน แยกประเภท','ก.ค.–ธ.ค. 2569 · พันบาท',stacked(700,230,M6,ser,'พันบาท'),leg(ser.map(x=>[x.c,x.l])),4)
 +card('คำขอเดือนนี้ ตามสถานะ','ธ.ค. 2569 · 48 ใบ',donut(330,170,[{l:'รอหัวหน้า',c:'#E8A33D',v:6},{l:'รอการเงิน',c:'#2F6BFF',v:5},{l:'รอผู้บริหาร',c:'#D9468A',v:3},{l:'อนุมัติครบ',c:C.b,v:31},{l:'ไม่อนุมัติ / ส่งกลับ',c:'#C0392B',v:3}],'48','ใบ'),'',2)
 +card('รายรับ – รายจ่าย รายเดือน','ปี 2569 · ล้านบาท · จาก PEAK',lines(700,230,M12,[{l:'รายรับ',c:C.a,v:[14.2,12.8,16.5,13.1,15.9,17.4,16.2,18.8,15.3,19.6,21.2,18.4]},{l:'รายจ่าย',c:C.b,v:[11.5,10.9,13.2,12.4,12.8,14.1,13.6,14.9,13.8,15.2,16.4,15.1]}],'ล้านบาท'),leg([[C.a,'รายรับ'],[C.b,'รายจ่าย']]),4)
 +card('ยอดขายเทียบเป้าปี 2569','Ex VAT · ล้านบาท',gauge(330,200,190.1,220,'฿190.1M จากเป้า ฿220M'),'',2)
 +card('งานค้างวันนี้ ตามระบบ','22 เรื่อง · กดแถบเพื่อเปิดรายการ',hbars(520,[{l:'Project Tracklist',v:6},{l:'Project Tracking',v:5},{l:'พนักงาน (HR)',v:3},{l:'การเงิน / Retention',v:3},{l:'ข้อมูล PEAK',v:2},{l:'คอมมิชชั่น',v:2},{l:'รออนุมัติ',v:1}],' เรื่อง'),'',3)
 +card('เงินยืมค้างเคลียร์ ตามอายุ','12 ใบ · ฿186,450',hbars(520,[{l:'ยังไม่ถึงกำหนด',v:5,c:'#2E7D4F'},{l:'เกิน 1–7 วัน',v:3,c:'#E8A33D'},{l:'เกิน 8–14 วัน',v:3,c:'#D9822B'},{l:'เกิน 15 วันขึ้นไป',v:1,c:'#C0392B'}],' ใบ'),'',3);
}else{
 const ser=[{l:'Petty Cash',c:C.a,v:[5.2,3.8,6.1,4.4,7.3,5.0]},{l:'เงินยืมหน้างาน',c:C.b,v:[3.0,0,4.5,2.2,11.4,3.9]}];
 g.innerHTML=card('ยอดที่ฉันเบิก รายเดือน','ก.ค.–ธ.ค. 2569 · พันบาท',stacked(700,230,M6,ser.map(x=>({...x,v:x.v.map(v=>Math.round(v))})),'พันบาท'),leg(ser.map(x=>[x.c,x.l])),4)
 +card('คำขอของฉัน ตามสถานะ','ทั้งหมด 12 ใบ',donut(330,170,[{l:'รอหัวหน้า',c:'#E8A33D',v:4},{l:'รอการเงิน',c:'#2F6BFF',v:2},{l:'รอผู้บริหาร',c:'#D9468A',v:1},{l:'อนุมัติครบ',c:C.b,v:4},{l:'ส่งกลับให้แก้',c:'#C0392B',v:1}],'12','ใบ'),'',2)
 +card('เงินยืมของฉัน: เคลียร์แล้ว','ปี 2569',gauge(330,200,9,10,'เคลียร์แล้ว 9 จาก 10 ใบ'),'',2)
 +card('วงเงินเบิกเดือนนี้ ตามโปรเจกต์','ธ.ค. 2569 · บาท',hbars(700,[{l:'PM254006 Hilton',v:11623},{l:'PM254001 Central World',v:5010},{l:'PM254002 Big C',v:2752},{l:'PM254004 Siam Paragon',v:1250}].map(x=>({...x})),' ฿'),'',4);
}
const h2s=[...page.querySelectorAll(':scope > h2')];
const kill=t=>{const h=h2s.find(x=>x.textContent.includes(t));if(h){const n=h.nextElementSibling;h.remove();if(n)n.remove();}};
kill('งานของคุณวันนี้');kill('เริ่มงาน');
const cards=page.querySelector(':scope > .cards');
const hh=document.createElement('h2');hh.textContent='ภาพรวม';
if(cards){cards.after(hh);hh.after(g);}else page.prepend(g);
};
