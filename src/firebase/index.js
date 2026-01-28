import { Platform } from 'react-native';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore/lite';
import { getStorage } from 'firebase/storage';
import { firebaseConfig } from './config';

let _app;
let _auth;
let _appCheckInitialized = false;

function getExtraValue(key) {
  return (
    Constants?.expoConfig?.extra?.[key] ||
    Constants?.manifest?.extra?.[key] ||
    process.env[`EXPO_PUBLIC_${key}`] ||
    process.env[key] ||
    null
  );
}

function maybeInitAppCheck(app) {
  if (_appCheckInitialized) return;
  if (Platform.OS !== 'web') return;

  const siteKey = getExtraValue('FIREBASE_APPCHECK_SITE_KEY');
  if (!siteKey) return;

  try {
    const { initializeAppCheck, ReCaptchaV3Provider } = require('firebase/app-check');
    initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(String(siteKey)),
      isTokenAutoRefreshEnabled: true,
    });
    _appCheckInitialized = true;
  } catch (e) {
    try {
      console.warn('[app-check] init failed', e);
    } catch {}
  }
}

export function getFirebaseApp() {
  if (_app) return _app;
  _app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  maybeInitAppCheck(_app);
  return _app;
}

export function getFirebaseAuth() {
  if (_auth) return _auth;
  const app = getFirebaseApp();
  try {
    // React Native persistence for auth state
    initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    // ignore: already initialized
  }
  _auth = getAuth(app);
  return _auth;
}

export function getFirebaseDb() {
  const app = getFirebaseApp();
  return getFirestore(app);
}

export function getFirebaseStorage() {
  const app = getFirebaseApp();
  return getStorage(app);
}
