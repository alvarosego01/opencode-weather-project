import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

let originalCwd: string | null = null;
let currentTmp: string | null = null;

export function setupTmpCwd(): void {
  if (!originalCwd) {
    originalCwd = process.cwd();
  }
  currentTmp = mkdtempSync(join(tmpdir(), "weather-test-"));
  process.chdir(currentTmp);
}

export function teardownTmpCwd(): void {
  if (currentTmp) {
    try {
      rmSync(currentTmp, { recursive: true, force: true });
    } catch {
      // ignore
    }
    currentTmp = null;
  }
  if (originalCwd) {
    process.chdir(originalCwd);
    originalCwd = null;
  }
}

export function getCwd(): string {
  return process.cwd();
}

export function ensureDbDir(): void {
  mkdirSync("db", { recursive: true });
}
