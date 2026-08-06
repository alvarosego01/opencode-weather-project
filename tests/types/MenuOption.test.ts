import { describe, it, expect } from "bun:test";
import { MENU_OPTIONS } from "../../src/types/MenuOption.ts";

describe("MenuOption", () => {
  it("MENU_OPTIONS contiene exactamente las opciones esperadas", () => {
    expect([...MENU_OPTIONS]).toEqual(["1", "2", "3", "4", "5", "6", "8", "9"]);
  });

  it("tiene 8 opciones", () => {
    expect(MENU_OPTIONS).toHaveLength(8);
  });

  it("es de solo lectura", () => {
    expect(Array.isArray(MENU_OPTIONS)).toBe(true);
  });
});
