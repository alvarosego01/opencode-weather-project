import type { Settings } from "../types/Settings.ts";
import type { TemperatureUnit } from "../types/Weather.ts";
import { mkdir } from "node:fs/promises";
import { DB_DIR } from "../utils/constants.ts";

const DB_SETTINGS_PATH = `${DB_DIR}/settings.json`;

const DEFAULT_SETTINGS: Settings = { unit: "celsius" };

async function readSettings(): Promise<Settings> {
  const file = Bun.file(DB_SETTINGS_PATH);
  if (!(await file.exists())) {
    return { ...DEFAULT_SETTINGS };
  }
  try {
    return (await file.json()) as Settings;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

async function writeSettings(settings: Settings): Promise<void> {
  await mkdir(DB_DIR, { recursive: true });
  await Bun.write(DB_SETTINGS_PATH, JSON.stringify(settings, null, 2));
}

export async function loadSettings(): Promise<Settings> {
  return await readSettings();
}

export async function saveSettings(settings: Settings): Promise<void> {
  await writeSettings(settings);
}

export async function toggleUnit(): Promise<TemperatureUnit> {
  const current = await readSettings();
  const nextUnit: TemperatureUnit =
    current.unit === "celsius" ? "fahrenheit" : "celsius";
  const next: Settings = { ...current, unit: nextUnit };
  await writeSettings(next);
  return nextUnit;
}
