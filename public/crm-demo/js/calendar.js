import { state, $ } from './state.js';
import { iso, today, day, esc } from './format.js';
import { byDue, isLate, isOpen } from './leads.js';
import { tasks, week } from './widgets.js';
import { icon } from './icons.js';

const SHOWN = 3;
const event = (x) => `<button class="ev cut ${isLate(x) ? 'late' : x.email && x.status !== 'To contact' ? '' : 'tel'}" type="button" data-id="${esc(x.id)}" title="${esc(x.name)}: ${esc(x.step)}">${esc(x.short)}</button>`;

export function calendar() {
  const start = new Date();
  start.setDate(1);
  start.setMonth(start.getMonth() + state.month);
  const month = start.getMonth();
  const at = new Date(start);
  at.setDate(1 - start.getDay());
  const cells = [];
  while (cells.length < 35 || at.getMonth() === month) {
    for (let i = 0; i < 7; i++) {
      const date = iso(at), leads = state.leads.filter((x) => x.next === date && x.status !== 'Not interested').sort(byDue);
      const all = state.day === date, shown = all ? leads : leads.slice(0, SHOWN);
      cells.push(`<div class="cell ${at.getMonth() === month ? '' : 'out'} ${date === today() ? 'now' : ''} ${leads.length ? '' : 'none'}"><span aria-label="${day(date)}">${at.getDate()}</span>${shown.map(event).join('')}${leads.length > shown.length ? `<button class="text" type="button" data-set="day" data-value="${date}">${leads.length - shown.length} more</button>` : ''}</div>`);
      at.setDate(at.getDate() + 1);
    }
  }
  const undated = state.leads.filter((x) => isOpen(x) && !x.next).length;
  $('#view').innerHTML = `<div class="cols"><section class="card"><div class="head"><h1>${start.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h1><div class="right"><button class="ico" type="button" data-set="month" data-value="${state.month - 1}" aria-label="Previous month">${icon('back')}</button><button class="btn" type="button" data-set="month" data-value="0">Today</button><button class="ico" type="button" data-set="month" data-value="${state.month + 1}" aria-label="Next month">${icon('chevron')}</button></div></div>
    <div class="month">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => `<div class="w">${d}</div>`).join('')}${cells.join('')}</div><p class="small mute" style="margin-top:12px">Violet is email, green is call or text, red is late. ${undated} open leads have no date yet.</p></section>
    <div class="col side">${tasks()}${week()}</div></div>`;
}
