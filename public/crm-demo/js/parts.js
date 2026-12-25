import { esc } from './format.js';
import { STAGES } from './state.js';
import { PAL, ALT } from './palette.js';
import { pen, art } from './drawings.js';
import { hash, artOf } from './kind.js';
import { icon } from './icons.js';

// A round picture of the kind of business, cut from the drawing.
const CROP = { ship: 58, beach: 6, river: 42, plane: 58, car: 45, plate: 45 };
function picture(x) {
  const kind = artOf(x);
  const colours = ALT[kind] && hash(x.name) % 2 ? ALT[kind] : PAL[kind];
  return `<svg class="p" viewBox="${CROP[kind] ?? 45} 0 70 70" aria-hidden="true">${art(kind, pen(false, colours))}</svg>`;
}

const RING = ['#cfcbea', '#6a60cf', '#2f9be0', '#e0a21b', '#d05bb0', '#00bd88'];
function ring(x) {
  const step = STAGES.indexOf(x.status === 'Past client' ? 'Won' : x.status);
  const part = Math.max(0, step + 1) / STAGES.length;
  return `<svg class="r" viewBox="0 0 62 62" aria-hidden="true"><circle cx="31" cy="31" r="29.5" fill="none" stroke="${RING[Math.max(0, step)]}" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="${part * 185} 186"/></svg>`;
}

const channel = (x) => (x.email ? `<span class="c" title="Has an email">${icon('mail', 9)}</span>` : x.phone ? `<span class="c tel" title="Phone only">${icon('phone', 9)}</span>` : '');
export const avatar = (x, { withRing = false, withChannel = true } = {}) => `<span class="av">${withRing ? ring(x) : ''}${picture(x)}${withChannel ? channel(x) : ''}</span>`;

const LOOK = { 'To contact': ['', 'dashed'], Contacted: ['warn', 'half'], Replied: ['info', 'message'], 'Sample sent': ['info', 'eye'], 'Proposal sent': ['vio', 'file'], Won: ['ok', 'check'], 'Past client': ['ok', 'check'], 'Not interested': ['', 'ban'] };
export function chip(x) {
  const [tone, name] = LOOK[x.status] || LOOK['To contact'];
  return `<span class="chip ${tone}">${icon(name, 14)}${esc(x.status)}</span>`;
}

export const pills = (name, list, value) =>
  `<div class="pills">${list.map(([key, text, count]) => `<button type="button" data-set="${name}" data-value="${esc(key)}" aria-pressed="${key === value}" class="${key === value ? 'ring' : ''}">${esc(text)}${count === undefined ? '' : `<em>${count}</em>`}</button>`).join('')}</div>`;

export const place = (x) => [...new Set([x.town, x.prov].filter(Boolean))].join(', ');
