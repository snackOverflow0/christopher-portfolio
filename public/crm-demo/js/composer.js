import { $ } from './state.js';
import { esc, day, today } from './format.js';
import { store } from './store.js';
import { toast, copy } from './toast.js';
import { setDirty } from './dialog.js';
import { patch, reached } from './update.js';

const hasLink = (s) => /https?:\/\/|www\.|\.(app|com)\b/i.test(s.replace(/\S+@\S+/g, ''));
const SAVE = (text) => `<button class="link" type="button" id="m-save" style="text-decoration:underline">${text}</button>`;
let busy = false;
let original = '';

// True while the message box holds text that is not saved.
export const messageEdited = () => Boolean($('#m-body')) && $('#m-body').value !== original;

// The message part of a lead: an email when there is an address, else a text to copy.
export function composer(x, m, reopen) {
  x.email ? emailForm(x, m) : textForm(x, m);
  original = $('#m-body').value;
  $('#msg').oninput = () => setDirty(true);
  $('#m-save')?.addEventListener('click', () => save(x));
  const done = async (verb) => {
    try {
      await reached(x, verb);
      toast(`${verb}. Follow-up set for ${day(x.next)}`);
      reopen(x);
    } catch (e) {
      if ($('#m-err')) $('#m-err').textContent = `${verb}, but the lead was not updated. Set the stage below. ${e.message}`;
    }
  };
  $('#m-copy')?.addEventListener('click', () => copy($('#m-body').value));
  $('#m-text')?.addEventListener('click', () => done('Texted'));
  $('#m-call')?.addEventListener('click', () => done('Called'));
  $('#m-send')?.addEventListener('click', () => confirmSend(x, done));
}

function textForm(x, m) {
  const log = x.phone ? '<button class="b" type="button" id="m-text">Mark as texted</button><button class="b" type="button" id="m-call">Mark as called</button>' : '';
  $('#msg').innerHTML = `<h3>Text message</h3><label>Message<textarea id="m-body" rows="6" placeholder="Good day po,">${esc(m.body)}</textarea></label>
    <div class="row"><button class="b p" type="button" id="m-copy">Copy text</button>${log}${SAVE('Save text')}</div>
    <p class="note">No email on file. Copy this into Messages or Messenger.</p><p class="err" id="m-err" role="alert"></p>`;
}

function emailForm(x, m) {
  const first = x.status === 'To contact';
  const stop = /do not send/i.test(x.step);
  const later = store.nextSend();
  const subject = first || !m.subject ? m.subject : `Re: ${m.subject.replace(/^re:\s*/i, '')}`;
  const before = !first && m.body ? `<details><summary>What you sent before</summary><p style="white-space:pre-wrap;margin-top:8px">${esc(m.body)}</p></details>` : '';
  const why = stop ? esc(x.step) : later ? `You sent one a short while ago. You can send the next one after ${later}, so Gmail does not block it.` : store.demo ? 'This is a demo. No email is sent.' : '';
  $('#msg').innerHTML = `<h3>${first ? 'First email' : 'Follow up by email'}</h3>${before}<p>To ${esc(x.email)}</p>
    <label>Subject<input id="m-sub" value="${esc(subject)}"></label><label>Email<textarea id="m-body" rows="${first ? 16 : 7}" placeholder="Good day po,">${esc(first ? m.body : '')}</textarea></label>
    <p class="note" id="m-warn"></p><div class="row"><button class="b p" type="button" id="m-send"${stop || later ? ' disabled' : ''}>Send email</button>${first ? SAVE('Save draft') : ''}</div>
    ${why ? `<p class="note">${why}</p>` : ''}<p class="err" id="m-err" role="alert"></p>`;
  const warn = () => ($('#m-warn').textContent = hasLink($('#m-body').value) ? 'There is a link in this email. Gmail is more likely to block a first email with a link.' : '');
  $('#m-body').addEventListener('input', warn);
  warn();
}

const written = () => ({ subject: $('#m-sub')?.value.trim() || '', body: $('#m-body').value.trim() });

async function save(x) {
  const button = $('#m-save');
  button.disabled = true;
  try {
    await store.saveMessage(x, written());
    original = $('#m-body')?.value ?? '';
    toast('Draft saved');
  } catch (e) {
    $('#m-err').textContent = `The draft was not saved. ${e.message}`;
  }
  button.disabled = false;
}

// Two presses: the second one names who gets it.
function confirmSend(x, done) {
  const m = written(), button = $('#m-send');
  $('#m-err').textContent = !m.subject ? 'Write a subject first.' : !m.body ? 'Write the email first.' : '';
  if (!m.subject || !m.body) return;
  if (button.dataset.sure) return send(x, m, button, done);
  button.dataset.sure = '1';
  button.textContent = `Yes, send to ${x.short}`;
  setTimeout(() => { if (button.isConnected && !busy) reset(button); }, 6000);
}

function reset(button) {
  delete button.dataset.sure;
  button.disabled = false;
  button.textContent = 'Send email';
}

async function send(x, m, button, done) {
  if (busy) return;
  busy = true;
  button.disabled = true;
  const error = $('#m-err');
  let result;
  try {
    result = await store.send(x, m, (stage) => (button.textContent = stage));
  } catch (e) {
    result = { status: 'failed', message: e.message };
  }
  busy = false;
  if (result.status === 'sent') return done('Emailed');
  if (result.status === 'blocked') {
    button.textContent = 'Blocked';
    error.textContent = `Gmail blocked this one, so ${x.short} did not get it. Stop sending for today and call or text them instead.`;
    return patch(x, { step: `Email blocked by Gmail on ${day(today())}. Call or text instead` }).catch(() => {});
  }
  // After an unclear answer the button stays off, so the same email cannot go out twice.
  if (result.status === 'unsure') button.textContent = 'Not sure it was sent';
  else reset(button);
  error.textContent = result.message;
}
