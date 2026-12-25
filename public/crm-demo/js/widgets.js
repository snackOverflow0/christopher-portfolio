import { state, STAGES } from './state.js';
import { esc, day, today, plus } from './format.js';
import { byDue, isLate, isBuilt, ready, due } from './leads.js';
import { icon } from './icons.js';

const open = () => state.leads.filter((x) => !isBuilt(x) && x.status !== 'Not interested');
const part = (x) => Math.max(1, STAGES.indexOf(x.status) + 1) / STAGES.length;
const progress = (x) => `<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7" fill="none" stroke="var(--line)" stroke-width="2"/><circle cx="9" cy="9" r="7" fill="none" stroke="var(--violet)" stroke-width="2" stroke-linecap="round" stroke-dasharray="${part(x) * 44} 44" transform="rotate(-90 9 9)"/></svg>`;

export function tasks() {
  const dated = state.leads.filter((x) => x.next && x.status !== 'Not interested').sort(byDue);
  const list = [...dated.filter(isLate), ...ready().slice(0, 2), ...dated.filter((x) => !isLate(x))].slice(0, 5);
  return `<section class="card"><div class="head"><h2>Priority tasks</h2><a href="#calendar" class="small">See all</a></div>
    ${list.length ? `<ul class="tasks">${list.map((x) => `<li><button type="button" data-${ready().includes(x) ? 'write' : 'id'}="${esc(x.id)}">${progress(x)}<span class="g"><b><span class="cut">${esc(x.short)}</span><em class="${isLate(x) ? 'late' : ''}">${ready().includes(x) ? 'Now' : esc(due(x))}</em></b><span class="small mute cut" style="display:block">${ready().includes(x) ? 'Check the email and send it' : esc(x.step)}</span></span><span class="chev">${icon('chevron')}</span></button></li>`).join('')}</ul>` : '<p class="mute" style="margin-top:8px">Nothing is due.</p>'}</section>`;
}

export function helper() {
  const items = [['email', 'mail', 'v', 'Write the next email'], ['calls', 'phone', '', 'Open my call list'], ['late', 'clock', 'o', 'See late follow-ups'], ['add', 'user', 'p', 'Add a new lead']];
  return `<section class="help"><p class="mute">Hi, Christopher</p><h2>What do you want to do?</h2><ul>${items.map(([key, name, tone, text]) => `<li><button type="button" data-do="${key}"><span class="sq ${tone}">${icon(name, 13)}</span>${text}</button></li>`).join('')}</ul>
    <form class="find" id="ask" role="search">${icon('search')}<input type="search" aria-label="Find a lead" placeholder="Find a lead"></form></section>`;
}

export function reach() {
  const all = open(), done = all.filter((x) => x.status !== 'To contact').length, left = all.length - done;
  return `<section class="card"><h2>Contacted so far</h2><div class="bar"><i class="a" style="flex:${done || 0.1}"></i><i class="b" style="flex:${left || 0.1};margin-left:6px"></i></div>
    <div class="two2"><div><strong>${done}</strong><span class="small mute">Contacted</span></div><div><strong>${left}</strong><span class="small mute">Still to contact</span></div></div></section>`;
}

export function sources() {
  const count = {};
  for (const x of open()) count[x.type] = (count[x.type] || 0) + 1;
  const sorted = Object.entries(count).sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, 3), rest = sorted.slice(3).reduce((n, [, c]) => n + c, 0);
  const list = rest ? [...top, ['Other kinds', rest]] : top;
  return `<section class="card"><h2>Kinds of business</h2><div class="bar" style="margin-top:16px">${list.map(([, n], i) => `<i class="s${i}" style="flex:${n}"></i>`).join('')}</div>
    <dl>${list.map(([name, n]) => `<div class="two2" style="padding:4px 0"><dt class="mute">${esc(name)}</dt><dd><b style="font-weight:600">${n}</b></dd></div>`).join('')}</dl></section>`;
}

export function rate() {
  const all = open(), done = all.filter((x) => x.status !== 'To contact').length, share = all.length ? done / all.length : 0;
  return `<section class="card"><h2>Contact rate</h2><p class="big">${Math.round(share * 100)}%</p><div class="dots" aria-hidden="true">${Array.from({ length: 20 }, (_, i) => `<i class="${i < Math.round(share * 20) ? 'f' : ''}"></i>`).join('')}</div><p class="small mute">${done} of ${all.length} leads have heard from you.</p></section>`;
}

export function week() {
  const list = Array.from({ length: 14 }, (_, i) => plus(i)).map((d) => ({ d, n: state.leads.filter((x) => x.next === d).length }));
  const max = Math.max(1, ...list.map((x) => x.n)), total = list.reduce((n, x) => n + x.n, 0);
  return `<section class="card"><h2>Next 14 days</h2><div class="bars" role="img" aria-label="${total} follow-ups in the next 14 days">${list.map(({ n }) => `<i class="${n ? 'f' : ''}" style="height:${8 + (n / max) * 92}%"></i>`).join('')}</div>
    <div class="barl"><span style="text-align:left">Today</span><span style="text-align:right">${day(list.at(-1).d)}</span></div>
    <div class="tip">${icon('bulb')}<span>${total} ${total === 1 ? 'follow-up is' : 'follow-ups are'} due. Emails go best one at a time, an hour apart.</span></div></section>`;
}

export const lateCount = () => state.leads.filter(isLate).length;
export const foundThisWeek = () => state.leads.filter((x) => x.found && x.found > plus(-7) && x.found <= today()).length;
