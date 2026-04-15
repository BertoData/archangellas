export function LoadingState({ label }: { label: string }) {
  return (
    <div className="loading-state" aria-live="polite">
      <div className="state-ornament state-ornament-loading">
        <div className="spinner" />
      </div>
      <h3>Loading</h3>
      <p>{label}</p>
    </div>
  );
}
