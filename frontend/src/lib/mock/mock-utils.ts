export type MockResponse = {
  status: number;
  body?: unknown;
};

export function ok(data: unknown, status = 200): MockResponse {
  return { status, body: { data } };
}

export function fail(
  status: number,
  message: string,
  fields?: Record<string, string>,
): MockResponse {
  return { status, body: { error: { message, fields } } };
}
