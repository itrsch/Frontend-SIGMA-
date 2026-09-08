export const Alert = ({ type = 'error', message, title, onClose }) => {
  if (!message) return null;

  const styles = {
    error: 'bg-red-500/10 border-red-500/30 text-red-400',
    success: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
  };

  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border text-xs leading-relaxed mb-4 ${styles[type] || styles.error}`} role="alert">
      <div className="flex-1 text-left">
        {title && <div className="font-bold mb-0.5">{title}</div>}
        <div>{message}</div>
      </div>
      {onClose && (
        <button type="button" className="text-current opacity-70 hover:opacity-100 text-base leading-none" onClick={onClose} aria-label="Tutup alert">
          &times;
        </button>
      )}
    </div>
  );
};
