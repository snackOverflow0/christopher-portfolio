import { state, TYPES, $ } from './state.js';
import { esc } from './format.js';
import { matches, byDue, due, provinces } from './leads.js';
import { avatar, pills } from './parts.js';
import { reach, sources, helper } from './widgets.js';
import { icon } from './icons.js';

export function people() {
  const all = provinces();
  // Keep the row short as more provinces are searched. The search box finds the rest.
  const shown = all.slice(0, 5);
  if (all.includes(state.filter) && !shown.includes(state.filter)) shown.push(state.filter);
  const tabs = [['all', 'All leads'], ...shown.map((p) => [p, p]), ['due', 'Due in 7 days'], ['phone', 'Phone only']];
  $('#view').innerHTML = `<div class="cols"><section><div class="head"><h1>Manage leads</h1><div class="right tools" style="flex:1"><div class="find">${icon('search')}<input id="find" type="search" aria-label="Find a lead" placeholder="Business, town or number" value="${esc(state.query)}"></div>
    <select class="pick" id="kind" aria-label="Kind of business"><option value="">All kinds</option>${TYPES.map((t) => `<option${t === state.type ? ' selected' : ''}>${t}</option>`).join('')}</select><button class="btn go" type="button" data-do="add">Add new lead</button></div></div>
    <div style="margin-top:12px">${pills('filter', tabs, state.filter)}</div><div id="cards"></div></section><div class="col side">${reach()}${sources()}${helper()}</div></div>`;
  $('#find').oninput = (e) => { state.query = e.target.value; cards(); };
  $('#kind').onchange = (e) => { state.type = e.target.value; cards(); };
  cards();
}

const card = (x) => `<li><button class="person" type="button" data-id="${esc(x.id)}" title="${esc(x.name)}">${avatar(x, { withRing: true, withChannel: false })}<b class="cut">${esc(x.short)}</b><span class="small mute cut">${esc(x.status)}, ${esc(x.town || 'no town yet')}</span>
  <dl><div><dt>By</dt><dd><span class="src ${x.email ? '' : 'tel'}" title="${x.email ? 'Email' : 'Phone'}">${icon(x.email ? 'mail' : 'phone', 11)}</span></dd></div><div class="k"><dt>Kind</dt><dd class="cut">${esc(x.type.split(' ')[0])}</dd></div><div><dt>Next</dt><dd>${esc(due(x))}</dd></div></dl></button></li>`;

function cards() {
  const list = state.leads.filter(matches).sort(byDue);
  $('#cards').innerHTML = list.length ? `<ul class="people">${list.map(card).join('')}</ul>` : '<p class="mute" style="padding:32px 0">No lead matches that. <button class="text" type="button" data-do="clear">Clear the search</button></p>';
}
