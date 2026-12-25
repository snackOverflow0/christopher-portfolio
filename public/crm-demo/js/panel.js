import { ALL_STAGES, $ } from './state.js';
import { esc, localNo } from './format.js';
import { avatar, chip, place } from './parts.js';
import { icon } from './icons.js';
import { toast } from './toast.js';
import { openPanel, setDirty } from './dialog.js';
import { patch } from './update.js';

export function panel(x) {
  const call = x.phone ? `<a class="btn" href="tel:${esc(x.phone.replace(/\s/g, ''))}">${icon('phone')}${esc(localNo(x.phone))}</a><button class="ico" type="button" data-copy="${esc(localNo(x.phone))}" aria-label="Copy number" title="Copy number">${icon('copy')}</button>` : '';
  const link = /^https:\/\//.test(x.link) ? `<a class="btn" href="${esc(x.link)}" target="_blank" rel="noreferrer">${icon('link')}${/facebook/.test(x.link) ? 'Facebook' : 'Website'}</a>` : '';
  openPanel(`<div class="sheet"><div class="closer">${chip(x)}<button class="ico" type="button" data-close aria-label="Close">${icon('close')}</button></div>
    <div class="big-av">${avatar(x, { withRing: true, withChannel: false })}<h2 id="ptitle">${esc(x.name)}</h2><p class="mute">${esc([x.type, place(x)].filter(Boolean).join(', '))}</p>${x.email ? `<p>${esc(x.email)}</p>` : ''}</div>
    <div class="row mid"><button class="btn go" type="button" data-write="${esc(x.id)}">Write message</button>${call}${link}</div>
    <form class="form" id="edit"><label>Stage<select id="e-status">${ALL_STAGES.map((s) => `<option${s === x.status ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
    <div class="pair"><label>Next step<input id="e-step" value="${esc(x.step)}"></label><label>Next date<input id="e-next" type="date" value="${esc(x.next)}"></label></div>
    <label>Notes<textarea id="e-notes" rows="6">${esc(x.notes)}</textarea></label>${x.offer ? `<p class="small"><span class="mute">Offer:</span> ${esc(x.offer)}</p>` : ''}${x.check ? `<p class="small mute">${esc(x.check)}</p>` : ''}
    <div class="row"><button class="btn" id="save">Save changes</button>${/^https:\/\//.test(x.id) ? `<a class="btn" href="${esc(x.id)}" target="_blank" rel="noreferrer">Open in Notion</a>` : ''}</div><p class="err" id="e-err" role="alert"></p></form></div>`);
  $('#edit').oninput = () => setDirty(true);
  $('#edit').onsubmit = (e) => { e.preventDefault(); save(x); };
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
    setDirty(false);
    toast('Changes saved');
    if (button.isConnected) panel(x);
  } catch (e) {
    $('#e-err').textContent = `Changes were not saved. ${e.message}`;
    button.disabled = false;
  }
}
