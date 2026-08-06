import type { City } from "../types/City.ts";
import { green, red, yellow } from "../utils/colors.ts";
import { formatLocation } from "../utils/format.ts";

export function line(message: string): void {
  console.log(message);
}

export function blank(): void {
  console.log();
}

export function success(message: string): void {
  console.log(green(message));
}

export function error(message: string): void {
  console.log(red(message));
}

export function accent(message: string): void {
  console.log(yellow(message));
}

export function printCities(
  cities: City[],
  opts?: { markDefaultId?: string | null }
): void {
  cities.forEach((city, i) => {
    const marker =
      opts?.markDefaultId && city.id === opts.markDefaultId ? " (default)" : "";
    line(`  ${i + 1}. ${formatLocation(city)}${marker}`);
  });
}
