import { ErrorState } from "../components/common/ErrorState";
import { LoadingState } from "../components/common/LoadingState";
import { SectionHeading } from "../components/common/SectionHeading";
import { StatusCard } from "../components/common/StatusCard";
import { FootPressureMap } from "../components/pressure/FootPressureMap";
import { InsightList } from "../components/pressure/InsightList";
import { useAnalysisData } from "../hooks/useAnalysisData";

export function DashboardPage() {
  const { data, loading, error } = useAnalysisData();

  return (
    <div className="page">
      <section className="dashboard-hero">
        <div>
          <p className="eyebrow">Live Analysis</p>
          <h2>Premium dashboard framing for the latest pressure capture.</h2>
          <p className="section-description">
            The backend connection is unchanged. This layer focuses on clarity, contrast, and better presentation of the live foot data.
          </p>
        </div>
        <div className="dashboard-hero-badges">
          <span>Black / Gold / White theme</span>
          <span>Two-foot comparison</span>
          <span>Live Flask data flow</span>
        </div>
      </section>

      <section className="content-section">
        <SectionHeading
          eyebrow="Results Dashboard"
          title="Pressure insights that feel ready for a real biomechanical workflow"
          description="The dashboard summarizes the latest Flask scan by normalizing raw backend data into the UI analysis model."
        />
      </section>

      {loading ? <LoadingState label="Loading dashboard metrics..." /> : null}
      {error ? <ErrorState message={error} /> : null}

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
              <span>Captured state</span>
              <strong>{data.gaitPhase}</strong>
            </div>
          </section>

          <section className="pressure-focus-panel">
            <div className="pressure-focus-header">
              <div>
                <p className="eyebrow">Pressure Map</p>
                <h3>Two-foot pressure comparison</h3>
              </div>
              <div className="pressure-legend" aria-label="Pressure level legend">
                <span><i className="legend-dot legend-dot-high" />High</span>
                <span><i className="legend-dot legend-dot-medium" />Medium</span>
                <span><i className="legend-dot legend-dot-low" />Low</span>
              </div>
            </div>
            <div className="pressure-substats">
              <div className="pressure-substat">
                <span>Zone basis</span>
                <strong>Percent of foot load</strong>
              </div>
              <div className="pressure-substat">
                <span>Secondary metric</span>
                <strong>Raw sensor totals</strong>
              </div>
            </div>
            <p className="section-description">
              The dashboard preserves the current backend connection while presenting each foot in a cleaner,
              more branded side-by-side layout.
            </p>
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
