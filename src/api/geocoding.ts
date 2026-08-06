import type { GeoCandidate } from "../types/City.ts";

interface GeoResult {
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

interface GeoResponse {
  results?: GeoResult[];
}

export async function searchCities(
  name: string,
  count = 5
): Promise<GeoCandidate[]> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=${count}&language=es&format=json`;
  const res = await fetch(url);
  if (!res.ok) return [];

  const data = (await res.json()) as GeoResponse;
  const results = data.results;
  if (!results || results.length === 0) return [];

  return results.map((r) => ({
    name: r.name,
    country: r.country,
    admin1: r.admin1,
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}
