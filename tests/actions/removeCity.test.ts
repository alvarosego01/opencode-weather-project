import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import { removeCity } from "../../src/actions/removeCity.ts";
import { loadCities, storeCity } from "../../src/storage/citiesStorage.ts";
import { setupTmpCwd, teardownTmpCwd } from "../helpers/tmpCwd.ts";
import { installPromptMock, restorePromptMock, queuePrompts } from "../helpers/promptMock.ts";
import type { City } from "../../src/types/City.ts";

const consoleSpy = spyOn(console, "log");

function logged(): string[] {
  return consoleSpy.mock.calls.map((c) => (typeof c[0] === "string" ? c[0] : ""));
}

const c1: City = { id: "c1", name: "Lima", country: "Perú", latitude: -12, longitude: -77 };
const c2: City = { id: "c2", name: "Bogotá", country: "Colombia", latitude: 4.6, longitude: -74.1 };

describe("removeCity", () => {
  beforeEach(() => {
    setupTmpCwd();
    installPromptMock();
    consoleSpy.mockClear();
  });

  afterEach(() => {
    restorePromptMock();
    teardownTmpCwd();
  });

  it("informa si no hay ciudades", async () => {
    await removeCity();
    const lines = logged();
    expect(lines.some((l) => l.includes("No hay ciudades"))).toBe(true);
  });

  it("cancela si no se ingresa selección", async () => {
    await storeCity(c1);
    queuePrompts("");
    await removeCity();
    const lines = logged();
    expect(lines.some((l) => l.includes("Cancelado"))).toBe(true);
    expect(await loadCities()).toHaveLength(1);
  });

  it("muestra error si la selección es inválida", async () => {
    await storeCity(c1);
    queuePrompts("99");
    await removeCity();
    const lines = logged();
    expect(lines.some((l) => l.includes("inválida"))).toBe(true);
    expect(await loadCities()).toHaveLength(1);
  });

  it("elimina la ciudad seleccionada", async () => {
    await storeCity(c1);
    await storeCity(c2);
    queuePrompts("1");
    await removeCity();
    const lines = logged();
    expect(lines.some((l) => l.includes("Lima") && l.includes("eliminada"))).toBe(true);
    const cities = await loadCities();
    expect(cities).toHaveLength(1);
    expect(cities[0]?.id).toBe("c2");
  });
});
