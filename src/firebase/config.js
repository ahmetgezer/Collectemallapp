import Constants from 'expo-constants';
import googleServices from '../../google-services.json';

function getExtraValue(key) {
  return (
    Constants?.expoConfig?.extra?.[key] ||
    Constants?.manifest?.extra?.[key] ||
    process.env[`EXPO_PUBLIC_${key}`] ||
    process.env[key] ||
    null
  );
}

function pickFirstClient(gs) {
  const arr = gs?.client;
  if (!Array.isArray(arr) || !arr.length) return null;
  return arr[0] || null;
}

function getFirebaseConfig() {
  const envApiKey = getExtraValue('FIREBASE_API_KEY');
  const envAppId = getExtraValue('FIREBASE_APP_ID');
  const envProjectId = getExtraValue('FIREBASE_PROJECT_ID');
  const envStorageBucket = getExtraValue('FIREBASE_STORAGE_BUCKET');
  const envMessagingSenderId = getExtraValue('FIREBASE_MESSAGING_SENDER_ID');
  const envAuthDomain = getExtraValue('FIREBASE_AUTH_DOMAIN');

  if (envApiKey && envAppId && envProjectId) {
    const authDomain = envAuthDomain || `${envProjectId}.firebaseapp.com`;
    return {
      apiKey: String(envApiKey),
      appId: String(envAppId),
      projectId: String(envProjectId),
      authDomain: String(authDomain),
      storageBucket: envStorageBucket ? String(envStorageBucket) : null,
      messagingSenderId: envMessagingSenderId ? String(envMessagingSenderId) : null,
    };
  }

  const client = pickFirstClient(googleServices);
  const projectInfo = googleServices?.project_info || {};

  const apiKey = client?.api_key?.[0]?.current_key || null;
  const appId = client?.client_info?.mobilesdk_app_id || null;
  const projectId = projectInfo?.project_id || null;
  const storageBucket = projectInfo?.storage_bucket || null;
  const messagingSenderId = projectInfo?.project_number || null;

  const authDomain = projectId ? `${projectId}.firebaseapp.com` : null;

  if (!apiKey || !appId || !projectId) {
    throw new Error(
      'Missing Firebase config (check google-services.json or set FIREBASE_API_KEY/FIREBASE_APP_ID/FIREBASE_PROJECT_ID)'
    );
  }

  return {
    apiKey,
    appId,
    projectId,
    authDomain,
    storageBucket,
    messagingSenderId,
  };
}

function getGoogleWebClientId() {
  const envClientId =
    getExtraValue('GOOGLE_WEB_CLIENT_ID') || getExtraValue('FIREBASE_GOOGLE_WEB_CLIENT_ID');
  if (envClientId) return String(envClientId);

  const client = pickFirstClient(googleServices);
  const oauth = Array.isArray(client?.oauth_client) ? client.oauth_client : [];
  const web = oauth.find((c) => Number(c?.client_type) === 3);
  return web?.client_id || null;
}

export const firebaseConfig = getFirebaseConfig();
export const googleWebClientId = getGoogleWebClientId();
