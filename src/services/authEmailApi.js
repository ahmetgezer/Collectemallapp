import { Env } from '../config/env';
import logger from '../utils/logger';

const REQUEST_TIMEOUT_MS = 12_000;

function getBaseUrl() {
  return String(Env.AUTH_EMAIL_API_URL || '').trim().replace(/\/+$/, '');
}

function toLocale(value) {
  const input = String(value || '').trim().toLowerCase();
  if (input.startsWith('tr')) return 'tr';
  return 'en';
}

function mapErrorMessage(error, fallback = 'Auth email request failed') {
  if (!error) return fallback;
  if (typeof error?.message === 'string' && error.message.trim()) return error.message.trim();
  return String(error);
}

function buildHeaders(extra = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...extra,
  };
  const apiKey = String(Env.AUTH_EMAIL_API_KEY || '').trim();
  if (apiKey) headers['x-auth-email-key'] = apiKey;
  return headers;
}

async function postJson(path, payload, { authToken } = {}) {
  const baseUrl = getBaseUrl();
  if (!baseUrl) {
    return { ok: false, disabled: true, status: 0, error: 'disabled' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const headers = buildHeaders(
      authToken ? { Authorization: `Bearer ${String(authToken).trim()}` } : undefined
    );
    const response = await fetch(`${baseUrl}${path}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload || {}),
      signal: controller.signal,
    });

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok || data?.ok !== true) {
      return {
        ok: false,
        status: response.status,
        error: String(data?.error || `HTTP ${response.status}`),
      };
    }
    return { ok: true, status: response.status, data };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      error: mapErrorMessage(error),
    };
  } finally {
    clearTimeout(timeout);
  }
}

export function isAuthEmailApiEnabled() {
  return !!getBaseUrl();
}

export async function sendVerificationEmailWithApi({ user, locale } = {}) {
  const resolvedLocale = toLocale(locale);
  if (!user?.getIdToken) return { ok: false, error: 'missing_user' };

  try {
    const idToken = await user.getIdToken(true);
    if (!idToken) return { ok: false, error: 'missing_token' };

    const result = await postJson(
      '/api/auth-email/send-verification',
      { locale: resolvedLocale },
      { authToken: idToken }
    );
    if (!result.ok && __DEV__) {
      logger.warn('Custom verification email request failed', {
        status: result.status,
        error: result.error,
      });
    }
    return result;
  } catch (error) {
    return {
      ok: false,
      error: mapErrorMessage(error),
    };
  }
}

export async function sendPasswordResetEmailWithApi({ email, locale } = {}) {
  const resolvedLocale = toLocale(locale);
  const normalizedEmail = String(email || '').trim();
  if (!normalizedEmail) return { ok: false, error: 'missing_email' };

  const result = await postJson('/api/auth-email/send-reset', {
    email: normalizedEmail,
    locale: resolvedLocale,
  });
  if (!result.ok && __DEV__) {
    logger.warn('Custom password reset email request failed', {
      status: result.status,
      error: result.error,
    });
  }
  return result;
}

export function resolveAuthEmailLocale(language) {
  return toLocale(language);
}
