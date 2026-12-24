import { state, $ } from './state.js';
import { store } from './store.js';
import { esc } from './format.js';
import { hero } from './hero.js';
import { wall, clearSearch } from './wall.js';
import { calendar } from './calendar.js';
import { mail } from './mail.js';
import { panel } from './panel.js';
import { addForm } from './add.js';
import { copy } from './toast.js';
import { watchPanel } from './dialog.js';
import { onChange } from './update.js';
import { shortcuts } from './shortcuts.js';

const views = { wall, calendar, mail };
const current = () => (location.hash.slice(1) in views ? location.hash.slice(1) : 'wall');

function draw() {
  if (!state.leads.length) return;
  const view = current();
  for (const a of document.querySelectorAll('.bar nav a')) a.hash === `#${view}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  view === 'wall' ? hero() : ($('#hero').innerHTML = '');
  views[view]();
}

async function start() {
  const status = $('#status');
  status.textContent = 'Opening your leads.';
  try {
    state.leads = await store.load();
    status.textContent = state.leads.length ? '' : 'No leads yet. Add the first one.';
    draw();
  } catch (e) {
    status.innerHTML = `<strong>Your leads did not open.</strong><br>${esc(e.message)}<br><button class="b" id="again" type="button">Try again</button>`;
    $('#again').onclick = start;
  }
}

document.addEventListener('click', (e) => {
  const lead = e.target.closest('[data-id]'), number = e.target.closest('[data-copy]'), tab = e.target.closest('[data-filter]');
  if (lead) panel(state.leads.find((x) => x.id === lead.dataset.id));
  else if (number) copy(number.dataset.copy);
  else if (tab) { state.filter = tab.dataset.filter; wall(); }
  else if (e.target.id === 'clear') clearSearch();
});
addEventListener('hashchange', () => { $('#view').innerHTML = ''; draw(); scrollTo(0, 0); });
$('#add').onclick = () => addForm(draw);
onChange(draw);
watchPanel();
shortcuts();
start();
