import { describe, expect, it } from 'vitest';
import { isStandalonePwaMatch } from './PwaInstallPrompt';

describe('isStandalonePwa', () => {
  it('reports standalone display mode', () => {
    expect(isStandalonePwaMatch(true, false, false)).toBe(true);
  });

  it('reports browser display mode as not standalone', () => {
    expect(isStandalonePwaMatch(false, false, false)).toBe(false);
  });
});
