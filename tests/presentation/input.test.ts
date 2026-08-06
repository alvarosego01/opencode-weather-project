import { describe, it, expect, afterEach } from "bun:test";
import { promptText, promptChoice, promptIntInRange } from "../../src/presentation/input.ts";

const originalPrompt = globalThis.prompt;

function setPrompt(value: string | undefined): void {
  (globalThis as { prompt: typeof prompt }).prompt = (() => value) as typeof prompt;
}

afterEach(() => {
  (globalThis as { prompt: typeof prompt }).prompt = originalPrompt;
});

describe("promptText", () => {
  it("devuelve el texto ingresado", () => {
    setPrompt("  hola  ");
    expect(promptText("msg:")).toBe("hola");
  });

  it("hace trim del valor", () => {
    setPrompt("  lima  ");
    expect(promptText("msg:")).toBe("lima");
  });

  it("devuelve undefined para string vacío tras trim", () => {
    setPrompt("   ");
    expect(promptText("msg:")).toBeUndefined();
  });

  it("devuelve undefined para prompt cancelado", () => {
    setPrompt(undefined);
    expect(promptText("msg:")).toBeUndefined();
  });
});

describe("promptChoice", () => {
  it("delega en promptText", () => {
    setPrompt("1");
    expect(promptChoice("msg:")).toBe("1");
  });

  it("devuelve undefined si vacío", () => {
    setPrompt("");
    expect(promptChoice("msg:")).toBeUndefined();
  });
});

describe("promptIntInRange", () => {
  it("devuelve el número si está en rango", () => {
    setPrompt("3");
    expect(promptIntInRange("msg:", 1, 5)).toBe(3);
  });

  it("devuelve el número en el límite inferior", () => {
    setPrompt("1");
    expect(promptIntInRange("msg:", 1, 5)).toBe(1);
  });

  it("devuelve el número en el límite superior", () => {
    setPrompt("5");
    expect(promptIntInRange("msg:", 1, 5)).toBe(5);
  });

  it("devuelve null si fuera de rango por debajo", () => {
    setPrompt("0");
    expect(promptIntInRange("msg:", 1, 5)).toBeNull();
  });

  it("devuelve null si fuera de rango por arriba", () => {
    setPrompt("6");
    expect(promptIntInRange("msg:", 1, 5)).toBeNull();
  });

  it("devuelve null si no es número", () => {
    setPrompt("abc");
    expect(promptIntInRange("msg:", 1, 5)).toBeNull();
  });

  it("devuelve null si está vacío", () => {
    setPrompt("");
    expect(promptIntInRange("msg:", 1, 5)).toBeNull();
  });

  it("devuelve null si prompt cancelado", () => {
    setPrompt(undefined);
    expect(promptIntInRange("msg:", 1, 5)).toBeNull();
  });
});
