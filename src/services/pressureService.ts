import { PressureAnalysis, PressureInsight, PressureZoneKey, ZoneReading } from "../types/analysis";
import { fetchJson } from "./api";

const pollIntervalMs = 900;
const pollTimeoutMs = 15000;
const zoneOrder: PressureZoneKey[] = ["heel", "arch", "lateral", "forefoot"];

type JsonRecord = Record<string, unknown>;
type BackendZoneKey = "arch" | "forefoot" | "heel" | "lateral";
type LabeledFootZones = Partial<Record<BackendZoneKey, number[]>>;
type BackendFootValues = Partial<Record<BackendZoneKey, number>>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPressureAnalysis(value: unknown): value is PressureAnalysis {
  return (
    isRecord(value) &&
    typeof value.scanId === "string" &&
    Array.isArray(value.feet) &&
    isRecord(value.summary)
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function round(value: number) {
  return Math.round(value);
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sumNumbers(values: unknown) {
  if (!Array.isArray(values)) {
    return 0;
  }

  return values.reduce((total, value) => {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      return total;
    }

    return total + value;
  }, 0);
}

function getLabeledFoot(source: unknown, footKey: "left_foot" | "right_foot") {
  if (!isRecord(source) || !isRecord(source.labeled) || !isRecord(source.labeled[footKey])) {
    return null;
  }

  return source.labeled[footKey] as LabeledFootZones;
}

function getBackendFootValues(
  source: unknown,
  containerKey: "zone_totals" | "normalized_zones",
  footKey: "left_foot" | "right_foot"
) {
  if (
    !isRecord(source) ||
    !isRecord(source[containerKey]) ||
    !isRecord(source[containerKey][footKey])
  ) {
    return null;
  }

  return source[containerKey][footKey] as BackendFootValues;
}

function getStringValue(source: unknown, keys: string[], fallback: string) {
  if (!isRecord(source)) {
    return fallback;
  }

  for (const key of keys) {
    const value = source[key];
    if (typeof value === "string" && value.trim()) {
      return value;
    }
  }

  return fallback;
}

function mapLabeledFootZones(foot: LabeledFootZones) {
  return [
    sumNumbers(foot.heel),
    sumNumbers(foot.arch),
    sumNumbers(foot.lateral),
    sumNumbers(foot.forefoot)
  ];
}

function mapBackendFootValues(foot: BackendFootValues) {
  return [
    typeof foot.heel === "number" ? foot.heel : 0,
    typeof foot.arch === "number" ? foot.arch : 0,
    typeof foot.lateral === "number" ? foot.lateral : 0,
    typeof foot.forefoot === "number" ? foot.forefoot : 0
  ];
}

function toPercentValues(values: number[]) {
  const total = values.reduce((sum, value) => sum + value, 0);
  if (total <= 0) {
    return values.map(() => 0);
  }

  return values.map((value) => round(clamp((value / total) * 100, 0, 100)));
}

function getZoneNote(zone: PressureZoneKey, pressure: number) {
  if (pressure >= 75) {
    return `${zone} pressure is elevated in this scan.`;
  }

  if (pressure >= 45) {
    return `${zone} loading is moderate in this scan.`;
  }

  return `${zone} pressure is comparatively light in this scan.`;
}

function buildZoneReadings(
  values: number[],
  oppositeValues: number[],
  rawValues: number[]
): ZoneReading[] {
  return zoneOrder.map((zone, index) => ({
    zone,
    pressure: values[index] ?? 0,
    rawTotal: Number((rawValues[index] ?? 0).toFixed(2)),
    delta: round((values[index] ?? 0) - (oppositeValues[index] ?? 0)),
    note: getZoneNote(zone, values[index] ?? 0)
  }));
}

function getSupportProfile(archPressure: number, lateralPressure: number, forefootPressure: number) {
  if (archPressure >= 70) {
    return "Structured arch support";
  }

  if (lateralPressure >= 70) {
    return "Lateral stability support";
  }

  if (forefootPressure >= 70) {
    return "Responsive forefoot support";
  }

  return "Balanced neutral support";
}

function getArchIndex(archPressure: number) {
  if (archPressure >= 72) {
    return "High support need";
  }

  if (archPressure >= 48) {
    return "Moderate support need";
  }

  return "Low support need";
}

function getPressureTrend(archPressure: number, lateralPressure: number) {
  if (lateralPressure - archPressure >= 12) {
    return "Lateral-dominant loading";
  }

  if (archPressure - lateralPressure >= 12) {
    return "Arch-dominant loading";
  }

  return "Balanced loading";
}

function buildInsights(
  leftZones: number[],
  rightZones: number[],
  supportProfile: string,
  asymmetryPercent: number
): PressureInsight[] {
  const combinedArch = round(((leftZones[1] ?? 0) + (rightZones[1] ?? 0)) / 2);
  const combinedLateral = round(((leftZones[2] ?? 0) + (rightZones[2] ?? 0)) / 2);
  const combinedForefoot = round(((leftZones[3] ?? 0) + (rightZones[3] ?? 0)) / 2);
  const balanceSeverity = asymmetryPercent >= 18 ? "high" : asymmetryPercent >= 10 ? "moderate" : "low";

  return [
    {
      label: "Load balance",
      value: `${asymmetryPercent}% asymmetry`,
      severity: balanceSeverity,
      description: "Compares the total loading between the left and right feet."
    },
    {
      label: "Support profile",
      value: supportProfile,
      severity: combinedArch >= 70 ? "high" : combinedArch >= 48 ? "moderate" : "low",
      description: "Derived from the arch, lateral, and forefoot groups in the backend payload."
    },
    {
      label: "Forefoot load",
      value: `${combinedForefoot}%`,
      severity: combinedForefoot >= 75 ? "high" : combinedForefoot >= 50 ? "moderate" : "low",
      description: "Shows how much pressure is concentrated through the forefoot region."
    },
    {
      label: "Lateral load",
      value: `${combinedLateral}%`,
      severity: combinedLateral >= 75 ? "high" : combinedLateral >= 50 ? "moderate" : "low",
      description: "Highlights outward pressure concentration during the scan."
    }
  ];
}

function normalizeRawAnalysis(source: unknown): PressureAnalysis {
  const normalizedLeft = getBackendFootValues(source, "normalized_zones", "left_foot");
  const normalizedRight = getBackendFootValues(source, "normalized_zones", "right_foot");
  const zoneTotalsLeft = getBackendFootValues(source, "zone_totals", "left_foot");
  const zoneTotalsRight = getBackendFootValues(source, "zone_totals", "right_foot");
  const labeledLeft = getLabeledFoot(source, "left_foot");
  const labeledRight = getLabeledFoot(source, "right_foot");

  let leftZones: number[];
  let rightZones: number[];
  let leftRawTotals: number[];
  let rightRawTotals: number[];

  if (normalizedLeft && normalizedRight && zoneTotalsLeft && zoneTotalsRight) {
    leftZones = mapBackendFootValues(normalizedLeft);
    rightZones = mapBackendFootValues(normalizedRight);
    leftRawTotals = mapBackendFootValues(zoneTotalsLeft);
    rightRawTotals = mapBackendFootValues(zoneTotalsRight);
  } else if (labeledLeft && labeledRight) {
    leftRawTotals = mapLabeledFootZones(labeledLeft);
    rightRawTotals = mapLabeledFootZones(labeledRight);
    leftZones = toPercentValues(leftRawTotals);
    rightZones = toPercentValues(rightRawTotals);
  } else {
    throw new Error("The backend response is missing left and right foot zone data.");
  }

  const leftTotal = leftRawTotals.reduce((sum, value) => sum + value, 0);
  const rightTotal = rightRawTotals.reduce((sum, value) => sum + value, 0);
  const total = Math.max(leftTotal + rightTotal, 1);
  const leftLoad = round((leftTotal / total) * 100);
  const rightLoad = 100 - leftLoad;
  const asymmetryPercent = Math.abs(leftLoad - rightLoad);
  const supportProfile = getSupportProfile(
    round((leftZones[1] + rightZones[1]) / 2),
    round((leftZones[2] + rightZones[2]) / 2),
    round((leftZones[3] + rightZones[3]) / 2)
  );
  const stabilityScore = clamp(
    100 - Math.abs(round(((leftZones[1] + rightZones[1]) - (leftZones[2] + rightZones[2])) / 2)),
    48,
    100
  );

  return {
    scanId: getStringValue(source, ["scanId", "id"], `scan-${Date.now()}`),
    capturedAt: new Date().toISOString(),
    gaitPhase: getStringValue(source, ["type"], "Live pressure capture"),
    supportProfile,
    confidence: 94,
    summary: {
      balanceScore: 100 - asymmetryPercent,
      archIndex: getArchIndex(round((leftZones[1] + rightZones[1]) / 2)),
      asymmetryPercent,
      stabilityScore
    },
    insights: buildInsights(leftZones, rightZones, supportProfile, asymmetryPercent),
    feet: [
      {
        side: "left",
        totalLoad: leftLoad,
        contactTimeMs: 620,
        pronationTrend: getPressureTrend(leftZones[1], leftZones[2]),
        peakPressureKpa: round(Math.max(...leftRawTotals)),
        zones: buildZoneReadings(leftZones, rightZones, leftRawTotals)
      },
      {
        side: "right",
        totalLoad: rightLoad,
        contactTimeMs: 620,
        pronationTrend: getPressureTrend(rightZones[1], rightZones[2]),
        peakPressureKpa: round(Math.max(...rightRawTotals)),
        zones: buildZoneReadings(rightZones, leftZones, rightRawTotals)
      }
    ]
  };
}

function normalizePressureAnalysis(source: unknown): PressureAnalysis {
  if (isPressureAnalysis(source)) {
    return source;
  }

  return normalizeRawAnalysis(source);
}

async function getLatestRawScan() {
  return fetchJson<unknown>("/api/latest");
}

async function pollForFreshScan(previousSignature: string | null) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < pollTimeoutMs) {
    try {
      const latest = await getLatestRawScan();
      const nextSignature = JSON.stringify(latest);

      if (!previousSignature || nextSignature !== previousSignature) {
        return latest;
      }
    } catch {
      // Keep polling while the backend waits for the next scan.
    }

    await delay(pollIntervalMs);
  }

  throw new Error("Timed out waiting for scan data from the Flask backend.");
}

export async function simulatePressureScan(): Promise<PressureAnalysis> {
  let previousSignature: string | null = null;

  try {
    const latest = await getLatestRawScan();
    previousSignature = JSON.stringify(latest);
  } catch {
    previousSignature = null;
  }

  await fetchJson("/api/start", { method: "POST" });
  const nextScan = await pollForFreshScan(previousSignature);

  return normalizePressureAnalysis(nextScan);
}

export async function getLatestPressureAnalysis(): Promise<PressureAnalysis> {
  const latest = await getLatestRawScan();
  return normalizePressureAnalysis(latest);
}

export async function fetchPressureAnalysis(): Promise<PressureAnalysis> {
  return getLatestPressureAnalysis();
}
