# AGENTS.md

## Runtime & toolchain

- Runtime is **Bun**, not Node. Use `bun install`, `bun run <file>`, `bun test`, `bun add`.
- `package.json` defines scripts: `start`, `dev` (`--watch`), and `build` (compile binary).
- TypeScript with `bun-types`/`@types/bun`. Check types with `bunx tsc --noEmit`.
- No linter or formatter is configured yet. Do not introduce lint rules without asking.

## Project shape

- Single-package Bun + TypeScript CLI. Entrypoint: `index.ts` → llama a `run()` de `src/menu.ts`.
- `package.json` define tres scripts: `bun run start`, `bun run dev` (`--watch`) y `bun run build` (`bun build --compile index.ts --outfile weather`).
- Módulo interactivo de consola (menú) que consulta **Open-Meteo** (geocoding → forecast).
- Se compila a binario nativo vía `bun build --compile` → `./weather`.
- Datos persistentes en `db/data.json` (relativo al cwd, se crea al guardar).

### `src/`

- `menu.ts` — bucle del menú interactivo y handlers de cada opción.
- `geocoding.ts` — `searchCities(name, count=5)` sobre Open-Meteo Geocoding API; devuelve candidatos `GeoCandidate[]`.
- `forecast.ts` — `getTemperature(city, unit)` sobre Open-Meteo Forecast API.
- `storage.ts` — `load()` / `save(store)` usando `db/data.json`.
- `types.ts` — tipos `City`, `GeoCandidate`, `TemperatureUnit`, `Settings`, `Store`.
- `colors.ts` — helpers ANSI (`cyan`, `yellow`, `green`, `red`) sin dependencias externas.
- `package.json` usa `"type": "module"`, `"moduleResolution": "bundler"`, `allowImportingTsExtensions`.

## TypeScript strictness worth noting

- `strict: true` plus `noUncheckedIndexedAccess` — array/object indexing returns `T | undefined`.
- `verbatimModuleSyntax: true` — use `import type` for type-only imports.
- `noEmit: true`; Bun handles execution.

## Conventions

- README and user-facing text are in Spanish; keep CLI output and comments in Spanish to match.
- Do not add new dependencies without asking — the project is intentionally minimal.
- No tests, CI, or `opencode.json` exist yet.
