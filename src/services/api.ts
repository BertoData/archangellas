const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").trim();

function withTrailingSlash(value: string) {
  return value.endsWith("/") ? value : `${value}/`;
}

export function buildApiUrl(path: string) {
  if (!apiBaseUrl) {
    return path;
  }

  const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
  return new URL(normalizedPath, withTrailingSlash(apiBaseUrl)).toString();
}

export async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(buildApiUrl(path), init);
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : `Request failed with status ${response.status}`;

    throw new Error(message);
  }

  return payload as T;
}

