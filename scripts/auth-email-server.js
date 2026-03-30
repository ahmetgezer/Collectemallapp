const crypto = require('crypto');
const fs = require('fs');
const http = require('http');
const path = require('path');
const dotenv = require('dotenv');
const admin = require('firebase-admin');
const nodemailer = require('nodemailer');

const ROOT_DIR = path.resolve(__dirname, '..');
dotenv.config({ path: path.resolve(ROOT_DIR, '.env') });

const HOST = process.env.AUTH_EMAIL_BIND || '127.0.0.1';
const PORT = Number(process.env.AUTH_EMAIL_PORT || 8790);
const BODY_LIMIT = Number(process.env.AUTH_EMAIL_BODY_LIMIT || 16 * 1024);
const SERVER_KEY = String(process.env.AUTH_EMAIL_SERVER_KEY || '').trim();
const APP_NAME = String(process.env.AUTH_EMAIL_APP_NAME || "Collect 'Em All").trim();
const ACTION_URL = String(process.env.AUTH_EMAIL_ACTION_URL || '').trim();

const RATE_LIMIT_WINDOW_MS = Math.max(
  10_000,
  Number(process.env.AUTH_EMAIL_RATE_LIMIT_WINDOW_MS || 60_000)
);
const RATE_LIMIT_MAX = Math.max(1, Number(process.env.AUTH_EMAIL_RATE_LIMIT_MAX || 4));

const SMTP_HOST = String(process.env.AUTH_EMAIL_SMTP_HOST || '').trim();
const SMTP_PORT = Number(process.env.AUTH_EMAIL_SMTP_PORT || 587);
const SMTP_SECURE =
  String(process.env.AUTH_EMAIL_SMTP_SECURE || '')
    .trim()
    .toLowerCase() === 'true' || SMTP_PORT === 465;
const SMTP_USER = String(process.env.AUTH_EMAIL_SMTP_USER || '').trim();
const SMTP_PASS = String(process.env.AUTH_EMAIL_SMTP_PASS || '').trim();
const SMTP_FROM_NAME = String(process.env.AUTH_EMAIL_FROM_NAME || APP_NAME).trim();
const SMTP_FROM_ADDRESS = String(process.env.AUTH_EMAIL_FROM_ADDRESS || '').trim();
const SMTP_REPLY_TO = String(process.env.AUTH_EMAIL_REPLY_TO || '').trim();

const rateBuckets = new Map();

function nowIso() {
  return new Date().toISOString();
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function parseJson(input) {
  try {
    return JSON.parse(input);
  } catch {
    return null;
  }
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a || ''));
  const right = Buffer.from(String(b || ''));
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

function getClientIp(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || '')
    .split(',')[0]
    .trim();
  if (forwarded) return forwarded;
  const remote = req.socket?.remoteAddress || '';
  return String(remote).trim() || 'unknown';
}

function normalizeLocale(value) {
  const input = String(value || '').trim().toLowerCase();
  if (input.startsWith('tr')) return 'tr';
  return 'en';
}

function isValidEmail(value) {
  const input = String(value || '').trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input);
}

function hashForLogs(value) {
  return crypto.createHash('sha256').update(String(value || '')).digest('hex').slice(0, 12);
}

function withRateLimit(bucketKey) {
  const now = Date.now();
  const entry = rateBuckets.get(bucketKey) || { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
  if (entry.resetAt <= now) {
    entry.count = 0;
    entry.resetAt = now + RATE_LIMIT_WINDOW_MS;
  }
  entry.count += 1;
  rateBuckets.set(bucketKey, entry);
  return entry.count <= RATE_LIMIT_MAX;
}

function pruneRateBuckets() {
  const now = Date.now();
  for (const [key, value] of rateBuckets.entries()) {
    if (!value || Number(value.resetAt || 0) <= now) {
      rateBuckets.delete(key);
    }
  }
}

function readBody(req, maxSize = BODY_LIMIT) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxSize) {
        reject(new Error('Body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function getLocaleBundle(locale) {
  const tr = {
    verifySubject: `${APP_NAME} e-posta dogrulama`,
    verifyTitle: 'E-postani dogrula',
    verifyBody:
      'Hesabini kullanmaya devam etmek icin asagidaki butona tiklayarak e-posta adresini dogrula.',
    verifyCta: 'E-postami dogrula',
    resetSubject: `${APP_NAME} sifre sifirlama`,
    resetTitle: 'Sifreni sifirla',
    resetBody:
      'Sifre sifirlama talebini sen yaptiysan asagidaki butona tiklayarak yeni sifre belirleyebilirsin.',
    resetCta: 'Sifremi sifirla',
    ignore:
      'Bu islemi sen baslatmadiysan bu e-postayi yok sayabilirsin. Hesabinda degisiklik yapilmaz.',
    footer: `${APP_NAME} destek ekibi`,
  };

  const en = {
    verifySubject: `${APP_NAME} email verification`,
    verifyTitle: 'Verify your email',
    verifyBody: 'Confirm your email address to continue using your account.',
    verifyCta: 'Verify email',
    resetSubject: `${APP_NAME} password reset`,
    resetTitle: 'Reset your password',
    resetBody:
      'If you requested a password reset, click the button below to choose a new password.',
    resetCta: 'Reset password',
    ignore:
      'If you did not request this action, you can safely ignore this email. No changes were made.',
    footer: `${APP_NAME} support team`,
  };

  return locale === 'tr' ? tr : en;
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderHtmlTemplate({ title, body, ctaText, ctaUrl, ignoreText, footer }) {
  const safeTitle = escapeHtml(title);
  const safeBody = escapeHtml(body);
  const safeCta = escapeHtml(ctaText);
  const safeIgnore = escapeHtml(ignoreText);
  const safeFooter = escapeHtml(footer);
  const safeUrl = String(ctaUrl || '');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${safeTitle}</title>
  </head>
  <body style="margin:0;padding:0;background:#f6f7fb;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border-radius:14px;padding:24px;border:1px solid #e6e8f0;">
            <tr><td style="font-size:24px;line-height:32px;font-weight:700;color:#111827;padding-bottom:12px;">${safeTitle}</td></tr>
            <tr><td style="font-size:16px;line-height:24px;color:#374151;padding-bottom:20px;">${safeBody}</td></tr>
            <tr>
              <td style="padding-bottom:20px;">
                <a href="${safeUrl}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:10px;">${safeCta}</a>
              </td>
            </tr>
            <tr><td style="font-size:13px;line-height:20px;color:#6b7280;padding-bottom:18px;">${safeIgnore}</td></tr>
            <tr><td style="font-size:12px;line-height:18px;color:#9ca3af;">${safeFooter}</td></tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function renderTextTemplate({ title, body, ctaText, ctaUrl, ignoreText, footer }) {
  return `${title}

${body}

${ctaText}: ${ctaUrl}

${ignoreText}

${footer}`;
}

function buildActionCodeSettings(locale, flow) {
  if (!ACTION_URL) {
    throw new Error('AUTH_EMAIL_ACTION_URL is required');
  }
  const url = new URL(ACTION_URL);
  url.searchParams.set('lang', locale);
  url.searchParams.set('flow', flow);

  return {
    url: url.toString(),
    handleCodeInApp: false,
  };
}

function buildCustomActionLink(rawFirebaseLink, locale, fallbackMode) {
  const firebaseUrl = new URL(rawFirebaseLink);
  const mode = String(firebaseUrl.searchParams.get('mode') || fallbackMode || '').trim();
  const oobCode = String(firebaseUrl.searchParams.get('oobCode') || '').trim();
  const apiKey = String(firebaseUrl.searchParams.get('apiKey') || '').trim();
  const continueUrl = String(firebaseUrl.searchParams.get('continueUrl') || '').trim();

  const customUrl = new URL(ACTION_URL);
  if (mode) customUrl.searchParams.set('mode', mode);
  if (oobCode) customUrl.searchParams.set('oobCode', oobCode);
  if (apiKey) customUrl.searchParams.set('apiKey', apiKey);
  if (continueUrl) customUrl.searchParams.set('continueUrl', continueUrl);
  customUrl.searchParams.set('lang', normalizeLocale(locale));
  return customUrl.toString();
}

function getServiceAccountFromEnv() {
  const raw = String(process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '').trim();
  if (!raw) return null;

  if (raw.startsWith('{')) {
    const parsed = parseJson(raw);
    if (parsed && typeof parsed === 'object') return parsed;
    throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON JSON parse failed');
  }

  const filePath = path.isAbsolute(raw) ? raw : path.resolve(ROOT_DIR, raw);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Service account file not found: ${filePath}`);
  }
  const fileRaw = fs.readFileSync(filePath, 'utf8');
  const parsed = parseJson(fileRaw);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error(`Service account file JSON parse failed: ${filePath}`);
  }
  return parsed;
}

function ensureFirebaseAdminInitialized() {
  if (admin.apps.length > 0) return;

  const serviceAccount = getServiceAccountFromEnv();
  if (serviceAccount) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    return;
  }

  admin.initializeApp();
}

function ensureSmtpConfig() {
  if (!SMTP_HOST) throw new Error('AUTH_EMAIL_SMTP_HOST is required');
  if (!SMTP_USER) throw new Error('AUTH_EMAIL_SMTP_USER is required');
  if (!SMTP_PASS) throw new Error('AUTH_EMAIL_SMTP_PASS is required');
  if (!SMTP_FROM_ADDRESS) throw new Error('AUTH_EMAIL_FROM_ADDRESS is required');
  if (!ACTION_URL) throw new Error('AUTH_EMAIL_ACTION_URL is required');
}

function createTransporter() {
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_SECURE,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
}

function verifyServerKey(req) {
  if (!SERVER_KEY) return true;
  const provided = String(req.headers['x-auth-email-key'] || '').trim();
  return safeEqual(provided, SERVER_KEY);
}

async function sendVerificationEmail({ transporter, toEmail, locale }) {
  const dict = getLocaleBundle(locale);
  const actionSettings = buildActionCodeSettings(locale, 'verify-email');
  const firebaseLink = await admin.auth().generateEmailVerificationLink(toEmail, actionSettings);
  const link = buildCustomActionLink(firebaseLink, locale, 'verifyEmail');

  const html = renderHtmlTemplate({
    title: dict.verifyTitle,
    body: dict.verifyBody,
    ctaText: dict.verifyCta,
    ctaUrl: link,
    ignoreText: dict.ignore,
    footer: dict.footer,
  });
  const text = renderTextTemplate({
    title: dict.verifyTitle,
    body: dict.verifyBody,
    ctaText: dict.verifyCta,
    ctaUrl: link,
    ignoreText: dict.ignore,
    footer: dict.footer,
  });

  await transporter.sendMail({
    from: `"${SMTP_FROM_NAME.replace(/"/g, '')}" <${SMTP_FROM_ADDRESS}>`,
    to: toEmail,
    replyTo: SMTP_REPLY_TO || undefined,
    subject: dict.verifySubject,
    html,
    text,
  });
}

async function sendResetEmail({ transporter, toEmail, locale }) {
  const dict = getLocaleBundle(locale);
  const actionSettings = buildActionCodeSettings(locale, 'reset-password');
  const firebaseLink = await admin.auth().generatePasswordResetLink(toEmail, actionSettings);
  const link = buildCustomActionLink(firebaseLink, locale, 'resetPassword');

  const html = renderHtmlTemplate({
    title: dict.resetTitle,
    body: dict.resetBody,
    ctaText: dict.resetCta,
    ctaUrl: link,
    ignoreText: dict.ignore,
    footer: dict.footer,
  });
  const text = renderTextTemplate({
    title: dict.resetTitle,
    body: dict.resetBody,
    ctaText: dict.resetCta,
    ctaUrl: link,
    ignoreText: dict.ignore,
    footer: dict.footer,
  });

  await transporter.sendMail({
    from: `"${SMTP_FROM_NAME.replace(/"/g, '')}" <${SMTP_FROM_ADDRESS}>`,
    to: toEmail,
    replyTo: SMTP_REPLY_TO || undefined,
    subject: dict.resetSubject,
    html,
    text,
  });
}

async function handleSendVerification(req, res, transporter) {
  if (!verifyServerKey(req)) {
    return sendJson(res, 401, { ok: false, error: 'Unauthorized' });
  }

  const authHeader = String(req.headers.authorization || '').trim();
  if (!authHeader.startsWith('Bearer ')) {
    return sendJson(res, 401, { ok: false, error: 'Missing bearer token' });
  }

  let decoded;
  try {
    const idToken = authHeader.slice(7).trim();
    decoded = await admin.auth().verifyIdToken(idToken, true);
  } catch {
    return sendJson(res, 401, { ok: false, error: 'Invalid token' });
  }

  const email = String(decoded?.email || '').trim();
  if (!isValidEmail(email)) {
    return sendJson(res, 400, { ok: false, error: 'No valid email on token' });
  }

  const ip = getClientIp(req);
  const limiterKey = `verify:${decoded.uid || 'anon'}:${ip}`;
  if (!withRateLimit(limiterKey)) {
    return sendJson(res, 429, { ok: false, error: 'Too many requests' });
  }

  const rawBody = await readBody(req).catch(() => '{}');
  const body = parseJson(rawBody) || {};
  const locale = normalizeLocale(body?.locale);

  try {
    await sendVerificationEmail({ transporter, toEmail: email, locale });
    return sendJson(res, 200, { ok: true });
  } catch (err) {
    console.error('[auth-email] send-verification failed', {
      at: nowIso(),
      uid: decoded?.uid || null,
      emailHash: hashForLogs(email),
      message: err?.message || String(err),
    });
    return sendJson(res, 500, { ok: false, error: 'Verification email send failed' });
  }
}

async function handleSendReset(req, res, transporter) {
  if (!verifyServerKey(req)) {
    return sendJson(res, 401, { ok: false, error: 'Unauthorized' });
  }

  const ip = getClientIp(req);
  if (!withRateLimit(`reset:${ip}`)) {
    return sendJson(res, 429, { ok: true });
  }

  const rawBody = await readBody(req).catch(() => '{}');
  const body = parseJson(rawBody) || {};
  const email = String(body?.email || '').trim();
  const locale = normalizeLocale(body?.locale);

  // Never reveal whether a user exists.
  if (!isValidEmail(email)) {
    return sendJson(res, 200, { ok: true });
  }

  try {
    await sendResetEmail({ transporter, toEmail: email, locale });
  } catch (err) {
    console.error('[auth-email] send-reset failed', {
      at: nowIso(),
      emailHash: hashForLogs(email),
      message: err?.message || String(err),
    });
  }

  return sendJson(res, 200, { ok: true });
}

async function handleRequest(req, res, transporter) {
  const url = new URL(req.url || '/', 'http://localhost');

  if (req.method === 'GET' && url.pathname === '/api/health') {
    return sendJson(res, 200, {
      ok: true,
      service: 'auth-email-server',
      now: nowIso(),
      appName: APP_NAME,
      actionUrl: ACTION_URL,
      rateLimitWindowMs: RATE_LIMIT_WINDOW_MS,
      rateLimitMax: RATE_LIMIT_MAX,
    });
  }

  if (req.method === 'POST' && url.pathname === '/api/auth-email/send-verification') {
    return handleSendVerification(req, res, transporter);
  }

  if (req.method === 'POST' && url.pathname === '/api/auth-email/send-reset') {
    return handleSendReset(req, res, transporter);
  }

  return sendJson(res, 404, { ok: false, error: 'Not found' });
}

async function main() {
  ensureSmtpConfig();
  ensureFirebaseAdminInitialized();

  const transporter = createTransporter();
  await transporter.verify();

  setInterval(pruneRateBuckets, RATE_LIMIT_WINDOW_MS).unref();

  const server = http.createServer((req, res) => {
    handleRequest(req, res, transporter).catch((err) => {
      console.error('[auth-email] unhandled request error', err);
      sendJson(res, 500, { ok: false, error: 'Internal server error' });
    });
  });

  server.listen(PORT, HOST, () => {
    console.log('[auth-email] server started');
    console.log(`[auth-email] url: http://${HOST}:${PORT}`);
    console.log(`[auth-email] action url: ${ACTION_URL}`);
    console.log(`[auth-email] secure smtp: ${SMTP_SECURE ? 'yes' : 'no'}`);
  });
}

main().catch((err) => {
  console.error('[auth-email] boot failed', err);
  process.exit(1);
});
