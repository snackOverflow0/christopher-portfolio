// Ready-made follow-ups. Text in [brackets] must be filled in before sending.
const SIGN = '\n\nChristopher Castelo\nWeb developer, La Union';

export const IDEAS = [
  ['Gentle follow-up', 'clock', 'y', (x) => `Good day po,\n\nI wrote to you recently about a free sample page for ${x.short}. Did you get a chance to read it?\n\nIf you would like to see the page first, just reply "yes" po. If not, no problem at all.${SIGN}`],
  ['Share the sample', 'page', 'v', (x) => `Good day po,\n\nThe sample page for ${x.short} is ready. You can open it here: [link]\n\nWhat would you like to change po?${SIGN}`],
  ['Ask for a call', 'phone', '', () => `Good day po,\n\nWould a short call be easier for you? I am free on [day and time].\n\nWhich number should I call po?${SIGN}`],
];
