// Checks the CRM demo's rules without a browser: npm run test:crm
import { test } from 'node:test';
import assert from 'node:assert/strict';

const js = '../../public/crm-demo/js/';
const { state } = await import(js + 'state.js');
const { demoLeads } = await import(js + 'data.js');
const { matches, ready, nextUp, canEmail, byDue, provinces } = await import(js + 'leads.js');
const { toCsv } = await import(js + 'export.js');
const { avatar, chip } = await import(js + 'parts.js');
const { IDEAS } = await import(js + 'ideas.js');
const { esc, localNo, plus } = await import(js + 'format.js');

const search = (changes) => {
  Object.assign(state, { leads: demoLeads(), query: '', filter: 'all', type: '' }, changes);
  return state.leads.filter(matches);
};

test('search finds a business, a town and a phone number', () => {
  assert.equal(search({ query: 'paper lantern' }).length, 1);
  assert.ok(search({ query: 'bolinao' }).every((x) => x.town === 'Bolinao'));
  assert.ok(search({ query: '0900 000' }).length > 5);
});

test('filters narrow the wall', () => {
  assert.ok(search({ filter: 'Benguet' }).every((x) => x.prov === 'Benguet'));
  assert.ok(search({ filter: 'phone' }).every((x) => !x.email));
  assert.ok(search({ filter: 'due' }).every((x) => x.next <= plus(7)));
  assert.ok(search({ type: 'Vet clinic' }).every((x) => x.type === 'Vet clinic'));
});

test('a lead that said no is never due', () => {
  search();
  const lead = state.leads.find((x) => x.next && x.next <= plus(7));
  state.filter = 'due';
  assert.ok(matches(lead));
  assert.ok(!matches({ ...lead, status: 'Not interested' }));
});

test('a high priority draft comes first', () => {
  search();
  assert.equal(nextUp().name, 'Paper Lantern Grill');
  assert.ok(ready().every(canEmail));
});

test('"do not send" always stops an email', () => {
  assert.ok(!canEmail({ status: 'To contact', email: 'a@example.com', step: 'Do not send the saved email' }));
});

test('leads without a date sort last', () => {
  const list = search().sort(byDue);
  assert.ok(list[0].next);
  assert.ok(!list.at(-1).next);
});

test('CSV escapes quotes and formulas but keeps phone numbers', () => {
  const csv = toCsv([{ name: 'A "B"', notes: '=1+1', phone: '+63 900 000 0000' }]);
  assert.match(csv, /"A ""B"""/);
  assert.match(csv, /"'=1\+1"/);
  assert.match(csv, /"\+63 900 000 0000"/);
});

test('text is safe to place in HTML', () => {
  assert.equal(esc('<b>"&'), '&lt;b&gt;&quot;&amp;');
  assert.equal(localNo('+63 900 000 0000'), '0900 000 0000');
});

test('demo leads never use a real address', () => {
  for (const x of demoLeads()) assert.ok(!x.email || x.email.endsWith('@example.com'), x.name);
});

test('every lead gets a picture and a stage label', () => {
  for (const x of demoLeads()) {
    assert.match(avatar(x), /<svg class="p"/);
    assert.ok(chip(x).includes(x.status));
  }
});

test('ready-made follow-ups name the business', () => {
  const x = demoLeads()[0];
  assert.ok(IDEAS[0][3](x).includes(x.short));
});

test('provinces with the most leads come first', () => {
  search();
  const list = provinces(), size = (p) => state.leads.filter((x) => x.prov === p).length;
  assert.equal(list.length, 3);
  for (let i = 1; i < list.length; i++) assert.ok(size(list[i - 1]) >= size(list[i]));
});
