import crypto from 'crypto';

/**
 * Super Admin creates Admin
 * password = randomBytes(8).toString("hex") // e.g. "a3f9bc12"
 */
export function generateSuperAdminTempPassword(): string {
  return crypto.randomBytes(4).toString('hex'); // 4 bytes = 8 hex chars
}

/**
 * Admin creates Teacher / Student / Parent / Receptionist
 * password = firstName.toLowerCase() + "@" + randomDigits(4)
 * e.g. "rahul@4821"
 */
export function generateAdminUserTempPassword(name: string): string {
  const firstName = name.split(' ')[0].toLowerCase().replace(/[^a-z]/g, '');
  const digits = Math.floor(1000 + Math.random() * 9000).toString(); // Always 4 digits
  return `${firstName}@${digits}`;
}
