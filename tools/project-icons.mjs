// Line icons for the project case-study pages (24 × 24, drawn with the current text colour).
// Every path has pathLength="1" so the page can animate each icon "drawing itself".
export const ICONS = {
  // switchboard
  database: [
    'M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3z',
    'M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6',
    'M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  ],
  components: [
    'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',
    'M7 9h4v6H7z',
    'M13 9h4v6h-4z',
  ],
  layout: ['M4 4h7v7H4z', 'M13 4h7v4h-7z', 'M13 10h7v10h-7z', 'M4 13h7v7H4z'],
  palette: [
    'M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.3A4.7 4.7 0 0 0 21 9.7C21 5.9 17 3 12 3z',
    'M7.5 11.5h.01',
    'M10.5 7.5h.01',
    'M15.5 7.5h.01',
  ],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'],
  image: [
    'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
    'M3 16l5-5 4 4 3-3 6 6',
    'M15.5 8.5h.01',
  ],
  sync: [
    'M20 11a8 8 0 0 0-14.3-4.9L4 8',
    'M4 4v4h4',
    'M4 13a8 8 0 0 0 14.3 4.9L20 16',
    'M20 20v-4h-4',
  ],
  pointer: ['M5 3l6 16 2.5-6.5L20 10z'],
  check: ['M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z', 'M9 12l2 2 4-4'],
  cart: ['M3 4h2l2.4 11h11l2-8H6.2', 'M9 20h.01', 'M18 20h.01'],
  code: ['M8 8l-4 4 4 4', 'M16 8l4 4-4 4', 'M13.5 5l-3 14'],
  // engagement
  star: ['M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z'],
  medal: ['M12 4a5 5 0 1 1 0 10 5 5 0 0 1 0-10z', 'M8.5 13.5L7 21l5-3 5 3-1.5-7.5'],
  bell: ['M6 16v-5a6 6 0 1 1 12 0v5l2 2H4z', 'M10 21h4'],
  gift: ['M4 10h16v10H4z', 'M3 7h18v3H3z', 'M12 7v13', 'M12 7c-2-4-6-3-5 0', 'M12 7c2-4 6-3 5 0'],
  // construction
  users: [
    'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    'M2 21v-1a6 6 0 0 1 12 0v1',
    'M16 3.5a4 4 0 0 1 0 7.5',
    'M18 14.5a6 6 0 0 1 4 5.5v1',
  ],
  wallet: [
    'M4 7h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h12',
    'M16 13h.01',
  ],
  boxes: ['M12 3l8 4.5v9L12 21l-8-4.5v-9z', 'M4 7.5l8 4.5 8-4.5', 'M12 12v9'],
  chart: ['M4 20h16', 'M7 16v-3', 'M12 16v-6', 'M17 16v-4', 'M4 9l5-4 4 3 7-5'],
  edit: ['M4 20h4L19 9l-4-4L4 16z', 'M13.5 6.5l4 4'],
  // e-commerce and billing
  search: ['M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14z', 'M20 20l-4-4'],
  card: [
    'M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z',
    'M3 10h18',
    'M7 15h3',
  ],
  analytics: ['M12 3v9h9', 'M21 12a9 9 0 1 1-9-9'],
  currency: ['M4 8h14l-3-3', 'M20 16H6l3 3'],
  store: ['M4 9l2-5h12l2 5z', 'M5 9v11h14V9', 'M10 20v-5h4v5'],
  cloud: ['M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6.2 9.6 4.2 4.2 0 0 0 7 18z'],
  dashboard: ['M4 4h16v12H4z', 'M8 20h8', 'M12 16v4', 'M7 12l3-3 2 2 4-4'],
  receipt: ['M6 3h12v18l-3-2-3 2-3-2-3 2z', 'M9 8h6', 'M9 12h6', 'M9 16h3'],
  // cms
  sections: ['M4 4h16v5H4z', 'M4 11h16v4H4z', 'M4 17h16v3H4z'],
  upload: [
    'M7 18h10a4 4 0 0 0 .6-8A6 6 0 0 0 6.2 9.6 4.2 4.2 0 0 0 7 18z',
    'M12 16v-5',
    'M9.5 13.5L12 11l2.5 2.5',
  ],
  link: [
    'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1',
    'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  ],
  globe: [
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
    'M3 12h18',
    'M12 3a14 14 0 0 1 0 18',
    'M12 3a14 14 0 0 0 0 18',
  ],
  // page chrome
  chat: ['M4 5h16v11H9l-5 4z', 'M8 10h8', 'M8 13h5'],
};

export function icon(name, className = '') {
  const paths = ICONS[name];
  if (!paths) throw new Error(`Unknown icon "${name}" in data/projects.json`);
  return `<svg class="icon ${className}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${paths
    .map((d) => `<path d="${d}" pathLength="1" />`)
    .join('')}</svg>`;
}
