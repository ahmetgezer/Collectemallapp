import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COMICS_COLS, FIGURE_COLS, MODEL_CAR_COLS } from '../constants/csvColumns';
import Button from './Button';
// eslint-disable-next-line no-unused-vars
const __ensureUsedBatchAdd = [React, Pressable, ScrollView, Text, TextInput, View, Button];

function BatchAddScreen({ theme, pasteBuf, setPasteBuf, onCancel, onApply }) {
  const { t } = useTranslation();
  const [type, setType] = useState('comics');
  const cols =
    type === 'comics' ? COMICS_COLS : type === 'modelcars' ? MODEL_CAR_COLS : FIGURE_COLS;
  return (
    <ScrollView style={{ flex: 1, padding: 16 }} contentContainerStyle={{ paddingBottom: 40 }}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>{t('batchAdd.title')}</Text>
      <View style={{ height: 8 }} />
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
        <Pressable
          onPress={() => setType('comics')}
          style={[styles.pill, type === 'comics' && styles.pillActive]}
        >
          <Text>{t('batchAdd.type.comics')}</Text>
        </Pressable>
        <Pressable
          onPress={() => setType('figures')}
          style={[styles.pill, type === 'figures' && styles.pillActive]}
        >
          <Text>{t('batchAdd.type.figures')}</Text>
        </Pressable>
        <Pressable
          onPress={() => setType('modelcars')}
          style={[styles.pill, type === 'modelcars' && styles.pillActive]}
        >
          <Text>{t('batchAdd.type.modelcars')}</Text>
        </Pressable>
      </View>
      <Text style={{ color: theme.sub, marginBottom: 6, fontSize: 12 }}>
        {t('batchAdd.columns')} {cols.join(', ')}
      </Text>
      <TextInput
        multiline
        value={pasteBuf}
        onChangeText={setPasteBuf}
        style={[
          styles.textarea,
          {
            color: theme.text,
            borderColor: theme.line,
            backgroundColor: theme.card,
          },
        ]}
        placeholder={t(`batchAdd.placeholder.${type}`)}
        placeholderTextColor={theme.sub}
      />
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
        <Button
          title={t('common.cancel')}
          color={theme.text}
          textColor={theme.bg}
          onPress={onCancel}
        />
        <Button title={t('common.add')} onPress={() => onApply(pasteBuf, type)} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontSize: 16, fontWeight: '800' },
  textarea: {
    minHeight: 140,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    textAlignVertical: 'top',
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 6,
    marginBottom: 6,
  },
  pillActive: {
    backgroundColor: '#eef2ff',
    borderColor: '#c7d2fe',
  },
});

export default BatchAddScreen;
