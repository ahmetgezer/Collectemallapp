import React from 'react';
import { BackHandler, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CURRENCIES } from '../constants/collection';
import GamificationProgressPanel from './GamificationProgressPanel';
import SmartImage from './SmartImage';
import { alertCritical } from '../utils/alertStrategy';

function formatRelativeTime(ts, lang, t) {
  const v = Number(ts || 0);
  if (!v) return t('cloud.status.never', 'Hiç');
  const diff = Math.max(0, Date.now() - v);
  const sec = Math.round(diff / 1000);
  const min = Math.round(diff / 60000);
  const hr = Math.round(diff / 3600000);
  const day = Math.round(diff / 86400000);

  const tr = String(lang || '').startsWith('tr');
  if (sec < 60) return tr ? `${sec} sn önce` : `${sec}s ago`;
  if (min < 60) return tr ? `${min} dk önce` : `${min}m ago`;
  if (hr < 48) return tr ? `${hr} sa önce` : `${hr}h ago`;
  return tr ? `${day} gün önce` : `${day}d ago`;
}

function CloudStatusBanner({ theme, cloudConnected, cloudBusy, cloudStatus, onBackup, onRestore }) {
  const { t, i18n } = useTranslation();
  const st = cloudStatus && typeof cloudStatus === 'object' ? cloudStatus : {};

  const last = formatRelativeTime(st.lastSyncAt, i18n.language, t);
  const hasConflict = st.hasConflict === true;

  const bg = hasConflict ? `${theme.danger ?? '#f97316'}18` : `${theme.primary}12`;
  const border = hasConflict ? `${theme.danger ?? '#f97316'}55` : theme.line;
  const icon = hasConflict ? 'alert-triangle' : cloudBusy ? 'refresh-cw' : 'cloud';
  const title = hasConflict
    ? t('cloud.status.conflict.title')
    : t('cloud.status.title', 'Bulut senkron');
  const subtitle = cloudConnected
    ? t('cloud.status.lastSync', { time: last, defaultValue: `Son senkron: ${last}` })
    : t('cloud.status.disconnected');

  return (
    <Pressable
      disabled={!cloudConnected}
      onPress={() => {
        if (!cloudConnected) return;
        if (!hasConflict) return;

        alertCritical(t('cloud.status.resolve.title'), t('cloud.status.resolve.message'), [
          { text: t('common.cancel'), style: 'cancel' },
          { text: t('cloud.status.resolve.pull'), style: 'destructive', onPress: onRestore },
          { text: t('cloud.status.resolve.push'), onPress: onBackup },
        ]);
      }}
      style={({ pressed }) => ({
        marginTop: 10,
        marginBottom: 0,
        borderWidth: 1,
        borderColor: border,
        backgroundColor: pressed ? `${bg}CC` : bg,
        borderRadius: 16,
        paddingHorizontal: 12,
        paddingVertical: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
      })}
    >
      <View
        style={{
          width: 28,
          height: 28,
          borderRadius: 10,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: `${theme.card}CC`,
          borderWidth: 1,
          borderColor: theme.line,
        }}
      >
        <Feather
          name={icon}
          size={16}
          color={hasConflict ? (theme.danger ?? '#f97316') : theme.primary}
        />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={{ color: theme.text, fontWeight: '900', fontSize: 13 }} numberOfLines={1}>
          {title}
        </Text>
        <Text style={{ color: theme.sub, marginTop: 1, fontSize: 11 }} numberOfLines={1}>
          {cloudBusy ? t('cloud.status.syncing', 'Senkron...') : subtitle}
        </Text>
        {hasConflict && (
          <Text style={{ color: theme.sub, marginTop: 6, fontSize: 12 }}>
            {t('cloud.status.conflict.body', 'Çözmek için dokun.')}
          </Text>
        )}
      </View>

      {cloudConnected && <Feather name="chevron-right" size={18} color={theme.sub} />}
    </Pressable>
  );
}

function Section({ title, children, theme }) {
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '900', marginBottom: 8 }}>
        {title}
      </Text>
      <View
        style={{
          borderWidth: 1,
          borderColor: theme.line,
          backgroundColor: theme.card,
          borderRadius: 16,
          overflow: 'hidden',
        }}
      >
        {children}
      </View>
    </View>
  );
}

function Row({ icon, label, subtitle, onPress, tone = 'default', theme }) {
  const danger = tone === 'danger';
  const primary = danger ? (theme.danger ?? '#e11d48') : theme.primary;
  const bg = danger ? `${primary}22` : `${theme.primary}18`;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: theme.line,
        backgroundColor: pressed ? theme.bg : theme.card,
      })}
    >
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: 10,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
        }}
      >
        <Feather name={icon} size={18} color={primary} />
      </View>

      <View style={{ flex: 1 }}>
        <Text
          style={{ color: danger ? (theme.danger ?? '#e11d48') : theme.text, fontWeight: '900' }}
        >
          {label}
        </Text>
        {!!subtitle && (
          <Text style={{ color: theme.sub, marginTop: 2, fontSize: 12 }}>{subtitle}</Text>
        )}
      </View>

      <Feather name="chevron-right" size={18} color={theme.sub} />
    </Pressable>
  );
}

function ExpandRow({ icon, label, subtitle, open, onPress, theme }) {
  const bg = `${theme.primary}18`;
  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      pressRetentionOffset={10}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: theme.line,
        backgroundColor: pressed ? theme.bg : theme.card,
      })}
    >
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: 10,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
        }}
      >
        <Feather name={icon} size={18} color={theme.primary} />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={{ color: theme.text, fontWeight: '900' }}>{label}</Text>
        {!!subtitle && (
          <Text style={{ color: theme.sub, marginTop: 2, fontSize: 12 }}>{subtitle}</Text>
        )}
      </View>

      <Feather name={open ? 'chevron-up' : 'chevron-down'} size={18} color={theme.sub} />
    </Pressable>
  );
}

function OptionPill({ label, selected, onPress, theme }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        borderWidth: 1,
        borderColor: selected ? theme.primary : theme.line,
        backgroundColor: selected ? `${theme.primary}18` : theme.bg,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 999,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Text
        style={{ color: selected ? theme.primary : theme.text, fontWeight: '900', fontSize: 12 }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function SwitchRow({ icon, label, value, onValueChange, theme }) {
  const bg = `${theme.primary}18`;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: theme.line,
      }}
    >
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: 10,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
        }}
      >
        <Feather name={icon} size={18} color={theme.primary} />
      </View>

      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text style={{ color: theme.text, fontWeight: '900' }}>{label}</Text>
      </View>

      <Switch
        value={!!value}
        onValueChange={onValueChange}
        trackColor={{ false: theme.line, true: theme.primary }}
        thumbColor={value ? theme.bg : theme.subtext}
      />
    </View>
  );
}

// eslint doesn't count JSX tags as var usage without react plugin
// eslint-disable-next-line no-unused-vars
const __ensureUsedProfileComponents = [
  React,
  BackHandler,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
  Feather,
  SafeAreaView,
  GamificationProgressPanel,
  SmartImage,
  CloudStatusBanner,
  Section,
  Row,
  ExpandRow,
  OptionPill,
  SwitchRow,
];

export default function ProfileScreen({
  theme,
  user,
  profile,
  profileName,
  badgeSummary,
  badges,
  mastery,
  cloudConnected,
  cloudBusy,
  cloudStatus,
  language,
  themePref,
  displayCcy,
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
  showSummary,
  setShowSummary,
  settings,
  setSettings,
  onClose,
  onEditName,
  onSignOut,
  onSendEmailVerification,
  onResetPassword,
  premiumEnabled = false,
  premiumBusy = false,
  premiumPriceLabel = null,
  onUpgradeToPremium,
  onRestorePremium,
  onSetLanguage,
  onSetThemePref,
  onSetCurrency,
  onRateRefresh,
  onRateManual,
  onBackup,
  onRestore,
  onDeleteAccount,
  onPinSettings,
  onExportImport,
  onOpenHelp,
  onOpenBadges,
}) {
  const { t } = useTranslation();
  const [prefsOpen, setPrefsOpen] = React.useState(null); // 'lang' | 'theme' | 'ccy' | 'bottomnav' | null
  const [settingsOpen, setSettingsOpen] = React.useState(null); // 'news' | 'reco' | null
  const [activeBottomNavSlot, setActiveBottomNavSlot] = React.useState(0);

  const displayName =
    profile?.firstName && profile?.lastName
      ? `${profile.firstName} ${profile.lastName}`.trim()
      : profileName || user?.displayName || '-';
  const photoUrl = profile?.photoUrl || user?.photoURL || null;

  const email = user?.email || '-';
  const emailVerified = user?.emailVerified === true;
  const isPasswordProvider = !!user?.providerData?.find((p) => p.providerId === 'password');
  const canVerifyEmail = isPasswordProvider && !emailVerified;
  const premiumSubtitle = premiumEnabled
    ? t('premium.activeSubtitle', 'Reklamsız deneyim aktif.')
    : premiumPriceLabel
      ? t('premium.upgradePriceSubtitle', {
          price: premiumPriceLabel,
          defaultValue: `Tek seferlik: ${premiumPriceLabel}`,
        })
      : t('premium.upgradeSubtitle', 'Reklamları kaldırmak ve Pro ozelliklerini acmak icin yuksel.');

  const langKey = String(language || '').startsWith('en') ? 'en' : 'tr';
  const langLabel = t(langKey === 'en' ? 'settings.language.en' : 'settings.language.tr');

  const themeKey = themePref === 'dark' ? 'dark' : themePref === 'light' ? 'light' : 'light';
  const themeLabel = t(`settings.theme.${themeKey}`);

  const currencyValue = typeof displayCcy === 'string' && displayCcy ? displayCcy : 'TRY';
  const preferredCurrencies = React.useMemo(() => {
    const core = ['TRY', 'USD', 'EUR', 'GBP'];
    const set = new Set(core.filter((c) => CURRENCIES.includes(c)));
    if (CURRENCIES.includes(currencyValue)) set.add(currencyValue);
    return Array.from(set);
  }, [currencyValue]);

  const recoEnabledCount = React.useMemo(() => {
    let n = 0;
    if (settings?.showRecommendations) n += 1;
    if (settings?.showMangaRecommendations) n += 1;
    if (settings?.showFigureRecommendations) n += 1;
    if (settings?.showModelCarRecommendations) n += 1;
    if (settings?.showCardRecommendations) n += 1;
    return n;
  }, [
    settings?.showCardRecommendations,
    settings?.showFigureRecommendations,
    settings?.showModelCarRecommendations,
    settings?.showMangaRecommendations,
    settings?.showRecommendations,
  ]);

  const normalizeBottomTabSlots = React.useCallback((slots, fallbackSettings) => {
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
    if (fallbackSettings?.bottomTabShowSwitchCollection !== false) legacy.push('switch_collection');
    if (fallbackSettings?.bottomTabShowFavorites !== false) legacy.push('favorites');
    if (fallbackSettings?.bottomTabShowStats !== false) legacy.push('stats');
    while (legacy.length < 3) legacy.push('none');

    const source = Array.isArray(slots) ? slots : legacy;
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
  }, []);

  const bottomTabSlots = React.useMemo(
    () => normalizeBottomTabSlots(settings?.bottomTabSlots, settings),
    [normalizeBottomTabSlots, settings]
  );

  const bottomNavEnabledCount = React.useMemo(
    () => bottomTabSlots.filter((slot) => slot !== 'none').length,
    [bottomTabSlots]
  );

  const bottomNavOptions = React.useMemo(
    () => [
      { key: 'none', label: t('settings.bottomNav.option.none', 'Kapalı') },
      { key: 'switch_collection', label: t('settings.bottomNav.switchCollection') },
      { key: 'favorites', label: t('settings.bottomNav.favorites') },
      { key: 'stats', label: t('settings.bottomNav.stats') },
      { key: 'reminders', label: t('menu.tools.reminders') },
      { key: 'wishlist', label: t('menu.tools.wishlist') },
      { key: 'inventory', label: t('menu.tools.inventory') },
    ],
    [t]
  );

  const bottomNavOptionLabel = React.useMemo(
    () =>
      bottomNavOptions.reduce((acc, item) => {
        acc[item.key] = item.label;
        return acc;
      }, {}),
    [bottomNavOptions]
  );

  const updateBottomNavSlot = React.useCallback(
    (slotIndex, nextKey) => {
      if (!setSettings) return;
      setSettings((prev) => {
        const current = normalizeBottomTabSlots(prev?.bottomTabSlots, prev);
        const next = [...current];
        if (nextKey !== 'none') {
          const duplicateIndex = next.findIndex((k, idx) => idx !== slotIndex && k === nextKey);
          if (duplicateIndex >= 0) next[duplicateIndex] = 'none';
        }
        next[slotIndex] = nextKey;
        return {
          ...(prev || {}),
          bottomTabSlots: next,
          bottomTabShowSwitchCollection: next.includes('switch_collection'),
          bottomTabShowFavorites: next.includes('favorites'),
          bottomTabShowStats: next.includes('stats'),
        };
      });
    },
    [normalizeBottomTabSlots, setSettings]
  );

  React.useEffect(() => {
    if (!onClose) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose?.();
      return true;
    });
    return () => sub.remove();
  }, [onClose]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: 10,
          paddingBottom: 12,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Pressable
          onPress={onClose}
          style={({ pressed }) => ({
            width: 40,
            height: 40,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: theme.line,
            backgroundColor: pressed ? theme.line : theme.card,
            alignItems: 'center',
            justifyContent: 'center',
          })}
        >
          <Feather name="x" size={18} color={theme.text} />
        </Pressable>

        <Text style={{ color: theme.text, fontWeight: '900', fontSize: 16 }}>
          {t('profile.title', 'Profil')}
        </Text>

        <View style={{ width: 40, height: 40 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}>
        <View
          style={{
            borderWidth: 1,
            borderColor: theme.line,
            backgroundColor: theme.card,
            borderRadius: 18,
            padding: 14,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 }}>
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 18,
                  backgroundColor: `${theme.primary}18`,
                  overflow: 'hidden',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {photoUrl ? (
                  <SmartImage
                    uri={photoUrl}
                    cachePolicy="disk"
                    recyclingKey="profile-photo"
                    style={{ width: '100%', height: '100%' }}
                  />
                ) : (
                  <Feather name="user" size={26} color={theme.primary} />
                )}
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  style={{ color: theme.text, fontWeight: '900', fontSize: 16 }}
                  numberOfLines={1}
                >
                  {displayName}
                </Text>
                <Text style={{ color: theme.sub, marginTop: 2 }} numberOfLines={1}>
                  {email}
                </Text>

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    marginTop: 10,
                    flexWrap: 'wrap',
                  }}
                >
                  <View
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: 999,
                      backgroundColor: emailVerified ? `${theme.primary}18` : theme.bg,
                      borderWidth: 1,
                      borderColor: theme.line,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Feather
                      name={emailVerified ? 'shield' : 'alert-circle'}
                      size={14}
                      color={theme.sub}
                    />
                    <Text style={{ color: theme.sub, fontWeight: '800', fontSize: 12 }}>
                      {emailVerified ? t('profile.emailVerified') : t('profile.emailNotVerified')}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <Pressable
              onPress={onEditName}
              style={({ pressed }) => ({
                paddingHorizontal: 10,
                paddingVertical: 10,
                borderRadius: 12,
                backgroundColor: pressed ? theme.line : theme.bg,
                borderWidth: 1,
                borderColor: theme.line,
              })}
            >
              <Feather name="edit-3" size={18} color={theme.text} />
            </Pressable>
          </View>
        </View>

        <Section title={t('profile.section.progress')} theme={theme}>
          <View style={{ height: 1, backgroundColor: 'transparent' }} />
          <View style={{ borderTopWidth: 1, borderTopColor: theme.line }}>
            <GamificationProgressPanel
              theme={theme}
              langKey={langKey}
              badges={badges}
              mastery={mastery}
              unlockedCount={badgeSummary?.unlockedCount}
              totalCount={badgeSummary?.totalCount}
              onOpenBadges={onOpenBadges}
            />
          </View>
        </Section>

        <Section title={t('profile.section.account', 'Hesap')} theme={theme}>
          <View style={{ height: 1, backgroundColor: 'transparent' }} />
          {canVerifyEmail ? (
            <Row
              icon="mail"
              label={t('profile.sendEmailVerification')}
              subtitle={t(
                'profile.sendEmailVerificationHelp',
                'Hesabını doğrulamak için e-posta doğrulama bağlantısı gönderir.'
              )}
              onPress={onSendEmailVerification}
              theme={theme}
            />
          ) : null}
          <Row
            icon="refresh-cw"
            label={t('profile.resetPassword')}
            subtitle={t('profile.resetPasswordHelp')}
            onPress={onResetPassword}
            theme={theme}
          />
          <Row
            icon={premiumEnabled ? 'check-circle' : 'star'}
            label={
              premiumBusy
                ? t('premium.processingLabel', 'Satin alma isleniyor...')
                : premiumEnabled
                  ? t('premium.activeLabel', 'Pro aktif')
                  : t('premium.upgradeLabel', "Pro'ya yuksel")
            }
            subtitle={premiumSubtitle}
            onPress={premiumEnabled ? onRestorePremium : onUpgradeToPremium}
            theme={theme}
          />
          <Row
            icon="rotate-ccw"
            label={t('premium.restoreLabel', 'Satin alimlari geri yukle')}
            subtitle={t(
              'premium.restoreSubtitle',
              'Daha once satin aldigin Pro lisansini bu cihaza uygular.'
            )}
            onPress={onRestorePremium}
            theme={theme}
          />
          <Row
            icon="log-out"
            label={t('account.actions.signOut')}
            subtitle={t('profile.signOutHelp')}
            onPress={onSignOut}
            theme={theme}
          />
        </Section>

        <Section title={t('profile.section.preferences', 'Tercihler')} theme={theme}>
          <View style={{ height: 1, backgroundColor: 'transparent' }} />

          <ExpandRow
            icon="globe"
            label={t('profile.language', 'Dil')}
            subtitle={langLabel}
            open={prefsOpen === 'lang'}
            onPress={() => setPrefsOpen((p) => (p === 'lang' ? null : 'lang'))}
            theme={theme}
          />
          {prefsOpen === 'lang' ? (
            <View
              style={{
                borderTopWidth: 1,
                borderTopColor: theme.line,
                paddingHorizontal: 14,
                paddingBottom: 12,
                paddingTop: 10,
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 10,
                backgroundColor: theme.card,
              }}
            >
              <OptionPill
                label={t('settings.language.tr')}
                selected={langKey === 'tr'}
                onPress={() => {
                  onSetLanguage?.('tr');
                  setPrefsOpen(null);
                }}
                theme={theme}
              />
              <OptionPill
                label={t('settings.language.en')}
                selected={langKey === 'en'}
                onPress={() => {
                  onSetLanguage?.('en');
                  setPrefsOpen(null);
                }}
                theme={theme}
              />
            </View>
          ) : null}

          <ExpandRow
            icon="moon"
            label={t('profile.theme', 'Tema')}
            subtitle={themeLabel}
            open={prefsOpen === 'theme'}
            onPress={() => setPrefsOpen((p) => (p === 'theme' ? null : 'theme'))}
            theme={theme}
          />
          {prefsOpen === 'theme' ? (
            <View
              style={{
                borderTopWidth: 1,
                borderTopColor: theme.line,
                paddingHorizontal: 14,
                paddingBottom: 12,
                paddingTop: 10,
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 10,
                backgroundColor: theme.card,
              }}
            >
              <OptionPill
                label={t('settings.theme.light')}
                selected={themePref === 'light'}
                onPress={() => {
                  onSetThemePref?.('light');
                  setPrefsOpen(null);
                }}
                theme={theme}
              />
              <OptionPill
                label={t('settings.theme.dark')}
                selected={themePref === 'dark'}
                onPress={() => {
                  onSetThemePref?.('dark');
                  setPrefsOpen(null);
                }}
                theme={theme}
              />
              <OptionPill
                label={t('settings.theme.geek')}
                selected={themePref === 'geek'}
                onPress={() => {
                  onSetThemePref?.('geek');
                  setPrefsOpen(null);
                }}
                theme={theme}
              />
            </View>
          ) : null}

          <ExpandRow
            icon="dollar-sign"
            label={t('profile.currency', 'Para birimi')}
            subtitle={currencyValue}
            open={prefsOpen === 'ccy'}
            onPress={() => setPrefsOpen((p) => (p === 'ccy' ? null : 'ccy'))}
            theme={theme}
          />
          {prefsOpen === 'ccy' ? (
            <View
              style={{
                borderTopWidth: 1,
                borderTopColor: theme.line,
                paddingHorizontal: 14,
                paddingBottom: 12,
                paddingTop: 10,
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 10,
                backgroundColor: theme.card,
              }}
            >
              {preferredCurrencies.map((ccy) => (
                <OptionPill
                  key={ccy}
                  label={ccy}
                  selected={ccy === currencyValue}
                  onPress={() => {
                    onSetCurrency?.(ccy);
                    setPrefsOpen(null);
                  }}
                  theme={theme}
                />
              ))}
            </View>
          ) : null}

          <ExpandRow
            icon="layout"
            label={t('settings.bottomNav.title')}
            subtitle={`${bottomNavEnabledCount}/3`}
            open={prefsOpen === 'bottomnav'}
            onPress={() => setPrefsOpen((p) => (p === 'bottomnav' ? null : 'bottomnav'))}
            theme={theme}
          />
          {prefsOpen === 'bottomnav' ? (
            <View
              style={{
                borderTopWidth: 1,
                borderTopColor: theme.line,
                backgroundColor: theme.card,
                paddingHorizontal: 14,
                paddingBottom: 12,
                paddingTop: 10,
                gap: 12,
              }}
            >
              <Text style={{ color: theme.sub, fontSize: 12 }}>
                {t('settings.bottomNav.subtitle')}
              </Text>

              <View style={{ flexDirection: 'row', gap: 8 }}>
                {[0, 1, 2].map((slotIndex) => {
                  const selected = activeBottomNavSlot === slotIndex;
                  return (
                    <Pressable
                      key={`slot-tab-${slotIndex + 1}`}
                      onPress={() => setActiveBottomNavSlot(slotIndex)}
                      style={({ pressed }) => ({
                        flex: 1,
                        borderWidth: 1,
                        borderColor: selected ? theme.primary : theme.line,
                        backgroundColor: selected ? `${theme.primary}14` : theme.bg,
                        borderRadius: 12,
                        paddingHorizontal: 10,
                        paddingVertical: 8,
                        opacity: pressed ? 0.85 : 1,
                      })}
                    >
                      <Text style={{ color: selected ? theme.primary : theme.text, fontWeight: '800' }}>
                        {t('settings.bottomNav.slotLabel', {
                          index: slotIndex + 1,
                          defaultValue: `Slot ${slotIndex + 1}`,
                        })}
                      </Text>
                      <Text
                        style={{
                          color: selected ? theme.primary : theme.sub,
                          marginTop: 2,
                          fontSize: 11,
                          fontWeight: '700',
                        }}
                        numberOfLines={1}
                      >
                        {bottomNavOptionLabel[bottomTabSlots[slotIndex]] || '-'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={{ color: theme.text, fontWeight: '800' }}>
                {t('settings.bottomNav.chooseAction', {
                  slot: activeBottomNavSlot + 1,
                  defaultValue: `Slot ${activeBottomNavSlot + 1} için araç seç`,
                })}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {bottomNavOptions.map((opt) => (
                  <OptionPill
                    key={`slot-active-${opt.key}`}
                    label={opt.label}
                    selected={bottomTabSlots[activeBottomNavSlot] === opt.key}
                    onPress={() => updateBottomNavSlot(activeBottomNavSlot, opt.key)}
                    theme={theme}
                  />
                ))}
              </View>
              <Text style={{ color: theme.sub, fontSize: 11 }}>
                {t('settings.bottomNav.duplicateHint', 'Aynı aracı başka slotta seçersen önceki slot otomatik kapanır.')}
              </Text>
            </View>
          ) : null}
        </Section>

        <Section title={t('profile.section.settings', 'Ayarlar')} theme={theme}>
          <View style={{ height: 1, backgroundColor: 'transparent' }} />

          <ExpandRow
            icon="rss"
            label={t('news.title', 'Haberler')}
            subtitle={`${(newsEnabled ? 1 : 0) + (figNewsEnabled ? 1 : 0) + (modelCarsNewsEnabled ? 1 : 0) + (cardsNewsEnabled ? 1 : 0) + (mangaNewsEnabled ? 1 : 0)}/5`}
            open={settingsOpen === 'news'}
            onPress={() => setSettingsOpen(settingsOpen === 'news' ? null : 'news')}
            theme={theme}
          />
          {settingsOpen === 'news' ? (
            <View
              style={{ borderTopWidth: 1, borderTopColor: theme.line, backgroundColor: theme.card }}
            >
              <SwitchRow
                icon="book-open"
                label={t('news.comics', 'Çizgi Roman Haberleri')}
                value={!!newsEnabled}
                onValueChange={() => setNewsEnabled?.(!newsEnabled)}
                theme={theme}
              />
              <SwitchRow
                icon="aperture"
                label={t('news.figures', 'Figür Haberleri')}
                value={!!figNewsEnabled}
                onValueChange={() => setFigNewsEnabled?.(!figNewsEnabled)}
                theme={theme}
              />
              <SwitchRow
                icon="circle"
                label={t('news.modelcars', 'Model Araba Haberleri')}
                value={!!modelCarsNewsEnabled}
                onValueChange={() => setModelCarsNewsEnabled?.(!modelCarsNewsEnabled)}
                theme={theme}
              />
              <SwitchRow
                icon="layers"
                label={t('news.cards', 'Kart Haberleri')}
                value={!!cardsNewsEnabled}
                onValueChange={() => setCardsNewsEnabled?.(!cardsNewsEnabled)}
                theme={theme}
              />
              <SwitchRow
                icon="book"
                label={t('news.manga', 'Manga Haberleri')}
                value={!!mangaNewsEnabled}
                onValueChange={() => setMangaNewsEnabled?.(!mangaNewsEnabled)}
                theme={theme}
              />
            </View>
          ) : null}

          <ExpandRow
            icon="zap"
            label={t('ai.reco.title', 'Öneriler')}
            subtitle={`${recoEnabledCount}/5`}
            open={settingsOpen === 'reco'}
            onPress={() => setSettingsOpen(settingsOpen === 'reco' ? null : 'reco')}
            theme={theme}
          />
          {settingsOpen === 'reco' ? (
            <View
              style={{ borderTopWidth: 1, borderTopColor: theme.line, backgroundColor: theme.card }}
            >
              <SwitchRow
                icon="zap"
                label={t('ai.reco.reading')}
                value={!!settings?.showRecommendations}
                onValueChange={() =>
                  setSettings?.((prev) => ({
                    ...prev,
                    showRecommendations: !prev?.showRecommendations,
                  }))
                }
                theme={theme}
              />
              <SwitchRow
                icon="book"
                label={t('ai.reco.manga')}
                value={!!settings?.showMangaRecommendations}
                onValueChange={() =>
                  setSettings?.((prev) => ({
                    ...prev,
                    showMangaRecommendations: !prev?.showMangaRecommendations,
                  }))
                }
                theme={theme}
              />
              <SwitchRow
                icon="aperture"
                label={t('ai.reco.figures')}
                value={!!settings?.showFigureRecommendations}
                onValueChange={() =>
                  setSettings?.((prev) => ({
                    ...prev,
                    showFigureRecommendations: !prev?.showFigureRecommendations,
                  }))
                }
                theme={theme}
              />
              <SwitchRow
                icon="circle"
                label={t('ai.reco.modelcars')}
                value={!!settings?.showModelCarRecommendations}
                onValueChange={() =>
                  setSettings?.((prev) => ({
                    ...prev,
                    showModelCarRecommendations: !prev?.showModelCarRecommendations,
                  }))
                }
                theme={theme}
              />
              <SwitchRow
                icon="layers"
                label={t('ai.reco.cards')}
                value={!!settings?.showCardRecommendations}
                onValueChange={() =>
                  setSettings?.((prev) => ({
                    ...prev,
                    showCardRecommendations: !prev?.showCardRecommendations,
                  }))
                }
                theme={theme}
              />
            </View>
          ) : null}

          <SwitchRow
            icon="bar-chart-2"
            label={t('summary.total')}
            value={!!showSummary}
            onValueChange={() => setShowSummary?.((p) => !p)}
            theme={theme}
          />
          <Row icon="refresh-cw" label={t('fx.refresh')} onPress={onRateRefresh} theme={theme} />
          <Row icon="edit-2" label={t('fx.manual')} onPress={onRateManual} theme={theme} />
          <SwitchRow
            icon="users"
            label={t('leaderboard.optIn')}
            value={!!settings?.leaderboardOptIn}
            onValueChange={() =>
              setSettings?.((prev) => ({
                ...(prev || {}),
                leaderboardOptIn: !prev?.leaderboardOptIn,
              }))
            }
            theme={theme}
          />
          <Row
            icon="help-circle"
            label={t('help.title')}
            subtitle={t('help.openSubtitle')}
            onPress={onOpenHelp}
            theme={theme}
          />
        </Section>

        <Section title={t('profile.section.data', 'Veri')} theme={theme}>
          <View style={{ height: 1, backgroundColor: 'transparent' }} />
          <Row
            icon="upload-cloud"
            label={t('profile.backup', 'Yedekle / Senkronla')}
            onPress={onBackup}
            theme={theme}
          />
          <Row
            icon="download-cloud"
            label={t('profile.restore')}
            onPress={onRestore}
            theme={theme}
          />
          <Row
            icon="repeat"
            label={t('profile.exportImport')}
            onPress={onExportImport}
            theme={theme}
          />
        </Section>

        <Section title={t('profile.section.security')} theme={theme}>
          <View style={{ height: 1, backgroundColor: 'transparent' }} />
          <Row icon="lock" label={t('profile.pin')} onPress={onPinSettings} theme={theme} />
        </Section>

        <Section title={t('profile.section.danger')} theme={theme}>
          <View style={{ height: 1, backgroundColor: 'transparent' }} />
          <Row
            icon="trash-2"
            label={t('profile.deleteAccount')}
            subtitle={t('profile.deleteAccountHelp')}
            onPress={onDeleteAccount}
            tone="danger"
            theme={theme}
          />
        </Section>

        <CloudStatusBanner
          theme={theme}
          cloudConnected={!!cloudConnected}
          cloudBusy={!!cloudBusy}
          cloudStatus={cloudStatus}
          onBackup={onBackup}
          onRestore={onRestore}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
