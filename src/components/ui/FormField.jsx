export const FormField = ({ label, htmlFor, error, required, children }) => {
  return (
    <div className="flex flex-col gap-1.5 w-full text-left">
      {label && (
        <label htmlFor={htmlFor} className="text-xs font-semibold tracking-wide text-slate-700 dark:text-slate-300">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      {children}
      {error && <div className="text-xs text-red-500 font-medium mt-0.5" role="alert">{error}</div>}
    </div>
  );
};
