// รวม src/*.css, src/*.js เข้า index.html (แทนที่บล็อก skinCss / skinJs)
import fs from 'node:fs';
const rd = (f) => fs.readFileSync(new URL('./' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
let h = rd('index.html');
const put = (open, close, body) => { const i = h.indexOf(open), j = h.indexOf(close, i); if (i < 0 || j < 0) throw new Error('ไม่พบ ' + open); h = h.slice(0, i + open.length) + '\n' + body + h.slice(j); };
put('<style id="skinCss">', '</style>', ['src/skin.css', 'src/motion.css', 'src/glass.css', 'src/polish.css', 'src/company.css', 'src/apps.css', 'src/meet.css', 'src/people.css'].map(rd).join('\n'));
put('<script id="skinJs">', '</script>', ['src/home.charts.js', 'src/skin.js', 'src/peak.live.js', 'src/perm.live.js', 'src/people.live.js', 'src/notif.live.js', 'src/income.live.js', 'src/incmore.live.js', 'src/expdash.js', 'src/retmore.js', 'src/tl.live.js', 'src/meet.live.js', 'src/req.live.js', 'src/comm.live.js', 'src/odoo.live.js', 'src/p2o.live.js', 'src/webhook.live.js', 'src/backup.live.js', 'src/home.live.js', 'src/motion.js', 'src/polish.js', 'src/company.js', 'src/apps.js'].map(rd).join('\n') + "\nif(ROLE&&$('app').style.display==='block')render();\n");
fs.writeFileSync(new URL('./index.html', import.meta.url), h);
console.log('built', h.length);
