export const LoadingSpinner = ({ label = 'Memuat...' }) => {
  return (
    <div className="ui-loading-container">
      <div className="ui-spinner ui-spinner-lg" />
      {label && <p className="ui-loading-label">{label}</p>}
    </div>
  );
};
