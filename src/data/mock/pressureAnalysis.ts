import { PressureAnalysis } from "../../types/analysis";

export const mockPressureAnalysis: PressureAnalysis = {
  scanId: "AA-0426-019",
  capturedAt: "2026-04-09T14:12:00-06:00",
  gaitPhase: "Mid-stance to toe-off",
  supportProfile: "Moderate stability with structured arch support",
  confidence: 94,
  summary: {
    balanceScore: 82,
    archIndex: "Mild arch collapse",
    asymmetryPercent: 11,
    stabilityScore: 78
  },
  insights: [
    {
      label: "Pressure imbalance",
      value: "11% lateral bias",
      severity: "moderate",
      description:
        "Right-foot lateral loading is elevated during push-off, which can benefit from a stability-oriented platform."
    },
    {
      label: "Arch support suggestion",
      value: "Medium-high",
      severity: "high",
      description:
        "Arch compression appears early in stance, indicating the runner may benefit from firmer underfoot guidance."
    },
    {
      label: "Cushioning suggestion",
      value: "Balanced cushioning",
      severity: "low",
      description:
        "Heel strike pressure is controlled, so plush cushioning is not necessary. Responsive foam is a better fit."
    },
    {
      label: "Stability suggestion",
      value: "Moderate guidance",
      severity: "moderate",
      description:
        "A stable heel counter and medial support should help smooth the transition from heel to forefoot."
    }
  ],
  feet: [
    {
      side: "left",
      totalLoad: 48,
      contactTimeMs: 612,
      pronationTrend: "Neutral to mild pronation",
      peakPressureKpa: 284,
      zones: [
        { zone: "heel", pressure: 62, rawTotal: 284, delta: -4, note: "Controlled initial contact" },
        { zone: "arch", pressure: 71, rawTotal: 325, delta: 9, note: "Needs extra structural support" },
        { zone: "lateral", pressure: 44, rawTotal: 201, delta: -8, note: "Lower than ideal lateral engagement" },
        { zone: "forefoot", pressure: 77, rawTotal: 352, delta: 6, note: "Strong toe-off pressure" }
      ]
    },
    {
      side: "right",
      totalLoad: 52,
      contactTimeMs: 633,
      pronationTrend: "Mild supination late stance",
      peakPressureKpa: 301,
      zones: [
        { zone: "heel", pressure: 58, rawTotal: 301, delta: -2, note: "Slightly reduced heel load" },
        { zone: "arch", pressure: 64, rawTotal: 332, delta: 4, note: "Moderate support required" },
        { zone: "lateral", pressure: 79, rawTotal: 410, delta: 13, note: "Lateral overload during push-off" },
        { zone: "forefoot", pressure: 82, rawTotal: 426, delta: 11, note: "High propulsion demand" }
      ]
    }
  ]
};
