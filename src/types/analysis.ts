export type PressureZoneKey =
  | "heel"
  | "arch"
  | "lateral"
  | "forefoot";

export type FootSide = "left" | "right";

export interface ZoneReading {
  zone: PressureZoneKey;
  pressure: number;
  rawTotal: number;
  delta: number;
  note: string;
}

export interface FootReading {
  side: FootSide;
  totalLoad: number;
  contactTimeMs: number;
  pronationTrend: string;
  peakPressureKpa: number;
  zones: ZoneReading[];
}

export interface PressureInsight {
  label: string;
  value: string;
  severity: "low" | "moderate" | "high";
  description: string;
}

export interface PressureAnalysis {
  scanId: string;
  capturedAt: string;
  gaitPhase: string;
  supportProfile: string;
  confidence: number;
  summary: {
    balanceScore: number;
    archIndex: string;
    asymmetryPercent: number;
    stabilityScore: number;
  };
  insights: PressureInsight[];
  feet: FootReading[];
}
