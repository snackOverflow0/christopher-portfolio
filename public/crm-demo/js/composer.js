import { $ } from './state.js';
import { esc, day, today } from './format.js';
import { store } from './store.js';
import { toast, copy } from './toast.js';
import { patch, reached } from './update.js';
import { icon } from './icons.js';

const hasLink = (s) => /https?:\/\/|www\.|\.(app|com)\b/i.test(s.replace(/\S+@\S+/g, ''));
const typed = new Map(); // unsent text for each lead, kept while you look at others
let busy = false;

// The box under a conversation: an email when there is an address, else a text to copy.
export function composer(x, m) {
  const first = x.status === 'To contact', stop = /do not send/i.test(x.step), later = store.nextSend();
  const subject = first || !m.subject ? m.subject : `Re: ${m.subject.replace(/^re:\s*/i, '')}`;
  const start = typed.get(x.id) || { subject, body: first ? m.body : '' };
  const save = '<button class="text" type="button" id="m-save">Save draft</button>';
  const email = `${first ? save : ''}<button class="btn go" type="button" id="m-send"${stop || later ? ' disabled' : ''}>${icon('send')}<span>Send email</span></button>`;
  const text = `${save}${x.phone ? '<button class="btn" type="button" id="m-text">Mark as texted</button><button class="btn" type="button" id="m-call">Mark as called</button>' : ''}<button class="btn go" type="button" id="m-copy">${icon('copy')}<span>Copy text</span></button>`;
  const why = stop ? x.step : !x.email ? 'No email on file. Copy this into Messages or Messenger.' : later ? `You sent one a short while ago. The next can go after ${later}, so Gmail does not block it.` : store.demo ? 'This is a demo. No email is sent.' : `Sends from your Gmail to ${x.email}`;
  $('#write').innerHTML = `<div class="write">${x.email ? `<input id="m-sub" aria-label="Subject" placeholder="Subject" value="${esc(start.subject)}">` : ''}<textarea id="m-body" aria-label="Message" placeholder="Write a message" rows="${first ? 9 : 4}">${esc(start.body)}</textarea><div class="head"><div class="row">${x.email ? email : text}</div></div></div>
    <div class="under small mute"><p id="m-note">${esc(why)}</p><p class="err" id="m-err" role="alert"></p></div>`;
  const note = () => ($('#m-note').textContent = x.email && hasLink($('#m-body').value) ? 'There is a link in this email. Gmail is more likely to block a first email with a link.' : why);
  $('#write').oninput = () => { typed.set(x.id, written()); note(); };
  note();
  $('#m-save')?.addEventListener('click', () => saveDraft(x));
  $('#m-copy')?.addEventListener('click', () => copy($('#m-body').value));
  $('#m-text')?.addEventListener('click', () => done(x, 'Texted'));
  $('#m-call')?.addEventListener('click', () => done(x, 'Called'));
  $('#m-send')?.addEventListener('click', () => confirmSend(x));
}

export function useText(x, body) {
  $('#m-body').value = body;
  typed.set(x.id, written());
  $('#write').dispatchEvent(new Event('input'));
  $('#m-body').focus();
}

const written = () => ({ subject: $('#m-sub')?.value.trim() || '', body: $('#m-body').value.trim() });
const fail = (text) => { if ($('#m-err')) $('#m-err').textContent = text; };

async function done(x, verb) {
  typed.delete(x.id);
  try {
    await reached(x, verb);
    toast(`${verb}. Follow-up set for ${day(x.next)}`);
  } catch (e) {
    fail(`${verb}, but the lead was not updated. Open its details and set the stage. ${e.message}`);
  }
}

async function saveDraft(x) {
  const button = $('#m-save'), m = written();
  button.disabled = true;
  try {
    await store.saveMessage(x, m);
    typed.delete(x.id);
    toast('Draft saved');
  } catch (e) {
    fail(`The draft was not saved. ${e.message}`);
  }
  button.disabled = false;
}

const label = (button, text) => (button.querySelector('span').textContent = text);

// Two presses: the second one names who gets it.
function confirmSend(x) {
  const m = written(), button = $('#m-send');
  const problem = !m.subject ? 'Write a subject first.' : !m.body ? 'Write the email first.' : /\[[^\]]+\]/.test(m.body) ? 'Fill in the part in brackets first.' : '';
  fail(problem);
  if (problem) return;
  if (button.dataset.sure) return send(x, m, button);
  button.dataset.sure = '1';
  label(button, `Yes, send to ${x.short}`);
  setTimeout(() => { if (button.isConnected && !busy) reset(button); }, 6000);
}

function reset(button) {
  delete button.dataset.sure;
  button.disabled = false;
  label(button, 'Send email');
}

async function send(x, m, button) {
  if (busy) return;
  busy = true;
  button.disabled = true;
  let result;
  try {
    result = await store.send(x, m, (stage) => label(button, stage));
  } catch (e) {
    result = { status: 'failed', message: e.message };
  }
  busy = false;
  if (result.status === 'sent') return done(x, 'Emailed');
  if (result.status === 'limit') {
    toast('Gmail reached its sending limit, so this was not sent. Try again tomorrow.');
    return patch(x, { step: `Not sent ${day(today())}, Gmail sending limit. Send again later` }).catch(() => {});
  }
  if (result.status === 'blocked') {
    toast(`Gmail blocked the email to ${x.short}. Stop sending for today and call or text them instead.`);
    return patch(x, { step: `Email blocked by Gmail on ${day(today())}. Call or text instead` }).catch(() => {});
  }
  // After an unclear answer the button stays off, so the same email cannot go out twice.
  if (result.status === 'unsure') label(button, 'Not sure it was sent');
  else reset(button);
  fail(result.message);
}
