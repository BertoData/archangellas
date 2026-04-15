export function ErrorState({ message }: { message: string }) {
  return (
    <div className="error-state" role="alert">
      <div className="state-ornament state-ornament-error">!</div>
      <h3>Something went wrong</h3>
      <p>{message}</p>
    </div>
  );
}
