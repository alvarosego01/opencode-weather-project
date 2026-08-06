import { describe, it, expect } from "bun:test";
import { BORDER, DB_DIR } from "../../src/utils/constants.ts";

describe("constants", () => {
  it("BORDER tiene longitud 36", () => {
    expect(BORDER).toHaveLength(36);
  });

  it("BORDER está compuesto de '═'", () => {
    expect(BORDER).toBe("═".repeat(36));
  });

  it("DB_DIR es 'db'", () => {
    expect(DB_DIR).toBe("db");
  });
});
