import { state, $ } from './state.js';
import { today, day } from './format.js';
import { byDue, isOpen } from './leads.js';
import { row } from './tile.js';

const action = (x) => (x.email && x.status !== 'To contact' ? 'Email' : x.phone ? 'Call' : 'Open');
const title = (key) => (key === 'late' ? 'Late' : key === today() ? 'Today' : day(key, { weekday: 'long', month: 'long', day: 'numeric' }));

// Follow-ups by date, late ones first.
export function calendar() {
  const groups = new Map();
  for (const x of state.leads.filter((x) => x.next && x.status !== 'Not interested').sort(byDue)) {
    const key = x.next < today() ? 'late' : x.next;
    groups.set(key, [...(groups.get(key) || []), x]);
  }
  const html = [...groups].map(([key, leads]) => `<section><div class="head"><h2 class="${key === 'late' ? 'late' : ''}">${title(key)}</h2><p>${leads.length} ${leads.length === 1 ? 'lead' : 'leads'}</p></div>
    <ul class="list">${leads.map((x) => row(x, x.step || x.status, key === 'late' ? day(x.next) : action(x))).join('')}</ul></section>`).join('');
  const undated = state.leads.filter((x) => !x.next && isOpen(x)).length;
  $('#view').innerHTML = (html || '<p>No follow-up dates yet. Open a lead and give it one.</p>') + (undated ? `<p class="sub">${undated} open leads have no date yet.</p>` : '');
}
