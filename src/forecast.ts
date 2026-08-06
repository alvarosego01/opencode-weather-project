import type { City, DailyForecast, SevenDayForecast, TemperatureUnit } from "./types.ts";

interface ForecastCurrent {
  temperature_2m?: number;
}

interface ForecastDaily {
  time?: string[];
  temperature_2m_max?: number[];
  temperature_2m_min?: number[];
  weathercode?: number[];
}

interface ForecastResponse {
  current?: ForecastCurrent;
  daily?: ForecastDaily;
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

export function weatherCodeLabel(code: number): string {
  if (code === 0) return "Despejado";
  if (code === 1) return "Mayormente despejado";
  if (code === 2) return "Parcialmente nublado";
  if (code === 3) return "Nublado";
  if (code === 45 || code === 48) return "Niebla";
  if (code === 51 || code === 56) return "Llovizna ligera";
  if (code === 53) return "Llovizna moderada";
  if (code === 55 || code === 57) return "Llovizna densa";
  if (code === 61) return "Lluvia ligera";
  if (code === 63) return "Lluvia moderada";
  if (code === 65 || code === 67) return "Lluvia fuerte";
  if (code === 66) return "Lluvia helada";
  if (code === 71) return "Nevada ligera";
  if (code === 73) return "Nevada moderada";
  if (code === 75 || code === 77) return "Nevada fuerte";
  if (code === 80) return "Chubascos ligeros";
  if (code === 81) return "Chubascos moderados";
  if (code === 82) return "Chubascos violentos";
  if (code === 85 || code === 86) return "Chubascos de nieve";
  if (code === 95) return "Tormenta";
  if (code === 96 || code === 99) return "Tormenta con granizo";
  return "Desconocido";
}

export async function getSevenDayForecast(
  city: City,
  unit: TemperatureUnit
): Promise<SevenDayForecast | null> {
  const tempUnit = unit === "celsius" ? "celsius" : "fahrenheit";
  const symbol = unit === "celsius" ? "°C" : "°F";
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&daily=temperature_2m_max,temperature_2m_min,weathercode&forecast_days=7&timezone=auto&temperature_unit=${tempUnit}`;
  const res = await fetch(url);
  if (!res.ok) return null;

  const data = (await res.json()) as ForecastResponse;
  const daily = data.daily;
  if (!daily) return null;

  const times = daily.time;
  const maxes = daily.temperature_2m_max;
  const mins = daily.temperature_2m_min;
  const codes = daily.weathercode;
  if (!times || !maxes || !mins || !codes) return null;

  const days: DailyForecast[] = [];
  for (let i = 0; i < 7; i++) {
    const date = times[i];
    const tempMax = maxes[i];
    const tempMin = mins[i];
    const weatherCode = codes[i];
    if (
      typeof date !== "string" ||
      typeof tempMax !== "number" ||
      typeof tempMin !== "number" ||
      typeof weatherCode !== "number"
    ) {
      return null;
    }
    days.push({ date, tempMax, tempMin, weatherCode });
  }

  return { symbol, days };
}