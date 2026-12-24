import { toast } from './toast.js';
import { saveFile } from './save-file.js';

const COLUMNS = [['Business', 'name'], ['Kind', 'type'], ['Town', 'town'], ['Province', 'prov'], ['Stage', 'status'], ['Priority', 'priority'], ['Phone', 'phone'], ['Email', 'email'], ['Next step', 'step'], ['Next date', 'next'], ['Notes', 'notes']];

// Text that starts like a formula gets a quote mark, so a spreadsheet never runs it. Phone numbers keep their plus.
const cell = (v) => {
  const s = String(v ?? '');
  const safe = /^[=@\t\r]|^[+-](?![\d\s-]+$)/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

export const toCsv = (leads) => [COLUMNS.map(([title]) => cell(title)), ...leads.map((x) => COLUMNS.map(([, key]) => cell(x[key])))].map((r) => r.join(',')).join('\r\n');

export async function exportCsv(leads) {
  if (!leads.length) return toast('Nothing to export. Clear the search first.');
  try {
    await saveFile('leads.csv', '\ufeff' + toCsv(leads), 'text/csv');
    toast(`Exported ${leads.length} ${leads.length === 1 ? 'lead' : 'leads'}`);
  } catch {
    toast('The file was not saved. Try again.');
  }
}
