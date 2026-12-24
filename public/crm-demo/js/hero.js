import { $ } from './state.js';
import { esc, localNo } from './format.js';
import { nextUp, canEmail } from './leads.js';
import { split } from './scene.js';
import { store } from './store.js';

// The one lead to work on now, with its message.
export function hero() {
  const x = nextUp();
  if (!x) return void ($('#hero').innerHTML = '');
  const email = canEmail(x);
  const call = x.phone ? `<a href="tel:${esc(x.phone.replace(/\s/g, ''))}">Call ${esc(localNo(x.phone))}</a>` : '';
  $('#hero').innerHTML = `<div class="hero"><div><h1>${esc(x.short)} is next</h1><p class="lead">${esc(x.step || 'No next step written yet.')}</p>
    <div class="letter" id="peek"><p>${email ? 'Opening the email.' : esc(x.notes || x.offer || x.type)}</p></div>
    <div class="row"><button class="b p" type="button" data-id="${esc(x.id)}">${email ? 'Review email' : 'Open lead'}</button>${call}</div></div><div>${split(x)}</div></div>`;
  if (email) preview(x);
}

async function preview(x) {
  let html;
  try {
    const m = await store.message(x);
    const first = m.body.replace(/^good day po,\s*/i, '').split(/\n\s*\n/)[0];
    html = m.body ? `<p><strong>${esc(m.subject || 'No subject yet')}</strong></p><p>${esc(first)}</p>` : '<p>No email written yet. Open the lead to write one.</p>';
  } catch (e) {
    html = `<p class="err">The email did not open. ${esc(e.message)}</p>`;
  }
  if ($('#peek') && nextUp()?.id === x.id) $('#peek').innerHTML = html;
}
