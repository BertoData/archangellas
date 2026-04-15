interface ErrorStateProps {
  message: string;
  title?: string;
}

export function ErrorState({
  message,
  title = "Something went wrong"
}: ErrorStateProps) {
  return (
    <div className="error-state" role="alert">
      <div className="state-ornament state-ornament-error">!</div>
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  );
}
