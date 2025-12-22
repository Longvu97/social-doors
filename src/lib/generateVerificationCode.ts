import crypto from 'crypto';

export function generateVerificationCode(length = 6): string {
  return Math.floor(
    Math.random() * Math.pow(10, length)
  )
    .toString()
    .padStart(length, '0');
}

export function hashCode(code: string): string {
  return crypto
    .createHash('sha256')
    .update(code)
    .digest('hex');
}
