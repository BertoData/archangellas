import { FootReading, PressureZoneKey, ZoneReading } from "../types/analysis";

export type PressureLevel = "low" | "medium" | "high";

export interface PressureZoneDisplay {
  zone: PressureZoneKey;
  label: string;
  pressure: number;
  normalizedPercent: number;
  rawTotal: number;
  note: string;
  delta: number;
  level: PressureLevel;
}

const zoneLabels: Record<PressureZoneKey, string> = {
  heel: "Heel",
  arch: "Arch",
  lateral: "Lateral",
  forefoot: "Forefoot"
};

export function getPressureLevel(
  value: number,
  thresholds = { lowMax: 33, mediumMax: 66 }
): PressureLevel {
  if (value <= thresholds.lowMax) {
    return "low";
  }

  if (value <= thresholds.mediumMax) {
    return "medium";
  }

  return "high";
}

function getZoneReadingMap(zones: ZoneReading[]) {
  return new Map(zones.map((zone) => [zone.zone, zone]));
}

export function buildFootZoneDisplay(foot: FootReading): PressureZoneDisplay[] {
  const zoneMap = getZoneReadingMap(foot.zones);
  const zoneOrder: PressureZoneKey[] = [
    "heel",
    "arch",
    "lateral",
    "forefoot"
  ];

  return zoneOrder.map((zone) => {
    const reading = zoneMap.get(zone);
    const normalizedPercent = reading?.pressure ?? 0;
    const rawTotal = reading?.rawTotal ?? 0;

    return {
      zone,
      label: zoneLabels[zone],
      pressure: normalizedPercent,
      normalizedPercent,
      rawTotal,
      note: reading?.note ?? "No reading available",
      delta: reading?.delta ?? 0,
      level: getPressureLevel(normalizedPercent)
    };
  });
}
