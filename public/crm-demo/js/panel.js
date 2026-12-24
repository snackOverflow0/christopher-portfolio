import { STAGES, ALL_STAGES, $ } from './state.js';
import { esc, localNo } from './format.js';
import { split } from './scene.js';
import { store } from './store.js';
import { toast } from './toast.js';
import { composer, messageEdited } from './composer.js';
import { openPanel, setDirty } from './dialog.js';
import { patch } from './update.js';

let current = null;

export function panel(x) {
  current = x;
  const place = [...new Set([x.type, x.town, x.prov].filter(Boolean))].join(', ');
  const call = x.phone ? `<a class="b" href="tel:${esc(x.phone.replace(/\s/g, ''))}">Call ${esc(localNo(x.phone))}</a><button class="b" type="button" data-copy="${esc(localNo(x.phone))}">Copy number</button>` : '';
  const link = /^https:\/\//.test(x.link) ? `<a class="b" href="${esc(x.link)}" target="_blank" rel="noreferrer">${/facebook/.test(x.link) ? 'Open Facebook' : 'Open website'}</a>` : '';
  const picture = x.shot ? `<img src="${esc(x.shot)}" alt="Home page of ${esc(x.name)}">` : split(x, x.status !== 'To contact');
  openPanel(`<div class="pic"><button class="link" type="button" data-close>Close</button>${picture}</div><div class="pad">
    <div class="stack"><div><h2 id="ptitle">${esc(x.name)}</h2><p class="sub">${esc(place)}</p></div><div class="row">${call}${link}</div></div>
    <section class="stack" id="msg"><p class="sub">Opening the message.</p></section>${details(x)}</div>`);
  $('#edit').oninput = () => setDirty(true);
  $('#edit').onsubmit = (e) => { e.preventDefault(); save(x); };
  store.message(x).then((m) => { if (current === x) composer(x, m, panel); }).catch((e) => { if (current === x) $('#msg').innerHTML = `<p class="err">The message did not open. ${esc(e.message)}</p>`; });
}

function details(x) {
  const reached = STAGES.indexOf(x.status === 'Past client' ? 'Won' : x.status);
  return `<form class="stack" id="edit"><h3>Where this stands</h3>
    <div><label for="e-status">Stage</label><select id="e-status">${ALL_STAGES.map((s) => `<option${s === x.status ? ' selected' : ''}>${s}</option>`).join('')}</select><div class="steps" aria-hidden="true">${STAGES.map((_, i) => `<i class="${i <= reached ? 'on' : ''}"></i>`).join('')}</div></div>
    <div class="two"><label>Next step<input id="e-step" value="${esc(x.step)}"></label><label>Next date<input id="e-next" type="date" value="${esc(x.next)}"></label></div>
    <label>Notes<textarea id="e-notes" rows="5">${esc(x.notes)}</textarea></label>${x.check ? `<p class="note">${esc(x.check)}</p>` : ''}
    <div class="row"><button class="b" id="save">Save changes</button>${/^https:\/\//.test(x.id) ? `<a href="${esc(x.id)}" target="_blank" rel="noreferrer">Open in Notion</a>` : ''}</div><p class="err" id="e-err" role="alert"></p></form>`;
}

async function save(x) {
  const button = $('#save'), changes = {};
  for (const key of ['status', 'step', 'next', 'notes']) {
    const value = $(`#e-${key}`).value.trim();
    if (value !== x[key]) changes[key] = value;
  }
  if (!Object.keys(changes).length) return toast('Nothing changed');
  button.disabled = true;
  $('#e-err').textContent = '';
  try {
    await patch(x, changes);
    toast('Changes saved');
    if (current !== x) return;
    // Rebuilding the panel would drop a half-written message.
    setDirty(messageEdited());
    if ('status' in changes && !messageEdited()) panel(x);
  } catch (e) {
    $('#e-err').textContent = `Changes were not saved. ${e.message}`;
  }
  button.disabled = false;
}
