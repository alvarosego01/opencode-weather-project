export function promptText(message: string): string | undefined {
  const value = prompt(message)?.trim();
  if (!value) return undefined;
  return value;
}

export function promptChoice(message: string): string | undefined {
  return promptText(message);
}

export function promptIntInRange(
  message: string,
  min: number,
  max: number
): number | null {
  const raw = prompt(message)?.trim();
  if (!raw) return null;
  const n = parseInt(raw, 10);
  if (isNaN(n) || n < min || n > max) return null;
  return n;
}
