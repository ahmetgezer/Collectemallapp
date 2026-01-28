import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import PreviewDupes from '../components/PreviewDupes';

export default function DedupeScreen({
  theme,
  pageScrollStyle,
  pageContentStyle,
  renderPageHeader,
  onBack,
  applyDedupe,
  collection,
  figures,
  manga,
  modelCars,
}) {
  const { t } = useTranslation();

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: theme.bg }}
      edges={['left', 'right', 'bottom']}
    >
      <ScrollView style={pageScrollStyle} contentContainerStyle={pageContentStyle}>
        {renderPageHeader(t('dedupe.title'), onBack, null)}
        <View
          style={{
            backgroundColor: theme.card,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: theme.line,
            padding: 14,
            marginBottom: 14,
          }}
        >
          <Text style={{ color: theme.text, fontWeight: '800', marginBottom: 6 }}>
            {t('dedupe.title')}
          </Text>
          <Text style={{ color: theme.sub, fontSize: 12, marginBottom: 12 }}>
            {t('dedupe.subtitle')}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Pressable
              onPress={() => applyDedupe('comics')}
              style={({ pressed }) => [
                {
                  paddingVertical: 8,
                  paddingHorizontal: 12,
                  borderRadius: 999,
                  backgroundColor: theme.primary,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={{ color: theme.primaryText, fontWeight: '700' }}>
                {t('dedupe.buttons.comics')}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => applyDedupe('figures')}
              style={({ pressed }) => [
                {
                  paddingVertical: 8,
                  paddingHorizontal: 12,
                  borderRadius: 999,
                  backgroundColor: theme.bg,
                  borderWidth: 1,
                  borderColor: theme.line,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={{ color: theme.text, fontWeight: '700' }}>
                {t('dedupe.buttons.figures')}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => applyDedupe('manga')}
              style={({ pressed }) => [
                {
                  paddingVertical: 8,
                  paddingHorizontal: 12,
                  borderRadius: 999,
                  backgroundColor: theme.bg,
                  borderWidth: 1,
                  borderColor: theme.line,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={{ color: theme.text, fontWeight: '700' }}>
                {t('dedupe.buttons.manga')}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => applyDedupe('modelcars')}
              style={({ pressed }) => [
                {
                  paddingVertical: 8,
                  paddingHorizontal: 12,
                  borderRadius: 999,
                  backgroundColor: theme.bg,
                  borderWidth: 1,
                  borderColor: theme.line,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={{ color: theme.text, fontWeight: '700' }}>
                {t('dedupe.buttons.modelcars')}
              </Text>
            </Pressable>
          </View>
        </View>

        <Text style={[{ fontWeight: '800', marginBottom: 10 }, { color: theme.text }]}>
          {t('dedupe.preview.title')}
        </Text>
        <PreviewDupes
          collection={collection}
          figures={figures}
          manga={manga}
          modelCars={modelCars}
          theme={theme}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
