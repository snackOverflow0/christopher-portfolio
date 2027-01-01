// Views are drawn again after every change, which would drop keyboard focus. This finds the control
// that had it and puts focus back on the new copy.
const NAMES = ['data-set', 'data-value', 'data-do', 'data-place', 'data-day', 'data-write', 'data-id'];

export function keepFocus(redraw) {
  const el = document.activeElement;
  // The month arrows change their value with each press, so go by their label.
  const names = el?.dataset?.set === 'month' && el.ariaLabel ? ['data-set', 'aria-label'] : NAMES;
  const same = names.filter((name) => el?.hasAttribute(name)).map((name) => `[${name}=${JSON.stringify(el.getAttribute(name))}]`).join('');
  redraw();
  if (same && !el.isConnected) document.querySelector(same)?.focus({ preventScroll: true });
}
