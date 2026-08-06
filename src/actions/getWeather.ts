import { loadCities, loadDefaultCityId, setDefaultCityId } from "../storage/citiesStorage.ts";
import { loadSettings } from "../storage/settingsStorage.ts";
import { getTemperature } from "../api/weather.ts";
import { accent, error, line, blank } from "../presentation/output.ts";
import { formatLocation, formatTemperature } from "../utils/format.ts";

export async function getWeather(): Promise<void> {
  const defaultCityId = await loadDefaultCityId();
  if (!defaultCityId) {
    line("  No hay ciudad default configurada.");
    blank();
    return;
  }
  const cities = await loadCities();
  const city = cities.find((c) => c.id === defaultCityId);
  if (!city) {
    line("  Ciudad default no encontrada. Configura una nueva.");
    blank();
    await setDefaultCityId(null);
    return;
  }
  const settings = await loadSettings();
  const result = await getTemperature(city, settings.unit);
  if (!result) {
    error("  Error al obtener el clima.");
    blank();
    return;
  }
  line(`  ${formatLocation(city)}: ${accent(formatTemperature(result.value, result.symbol))}`);
  blank();
}
