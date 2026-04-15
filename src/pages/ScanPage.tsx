import { useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState } from "../components/common/EmptyState";
import { ErrorState } from "../components/common/ErrorState";
import { LoadingState } from "../components/common/LoadingState";
import { SectionHeading } from "../components/common/SectionHeading";
import { PressureHeatmap } from "../components/pressure/PressureHeatmap";
import { simulatePressureScan } from "../services/pressureService";
import { PressureAnalysis } from "../types/analysis";

export function ScanPage() {
  const [analysis, setAnalysis] = useState<PressureAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStartScan() {
    setLoading(true);
    setError(null);

    try {
      const result = await simulatePressureScan();
      setAnalysis(result);
    } catch (scanError) {
      setError(
        scanError instanceof Error
          ? scanError.message
          : "The live scan failed. Check the Flask backend and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <section className="split-panel">
        <div>
          <SectionHeading
            eyebrow="Live Scan"
            title="Trigger the pressure platform and wait for the latest backend capture"
            description="This page calls the Flask backend, starts a scan over serial, then renders the latest pressure data returned by the API."
          />
          <div className="scan-actions">
            <button
              className="button button-primary scan-action-button"
              onClick={handleStartScan}
              disabled={loading}
            >
              {loading ? "Waiting for scan data..." : "Start pressure scan"}
            </button>
            <Link className="button button-secondary scan-action-button" to="/recommendations">
              View recommendations
            </Link>
          </div>
        </div>
        <div className="scan-timeline">
          <div className="timeline-step timeline-step-active">
            <span>1</span>
            Capture pressure matrix
          </div>
          <div className="timeline-step timeline-step-active">
            <span>2</span>
            Segment heel, arch, lateral, forefoot
          </div>
          <div className="timeline-step">
            <span>3</span>
            Generate support profile and recommendation inputs
          </div>
        </div>
      </section>

      <section className="content-section">
        {!analysis && !loading && !error ? (
          <EmptyState
            title="No scan yet"
            description="Start a live scan to populate the heatmap from the Flask backend."
          />
        ) : null}
        {loading ? <LoadingState label="Waiting for the backend to return a fresh pressure capture..." /> : null}
        {error ? <ErrorState message={error} /> : null}
        {analysis ? (
          <div className="heatmap-layout">
            {analysis.feet.map((foot) => (
              <PressureHeatmap key={foot.side} foot={foot} />
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
