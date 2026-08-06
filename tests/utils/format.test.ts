import { describe, it, expect } from "bun:test";
import {
  formatLocation,
  unitSymbol,
  unitLabel,
  formatTemperature,
  weatherCodeLabel,
} from "../../src/utils/format.ts";

describe("formatLocation", () => {
  it("incluye admin1 cuando está presente", () => {
    expect(formatLocation({ name: "Lima", country: "Perú", admin1: "Lima" }))
      .toBe("Lima, Lima, Perú");
  });

  it("omite admin1 cuando es undefined", () => {
    expect(formatLocation({ name: "Tokio", country: "Japón" }))
      .toBe("Tokio, Japón");
  });
});

describe("unitSymbol", () => {
  it("devuelve °C para celsius", () => {
    expect(unitSymbol("celsius")).toBe("°C");
  });

  it("devuelve °F para fahrenheit", () => {
    expect(unitSymbol("fahrenheit")).toBe("°F");
  });
});

describe("unitLabel", () => {
  it("devuelve Celsius para celsius", () => {
    expect(unitLabel("celsius")).toBe("Celsius");
  });

  it("devuelve Fahrenheit para fahrenheit", () => {
    expect(unitLabel("fahrenheit")).toBe("Fahrenheit");
  });
});

describe("formatTemperature", () => {
  it("concatena valor y símbolo", () => {
    expect(formatTemperature(25, "°C")).toBe("25°C");
  });

  it("funciona con valores negativos", () => {
    expect(formatTemperature(-10, "°F")).toBe("-10°F");
  });
});

describe("weatherCodeLabel", () => {
  const cases: Array<[number, string]> = [
    [0, "Despejado"],
    [1, "Mayormente despejado"],
    [2, "Parcialmente nublado"],
    [3, "Nublado"],
    [45, "Niebla"],
    [48, "Niebla"],
    [51, "Llovizna ligera"],
    [56, "Llovizna ligera"],
    [53, "Llovizna moderada"],
    [55, "Llovizna densa"],
    [57, "Llovizna densa"],
    [61, "Lluvia ligera"],
    [63, "Lluvia moderada"],
    [65, "Lluvia fuerte"],
    [67, "Lluvia fuerte"],
    [66, "Lluvia helada"],
    [71, "Nevada ligera"],
    [73, "Nevada moderada"],
    [75, "Nevada fuerte"],
    [77, "Nevada fuerte"],
    [80, "Chubascos ligeros"],
    [81, "Chubascos moderados"],
    [82, "Chubascos violentos"],
    [85, "Chubascos de nieve"],
    [86, "Chubascos de nieve"],
    [95, "Tormenta"],
    [96, "Tormenta con granizo"],
    [99, "Tormenta con granizo"],
    [9999, "Desconocido"],
    [-1, "Desconocido"],
  ];

  it.each(cases)("código %d → '%s'", (code, expected) => {
    expect(weatherCodeLabel(code)).toBe(expected);
  });
});
