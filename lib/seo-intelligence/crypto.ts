import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

const ENVELOPE_PREFIX = 'v1';
const IV_LENGTH_BYTES = 12;
const KEY_LENGTH_BYTES = 32;

export class SeoCryptoConfigurationError extends Error {
  constructor(message = 'SEO_TOKEN_ENCRYPTION_KEY is not configured.') {
    super(message);
    this.name = 'SeoCryptoConfigurationError';
  }
}

export class SeoCryptoDecryptionError extends Error {
  constructor(message = 'Unable to decrypt stored provider credentials.') {
    super(message);
    this.name = 'SeoCryptoDecryptionError';
  }
}

function normalizeEncryptionKey(rawKey?: string): Buffer {
  const candidate = (rawKey ?? process.env.SEO_TOKEN_ENCRYPTION_KEY ?? '').trim();
  if (!candidate) {
    throw new SeoCryptoConfigurationError();
  }

  if (/^[0-9a-f]{64}$/i.test(candidate)) {
    return Buffer.from(candidate, 'hex');
  }

  try {
    const decoded = Buffer.from(candidate, 'base64');
    if (decoded.length === KEY_LENGTH_BYTES) {
      return decoded;
    }
  } catch {
    // Fall through to deterministic validation failure or explicit raw passphrase handling below
  }

  if (candidate.length >= 32) {
    return createHash('sha256').update(candidate, 'utf8').digest();
  }

  throw new SeoCryptoConfigurationError(
    'SEO_TOKEN_ENCRYPTION_KEY must be a 64-character hex string, a 32-byte base64 key, or a >=32-character secret.'
  );
}

export function isEncryptionConfigured(): boolean {
  try {
    normalizeEncryptionKey();
    return true;
  } catch {
    return false;
  }
}

export function encryptCredentialPayload(
  payload: unknown,
  options?: { key?: string; keyVersion?: string; aad?: string }
): string {
  const key = normalizeEncryptionKey(options?.key);
  const keyVersion = options?.keyVersion?.trim() || ENVELOPE_PREFIX;
  if (!/^v\d+$/.test(keyVersion)) {
    throw new Error('Invalid key version identifier.');
  }

  const iv = randomBytes(IV_LENGTH_BYTES);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  if (options?.aad) {
    cipher.setAAD(Buffer.from(options.aad, 'utf8'));
  }

  const plaintext = JSON.stringify(payload);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return [
    keyVersion,
    iv.toString('base64url'),
    authTag.toString('base64url'),
    encrypted.toString('base64url'),
  ].join(':');
}

export function decryptCredentialPayload<T = Record<string, unknown>>(
  envelope: string,
  options?: { key?: string; aad?: string }
): { keyVersion: string; data: T } {
  const parts = envelope.split(':');
  if (parts.length !== 4) {
    throw new SeoCryptoDecryptionError('Malformed encrypted credential envelope.');
  }

  const [keyVersion, ivB64, tagB64, cipherB64] = parts;
  if (!/^v\d+$/.test(keyVersion)) {
    throw new SeoCryptoDecryptionError('Unsupported credential key version.');
  }

  const key = normalizeEncryptionKey(options?.key);

  try {
    const iv = Buffer.from(ivB64, 'base64url');
    const authTag = Buffer.from(tagB64, 'base64url');
    const ciphertext = Buffer.from(cipherB64, 'base64url');

    if (iv.length !== IV_LENGTH_BYTES || authTag.length !== 16) {
      throw new SeoCryptoDecryptionError('Invalid IV or authentication tag length.');
    }

    const decipher = createDecipheriv('aes-256-gcm', key, iv);
    if (options?.aad) {
      decipher.setAAD(Buffer.from(options.aad, 'utf8'));
    }
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString(
      'utf8'
    );
    return {
      keyVersion,
      data: JSON.parse(decrypted) as T,
    };
  } catch (err) {
    if (err instanceof SeoCryptoDecryptionError) {
      throw err;
    }
    throw new SeoCryptoDecryptionError();
  }
}
