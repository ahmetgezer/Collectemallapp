/* eslint-disable no-unused-vars */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useFiltersStore } from '../store/slices/filtersSlice';

export default function SmartFilters({
  theme,
  type = 'comics', // "comics" | "figures" | "modelcars"
  list = [],
  filters = {},
  onApply,
  onClose,
  renderAdvanced,
}) {
  const { t } = useTranslation();
  const [localFilters, setLocalFilters] = useState(filters || {});
  const [presetName, setPresetName] = useState('');
  const insets = useSafeAreaInsets();

  const savedFilters = useFiltersStore((s) => s.savedFilters);
  const activeSavedFilterId = useFiltersStore((s) => s.activeSavedFilterId);
  const addSavedFilter = useFiltersStore((s) => s.addSavedFilter);
  const removeSavedFilter = useFiltersStore((s) => s.removeSavedFilter);
  const applySavedFilter = useFiltersStore((s) => s.applySavedFilter);
  const loadSavedFilters = useFiltersStore((s) => s.loadSavedFilters);
  const clearActiveSavedFilter = useFiltersStore((s) => s.clearActiveSavedFilter);

  const didLoadSavedRef = useRef(false);
  useEffect(() => {
    if (didLoadSavedRef.current) return;
    didLoadSavedRef.current = true;
    loadSavedFilters();
  }, [loadSavedFilters]);

  const lastFiltersKeyRef = useRef('');
  useEffect(() => {
    const next = filters || {};
    let nextKey = '';
    try {
      nextKey = JSON.stringify(next);
    } catch {
      nextKey = '';
    }
    if (lastFiltersKeyRef.current === nextKey) return;
    lastFiltersKeyRef.current = nextKey;
    setLocalFilters(next);
  }, [filters]);

  const savedForType = useMemo(
    () => savedFilters.filter((f) => f.type === type),
    [savedFilters, type]
  );

  const updateLocal = (patch) => setLocalFilters((prev) => ({ ...prev, ...patch }));
  const currentReadStatus = localFilters.readStatus ?? localFilters.readFilter ?? null;
  const isReadActive = currentReadStatus === 'Okundu' || currentReadStatus === 'Read';

  const handleSavedPress = (f) => {
    const next = { ...localFilters, ...(f?.filters || {}) };
    applySavedFilter(f.id);
    setLocalFilters(next);
    onApply?.(next);
    onClose?.();
  };

  const topCategories = useMemo(() => {
    const counts = {};
    const field = type === 'comics' ? 'category' : 'brand';

    list.forEach((item) => {
      const key = item?.[field] || t('common.unspecified');
      counts[key] = (counts[key] || 0) + 1;
    });

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, count]) => ({ name, count }));
  }, [list, type, t]);

  const activeCount = Object.values(localFilters || {}).filter(Boolean).length;

  const handleApply = () => {
    onApply?.(localFilters || {});
    onClose?.();
  };

  const handleReset = () => {
    setLocalFilters({});
    setPresetName('');
    clearActiveSavedFilter();
  };

  const handleSave = () => {
    const name = presetName?.trim() || t('smartFilters.defaultName');
    addSavedFilter(name, localFilters || {}, type);
    setPresetName('');
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <View
          style={{
            flex: 1,
            marginTop: 60,
            backgroundColor: theme.bg,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingHorizontal: 16,
            paddingTop: 16,
            paddingBottom: (insets.bottom || 16) + 8,
          }}
        >
          {/* Header */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
            }}
          >
            <Text style={{ color: theme.text, fontSize: 20, fontWeight: '800' }}>
              {t('smartFilters.title')} {activeCount > 0 && `(${activeCount})`}
            </Text>
            <Pressable onPress={onClose}>
              <Text style={{ color: theme.primary, fontSize: 16 }}>x</Text>
            </Pressable>
          </View>

          {/* Saved filters */}
          <View style={{ marginBottom: 12 }}>
            <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '800', marginBottom: 6 }}>
              {t('smartFilters.saved')}
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 8 }}
            >
              {savedForType.length === 0 ? (
                <Text style={{ color: theme.sub, fontSize: 12 }}>
                  {t('smartFilters.noneSaved')}
                </Text>
              ) : (
                savedForType.map((f) => (
                  <Pressable
                    key={f.id}
                    onPress={() => handleSavedPress(f)}
                    onLongPress={() => removeSavedFilter(f.id)}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 20,
                      borderWidth: 2,
                      borderColor: activeSavedFilterId === f.id ? theme.primary : theme.line,
                      backgroundColor:
                        activeSavedFilterId === f.id ? theme.primary + '20' : theme.card,
                      marginRight: 8,
                    }}
                  >
                    <Text
                      style={{
                        color: activeSavedFilterId === f.id ? theme.primary : theme.text,
                        fontWeight: '700',
                        fontSize: 13,
                      }}
                    >
                      {f.name}
                    </Text>
                  </Pressable>
                ))
              )}
            </ScrollView>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                value={presetName}
                onChangeText={setPresetName}
                placeholder={t('smartFilters.namePlaceholder')}
                placeholderTextColor={theme.sub}
                style={{
                  flex: 1,
                  backgroundColor: theme.card,
                  borderWidth: 1,
                  borderColor: theme.line,
                  borderRadius: 10,
                  paddingHorizontal: 10,
                  paddingVertical: 8,
                  color: theme.text,
                }}
              />
              <Pressable
                onPress={handleSave}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  borderRadius: 10,
                  backgroundColor: theme.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: theme.primaryText, fontWeight: '700' }}>
                  {t('common.save')}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Quick filters */}
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Favoriler */}
            <FilterSection title={t('smartFilters.quickAccess')} theme={theme}>
              <ChipButton
                label={t('smartFilters.favorites')}
                active={!!localFilters.favOnly}
                onPress={() => updateLocal({ favOnly: !localFilters.favOnly })}
                theme={theme}
              />
              {type === 'comics' && (
                <>
                  <ChipButton
                    label={t('smartFilters.keyIssue')}
                    active={!!localFilters.keyOnly}
                    onPress={() => updateLocal({ keyOnly: !localFilters.keyOnly })}
                    theme={theme}
                  />
                  <ChipButton
                    label={t('readStatus.read')}
                    active={isReadActive}
                    onPress={() =>
                      updateLocal({
                        readStatus: isReadActive ? null : 'Okundu',
                        readFilter: isReadActive ? null : 'Okundu',
                      })
                    }
                    theme={theme}
                  />
                </>
              )}
            </FilterSection>

            {/* Popular categories */}
            <FilterSection
              title={
                type === 'comics'
                  ? t('smartFilters.popularCategories')
                  : t('smartFilters.popularBrands')
              }
              theme={theme}
            >
              {topCategories.map((cat) => (
                <ChipButton
                  key={cat.name}
                  label={`${cat.name} (${cat.count})`}
                  active={
                    type === 'comics'
                      ? localFilters.category === cat.name
                      : localFilters.brand === cat.name
                  }
                  onPress={() => {
                    if (type === 'comics') {
                      updateLocal({
                        category: localFilters.category === cat.name ? null : cat.name,
                      });
                    } else {
                      updateLocal({
                        brand: localFilters.brand === cat.name ? null : cat.name,
                      });
                    }
                  }}
                  theme={theme}
                />
              ))}
            </FilterSection>

            {/* Year range */}
            <FilterSection title={t('smartFilters.yearRange')} theme={theme}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TextInput
                  value={localFilters.yearMin || ''}
                  onChangeText={(t) => updateLocal({ yearMin: t })}
                  placeholder={t('filters.min')}
                  keyboardType="numeric"
                  placeholderTextColor={theme.sub}
                  style={{
                    flex: 1.3,
                    backgroundColor: theme.card,
                    borderWidth: 1,
                    borderColor: theme.line,
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 12,
                    color: theme.text,
                    fontSize: 15,
                  }}
                />
                <TextInput
                  value={localFilters.yearMax || ''}
                  onChangeText={(t) => updateLocal({ yearMax: t })}
                  placeholder={t('filters.max')}
                  keyboardType="numeric"
                  placeholderTextColor={theme.sub}
                  style={{
                    flex: 1.3,
                    backgroundColor: theme.card,
                    borderWidth: 1,
                    borderColor: theme.line,
                    borderRadius: 8,
                    paddingHorizontal: 12,
                    paddingVertical: 12,
                    color: theme.text,
                    fontSize: 15,
                  }}
                />
              </View>
            </FilterSection>

            {/* Sorting */}
            <FilterSection title={t('smartFilters.sorting')} theme={theme}>
              {[
                ['date_desc', t('sort.date_desc')],
                ['title_asc', t('sort.title_asc')],
                ['year_desc', t('sort.year_desc')],
                ['value_desc', t('sort.value_desc')],
              ].map(([key, label]) => (
                <ChipButton
                  key={key}
                  label={label}
                  active={localFilters.sortKey === key}
                  onPress={() => updateLocal({ sortKey: key })}
                  theme={theme}
                />
              ))}
            </FilterSection>

            {/* Advanced options (optional) */}
            {renderAdvanced ? renderAdvanced(localFilters, updateLocal) : null}

            <View style={{ height: 12 }} />
          </ScrollView>

          {/* Alt Butonlar */}
          <View
            style={{
              flexDirection: 'row',
              gap: 8,
              marginTop: 8,
              paddingTop: 12,
              borderTopWidth: 1,
              borderColor: theme.line,
              backgroundColor: theme.bg,
            }}
          >
            <Pressable
              onPress={handleReset}
              style={{
                flex: 1,
                paddingVertical: 12,
                borderRadius: 12,
                backgroundColor: theme.line,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: theme.text, fontWeight: '700' }}>{t('common.clear')}</Text>
            </Pressable>
            <Pressable
              onPress={handleApply}
              style={{
                flex: 2,
                paddingVertical: 12,
                borderRadius: 12,
                backgroundColor: theme.primary,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: theme.primaryText, fontWeight: '700' }}>
                {t('common.apply')} ({activeCount})
              </Text>
            </Pressable>
          </View>
          <View style={{ height: insets.bottom || 16 }} />
        </View>
      </View>
    </Modal>
  );
}

function FilterSection({ title, children, theme }) {
  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={{ color: theme.sub, fontSize: 12, fontWeight: '800', marginBottom: 8 }}>
        {title}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>
    </View>
  );
}

function ChipButton({ label, active, onPress, theme }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: active ? theme.primary : theme.line,
        backgroundColor: active ? theme.primary + '20' : theme.card,
      }}
    >
      <Text
        style={{
          color: active ? theme.primary : theme.text,
          fontWeight: active ? '700' : '500',
          fontSize: 13,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
