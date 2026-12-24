import { esc } from './format.js';
import { site } from './site.js';

// Built leads show the real site. The rest are drawn: blueprint first, colour once contacted.
export const thumb = (x) => (x.shot ? `<img src="${esc(x.shot)}" alt="">` : site(x, x.status === 'To contact'));

export const tile = (x, sub) =>
  `<li><button class="t" type="button" data-id="${esc(x.id)}" title="${esc(x.name)}"><span class="s">${thumb(x)}</span><b>${esc(x.short)}</b><small>${esc(sub)}</small></button></li>`;

export const row = (x, middle, end) =>
  `<li><button type="button" data-id="${esc(x.id)}"><div class="s">${thumb(x)}</div><b>${esc(x.name)}</b><span>${esc(middle)}</span><em>${esc(end)}</em></button></li>`;
