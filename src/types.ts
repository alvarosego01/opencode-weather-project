export interface City {
  id: string;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

export interface GeoCandidate {
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

export type TemperatureUnit = "celsius" | "fahrenheit";

export interface Settings {
  unit: TemperatureUnit;
}

export interface Store {
  cities: City[];
  defaultCityId: string | null;
  settings: Settings;
}

export interface DailyForecast {
  date: string;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
}

export interface SevenDayForecast {
  symbol: string;
  days: DailyForecast[];
}
