import { loadCities } from "../storage/citiesStorage.ts";
import { loadSettings } from "../storage/settingsStorage.ts";
import { getTemperature } from "../api/weather.ts";
import { accent, error, line, blank } from "../presentation/output.ts";
import { formatLocation, formatTemperature } from "../utils/format.ts";

export async function listCities(): Promise<void> {
  const cities = await loadCities();
  if (cities.length === 0) {
    line("  No hay ciudades registradas.");
    blank();
    return;
  }
  const settings = await loadSettings();
  blank();
  for (const city of cities) {
    const result = await getTemperature(city, settings.unit);
    if (result) {
      line(`  ${formatLocation(city)}: ${accent(formatTemperature(result.value, result.symbol))}`);
    } else {
      error(`  ${formatLocation(city)}: Error al obtener clima`);
    }
  }
  blank();
}
