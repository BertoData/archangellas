import { PropsWithChildren } from "react";

interface StatusCardProps extends PropsWithChildren {
  label: string;
  value: string;
  tone?: "default" | "accent";
}

export function StatusCard({
  label,
  value,
  tone = "default",
  children
}: StatusCardProps) {
  return (
    <article className={`status-card status-card-${tone}`}>
      <div className="status-card-top">
        <p>{label}</p>
        <span className="status-card-pulse" />
      </div>
      <strong>{value}</strong>
      {children ? <span className="status-card-meta">{children}</span> : null}
    </article>
  );
}
