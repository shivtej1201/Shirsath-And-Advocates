import { describe, expect, it } from 'vitest';
import { DISCLAIMER_VERSION } from '@/lib/constants';
import {
  DISCLAIMER_ACCEPTED_VALUE,
  acknowledgeDisclaimer,
  getDisclaimerStorageKey,
  isDisclaimerAcknowledged,
} from '@/lib/disclaimer';

function createMemoryStorage(initial: Record<string, string> = {}) {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    dump: () => Object.fromEntries(map.entries()),
  };
}

describe('Entry disclaimer versioned persistence helpers', () => {
  it('stores only a non-PII acknowledgement token under the versioned key', () => {
    const storage = createMemoryStorage();
    expect(isDisclaimerAcknowledged(storage, DISCLAIMER_VERSION)).toBe(false);

    const saved = acknowledgeDisclaimer(storage, DISCLAIMER_VERSION);
    expect(saved).toBe(true);
    expect(isDisclaimerAcknowledged(storage, DISCLAIMER_VERSION)).toBe(true);
    expect(storage.dump()).toEqual({
      [getDisclaimerStorageKey(DISCLAIMER_VERSION)]: DISCLAIMER_ACCEPTED_VALUE,
    });
  });

  it('requires re-acknowledgement when disclaimer version increments (v1 -> v2)', () => {
    const storage = createMemoryStorage({
      [getDisclaimerStorageKey('v1')]: DISCLAIMER_ACCEPTED_VALUE,
    });

    expect(isDisclaimerAcknowledged(storage, 'v1')).toBe(true);
    expect(isDisclaimerAcknowledged(storage, 'v2')).toBe(false);
  });

  it('handles unavailable or throwing storage safely without crashing', () => {
    expect(isDisclaimerAcknowledged(null, 'v1')).toBe(false);
    expect(acknowledgeDisclaimer(undefined, 'v1')).toBe(false);

    const throwingStorage = {
      getItem: () => {
        throw new Error('Quota/Security error');
      },
      setItem: () => {
        throw new Error('Quota/Security error');
      },
    };
    expect(isDisclaimerAcknowledged(throwingStorage, 'v1')).toBe(false);
    expect(acknowledgeDisclaimer(throwingStorage, 'v1')).toBe(false);
  });
});
