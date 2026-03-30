const crypto = require('crypto');
const fs = require('fs');
const fsp = require('fs/promises');
const http = require('http');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.resolve(ROOT_DIR, process.env.ADS_CONFIG_PATH || 'ads/ads.json');
const HISTORY_DIR = path.resolve(ROOT_DIR, process.env.ADS_HISTORY_DIR || 'ads/history');
const ADS_FILES_ROOT = path.resolve(ROOT_DIR, process.env.ADS_FILES_ROOT || 'ads');
const ADS_PUBLIC_BASE_URL = String(
  process.env.ADS_PUBLIC_BASE_URL || 'https://collectemallapp.com/ads'
).replace(/\/+$/, '');
const PANEL_PATH = path.resolve(__dirname, 'ads-admin', 'index.html');
const HOST = process.env.ADS_ADMIN_BIND || '127.0.0.1';
const PORT = Number(process.env.ADS_ADMIN_PORT || 8787);
const ADMIN_USER = process.env.ADS_ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADS_ADMIN_PASS || '';
const BODY_LIMIT = 1024 * 1024;
const IMAGE_BODY_LIMIT = 10 * 1024 * 1024;
const ALLOWED_IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const ALLOWED_IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/webp']);
const ALLOWED_UPLOAD_DIRS = new Set(['news_ads', 'library_ads', 'recommendation_ads']);

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function sendText(res, status, text, contentType = 'text/plain; charset=utf-8') {
  res.writeHead(status, {
    'Content-Type': contentType,
    'Content-Length': Buffer.byteLength(text),
    'Cache-Control': 'no-store',
  });
  res.end(text);
}

function unauthorized(res) {
  res.writeHead(401, {
    'WWW-Authenticate': 'Basic realm="Collect Em All Ads Admin"',
    'Cache-Control': 'no-store',
  });
  res.end('Authentication required');
}

function timingSafeEqual(a, b) {
  const aBuf = Buffer.from(String(a));
  const bBuf = Buffer.from(String(b));
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

function isAuthorized(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Basic ')) return false;

  const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
  const splitAt = decoded.indexOf(':');
  if (splitAt <= -1) return false;
  const user = decoded.slice(0, splitAt);
  const pass = decoded.slice(splitAt + 1);
  return timingSafeEqual(user, ADMIN_USER) && timingSafeEqual(pass, ADMIN_PASS);
}

function getAuthUser(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Basic ')) return 'unknown';
  const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
  const splitAt = decoded.indexOf(':');
  if (splitAt <= -1) return 'unknown';
  return decoded.slice(0, splitAt) || 'unknown';
}

async function readBody(req) {
  return readBodyWithLimit(req, BODY_LIMIT);
}

async function readBodyWithLimit(req, maxSize) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxSize) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function parseJsonOrNull(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

async function ensurePaths() {
  await fsp.mkdir(path.dirname(CONFIG_PATH), { recursive: true });
  await fsp.mkdir(HISTORY_DIR, { recursive: true });
  await fsp.mkdir(ADS_FILES_ROOT, { recursive: true });
}

async function readConfig() {
  const raw = await fsp.readFile(CONFIG_PATH, 'utf8');
  const parsed = parseJsonOrNull(raw);
  if (!isPlainObject(parsed)) throw new Error('ads/ads.json is not a valid JSON object');
  return parsed;
}

async function readConfigWithMeta() {
  const [config, stat] = await Promise.all([readConfig(), fsp.stat(CONFIG_PATH)]);
  return {
    config,
    mtime: stat.mtime.toISOString(),
    version: config.version ?? null,
  };
}

async function writeConfig(config) {
  await fsp.writeFile(CONFIG_PATH, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
}

function nowStamp() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

function nextVersion(currentVersion) {
  if (typeof currentVersion === 'number' && Number.isFinite(currentVersion)) {
    return currentVersion + 1;
  }
  if (typeof currentVersion === 'string') {
    if (/^\d+\.\d+\.\d+$/.test(currentVersion)) {
      const [major, minor, patch] = currentVersion.split('.').map(Number);
      return `${major}.${minor}.${patch + 1}`;
    }
    if (/^\d+(\.\d+)?$/.test(currentVersion)) {
      return String(Number(currentVersion) + 1);
    }
  }
  return String(Date.now());
}

async function createSnapshot({ action, note, actor, config }) {
  const snapshot = {
    meta: {
      action,
      note: note || '',
      actor: actor || 'unknown',
      createdAt: new Date().toISOString(),
    },
    config,
  };

  const file = `${nowStamp()}-${action}.json`;
  const fullPath = path.join(HISTORY_DIR, file);
  await fsp.writeFile(fullPath, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
  return file;
}

async function listHistory(limit = 30) {
  const files = await fsp.readdir(HISTORY_DIR, { withFileTypes: true });
  const names = files
    .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
    .map((entry) => entry.name)
    .sort((a, b) => (a < b ? 1 : -1))
    .slice(0, limit);

  const rows = [];
  for (const file of names) {
    const fullPath = path.join(HISTORY_DIR, file);
    try {
      const raw = await fsp.readFile(fullPath, 'utf8');
      const parsed = parseJsonOrNull(raw);
      const meta = parsed?.meta || {};
      const version = parsed?.config?.version ?? null;
      rows.push({
        file,
        action: meta.action || 'unknown',
        actor: meta.actor || 'unknown',
        note: meta.note || '',
        createdAt: meta.createdAt || '',
        version,
      });
    } catch {
      rows.push({
        file,
        action: 'invalid',
        actor: 'unknown',
        note: 'Snapshot parse failed',
        createdAt: '',
        version: null,
      });
    }
  }
  return rows;
}

function safeHistoryFilename(input) {
  if (typeof input !== 'string') return null;
  const base = path.basename(input);
  if (!base.endsWith('.json')) return null;
  if (base.includes('..') || base.includes('/') || base.includes('\\')) return null;
  return base;
}

function sanitizeFileName(input) {
  if (typeof input !== 'string') return null;
  const cleaned = input
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!cleaned) return null;
  return cleaned;
}

function normalizeUploadDir(input) {
  if (typeof input !== 'string') return null;
  const folder = input.trim().toLowerCase().replace(/\\/g, '/');
  if (!ALLOWED_UPLOAD_DIRS.has(folder)) return null;
  return folder;
}

function parseImageDataUrl(dataUrl) {
  if (typeof dataUrl !== 'string') return null;
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/s);
  if (!match) return null;
  const mime = String(match[1] || '').toLowerCase();
  const base64 = match[2] || '';
  if (!ALLOWED_IMAGE_MIME.has(mime)) return null;
  let buffer;
  try {
    buffer = Buffer.from(base64, 'base64');
  } catch {
    return null;
  }
  if (!buffer || !buffer.length) return null;
  return { mime, buffer };
}

function extensionForMime(mime) {
  if (mime === 'image/png') return '.png';
  if (mime === 'image/jpeg') return '.jpg';
  if (mime === 'image/webp') return '.webp';
  return '';
}

async function handleApi(req, res, urlObj) {
  if (urlObj.pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, {
      ok: true,
      service: 'ads-admin',
      configPath: CONFIG_PATH,
      historyPath: HISTORY_DIR,
      adsFilesRoot: ADS_FILES_ROOT,
      adsPublicBaseUrl: ADS_PUBLIC_BASE_URL,
      uploadFolders: Array.from(ALLOWED_UPLOAD_DIRS),
      now: new Date().toISOString(),
    });
  }

  if (urlObj.pathname === '/api/config' && req.method === 'GET') {
    try {
      const payload = await readConfigWithMeta();
      return sendJson(res, 200, { ok: true, ...payload });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (urlObj.pathname === '/api/config' && req.method === 'PUT') {
    try {
      const raw = await readBody(req);
      const parsed = parseJsonOrNull(raw);
      if (!isPlainObject(parsed)) {
        return sendJson(res, 400, { ok: false, error: 'Body must be a JSON object' });
      }

      const actor = getAuthUser(req);
      const current = await readConfig();
      const snapshot = await createSnapshot({
        action: 'save',
        note: 'Manual save',
        actor,
        config: current,
      });

      await writeConfig(parsed);
      const result = await readConfigWithMeta();
      return sendJson(res, 200, { ok: true, snapshot, ...result });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (urlObj.pathname === '/api/upload-image' && req.method === 'POST') {
    try {
      const raw = await readBodyWithLimit(req, IMAGE_BODY_LIMIT);
      const body = parseJsonOrNull(raw || '{}');
      if (!isPlainObject(body)) {
        return sendJson(res, 400, { ok: false, error: 'Body must be a JSON object' });
      }

      const folder = normalizeUploadDir(body.folder);
      if (!folder) {
        return sendJson(res, 400, {
          ok: false,
          error: `Invalid folder. Allowed: ${Array.from(ALLOWED_UPLOAD_DIRS).join(', ')}`,
        });
      }

      const parsedImage = parseImageDataUrl(body.dataUrl);
      if (!parsedImage) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Invalid image data. Allowed: PNG, JPG, WEBP',
        });
      }

      const maybeName = sanitizeFileName(body.fileName || '');
      const ext = path.extname(maybeName || '').toLowerCase();
      const inferredExt = extensionForMime(parsedImage.mime);
      let finalFileName = maybeName;
      if (!finalFileName) {
        finalFileName = `ad-${Date.now()}${inferredExt || '.png'}`;
      } else if (!ext) {
        finalFileName = `${finalFileName}${inferredExt || '.png'}`;
      } else if (!ALLOWED_IMAGE_EXT.has(ext)) {
        return sendJson(res, 400, {
          ok: false,
          error: `Invalid extension "${ext}". Allowed: ${Array.from(ALLOWED_IMAGE_EXT).join(', ')}`,
        });
      }

      const targetDir = path.resolve(ADS_FILES_ROOT, folder);
      const rootWithSep = `${ADS_FILES_ROOT}${path.sep}`;
      if (targetDir !== ADS_FILES_ROOT && !targetDir.startsWith(rootWithSep)) {
        return sendJson(res, 400, { ok: false, error: 'Invalid upload path' });
      }

      await fsp.mkdir(targetDir, { recursive: true });
      const targetPath = path.resolve(targetDir, finalFileName);
      if (!targetPath.startsWith(rootWithSep)) {
        return sendJson(res, 400, { ok: false, error: 'Invalid target file path' });
      }

      await fsp.writeFile(targetPath, parsedImage.buffer);
      const relativePath = `${folder}/${finalFileName}`;
      const publicUrl = `${ADS_PUBLIC_BASE_URL}/${relativePath}`;

      return sendJson(res, 200, {
        ok: true,
        folder,
        fileName: finalFileName,
        mime: parsedImage.mime,
        sizeBytes: parsedImage.buffer.length,
        relativePath,
        publicUrl,
      });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (urlObj.pathname === '/api/publish' && req.method === 'POST') {
    try {
      const raw = await readBody(req);
      const body = raw ? parseJsonOrNull(raw) : {};
      if (body && !isPlainObject(body)) {
        return sendJson(res, 400, { ok: false, error: 'Body must be a JSON object' });
      }

      const actor = getAuthUser(req);
      const current = await readConfig();
      const beforeSnapshot = await createSnapshot({
        action: 'publish-before',
        note: body?.note || '',
        actor,
        config: current,
      });

      const published = { ...current };
      published.version =
        body?.version !== undefined && body?.version !== null && String(body.version).trim() !== ''
          ? body.version
          : nextVersion(current.version);
      published.updatedAt = new Date().toISOString();
      if (typeof body?.note === 'string' && body.note.trim()) {
        published.lastPublishNote = body.note.trim();
      }

      await writeConfig(published);
      const afterSnapshot = await createSnapshot({
        action: 'publish-after',
        note: body?.note || '',
        actor,
        config: published,
      });
      const result = await readConfigWithMeta();
      return sendJson(res, 200, { ok: true, beforeSnapshot, afterSnapshot, ...result });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (urlObj.pathname === '/api/history' && req.method === 'GET') {
    try {
      const rows = await listHistory(40);
      return sendJson(res, 200, { ok: true, items: rows });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (urlObj.pathname === '/api/rollback' && req.method === 'POST') {
    try {
      const raw = await readBody(req);
      const body = parseJsonOrNull(raw || '{}');
      if (!isPlainObject(body)) {
        return sendJson(res, 400, { ok: false, error: 'Body must be a JSON object' });
      }

      const file = safeHistoryFilename(body.file);
      if (!file) return sendJson(res, 400, { ok: false, error: 'Invalid history filename' });

      const fullPath = path.join(HISTORY_DIR, file);
      if (!fs.existsSync(fullPath)) {
        return sendJson(res, 404, { ok: false, error: 'Snapshot not found' });
      }

      const rawSnapshot = await fsp.readFile(fullPath, 'utf8');
      const parsed = parseJsonOrNull(rawSnapshot);
      const rollbackConfig = parsed?.config;
      if (!isPlainObject(rollbackConfig)) {
        return sendJson(res, 400, { ok: false, error: 'Snapshot has no valid config object' });
      }

      const actor = getAuthUser(req);
      const current = await readConfig();
      const beforeSnapshot = await createSnapshot({
        action: 'rollback-before',
        note: `to ${file}`,
        actor,
        config: current,
      });

      const restored = {
        ...rollbackConfig,
        updatedAt: new Date().toISOString(),
        rollbackFrom: file,
      };
      await writeConfig(restored);
      const afterSnapshot = await createSnapshot({
        action: 'rollback-after',
        note: `from ${file}`,
        actor,
        config: restored,
      });
      const result = await readConfigWithMeta();
      return sendJson(res, 200, { ok: true, beforeSnapshot, afterSnapshot, ...result });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  return sendJson(res, 404, { ok: false, error: 'Not found' });
}

async function handleRequest(req, res) {
  const urlObj = new URL(req.url || '/', 'http://localhost');

  if (!isAuthorized(req)) {
    return unauthorized(res);
  }

  if (urlObj.pathname.startsWith('/api/')) {
    return handleApi(req, res, urlObj);
  }

  if (urlObj.pathname === '/' || urlObj.pathname === '/index.html') {
    try {
      const html = await fsp.readFile(PANEL_PATH, 'utf8');
      return sendText(res, 200, html, 'text/html; charset=utf-8');
    } catch (err) {
      return sendText(res, 500, `Panel file not found: ${err.message}`);
    }
  }

  return sendText(res, 404, 'Not found');
}

async function main() {
  if (!ADMIN_PASS) {
    console.error('ADS_ADMIN_PASS is required. Example: ADS_ADMIN_PASS=yourStrongPassword');
    process.exit(1);
  }

  await ensurePaths();

  const server = http.createServer((req, res) => {
    handleRequest(req, res).catch((err) => {
      sendJson(res, 500, { ok: false, error: err.message });
    });
  });

  server.listen(PORT, HOST, () => {
    console.log('Ads Admin Panel running');
    console.log(`URL: http://${HOST}:${PORT}`);
    console.log(`Config: ${CONFIG_PATH}`);
    console.log(`History: ${HISTORY_DIR}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
