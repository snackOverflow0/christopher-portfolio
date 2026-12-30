import { state, $ } from './state.js';
import { esc, plus, today } from './format.js';
import { isBuilt, ready, byDue, due } from './leads.js';
import { chart, watchChart, days } from './chart.js';
import { groupPills, groupLeads, table } from './table.js';
import { tasks, helper, rate, lateCount, foundThisWeek } from './widgets.js';
import { icon } from './icons.js';

const stat = (title, badge, bad, number, note) => `<section class="card stat"><div class="head"><h2>${title}</h2>${badge ? `<span class="b ${bad ? 'bad' : ''}">${badge}</span>` : ''}</div><div class="n"><strong>${number}</strong><span class="small mute">${note}</span></div></section>`;

export function overview() {
  const leads = state.leads.filter((x) => !isBuilt(x) && x.status !== 'Not interested');
  const contacted = leads.filter((x) => x.status !== 'To contact').length;
  const dated = leads.filter((x) => x.next >= today() && x.next <= plus(14)).sort(byDue);
  const late = lateCount(), fresh = foundThisWeek(), next = ready()[0], shown = groupLeads(), list = days();
  $('#view').innerHTML = `<h1 class="sr">Overview</h1><div class="cols"><div class="col"><div class="stats">
    ${stat('Leads', fresh ? `+${fresh}` : '', false, leads.length, fresh ? 'new ones from the last 7 days' : 'open right now')}
    ${stat('Contacted', leads.length ? `${Math.round((contacted / leads.length) * 100)}%` : '', false, contacted, `${leads.length - contacted} still to contact`)}
    ${stat('Follow-ups', late ? `${late} late` : '', true, dated.length, dated[0] ? `in 14 days, next on ${due(dated[0])}` : 'in the next 14 days')}</div>
    <section class="card"><div class="head"><h2>Follow-up plan</h2><button class="ico" type="button" data-do="export" aria-label="Export leads as CSV" title="Export leads as CSV">${icon('download')}</button></div>
    <div class="plan"><div class="info"><span class="key"><i></i>By email</span><span class="key"><i class="t"></i>By call or text</span>
    <div class="tip">${icon('bulb')}<span>${next ? `${ready().length} new emails are ready. Start with ${esc(next.short)}.` : 'No new emails are waiting. Pick someone from your call list.'}</span></div>
    <button class="btn go" type="button" data-do="${next ? 'email' : 'calls'}">${next ? 'Review next email' : 'Open call list'}</button></div>${chart(list)}</div></section>
    <section class="card"><div class="head"><h2>Leads to work on</h2>${shown.length > 6 ? `<a class="small" href="#pipeline">See all ${shown.length}</a>` : ''}</div><div style="margin-top:8px">${groupPills()}</div>${table(shown.slice(0, 6))}</section></div>
    <div class="col side">${tasks()}${helper()}${rate()}</div></div>`;
  watchChart(list);
}
