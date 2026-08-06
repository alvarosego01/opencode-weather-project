import type { Store, TemperatureUnit } from "./types.ts";
import { load, save } from "./storage.ts";
import { searchCities } from "./geocoding.ts";
import { getTemperature, getSevenDayForecast, weatherCodeLabel } from "./forecast.ts";
import { cyan, yellow, green, red } from "./colors.ts";

const BORDER = "═".repeat(36);

function formatLocation(city: {
  name: string;
  country: string;
  admin1?: string;
}): string {
  if (city.admin1) return `${city.name}, ${city.admin1}, ${city.country}`;
  return `${city.name}, ${city.country}`;
}

function renderMenu(store: Store): void {
  const count = store.cities.length;
  const unitLabel = store.settings.unit === "celsius" ? "°C" : "°F";
  console.log();
  console.log(cyan(BORDER));
  console.log(cyan("         WEATHER CLI"));
  console.log(cyan(BORDER));
  console.log(cyan("  1. Clima de ciudad default"));
  console.log(cyan(`  2. Clima de todas las ciudades (${count})`));
  console.log(cyan("  3. Buscar y agregar ciudad"));
  console.log(cyan("  4. Eliminar ciudad"));
  console.log(cyan("  5. Establecer ciudad default"));
  console.log(cyan("  6. Pronóstico 7 días"));
  console.log(cyan(`  8. Ajustes (${unitLabel})`));
  console.log(cyan("  9. Salir"));
  console.log(cyan(BORDER));
}

async function showDefaultWeather(store: Store): Promise<Store> {
  if (!store.defaultCityId) {
    console.log("  No hay ciudad default configurada.\n");
    return store;
  }
  const city = store.cities.find((c) => c.id === store.defaultCityId);
  if (!city) {
    console.log("  Ciudad default no encontrada. Configura una nueva.\n");
    return { ...store, defaultCityId: null };
  }
  const result = await getTemperature(city, store.settings.unit);
  if (!result) {
    console.log(red("  Error al obtener el clima.\n"));
    return store;
  }
  console.log(`  ${formatLocation(city)}: ${yellow(`${result.value}${result.symbol}`)}\n`);
  return store;
}

async function showAllWeather(store: Store): Promise<Store> {
  if (store.cities.length === 0) {
    console.log("  No hay ciudades registradas.\n");
    return store;
  }
  console.log();
  for (const city of store.cities) {
    const result = await getTemperature(city, store.settings.unit);
    if (result) {
      console.log(`  ${formatLocation(city)}: ${yellow(`${result.value}${result.symbol}`)}`);
    } else {
      console.log(red(`  ${formatLocation(city)}: Error al obtener clima`));
    }
  }
  console.log();
  return store;
}

async function addCity(store: Store): Promise<Store> {
  const name = prompt("  Ingresa el nombre de la ciudad: ")?.trim();
  if (!name) {
    console.log(red("  Nombre vacío. Cancelado.\n"));
    return store;
  }
  console.log("  Buscando...");
  const candidates = await searchCities(name);
  if (candidates.length === 0) {
    console.log(red(`  No se encontró la ciudad "${name}".\n`));
    return store;
  }
  if (candidates.length === 1) {
    const c = candidates[0];
    if (!c) return store;
    const city = { id: crypto.randomUUID(), ...c };
    console.log(green(`  ✓ ${formatLocation(city)} agregada.\n`));
    return { ...store, cities: [...store.cities, city] };
  }
  console.log();
  candidates.forEach((c, i) => {
    const loc = c.admin1 ? `${c.name}, ${c.admin1}, ${c.country}` : `${c.name}, ${c.country}`;
    console.log(`  ${i + 1}. ${loc}`);
  });
  const input = prompt("  Selecciona ciudad a agregar (0 = cancelar): ")?.trim();
  if (!input || input === "0") {
    console.log("  Cancelado.\n");
    return store;
  }
  const index = parseInt(input, 10) - 1;
  if (isNaN(index) || index < 0 || index >= candidates.length) {
    console.log(red("  Selección inválida.\n"));
    return store;
  }
  const selected = candidates[index];
  if (!selected) return store;
  const city = { id: crypto.randomUUID(), ...selected };
  console.log(green(`  ✓ ${formatLocation(city)} agregada.\n`));
  return { ...store, cities: [...store.cities, city] };
}

async function removeCity(store: Store): Promise<Store> {
  if (store.cities.length === 0) {
    console.log("  No hay ciudades registradas.\n");
    return store;
  }
  console.log();
  store.cities.forEach((city, i) => {
    console.log(`  ${i + 1}. ${formatLocation(city)}`);
  });
  const input = prompt("  Selecciona ciudad a eliminar: ")?.trim();
  if (!input) {
    console.log("  Cancelado.\n");
    return store;
  }
  const index = parseInt(input, 10) - 1;
  if (isNaN(index) || index < 0 || index >= store.cities.length) {
    console.log(red("  Selección inválida.\n"));
    return store;
  }
  const removed = store.cities[index];
  if (!removed) return store;
  const newDefaultId =
    store.defaultCityId === removed.id ? null : store.defaultCityId;
  console.log(green(`  ${removed.name} eliminada.\n`));
  return {
    ...store,
    cities: store.cities.filter((c) => c.id !== removed.id),
    defaultCityId: newDefaultId,
  };
}

async function setDefaultCity(store: Store): Promise<Store> {
  if (store.cities.length === 0) {
    console.log("  No hay ciudades registradas.\n");
    return store;
  }
  console.log();
  store.cities.forEach((city, i) => {
    const marker = city.id === store.defaultCityId ? " (default)" : "";
    console.log(`  ${i + 1}. ${formatLocation(city)}${marker}`);
  });
  const input = prompt("  Selecciona ciudad default: ")?.trim();
  if (!input) {
    console.log("  Cancelado.\n");
    return store;
  }
  const index = parseInt(input, 10) - 1;
  if (isNaN(index) || index < 0 || index >= store.cities.length) {
    console.log(red("  Selección inválida.\n"));
    return store;
  }
  const city = store.cities[index];
  if (!city) return store;
  console.log(green(`  ${city.name} establecida como default.\n`));
  return { ...store, defaultCityId: city.id };
}

async function showSevenDayForecast(store: Store): Promise<Store> {
  if (store.cities.length === 0) {
    console.log("  No hay ciudades registradas.\n");
    return store;
  }
  console.log();
  for (const city of store.cities) {
    const forecast = await getSevenDayForecast(city, store.settings.unit);
    if (!forecast) {
      console.log(red(`  ${formatLocation(city)}: Error al obtener pronóstico`));
      console.log();
      continue;
    }
    console.log(`  ${formatLocation(city)}:`);
    for (const day of forecast.days) {
      const label = weatherCodeLabel(day.weatherCode).padEnd(22);
      const temps = yellow(`${day.tempMax}${forecast.symbol}/${day.tempMin}${forecast.symbol}`);
      console.log(`    ${day.date}  ${label}  ${temps}`);
    }
    console.log();
  }
  return store;
}

function toggleUnit(store: Store): Store {
  const newUnit: TemperatureUnit =
    store.settings.unit === "celsius" ? "fahrenheit" : "celsius";
  const label = newUnit === "celsius" ? "Celsius" : "Fahrenheit";
  console.log(green(`  Unidad cambiada a ${label}.\n`));
  return {
    ...store,
    settings: { ...store.settings, unit: newUnit },
  };
}

export async function run(): Promise<void> {
  let store = await load();
  let running = true;

  while (running) {
    renderMenu(store);
    const choice = prompt("  Selecciona una opción: ")?.trim();
    console.log();

    switch (choice) {
      case "1":
        store = await showDefaultWeather(store);
        break;
      case "2":
        store = await showAllWeather(store);
        break;
      case "3":
        store = await addCity(store);
        await save(store);
        break;
      case "4":
        store = await removeCity(store);
        await save(store);
        break;
      case "5":
        store = await setDefaultCity(store);
        await save(store);
        break;
      case "6":
        store = await showSevenDayForecast(store);
        break;
      case "8":
        store = toggleUnit(store);
        await save(store);
        break;
      case "9":
        running = false;
        console.log("  ¡Hasta luego!\n");
        break;
      default:
        console.log(red("  Opción inválida.\n"));
    }
  }
}
