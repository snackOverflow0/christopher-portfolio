import { state } from './state.js';
import { iso, today, day, esc } from './format.js';

// A phone has room for about two weeks.
const span = () => (window.innerWidth < 760 ? 16 : 31);
const ROWS = 8;

// The days shown, starting two days ago so late ones stay in view.
export function days() {
  return Array.from({ length: span() }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 2 + i);
    const date = iso(d);
    const leads = state.leads.filter((x) => x.next === date && x.status !== 'Not interested');
    const email = leads.filter((x) => x.email && x.status !== 'To contact').length;
    return { date, total: leads.length, email, other: leads.length - email };
  });
}

// One dot is one lead to follow up that day.
export function chart(list = days()) {
  const DAYS = list.length;
  const rows = Math.max(ROWS, ...list.map((d) => d.total));
  const pick = list.reduce((best, d, i) => (d.date >= today() && d.total > (list[best]?.total || 0) ? i : best), -1);
  const dots = (d) => '<i></i>'.repeat(d.email) + '<i class="t"></i>'.repeat(d.other) || '<i class="z"></i>';
  const lines = [0, 0.5, 1].map((p) => `<div class="grid" style="bottom:${p * 100}%"><span>${Math.round(rows * p)}</span></div>`).join('');
  const labels = list.map((d, i) => (i % 5 === 0 ? `<span class="day" data-at="${i}" style="left:${((i + 0.5) / DAYS) * 100}%">${day(d.date)}</span>` : '')).join('');
  return `<div class="chart" id="chart" data-pick="${pick}"><div class="plot" style="grid-template-columns:repeat(${DAYS},minmax(0,1fr));aspect-ratio:${DAYS}/${rows}">${lines}
    ${list.map((d, i) => `<button type="button" data-day="${i}" aria-label="${day(d.date)}: ${d.total} ${d.total === 1 ? 'follow-up' : 'follow-ups'}"${d.total ? '' : ' tabindex="-1"'}>${dots(d)}</button>`).join('')}${labels}<span id="mark"></span></div></div>`;
}

// Highlights a day on hover or focus and goes back to the busiest day after.
export function watchChart(list = days()) {
  const box = document.querySelector('#chart');
  if (!box) return;
  const DAYS = list.length;
  const show = (i) => {
    box.querySelectorAll('.on').forEach((el) => el.classList.remove('on'));
    // A date label close to the highlighted day would sit under it.
    box.querySelectorAll('[data-at]').forEach((el) => (el.hidden = i >= 0 && Math.abs(el.dataset.at - i) < 4));
    const mark = box.querySelector('#mark');
    if (i < 0) return void (mark.innerHTML = '');
    const d = list[i];
    box.querySelector(`[data-day="${i}"]`).classList.add('on');
    const x = ((i + 0.5) / DAYS) * 100;
    const side = i > DAYS / 2 ? `right:${100 - x + 3}%` : `left:${x + 3}%`;
    mark.innerHTML = `<span class="day on" style="left:${Math.min(96, Math.max(4, x))}%">${esc(day(d.date))}</span><div class="pop" style="${side}"><p><span class="mute">Email</span><b>${d.email}</b></p><p><span class="mute">Call or text</span><b>${d.other}</b></p></div>`;
  };
  const rest = Number(box.dataset.pick);
  box.addEventListener('pointerover', (e) => { const b = e.target.closest('[data-day]'); if (b) show(Number(b.dataset.day)); });
  box.addEventListener('focusin', (e) => { const b = e.target.closest('[data-day]'); if (b) show(Number(b.dataset.day)); });
  box.addEventListener('pointerleave', () => show(rest));
  show(rest);
}
