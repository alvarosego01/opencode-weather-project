# AGENTS.md

## Runtime & toolchain

- Runtime is **Bun**, not Node. Use `bun install`, `bun run <file>`, `bun test`, `bun add`.
- No scripts are defined in `package.json`. Run entrypoints directly: `bun run index.ts`.
- TypeScript with `bun-types`/`@types/bun`. Check types with `bunx tsc --noEmit`.
- No linter or formatter is configured yet. Do not introduce lint rules without asking.

## Project shape

- Single-package Bun + TypeScript CLI. Current entrypoint is `index.ts`.
- Goal: interactive console menu (see README) that queries **Open-Meteo** (geocoding → forecast).
- Will be compiled to a native executable via `bun build --compile` (per README).
- `package.json` uses `"type": "module"`, `"moduleResolution": "bundler"`, and `allowImportingTsExtensions`.

## TypeScript strictness worth noting

- `strict: true` plus `noUncheckedIndexedAccess` — array/object indexing returns `T | undefined`.
- `verbatimModuleSyntax: true` — use `import type` for type-only imports.
- `noEmit: true`; Bun handles execution.

## Conventions

- README and user-facing text are in Spanish; keep CLI output and comments in Spanish to match.
- Do not add new dependencies without asking — the project is intentionally minimal.
- No tests, CI, or `opencode.json` exist yet.
