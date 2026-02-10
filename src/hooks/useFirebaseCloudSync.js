import * as WebBrowser from 'expo-web-browser';
import { AuthRequest, ResponseType, makeRedirectUri, getDefaultReturnUrl } from 'expo-auth-session';
import appJson from '../../app.json';
import { Platform } from 'react-native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { alertCritical, alertImportant, alertInfo } from '../utils/alertStrategy';
import {
  GoogleAuthProvider,
  OAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  setDoc,
  writeBatch,
} from 'firebase/firestore/lite';
import { getFirebaseAuth, getFirebaseDb } from '../firebase';
import { googleWebClientId } from '../firebase/config';

WebBrowser.maybeCompleteAuthSession();

function getFirebaseAuthErrorCode(err) {
  const direct = typeof err?.code === 'string' ? err.code : null;
  if (direct) return direct;
  const msg = String(err?.message || '');
  const m = msg.match(/auth\/[a-z0-9-]+/i);
  return m ? m[0] : null;
}

function getFirebaseAuthErrorMessage(t, err) {
  const code = (getFirebaseAuthErrorCode(err) || '').toLowerCase();
  switch (code) {
    case 'auth/operation-not-allowed':
      return t('account.error.operationNotAllowed');
    case 'auth/email-already-in-use':
      return t('account.error.emailAlreadyInUse');
    case 'auth/invalid-email':
      return t('account.error.invalidEmail');
    case 'auth/user-not-found':
      return t('account.error.userNotFound');
    case 'auth/wrong-password':
    case 'auth/invalid-login-credentials':
    case 'auth/invalid-credential':
      return t('account.error.wrongPassword');
    case 'auth/too-many-requests':
      return t('account.error.tooManyRequests');
    case 'auth/network-request-failed':
      return t('account.error.networkRequestFailed');
    default:
      return String(err?.message || err);
  }
}

function getRedirectUri() {
  const owner = (appJson && appJson.expo && appJson.expo.owner) || null;
  const slug = (appJson && appJson.expo && appJson.expo.slug) || null;
  const proxyUri = owner && slug ? `https://auth.expo.io/@${owner}/${slug}` : null;

  const scheme = (appJson && appJson.expo && appJson.expo.scheme) || undefined;
  const nativeRedirectUri = makeRedirectUri({ scheme });

  // We currently authenticate with Google's *Web* OAuth client id (googleWebClientId).
  // Web OAuth clients require an HTTPS redirect URI, so we use the Expo proxy when available
  // for both Expo Go and standalone builds. The proxy will redirect back into the app via the
  // `returnUrl` deep link we pass to `/start`.
  const shouldUseProxy = Boolean(proxyUri);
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
    tokenEndpoint: 'https://oauth2.googleapis.com/token',
  };

  const authUrl = await req.makeAuthUrlAsync(discovery);
  // When using the Expo proxy, `returnUrl` must be a deep link into the app so the browser can return back.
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

function normalizeId(id) {
  const s = String(id || '').trim();
  if (!s) return null;
  return s.replace(/[/#?]/g, '_');
}

function safeJsonClone(value) {
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return value;
  }
}

function stripLargeStrings(value, { maxStringLen = 100_000, depth = 0, maxDepth = 8 } = {}) {
  if (depth > maxDepth) return null;
  if (typeof value === 'string') {
    // Avoid accidentally syncing huge base64 blobs into Firestore.
    if (/^data:image\//i.test(value)) return undefined;
    if (value.length > maxStringLen) return value.slice(0, maxStringLen);
    return value;
  }
  if (Array.isArray(value)) {
    const next = value
      .map((v) => stripLargeStrings(v, { maxStringLen, depth: depth + 1, maxDepth }))
      .filter((v) => v !== undefined);
    return next;
  }
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      const next = stripLargeStrings(v, { maxStringLen, depth: depth + 1, maxDepth });
      if (next !== undefined) out[k] = next;
    }
    return out;
  }
  return value;
}

function sanitizeForCloudDoc(value) {
  const cloned = safeJsonClone(value);
  const stripped = stripLargeStrings(cloned);
  if (stripped && typeof stripped === 'object') return stripped;
  return {};
}

function toMillis(value) {
  if (!value) return 0;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const ms = Date.parse(value);
    return Number.isFinite(ms) ? ms : 0;
  }
  if (value instanceof Date) return value.getTime();
  if (typeof value?.toDate === 'function') {
    try {
      return value.toDate().getTime();
    } catch {
      return 0;
    }
  }
  return 0;
}

function pickDeltaItems(items, sinceMs) {
  const arr = Array.isArray(items) ? items : [];
  const threshold = Math.max(0, Number(sinceMs || 0) || 0);
  if (!threshold) return arr;

  return arr.filter((it) => {
    if (!it || typeof it !== 'object') return false;
    const ms = Math.max(
      toMillis(it.updatedAt || it.updated_at),
      toMillis(it.createdAt || it.created_at),
      toMillis(it.deletedAt || it.deleted_at)
    );
    return ms > threshold;
  });
}

async function batchUpsertDocs(db, basePath, items, pickId, transform) {
  const arr = Array.isArray(items) ? items : [];
  if (!arr.length) return;

  const chunkSize = 450; // keep under 500 batch limit
  for (let i = 0; i < arr.length; i += chunkSize) {
    const chunk = arr.slice(i, i + chunkSize);
    const batch = writeBatch(db);
    chunk.forEach((it) => {
      const rawId = pickId(it);
      const id = normalizeId(rawId) || normalizeId(Date.now() + '_' + Math.random());
      const ref = doc(db, basePath, id);
      batch.set(ref, transform(it), { merge: true });
    });
    await batch.commit();
  }
}

async function getAllDocsPaged(colRef, { pageSize = 500, maxPages = 10_000 } = {}) {
  const safePageSize = Math.max(1, Math.min(1000, Number(pageSize || 500) || 500));
  const safeMaxPages = Math.max(1, Number(maxPages || 10_000) || 10_000);

  const out = [];
  let last = null;

  for (let page = 0; page < safeMaxPages; page += 1) {
    const q = last
      ? query(colRef, orderBy('__name__'), startAfter(last), limit(safePageSize))
      : query(colRef, orderBy('__name__'), limit(safePageSize));
    const snap = await getDocs(q);
    out.push(...snap.docs);
    if (snap.docs.length < safePageSize) break;
    last = snap.docs[snap.docs.length - 1];
  }

  return out;
}

export function useFirebaseCloudSync() {
  const { t } = useTranslation();

  const authRef = React.useRef(null);
  const dbRef = React.useRef(null);
  const remoteMetaCacheRef = React.useRef({ uid: null, at: 0, value: 0 });
  const pullCacheRef = React.useRef({ uid: null, at: 0, remoteMetaUpdatedAt: 0, data: null });
  const REMOTE_META_CACHE_TTL_MS = 15_000;
  const PULL_CACHE_TTL_MS = 60_000;

  const [user, setUser] = React.useState(null);
  const [ready, setReady] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const ensureReady = React.useCallback(() => {
    if (authRef.current && dbRef.current) return true;
    try {
      authRef.current = getFirebaseAuth();
      dbRef.current = getFirebaseDb();
      setUser(authRef.current.currentUser || null);
      return true;
    } catch (e) {
      try {
        console.error('Cloud Sync init failed', e);
      } catch {}
      // Mark as ready to avoid blocking the UI in a boot state.
      setReady(true);
      return false;
    }
  }, []);

  React.useEffect(() => {
    if (!ensureReady()) return;
    return onAuthStateChanged(authRef.current, (u) => {
      setUser(u || null);
      setReady(true);
    });
  }, [ensureReady]);

  const promptGoogleLogin = React.useCallback(async () => {
    if (!ensureReady()) {
      alertImportant(t('cloud.authError.title'), t('cloud.authError.message'));
      return false;
    }
    if (!googleWebClientId) {
      alertImportant(t('cloud.authError.title'), t('cloud.authError.noClientId'));
      return false;
    }

    const { redirectUri, proxyUri, shouldUseProxy, nativeRedirectUri } = getRedirectUri();
    try {
      console.log('Cloud Sync OAuth', {
        clientId: googleWebClientId,
        redirectUri,
        proxyUri,
        nativeRedirectUri,
        shouldUseProxy,
      });
    } catch {}
    if (shouldUseProxy && !proxyUri) {
      alertImportant(t('cloud.authError.title'), t('cloud.authError.message'));
      return false;
    }

    const nonce = `${Date.now()}_${Math.random().toString(16).slice(2)}_${Math.random()
      .toString(16)
      .slice(2)}`;

    const req = new AuthRequest({
      clientId: googleWebClientId,
      redirectUri,
      responseType: ResponseType.IdToken,
      usePKCE: false,
      scopes: ['openid', 'profile', 'email'],
      extraParams: { prompt: 'select_account', nonce },
    });

    const res = await openAuthSession(req, { shouldUseProxy, proxyUri, redirectUri });
    if (res.type !== 'success') return false;

    const parsed = req.parseReturnUrl(res.url);
    const idToken = parsed?.authentication?.idToken || parsed?.params?.id_token || null;
    if (!idToken) {
      alertImportant(t('cloud.authError.title'), t('cloud.authError.message'));
      return false;
    }

    const cred = GoogleAuthProvider.credential(idToken);
    await signInWithCredential(authRef.current, cred);
    return true;
  }, [ensureReady, t]);

  const promptAppleLogin = React.useCallback(async () => {
    if (Platform.OS !== 'ios') return false;
    if (!ensureReady()) {
      alertImportant(t('cloud.authError.title'), t('cloud.authError.message'));
      return false;
    }

    let AppleAuthentication;
    try {
      // Optional dependency: only available when installed and in a dev build / standalone.
      // eslint-disable-next-line global-require
      AppleAuthentication = require('expo-apple-authentication');
    } catch {
      alertImportant(t('cloud.authError.title'), t('cloud.apple.notAvailable'));
      return false;
    }

    try {
      const rawNonce = `${Date.now()}_${Math.random().toString(16).slice(2)}_${Math.random()
        .toString(16)
        .slice(2)}`;

      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
        nonce: rawNonce,
      });

      const idToken = credential?.identityToken || null;
      if (!idToken) {
        alertImportant(t('cloud.authError.title'), t('cloud.authError.message'));
        return false;
      }

      const provider = new OAuthProvider('apple.com');
      const firebaseCred = provider.credential({ idToken, rawNonce });
      await signInWithCredential(authRef.current, firebaseCred);
      return true;
    } catch (e) {
      alertImportant(t('cloud.authError.title'), getFirebaseAuthErrorMessage(t, e));
      return false;
    }
  }, [ensureReady, t]);

  const connect = React.useCallback(async () => {
    if (Platform.OS !== 'ios') return promptGoogleLogin();

    return new Promise((resolve) => {
      alertCritical(t('cloud.connect.choice.title'), t('cloud.connect.choice.message'), [
        { text: t('common.cancel'), style: 'cancel', onPress: () => resolve(false) },
        {
          text: t('cloud.connect.choice.google'),
          onPress: async () => resolve(await promptGoogleLogin()),
        },
        {
          text: t('cloud.connect.choice.apple'),
          onPress: async () => resolve(await promptAppleLogin()),
        },
      ]);
    });
  }, [promptAppleLogin, promptGoogleLogin, t]);

  const signInEmail = React.useCallback(
    async ({ email, password }) => {
      if (!ensureReady()) {
        alertImportant(t('cloud.authError.title'), t('cloud.authError.message'));
        return false;
      }
      const e = String(email || '').trim();
      const p = String(password || '');
      if (!e || !p) {
        alertImportant(t('account.error.title'), t('account.error.missing'));
        return false;
      }
      try {
        await signInWithEmailAndPassword(authRef.current, e, p);
        return true;
      } catch (err) {
        alertImportant(t('account.error.title'), getFirebaseAuthErrorMessage(t, err));
        return false;
      }
    },
    [ensureReady, t]
  );

  const signUpEmail = React.useCallback(
    async ({ email, password }) => {
      if (!ensureReady()) {
        alertImportant(t('cloud.authError.title'), t('cloud.authError.message'));
        return false;
      }
      const e = String(email || '').trim();
      const p = String(password || '');
      if (!e || !p) {
        alertImportant(t('account.error.title'), t('account.error.missing'));
        return false;
      }
      if (p.length < 6) {
        alertImportant(t('account.error.title'), t('account.error.weakPassword'));
        return false;
      }
      try {
        await createUserWithEmailAndPassword(authRef.current, e, p);
        return true;
      } catch (err) {
        alertImportant(t('account.error.title'), getFirebaseAuthErrorMessage(t, err));
        return false;
      }
    },
    [ensureReady, t]
  );

  const resetPassword = React.useCallback(
    async ({ email }) => {
      if (!ensureReady()) {
        alertImportant(t('cloud.authError.title'), t('cloud.authError.message'));
        return false;
      }
      const e = String(email || '').trim();
      if (!e) {
        alertImportant(t('account.error.title'), t('account.error.missingEmail'));
        return false;
      }
      try {
        await sendPasswordResetEmail(authRef.current, e);
        alertInfo(t('account.reset.title'), t('account.reset.message'));
        return true;
      } catch (err) {
        alertImportant(t('account.error.title'), getFirebaseAuthErrorMessage(t, err));
        return false;
      }
    },
    [ensureReady, t]
  );

  const disconnect = React.useCallback(async () => {
    if (!ensureReady()) return;
    await signOut(authRef.current);
  }, [ensureReady]);

  const getRemoteMetaUpdatedAt = React.useCallback(
    async (options = {}) => {
      if (!ensureReady()) return 0;
      const auth = authRef.current;
      const db = dbRef.current;
      if (!auth?.currentUser) return 0;
      try {
        const uid = auth.currentUser.uid;
        const now = Date.now();
        const cached = remoteMetaCacheRef.current;
        if (
          !options?.force &&
          cached?.uid === uid &&
          typeof cached?.value === 'number' &&
          now - Number(cached?.at || 0) < REMOTE_META_CACHE_TTL_MS
        ) {
          return cached.value;
        }
        const metaSnap = await getDoc(doc(db, 'users', uid, 'meta', 'main'));
        if (!metaSnap.exists()) {
          remoteMetaCacheRef.current = { uid, at: Date.now(), value: 0 };
          return 0;
        }
        const data = metaSnap.data() || {};
        const raw = data.updatedAt || null;
        let value = 0;
        if (raw && typeof raw?.toDate === 'function') value = raw.toDate().getTime();
        if (typeof raw === 'string') {
          const ms = Date.parse(raw);
          value = Number.isFinite(ms) ? ms : 0;
        }
        if (typeof raw === 'number') value = raw;
        remoteMetaCacheRef.current = { uid, at: Date.now(), value };
        return value;
      } catch (e) {
        try {
          console.warn('getRemoteMetaUpdatedAt failed', e);
        } catch {}
        return 0;
      }
    },
    [ensureReady]
  );

  const pushAll = React.useCallback(
    async (payload, options = {}) => {
      if (!ensureReady()) {
        alertImportant(t('cloud.authError.title'), t('cloud.authError.message'));
        return false;
      }

      const auth = authRef.current;
      const db = dbRef.current;
      if (!auth?.currentUser) {
        if (!options?.silent) alertImportant(t('cloud.connectInfo.title'), t('cloud.notConnected'));
        return false;
      }
      const uid = auth.currentUser.uid;
      setBusy(true);
      try {
        const requestedDeltaSinceMs = Math.max(0, Number(options?.deltaSinceMs || 0) || 0);
        const prevRemoteUpdatedAt = await getRemoteMetaUpdatedAt({ force: true });
        const shouldForceFull =
          options?.forceFull === true || (!prevRemoteUpdatedAt && requestedDeltaSinceMs > 0);
        const deltaSinceMs = shouldForceFull ? 0 : requestedDeltaSinceMs;

        const metaRef = doc(db, 'users', uid, 'meta', 'main');
        await setDoc(
          metaRef,
          {
            updatedAt: serverTimestamp(),
            schemaVersion: 1,
            platform: Platform.OS,
          },
          { merge: true }
        );

        const comicsPath = `users/${uid}/comics`;
        const figuresPath = `users/${uid}/figures`;
        const modelCarsPath = `users/${uid}/modelcars`;
        const wishlistPath = `users/${uid}/wishlist`;
        const mangaPath = `users/${uid}/manga`;

        const comicsDelta = pickDeltaItems(payload?.collection || [], deltaSinceMs);
        const figuresDelta = pickDeltaItems(payload?.figures || [], deltaSinceMs);
        const modelCarsDelta = pickDeltaItems(
          payload?.modelCars || payload?.model_cars || [],
          deltaSinceMs
        );
        const wishlistDelta = pickDeltaItems(payload?.wishlist || [], deltaSinceMs);
        const mangaDelta = pickDeltaItems(payload?.manga || [], deltaSinceMs);

        try {
          if (__DEV__) {
            console.log('[cloud] pushAll', {
              mode: deltaSinceMs ? 'delta' : 'full',
              deltaSinceMs,
              comics: comicsDelta.length,
              figures: figuresDelta.length,
              modelcars: modelCarsDelta.length,
              wishlist: wishlistDelta.length,
              manga: mangaDelta.length,
            });
          }
        } catch {}

        await batchUpsertDocs(
          db,
          comicsPath,
          comicsDelta,
          (it) => it?.id || it?.isbn,
          (it) => ({ ...sanitizeForCloudDoc(it), updatedAt: serverTimestamp() })
        );
        await batchUpsertDocs(
          db,
          figuresPath,
          figuresDelta,
          (it) => it?.id,
          (it) => ({ ...sanitizeForCloudDoc(it), updatedAt: serverTimestamp() })
        );
        await batchUpsertDocs(
          db,
          modelCarsPath,
          modelCarsDelta,
          (it) => it?.id,
          (it) => ({ ...sanitizeForCloudDoc(it), updatedAt: serverTimestamp() })
        );
        await batchUpsertDocs(
          db,
          wishlistPath,
          wishlistDelta,
          (it) => it?.id,
          (it) => ({ ...sanitizeForCloudDoc(it), updatedAt: serverTimestamp() })
        );
        await batchUpsertDocs(
          db,
          mangaPath,
          mangaDelta,
          (it) => it?.id || it?.isbn,
          (it) => ({ ...sanitizeForCloudDoc(it), updatedAt: serverTimestamp() })
        );

        const settingsRef = doc(db, 'users', uid, 'settings', 'main');
        await setDoc(
          settingsRef,
          {
            settings: payload?.settings || {},
            fx: payload?.fx || null,
            displayCcy: payload?.displayCcy || null,
            language: payload?.language || null,
            profileName: payload?.profileName || null,
            favorites: payload?.favorites || null,
            favorites_comics: payload?.favorites_comics || null,
            favorites_figures: payload?.favorites_figures || null,
            favorites_modelcars: payload?.favorites_modelcars || null,
            favorites_manga: payload?.favorites_manga || null,
            badges: payload?.badges || null,
            badgeEvents: payload?.badgeEvents || null,
            mastery: payload?.mastery || null,
            itemMilestones: payload?.itemMilestones || null,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );

        if (!options?.silent) {
          alertInfo(t('cloud.sync.success.title'), t('cloud.sync.success.message'));
        }
        return true;
      } catch (e) {
        if (!options?.silent) {
          alertImportant(t('cloud.sync.failed.title'), String(e?.message || e));
        }
        return false;
      } finally {
        setBusy(false);
      }
    },
    [ensureReady, getRemoteMetaUpdatedAt, t]
  );

  const pullAll = React.useCallback(
    async (options = {}) => {
      if (!ensureReady()) {
        if (!options?.silent)
          alertImportant(t('cloud.authError.title'), t('cloud.authError.message'));
        return null;
      }

      const auth = authRef.current;
      const db = dbRef.current;
      if (!auth?.currentUser) {
        if (!options?.silent) alertImportant(t('cloud.connectInfo.title'), t('cloud.notConnected'));
        return null;
      }
      const uid = auth.currentUser.uid;
      setBusy(true);
      try {
        const now = Date.now();
        const remoteMetaUpdatedAt =
          typeof options?.remoteMetaUpdatedAt === 'number'
            ? options.remoteMetaUpdatedAt
            : await getRemoteMetaUpdatedAt({ force: true });

        const cached = pullCacheRef.current;
        if (
          !options?.force &&
          cached?.uid === uid &&
          cached?.data &&
          Number(cached?.remoteMetaUpdatedAt || 0) === Number(remoteMetaUpdatedAt || 0) &&
          now - Number(cached?.at || 0) < PULL_CACHE_TTL_MS
        ) {
          return { ...(cached.data || {}), remoteMetaUpdatedAt };
        }

        const pageSize = Number(options?.pageSize || 500) || 500;

        const comicsDocs = await getAllDocsPaged(collection(db, 'users', uid, 'comics'), {
          pageSize,
        });
        const figuresDocs = await getAllDocsPaged(collection(db, 'users', uid, 'figures'), {
          pageSize,
        });
        const modelCarsDocs = await getAllDocsPaged(collection(db, 'users', uid, 'modelcars'), {
          pageSize,
        });
        const wishlistDocs = await getAllDocsPaged(collection(db, 'users', uid, 'wishlist'), {
          pageSize,
        });
        const mangaDocs = await getAllDocsPaged(collection(db, 'users', uid, 'manga'), {
          pageSize,
        });

        const settingsSnap = await getDoc(doc(db, 'users', uid, 'settings', 'main'));
        const settings = settingsSnap.exists() ? settingsSnap.data() : {};

        const normalizeDoc = (snap) => {
          const data = snap.data() || {};
          const out = { id: snap.id, ...data };
          if (out.updatedAt && typeof out.updatedAt?.toDate === 'function') {
            out.updatedAt = out.updatedAt.toDate().toISOString();
          }
          if (out.createdAt && typeof out.createdAt?.toDate === 'function') {
            out.createdAt = out.createdAt.toDate().toISOString();
          }
          return out;
        };

        const out = {
          collection: comicsDocs.map(normalizeDoc),
          figures: figuresDocs.map(normalizeDoc),
          modelCars: modelCarsDocs.map(normalizeDoc),
          wishlist: wishlistDocs.map(normalizeDoc),
          manga: mangaDocs.map(normalizeDoc),
          remoteMetaUpdatedAt,
          settings: settings?.settings || {},
          fx: settings?.fx || null,
          displayCcy: settings?.displayCcy || null,
          language: settings?.language || null,
          profileName: settings?.profileName || null,
          favorites: settings?.favorites || null,
          favorites_comics: settings?.favorites_comics || null,
          favorites_figures: settings?.favorites_figures || null,
          favorites_modelcars: settings?.favorites_modelcars || null,
          favorites_manga: settings?.favorites_manga || null,
          badges: settings?.badges || null,
          badgeEvents: settings?.badgeEvents || null,
          mastery: settings?.mastery || null,
          itemMilestones: settings?.itemMilestones || null,
        };

        pullCacheRef.current = {
          uid,
          at: now,
          remoteMetaUpdatedAt: Number(remoteMetaUpdatedAt || 0),
          data: out,
        };

        return out;
      } catch (e) {
        if (!options?.silent) alertImportant(t('cloud.sync.failed.title'), String(e?.message || e));
        return null;
      } finally {
        setBusy(false);
      }
    },
    [ensureReady, getRemoteMetaUpdatedAt, t]
  );

  const pullAllIfNewerThan = React.useCallback(
    async (ifNewerThanMs = 0, options = {}) => {
      const threshold = Number(ifNewerThanMs || 0) || 0;
      const remoteMetaUpdatedAt = await getRemoteMetaUpdatedAt({ force: true });
      if (!options?.force && threshold && remoteMetaUpdatedAt && remoteMetaUpdatedAt <= threshold) {
        return { unchanged: true, remoteMetaUpdatedAt };
      }
      return pullAll({ ...options, remoteMetaUpdatedAt });
    },
    [getRemoteMetaUpdatedAt, pullAll]
  );

  const upsertLeaderboard = React.useCallback(
    async ({ totalXp, level, seasonXp } = {}) => {
      if (!ensureReady()) return false;
      const auth = authRef.current;
      const db = dbRef.current;
      if (!auth?.currentUser) return false;
      const uid = auth.currentUser.uid;

      try {
        const ref = doc(db, 'leaderboard', 'global', 'users', uid);
        await setDoc(
          ref,
          {
            totalXp: Math.max(0, Number(totalXp || 0)),
            level: Math.max(1, Number(level || 1)),
            seasonXp: Math.max(0, Number(seasonXp || 0)),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        return true;
      } catch (e) {
        try {
          console.warn('upsertLeaderboard failed', e);
        } catch {}
        return false;
      }
    },
    [ensureReady]
  );

  const fetchLeaderboardTop = React.useCallback(
    async (max = 20) => {
      if (!ensureReady()) return [];
      const auth = authRef.current;
      const db = dbRef.current;
      if (!auth?.currentUser) return [];
      try {
        const q = query(
          collection(db, 'leaderboard', 'global', 'users'),
          orderBy('totalXp', 'desc'),
          limit(Math.max(1, Number(max || 20)))
        );
        const snap = await getDocs(q);
        return snap.docs.map((d) => ({ id: d.id, ...(d.data() || {}) }));
      } catch (e) {
        try {
          console.warn('fetchLeaderboardTop failed', e);
        } catch {}
        return [];
      }
    },
    [ensureReady]
  );

  return {
    user,
    ready,
    busy,
    connect,
    promptGoogleLogin,
    promptAppleLogin,
    signInEmail,
    signUpEmail,
    resetPassword,
    disconnect,
    getRemoteMetaUpdatedAt,
    pushAll,
    pullAll,
    pullAllIfNewerThan,
    upsertLeaderboard,
    fetchLeaderboardTop,
  };
}
