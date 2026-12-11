import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({args: [...chromium.args,'--allow-file-access-from-files'], executablePath: await chromium.executablePath(), headless: true});
for (const f of process.argv.slice(2)) {
  const p = await b.newPage(); await p.setViewport({width:1920,height:1080});
  await p.goto('file://'+f,{waitUntil:'networkidle0'}); await p.evaluate(()=>document.fonts.ready);
  const r = await p.evaluate(()=>{
    const out=[], fams={};
    const parse=c=>{const m=c.match(/[\d.]+/g).map(Number);return {r:m[0],g:m[1],b:m[2],a:m.length>3?m[3]:1}};
    for (const el of document.querySelectorAll('body *')) {
      const txt=[...el.childNodes].filter(n=>n.nodeType==3).map(n=>n.textContent).join('').trim();
      if(!txt) continue;
      const cs=getComputedStyle(el); const rc=el.getBoundingClientRect();
      if(rc.width==0||cs.visibility=='hidden'||cs.display=='none') continue;
      if(rc.right<0||rc.left>1920||rc.bottom<0||rc.top>1080) continue;
      let op=1,e=el; while(e){op*=+getComputedStyle(e).opacity;e=e.parentElement}
      if(op<0.05) continue;
      const fam=cs.fontFamily.split(',')[0].replace(/"/g,''); fams[fam]=(fams[fam]||0)+1;
      const fs=parseFloat(cs.fontSize); const c=parse(cs.color); const a=c.a*op;
      // background
      let bg=null; e=el; while(e){const bc=getComputedStyle(e).backgroundColor; const p2=parse(bc); if(p2.a>0.5){bg=p2;break} e=e.parentElement}
      const bgl= bg? (0.3*bg.r+0.59*bg.g+0.11*bg.b):0;
      const isYel = c.r>200&&c.g>170&&c.b<120;
      const vis = c.r*a+(bgl)*(1-a), vg=c.g*a+bgl*(1-a); const lum=0.3*(c.r*a+bgl*(1-a))+0.59*(c.g*a+bgl*(1-a))+0.11*(c.b*a+bgl*(1-a));
      const flags=[];
      if(fs<18) flags.push('small '+fs);
      if(bgl<100 && !isYel && lum<185) flags.push('dim '+Math.round(lum));
      if(bgl>150 && lum>110) flags.push('lightOnLight '+Math.round(lum));
      if(rc.right>1900||rc.left<10||rc.bottom>1075) flags.push('edge');
      if(flags.length) out.push(flags.join(',')+' | '+txt.slice(0,50));
    }
    return {fams,out};
  });
  console.log('== '+f.split('/').pop(), JSON.stringify(r.fams)); r.out.forEach(x=>console.log('  '+x));
  await p.close();
}
await b.close();
