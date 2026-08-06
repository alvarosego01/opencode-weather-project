import type { City } from "./types.ts";

interface GeoResult {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

interface GeoResponse {
  results?: GeoResult[];
}

export async function searchCity(name: string): Promise<City | null> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=es&format=json`;
  const res = await fetch(url);
  if (!res.ok) return null;

  const data = (await res.json()) as GeoResponse;
  const results = data.results;
  if (!results || results.length === 0) return null;

  const first = results[0];
  if (!first) return null;

  return {
    id: crypto.randomUUID(),
    name: first.name,
    country: first.country,
    latitude: first.latitude,
    longitude: first.longitude,
  };
}
