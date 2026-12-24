// Every lead is drawn as a small website. bp = true gives a blueprint, false gives flat colour.
export function pen(bp,pal,sw=1){
  const f=k=>bp?`fill="${'ad'.includes(k)?'var(--bp2)':'var(--bp1)'}" stroke="var(--blue)" stroke-width="${sw}"`:`fill="${pal[k]}"`;
  const c={f,l:(d,k='d')=>`<path d="${d}" fill="none" stroke="${bp?'var(--blue)':pal[k]}" stroke-width="${bp?sw:sw*2}" stroke-linecap="round"/>`,
    r:(x,y,w,h,k,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${f(k)}/>`,p:(d,k)=>`<path d="${d}" ${f(k)}/>`,o:(x,y,q,k)=>`<circle cx="${x}" cy="${y}" r="${q}" ${f(k)}/>`};
  return c;
}

// One 160 by 70 picture per kind of business.
export function art(t,c){
  const {r,p,o,l}=c,bg=r(0,0,160,70,'s');
  switch(t){
  case'river':return bg+o(122,20,9,'a')+p('M0 38C30 24 52 30 78 36S130 30 160 34V70H0Z','m')+p('M0 50H160V70H0Z','d')+r(44,46,66,5,'w')+p('M50 32L77 17L104 32Z','a')+l('M56 32V46M77 32V46M98 32V46')+l('M12 58H40M66 60H100M120 57H148','w');
  case'beach':return bg+o(128,17,9,'a')+p('M0 40H160V56H0Z','m')+p('M0 56C40 48 96 52 160 47V70H0Z','w')+l('M38 58C38 42 42 32 48 24')+p('M48 24C38 17 28 20 24 27C33 24 41 24 48 24C58 15 68 19 71 26C63 23 55 23 48 24Z','d')+p('M92 52L112 36L132 52Z','a')+l('M112 36V60');
  case'ship':return bg+p('M0 44L26 20L44 36L70 12L104 44Z','m')+p('M0 48H160V70H0Z','d')+p('M66 46H146L136 58H76Z','w')+r(82,36,44,10,'w')+r(92,29,24,7,'w')+r(102,20,9,9,'a');
  case'plane':return bg+o(34,24,11,'a')+p('M0 58C30 44 60 50 90 54S140 46 160 50V70H0Z','m')+p('M62 34L118 22C126 20 132 24 126 28L72 42Z','d')+p('M92 29L78 12L86 11L106 26Z','d')+p('M94 36L92 52L99 50L110 32Z','d')+p('M66 34L58 24L64 23L74 32Z','d');
  case'tooth':return bg+p('M62 16C70 10 76 17 80 17S90 10 98 16C108 24 101 40 97 56C95 63 90 62 88 54C86 46 84 43 80 43S74 46 72 54C70 62 65 63 63 56C59 40 52 24 62 16Z','m')+p('M118 18L121 26L129 29L121 32L118 40L115 32L107 29L115 26Z','a');
  case'paw':return bg+p('M58 50C58 40 70 34 80 34S102 40 102 50S92 62 80 62S58 60 58 50Z','m')+o(60,32,7,'m')+o(73,22,8,'m')+o(88,22,8,'m')+o(101,32,7,'m');
  case'arch':return bg+p('M52 70V34C52 12 108 12 108 34V70H96V36C96 22 64 22 64 36V70Z','m')+l('M0 10C28 26 50 22 80 12S136 24 160 8','a')+[[16,17],[38,20],[62,16],[98,14],[122,18],[144,15]].map(([x,y])=>o(x,y,2.6,'a')).join('');
  case'plate':return bg+o(80,36,25,'m')+o(80,36,16,'w')+p('M68 38C74 28 88 28 93 36L100 31V43L93 38C88 46 74 46 68 38Z','a')+l('M40 18V56M35 18V28C35 32 45 32 45 28V18M120 18V56M120 18C113 22 113 34 120 36','w');
  }
  return bg+r(0,54,160,16,'d')+p('M36 50C36 42 42 40 52 39L66 26H98L112 39C122 40 126 42 126 50Z','m')+p('M66 38L73 30H81V38ZM85 38V30H95L103 38Z','w')+o(58,51,8,'d')+o(106,51,8,'d')+o(58,51,3,'w')+o(106,51,3,'w');
}
