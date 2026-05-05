import React from 'react';
import Feather from '@expo/vector-icons/Feather';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import PinSettingsModal from '../components/PinSettingsModal';

export default function SettingsScreen({
  theme,
  onExit,
  onOpenHelp,
  pref,
  setThemePref,
  currencies,
  displayCcy,
  setDisplayCcy,
  settings,
  setSettings,
  storage,
  setPin,
  clearPin,
  language,
  setLanguage,
  sentry,
  resetAllData,
  Button,
}) {
  const { t } = useTranslation();
  const sentryStatus = sentry?.getStatus?.() || {};
  const [pinModalOpen, setPinModalOpen] = React.useState(false);
  const hasPin = !!settings?.pinHash;
  const updateBottomNavSetting = React.useCallback(
    (key, value) => {
      const nextFlags = { ...(settings || {}), [key]: value };
      const nextSlots = [];
      if (nextFlags.bottomTabShowSwitchCollection !== false) nextSlots.push('switch_collection');
      if (nextFlags.bottomTabShowFavorites !== false) nextSlots.push('favorites');
      if (nextFlags.bottomTabShowStats !== false) nextSlots.push('stats');
      while (nextSlots.length < 3) nextSlots.push('none');

      const newSettings = { ...nextFlags, bottomTabSlots: nextSlots.slice(0, 3) };
      setSettings(newSettings);
      storage.set('settings', newSettings);
    },
    [setSettings, settings, storage]
  );

  return (
    <ScrollView style={{ flex: 1, padding: 16 }} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <Pressable
          onPress={onExit}
          style={({ pressed }) => ({
            opacity: pressed ? 0.7 : 1,
            paddingVertical: 6,
            paddingHorizontal: 6,
          })}
        >
          <Feather name="arrow-left" size={18} color={theme.text} />
        </Pressable>
        <Text style={[styles.sectionTitle, { color: theme.text, marginBottom: 0 }]}>
          {t('settings.title')}
        </Text>
      </View>

      <View style={{ height: 12 }} />
      <Text style={{ color: theme.sub, marginBottom: 6 }}>
        {t('settings.themeLabel')}: {String(pref ?? 'light')}
      </Text>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
        <Button
          title={t('settings.theme.light')}
          color="#f59e0b"
          onPress={() => setThemePref('light')}
        />
        <Button
          title={t('settings.theme.dark')}
          color="#111827"
          textColor="#fff"
          onPress={() => setThemePref('dark')}
        />
        <Button
          title={t('settings.theme.geek')}
          color="#4F46E5"
          textColor="#fff"
          onPress={() => setThemePref('geek')}
        />
      </View>

      <View style={{ height: 12 }} />
      <Text style={{ color: theme.sub, marginBottom: 6 }}>{t('settings.currencyLabel')}</Text>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
        {(currencies || []).map((c) => (
          <Pressable
            key={c}
            onPress={() => setDisplayCcy(c)}
            style={({ pressed }) => [
              {
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: displayCcy === c ? theme.primary : theme.line,
                backgroundColor: displayCcy === c ? theme.chip : theme.card,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <Text style={{ color: theme.text, fontWeight: '700' }}>{c}</Text>
          </Pressable>
        ))}
      </View>

      <View style={{ height: 8 }} />
      <Text style={{ color: theme.sub, marginBottom: 6 }}>{t('settings.pinLock')}</Text>
      <Button title={t('profile.pinSettings')} onPress={() => setPinModalOpen(true)} />
      <PinSettingsModal
        visible={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        onSetPin={setPin}
        onClearPin={clearPin}
        hasPin={hasPin}
        theme={theme}
      />
      <View style={{ height: 16 }} />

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
        <Text style={{ color: theme.text, fontWeight: '700', marginBottom: 8 }}>
          {t('settings.languageLabel')}
        </Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Button
            title={t('settings.language.tr')}
            color={language === 'tr' ? theme.primary : undefined}
            onPress={() => setLanguage('tr')}
          />
          <Button
            title={t('settings.language.en')}
            color={language === 'en' ? theme.primary : undefined}
            onPress={() => setLanguage('en')}
          />
        </View>
      </View>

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
        <Text style={{ color: theme.text, fontWeight: '700', marginBottom: 4 }}>
          {t('settings.bottomNav.title')}
        </Text>
        <Text style={{ color: theme.sub, fontSize: 12, marginBottom: 12 }}>
          {t('settings.bottomNav.subtitle')}
        </Text>

        <View style={{ gap: 8 }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Text style={{ color: theme.text, fontWeight: '600', flex: 1, marginRight: 10 }}>
              {t('settings.bottomNav.switchCollection')}
            </Text>
            <Switch
              value={settings?.bottomTabShowSwitchCollection !== false}
              onValueChange={(val) => updateBottomNavSetting('bottomTabShowSwitchCollection', val)}
              trackColor={{ false: theme.line, true: theme.primary }}
              thumbColor={settings?.bottomTabShowSwitchCollection !== false ? theme.bg : theme.subtext}
            />
          </View>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Text style={{ color: theme.text, fontWeight: '600', flex: 1, marginRight: 10 }}>
              {t('settings.bottomNav.favorites')}
            </Text>
            <Switch
              value={settings?.bottomTabShowFavorites !== false}
              onValueChange={(val) => updateBottomNavSetting('bottomTabShowFavorites', val)}
              trackColor={{ false: theme.line, true: theme.primary }}
              thumbColor={settings?.bottomTabShowFavorites !== false ? theme.bg : theme.subtext}
            />
          </View>

          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Text style={{ color: theme.text, fontWeight: '600', flex: 1, marginRight: 10 }}>
              {t('settings.bottomNav.stats')}
            </Text>
            <Switch
              value={settings?.bottomTabShowStats !== false}
              onValueChange={(val) => updateBottomNavSetting('bottomTabShowStats', val)}
              trackColor={{ false: theme.line, true: theme.primary }}
              thumbColor={settings?.bottomTabShowStats !== false ? theme.bg : theme.subtext}
            />
          </View>
        </View>
      </View>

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
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.text, fontWeight: '700', marginBottom: 4 }}>
              🚗 {t('settings.ai.modelCars.title')}
            </Text>
            <Text style={{ color: theme.sub, fontSize: 12 }}>
              {t('settings.ai.modelCars.subtitle')}
            </Text>
          </View>
          <Switch
            value={settings.showModelCarRecommendations ?? true}
            onValueChange={(val) => {
              const newSettings = { ...settings, showModelCarRecommendations: val };
              setSettings(newSettings);
              storage.set('settings', newSettings);
            }}
            trackColor={{ false: theme.line, true: theme.primary }}
            thumbColor={settings.showModelCarRecommendations ? theme.bg : theme.subtext}
          />
        </View>
      </View>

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
        <Text style={{ color: theme.text, fontWeight: '700', marginBottom: 8 }}>
          🧯 Error Tracking (Sentry)
        </Text>
        <Text style={{ color: theme.sub, fontSize: 13, marginBottom: 8 }}>
          Status: {sentryStatus.enabled ? '✅ Active' : '🚫 Inactive (Dev/No DSN)'}
        </Text>
        <Text style={{ color: theme.sub, fontSize: 13, marginBottom: 8 }}>
          Environment: {sentryStatus.environment}
        </Text>
        {(!sentryStatus.initialized || sentryStatus.environment === 'development') && (
          <>
            <Text style={{ color: theme.sub, fontSize: 12, marginBottom: 8, fontStyle: 'italic' }}>
              {t('sentry.devNotice')}
            </Text>
            <Button
              title={t('sentry.testButton')}
              onPress={() => sentry?.test?.()}
              color={theme.primary}
              style={{ marginTop: 4 }}
            />
          </>
        )}
      </View>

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
        <Text style={{ color: theme.text, fontWeight: '700', marginBottom: 4 }}>
          {t('help.openTitle')}
        </Text>
        <Text style={{ color: theme.sub, fontSize: 12, marginBottom: 10 }}>
          {t('help.openSubtitle')}
        </Text>
        <Button title={t('help.openButton')} onPress={onOpenHelp} />
      </View>

      <Button title={t('settings.resetData')} color={theme.danger} onPress={resetAllData} />
      <View style={{ height: 12 }} />
      <Button title={t('common.done')} onPress={onExit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 16,
    marginBottom: 8,
  },
});
