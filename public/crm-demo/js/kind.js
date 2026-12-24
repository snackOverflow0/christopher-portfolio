// Picks the drawing for a lead. The hash keeps the choice the same on every visit.
export const hash=s=>[...s].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7);
export function artOf(x){
  const s=(x.name+' '+x.notes).toLowerCase();
  if(/floating platform/.test(s)&&/grill|restaurant/.test(s))return'river';
  return{'Travel agency':hash(x.name)%2?'ship':'plane','Resort or stay':'beach',Events:/cater/.test(x.name.toLowerCase())?'plate':'arch','Vet clinic':'paw','Dental clinic':'tooth','Car rental':'car','Restaurant or catering':'plate'}[x.type]||'arch';
}
