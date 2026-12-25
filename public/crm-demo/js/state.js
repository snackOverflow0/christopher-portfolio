// What the page is showing right now.
export const STAGES = ['To contact', 'Contacted', 'Replied', 'Sample sent', 'Proposal sent', 'Won'];
export const ALL_STAGES = [...STAGES, 'Past client', 'Not interested'];
export const TYPES = ['Travel agency', 'Resort or stay', 'Events', 'Vet clinic', 'Dental clinic', 'Car rental', 'Restaurant or catering', 'Other'];

export const state = { leads: [], query: '', filter: 'all', type: '', stage: 'priority', open: '', channel: 'all', month: 0 };
export const $ = (selector) => document.querySelector(selector);
