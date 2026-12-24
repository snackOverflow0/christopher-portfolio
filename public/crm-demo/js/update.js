import { store } from './store.js';
import { day, today, plus } from './format.js';

let redraw = () => {};
export const onChange = (fn) => (redraw = fn);

// Saves first, then changes the page, so the wall never shows something that was not saved.
export async function patch(x, changes) {
  await store.update(x, changes);
  Object.assign(x, changes);
  redraw();
}

// After a call, text or email: move the lead on and set a follow-up ten days out.
export const reached = (x, verb) =>
  patch(x, { status: x.status === 'To contact' ? 'Contacted' : x.status, step: `${verb} ${day(today())}. Follow up if no reply`, next: plus(10) });
