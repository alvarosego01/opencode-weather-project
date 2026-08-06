import type { GeoCandidate } from "../types/City.ts";
import { storeCity } from "../storage/citiesStorage.ts";
import { searchCities } from "../api/geocoding.ts";
import { error, line, success, blank } from "../presentation/output.ts";
import { promptText } from "../presentation/input.ts";
import { formatLocation } from "../utils/format.ts";

export async function addCity(): Promise<void> {
  const name = promptText("  Ingresa el nombre de la ciudad: ");
  if (!name) {
    error("  Nombre vacío. Cancelado.");
    blank();
    return;
  }
  line("  Buscando...");
  const candidates = await searchCities(name);
  if (candidates.length === 0) {
    error(`  No se encontró la ciudad "${name}".`);
    blank();
    return;
  }
  if (candidates.length === 1) {
    const c = candidates[0];
    if (!c) return;
    const city = { id: crypto.randomUUID(), ...c };
    await storeCity(city);
    success(`  ✓ ${formatLocation(city)} agregada.`);
    blank();
    return;
  }
  blank();
  candidates.forEach((c, i) => {
    line(`  ${i + 1}. ${formatLocation(c)}`);
  });
  const raw = promptText("  Selecciona ciudad a agregar (0 = cancelar): ");
  if (!raw || raw === "0") {
    line("  Cancelado.");
    blank();
    return;
  }
  const index = parseInt(raw, 10) - 1;
  if (isNaN(index) || index < 0 || index >= candidates.length) {
    error("  Selección inválida.");
    blank();
    return;
  }
  const selected: GeoCandidate | undefined = candidates[index];
  if (!selected) return;
  const city = { id: crypto.randomUUID(), ...selected };
  await storeCity(city);
  success(`  ✓ ${formatLocation(city)} agregada.`);
  blank();
}
