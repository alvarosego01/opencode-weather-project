import type { City } from "../types/City.ts";
import type {
  DailyForecast,
  SevenDayForecast,
  TemperatureUnit,
} from "../types/Weather.ts";
import { unitSymbol } from "../utils/format.ts";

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
  const symbol = unitSymbol(unit);
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m&temperature_unit=${tempUnit}`;
  const res = await fetch(url);
  if (!res.ok) return null;

  const data = (await res.json()) as ForecastResponse;
  const temp = data.current?.temperature_2m;
  if (typeof temp !== "number") return null;

  return { value: temp, symbol };
}

export async function getSevenDayForecast(
  city: City,
  unit: TemperatureUnit
): Promise<SevenDayForecast | null> {
  const tempUnit = unit === "celsius" ? "celsius" : "fahrenheit";
  const symbol = unitSymbol(unit);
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
