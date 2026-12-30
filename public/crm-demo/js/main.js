import { state, $ } from './state.js';
import { store } from './store.js';
import { esc } from './format.js';
import { overview } from './overview.js';
import { people } from './people.js';
import { pipeline } from './pipeline.js';
import { inbox } from './inbox.js';
import { calendar } from './calendar.js';
import { panel } from './panel.js';
import { addForm } from './add.js';
import { toast, copy } from './toast.js';
import { watchPanel, closePanel } from './dialog.js';
import { onChange } from './update.js';
import { matches, isLate, ready, provinces } from './leads.js';
import { days } from './chart.js';
import { keepFocus } from './focus.js';
import { shortcuts } from './shortcuts.js';
import { exportCsv } from './export.js';
import { icon } from './icons.js';

const views = { overview, leads: people, pipeline, inbox, calendar };
const current = () => (location.hash.slice(1) in views ? location.hash.slice(1) : 'overview');

function draw() {
  if (!state.leads.length) return;
  const view = current();
  for (const a of document.querySelectorAll('.tabs a')) {
    const on = a.hash === `#${view}`;
    a.classList.toggle('ring', on);
    on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    if (on) a.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  const late = state.leads.filter(isLate).length;
  $('#late').innerHTML = `${icon('bell', 17)}${late ? `<em>${late}</em>` : ''}`;
  $('#late').setAttribute('aria-label', late ? `${late} late follow-ups` : 'No late follow-ups');
  keepFocus(() => { places(); views[view](); });
}

const TINT = ['#2f9be0', '#12a875', '#d9763f', '#cf4aa8'];
function places() {
  const list = provinces();
  const letters = (p) => (p.includes(' ') ? p.split(' ').map((w) => w[0]).join('') : p.slice(0, 2));
  $('#places').innerHTML = `${list.slice(0, 4).map((p, i) => `<button type="button" data-place="${esc(p)}" style="background:${TINT[i]}" title="${esc(p)}" aria-label="Leads in ${esc(p)}">${esc(letters(p))}</button>`).join('')}<button class="all" type="button" data-do="add" aria-label="Add a lead" title="Add a lead">${icon('plus')}</button>`;
}

function go(view, changes = {}) {
  Object.assign(state, changes);
  if (current() === view) draw();
  else location.hash = view;
}

const actions = {
  email: () => go('inbox', { open: ready()[0]?.id || '', channel: 'all' }),
  calls: () => go('leads', { filter: 'phone', query: '', type: '' }),
  late: () => go('calendar', { month: 0 }),
  add: () => addForm(draw),
  export: () => exportCsv(current() === 'leads' ? state.leads.filter(matches) : state.leads),
  clear: () => go('leads', { filter: 'all', query: '', type: '' }),
};

document.addEventListener('click', (e) => {
  const at = (name) => e.target.closest(`[data-${name}]`);
  let el;
  if ((el = at('do'))) actions[el.dataset.do]();
  else if ((el = at('write'))) {
    if ($('#panel').open) { closePanel(); if ($('#panel').open) return; }
    go('inbox', { open: el.dataset.write });
  } else if ((el = at('id'))) panel(state.leads.find((x) => x.id === el.dataset.id));
  else if ((el = at('copy'))) copy(el.dataset.copy);
  else if ((el = at('place'))) go('leads', { filter: el.dataset.place, query: '', type: '' });
  else if ((el = at('day'))) go('calendar', { month: months(days()[el.dataset.day].date), day: days()[el.dataset.day].date });
  else if ((el = at('set'))) { const { set, value } = el.dataset; state[set] = set === 'month' ? Number(value) : value; draw(); }
});

const months = (date) => { const [y, m] = date.split('-').map(Number), now = new Date(); return (y - now.getFullYear()) * 12 + m - 1 - now.getMonth(); };

document.addEventListener('submit', (e) => {
  if (e.target.id !== 'ask') return;
  e.preventDefault();
  const query = e.target.querySelector('input').value.trim();
  if (query) go('leads', { query, filter: 'all', type: '' });
  else toast('Type a business, town or number first.');
});

async function start() {
  const status = $('#status');
  status.textContent = 'Opening your leads.';
  try {
    state.leads = await store.load();
    status.textContent = state.leads.length ? '' : 'No leads yet. Add the first one.';
    draw();
  } catch (e) {
    status.innerHTML = `<strong>Your leads did not open.</strong><br>${esc(e.message)}<br><button class="btn" id="again" type="button">Try again</button>`;
    $('#again').onclick = start;
  }
}

addEventListener('hashchange', () => { draw(); scrollTo(0, 0); });
$('#logo').innerHTML = icon('waves', 20);
onChange(draw);
watchPanel();
shortcuts();
start();
