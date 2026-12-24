import { $ } from './state.js';

let timer;
export function toast(text) {
  $('#toast').textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => ($('#toast').textContent = ''), 4000);
}

export async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Copied');
  } catch {
    toast('Copying is off here. Select the text and copy it.');
  }
}
