import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import { listCities } from "../../src/actions/listCities.ts";
import { storeCity } from "../../src/storage/citiesStorage.ts";
import { setupTmpCwd, teardownTmpCwd } from "../helpers/tmpCwd.ts";
import { installPromptMock, restorePromptMock } from "../helpers/promptMock.ts";
import { mockFetchSequence, mockFetchError, restoreFetch } from "../helpers/fetchMock.ts";
import type { City } from "../../src/types/City.ts";

const consoleSpy = spyOn(console, "log");

function logged(): string[] {
  return consoleSpy.mock.calls.map((c) => (typeof c[0] === "string" ? c[0] : ""));
}

const c1: City = { id: "c1", name: "Lima", country: "Perú", latitude: -12, longitude: -77 };
const c2: City = { id: "c2", name: "Bogotá", country: "Colombia", admin1: "Cundinamarca", latitude: 4.6, longitude: -74.1 };

describe("listCities", () => {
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

  it("informa si no hay ciudades", async () => {
    await listCities();
    const lines = logged();
    expect(lines.some((l) => l.includes("No hay ciudades"))).toBe(true);
  });

  it("lista todas las ciudades con su clima", async () => {
    await storeCity(c1);
    await storeCity(c2);
    mockFetchSequence([
      { body: { current: { temperature_2m: 22 } } },
      { body: { current: { temperature_2m: 18 } } },
    ]);
    await listCities();
    const lines = logged();
    expect(lines.some((l) => l.includes("22"))).toBe(true);
    expect(lines.some((l) => l.includes("18"))).toBe(true);
    expect(lines.some((l) => l.includes("Lima"))).toBe(true);
    expect(lines.some((l) => l.includes("Bogotá"))).toBe(true);
  });

  it("muestra error si la API falla para una ciudad", async () => {
    await storeCity(c1);
    mockFetchError(500);
    await listCities();
    const lines = logged();
    expect(lines.some((l) => l.includes("Error"))).toBe(true);
  });
});
