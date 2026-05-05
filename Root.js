import ProfileScreen from './src/components/ProfileScreenWithPinAndDelete';
import ProfileCompletionScreen from './src/components/ProfileCompletionScreen';
import BadgesScreen from './src/components/BadgesScreen';
import LeaderboardScreen from './src/components/LeaderboardScreen';
import BadgeUnlockModal from './src/components/BadgeUnlockModal';
import { BADGE_CATALOG, getBadgeById } from './src/badges/badgeCatalog';
import * as WebBrowser from 'expo-web-browser';
WebBrowser.maybeCompleteAuthSession(); // ? En üstte, ilk satırda!

import './src/i18n';
import i18n from './src/i18n';
import Feather from '@expo/vector-icons/Feather';
import Fuse from 'fuse.js';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as Print from 'expo-print';
import { useTranslation } from 'react-i18next';
import { sendEmailVerification as firebaseSendEmailVerification } from 'firebase/auth';
import {
  BackHandler,
  AppState,
  Linking,
  Modal,
  Platform,
  Pressable,
  Share,
  StatusBar as RNStatusBar,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { alertCritical, alertImportant, alertInfo } from './src/utils/alertStrategy';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import AccordionMenu from './src/components/AccordionMenu';
import Button from './src/components/AppButton';
import Chip from './src/components/AppChip';
import Cover from './src/components/AppCover';
import AppTopBar from './src/components/AppTopBar';
import BatchAddScreen from './src/components/BatchAddScreen';
import ComicForm from './src/components/ComicForm';
import MangaForm from './src/components/MangaForm';
import CardForm from './src/components/CardForm';
import ComicGlossary from './src/components/ComicGlossary';
import CardGlossary from './src/components/CardGlossary';
import MangaGlossary from './src/components/MangaGlossary';
import ComicNews from './src/components/ComicNews';
import CurrencyQuickToggle from './src/components/CurrencyQuickToggle';
import ComicDetails from './src/components/details/ComicDetails';
import CardDetails from './src/components/details/CardDetails';
import FigureDetails from './src/components/details/FigureDetails';
import MangaDetails from './src/components/details/MangaDetails';
import ModelCarDetails from './src/components/details/ModelCarDetails';
import FancyBottomBar from './src/components/FancyBottomBar';
import FigureForm from './src/components/FigureForm';
import FigureGlossary from './src/components/FigureGlossary';
import ModelCarGlossary from './src/components/ModelCarGlossary';
import FigureNews from './src/components/FigureNews';
import CardItem from './src/components/LibraryCardItem';
import OnboardingScreen from './src/components/OnboardingScreen';
import ChooseTypeScreen from './src/components/ChooseTypeScreen';
import AccountScreen from './src/components/AccountScreen';
import AccountGateScreen from './src/components/AccountGateScreen';
import DedupeScreen from './src/screens/DedupeScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import TransferScreen from './src/screens/TransferScreen';
import FavoritesScreen from './src/screens/FavoritesScreen';
import RemindersScreen from './src/screens/RemindersScreen';
import InventoryScreen from './src/screens/InventoryScreen';
import WishlistScreen from './src/screens/WishlistScreen';
import HelpScreen from './src/screens/HelpScreen';
import FiguresModelCarsHomeScreen from './src/screens/FiguresModelCarsHomeScreen';
import ComicsLibraryScreen from './src/screens/ComicsLibraryScreen';
import MangaLibraryScreen from './src/screens/MangaLibraryScreen';
import CardsLibraryScreen from './src/screens/CardsLibraryScreen';
import EdgeSwipeCatcher from './src/components/EdgeSwipeCatcher';
import MiniViewToggle from './src/components/MiniViewToggle';
import ModelCarForm from './src/components/ModelCarForm';
import ModelCarNewsStrip from './src/components/ModelCarNewsStrip';
import PortfolioBanner from './src/components/PortfolioBanner';
import ConfirmModal from './src/components/ConfirmModal';
import RecommendationModal from './src/components/RecommendationModal';
import Select, { SelectInput } from './src/components/SelectModal';
import { FIELD_LABEL } from './src/components/SearchFieldBar';
import SideDrawer from './src/components/SideDrawer';
import SmartDuplicateModal from './src/components/SmartDuplicateModal';
import SkeletonLoader from './src/components/SkeletonLoader';
import PageHeader from './src/components/PageHeader';
import StatsComics from './src/components/stats/StatsComics';
import StatsCards from './src/components/stats/StatsCards';
import StatsFigures from './src/components/stats/StatsFigures';
import StatsModelCars from './src/components/stats/StatsModelCars';
import { Env } from './src/config/env';
import { CATEGORIES, CONDITIONS, CURRENCIES, FORMATS } from './src/constants/collection';
import {
  COMICS_COLS,
  FIGURE_COLS,
  MODEL_CAR_COLS,
  FIG_HISTORY_FIELDS,
} from './src/constants/csvColumns';
import { FilterSection } from './src/features/shared/components';
import { useRootNews } from './src/hooks/useRootNews';
import SentryService from './src/services/sentry';
import { getSuggestedMerges } from './src/services/smartDuplicateDetection';
import { initials, stringToColor } from './src/theme/colors';
import { useTheme } from './src/theme/useTheme';
import {
  getAIComicSuggestions,
  getAIMangaSuggestions,
  getAIFigureSuggestions,
  getAIModelCarSuggestions,
  getAICardSuggestions,
} from './src/utils/aiRecommendations';
import { sanitizeFigureSuggestions } from './src/utils/figureSuggestionSanitizer';
import { buildComicFallbackSuggestions } from './src/utils/recommendationFallback';
import {
  computeProceeds,
  ensureArray,
  heart,
  norm,
  nowTs,
  parseQuickLine,
  saleInCurrency,
  slug,
  summarizePatch,
  toYear,
  trimActivity,
} from './src/utils/collectionHelpers';
import { csvToObjects, diffFields, parseCsvImport, toCSV } from './src/utils/csvUtils';
import { buildRatesMatrix, costInCurrency, fmtMoney, valueInCurrency } from './src/utils/currency';
import { USD_DEFAULT, tryFXProvidersMulti } from './src/utils/fx';
import logger from './src/utils/logger';
import { sanitizeItem } from './src/utils/sanitizeItem';
import { groupBy } from './src/utils/statsHelpers';
import { getSmartComicSuggestions } from './src/utils/smartRecommendations';
import { lookupIsbn } from './src/utils/lookupIsbn';
import { simpleHash } from './src/utils/simpleHash';
import { insertLibraryAds } from './src/utils/adsPlacement';
// ==== SERVICES ====

import { ActivityIndicator, FlatList, Image } from 'react-native';
import useListPerfProps from './src/hooks/useListPerfProps';
import { useFirebaseCloudSync } from './src/hooks/useFirebaseCloudSync';
import { useGoogleDriveBackup } from './src/hooks/useGoogleDriveBackup';
import { useConfirmModal } from './src/hooks/useConfirmModal';
import { useOverlayStack } from './src/hooks/useOverlayStack';
import { usePremiumAccess } from './src/hooks/usePremiumAccess';
import { useSponsoredAds } from './src/hooks/useSponsoredAds';
import { useRootNavigation } from './src/hooks/useRootNavigation';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore/lite';
import { getFirebaseAuth, getFirebaseDb } from './src/firebase';
import { getUserProfile, isUserProfileComplete } from './src/services/userProfile';
import {
  isAuthEmailApiEnabled,
  resolveAuthEmailLocale,
  sendVerificationEmailWithApi,
} from './src/services/authEmailApi';

// Türkçe karakter desteği için global ayarlar
if (Text.defaultProps == null) {
  Text.defaultProps = {};
}
Text.defaultProps.allowFontScaling = false;

if (TextInput.defaultProps == null) {
  TextInput.defaultProps = {};
}
TextInput.defaultProps.allowFontScaling = false;
TextInput.defaultProps.autoCorrect = true;
TextInput.defaultProps.autoCapitalize = 'sentences';

import { StatusBar } from 'expo-status-bar';
import { Animated, Easing } from 'react-native';
import { storage } from './src/utils/storage';
import { useRootImportExport } from './src/hooks/useRootImportExport';
import * as Sharing from 'expo-sharing';

let ExpoNetwork;
try {
  ExpoNetwork = require('expo-network');
} catch {}

// ZUSTAND STORE IMPORTS
import {
  useCards,
  useCardsFilters,
  useCardsFavorites,
  useCardsUI,
  useComics,
  useComicsFavorites,
  useFigures,
  useFiguresFavorites,
  useManga,
  useMangaFavorites,
  useMangaUI,
  useModelCars,
  useModelCarsFavorites,
} from './src/shared/hooks';
import {
  hydrateAllStores,
  useAppStore,
  useCardsStore,
  useFiguresStore,
  useMangaStore,
  useModelCarsStore,
} from './src/store';
import { useComicsStore } from './src/store/slices/comicsSlice';
import { useGradingStore } from './src/store/slices/gradingSlice';

// ? Sentry Error Tracking - Production only
// To enable: Replace 'YOUR_SENTRY_DSN_HERE' with your actual Sentry DSN
// Get DSN from: https://sentry.io/settings/[your-org]/projects/[your-project]/keys/
const SENTRY_DSN = Env.SENTRY_DSN; // read from .env via Expo extra

function logAnalyticsEvent() {
  // No-op: Firebase Analytics in React Native requires a native module.
  // (expo-firebase-analytics / RNFirebase) is not available in Expo Go by default.
}

function getNotificationsModule() {
  try {
    // Lazy-load to avoid Expo Go limitations printing errors on app start.
    // Remote push notifications require a development build.
    // eslint-disable-next-line global-require
    return require('expo-notifications');
  } catch {
    return null;
  }
}

// Initialize Sentry (safe to call even without DSN - will use console in dev)
try {
  SentryService.init(SENTRY_DSN);
  logger.info('App initialized', { env: Env.ENVIRONMENT });
} catch (e) {
  // no-op in dev
}

/* ========================= THEME ========================= */

/* ========================= HELPERS ========================= */

/* ===== Kur ===== */

/* ========================= APP ROOT ========================= */
export default function Root() {
  const { overlayStack, overlayStackRef, pushOverlay, popOverlay, closeAllOverlays } =
    useOverlayStack();

  const [profileEditOpen, setProfileEditOpen] = useState(false);
  const [badgeUnlockOpen, setBadgeUnlockOpen] = useState(false);
  const [badgeUnlockId, setBadgeUnlockId] = useState(null);
  // <Button title="Profil" onPress={() => setProfileOpen(true)} />
  // Firebase Analytics: örnek event gönderme
  useEffect(() => {
    logAnalyticsEvent('app_opened');
  }, []);

  // Örnek: Arama yapıldığında event gönder
  const logSearchEvent = (query) => {
    logAnalyticsEvent('search', {
      search_term: query,
    });
  };

  // Örnek: Favori eklendiğinde event gönder
  const logFavoriteEvent = (itemId, type) => {
    logAnalyticsEvent('favorite_added', {
      item_id: itemId,
      item_type: type,
    });
  };
  const insets = useSafeAreaInsets();
  const { theme, pref, setThemePref } = useTheme();
  const { t } = useTranslation();
  const locale = i18n.language === 'en' ? 'en-US' : 'tr-TR';
  const pageScrollStyle = { flex: 1, backgroundColor: theme.bg };
  const pageContentStyle = { paddingHorizontal: 16, paddingTop: 0, paddingBottom: 40 };
  const renderPageHeader = (title, onBack, right) => (
    <PageHeader theme={theme} title={title} onBack={onBack} right={right} />
  );

  let overrideScreen = null;

  // Cloud (Firebase Auth + Firestore) - account + multi-device
  const cloud = useFirebaseCloudSync();
  const cloudConnected = !!cloud?.user;
  const cloudUserEmail = cloud?.user?.email || cloud?.user?.displayName || null;
  const drive = useGoogleDriveBackup();
  const [userProfile, setUserProfile] = useState(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [accountReadyUid, setAccountReadyUid] = useState(null);
  const [cloudQuickSummary, setCloudQuickSummary] = useState(null);
  const [isOffline, setIsOffline] = useState(false);
  const [networkReady, setNetworkReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    let subscription = null;

    (async () => {
      try {
        if (ExpoNetwork?.getNetworkStateAsync) {
          const state = await ExpoNetwork.getNetworkStateAsync();
          if (!mounted) return;
          const offlineNow = !state?.isConnected || state?.isInternetReachable === false;
          setIsOffline(offlineNow);
          setNetworkReady(true);
          if (ExpoNetwork?.addNetworkStateListener) {
            subscription = ExpoNetwork.addNetworkStateListener((nextState) => {
              const offline = !nextState?.isConnected || nextState?.isInternetReachable === false;
              setIsOffline(offline);
              setNetworkReady(true);
            });
          }
        } else {
          setNetworkReady(true);
        }
      } catch {
        if (mounted) setNetworkReady(true);
      }
    })();

    return () => {
      mounted = false;
      if (subscription?.remove) subscription.remove();
    };
  }, []);

  const ensureOnlineForWrite = useCallback(
    (options = {}) => {
      if (!isOffline) return true;
      if (options?.allowOfflineAdd) return true;
      alertImportant(t('offline.readOnlyTitle'), t('offline.readOnlyBody'));
      return false;
    },
    [isOffline, t]
  );

  useEffect(() => {
    const Notifications = getNotificationsModule();
    if (!Notifications) return undefined;

    // Show incoming notifications while app is in foreground.
    if (typeof Notifications.setNotificationHandler === 'function') {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });
    }

    // Ensure Android channel exists for remote notifications.
    if (
      Platform.OS === 'android' &&
      typeof Notifications.setNotificationChannelAsync === 'function' &&
      Notifications.AndroidImportance
    ) {
      Notifications.setNotificationChannelAsync('default', {
        name: "Collect 'Em All",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#5C8DFF',
      }).catch(() => {});
    }

    let responseSub;
    if (typeof Notifications.addNotificationResponseReceivedListener === 'function') {
      responseSub = Notifications.addNotificationResponseReceivedListener((response) => {
        const deeplink = response?.notification?.request?.content?.data?.deeplink;
        if (deeplink) {
          Linking.openURL(String(deeplink)).catch(() => {});
        }
      });
    }

    return () => {
      if (responseSub?.remove) responseSub.remove();
    };
  }, []);

  const registerRemotePushToken = useCallback(async (options = {}) => {
    try {
      if (Platform.OS === 'web') return;
      if (!cloudConnected || !cloud?.user?.uid) return;
      const registerUrl = String(Env.PUSH_REGISTER_URL || '').trim();
      if (!registerUrl) return;
      const shouldRequestPermission = !!options?.requestPermission;

      const Notifications = getNotificationsModule();
      if (
        !Notifications?.getPermissionsAsync ||
        !Notifications?.getExpoPushTokenAsync ||
        !Notifications?.requestPermissionsAsync
      ) {
        return;
      }

      let permission = await Notifications.getPermissionsAsync();
      if (permission?.status !== 'granted' && shouldRequestPermission) {
        permission = await Notifications.requestPermissionsAsync();
      }
      if (permission?.status !== 'granted') {
        return;
      }

      const projectId = String(Env.EAS_PROJECT_ID || '').trim();
      const tokenResp = await Notifications.getExpoPushTokenAsync(
        projectId ? { projectId } : undefined
      );
      const token = String(tokenResp?.data || '').trim();
      if (!token || !token.startsWith('ExponentPushToken[')) return;

      const uid = String(cloud?.user?.uid || '').trim();
      if (!uid) return;

      const cacheKey = `push.registered.${uid}`;
      const cached = await storage.get(cacheKey, null);
      const now = Date.now();
      const REGISTER_TTL_MS = 24 * 60 * 60 * 1000;
      if (cached?.token === token && now - Number(cached?.at || 0) < REGISTER_TTL_MS) return;

      const body = {
        token,
        uid,
        email: String(cloud?.user?.email || '').trim(),
        platform: Platform.OS,
        appVariant: String(Env.APP_VARIANT || 'free').toLowerCase(),
        lastSeenAt: new Date().toISOString(),
      };
      const headers = { 'Content-Type': 'application/json' };
      const registerKey = String(Env.PUSH_REGISTER_KEY || '').trim();
      if (registerKey) headers['x-register-key'] = registerKey;

      const ctrl = new AbortController();
      const timeout = setTimeout(() => ctrl.abort(), 7000);
      try {
        const res = await fetch(registerUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
          signal: ctrl.signal,
        });
        if (!res.ok) {
          if (__DEV__) console.log('[push] register http error:', res.status);
          return;
        }
      } finally {
        clearTimeout(timeout);
      }

      await storage.set(cacheKey, { token, at: now });
      if (__DEV__) console.log('[push] token registered');
    } catch (e) {
      if (__DEV__) console.log('[push] register failed:', e?.message || e);
    }
  }, [cloudConnected, cloud?.user?.email, cloud?.user?.uid]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (Platform.OS === 'web') return;
        if (!cloudConnected || !cloud?.user?.uid) return;
        const uid = String(cloud?.user?.uid || '').trim();
        if (!uid) return;
        const promptKey = `push.permission.prompted.${uid}`;
        const promptedBefore = !!(await storage.get(promptKey, false));

        if (!promptedBefore) {
          await registerRemotePushToken({ requestPermission: true });
          if (!cancelled) await storage.set(promptKey, true);
          return;
        }

        await registerRemotePushToken({ requestPermission: false });
      } catch (e) {
        if (__DEV__) console.log('[push] init failed:', e?.message || e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [cloudConnected, cloud?.user?.uid, registerRemotePushToken]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const uid = cloud?.user?.uid || null;
      const email = String(cloud?.user?.email || '').trim();

      // Wait until account switching cleanup (if any) is completed.
      if (cloudConnected && uid && accountReadyUid && accountReadyUid !== uid) {
        return;
      }

      if (!cloudConnected || !uid) {
        setUserProfile(null);
        setProfileLoaded(true);
        return;
      }

      const uidKey = `profile.main.${uid}`;
      const cachedByUid = await storage.get(uidKey, null);
      const legacyCached = cachedByUid ? null : await storage.get('profile.main', null);
      const legacyEmail = String(legacyCached?.email || '').trim();
      const legacyMatches = !!email && !!legacyEmail && legacyEmail === email;
      const cachedProfile = cachedByUid || (legacyMatches ? legacyCached : null);
      const hasCachedProfile = !!cachedProfile;

      if (!cancelled && cachedProfile) {
        setUserProfile(cachedProfile);
        setProfileLoaded(true);
        if (!cachedByUid) {
          // Migrate legacy cache to uid-scoped cache to avoid cross-account leaks.
          try {
            await storage.set(uidKey, cachedProfile);
          } catch {}
        }
      }

      const normalizeProfile = (profile, user) => {
        const rawFirst = String(profile?.firstName ?? '').trim();
        const rawLast = String(profile?.lastName ?? '').trim();
        const rawEmail = String(profile?.email ?? user?.email ?? '').trim();
        const rawPhoto = String(profile?.photoUrl ?? user?.photoURL ?? '').trim();
        if (rawFirst && rawLast && rawEmail) {
          return {
            firstName: rawFirst,
            lastName: rawLast,
            email: rawEmail,
            photoUrl: rawPhoto,
          };
        }
        const display = String(user?.displayName ?? '').trim();
        if (!display || !rawEmail) return null;
        const parts = display.split(' ').filter(Boolean);
        if (!parts.length) return null;
        const firstName = parts[0];
        const lastName = parts.slice(1).join(' ') || '-';
        return {
          firstName,
          lastName,
          email: rawEmail,
          photoUrl: rawPhoto,
        };
      };

      let fallbackTimer = null;
      if (!hasCachedProfile) {
        setProfileLoaded(false);
        fallbackTimer = setTimeout(() => {
          if (!cancelled) setProfileLoaded(true);
        }, 1500);
      }
      try {
        const db = getFirebaseDb();
        const profile = await getUserProfile(db, uid);
        if (!cancelled) {
          if (profile) {
            const normalized = normalizeProfile(profile, cloud?.user);
            if (normalized) {
              setUserProfile(normalized);
              await storage.set(uidKey, normalized);
            } else {
              setUserProfile(profile);
              await storage.set(uidKey, profile);
            }
          } else if (cachedProfile) {
            setUserProfile(cachedProfile);
          } else {
            const fallback = normalizeProfile(null, cloud?.user);
            if (fallback) {
              setUserProfile(fallback);
              await storage.set(uidKey, fallback);
            }
          }
        }
      } catch (e) {
        if (__DEV__) console.warn('Profile load failed', e);
        if (!cancelled && cachedProfile) {
          setUserProfile(cachedProfile);
        } else if (!cancelled) {
          const fallback = normalizeProfile(null, cloud?.user);
          setUserProfile(fallback);
          if (fallback) await storage.set(uidKey, fallback);
        }
      } finally {
        if (fallbackTimer) clearTimeout(fallbackTimer);
        if (!cancelled) setProfileLoaded(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [accountReadyUid, cloud?.user?.email, cloud?.user?.uid, cloudConnected]);

  const updateCloudStatus = useAppStore((state) => state.updateCloudStatus);

  // Cloud meta polling: keep "last cloud update" fresh for conflict hints.
  useEffect(() => {
    if (!cloudConnected || !cloud?.user?.uid) return undefined;
    // Avoid background Firestore reads unless cloud auto-sync is enabled.
    if (!settings?.autoCloudSync) return undefined;
    let alive = true;

    const tick = async () => {
      try {
        const remoteUpdatedAt = await cloud?.getRemoteMetaUpdatedAt?.({ force: true });
        if (!alive) return;
        if (remoteUpdatedAt && remoteUpdatedAt !== cloudStatusState?.remoteUpdatedAt) {
          await updateCloudStatus?.({ remoteUpdatedAt });
        }
      } catch {}
    };

    void tick();
    const id = setInterval(tick, 5 * 60 * 1000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [
    cloud?.user?.uid,
    cloudConnected,
    cloudStatusState?.remoteUpdatedAt,
    settings?.autoCloudSync,
    updateCloudStatus,
  ]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const uid = cloud?.user?.uid || null;
      if (!cloudConnected || !uid || accountReadyUid !== uid) {
        if (!cancelled) setCloudQuickSummary(null);
        return;
      }

      setCloudQuickSummary(null);

      const cacheKey = `cloud.quickSummary.${uid}`;
      let cached = null;
      try {
        cached = await storage.get(cacheKey, null);
        if (!cancelled && cached && typeof cached === 'object') {
          setCloudQuickSummary(cached);
        }
      } catch {}

      const remote = await cloud?.getQuickSummary?.({ silent: true });
      if (cancelled) return;

      if (remote && typeof remote === 'object') {
        setCloudQuickSummary(remote);
        try {
          await storage.set(cacheKey, remote);
        } catch {}
        return;
      }

      if (!cached) {
        setCloudQuickSummary(null);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [accountReadyUid, cloud?.getQuickSummary, cloud?.user?.uid, cloudConnected]);

  // Profile (optional, local-first; synced when cloud sync is enabled)
  const [profileName, setProfileName] = useState('');
  const [profileNameModalOpen, setProfileNameModalOpen] = useState(false);
  const [profileNameDraft, setProfileNameDraft] = useState('');
  const [cloudCtaDismissed, setCloudCtaDismissed] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [collectionType, setCollectionType] = useState(null); // "comics" | "figures"
  const [view, setView] = useState('boot');
  const viewRef = useRef('boot');
  useEffect(() => {
    viewRef.current = view;
  }, [view]);
  const [requireCollectionSelect, setRequireCollectionSelect] = useState(false);
  const lastAuthUidRef = useRef(null);
  const didShowChooseTypeAfterConnectRef = useRef(false);

  const resetLocalForAccountSwitch = useCallback(async ({ fromUid, toUid } = {}) => {
    const MISSING = Symbol('missing');
    const accountCacheKey = (uid, key) => `account.cache.${uid}.${key}`;
    const accountKeys = [
      // Collections + favorites
      'collection',
      'favorites_comics',
      'figures',
      'favorites_figures',
      'manga',
      'favorites_manga',
      'model_cars',
      'favorites_modelcars',

      // App/user data
      'wishlist',
      'snapshots',
      'profile.name',
      'profile.main',
      'collection.type',

      // User-scoped prefs (avoid leaking between accounts)
      'settings',
      'fx.multi',
      'ui.ccy.display',
      'badges.state',
      'badges.events',
      'gamification.mastery',
      'gamification.itemMilestones',
      'gamification.streak',
      'gamification.weekly',
      'gamification.season',
      'gamification.dailyXp',

      // Cloud sync bookkeeping
      'cloud.localDirtyAt',
      'cloud.status',
      'cloud.auto.lastAt',
      'cloud.sync.backoffUntil',
      'cloud.sync.failCount',
      'cloud.sync.lastAlertAt',
    ];

    // 0) Snapshot current local data under the previous uid so we can restore it later.
    if (fromUid) {
      await Promise.all(
        accountKeys.map(async (key) => {
          const val = await storage.get(key, MISSING);
          if (val === MISSING) return;
          try {
            await storage.set(accountCacheKey(fromUid, key), val);
          } catch {}
        })
      );
    }

    // 1) Clear in-memory first to avoid UI flashes/leaks.
    try {
      useComicsStore.getState().setCollection([]);
      useComicsStore.getState().setFavorites([]);
    } catch {}
    try {
      useCardsStore.getState().setCards([]);
      useCardsStore.getState().setFavorites([]);
    } catch {}
    try {
      useFiguresStore.getState().setFigures([]);
      useFiguresStore.getState().setFavorites([]);
    } catch {}
    try {
      useMangaStore.getState().setManga([]);
      useMangaStore.getState().setFavorites([]);
    } catch {}
    try {
      useModelCarsStore.getState().setModelCars([]);
      useModelCarsStore.getState().setFavorites([]);
    } catch {}
    try {
      useAppStore.setState({
        wishlist: [],
        snapshots: [],
        localDirtyAt: 0,
        cloudStatus: { lastSyncAt: 0, lastDirection: null, remoteUpdatedAt: 0, hasConflict: false },
      });
    } catch {}

    try {
      setUserProfile(null);
      setProfileLoaded(false);
    } catch {}

    setProfileName('');
    setProfileNameDraft('');
    setCloudQuickSummary(null);
    setCollectionType(null);
    setRequireCollectionSelect(true);
    setView('chooseType');

    // Avoid stale backup pushes during the first-login sync effect.
    try {
      backupDataRef.current = null;
    } catch {}

    // 2) Clear persisted keys (best-effort; ignore failures).
    await Promise.all(
      accountKeys.map(async (k) => {
        try {
          await storage.del(k);
        } catch {}
      })
    );

    // 2b) Restore cached data for the new uid if we have it.
    if (toUid) {
      await Promise.all(
        accountKeys.map(async (key) => {
          const val = await storage.get(accountCacheKey(toUid, key), MISSING);
          if (val === MISSING) return;
          try {
            await storage.set(key, val);
          } catch {}
        })
      );
    }

    // Also clear uid-scoped caches for the previous user (if any).
    if (fromUid) {
      try {
        await storage.del(`profile.main.${fromUid}`);
      } catch {}
      try {
        await storage.del(`cloud.initialSync.done.${fromUid}`);
      } catch {}
    }
    if (toUid) {
      try {
        await storage.del(`cloud.initialSync.done.${toUid}`);
      } catch {}
    }

    // Re-hydrate stores from the now-clean storage to keep everything consistent.
    try {
      await hydrateAllStores();
    } catch {}
  }, []);

  useEffect(() => {
    if (!cloudConnected) return;
    const fn = String(userProfile?.firstName ?? '').trim();
    const ln = String(userProfile?.lastName ?? '').trim();
    if (!fn || !ln) return;
    const display = `${fn} ${ln}`.trim();
    if (!display) return;
    setProfileName(display);
    storage.set('profile.name', display);
  }, [cloudConnected, userProfile?.firstName, userProfile?.lastName]);

  const onboardingCheckedRef = useRef(false);
  const initialRouteSetRef = useRef(false);

  useEffect(() => {
    (async () => {
      const saved = await storage.get('profile.name', '');
      const val = typeof saved === 'string' ? saved : '';
      setProfileName(val);
      setProfileNameDraft(val);

      const cta = await storage.get('ui.cloudCta.dismissed', false);
      setCloudCtaDismissed(!!cta);
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (onboardingCheckedRef.current) return;
    onboardingCheckedRef.current = true;

    (async () => {
      const done = await storage.get('onboarding.done', false);
      if (!done && (!collectionType || view === 'chooseType')) {
        // Use entry gate as the first screen (instead of onboarding).
        setView('account_gate');
      }
    })();
  }, [collectionType, hydrated, view]);

  // Entry gate enforcement: require sign-in before showing app UI.
  useEffect(() => {
    if (!hydrated) return;
    if (!cloud?.ready) return;
    if (view === 'lock') return;
    if (view === 'account_form' && !cloudConnected) return; // don't interrupt while typing

    (async () => {
      if (!cloudConnected) {
        didShowChooseTypeAfterConnectRef.current = false;
        setAccountReadyUid(null);
        setView('account_gate');
        return;
      }

      // Email doğrulama zorunluluğu
      const user = cloud?.user;
      const isEmailProvider = !!user?.providerData?.find((p) => p.providerId === 'password');
      if (isEmailProvider && user && user.emailVerified === false) {
        await cloud?.disconnect?.();
        setAccountMode('signin');
        setRequireCollectionSelect(false);
        setView('account_gate');
        return;
      }

      // Profile loads asynchronously; do not block navigation flow on it.

      const uid = user?.uid || null;
      if (!uid) {
        didShowChooseTypeAfterConnectRef.current = false;
        setAccountReadyUid(null);
        lastAuthUidRef.current = null;
        setRequireCollectionSelect(false);
      } else if (lastAuthUidRef.current !== uid) {
        lastAuthUidRef.current = uid;

        // Account isolation: if the signed-in uid is different from the last uid used on this device,
        // wipe local caches to avoid leaking collections/profiles across accounts.
        try {
          const storedUid = await storage.get('auth.lastUid', null);
          const storedEmail = await storage.get('auth.lastEmail', null);
          const lastUid = typeof storedUid === 'string' && storedUid.trim() ? storedUid.trim() : null;
          const lastEmail =
            typeof storedEmail === 'string' && storedEmail.trim() ? storedEmail.trim() : null;
          const currentEmail = String(user?.email || '').trim();

          const legacyProfile = await storage.get('profile.main', null);
          const legacyEmail = String(legacyProfile?.email || '').trim();
          const emailMismatch =
            !!currentEmail &&
            ((!!lastEmail && lastEmail !== currentEmail) ||
              (!!legacyEmail && legacyEmail !== currentEmail));

          if ((lastUid && lastUid !== uid) || (!lastUid && emailMismatch)) {
            await resetLocalForAccountSwitch({ fromUid: lastUid, toUid: uid });
          }

          await storage.set('auth.lastUid', uid);
          if (currentEmail) await storage.set('auth.lastEmail', currentEmail);
        } catch {}

        setAccountReadyUid(uid);
      }

      // Ensure accountReadyUid is set for the current user even if this is the same uid as last time.
      if (accountReadyUid !== uid) {
        try {
          const currentEmail = String(user?.email || '').trim();
          await storage.set('auth.lastUid', uid);
          if (currentEmail) await storage.set('auth.lastEmail', currentEmail);
        } catch {}
        setAccountReadyUid(uid);
      }

      // After (re)connecting, always show type selection once.
      if (!didShowChooseTypeAfterConnectRef.current) {
        didShowChooseTypeAfterConnectRef.current = true;
        setRequireCollectionSelect(true);
        setView('chooseType');
        return;
      }
      if (requireCollectionSelect) {
        if (view !== 'chooseType') setView('chooseType');
        return;
      }

      if (!initialRouteSetRef.current) {
        initialRouteSetRef.current = true;
        if (!collectionType) setView('chooseType');
      }
    })();
  }, [
    cloud?.ready,
    cloudConnected,
    collectionType,
    hydrated,
    accountReadyUid,
    profileLoaded,
    resetLocalForAccountSwitch,
    requireCollectionSelect,
    userProfile,
    view,
  ]);

  // Profile completion screen removed from auto-flow; keep only manual edits.

  useEffect(() => {
    if (cloudConnected) return;
    lastAuthUidRef.current = null;
    didShowChooseTypeAfterConnectRef.current = false;
    setAccountReadyUid(null);
    setCloudQuickSummary(null);
    setRequireCollectionSelect(false);
  }, [cloudConnected]);
  // Profil adı modalı (ilk girişte veya eksikse)
  if (!overrideScreen && profileNameModalOpen) {
    overrideScreen = (
      <SafeAreaView
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: theme.bg,
        }}
      >
        <Text style={{ color: theme.text, fontSize: 22, fontWeight: '900', marginBottom: 16 }}>
          {t('profile.displayName.title')}
        </Text>
        <Text style={{ color: theme.sub, fontSize: 16, textAlign: 'center', marginBottom: 24 }}>
          Lütfen uygulamada görünecek adınızı girin.
        </Text>
        <TextInput
          value={profileNameDraft}
          onChangeText={setProfileNameDraft}
          placeholder="Adınız"
          placeholderTextColor={theme.sub}
          style={{
            borderWidth: 1,
            borderColor: theme.line,
            backgroundColor: theme.bg,
            color: theme.text,
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 12,
            fontSize: 18,
            minWidth: 220,
            marginBottom: 18,
          }}
        />
        <Button
          title="Kaydet"
          onPress={async () => {
            const name = profileNameDraft.trim();
            if (!name) return alertImportant(t('profile.displayName.required'));
            setProfileName(name);
            setProfileNameModalOpen(false);
            // Firestore'a yaz
            try {
              const db = getFirebaseDb();
              const uid = cloud?.user?.uid;
              if (db && uid) {
                await setDoc(
                  doc(db, 'users', uid, 'meta', 'main'),
                  {
                    displayName: name,
                    createdAt: serverTimestamp(),
                    updatedAt: serverTimestamp(),
                  },
                  { merge: true }
                );
                await setDoc(
                  doc(db, 'users', uid, 'settings', 'main'),
                  {
                    profileName: name,
                    updatedAt: serverTimestamp(),
                  },
                  { merge: true }
                );
              }
              // Firebase Auth profilini de güncelle
              if (cloud?.user?.updateProfile) {
                await cloud.user.updateProfile({ displayName: name });
              }
            } catch (e) {
              alertImportant(t('profile.displayName.saveFailed'), String(e?.message || e));
            }
          }}
          color={theme.primary}
        />
      </SafeAreaView>
    );
  }

  if (!overrideScreen && profileEditOpen) {
    overrideScreen = (
      <ProfileCompletionScreen
        theme={theme}
        user={cloud?.user}
        initialProfile={userProfile}
        onDone={(p) => {
          setUserProfile(p);
          setProfileLoaded(true);
          const display = `${p?.firstName || ''} ${p?.lastName || ''}`.trim();
          if (display) {
            setProfileName(display);
            storage.set('profile.name', display);
          }
          try {
            const uid = cloud?.user?.uid;
            if (uid) storage.set(`profile.main.${uid}`, p);
          } catch {}

          if (profileEditOpen) {
            setProfileEditOpen(false);
            pushOverlay('profile');
            return;
          }

          const startView = 'chooseType';
          setView(startView);
        }}
        onSignOut={async () => {
          setProfileEditOpen(false);
          await cloud?.disconnect?.();
          setView('account_gate');
        }}
      />
    );
  }

  // ? ZUSTAND STORE HOOKS
  const {
    collection,
    collectionAll,
    setCollection: setCollectionInStore,
    addComic: addComicToStore,
    updateComic: updateComicInStore,
    deleteComic: deleteComicFromStore,
  } = useComics();
  const { toggleFavorite: toggleComicFavorite } = useComicsFavorites();

  // Cards hooks
  const {
    cards,
    setCards: setCardsInStore,
    addCard: addCardToStore,
    updateCard: updateCardInStore,
    deleteCard: deleteCardFromStore,
  } = useCards();
  const { favorites: cardFavorites, toggleFavorite: toggleCardFavorite } = useCardsFavorites();

  // Figures hooks
  const {
    figures,
    figuresAll,
    setFigures: setFiguresInStore,
    addFigure: addFigureToStore,
    updateFigure: updateFigureInStore,
    deleteFigure: deleteFigureFromStore,
  } = useFigures();
  const { toggleFavorite: toggleFigureFavorite } = useFiguresFavorites();

  // Model Cars hooks
  const {
    modelCars,
    modelCarsAll,
    setModelCars: setModelCarsInStore,
    addModelCar: addModelCarToStore,
    updateModelCar: updateModelCarInStore,
    deleteModelCar: deleteModelCarFromStore,
  } = useModelCars();
  const { favorites: modelCarFavorites, toggleFavorite: toggleModelCarFavoriteStore } =
    useModelCarsFavorites();

  // Manga hooks
  const {
    manga,
    mangaAll,
    setManga: setMangaInStore,
    addManga: addMangaToStore,
    updateManga: updateMangaInStore,
    deleteManga: deleteMangaFromStore,
  } = useManga();
  const { favorites: mangaFavorites, toggleFavorite: toggleMangaFavorite } = useMangaFavorites();
  const { filters: cardFilters, ...cardFilterActions } = useCardsFilters();
  const {
    viewMode: viewModeCards,
    setViewMode: setViewModeCards,
    filtersOpen: filtersOpenCards,
    setFiltersOpen: setFiltersOpenCards,
  } = useCardsUI();
  const { viewMode: viewModeManga } = useMangaUI();

  // Grading store actions
  const addGrade = useGradingStore((state) => state.addGrade);
  const updateGrade = useGradingStore((state) => state.updateGrade);
  const removeGrade = useGradingStore((state) => state.removeGrade);

  // App-level state via Zustand (no UI change)
  const {
    wishlist: wishlistAll,
    setWishlist: setWishlistInStore,
    addWish: addWishInStore,
    updateWish: updateWishInStore,
    deleteWish: deleteWishInStore,
    editingWish,
    setEditingWish,
    fx, // multi-currency
    setFx,
    displayCcy, // currency preference
    setDisplayCcy,
    badges,
    badgeEvents,
    mastery,
    itemMilestones,
    badgeToastQueue,
    recordBadgeEvent,
    consumeBadgeToast,
    clearBadgeToastQueue,
    evaluateBadges,
    cloudStatus: cloudStatusState,
    localDirtyAt,
    clearLocalDirty,
    streak,
    weekly,
    season,
    dailyXp,
    recordStreakActivity,
    bumpWeeklyTask,
  } = useAppStore();

  const wishlist = React.useMemo(
    () => ensureArray(wishlistAll).filter((item) => !item?.deletedAt),
    [wishlistAll]
  );

  // Hızlı başlık (Toplam Değer / Maliyet / Kar-Zarar) panelini kapat/aç
  const SHOW_QUICK_PANEL = true;

  // FlatList performance props hook with adaptive sizing
  // NOTE: Use base store sizes here (avoid referencing derived vars before init).
  const listPerfProps = useListPerfProps(collectionAll?.length || 50, viewModeComics);
  const figureListPerfProps = useListPerfProps(figuresAll?.length || 50, viewModeFigures);
  const modelCarListPerfProps = useListPerfProps(modelCarsAll?.length || 50, viewModeModelCars);

  // Favorites count is typically smaller (3-column grid view)
  const favoritesCount = React.useMemo(() => {
    if (collectionType === 'comics') return favorites?.length || 10;
    if (collectionType === 'figures') return figureFavorites?.length || 10;
    if (collectionType === 'modelcars') return modelCarFavorites?.length || 10;
    if (collectionType === 'manga') return mangaFavorites?.length || 10;
    return 10;
  }, [collectionType, favorites, figureFavorites, modelCarFavorites, mangaFavorites]);

  const favoritesListPerfProps = useListPerfProps(favoritesCount, 'covers');

  const LARGE_LIST_THRESHOLD = 120;
  const isLargeGrid = useCallback(
    (count, mode) => count >= LARGE_LIST_THRESHOLD && (mode === 'grid' || mode === 'covers'),
    []
  );
  const [showComicsSkeleton, setShowComicsSkeleton] = useState(false);
  const [showFiguresSkeleton, setShowFiguresSkeleton] = useState(false);
  const [showModelCarsSkeleton, setShowModelCarsSkeleton] = useState(false);

  useEffect(() => {
    if (collectionType !== 'comics' || view !== 'library') {
      setShowComicsSkeleton(false);
      return;
    }
    if (!isLargeGrid(collectionAll?.length || 0, viewModeComics)) {
      setShowComicsSkeleton(false);
      return;
    }
    setShowComicsSkeleton(true);
    const timer = setTimeout(() => setShowComicsSkeleton(false), 300);
    return () => clearTimeout(timer);
  }, [collectionType, view, viewModeComics, collectionAll?.length, isLargeGrid]);

  useEffect(() => {
    if (collectionType !== 'figures' || view !== 'figures_home') {
      setShowFiguresSkeleton(false);
      return;
    }
    if (!isLargeGrid(figuresAll?.length || 0, viewModeFigures)) {
      setShowFiguresSkeleton(false);
      return;
    }
    setShowFiguresSkeleton(true);
    const timer = setTimeout(() => setShowFiguresSkeleton(false), 300);
    return () => clearTimeout(timer);
  }, [collectionType, view, viewModeFigures, figuresAll?.length, isLargeGrid]);

  useEffect(() => {
    if (collectionType !== 'modelcars' || view !== 'modelcars_home') {
      setShowModelCarsSkeleton(false);
      return;
    }
    if (!isLargeGrid(modelCarsAll?.length || 0, viewModeModelCars)) {
      setShowModelCarsSkeleton(false);
      return;
    }
    setShowModelCarsSkeleton(true);
    const timer = setTimeout(() => setShowModelCarsSkeleton(false), 300);
    return () => clearTimeout(timer);
  }, [collectionType, view, viewModeModelCars, modelCarsAll?.length, isLargeGrid]);

  const renderGridSkeleton = useCallback(
    (mode) => {
      const isCovers = mode === 'covers';
      const columns = isCovers ? 3 : 2;
      const height = isCovers ? 180 : 140;
      const widthStyle = isCovers ? '31%' : '48%';
      const count = columns * 4;
      return (
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          {Array.from({ length: count }).map((_, index) => (
            <View
              key={`grid-skel-${columns}-${index}`}
              style={{ width: widthStyle, marginBottom: 12 }}
            >
              <SkeletonLoader width="100%" height={height} borderRadius={12} theme={theme} />
              <SkeletonLoader
                width="90%"
                height={12}
                borderRadius={6}
                theme={theme}
                style={{ marginTop: 8 }}
              />
              <SkeletonLoader
                width="70%"
                height={10}
                borderRadius={6}
                theme={theme}
                style={{ marginTop: 6 }}
              />
            </View>
          ))}
        </View>
      );
    },
    [theme]
  );

  // StatusBar: Android arkaplan ve ikon rengi
  useEffect(() => {
    if (Platform.OS === 'android') {
      RNStatusBar.setBackgroundColor(theme.card);
      RNStatusBar.setBarStyle(pref === 'dark' ? 'light-content' : 'dark-content');
    }
  }, [theme, pref]);

  const barStyle = React.useMemo(() => {
    // Kullanıcı açıkça "light/dark" seçtiyse ona saygı duy
    if (pref === 'dark') return 'light';
    if (pref === 'light') return 'dark';

    // Diğer temalarda (ör. "geek" veya sistem) bg renginin parlaklığına göre karar ver
    const hex = (theme.bg || '#000').replace('#', '');
    const r = parseInt(hex.slice(0, 2), 16) || 0;
    const g = parseInt(hex.slice(2, 4), 16) || 0;
    const b = parseInt(hex.slice(4, 6), 16) || 0;
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance < 0.5 ? 'light' : 'dark'; // expo-status-bar beklediği değerler
  }, [pref, theme.bg]);

  // ? Store'dan favorites'leri al (collection, figures, modelCars yukarda hooks'tan geldi)
  const { favorites: comicFavorites } = useComicsFavorites();
  const { favorites: figureFavorites } = useFiguresFavorites();
  const { favorites: carFavorites } = useModelCarsFavorites();

  // Backward compatibility: collectionType'a göre favorites döndür
  const favorites =
    collectionType === 'comics'
      ? comicFavorites
      : collectionType === 'cards'
        ? cardFavorites
      : collectionType === 'figures'
        ? figureFavorites
        : collectionType === 'manga'
          ? mangaFavorites
          : carFavorites;

  const favoritesSet = React.useMemo(() => new Set(ensureArray(favorites)), [favorites]);
  // fx ve displayCcy artık store'dan geliyor

  const totalFavoritesCount = React.useMemo(() => {
    const a = Array.isArray(comicFavorites) ? comicFavorites.length : 0;
    const b = Array.isArray(cardFavorites) ? cardFavorites.length : 0;
    const c = Array.isArray(figureFavorites) ? figureFavorites.length : 0;
    const d = Array.isArray(carFavorites) ? carFavorites.length : 0;
    const e = Array.isArray(mangaFavorites) ? mangaFavorites.length : 0;
    return a + b + c + d + e;
  }, [carFavorites, cardFavorites, comicFavorites, figureFavorites, mangaFavorites]);

  const profileCompleteForBadges = React.useMemo(() => {
    const firstName = String(userProfile?.firstName ?? '').trim();
    const lastName = String(userProfile?.lastName ?? '').trim();
    const email = String(userProfile?.email ?? cloud?.user?.email ?? '').trim();
    const photoUrl = String(userProfile?.photoUrl ?? cloud?.user?.photoURL ?? '').trim();
    return !!(firstName && lastName && email && photoUrl);
  }, [
    cloud?.user?.email,
    cloud?.user?.photoURL,
    userProfile?.email,
    userProfile?.firstName,
    userProfile?.lastName,
    userProfile?.photoUrl,
  ]);

  const badgeEvalInitializedRef = useRef(false);
  const [badgePopupsEnabled, setBadgePopupsEnabled] = useState(false);
  const badgePopupsEnabledRef = useRef(false);
  const prevCloudConnectedRef = useRef(cloudConnected);

  const enableBadgePopups = useCallback(() => {
    if (badgePopupsEnabledRef.current) return;
    badgePopupsEnabledRef.current = true;
    setBadgePopupsEnabled(true);
    clearBadgeToastQueue?.();
  }, [clearBadgeToastQueue]);

  useEffect(() => {
    if (!hydrated) return;
    clearBadgeToastQueue?.();
  }, [clearBadgeToastQueue, hydrated]);

  useEffect(() => {
    const prev = prevCloudConnectedRef.current;
    if (!prev && cloudConnected) {
      clearBadgeToastQueue?.();
      badgePopupsEnabledRef.current = false;
      setBadgePopupsEnabled(false);
    }
    prevCloudConnectedRef.current = cloudConnected;
  }, [clearBadgeToastQueue, cloudConnected]);
  useEffect(() => {
    if (!evaluateBadges) return;
    const comicsCount = Array.isArray(collection) ? collection.length : 0;
    const figuresCount = Array.isArray(figures) ? figures.length : 0;
    const modelCarsCount = Array.isArray(modelCars) ? modelCars.length : 0;
    const mangaCount = Array.isArray(manga) ? manga.length : 0;
    const notify = badgeEvalInitializedRef.current === true;
    evaluateBadges(
      {
        comicsCount,
        figuresCount,
        modelCarsCount,
        mangaCount,
        favoritesCount: totalFavoritesCount,
        profileComplete: profileCompleteForBadges,
      },
      { notify }
    );
    badgeEvalInitializedRef.current = true;
  }, [
    collection?.length,
    evaluateBadges,
    figures?.length,
    modelCars?.length,
    manga?.length,
    profileCompleteForBadges,
    totalFavoritesCount,
  ]);

  const showNextBadgeUnlock = React.useCallback(() => {
    if (!badgePopupsEnabledRef.current || !badgePopupsEnabled) return;
    if (badgeUnlockOpen) return;
    if (showRecommendations || recommendationPending) return;
    if (!badgeToastQueue || !badgeToastQueue.length) return;
    const item = consumeBadgeToast?.();
    if (!item?.badgeId) return;
    setBadgeUnlockId(item.badgeId);
    setBadgeUnlockOpen(true);
  }, [
    badgePopupsEnabled,
    badgeToastQueue?.length,
    badgeUnlockOpen,
    consumeBadgeToast,
    showRecommendations,
    recommendationPending,
  ]);

  useEffect(() => {
    showNextBadgeUnlock();
  }, [showNextBadgeUnlock]);

  const closeBadgeUnlock = React.useCallback(() => {
    setBadgeUnlockOpen(false);
    setBadgeUnlockId(null);
    setTimeout(() => showNextBadgeUnlock(), 220);
  }, [showNextBadgeUnlock]);

  const badgeUnlockBadge = React.useMemo(
    () => (badgeUnlockId ? getBadgeById(badgeUnlockId) : null),
    [badgeUnlockId]
  );
  const badgeUnlockModal = (
    <BadgeUnlockModal
      visible={badgeUnlockOpen}
      badge={badgeUnlockBadge}
      theme={theme}
      level={badges?.level}
      onClose={closeBadgeUnlock}
    />
  );

  const badgeSummary = React.useMemo(() => {
    const unlockedCount =
      badges?.unlocked && typeof badges.unlocked === 'object'
        ? Object.keys(badges.unlocked).length
        : 0;
    return { level: badges?.level || 1, unlockedCount, totalCount: BADGE_CATALOG.length };
  }, [badges?.level, badges?.unlocked, badges?.updatedAt]);

  const getBackupData = React.useCallback(
    () => ({
      app: 'CollectionApp',
      exportedAt: new Date().toISOString(),
      schemaVersion: 1,
      collection: collectionAll,
      figures: figuresAll,
      modelCars: modelCarsAll,
      manga: mangaAll,
      favorites_comics: comicFavorites,
      favorites_figures: figureFavorites,
      favorites_modelcars: carFavorites,
      favorites_manga: mangaFavorites,
      fx, // multi-currency
      displayCcy, // currency preference
      settings,
      wishlist: wishlistAll,
      language: i18n.language,
      collectionType,
      profileName,
      badges,
      badgeEvents,
      mastery,
      itemMilestones,
    }),
    [
      collectionAll,
      figuresAll,
      modelCarsAll,
      mangaAll,
      comicFavorites,
      figureFavorites,
      carFavorites,
      mangaFavorites,
      fx, // multi-currency
      displayCcy, // currency preference
      settings,
      wishlistAll,
      collectionType,
      profileName,
      badges,
      badgeEvents,
      mastery,
      itemMilestones,
    ]
  );

  const backupDataRef = useRef(null);
  useEffect(() => {
    backupDataRef.current = getBackupData();
  }, [getBackupData]);

  const getItemKey = React.useCallback((item, type) => {
    if (!item) return null;
    if (item.id) return String(item.id);
    if ((type === 'comics' || type === 'manga') && item.isbn) return String(item.isbn);
    if (item.createdAt) return String(item.createdAt);
    if (item.title) return String(item.title);
    if (item.name) return String(item.name);
    return null;
  }, []);

  const getItemUpdatedAt = React.useCallback((item) => {
    if (!item) return 0;
    const rawUpdated =
      item.updatedAt ||
      item.updated_at ||
      item.modifiedAt ||
      item.modified_at ||
      item.createdAt ||
      0;
    const rawDeleted = item.deletedAt || item.deleted_at || 0;
    const updatedNum = Number(rawUpdated);
    const deletedNum = Number(rawDeleted);
    const updatedAt = Number.isFinite(updatedNum) ? updatedNum : 0;
    const deletedAt = Number.isFinite(deletedNum) ? deletedNum : 0;
    return Math.max(updatedAt, deletedAt);
  }, []);

  const mergeByUpdatedAt = React.useCallback(
    (localItems, remoteItems, type) => {
      const out = [];
      const index = new Map();
      const pushItem = (item) => {
        if (!item) return;
        const key = getItemKey(item, type);
        if (!key) {
          out.push(item);
          return;
        }
        if (!index.has(key)) {
          index.set(key, out.length);
          out.push(item);
          return;
        }
        const idx = index.get(key);
        const existing = out[idx];
        if (getItemUpdatedAt(item) >= getItemUpdatedAt(existing)) {
          out[idx] = item;
        }
      };
      ensureArray(localItems).forEach(pushItem);
      ensureArray(remoteItems).forEach(pushItem);
      return out;
    },
    [getItemKey, getItemUpdatedAt]
  );

  const applyCloudPayload = React.useCallback(
    async (data, options = {}) => {
      if (!data) return false;
      try {
        const mode = options?.mode === 'replace' ? 'replace' : 'merge';

        const remoteCollection = ensureArray(data.collection || data.comics || []);
        const remoteFigures = ensureArray(data.figures || []);
        const remoteModelCars = ensureArray(
          data.modelCars || data.modelcars || data.model_cars || []
        );
        const remoteWishlist = ensureArray(data.wishlist || []);
        const remoteManga = ensureArray(data.manga || data.mangas || []);

        // Safety: keep only manga items; also drop overlaps if a payload accidentally contains comics inside manga.
        const comicKeys = new Set();
        remoteCollection.forEach((it) => {
          const id = String(it?.id || '').trim();
          const isbn = String(it?.isbn || '').trim();
          if (id) comicKeys.add(id);
          if (isbn) comicKeys.add(isbn);
        });

        const isMangaItem = (it) => {
          if (!it || typeof it !== 'object') return false;
          const ct = it.collectionType;
          if (ct) return String(ct) === 'manga';
          if (it.isManga === true) return true;
          const id = String(it.id || '').toLowerCase();
          return id.startsWith('manga-');
        };

        const safeRemoteManga = remoteManga
          .filter(isMangaItem)
          .filter((it) => {
            const id = String(it?.id || '').trim();
            const isbn = String(it?.isbn || '').trim();
            if (!id && !isbn) return true;
            return !comicKeys.has(id) && !comicKeys.has(isbn);
          })
          .map((it) => ({ ...it, collectionType: 'manga' }));

        const mergedCollection =
          mode === 'replace'
            ? remoteCollection
            : mergeByUpdatedAt(collectionAll, remoteCollection, 'comics');
        const mergedFigures =
          mode === 'replace'
            ? remoteFigures
            : mergeByUpdatedAt(figuresAll, remoteFigures, 'figures');
        const mergedModelCars =
          mode === 'replace'
            ? remoteModelCars
            : mergeByUpdatedAt(modelCarsAll, remoteModelCars, 'modelcars');
        const mergedWishlist =
          mode === 'replace'
            ? remoteWishlist
            : mergeByUpdatedAt(wishlistAll, remoteWishlist, 'wishlist');
        const mergedManga =
          mode === 'replace'
            ? safeRemoteManga
            : mergeByUpdatedAt(mangaAll, safeRemoteManga, 'manga');

        await storage.set('collection', mergedCollection);
        await storage.set('figures', mergedFigures);
        await storage.set('model_cars', mergedModelCars);
        await storage.set('wishlist', mergedWishlist);
        await storage.set('manga', mergedManga);

        if (typeof data.profileName === 'string') {
          await storage.set('profile.name', data.profileName);
          try {
            setProfileName(data.profileName);
          } catch {}
        }

        if (data.settings && typeof data.settings === 'object') {
          await storage.set('settings', data.settings);
          try {
            // guard: App.js has multiple refactors, keep runtime-safe
            if (typeof setSettings === 'function')
              setSettings((prev) => ({ ...prev, ...(data.settings || {}) }));
          } catch {}
        }
        if (data.fx && typeof data.fx === 'object') await storage.set('fx.multi', data.fx);
        if (typeof data.displayCcy === 'string')
          await storage.set('ui.ccy.display', data.displayCcy);

        if (Array.isArray(data.favorites_comics))
          await storage.set('favorites_comics', data.favorites_comics);
        if (Array.isArray(data.favorites_figures))
          await storage.set('favorites_figures', data.favorites_figures);
        if (Array.isArray(data.favorites_modelcars))
          await storage.set('favorites_modelcars', data.favorites_modelcars);
        if (Array.isArray(data.favorites_manga))
          await storage.set('favorites_manga', data.favorites_manga);

        if (data.badges && typeof data.badges === 'object')
          await storage.set('badges.state', data.badges);
        if (data.badgeEvents && typeof data.badgeEvents === 'object')
          await storage.set('badges.events', data.badgeEvents);
        if (data.mastery && typeof data.mastery === 'object')
          await storage.set('gamification.mastery', data.mastery);
        if (data.itemMilestones && typeof data.itemMilestones === 'object')
          await storage.set('gamification.itemMilestones', data.itemMilestones);

        if (typeof data.language === 'string' && data.language) {
          await storage.set('ui.lang', data.language);
          await i18n.changeLanguage(data.language);
        }

        await hydrateAllStores();
        const savedType = await storage.get('collection.type', null);
        setCollectionType(savedType);
        try {
          await clearLocalDirty?.();
        } catch {}

        if (!options?.silent) {
          alertInfo(t('cloud.restore.success.title', 'Geri yükleme tamamlandı'));
        }
        return true;
      } catch (e) {
        if (!options?.silent) alertImportant(t('cloud.sync.failed.title'), String(e?.message || e));
        return false;
      }
    },
    [
      clearLocalDirty,
      collectionAll,
      figuresAll,
      hydrateAllStores,
      i18n,
      mangaAll,
      mergeByUpdatedAt,
      modelCarsAll,
      setCollectionType,
      setProfileName,
      setSettings,
      t,
      wishlistAll,
    ]
  );

  const cloudSyncNow = React.useCallback(
    async (options = {}) => {
      if (isOffline) {
        if (!options?.silent) alertImportant(t('offline.readOnlyTitle'), t('offline.readOnlyBody'));
        return false;
      }
      if (!cloudConnected) {
        if (!options?.silent) alertImportant(t('cloud.notConnected'));
        return false;
      }
      const now = Date.now();
      const backoffUntil = Number((await storage.get('cloud.sync.backoffUntil', 0)) || 0);
      if (backoffUntil && now < backoffUntil) {
        if (!options?.silent) {
          const minutes = Math.max(1, Math.ceil((backoffUntil - now) / 60000));
          alertImportant(t('cloud.sync.backoff.title'), t('cloud.sync.backoff.body', { minutes }));
        }
        return false;
      }
      const data = backupDataRef.current || getBackupData();
      let ok = false;
      let errMessage = null;
      try {
        const lastSyncAt = Number(cloudStatusState?.lastSyncAt || 0);
        ok = await cloud.pushAll(data, { ...options, deltaSinceMs: lastSyncAt });
      } catch (err) {
        errMessage = String(err?.message || err);
      }
      if (ok) {
        await storage.set('cloud.sync.backoffUntil', 0);
        await storage.set('cloud.sync.failCount', 0);
        try {
          await recordBadgeEvent?.('cloud_sync_done');
        } catch {}
        try {
          await recordStreakActivity?.();
          await bumpWeeklyTask?.('cloud_sync', 1);
        } catch {}
        try {
          const remoteUpdatedAt =
            (await cloud?.getRemoteMetaUpdatedAt?.({ force: true })) || Date.now();
          await updateCloudStatus?.({
            lastSyncAt: Date.now(),
            lastDirection: 'push',
            remoteUpdatedAt,
            hasConflict: false,
            lastError: null,
          });
          await clearLocalDirty?.();
        } catch {}
        try {
          const optIn = !!settings?.leaderboardOptIn;
          if (optIn) {
            await cloud?.upsertLeaderboard?.({
              totalXp: Number(badges?.totalXp || 0),
              level: Number(badges?.level || 1),
              seasonXp: Number(season?.xp || 0),
            });
          }
        } catch {}
      } else {
        try {
          await updateCloudStatus?.({ lastError: 'push_failed' });
        } catch {}
        try {
          const failCount = Number((await storage.get('cloud.sync.failCount', 0)) || 0) + 1;
          // Backoff durations (avoid burning Firestore free-tier quotas on repeated failures).
          const delays = [120_000, 600_000, 1_800_000, 7_200_000, 21_600_000];
          const delay = delays[Math.min(failCount - 1, delays.length - 1)];
          await storage.set('cloud.sync.failCount', failCount);
          await storage.set('cloud.sync.backoffUntil', Date.now() + delay);
        } catch {}
        if (!options?.silent) {
          const lastAlertAt = Number((await storage.get('cloud.sync.lastAlertAt', 0)) || 0);
          if (now - lastAlertAt > 60_000) {
            await storage.set('cloud.sync.lastAlertAt', now);
            alertImportant(
              t('cloud.sync.failed.title'),
              errMessage || t('cloud.sync.failed.title')
            );
          }
        }
      }
      return ok;
    },
    [
      alertImportant,
      bumpWeeklyTask,
      clearLocalDirty,
      cloudStatusState?.lastSyncAt,
      cloud,
      cloudConnected,
      getBackupData,
      isOffline,
      recordBadgeEvent,
      recordStreakActivity,
      storage,
      t,
      updateCloudStatus,
    ]
  );

  const driveBackupNow = React.useCallback(async () => {
    if (isOffline) {
      alertImportant(t('offline.readOnlyTitle'), t('offline.readOnlyBody'));
      return false;
    }
    const payload = getBackupData();
    const ok = await drive?.backupNow?.(payload);
    if (ok) {
      alertInfo(t('menu.drive.backup.doneTitle'), t('menu.drive.backup.doneMessage'));
    }
    return ok;
  }, [alertImportant, drive, getBackupData, isOffline, t]);

  const driveRestoreFromDrive = React.useCallback(async () => {
    if (isOffline) {
      alertImportant(t('offline.readOnlyTitle'), t('offline.readOnlyBody'));
      return false;
    }
    const data = await drive?.restoreNow?.();
    if (!data) return false;
    const ok = await applyCloudPayload(data, { mode: 'replace' });
    if (ok) {
      alertInfo(t('menu.drive.restore.doneTitle'), t('menu.drive.restore.doneMessage'));
    }
    return ok;
  }, [alertImportant, applyCloudPayload, drive, isOffline, t]);

  // Google ile giriş yapınca ilk bağlantıda otomatik senkron (merge yaklaşımı)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!cloudConnected || !cloud?.user?.uid) return;
      // Only run the "first login merge" when cloud auto-sync is enabled (opt-in).
      if (!settings?.autoCloudSync) return;
      const uid = cloud.user.uid;
      // Prevent cross-account leaks: wait until account switching cleanup is completed for this uid.
      if (accountReadyUid !== uid) return;
      const key = `cloud.initialSync.done.${uid}`;
      const done = await storage.get(key, false);
      if (done) return;
      if (!hydrated) return;

      // Auto sync'i aç (kullanıcı her seferinde uğraşmasın)
      // Note: autoCloudSync is opt-in (do not enable automatically).

      // Remote + local birleştir: önce local'i push (silmez), sonra remote'u pull+apply
      const local = backupDataRef.current || {};
      const localHasAny =
        (Array.isArray(local?.collection) && local.collection.length > 0) ||
        (Array.isArray(local?.figures) && local.figures.length > 0) ||
        (Array.isArray(local?.manga) && local.manga.length > 0) ||
        (Array.isArray(local?.modelCars) && local.modelCars.length > 0) ||
        (Array.isArray(local?.wishlist) && local.wishlist.length > 0);

      const remote = await cloud.pullAll({ silent: true });
      if (cancelled) return;

      const remoteHasAny =
        (Array.isArray(remote?.collection) && remote.collection.length > 0) ||
        (Array.isArray(remote?.figures) && remote.figures.length > 0) ||
        (Array.isArray(remote?.manga) && remote.manga.length > 0) ||
        (Array.isArray(remote?.modelCars) && remote.modelCars.length > 0) ||
        (Array.isArray(remote?.wishlist) && remote.wishlist.length > 0);

      if (remoteHasAny && localHasAny) {
        await cloud.pushAll(local, { silent: true });
        const merged = await cloud.pullAll({ silent: true });
        if (merged) await applyCloudPayload(merged, { silent: true });
      } else if (remoteHasAny) {
        await applyCloudPayload(remote, { silent: true });
      } else if (localHasAny) {
        await cloud.pushAll(local, { silent: true });
      }

      try {
        const remoteUpdatedAt =
          Number(remote?.remoteMetaUpdatedAt || 0) ||
          (await cloud?.getRemoteMetaUpdatedAt?.({ force: true })) ||
          Date.now();
        await updateCloudStatus?.({
          lastSyncAt: Date.now(),
          lastDirection: remoteHasAny ? 'pull' : 'push',
          remoteUpdatedAt,
          hasConflict: false,
          lastError: null,
        });
        await clearLocalDirty?.();
      } catch {}

      await storage.set(key, true);
    })();

    return () => {
      cancelled = true;
    };
  }, [
    accountReadyUid,
    applyCloudPayload,
    clearLocalDirty,
    cloud,
    cloudConnected,
    hydrated,
    settings?.autoCloudSync,
    updateCloudStatus,
  ]);

  const cloudRestoreFromRemote = React.useCallback(async () => {
    if (isOffline) {
      alertImportant(t('offline.readOnlyTitle'), t('offline.readOnlyBody'));
      return;
    }
    if (!cloudConnected) return alertImportant(t('cloud.notConnected'));

    openConfirm({
      title: t('cloud.restore.confirm.title'),
      message: t('cloud.restore.confirm.message'),
      confirmText: t('cloud.restore.confirm.action'),
      cancelText: t('common.cancel'),
      destructive: true,
      onConfirm: async () => {
        const local = backupDataRef.current || {};
        const localHasAny =
          (Array.isArray(local?.collection) && local.collection.length > 0) ||
          (Array.isArray(local?.figures) && local.figures.length > 0) ||
          (Array.isArray(local?.modelCars) && local.modelCars.length > 0) ||
          (Array.isArray(local?.manga) && local.manga.length > 0) ||
          (Array.isArray(local?.wishlist) && local.wishlist.length > 0);

        const lastKnownRemoteUpdatedAt = Number(cloudStatusState?.remoteUpdatedAt || 0);

        let data = null;
        if (localHasAny && lastKnownRemoteUpdatedAt && cloud?.pullAllIfNewerThan) {
          const maybe = await cloud.pullAllIfNewerThan(lastKnownRemoteUpdatedAt);
          if (maybe?.unchanged) {
            alertInfo(
              t('cloud.restore.uptodate.title', 'Up to date'),
              t('cloud.restore.uptodate.message', "Cloud data hasn't changed since your last sync.")
            );
            return;
          }
          data = maybe;
        } else {
          data = await cloud.pullAll();
        }

        if (!data) return;
        const ok = await applyCloudPayload(data, { mode: 'replace' });
        if (ok) {
          // Manual restore: show data immediately
          try {
            clearAllFilters?.();
            setSearchOpen?.(false);
          } catch {}
          try {
            const remoteUpdatedAt =
              Number(data?.remoteMetaUpdatedAt || 0) ||
              (await cloud?.getRemoteMetaUpdatedAt?.({ force: true })) ||
              Date.now();
            await updateCloudStatus?.({
              lastSyncAt: Date.now(),
              lastDirection: 'pull',
              remoteUpdatedAt,
              hasConflict: false,
              lastError: null,
            });
          } catch {}
        } else {
          try {
            await updateCloudStatus?.({ lastError: 'pull_failed' });
          } catch {}
        }
      },
    });
  }, [
    alertImportant,
    alertInfo,
    applyCloudPayload,
    clearAllFilters,
    cloud,
    cloudConnected,
    cloudStatusState?.remoteUpdatedAt,
    isOffline,
    openConfirm,
    setSearchOpen,
    t,
    updateCloudStatus,
  ]);

  // Sprint 4 — Satış Simülatörü
  const [sellSimOpen, setSellSimOpen] = useState(false);
  const [sellSimSel, setSellSimSel] = useState([]); // id listesi
  const [sellSimParams, setSellSimParams] = useState({ feePct: 10, taxPct: 0, ship: 0 });
  // Benzer Figürler bölümünü aç/kapat
  const [showFigureSimilar, setShowFigureSimilar] = useState(false);
  // Benzer Model Arabalar bölümünü aç/kapat
  const [showModelCarSimilar, setShowModelCarSimilar] = useState(false);

  // Hızlı Ekle prefilleri
  const [addPrefill, setAddPrefill] = useState(null);

  // core states'in hemen altı

  // ? ZUSTAND STORE HYDRATION - En başta çalışmalı
  useEffect(() => {
    const initStores = async () => {
      try {
        __DEV__ && console.log("?? Zustand store'lar yükleniyor...");
        await hydrateAllStores();
        __DEV__ && console.log("? Zustand store'lar yüklendi");

        // ? Store'dan collection sayısını logla
        setTimeout(() => {
          __DEV__ && console.log('?? Store Comics Count:', window.__ZUSTAND_STORE_CHECK?.());
        }, 100);

        // `hydrated` flag is finalized in the main init effect below.
      } catch (error) {
        console.error('? Store hydration hatası:', error);
        SentryService.captureError(error, { context: 'Store Hydration' });
        // Hata olsa bile uygulamayı başlat
        // `hydrated` flag is finalized in the main init effect below.
      }
    };
    initStores();
  }, []);

  // İç sayfa görünümü: "classic" | "modern"
  // Not: storage.get async olduğu için initializer’da Promise döndürmemeliyiz.
  const [pageSkin, setPageSkin] = useState('modern');
  useEffect(() => {
    (async () => {
      const saved = await storage.get('ui.pageSkin', 'modern');
      setPageSkin(saved === 'classic' ? 'classic' : 'modern');
    })();
  }, []);
  const setSkin = async (s) => {
    const val = s === 'classic' ? 'classic' : 'modern';
    setPageSkin(val);
    await storage.set('ui.pageSkin', val);
  };

  // Görünüm modları (kalıcı)
  const [viewModeComics, setViewModeComics] = useState('list'); // "list" | "grid" | "covers"
  const [viewModeFigures, setViewModeFigures] = useState('list'); // "list" | "grid" | "covers"
  const [viewModeModelCars, setViewModeModelCars] = useState('list'); // "list" | "grid" | "covers"

  const openWriteView = useCallback(
    (nextView) => {
      const allowOfflineAdd =
        nextView === 'addItem' ||
        nextView === 'addCard' ||
        nextView === 'addFigure' ||
        nextView === 'addModelCar' ||
        nextView === 'addManga';
      if (!ensureOnlineForWrite({ allowOfflineAdd })) return;
      enableBadgePopups();
      setView(nextView);
    },
    [enableBadgePopups, ensureOnlineForWrite]
  );

  const [locked, setLocked] = useState(false);
  const [accountMode, setAccountMode] = useState('signin'); // signin | signup

  // Screen transition animation
  const transOpacity = React.useRef(new Animated.Value(1)).current;
  const transTY = React.useRef(new Animated.Value(0)).current;
  useEffect(() => {
    transOpacity.setValue(0);
    transTY.setValue(8);
    Animated.parallel([
      Animated.timing(transOpacity, { toValue: 1, duration: 220, useNativeDriver: true }),
      Animated.timing(transTY, {
        toValue: 0,
        duration: 220,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, [view, collectionType]);

  const [menuOpen, setMenuOpen] = useState(false);
  const menuOpenRef = useRef(false);
  useEffect(() => {
    menuOpenRef.current = !!menuOpen;
  }, [menuOpen]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [galleryViewerOpen, setGalleryViewerOpen] = useState(false);
  const [galleryViewerIndex, setGalleryViewerIndex] = useState(0);
  const [galleryViewerImages, setGalleryViewerImages] = useState([]);

  // --- Haberler (TR çeviri dahil) - newsSlice'dan al
  const {
    newsEnabled,
    setNewsEnabled,
    figNewsEnabled,
    setFigNewsEnabled,
    modelCarsNewsEnabled,
    setModelCarsNewsEnabled,
    mangaNewsEnabled,
    setMangaNewsEnabled,
    cardsNewsEnabled,
    setCardsNewsEnabled,
  } = useRootNews({
    hydrated,
    collectionType,
    view,
    comicsCount: Array.isArray(collection) ? collection.length : 0,
  });

  const [showSummary, setShowSummary] = useState(true);

  const [showRecommendations, setShowRecommendations] = useState(false);
  const [recommendationPending, setRecommendationPending] = useState(false);
  const [recommendationData, setRecommendationData] = useState([]);
  const premiumAccess = usePremiumAccess();

  const { openConfirm, confirmModalProps } = useConfirmModal();
  const confirmModal = confirmModalProps ? (
    <ConfirmModal {...confirmModalProps} theme={theme} />
  ) : null;

  const {
    sponsoredRecommendation,
    dismissSponsoredRecommendation,
    libraryAd,
    showLibraryAdComics,
    showLibraryAdFigures,
    showLibraryAdModelCars,
    showLibraryAdManga,
    showLibraryAdCards,
  } = useSponsoredAds({
    showRecommendations,
    view,
    collectionType,
    viewModeComics,
    viewModeFigures,
    viewModeModelCars,
    viewModeManga,
    viewModeCards,
    adsSuppressed: premiumAccess.isPremium,
  });

  // Smart Duplicate Detection states
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [suggestedMerges, setSuggestedMerges] = useState([]);
  const [pendingItem, setPendingItem] = useState(null);
  const [duplicateType, setDuplicateType] = useState(null); // 'comics' | 'figures' | 'modelcars'

  // ?? Model Cars States
  const [scannedCarData, setScannedCarData] = useState(null);
  const [scannedFigureData, setScannedFigureData] = useState(null);

  const addModelCar = async (item) => {
    if (!ensureOnlineForWrite({ allowOfflineAdd: true })) return;
    enableBadgePopups();
    const cleaned = sanitizeItem('modelcars', item);
    const now = nowTs();
    if (!cleaned.createdAt) cleaned.createdAt = now;
    cleaned.updatedAt = now;
    // Store-only update
    await addModelCarToStore(cleaned);
  };

  const updateModelCar = async (id, updated) => {
    if (!ensureOnlineForWrite()) return;
    enableBadgePopups();
    const cleaned = sanitizeItem('modelcars', updated, { partial: true });
    cleaned.updatedAt = nowTs();
    // Store-only update
    await updateModelCarInStore(id, cleaned);
  };
  const delModelCar = async (id) => {
    if (!ensureOnlineForWrite()) return;
    enableBadgePopups();
    // ? Sadece store'dan sil
    await deleteModelCarFromStore(id);
  };

  const addCard = async (item) => {
    if (!ensureOnlineForWrite({ allowOfflineAdd: true })) return;
    enableBadgePopups();
    const now = nowTs();
    await addCardToStore({
      ...(item || {}),
      createdAt: item?.createdAt || now,
      updatedAt: now,
      collectionType: 'cards',
    });
  };

  const updateCard = async (id, updated) => {
    if (!ensureOnlineForWrite()) return;
    enableBadgePopups();
    await updateCardInStore(id, { ...(updated || {}), updatedAt: nowTs(), collectionType: 'cards' });
  };

  const delCard = async (id) => {
    if (!ensureOnlineForWrite()) return;
    enableBadgePopups();
    await deleteCardFromStore(id);
  };

  // çeviri ayarı + cache
  useEffect(() => {
    if (!hydrated) return;
    // ? FIX: Sadece boolean değeri kaydet, function'ı kaydetme
    if (typeof newsEnabled === 'boolean') {
      storage.set('news.enabled', newsEnabled);
    }
    // (moved) storage.set('news.autoTR', newsAutoTR);
    // (moved) storage.set('news.tr.cache', newsTRCache);
  }, [hydrated, newsEnabled]);
  // Favorites (model cars)
  useEffect(() => {
    if (!modelCarsNewsEnabled) return;

    const fetchModelCarNews = async () => {
      try {
        const url =
          'https://newsapi.org/v2/everything?q=Hot+Wheels+OR+diecast+cars&language=en&sortBy=publishedAt&apiKey=YOUR_API_KEY';

        const res = await fetch(url);
        const json = await res.json();

        if (json?.articles) {
          // (moved) setModelCarsNews(json.articles);
          storage.set('modelcars.news.cache', json.articles);
        }
      } catch (err) {
        // Silently fail - ModelCarNewsStrip will use mock data
      }
    };

    fetchModelCarNews();
  }, [modelCarsNewsEnabled]);

  useEffect(() => {
    // Haber yenilemeyi hydration ve ilk render tamamlandıktan sonra başlat
    if (newsEnabled && collectionType === 'comics' && view === 'library') {
      // Store hydration kontrolü (collection yüklendiyse devam et)
      const isHydrated = collection && collection.length >= 0;
      if (isHydrated) {
        // İlk render'dan sonra refresh (kullanıcı deneyimini engellememe)
        const timer = setTimeout(() => {
          // (moved) refreshNews();
        }, 500); // 500ms gecikme ile UI render'ını engelleme
        return () => clearTimeout(timer);
      }
    }
  }, [newsEnabled, collectionType, view, collection.length]);

  // sade menü sayfa durumu + kapatma helper
  const [menuPage, setMenuPage] = useState('root');
  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    setMenuPage('root');
  }, []);

  const { navSetView, navGoBack } = useRootNavigation({
    viewRef,
    setView,
    overlayStackRef,
    popOverlay,
    menuOpenRef,
    closeMenu,
  });

  // selections
  const [query, setQuery] = useState('');

  const [searchField, setSearchField] = useState(null); // null = Tümü
  const [selected, setSelected] = useState(null);
  const [editingComic, setEditingComic] = useState(null);
  // reminders
  const COMIC_REMINDERS_KEY = 'reminders.comics.v1';
  const MAX_COMIC_REMINDERS_PER_ITEM = 3;
  const [comicReminders, setComicReminders] = useState([]);
  const MANGA_REMINDERS_KEY = 'reminders.manga.v1';
  const MAX_MANGA_REMINDERS_PER_ITEM = 3;
  const [mangaReminders, setMangaReminders] = useState([]);

  const saveComicReminders = React.useCallback(
    async (next) => {
      const clean = Array.isArray(next) ? next.filter(Boolean) : [];
      setComicReminders(clean);
      await storage.set(COMIC_REMINDERS_KEY, clean);
    },
    [COMIC_REMINDERS_KEY]
  );

  useEffect(() => {
    (async () => {
      const saved = await storage.get(COMIC_REMINDERS_KEY, []);
      if (Array.isArray(saved)) setComicReminders(saved.filter(Boolean));
    })();
  }, [COMIC_REMINDERS_KEY]);

  const saveMangaReminders = React.useCallback(
    async (next) => {
      const clean = Array.isArray(next) ? next.filter(Boolean) : [];
      setMangaReminders(clean);
      await storage.set(MANGA_REMINDERS_KEY, clean);
    },
    [MANGA_REMINDERS_KEY]
  );

  useEffect(() => {
    (async () => {
      const saved = await storage.get(MANGA_REMINDERS_KEY, []);
      if (Array.isArray(saved)) setMangaReminders(saved.filter(Boolean));
    })();
  }, [MANGA_REMINDERS_KEY]);

  const ensureNotificationPermission = React.useCallback(async () => {
    if (Platform.OS === 'web') return false;
    const Notifications = getNotificationsModule();
    if (!Notifications) return false;
    const current = await Notifications.getPermissionsAsync();
    if (current?.status === 'granted') return true;
    const requested = await Notifications.requestPermissionsAsync();
    return requested?.status === 'granted';
  }, []);

  const cancelScheduled = React.useCallback(async (id) => {
    if (!id) return;
    try {
      const Notifications = getNotificationsModule();
      if (!Notifications) return;
      await Notifications.cancelScheduledNotificationAsync(String(id));
    } catch {
      // ignore
    }
  }, []);

  const scheduleOneTimeReminder = React.useCallback(
    async ({ title, body, date, data }) => {
      const ok = await ensureNotificationPermission();
      if (!ok) return null;
      const Notifications = getNotificationsModule();
      if (!Notifications) return null;
      const when = date instanceof Date ? date : new Date(date);
      if (!when || Number.isNaN(when.getTime())) return null;
      if (when.getTime() <= Date.now() + 15 * 1000) return null;
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: String(title || ''),
          body: String(body || ''),
          data: data || {},
        },
        trigger: when,
      });
      return id;
    },
    [ensureNotificationPermission]
  );

  const pruneComicReminders = React.useCallback(async () => {
    if (!comicReminders.length) return;

    const now = Date.now();
    const comicsById = new Map();
    ensureArray(collection).forEach((c) => {
      const id = c?.id || c?.isbn;
      if (id) comicsById.set(String(id), c);
    });

    const isRead = (status) => {
      const s = String(status || '')
        .trim()
        .toLowerCase();
      if (!s) return false;
      return s === 'okundu' || s === 'read' || s.includes('okundu');
    };

    const removed = [];
    const kept = [];

    for (const r of ensureArray(comicReminders)) {
      if (!r || !r.id) continue;
      const itemId = String(r.itemId || '');
      const comic = comicsById.get(itemId) || null;
      const scheduledAtMs =
        Number(r.scheduledAtMs) || (r.scheduledAt ? new Date(r.scheduledAt).getTime() : NaN);

      const expired = Number.isFinite(scheduledAtMs) ? scheduledAtMs <= now - 60 * 1000 : true;
      const invalid = !comic || isRead(comic?.readStatus);

      if (expired || invalid) {
        removed.push(r);
        continue;
      }

      kept.push({ ...r, itemId, scheduledAtMs });
    }

    if (!removed.length) return;

    await Promise.all(removed.map((r) => cancelScheduled(r?.notificationId)));
    await saveComicReminders(kept);
  }, [cancelScheduled, collection, comicReminders, saveComicReminders]);

  useEffect(() => {
    void pruneComicReminders();
  }, [pruneComicReminders]);

  const addComicReminder = React.useCallback(
    async (comic, date) => {
      const itemId = String(comic?.id || comic?.isbn || '');
      if (!itemId) return false;

      const now = Date.now();
      const when = date instanceof Date ? date : new Date(date);
      if (!when || Number.isNaN(when.getTime())) {
        alertImportant(t('reminders.comics.invalidDate'));
        return false;
      }
      if (when.getTime() <= now + 15 * 1000) {
        alertImportant(t('reminders.comics.mustBeFuture'));
        return false;
      }

      const existingForItem = ensureArray(comicReminders).filter((r) => {
        if (!r || !r.id) return false;
        if (String(r.itemId || '') !== itemId) return false;
        const ms =
          Number(r.scheduledAtMs) || (r.scheduledAt ? new Date(r.scheduledAt).getTime() : 0);
        return ms > now;
      });

      if (existingForItem.length >= MAX_COMIC_REMINDERS_PER_ITEM) {
        alertImportant(t('reminders.comics.limitReached', { count: MAX_COMIC_REMINDERS_PER_ITEM }));
        return false;
      }

      const reminderId = `r-${now}-${Math.random().toString(36).slice(2, 8)}`;
      const title = t('reminders.comics.notificationTitle');
      const body = t('reminders.comics.notificationBody', {
        title: comic?.trTitle || comic?.title || t('common.noTitle'),
      });

      const notificationId = await scheduleOneTimeReminder({
        title,
        body,
        date: when,
        data: { type: 'comicReminder', itemId, reminderId },
      });

      if (!notificationId) {
        alertImportant(t('reminders.comics.permissionRequired'));
        return false;
      }

      const next = [
        ...ensureArray(comicReminders),
        {
          id: reminderId,
          itemId,
          scheduledAt: when.toISOString(),
          scheduledAtMs: when.getTime(),
          notificationId: String(notificationId),
          createdAt: now,
          enabled: true,
        },
      ].sort((a, b) => Number(a.scheduledAtMs || 0) - Number(b.scheduledAtMs || 0));

      await saveComicReminders(next);
      alertInfo(t('reminders.comics.saved'));
      return true;
    },
    [
      alertImportant,
      alertInfo,
      comicReminders,
      saveComicReminders,
      scheduleOneTimeReminder,
      t,
      MAX_COMIC_REMINDERS_PER_ITEM,
    ]
  );

  const deleteComicReminder = React.useCallback(
    async (id) => {
      const rid = String(id || '');
      if (!rid) return;
      const target = ensureArray(comicReminders).find((r) => String(r?.id || '') === rid) || null;
      if (target?.notificationId) await cancelScheduled(target.notificationId);
      const next = ensureArray(comicReminders).filter((r) => String(r?.id || '') !== rid);
      await saveComicReminders(next);
    },
    [cancelScheduled, comicReminders, saveComicReminders]
  );

  const deleteComicRemindersForItem = React.useCallback(
    async (itemId) => {
      const id = String(itemId || '');
      if (!id) return;
      const matches = ensureArray(comicReminders).filter((r) => String(r?.itemId || '') === id);
      if (!matches.length) return;
      await Promise.all(matches.map((r) => cancelScheduled(r?.notificationId)));
      const next = ensureArray(comicReminders).filter((r) => String(r?.itemId || '') !== id);
      await saveComicReminders(next);
    },
    [cancelScheduled, comicReminders, saveComicReminders]
  );

  const pruneMangaReminders = React.useCallback(async () => {
    if (!mangaReminders.length) return;

    const now = Date.now();
    const mangaById = new Map();
    ensureArray(manga).forEach((c) => {
      const id = c?.id || c?.isbn;
      if (id) mangaById.set(String(id), c);
    });

    const isRead = (status) => {
      const s = String(status || '')
        .trim()
        .toLowerCase();
      if (!s) return false;
      return s === 'okundu' || s === 'read' || s.includes('okundu');
    };

    const removed = [];
    const kept = [];

    for (const r of ensureArray(mangaReminders)) {
      if (!r || !r.id) continue;
      const itemId = String(r.itemId || '');
      const item = mangaById.get(itemId) || null;
      const scheduledAtMs =
        Number(r.scheduledAtMs) || (r.scheduledAt ? new Date(r.scheduledAt).getTime() : NaN);

      const expired = Number.isFinite(scheduledAtMs) ? scheduledAtMs <= now - 60 * 1000 : true;
      const invalid = !item || isRead(item?.readStatus);

      if (expired || invalid) {
        removed.push(r);
        continue;
      }

      kept.push({ ...r, itemId, scheduledAtMs });
    }

    if (!removed.length) return;

    await Promise.all(removed.map((r) => cancelScheduled(r?.notificationId)));
    await saveMangaReminders(kept);
  }, [cancelScheduled, manga, mangaReminders, saveMangaReminders]);

  useEffect(() => {
    void pruneMangaReminders();
  }, [pruneMangaReminders]);

  const addMangaReminder = React.useCallback(
    async (item, date) => {
      const itemId = String(item?.id || item?.isbn || '');
      if (!itemId) return false;

      const now = Date.now();
      const when = date instanceof Date ? date : new Date(date);
      if (!when || Number.isNaN(when.getTime())) {
        alertImportant(t('reminders.manga.invalidDate'));
        return false;
      }
      if (when.getTime() <= now + 15 * 1000) {
        alertImportant(t('reminders.manga.mustBeFuture'));
        return false;
      }

      const existingForItem = ensureArray(mangaReminders).filter((r) => {
        if (!r || !r.id) return false;
        if (String(r.itemId || '') !== itemId) return false;
        const ms =
          Number(r.scheduledAtMs) || (r.scheduledAt ? new Date(r.scheduledAt).getTime() : 0);
        return ms > now;
      });

      if (existingForItem.length >= MAX_MANGA_REMINDERS_PER_ITEM) {
        alertImportant(t('reminders.manga.limitReached', { count: MAX_MANGA_REMINDERS_PER_ITEM }));
        return false;
      }

      const reminderId = `r-${now}-${Math.random().toString(36).slice(2, 8)}`;
      const title = t('reminders.manga.notificationTitle');
      const body = t('reminders.manga.notificationBody', {
        title: item?.title || t('common.noTitle'),
      });

      const notificationId = await scheduleOneTimeReminder({
        title,
        body,
        date: when,
        data: { type: 'mangaReminder', itemId, reminderId },
      });

      if (!notificationId) {
        alertImportant(t('reminders.manga.permissionRequired'));
        return false;
      }

      const next = [
        ...ensureArray(mangaReminders),
        {
          id: reminderId,
          itemId,
          scheduledAt: when.toISOString(),
          scheduledAtMs: when.getTime(),
          notificationId: String(notificationId),
          createdAt: now,
          enabled: true,
        },
      ].sort((a, b) => Number(a.scheduledAtMs || 0) - Number(b.scheduledAtMs || 0));

      await saveMangaReminders(next);
      alertInfo(t('reminders.manga.saved'));
      return true;
    },
    [
      alertImportant,
      alertInfo,
      mangaReminders,
      saveMangaReminders,
      scheduleOneTimeReminder,
      t,
      MAX_MANGA_REMINDERS_PER_ITEM,
    ]
  );

  const deleteMangaReminder = React.useCallback(
    async (id) => {
      const rid = String(id || '');
      if (!rid) return;
      const target = ensureArray(mangaReminders).find((r) => String(r?.id || '') === rid) || null;
      if (target?.notificationId) await cancelScheduled(target.notificationId);
      const next = ensureArray(mangaReminders).filter((r) => String(r?.id || '') !== rid);
      await saveMangaReminders(next);
    },
    [cancelScheduled, mangaReminders, saveMangaReminders]
  );

  const deleteMangaRemindersForItem = React.useCallback(
    async (itemId) => {
      const id = String(itemId || '');
      if (!id) return;
      const matches = ensureArray(mangaReminders).filter((r) => String(r?.itemId || '') === id);
      if (!matches.length) return;
      await Promise.all(matches.map((r) => cancelScheduled(r?.notificationId)));
      const next = ensureArray(mangaReminders).filter((r) => String(r?.itemId || '') !== id);
      await saveMangaReminders(next);
    },
    [cancelScheduled, mangaReminders, saveMangaReminders]
  );

  const buildShareText = React.useCallback(
    (type, format = 'instagram') => {
      const now = new Date();
      const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')}`;

      const appName = "Collect 'Em All";

      if (type === 'figures') {
        const items = ensureArray(figures);
        const top = [...items]
          .sort((a, b) => Number(b.valueTRY || 0) - Number(a.valueTRY || 0))
          .slice(0, 5)
          .map((x) => `• ${x.name || t('common.unnamed')}${x.brand ? ` (${x.brand})` : ''}`);
        if (format === 'full') {
          return `${appName}\n${t('share.type.figures')} / ${date}\n${t('share.count', {
            count: items.length,
          })}\n\n${items
            .slice(0, 60)
            .map((x) => `- ${x.name || t('common.unnamed')}`)
            .join('\n')}`;
        }
        return `${appName}\n${t('share.type.figures')} / ${date}\n${t('share.count', {
          count: items.length,
        })}\n\n${t('share.top')}:\n${top.join('\n')}`;
      }

      if (type === 'modelcars') {
        const items = ensureArray(modelCars);
        const top = [...items]
          .sort((a, b) => Number(b.valueTRY || 0) - Number(a.valueTRY || 0))
          .slice(0, 5)
          .map((x) => `• ${x.name || t('common.unnamed')}${x.brand ? ` (${x.brand})` : ''}`);
        if (format === 'full') {
          return `${appName}\n${t('share.type.modelcars')} / ${date}\n${t('share.count', {
            count: items.length,
          })}\n\n${items
            .slice(0, 60)
            .map((x) => `- ${x.name || t('common.unnamed')}`)
            .join('\n')}`;
        }
        return `${appName}\n${t('share.type.modelcars')} / ${date}\n${t('share.count', {
          count: items.length,
        })}\n\n${t('share.top')}:\n${top.join('\n')}`;
      }

      // comics
      const items = ensureArray(collection);
      const top = [...items]
        .sort((a, b) => Number(b.valueTRY || 0) - Number(a.valueTRY || 0))
        .slice(0, 5)
        .map(
          (x) => `• ${x.title || t('common.noTitle')}${x.issueNumber ? ` #${x.issueNumber}` : ''}`
        );
      if (format === 'full') {
        return `${appName}\n${t('share.type.comics')} / ${date}\n${t('share.count', {
          count: items.length,
        })}\n\n${items
          .slice(0, 60)
          .map((x) => `- ${x.title || t('common.noTitle')}`)
          .join('\n')}`;
      }
      return `${appName}\n${t('share.type.comics')} / ${date}\n${t('share.count', {
        count: items.length,
      })}\n\n${t('share.top')}:\n${top.join('\n')}`;
    },
    [collection, figures, modelCars, t]
  );

  const shareCollection = React.useCallback(async () => {
    const type =
      collectionType === 'figures'
        ? 'figures'
        : collectionType === 'modelcars'
          ? 'modelcars'
          : 'comics';

    const escapeHtml = (s) =>
      String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

    const formatRowLabel = (it) => {
      if (type === 'figures') return it?.name || t('common.unnamed');
      if (type === 'modelcars') return it?.name || t('common.unnamed');
      return it?.title || t('common.noTitle');
    };

    const getListForType = () => {
      if (type === 'figures') return ensureArray(figures);
      if (type === 'modelcars') return ensureArray(modelCars);
      return ensureArray(collection);
    };

    const buildReportHtml = ({ items, date, title }) => {
      const rows = items
        .slice(0, 250)
        .map((it, idx) => {
          const name = escapeHtml(formatRowLabel(it));
          const year = escapeHtml(it?.year || '');
          const brand = escapeHtml(it?.brand || it?.publisher || '');
          const value = escapeHtml(String(it?.valueTRY || it?.value || it?.valueUSD || ''));
          return `<tr>
            <td>${idx + 1}</td>
            <td>${name}</td>
            <td>${brand}</td>
            <td>${year}</td>
            <td style="text-align:right;">${value}</td>
          </tr>`;
        })
        .join('');

      return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; padding: 24px; color: #111; }
      h1 { font-size: 20px; margin: 0 0 6px 0; }
      .meta { color: #666; font-size: 12px; margin-bottom: 16px; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; }
      th, td { border: 1px solid #ddd; padding: 8px; vertical-align: top; }
      th { background: #f6f6f6; text-align: left; }
      .footer { margin-top: 18px; color: #888; font-size: 11px; }
    </style>
  </head>
  <body>
    <h1>${escapeHtml("Collect 'Em All")} — ${escapeHtml(title)}</h1>
    <div class="meta">${escapeHtml(t('share.pdf.generatedAt', { date }))} / ${escapeHtml(
      t('share.count', { count: items.length })
    )}</div>
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>${escapeHtml(t('share.pdf.columns.name'))}</th>
          <th>${escapeHtml(t('share.pdf.columns.brand'))}</th>
          <th>${escapeHtml(t('share.pdf.columns.year'))}</th>
          <th style="text-align:right;">${escapeHtml(t('share.pdf.columns.value'))}</th>
        </tr>
      </thead>
      <tbody>
        ${rows || `<tr><td colspan="5">${escapeHtml(t('share.pdf.empty'))}</td></tr>`}
      </tbody>
    </table>
    <div class="footer">${escapeHtml(t('share.pdf.note'))}</div>
  </body>
</html>`;
    };

    const exportPdfReport = async () => {
      try {
        if (Platform.OS === 'web') {
          alertImportant(t('share.pdf.notSupported.title'), t('share.pdf.notSupported.message'));
          return;
        }
        if (!(await Sharing.isAvailableAsync())) {
          alertImportant(t('share.failed.title'), t('share.shareNotAvailable'));
          return;
        }

        const items = getListForType();
        const now = new Date();
        const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
          now.getDate()
        ).padStart(2, '0')}`;

        const title =
          type === 'figures'
            ? t('share.type.figures')
            : type === 'modelcars'
              ? t('share.type.modelcars')
              : t('share.type.comics');

        const html = buildReportHtml({ items, date, title });

        const file = await Print.printToFileAsync({ html, base64: false });
        await Sharing.shareAsync(file.uri, {
          mimeType: 'application/pdf',
          dialogTitle: t('share.pdf.dialogTitle'),
          UTI: 'com.adobe.pdf',
        });
      } catch (e) {
        alertImportant(t('share.failed.title'), String(e?.message || e));
      }
    };

    alertCritical(t('share.choose.title'), t('share.choose.message'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('share.choose.instagram'),
        onPress: async () => {
          const message = buildShareText(type, 'instagram');
          try {
            await Share.share({ message });
          } catch (e) {
            alertImportant(t('share.failed.title'), String(e?.message || e));
          }
        },
      },
      {
        text: t('share.choose.pdf'),
        onPress: exportPdfReport,
      },
      {
        text: t('share.choose.full'),
        onPress: async () => {
          const message = buildShareText(type, 'full');
          try {
            await Share.share({ message });
          } catch (e) {
            alertImportant(t('share.failed.title'), String(e?.message || e));
          }
        },
      },
    ]);
  }, [
    Share,
    Sharing,
    Print,
    Platform,
    buildShareText,
    collectionType,
    figures,
    modelCars,
    collection,
    t,
  ]);

  // filters & sort (M3)
  const [favOnly, setFavOnly] = useState(false);
  const [viewMode, setViewMode] = useState('list');

  const [inventoryLists, setInventoryLists] = useState({ shelves: [], boxes: [], folders: [] });
  const [invAdd, setInvAdd] = useState({ shelf: '', box: '', folder: '' });

  const loadInventoryLists = React.useCallback(async () => {
    const [shelves, boxes, folders] = await Promise.all([
      storage.get('inventory.shelves', []),
      storage.get('inventory.boxes', []),
      storage.get('inventory.folders', []),
    ]);
    setInventoryLists({
      shelves: Array.isArray(shelves) ? shelves : [],
      boxes: Array.isArray(boxes) ? boxes : [],
      folders: Array.isArray(folders) ? folders : [],
    });
  }, []);

  const saveInventoryList = React.useCallback(async (kind, list) => {
    const clean = Array.from(
      new Set((Array.isArray(list) ? list : []).map((x) => String(x || '').trim()).filter(Boolean))
    );
    if (kind === 'shelves') await storage.set('inventory.shelves', clean);
    if (kind === 'boxes') await storage.set('inventory.boxes', clean);
    if (kind === 'folders') await storage.set('inventory.folders', clean);
    setInventoryLists((p) => ({ ...p, [kind]: clean }));
  }, []);

  useEffect(() => {
    if (view !== 'inventory') return;
    loadInventoryLists();
  }, [view]);

  // Store'dan UI state al
  const filtersOpen = useComicsStore((state) => state.filtersOpen);
  const setFiltersOpen = useComicsStore((state) => state.setFiltersOpen);

  const [readFilter, setReadFilter] = useState(null);
  const [yearMin, setYearMin] = useState('');
  const [yearMax, setYearMax] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [materialFilter, setMaterialFilter] = useState('');
  const [sortKey, setSortKey] = useState('date_desc'); // "title_asc" | "year_desc" | "value_desc" | "date_desc"
  // Figür sayfası açılır panel
  const [filtersOpenFig, setFiltersOpenFig] = useState(false);
  // Model Cars açılır panel
  const [filtersOpenMc, setFiltersOpenMc] = useState(false);
  // Figure filters
  const [figBrandFilter, setFigBrandFilter] = useState('');
  const [figLineFilter, setFigLineFilter] = useState('');
  const [figSeriesFilter, setFigSeriesFilter] = useState('');
  const [figCharacterFilter, setFigCharacterFilter] = useState('');
  const [figScaleFilter, setFigScaleFilter] = useState('');
  const [figMaterialFilter, setFigMaterialFilter] = useState('');
  const [figCategoryFilter, setFigCategoryFilter] = useState('');
  const [figConditionFilter, setFigConditionFilter] = useState('');
  const [figPurchaseTypeFilter, setFigPurchaseTypeFilter] = useState('');
  const [figBoxStateFilter, setFigBoxStateFilter] = useState('');
  const [figAccessoryStateFilter, setFigAccessoryStateFilter] = useState('');

  const [modelCarFilterOpen, setModelCarFilterOpen] = useState(false);
  const [mcBrandFilter, setMcBrandFilter] = useState('');
  const [mcLineFilter, setMcLineFilter] = useState('');
  const [mcSeriesFilter, setMcSeriesFilter] = useState('');
  const [mcScaleFilter, setMcScaleFilter] = useState('');
  const [mcCategoryFilter, setMcCategoryFilter] = useState('');
  const [mcMaterialFilter, setMcMaterialFilter] = useState('');
  const [mcConditionFilter, setMcConditionFilter] = useState('');
  const [mcCardStateFilter, setMcCardStateFilter] = useState('');
  const [mcPurchaseTypeFilter, setMcPurchaseTypeFilter] = useState('');
  const [mcShelfFilter, setMcShelfFilter] = useState('');
  const [mcBoxFilter, setMcBoxFilter] = useState('');
  const [mcFolderFilter, setMcFolderFilter] = useState('');

  const [publisherFilter, setPublisherFilter] = useState('');
  const [authorFilter, setAuthorFilter] = useState('');
  const [artistFilter, setArtistFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [formatFilter, setFormatFilter] = useState('');
  const [conditionFilter, setConditionFilter] = useState('');
  const [comicShelfFilter, setComicShelfFilter] = useState('');
  const [comicBoxFilter, setComicBoxFilter] = useState('');
  const [comicFolderFilter, setComicFolderFilter] = useState('');

  const categoryOptions = React.useMemo(() => {
    const labels = {
      Action: t('category.action'),
      Adventure: t('category.adventure'),
      Comedy: t('category.comedy'),
      Drama: t('category.drama'),
      Fantasy: t('category.fantasy'),
      Horror: t('category.horror'),
      Mystery: t('category.mystery'),
      Romance: t('category.romance'),
      'Sci-Fi': t('category.scifi'),
      Thriller: t('category.thriller'),
    };
    return CATEGORIES.map((value) => ({ value, label: labels[value] || value }));
  }, [t]);

  const conditionOptions = React.useMemo(() => {
    const labels = {
      Mint: t('condition.mint'),
      'Near Mint': t('condition.nearMint'),
      'Very Good': t('condition.veryFine'),
      Good: t('condition.good'),
      Fair: t('condition.fair'),
      Poor: t('condition.poor'),
    };
    return CONDITIONS.map((value) => ({ value, label: labels[value] || value }));
  }, [t]);
  const [figShelfFilter, setFigShelfFilter] = useState('');
  const [figBoxFilter, setFigBoxFilter] = useState('');
  const [figFolderFilter, setFigFolderFilter] = useState('');

  // [ADD] Tüm arama/filtreleri tek hamlede temizler
  const clearAllFilters = React.useCallback(() => {
    setQuery('');
    setFavOnly(false);
    setReadFilter(null);
    setYearMin('');
    setYearMax('');
    setSearchField(null);

    // ?? Comic filters - VARSA BURAYA EKLEYİN
    setPublisherFilter?.('');
    setAuthorFilter?.('');
    setArtistFilter?.('');
    setCategoryFilter?.('');
    setFormatFilter?.('');
    setConditionFilter?.('');
    setComicShelfFilter?.('');
    setComicBoxFilter?.('');
    setComicFolderFilter?.('');

    // ?? Figure filters - EKLEYİN
    setFigBrandFilter?.('');
    setFigLineFilter?.('');
    setFigSeriesFilter?.('');
    setFigCharacterFilter?.('');
    setFigScaleFilter?.('');
    setFigMaterialFilter?.('');
    setFigCategoryFilter?.('');
    setFigConditionFilter?.('');
    setFigPurchaseTypeFilter?.('');
    setFigBoxStateFilter?.('');
    setFigAccessoryStateFilter?.('');
    setFigShelfFilter?.('');
    setFigBoxFilter?.('');
    setFigFolderFilter?.('');

    // Model cars filters
    setMcBrandFilter?.('');
    setMcLineFilter?.('');
    setMcSeriesFilter?.('');
    setMcScaleFilter?.('');
    setMcMaterialFilter?.('');
    setMcCategoryFilter?.('');
    setMcConditionFilter?.('');
    setMcCardStateFilter?.('');
    setMcPurchaseTypeFilter?.('');
    setMcShelfFilter?.('');
    setMcBoxFilter?.('');
    setMcFolderFilter?.('');
  }, []);

  // [ADD] "Listeye dön" yardımcıları – dönüşte filtreleri sıfırlar
  const goLibrary = React.useCallback(() => {
    clearAllFilters();
    setSearchOpen(false);
    setView('library');
  }, [clearAllFilters]);

  const goMangaHome = React.useCallback(() => {
    clearAllFilters();
    setSearchOpen(false);
    setView('manga_home');
  }, [clearAllFilters]);

  const goCardsHome = React.useCallback(() => {
    clearAllFilters();
    setSearchOpen(false);
    setView('cards_home');
  }, [clearAllFilters]);

  const goFiguresHome = React.useCallback(() => {
    clearAllFilters();
    setSearchOpen(false);
    setView('figures_home');
  }, [clearAllFilters]);

  // rate modal
  const [rateModal, setRateModal] = useState(false);
  const [rateInput, setRateInput] = useState('');

  // scanner (M6)
  const [scanOpen, setScanOpen] = useState(false);
  const scanCbRef = useRef(null);

  const normalizeBarcodeDigits = (raw) => String(raw || '').replace(/[^0-9]/g, '');

  const isUpcA = (digits) => {
    if (!/^\d{12}$/.test(digits)) return false;
    let sum = 0;
    for (let i = 0; i < 11; i++) {
      const n = Number(digits[i]);
      sum += i % 2 === 0 ? n * 3 : n;
    }
    const check = (10 - (sum % 10)) % 10;
    return check === Number(digits[11]);
  };

  const isEan13 = (digits) => {
    if (!/^\d{13}$/.test(digits)) return false;
    let sum = 0;
    for (let i = 0; i < 12; i++) sum += Number(digits[i]) * (i % 2 === 0 ? 1 : 3);
    const check = (10 - (sum % 10)) % 10;
    return check === Number(digits[12]);
  };

  const normalizeIsbnToIsbn13 = (raw) => {
    const s = String(raw || '')
      .replace(/[^0-9Xx]/g, '')
      .toUpperCase();
    const isIsbn10 = (x) => {
      if (!/^\d{9}[\dX]$/.test(x)) return false;
      let sum = 0;
      for (let i = 0; i < 9; i++) sum += (10 - i) * Number(x[i]);
      sum += x[9] === 'X' ? 10 : Number(x[9]);
      return sum % 11 === 0;
    };
    const toIsbn13 = (isbn10) => {
      const core = `978${isbn10.slice(0, 9)}`;
      let sum = 0;
      for (let i = 0; i < 12; i++) sum += Number(core[i]) * (i % 2 === 0 ? 1 : 3);
      const check = (10 - (sum % 10)) % 10;
      return core + String(check);
    };

    if (s.length === 10 && isIsbn10(s)) return toIsbn13(s);
    if (s.length === 13 && (s.startsWith('978') || s.startsWith('979')) && isEan13(s)) return s;
    return '';
  };

  const parseScannedCode = (raw) => {
    const isbn13 = normalizeIsbnToIsbn13(raw);
    if (isbn13) return { kind: 'isbn', value: isbn13 };

    const digits = normalizeBarcodeDigits(raw);
    if (digits.length === 12 && isUpcA(digits)) return { kind: 'upc', value: digits };

    if (digits.length === 13 && isEan13(digits)) {
      if (digits.startsWith('0') && isUpcA(digits.slice(1)))
        return { kind: 'upc', value: digits.slice(1) };
      return { kind: 'ean13', value: digits };
    }

    if (digits.length >= 8) return { kind: 'barcode', value: digits };
    return null;
  };

  // --- ISBN ile bul / getir
  const lookupByISBN = async (rawIsbn) => {
    const clean = normalizeIsbnToIsbn13(rawIsbn);
    if (!clean) return { found: false, inCollection: false, data: null, error: 'empty' };

    const exist = ensureArray(collection).find((x) => normalizeIsbnToIsbn13(x.isbn) === clean);
    if (exist) {
      return { found: true, inCollection: true, data: exist };
    }

    const r = await lookupIsbn(clean);
    if (r?.ok) {
      const d = r.data || r;
      const data = {
        isbn: clean,
        title: d.title || '',
        author: d.author || '',
        year: d.year || '',
        seriesName: d.seriesName || '',
        image: d.image || d.coverUrl || '',
        info: d.info || d.description || '',
        tags: [],
        publisher: d.publisher || '',
      };
      return { found: false, inCollection: false, data };
    }
    return {
      found: false,
      inCollection: false,
      data: null,
      error: r?.reason || r?.error || 'not_found',
    };
  };

  const lookupByUPC = async (rawUpc) => {
    const parsed = parseScannedCode(rawUpc);
    const clean =
      parsed?.kind === 'upc' || parsed?.kind === 'ean13' || parsed?.kind === 'barcode'
        ? parsed.value
        : '';
    if (!clean) return { found: false, inCollection: false, data: null, error: 'empty' };

    // Koleksiyonda var mı kontrol et
    const exist = ensureArray(modelCars).find((x) => {
      const v = normalizeBarcodeDigits(x.upc || x.barcode);
      return v === clean || v === `0${clean}`;
    });
    if (exist) {
      return { found: true, inCollection: true, data: exist };
    }

    // UPC Database API ile ara
    try {
      __DEV__ && console.log('?? UPC aranıyor:', clean);
      const response = await fetch(`https://api.upcitemdb.com/prod/trial/lookup?upc=${clean}`);

      if (!response.ok) {
        __DEV__ && console.log('?? UPC API hatası:', response.status);
        return { found: false, inCollection: false, data: null, error: 'api_error' };
      }

      const json = await response.json();

      if (json.items && json.items.length > 0) {
        const item = json.items[0];
        // Model araba formatına dönüştür
        const images = Array.isArray(item.images) ? item.images.filter(Boolean) : [];
        const base = {
          name: item.title || t('scanner.upc.unknownItem'),
          brand: item.brand || '',
          line: item.category || '',
          series: item.category || '',
          category: item.category || '',
          barcode: clean,
          upc: clean,
          info: item.description || '',
          description: item.description || '',
          images,
          image: images[0] || '',
        };
        __DEV__ && console.log('? UPC bulundu:', base);
        return { found: false, inCollection: false, data: base };
      }

      __DEV__ && console.log('? UPC bulunamadı');
      return { found: false, inCollection: false, data: null, error: 'not_found' };
    } catch (err) {
      console.error('? UPC lookup error:', err);
      return { found: false, inCollection: false, data: null, error: 'fetch_error' };
    }
  };

  // snapshots removed

  const [settings, setSettings] = useState({
    showComicRecommendations: true,
    showFigureRecommendations: true,
    showModelCarRecommendations: true,
    showMangaRecommendations: true,
    showCardRecommendations: true,
    bottomTabSlots: ['switch_collection', 'favorites', 'stats'],
    bottomTabShowSwitchCollection: true,
    bottomTabShowFavorites: true,
    bottomTabShowStats: true,
    pinHash: null,
    showRecommendations: true, // offline: kept for recommendations toggle
  });
  useEffect(() => {
    (async () => {
      const recPref = await storage.get('showRecommendations', true);
      setSettings((prev) => ({ ...prev, showRecommendations: recPref }));
    })();
  }, []);

  // ?? FIX: Eksik state
  const [pinInput, setPinInput] = useState('');
  const [pinAttempts, setPinAttempts] = useState(0);
  const [pinLockUntil, setPinLockUntil] = useState(0);

  // PIN kilit durumunu storage'dan yükle (app restart sonrası korunsun)
  useEffect(() => {
    (async () => {
      const lockData = await storage.get('pinLockData', null);
      if (lockData && lockData.until > Date.now()) {
        setPinLockUntil(lockData.until);
        setPinAttempts(lockData.attempts || 0);
      }
    })();
  }, []);

  const {
    pasteBuf,
    setPasteBuf,
    textViewMeta,
    openTextView,
    resetTextView,
    exportJSON,
    importJSONFromFile,
    applyImportedJSON,
    exportCSVTemplate,
    exportComicsCSV,
    exportFiguresCSV,
    exportModelCarsCSV,
    importComicsCSVFromFile,
    importFiguresCSVFromFile,
    importModelCarsCSVFromFile,
    applyBatchCSV,
    openWebJsonPicker,
  } = useRootImportExport({
    t,
    i18n,
    navSetView,
    setView,
    collectionType,
    setCollectionType,
    collection,
    figures,
    modelCars,
    favorites,
    comicFavorites,
    figureFavorites,
    carFavorites,
    fx,
    setFx,
    displayCcy,
    setDisplayCcy,
    settings,
    wishlist,
    badges,
    badgeEvents,
    recordBadgeEvent,
    mergeAllByKey,
    setCollectionInStore,
    setFiguresInStore,
    setModelCarsInStore,
    alertInfo,
    alertImportant,
    alertCritical,
  });

  // --- Web JSON dosya seçici (gizli input) ---
  // [ADD] Web: dosyadan JSON seçmek için güvenli geçici input
  /* moved to useRootImportExport()
  const openWebJsonPicker = React.useCallback(() => {
    try {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json,application/json,text/plain';
      input.style.position = 'fixed';
      input.style.left = '-9999px';
      input.style.opacity = '0';
      input.style.pointerEvents = 'none';

      input.addEventListener(
        'change',
        async () => {
          const file = input.files && input.files[0];
          try {
            if (!file) return;
            const text = await file.text();
            if (!text || !text.trim()) {
              alertImportant(t('import.emptyFile.title'), t('import.emptyFile.message'));
              return;
            }
            applyImportedJSON(text);
          } catch (err) {
            alertImportant(t('import.readError.title'), String(err?.message || err));
          } finally {
            document.body.removeChild(input);
          }
        },
        { once: true }
      );
      document.body.appendChild(input);
      setTimeout(() => input.click(), 0);
    } catch (err) {
      alertImportant(t('import.openFailed.title'), String(err?.message || err));
    }
  }, []);
  */

  // load
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        // Koleksiyon türü yükle
        const savedLang = await storage.get('ui.lang', null);
        if (savedLang && String(savedLang).length > 0 && i18n.language !== savedLang) {
          await i18n.changeLanguage(savedLang);
        }

        const savedType = await storage.get('collection.type', null);
        if (!initialRouteSetRef.current) {
          setCollectionType((prev) => prev ?? savedType);
        }

        // ? Comics, Figures, ModelCars artık store'larda hydrate ediliyor - burada yüklemeye gerek yok

        // Wishlist, FX, displayCcy store hydration ile yönetiliyor

        // Ayarlar
        const st = await storage.get('settings', { pinHash: null });
        const normalizedSettings = { ...(st || {}) };
        setSettings((prev) => ({ ...prev, ...normalizedSettings }));

        // Model arabalar haber & Haber ayarları - newsSlice'a yükle

        // ? FIX: Eğer storage'da function varsa (hata durumu), true kullan

        // Kilit ekranı kontrolü
        if (st.pinHash) {
          setLocked(true);
          setView('lock');
        }
      } catch (e) {
        __DEV__ && console.log('[boot] load failed', e?.message || e);
      } finally {
        if (!cancelled) setHydrated(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Auto Cloud sync (Firestore) - primary multi-device sync
  useEffect(() => {
    if (!settings?.autoCloudSync || !cloudConnected) return;
    let cancelled = false;

    const minGapMs = 15 * 60 * 1000; // avoid spamming writes
    const run = async (reason) => {
      if (cancelled) return;
      try {
        // Only auto-sync when local data changed since last successful sync.
        const dirtyAt = Number(localDirtyAt || 0);
        const lastSyncAt = Number(cloudStatusState?.lastSyncAt || 0);
        if (!dirtyAt) return;
        if (lastSyncAt && dirtyAt <= lastSyncAt) return;

        const last = Number((await storage.get('cloud.auto.lastAt', 0)) || 0);
        if (Date.now() - last < minGapMs) return;
        await cloudSyncNow({ silent: true });
        await storage.set('cloud.auto.lastAt', Date.now());
        __DEV__ && console.log('[cloud] auto sync ok', reason);
      } catch (e) {
        __DEV__ && console.log('[cloud] auto sync failed', reason, e?.message || e);
      }
    };

    run('startup');
    const id = setInterval(() => run('interval'), 2 * 60 * 60 * 1000);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') run('background');
    });

    return () => {
      cancelled = true;
      clearInterval(id);
      try {
        sub?.remove?.();
      } catch {}
    };
  }, [
    settings?.autoCloudSync,
    cloudConnected,
    cloudStatusState?.lastSyncAt,
    cloudSyncNow,
    localDirtyAt,
  ]);

  // Auto pull (Firestore): keep this device updated when another device changes the cloud state.
  useEffect(() => {
    if (!settings?.autoCloudSync || !cloudConnected) return;
    if (!cloud?.pullAllIfNewerThan) return;
    let cancelled = false;

    const minGapMs = 60 * 1000; // throttle reads
    const run = async (reason) => {
      if (cancelled) return;
      if (isOffline) return;

      const uid = cloud?.user?.uid || null;
      if (!uid) return;
      // Prevent cross-account leaks: ensure switching cleanup is finished.
      if (accountReadyUid !== uid) return;

      try {
        const last = Number((await storage.get('cloud.auto.pull.lastAt', 0)) || 0);
        if (Date.now() - last < minGapMs) return;

        const lastKnownRemoteUpdatedAt = Number(cloudStatusState?.remoteUpdatedAt || 0);
        const maybe = await cloud.pullAllIfNewerThan(lastKnownRemoteUpdatedAt, { silent: true });
        if (cancelled) return;
        await storage.set('cloud.auto.pull.lastAt', Date.now());

        if (!maybe || maybe?.unchanged) return;

        const ok = await applyCloudPayload(maybe, { silent: true });
        if (!ok) return;

        try {
          const remoteUpdatedAt =
            Number(maybe?.remoteMetaUpdatedAt || 0) ||
            (await cloud?.getRemoteMetaUpdatedAt?.({ force: true })) ||
            Date.now();
          await updateCloudStatus?.({
            lastSyncAt: Date.now(),
            lastDirection: 'pull',
            remoteUpdatedAt,
            hasConflict: false,
            lastError: null,
          });
        } catch {}

        __DEV__ && console.log('[cloud] auto pull ok', reason);
      } catch (e) {
        __DEV__ && console.log('[cloud] auto pull failed', reason, e?.message || e);
      }
    };

    run('startup');
    const id = setInterval(() => run('interval'), 10 * 60 * 1000);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') run('active');
    });

    return () => {
      cancelled = true;
      clearInterval(id);
      try {
        sub?.remove?.();
      } catch {}
    };
  }, [
    accountReadyUid,
    applyCloudPayload,
    cloud,
    cloudConnected,
    cloudStatusState?.remoteUpdatedAt,
    isOffline,
    settings?.autoCloudSync,
    updateCloudStatus,
  ]);

  // ? Store'lar kendi persistence'larını hallediyor - bu useEffect'ler artık gereksiz
  // persistence: collection, figures, modelCars, favorites -> handled by Zustand stores

  // Wishlist persistence store tarafından yönetiliyor

  useEffect(() => {
    if (!hydrated) return; // <—
    storage.set('collection.type', collectionType);
  }, [hydrated, collectionType]);
  // FX persistence store tarafından yönetiliyor

  // displayCcy persistence store tarafından yönetiliyor
  useEffect(() => {
    if (!hydrated) return; // <-
    storage.set('settings', settings);
  }, [hydrated, settings]);

  const setLanguage = async (lang) => {
    const next = lang === 'en' ? 'en' : 'tr';
    await storage.set('ui.lang', next);
    await i18n.changeLanguage(next);
  };

  useEffect(() => {
    if (!hydrated) return; // <-
    storage.set('ui.viewmode.comics', viewModeComics);
  }, [hydrated, viewModeComics]);
  useEffect(() => {
    if (!hydrated) return; // <—
    storage.set('ui.viewmode.figures', viewModeFigures);
  }, [hydrated, viewModeFigures]);
  // HABER AYARLARI
  useEffect(() => {
    if (!hydrated) return; // <—
    // ? FIX: Sadece boolean değeri kaydet
    if (typeof newsEnabled === 'boolean') {
      storage.set('news.enabled', newsEnabled);
    }
  }, [hydrated, newsEnabled]);

  // refresh rate occasionally
  useEffect(() => {
    const SIX_H = 6 * 60 * 60 * 1000;
    if (!fx.updatedAt || Date.now() - fx.updatedAt > SIX_H) {
      refreshFX();
    }
  }, []); // eslint-disable-line

  const refreshFX = React.useCallback(async () => {
    try {
      const { USDTRY, EURTRY, GBPTRY, provider } = await tryFXProvidersMulti();
      __DEV__ && console.log('?? FX Updated:', { USDTRY, EURTRY, GBPTRY, provider });
      setFx({ USDTRY, EURTRY, GBPTRY, updatedAt: Date.now(), provider });
    } catch (err) {
      __DEV__ && console.log('?? FX Error:', err.message);
      // Fallback: Keep existing FX or use default
      if (!fx.USDTRY) {
        setFx({
          USDTRY: 34.5,
          EURTRY: 37.8,
          GBPTRY: 43.2,
          updatedAt: Date.now(),
          provider: 'fallback',
        });
      }
    }
  }, [fx]);
  const openManualRate = () => {
    setRateInput(String(fx.USDTRY || USD_DEFAULT));
    setRateModal(true);
  };
  const saveManualRate = () => {
    const n = Number(String(rateInput).replace(',', '.'));
    if (!Number.isFinite(n) || n <= 0) {
      alertImportant(t('validation.invalidValue.title'));
      return;
    }
    setFx({
      ...fx,
      USDTRY: n,
      updatedAt: Date.now(),
      provider: 'manual',
    });
    setRateModal(false);
  };

  // actions comics
  const addComic = async (form) => {
    if (!ensureOnlineForWrite({ allowOfflineAdd: true })) return;
    enableBadgePopups();
    const id = form.id || form.isbn || nowTs();
    const item = {
      ...form,
      id,
      createdAt: nowTs(),
      updatedAt: nowTs(),
      activity: trimActivity([
        ...(form.activity || []),
        { ts: nowTs(), action: 'create', summary: form.title || form.name || 'Yeni kayit' },
      ]),
    };
    const cleaned = sanitizeItem('comics', item);
    // Store-only update
    await addComicToStore(cleaned);

    clearAllFilters();
    setSelected(id);
    setView('detail');
  };

  const updateComic = async (id, patch) => {
    if (!ensureOnlineForWrite()) return;
    enableBadgePopups();
    // Store-only update
    const comic = collection.find((x) => x.id === id || x.isbn === id);
    if (!comic) return;

    const cleanPatch = sanitizeItem('comics', patch, { partial: true });
    const summary = summarizePatch(comic, cleanPatch);
    const activity = trimActivity([
      ...(Array.isArray(comic.activity) ? comic.activity : []),
      { ts: nowTs(), action: 'update', summary },
    ]);
    const updated = { ...comic, ...cleanPatch, activity, updatedAt: nowTs() };

    await updateComicInStore(id, updated);
  };

  const delComic = async (id) => {
    if (!ensureOnlineForWrite()) return;
    enableBadgePopups();
    await deleteComicRemindersForItem(id);
    // ? Sadece store'dan sil
    await deleteComicFromStore(id);

    setView('library');
    setSelected(null);
  };

  // actions figures
  const addFigure = async (form) => {
    if (!ensureOnlineForWrite({ allowOfflineAdd: true })) return;
    enableBadgePopups();
    const id = form.id || nowTs();
    const item = {
      ...form,
      id,
      createdAt: nowTs(),
      updatedAt: nowTs(),
      history: [{ id: String(nowTs()), ts: Date.now(), kind: 'create' }],
    };
    const cleaned = sanitizeItem('figures', item);
    // Store-only update
    await addFigureToStore(cleaned);

    clearAllFilters();
    setSelected(id);
    setView('figureDetail');
  };

  const updateFigure = async (id, patch) => {
    if (!ensureOnlineForWrite()) return;
    enableBadgePopups();
    // Store-only update
    const figure = figures.find((x) => x.id === id);
    if (!figure) return;

    const cleanPatch = sanitizeItem('figures', patch, { partial: true });
    const before = figure;
    const after = { ...figure, ...cleanPatch, updatedAt: nowTs() };
    const changes = diffFields(before, after, FIG_HISTORY_FIELDS);
    const entry = changes.length
      ? [{ id: String(nowTs()), ts: Date.now(), kind: 'update', changes }]
      : [];
    const history = Array.isArray(before.history) ? before.history : [];
    const updated = { ...after, history: [...entry, ...history].slice(0, 200) };

    await updateFigureInStore(id, updated);
  };

  const delFigure = async (id) => {
    if (!ensureOnlineForWrite()) return;
    enableBadgePopups();
    // ? Sadece store'dan sil
    await deleteFigureFromStore(id);

    setView('figures_home');
    setSelected(null);
  }; // ?? BURAYA EKLEYİN
  // Wishlist fonksiyonları (store üzerinden)
  const addWish = (wish) => {
    if (!ensureOnlineForWrite({ allowOfflineAdd: true })) return;
    addWishInStore(wish);
    setEditingWish(null);
    setView('wishlist');
  };

  const updateWish = (wish) => {
    if (!ensureOnlineForWrite()) return;
    updateWishInStore(wish.id, wish);
    setEditingWish(null);
    setView('wishlist');
  };

  const deleteWish = (id) => {
    if (!ensureOnlineForWrite()) return;
    openConfirm({
      title: t('common.delete'),
      message: t('wishlist.deleteConfirm'),
      confirmText: t('common.delete'),
      cancelText: t('common.cancel'),
      destructive: true,
      onConfirm: async () => {
        const w = wishlist.find((x) => x.id === id);
        if (w?.alarmNotificationId) await cancelScheduled(w.alarmNotificationId);
        deleteWishInStore(id);
      },
    });
  };

  const toggleWishComplete = (id) => {
    if (!ensureOnlineForWrite()) return;
    const w = wishlist.find((x) => x.id === id);
    if (!w) return;
    if (!w.completed && w?.alarmNotificationId) {
      cancelScheduled(w.alarmNotificationId);
    }
    updateWishInStore(id, {
      completed: !w.completed,
      completedAt: !w.completed ? Date.now() : null,
    });
  };
  // Favorites (comics/figures)
  const toggleFav = (id) => {
    if (!ensureOnlineForWrite()) return;
    // Store-only update (by collection type)
    if (collectionType === 'comics') {
      toggleComicFavorite(id);
    } else if (collectionType === 'cards') {
      toggleCardFavorite(id);
    } else if (collectionType === 'manga') {
      toggleMangaFavorite(id);
    } else if (collectionType === 'figures') {
      toggleFigureFavorite(id);
    }
  };
  // Favorites (model cars)
  const toggleModelCarFav = (id) => {
    if (!ensureOnlineForWrite()) return;
    // Store-only update
    toggleModelCarFavoriteStore(id);
  };

  // TEXT FILTERS / SORT (M3)
  const inYear = (y) => {
    const n = toYear(y);
    if (n == null) return true; // kaydın yılı yoksa yıl filtresi uygulama

    const min = toYear(yearMin);
    const max = toYear(yearMax);

    if (min != null && n < min) return false;
    if (max != null && n > max) return false;

    return true;
  };

  // Arama alanına (searchField) göre eşleşme
  const matchesQueryByField = (it, n, type) => {
    if (!n) return true; // boş sorgu = geçir
    const q = String(n).trim().toLowerCase();

    // Alan seçilmediyse: eski "birçok alanda ara" davranışı
    if (!searchField) {
      const bag =
        type === 'modelcars'
          ? [
              it.name,
              it.brand,
              it.line,
              it.series,
              it.scale,
              it.category,
              it.material,
              it.color,
              it.year,
              it.notes,
            ]
          : type === 'figures'
            ? [
                it.name,
                it.brand,
                it.line,
                it.series,
                it.character,
                it.scale,
                it.material,
                it.year,
                it.notes,
              ]
            : [
                it.title,
                it.author,
                it.artist,
                it.seriesName,
                it.issueNumber,
                it.category,
                it.year,
                it.isbn,
                it.notes,
              ];
      return bag.some((v) =>
        String(v ?? '')
          .toLowerCase()
          .includes(q)
      );
    }

    // Belirli bir alan seçildiyse SADECE onu kontrol et
    const val = it?.[searchField];
    return String(val ?? '')
      .toLowerCase()
      .includes(q);
  };

  // Fuzzy arama için Fuse.js instance'ı (memoize edilir)
  const comicsFuse = React.useMemo(() => {
    return new Fuse(ensureArray(collection), {
      keys: [
        'title',
        'author',
        'artist',
        'seriesName',
        'issueNumber',
        'category',
        'year',
        'isbn',
        'notes',
      ],
      threshold: 0.5,
      minMatchCharLength: 1,
      distance: 100,
    });
  }, [collection]);

  const comicsFiltered = React.useMemo(() => {
    let baseList = ensureArray(collection);
    let filtered = baseList;
    const n = norm(query);

    // Sadece query varsa fuzzy arama uygula
    if (n && n.length > 0) {
      filtered = comicsFuse.search(n).map((r) => r.item);
    }

    // Diğer filtreleri uygula
    filtered = filtered.filter((it) => {
      const favOk = !favOnly || favoritesSet.has(it.id || it.isbn);
      const readOk = !readFilter || it.readStatus === readFilter;
      const yearOk = inYear(it.year);
      const publisherOk = !publisherFilter || norm(it.publisher) === norm(publisherFilter);
      const authorOk = !authorFilter || norm(it.author).includes(norm(authorFilter));
      const artistOk = !artistFilter || norm(it.artist).includes(norm(artistFilter));
      const categoryOk = !categoryFilter || norm(it.category) === norm(categoryFilter);
      const formatOk = !formatFilter || norm(it.format) === norm(formatFilter);
      const conditionOk = !conditionFilter || norm(it.condition) === norm(conditionFilter);
      const shelfOk = !comicShelfFilter || norm(it.locationShelf).includes(norm(comicShelfFilter));
      const boxOk = !comicBoxFilter || norm(it.locationBox).includes(norm(comicBoxFilter));
      const folderOk =
        !comicFolderFilter || norm(it.locationFolder).includes(norm(comicFolderFilter));
      return (
        favOk &&
        readOk &&
        yearOk &&
        publisherOk &&
        authorOk &&
        artistOk &&
        categoryOk &&
        formatOk &&
        conditionOk &&
        shelfOk &&
        boxOk &&
        folderOk
      );
    });
    return filtered;
  }, [
    collection,
    query,
    favOnly,
    favorites,
    readFilter,
    yearMin,
    yearMax,
    searchField,
    publisherFilter,
    authorFilter,
    artistFilter,
    categoryFilter,
    formatFilter,
    conditionFilter,
    comicShelfFilter,
    comicBoxFilter,
    comicFolderFilter,
    comicsFuse,
  ]);

  const figuresFiltered = React.useMemo(
    () =>
      ensureArray(figures).filter((it) => {
        const n = norm(query);
        const textOk = matchesQueryByField(it, n, 'figures');
        const favOk = !favOnly || favoritesSet.has(it.id);
        const yearOk = inYear(it.year);

        // Yeni filtreler
        const brandOk = !figBrandFilter || norm(it.brand) === norm(figBrandFilter);
        const lineOk = !figLineFilter || norm(it.line) === norm(figLineFilter);
        const seriesOk = !figSeriesFilter || norm(it.series) === norm(figSeriesFilter);
        const characterOk =
          !figCharacterFilter || norm(it.character).includes(norm(figCharacterFilter));
        const scaleOk = !figScaleFilter || norm(it.scale) === norm(figScaleFilter);
        const materialOk = !figMaterialFilter || norm(it.material) === norm(figMaterialFilter);
        const categoryOk = !figCategoryFilter || norm(it.category) === norm(figCategoryFilter);
        const conditionOk = !figConditionFilter || norm(it.condition) === norm(figConditionFilter);
        const purchaseTypeOk =
          !figPurchaseTypeFilter || norm(it.purchaseType) === norm(figPurchaseTypeFilter);
        const boxStateOk = !figBoxStateFilter || norm(it.boxState) === norm(figBoxStateFilter);
        const accessoryStateOk =
          !figAccessoryStateFilter || norm(it.accessoryState) === norm(figAccessoryStateFilter);
        const shelfOk = !figShelfFilter || norm(it.locationShelf).includes(norm(figShelfFilter));
        const boxOk = !figBoxFilter || norm(it.locationBox).includes(norm(figBoxFilter));
        const folderOk =
          !figFolderFilter || norm(it.locationFolder).includes(norm(figFolderFilter));

        return (
          textOk &&
          favOk &&
          yearOk &&
          brandOk &&
          lineOk &&
          seriesOk &&
          characterOk &&
          scaleOk &&
          materialOk &&
          categoryOk &&
          conditionOk &&
          purchaseTypeOk &&
          boxStateOk &&
          accessoryStateOk &&
          shelfOk &&
          boxOk &&
          folderOk
        );
      }),
    [
      figures,
      query,
      favOnly,
      favorites,
      yearMin,
      yearMax,
      searchField,
      figBrandFilter,
      figLineFilter,
      figSeriesFilter,
      figCharacterFilter,
      figScaleFilter,
      figMaterialFilter,
      figCategoryFilter,
      figConditionFilter,
      figPurchaseTypeFilter,
      figBoxStateFilter,
      figAccessoryStateFilter,
      figShelfFilter,
      figBoxFilter,
      figFolderFilter,
    ]
  );

  const fxMatrix = React.useMemo(() => buildRatesMatrix(fx), [fx]);

  const sorters = {
    title_asc: (a, b) =>
      String(a.title || a.name || '').localeCompare(String(b.title || b.name || '')),
    year_desc: (a, b) => Number(b.year || 0) - Number(a.year || 0),
    value_desc: (a, b) =>
      valueInCurrency(b, displayCcy, fxMatrix) - valueInCurrency(a, displayCcy, fxMatrix),
    date_desc: (a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0),
  };

  const comicsFinal = React.useMemo(
    () => [...comicsFiltered].sort(sorters[sortKey] || sorters.date_desc),
    [comicsFiltered, sortKey, fx, displayCcy]
  );
  const comicsListData = React.useMemo(() => {
    if (!showLibraryAdComics) return comicsFinal;
    if (!newsEnabled) {
      return insertLibraryAds(comicsFinal, libraryAd, { positions: [5, 15] });
    }
    return insertLibraryAds(comicsFinal, libraryAd);
  }, [comicsFinal, showLibraryAdComics, libraryAd, newsEnabled]);

  const figuresFinal = React.useMemo(
    () => [...figuresFiltered].sort(sorters[sortKey] || sorters.date_desc),
    [figuresFiltered, sortKey, fx, displayCcy]
  );
  const figuresListData = React.useMemo(() => {
    if (!showLibraryAdFigures) return figuresFinal;
    if (!figNewsEnabled) {
      return insertLibraryAds(figuresFinal, libraryAd, { positions: [5, 15] });
    }
    return insertLibraryAds(figuresFinal, libraryAd);
  }, [figuresFinal, showLibraryAdFigures, libraryAd, figNewsEnabled]);

  // Model Cars filtreleme
  const modelCarsFiltered = React.useMemo(
    () =>
      ensureArray(modelCars).filter((it) => {
        const n = norm(query);
        const textOk = matchesQueryByField(it, n, 'modelcars');
        const favOk = !favOnly || favoritesSet.has(it.id);
        const yearOk = inYear(it.year);

        const brandOk = !mcBrandFilter || norm(it.brand) === norm(mcBrandFilter);
        const lineOk = !mcLineFilter || norm(it.line) === norm(mcLineFilter);
        const seriesOk = !mcSeriesFilter || norm(it.series).includes(norm(mcSeriesFilter));
        const scaleOk = !mcScaleFilter || norm(it.scale) === norm(mcScaleFilter);
        const materialOk = !mcMaterialFilter || norm(it.material) === norm(mcMaterialFilter);
        const categoryOk = !mcCategoryFilter || norm(it.category) === norm(mcCategoryFilter);
        const conditionOk = !mcConditionFilter || norm(it.condition) === norm(mcConditionFilter);
        const cardStateOk = !mcCardStateFilter || norm(it.cardState) === norm(mcCardStateFilter);
        const purchaseTypeOk =
          !mcPurchaseTypeFilter || norm(it.purchaseType) === norm(mcPurchaseTypeFilter);
        const shelfOk = !mcShelfFilter || norm(it.locationShelf).includes(norm(mcShelfFilter));
        const boxOk = !mcBoxFilter || norm(it.locationBox).includes(norm(mcBoxFilter));
        const folderOk = !mcFolderFilter || norm(it.locationFolder).includes(norm(mcFolderFilter));

        return (
          textOk &&
          favOk &&
          yearOk &&
          brandOk &&
          lineOk &&
          seriesOk &&
          scaleOk &&
          materialOk &&
          categoryOk &&
          conditionOk &&
          cardStateOk &&
          purchaseTypeOk &&
          shelfOk &&
          boxOk &&
          folderOk
        );
      }),
    [
      modelCars,
      query,
      favOnly,
      favorites,
      yearMin,
      yearMax,
      searchField,
      mcBrandFilter,
      mcLineFilter,
      mcSeriesFilter,
      mcScaleFilter,
      mcMaterialFilter,
      mcCategoryFilter,
      mcConditionFilter,
      mcCardStateFilter,
      mcPurchaseTypeFilter,
      mcShelfFilter,
      mcBoxFilter,
      mcFolderFilter,
    ]
  );

  const modelCarsFinal = React.useMemo(
    () => [...modelCarsFiltered].sort(sorters[sortKey] || sorters.date_desc),
    [modelCarsFiltered, sortKey, fx, displayCcy]
  );
  const modelCarsListData = React.useMemo(() => {
    if (!showLibraryAdModelCars) return modelCarsFinal;
    if (!modelCarsNewsEnabled) {
      return insertLibraryAds(modelCarsFinal, libraryAd, { positions: [5, 15] });
    }
    return insertLibraryAds(modelCarsFinal, libraryAd);
  }, [modelCarsFinal, showLibraryAdModelCars, libraryAd, modelCarsNewsEnabled]);

  /* ---------- Import / Export / Snapshots ---------- */
  /* moved to useRootImportExport()
  async function exportJSON(data = null, filenamePrefix = 'archive') {
    try {
      const payload = data || {
        meta: { app: 'CollectionApp', version: 3, exportedAt: new Date().toISOString() },
        collection,
        figures,
        modelCars,
        favorites,
        favorites_comics: comicFavorites,
        favorites_figures: figureFavorites,
        favorites_modelcars: carFavorites,
        fx, // multi-currency
        displayCcy, // currency preference
        settings,
        wishlist,
        badges,
        badgeEvents,
        language: i18n.language,
        collectionType,
      };
      const content = JSON.stringify(payload, null, 2);

      if (FileSystem && Sharing && FileSystem.EncodingType) {
        const fileUri =
          (FileSystem.documentDirectory || '') + `${filenamePrefix}-${Date.now()}.json`;
        await FileSystem.writeAsStringAsync(fileUri, content, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        await Sharing.shareAsync(fileUri, { mimeType: 'application/json' });
      } else {
        setPasteBuf(content);
        navSetView('export_text');
      }
      try {
        await recordBadgeEvent?.('export_done');
      } catch {}
    } catch (e) {
      alertImportant(t('export.failed.title'), String(e?.message || e));
    }
  }

  async function importJSONFromFile() {
    try {
      if (Platform.OS === 'web') {
        // Web: kendi güvenli picker'ımıza yönlendiriyoruz
        openWebJsonPicker();
        return;
      }

      // NATIVE (Android/iOS)
      if (!DocumentPicker || !FileSystem) {
        navSetView('import_text');
        return;
      }

      const res = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: true,
        multiple: false,
        type: ['application/json', 'text/json', 'text/plain'],
      });
      const fileUri = res?.assets?.[0]?.uri || res?.uri;
      if (fileUri) {
        const text = await FileSystem.readAsStringAsync(fileUri, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        applyImportedJSON(text);
      }
    } catch (e) {
      alertImportant(t('import.json.failed.title'), String(e?.message || e));
    }
  }

  function applyImportedJSON(text) {
    try {
      const clean = String(text || '')
        .replace(/^\uFEFF/, '')
        .trim();
      const raw = JSON.parse(clean || '{}');

      const pickArr = (obj, paths) => {
        for (const p of paths) {
          const v = p.split('.').reduce((a, k) => (a ? a[k] : undefined), obj);
          if (Array.isArray(v)) return v;
        }
        return [];
      };

      const isPureArray = Array.isArray(raw);

      let comics = isPureArray
        ? raw
        : pickArr(raw, [
            'collection',
            'comics',
            'items',
            'records',
            'books',
            'data.collection',
            'data.comics',
          ]);

      let figs = isPureArray ? [] : pickArr(raw, ['figures', 'inventory', 'data.figures']);
      let favs = isPureArray ? [] : pickArr(raw, ['favorites', 'favs', 'data.favorites']);

      const fixTags = (t) =>
        Array.isArray(t)
          ? t
          : typeof t === 'string'
            ? t
                .split(/[;,]/)
                .map((s) => s.trim())
                .filter(Boolean)
            : [];

      const normItem = (it) => ({
        ...it,
        activity: Array.isArray(it?.activity) ? it.activity : [],
        tags: fixTags(it?.tags),
        createdAt: Number(it?.createdAt) || Date.now(),
        id: it?.id || it?.isbn || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      });

      comics = comics.map(normItem);
      figs = figs.map(normItem);

      // ? Store metodlarını kullan
      const mergedComics = mergeAllByKey([...collection, ...comics], 'comics');
      const mergedFigures = mergeAllByKey([...figures, ...figs], 'figures');
      setCollectionInStore(mergedComics);
      setFiguresInStore(mergedFigures);

      // TODO: favorites için de store metodunu kullan
      // setFavorites(favs);

      // Kur bilgisi (eski/new format hepsi)
      const importedFx = raw?.fx || raw?.data?.fx || null;
      const importedUsdTry = raw?.usdTry?.rate || raw?.data?.usdTry?.rate;
      if (importedFx || importedUsdTry) {
        const nextFx = {
          ...fx,
          USDTRY: Number(importedFx?.USDTRY ?? importedUsdTry ?? fx.USDTRY) || fx.USDTRY,
          EURTRY: Number(importedFx?.EURTRY ?? fx.EURTRY) || fx.EURTRY,
          GBPTRY: Number(importedFx?.GBPTRY ?? fx.GBPTRY) || fx.GBPTRY,
          updatedAt: Date.now(),
          provider: 'import',
        };
        setFx(nextFx);
      }
      if (raw?.displayCcy && CURRENCIES.includes(raw.displayCcy)) {
        setDisplayCcy(raw.displayCcy);
      }

      let nextType = collectionType;
      if (!nextType) {
        if (comics.length && !figs.length) nextType = 'comics';
        else if (figs.length && !comics.length) nextType = 'figures';
      }
      if (nextType) setCollectionType(nextType);

      alertInfo(
        t('import.json.done.title'),
        t('import.json.done.message', { comics: comics.length, figures: figs.length })
      );

      setView(
        nextType === 'comics' ? 'library' : nextType === 'figures' ? 'figures_home' : 'chooseType'
      );
    } catch {
      alertImportant(t('import.invalidJson.title'), t('import.invalidJson.message'));
    }
  }

  // CSV (Çizgi Roman)
  async function exportComicsCSV() {
    try {
      const rows = ensureArray(collection).map((it) => {
        const base = { ...it };
        COMICS_COLS.forEach((k) => {
          if (!(k in base)) base[k] = '';
        });
        if (!Array.isArray(base.tags)) base.tags = Array.isArray(it.tags) ? it.tags : [];
        return base;
      });
      const csv = toCSV(rows, COMICS_COLS);
      if (FileSystem && Sharing) {
        const fileUri = (FileSystem.documentDirectory || '') + `comics-${Date.now()}.csv`;
        await FileSystem.writeAsStringAsync(fileUri, csv, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        await Sharing.shareAsync(fileUri, { mimeType: 'text/csv' });
      } else {
        openTextView(t('transfer.exportText.title'), t('transfer.exportText.help'), csv);
      }
    } catch (e) {
      alertImportant(t('export.csv.failed.title'), String(e?.message || e));
    }
  }

  async function exportCSVTemplate(type) {
    const cols =
      type === 'figures' ? FIGURE_COLS : type === 'modelcars' ? MODEL_CAR_COLS : COMICS_COLS;
    const csv = cols.join(',');
    try {
      if (FileSystem && Sharing) {
        const fileUri = (FileSystem.documentDirectory || '') + `${type || 'comics'}-template.csv`;
        await FileSystem.writeAsStringAsync(fileUri, csv, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        await Sharing.shareAsync(fileUri, { mimeType: 'text/csv' });
      } else {
        openTextView(t('transfer.csvTemplate.title'), t('transfer.csvTemplate.help'), csv);
      }
    } catch (e) {
      alertImportant(t('export.csv.failed.title'), String(e?.message || e));
    }
  }
  async function importComicsCSVFromFile() {
    try {
      if (!DocumentPicker || !FileSystem) {
        navSetView('import_text_csv');
        return;
      }
      const res = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: true,
        multiple: false,
        type: ['text/csv', 'text/plain'],
      });
      const uri = res?.assets?.[0]?.uri || res?.uri;
      if (uri) {
        const text = await FileSystem.readAsStringAsync(uri, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        const { objects: objs, report } = parseCsvImport(text, 'comics');
        const mergedFromCSV = mergeAllByKey([...collection, ...objs], 'comics');
        setCollectionInStore(mergedFromCSV);
        if (report?.skipped > 0 || (report?.unknownHeaders && report.unknownHeaders.length)) {
          const reportText =
            `${t('import.csv.report.summary', { imported: report.imported, skipped: report.skipped })}\n\n` +
            (report.unknownHeaders?.length
              ? `${t('import.csv.report.unknownHeaders')}: ${report.unknownHeaders.join(', ')}\n\n`
              : '') +
            (report.errors?.length
              ? report.errors
                  .slice(0, 40)
                  .map((e) => `#${e.row}: ${e.reason}`)
                  .join('\n')
              : '');

          alertCritical(
            t('import.csv.done.title'),
            t('import.csv.done.message', { count: objs.length }),
            [
              {
                text: t('import.csv.report.open'),
                onPress: () =>
                  openTextView(
                    t('import.csv.report.title'),
                    t('import.csv.report.help'),
                    reportText
                  ),
              },
              { text: t('common.close') },
            ]
          );
        } else {
          alertInfo(
            t('import.csv.done.title'),
            t('import.csv.done.message', { count: objs.length })
          );
        }
        setView('library');
      }
    } catch (e) {
      alertImportant(t('import.csv.failed.title'), String(e?.message || e));
    }
  }

  // CSV (Figür)
  async function exportFiguresCSV() {
    try {
      const rows = ensureArray(figures).map((it) => {
        const base = { ...it };
        FIGURE_COLS.forEach((k) => {
          if (!(k in base)) base[k] = '';
        });
        if (!Array.isArray(base.tags)) base.tags = Array.isArray(it.tags) ? it.tags : [];
        return base;
      });
      const csv = toCSV(rows, FIGURE_COLS);
      if (FileSystem && Sharing) {
        const fileUri = (FileSystem.documentDirectory || '') + `figures-${Date.now()}.csv`;
        await FileSystem.writeAsStringAsync(fileUri, csv, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        await Sharing.shareAsync(fileUri, { mimeType: 'text/csv' });
      } else {
        openTextView(t('transfer.exportText.title'), t('transfer.exportText.help'), csv);
      }
    } catch (e) {
      alertImportant(t('export.csv.failed.title'), String(e?.message || e));
    }
  }

  async function importFiguresCSVFromFile() {
    try {
      if (!DocumentPicker || !FileSystem) {
        navSetView('import_text_csv');
        return;
      }
      const res = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: true,
        multiple: false,
        type: ['text/csv', 'text/plain'],
      });
      const uri = res?.assets?.[0]?.uri || res?.uri;
      if (uri) {
        const text = await FileSystem.readAsStringAsync(uri, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        const { objects: objs, report } = parseCsvImport(text, 'figures');
        const mergedFromCSV = mergeAllByKey([...figures, ...objs], 'figures');
        setFiguresInStore(mergedFromCSV);
        if (report?.skipped > 0 || (report?.unknownHeaders && report.unknownHeaders.length)) {
          const reportText =
            `${t('import.csv.report.summary', { imported: report.imported, skipped: report.skipped })}\n\n` +
            (report.unknownHeaders?.length
              ? `${t('import.csv.report.unknownHeaders')}: ${report.unknownHeaders.join(', ')}\n\n`
              : '') +
            (report.errors?.length
              ? report.errors
                  .slice(0, 40)
                  .map((e) => `#${e.row}: ${e.reason}`)
                  .join('\n')
              : '');

          alertCritical(
            t('import.csv.done.title'),
            t('import.csv.done.message', { count: objs.length }),
            [
              {
                text: t('import.csv.report.open'),
                onPress: () =>
                  openTextView(
                    t('import.csv.report.title'),
                    t('import.csv.report.help'),
                    reportText
                  ),
              },
              { text: t('common.close') },
            ]
          );
        } else {
          alertInfo(
            t('import.csv.done.title'),
            t('import.csv.done.message', { count: objs.length })
          );
        }
        setView('figures_home');
      }
    } catch (e) {
      alertImportant(t('import.csv.failed.title'), String(e?.message || e));
    }
  }

  // CSV (Model Araba)
  async function exportModelCarsCSV() {
    try {
      const rows = ensureArray(modelCars).map((it) => {
        const base = { ...it };
        MODEL_CAR_COLS.forEach((k) => {
          if (!(k in base)) base[k] = '';
        });
        if (!Array.isArray(base.tags)) base.tags = Array.isArray(it.tags) ? it.tags : [];
        return base;
      });
      const csv = toCSV(rows, MODEL_CAR_COLS);
      if (FileSystem && Sharing) {
        const fileUri = (FileSystem.documentDirectory || '') + `modelcars-${Date.now()}.csv`;
        await FileSystem.writeAsStringAsync(fileUri, csv, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        await Sharing.shareAsync(fileUri, { mimeType: 'text/csv' });
      } else {
        openTextView(t('transfer.exportText.title'), t('transfer.exportText.help'), csv);
      }
    } catch (e) {
      alertImportant(t('export.csv.failed.title'), String(e?.message || e));
    }
  }

  async function importModelCarsCSVFromFile() {
    try {
      if (!DocumentPicker || !FileSystem) {
        navSetView('import_text_csv');
        return;
      }
      const res = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: true,
        multiple: false,
        type: ['text/csv', 'text/plain'],
      });
      const uri = res?.assets?.[0]?.uri || res?.uri;
      if (uri) {
        const text = await FileSystem.readAsStringAsync(uri, {
          encoding: FileSystem.EncodingType.UTF8,
        });
        const { objects: objs, report } = parseCsvImport(text, 'modelcars');
        const mergedFromCSV = mergeAllByKey([...modelCars, ...objs], 'modelcars');
        setModelCarsInStore(mergedFromCSV);
        if (report?.skipped > 0 || (report?.unknownHeaders && report.unknownHeaders.length)) {
          const reportText =
            `${t('import.csv.report.summary', { imported: report.imported, skipped: report.skipped })}\n\n` +
            (report.unknownHeaders?.length
              ? `${t('import.csv.report.unknownHeaders')}: ${report.unknownHeaders.join(', ')}\n\n`
              : '') +
            (report.errors?.length
              ? report.errors
                  .slice(0, 40)
                  .map((e) => `#${e.row}: ${e.reason}`)
                  .join('\n')
              : '');

          alertCritical(
            t('import.csv.done.title'),
            t('import.csv.done.message', { count: objs.length }),
            [
              {
                text: t('import.csv.report.open'),
                onPress: () =>
                  openTextView(
                    t('import.csv.report.title'),
                    t('import.csv.report.help'),
                    reportText
                  ),
              },
              { text: t('common.close') },
            ]
          );
        } else {
          alertInfo(
            t('import.csv.done.title'),
            t('import.csv.done.message', { count: objs.length })
          );
        }
        setView('modelcars_home');
      }
    } catch (e) {
      alertImportant(t('import.csv.failed.title'), String(e?.message || e));
    }
  }

  // Toplu ekleme (CSV yapıştır)
  function applyBatchCSV(csvText, type) {
    try {
      const { objects: objs } = parseCsvImport(csvText, type);
      if (type === 'comics') {
        const cleaned = objs;
        // comics
        const bulkMerged = mergeAllByKey([...collection, ...cleaned], 'comics');
        setCollectionInStore(bulkMerged);
        alertInfo(
          t('import.csv.batch.comics.title'),
          t('import.csv.batch.addedCount', { count: cleaned.length })
        );
        setView('library');
      } else if (type === 'figures') {
        const cleaned = objs;
        // figures
        const bulkFiguresMerged = mergeAllByKey([...figures, ...cleaned], 'figures');
        setFiguresInStore(bulkFiguresMerged);
        alertInfo(
          t('import.csv.batch.figures.title'),
          t('import.csv.batch.addedCount', { count: cleaned.length })
        );
        setView('figures_home');
      } else {
        const cleaned = objs;
        const bulkModelCarsMerged = mergeAllByKey([...modelCars, ...cleaned], 'modelcars');
        setModelCarsInStore(bulkModelCarsMerged);
        alertInfo(
          t('import.csv.batch.modelcars.title'),
          t('import.csv.batch.addedCount', { count: cleaned.length })
        );
        setView('modelcars_home');
      }
    } catch (e) {
      alertImportant(t('import.csv.batch.failed.title'), String(e?.message || e));
    }
  }

  // Listedeki kayıtları anahtara göre grupla ve tekilleştir
  */
  function mergeAllByKey(list, type = 'comics') {
    const keyFn =
      type === 'figures' ? mkKeyFigure : type === 'modelcars' ? mkKeyModelCar : mkKeyComic;
    const map = new Map();
    for (const it of list) {
      const k = keyFn(it);
      if (!k) continue;
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(it);
    }
    const out = [];
    for (const arr of map.values()) {
      out.push(arr.length > 1 ? mergeGroup(arr, type) : arr[0]);
    }
    return out;
  }

  // Dedupe (M4)
  const mkKeyComic = (x) =>
    `${slug(x.seriesName || '')}|${slug(x.title || '')}|${String(x.issueNumber || '').trim()}`.trim();
  const mkKeyFigure = (x) => `${slug(x.name || '')}|${slug(x.brand || '')}`.trim();
  const mkKeyManga = (x) => `${slug(x.title || '')}|${String(x.volume || '').trim()}`.trim();
  const mkKeyModelCar = (x) =>
    `${slug(x.name || '')}|${slug(x.brand || '')}|${slug(x.line || '')}|${slug(x.series || '')}`.trim();
  function findDuplicates(list, forType = 'comics') {
    const keyFn =
      forType === 'comics'
        ? mkKeyComic
        : forType === 'modelcars'
          ? mkKeyModelCar
          : forType === 'manga'
            ? mkKeyManga
            : mkKeyFigure;
    const map = new Map();
    for (const it of list) {
      const k = keyFn(it);
      if (!k) continue;
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(it);
    }
    return [...map.entries()]
      .filter(([, arr]) => arr.length > 1)
      .map(([key, items]) => ({ key, items }));
  }
  function mergeGroup(items, type = 'comics') {
    // keep the richest record (with image, info, later createdAt)
    const base = [...items].sort((a, b) => {
      const ai = a.image ? 1 : 0,
        bi = b.image ? 1 : 0;
      if (bi - ai !== 0) return bi - ai;
      return Number(b.createdAt || 0) - Number(a.createdAt || 0);
    })[0];
    const rest = items.filter((x) => x !== base);
    const merged = { ...base };
    for (const it of rest) {
      for (const [k, v] of Object.entries(it)) {
        if (merged[k] == null || merged[k] === '') merged[k] = v;
      }
      // merge tags
      const t1 = Array.isArray(merged.tags) ? merged.tags : [];
      const t2 = Array.isArray(it.tags) ? it.tags : [];
      merged.tags = Array.from(new Set([...t1, ...t2]));
    }

    // activity birleştir (ts'e göre sırala, 100 ile sınırla)
    const act = [];
    for (const it2 of items) {
      if (Array.isArray(it2.activity)) act.push(...it2.activity);
    }
    merged.activity = trimActivity(act.sort((a, b) => Number(a.ts || 0) - Number(b.ts || 0)));

    merged.id = base.id || base.isbn || nowTs();
    return merged;
  }

  function applyDedupe(type = 'comics') {
    if (type === 'comics') {
      const dups = findDuplicates(collection, 'comics');
      let removed = 0,
        mergedCount = 0;
      let next = [...collection];
      for (const g of dups) {
        const merged = mergeGroup(g.items, 'comics');
        mergedCount++;
        next = next.filter((it) => !g.items.includes(it));
        next.push(merged);
        removed += g.items.length - 1;
      }
      setCollectionInStore(next);
      alertInfo(t('dedupe.done.title'), t('dedupe.done.message', { mergedCount, removed }));
    } else if (type === 'modelcars') {
      const dups = findDuplicates(modelCars, 'modelcars');
      let removed = 0,
        mergedCount = 0;
      let next = [...modelCars];
      for (const g of dups) {
        const merged = mergeGroup(g.items, 'modelcars');
        mergedCount++;
        next = next.filter((it) => !g.items.includes(it));
        next.push(merged);
        removed += g.items.length - 1;
      }
      setModelCarsInStore(next);
      alertInfo(t('dedupe.done.title'), t('dedupe.done.message', { mergedCount, removed }));
    } else if (type === 'manga') {
      const dups = findDuplicates(manga, 'manga');
      let removed = 0,
        mergedCount = 0;
      let next = [...manga];
      for (const g of dups) {
        const merged = mergeGroup(g.items, 'manga');
        mergedCount++;
        next = next.filter((it) => !g.items.includes(it));
        next.push(merged);
        removed += g.items.length - 1;
      }
      setMangaInStore(next);
      alertInfo(t('dedupe.done.title'), t('dedupe.done.message', { mergedCount, removed }));
    } else {
      const dups = findDuplicates(figures, 'figures');
      let removed = 0,
        mergedCount = 0;
      let next = [...figures];
      for (const g of dups) {
        const merged = mergeGroup(g.items, 'figures');
        mergedCount++;
        next = next.filter((it) => !g.items.includes(it));
        next.push(merged);
        removed += g.items.length - 1;
      }
      setFiguresInStore(next);
      alertInfo(t('dedupe.done.title'), t('dedupe.done.message', { mergedCount, removed }));
    }
    setCollectionType(
      type === 'comics'
        ? 'comics'
        : type === 'modelcars'
          ? 'modelcars'
          : type === 'manga'
            ? 'manga'
            : 'figures'
    );
    setView(
      type === 'comics'
        ? 'library'
        : type === 'modelcars'
          ? 'modelcars_home'
          : type === 'manga'
            ? 'manga_home'
            : 'figures_home'
    );
  }

  // Scanner open (M6)
  // In Expo Go, we show the modal with an info message.
  // In a dev/production build, the scanner UI can call back via scanCbRef.
  const openScanner = async (onCode) => {
    scanCbRef.current = onCode || null;
    setScanOpen(true);
  };
  const closeScanner = () => {
    setScanOpen(false);
    scanCbRef.current = null;
  };

  // Android "geri" standardizasyonu (overlay/menu/modal views)
  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (scanOpen) {
        closeScanner();
        return true;
      }
      return navGoBack();
    });
    return () => sub.remove();
  }, [navGoBack, scanOpen]);

  // Settings (M7)
  function resetAllData() {
    openConfirm({
      title: t('confirm.title'),
      message: t('reset.confirm.message'),
      confirmText: t('reset.confirm.delete'),
      cancelText: t('common.cancel'),
      destructive: true,
      onConfirm: async () => {
        setCollectionInStore([]);
        setCardsInStore([]);
        setFiguresInStore([]);
        setModelCarsInStore([]);
        // Favorites artk her store'da ayr
        await storage.del('collection');
        await storage.del('cards');
        await storage.del('figures');
        await storage.del('favorites');
        await storage.del('favorites_cards');
        alertInfo(t('reset.done.title'));
        setView('chooseType');
      },
    });
  }
  function setPin(pin4) {
    if (!/^\d{4}$/.test(pin4)) {
      alertImportant(t('pin.enter4.title'));
      return;
    }
    setSettings({ ...settings, pinHash: simpleHash(pin4) });
    alertInfo(t('pin.saved.title'));
  }
  function clearPin() {
    setSettings({ ...settings, pinHash: null });
    alertInfo(t('pin.removed.title'));
  }

  /* ------------------------- UI ------------------------- */
  const isComics = collectionType === 'comics';
  const isManga = collectionType === 'manga';
  const resolveHomeView = React.useCallback(() => {
    if (collectionType === 'modelcars') return 'modelcars_home';
    if (collectionType === 'comics') return 'library';
    if (collectionType === 'cards') return 'cards_home';
    if (collectionType === 'manga') return 'manga_home';
    return 'figures_home';
  }, [collectionType]);

  /* Top bar artık AppTopBar bileşeniyle render ediliyor */

  // lock screen (M7)
  // lock screen (M7)

  if (
    !overrideScreen &&
    overlayStack?.length &&
    overlayStack[overlayStack.length - 1]?.id === 'badges'
  ) {
    const badgeSnapshot = {
      comicsCount: Array.isArray(collection) ? collection.length : 0,
      figuresCount: Array.isArray(figures) ? figures.length : 0,
      modelCarsCount: Array.isArray(modelCars) ? modelCars.length : 0,
      mangaCount: Array.isArray(manga) ? manga.length : 0,
      favoritesCount: totalFavoritesCount,
      profileComplete: profileCompleteForBadges,
      cloudSyncDone: !!badgeEvents?.cloud_sync_done,
      exportDone: !!badgeEvents?.export_done,
    };
    overrideScreen = (
      <BadgesScreen
        theme={theme}
        badges={badges}
        mastery={mastery}
        streak={streak}
        weekly={weekly}
        season={season}
        dailyXp={dailyXp}
        snapshot={badgeSnapshot}
        onOpenLeaderboard={() => pushOverlay('leaderboard')}
        onClose={popOverlay}
      />
    );
  }

  if (
    !overrideScreen &&
    overlayStack?.length &&
    overlayStack[overlayStack.length - 1]?.id === 'leaderboard'
  ) {
    overrideScreen = <LeaderboardScreen theme={theme} cloud={cloud} onClose={popOverlay} />;
  }

  if (
    !overrideScreen &&
    overlayStack?.length &&
    overlayStack[overlayStack.length - 1]?.id === 'profile'
  ) {
    overrideScreen = (
      <ProfileScreen
        theme={theme}
        user={cloud?.user}
        profile={userProfile}
        profileName={profileName}
        badgeSummary={badgeSummary}
        badges={badges}
        mastery={mastery}
        cloudConnected={cloudConnected}
        cloudBusy={cloud?.busy}
        cloudStatus={cloudStatusState}
        onClose={popOverlay}
        onEditName={() => {
          popOverlay();
          setProfileEditOpen(true);
        }}
        onOpenBadges={() => {
          pushOverlay('badges');
        }}
        onSignOut={async () => {
          await cloud?.disconnect?.();
          closeAllOverlays();
          setView('account_gate');
        }}
        onSendEmailVerification={async () => {
          try {
            const user = cloud?.user;
            if (!user) throw new Error('No user');
            if (isAuthEmailApiEnabled()) {
              const result = await sendVerificationEmailWithApi({
                user,
                locale: resolveAuthEmailLocale(i18n?.language),
              });
              if (!result?.ok) {
                throw new Error(String(result?.error || 'Custom verification email request failed'));
              }
            } else {
              await firebaseSendEmailVerification(user);
            }
            alertInfo(
              t('account.emailVerification.sentTitle'),
              t('account.emailVerification.sentBody')
            );
          } catch (e) {
            alertImportant(t('common.error'), String(e?.message || e));
          }
        }}
        onResetPassword={async () => {
          try {
            await cloud?.resetPassword?.({ email: cloud?.user?.email });
            alertInfo(t('account.reset.sentTitle'), t('account.reset.sentBody'));
          } catch (e) {
            alertImportant(t('common.error'), String(e?.message || e));
          }
        }}
        premiumEnabled={premiumAccess.isPremium}
        premiumBusy={premiumAccess.purchasePending}
        premiumPriceLabel={premiumAccess.premiumPriceLabel}
        onUpgradeToPremium={async () => {
          const result = await premiumAccess.purchasePremium();
          if (result?.status === 'already_premium') {
            alertInfo(t('premium.activeLabel'), t('premium.activeSubtitle'));
            return;
          }
          if (result?.status === 'started') {
            alertInfo(t('premium.purchaseStartedTitle'), t('premium.purchaseStartedBody'));
            return;
          }
          if (result?.status === 'user_cancelled') {
            return;
          }
          if (result?.status === 'missing_product_id') {
            alertImportant(t('common.error'), t('premium.missingProductId'));
            return;
          }
          if (result?.status === 'iap_not_ready') {
            alertImportant(t('common.error'), t('premium.storeNotReady'));
            return;
          }
          if (result?.status === 'unsupported_platform') {
            alertImportant(t('common.error'), t('premium.unsupportedPlatform'));
            return;
          }
          alertImportant(t('common.error'), result?.message || premiumAccess.lastError || '');
        }}
        onRestorePremium={async () => {
          const result = await premiumAccess.restorePremium();
          if (result?.status === 'restored') {
            alertInfo(t('premium.restoreSuccessTitle'), t('premium.restoreSuccessBody'));
            return;
          }
          if (result?.status === 'not_found') {
            alertInfo(t('premium.restoreNotFoundTitle'), t('premium.restoreNotFoundBody'));
            return;
          }
          if (result?.status === 'iap_not_ready') {
            alertImportant(t('common.error'), t('premium.storeNotReady'));
            return;
          }
          if (result?.status === 'unsupported_platform') {
            alertImportant(t('common.error'), t('premium.unsupportedPlatform'));
            return;
          }
          alertImportant(t('common.error'), result?.message || premiumAccess.lastError || '');
        }}
        language={i18n.language}
        themePref={pref}
        displayCcy={displayCcy}
        newsEnabled={newsEnabled}
        setNewsEnabled={setNewsEnabled}
        figNewsEnabled={figNewsEnabled}
        setFigNewsEnabled={setFigNewsEnabled}
        modelCarsNewsEnabled={modelCarsNewsEnabled}
        setModelCarsNewsEnabled={setModelCarsNewsEnabled}
        mangaNewsEnabled={mangaNewsEnabled}
        setMangaNewsEnabled={setMangaNewsEnabled}
        cardsNewsEnabled={cardsNewsEnabled}
        setCardsNewsEnabled={setCardsNewsEnabled}
        showSummary={showSummary}
        setShowSummary={setShowSummary}
        settings={settings}
        setSettings={setSettings}
        onSetLanguage={setLanguage}
        onSetThemePref={setThemePref}
        onSetCurrency={setDisplayCcy}
        onRateRefresh={refreshFX}
        onRateManual={openManualRate}
        onBackup={cloudSyncNow}
        onRestore={cloudRestoreFromRemote}
        onDeleteAccount={() =>
          alertInfo(t('account.delete.notReady.title'), t('account.delete.notReady.body'))
        }
        onPinSettings={() => navSetView('settings')}
        onExportImport={() => navSetView('export_import')}
        onOpenHelp={() => {
          closeMenu();
          closeAllOverlays();
          navSetView('help');
        }}
      />
    );
  }

  const chooseTypeAllowed =
    !overrideScreen &&
    view !== 'boot' &&
    view !== 'onboarding' &&
    view !== 'account_gate' &&
    view !== 'account_form' &&
    view !== 'lock';

  const mustChooseType =
    chooseTypeAllowed && (view === 'chooseType' || requireCollectionSelect || !collectionType);

  if (mustChooseType) {
    return (
      <>
        {badgeUnlockModal}
        {confirmModal}
        <Animated.View
          style={{ flex: 1, opacity: transOpacity, transform: [{ translateY: transTY }] }}
        >
          <ChooseTypeScreen
            theme={theme}
            appTitle={t('app.title')}
            subtitle={t('onboarding.subtitle')}
            profileName={profileName}
            cloudConnected={cloudConnected}
            cloudCtaDismissed={cloudCtaDismissed}
            quickSummary={cloudQuickSummary}
            onDismissCloudCta={async () => {
              setCloudCtaDismissed(true);
              await storage.set('ui.cloudCta.dismissed', true);
            }}
            onSignIn={() => setView('account_gate')}
            onSetProfileName={() => {
              if (!cloudConnected) setView('account_gate');
              else setProfileNameModalOpen(true);
            }}
            onSelectComics={() => {
              initialRouteSetRef.current = true;
              setCollectionType('comics');
              setRequireCollectionSelect(false);
              setView('library');
            }}
            onSelectManga={() => {
              initialRouteSetRef.current = true;
              setCollectionType('manga');
              setRequireCollectionSelect(false);
              setView('manga_home');
            }}
            onSelectFigures={() => {
              initialRouteSetRef.current = true;
              setCollectionType('figures');
              setRequireCollectionSelect(false);
              setView('figures_home');
            }}
            onSelectModelCars={() => {
              initialRouteSetRef.current = true;
              setCollectionType('modelcars');
              setRequireCollectionSelect(false);
              setView('modelcars_home');
            }}
            onSelectCards={() => {
              initialRouteSetRef.current = true;
              setCollectionType('cards');
              setRequireCollectionSelect(false);
              setView('cards_home');
            }}
          />
        </Animated.View>
      </>
    );
  }

  if (overrideScreen)
    return (
      <>
        {overrideScreen}
        {badgeUnlockModal}
        {confirmModal}
      </>
    );

  if (locked && view === 'lock') {
    return (
      <>
        {badgeUnlockModal}
        {confirmModal}
        <SafeAreaView
          style={{
            flex: 1,
            backgroundColor: theme.bg,
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
          }}
        >
          <Text
            style={[{ fontSize: 18, fontWeight: '800', marginBottom: 12 }, { color: theme.text }]}
          >
            PIN Kilidi
          </Text>
          <TextInput
            value={pinInput}
            onChangeText={setPinInput}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
            style={[
              styles.input,
              {
                width: 180,
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.line,
                textAlign: 'center',
              },
            ]}
          />

          <View style={{ height: 12 }} />
          <Button
            title={t('pin.unlock.title')}
            disabled={pinLockUntil > Date.now()}
            onPress={async () => {
              // Kilit kontrolü
              if (pinLockUntil > Date.now()) {
                const remainingSec = Math.ceil((pinLockUntil - Date.now()) / 1000);
                alertImportant(
                  t('pin.locked.title'),
                  t('pin.locked.message', { seconds: remainingSec })
                );
                return;
              }

              if (simpleHash(pinInput) === settings.pinHash) {
                // Başarılı giriş
                setLocked(false);
                setPinAttempts(0);
                setPinLockUntil(0);
                await storage.set('pinLockData', { attempts: 0, until: 0 });

                const startView = collectionType ? resolveHomeView() : 'chooseType';
                setView(startView);
                setPinInput('');
              } else {
                // Başarısız deneme - exponential backoff
                const newAttempts = pinAttempts + 1;
                setPinAttempts(newAttempts);

                // 3. denemeden sonra kilit (2^attempts * 5 saniye)
                if (newAttempts >= 3) {
                  const lockDuration = Math.pow(2, newAttempts - 2) * 5000; // 5s, 10s, 20s, 40s...
                  const lockUntil = Date.now() + lockDuration;
                  setPinLockUntil(lockUntil);
                  await storage.set('pinLockData', { attempts: newAttempts, until: lockUntil });
                  alertImportant(
                    t('pin.wrong.title'),
                    t('pin.wrong.lockedMessage', {
                      attempts: newAttempts,
                      seconds: Math.ceil(lockDuration / 1000),
                    })
                  );
                } else {
                  alertImportant(
                    t('pin.wrong.title'),
                    t('pin.wrong.remainingMessage', { remaining: 3 - newAttempts })
                  );
                }
                setPinInput('');
              }
            }}
          />
          {pinLockUntil > Date.now() && (
            <Text style={{ color: theme.danger, marginTop: 8, textAlign: 'center' }}>
              {t('pin.locked.inline', { seconds: Math.ceil((pinLockUntil - Date.now()) / 1000) })}
            </Text>
          )}
          <View style={{ height: 8 }} />
          <Button title={t('settings.resetData')} color={theme.danger} onPress={resetAllData} />
        </SafeAreaView>
      </>
    );
  }

  const hideChrome =
    view === 'boot' || view === 'account_gate' || view === 'account_form' || view === 'onboarding';

  const normalizedBottomTabSlots = (() => {
    const valid = new Set([
      'none',
      'switch_collection',
      'favorites',
      'stats',
      'reminders',
      'wishlist',
      'inventory',
    ]);

    const legacy = [];
    if (settings?.bottomTabShowSwitchCollection !== false) legacy.push('switch_collection');
    if (settings?.bottomTabShowFavorites !== false) legacy.push('favorites');
    if (settings?.bottomTabShowStats !== false) legacy.push('stats');
    while (legacy.length < 3) legacy.push('none');

    const source = Array.isArray(settings?.bottomTabSlots) ? settings.bottomTabSlots : legacy;
    const out = [];
    const used = new Set();
    for (let i = 0; i < 3; i += 1) {
      const raw = String(source?.[i] || 'none');
      if (!valid.has(raw) || raw === 'none' || used.has(raw)) {
        out.push('none');
        continue;
      }
      out.push(raw);
      used.add(raw);
    }
    return out;
  })();

  const activeStatsView =
    collectionType === 'figures'
      ? 'fig_stats'
      : collectionType === 'modelcars'
        ? 'modelcar_stats'
        : 'stats';

  const buildBottomToolTab = (slotKey, slotIndex) => {
    if (!slotKey || slotKey === 'none') return null;

    const slotSuffix = `_slot${slotIndex + 1}`;
    if (slotKey === 'switch_collection') {
      return {
        key: `switch_collection${slotSuffix}`,
        label: t('bottomBar.switchCollection'),
        icon: 'repeat',
        active: false,
        onPress: () => {
          setSearchOpen(false);
          setView('chooseType');
        },
      };
    }

    if (slotKey === 'favorites') {
      return {
        key: `favorites${slotSuffix}`,
        label: t('bottomBar.favorites'),
        icon: 'heart',
        active: view === 'favorites',
        onPress: () => setView('favorites'),
      };
    }

    if (slotKey === 'stats') {
      return {
        key: `stats${slotSuffix}`,
        label: t('bottomBar.stats'),
        icon: 'bar-chart-2',
        active: view === activeStatsView,
        onPress: () => setView(activeStatsView),
      };
    }

    if (slotKey === 'reminders') {
      return {
        key: `reminders${slotSuffix}`,
        label: t('menu.tools.reminders'),
        icon: 'bell',
        active: view === 'reminders',
        onPress: () => navSetView('reminders'),
      };
    }

    if (slotKey === 'wishlist') {
      return {
        key: `wishlist${slotSuffix}`,
        label: t('menu.tools.wishlist'),
        icon: 'bookmark',
        active: view === 'wishlist',
        onPress: () => navSetView('wishlist'),
      };
    }

    if (slotKey === 'inventory') {
      return {
        key: `inventory${slotSuffix}`,
        label: t('menu.tools.inventory'),
        icon: 'archive',
        active: view === 'inventory',
        onPress: () => navSetView('inventory'),
      };
    }

    return null;
  };

  const bottomToolTabs = normalizedBottomTabSlots.map((slotKey, idx) =>
    buildBottomToolTab(slotKey, idx)
  );

  // Hard gate: do not render the app UI until Firebase auth state is resolved and a user is signed in.
  if (!cloud?.ready) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: theme.bg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ color: theme.sub, fontWeight: '800' }}>{t('common.loading')}</Text>
      </SafeAreaView>
    );
  }

  const completeSignedInFlow = async () => {
    const newSettings = { ...settings, autoCloudSync: true };
    setSettings(newSettings);
    initialRouteSetRef.current = true;
    setRequireCollectionSelect(true);
    setView('chooseType');
    await storage.set('settings', newSettings);
    await storage.set('onboarding.done', true);
    return true;
  };

  const getAuthUser = () => {
    const auth = getFirebaseAuth?.();
    return auth?.currentUser || cloud?.user || null;
  };

  const isPasswordProviderUser = (user) =>
    !!user?.providerData?.some((provider) => provider?.providerId === 'password');

  const enforceVerifiedEmail = async ({ sendVerificationMail = false } = {}) => {
    const auth = getFirebaseAuth?.();
    const user = auth?.currentUser || cloud?.user || null;
    if (!user || !isPasswordProviderUser(user)) return false;
    try {
      await user?.reload?.();
    } catch {}
    const refreshed = auth?.currentUser || user;
    if (refreshed?.emailVerified !== false) return false;

    try {
      if (sendVerificationMail) {
        if (isAuthEmailApiEnabled()) {
          const result = await sendVerificationEmailWithApi({
            user: refreshed,
            locale: resolveAuthEmailLocale(i18n?.language),
          });
          if (!result?.ok) {
            // Fallback to Firebase built-in email sending if custom API is temporarily unreachable.
            await firebaseSendEmailVerification(refreshed);
          }
        } else {
          await firebaseSendEmailVerification(refreshed);
        }
        alertInfo(
          t('account.emailVerification.sentTitle'),
          t('account.emailVerification.postSignupBody')
        );
      } else {
        alertImportant(
          t('account.emailVerification.requiredTitle'),
          t('account.emailVerification.requiredBody')
        );
      }
    } catch (e) {
      if (sendVerificationMail) {
        alertImportant(t('common.error'), String(e?.message || e));
      }
    }

    await cloud?.disconnect?.();
    setAccountMode('signin');
    setRequireCollectionSelect(false);
    setView('account_gate');
    return true;
  };

  if (!cloudConnected) {
    if (view === 'account_form') {
      return (
        <AccountScreen
          theme={theme}
          cloudConnected={cloudConnected}
          cloudUserEmail={cloudUserEmail}
          cloudBusy={!!cloud?.busy}
          initialMode={accountMode}
          onBack={() => setView('account_gate')}
          onSkip={() => setView('account_gate')}
          onSignInGoogle={async () => {
            try {
              const ok = await (cloud.promptGoogleLogin
                ? cloud.promptGoogleLogin()
                : cloud.connect?.());
              if (!ok) return false;
              const newSettings = { ...settings, autoCloudSync: true };
              setSettings(newSettings);
              initialRouteSetRef.current = true;
              setRequireCollectionSelect(true);
              setView('chooseType');
              await storage.set('settings', newSettings);
              await storage.set('onboarding.done', true);
              return true;
            } catch (e) {
              alertImportant(t('cloud.authError.title'), String(e?.message || e));
              return false;
            }
          }}
          onSignInApple={async () => {
            try {
              const ok = await cloud?.promptAppleLogin?.();
              if (!ok) return false;
              const newSettings = { ...settings, autoCloudSync: true };
              setSettings(newSettings);
              initialRouteSetRef.current = true;
              setRequireCollectionSelect(true);
              setView('chooseType');
              await storage.set('settings', newSettings);
              await storage.set('onboarding.done', true);
              return true;
            } catch (e) {
              alertImportant(t('cloud.authError.title'), String(e?.message || e));
              return false;
            }
          }}
          onSignInEmail={async ({ email, password }) => {
            const ok = await cloud?.signInEmail?.({ email, password });
            if (!ok) return false;
            const needsVerification = await enforceVerifiedEmail();
            if (needsVerification) return false;
            return completeSignedInFlow();
          }}
          onSignUpEmail={async ({ email, password, fullName }) => {
            const ok = await cloud?.signUpEmail?.({ email, password });
            if (!ok) return false;
            const display = String(fullName || '').trim();
            if (display) {
              setProfileName(display);
              setProfileNameDraft(display);
              await storage.set('profile.name', display);
            }
            const user = getAuthUser();
            if (user && isPasswordProviderUser(user)) {
              const handled = await enforceVerifiedEmail({ sendVerificationMail: true });
              if (handled) {
                await storage.set('onboarding.done', true);
                return true;
              }
            }
            return completeSignedInFlow();
          }}
          onResetPassword={({ email }) => cloud?.resetPassword?.({ email })}
          onSignOut={() => cloud?.disconnect?.()}
        />
      );
    }

    return (
      <AccountGateScreen
        theme={theme}
        cloudBusy={!!cloud?.busy}
        onGoogle={async () => {
          try {
            const ok = await (cloud.promptGoogleLogin
              ? cloud.promptGoogleLogin()
              : cloud.connect?.());
            if (!ok) return;
            const newSettings = { ...settings, autoCloudSync: true };
            setSettings(newSettings);
            initialRouteSetRef.current = true;
            setRequireCollectionSelect(true);
            setView('chooseType');
            await storage.set('settings', newSettings);
            await storage.set('onboarding.done', true);
          } catch (e) {
            alertImportant(t('cloud.authError.title'), String(e?.message || e));
          }
        }}
        onSignInEmail={async ({ email, password }) => {
          const ok = await cloud?.signInEmail?.({ email, password });
          if (!ok) return false;
          const needsVerification = await enforceVerifiedEmail();
          if (needsVerification) return false;
          return completeSignedInFlow();
        }}
        onSignUpEmail={async ({ email, password, fullName }) => {
          const ok = await cloud?.signUpEmail?.({ email, password });
          if (!ok) return false;
          const display = String(fullName || '').trim();
          if (display) {
            setProfileName(display);
            setProfileNameDraft(display);
            await storage.set('profile.name', display);
          }
          const user = getAuthUser();
          if (user && isPasswordProviderUser(user)) {
            const handled = await enforceVerifiedEmail({ sendVerificationMail: true });
            if (handled) {
              await storage.set('onboarding.done', true);
              return true;
            }
          }
          return completeSignedInFlow();
        }}
        onResetPassword={({ email }) => cloud?.resetPassword?.({ email })}
        onLogin={() => {
          setAccountMode('signin');
          setView('account_form');
        }}
        onCreate={() => {
          setAccountMode('signup');
          setView('account_form');
        }}
      />
    );
  }

  return (
    <SafeAreaView
      style={[
        {
          flex: 1,
          backgroundColor: theme.bg,
          // paddingTop satırını kaldırın veya 0 yapın
        },
      ]}
    >
      <StatusBar style={barStyle} />
      {badgeUnlockModal}
      {confirmModal}

      {!hideChrome && (
        <AppTopBar
          theme={theme}
          collectionType={collectionType} // <-- EKLENECEK
          title={t('app.title')}
          profileName={profileName}
          logoSource={require('./assets/collectemalllogo.png')}
          searchOpen={searchOpen}
          searchValue={query}
          searchPlaceholder={
            collectionType === 'figures'
              ? searchField
                ? t('search.byField', { field: FIELD_LABEL('figures', searchField) })
                : t('search.placeholder.figures')
              : collectionType === 'cards'
                ? searchField
                  ? t('search.byField', { field: FIELD_LABEL('cards', searchField) })
                  : t('search.placeholder.cards', { defaultValue: 'Kart ara...' })
              : collectionType === 'modelcars'
                ? searchField
                  ? t('search.byField', { field: FIELD_LABEL('modelcars', searchField) })
                  : t('search.placeholder.modelcars')
              : searchField
                ? t('search.byField', { field: FIELD_LABEL('comics', searchField) })
                : t('search.placeholder.comics')
          }
          onChangeSearch={setQuery}
          onCancelSearch={() => {
            setSearchOpen(false);
            clearAllFilters();
          }}
          onPressSearch={() => {
            if (collectionType === 'comics') setView('library');
            if (collectionType === 'cards') setView('cards_home');
            if (collectionType === 'figures') setView('figures_home');
            if (collectionType === 'modelcars') setView('modelcars_home');
            setSearchOpen(true);
          }}
          onPressMenu={() => {
            setMenuPage('root');
            setMenuOpen((v) => !v);
          }}
          onPressProfile={() => {
            pushOverlay('profile');
          }}
          searchType={
            collectionType === 'modelcars'
              ? 'modelcars'
              : collectionType === 'figures'
                ? 'figures'
                : collectionType === 'cards'
                  ? 'cards'
                : 'comics'
          }
          searchField={searchField}
          onChangeSearchField={setSearchField}
        />
      )}

      {!hideChrome && networkReady && isOffline && (
        <View
          style={{
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderBottomWidth: 1,
            borderBottomColor: theme.line,
            backgroundColor: theme.card,
          }}
        >
          <Text style={{ color: theme.text, fontWeight: '800' }}>{t('offline.readOnlyTitle')}</Text>
          <Text style={{ color: theme.sub, fontSize: 12, marginTop: 4 }}>
            {t('offline.readOnlyBody')}
          </Text>
        </View>
      )}

      {!hideChrome && (
        <SideDrawer open={menuOpen} onClose={closeMenu} theme={theme}>
          <View style={{ flex: 1 }}>
            <AccordionMenu
              setView={navSetView}
              key={`menu-${menuOpen}-${figNewsEnabled}-${modelCarsNewsEnabled}`}
              theme={theme}
              isComics={collectionType === 'comics'}
              storage={storage}
              onClose={closeMenu}
              // === Aksiyonlar ===
              onOpenFilters={() => {
                closeMenu();
                if (view === 'library') {
                  setFiltersOpen(true);
                } else if (view === 'cards_home') {
                  setFiltersOpenCards(true);
                } else if (view === 'figures_home') {
                  setFiltersOpenFig(true);
                } else if (view === 'modelcars_home') {
                  setFiltersOpenMc(true);
                }
              }}
              onDedupe={() => {
                closeMenu();
                navSetView('dedupe');
              }}
              onOpenReminders={() => {
                closeMenu();
                navSetView('reminders');
              }}
              onOpenInventory={() => {
                closeMenu();
                navSetView('inventory');
              }}
              driveConnected={!!drive?.connected}
              driveBusy={!!drive?.busy}
              onDriveConnect={async () => {
                closeMenu();
                await drive?.connect?.();
              }}
              onDriveDisconnect={async () => {
                closeMenu();
                await drive?.disconnect?.();
              }}
              onDriveBackup={async () => {
                closeMenu();
                await driveBackupNow();
              }}
              onDriveRestore={async () => {
                closeMenu();
                await driveRestoreFromDrive();
              }}
              onOpenSellSim={() => {
                closeMenu();
                const base = collectionType === 'figures' ? figuresFinal : comicsFinal;
                setSellSimSel([]);
                setSellSimParams((p) => ({ ...p }));
                setSellSimOpen(true);
              }}
              onExportJSON={() => {
                closeMenu();
                exportJSON();
              }}
              onImportJSONFile={() => {
                if (Platform.OS === 'web') {
                  closeMenu();
                  setTimeout(() => openWebJsonPicker(), 50);
                } else {
                  closeMenu();
                  importJSONFromFile();
                }
              }}
              onImportJSONPaste={() => {
                closeMenu();
                setPasteBuf('');
                navSetView('import_text');
              }}
              onExportCSV={() => {
                closeMenu();
                if (collectionType === 'figures') exportFiguresCSV();
                else if (collectionType === 'modelcars') exportModelCarsCSV();
                else exportComicsCSV();
              }}
              onExportCSVTemplate={() => {
                closeMenu();
                exportCSVTemplate(
                  collectionType === 'figures'
                    ? 'figures'
                    : collectionType === 'modelcars'
                      ? 'modelcars'
                      : 'comics'
                );
              }}
              onImportCSVFile={() => {
                closeMenu();
                if (collectionType === 'figures') importFiguresCSVFromFile();
                else if (collectionType === 'modelcars') importModelCarsCSVFromFile();
                else importComicsCSVFromFile();
              }}
              onImportCSVPaste={() => {
                closeMenu();
                setPasteBuf('');
                navSetView('import_text_csv');
              }}
              onShareCollection={() => {
                closeMenu();
                shareCollection();
              }}
              cloudConnected={cloudConnected}
              cloudUserEmail={cloudUserEmail}
              cloudBusy={!!cloud?.busy}
              autoCloudSyncEnabled={!!settings?.autoCloudSync}
              profileName={profileName}
              onCloudConnect={async () => {
                closeMenu();
                openConfirm({
                  title: t('cloud.connectInfo.title'),
                  message: t('cloud.connectInfo.message'),
                  confirmText: t('cloud.connectInfo.action'),
                  cancelText: t('common.cancel'),
                  onConfirm: async () => {
                    try {
                      await (cloud.connect ? cloud.connect() : cloud.promptGoogleLogin());
                    } catch (e) {
                      alertImportant(t('cloud.authError.title'), String(e?.message || e));
                    }
                  },
                });
              }}
              onCloudDisconnect={() => {
                closeMenu();
                openConfirm({
                  title: t('cloud.disconnect.title'),
                  message: t('cloud.disconnect.message'),
                  confirmText: t('cloud.disconnect.action'),
                  cancelText: t('common.cancel'),
                  destructive: true,
                  onConfirm: async () => {
                    try {
                      await cloud.disconnect();
                    } catch (e) {
                      alertImportant(t('cloud.sync.failed.title'), String(e?.message || e));
                    }
                  },
                });
              }}
              onCloudSyncNow={async () => {
                closeMenu();
                await cloudSyncNow();
              }}
              onCloudRestore={async () => {
                closeMenu();
                await cloudRestoreFromRemote();
              }}
              onToggleAutoCloudSync={() => {
                const next = !settings?.autoCloudSync;
                const newSettings = { ...settings, autoCloudSync: next };
                setSettings(newSettings);
                storage.set('settings', newSettings);
              }}
              onSetThemeLight={() => {
                setThemePref('light');
                closeMenu();
              }}
              onSetThemeDark={() => {
                setThemePref('dark');
                closeMenu();
              }}
              onSetThemeGeek={() => {
                setThemePref('geek');
                closeMenu();
              }}
              onToggleNews={() => {
                setNewsEnabled(!newsEnabled);
              }}
              onChangeType={(type) => {
                closeMenu();
                if (type === 'comics') {
                  setCollectionType('comics');
                  setView('library');
                } else if (type === 'cards') {
                  setCollectionType('cards');
                  setView('cards_home');
                } else if (type === 'figures') {
                  setCollectionType('figures');
                  setView('figures_home');
                } else if (type === 'manga') {
                  setCollectionType('manga');
                  setView('manga_home');
                } else if (type === 'modelcars') {
                  setCollectionType('modelcars');
                  setView('modelcars_home');
                } else {
                  // Tür Değiştir modal açılır
                  setView('chooseType');
                  setCollectionType(null);
                }
              }}
            />
            <View
              style={{
                paddingHorizontal: 14,
                paddingVertical: 12,
                borderTopWidth: 1,
                borderTopColor: theme.line,
                backgroundColor: theme.card,
              }}
            >
              <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '900', marginBottom: 6 }}>
                Döviz
              </Text>
              <Text style={{ color: theme.text, fontSize: 12 }}>
                1 USD ={' '}
                <Text style={{ fontWeight: '900' }}>
                  {(fx.USDTRY || USD_DEFAULT).toFixed(2)}
                  {' \u20BA'}
                </Text>{' '}
                • 1 EUR ={' '}
                <Text style={{ fontWeight: '900' }}>
                  {(fx.EURTRY || fx.USDTRY * 0.9 || USD_DEFAULT * 0.9).toFixed(2)}
                  {' \u20BA'}
                </Text>
                {fx.provider ? ` • ${fx.provider}` : ''}
              </Text>
            </View>
          </View>
        </SideDrawer>
      )}

      <Modal
        visible={profileNameModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setProfileNameModalOpen(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.45)',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <View
            style={{
              width: '100%',
              maxWidth: 520,
              backgroundColor: theme.card,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: theme.line,
              padding: 16,
            }}
          >
            <Text style={{ color: theme.text, fontWeight: '900', fontSize: 16 }}>
              {t('profile.title')}
            </Text>
            <Text style={{ color: theme.sub, marginTop: 6 }}>{t('profile.helper')}</Text>

            <TextInput
              value={profileNameDraft}
              onChangeText={setProfileNameDraft}
              placeholder={t('profile.placeholder')}
              placeholderTextColor={theme.sub}
              autoCapitalize="words"
              autoCorrect={false}
              style={{
                marginTop: 12,
                borderWidth: 1,
                borderColor: theme.line,
                backgroundColor: theme.bg,
                color: theme.text,
                borderRadius: 12,
                paddingHorizontal: 12,
                paddingVertical: 10,
              }}
            />

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
              <Pressable
                onPress={() => setProfileNameModalOpen(false)}
                style={{
                  flex: 1,
                  borderRadius: 999,
                  borderWidth: 1,
                  borderColor: theme.line,
                  backgroundColor: theme.bg,
                  paddingVertical: 12,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: theme.text, fontWeight: '800' }}>{t('common.cancel')}</Text>
              </Pressable>
              <Pressable
                onPress={async () => {
                  const next = String(profileNameDraft || '')
                    .trim()
                    .slice(0, 40);
                  setProfileName(next);
                  await storage.set('profile.name', next);
                  setProfileNameModalOpen(false);

                  if (cloudConnected) {
                    try {
                      await cloudSyncNow({ silent: true });
                    } catch {}
                  }

                  alertInfo(t('profile.saved.title'), t('profile.saved.message'));
                }}
                style={{
                  flex: 1,
                  borderRadius: 999,
                  backgroundColor: theme.primary,
                  paddingVertical: 12,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: theme.primaryText, fontWeight: '800' }}>
                  {t('common.save')}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Sol kenardan çekerek açma alanı */}
      {!menuOpen && (
        <EdgeSwipeCatcher
          onOpen={() => {
            setMenuPage('root');
            setMenuOpen(true);
          }}
        />
      )}

      {/* Scanner (M6) */}
      <Modal visible={scanOpen} animationType="slide" onRequestClose={closeScanner}>
        <SafeAreaView
          style={{
            flex: 1,
            backgroundColor: '#000',
            paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight || 0 : 0,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              padding: 12,
            }}
          >
            <Text style={{ color: '#fff', fontWeight: '700' }}>
              {collectionType === 'modelcars'
                ? t('scanner.title.upc')
                : collectionType === 'figures'
                  ? t('scanner.title.barcode')
                  : t('scanner.title.isbn')}
            </Text>
            <Pressable onPress={closeScanner}>
              <Text style={{ color: '#fff' }}>{t('common.close')}</Text>
            </Pressable>
          </View>
          <View style={{ flex: 1 }}>
            <View
              style={{
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#222',
              }}
            >
              <Text style={{ color: '#fff', fontSize: 16, textAlign: 'center', padding: 20 }}>
                {t('scanner.notice.expoGo')}
              </Text>
            </View>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Elle kur gir (USD›TRY) */}
      <Modal
        visible={rateModal}
        transparent
        animationType="fade"
        onRequestClose={() => setRateModal(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.35)',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
        >
          <View
            style={{
              width: '100%',
              maxWidth: 360,
              borderRadius: 12,
              padding: 12,
              backgroundColor: theme.card,
              borderWidth: 1,
              borderColor: theme.line,
            }}
          >
            <Text
              style={{
                color: theme.text,
                fontWeight: '800',
                fontSize: 16,
                marginBottom: 8,
              }}
            >
              {t('fx.manual')}
            </Text>

            <TextInput
              value={rateInput}
              onChangeText={setRateInput}
              placeholder={t('fx.manualPlaceholder')}
              placeholderTextColor={theme.sub}
              keyboardType={Platform.OS === 'ios' ? 'decimal-pad' : 'numeric'}
              style={{
                borderWidth: 1,
                borderColor: theme.line,
                backgroundColor: theme.bg,
                color: theme.text,
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 10,
                marginBottom: 12,
              }}
            />

            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button
                title={t('common.cancel')}
                color={theme.text}
                textColor={theme.bg}
                onPress={() => setRateModal(false)}
              />
              <Button title={t('common.save')} onPress={saveManualRate} />
            </View>
          </View>
        </View>
      </Modal>

      {/* Satış Simülatörü */}
      <Modal
        visible={sellSimOpen}
        animationType="slide"
        onRequestClose={() => setSellSimOpen(false)}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg, padding: 16 }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 8,
            }}
          >
            <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16 }}>
              {t('sellSim.title')}
            </Text>
            <Pressable onPress={() => setSellSimOpen(false)}>
              <Text style={{ color: theme.sub }}>{t('common.close')}</Text>
            </Pressable>
          </View>

          {/* Parametreler */}
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
            <View style={{ flex: 1, minWidth: 120 }}>
              <Text style={{ color: theme.sub, fontSize: 12 }}>{t('sellSim.params.feePct')}</Text>
              <TextInput
                value={String(sellSimParams.feePct)}
                onChangeText={(t) =>
                  setSellSimParams((p) => ({ ...p, feePct: Number(t.replace(',', '.')) || 0 }))
                }
                keyboardType={Platform.OS === 'ios' ? 'decimal-pad' : 'numeric'}
                style={[
                  styles.input,
                  { color: theme.text, backgroundColor: theme.card, borderColor: theme.line },
                ]}
              />
            </View>
            <View style={{ flex: 1, minWidth: 120 }}>
              <Text style={{ color: theme.sub, fontSize: 12 }}>{t('sellSim.params.taxPct')}</Text>
              <TextInput
                value={String(sellSimParams.taxPct)}
                onChangeText={(t) =>
                  setSellSimParams((p) => ({ ...p, taxPct: Number(t.replace(',', '.')) || 0 }))
                }
                keyboardType={Platform.OS === 'ios' ? 'decimal-pad' : 'numeric'}
                style={[
                  styles.input,
                  { color: theme.text, backgroundColor: theme.card, borderColor: theme.line },
                ]}
              />
            </View>
            <View style={{ flex: 1, minWidth: 120 }}>
              <Text style={{ color: theme.sub, fontSize: 12 }}>{t('sellSim.params.shipEach')}</Text>
              <TextInput
                value={String(sellSimParams.ship)}
                onChangeText={(t) =>
                  setSellSimParams((p) => ({ ...p, ship: Number(t.replace(',', '.')) || 0 }))
                }
                keyboardType={Platform.OS === 'ios' ? 'decimal-pad' : 'numeric'}
                style={[
                  styles.input,
                  { color: theme.text, backgroundColor: theme.card, borderColor: theme.line },
                ]}
              />
            </View>
          </View>

          {/* Para birimi hızlı seçim */}
          <CurrencyQuickToggle
            value={displayCcy}
            onChange={(c) => setDisplayCcy(c)}
            theme={theme}
          />

          {/* Seçim listesi */}
          <Text style={{ color: theme.sub, marginTop: 4, marginBottom: 6 }}>
            {t('sellSim.selectItems', { count: sellSimSel.length })}
          </Text>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 100 }}>
            {(collectionType === 'figures' ? figuresFinal : comicsFinal).map((it) => {
              const key = it.id || it.isbn;
              const checked = sellSimSel.includes(key);
              const fxMatrixLocal = buildRatesMatrix(fx);
              const sale = saleInCurrency(it, displayCcy, fxMatrixLocal);
              const cost = costInCurrency(it, displayCcy, fxMatrixLocal);
              return (
                <Pressable
                  key={String(key)}
                  onPress={() => {
                    setSellSimSel((prev) =>
                      prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
                    );
                  }}
                  style={[
                    styles.rowCard,
                    { borderColor: theme.line, backgroundColor: theme.card, marginBottom: 8 },
                  ]}
                >
                  <View style={{ width: 28, alignItems: 'center', justifyContent: 'center' }}>
                    <Feather
                      name={checked ? 'check-circle' : 'circle'}
                      size={18}
                      color={checked ? theme.primary : theme.sub}
                    />
                  </View>
                  <View style={{ flex: 1, marginLeft: 8 }}>
                    <Text style={[styles.itemTitle, { color: theme.text }]} numberOfLines={1}>
                      {it.title || it.name || `(${t('common.unnamed')})`}
                    </Text>
                    <Text style={{ color: theme.sub, fontSize: 12 }} numberOfLines={1}>
                      {t('sellSim.labels.estimatedSale')}: {fmtMoney(sale, displayCcy)} •{' '}
                      {t('sellSim.labels.cost')}: {fmtMoney(cost, displayCcy)}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Sonuçlar */}
          {(() => {
            const fxMatrixLocal = buildRatesMatrix(fx);
            const base = (collectionType === 'figures' ? figures : collection).filter((it) =>
              sellSimSel.includes(it.id || it.isbn)
            );
            const { totals } = computeProceeds(base, sellSimParams, displayCcy, fxMatrixLocal);
            return (
              <View style={{ borderTopWidth: 1, borderTopColor: theme.line, paddingTop: 10 }}>
                <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '800' }}>
                  {t('sellSim.summaryTitle')}
                </Text>
                <Text style={{ color: theme.text }}>
                  {t('sellSim.labels.sale')}: {fmtMoney(totals.sale, displayCcy)} •{' '}
                  {t('sellSim.labels.fee')}: {fmtMoney(totals.fee, displayCcy)}
                </Text>
                <Text style={{ color: theme.text }}>
                  {t('sellSim.labels.tax')}: {fmtMoney(totals.tax, displayCcy)} •{' '}
                  {t('sellSim.labels.ship')}: {fmtMoney(totals.ship, displayCcy)}
                </Text>
                <Text style={{ color: theme.text, fontWeight: '800' }}>
                  {t('sellSim.labels.net')}: {fmtMoney(totals.net, displayCcy)} •{' '}
                  {t('sellSim.labels.cost')}: {fmtMoney(totals.cost, displayCcy)}
                </Text>
                <Text
                  style={{
                    color: totals.pnl >= 0 ? theme.success : theme.danger,
                    fontWeight: '800',
                  }}
                >
                  {t('sellSim.labels.pnl')}: {fmtMoney(totals.pnl, displayCcy)}
                </Text>

                <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                  <Button
                    title={t('common.selectAll')}
                    color={theme.success}
                    onPress={() => {
                      const arr = (collectionType === 'figures' ? figuresFinal : comicsFinal).map(
                        (it) => it.id || it.isbn
                      );
                      setSellSimSel(arr);
                    }}
                  />
                  <Button
                    title={t('common.clear')}
                    color={theme.text}
                    textColor={theme.bg}
                    onPress={() => setSellSimSel([])}
                  />
                </View>
              </View>
            );
          })()}
        </SafeAreaView>
      </Modal>

      {/* EKRANLAR */}
      {view === 'boot' && (
        <SafeAreaView
          style={{
            flex: 1,
            backgroundColor: theme.bg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: theme.sub, fontWeight: '800' }}>{t('common.loading')}</Text>
        </SafeAreaView>
      )}
      {view === 'onboarding' && (
        <OnboardingScreen
          theme={theme}
          appTitle={t('app.title')}
          profileName={profileName}
          onSetProfileName={() => setView('account_gate')}
          onSignIn={() => setView('account_gate')}
        />
      )}

      {view === 'reminders' && (
        <RemindersScreen
          theme={theme}
          locale={locale}
          pageScrollStyle={pageScrollStyle}
          pageContentStyle={pageContentStyle}
          renderPageHeader={renderPageHeader}
          collectionType={collectionType}
          setCollectionType={setCollectionType}
          setSelected={setSelected}
          setView={setView}
          collection={collection}
          manga={manga}
          wishlist={wishlist}
          comicReminders={comicReminders}
          onDeleteComicReminder={deleteComicReminder}
          mangaReminders={mangaReminders}
          onDeleteMangaReminder={deleteMangaReminder}
        />
      )}

      {view === 'inventory' && (
        <InventoryScreen
          theme={theme}
          pageScrollStyle={pageScrollStyle}
          pageContentStyle={pageContentStyle}
          renderPageHeader={renderPageHeader}
          collectionType={collectionType}
          setView={setView}
          inventoryLists={inventoryLists}
          invAdd={invAdd}
          setInvAdd={setInvAdd}
          saveInventoryList={saveInventoryList}
        />
      )}

      {/* Comics List */}
      {collectionType === 'comics' && view === 'library' && (
        <ComicsLibraryScreen
          theme={theme}
          viewModeComics={viewModeComics}
          setViewModeComics={setViewModeComics}
          comicsListData={comicsListData}
          comicsFinal={comicsFinal}
          listPerfProps={listPerfProps}
          newsEnabled={newsEnabled}
          searchOpen={searchOpen}
          showSummary={showSummary}
          collection={collection}
          displayCcy={displayCcy}
          fx={fx}
          favorites={favorites}
          toggleFav={toggleFav}
          filtersOpen={filtersOpen}
          setFiltersOpen={setFiltersOpen}
          favOnly={favOnly}
          setFavOnly={setFavOnly}
          publisherFilter={publisherFilter}
          setPublisherFilter={setPublisherFilter}
          authorFilter={authorFilter}
          setAuthorFilter={setAuthorFilter}
          artistFilter={artistFilter}
          setArtistFilter={setArtistFilter}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          categoryOptions={categoryOptions}
          formatFilter={formatFilter}
          setFormatFilter={setFormatFilter}
          readFilter={readFilter}
          setReadFilter={setReadFilter}
          conditionFilter={conditionFilter}
          setConditionFilter={setConditionFilter}
          conditionOptions={conditionOptions}
          comicShelfFilter={comicShelfFilter}
          setComicShelfFilter={setComicShelfFilter}
          comicBoxFilter={comicBoxFilter}
          setComicBoxFilter={setComicBoxFilter}
          comicFolderFilter={comicFolderFilter}
          setComicFolderFilter={setComicFolderFilter}
          yearMin={yearMin}
          setYearMin={setYearMin}
          yearMax={yearMax}
          setYearMax={setYearMax}
          sortKey={sortKey}
          setSortKey={setSortKey}
          clearAllFilters={clearAllFilters}
          setSelected={setSelected}
          setView={setView}
          openWriteView={openWriteView}
          showComicsSkeleton={showComicsSkeleton}
          renderGridSkeleton={renderGridSkeleton}
        />
      )}

      {/* Cards List */}
      {collectionType === 'cards' && view === 'cards_home' && (
        <CardsLibraryScreen
          theme={theme}
          cards={cards}
          query={query}
          searchOpen={searchOpen}
          showSummary={showSummary}
          displayCcy={displayCcy}
          fx={fx}
          favorites={cardFavorites}
          listPerfProps={listPerfProps}
          viewMode={viewModeCards}
          setViewMode={setViewModeCards}
          onToggleFav={toggleFav}
          onClearSearch={() => {
            setQuery('');
            setSearchOpen(false);
          }}
          setSelected={setSelected}
          setView={setView}
          openWriteView={openWriteView}
          filtersOpen={filtersOpenCards}
          setFiltersOpen={setFiltersOpenCards}
          favOnly={cardFilters.favOnly}
          setFavOnly={cardFilterActions.setFavOnly}
          gameFilter={cardFilters.gameFilter}
          setGameFilter={cardFilterActions.setGameFilter}
          setFilter={cardFilters.setFilter}
          setSetFilter={cardFilterActions.setSetFilter}
          rarityFilter={cardFilters.rarityFilter}
          setRarityFilter={cardFilterActions.setRarityFilter}
          conditionFilter={cardFilters.conditionFilter}
          setConditionFilter={cardFilterActions.setConditionFilter}
          gradedFilter={cardFilters.gradedFilter}
          setGradedFilter={cardFilterActions.setGradedFilter}
          sortKey={cardFilters.sortKey}
          setSortKey={cardFilterActions.setSortKey}
          clearAllFilters={cardFilterActions.clearAllFilters}
          cardsNewsEnabled={cardsNewsEnabled}
          libraryAd={libraryAd}
          showLibraryAd={showLibraryAdCards}
        />
      )}

      {/* Manga List */}
      {collectionType === 'manga' && view === 'manga_home' && (
        <MangaLibraryScreen
          theme={theme}
          query={query}
          searchOpen={searchOpen}
          mangaNewsEnabled={mangaNewsEnabled}
          showSummary={showSummary}
          displayCcy={displayCcy}
          fx={fx}
          libraryAd={libraryAd}
          showLibraryAd={showLibraryAdManga}
          onClearSearch={() => {
            setQuery('');
            setSearchOpen(false);
          }}
          setSelected={setSelected}
          setView={setView}
          openWriteView={openWriteView}
        />
      )}

      {/* Cards Add/Edit */}
      {collectionType === 'cards' && (view === 'addCard' || view === 'edit_card') && (
        <CardForm
          theme={theme}
          usdRate={Number(fx?.USDTRY || 0)}
          initial={view === 'edit_card' ? ensureArray(cards).find((x) => x.id === selected) : null}
          onCancel={() => {
            setView(view === 'addCard' ? 'cards_home' : 'cardDetail');
          }}
          onSave={async (form) => {
            try {
              if (view === 'addCard') {
                const allowCardRecommendations = settings?.showCardRecommendations ?? true;
                let suggestions = [];
                if (allowCardRecommendations) {
                  try {
                    __DEV__ && console.log('Card recommendation system running...');
                    suggestions = await getAICardSuggestions(form);
                  } catch (e) {
                    console.error('Card recommendation error:', e);
                  }
                }

                const locale = i18n.language?.startsWith('tr') ? 'tr-TR' : 'en-US';
                const normalizeTitle = (value) =>
                  String(value || '')
                    .toLocaleLowerCase(locale)
                    .replace(/[^a-z0-9çğıöşü]/gi, '')
                    .trim();
                const currentTitleKey = normalizeTitle(form?.cardName || form?.name);
                suggestions = ensureArray(suggestions).filter((s) => {
                  const title = s?.title || s?.name || '';
                  const key = normalizeTitle(title);
                  return key && key !== currentTitleKey;
                });

                const id = String(form?.id || `card-${Date.now()}`);
                const now = nowTs();
                const item = {
                  ...(form || {}),
                  id,
                  collectionType: 'cards',
                  createdAt: form?.createdAt || now,
                  updatedAt: now,
                  similarSuggestions: Array.isArray(suggestions) ? suggestions : [],
                };
                await addCard(item);
                setSelected(id);
                setSearchOpen(false);
                setQuery('');
                setView('cardDetail');

                if (allowCardRecommendations && suggestions.length > 0) {
                  setRecommendationData(suggestions);
                  setRecommendationPending(true);
                  setShowRecommendations(true);
                }
              } else if (selected) {
                await updateCard(selected, form);
                setView('cardDetail');
              }
            } catch (err) {
              alertImportant(t('error.title'), String(err?.message || err));
            }
          }}
          onDelete={() => {
            if (!selected) return;
            openConfirm({
              title: t('common.delete'),
              message: t('cards.deleteConfirm', { defaultValue: 'Delete this card?' }),
              confirmText: t('common.delete'),
              cancelText: t('common.cancel'),
              destructive: true,
              onConfirm: async () => {
                await delCard(selected);
                setSelected(null);
                setView('cards_home');
              },
            });
          }}
        />
      )}

      {/* Card Detail */}
      {collectionType === 'cards' &&
        view === 'cardDetail' &&
        (() => {
          const it = ensureArray(cards).find((x) => x.id === selected);
          if (!it) return null;
          return (
            <CardDetails
              it={it}
              theme={theme}
              fx={fx}
              displayCcy={displayCcy}
              isFav={ensureArray(cardFavorites).includes(it.id)}
              onBack={goCardsHome}
              onEdit={() => openWriteView('edit_card')}
              onDelete={() => {
                openConfirm({
                  title: t('common.delete'),
                  message: t('cards.deleteConfirm', { defaultValue: 'Delete this card?' }),
                  confirmText: t('common.delete'),
                  cancelText: t('common.cancel'),
                  destructive: true,
                  onConfirm: async () => {
                    await delCard(it.id);
                    setSelected(null);
                    setView('cards_home');
                  },
                });
              }}
              onToggleFav={() => toggleFav(it.id)}
              onOpenGallery={(images, index) => {
                setGalleryViewerImages(images);
                setGalleryViewerIndex(index);
                setGalleryViewerOpen(true);
              }}
            />
          );
        })()}

      {/* Manga Add/Edit */}
      {collectionType === 'manga' && (view === 'addManga' || view === 'edit_manga') && (
        <MangaForm
          theme={theme}
          usdRate={fx.USDTRY}
          initial={
            view === 'edit_manga'
              ? ensureArray(manga).find((x) => (x?.id || x?.isbn) === selected) || null
              : null
          }
          onCancel={() => {
            setView(view === 'addManga' ? 'manga_home' : 'mangaDetail');
          }}
          onSave={async (form) => {
            try {
              if (view === 'addManga') {
                let suggestions = [];
                const allowMangaRecommendations = settings?.showMangaRecommendations ?? true;
                if (allowMangaRecommendations) {
                  try {
                    __DEV__ && console.log('Manga recommendation system running...');
                    suggestions = await getAIMangaSuggestions(form);
                  } catch (e) {
                    console.error('Manga recommendation error:', e);
                  }
                }
                if (allowMangaRecommendations) {
                  const locale = i18n.language?.startsWith('tr') ? 'tr-TR' : 'en-US';
                  const normalizeTitle = (value) =>
                    String(value || '')
                      .toLocaleLowerCase(locale)
                      .replace(/[^a-z0-9çğıöşü]/gi, '')
                      .trim();
                  const currentTitleKey = normalizeTitle(form?.title);
                  suggestions = ensureArray(suggestions).filter((s) => {
                    const title = s?.title || s?.name || '';
                    const key = normalizeTitle(title);
                    return key && key !== currentTitleKey;
                  });
                }

                const id = String(form?.id || `manga-${Date.now()}`);
                const item = {
                  ...(form || {}),
                  id,
                  collectionType: 'manga',
                  createdAt: form?.createdAt || nowTs(),
                  updatedAt: nowTs(),
                  similarSuggestions: Array.isArray(suggestions) ? suggestions : [],
                };
                await addMangaToStore(item);
                setSelected(id);

                if (allowMangaRecommendations && suggestions && suggestions.length > 0) {
                  setRecommendationData(suggestions);
                  setRecommendationPending(true);
                  setShowRecommendations(true);
                }
              } else {
                const id = selected;
                if (!id) {
                  setView('manga_home');
                  return;
                }
                await updateMangaInStore(id, form);
              }

              setSearchOpen(false);
              setQuery('');
              setView('mangaDetail');
            } catch (err) {
              console.error('❌ Manga save failed:', err);
              alertImportant(t('error.title'), String(err?.message || err));
            }
          }}
        />
      )}

      {/* Comic Add/Edit */}
      {collectionType === 'comics' && (view === 'addItem' || view === 'edit_comic') && (
        <>
          {/* Hızlı Ekle satırı (sadece addItem modunda) */}
          {view === 'addItem' && (
            <View style={{ paddingHorizontal: 16, paddingTop: 8, display: 'none' }}>
              <Text style={{ color: theme.sub, marginBottom: 6, fontSize: 12 }}>
                {t('quickAdd.help')}
              </Text>
              <TextInput
                placeholder={t('quickAdd.placeholder')}
                placeholderTextColor={theme.sub}
                onSubmitEditing={(e) => {
                  const parsed = parseQuickLine(e.nativeEvent.text);
                  if (parsed) {
                    setAddPrefill({
                      title: parsed.title,
                      seriesName: parsed.seriesName,
                      issueNumber: parsed.issueNumber,
                      year: parsed.year,
                      artist: parsed.artist,
                      variant: parsed.variant,
                    });
                    alertInfo(t('quickAdd.prefilled.title'), t('quickAdd.prefilled.message'));
                  } else {
                    alertImportant(
                      t('quickAdd.parseFailed.title'),
                      t('quickAdd.parseFailed.message')
                    );
                  }
                }}
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    backgroundColor: theme.card,
                    borderColor: theme.line,
                  },
                ]}
              />
            </View>
          )}

          <ComicForm
            theme={theme}
            initial={
              view === 'edit_comic'
                ? ensureArray(collection).find((x) => x.id === selected || x.isbn === selected)
                : addPrefill || null
            }
            usdRate={fx.USDTRY}
            onCancel={() => setView(view === 'addItem' ? 'library' : 'detail')}
            onSave={async (form) => {
              if (view === 'addItem') {
                __DEV__ && console.log('? Çizgi roman eklendi:', form.title);

                // 1?? Yeni çizgi roman objesini oluştur (henüz ID vermeden)
                const newComic = {
                  ...form,
                  id: form?.id || Date.now().toString(),
                  createdAt: nowTs(),
                  updatedAt: nowTs(),
                };

                // 2?? Smart Duplicate Detection
                const currentCollection = ensureArray(collection);
                const duplicates = getSuggestedMerges(newComic, currentCollection, 'comics', 75);

                if (duplicates && duplicates.length > 0) {
                  setPendingItem(newComic);
                  setSuggestedMerges(duplicates);
                  setDuplicateType('comics');
                  setShowDuplicateModal(true);
                  return; // Modal'ı bekle
                }

                // 3?? AI önerilerini getir
                let suggestions = [];
                try {
                  __DEV__ && console.log('?? Öneri sistemi çalışıyor...');
                  suggestions = await getAIComicSuggestions(form);
                } catch (e) {
                  console.error('? Öneri hatası:', e);
                }

                if (!Array.isArray(suggestions)) suggestions = [];
                if (suggestions.length < 2) {
                  const fallback = buildComicFallbackSuggestions(form, currentCollection, t);
                  const seen = new Set(
                    suggestions.map((s) => String(s?.title || '').toLowerCase())
                  );
                  fallback.forEach((item) => {
                    if (suggestions.length >= 2) return;
                    const key = String(item?.title || '').toLowerCase();
                    if (!seen.has(key)) {
                      suggestions.push(item);
                      seen.add(key);
                    }
                  });
                }
                if (suggestions.length < 2) {
                  try {
                    const smartFallback = await getSmartComicSuggestions(currentCollection, form);
                    const seen = new Set(
                      suggestions.map((s) => String(s?.title || '').toLowerCase())
                    );
                    ensureArray(smartFallback).forEach((item) => {
                      if (suggestions.length >= 2) return;
                      const title = item?.title || t('details.similar.unknownTitle');
                      const key = String(title).toLowerCase();
                      if (seen.has(key)) return;
                      suggestions.push({
                        title,
                        author: item?.author || item?.publisher || '',
                        reason: item?.local
                          ? t('details.similar.reasonRecentCollection')
                          : t('details.similar.reasonSimilarTitle'),
                        image: item?.image || '',
                      });
                      seen.add(key);
                    });
                  } catch (e) {
                    console.error('?? Smart fallback error:', e);
                  }
                }

                const locale = i18n.language?.startsWith('tr') ? 'tr-TR' : 'en-US';
                const normalizeTitle = (value) =>
                  String(value || '')
                    .toLocaleLowerCase(locale)
                    .replace(/[^a-z0-9çğıöşü]/gi, '')
                    .trim();
                const currentTitleKey = normalizeTitle(form?.title);
                suggestions = ensureArray(suggestions).filter((s) => {
                  const title = s?.title || s?.name || '';
                  const key = normalizeTitle(title);
                  return key && key !== currentTitleKey;
                });

                newComic.similarSuggestions = Array.isArray(suggestions) ? suggestions : [];

                // 4?? Grade ayarla
                const gradeVal = form.grade === '' ? null : Number(form.grade);
                if (gradeVal != null && !Number.isNaN(gradeVal)) {
                  addGrade(
                    newComic.id,
                    gradeVal,
                    form.gradeStandard || 'PSA',
                    form.certificateNo || null
                  );
                } else {
                  removeGrade(newComic.id);
                }
                // Store'a ekle

                // 4?? AsyncStorage ve state’e kaydet
                try {
                  await addComic(newComic);
                  __DEV__ && console.log('? Çizgi roman eklendi');
                } catch (err) {
                  console.error('? Comic add error:', err);
                }

                setView('library');

                // 6?? Modal göster (isteğe bağlı)
                if (suggestions && suggestions.length > 0) {
                  setRecommendationData(suggestions);
                  setRecommendationPending(true);
                  setShowRecommendations(true);
                }
              } else if (view === 'edit_comic' && selected) {
                const existing = ensureArray(collection).find(
                  (x) => x.id === selected || x.isbn === selected
                );
                if (existing) {
                  const updated = { ...existing, ...form, updatedAt: nowTs() };
                  const gradeVal = form.grade === '' ? null : Number(form.grade);
                  if (gradeVal != null && !Number.isNaN(gradeVal)) {
                    updateGrade(
                      existing.id || existing.isbn,
                      gradeVal,
                      form.gradeStandard || 'PSA',
                      form.certificateNo || existing.certificateNo || null
                    );
                  } else {
                    removeGrade(existing.id || existing.isbn);
                  }
                  updateComic(existing.id || existing.isbn, updated);
                  __DEV__ && console.log('?? Çizgi roman güncellendi:', updated.title);
                }
                setView('library');
                setEditingComic(null);
              }
            }}
            openScanner={openScanner}
            lookupByISBN={lookupByISBN}
          />
        </>
      )}

      {/* Comic Detail */}
      {collectionType === 'comics' &&
        view === 'detail' &&
        (() => {
          const it = ensureArray(collection).find((x) => x.id === selected || x.isbn === selected);
          if (!it) return null;

          return (
            <ComicDetails
              it={it}
              theme={theme}
              isFav={favorites.includes(it.id || it.isbn)}
              onBack={goLibrary}
              onEdit={() => openWriteView('edit_comic')}
              onDelete={() => delComic(it.id || it.isbn)}
              onToggleFav={() => toggleFav(it.id || it.isbn)}
              reminders={ensureArray(comicReminders).filter(
                (r) => String(r?.itemId || '') === String(it.id || it.isbn || '')
              )}
              onAddReminder={(date) => addComicReminder(it, date)}
              onDeleteReminder={deleteComicReminder}
              onOpenReminders={() => navSetView('reminders')}
              fx={fx}
              displayCcy={displayCcy}
              onOpenGallery={(images, index) => {
                setGalleryViewerImages(images);
                setGalleryViewerIndex(index);
                setGalleryViewerOpen(true);
              }}
            />
          );
        })()}

      {/* Manga Detail */}
      {collectionType === 'manga' &&
        view === 'mangaDetail' &&
        (() => {
          const it = ensureArray(manga).find((x) => (x?.id || x?.isbn) === selected);
          if (!it) return null;
          const id = it.id || it.isbn;
          return (
            <MangaDetails
              it={it}
              theme={theme}
              isFav={ensureArray(mangaFavorites).includes(id)}
              onBack={goMangaHome}
              onEdit={() => openWriteView('edit_manga')}
              onDelete={async () => {
                if (!ensureOnlineForWrite()) return;
                enableBadgePopups();
                await deleteMangaRemindersForItem(id);
                await deleteMangaFromStore(id);
                setSelected(null);
                setView('manga_home');
              }}
              onToggleFav={() => toggleMangaFavorite(id)}
              reminders={ensureArray(mangaReminders).filter(
                (r) => String(r?.itemId || '') === String(id || '')
              )}
              onAddReminder={(date) => addMangaReminder(it, date)}
              onDeleteReminder={deleteMangaReminder}
              fx={fx}
              displayCcy={displayCcy}
              onOpenReminders={() => navSetView('reminders')}
              onOpenGallery={(images, index) => {
                setGalleryViewerImages(images);
                setGalleryViewerIndex(index);
                setGalleryViewerOpen(true);
              }}
            />
          );
        })()}

      {/* Figure Detail */}
      {collectionType === 'figures' &&
        view === 'figureDetail' &&
        (() => {
          const it = ensureArray(figures).find((x) => x.id === selected);
          if (!it) return null;
          console.log('?? [figureDetail] Figür detay açıldı:', {
            id: it.id,
            name: it.name,
            similarSuggestionsLength: it?.similarSuggestions?.length || 0,
            similarSuggestions: it?.similarSuggestions,
          });

          return (
            <ScrollView>
              <FigureDetails
                it={it}
                theme={theme}
                isFav={figureFavorites.includes(it.id)}
                onBack={() => setView('figures_home')}
                onEdit={() => openWriteView('edit_figure')}
                onDelete={() => delFigure(it.id)}
                onToggleFav={() => toggleFigureFavorite(it.id)}
                fx={fx}
                displayCcy={displayCcy}
                pageSkin={pageSkin}
                onOpenGallery={(images, index) => {
                  setGalleryViewerImages(images);
                  setGalleryViewerIndex(index);
                  setGalleryViewerOpen(true);
                }}
                showSimilar={showFigureSimilar}
                setShowSimilar={setShowFigureSimilar}
              />
            </ScrollView>
          );
        })()}

      {((collectionType === 'figures' && view === 'figures_home') ||
        (collectionType === 'modelcars' && view === 'modelcars_home')) && (
        <FiguresModelCarsHomeScreen
          theme={theme}
          collectionType={collectionType}
          searchOpen={searchOpen}
          showSummary={showSummary}
          displayCcy={displayCcy}
          fx={fx}
          favOnly={favOnly}
          setFavOnly={setFavOnly}
          yearMin={yearMin}
          setYearMin={setYearMin}
          yearMax={yearMax}
          setYearMax={setYearMax}
          sortKey={sortKey}
          setSortKey={setSortKey}
          clearAllFilters={clearAllFilters}
          renderGridSkeleton={renderGridSkeleton}
          openWriteView={openWriteView}
          setSelected={setSelected}
          setView={setView}
          figNewsEnabled={figNewsEnabled}
          figures={figures}
          figuresFinal={figuresFinal}
          figuresListData={figuresListData}
          viewModeFigures={viewModeFigures}
          setViewModeFigures={setViewModeFigures}
          filtersOpenFig={filtersOpenFig}
          setFiltersOpenFig={setFiltersOpenFig}
          figBrandFilter={figBrandFilter}
          setFigBrandFilter={setFigBrandFilter}
          figLineFilter={figLineFilter}
          setFigLineFilter={setFigLineFilter}
          figSeriesFilter={figSeriesFilter}
          setFigSeriesFilter={setFigSeriesFilter}
          figCharacterFilter={figCharacterFilter}
          setFigCharacterFilter={setFigCharacterFilter}
          figScaleFilter={figScaleFilter}
          setFigScaleFilter={setFigScaleFilter}
          figCategoryFilter={figCategoryFilter}
          setFigCategoryFilter={setFigCategoryFilter}
          figMaterialFilter={figMaterialFilter}
          setFigMaterialFilter={setFigMaterialFilter}
          figConditionFilter={figConditionFilter}
          setFigConditionFilter={setFigConditionFilter}
          figPurchaseTypeFilter={figPurchaseTypeFilter}
          setFigPurchaseTypeFilter={setFigPurchaseTypeFilter}
          figBoxStateFilter={figBoxStateFilter}
          setFigBoxStateFilter={setFigBoxStateFilter}
          figAccessoryStateFilter={figAccessoryStateFilter}
          setFigAccessoryStateFilter={setFigAccessoryStateFilter}
          figShelfFilter={figShelfFilter}
          setFigShelfFilter={setFigShelfFilter}
          figBoxFilter={figBoxFilter}
          setFigBoxFilter={setFigBoxFilter}
          figFolderFilter={figFolderFilter}
          setFigFolderFilter={setFigFolderFilter}
          figureFavorites={figureFavorites}
          toggleFigureFavorite={toggleFigureFavorite}
          figureListPerfProps={figureListPerfProps}
          showFiguresSkeleton={showFiguresSkeleton}
          modelCarsNewsEnabled={modelCarsNewsEnabled}
          modelCars={modelCars}
          modelCarsFinal={modelCarsFinal}
          modelCarsListData={modelCarsListData}
          viewModeModelCars={viewModeModelCars}
          setViewModeModelCars={setViewModeModelCars}
          filtersOpenMc={filtersOpenMc}
          setFiltersOpenMc={setFiltersOpenMc}
          mcBrandFilter={mcBrandFilter}
          setMcBrandFilter={setMcBrandFilter}
          mcLineFilter={mcLineFilter}
          setMcLineFilter={setMcLineFilter}
          mcSeriesFilter={mcSeriesFilter}
          setMcSeriesFilter={setMcSeriesFilter}
          mcScaleFilter={mcScaleFilter}
          setMcScaleFilter={setMcScaleFilter}
          mcCategoryFilter={mcCategoryFilter}
          setMcCategoryFilter={setMcCategoryFilter}
          mcMaterialFilter={mcMaterialFilter}
          setMcMaterialFilter={setMcMaterialFilter}
          mcConditionFilter={mcConditionFilter}
          setMcConditionFilter={setMcConditionFilter}
          mcCardStateFilter={mcCardStateFilter}
          setMcCardStateFilter={setMcCardStateFilter}
          mcPurchaseTypeFilter={mcPurchaseTypeFilter}
          setMcPurchaseTypeFilter={setMcPurchaseTypeFilter}
          mcShelfFilter={mcShelfFilter}
          setMcShelfFilter={setMcShelfFilter}
          mcBoxFilter={mcBoxFilter}
          setMcBoxFilter={setMcBoxFilter}
          mcFolderFilter={mcFolderFilter}
          setMcFolderFilter={setMcFolderFilter}
          modelCarFavorites={modelCarFavorites}
          toggleModelCarFav={toggleModelCarFav}
          modelCarListPerfProps={modelCarListPerfProps}
          showModelCarsSkeleton={showModelCarsSkeleton}
        />
      )}
      {/* Model Car Add/Edit */}
      {collectionType === 'modelcars' && (view === 'addModelCar' || view === 'edit_modelcar') && (
        <ModelCarForm
          theme={theme}
          initial={
            view === 'edit_modelcar'
              ? ensureArray(modelCars).find((x) => x.id === selected)
              : scannedCarData || null
          }
          usdRate={fx.USDTRY}
          onCancel={() => {
            setScannedCarData(null);
            setView(view === 'addModelCar' ? 'modelcars_home' : 'modelcarDetail');
          }}
          onSave={async (form) => {
            if (view === 'addModelCar') {
              setScannedCarData(null);

              // 1?? AI önerilerini getir
              let suggestions = [];
              if (settings.showModelCarRecommendations) {
                try {
                  __DEV__ && console.log('?? Model Araba öneri sistemi çalışıyor...');
                  suggestions = await getAIModelCarSuggestions(form);
                } catch (e) {
                  console.error('? Model Araba öneri hatası:', e);
                }
              }

              // 2?? Yeni model araba objesini oluştur
              const newCar = {
                ...form,
                id: Date.now().toString(),
                createdAt: nowTs(),
                updatedAt: nowTs(),
                similarSuggestions: Array.isArray(suggestions) ? suggestions : [],
              };
              const gradeVal = form.grade === '' ? null : Number(form.grade);
              if (gradeVal != null && !Number.isNaN(gradeVal)) {
                addGrade(
                  newCar.id,
                  gradeVal,
                  form.gradeStandard || 'PSA',
                  form.certificateNo || null
                );
              } else {
                removeGrade(newCar.id);
              }

              // 3?? Mevcut koleksiyona ekle
              const updated = [...ensureArray(modelCars), newCar];

              // 4?? AsyncStorage ve state'e kaydet
              await storage.set('model_cars', updated);
              setModelCarsInStore(updated);
              __DEV__ &&
                console.log('?? Öneriler model arabaya kaydedildi:', newCar.name || newCar.brand);
              setView('modelcars_home');

              // 5?? Modal öneri göster (opsiyonel)
              if (suggestions.length > 0) {
                setRecommendationData(suggestions);
                setRecommendationPending(true);
                setShowRecommendations(true);
              }
            } else {
              const it = ensureArray(modelCars).find((x) => x.id === selected);
              if (it) {
                // ? Store handles persistence
                const gradeVal = form.grade === '' ? null : Number(form.grade);
                if (gradeVal != null && !Number.isNaN(gradeVal)) {
                  updateGrade(
                    it.id,
                    gradeVal,
                    form.gradeStandard || 'PSA',
                    form.certificateNo || it.certificateNo || null
                  );
                } else {
                  removeGrade(it.id);
                }
                updateModelCar(it.id, { ...form, updatedAt: nowTs() });
                setView('modelcarDetail');
              }
            }
          }}
        />
      )}

      {/* Model Car Detail */}
      {collectionType === 'modelcars' &&
        view === 'modelcarDetail' &&
        (() => {
          const it = ensureArray(modelCars).find((x) => x.id === selected);
          if (!it) return null;

          return (
            <ModelCarDetails
              it={it}
              theme={theme}
              isFav={modelCarFavorites.includes(it.id)}
              onBack={() => setView('modelcars_home')}
              onEdit={() => openWriteView('edit_modelcar')}
              onDelete={async () => {
                await delModelCar(it.id);
                setSelected(null);
                setView('modelcars_home');
              }}
              onToggleFav={() => toggleModelCarFav(it.id)}
              fx={fx}
              displayCcy={displayCcy}
              pageSkin={pageSkin}
              onOpenGallery={(images, idx) => {
                setGalleryViewerImages(images);
                setGalleryViewerIndex(idx);
                setGalleryViewerOpen(true);
              }}
              showSimilar={showModelCarSimilar}
              setShowSimilar={setShowModelCarSimilar}
            />
          );
        })()}

      {/* Favoriler */}
      {view === 'favorites' && (
        <FavoritesScreen
          theme={theme}
          collectionType={collectionType}
          collection={collection}
          cards={cards}
          manga={manga}
          figures={figures}
          modelCars={modelCars}
          favorites={favorites}
          cardFavorites={cardFavorites}
          figureFavorites={figureFavorites}
          modelCarFavorites={modelCarFavorites}
          favoritesListPerfProps={favoritesListPerfProps}
          setSelected={setSelected}
          setView={setView}
          toggleFav={toggleFav}
          toggleModelCarFav={toggleModelCarFav}
        />
      )}

      {/* İstatistik */}
      {view === 'stats' && (
        <>
          {collectionType === 'cards' ? (
            <StatsCards
              list={ensureArray(cards)}
              favorites={cardFavorites}
              theme={theme}
              fx={fx}
              displayCcy={displayCcy}
            />
          ) : (
            <StatsComics
              list={collectionType === 'manga' ? ensureArray(manga) : collection}
              favorites={favorites}
              theme={theme}
              fx={fx}
              displayCcy={displayCcy}
            />
          )}
        </>
      )}

      {view === 'fig_stats' && (
        <StatsFigures
          list={figures}
          favorites={favorites}
          theme={theme}
          fx={fx}
          displayCcy={displayCcy}
        />
      )}

      {view === 'modelcar_stats' && (
        <StatsModelCars
          list={modelCars}
          favorites={favorites}
          theme={theme}
          fx={fx}
          displayCcy={displayCcy}
        />
      )}

      {/* Filters (M3) - duplicate block removed to avoid no-undef of local state */}

      {/* Dedupe (M4) */}
      {view === 'dedupe' && (
        <DedupeScreen
          theme={theme}
          pageScrollStyle={pageScrollStyle}
          pageContentStyle={pageContentStyle}
          renderPageHeader={renderPageHeader}
          onBack={() => {
            if (!navGoBack()) setView(resolveHomeView());
          }}
          applyDedupe={applyDedupe}
          collection={collection}
          figures={figures}
          manga={manga}
          modelCars={modelCars}
        />
      )}

      {/* Settings (M7) */}
      {view === 'settings' && (
        <SettingsScreen
          theme={theme}
          onExit={() => {
            if (!navGoBack()) setView(resolveHomeView());
          }}
          pref={pref}
          setThemePref={setThemePref}
          currencies={CURRENCIES}
          displayCcy={displayCcy}
          setDisplayCcy={setDisplayCcy}
          settings={settings}
          setSettings={setSettings}
          storage={storage}
          setPin={setPin}
          clearPin={clearPin}
          language={i18n.language}
          setLanguage={setLanguage}
          sentry={SentryService}
          resetAllData={resetAllData}
          onOpenHelp={() => {
            closeMenu();
            closeAllOverlays();
            navSetView('help');
          }}
          Button={Button}
        />
      )}

      {view === 'help' && (
        <HelpScreen
          theme={theme}
          renderPageHeader={renderPageHeader}
          pageScrollStyle={pageScrollStyle}
          pageContentStyle={pageContentStyle}
          onBack={() => {
            if (!navGoBack()) setView(resolveHomeView());
          }}
        />
      )}

      {/* Transfer / Yapıştır ekranları */}
      {view === 'export_import' && (
        <TransferScreen
          mode={view}
          theme={theme}
          onBack={() => {
            if (!navGoBack()) setView(resolveHomeView());
          }}
          Button={Button}
          drive={drive}
          driveBackupNow={driveBackupNow}
          driveRestoreFromDrive={driveRestoreFromDrive}
          textViewMeta={textViewMeta}
          pasteBuf={pasteBuf}
          setPasteBuf={setPasteBuf}
          resetTextView={resetTextView}
          applyImportedJSON={applyImportedJSON}
          collectionType={collectionType}
          FIGURE_COLS={FIGURE_COLS}
          MODEL_CAR_COLS={MODEL_CAR_COLS}
          COMICS_COLS={COMICS_COLS}
          collection={collection}
          figures={figures}
          modelCars={modelCars}
          mergeAllByKey={mergeAllByKey}
          setCollectionInStore={setCollectionInStore}
          setFiguresInStore={setFiguresInStore}
          setModelCarsInStore={setModelCarsInStore}
          openTextView={openTextView}
        />
      )}

      {view === 'export_text' && (
        <TransferScreen
          mode={view}
          theme={theme}
          onBack={() => {
            if (!navGoBack()) setView(resolveHomeView());
          }}
          Button={Button}
          drive={drive}
          driveBackupNow={driveBackupNow}
          driveRestoreFromDrive={driveRestoreFromDrive}
          textViewMeta={textViewMeta}
          pasteBuf={pasteBuf}
          setPasteBuf={setPasteBuf}
          resetTextView={resetTextView}
          applyImportedJSON={applyImportedJSON}
          collectionType={collectionType}
          FIGURE_COLS={FIGURE_COLS}
          MODEL_CAR_COLS={MODEL_CAR_COLS}
          COMICS_COLS={COMICS_COLS}
          collection={collection}
          figures={figures}
          modelCars={modelCars}
          mergeAllByKey={mergeAllByKey}
          setCollectionInStore={setCollectionInStore}
          setFiguresInStore={setFiguresInStore}
          setModelCarsInStore={setModelCarsInStore}
          openTextView={openTextView}
        />
      )}
      {view === 'import_text' && (
        <TransferScreen
          mode={view}
          theme={theme}
          onBack={() => {
            if (!navGoBack()) setView(resolveHomeView());
          }}
          Button={Button}
          drive={drive}
          driveBackupNow={driveBackupNow}
          driveRestoreFromDrive={driveRestoreFromDrive}
          textViewMeta={textViewMeta}
          pasteBuf={pasteBuf}
          setPasteBuf={setPasteBuf}
          resetTextView={resetTextView}
          applyImportedJSON={applyImportedJSON}
          collectionType={collectionType}
          FIGURE_COLS={FIGURE_COLS}
          MODEL_CAR_COLS={MODEL_CAR_COLS}
          COMICS_COLS={COMICS_COLS}
          collection={collection}
          figures={figures}
          modelCars={modelCars}
          mergeAllByKey={mergeAllByKey}
          setCollectionInStore={setCollectionInStore}
          setFiguresInStore={setFiguresInStore}
          setModelCarsInStore={setModelCarsInStore}
          openTextView={openTextView}
        />
      )}
      {view === 'import_text_csv' && (
        <TransferScreen
          mode={view}
          theme={theme}
          onBack={() => {
            if (!navGoBack()) setView(resolveHomeView());
          }}
          Button={Button}
          drive={drive}
          driveBackupNow={driveBackupNow}
          driveRestoreFromDrive={driveRestoreFromDrive}
          textViewMeta={textViewMeta}
          pasteBuf={pasteBuf}
          setPasteBuf={setPasteBuf}
          resetTextView={resetTextView}
          applyImportedJSON={applyImportedJSON}
          collectionType={collectionType}
          FIGURE_COLS={FIGURE_COLS}
          MODEL_CAR_COLS={MODEL_CAR_COLS}
          COMICS_COLS={COMICS_COLS}
          collection={collection}
          figures={figures}
          modelCars={modelCars}
          mergeAllByKey={mergeAllByKey}
          setCollectionInStore={setCollectionInStore}
          setFiguresInStore={setFiguresInStore}
          setModelCarsInStore={setModelCarsInStore}
          openTextView={openTextView}
        />
      )}
      {view === 'batch_add' && (
        <BatchAddScreen
          theme={theme}
          pasteBuf={pasteBuf}
          setPasteBuf={setPasteBuf}
          onCancel={() => {
            setPasteBuf('');
            setView(resolveHomeView());
          }}
          onApply={(text, type) => applyBatchCSV(text, type)}
        />
      )}

      {/* FIGURE FORM */}
      {collectionType === 'figures' && ['addFigure', 'edit_figure'].includes(view) && (
        <FigureForm
          theme={theme}
          initial={
            view === 'edit_figure'
              ? ensureArray(figures).find((x) => x.id === selected)
              : scannedFigureData || null
          }
          usdRate={fx.USDTRY}
          onCancel={() => {
            setScannedFigureData(null);
            setView('figures_home');
          }}
          onSave={async (form) => {
            try {
              if (view === 'addFigure') {
                setScannedFigureData(null);
                __DEV__ && console.log('? Figür ekleniyor:', form.name, form);

                // 1?? AI önerilerini getir (figür)
                let suggestions = [];
                try {
                  __DEV__ && console.log('?? Figür öneri sistemi çalışıyor...');
                  const rawSuggestions = await getAIFigureSuggestions(form);
                  suggestions = sanitizeFigureSuggestions(rawSuggestions, form, figures);
                } catch (e) {
                  console.error('? Figür öneri hatası:', e);
                }

                const newFigure = {
                  ...form,
                  id: form.id || Date.now().toString(),
                  createdAt: form.createdAt || nowTs(),
                  updatedAt: nowTs(),
                  similarSuggestions: Array.isArray(suggestions) ? suggestions : [],
                };
                const gradeVal = form.grade === '' ? null : Number(form.grade);
                if (gradeVal != null && !Number.isNaN(gradeVal)) {
                  addGrade(
                    newFigure.id,
                    gradeVal,
                    form.gradeStandard || 'PSA',
                    form.certificateNo || null
                  );
                } else {
                  removeGrade(newFigure.id);
                }
                const currentFigures = ensureArray(figures);
                console.log('?? Mevcut figürler:', currentFigures.length);
                const updated = [...currentFigures, newFigure];
                console.log('?? Güncellenen figürler:', updated.length);
                await storage.set('figures', updated);
                setFiguresInStore(updated);
                console.log('?? Figür kaydedildi, store güncellendi. Yeni ID:', newFigure.id);

                // 5?? Modal öneri göster (opsiyonel)
                if (suggestions && suggestions.length > 0 && settings.showFigureRecommendations) {
                  setRecommendationData(suggestions);
                  setRecommendationPending(true);
                  setShowRecommendations(true);
                }
              } else if (view === 'edit_figure') {
                console.log('?? Figür güncellenirken:', form.name, form);
                const currentFigures = ensureArray(figures);
                const targetId = form.id || selected;
                const existingFigure = currentFigures.find((x) => x.id === targetId);
                const updatedAt = nowTs();
                const updated = currentFigures.map((x) =>
                  x.id === targetId ? { ...x, ...form, updatedAt } : x
                );
                const gradeVal = form.grade === '' ? null : Number(form.grade);
                if (gradeVal != null && !Number.isNaN(gradeVal)) {
                  updateGrade(
                    targetId,
                    gradeVal,
                    form.gradeStandard || 'PSA',
                    form.certificateNo || existingFigure?.certificateNo || null
                  );
                } else if (targetId) {
                  removeGrade(targetId);
                }
                await storage.set('figures', updated);
                setFiguresInStore(updated);
                try {
                  const rawSuggestions = await getAIFigureSuggestions(form);
                  const suggestions = sanitizeFigureSuggestions(rawSuggestions, form, figures);
                  if (suggestions && suggestions.length > 0) {
                    // güncellenen kayıtta da sakla
                    const updatedWithSuggestions = updated.map((x) =>
                      x.id === targetId ? { ...x, similarSuggestions: suggestions } : x
                    );
                    await storage.set('figures', updatedWithSuggestions);
                    setFiguresInStore(updatedWithSuggestions);

                    // Modal göster (setting açıksa)
                    if (settings.showFigureRecommendations) {
                      setRecommendationData(suggestions);
                      setRecommendationPending(true);
                      setShowRecommendations(true);
                    }
                  }
                } catch (e) {
                  console.error('? Figür öneri hatası (edit):', e);
                }
                console.log('?? Figür güncellendi:', form.name);
              }
              // Arama ve sorguyu temizle, koleksiyona dön
              setSearchOpen(false);
              setQuery('');
              setView('figures_home');
              console.log(
                '?? View figures_home olarak ayarlandı, arama kapatıldı, sorgu temizlendi'
              );
            } catch (err) {
              console.error('? Figür kaydetme hatası:', err);
              alertImportant(
                t('error.title'),
                t('figures.saveFailed', { message: String(err?.message || err) })
              );
            }
          }}
        />
      )}

      {view === 'comicGlossary' && (
        <ComicGlossary
          theme={theme}
          onBack={() => {
            setCollectionType('comics');
            setView('library');
            closeMenu();
          }}
        />
      )}

      {view === 'cardGlossary' && (
        <CardGlossary
          theme={theme}
          onBack={() => {
            setCollectionType('cards');
            setView('cards_home');
            closeMenu();
          }}
        />
      )}

      {view === 'mangaGlossary' && (
        <MangaGlossary
          theme={theme}
          onBack={() => {
            setCollectionType('manga');
            setView('manga_home');
            closeMenu();
          }}
        />
      )}

      {view === 'figureGlossary' && (
        <FigureGlossary
          theme={theme}
          onBack={() => {
            setCollectionType('figures');
            setView('figures_home');
            closeMenu();
          }}
        />
      )}

      {view === 'modelcarGlossary' && (
        <ModelCarGlossary
          theme={theme}
          onBack={() => {
            setCollectionType('modelcars');
            setView('modelcars_home');
            closeMenu();
          }}
        />
      )}

      {view === 'wishlist' && (
        <WishlistScreen
          theme={theme}
          locale={locale}
          pageScrollStyle={pageScrollStyle}
          pageContentStyle={pageContentStyle}
          renderPageHeader={renderPageHeader}
          collectionType={collectionType}
          setView={setView}
          wishlist={wishlist}
          editingWish={editingWish}
          setEditingWish={setEditingWish}
          updateWishInStore={updateWishInStore}
          addWishInStore={addWishInStore}
          deleteWish={deleteWish}
          cancelScheduled={cancelScheduled}
          scheduleOneTimeReminder={scheduleOneTimeReminder}
          alertImportant={alertImportant}
        />
      )}
      {/* Wishlist Item Form Modal moved to WishlistScreen */}
      {false && (
        <Modal
          visible={view === 'wishlist' && editingWish !== null && editingWish !== undefined}
          transparent
          animationType="slide"
          onRequestClose={() => setEditingWish(null)}
        >
          <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
            <View style={{ padding: 16, flex: 1 }}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 20,
                }}
              >
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: theme.text }}>
                  {editingWish?.id ? t('wishlist.form.editTitle') : t('wishlist.form.newTitle')}
                </Text>
                <Pressable onPress={() => setEditingWish(null)}>
                  <Text style={{ color: theme.primary, fontSize: 16, fontWeight: '600' }}>
                    {t('common.close')}
                  </Text>
                </Pressable>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Title */}
                <Text style={{ color: theme.text, fontWeight: '600', marginBottom: 8 }}>
                  {t('wishlist.form.fields.title')} *
                </Text>
                <TextInput
                  placeholder={t('wishlist.form.placeholders.title')}
                  placeholderTextColor={theme.subtext}
                  value={editingWish?.title || ''}
                  onChangeText={(text) => setEditingWish({ ...editingWish, title: text })}
                  style={{
                    backgroundColor: theme.card,
                    color: theme.text,
                    padding: 12,
                    borderRadius: 8,
                    marginBottom: 16,
                    borderWidth: 1,
                    borderColor: theme.line,
                  }}
                />

                {/* Description */}
                <Text style={{ color: theme.text, fontWeight: '600', marginBottom: 8 }}>
                  {t('wishlist.form.fields.description')}
                </Text>
                <TextInput
                  placeholder={t('wishlist.form.placeholders.description')}
                  placeholderTextColor={theme.subtext}
                  value={editingWish?.description || ''}
                  onChangeText={(text) => setEditingWish({ ...editingWish, description: text })}
                  multiline
                  numberOfLines={4}
                  style={{
                    backgroundColor: theme.card,
                    color: theme.text,
                    padding: 12,
                    borderRadius: 8,
                    marginBottom: 16,
                    borderWidth: 1,
                    borderColor: theme.line,
                    textAlignVertical: 'top',
                  }}
                />

                {/* Priority */}
                <Text style={{ color: theme.text, fontWeight: '600', marginBottom: 8 }}>
                  {t('wishlist.form.fields.priority')}
                </Text>
                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
                  {['low', 'medium', 'high'].map((p) => (
                    <Pressable
                      key={p}
                      onPress={() => setEditingWish({ ...editingWish, priority: p })}
                      style={{
                        flex: 1,
                        padding: 10,
                        borderRadius: 8,
                        backgroundColor: editingWish?.priority === p ? theme.primary : theme.card,
                        borderWidth: 1,
                        borderColor: editingWish?.priority === p ? theme.primary : theme.line,
                      }}
                    >
                      <Text
                        style={{
                          color: editingWish?.priority === p ? theme.primaryText : theme.text,
                          fontWeight: '600',
                          textAlign: 'center',
                        }}
                      >
                        {p === 'low'
                          ? t('wishlist.form.priority.low')
                          : p === 'medium'
                            ? t('wishlist.form.priority.medium')
                            : t('wishlist.form.priority.high')}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                {/* Target Date - Calendar Picker */}
                <Text style={{ color: theme.text, fontWeight: '600', marginBottom: 8 }}>
                  {t('wishlist.form.fields.targetDate')}
                </Text>
                <View style={{ marginBottom: 16 }}>
                  {/* Date Display Button */}
                  <Pressable
                    onPress={() =>
                      setEditingWish({ ...editingWish, showCalendar: !editingWish?.showCalendar })
                    }
                    style={{
                      backgroundColor: theme.card,
                      padding: 12,
                      borderRadius: 8,
                      borderWidth: 1,
                      borderColor: editingWish?.showCalendar ? theme.primary : theme.line,
                      marginBottom: editingWish?.showCalendar ? 12 : 0,
                    }}
                  >
                    <Text style={{ color: theme.text, textAlign: 'center', fontWeight: '600' }}>
                      {editingWish?.targetDate
                        ? new Date(editingWish.targetDate).toLocaleDateString(locale, {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })
                        : t('wishlist.form.selectDate')}
                    </Text>
                  </Pressable>

                  {/* Calendar Grid */}
                  {editingWish?.showCalendar && (
                    <View
                      style={{
                        backgroundColor: theme.card,
                        borderRadius: 8,
                        padding: 12,
                        borderWidth: 1,
                        borderColor: theme.line,
                      }}
                    >
                      {/* Month/Year Navigation */}
                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 12,
                        }}
                      >
                        <Pressable
                          onPress={() => {
                            const date = editingWish?.targetDate
                              ? new Date(editingWish.targetDate)
                              : new Date();
                            date.setMonth(date.getMonth() - 1);
                            setEditingWish({
                              ...editingWish,
                              targetDate: date.toISOString().split('T')[0],
                            });
                          }}
                          style={{ padding: 8 }}
                        >
                          <Text style={{ color: theme.primary, fontSize: 18, fontWeight: 'bold' }}>
                            ‹
                          </Text>
                        </Pressable>
                        <Text style={{ color: theme.text, fontWeight: '600', fontSize: 14 }}>
                          {editingWish?.targetDate
                            ? new Date(editingWish.targetDate).toLocaleDateString(locale, {
                                month: 'long',
                                year: 'numeric',
                              })
                            : new Date().toLocaleDateString(locale, {
                                month: 'long',
                                year: 'numeric',
                              })}
                        </Text>
                        <Pressable
                          onPress={() => {
                            const date = editingWish?.targetDate
                              ? new Date(editingWish.targetDate)
                              : new Date();
                            date.setMonth(date.getMonth() + 1);
                            setEditingWish({
                              ...editingWish,
                              targetDate: date.toISOString().split('T')[0],
                            });
                          }}
                          style={{ padding: 8 }}
                        >
                          <Text style={{ color: theme.primary, fontSize: 18, fontWeight: 'bold' }}>
                            ›
                          </Text>
                        </Pressable>
                      </View>

                      {/* Day Labels */}
                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-around',
                          marginBottom: 8,
                        }}
                      >
                        {['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((day) => (
                          <Text
                            key={day}
                            style={{
                              color: theme.subtext,
                              fontWeight: '600',
                              flex: 1,
                              textAlign: 'center',
                              fontSize: 12,
                            }}
                          >
                            {t(`calendar.weekdaysShort.${day}`)}
                          </Text>
                        ))}
                      </View>

                      {/* Days Grid */}
                      <View>
                        {(() => {
                          const displayDate = editingWish?.targetDate
                            ? new Date(editingWish.targetDate)
                            : new Date();
                          const year = displayDate.getFullYear();
                          const month = displayDate.getMonth();
                          const firstDay = new Date(year, month, 1);
                          const lastDay = new Date(year, month + 1, 0);
                          const startDate = new Date(firstDay);
                          startDate.setDate(startDate.getDate() - firstDay.getDay());

                          const weeks = [];
                          let currentDate = new Date(startDate);
                          while (currentDate <= lastDay || weeks[weeks.length - 1].length < 7) {
                            if (!weeks[weeks.length - 1] || weeks[weeks.length - 1].length === 7) {
                              weeks.push([]);
                            }
                            weeks[weeks.length - 1].push(new Date(currentDate));
                            currentDate.setDate(currentDate.getDate() + 1);
                          }

                          return weeks.map((week, weekIdx) => (
                            <View
                              key={weekIdx}
                              style={{
                                flexDirection: 'row',
                                justifyContent: 'space-around',
                                marginBottom: 6,
                              }}
                            >
                              {week.map((date, dateIdx) => {
                                const isCurrentMonth = date.getMonth() === month;
                                const isSelected =
                                  editingWish?.targetDate &&
                                  new Date(editingWish.targetDate).toDateString() ===
                                    date.toDateString();
                                return (
                                  <Pressable
                                    key={dateIdx}
                                    onPress={() => {
                                      const dateStr = date.toISOString().split('T')[0];
                                      setEditingWish({
                                        ...editingWish,
                                        targetDate: dateStr,
                                        showCalendar: false,
                                      });
                                    }}
                                    style={{
                                      flex: 1,
                                      aspectRatio: 1,
                                      justifyContent: 'center',
                                      alignItems: 'center',
                                      borderRadius: 6,
                                      backgroundColor: isSelected
                                        ? theme.primary
                                        : isCurrentMonth
                                          ? theme.card
                                          : 'transparent',
                                      borderWidth: isSelected ? 0 : 1,
                                      borderColor: isCurrentMonth ? theme.line : 'transparent',
                                    }}
                                  >
                                    <Text
                                      style={{
                                        color: isSelected
                                          ? theme.background
                                          : isCurrentMonth
                                            ? theme.text
                                            : theme.subtext,
                                        fontWeight: isSelected ? '700' : '500',
                                        fontSize: 12,
                                      }}
                                    >
                                      {date.getDate()}
                                    </Text>
                                  </Pressable>
                                );
                              })}
                            </View>
                          ));
                        })()}
                      </View>
                    </View>
                  )}
                </View>

                {/* Category */}
                <Text style={{ color: theme.text, fontWeight: '600', marginBottom: 8 }}>
                  {t('wishlist.form.fields.category')}
                </Text>
                <TextInput
                  placeholder={t('wishlist.form.placeholders.category')}
                  placeholderTextColor={theme.subtext}
                  value={editingWish?.category || ''}
                  onChangeText={(text) => setEditingWish({ ...editingWish, category: text })}
                  style={{
                    backgroundColor: theme.card,
                    color: theme.text,
                    padding: 12,
                    borderRadius: 8,
                    marginBottom: 16,
                    borderWidth: 1,
                    borderColor: theme.line,
                  }}
                />

                {/* Link */}
                <Text style={{ color: theme.text, fontWeight: '600', marginBottom: 8 }}>
                  {t('wishlist.form.fields.link')}
                </Text>
                <TextInput
                  placeholder="https://example.com"
                  placeholderTextColor={theme.subtext}
                  value={editingWish?.link || ''}
                  onChangeText={(text) => setEditingWish({ ...editingWish, link: text })}
                  style={{
                    backgroundColor: theme.card,
                    color: theme.text,
                    padding: 12,
                    borderRadius: 8,
                    marginBottom: 16,
                    borderWidth: 1,
                    borderColor: theme.line,
                  }}
                />

                {/* Price */}
                <Text style={{ color: theme.text, fontWeight: '600', marginBottom: 8 }}>
                  {t('wishlist.form.fields.price')}
                </Text>
                <TextInput
                  placeholder="100.00"
                  placeholderTextColor={theme.subtext}
                  value={editingWish?.price || ''}
                  onChangeText={(text) => setEditingWish({ ...editingWish, price: text })}
                  keyboardType="decimal-pad"
                  style={{
                    backgroundColor: theme.card,
                    color: theme.text,
                    padding: 12,
                    borderRadius: 8,
                    marginBottom: 16,
                    borderWidth: 1,
                    borderColor: theme.line,
                  }}
                />

                {/* Image URL */}
                <Text style={{ color: theme.text, fontWeight: '600', marginBottom: 8 }}>
                  {t('wishlist.imageUrlLabel')}
                </Text>
                <TextInput
                  placeholder="https://example.com/image.jpg"
                  placeholderTextColor={theme.subtext}
                  value={editingWish?.imageUrl || ''}
                  onChangeText={(text) => setEditingWish({ ...editingWish, imageUrl: text })}
                  style={{
                    backgroundColor: theme.card,
                    color: theme.text,
                    padding: 12,
                    borderRadius: 8,
                    marginBottom: 8,
                    borderWidth: 1,
                    borderColor: theme.line,
                  }}
                />

                {/* Image Preview */}
                {editingWish?.imageUrl && (
                  <View style={{ marginBottom: 16, borderRadius: 8, overflow: 'hidden' }}>
                    <Image
                      source={{ uri: editingWish.imageUrl }}
                      style={{ width: '100%', height: 150, backgroundColor: theme.card }}
                      resizeMode="contain"
                    />
                  </View>
                )}

                {/* Reminder */}
                <View
                  style={{
                    backgroundColor: theme.card,
                    borderRadius: 12,
                    padding: 12,
                    borderWidth: 1,
                    borderColor: theme.line,
                    marginBottom: 16,
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <View style={{ flex: 1, paddingRight: 10 }}>
                      <Text style={{ color: theme.text, fontWeight: '700', marginBottom: 4 }}>
                        {t('wishlist.reminder.title')}
                      </Text>
                      <Text style={{ color: theme.sub, fontSize: 12 }}>
                        {t('wishlist.reminder.subtitle')}
                      </Text>
                    </View>
                    <Switch
                      value={!!editingWish?.alarmEnabled}
                      onValueChange={(val) => setEditingWish({ ...editingWish, alarmEnabled: val })}
                      trackColor={{ false: theme.line, true: theme.primary }}
                      thumbColor={editingWish?.alarmEnabled ? theme.bg : theme.subtext}
                    />
                  </View>

                  {!!editingWish?.alarmEnabled && (
                    <View style={{ marginTop: 10 }}>
                      <Text style={{ color: theme.sub, fontSize: 12 }}>
                        {t('wishlist.reminder.timeHint')}
                      </Text>
                      {!editingWish?.targetDate && (
                        <Text style={{ color: theme.sub, fontSize: 12, marginTop: 6 }}>
                          {t('wishlist.reminder.needsTargetDate')}
                        </Text>
                      )}
                    </View>
                  )}
                </View>

                {/* Save Button */}
                <Pressable
                  onPress={() => {
                    if (!editingWish?.title?.trim()) {
                      alertImportant(t('error.title'), t('wishlist.titleRequired'));
                      return;
                    }
                    (async () => {
                      const nextId = editingWish?.id || Date.now().toString();
                      const prev = wishlist.find((x) => x.id === nextId);
                      const next = {
                        ...(prev || {}),
                        ...editingWish,
                        id: nextId,
                        completed: prev?.completed ?? false,
                        createdAt: prev?.createdAt || new Date().toISOString(),
                      };

                      const prevAlarmId = prev?.alarmNotificationId || null;
                      const wantAlarm = !!next.alarmEnabled && !!next.targetDate && !next.completed;

                      // cancel if disabling or changing
                      if (prevAlarmId && (!wantAlarm || prev?.targetDate !== next.targetDate)) {
                        await cancelScheduled(prevAlarmId);
                        next.alarmNotificationId = null;
                      }

                      if (wantAlarm && !next.alarmNotificationId) {
                        const parts = String(next.targetDate)
                          .split('-')
                          .map((x) => Number(x));
                        if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
                          const when = new Date(parts[0], parts[1] - 1, parts[2], 9, 0, 0, 0);
                          const nid = await scheduleOneTimeReminder({
                            title: t('wishlist.reminder.notificationTitle'),
                            body: `${next.title || ''}`,
                            date: when,
                            data: { type: 'wishlist', id: next.id },
                          });
                          if (nid) next.alarmNotificationId = nid;
                        }
                      }

                      if (editingWish?.id) updateWishInStore(next.id, next);
                      else addWishInStore(next);
                      setEditingWish(null);
                    })();
                  }}
                  style={{
                    backgroundColor: theme.primary,
                    padding: 14,
                    borderRadius: 8,
                    alignItems: 'center',
                    marginBottom: 16,
                  }}
                >
                  <Text style={{ color: theme.primaryText, fontWeight: '700', fontSize: 16 }}>
                    {editingWish?.id ? t('common.update') : t('common.add')}
                  </Text>
                </Pressable>
              </ScrollView>
            </View>
          </SafeAreaView>
        </Modal>
      )}

      {/* iOS Date Picker Modal moved to WishlistScreen */}

      {/* Gallery Viewer Modal */}
      <Modal
        visible={galleryViewerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setGalleryViewerOpen(false)}
      >
        <View style={{ flex: 1, backgroundColor: '#000' }}>
          <SafeAreaView style={{ flex: 1 }}>
            {/* Header */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 16 }}>
              <Text style={{ color: '#fff', fontSize: 17, fontWeight: '700', letterSpacing: 0.2 }}>
                {galleryViewerIndex + 1} / {galleryViewerImages.length}
              </Text>
              <Pressable onPress={() => setGalleryViewerOpen(false)}>
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800', letterSpacing: 0.2 }}>
                  {t('common.close')}
                </Text>
              </Pressable>
            </View>

            {/* Image Display */}
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              {galleryViewerImages[galleryViewerIndex] && (
                <Image
                  source={{ uri: galleryViewerImages[galleryViewerIndex] }}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="contain"
                />
              )}
            </View>

            {/* Navigation */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 16 }}>
              <Pressable
                onPress={() => setGalleryViewerIndex((prev) => Math.max(0, prev - 1))}
                disabled={galleryViewerIndex === 0}
                style={{ opacity: galleryViewerIndex === 0 ? 0.3 : 1 }}
              >
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800', letterSpacing: 0.2 }}>
                  {'<'} {t('common.previous')}
                </Text>
              </Pressable>
              <Pressable
                onPress={() =>
                  setGalleryViewerIndex((prev) =>
                    Math.min(galleryViewerImages.length - 1, prev + 1)
                  )
                }
                disabled={galleryViewerIndex === galleryViewerImages.length - 1}
                style={{ opacity: galleryViewerIndex === galleryViewerImages.length - 1 ? 0.3 : 1 }}
              >
                <Text style={{ color: '#fff', fontSize: 18, fontWeight: '800', letterSpacing: 0.2 }}>
                  {t('common.next')} {'>'}
                </Text>
              </Pressable>
            </View>
          </SafeAreaView>
        </View>
      </Modal>

      {collectionType &&
        view !== 'boot' &&
        !modelCarFilterOpen &&
        !rateModal &&
        !sellSimOpen &&
        !scanOpen && (
          <View
            style={{
              backgroundColor: theme.bg,
              // paddingBottom satırını kaldırın veya 0 yapın
            }}
          >
            <FancyBottomBar
              theme={theme}
              tabs={
                collectionType === 'comics'
                  ? [
                      {
                        key: 'home',
                        label: t('bottomBar.library'),
                        icon: 'book-open',
                        active: ['library', 'detail', 'edit_comic'].includes(view),
                        onPress: goLibrary,
                      },
                      ...(bottomToolTabs[0] ? [bottomToolTabs[0]] : []),
                      {
                        key: 'add',
                        label: t('common.add'),
                        icon: 'plus',
                        active: true,
                        onPress: () => openWriteView('addItem'),
                      },
                      ...(bottomToolTabs[1] ? [bottomToolTabs[1]] : []),
                      ...(bottomToolTabs[2] ? [bottomToolTabs[2]] : []),
                    ]
                  : collectionType === 'manga'
                    ? [
                        {
                          key: 'home',
                          label: t('bottomBar.library'),
                          icon: 'book-open',
                          active: ['manga_home', 'mangaDetail', 'edit_manga'].includes(view),
                          onPress: goMangaHome,
                        },
                        ...(bottomToolTabs[0] ? [bottomToolTabs[0]] : []),
                        {
                          key: 'add',
                          label: t('common.add'),
                          icon: 'plus',
                          active: view === 'addManga',
                          onPress: () => openWriteView('addManga'),
                        },
                        ...(bottomToolTabs[1] ? [bottomToolTabs[1]] : []),
                        ...(bottomToolTabs[2] ? [bottomToolTabs[2]] : []),
                      ]
                    : collectionType === 'cards'
                      ? [
                          {
                            key: 'home',
                            label: t('bottomBar.collection'),
                            icon: 'book-open',
                            active: ['cards_home', 'cardDetail', 'edit_card', 'addCard'].includes(
                              view
                            ),
                            onPress: goCardsHome,
                          },
                          ...(bottomToolTabs[0] ? [bottomToolTabs[0]] : []),
                          {
                            key: 'add',
                            label: t('common.add'),
                            icon: 'plus',
                            active: view === 'addCard',
                            onPress: () => openWriteView('addCard'),
                          },
                          ...(bottomToolTabs[1] ? [bottomToolTabs[1]] : []),
                          ...(bottomToolTabs[2] ? [bottomToolTabs[2]] : []),
                        ]
                      : collectionType === 'figures'
                      ? [
                          {
                            key: 'home',
                            label: t('bottomBar.collection'),
                            icon: 'book-open',
                            active: ['figures_home', 'figureDetail', 'edit_figure'].includes(view),
                            onPress: goFiguresHome,
                          },
                          ...(bottomToolTabs[0] ? [bottomToolTabs[0]] : []),
                          {
                            key: 'add',
                            label: t('common.add'),
                            icon: 'plus',
                            active: true,
                            onPress: () => openWriteView('addFigure'),
                          },
                          ...(bottomToolTabs[1] ? [bottomToolTabs[1]] : []),
                          ...(bottomToolTabs[2] ? [bottomToolTabs[2]] : []),
                        ]
                      : [
                          {
                            key: 'home',
                            label: t('bottomBar.home'),
                            icon: 'book-open',
                            active: ['modelcars_home', 'modelcarDetail', 'edit_modelcar'].includes(
                              view
                            ),
                            onPress: () => {
                              setView('modelcars_home');
                            },
                          },
                          ...(bottomToolTabs[0] ? [bottomToolTabs[0]] : []),
                          {
                            key: 'add',
                            label: t('common.add'),
                            icon: 'plus',
                            active: view === 'addModelCar',
                            onPress: () => openWriteView('addModelCar'),
                          },
                          ...(bottomToolTabs[1] ? [bottomToolTabs[1]] : []),
                          ...(bottomToolTabs[2] ? [bottomToolTabs[2]] : []),
                        ]
              }
            />
          </View>
        )}

      {/* Smart Duplicate Detection Modal */}
      <SmartDuplicateModal
        visible={showDuplicateModal}
        onClose={() => {
          setShowDuplicateModal(false);
          setSuggestedMerges([]);
          setPendingItem(null);
        }}
        newItem={pendingItem}
        suggestedMerges={suggestedMerges}
        theme={theme}
        onMerge={async (merge) => {
          if (!ensureOnlineForWrite()) return;
          try {
            if (duplicateType === 'comics') {
              // Merge items
              const merged = merge.mergedResult;
              // Remove old, add new
              const filtered = ensureArray(collection).filter(
                (c) => c.id !== merge.existingItem.id
              );
              const updated = [...filtered, merged];
              await storage.set('collection', updated);
              setCollectionInStore(updated);
              setShowDuplicateModal(false);
              alertCritical(
                t('merge.success.title'),
                t('merge.success.message', { name: merged.title }),
                [{ text: t('common.done'), onPress: () => setView('library') }]
              );
              return;
            } else if (duplicateType === 'figures') {
              const merged = merge.mergedResult;
              const filtered = ensureArray(figures).filter((f) => f.id !== merge.existingItem.id);
              const updated = [...filtered, merged];
              await storage.set('figures', updated);
              setFiguresInStore(updated);
              setShowDuplicateModal(false);
              alertCritical(
                t('merge.success.title'),
                t('merge.success.message', { name: merged.name }),
                [{ text: t('common.done'), onPress: () => setView('figures_home') }]
              );
              return;
            } else if (duplicateType === 'modelcars') {
              const merged = merge.mergedResult;
              const filtered = ensureArray(modelCars).filter((m) => m.id !== merge.existingItem.id);
              const updated = [...filtered, merged];
              await storage.set('modelCars', updated);
              setModelCarsInStore(updated);
              setShowDuplicateModal(false);
              alertCritical(
                t('merge.success.title'),
                t('merge.success.message', { name: merged.name }),
                [{ text: t('common.done'), onPress: () => setView('modelcars_home') }]
              );
              return;
            }
          } catch (err) {
            alertImportant(t('merge.failed.title'), String(err?.message || err));
          }
        }}
      />

      {collectionType === 'comics' && settings.showRecommendations && (
        <RecommendationModal
          visible={showRecommendations}
          suggestions={recommendationData}
          recommendationType="comics"
          title={t('recommendation.comics.title')}
          sponsored={sponsoredRecommendation}
          onClose={() => {
            if (sponsoredRecommendation) {
              dismissSponsoredRecommendation();
            }
            setShowRecommendations(false);
            setRecommendationPending(false);
            setRecommendationData([]);
          }}
        />
      )}

      {collectionType === 'manga' && settings.showMangaRecommendations && (
        <RecommendationModal
          visible={showRecommendations}
          suggestions={recommendationData}
          recommendationType="manga"
          title={t('recommendation.manga.title')}
          sponsored={sponsoredRecommendation}
          onClose={() => {
            if (sponsoredRecommendation) {
              dismissSponsoredRecommendation();
            }
            setShowRecommendations(false);
            setRecommendationPending(false);
            setRecommendationData([]);
          }}
        />
      )}

      {collectionType === 'figures' && settings.showFigureRecommendations && (
        <RecommendationModal
          visible={showRecommendations}
          suggestions={recommendationData}
          recommendationType="figures"
          title={t('recommendation.figures.title')}
          sponsored={sponsoredRecommendation}
          onClose={() => {
            if (sponsoredRecommendation) {
              dismissSponsoredRecommendation();
            }
            setShowRecommendations(false);
            setRecommendationPending(false);
            setRecommendationData([]);
          }}
        />
      )}

      {collectionType === 'modelcars' && settings.showModelCarRecommendations && (
        <RecommendationModal
          visible={showRecommendations}
          suggestions={recommendationData}
          recommendationType="modelcars"
          title={t('recommendation.modelcars.title')}
          sponsored={sponsoredRecommendation}
          onClose={() => {
            if (sponsoredRecommendation) {
              dismissSponsoredRecommendation();
            }
            setShowRecommendations(false);
            setRecommendationPending(false);
            setRecommendationData([]);
          }}
        />
      )}

      {collectionType === 'cards' && settings.showCardRecommendations && (
        <RecommendationModal
          visible={showRecommendations}
          suggestions={recommendationData}
          recommendationType="cards"
          title={t('recommendation.cards.title')}
          sponsored={sponsoredRecommendation}
          onClose={() => {
            if (sponsoredRecommendation) {
              dismissSponsoredRecommendation();
            }
            setShowRecommendations(false);
            setRecommendationPending(false);
            setRecommendationData([]);
          }}
        />
      )}
    </SafeAreaView>
  );
}

// --- MusicRecommendationCard Component ---
// Moved to: src/components/details/ComicDetails.js (as helper)

// Ayrı fonksiyon olarak MiniViewToggle
// --- MiniViewToggle Component ---
// Moved to: src/components/MiniViewToggle.js

// === FIGURE QUICK FILTERS ===
// --- FigureQuickFilters Component ---
// Removed (unused)

// --- FigureDetails Component ---
// Moved to: src/components/details/FigureDetails.js

// --- ModelCarDetails Component ---
// Moved to: src/components/details/ModelCarDetails.js

// --- Detay yardımcıları ---

// --- ComicDetails Component ---
// Moved to: src/components/details/ComicDetails.js

// --- Select Component ---
// Moved to: src/components/Select.js

// --- SelectInput Component ---
// Moved to: src/components/SelectInput.js

// --- PickImageWebButton Component ---
// Removed (unused)

// (cleanup) removed legacy picker helpers (unused)

// ---- WEB: JSON/TXT dosyası seçmek için basit yardımcı ----

// (cleanup) removed duplicate pickImage definition; original kept earlier

// (cleanup) duplicate fetchOpenLibrary removed; original kept earlier

// (cleanup) removed second duplicate fetchOpenLibrary definition

// (cleanup) removed second duplicate fetchGoogleBooksByISBN + lookupIsbn definitions

/* ========================= TRANSFER / BATCH ADD SCREENS ========================= */
/* ========================= DEDUPE PREVIEW ========================= */
// (cleanup) removed earlier duplicate PreviewDupes definition; keeping single definition later
// (cleanup) removed earlier duplicate PreviewDupes definition block

// (cleanup) removed duplicate PinSettings definition
/* ========== NewsRail: üstte yatay haber şeridi ========== */
// (cleanup) removed duplicate NewsRail definition

/* ========================= STYLES ========================= */
// (cleanup) removed earlier duplicate style helpers and StyleSheet definitions

/* ========================= WISHLIST COMPONENTS ========================= */
// --- ModelCarDetails Component ---
// Moved to: src/components/details/ModelCarDetails.js

// --- Detay yardımcıları ---

// --- ComicDetails Component ---
// Moved to: src/components/details/ComicDetails.js

// --- Select Component ---
// Moved to: src/components/Select.js

// --- SelectInput Component ---
// Moved to: src/components/SelectInput.js

// --- PickImageWebButton Component ---
// Removed (unused)

// --- Görsel seçici: web için sağlam input fallback + native için Expo modülleri ---
// (cleanup) removed stray try-block fragment from previous extraction

// (cleanup) removed unused legacy pickImage helper (forms use `src/utils/pickImage.js`)

/* ========================= PIN SETTINGS (M7) ========================= */
// (cleanup) removed duplicate PinSettings definition
const styles = {
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  pillActive: {
    backgroundColor: '#2563eb',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 16,
    marginBottom: 8,
  },
  textarea: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    height: 120,
    textAlignVertical: 'top',
  },
};
