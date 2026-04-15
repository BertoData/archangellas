import { PressureInsight } from "../../types/analysis";

export function InsightList({ insights }: { insights: PressureInsight[] }) {
  return (
    <div className="insight-list">
      {insights.map((insight) => (
        <article key={insight.label} className="insight-card">
          <div className="insight-card-top">
            <p>{insight.label}</p>
            <span className={`severity severity-${insight.severity}`}>
              {insight.severity}
            </span>
          </div>
          <div className="insight-accent" />
          <strong>{insight.value}</strong>
          <span>{insight.description}</span>
        </article>
      ))}
    </div>
  );
}
