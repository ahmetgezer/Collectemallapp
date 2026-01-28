/* eslint-disable no-unused-vars */
import { Text, Switch, View } from 'react-native';
import { useTranslation } from 'react-i18next';

export default function Settings({ settings, setSettings, theme }) {
  const { t } = useTranslation();
  return (
    <View style={{ padding: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold', color: theme.text, marginBottom: 16 }}>
        {t('settings.title')}
      </Text>

      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <Text style={{ flex: 1, color: theme.text }}>📰 {t('settings.news.comics')}</Text>
        <Switch
          value={settings.newsEnabled}
          onValueChange={(val) => setSettings((prev) => ({ ...prev, newsEnabled: val }))}
        />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <Text style={{ flex: 1, color: theme.text }}>📰 {t('settings.news.figures')}</Text>
        <Switch
          value={settings.figNewsEnabled}
          onValueChange={(val) => setSettings((prev) => ({ ...prev, figNewsEnabled: val }))}
        />
      </View>
    </View>
  );
}
