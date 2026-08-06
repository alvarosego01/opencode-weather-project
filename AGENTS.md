# AGENTS.md

## Runtime & toolchain

- Runtime is **Bun**, not Node. Use `bun install`, `bun run <file>`, `bun test`, `bun add`.
- `package.json` defines scripts: `start`, `dev` (`--watch`), and `build` (compile binary).
- TypeScript with `bun-types`/`@types/bun`. Check types with `bunx tsc --noEmit`.
- No linter or formatter is configured yet. Do not introduce lint rules without asking.

## Project shape

- Single-package Bun + TypeScript CLI. Entrypoint: `src/index.ts` → llama a `run()` de `src/presentation/menu.ts`.
- `package.json` define tres scripts: `bun run start`, `bun run dev` (`--watch`) y `bun run build` (`bun build --compile src/index.ts --outfile weather`).
- Módulo interactivo de consola (menú) que consulta **Open-Meteo** (geocoding → forecast).
- Se compila a binario nativo vía `bun build --compile` → `./weather`.
- Datos persistentes en `db/cities.json` (ciudades y defaultCityId) y `db/settings.json` (configuración); relativos al cwd, se crean al guardar.

### `src/`

- `actions/` — un archivo por opción del menú: `getWeather.ts` (op 1), `listCities.ts` (op 2), `addCity.ts` (op 3), `removeCity.ts` (op 4), `setDefaultCity.ts` (op 5), `getForecast.ts` (op 6), `toggleSettings.ts` (op 8). Cada acción es autocontenida: carga su data de storage, hace I/O vía presentation, llama api, y persiste si muta.
- `presentation/` — `menu.ts` (renderMenu + run loop), `input.ts` (promptText/promptChoice/promptIntInRange), `output.ts` (line/blank/success/error/accent + printCities).
- `storage/` — `citiesStorage.ts` (loadCities/loadDefaultCityId/storeCity/removeCityById/setDefaultCityId) y `settingsStorage.ts` (loadSettings/saveSettings/toggleUnit). Cada módulo es dueño de su archivo JSON.
- `types/` — `City.ts` (City, GeoCandidate), `Weather.ts` (TemperatureUnit, DailyForecast, SevenDayForecast), `Settings.ts` (Settings), `MenuOption.ts` (MenuOption).
- `api/` — `geocoding.ts` (searchCities), `weather.ts` (getTemperature, getSevenDayForecast).
- `utils/` — `colors.ts` (cyan/yellow/green/red), `constants.ts` (BORDER, DB_DIR), `format.ts` (formatLocation, unitSymbol, unitLabel, weatherCodeLabel, formatTemperature).
- `index.ts` — entrypoint → llama a `run()` de `presentation/menu.ts`.
- `package.json` usa `"type": "module"`, `"moduleResolution": "bundler"`, `allowImportingTsExtensions`.

## TypeScript strictness worth noting

- `strict: true` plus `noUncheckedIndexedAccess` — array/object indexing returns `T | undefined`.
- `verbatimModuleSyntax: true` — use `import type` for type-only imports.
- `noEmit: true`; Bun handles execution.

## Conventions

- README and user-facing text are in Spanish; keep CLI output and comments in Spanish to match.
- Do not add new dependencies without asking — the project is intentionally minimal.
- No tests, CI, or `opencode.json` exist yet.
- El run-loop de `presentation/menu.ts` no mantiene un estado global en memoria: recarga `db/cities.json` y `db/settings.json` al inicio de cada iteración. Las acciones de mutación (`addCity`, `removeCity`, `setDefaultCity`, `toggleSettings`) persisten ellas mismas vía storage; las de solo lectura (`getWeather`, `listCities`, `getForecast`) no escriben. El tipo `Store` ya no existe — los módulos de storage operan directamente sobre sus archivos.
