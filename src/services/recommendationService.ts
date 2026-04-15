import { ShoeRecommendation } from "../types/shoe";
import { fetchJson } from "./api";

interface BackendShoeRow {
  product_url?: string;
  brand?: string;
  model_name?: string;
  full_name?: string;
  support_type?: string;
  cushion_level?: string;
  surface?: string;
  width?: string;
  drop_mm?: number;
  description?: string;
}

interface BackendRecommendationResponse {
  combined_recommendation?: {
    recommendations?: BackendShoeRow[];
  };
  left_foot?: {
    recommendations?: BackendShoeRow[];
  };
  right_foot?: {
    recommendations?: BackendShoeRow[];
  };
}

function toTitleCase(value: string) {
  return value
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function toWidthOptions(width: string | undefined) {
  if (!width || width === "unknown") {
    return ["Standard"];
  }

  return width
    .split(/[\/,|]+/)
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value) => toTitleCase(value));
}

function buildHighlights(row: BackendShoeRow) {
  const highlights = [
    row.support_type && row.support_type !== "unknown" ? `${toTitleCase(row.support_type)} support` : null,
    row.cushion_level && row.cushion_level !== "unknown" ? `${toTitleCase(row.cushion_level)} cushioning` : null,
    row.surface && row.surface !== "unknown" ? `${toTitleCase(row.surface)} surface` : null
  ].filter((value): value is string => Boolean(value));

  return highlights.length > 0 ? highlights : ["Database-matched recommendation"];
}

function mapBackendRowToRecommendation(row: BackendShoeRow, index: number): ShoeRecommendation {
  const description = row.description?.replace(/\s+/g, " ").trim() ?? "";

  return {
    id: row.product_url ?? `db-shoe-${index}`,
    name: row.model_name || row.full_name || "Recommended shoe",
    brand: row.brand || "Unknown brand",
    supportType:
      row.support_type && row.support_type !== "unknown" ? toTitleCase(row.support_type) : "Unknown",
    cushioningLevel:
      row.cushion_level && row.cushion_level !== "unknown" ? toTitleCase(row.cushion_level) : "Unknown",
    heelDrop:
      typeof row.drop_mm === "number" && row.drop_mm > 0 ? `${row.drop_mm} mm` : "Not listed",
    surfaceType: row.surface && row.surface !== "unknown" ? toTitleCase(row.surface) : "General",
    widthOptions: toWidthOptions(row.width),
    matchScore: Math.max(78, 96 - index * 4),
    reason:
      description.slice(0, 160) ||
      `${row.brand || "This shoe"} was matched from the recommendation database using the current scan profile.`,
    highlights: buildHighlights(row)
  };
}

async function getBackendRecommendations() {
  const response = await fetchJson<BackendRecommendationResponse>("/api/recommendations");
  const rows =
    response.combined_recommendation?.recommendations ??
    response.left_foot?.recommendations ??
    response.right_foot?.recommendations ??
    [];

  if (rows.length === 0) {
    throw new Error("No recommendations were returned from the database.");
  }

  return rows.map(mapBackendRowToRecommendation);
}

export async function getRecommendations(): Promise<ShoeRecommendation[]> {
  return getBackendRecommendations();
}

export async function fetchRecommendations(): Promise<ShoeRecommendation[]> {
  return getRecommendations();
}
