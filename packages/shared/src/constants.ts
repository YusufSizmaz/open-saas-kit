export const API_KEY_PREFIX = 'osk_';

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

export const BCRYPT_COST_FACTOR = 12;

export const ACCESS_TOKEN_EXPIRY = '15m';
export const REFRESH_TOKEN_EXPIRY_DAYS = 7;

export const INVITATION_EXPIRY_DAYS = 7;

export const MAX_FAILED_LOGIN_ATTEMPTS = 20;

export const LOCKOUT_THRESHOLDS = [
  { attempts: 5, durationMs: 5 * 60 * 1000 },
  { attempts: 10, durationMs: 30 * 60 * 1000 },
  { attempts: 15, durationMs: 24 * 60 * 60 * 1000 },
] as const;

export const SOFT_DELETE_GRACE_PERIOD = {
  USER_DAYS: 30,
  ORG_DAYS: 90,
} as const;

export const PAGINATION_DEFAULTS = {
  LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

export const WEBHOOK_MAX_RETRIES = 5;
export const WEBHOOK_TIMEOUT_MS = 10_000;

export const BACKUP_CODES_COUNT = 10;
