import { loadCities } from "../storage/citiesStorage.ts";
import { loadSettings } from "../storage/settingsStorage.ts";
import { getSevenDayForecast } from "../api/weather.ts";
import { accent, error, line, blank } from "../presentation/output.ts";
import { formatLocation, weatherCodeLabel } from "../utils/format.ts";

export async function getForecast(): Promise<void> {
  const cities = await loadCities();
  if (cities.length === 0) {
    line("  No hay ciudades registradas.");
    blank();
    return;
  }
  const settings = await loadSettings();
  blank();
  for (const city of cities) {
    const forecast = await getSevenDayForecast(city, settings.unit);
    if (!forecast) {
      error(`  ${formatLocation(city)}: Error al obtener pronóstico`);
      blank();
      continue;
    }
    line(`  ${formatLocation(city)}:`);
    for (const day of forecast.days) {
      const label = weatherCodeLabel(day.weatherCode).padEnd(22);
      const temps = accent(
        `${day.tempMax}${forecast.symbol}/${day.tempMin}${forecast.symbol}`
      );
      line(`    ${day.date}  ${label}  ${temps}`);
    }
    blank();
  }
}
