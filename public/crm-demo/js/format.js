// Small helpers for text, dates and phone numbers.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const pad = (n) => String(n).padStart(2, '0');
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => iso(new Date());
export function plus(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return iso(d);
}
export function day(s, options = { month: 'short', day: 'numeric' }) {
  const [y, m, d] = s.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', options);
}
export const localNo = (phone) => phone.replace(/^\+63\s?/, '0');
