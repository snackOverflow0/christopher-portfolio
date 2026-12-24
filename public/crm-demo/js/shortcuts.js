import { $ } from './state.js';

// "/" jumps to the search box, like on GitHub.
export function shortcuts() {
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || $('#panel').open) return;
    if (e.target.closest('input, textarea, select') || !$('#find')) return;
    e.preventDefault();
    $('#find').focus();
  });
}
