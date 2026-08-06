import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import { addCity } from "../../src/actions/addCity.ts";
import { loadCities } from "../../src/storage/citiesStorage.ts";
import { setupTmpCwd, teardownTmpCwd } from "../helpers/tmpCwd.ts";
import { installPromptMock, restorePromptMock, queuePrompts } from "../helpers/promptMock.ts";
import { mockFetchSingle, restoreFetch } from "../helpers/fetchMock.ts";

const consoleSpy = spyOn(console, "log");

function logged(): string[] {
  return consoleSpy.mock.calls.map((c) => (typeof c[0] === "string" ? c[0] : ""));
}

describe("addCity", () => {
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

  it("cancela si el nombre está vacío", async () => {
    queuePrompts("");
    await addCity();
    const lines = logged();
    expect(lines.some((l) => l.includes("vacío") || l.includes("Cancelado"))).toBe(true);
    expect(await loadCities()).toHaveLength(0);
  });

  it("muestra error si no se encuentran candidatos", async () => {
    queuePrompts("xyz123");
    mockFetchSingle({ results: [] });
    await addCity();
    const lines = logged();
    expect(lines.some((l) => l.includes("No se encontró"))).toBe(true);
    expect(await loadCities()).toHaveLength(0);
  });

  it("agrega automáticamente si hay un solo candidato", async () => {
    queuePrompts("Lima");
    mockFetchSingle({
      results: [{ name: "Lima", country: "Perú", admin1: "Lima", latitude: -12, longitude: -77 }],
    });
    await addCity();
    const cities = await loadCities();
    expect(cities).toHaveLength(1);
    expect(cities[0]?.name).toBe("Lima");
    const lines = logged();
    expect(lines.some((l) => l.includes("agregada"))).toBe(true);
  });

  it("lista candidatos y permite seleccionar uno", async () => {
    queuePrompts("Lima", "2");
    mockFetchSingle({
      results: [
        { name: "Lima", country: "Perú", latitude: -12, longitude: -77 },
        { name: "Lima", country: "EEUU", admin1: "Ohio", latitude: 39, longitude: -84 },
      ],
    });
    await addCity();
    const cities = await loadCities();
    expect(cities).toHaveLength(1);
    expect(cities[0]?.country).toBe("EEUU");
  });

  it("cancela si el usuario selecciona 0", async () => {
    queuePrompts("Lima", "0");
    mockFetchSingle({
      results: [
        { name: "Lima", country: "Perú", latitude: -12, longitude: -77 },
        { name: "Lima", country: "EEUU", latitude: 39, longitude: -84 },
      ],
    });
    await addCity();
    expect(await loadCities()).toHaveLength(0);
  });

  it("muestra error si la selección es inválida con múltiples candidatos", async () => {
    queuePrompts("Lima", "99");
    mockFetchSingle({
      results: [
        { name: "Lima", country: "Perú", latitude: -12, longitude: -77 },
        { name: "Lima", country: "EEUU", latitude: 39, longitude: -84 },
      ],
    });
    await addCity();
    const lines = logged();
    expect(lines.some((l) => l.includes("inválida"))).toBe(true);
    expect(await loadCities()).toHaveLength(0);
  });
});
