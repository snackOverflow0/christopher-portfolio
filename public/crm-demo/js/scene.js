import { PAL } from './palette.js';
import { pen, art } from './drawings.js';
import { artOf } from './kind.js';
import { COPY } from './copy.js';
import { esc } from './format.js';

// The large sample home page.
function scene(x,bp){
  const t=artOf(x),pl=PAL[t],c=pen(bp,pl,1.6),{r,p,o,l}=c,tx=bp?'var(--blue)':pl.d,[h,sub,f1,f2,go]=COPY[t],T=(a,b,z,w,q)=>`<text x="${a}" y="${b}" font-size="${z}" font-weight="${w}" fill="${tx}">${q}</text>`;
  let s=`<rect width="820" height="560" fill="${bp?'var(--sheet)':pl.w}"/>`+T(36,42,20,600,esc(x.short))+T(590,41,15,400,'What we do')+T(706,41,15,400,'Find us')+'<g transform="translate(0 66)">';
  if(t==='river'){
    s+=r(0,0,820,370,'s')+o(640,92,46,'a')+p('M0 196C90 120 190 150 300 180S520 120 640 160S780 168 820 150V262H0Z','m')+p('M0 246H820V370H0Z','d');
    for(const[a,b]of[[60,92],[96,120],[742,104],[778,80]])s+=l(`M${a} 250C${a} ${250-b/2} ${a+8} ${262-b} ${a+14} ${250-b}`)+p(`M${a+14} ${250-b}c-22-16-44-8-52 10c18-8 36-10 52-10c22-18 46-8 54 8c-18-8-36-10-54-8z`,'m');
    s+=p('M196 172L410 84L624 172L600 186H220Z','a')+p('M330 118L410 58L490 118Z','a')+l('M250 176L330 122M330 178L370 100M410 180V96M490 178L450 100M570 176L490 122');
    for(const a of[236,322,410,498,584])s+=r(a-4,184,8,76,'w');
    s+=r(196,258,428,16,'w',3)+r(216,226,388,6,'w');
    for(const a of[276,366,456,546])s+=r(a-26,238,52,6,'a',2)+l(`M${a-16} 244V258M${a+16} 244V258`)+o(a-12,214,8,'w')+o(a+14,212,8,'d')+p(`M${a-22} 238c0-20 20-20 20 0z`,'m')+p(`M${a+4} 238c0-22 20-22 20 0z`,'w');
    for(const a of[230,300,380,440,520,590])s+=r(a-14,276,28,18,'m',9);
    s+=l('M40 300H160M220 318H330M390 306H520M600 322H740M100 344H230M470 348H610','w');
  }else s+=`<g transform="scale(5.125 5.286)">${art(t,pen(bp,pl,.32))}</g>`;
  s+='</g>'+T(36,490,34,600,h)+T(36,520,17,400,sub);
  for(const[a,w,q]of[[420,120,f1],[552,100,f2]])s+=r(a,466,w,48,'w',6)+(bp?'':`<rect x="${a}" y="466" width="${w}" height="48" rx="6" fill="none" stroke="${pl.d}" stroke-opacity=".35"/>`)+T(a+16,496,17,400,q);
  return s+r(664,466,120,48,bp?'a':'d',6)+`<text x="724" y="496" font-size="17" font-weight="600" text-anchor="middle" fill="${bp?'var(--blue)':'#fff'}">${go}</text>`;
}

// Blueprint on the left, finished site on the right.
export function split(x,full){
  return`<svg viewBox="0 0 820 560" role="img" aria-label="Sample home page for ${esc(x.name)}"><defs><clipPath id="fin"><path d="M470 0H820V560H350Z"/></clipPath></defs>${full?scene(x,false):scene(x,true)+`<g clip-path="url(#fin)">${scene(x,false)}</g><path d="M470 0L350 560" stroke="var(--blue)" stroke-width="3"/>`}</svg>`;
}
