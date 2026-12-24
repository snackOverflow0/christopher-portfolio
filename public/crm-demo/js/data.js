import { plus } from './format.js';

// Made-up leads. The two built sites are real client work, already public on the portfolio.
const LU = 'La Union', PA = 'Pangasinan', BE = 'Benguet';
const lead = (name, type, town, prov, rest = {}) => ({
  id: name.toLowerCase().replace(/[^a-z]+/g, '-'), name, short: name.replace(/ (Dental|Vet) Clinic$/, ' $1').replace(/ Travel and Tours$/, ' Travel'),
  type, town, prov, status: 'To contact', priority: 'Medium', phone: '+63 900 000 0000', email: '', link: '', notes: '', offer: '', check: '', step: 'Call or text', next: '', ...rest,
});
const mail = (name) => `${name}@example.com`;
const sent = (days, more = {}) => ({ status: 'Contacted', step: 'Emailed. Follow up if no reply', next: plus(days), ...more });
const draft = (name, more = {}) => ({ email: mail(name), step: 'New email waiting for approval', ...more });

export const demoLeads = () => [
  lead('Paper Lantern Grill', 'Restaurant or catering', 'Bolinao', PA, draft('paperlantern', { priority: 'High', notes: 'Guests eat on a floating platform on the river.', offer: 'Site with menu, hours and table requests' })),
  lead('Salt and Sail Resort', 'Resort or stay', 'San Juan', LU, draft('saltandsail', { notes: 'Surf lessons and six rooms by the beach.' })),
  lead('Little Compass Travel and Tours', 'Travel agency', 'Urdaneta City', PA, draft('littlecompass')),
  lead('Mango Moon Events', 'Events', 'Bauang', LU, draft('mangomoon', { notes: 'Weddings and birthdays, up to 150 guests.' })),
  lead('Bright Molar Dental Clinic', 'Dental clinic', 'Agoo', LU, { email: mail('brightmolar'), status: 'Replied', step: 'Send two sample layouts', next: plus(1), priority: 'High' }),
  lead('Tamaraw Tails Vet Clinic', 'Vet clinic', 'La Trinidad', BE, { email: mail('tamarawtails'), status: 'Sample sent', step: 'Ask what they think of the sample', next: plus(2) }),
  lead('Nine Pines Transient', 'Resort or stay', 'Baguio City', BE, { email: mail('ninepines'), status: 'Proposal sent', step: 'Call about the start date', next: plus(0), priority: 'High' }),
  lead('Kahel Car Rental', 'Car rental', 'Dagupan City', PA, sent(3, { email: mail('kahelcars') })),
  lead('Two Ferries Travel and Tours', 'Travel agency', 'Alaminos City', PA, sent(4, { email: mail('twoferries') })),
  lead('Bamboo Table Catering', 'Restaurant or catering', 'San Fernando', LU, sent(4, { email: mail('bambootable') })),
  lead('Happy Paws Corner Vet Clinic', 'Vet clinic', 'Bauang', LU, sent(5, { email: mail('happypawscorner') })),
  lead('Coral Window Beach House', 'Resort or stay', 'Bolinao', PA, sent(5, { email: mail('coralwindow') })),
  lead('Sunday Garden Venue', 'Events', 'Calasiao', PA, sent(6, { email: mail('sundaygarden') })),
  lead('Cloud Nine Smiles Dental Clinic', 'Dental clinic', 'Baguio City', BE, sent(7, { email: mail('cloudninesmiles') })),
  lead('North Star Visa Help', 'Travel agency', 'San Fernando', LU, sent(8, { email: mail('northstarvisa') })),
  lead('Amihan Van Hire', 'Car rental', 'San Juan', LU),
  lead('Purple Yam Kitchen', 'Restaurant or catering', 'Lingayen', PA, { priority: 'High', next: plus(2) }),
  lead('Quiet Cove Cottages', 'Resort or stay', 'Bacnotan', LU, { next: plus(-1), step: 'Call after lunch, the owner is at the desk' }),
  lead('Strawberry Hill Events', 'Events', 'La Trinidad', BE),
  lead('Checkup Lane Dental Clinic', 'Dental clinic', 'Urdaneta City', PA),
  lead('Golden Leash Vet Clinic', 'Vet clinic', 'Agoo', LU),
  lead('Seven Hills Travel and Tours', 'Travel agency', 'Baguio City', BE, { priority: 'Low', step: 'Check for a website first' }),
  lead('Banig and Breakfast', 'Resort or stay', 'Luna', LU),
  lead('Kubo Wheels Car Rental', 'Car rental', 'Calasiao', PA, { priority: 'Low' }),
  lead('Planning Our Cruise', 'Travel agency', 'United States', '', { status: 'Past client', phone: '', step: 'Website live', link: 'https://www.planningourcruise.com/', shot: '/projects/planning-our-cruise/home.webp' }),
  lead('Luxury Travel Institute', 'Travel agency', 'United States', '', { status: 'Past client', phone: '', step: 'Website live', link: 'https://lti-website.onrender.com', shot: '/projects/lti-website/home.webp' }),
];

export const demoMessage = (x) => {
  if (!x.email && x.status === 'To contact') return { subject: '', body: `Good day po,\n\nI am a web developer from La Union. I can make a free sample page for ${x.name}. Would you like to see it po?` };
  if (!x.email) return { subject: '', body: '' };
  return { subject: `A sample page for ${x.short}`, body: `Good day po,\n\nDo customers of ${x.name} often ask the same things by chat?\n\nI make websites here in La Union. I can prepare a free sample page with your details and a short inquiry form, so you get everything in one message.\n\nWould you like to see it po?` };
};
