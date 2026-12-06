import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;

export interface OAuthTokenEnvelope {
  access_token: string;
  refresh_token?: string;
  page_access_token?: string;
  token_type?: string;
  expires_at?: string;
  extra?: Record<string, unknown>;
}

function getEncryptionKey(): Buffer {
  const raw = process.env.SOCIAL_TOKEN_ENCRYPTION_KEY?.trim();
  if (!raw || raw.length < 16) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'SOCIAL_TOKEN_ENCRYPTION_KEY (32+ chars / 64 hex chars) must be configured in production.'
      );
    }
    return crypto
      .createHash('sha256')
      .update('aurium-dev-only-social-token-encryption-key')
      .digest();
  }
  if (/^[0-9a-fA-F]{64}$/.test(raw)) {
    return Buffer.from(raw, 'hex');
  }
  return crypto.createHash('sha256').update(raw, 'utf8').digest();
}

/**
 * Encrypts plaintext with AES-256-GCM and returns `v1:<ivHex>:<authTagHex>:<ciphertextHex>`.
 */
export function encryptSecret(plaintext: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

/**
 * Decrypts a `v1:<ivHex>:<authTagHex>:<ciphertextHex>` AES-256-GCM payload.
 */
export function decryptSecret(payload: string): string {
  const parts = payload.split(':');
  if (parts.length !== 4 || parts[0] !== 'v1') {
    throw new Error('Invalid encrypted secret format.');
  }
  const [, ivHex, tagHex, dataHex] = parts;
  const key = getEncryptionKey();
  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    key,
    Buffer.from(ivHex, 'hex')
  );
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, 'hex')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}

export function encryptTokenEnvelope(envelope: OAuthTokenEnvelope): string {
  return encryptSecret(JSON.stringify(envelope));
}

export function decryptTokenEnvelope(
  encrypted: string
): OAuthTokenEnvelope | null {
  try {
    return JSON.parse(decryptSecret(encrypted)) as OAuthTokenEnvelope;
  } catch {
    return null;
  }
}

export function sha256Hex(input: string | Buffer): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}
