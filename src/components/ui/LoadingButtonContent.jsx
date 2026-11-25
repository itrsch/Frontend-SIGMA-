import Wave from './Wave';

export function LoadingButtonContent({ busy, label, color = '#dbeafe', children }) {
  if (!busy) return children;

  return (
    <span className="relative inline-flex items-center justify-center">
      <span aria-hidden="true" className="invisible inline-flex items-center gap-2">{children}</span>
      <span className="absolute inset-0 grid place-items-center">
        <Wave size={18} color={color} label={label} />
      </span>
    </span>
  );
}
