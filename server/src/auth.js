import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

const INVITE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const DUMMY_SALT = '00112233445566778899aabbccddeeff';

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET || '';
  if (secret.length < 32) {
    throw new Error('JWT_SECRET environment variable must be set and at least 32 characters.');
  }
  return secret;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const parts = String(storedHash || '').split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex || expectedHex.length !== 128) return false;

  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const actualBuf = crypto.scryptSync(password, salt, 64);
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function verifyPasswordConstantTime(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string') {
    crypto.scryptSync(String(password || ''), DUMMY_SALT, 64);
    return false;
  }
  return verifyPassword(password, storedHash);
}

export function safeEqualStrings(a, b) {
  const ha = crypto.createHash('sha256').update(String(a || '')).digest();
  const hb = crypto.createHash('sha256').update(String(b || '')).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function normalizeInviteCode(raw) {
  return String(raw || '')
    .trim()
    .replace(/[\s-]+/g, '')
    .toUpperCase();
}

export function hashInviteCode(raw) {
  return crypto.createHash('sha256').update(normalizeInviteCode(raw)).digest('hex');
}

export function generateInviteCode() {
  const pick = (len) => {
    let out = '';
    for (let i = 0; i < len; i += 1) {
      out += INVITE_ALPHABET[crypto.randomInt(0, INVITE_ALPHABET.length)];
    }
    return out;
  };
  return `MILO-${pick(4)}-${pick(4)}-${pick(4)}`;
}

export function maskInviteCode(code) {
  const clean = normalizeInviteCode(code);
  if (clean.length < 8) return 'MILO-••••';
  const body = clean.startsWith('MILO') ? clean.slice(4) : clean;
  if (body.length < 6) return `MILO-${body.slice(0, 2)}••••`;
  return `MILO-${body.slice(0, 2)}••-••••-••${body.slice(-2)}`;
}

export function signAuthToken(userId, username) {
  return jwt.sign({ sub: String(userId), usr: username }, getJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: '14d',
  });
}

export function verifyAuthToken(token) {
  const payload = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
  const userId = Number(payload.sub);
  const username = typeof payload.usr === 'string' ? payload.usr.trim() : '';
  if (!Number.isInteger(userId) || userId <= 0 || !username) {
    throw new Error('Malformed session claims');
  }
  return { userId, username };
}
