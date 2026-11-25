
export const FormField = ({ label, htmlFor, required = false, error, children }) => {
  return (
    <div className="flex flex-col gap-1.5 w-full text-left">
      {label && (
        <label
          htmlFor={htmlFor}
          className="text-xs font-bold text-slate-700 dark:text-slate-300 tracking-wide flex items-center justify-between"
        >
          <span>
            {label}
            {required && <span className="text-red-500 ml-1" aria-hidden="true">*</span>}
          </span>
        </label>
      )}

      {children}

      {error && (
        <p className="text-xs text-red-500 font-medium mt-0.5 animate-shake" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};
