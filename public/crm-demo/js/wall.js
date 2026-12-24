import { state, TYPES, $ } from './state.js';
import { esc } from './format.js';
import { matches, byDue, isBuilt, ready, due } from './leads.js';
import { tile } from './tile.js';
import { exportCsv } from './export.js';

export function wall() {
  if (!$('#find')) setUp();
  tabs();
  sections();
}

function setUp() {
  $('#view').innerHTML = `<div class="tools"><label>Find a lead<input id="find" type="search" placeholder="Business, town or number"></label>
    <label class="kind">Kind of business<select id="kind"><option value="">All kinds</option>${TYPES.map((t) => `<option>${t}</option>`).join('')}</select></label>
    <div class="tabs" id="tabs"></div></div><div id="secs" style="display:contents"></div><p><button class="b" type="button" id="csv">Export as CSV</button></p>`;
  $('#find').value = state.query;
  $('#kind').value = state.type;
  $('#find').oninput = (e) => { state.query = e.target.value; sections(); };
  $('#kind').onchange = (e) => { state.type = e.target.value; sections(); };
  $('#csv').onclick = () => exportCsv(state.leads.filter(matches));
}

function tabs() {
  const provinces = [...new Set(state.leads.map((x) => x.prov).filter((p) => p && p !== 'United States'))];
  const count = (p) => state.leads.filter((x) => x.prov === p).length;
  const list = [['all', `All ${state.leads.length}`], ...provinces.map((p) => [p, `${p} ${count(p)}`]), ['due', 'Due in 7 days'], ['phone', 'Phone only']];
  $('#tabs').innerHTML = list.map(([key, text]) => `<button type="button" data-filter="${esc(key)}" aria-pressed="${state.filter === key}">${esc(text)}</button>`).join('');
}

function section(leads, title, note, size, sub = due) {
  if (!leads.length) return '';
  return `<section><div class="head"><h2>${leads.length} ${title}</h2><p>${note}</p></div><ul class="wall ${size}">${leads.map((x) => tile(x, sub(x))).join('')}</ul></section>`;
}

function sections() {
  const list = state.leads.filter(matches).sort(byDue);
  const at = (...stages) => list.filter((x) => stages.includes(x.status));
  $('#secs').innerHTML =
    section(at('Replied', 'Sample sent', 'Proposal sent'), 'talking to you', 'They answered. Keep these moving.', '', (x) => x.status) +
    section(at('Contacted'), 'contacted', 'They get their colour once your message goes through.', '') +
    section(at('To contact'), 'still on paper', `${ready().length} have an email ready for you to check.`, 'small') +
    section(list.filter(isBuilt), 'built', 'Clients, past and present.', 'big', (x) => x.step || due(x)) +
    section(at('Not interested'), 'not interested', 'Leave these alone.', 'small', (x) => x.town) ||
    '<p>No lead matches that. <button class="link" type="button" id="clear" style="text-decoration:underline">Clear the search</button></p>';
}

export function clearSearch() {
  Object.assign(state, { query: '', filter: 'all', type: '' });
  $('#find').value = '';
  $('#kind').value = '';
  wall();
}
