import { describe, it, expect, beforeEach, afterEach, spyOn } from "bun:test";
import { toggleSettings } from "../../src/actions/toggleSettings.ts";
import { loadSettings, saveSettings } from "../../src/storage/settingsStorage.ts";
import { setupTmpCwd, teardownTmpCwd } from "../helpers/tmpCwd.ts";
import { installPromptMock, restorePromptMock } from "../helpers/promptMock.ts";

const consoleSpy = spyOn(console, "log");

function logged(): string[] {
  return consoleSpy.mock.calls.map((c) => (typeof c[0] === "string" ? c[0] : ""));
}

describe("toggleSettings", () => {
  beforeEach(() => {
    setupTmpCwd();
    installPromptMock();
    consoleSpy.mockClear();
  });

  afterEach(() => {
    restorePromptMock();
    teardownTmpCwd();
  });

  it("cambia de celsius a fahrenheit", async () => {
    await toggleSettings();
    const lines = logged();
    expect(lines.some((l) => l.includes("Fahrenheit"))).toBe(true);
    const settings = await loadSettings();
    expect(settings.unit).toBe("fahrenheit");
  });

  it("cambia de fahrenheit a celsius", async () => {
    await saveSettings({ unit: "fahrenheit" });
    await toggleSettings();
    const lines = logged();
    expect(lines.some((l) => l.includes("Celsius"))).toBe(true);
    const settings = await loadSettings();
    expect(settings.unit).toBe("celsius");
  });
});
