import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import { getForecast } from "../../src/actions/getForecast.ts";
import { storeCity } from "../../src/storage/citiesStorage.ts";
import { setupTmpCwd, teardownTmpCwd } from "../helpers/tmpCwd.ts";
import { installPromptMock, restorePromptMock } from "../helpers/promptMock.ts";
import { mockFetchSingle, restoreFetch } from "../helpers/fetchMock.ts";
import type { City } from "../../src/types/City.ts";

const consoleSpy = spyOn(console, "log");

function logged(): string[] {
  return consoleSpy.mock.calls.map((c) => (typeof c[0] === "string" ? c[0] : ""));
}

const city: City = { id: "c1", name: "Lima", country: "Perú", latitude: -12, longitude: -77 };

const validForecast = {
  daily: {
    time: ["2025-01-01", "2025-01-02", "2025-01-03", "2025-01-04", "2025-01-05", "2025-01-06", "2025-01-07"],
    temperature_2m_max: [25, 26, 27, 28, 29, 30, 31],
    temperature_2m_min: [15, 16, 17, 18, 19, 20, 21],
    weathercode: [0, 1, 2, 3, 45, 51, 61],
  },
};

describe("getForecast", () => {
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
    await getForecast();
    const lines = logged();
    expect(lines.some((l) => l.includes("No hay ciudades"))).toBe(true);
  });

  it("muestra error si la API falla", async () => {
    await storeCity(city);
    const { mockFetchError } = await import("../helpers/fetchMock.ts");
    mockFetchError(500);
    await getForecast();
    const lines = logged();
    expect(lines.some((l) => l.includes("Error"))).toBe(true);
  });

  it("muestra el pronóstico de 7 días en happy path", async () => {
    await storeCity(city);
    mockFetchSingle(validForecast);
    await getForecast();
    const lines = logged();
    expect(lines.some((l) => l.includes("Lima"))).toBe(true);
    expect(lines.some((l) => l.includes("2025-01-01"))).toBe(true);
    expect(lines.some((l) => l.includes("25") && l.includes("15"))).toBe(true);
    expect(lines.some((l) => l.includes("Despejado"))).toBe(true);
  });
});
