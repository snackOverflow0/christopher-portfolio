import { $ } from './state.js';

// "/" opens the leads page with the search ready, like on GitHub.
export function shortcuts() {
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || $('#panel').open || e.target.closest('input, textarea, select')) return;
    e.preventDefault();
    if (!$('#find')) location.hash = 'leads';
    setTimeout(() => $('#find')?.focus(), 60);
  });
}
