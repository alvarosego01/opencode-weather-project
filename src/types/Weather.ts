export type TemperatureUnit = "celsius" | "fahrenheit";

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
