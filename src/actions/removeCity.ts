import { loadCities, removeCityById } from "../storage/citiesStorage.ts";
import { error, line, printCities, success, blank } from "../presentation/output.ts";
import { promptChoice } from "../presentation/input.ts";

export async function removeCity(): Promise<void> {
  const cities = await loadCities();
  if (cities.length === 0) {
    line("  No hay ciudades registradas.");
    blank();
    return;
  }
  blank();
  printCities(cities);
  const raw = promptChoice("  Selecciona ciudad a eliminar: ");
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
  const removed = cities[index];
  if (!removed) return;
  await removeCityById(removed.id);
  success(`  ${removed.name} eliminada.`);
  blank();
}
