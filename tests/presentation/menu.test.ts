import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import { run } from "../../src/presentation/menu.ts";
import { setupTmpCwd, teardownTmpCwd } from "../helpers/tmpCwd.ts";
import { installPromptMock, restorePromptMock, queuePrompts } from "../helpers/promptMock.ts";
import { restoreFetch } from "../helpers/fetchMock.ts";

const consoleSpy = spyOn(console, "log");

function logged(): string[] {
  return consoleSpy.mock.calls.map((c) => (typeof c[0] === "string" ? c[0] : ""));
}

describe("menu.run", () => {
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

  it("sale inmediatamente con opción 9", async () => {
    queuePrompts("9");
    await run();
    const lines = logged();
    expect(lines.some((l) => l.includes("Hasta luego"))).toBe(true);
  });

  it("renderiza el menú con opciones", async () => {
    queuePrompts("9");
    await run();
    const lines = logged();
    expect(lines.some((l) => l.includes("WEATHER CLI"))).toBe(true);
    expect(lines.some((l) => l.includes("1."))).toBe(true);
    expect(lines.some((l) => l.includes("9."))).toBe(true);
  });

  it("muestra error con opción inválida y sigue", async () => {
    queuePrompts("7", "9");
    await run();
    const lines = logged();
    expect(lines.some((l) => l.includes("inválida"))).toBe(true);
    expect(lines.some((l) => l.includes("Hasta luego"))).toBe(true);
  });

  it("ejecuta getWeather con opción 1 (no hay default)", async () => {
    queuePrompts("1", "9");
    await run();
    const lines = logged();
    expect(lines.some((l) => l.includes("No hay ciudad default") || l.includes("default"))).toBe(true);
  });

  it("ejecuta listCities con opción 2 (vacío)", async () => {
    queuePrompts("2", "9");
    await run();
    const lines = logged();
    expect(lines.some((l) => l.includes("No hay ciudades"))).toBe(true);
  });

  it("ejecuta addCity con opción 3 (nombre vacío)", async () => {
    queuePrompts("3", "", "9");
    await run();
    const lines = logged();
    expect(lines.some((l) => l.includes("vacío") || l.includes("Cancelado"))).toBe(true);
  });

  it("ejecuta removeCity con opción 4 (vacío)", async () => {
    queuePrompts("4", "9");
    await run();
    const lines = logged();
    expect(lines.some((l) => l.includes("No hay ciudades"))).toBe(true);
  });

  it("ejecuta setDefaultCity con opción 5 (vacío)", async () => {
    queuePrompts("5", "9");
    await run();
    const lines = logged();
    expect(lines.some((l) => l.includes("No hay ciudades"))).toBe(true);
  });

  it("ejecuta getForecast con opción 6 (vacío)", async () => {
    queuePrompts("6", "9");
    await run();
    const lines = logged();
    expect(lines.some((l) => l.includes("No hay ciudades"))).toBe(true);
  });

  it("ejecuta toggleSettings con opción 8", async () => {
    queuePrompts("8", "9");
    await run();
    const lines = logged();
    expect(lines.some((l) => l.includes("Fahrenheit") || l.includes("cambiada"))).toBe(true);
  });
});
