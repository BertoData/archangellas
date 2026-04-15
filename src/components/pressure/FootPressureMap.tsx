import { FootReading, FootSide, PressureZoneKey } from "../../types/analysis";
import { buildFootZoneDisplay } from "../../utils/pressureMap";
import { FootZone } from "./FootZone";

interface ZoneShape {
  zone: PressureZoneKey;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  labelX: number;
  labelY: number;
}

function getZoneShapes(side: FootSide): ZoneShape[] {
  const commonShapes: ZoneShape[] = [
    { zone: "heel", cx: 110, cy: 332, rx: 42, ry: 54, labelX: 110, labelY: 336 },
    { zone: "forefoot", cx: 112, cy: 118, rx: 52, ry: 56, labelX: 112, labelY: 122 }
  ];

  if (side === "left") {
    return [
      ...commonShapes,
      { zone: "arch", cx: 130, cy: 246, rx: 28, ry: 62, labelX: 130, labelY: 250 },
      { zone: "lateral", cx: 76, cy: 192, rx: 32, ry: 82, labelX: 76, labelY: 188 }
    ];
  }

  return [
    ...commonShapes,
    { zone: "arch", cx: 88, cy: 246, rx: 28, ry: 62, labelX: 88, labelY: 250 },
    { zone: "lateral", cx: 144, cy: 192, rx: 32, ry: 82, labelX: 144, labelY: 188 }
  ];
}

function getFootPath(side: FootSide) {
  if (side === "left") {
    return "M117 16C146 16 165 40 168 76C171 113 167 148 178 188C191 233 183 262 164 297C150 321 153 357 136 382C123 401 99 410 80 395C59 379 51 348 55 316C59 282 45 259 38 225C28 178 30 138 40 100C50 63 70 31 98 20C105 17 111 16 117 16Z";
  }

  return "M103 16C74 16 55 40 52 76C49 113 53 148 42 188C29 233 37 262 56 297C70 321 67 357 84 382C97 401 121 410 140 395C161 379 169 348 165 316C161 282 175 259 182 225C192 178 190 138 180 100C170 63 150 31 122 20C115 17 109 16 103 16Z";
}

function getZoneColor(level: "low" | "medium" | "high") {
  if (level === "low") {
    return "#33c46e";
  }

  if (level === "medium") {
    return "#f0c94a";
  }

  return "#ef5a4f";
}

export function FootPressureMap({ foot }: { foot: FootReading }) {
  const zones = buildFootZoneDisplay(foot);
  const zoneShapes = getZoneShapes(foot.side);
  const clipId = `foot-clip-${foot.side}`;
  const outlineId = `foot-outline-${foot.side}`;

  return (
    <article className="pressure-map-card">
      <div className="pressure-map-header">
        <div>
          <p className="eyebrow">{foot.side} foot</p>
          <h3>{foot.pronationTrend}</h3>
        </div>
        <div className="heatmap-meta">
          <span>{foot.totalLoad}% load</span>
          <span>{foot.peakPressureKpa} peak zone total</span>
        </div>
      </div>

      <div className="pressure-map-visual">
        <svg
          viewBox="0 0 220 430"
          className="foot-map-svg"
          aria-label={`${foot.side} foot pressure map`}
        >
          <defs>
            <clipPath id={clipId}>
              <path d={getFootPath(foot.side)} />
            </clipPath>
          </defs>

          <path id={outlineId} d={getFootPath(foot.side)} className="foot-outline" />

          <g clipPath={`url(#${clipId})`}>
            {zoneShapes.map((shape) => {
              const zone = zones.find((item) => item.zone === shape.zone);
              if (!zone) {
                return null;
              }

              return (
                <ellipse
                  key={shape.zone}
                  cx={shape.cx}
                  cy={shape.cy}
                  rx={shape.rx}
                  ry={shape.ry}
                  fill={getZoneColor(zone.level)}
                  fillOpacity="0.88"
                  stroke="rgba(255,255,255,0.24)"
                  strokeWidth="2"
                />
              );
            })}
          </g>

          {zoneShapes.map((shape) => {
            const zone = zones.find((item) => item.zone === shape.zone);
            if (!zone) {
              return null;
            }

            return (
              <g key={`${shape.zone}-label`}>
                <text
                  x={shape.labelX}
                  y={shape.labelY - 8}
                  textAnchor="middle"
                  className="foot-zone-value"
                >
                  {zone.pressure}%
                </text>
                <text
                  x={shape.labelX}
                  y={shape.labelY + 12}
                  textAnchor="middle"
                  className="foot-zone-name"
                >
                  {zone.label}
                </text>
                <text
                  x={shape.labelX}
                  y={shape.labelY + 28}
                  textAnchor="middle"
                  className="foot-zone-raw"
                >
                  {zone.rawTotal} raw
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="pressure-zone-list">
        {zones.map((zone) => (
          <FootZone key={zone.zone} zone={zone} />
        ))}
      </div>

      <div className="foot-summary">
        <div>
          <p>Contact time</p>
          <strong>{foot.contactTimeMs} ms</strong>
        </div>
        <div>
          <p>Primary cue</p>
          <strong>{zones.reduce((current, zone) => (zone.pressure > current.pressure ? zone : current)).note}</strong>
        </div>
      </div>
    </article>
  );
}
