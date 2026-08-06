import { describe, it, expect, afterEach } from "bun:test";
import { getTemperature, getSevenDayForecast } from "../../src/api/weather.ts";
import { mockFetchSingle, mockFetchError, restoreFetch, getMockFetchCalls } from "../helpers/fetchMock.ts";
import { mock } from "bun:test";
import type { City } from "../../src/types/City.ts";

const city: City = {
  id: "c1",
  name: "Lima",
  country: "Perú",
  latitude: -12.0464,
  longitude: -77.0428,
};

describe("getTemperature", () => {
  afterEach(() => restoreFetch());

  it("construye la URL con temperature_unit correcto para celsius", async () => {
    const mockFn = mockFetchSingle({ current: { temperature_2m: 20 } });
    await getTemperature(city, "celsius");
    const urls = getMockFetchCalls(mockFn);
    expect(urls[0]).toContain("temperature_unit=celsius");
  });

  it("construye la URL con temperature_unit correcto para fahrenheit", async () => {
    const mockFn = mockFetchSingle({ current: { temperature_2m: 68 } });
    await getTemperature(city, "fahrenheit");
    const urls = getMockFetchCalls(mockFn);
    expect(urls[0]).toContain("temperature_unit=fahrenheit");
  });

  it("incluye latitude y longitude en la URL", async () => {
    const mockFn = mockFetchSingle({ current: { temperature_2m: 20 } });
    await getTemperature(city, "celsius");
    const urls = getMockFetchCalls(mockFn);
    expect(urls[0]).toContain(`latitude=${city.latitude}`);
    expect(urls[0]).toContain(`longitude=${city.longitude}`);
  });

  it("devuelve null si la respuesta no es ok", async () => {
    mockFetchError(500);
    expect(await getTemperature(city, "celsius")).toBeNull();
  });

  it("devuelve null si falta current", async () => {
    mockFetchSingle({});
    expect(await getTemperature(city, "celsius")).toBeNull();
  });

  it("devuelve null si temperature_2m no es número", async () => {
    mockFetchSingle({ current: {} });
    expect(await getTemperature(city, "celsius")).toBeNull();
  });

  it("devuelve value y symbol correctos", async () => {
    mockFetchSingle({ current: { temperature_2m: 22.5 } });
    const result = await getTemperature(city, "celsius");
    expect(result).toEqual({ value: 22.5, symbol: "°C" });
  });

  it("symbol es °F para fahrenheit", async () => {
    mockFetchSingle({ current: { temperature_2m: 72 } });
    const result = await getTemperature(city, "fahrenheit");
    expect(result).toEqual({ value: 72, symbol: "°F" });
  });
});

describe("getSevenDayForecast", () => {
  afterEach(() => restoreFetch());

  const validDaily = {
    time: Array.from({ length: 7 }, (_, i) => `2025-01-${String(i + 1).padStart(2, "0")}`),
    temperature_2m_max: [25, 26, 27, 28, 29, 30, 31],
    temperature_2m_min: [15, 16, 17, 18, 19, 20, 21],
    weathercode: [0, 1, 2, 3, 45, 51, 61],
  };

  it("construye la URL con parámetros de forecast correctos", async () => {
    const mockFn = mockFetchSingle({ daily: validDaily });
    await getSevenDayForecast(city, "celsius");
    const urls = getMockFetchCalls(mockFn);
    expect(urls[0]).toContain("daily=temperature_2m_max,temperature_2m_min,weathercode");
    expect(urls[0]).toContain("forecast_days=7");
    expect(urls[0]).toContain("timezone=auto");
    expect(urls[0]).toContain("temperature_unit=celsius");
  });

  it("devuelve null si la respuesta no es ok", async () => {
    mockFetchError(500);
    expect(await getSevenDayForecast(city, "celsius")).toBeNull();
  });

  it("devuelve null si falta daily", async () => {
    mockFetchSingle({});
    expect(await getSevenDayForecast(city, "celsius")).toBeNull();
  });

  it("devuelve null si faltan arrays dentro de daily", async () => {
    mockFetchSingle({ daily: { time: [] } });
    expect(await getSevenDayForecast(city, "celsius")).toBeNull();
  });

  it("devuelve 7 días mapeados correctamente", async () => {
    mockFetchSingle({ daily: validDaily });
    const result = await getSevenDayForecast(city, "celsius");
    expect(result).not.toBeNull();
    expect(result!.days).toHaveLength(7);
    expect(result!.symbol).toBe("°C");
    expect(result!.days[0]).toEqual({
      date: "2025-01-01",
      tempMax: 25,
      tempMin: 15,
      weatherCode: 0,
    });
  });

  it("devuelve null si un día tiene tipos incorrectos", async () => {
    mockFetchSingle({
      daily: {
        time: ["2025-01-01", 123, "2025-01-03", "2025-01-04", "2025-01-05", "2025-01-06", "2025-01-07"],
        temperature_2m_max: [25, 26, 27, 28, 29, 30, 31],
        temperature_2m_min: [15, 16, 17, 18, 19, 20, 21],
        weathercode: [0, 1, 2, 3, 45, 51, 61],
      },
    });
    expect(await getSevenDayForecast(city, "celsius")).toBeNull();
  });

  it("symbol es °F para fahrenheit", async () => {
    mockFetchSingle({ daily: validDaily });
    const result = await getSevenDayForecast(city, "fahrenheit");
    expect(result!.symbol).toBe("°F");
  });
});
