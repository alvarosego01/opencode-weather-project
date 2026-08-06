import { describe, it, expect, beforeAll, afterAll, afterEach, spyOn } from "bun:test";
import { line, blank, success, error, accent, printCities } from "../../src/presentation/output.ts";
import type { City } from "../../src/types/City.ts";

const hadNoColor = "NO_COLOR" in process.env;
beforeAll(() => { process.env.NO_COLOR = "1"; });
afterAll(() => { if (!hadNoColor) delete process.env.NO_COLOR; });

const consoleSpy = spyOn(console, "log");
consoleSpy.mockClear();

afterEach(() => {
  consoleSpy.mockClear();
});

function getLoggedLines(): string[] {
  return consoleSpy.mock.calls.map((call) => (typeof call[0] === "string" ? call[0] : ""));
}

describe("line", () => {
  it("imprime el mensaje", () => {
    line("hola");
    expect(getLoggedLines()).toEqual(["hola"]);
  });
});

describe("blank", () => {
  it("imprime una línea vacía", () => {
    blank();
    expect(consoleSpy).toHaveBeenCalledTimes(1);
    expect(consoleSpy.mock.calls[0]).toHaveLength(0);
  });
});

describe("success", () => {
  it("imprime el mensaje (non-TTY, sin ANSI)", () => {
    success("ok");
    expect(getLoggedLines()).toEqual(["ok"]);
  });
});

describe("error", () => {
  it("imprime el mensaje (non-TTY, sin ANSI)", () => {
    error("fallo");
    expect(getLoggedLines()).toEqual(["fallo"]);
  });
});

describe("accent", () => {
  it("imprime el mensaje (non-TTY, sin ANSI)", () => {
    accent("destacado");
    expect(getLoggedLines()).toEqual(["destacado"]);
  });
});

describe("printCities", () => {
  const cities: City[] = [
    { id: "1", name: "Lima", country: "Perú", latitude: -12, longitude: -77 },
    { id: "2", name: "Bogotá", country: "Colombia", admin1: "Cundinamarca", latitude: 4.6, longitude: -74.1 },
  ];

  it("imprime ciudades numeradas sin markDefaultId", () => {
    printCities(cities);
    const lines = getLoggedLines();
    expect(lines).toEqual([
      "  1. Lima, Perú",
      "  2. Bogotá, Cundinamarca, Colombia",
    ]);
  });

  it("marca la ciudad default con markDefaultId", () => {
    printCities(cities, { markDefaultId: "2" });
    const lines = getLoggedLines();
    expect(lines).toEqual([
      "  1. Lima, Perú",
      "  2. Bogotá, Cundinamarca, Colombia (default)",
    ]);
  });

  it("no marca ninguna si markDefaultId no coincide", () => {
    printCities(cities, { markDefaultId: "999" });
    const lines = getLoggedLines();
    expect(lines[0]).not.toContain("(default)");
    expect(lines[1]).not.toContain("(default)");
  });

  it("maneja lista vacía", () => {
    printCities([]);
    expect(getLoggedLines()).toEqual([]);
  });
});
