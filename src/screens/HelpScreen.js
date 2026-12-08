import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

export default function HelpScreen({
  theme,
  renderPageHeader,
  pageScrollStyle,
  pageContentStyle,
  onBack,
}) {
  const { t } = useTranslation();
  const [openKey, setOpenKey] = React.useState('gettingStarted');

  const sections = [
    {
      key: 'gettingStarted',
      title: t('help.sections.gettingStarted.title'),
      body: t('help.sections.gettingStarted.body'),
    },
    {
      key: 'library',
      title: t('help.sections.library.title'),
      body: t('help.sections.library.body'),
    },
    {
      key: 'addItem',
      title: t('help.sections.addItem.title'),
      body: t('help.sections.addItem.body'),
    },
    {
      key: 'editDelete',
      title: t('help.sections.editDelete.title'),
      body: t('help.sections.editDelete.body'),
    },
    {
      key: 'reading',
      title: t('help.sections.reading.title'),
      body: t('help.sections.reading.body'),
    },
    {
      key: 'filters',
      title: t('help.sections.filters.title'),
      body: t('help.sections.filters.body'),
    },
    {
      key: 'stats',
      title: t('help.sections.stats.title'),
      body: t('help.sections.stats.body'),
    },
    {
      key: 'tools',
      title: t('help.sections.tools.title'),
      body: t('help.sections.tools.body'),
    },
    {
      key: 'wishlist',
      title: t('help.sections.wishlist.title'),
      body: t('help.sections.wishlist.body'),
    },
    {
      key: 'backup',
      title: t('help.sections.backup.title'),
      body: t('help.sections.backup.body'),
    },
    {
      key: 'recommendations',
      title: t('help.sections.recommendations.title'),
      body: t('help.sections.recommendations.body'),
    },
    {
      key: 'troubleshoot',
      title: t('help.sections.troubleshoot.title'),
      body: t('help.sections.troubleshoot.body'),
    },
  ];

  const faqs = [
    { q: t('help.faq.q1'), a: t('help.faq.a1') },
    { q: t('help.faq.q2'), a: t('help.faq.a2') },
    { q: t('help.faq.q3'), a: t('help.faq.a3') },
    { q: t('help.faq.q4'), a: t('help.faq.a4') },
    { q: t('help.faq.q5'), a: t('help.faq.a5') },
    { q: t('help.faq.q6'), a: t('help.faq.a6') },
    { q: t('help.faq.q7'), a: t('help.faq.a7') },
    { q: t('help.faq.q8'), a: t('help.faq.a8') },
  ];

  const handleEmail = React.useCallback(async () => {
    const email = t('help.contact.email');
    const url = `mailto:${email}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      }
    } catch {}
  }, [t]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }} edges={['left', 'right', 'bottom']}>
      <ScrollView style={pageScrollStyle} contentContainerStyle={{ ...pageContentStyle, gap: 12 }}>
        {renderPageHeader(t('help.title'), onBack, null)}

        <View
          style={{
            backgroundColor: theme.card,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: theme.line,
            padding: 14,
          }}
        >
          <Text style={{ color: theme.text, fontWeight: '800', fontSize: 16, marginBottom: 6 }}>
            {t('help.introTitle')}
          </Text>
          <Text style={{ color: theme.sub, lineHeight: 20 }}>{t('help.introBody')}</Text>
        </View>

        <Text style={{ color: theme.sub, fontWeight: '800', fontSize: 12, marginTop: 4 }}>
          {t('help.sectionsTitle')}
        </Text>

        {sections.map((section) => (
          <View
            key={section.key}
            style={{
              backgroundColor: theme.card,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: theme.line,
              padding: 14,
            }}
          >
            <Pressable
              onPress={() => setOpenKey(openKey === section.key ? null : section.key)}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: pressed ? 0.9 : 1,
              })}
            >
              <Text style={{ color: theme.text, fontWeight: '800', fontSize: 15 }}>
                {section.title}
              </Text>
              <Feather
                name={openKey === section.key ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={theme.sub}
              />
            </Pressable>
            {openKey === section.key ? (
              <Text style={{ color: theme.sub, lineHeight: 20, marginTop: 8 }}>
                {section.body}
              </Text>
            ) : null}
          </View>
        ))}

        <Text style={{ color: theme.sub, fontWeight: '800', fontSize: 12, marginTop: 6 }}>
          {t('help.faq.title')}
        </Text>

        {faqs.map((item, idx) => (
          <View
            key={`faq-${idx}`}
            style={{
              backgroundColor: theme.card,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: theme.line,
              padding: 14,
            }}
          >
            <Text style={{ color: theme.text, fontWeight: '800', fontSize: 14, marginBottom: 6 }}>
              {item.q}
            </Text>
            <Text style={{ color: theme.sub, lineHeight: 20 }}>{item.a}</Text>
          </View>
        ))}

        <View
          style={{
            backgroundColor: theme.card,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: theme.line,
            padding: 14,
          }}
        >
          <Text style={{ color: theme.text, fontWeight: '800', fontSize: 15, marginBottom: 6 }}>
            {t('help.contact.title')}
          </Text>
          <Text style={{ color: theme.sub, lineHeight: 20, marginBottom: 10 }}>
            {t('help.contact.body')}
          </Text>
          <Pressable
            onPress={handleEmail}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              paddingHorizontal: 12,
              paddingVertical: 10,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: theme.line,
              backgroundColor: theme.bgAlt || theme.bg,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <Feather name="mail" size={16} color={theme.text} />
            <Text style={{ color: theme.text, fontWeight: '700' }}>
              {t('help.contact.emailLabel')}
            </Text>
            <Text style={{ color: theme.sub, marginLeft: 6 }}>{t('help.contact.email')}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
