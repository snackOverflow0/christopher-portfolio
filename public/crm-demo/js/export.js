import { toast } from './toast.js';

const COLUMNS = [['Business', 'name'], ['Kind', 'type'], ['Town', 'town'], ['Province', 'prov'], ['Stage', 'status'], ['Priority', 'priority'], ['Phone', 'phone'], ['Email', 'email'], ['Next step', 'step'], ['Next date', 'next'], ['Notes', 'notes']];

// Text that starts like a formula gets a quote mark, so a spreadsheet never runs it. Phone numbers keep their plus.
const cell = (v) => {
  const s = String(v ?? '');
  const safe = /^[=@\t\r]|^[+-](?![\d\s-]+$)/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

export const toCsv = (leads) => [COLUMNS.map(([title]) => cell(title)), ...leads.map((x) => COLUMNS.map(([, key]) => cell(x[key])))].map((r) => r.join(',')).join('\r\n');

export function exportCsv(leads) {
  if (!leads.length) return toast('Nothing to export. Clear the search first.');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + toCsv(leads)], { type: 'text/csv' }));
  a.download = 'leads.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast(`Exported ${leads.length} ${leads.length === 1 ? 'lead' : 'leads'}`);
}
