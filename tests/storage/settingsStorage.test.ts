import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import {
  loadSettings,
  saveSettings,
  toggleUnit,
} from "../../src/storage/settingsStorage.ts";
import { setupTmpCwd, teardownTmpCwd } from "../helpers/tmpCwd.ts";

describe("settingsStorage", () => {
  beforeEach(() => setupTmpCwd());
  afterEach(() => teardownTmpCwd());

  describe("loadSettings", () => {
    it("devuelve defaults cuando no existe el archivo", async () => {
      const settings = await loadSettings();
      expect(settings).toEqual({ unit: "celsius" });
    });

    it("carga settings guardados previamente", async () => {
      await saveSettings({ unit: "fahrenheit" });
      const settings = await loadSettings();
      expect(settings).toEqual({ unit: "fahrenheit" });
    });
  });

  describe("saveSettings", () => {
    it("persiste los settings", async () => {
      await saveSettings({ unit: "fahrenheit" });
      const settings = await loadSettings();
      expect(settings.unit).toBe("fahrenheit");
    });
  });

  describe("toggleUnit", () => {
    it("de celsius a fahrenheit", async () => {
      const newUnit = await toggleUnit();
      expect(newUnit).toBe("fahrenheit");
    });

    it("de fahrenheit a celsius", async () => {
      await saveSettings({ unit: "fahrenheit" });
      const newUnit = await toggleUnit();
      expect(newUnit).toBe("celsius");
    });

    it("persiste el cambio", async () => {
      await toggleUnit();
      const settings = await loadSettings();
      expect(settings.unit).toBe("fahrenheit");
    });

    it("dos toggles restauran el valor original", async () => {
      await toggleUnit();
      await toggleUnit();
      const settings = await loadSettings();
      expect(settings.unit).toBe("celsius");
    });
  });

  describe("corrupción de datos", () => {
    it("JSON inválido retorna defaults", async () => {
      await Bun.write("db/settings.json", "no es json válido");
      const settings = await loadSettings();
      expect(settings).toEqual({ unit: "celsius" });
    });
  });
});
