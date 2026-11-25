export function RestoreTransferIcon({ importing = false }) {
  return <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
    <path strokeLinecap="round" strokeLinejoin="round" d={importing ? 'M12 4v10m0 0l-3.5-3.5M12 14l3.5-3.5' : 'M12 14V4m0 0l-3.5 3.5M12 4l3.5 3.5'} />
  </svg>;
}
