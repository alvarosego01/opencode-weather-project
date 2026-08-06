import type { Store } from "./types.ts";
import { mkdir } from "node:fs/promises";

const DB_PATH = "db/data.json";

const DEFAULT_STORE: Store = {
  cities: [],
  defaultCityId: null,
  settings: { unit: "celsius" },
};

export async function load(): Promise<Store> {
  const file = Bun.file(DB_PATH);
  if (!(await file.exists())) {
    return { ...DEFAULT_STORE, cities: [], settings: { ...DEFAULT_STORE.settings } };
  }
  try {
    return (await file.json()) as Store;
  } catch {
    return { ...DEFAULT_STORE, cities: [], settings: { ...DEFAULT_STORE.settings } };
  }
}

export async function save(store: Store): Promise<void> {
  await mkdir("db", { recursive: true });
  await Bun.write(DB_PATH, JSON.stringify(store, null, 2));
}
