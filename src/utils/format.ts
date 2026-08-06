import type { TemperatureUnit } from "../types/Weather.ts";

export function formatLocation(city: {
  name: string;
  country: string;
  admin1?: string;
}): string {
  if (city.admin1) return `${city.name}, ${city.admin1}, ${city.country}`;
  return `${city.name}, ${city.country}`;
}

export function unitSymbol(unit: TemperatureUnit): string {
  return unit === "celsius" ? "°C" : "°F";
}

export function unitLabel(unit: TemperatureUnit): string {
  return unit === "celsius" ? "Celsius" : "Fahrenheit";
}

export function formatTemperature(value: number, symbol: string): string {
  return `${value}${symbol}`;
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
