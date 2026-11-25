// Diadaptasi dari loadsv oleh Pedro Lunet, lisensi MIT.
export default function Wave({
  size = 20,
  color,
  duration = 1000,
  playState = 'running',
  label = 'Memuat data',
  className = '',
  style,
  ...props
}) {
  return (
    <span
      {...props}
      role="status"
      className={`lsv-wave align-middle text-[#2563eb] dark:text-blue-400 ${className}`}
      style={{ ...style, '--lsv-size': `${size}px`, '--lsv-duration': `${duration}ms`, '--lsv-play-state': playState, color }}
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} aria-hidden="true" className="lsv-wave-bar" style={{ '--lsv-index': index }} />
      ))}
    </span>
  );
}
