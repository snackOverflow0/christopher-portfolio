import { $ } from './state.js';
import { groupPills, groupLeads, table } from './table.js';
import { rate, week, reach } from './widgets.js';
import { icon } from './icons.js';

export function pipeline() {
  $('#view').innerHTML = `<div class="cols"><section class="card"><div class="head"><h1>Pipeline</h1><div class="right"><button class="ico" type="button" data-do="export" aria-label="Export leads as CSV" title="Export leads as CSV">${icon('download')}</button><button class="btn go" type="button" data-do="add">Add new lead</button></div></div>
    <div style="margin-top:8px">${groupPills()}</div>${table(groupLeads())}</section><div class="col side">${week()}${rate()}${reach()}</div></div>`;
}
