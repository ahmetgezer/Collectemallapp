/* eslint-disable no-unused-vars */
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { mangaGlossaryData } from '../data/mangaGlossaryData';
import { mangaGlossaryDataEn } from '../data/mangaGlossaryData.en';

export default function MangaGlossary({ theme, onBack }) {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState('');

  const terms = i18n.language?.startsWith('en') ? mangaGlossaryDataEn : mangaGlossaryData;

  const filtered = terms.filter((item) => item.term.toLowerCase().includes(query.toLowerCase()));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 0, paddingBottom: 40 }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingVertical: 12,
          borderBottomWidth: 1,
          borderBottomColor: theme.line,
          marginBottom: 12,
        }}
      >
        <Pressable onPress={onBack}>
          <Text style={{ color: theme.primary, fontWeight: '800' }}>{`< ${t('common.back')}`}</Text>
        </Pressable>
        <Text style={{ color: theme.text, fontWeight: '900', fontSize: 18 }}>
          {t('glossary.mangaTitle')}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <TextInput
        placeholder={t('glossary.searchPlaceholder')}
        placeholderTextColor={theme.sub}
        value={query}
        onChangeText={setQuery}
        style={{
          backgroundColor: theme.card,
          color: theme.text,
          padding: 10,
          borderRadius: 10,
          marginBottom: 14,
        }}
      />

      {filtered.map((item, i) => (
        <View key={i} style={{ marginBottom: 14 }}>
          <Text style={{ fontWeight: 'bold', fontSize: 16, color: theme.text }}>{item.term}</Text>
          <Text style={{ color: theme.sub }}>{item.desc}</Text>
        </View>
      ))}

      {filtered.length === 0 && <Text style={{ color: theme.sub }}>{t('common.noResults')}</Text>}
    </ScrollView>
  );
}
