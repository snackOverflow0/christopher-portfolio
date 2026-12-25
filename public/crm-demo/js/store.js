import { today } from './format.js';
import { demoLeads, demoMessage, demoThread } from './data.js';

// Demo store: everything stays in memory and no email leaves the page.
// The private version swaps this one file for a store that talks to Notion and Gmail.
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const messages = new Map();
const threads = new Map();

export const store = {
  demo: true,
  provinces: () => ['Benguet', 'La Union', 'Pangasinan'],
  async load() {
    return demoLeads();
  },
  async message(x) {
    if (!messages.has(x.id)) messages.set(x.id, demoMessage(x));
    return messages.get(x.id);
  },
  async thread(x) {
    if (!threads.has(x.id)) threads.set(x.id, demoThread(x));
    return threads.get(x.id);
  },
  async saveMessage(x, message) {
    messages.set(x.id, message);
  },
  async update() {
    await wait(150);
  },
  async create(x) {
    return { ...x, id: `new-${Date.now()}` };
  },
  // The time you can send again, or '' when you can send now.
  nextSend: () => '',
  async send(x, message, onStage) {
    onStage('Sending');
    await wait(700);
    threads.set(x.id, [...(await this.thread(x)), { me: true, date: today(), body: message.body }]);
    return { status: 'sent' };
  },
};
