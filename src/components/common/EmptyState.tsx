interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="state-ornament state-ornament-empty">+</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
