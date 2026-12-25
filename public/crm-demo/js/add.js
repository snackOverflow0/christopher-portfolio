import { state, TYPES, $ } from './state.js';
import { store } from './store.js';
import { today } from './format.js';
import { toast } from './toast.js';
import { icon } from './icons.js';
import { openPanel, closePanel, setDirty } from './dialog.js';

const PROVINCES = ['La Union', 'Pangasinan', 'Benguet'];
const options = (list) => list.map((s) => `<option>${s}</option>`).join('');

export function addForm(done) {
  openPanel(`<form class="sheet" id="new"><div class="closer"><h2 id="ptitle">Add a lead</h2><button class="ico" type="button" data-close aria-label="Close">${icon('close')}</button></div>
    <div class="form"><label>Business name<input id="n-name" autocomplete="off" required></label>
    <div class="pair"><label>Type<select id="n-type">${options(TYPES)}</select></label><label>Priority<select id="n-priority"><option>High</option><option selected>Medium</option><option>Low</option></select></label>
    <label>Town<input id="n-town" autocomplete="off"></label><label>Province<select id="n-prov"><option value="">Not listed</option>${options(PROVINCES)}</select></label>
    <label>Phone<input id="n-phone" type="tel" autocomplete="off"></label><label>Email<input id="n-email" type="email" autocomplete="off"></label></div>
    <label>Facebook or website link<input id="n-link" type="url" placeholder="https://" autocomplete="off"></label><label>Notes<textarea id="n-notes" rows="4"></textarea></label></div>
    <div class="row"><button class="btn go" id="n-go">Add lead</button></div><p class="err" id="n-err" role="alert"></p></form>`);
  $('#new').oninput = () => setDirty(true);
  $('#new').onsubmit = (e) => { e.preventDefault(); submit(done); };
}

async function submit(done) {
  const x = { status: 'To contact', next: '', found: today(), offer: '', check: '' };
  for (const key of ['name', 'type', 'priority', 'town', 'prov', 'phone', 'email', 'link', 'notes']) x[key] = $(`#n-${key}`).value.trim();
  x.short = x.name;
  x.step = x.email ? 'Review and send email' : 'Call or text';
  if (state.leads.some((l) => l.name.toLowerCase() === x.name.toLowerCase())) return void ($('#n-err').textContent = `${x.name} is already on the wall.`);
  const button = $('#n-go');
  button.disabled = true;
  try {
    state.leads.push(await store.create(x));
    closePanel(true);
    toast(`${x.name} added`);
    done();
  } catch (e) {
    $('#n-err').textContent = `The lead was not added. ${e.message}`;
    button.disabled = false;
  }
}
