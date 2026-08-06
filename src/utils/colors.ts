function isEnabled(): boolean {
  if ("NO_COLOR" in process.env) return false;
  if (process.env.FORCE_COLOR && process.env.FORCE_COLOR !== "0") return true;
  return process.stdout.isTTY === true;
}

function wrap(code: string, text: string): string {
  if (!isEnabled()) return text;
  return `\x1b[${code}m${text}\x1b[0m`;
}

export function cyan(text: string): string {
  return wrap("36", text);
}

export function yellow(text: string): string {
  return wrap("33", text);
}

export function green(text: string): string {
  return wrap("32", text);
}

export function red(text: string): string {
  return wrap("31", text);
}
