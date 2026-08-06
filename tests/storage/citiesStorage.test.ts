import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import {
  loadCities,
  loadDefaultCityId,
  storeCity,
  removeCityById,
  setDefaultCityId,
} from "../../src/storage/citiesStorage.ts";
import { setupTmpCwd, teardownTmpCwd } from "../helpers/tmpCwd.ts";
import type { City } from "../../src/types/City.ts";

function makeCity(overrides: Partial<City> = {}): City {
  return {
    id: crypto.randomUUID(),
    name: "Lima",
    country: "Perú",
    latitude: -12.0464,
    longitude: -77.0428,
    ...overrides,
  };
}

describe("citiesStorage", () => {
  beforeEach(() => setupTmpCwd());
  afterEach(() => teardownTmpCwd());

  describe("loadCities", () => {
    it("devuelve [] cuando no existe el archivo", async () => {
      expect(await loadCities()).toEqual([]);
    });

    it("devuelve las ciudades persistidas", async () => {
      const city = makeCity({ name: "Bogotá" });
      await storeCity(city);
      const cities = await loadCities();
      expect(cities).toHaveLength(1);
      expect(cities[0]?.name).toBe("Bogotá");
    });
  });

  describe("loadDefaultCityId", () => {
    it("devuelve null cuando no existe el archivo", async () => {
      expect(await loadDefaultCityId()).toBeNull();
    });

    it("devuelve el id default persistido", async () => {
      const city = makeCity();
      await storeCity(city);
      await setDefaultCityId(city.id);
      expect(await loadDefaultCityId()).toBe(city.id);
    });
  });

  describe("storeCity", () => {
    it("agrega una ciudad al store", async () => {
      const c1 = makeCity({ name: "A" });
      const c2 = makeCity({ name: "B" });
      await storeCity(c1);
      await storeCity(c2);
      const cities = await loadCities();
      expect(cities).toHaveLength(2);
      expect(cities[0]?.name).toBe("A");
      expect(cities[1]?.name).toBe("B");
    });
  });

  describe("removeCityById", () => {
    it("elimina la ciudad por id", async () => {
      const c1 = makeCity();
      const c2 = makeCity();
      await storeCity(c1);
      await storeCity(c2);
      await removeCityById(c1.id);
      const cities = await loadCities();
      expect(cities).toHaveLength(1);
      expect(cities[0]?.id).toBe(c2.id);
    });

    it("limpia defaultCityId si coincide con la ciudad eliminada", async () => {
      const city = makeCity();
      await storeCity(city);
      await setDefaultCityId(city.id);
      await removeCityById(city.id);
      expect(await loadDefaultCityId()).toBeNull();
    });

    it("mantiene defaultCityId si la ciudad eliminada no es default", async () => {
      const c1 = makeCity();
      const c2 = makeCity();
      await storeCity(c1);
      await storeCity(c2);
      await setDefaultCityId(c2.id);
      await removeCityById(c1.id);
      expect(await loadDefaultCityId()).toBe(c2.id);
    });
  });

  describe("setDefaultCityId", () => {
    it("establece el id default", async () => {
      const city = makeCity();
      await storeCity(city);
      await setDefaultCityId(city.id);
      expect(await loadDefaultCityId()).toBe(city.id);
    });

    it("permite ponerlo a null", async () => {
      const city = makeCity();
      await storeCity(city);
      await setDefaultCityId(city.id);
      await setDefaultCityId(null);
      expect(await loadDefaultCityId()).toBeNull();
    });
  });

  describe("corrupción de datos", () => {
    it("JSON inválido retorna defaults para cities", async () => {
      await Bun.write("db/cities.json", "no es json válido");
      expect(await loadCities()).toEqual([]);
    });

    it("JSON inválido retorna null para defaultCityId", async () => {
      await Bun.write("db/cities.json", "no es json válido");
      expect(await loadDefaultCityId()).toBeNull();
    });
  });
});
