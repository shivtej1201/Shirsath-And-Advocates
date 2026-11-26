export const DISCLAIMER_ACCEPTED_VALUE = 'accepted';

export function getDisclaimerStorageKey(version: string): string {
  return `shirsath_disclaimer_ack_${version}`;
}

export function isDisclaimerAcknowledged(
  storage: Pick<Storage, 'getItem'> | null | undefined,
  version: string
): boolean {
  if (!storage) {
    return false;
  }
  try {
    return storage.getItem(getDisclaimerStorageKey(version)) === DISCLAIMER_ACCEPTED_VALUE;
  } catch {
    return false;
  }
}

export function acknowledgeDisclaimer(
  storage: Pick<Storage, 'setItem'> | null | undefined,
  version: string
): boolean {
  if (!storage) {
    return false;
  }
  try {
    storage.setItem(getDisclaimerStorageKey(version), DISCLAIMER_ACCEPTED_VALUE);
    return true;
  } catch {
    return false;
  }
}
