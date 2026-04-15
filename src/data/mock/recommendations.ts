import { ShoeRecommendation } from "../../types/shoe";

export const mockRecommendations: ShoeRecommendation[] = [
  {
    id: "shoe-001",
    name: "Gel-Kayano 31",
    brand: "ASICS",
    supportType: "Stability",
    cushioningLevel: "Balanced",
    heelDrop: "10 mm",
    surfaceType: "Road",
    widthOptions: ["Standard", "Wide"],
    matchScore: 95,
    reason:
      "Matches moderate support needs while keeping the ride smooth for heel-to-toe transitions.",
    highlights: ["Structured arch support", "Stable heel platform", "Good for mild pronation"]
  },
  {
    id: "shoe-002",
    name: "Adrenaline GTS 24",
    brand: "Brooks",
    supportType: "Guidance",
    cushioningLevel: "Moderate",
    heelDrop: "12 mm",
    surfaceType: "Road",
    widthOptions: ["Standard", "Wide", "Extra Wide"],
    matchScore: 92,
    reason:
      "A strong fit for asymmetric loading because it stabilizes the foot without feeling overly corrective.",
    highlights: ["GuideRails support system", "Reliable daily trainer", "Useful for balance asymmetry"]
  },
  {
    id: "shoe-003",
    name: "860v14",
    brand: "New Balance",
    supportType: "Stability",
    cushioningLevel: "Responsive",
    heelDrop: "8 mm",
    surfaceType: "Road",
    widthOptions: ["Narrow", "Standard", "Wide"],
    matchScore: 89,
    reason:
      "Provides firmer medial structure and a consistent toe-off for users showing arch compression and forefoot load.",
    highlights: ["Supportive medial geometry", "Versatile width options", "Stable under forefoot pressure"]
  },
  {
    id: "shoe-004",
    name: "Tempus 2",
    brand: "Saucony",
    supportType: "Performance stability",
    cushioningLevel: "High",
    heelDrop: "8 mm",
    surfaceType: "Road",
    widthOptions: ["Standard"],
    matchScore: 86,
    reason:
      "Works well when you want support plus a more energetic ride for demoing performance-focused recommendations.",
    highlights: ["Lightweight stable foam", "Smooth transition geometry", "Useful for moderate support profiles"]
  }
];
