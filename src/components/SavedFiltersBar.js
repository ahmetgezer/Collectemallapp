import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useFiltersStore } from '../store/slices/filtersSlice';
import { getFilterSummary } from '../utils/savedSearches';

export default function SavedFiltersBar({ theme }) {
  const { t } = useTranslation();
  const savedFilters = useFiltersStore((s) => s.savedFilters);
  const addSavedFilter = useFiltersStore((s) => s.addSavedFilter);
  const applySavedFilter = useFiltersStore((s) => s.applySavedFilter);
  const removeSavedFilter = useFiltersStore((s) => s.removeSavedFilter);
  const filters = useFiltersStore((s) => ({
    query: s.query,
    favOnly: s.favOnly,
    yearMin: s.yearMin,
    yearMax: s.yearMax,
    publisherFilter: s.publisherFilter,
    authorFilter: s.authorFilter,
    artistFilter: s.artistFilter,
    categoryFilter: s.categoryFilter,
    formatFilter: s.formatFilter,
    conditionFilter: s.conditionFilter,
    readFilter: s.readFilter,
    sortKey: s.sortKey,
  }));
  const [newName, setNewName] = useState('');

  return (
    <View style={{ padding: 12, backgroundColor: theme.card, borderRadius: 10, marginBottom: 12 }}>
      <Text style={{ fontWeight: '700', color: theme.text, marginBottom: 8 }}>
        {t('smartFilters.saved')}
      </Text>
      <ScrollView horizontal style={{ marginBottom: 8 }}>
        {savedFilters.length === 0 ? (
          <Text style={{ color: theme.sub }}>{t('smartFilters.noneSaved')}</Text>
        ) : (
          savedFilters.map((f) => (
            <View key={f.id} style={{ marginRight: 12 }}>
              <Pressable
                onPress={() => applySavedFilter(f.id)}
                style={{ padding: 8, backgroundColor: theme.chip, borderRadius: 8 }}
              >
                <Text style={{ color: theme.text }}>{f.name}</Text>
                <Text style={{ color: theme.sub, fontSize: 10 }}>
                  {getFilterSummary(f.filters)}
                </Text>
              </Pressable>
              <Pressable onPress={() => removeSavedFilter(f.id)}>
                <Text style={{ color: theme.error, fontSize: 10, textAlign: 'center' }}>
                  {t('common.delete')}
                </Text>
              </Pressable>
            </View>
          ))
        )}
      </ScrollView>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <TextInput
          value={newName}
          onChangeText={setNewName}
          placeholder={t('smartFilters.namePlaceholder')}
          placeholderTextColor={theme.sub}
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: theme.line,
            borderRadius: 8,
            padding: 8,
            color: theme.text,
          }}
        />
        <Pressable
          onPress={() => {
            if (newName.trim().length > 0) {
              addSavedFilter(newName.trim(), filters, 'comics');
              setNewName('');
            }
          }}
          style={{ padding: 10, backgroundColor: theme.primary, borderRadius: 8 }}
        >
          <Text style={{ color: theme.bg, fontWeight: '700' }}>{t('common.save')}</Text>
        </Pressable>
      </View>
    </View>
  );
}
