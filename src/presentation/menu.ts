import type { MenuOption } from "../types/MenuOption.ts";
import type { TemperatureUnit } from "../types/Weather.ts";
import { loadCities } from "../storage/citiesStorage.ts";
import { loadSettings } from "../storage/settingsStorage.ts";
import { cyan } from "../utils/colors.ts";
import { BORDER } from "../utils/constants.ts";
import { unitSymbol } from "../utils/format.ts";
import { line, blank, error } from "./output.ts";
import { promptChoice } from "./input.ts";
import { getWeather } from "../actions/getWeather.ts";
import { listCities } from "../actions/listCities.ts";
import { addCity } from "../actions/addCity.ts";
import { removeCity } from "../actions/removeCity.ts";
import { setDefaultCity } from "../actions/setDefaultCity.ts";
import { getForecast } from "../actions/getForecast.ts";
import { toggleSettings } from "../actions/toggleSettings.ts";

function renderMenu(citiesCount: number, unit: TemperatureUnit): void {
  blank();
  line(cyan(BORDER));
  line(cyan("         WEATHER CLI"));
  line(cyan(BORDER));
  line(cyan("  1. Clima de ciudad default"));
  line(cyan(`  2. Clima de todas las ciudades (${citiesCount})`));
  line(cyan("  3. Buscar y agregar ciudad"));
  line(cyan("  4. Eliminar ciudad"));
  line(cyan("  5. Establecer ciudad default"));
  line(cyan("  6. Pronóstico 7 días"));
  line(cyan(`  8. Ajustes (${unitSymbol(unit)})`));
  line(cyan("  9. Salir"));
  line(cyan(BORDER));
}

export async function run(): Promise<void> {
  let running = true;

  while (running) {
    const [cities, settings] = await Promise.all([
      loadCities(),
      loadSettings(),
    ]);
    renderMenu(cities.length, settings.unit);
    const choice = promptChoice("  Selecciona una opción: ");
    blank();

    switch (choice as MenuOption) {
      case "1":
        await getWeather();
        break;
      case "2":
        await listCities();
        break;
      case "3":
        await addCity();
        break;
      case "4":
        await removeCity();
        break;
      case "5":
        await setDefaultCity();
        break;
      case "6":
        await getForecast();
        break;
      case "8":
        await toggleSettings();
        break;
      case "9":
        running = false;
        line("  ¡Hasta luego!");
        blank();
        break;
      default:
        error("  Opción inválida.");
        blank();
    }
  }
}
