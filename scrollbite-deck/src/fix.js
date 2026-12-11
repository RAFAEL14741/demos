// readability floor: short labels >= 18px, running text >= 20px, no dim grey on dark
(function(){
 const parse=c=>{const m=c.match(/[\d.]+/g).map(Number);return {r:m[0],g:m[1],b:m[2],a:m.length>3?m[3]:1}};
 const els=[...document.querySelectorAll('.s *')].filter(el=>[...el.childNodes].some(n=>n.nodeType==3&&n.textContent.trim()));
 const plan=els.map(el=>{
  const cs=getComputedStyle(el); const fs=parseFloat(cs.fontSize);
  const txt=el.textContent.trim(); const min= txt.length>40?20:18;
  let op=1,e=el; while(e){op*=+getComputedStyle(e).opacity;e=e.parentElement}
  let bg=null; e=el; while(e){const p=parse(getComputedStyle(e).backgroundColor); if(p.a>0.5){bg=p;break} e=e.parentElement}
  const bgl=bg?(0.3*bg.r+0.59*bg.g+0.11*bg.b):0;
  const c=parse(cs.color); const a=c.a*op; const lum=0.3*c.r+0.59*c.g+0.11*c.b;
  const yel=c.r>200&&c.g>170&&c.b<120; const light=lum>90;
  return {el,fs,min,dark:bgl<100,dim:(bgl<100&&light&&!yel&&(lum*a+bgl*(1-a))<190),yel,op};
 });
 for(const p of plan){
  if(p.fs<p.min && !p.el.closest('.nofix')) p.el.style.fontSize=p.min+'px';
  if(p.dim && !p.el.closest('.nofix')){ p.el.style.color = p.op<0.75? '#fff':'#d2d2d2'; }
 }
})();
