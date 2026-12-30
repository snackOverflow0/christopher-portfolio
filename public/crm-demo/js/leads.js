import { state } from './state.js';
import { today, plus, day } from './format.js';

const rank = { High: 0, Medium: 1, Low: 2 };
const late = (x) => x.next || '9';

export const isBuilt = (x) => x.status === 'Won' || x.status === 'Past client';
export const isOpen = (x) => !isBuilt(x) && x.status !== 'Not interested';
// "Do not send" in the next step always wins.
export const canEmail = (x) => x.status === 'To contact' && x.email && !/do not send/i.test(x.step);

export const byDue = (a, b) => late(a).localeCompare(late(b)) || rank[a.priority] - rank[b.priority] || a.name.localeCompare(b.name);

// Leads whose first email is written and only needs a check.
export const ready = () =>
  state.leads
    .filter((x) => canEmail(x) && /waiting for approval|review and send|send again/i.test(x.step))
    .sort((a, b) => rank[a.priority] - rank[b.priority] || a.name.localeCompare(b.name));

export const nextUp = () =>
  ready()[0] ||
  state.leads.filter((x) => x.next && x.status !== 'Not interested').sort(byDue)[0] ||
  state.leads.filter(isOpen).sort(byDue)[0];

export const isTalking = (x) => ['Replied', 'Sample sent', 'Proposal sent'].includes(x.status);
export const isLate = (x) => Boolean(x.next) && x.next < today() && x.status !== 'Not interested';
// Provinces that have leads, the ones with the most leads first.
export function provinces() {
  const count = {};
  for (const x of state.leads) if (x.prov) count[x.prov] = (count[x.prov] || 0) + 1;
  return Object.keys(count).sort((a, b) => count[b] - count[a] || a.localeCompare(b));
}

export const due = (x) => (x.next ? day(x.next) : 'No date');

export function matches(x) {
  const q = state.query.trim().toLowerCase();
  const digits = q.replace(/\D/g, '');
  if (q) {
    const text = `${x.name} ${x.town} ${x.prov} ${x.type} ${x.email}`.toLowerCase();
    const phone = digits.length > 3 && x.phone.replace(/\D/g, '').includes(digits.replace(/^0/, ''));
    if (!text.includes(q) && !phone) return false;
  }
  if (state.type && x.type !== state.type) return false;
  if (state.filter === 'due') return Boolean(x.next) && x.next <= plus(7) && x.status !== 'Not interested';
  if (state.filter === 'phone') return !x.email && isOpen(x);
  return state.filter === 'all' || x.prov === state.filter;
}
