import * as WebBrowser from 'expo-web-browser';
import { AuthRequest, ResponseType, makeRedirectUri, getDefaultReturnUrl } from 'expo-auth-session';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import appJson from '../../app.json';
import React from 'react';
import { googleWebClientId } from '../firebase/config';
import i18n from '../i18n';
import { alertImportant } from '../utils/alertStrategy';
import { storage } from '../utils/storage';

WebBrowser.maybeCompleteAuthSession();

const TOKEN_KEY = 'drive.oauth.token';
const EXPIRES_KEY = 'drive.oauth.expiresAt';
const FILE_ID_KEY = 'drive.backup.fileId';
const DEFAULT_FILENAME = 'CollectEmAll_Backup.json';

function isExpoGo() {
  return (
    Constants?.executionEnvironment === ExecutionEnvironment.StoreClient ||
    Constants?.appOwnership === 'expo'
  );
}

function getRedirectUri() {
  const owner = (appJson && appJson.expo && appJson.expo.owner) || null;
  const slug = (appJson && appJson.expo && appJson.expo.slug) || null;
  const proxyUri = owner && slug ? `https://auth.expo.io/@${owner}/${slug}` : null;

  const scheme = (appJson && appJson.expo && appJson.expo.scheme) || undefined;
  const nativeRedirectUri = makeRedirectUri({ scheme });

  const shouldUseProxy = isExpoGo() && Boolean(proxyUri);
  return {
    redirectUri: shouldUseProxy ? proxyUri : nativeRedirectUri,
    proxyUri,
    shouldUseProxy,
    nativeRedirectUri,
  };
}

async function openAuthSession(req, { shouldUseProxy, proxyUri, redirectUri }) {
  const discovery = {
    authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  };

  const authUrl = await req.makeAuthUrlAsync(discovery);
  const returnUrl = shouldUseProxy ? getDefaultReturnUrl() : redirectUri;
  const startUrl = shouldUseProxy
    ? `${proxyUri}/start?${new URLSearchParams({ authUrl, returnUrl }).toString()}`
    : authUrl;

  return WebBrowser.openAuthSessionAsync(startUrl, returnUrl, {
    // Avoid leaving a separate Chrome Custom Tab task in Android recents.
    showInRecents: false,
    createTask: false,
  });
}

function toExpiresAt(expiresInSec) {
  const sec = Number(expiresInSec || 0);
  const safe = Number.isFinite(sec) ? sec : 0;
  return Date.now() + Math.max(0, safe - 30) * 1000;
}

async function fetchJson(url, token, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(text || `HTTP ${res.status}`);
  }
  return text ? JSON.parse(text) : {};
}

export function useGoogleDriveBackup() {
  const [accessToken, setAccessToken] = React.useState(null);
  const [expiresAt, setExpiresAt] = React.useState(0);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      const token = await storage.get(TOKEN_KEY, null);
      const exp = await storage.get(EXPIRES_KEY, 0);
      setAccessToken(token);
      setExpiresAt(Number(exp || 0));
    })();
  }, []);

  const isConnected = !!accessToken && Number(expiresAt || 0) > Date.now();

  const saveToken = React.useCallback(async (token, exp) => {
    setAccessToken(token);
    setExpiresAt(exp);
    await storage.set(TOKEN_KEY, token);
    await storage.set(EXPIRES_KEY, exp);
  }, []);

  const clearToken = React.useCallback(async () => {
    setAccessToken(null);
    setExpiresAt(0);
    await storage.set(TOKEN_KEY, null);
    await storage.set(EXPIRES_KEY, 0);
  }, []);

  const connect = React.useCallback(async () => {
    if (!googleWebClientId) {
      alertImportant(i18n.t('drive.title'), i18n.t('drive.error.missingWebClientId'));
      return null;
    }

    const { redirectUri, proxyUri, shouldUseProxy, nativeRedirectUri } = getRedirectUri();
    try {
      console.log('Drive OAuth', {
        clientId: googleWebClientId,
        redirectUri,
        proxyUri,
        nativeRedirectUri,
        shouldUseProxy,
      });
    } catch {}

    const req = new AuthRequest({
      clientId: googleWebClientId,
      redirectUri,
      responseType: ResponseType.Token,
      usePKCE: false,
      scopes: ['https://www.googleapis.com/auth/drive.file'],
      extraParams: { prompt: 'consent' },
    });

    const res = await openAuthSession(req, { shouldUseProxy, proxyUri, redirectUri });
    if (res.type !== 'success') return null;

    const parsed = req.parseReturnUrl(res.url);
    const token =
      parsed?.authentication?.accessToken ||
      parsed?.params?.access_token ||
      parsed?.params?.accessToken ||
      null;
    const expiresIn =
      parsed?.authentication?.expiresIn ||
      parsed?.params?.expires_in ||
      parsed?.params?.expiresIn ||
      3600;

    if (!token) {
      alertImportant(i18n.t('drive.title'), i18n.t('drive.error.signInFailed'));
      return null;
    }

    await saveToken(token, toExpiresAt(expiresIn));
    return token;
  }, [saveToken]);

  const disconnect = React.useCallback(async () => {
    await clearToken();
    await storage.set(FILE_ID_KEY, null);
  }, [clearToken]);

  const ensureToken = React.useCallback(async () => {
    if (isConnected) return accessToken;
    const token = await connect();
    return token || null;
  }, [accessToken, connect, isConnected]);

  const findExistingFileId = React.useCallback(async (token) => {
    const query = encodeURIComponent(`name='${DEFAULT_FILENAME}' and trashed=false`);
    const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)`;
    const json = await fetchJson(url, token);
    const file = Array.isArray(json.files) ? json.files[0] : null;
    return file?.id || null;
  }, []);

  const uploadFile = React.useCallback(
    async (token, content) => {
      const cachedId = await storage.get(FILE_ID_KEY, null);
      const existingId = cachedId || (await findExistingFileId(token));

      if (existingId) {
        const url = `https://www.googleapis.com/upload/drive/v3/files/${existingId}?uploadType=media`;
        await fetch(url, {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: content,
        });
        await storage.set(FILE_ID_KEY, existingId);
        return existingId;
      }

      const boundary = `boundary_${Date.now()}`;
      const metadata = { name: DEFAULT_FILENAME, mimeType: 'application/json' };
      const multipart =
        `--${boundary}\r\n` +
        'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
        JSON.stringify(metadata) +
        `\r\n--${boundary}\r\n` +
        'Content-Type: application/json\r\n\r\n' +
        content +
        `\r\n--${boundary}--`;

      const url = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body: multipart,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error?.message || 'Drive upload failed');
      if (json?.id) await storage.set(FILE_ID_KEY, json.id);
      return json?.id || null;
    },
    [findExistingFileId]
  );

  const backupNow = React.useCallback(
    async (payload) => {
      try {
        setBusy(true);
        const token = await ensureToken();
        if (!token) return false;
        const content = JSON.stringify(payload || {}, null, 2);
        await uploadFile(token, content);
        return true;
      } catch (e) {
        alertImportant(i18n.t('drive.title'), String(e?.message || e));
        return false;
      } finally {
        setBusy(false);
      }
    },
    [ensureToken, uploadFile]
  );

  const restoreNow = React.useCallback(async () => {
    try {
      setBusy(true);
      const token = await ensureToken();
      if (!token) return null;
      const cachedId = await storage.get(FILE_ID_KEY, null);
      const fileId = cachedId || (await findExistingFileId(token));
      if (!fileId) {
        alertImportant(i18n.t('drive.title'), i18n.t('drive.error.backupNotFound'));
        return null;
      }
      await storage.set(FILE_ID_KEY, fileId);
      const url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const text = await res.text();
      if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
      return JSON.parse(text || '{}');
    } catch (e) {
      alertImportant(i18n.t('drive.title'), String(e?.message || e));
      return null;
    } finally {
      setBusy(false);
    }
  }, [ensureToken, findExistingFileId]);

  return {
    connected: isConnected,
    busy,
    connect,
    disconnect,
    backupNow,
    restoreNow,
  };
}
