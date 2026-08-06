import { mock } from "bun:test";

const originalFetch = globalThis.fetch;

export function createJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export function mockFetchSequence(
  responses: Array<{ body: unknown; status?: number }>
): ReturnType<typeof mock> {
  let i = 0;
  const mockFn = mock(async () => {
    const entry = responses[i];
    if (!entry) return createJsonResponse({}, 500);
    i += 1;
    return createJsonResponse(entry.body, entry.status ?? 200);
  });
  globalThis.fetch = mockFn as any;
  return mockFn;
}

export function mockFetchSingle(body: unknown, status = 200): ReturnType<typeof mock> {
  const mockFn = mock(async () => createJsonResponse(body, status));
  globalThis.fetch = mockFn as any;
  return mockFn;
}

export function mockFetchError(status = 500): ReturnType<typeof mock> {
  const mockFn = mock(async () => createJsonResponse({}, status));
  globalThis.fetch = mockFn as any;
  return mockFn;
}

export function restoreFetch(): void {
  globalThis.fetch = originalFetch;
}

export function getMockFetchCalls(mockFn: ReturnType<typeof mock>): string[] {
  const calls: string[] = [];
  for (const call of mockFn.mock.calls) {
    if (call[0] && typeof call[0] === "string") calls.push(call[0]);
    else if (call[0] && typeof call[0] === "object" && "url" in call[0]) {
      calls.push((call[0] as { url: string }).url);
    }
  }
  return calls;
}
