import { FootReading } from "../../types/analysis";

const zoneOrder = ["heel", "arch", "lateral", "forefoot"] as const;

export function PressureHeatmap({ foot }: { foot: FootReading }) {
  return (
    <article className="heatmap-card">
      <div className="heatmap-card-header">
        <div>
          <p className="eyebrow">{foot.side} foot</p>
          <h3>{foot.pronationTrend}</h3>
        </div>
        <div className="heatmap-meta">
          <span>{foot.totalLoad}% load</span>
          <span>{foot.contactTimeMs} ms contact</span>
        </div>
      </div>
      <div className="heatmap-grid" aria-label={`${foot.side} foot pressure zones`}>
        {zoneOrder.map((zone) => {
          const reading = foot.zones.find((item) => item.zone === zone);
          if (!reading) {
            return null;
          }

          return (
            <div
              key={zone}
              className="heatmap-cell"
              style={{
                background: `linear-gradient(160deg, rgba(255,255,255,0.08), rgba(255, 106, 61, ${Math.max(
                  0.2,
                  reading.pressure / 100
                )}))`
              }}
            >
              <p>{reading.zone}</p>
              <strong>{reading.pressure}% of load</strong>
              <small>{reading.rawTotal} raw</small>
              <span>{reading.note}</span>
            </div>
          );
        })}
      </div>
      <div className="foot-summary">
        <div>
          <p>Peak zone total</p>
          <strong>{foot.peakPressureKpa}</strong>
        </div>
        <div>
          <p>Transition note</p>
          <strong>{foot.zones.find((zone) => zone.zone === "forefoot")?.note ?? "N/A"}</strong>
        </div>
      </div>
    </article>
  );
}
