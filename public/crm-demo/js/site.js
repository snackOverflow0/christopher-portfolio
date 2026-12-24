import { PAL, ALT } from './palette.js';
import { pen, art } from './drawings.js';
import { hash, artOf } from './kind.js';

// A lead's thumbnail: one of four small page layouts, 160 by 106.
export function site(x,bp){
  const t=artOf(x),seed=hash(x.name),v=(seed>>3)%4,pl=ALT[t]&&(seed>>5)%2?ALT[t]:PAL[t],c=pen(bp,pl),{r}=c,ln=bp?'var(--blue)':pl.d,g=`fill="${ln}" opacity=".3"`,bar=(a,b,w,h=4)=>`<rect x="${a}" y="${b}" width="${w}" height="${h}" rx="${h/2}" fill="${ln}"/>`,th=(a,b,w)=>`<rect x="${a}" y="${b}" width="${w}" height="2" rx="1" ${g}/>`;
  let a=bar(6,5,22,3)+th(116,5.5,9)+th(129,5.5,9)+th(142,5.5,9);
  if(v===0)a+=`<g transform="translate(0 13)">${art(t,c)}</g>`+bar(8,90,58)+th(8,98,82)+r(124,89,28,11,'a',5.5);
  else if(v===1)a+=`<g transform="translate(68 13) scale(.575)">${art(t,c)}</g>`+bar(8,22,46)+bar(8,30,34)+th(8,39,48)+r(8,45,26,8,'a',4)+[[8,'s'],[57.5,'w'],[107,'m']].map(([q,k])=>r(q,62,45,28,k,2)).join('')+th(8,96,60);
  else if(v===2)a+=`<g transform="translate(0 13) scale(1 .72)">${art(t,c)}</g>`+[[8,'w'],[45,'s'],[82,'m'],[119,'w']].map(([q,k])=>r(q,70,33,22,k,2)+th(q,97,22)).join('');
  else a+=`<g transform="translate(8 14) scale(.9 .86)">${art(t,c)}</g>`+bar(50,79,60)+th(40,86,80)+r(66,92,28,8,'a',4);
  return`<svg viewBox="0 0 160 106" aria-hidden="true" style="background:${bp?'var(--sheet)':'#fff'}">${a}</svg>`;
}
