import type { City, TemperatureUnit } from "./types.ts";

interface ForecastCurrent {
  temperature_2m?: number;
}

interface ForecastResponse {
  current?: ForecastCurrent;
}

export async function getTemperature(
  city: City,
  unit: TemperatureUnit
): Promise<{ value: number; symbol: string } | null> {
  const tempUnit = unit === "celsius" ? "celsius" : "fahrenheit";
  const symbol = unit === "celsius" ? "°C" : "°F";
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m&temperature_unit=${tempUnit}`;
  const res = await fetch(url);
  if (!res.ok) return null;

  const data = (await res.json()) as ForecastResponse;
  const temp = data.current?.temperature_2m;
  if (typeof temp !== "number") return null;

  return { value: temp, symbol };
}
