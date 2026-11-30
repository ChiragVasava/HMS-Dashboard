// Mock provider — controlled by NEXT_PUBLIC_USE_MOCK_DATA=true

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DATA === 'true';

if (USE_MOCK && typeof window !== 'undefined') {
  console.warn(
    '%c[HMS 360] MOCK MODE ACTIVE — all data is synthetic and does NOT reflect a real backend.',
    'color: orange; font-weight: bold; font-size: 14px;'
  );
}

export function isMockMode(): boolean {
  return USE_MOCK;
}

/**
 * Returns mock data when NEXT_PUBLIC_USE_MOCK_DATA=true,
 * otherwise calls the real API.
 */
export async function withMock<T>(
  mockFn: () => T | Promise<T>,
  apiFn: () => Promise<T>
): Promise<T> {
  if (USE_MOCK) {
    // Simulate network latency
    await new Promise((r) => setTimeout(r, 300));
    return mockFn();
  }
  return apiFn();
}
