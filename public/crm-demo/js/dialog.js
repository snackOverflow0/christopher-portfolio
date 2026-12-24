import { $ } from './state.js';
import { toast } from './toast.js';

// One panel for a lead and for the add form. It asks once before dropping unsaved changes.
let dirty = false;
let warned = false;

export const setDirty = (value) => (dirty = value);

export function openPanel(html) {
  dirty = false;
  $('#panel').innerHTML = html;
  if (!$('#panel').open) $('#panel').showModal();
  $('#panel').scrollTop = 0;
}

export function closePanel(force) {
  if (dirty && !warned && !force) {
    warned = true;
    setTimeout(() => (warned = false), 4000);
    return toast('You have unsaved changes. Close again to drop them.');
  }
  dirty = warned = false;
  $('#panel').close();
}

export function watchPanel() {
  const panel = $('#panel');
  panel.addEventListener('cancel', (e) => { e.preventDefault(); closePanel(); });
  panel.addEventListener('click', (e) => { if (e.target === panel || e.target.closest('[data-close]')) closePanel(); });
}
