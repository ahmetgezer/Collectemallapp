// src/components/SmartDuplicateModal.js
/* eslint-disable no-unused-vars */
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { alertCritical } from '../utils/alertStrategy';
import Cover from './Cover';

/**
 * Smart Duplicate Detection Modal
 * Shows suggested duplicates when adding a new item
 */
export default function SmartDuplicateModal({
  visible,
  onClose,
  newItem,
  suggestedMerges,
  theme,
  onMerge,
  onIgnore,
}) {
  const { t } = useTranslation();

  if (!visible || !suggestedMerges || suggestedMerges.length === 0) {
    return null;
  }

  const handleMerge = (merge) => {
    alertCritical(
      t('smartDuplicate.alert.title'),
      t('smartDuplicate.alert.message', {
        name: String(merge.existingItem.title || merge.existingItem.name || t('common.unnamed')),
        similarity: merge.similarity,
      }),
      [
        {
          text: t('smartDuplicate.alert.cancel'),
          style: 'cancel',
        },
        {
          text: t('smartDuplicate.alert.confirm'),
          onPress: () => {
            onMerge(merge);
            onClose();
          },
        },
      ]
    );
  };

  const handleIgnore = () => {
    onIgnore();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        {/* Header */}
        <View
          style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.line }]}
        >
          <Text style={[styles.title, { color: theme.text }]}>⚠️ {t('smartDuplicate.title')}</Text>
          <Text style={[styles.subtitle, { color: theme.sub }]}>
            {t('smartDuplicate.subtitle')}
          </Text>
        </View>

        {/* New Item Preview */}
        <View
          style={[styles.newItemSection, { backgroundColor: theme.card, borderColor: theme.line }]}
        >
          <Text style={[styles.sectionLabel, { color: theme.sub }]}>
            ➕ {t('smartDuplicate.newItem')}
          </Text>
          <View style={styles.itemRow}>
            <View style={{ width: 60 }}>
              {newItem.image ? (
                <Cover
                  uri={newItem.image}
                  title={newItem.title || newItem.name}
                  theme={theme}
                  ratio={3 / 2}
                  rounded={8}
                />
              ) : (
                <View style={[styles.noCover, { backgroundColor: theme.line }]}>
                  <Text style={{ color: theme.sub, fontSize: 12 }}>{t('common.noImage')}</Text>
                </View>
              )}
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.itemTitle, { color: theme.text }]} numberOfLines={2}>
                {newItem.title || newItem.name || t('common.unnamed')}
              </Text>
              {newItem.seriesName && (
                <Text style={[styles.itemMeta, { color: theme.sub }]}>
                  {t('details.fields.series')}: {newItem.seriesName}
                </Text>
              )}
              {newItem.issueNumber && (
                <Text style={[styles.itemMeta, { color: theme.sub }]}>
                  {t('details.fields.issue')}: {newItem.issueNumber}
                </Text>
              )}
              {newItem.brand && (
                <Text style={[styles.itemMeta, { color: theme.sub }]}>
                  {t('filters.brand')}: {newItem.brand}
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Suggested Merges */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12 }}
        >
          <Text style={[styles.sectionLabel, { color: theme.sub, marginBottom: 12 }]}>
            🔍 {t('smartDuplicate.suggestions')}
          </Text>

          {suggestedMerges.map((merge, idx) => (
            <Pressable
              key={idx}
              onPress={() => handleMerge(merge)}
              style={({ pressed }) => [
                styles.duplicateCard,
                {
                  backgroundColor: pressed ? theme.bgAlt : theme.card,
                  borderColor: theme.line,
                },
              ]}
            >
              {/* Similarity Badge */}
              <View
                style={[
                  styles.similarityBadge,
                  {
                    backgroundColor:
                      merge.similarity >= 90
                        ? '#22c55e'
                        : merge.similarity >= 70
                          ? '#eab308'
                          : '#ef4444',
                  },
                ]}
              >
                <Text style={styles.similarityText}>{merge.similarity}%</Text>
              </View>

              {/* Item Content */}
              <View style={styles.itemRow}>
                <View style={{ width: 60 }}>
                  {merge.existingItem.image ? (
                    <Cover
                      uri={merge.existingItem.image}
                      title={merge.existingItem.title || merge.existingItem.name}
                      theme={theme}
                      ratio={3 / 2}
                      rounded={8}
                    />
                  ) : (
                    <View style={[styles.noCover, { backgroundColor: theme.line }]}>
                      <Text style={{ color: theme.sub, fontSize: 12 }}>{t('common.noImage')}</Text>
                    </View>
                  )}
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={[styles.itemTitle, { color: theme.text }]} numberOfLines={2}>
                    {merge.existingItem.title || merge.existingItem.name || t('common.unnamed')}
                  </Text>
                  {merge.existingItem.seriesName && (
                    <Text style={[styles.itemMeta, { color: theme.sub }]}>
                      {t('details.fields.series')}: {merge.existingItem.seriesName}
                    </Text>
                  )}
                  {merge.existingItem.issueNumber && (
                    <Text style={[styles.itemMeta, { color: theme.sub }]}>
                      {t('details.fields.issue')}: {merge.existingItem.issueNumber}
                    </Text>
                  )}
                  {merge.existingItem.brand && (
                    <Text style={[styles.itemMeta, { color: theme.sub }]}>
                      {t('filters.brand')}: {merge.existingItem.brand}
                    </Text>
                  )}
                </View>
              </View>

              {/* Action */}
              <Text style={[styles.actionText, { color: theme.primary }]}>
                → {t('smartDuplicate.mergeAction')}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Actions */}
        <View style={[styles.footer, { backgroundColor: theme.card, borderTopColor: theme.line }]}>
          <Pressable
            onPress={handleIgnore}
            style={({ pressed }) => [
              styles.button,
              styles.ignoreButton,
              {
                backgroundColor: theme.bgAlt,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text style={[styles.buttonText, { color: theme.text }]}>
              {t('smartDuplicate.ignore')}
            </Text>
          </Pressable>

          <Pressable
            onPress={onClose}
            style={({ pressed }) => [
              styles.button,
              styles.closeButton,
              {
                backgroundColor: theme.primary,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text style={[styles.buttonText, { color: '#fff' }]}>{t('common.close')}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  newItemSection: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 8,
  },
  duplicateCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  noCover: {
    width: 60,
    aspectRatio: 2 / 3,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  itemMeta: {
    fontSize: 12,
    marginBottom: 2,
  },
  similarityBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    zIndex: 10,
  },
  similarityText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ignoreButton: {
    // bgAlt
  },
  closeButton: {
    // primary
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
