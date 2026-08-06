const originalPrompt = globalThis.prompt;

let queue: Array<string | undefined> = [];

function mockPrompt(): string | undefined {
  return queue.shift();
}

export function queuePrompts(...values: Array<string | undefined>): void {
  queue.push(...values);
}

export function installPromptMock(): void {
  (globalThis as { prompt: typeof prompt }).prompt = mockPrompt as typeof prompt;
}

export function restorePromptMock(): void {
  (globalThis as { prompt: typeof prompt }).prompt = originalPrompt;
  queue = [];
}
