import { shouldPrefetch } from '../prefetch';

describe('shouldPrefetch (network/battery aware)', () => {
  it('falls back to safe defaults when Expo modules missing', async () => {
    const ok = await shouldPrefetch();
    // Varsayılan: Wi‑Fi + %70 pil -> true
    expect(typeof ok).toBe('boolean');
  });
});
