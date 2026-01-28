import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function InventoryScreen({
  theme,
  pageScrollStyle,
  pageContentStyle,
  renderPageHeader,
  collectionType,
  setView,
  inventoryLists,
  invAdd,
  setInvAdd,
  saveInventoryList,
}) {
  const { t } = useTranslation();

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: theme.bg }}
      edges={['left', 'right', 'bottom']}
    >
      <ScrollView style={pageScrollStyle} contentContainerStyle={{ ...pageContentStyle, gap: 12 }}>
        {renderPageHeader(
          t('inventory.title'),
          () =>
            setView(
              collectionType === 'modelcars'
                ? 'modelcars_home'
                : collectionType === 'figures'
                  ? 'figures_home'
                  : 'library'
            ),
          null
        )}

        <Text style={{ color: theme.sub, marginBottom: 6 }}>{t('inventory.subtitle')}</Text>

        {[
          {
            key: 'shelves',
            label: t('inventory.manage.shelves'),
            addKey: 'shelf',
          },
          {
            key: 'boxes',
            label: t('inventory.manage.boxes'),
            addKey: 'box',
          },
          {
            key: 'folders',
            label: t('inventory.manage.folders'),
            addKey: 'folder',
          },
        ].map((sec) => (
          <View
            key={sec.key}
            style={{
              backgroundColor: theme.card,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: theme.line,
              padding: 12,
            }}
          >
            <Text style={{ color: theme.text, fontWeight: '800', marginBottom: 10 }}>
              {sec.label}
            </Text>

            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
              <TextInput
                value={invAdd[sec.addKey]}
                onChangeText={(v) => setInvAdd((p) => ({ ...p, [sec.addKey]: v }))}
                placeholder={t('inventory.manage.addPlaceholder')}
                placeholderTextColor={theme.sub}
                style={{
                  flex: 1,
                  backgroundColor: theme.bg,
                  color: theme.text,
                  borderWidth: 1,
                  borderColor: theme.line,
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                }}
              />
              <Pressable
                onPress={async () => {
                  const nextVal = String(invAdd[sec.addKey] || '').trim();
                  if (!nextVal) return;
                  const existing = Array.isArray(inventoryLists?.[sec.key])
                    ? inventoryLists[sec.key]
                    : [];
                  await saveInventoryList(sec.key, [...existing, nextVal]);
                  setInvAdd((p) => ({ ...p, [sec.addKey]: '' }));
                }}
                style={{
                  backgroundColor: theme.primary,
                  borderRadius: 10,
                  paddingHorizontal: 14,
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: theme.primaryText, fontWeight: '900' }}>
                  {t('common.add')}
                </Text>
              </Pressable>
            </View>

            {(!inventoryLists?.[sec.key] || inventoryLists?.[sec.key]?.length === 0) && (
              <Text style={{ color: theme.sub, fontSize: 12 }}>{t('inventory.manage.empty')}</Text>
            )}

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {(inventoryLists?.[sec.key] || []).map((v) => (
                <Pressable
                  key={`${sec.key}-${v}`}
                  onPress={async () => {
                    const next = (inventoryLists?.[sec.key] || []).filter((x) => x !== v);
                    await saveInventoryList(sec.key, next);
                  }}
                  style={{
                    borderWidth: 1,
                    borderColor: theme.line,
                    backgroundColor: theme.bg,
                    borderRadius: 999,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                  }}
                >
                  <Text style={{ color: theme.text, fontWeight: '700' }}>{`✕ ${v}`}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
