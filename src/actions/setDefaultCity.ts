import {
  loadCities,
  loadDefaultCityId,
  setDefaultCityId,
} from "../storage/citiesStorage.ts";
import { error, line, printCities, success, blank } from "../presentation/output.ts";
import { promptChoice } from "../presentation/input.ts";

export async function setDefaultCity(): Promise<void> {
  const cities = await loadCities();
  if (cities.length === 0) {
    line("  No hay ciudades registradas.");
    blank();
    return;
  }
  const defaultCityId = await loadDefaultCityId();
  blank();
  printCities(cities, { markDefaultId: defaultCityId });
  const raw = promptChoice("  Selecciona ciudad default: ");
  if (!raw) {
    line("  Cancelado.");
    blank();
    return;
  }
  const index = parseInt(raw, 10) - 1;
  if (isNaN(index) || index < 0 || index >= cities.length) {
    error("  Selección inválida.");
    blank();
    return;
  }
  const city = cities[index];
  if (!city) return;
  await setDefaultCityId(city.id);
  success(`  ${city.name} establecida como default.`);
  blank();
}
