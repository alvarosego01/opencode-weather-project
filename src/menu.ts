import type { Store, TemperatureUnit } from "./types.ts";
import { load, save } from "./storage.ts";
import { searchCity } from "./geocoding.ts";
import { getTemperature } from "./forecast.ts";

const BORDER = "═".repeat(36);

function renderMenu(store: Store): void {
  const count = store.cities.length;
  const unitLabel = store.settings.unit === "celsius" ? "°C" : "°F";
  console.log();
  console.log(BORDER);
  console.log("         WEATHER CLI");
  console.log(BORDER);
  console.log("  1. Clima de ciudad default");
  console.log(`  2. Clima de todas las ciudades (${count})`);
  console.log("  3. Buscar y agregar ciudad");
  console.log("  4. Eliminar ciudad");
  console.log("  5. Establecer ciudad default");
  console.log(`  8. Ajustes (${unitLabel})`);
  console.log("  9. Salir");
  console.log(BORDER);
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
    console.log("  Error al obtener el clima.\n");
    return store;
  }
  console.log(`  ${city.name}, ${city.country}: ${result.value}${result.symbol}\n`);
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
      console.log(`  ${city.name}, ${city.country}: ${result.value}${result.symbol}`);
    } else {
      console.log(`  ${city.name}, ${city.country}: Error al obtener clima`);
    }
  }
  console.log();
  return store;
}

async function addCity(store: Store): Promise<Store> {
  const name = prompt("  Ingresa el nombre de la ciudad: ")?.trim();
  if (!name) {
    console.log("  Nombre vacío. Cancelado.\n");
    return store;
  }
  console.log("  Buscando...");
  const city = await searchCity(name);
  if (!city) {
    console.log(`  No se encontró la ciudad "${name}".\n`);
    return store;
  }
  console.log(`  ✓ ${city.name}, ${city.country} agregada.\n`);
  return { ...store, cities: [...store.cities, city] };
}

async function removeCity(store: Store): Promise<Store> {
  if (store.cities.length === 0) {
    console.log("  No hay ciudades registradas.\n");
    return store;
  }
  console.log();
  store.cities.forEach((city, i) => {
    console.log(`  ${i + 1}. ${city.name}, ${city.country}`);
  });
  const input = prompt("  Selecciona ciudad a eliminar: ")?.trim();
  if (!input) {
    console.log("  Cancelado.\n");
    return store;
  }
  const index = parseInt(input, 10) - 1;
  if (isNaN(index) || index < 0 || index >= store.cities.length) {
    console.log("  Selección inválida.\n");
    return store;
  }
  const removed = store.cities[index];
  if (!removed) return store;
  const newDefaultId =
    store.defaultCityId === removed.id ? null : store.defaultCityId;
  console.log(`  ${removed.name} eliminada.\n`);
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
    console.log(`  ${i + 1}. ${city.name}, ${city.country}${marker}`);
  });
  const input = prompt("  Selecciona ciudad default: ")?.trim();
  if (!input) {
    console.log("  Cancelado.\n");
    return store;
  }
  const index = parseInt(input, 10) - 1;
  if (isNaN(index) || index < 0 || index >= store.cities.length) {
    console.log("  Selección inválida.\n");
    return store;
  }
  const city = store.cities[index];
  if (!city) return store;
  console.log(`  ${city.name} establecida como default.\n`);
  return { ...store, defaultCityId: city.id };
}

function toggleUnit(store: Store): Store {
  const newUnit: TemperatureUnit =
    store.settings.unit === "celsius" ? "fahrenheit" : "celsius";
  const label = newUnit === "celsius" ? "Celsius" : "Fahrenheit";
  console.log(`  Unidad cambiada a ${label}.\n`);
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
      case "8":
        store = toggleUnit(store);
        await save(store);
        break;
      case "9":
        running = false;
        console.log("  ¡Hasta luego!\n");
        break;
      default:
        console.log("  Opción inválida.\n");
    }
  }
}
