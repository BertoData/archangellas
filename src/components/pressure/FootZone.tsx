import { PressureZoneDisplay } from "../../utils/pressureMap";

interface FootZoneProps {
  zone: PressureZoneDisplay;
}

export function FootZone({ zone }: FootZoneProps) {
  return (
    <div className="foot-zone-readout">
      <div className={`foot-zone-dot foot-zone-dot-${zone.level}`} />
      <div>
        <p>{zone.label}</p>
        <strong>{zone.pressure}% of load</strong>
        <span>{zone.rawTotal} raw</span>
      </div>
    </div>
  );
}
