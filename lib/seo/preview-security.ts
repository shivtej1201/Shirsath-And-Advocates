export function isSafeHttpsExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function serializeSafePreviewJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data, null, 2).replace(/</g, '\\u003c');
}
