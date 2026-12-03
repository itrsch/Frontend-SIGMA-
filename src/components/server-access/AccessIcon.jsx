const iconPaths = {
  history: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  edit: 'M12 20H4V4h8 M14 6l4 4 M9 15l1-4 7-7a2 2 0 0 1 3 3l-7 7-4 1Z',
  lock: 'M7 10V7a5 5 0 0 1 10 0v3 M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z',
  target: 'M20 11a8 8 0 1 1-7-7 M16 12a4 4 0 1 1-4-4 M12 12l8-8 M16 4h4v4',
  card: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z M2 9h20 M6 15h3',
  fingerprint: 'M4 11a8 8 0 0 1 16 0c0 2.6-.3 5-1 7 M6 18c1.3-1.8 2-4.1 2-7a4 4 0 0 1 8 0c0 4-.8 7.2-2.3 10 M9.5 21c1.7-2.6 2.5-5.8 2.5-10',
  search: 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z M15 15l5 5',
};

export function AccessIcon({ name, className = 'size-4' }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65"
    strokeLinecap="round" strokeLinejoin="round" className={className}><path d={iconPaths[name]} /></svg>;
}
