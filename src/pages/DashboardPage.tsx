import { ErrorState } from "../components/common/ErrorState";
import { LoadingState } from "../components/common/LoadingState";
import { StatusCard } from "../components/common/StatusCard";
import { FootPressureMap } from "../components/pressure/FootPressureMap";
import { InsightList } from "../components/pressure/InsightList";
import { useAnalysisData } from "../hooks/useAnalysisData";

export function DashboardPage() {
  const { data, loading, error } = useAnalysisData();

  return (
    <div className="page">
      {loading ? <LoadingState label="Loading dashboard metrics..." /> : null}
      {error ? (
        <ErrorState
          title="Come to Capstone to see the data"
          message="Live dashboard data is shown during the capstone demo."
        />
      ) : null}

      {data ? (
        <>
          <section className="dashboard-summary-strip">
            <div className="summary-pill">
              <span>Latest support profile</span>
              <strong>{data.supportProfile}</strong>
            </div>
            <div className="summary-pill">
              <span>Confidence</span>
              <strong>{data.confidence}%</strong>
            </div>
            <div className="summary-pill">
              <span>Scan type</span>
              <strong>{data.gaitPhase}</strong>
            </div>
          </section>

          <section className="pressure-focus-panel">
            <div className="pressure-focus-header">
              <div>
                <p className="eyebrow">Dashboard</p>
                <h3>Two-foot pressure comparison</h3>
              </div>
              <div className="pressure-legend" aria-label="Pressure level legend">
                <span><i className="legend-dot legend-dot-high" />High</span>
                <span><i className="legend-dot legend-dot-medium" />Medium</span>
                <span><i className="legend-dot legend-dot-low" />Low</span>
              </div>
            </div>
            <div className="pressure-map-grid">
              {data.feet.map((foot) => (
                <FootPressureMap key={foot.side} foot={foot} />
              ))}
            </div>
          </section>

          <section className="status-grid">
            <StatusCard label="Balance score" value={`${data.summary.balanceScore}/100`}>
              Asymmetry {data.summary.asymmetryPercent}%
            </StatusCard>
            <StatusCard label="Arch index" value={data.summary.archIndex}>
              Support profile: {data.supportProfile}
            </StatusCard>
            <StatusCard
              label="Stability score"
              value={`${data.summary.stabilityScore}/100`}
              tone="accent"
            >
              {data.gaitPhase}
            </StatusCard>
          </section>

          <section className="content-section">
            <InsightList insights={data.insights} />
          </section>
        </>
      ) : null}
    </div>
  );
}
