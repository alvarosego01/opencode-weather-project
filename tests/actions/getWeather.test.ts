import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import { getWeather } from "../../src/actions/getWeather.ts";
import { storeCity, setDefaultCityId } from "../../src/storage/citiesStorage.ts";
import { setupTmpCwd, teardownTmpCwd } from "../helpers/tmpCwd.ts";
import { installPromptMock, restorePromptMock } from "../helpers/promptMock.ts";
import { mockFetchSingle, mockFetchError, restoreFetch } from "../helpers/fetchMock.ts";
import type { City } from "../../src/types/City.ts";

const consoleSpy = spyOn(console, "log");

function logged(): string[] {
  return consoleSpy.mock.calls.map((c) => (typeof c[0] === "string" ? c[0] : ""));
}

const city: City = {
  id: "c1",
  name: "Lima",
  country: "Perú",
  latitude: -12.0464,
  longitude: -77.0428,
};

describe("getWeather", () => {
  beforeEach(() => {
    setupTmpCwd();
    installPromptMock();
    consoleSpy.mockClear();
  });

  afterEach(() => {
    restoreFetch();
    restorePromptMock();
    teardownTmpCwd();
  });

  it("informa si no hay ciudad default", async () => {
    await getWeather();
    const lines = logged();
    expect(lines.some((l) => l.includes("No hay ciudad default"))).toBe(true);
  });

  it("informa si la ciudad default fue eliminada y limpia el default", async () => {
    await setDefaultCityId("deleted-id");
    await getWeather();
    const lines = logged();
    expect(lines.some((l) => l.toLowerCase().includes("no encontrada"))).toBe(true);
  });

  it("muestra error si la API falla", async () => {
    await storeCity(city);
    await setDefaultCityId(city.id);
    mockFetchError(500);
    await getWeather();
    const lines = logged();
    expect(lines.some((l) => l.includes("Error"))).toBe(true);
  });

  it("imprime la temperatura en happy path", async () => {
    await storeCity(city);
    await setDefaultCityId(city.id);
    mockFetchSingle({ current: { temperature_2m: 22 } });
    await getWeather();
    const lines = logged();
    expect(lines.some((l) => l.includes("22"))).toBe(true);
    expect(lines.some((l) => l.includes("Lima"))).toBe(true);
  });
});
