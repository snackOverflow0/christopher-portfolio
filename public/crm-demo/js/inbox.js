import { state, $ } from './state.js';
import { esc, day, localNo } from './format.js';
import { isOpen, isTalking, byDue, ready, due } from './leads.js';
import { avatar, place } from './parts.js';
import { store } from './store.js';
import { composer, useText } from './composer.js';
import { IDEAS } from './ideas.js';
import { icon } from './icons.js';

const SHOW = { all: ['All messages', () => true], ready: ['Ready to send', (x) => ready().includes(x)], email: ['Email', (x) => x.email], phone: ['Phone only', (x) => !x.email] };
const rank = (x) => (ready().includes(x) ? 0 : isTalking(x) ? 1 : x.status === 'Contacted' ? 2 : 3);

export function inbox() {
  const list = state.leads.filter((x) => isOpen(x) && SHOW[state.channel][1](x)).sort((a, b) => rank(a) - rank(b) || (rank(a) ? byDue(a, b) : ready().indexOf(a) - ready().indexOf(b)));
  const x = state.leads.find((l) => l.id === state.open) || list[0];
  const scroll = $('.rows')?.scrollTop || 0;
  $('#view').innerHTML = `<div class="inbox ${state.open ? 'open' : ''}"><section class="pane talkpane" id="talk"></section><section class="pane listpane"><div class="ph"><div><h1 style="font-size:16px">Messages</h1></div><select class="pick" id="show" aria-label="Which messages">${Object.entries(SHOW).map(([key, [text]]) => `<option value="${key}"${key === state.channel ? ' selected' : ''}>${text}</option>`).join('')}</select></div>
    <ul class="rows">${list.map((l) => `<li><button type="button" data-write="${esc(l.id)}"${l === x ? ' aria-current="true"' : ''}>${avatar(l)}<span class="g"><b class="cut">${esc(l.short)}</b><span class="small mute cut" style="display:block">${ready().includes(l) ? 'Email ready to check' : esc(l.step || l.status)}</span></span><span class="e">${l.next ? esc(due(l)) : ''}${ready().includes(l) ? '<i title="Ready"></i>' : ''}</span></button></li>`).join('') || '<li class="mute" style="padding:16px 8px">Nothing here right now.</li>'}</ul></section></div>`;
  $('.rows').scrollTop = scroll;
  $('#show').onchange = (e) => { state.channel = e.target.value; state.open = ''; inbox(); $('#show').focus(); };
  if (x) talk(x);
  else $('#talk').innerHTML = '<p class="mute" style="padding:24px">Pick someone to write to.</p>';
}

function talk(x) {
  const follow = x.email && x.status !== 'To contact';
  $('#talk').innerHTML = `<div class="ph"><button class="ico back" type="button" data-write="" aria-label="Back to messages">${icon('back')}</button>${avatar(x)}<div><h2 class="cut">${esc(x.short)}</h2><p class="small mute cut">${esc([x.type, place(x)].filter(Boolean).join(', '))}</p></div>${x.phone ? `<a class="ico" href="tel:${esc(x.phone.replace(/\s/g, ''))}" aria-label="Call ${esc(localNo(x.phone))}" title="Call ${esc(localNo(x.phone))}">${icon('phone')}</a>` : ''}<button class="btn" type="button" data-id="${esc(x.id)}">Details</button></div>
    <div class="talk" id="bubbles"><p class="mute">Opening the messages.</p></div>${follow ? `<div class="ideas">${IDEAS.map(([name, ic, tone], i) => `<button class="idea" type="button" data-idea="${i}"><span class="sq ${tone}">${icon(ic, 13)}</span>${name}</button>`).join('')}</div>` : ''}<div id="write"></div>`;
  const here = () => $('#talk')?.dataset.lead === x.id;
  $('#talk').dataset.lead = x.id;
  $('#talk').querySelectorAll('[data-idea]').forEach((b) => (b.onclick = () => $('#m-body') && useText(x, IDEAS[b.dataset.idea][3](x))));
  store.message(x).then((m) => here() && composer(x, m)).catch((e) => here() && ($('#write').innerHTML = `<p class="err under">The draft did not open. ${esc(e.message)}</p>`));
  store.thread(x).then((list) => here() && bubbles(x, list)).catch((e) => here() && ($('#bubbles').innerHTML = `<p class="err">The messages did not open. ${esc(e.message)}</p>`));
}

function bubbles(x, list) {
  const empty = x.status !== 'To contact' ? 'No emails found with this lead.' : x.email ? `You have not written to ${x.short} yet. Check the draft below, then send it.` : `You have not contacted ${x.short} yet. Call them, or copy the text below.`;
  $('#bubbles').innerHTML = list.length ? list.map((m) => `<div class="msg ${m.me ? 'me2' : ''}"><time>${m.me ? 'You' : esc(x.short)}, ${esc(day(m.date))}</time><p>${esc(m.body)}</p></div>`).join('') : `<p class="mute">${esc(empty)}</p>${x.notes ? `<div class="msg"><time>Your notes</time><p>${esc(x.notes)}</p></div>` : ''}`;
  $('#bubbles').scrollTop = $('#bubbles').scrollHeight;
}
