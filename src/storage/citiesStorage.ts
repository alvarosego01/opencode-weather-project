import type { City } from "../types/City.ts";
import { mkdir } from "node:fs/promises";
import { DB_DIR } from "../utils/constants.ts";

const DB_CITIES_PATH = `${DB_DIR}/cities.json`;

interface CitiesState {
  cities: City[];
  defaultCityId: string | null;
}

const DEFAULT_CITIES_STATE: CitiesState = {
  cities: [],
  defaultCityId: null,
};

async function readState(): Promise<CitiesState> {
  const file = Bun.file(DB_CITIES_PATH);
  if (!(await file.exists())) {
    return { ...DEFAULT_CITIES_STATE, cities: [] };
  }
  try {
    return (await file.json()) as CitiesState;
  } catch {
    return { ...DEFAULT_CITIES_STATE, cities: [] };
  }
}

async function writeState(state: CitiesState): Promise<void> {
  await mkdir(DB_DIR, { recursive: true });
  await Bun.write(DB_CITIES_PATH, JSON.stringify(state, null, 2));
}

export async function loadCities(): Promise<City[]> {
  const state = await readState();
  return state.cities;
}

export async function loadDefaultCityId(): Promise<string | null> {
  const state = await readState();
  return state.defaultCityId;
}

export async function storeCity(city: City): Promise<void> {
  const state = await readState();
  await writeState({ ...state, cities: [...state.cities, city] });
}

export async function removeCityById(id: string): Promise<void> {
  const state = await readState();
  const newDefaultId = state.defaultCityId === id ? null : state.defaultCityId;
  await writeState({
    ...state,
    cities: state.cities.filter((c) => c.id !== id),
    defaultCityId: newDefaultId,
  });
}

export async function setDefaultCityId(id: string | null): Promise<void> {
  const state = await readState();
  await writeState({ ...state, defaultCityId: id });
}
