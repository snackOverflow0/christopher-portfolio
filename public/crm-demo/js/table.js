import { state } from './state.js';
import { esc } from './format.js';
import { isBuilt, isOpen, isTalking, byDue, due, ready, isLate } from './leads.js';
import { avatar, chip, pills, place } from './parts.js';
import { icon } from './icons.js';

const first = (a, b) => Number(ready().includes(b)) - Number(ready().includes(a)) || byDue(a, b);
export const GROUPS = {
  priority: ['Priority', (x) => isOpen(x) && (x.priority === 'High' || isTalking(x) || isLate(x)), first],
  ready: ['Ready to email', (x) => ready().includes(x), first],
  contacted: ['Contacted', (x) => x.status === 'Contacted', byDue],
  talking: ['Talking', isTalking, byDue],
  paper: ['To contact', (x) => x.status === 'To contact', first],
  built: ['Clients', isBuilt, byDue],
};

export const groupPills = () => pills('stage', Object.entries(GROUPS).map(([key, [text, test]]) => [key, text, state.leads.filter(test).length]), state.stage);
export function groupLeads() {
  const [, test, sort] = GROUPS[state.stage];
  return state.leads.filter(test).sort(sort);
}

export function table(leads) {
  if (!leads.length) return '<p class="mute" style="padding:24px 0 8px">No leads here right now.</p>';
  const row = (x) => `<tr data-id="${esc(x.id)}"><td><button class="who" type="button">${avatar(x)}<span><b class="cut">${esc(x.short)}</b><span class="cut">${esc(place(x))}</span></span></button></td>
    <td class="h two"><b class="cut">${esc(x.type)}</b><span class="cut">${esc(x.offer || 'No offer written yet')}</span></td>
    <td class="h nt">${x.notes ? `<span title="${esc(x.notes)}">${icon('note', 18)}<span class="sr">Has notes</span></span>` : ''}</td><td class="h nw">${esc(due(x))}</td><td class="h">${esc(x.priority)}</td><td>${chip(x)}</td><td class="h nt">${icon('chevron')}</td></tr>`;
  return `<div class="tw"><table class="tb"><thead><tr><th>Business</th><th>What to offer</th><th>Note</th><th>Next date</th><th>Priority</th><th>Status</th><th><span class="sr">Open</span></th></tr></thead><tbody>${leads.map(row).join('')}</tbody></table></div>`;
}
