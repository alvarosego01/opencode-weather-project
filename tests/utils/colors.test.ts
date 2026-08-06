import { describe, it, expect } from "bun:test";
import { cyan, yellow, green, red } from "../../src/utils/colors.ts";

describe("colors (non-TTY)", () => {
  it("cyan devuelve el texto sin ANSI", () => {
    expect(cyan("hola")).toBe("hola");
  });

  it("yellow devuelve el texto sin ANSI", () => {
    expect(yellow("hola")).toBe("hola");
  });

  it("green devuelve el texto sin ANSI", () => {
    expect(green("hola")).toBe("hola");
  });

  it("red devuelve el texto sin ANSI", () => {
    expect(red("hola")).toBe("hola");
  });

  it("maneja strings vacíos", () => {
    expect(cyan("")).toBe("");
    expect(yellow("")).toBe("");
    expect(green("")).toBe("");
    expect(red("")).toBe("");
  });
});
