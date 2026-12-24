import { state, $ } from './state.js';
import { day } from './format.js';
import { byDue, ready } from './leads.js';
import { row } from './tile.js';
import { store } from './store.js';

export function mail() {
  const drafts = ready();
  const sent = state.leads.filter((x) => x.status === 'Contacted' && x.email).sort(byDue);
  const later = store.nextSend();
  const note = later ? `You can send the next one after ${later}.` : 'Send one, then wait an hour. Gmail blocks emails sent back to back.';
  $('#view').innerHTML = `<section><div class="head"><h2>${drafts.length} ready to check</h2><p>${note}</p></div>
    ${drafts.length ? `<ul class="list">${drafts.map((x) => row(x, x.email, 'Review')).join('')}</ul>` : '<p>Nothing is waiting. New leads with an email show up here.</p>'}</section>
    <section><div class="head"><h2>${sent.length} sent, no reply yet</h2><p>When someone answers, open the lead and set it to Replied.</p></div>
    <ul class="list">${sent.map((x) => row(x, x.step, x.next ? day(x.next) : 'No date')).join('')}</ul></section>`;
}
