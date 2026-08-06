import { describe, it, expect, afterEach } from "bun:test";
import { searchCities } from "../../src/api/geocoding.ts";
import { mockFetchSingle, mockFetchError, restoreFetch, getMockFetchCalls } from "../helpers/fetchMock.ts";

describe("searchCities", () => {
  afterEach(() => restoreFetch());

  it("construye la URL correcta con parámetros esperados", async () => {
    const mockFn = mockFetchSingle({ results: [] });
    await searchCities("Lima", 3);
    const urls = getMockFetchCalls(mockFn);
    expect(urls[0]).toBe(
      "https://geocoding-api.open-meteo.com/v1/search?name=Lima&count=3&language=es&format=json"
    );
  });

  it("codifica el nombre con encodeURIComponent", async () => {
    const mockFn = mockFetchSingle({ results: [] });
    await searchCities("São Paulo");
    const urls = getMockFetchCalls(mockFn);
    expect(urls[0]).toContain("name=S%C3%A3o%20Paulo");
  });

  it("usa count=5 por defecto", async () => {
    const mockFn = mockFetchSingle({ results: [] });
    await searchCities("Lima");
    const urls = getMockFetchCalls(mockFn);
    expect(urls[0]).toContain("count=5");
  });

  it("devuelve [] si la respuesta no es ok", async () => {
    mockFetchError(500);
    expect(await searchCities("Lima")).toEqual([]);
  });

  it("devuelve [] si no hay results", async () => {
    mockFetchSingle({});
    expect(await searchCities("Lima")).toEqual([]);
  });

  it("devuelve [] si results es array vacío", async () => {
    mockFetchSingle({ results: [] });
    expect(await searchCities("Lima")).toEqual([]);
  });

  it("mapea los resultados a GeoCandidate", async () => {
    mockFetchSingle({
      results: [
        {
          name: "Lima",
          country: "Perú",
          admin1: "Lima",
          latitude: -12.0464,
          longitude: -77.0428,
        },
      ],
    });
    const result = await searchCities("Lima");
    expect(result).toEqual([
      {
        name: "Lima",
        country: "Perú",
        admin1: "Lima",
        latitude: -12.0464,
        longitude: -77.0428,
      },
    ]);
  });

  it("omite admin1 si está ausente en la respuesta", async () => {
    mockFetchSingle({
      results: [
        {
          name: "Tokio",
          country: "Japón",
          latitude: 35.6895,
          longitude: 139.6917,
        },
      ],
    });
    const result = await searchCities("Tokio");
    expect(result[0]?.admin1).toBeUndefined();
  });
});
